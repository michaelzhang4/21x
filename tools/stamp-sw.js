// Writes the versions in sw.js: in FILES a hash of every app file the service worker caches (the names are put in by hand), VERSION,
// which stands for all of those, and COURSE, the course's lessons and guides and the puzzle sets with a hash of each. When one changes,
// browsers fetch the new files; one that doesn't match its hash isn't kept, and a new version isn't installed with it. So run this after
// editing the app, a lesson, a guide or a set:  npm run stamp      (test/site.test.js fails if sw.js is out of date.)
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** The app's files in sw.js: { "./": hash, "index.html": hash, ... }. */
export const swFiles = (sw) => read(sw, "FILES");
/** The lessons, guides and puzzle sets in sw.js: { "coach/build/index.json": hash, ... }. */
export const swCourse = (sw) => read(sw, "COURSE");

function read(sw, name) {
  const m = sw.match(listOf(name));
  if (!m) throw new Error(`${name} not found in sw.js`);
  return JSON.parse(m[1].replace(/,\s*\}$/, "}"));
}
const listOf = (name) => new RegExp(`const ${name} = (\\{[\\s\\S]*?\\});`);

/** A file's hash, as a browser will find it. (A folder stands for its index.html.) */
export function hashOf(file, bytes = readFileSync(join(root, file.endsWith("/") ? `${file}index.html` : file))) {
  // Git stores text with \n (see .gitattributes), so that's how the site serves it. The hash of a file with \r\n would never match there,
  // and no browser would ever get the new version.
  if (/\.(html|css|js|json|md|webmanifest)$/.test(file) && bytes.includes("\r\n")) throw new Error(`${file} has Windows line endings (CRLF). Save it with LF, as it will be served, and stamp again.`);
  return createHash("sha256").update(bytes).digest("hex").slice(0, 12);
}

/** The app's files as they are now, as swFiles gives them. */
export const computeFiles = (sw) => Object.fromEntries(Object.keys(swFiles(sw)).map((f) => [f, hashOf(f)]));
export const computeVersion = (files) => createHash("sha256").update(JSON.stringify(files)).digest("hex").slice(0, 12);

/** The lessons, guides and puzzle sets there are now, as swCourse gives them. */
export function computeCourse() {
  const files = ["coach/build", "coach/knowledge", "puzzles/build"].flatMap((dir) => readdirSync(join(root, dir)).filter((f) => /\.(json|md)$/.test(f)).sort().map((f) => `${dir}/${f}`));
  return Object.fromEntries(files.map((f) => [f, hashOf(f)]));
}

/** sw.js with everything in it as it is now. */
export function stamp(sw) {
  const files = computeFiles(sw), course = computeCourse();
  const list = (name, hashes) => `const ${name} = {\n${Object.entries(hashes).map(([f, hash]) => `  ${JSON.stringify(f)}: "${hash}",\n`).join("")}};`;
  return sw.replace(/const VERSION = "[^"]*";/, `const VERSION = "${computeVersion(files)}";`)
    .replace(listOf("FILES"), list("FILES", files)).replace(listOf("COURSE"), list("COURSE", course));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const path = join(root, "sw.js"), sw = stamp(readFileSync(path, "utf8")), count = (hashes) => Object.keys(hashes).length;
  writeFileSync(path, sw);
  console.log(`sw.js VERSION = ${computeVersion(swFiles(sw))}: ${count(swFiles(sw))} app files, and ${count(swCourse(sw))} files of lessons, guides and puzzles`);
}
