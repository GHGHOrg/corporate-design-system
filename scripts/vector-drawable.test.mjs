// Tests of scripts/vector-drawable.mjs (iteration 12, step 5; spec.md 5; decisions.md D-47, D-83, D-86, D-124): the
// converter of Lucide's SVGs to Android vector drawables, each element on made-up input, every real source file, the
// refusals, and the lasting guard of D-83.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { pathData, elementPath, parseSvg, toVectorDrawable, checkDrawable } from "./vector-drawable.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const icons = join(here, "..", "icons");
const HEADER = `<svg\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n`;
const svg = (body, header = HEADER) => `${header}${body}\n</svg>\n`;

test("path data is written again with explicit separators, every command and number kept", () => {
  assert.equal(pathData("M16 20V4a2 2 0 0 0-2-2h-4"), "M16 20 V4 a2 2 0 0 0 -2 -2 h-4");
  assert.equal(pathData("M21 12c.552 0 1.005-.449.95-.998"), "M21 12 c0.552 0 1.005 -0.449 0.95 -0.998", "a second dot and a minus each start a number");
  assert.equal(pathData("m5 12 7-7 7 7"), "m5 12 l7 -7 l7 7", "an implicit repeat after m is l");
  assert.equal(pathData("M2 2L4 4 6 6z"), "M2 2 L4 4 L6 6 z");
  assert.equal(pathData("M12 16v-4"), "M12 16 v-4");
  assert.equal(pathData("M21.21 15.89A10 10 0 1 1 8 2.83"), "M21.21 15.89 A10 10 0 1 1 8 2.83");
});

test("path data refused: a bad arc flag, leftover text, a wrong number of arguments, no command first", () => {
  assert.throws(() => pathData("M0 0a1 1 0 2 0 1 1"), /an arc flag must be 0 or 1/);
  assert.throws(() => pathData("M0 0a1 1 0 01 1 1"), /an arc flag must be 0 or 1/, "compact flags are not guessed");
  assert.throws(() => pathData("M0 0 L1 1 #"), /cannot read/);
  assert.throws(() => pathData("M0 0 L1"), /L needs 2 numbers per group/);
  assert.throws(() => pathData("0 0 L1 1"), /must start with a command/);
});

test("each element becomes path data: circle, rect without and with rx, rect with rx and ry, line", () => {
  assert.equal(elementPath("circle", { cx: "12", cy: "12", r: "10" }), "M2 12 A10 10 0 1 0 22 12 A10 10 0 1 0 2 12 Z");
  assert.equal(elementPath("circle", { cx: "12", cy: "5", r: "1" }), "M11 5 A1 1 0 1 0 13 5 A1 1 0 1 0 11 5 Z");
  assert.equal(elementPath("rect", { x: "3", y: "3", width: "18", height: "4" }), "M3 3 H21 V7 H3 Z");
  assert.equal(elementPath("rect", { width: "20", height: "14", x: "2", y: "6", rx: "2" }), "M4 6 H20 A2 2 0 0 1 22 8 V18 A2 2 0 0 1 20 20 H4 A2 2 0 0 1 2 18 V8 A2 2 0 0 1 4 6 Z", "briefcase's rect, ry taken from rx");
  assert.equal(elementPath("rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2" }), "M5 11 H19 A2 2 0 0 1 21 13 V20 A2 2 0 0 1 19 22 H5 A2 2 0 0 1 3 20 V13 A2 2 0 0 1 5 11 Z", "lock's rect");
  assert.equal(elementPath("rect", { width: "4", height: "10", x: "0", y: "0", rx: "3", ry: "1" }), "M2 0 H2 A2 1 0 0 1 4 1 V9 A2 1 0 0 1 2 10 H2 A2 1 0 0 1 0 9 V1 A2 1 0 0 1 2 0 Z", "rx clamped to half the width");
  assert.equal(elementPath("rect", { width: "4", height: "10", x: "0", y: "0", rx: "5" }), "M2 0 H2 A2 5 0 0 1 4 5 V5 A2 5 0 0 1 2 10 H2 A2 5 0 0 1 0 5 V5 A2 5 0 0 1 2 0 Z", "ry taken from rx as written (5), then each clamped to its own half side: rx 2, ry 5");
  assert.equal(elementPath("rect", { width: "10", height: "4", x: "0", y: "0", ry: "5" }), "M5 0 H5 A5 2 0 0 1 10 2 V2 A5 2 0 0 1 5 4 H5 A5 2 0 0 1 0 2 V2 A5 2 0 0 1 5 0 Z", "and rx taken from ry as written: rx 5, ry 2");
  assert.equal(elementPath("line", { x1: "12", x2: "12.01", y1: "16", y2: "16" }), "M12 16 L12.01 16");
  assert.equal(elementPath("path", { d: "M12 5v14" }), "M12 5 v14");
});

test("refused: an element other than path, circle, rect and line, an unknown attribute, a header unlike Lucide's, text or a comment", () => {
  for (const tag of ["polyline", "polygon", "ellipse", "g"]) {
    assert.throws(() => parseSvg(svg(`  <${tag} points="1 1" />`), "made-up"), new RegExp(`made-up: <${tag}> is not converted`));
  }
  assert.throws(() => parseSvg(svg('  <path d="M0 0" class="x" />'), "made-up"), /made-up: <path> attribute class is not converted/);
  assert.throws(() => parseSvg(svg('  <circle cx="1" cy="1" />'), "made-up"), /made-up: <circle> needs r/);
  assert.throws(() => parseSvg(svg('  <path d="M0 0" />', HEADER.replace('stroke-width="2"', 'stroke-width="1.5"')), "made-up"), /made-up: the <svg> header's stroke-width is "1\.5", not "2"/);
  assert.throws(() => parseSvg(svg('  <path d="M0 0" />', HEADER.replace('  fill="none"\n', "")), "made-up"), /made-up: the <svg> header lacks fill/);
  assert.throws(() => parseSvg(svg('  <path d="M0 0" />', HEADER.replace(">\n", ' transform="scale(2)"\n>\n')), "made-up"), /made-up: the <svg> header's attribute transform is not converted/);
  assert.throws(() => parseSvg(svg("  <!-- a note -->\n  <path d=\"M0 0\" />"), "made-up"), /made-up: cannot read/);
  assert.throws(() => parseSvg(svg("  text\n  <path d=\"M0 0\" />"), "made-up"), /made-up: cannot read/);
});

test("the drawable: 24 dp, a 24 viewport, stroke 2 in black, round caps and joins, no fill, autoMirrored only when asked", () => {
  const plain = toVectorDrawable(svg('  <path d="m6 9 6 6 6-6" />'), { name: "expand", source: "chevron-down" });
  assert.equal(plain, [
    '<?xml version="1.0" encoding="utf-8"?>',
    "<!-- Corporate Design System: the expand icon (Lucide chevron-down) as an Android vector drawable (spec.md 5). Generated from icons/; do not edit. -->",
    '<vector xmlns:android="http://schemas.android.com/apk/res/android"',
    '    android:width="24dp"',
    '    android:height="24dp"',
    '    android:viewportWidth="24"',
    '    android:viewportHeight="24">',
    "    <path",
    '        android:pathData="m6 9 l6 6 l6 -6"',
    '        android:strokeColor="#FF000000"',
    '        android:strokeWidth="2"',
    '        android:strokeLineCap="round"',
    '        android:strokeLineJoin="round" />',
    "</vector>",
    "",
  ].join("\n"));
  const mirrored = toVectorDrawable(svg('  <path d="m15 18-6-6 6-6" />'), { name: "previous", source: "chevron-left", mirror: true });
  assert.match(mirrored, /    android:viewportHeight="24"\n    android:autoMirrored="true">/);
  assert.doesNotMatch(plain, /autoMirrored/);
  assert.doesNotMatch(plain, /fillColor/);
});

const sources = () => [join(icons, "lucide"), join(icons, "finance", "lucide")].flatMap((dir) => readdirSync(dir).filter((f) => f.endsWith(".svg")).map((f) => join(dir, f)));

test("all 27 source files convert, each element to one path, and each drawable passes the guard", () => {
  const files = sources();
  assert.equal(files.length, 27, "the core's 24 and the finance pack's 3");
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    const drawable = toVectorDrawable(text, { name: "made-up", source: file });
    const elements = text.match(/<(path|circle|rect|line)\b/g).length;
    assert.equal((drawable.match(/<path\n/g) ?? []).length, elements, file);
    assert.deepEqual(checkDrawable(drawable, file), [], file);
  }
});

test("the lasting guard of D-83 fails a drawable for each of its rules, naming it", () => {
  const good = toVectorDrawable(svg('  <path d="M12 5v14" />'), { name: "made-up", source: "made-up" });
  assert.deepEqual(checkDrawable(good, "good.xml"), []);
  const cases = [
    [good.replace('android:strokeWidth="2"', 'android:strokeWidth="1.5"'), /bad\.xml: strokeWidth "1\.5", not "2" \(D-83\)/],
    [good.replace('android:viewportWidth="24"', 'android:viewportWidth="20"'), /bad\.xml: viewportWidth "20", not "24" \(D-83\)/],
    [good.replace('android:viewportHeight="24"', 'android:viewportHeight="20"'), /bad\.xml: viewportHeight "20", not "24" \(D-83\)/],
    [good.replace('android:strokeLineCap="round"', 'android:strokeLineCap="butt"'), /bad\.xml: strokeLineCap "butt", not "round" \(D-83\)/],
    [good.replace('android:strokeLineJoin="round"', 'android:strokeLineJoin="miter"'), /bad\.xml: strokeLineJoin "miter", not "round" \(D-83\)/],
    [good.replace('android:strokeColor="#FF000000"', 'android:fillColor="#FF000000"\n        android:strokeColor="#FF000000"'), /bad\.xml: a fill \(fillColor\); the icons have none \(D-83\)/],
    [good.replace('        android:strokeWidth="2"\n', ""), /bad\.xml: strokeWidth missing, not "2" \(D-83\)/],
  ];
  for (const [xml, message] of cases) assert.match(checkDrawable(xml, "bad.xml").join("\n"), message);
});
