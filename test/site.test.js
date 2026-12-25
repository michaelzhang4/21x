// Checks the pieces that make the app work offline fit together: everything the page loads is
// cached by sw.js, sw.js's versions are current, and config.js matches the model files.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { computeCourse, computeFiles, computeVersion, hashOf, swCourse, swFiles } from "../tools/stamp-sw.js";
import { MODEL_BYTES, MODEL_CACHE, MODEL_PARTS, MODEL_VERSION, LEVELS } from "../js/config.js";

const root = new URL("../", import.meta.url);
const read = (f) => readFileSync(new URL(f, root));
const sw = read("sw.js").toString();
const files = Object.keys(swFiles(sw));

test("sw.js has the hash of every app file as it is now, and VERSION goes with them (run: npm run stamp)", () => {
  assert.deepEqual(swFiles(sw), computeFiles(sw));
  assert.equal(sw.match(/const VERSION = "([^"]*)";/)[1], computeVersion(swFiles(sw)));
  assert.equal(swFiles(sw)["./"], swFiles(sw)["index.html"], "the address itself is the page");
});

test("a file that the site would serve with other line endings than it has here isn't stamped: no browser would take it", () => {
  assert.throws(() => hashOf("js/app.js", Buffer.from("one\r\ntwo\r\n")), /js\/app\.js has Windows line endings/);
  assert.equal(hashOf("js/app.js", Buffer.from("one\ntwo\n")), createHash("sha256").update("one\ntwo\n").digest("hex").slice(0, 12));
  assert.match(hashOf("icon-180.png", Buffer.from("\x89PNG\r\n\x1a\n", "latin1")), /^[0-9a-f]{12}$/, "a picture may have those bytes in it");
});

test("sw.js has every lesson, guide and puzzle set, as they are now (run: npm run stamp)", () => {
  const course = swCourse(sw);
  assert.deepEqual(course, computeCourse());
  assert.ok(course["coach/build/index.json"] && course["coach/knowledge/index.json"]);
  const { chapters } = JSON.parse(read("coach/build/index.json"));
  for (const c of chapters) assert.ok(course[`coach/build/${c.id}.json`], `the chapter ${c.id}`);
  const { guides } = JSON.parse(read("coach/knowledge/index.json"));
  for (const g of guides) assert.ok(course[`coach/knowledge/${g.id}.md`], `the guide ${g.id}`);
  const { sets } = JSON.parse(read("puzzles/build/index.json"));
  for (const s of sets) assert.ok(course[`puzzles/build/${s.id}.json`], `the puzzles in ${s.id}`);
  assert.equal(Object.keys(course).filter((f) => f.startsWith("puzzles/build/")).length, sets.length + 1, "a set that isn't in the list (run: node puzzles/tools/index.js)");
  assert.ok(!files.some((f) => f in course), "what's kept is in one place, not two");
});

test("every file the service worker caches exists", () => {
  for (const f of files) if (f !== "./") assert.ok(existsSync(new URL(f, root)), f);
});

test("every app file is cached for offline use", () => {
  const app = ["index.html", "app.css", "pieces.css", "manifest.webmanifest",
    ...readdirSync(new URL("js/", root)).filter((f) => f.endsWith(".js")).map((f) => "js/" + f),
    // The course's code (its lessons and guides are the test above), and the page it used to have.
    ...readdirSync(new URL("coach/app/", root)).filter((f) => /\.(js|css)$/.test(f)).map((f) => "coach/app/" + f), "coach/", "coach/index.html",
    // The puzzles' code (their sets are the test above too).
    ...readdirSync(new URL("puzzles/app/", root)).filter((f) => /\.(js|css)$/.test(f)).map((f) => "puzzles/app/" + f),
    // Stockfish (analysis) and the opening library.
    ...readdirSync(new URL("vendor/stockfish/", root)).filter((f) => /\.(js|wasm)$/.test(f)).map((f) => "vendor/stockfish/" + f),
    ...readdirSync(new URL("library/", root)).filter((f) => f.endsWith(".json")).map((f) => "library/" + f)];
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

test("config.js matches the model files and the caches", () => {
  const sha = (b) => createHash("sha256").update(b).digest("hex");
  const parts = MODEL_PARTS.map((p) => {
    const bytes = read(p.file);
    assert.equal(bytes.length, p.bytes, p.file);
    assert.equal(sha(bytes).slice(0, 16), p.sha256, p.file);
    assert.ok(bytes.length < 50e6, `${p.file}: GitHub warns about files over 50 MB`);
    return bytes;
  });
  assert.equal(sha(Buffer.concat(parts)).slice(0, 12), MODEL_VERSION);
  assert.equal(MODEL_BYTES, parts.reduce((s, b) => s + b.length, 0));
  // Nothing stale left in model/.
  const listed = MODEL_PARTS.map((p) => p.file);
  for (const f of readdirSync(new URL("model/", root))) if (f.endsWith(".bin")) assert.ok(listed.includes("model/" + f), `model/${f} isn't in config.js`);
  assert.match(sw, new RegExp(`const MODEL_CACHE = "${MODEL_CACHE}";`));
  assert.ok(!files.some((f) => f.startsWith("model/")), "the model is cached by the engine worker, not sw.js");
});

test("bots from 1000 to 2500", () => {
  assert.deepEqual(LEVELS, [1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900, 2000, 2100, 2200, 2300, 2400, 2500]);
});
