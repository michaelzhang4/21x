// Writes the versions in sw.js: VERSION, a hash of every app file the service worker caches, and
// COURSE, the course's lessons and guides with a hash of each. When one changes, browsers fetch the
// new files. Run after editing the app, a lesson or a guide:  npm run stamp
// (test/site.test.js fails if sw.js is out of date.)
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export function swFiles(sw) {
  const m = sw.match(/const FILES = \[([\s\S]*?)\];/);
  if (!m) throw new Error("FILES list not found in sw.js");
  return [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
}

/** The lessons and guides in sw.js: { "coach/build/index.json": hash, ... }. */
export function swCourse(sw) {
  const m = sw.match(/const COURSE = (\{[\s\S]*?\});/);
  if (!m) throw new Error("COURSE list not found in sw.js");
  return JSON.parse(m[1].replace(/,\s*\}$/, "}"));
}

export function computeVersion(sw = readFileSync(join(root, "sw.js"), "utf8")) {
  const hash = createHash("sha256");
  for (const f of swFiles(sw)) {
    if (f.endsWith("/")) continue; // a folder's index.html, which is in the list by its name too
    hash.update(f + "\0");
    hash.update(readFileSync(join(root, f)));
  }
  return hash.digest("hex").slice(0, 12);
}

/** The lessons and guides there are now, as swCourse gives them. */
export function computeCourse() {
  const files = ["coach/build", "coach/knowledge"].flatMap((dir) => readdirSync(join(root, dir)).filter((f) => /\.(json|md)$/.test(f)).sort().map((f) => `${dir}/${f}`));
  return Object.fromEntries(files.map((f) => [f, createHash("sha256").update(readFileSync(join(root, f))).digest("hex").slice(0, 12)]));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const path = join(root, "sw.js");
  const sw = readFileSync(path, "utf8");
  const version = computeVersion(sw), course = computeCourse();
  const list = Object.entries(course).map(([f, hash]) => `  ${JSON.stringify(f)}: "${hash}",\n`).join("");
  writeFileSync(path, sw.replace(/const VERSION = "[^"]*";/, `const VERSION = "${version}";`)
    .replace(/const COURSE = \{[\s\S]*?\};/, `const COURSE = {\n${list}};`));
  console.log(`sw.js VERSION = ${version}, with ${Object.keys(course).length} files of lessons and guides`);
}
