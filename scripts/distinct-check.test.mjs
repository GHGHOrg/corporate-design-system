// Tests of scripts/distinct-check.mjs (iteration 13, step 5; spec.md 4.2, Telling colours apart; decisions.md D-149,
// D-150): CIEDE2000 against Sharma, Wu and Dalal's 34 published pairs, the simulation's fixed points, and the floor
// judged on made-up values, a pair at 9.9 failing. The real files are measured from step 8.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { WAYS, FLOOR, STATUS, KEEP_APART, DATA, PACK_OWN, EXCEPTIONS, deltaE00, labOf, measure, judge, checkAll } from "./distinct-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const tokensDir = join(here, "..", "tokens");

// Source: ciede2000testdata.txt, https://hajim.rochester.edu/ece/sites/gsharma/ciede2000/dataNprograms/
// ciede2000testdata.txt, 1,830 bytes, SHA-256 44aebb39107128328add54fbef5ac8ee89909e50508f448a1580adea2058a4b8
// (D-149; fetched again 2026-12-24 at iteration 13, step 5, and its SHA-256 compared). Each line: L1 a1 b1 L2 a2 b2 ΔE00.
const SHARMA = `
50.0000 2.6772 -79.7751 50.0000 0.0000 -82.7485 2.0425
50.0000 3.1571 -77.2803 50.0000 0.0000 -82.7485 2.8615
50.0000 2.8361 -74.0200 50.0000 0.0000 -82.7485 3.4412
50.0000 -1.3802 -84.2814 50.0000 0.0000 -82.7485 1.0000
50.0000 -1.1848 -84.8006 50.0000 0.0000 -82.7485 1.0000
50.0000 -0.9009 -85.5211 50.0000 0.0000 -82.7485 1.0000
50.0000 0.0000 0.0000 50.0000 -1.0000 2.0000 2.3669
50.0000 -1.0000 2.0000 50.0000 0.0000 0.0000 2.3669
50.0000 2.4900 -0.0010 50.0000 -2.4900 0.0009 7.1792
50.0000 2.4900 -0.0010 50.0000 -2.4900 0.0010 7.1792
50.0000 2.4900 -0.0010 50.0000 -2.4900 0.0011 7.2195
50.0000 2.4900 -0.0010 50.0000 -2.4900 0.0012 7.2195
50.0000 -0.0010 2.4900 50.0000 0.0009 -2.4900 4.8045
50.0000 -0.0010 2.4900 50.0000 0.0010 -2.4900 4.8045
50.0000 -0.0010 2.4900 50.0000 0.0011 -2.4900 4.7461
50.0000 2.5000 0.0000 50.0000 0.0000 -2.5000 4.3065
50.0000 2.5000 0.0000 73.0000 25.0000 -18.0000 27.1492
50.0000 2.5000 0.0000 61.0000 -5.0000 29.0000 22.8977
50.0000 2.5000 0.0000 56.0000 -27.0000 -3.0000 31.9030
50.0000 2.5000 0.0000 58.0000 24.0000 15.0000 19.4535
50.0000 2.5000 0.0000 50.0000 3.1736 0.5854 1.0000
50.0000 2.5000 0.0000 50.0000 3.2972 0.0000 1.0000
50.0000 2.5000 0.0000 50.0000 1.8634 0.5757 1.0000
50.0000 2.5000 0.0000 50.0000 3.2592 0.3350 1.0000
60.2574 -34.0099 36.2677 60.4626 -34.1751 39.4387 1.2644
63.0109 -31.0961 -5.8663 62.8187 -29.7946 -4.0864 1.2630
61.2901 3.7196 -5.3901 61.4292 2.2480 -4.9620 1.8731
35.0831 -44.1164 3.7933 35.0232 -40.0716 1.5901 1.8645
22.7233 20.0904 -46.6940 23.0331 14.9730 -42.5619 2.0373
36.4612 47.8580 18.3852 36.2715 50.5065 21.2231 1.4146
90.8027 -2.0831 1.4410 91.1528 -1.6435 0.0447 1.4441
90.9257 -0.5406 -0.9208 88.6381 -0.8985 -0.7239 1.5381
6.7747 -0.2908 -2.4247 5.8714 -0.0985 -2.2286 0.6377
2.0776 0.0795 -1.1350 0.9033 -0.0636 -0.5514 0.9082
`.trim().split("\n").map((line) => line.trim().split(/\s+/).map(Number));

test("CIEDE2000 (kL = kC = kH = 1) gives Sharma, Wu and Dalal's 34 published pairs within 0.0001, either way round (D-149)", () => {
  assert.equal(SHARMA.length, 34);
  for (const [i, [L1, a1, b1, L2, a2, b2, want]] of SHARMA.entries()) {
    const got = deltaE00([L1, a1, b1], [L2, a2, b2]);
    assert.ok(Math.abs(got - want) <= 0.0001, `pair ${i + 1}: ${got} against ${want}`);
    assert.ok(Math.abs(deltaE00([L2, a2, b2], [L1, a1, b1]) - want) <= 0.0001, `pair ${i + 1} reversed`);
  }
});

test("the pipeline's fixed points: white and black are themselves in every way of seeing, and a colour is 0 from itself (D-149)", () => {
  assert.deepEqual(WAYS, ["normal", "protan", "deutan", "tritan"]);
  for (const way of WAYS) {
    const white = labOf("#FFFFFF", way);
    assert.ok(Math.abs(white[0] - 100) < 0.01 && Math.abs(white[1]) < 0.05 && Math.abs(white[2]) < 0.05, `${way} white ${white}`);
    const black = labOf("#000000", way);
    assert.ok(Math.abs(black[0]) < 1e-9, `${way} black ${black}`);
  }
  for (const v of Object.values(measure("#B71824", "#B71824"))) assert.equal(v, 0);
  const red = measure("#FF0000", "#00FF00");
  assert.ok(red.normal > 50 && red.protan < red.normal && red.deutan < red.normal, JSON.stringify(red), "red against green: far apart as seen normally, closer for a protan and a deutan reader");
});

test("the lists: the floor 10, the four status roles, the keep-apart list, the data colours, the finance pack's own, no exception (spec.md 4.2; D-149)", () => {
  assert.equal(FLOOR, 10);
  assert.deepEqual(STATUS, ["color.error", "color.status-warning", "color.status-success", "color.status-info"]);
  assert.deepEqual(KEEP_APART, ["color.text", "color.text-secondary", "color.icon-action", "color.link"]);
  assert.deepEqual(DATA, ["color.data-1", "color.data-2", "color.data-3", "color.data-4", "color.data-5", "color.data-6", "color.data-7"]);
  assert.deepEqual(PACK_OWN, { finance: ["finance.color.gain", "finance.color.loss"] });
  assert.deepEqual(EXCEPTIONS, []);
});

test("the floor: a made-up status pair at 9.9 in one way of seeing fails, naming the pair, the theme, the way and the value; at 10 it passes (D-149)", () => {
  const values = (protan) => ({ normal: 31.4, protan, deutan: 12.3, tritan: 36.6 });
  const pair = { label: "core", theme: "light", a: "color.status-warning", b: "color.status-success", every: true };
  assert.deepEqual(judge({ ...pair, values: values(9.9) }).problems, [
    "core light: color.status-warning vs color.status-success is 9.90 in protan, under the floor of 10 (D-149)",
  ]);
  assert.deepEqual(judge({ ...pair, values: values(10) }).problems, []);
  assert.deepEqual(judge({ ...pair, values: values(10.4) }).known, ["core light: color.status-warning vs color.status-success 10.40 in protan, under 11, close to the floor (D-150)"]);
});

test("the floor for data and pack colours: as seen normally only, simulated values reported; a close pair passes only by a recorded exception (D-149)", () => {
  const pair = { label: "finance copy", theme: "dark", a: "color.status-success", b: "finance.color.gain", every: false };
  assert.deepEqual(judge({ ...pair, values: { normal: 16.5, protan: 4.0, deutan: 4.0, tritan: 4.0 } }).problems, [], "simulated values do not fail it");
  assert.deepEqual(judge({ ...pair, values: { normal: 9.9, protan: 20, deutan: 20, tritan: 20 } }).problems, [
    "finance copy dark: color.status-success vs finance.color.gain is 9.90 as seen normally, under the floor of 10, and no exception is recorded (D-149)",
  ]);
  const exceptions = [{ label: "finance copy", theme: "dark", a: "color.status-success", b: "finance.color.gain", reason: "made-up" }];
  const excused = judge({ ...pair, values: { normal: 9.9, protan: 20, deutan: 20, tritan: 20 }, exceptions });
  assert.deepEqual(excused.problems, []);
  assert.deepEqual(excused.known, ["finance copy dark: color.status-success vs finance.color.gain 9.90 as seen normally, an exception: made-up (D-149)"]);
});

// Iteration 13, step 8 (plan decision 3; spec.md 4.2): the real files, the core and the finance copy.
test("the real pair that must pass: core light status-warning #A5721B vs status-success #558D57, 10.0 in protan, at the floor (D-150)", () => {
  const values = measure("#A5721B", "#558D57");
  assert.equal(values.protan.toFixed(1), "10.0");
  assert.ok(values.protan >= FLOOR, `${values.protan} at or over the floor`);
  assert.deepEqual(judge({ label: "core", theme: "light", a: "color.status-warning", b: "color.status-success", values, every: true }).problems, []);
});

test("the real token files pass, and the twelve pairs under 11 are reported as known, each at its recorded value: D-150's seven status pairs and, as amended, five status-against-keep-apart pairs", () => {
  const { problems, known } = checkAll(tokensDir);
  assert.deepEqual(problems, []);
  const seven = [
    ["core light", "color.status-warning", "color.status-success", "10.0", "protan"],
    ["core light", "color.error", "color.status-warning", "10.2", "deutan"],
    ["core light", "color.status-success", "color.status-info", "10.4", "tritan"],
    ["core dark", "color.status-success", "color.status-info", "10.3", "tritan"],
    ["core dark", "color.status-warning", "color.status-success", "10.3", "protan"],
    ["finance copy light", "color.status-success", "color.status-info", "10.7", "deutan"],
    ["finance copy light", "color.error", "color.status-warning", "10.9", "protan"],
  ];
  // D-150 as amended 2026-12-24 (step 8): dark icon-action and link are one colour, the dark gold, so four distinct pairs.
  // As amended 2026-12-26 (D-158): the core's text-secondary is grey, so its dark status-info pair left the list; the
  // finance copy keeps navy (D-160), and its pair.
  const five = [
    ["core dark", "color.error", "color.icon-action", "10.13", "tritan"],
    ["core dark", "color.error", "color.link", "10.13", "tritan"],
    ["finance copy dark", "color.error", "color.icon-action", "10.06", "tritan"],
    ["finance copy dark", "color.error", "color.link", "10.06", "tritan"],
    ["finance copy dark", "color.status-info", "color.text-secondary", "10.68", "protan"],
  ];
  const close = known.filter((k) => k.includes("close to the floor"));
  assert.equal(close.length, 12, close.join("\n"));
  for (const [at, a, b, value, way] of [...seven, ...five]) {
    const line = close.find((k) => k.startsWith(`${at}: ${a} vs ${b} `) && k.includes(` in ${way},`));
    assert.ok(line, `${at}: ${a} vs ${b} in ${way} reported`);
    const measured = Number(line.match(/ (\d+\.\d\d) in /)[1]);
    assert.equal(value.length === 4 ? measured.toFixed(1) : measured.toFixed(2), value, line);
  }
});

test("the distinct-check command exits 0 on the real files and ends with ok", () => {
  const run = spawnSync(process.execPath, [join(here, "distinct-check.mjs"), tokensDir], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stdout, /distinct-check: ok\n?$/);
});

// Iteration 13, step 13's Build interlude (plan section 12, finding 1): every pair's lowest value and its way of
// seeing, in the four ways for status against status and the keep-apart list, as seen normally for the rest.
test("judge gives each pair's lowest value and way: the lowest of the four ways when every way counts, else as seen normally", () => {
  const values = { normal: 30, protan: 12.5, deutan: 14, tritan: 20 };
  const base = { label: "core", theme: "light", a: "color.error", b: "color.status-warning", values };
  assert.deepEqual(judge({ ...base, every: true }).lowest, { label: "core", theme: "light", a: "color.error", b: "color.status-warning", value: 12.5, way: "protan", every: true });
  assert.deepEqual(judge({ ...base, b: "color.data-1", every: false }).lowest, { label: "core", theme: "light", a: "color.error", b: "color.data-1", value: 30, way: "normal", every: false });
});

test("checkAll gives every pair's lowest value: 216 pairs (100 in the core, 116 in the finance copy), none under the floor, twelve under 11, the same as the known items; the core's dark status-info vs text-secondary at 19.79 (D-150 as amended)", () => {
  const { pairs, known } = checkAll(tokensDir);
  assert.equal(pairs.length, 216);
  assert.equal(pairs.filter((p) => p.label === "core").length, 100);
  assert.equal(pairs.filter((p) => p.label === "finance copy").length, 116);
  assert.ok(pairs.every((p) => p.value >= FLOOR), "none under the floor");
  assert.ok(pairs.every((p) => (p.every ? WAYS.includes(p.way) : p.way === "normal")), "the way: one of four, or normal");
  const close = pairs.filter((p) => p.every && p.value < 11);
  assert.equal(close.length, 12);
  assert.equal(close.length, known.filter((k) => k.includes("close to the floor")).length);
  const left = pairs.find((p) => p.label === "core" && p.theme === "dark" && p.a === "color.status-info" && p.b === "color.text-secondary");
  assert.deepEqual([left.value.toFixed(2), left.way], ["19.79", "tritan"]);
});

test("the command's --lowest flag prints every pair's lowest value before ok; without it the output is unchanged (exit 0, the 12 close pairs, ok)", () => {
  const script = join(here, "distinct-check.mjs");
  const plain = spawnSync(process.execPath, [script, tokensDir], { encoding: "utf8" });
  const full = spawnSync(process.execPath, [script, tokensDir, "--lowest"], { encoding: "utf8" });
  for (const run of [plain, full]) {
    assert.equal(run.status, 0, run.stdout + run.stderr);
    assert.match(run.stdout, /distinct-check: ok\n?$/);
    assert.equal(run.stdout.split("\n").filter((l) => l.includes("close to the floor")).length, 12);
  }
  assert.ok(!plain.stdout.includes("distinct-check: lowest:"), "no lowest lines without the flag");
  const lowest = full.stdout.split("\n").filter((l) => l.startsWith("distinct-check: lowest: "));
  assert.equal(lowest.length, 216);
  assert.ok(lowest.includes("distinct-check: lowest: core light: color.status-warning vs color.status-success 10.01 in protan (all four ways)"), "the real pair, in the four ways");
  assert.ok(lowest.every((l) => / \d+\.\d\d (in (protan|deutan|tritan|normal) \(all four ways\)|as seen normally)$/.test(l)), "each line ends with its value and way");
  assert.deepEqual(full.stdout.split("\n").filter((l) => !l.startsWith("distinct-check: lowest: ")), plain.stdout.split("\n"), "the flag only adds lines");
});
