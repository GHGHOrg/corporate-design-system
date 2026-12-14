// Tests of scripts/zip.mjs and scripts/fetch-script-fonts.mjs (intent-cr-02; plan/open-items.md OI-6): a made-up zip
// is read, refused where it must be, and a made-up release list is fetched through a stand-in for fetch, so the tests
// download nothing; the fetched files then pass the font check's --files.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { deflateRawSync } from "node:zlib";
import { gitBlob } from "./blob.mjs";
import { readZip } from "./zip.mjs";
import { wanted, fetchAll, missingAssets } from "./fetch-script-fonts.mjs";
import { checkAll } from "./font-check.mjs";

// Builds a zip in memory: each entry stored (0), deflated (8) or with another method number.
function makeZip(files) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const { name, data, method = 8 } of files) {
    const body = method === 8 ? deflateRawSync(data) : data;
    const n = Buffer.from(name);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(method, 8);
    local.writeUInt32LE(body.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(n.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(method, 10);
    central.writeUInt32LE(body.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(n.length, 28);
    central.writeUInt32LE(offset, 42);
    locals.push(local, n, body);
    centrals.push(central, n);
    offset += 30 + n.length + body.length;
  }
  const cd = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(cd.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, end]);
}

const font = (n) => Buffer.from([0, 1, 0, 0, n, n, n]);

test("readZip reads stored and deflated entries and refuses other methods", () => {
  const zip = readZip(makeZip([{ name: "A.otf", data: font(1), method: 0 }, { name: "B.otf", data: font(2) }, { name: "C.otf", data: font(3), method: 14 }]));
  assert.deepEqual(zip.names, ["A.otf", "B.otf", "C.otf"]);
  assert.deepEqual(zip.data("A.otf"), font(1));
  assert.deepEqual(zip.data("B.otf"), font(2));
  assert.throws(() => zip.data("C.otf"), /compression method 14 is not supported/);
  assert.throws(() => zip.data("D.otf"), /D\.otf is not in the zip/);
  assert.throws(() => readZip(Buffer.from("not a zip at all, just text")), /not a zip/);
});

test("the real release lists name each file once, Fira shared by Greek and Cyrillic", () => {
  const files = wanted(join(import.meta.dirname, "..", "fonts")).map((f) => f.file);
  assert.equal(files.length, 25);
  assert.equal(new Set(files).size, 25);
  assert.ok(files.includes("FiraSans-Regular.ttf"));
  assert.ok(files.includes("GlowSansSC-Condensed-Bold.otf"));
  assert.ok(files.includes("NotoSansTamil[wdth,wght].ttf"));
});

// A made-up fonts folder with one release list: a plain file and two files from one zip.
function makeLists() {
  const dir = mkdtempSync(join(tmpdir(), "fetch-fonts-"));
  const fonts = join(dir, "fonts");
  const script = join(fonts, "scripts", "japanese");
  mkdirSync(script, { recursive: true });
  writeFileSync(join(fonts, "Asap-Fake.ttf"), font(9));
  writeFileSync(join(fonts, "fonts.json"), JSON.stringify({ licence: "OFL.txt", fonts: [{ file: "Asap-Fake.ttf", gitBlob: gitBlob(font(9)) }] }));
  writeFileSync(join(fonts, "OFL.txt"), "licence\n");
  writeFileSync(join(script, "OFL.txt"), "licence\n");
  const zip = makeZip([{ name: "J-Regular.otf", data: font(4) }, { name: "J-Bold.otf", data: font(5) }, { name: "J-Thin.otf", data: font(6) }]);
  writeFileSync(join(script, "fonts.json"), JSON.stringify({
    licence: "OFL.txt",
    fonts: [
      { file: "Plain.ttf", gitBlob: gitBlob(font(7)), url: "https://example.org/Plain.ttf" },
      { file: "J-Regular.otf", gitBlob: gitBlob(font(4)), url: "https://example.org/J.zip", inZip: "J-Regular.otf" },
      { file: "J-Bold.otf", gitBlob: gitBlob(font(5)), url: "https://example.org/J.zip", inZip: "J-Bold.otf" },
    ],
  }));
  const served = { "https://example.org/Plain.ttf": font(7), "https://example.org/J.zip": zip };
  const asked = [];
  const get = async (url) => {
    asked.push(url);
    return served[url] ? new Response(served[url]) : new Response("", { status: 404 });
  };
  return { dir, fonts, zip, get, asked };
}

test("fetchAll downloads each url once, takes only the listed files from a zip, and the font check passes them", async () => {
  const { dir, fonts, get, asked } = makeLists();
  try {
    const out = join(dir, "out");
    const files = await fetchAll(fonts, out, { get });
    assert.deepEqual(files.sort(), ["J-Bold.otf", "J-Regular.otf", "Plain.ttf"]);
    assert.deepEqual(asked.sort(), ["https://example.org/J.zip", "https://example.org/Plain.ttf"]);
    assert.deepEqual(readdirSync(out).sort(), ["J-Bold.otf", "J-Regular.otf", "Plain.ttf"]);
    assert.deepEqual(checkAll(fonts, out), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("fetchAll with save keeps each raw download under its url's file name, so a later fetch reads it as its cache", async () => {
  const { dir, fonts, zip, get, asked } = makeLists();
  try {
    const save = join(dir, "font-cache");
    // The release workflow passes the cache folder both ways; on a cache miss it does not exist yet.
    await fetchAll(fonts, join(dir, "out"), { get, caches: [save], save });
    assert.deepEqual(readdirSync(save).sort(), ["J.zip", "Plain.ttf"], "the zip itself is kept, not the files taken from it");
    assert.ok(readFileSync(join(save, "J.zip")).equals(zip));
    asked.length = 0;
    await fetchAll(fonts, join(dir, "out2"), { get, caches: [save], save });
    assert.deepEqual(asked, [], "nothing downloaded the second time");
    assert.deepEqual(checkAll(fonts, join(dir, "out2")), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("fetchAll uses a cache folder instead of downloading, and stops on a failed download", async () => {
  const { dir, fonts, zip, get, asked } = makeLists();
  try {
    const cache = join(dir, "cache", "deeper");
    mkdirSync(cache, { recursive: true });
    writeFileSync(join(cache, "J.zip"), zip);
    writeFileSync(join(cache, "Plain.ttf"), font(7));
    await fetchAll(fonts, join(dir, "out"), { get, caches: [join(dir, "cache")] });
    assert.deepEqual(asked, []);
    let tries = 0;
    const missing = async () => {
      tries++;
      return new Response("", { status: 404 });
    };
    await assert.rejects(fetchAll(fonts, join(dir, "out2"), { get: missing, wait: async () => {} }), /HTTP 404/);
    assert.equal(tries, 3, "a failing url is tried three times");
    let flaky = 0;
    const once = async (url) => (url.endsWith("Plain.ttf") && flaky++ === 0 ? new Response("", { status: 502 }) : get(url));
    await fetchAll(fonts, join(dir, "out3"), { get: once, wait: async () => {} });
    assert.deepEqual(readdirSync(join(dir, "out3")).sort(), ["J-Bold.otf", "J-Regular.otf", "Plain.ttf"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("missingAssets names each listed font a release lacks, by its asset name where GitHub renames it", () => {
  const fontsDir = join(import.meta.dirname, "..", "fonts");
  // The asset names v1.1.1's release held (gh release view v1.1.1): GitHub turned [ , ] into dots.
  const v111 = wanted(fontsDir).map((f) => f.file.replace(/[[\],]/g, ".").replace(/\.\.+/g, "."));
  assert.ok(v111.includes("NotoSansTamil.wdth.wght.ttf"));
  assert.deepEqual(missingAssets(fontsDir, v111), []);
  assert.deepEqual(missingAssets(fontsDir, v111.filter((n) => !n.startsWith("NotoSansTamil"))), ["NotoSansTamil.wdth.wght.ttf"]);
  assert.equal(missingAssets(fontsDir, ["", "  "]).length, 25);
});

test("a file listed twice with different sources is refused", () => {
  const { dir, fonts } = makeLists();
  try {
    const other = join(fonts, "scripts", "tamil");
    mkdirSync(other);
    writeFileSync(join(other, "OFL.txt"), "licence\n");
    writeFileSync(join(other, "fonts.json"), JSON.stringify({ licence: "OFL.txt", fonts: [{ file: "Plain.ttf", gitBlob: gitBlob(font(8)), url: "https://example.org/Plain.ttf" }] }));
    assert.throws(() => wanted(fonts), /Plain\.ttf is listed twice with different sources/);
    assert.ok(readFileSync(join(other, "fonts.json")).length > 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
