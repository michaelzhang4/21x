// Results that took long to work out, kept in a file in puzzles/tools/cache/ (it isn't part of the project): one to a line, written
// as they come, so a tool that was stopped goes on from there. Used by engine.js and maia.js. The file is only ever written to with a
// new result: whoever just wants to know what's there can look while another run is still adding to it.
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const CACHE = fileURLToPath(new URL("./cache/", import.meta.url));

export class Kept {
  /** name: the file's, without its ending ("" keeps things for this run only). */
  constructor(name = "", folder = CACHE) {
    this.file = name ? join(folder, `${name}.jsonl`) : "";
    this.map = new Map();
    if (!this.file || !existsSync(this.file)) return;
    const text = readFileSync(this.file, "utf8");
    for (const line of text.split("\n")) {
      try {
        const { at, ...rest } = JSON.parse(line);
        if (typeof at === "string") this.map.set(at, rest);
      } catch { /* empty, or half a line because the PC went down: that costs only itself */ }
    }
    this.isTorn = text !== "" && !text.endsWith("\n"); // (the next result has to start a line of its own)
  }

  has(at) { return this.map.has(at); }
  get(at) { return this.map.get(at); }

  /** Keep a result (an object) under a name. */
  keep(at, result) {
    this.map.set(at, result);
    if (!this.file) return;
    mkdirSync(dirname(this.file), { recursive: true });
    appendFileSync(this.file, `${this.isTorn ? "\n" : ""}${JSON.stringify({ at, ...result })}\n`);
    this.isTorn = false;
  }
}
