// The app's model file read from model/ (the parts listed in js/config.js, joined in order), for
// the tests and tools that run Maia in Node.
import { readFileSync } from "node:fs";
import { MODEL_PARTS } from "../js/config.js";

export function readModelFile() {
  const joined = Buffer.concat(MODEL_PARTS.map((p) => readFileSync(new URL(`../${p.file}`, import.meta.url))));
  return new Uint8Array(joined.buffer, joined.byteOffset, joined.length);
}
