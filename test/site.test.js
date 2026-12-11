// Checks the pieces that make the app work offline fit together: everything the page loads is
// cached by sw.js, sw.js's VERSION is current, and config.js matches the model file.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { computeVersion, swFiles } from "../tools/stamp-sw.js";
import { MODEL_BYTES, MODEL_CACHE, MODEL_FILE, MODEL_URL, MODEL_VERSION, LEVELS } from "../js/config.js";

const root = new URL("../", import.meta.url);
const read = (f) => readFileSync(new URL(f, root));
const sw = read("sw.js").toString();
const files = swFiles(sw);

test("sw.js VERSION is up to date (run: npm run stamp)", () => {
  const stamped = sw.match(/const VERSION = "([^"]*)";/)[1];
  assert.equal(stamped, computeVersion(sw));
});

test("every file the service worker caches exists", () => {
  for (const f of files) if (f !== "./") assert.ok(existsSync(new URL(f, root)), f);
});

test("every app file is cached for offline use", () => {
  const app = ["index.html", "app.css", "pieces.css", "manifest.webmanifest",
    ...readdirSync(new URL("js/", root)).filter((f) => f.endsWith(".js")).map((f) => "js/" + f)];
  for (const f of app) assert.ok(files.includes(f), `${f} missing from sw.js FILES`);
  // ...and everything index.html and the manifest point at.
  const html = read("index.html").toString();
  for (const [, ref] of html.matchAll(/(?:href|src)="([^"#:]+)"/g)) assert.ok(files.includes(ref), `${ref} (from index.html)`);
  const manifest = JSON.parse(read("manifest.webmanifest"));
  for (const icon of manifest.icons) assert.ok(files.includes(icon.src), icon.src);
});

test("manifest icons are PNGs of the stated size", () => {
  const manifest = JSON.parse(read("manifest.webmanifest"));
  for (const icon of manifest.icons) {
    const png = read(icon.src);
    assert.equal(png.subarray(1, 4).toString(), "PNG", icon.src);
    const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
    assert.equal(`${w}x${h}`, icon.sizes, icon.src);
  }
});

test("config.js matches the model file and the caches", () => {
  const model = read(MODEL_FILE);
  assert.equal(model.length, MODEL_BYTES);
  assert.equal(createHash("sha256").update(model).digest("hex").slice(0, 12), MODEL_VERSION);
  assert.equal(MODEL_URL, `${MODEL_FILE}?v=${MODEL_VERSION}`);
  assert.match(sw, new RegExp(`const MODEL_CACHE = "${MODEL_CACHE}";`));
  assert.ok(!files.some((f) => f.startsWith("model/")), "the model is cached by the engine worker, not sw.js");
});

test("bots from 1000 to 2000", () => {
  assert.deepEqual(LEVELS, [1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900, 2000]);
});
