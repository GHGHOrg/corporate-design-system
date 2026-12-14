// Tests of scripts/serve-proof.mjs (iteration 11, step 8; security-relevant, CLAUDE.md section 5): the local server
// for the browser proof binds 127.0.0.1 only, serves files inside its folder only (paths decoded, resolved, and
// checked with path.relative and against links with realpathSync), answers GET and HEAD only, lists no directory,
// and sends the right content types. Each hostile request below must never return a file outside the folder.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, symlinkSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { startServer, TYPES } from "./serve-proof.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const base = mkdtempSync(join(tmpdir(), "serve-proof-"));
const root = join(base, "proof");
const outside = join(base, "outside");
mkdirSync(join(root, "release-files"), { recursive: true });
mkdirSync(outside);
writeFileSync(join(root, "web-outputs.html"), "<!DOCTYPE html><p>proof</p>\n");
writeFileSync(join(root, "release-files", "corp-core.css"), ":root {}\n");
writeFileSync(join(root, "release-files", "corp-core-light.json"), "{}\n");
writeFileSync(join(root, "release-files", "A.ttf"), Buffer.from([0, 1, 0, 0]));
writeFileSync(join(root, "release-files", "B.otf"), Buffer.from([0x4f, 0x54, 0x54, 0x4f]));
writeFileSync(join(root, "release-files", "notes.md"), "# not served\n");
// The files outside are of a kind the server does serve (css), so only the path checks can keep them out.
const SECRET = "SECRET-outside-the-proof-folder";
writeFileSync(join(outside, "secret.css"), SECRET);
writeFileSync(join(base, "secret.css"), SECRET);
let linked = true;
try {
  symlinkSync(outside, join(root, "link"), "junction");
} catch {
  linked = false;
}

const server = await startServer({ root, port: 0 });
const { port } = server.address();
after(() => {
  server.close();
  rmSync(base, { recursive: true, force: true });
});

// A raw request: the path is sent as written, not normalised by a URL parser.
function request(path, method = "GET", headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: "127.0.0.1", port, path, method, headers }, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString("latin1") }));
    });
    req.on("error", reject);
    req.end();
  });
}

test("it binds 127.0.0.1 only", () => {
  assert.equal(server.address().address, "127.0.0.1");
});

test("GET serves a file inside the folder with its content type; HEAD sends the headers only", async () => {
  const page = await request("/web-outputs.html");
  assert.equal(page.status, 200);
  assert.equal(page.headers["content-type"], "text/html; charset=utf-8");
  assert.equal(page.body, "<!DOCTYPE html><p>proof</p>\n");
  assert.equal(page.headers["x-content-type-options"], "nosniff");
  const head = await request("/web-outputs.html", "HEAD");
  assert.equal(head.status, 200);
  assert.equal(head.headers["content-length"], String(Buffer.byteLength("<!DOCTYPE html><p>proof</p>\n")));
  assert.equal(head.body, "");
});

test("the content types of css, json, ttf and otf; any other kind of file is not served", async () => {
  assert.equal((await request("/release-files/corp-core.css")).headers["content-type"], "text/css; charset=utf-8");
  assert.equal((await request("/release-files/corp-core-light.json")).headers["content-type"], "application/json; charset=utf-8");
  assert.equal((await request("/release-files/A.ttf")).headers["content-type"], "font/ttf");
  assert.equal((await request("/release-files/B.otf")).headers["content-type"], "font/otf");
  assert.equal((await request("/release-files/notes.md")).status, 404);
  assert.deepEqual(Object.keys(TYPES).sort(), [".css", ".html", ".json", ".otf", ".ttf"]);
});

test("a Host header other than 127.0.0.1 or localhost with the port is refused (DNS rebinding)", async () => {
  assert.equal((await request("/web-outputs.html", "GET", { Host: `localhost:${port}` })).status, 200);
  assert.equal((await request("/web-outputs.html", "GET", { Host: `127.0.0.1:${port}` })).status, 200);
  for (const host of ["evil.example", `evil.example:${port}`, "127.0.0.1", `127.0.0.1:${port + 1}`, `localhost.evil.example:${port}`]) {
    assert.equal((await request("/web-outputs.html", "GET", { Host: host })).status, 421, host);
  }
});

test("only GET and HEAD: any other method is refused with 405", async () => {
  for (const method of ["POST", "PUT", "DELETE", "OPTIONS"]) {
    const r = await request("/web-outputs.html", method);
    assert.equal(r.status, 405, method);
    assert.equal(r.headers.allow, "GET, HEAD");
  }
});

test("no directory listing: the folder itself and a sub-folder answer 404", async () => {
  for (const path of ["/", "/release-files", "/release-files/"]) {
    const r = await request(path);
    assert.equal(r.status, 404, path);
    assert.doesNotMatch(r.body, /corp-core/, `${path}: no listing`);
  }
});

test("a malformed % escape and a NUL byte are refused with 400", async () => {
  assert.equal((await request("/%E0%A4%A")).status, 400);
  assert.equal((await request("/web-outputs.html%")).status, 400);
  assert.equal((await request("/web-outputs.html%00.css")).status, 400);
  assert.equal((await request("/%00")).status, 400);
});

test("no path leaves the folder: ../, %2e%2e%2f, %5c, an absolute path", async () => {
  const absolute = join(base, "secret.css").replaceAll("\\", "/");
  const attempts = [
    "/../secret.css",
    "/../outside/secret.css",
    "/release-files/../../secret.css",
    "/%2e%2e%2fsecret.css",
    "/%2e%2e/%2e%2e/secret.css",
    "/release-files/%2e%2e%2f%2e%2e%2fsecret.css",
    "/..%5csecret.css",
    "/release-files%5c..%5c..%5csecret.css",
    "/%5c..%5c..%5csecret.css",
    `/${absolute}`,
    `/${encodeURIComponent(absolute)}`,
    `//${absolute}`,
  ];
  for (const path of attempts) {
    const r = await request(path);
    assert.ok(r.status >= 400 && r.status < 500, `${path}: ${r.status}`);
    assert.ok(!r.body.includes(SECRET), `${path}: the file outside is never sent`);
  }
});

test("a path outside the folder is refused before the disk is read (path.relative): 403, even for a file that does not exist", async () => {
  // 404 here would tell an outsider which files exist outside the folder.
  for (const path of ["/../no-such-file.css", "/%2e%2e%2fno-such-file.css", "/release-files/../../no-such-file.css"]) assert.equal((await request(path)).status, 403, path);
});

test("a link inside the folder that points outside it is refused (realpathSync)", { skip: linked ? false : "no symlink or junction could be made here" }, async () => {
  const r = await request("/link/secret.css");
  assert.equal(r.status, 403);
  assert.ok(!r.body.includes(SECRET));
});

test("as a command: prints the address and that Ctrl+C stops it", async () => {
  const child = spawn(process.execPath, [join(here, "serve-proof.mjs"), "--port", "0"], { stdio: ["ignore", "pipe", "pipe"] });
  try {
    const out = await new Promise((resolve, reject) => {
      let text = "";
      child.stdout.on("data", (d) => {
        text += d;
        if (text.includes("Ctrl+C")) resolve(text);
      });
      child.on("exit", () => reject(new Error(`exited early: ${text}`)));
      setTimeout(() => reject(new Error(`no address within 5 s: ${text}`)), 5000);
    });
    assert.match(out, /serve-proof: http:\/\/127\.0\.0\.1:\d+\/web-outputs\.html/);
    assert.match(out, /Ctrl\+C stops it/);
  } finally {
    child.kill();
  }
});
