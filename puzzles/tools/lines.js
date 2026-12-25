// Puzzles from the games the player learns by heart in the Openings tab (library/hyperdragon.json): writes puzzles/build/your-lines.json.
//   node puzzles/tools/lines.js          after the library has changed, and then node puzzles/tools/index.js and npm run stamp
//   With --engines=1 it uses one engine instead of four, for when the PC is busy. With --engines=0 it uses none and takes seconds:
//   what Stockfish hasn't looked at yet is left out, and counted.
//
// White is a human-like bot in those games, and goes wrong now and then. Where that gives Black one clear answer (clear.js), it's a
// puzzle: White's slip is played, and you find the move. It goes on as long as Black's next move in the game is again the only good
// one. The library's own scores say where to look; Stockfish then looks again, for longer.
//
// A puzzle's id is "lines_<hash of the position before the slip>-<the slip in UCI>": it doesn't change when the library gets more games
// and their numbers move.
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { moveNumber, positionHash } from "../../coach/app/chess.js";
import { chances } from "../../coach/app/grade.js";
import { LIBRARY_URL, nodeAt, readLibrary } from "../../js/library.js";
import { GAIN, ifKnown, punished } from "./clear.js";
import { Engines, enginesAsked } from "./engine.js";
import { People, positionsOf } from "./maia.js";
import { problemWith, writeSet } from "./sets.js";

const LIBRARY = new URL(`../../${LIBRARY_URL}`, import.meta.url);
const ABOUT = GAIN - 2; // the library's scores are a little rough: look at those just below, too
const SHOWN = 4;        // how many moves of the game are shown after the last one asked, both sides'
const TWINS = 4;        // two positions with the same answer that differ in no more squares than this are one puzzle

export const readGames = (file = LIBRARY) => readLibrary(JSON.parse(readFileSync(file, "utf8")));

/** Black's winning chances from a score as the library has them: White's view, centipawns or "#3", "#-3" for a mate. */
const blackWins = (e) => (typeof e === "number" ? chances(-e) : /^#-/.test(String(e)) ? 100 : /^#/.test(String(e)) ? 0 : null);

/**
 * Where White goes wrong in the games, by the library's scores, each position and move once, the most likely game first:
 * [{ id, games (their numbers), positions (Positions up to the one it's played in), moves (UCI: the slip and what follows in the game) }].
 */
export function slipsIn(lib) {
  const found = new Map();
  for (const { no, moves } of lib.games) {
    const all = positionsOf(moves), wins = moves.map((_, i) => (i % 2 ? blackWins(nodeAt(lib, moves.slice(0, i + 1)).e) : null));
    for (let i = 2; i + 1 < moves.length; i += 2) {
      if (wins[i - 1] === null || wins[i + 1] === null || wins[i + 1] - wins[i - 1] < ABOUT) continue;
      const id = `lines_${positionHash(all[i])}-${moves[i]}`;
      if (found.has(id)) found.get(id).games.push(no);
      else found.set(id, { id, games: [no], positions: all.slice(0, i + 1), moves: moves.slice(i) });
    }
  }
  return [...found.values()];
}

/** Where a puzzle is from, in words. */
export function fromWords({ games: [no, ...more], positions, moves }) {
  const pos = positions[positions.length - 1], slip = `${moveNumber(pos)}${pos.san(pos.moveFromUci(moves[0]))}`;
  return `Game #${no} in the Openings tab, after ${slip}${more.length ? ` (${more.length === 1 ? "one more game has" : `${more.length} more games have`} it too)` : ""}`;
}

/** Whether two puzzles are the same thing twice: the same answer, on boards that hardly differ. */
function areTwins(a, b) {
  const [x, y] = [a, b].map((s) => { const before = s.positions[s.positions.length - 1]; return before.play(before.moveFromUci(s.moves[0])).board; });
  return a.moves[1] === b.moves[1] && x.reduce((n, piece, sq) => n + (piece !== y[sq] ? 1 : 0), 0) <= TWINS;
}

/** The set, and a count of what happened: { set, counts: Map(words -> number) }. */
export async function makeSet(tools, { lib = readGames(), progress = () => {} } = {}) {
  const counts = new Map(), count = (words) => counts.set(words, (counts.get(words) || 0) + 1), slips = slipsIn(lib);
  let done = 0;
  const made = await Promise.all(slips.map(async (slip) => {
    const x = await ifKnown(() => punished(tools, slip.positions, slip.moves));
    progress(++done, slips.length);
    return { ...slip, ...x };
  }));
  const kept = [];
  for (const x of made) {
    const twin = !x.no && kept.some((y) => areTwins(x, y));
    count(x.no || (twin ? "the same thing twice" : "a puzzle"));
    if (!x.no && !twin) kept.push(x);
  }
  const puzzles = kept.sort((a, b) => b.easy - a.easy || (a.id < b.id ? -1 : 1)).map((x) => ({
    id: x.id, fen: x.positions[x.positions.length - 1].fen(), moves: x.moves.slice(0, 2 * x.ask + SHOWN).join(" "), setup: 1, ask: x.ask, fine: x.fine,
    miss: Number(x.miss.toFixed(2)), from: fromWords(x),
  }));
  return {
    counts,
    set: {
      v: 1, id: "your-lines", title: "From the games you're learning", group: "openings", kind: "tactics", order: 0, side: "b", chapter: "",
      blurb: "White has just gone wrong in one of the games you learn in the Openings tab. Find the move that shows it.",
      source: { name: "The games in the Openings tab" }, puzzles,
    },
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  const tools = { engines: new Engines({ cache: "lines", workers: enginesAsked() }), people: new People({ cache: "lines" }) }, began = Date.now();
  try {
    const { set, counts } = await makeSet(tools, {
      progress: (done, all) => { if (done % 20 === 0 || done === all) console.log(`${done} of ${all}, ${Math.round((Date.now() - began) / 1000)} s`); },
    });
    for (const p of set.puzzles) { const problem = problemWith(p, set.side); if (problem) throw new Error(`${p.id}: ${problem}`); }
    console.log(`${set.id}: ${set.puzzles.length}${writeSet(set) ? " (changed)" : ""}`);
    for (const [words, n] of [...counts].sort()) console.log(`${String(n).padStart(5)}  ${words}`);
  } finally { await tools.engines.close(); }
}
