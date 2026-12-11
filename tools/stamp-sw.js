// Writes VERSION in sw.js: a hash of every file the service worker caches, so changing any of
// them makes browsers fetch the new versions. Run after editing the app:  npm run stamp
// (test/site.test.js fails if sw.js is out of date.)
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export function swFiles(sw) {
  const m = sw.match(/const FILES = \[([\s\S]*?)\];/);
  if (!m) throw new Error("FILES list not found in sw.js");
  return [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
}

export function computeVersion(sw = readFileSync(join(root, "sw.js"), "utf8")) {
  const hash = createHash("sha256");
  for (const f of swFiles(sw)) {
    if (f === "./") continue;
    hash.update(f + "\0");
    hash.update(readFileSync(join(root, f)));
  }
  return hash.digest("hex").slice(0, 12);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const path = join(root, "sw.js");
  const sw = readFileSync(path, "utf8");
  const version = computeVersion(sw);
  writeFileSync(path, sw.replace(/const VERSION = "[^"]*";/, `const VERSION = "${version}";`));
  console.log(`sw.js VERSION = ${version}`);
}
