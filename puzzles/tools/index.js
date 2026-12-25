// The list of the puzzle sets: writes puzzles/build/index.json from the set files beside it and nothing else. To leave a set out,
// delete its file and run this again, and then `npm run stamp`.
//   node puzzles/tools/index.js
import { existsSync, readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { today } from "../../js/library.js";
import { packIds } from "../app/pack.js";
import { BUILD } from "./sets.js";

const GROUPS = [
  { id: "openings", title: "Your openings", blurb: "Tactics from the positions your openings lead to, a set for each of them." },
  { id: "attack", title: "Attacking openings", blurb: "Give something up and attack early. The study picked these by the points it expects from them for a 1900 against 2200 to 2500, not by what an engine thinks of them." },
  { id: "lessons", title: "From the lessons", blurb: "The positions of the course: what would you play?" },
  { id: "woodpecker", title: "The Woodpecker Method", blurb: "One set, solved over and over, faster each time." },
  { id: "drills", title: "Opening lines", blurb: "Lines to know by heart, from the first move." },
  { id: "games", title: "Your own games", blurb: "Chances you had in games you played." },
];

// Themes that say how long a puzzle is, where in the game it comes from or how much it wins, but not what it's about.
const NOT_IDEAS = new Set(["oneMove", "short", "long", "veryLong", "opening", "middlegame", "endgame", "equality", "advantage", "crushing",
  "master", "masterVsMaster", "superGM"]);
const THEMES = 8;

/** Every set in a folder, in the order they're shown. */
export function readSets(dir = BUILD) {
  const place = (s) => GROUPS.findIndex((g) => g.id === s.group);
  const sets = readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "index.json").sort().map((f) => {
    let set;
    try { set = JSON.parse(readFileSync(join(dir, f), "utf8")); } catch (e) { throw new Error(`${f}: ${e.message}`); }
    if (`${set.id}.json` !== f) throw new Error(`${f} says it's the set "${set.id}"`);
    if (place(set) < 0) throw new Error(`${f} is in a group that doesn't exist: "${set.group}"`);
    return set;
  });
  return sets.sort((a, b) => place(a) - place(b) || a.order - b.order || (a.id < b.id ? -1 : 1));
}

/** A set as it's listed: what it is, and what's in it. */
function entry({ id, title, blurb, group, kind, order, side, chapter, source, puzzles }) {
  const ratings = puzzles.map((p) => p.rating).filter((r) => r > 0).sort((a, b) => a - b);
  const counts = new Map();
  for (const t of puzzles.flatMap((p) => p.themes || [])) if (!NOT_IDEAS.has(t)) counts.set(t, (counts.get(t) || 0) + 1);
  const themes = [...counts].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, THEMES);
  return {
    id, title, blurb, group, kind, order, side, chapter, source, count: puzzles.length,
    ...(ratings.length ? { rating: [ratings[0], ratings[ratings.length >> 1], ratings[ratings.length - 1]] } : {}),
    ...(themes.length ? { themes } : {}),
    ids: packIds(puzzles.map((p) => p.id)), // so that the front page can say how far you are without loading the sets
  };
}

/** The text of the list of the sets in a folder. Its date only changes when something else does. */
export function indexText(dir = BUILD) {
  const sets = readSets(dir).map(entry), groups = GROUPS.filter((g) => sets.some((s) => s.group === g.id));
  const text = (built) => `{\n  "v": 1,\n  "built": ${JSON.stringify(built)},\n  "groups": [\n${rows(groups)}\n  ],\n  "sets": [\n${rows(sets)}\n  ]\n}\n`;
  const file = join(dir, "index.json"), was = existsSync(file) ? readFileSync(file, "utf8") : "";
  const same = text((/"built": "([\d-]+)"/.exec(was) || [])[1]);
  return same === was ? was : text(today());
}
const rows = (list) => list.map((x) => `    ${JSON.stringify(x)}`).join(",\n");

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  const text = indexText(), { sets } = JSON.parse(text);
  writeFileSync(join(BUILD, "index.json"), text);
  for (const s of sets) console.log(`${s.group.padEnd(11)}${s.id.padEnd(34)}${String(s.count).padStart(5)}  ${s.rating ? s.rating.join("-") : ""}`);
  console.log(`${sets.length} sets, ${sets.reduce((n, s) => n + s.count, 0)} puzzles`);
}
