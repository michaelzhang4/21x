// What the tools that make puzzle sets share: how a set is checked, and how its file is written (puzzles/SCHEMA.md says what's in
// it). Every file has a puzzle to a line, so that a change shows up as the puzzles it touches.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildLine, position } from "../../coach/app/chess.js";

/** Where the set files are. */
export const BUILD = fileURLToPath(new URL("../build", import.meta.url));

export const LICHESS_DB = { name: "Lichess puzzle database", url: "https://database.lichess.org/#puzzles", licence: "CC0" };

const HEAD = ["v", "id", "title", "blurb", "group", "kind", "order", "side", "chapter", "source"];
const FIELDS = ["id", "fen", "moves", "setup", "ask", "also", "fine", "rating", "miss", "themes", "from", "url", "lesson", "prompt", "why", "reasons"];

const isEmpty = (x) => x === undefined || x === null || x === "" || (typeof x === "object" && !Object.keys(x).length);

/**
 * What's wrong with a puzzle, in words, or "" when it's sound: its position reads, every move is legal, there's something to find, and
 * the first moves it names are moves you could play. `side` ("w" or "b"), when it's given, is the side that should be to move.
 */
export function problemWith(p, side = "") {
  const start = position(p.fen);
  if (!start) return "the position can't be read";
  const uci = String(p.moves || "").split(" ").filter(Boolean), line = buildLine(start, uci.map((m) => ({ uci: m })));
  if (line.length < uci.length) return `move ${line.length + 1} (${uci[line.length]}) isn't legal`;
  if (line.some((x, i) => x.uci !== uci[i])) return "a move isn't written as UCI";
  const setup = p.setup ?? 0, mine = Math.ceil((uci.length - setup) / 2);
  if (!Number.isInteger(setup) || setup < 0 || mine < 1) return "there's no move to find";
  if (p.ask !== undefined && !(Number.isInteger(p.ask) && p.ask >= 1 && p.ask <= mine)) return `it asks for ${p.ask} of ${mine} moves`;
  const at = line[setup].before;
  if (side && at.turn !== (side === "b" ? 1 : 0)) return "the wrong side is to move";
  const others = [...(p.also || []), ...(p.fine || [])];
  if (new Set([uci[setup], ...others]).size !== others.length + 1) return "a first move is named twice";
  const odd = others.find((m) => !at.moveFromUci(m));
  return odd ? `${odd} isn't a move there` : "";
}

/** The text of a set's file. */
export function setText(set) {
  const head = HEAD.map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(set[k])},\n`);
  const rows = set.puzzles.map((p) => {
    const strange = Object.keys(p).find((k) => !FIELDS.includes(k));
    if (strange) throw new Error(`${set.id}, ${p.id}: puzzles have no "${strange}"`);
    return `    ${JSON.stringify(Object.fromEntries(FIELDS.filter((k) => !isEmpty(p[k]) && !(k === "setup" && !p[k])).map((k) => [k, p[k]])))}`;
  });
  return `{\n${head.join("")}  "puzzles": [\n${rows.join(",\n")}\n  ]\n}\n`;
}

/** Write a set to its file, unless it's there already just like this. Gives whether it was new. */
export function writeSet(set, dir = BUILD) {
  const missing = HEAD.find((k) => set[k] === undefined);
  if (missing) throw new Error(`${set.id} has no "${missing}"`);
  const file = join(dir, `${set.id}.json`), text = setText(set);
  if (existsSync(file) && readFileSync(file, "utf8") === text) return false;
  writeFileSync(file, text);
  return true;
}
