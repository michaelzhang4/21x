// Chessbird's sets, made into ours. Chessbird (github.com/michaelzhang4/Chessbird) is the app the Puzzles tab grew out of. What the
// player did there comes over by the ids of its sets and puzzles, so those stay exactly as they were.
//   node puzzles/tools/chessbird.js <the folder of a Chessbird checkout> [the ids of the sets to make] [--engines=1 | --so-far]
// Then: node puzzles/tools/index.js, npm run stamp.
// The first time Stockfish needs about an hour for the books (fair.js), with four engines unless you say otherwise. It goes on where it
// stopped: what it found is kept. With --so-far no engine is used, and the sets are made at once from what has been found up to now; the
// rest stays as it is in the book. That only reads what's kept, so it can be done while another run is still searching.
import { readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildLine, position } from "../../coach/app/chess.js";
import { Engines, enginesAsked } from "./engine.js";
import { fair } from "./fair.js";
import { LICHESS_DB, problemWith, writeSet } from "./sets.js";

const study = (name, id) => ({ name: `Lichess study: ${name}`, url: `https://lichess.org/study/${id}` });
const lichessPuzzle = (p) => ({ rating: p.rating, themes: p.themes, from: `Lichess puzzle ${p.id.slice("lichess_".length)}`, url: `https://lichess.org/training/${p.id.slice("lichess_".length)}` });
const fromBook = (p) => ({ from: "The Woodpecker Method, in a Lichess study", url: p.sourceUrl });
const fromStudy = (p) => ({ from: "A Lichess study", url: p.sourceUrl });
// Its ratings are the player's own at the time and say nothing about the puzzle; "missed" and "found" aren't Lichess's themes.
const fromGame = (p) => ({ themes: p.themes.filter((t) => t !== "missed" && t !== "found"), from: `Your own game: you ${p.themes.includes("missed") ? "missed this" : "found it"}`, url: p.sourceUrl });

// unfair: only the exact move of the book or the engine counted, so Stockfish says which others are as good, and how much to ask.
const SETS = [
  { id: "dragon-complex-tactics", group: "openings", order: 20, kind: "tactics", title: "Dragon tactics, for both sides", about: lichessPuzzle, source: LICHESS_DB,
    blurb: "From every kind of Dragon, to solve as White or as Black. Mostly quick mates: a good warm-up." },
  { id: "hyperaccelerated-dragon-tactics", group: "openings", order: 21, kind: "tactics", title: "Hyperaccelerated Dragon tactics, for both sides", about: lichessPuzzle, source: LICHESS_DB,
    blurb: "From games with your own second move, ...g6, to solve as White or as Black. Most of them are easy." },
  { id: "the-woodpecker-method", group: "woodpecker", order: 1, kind: "tactics", title: "The Woodpecker Method", about: fromBook, unfair: true,
    // Some of the easy exercises of the book come from two studies that were added last. Their place is with the other easy ones.
    early: { studies: ["bnXEED1V", "1iCUxzuS"], before: "the-woodpecker-method_0254" },
    source: { name: "Lichess studies of the book by Axel Smith and Hans Tikkanen", url: "https://lichess.org/study/fmCGaziQ" },
    blurb: "Combinations to solve again and again, faster each time, until you just see them. The easy ones come first." },
  { id: "the-woodpecker-method-2", group: "woodpecker", order: 2, kind: "tactics", title: "The Woodpecker Method 2", about: fromBook, unfair: true,
    source: { name: "Lichess studies of the second book, by Axel Smith and Hans Tikkanen", url: "https://lichess.org/study/7lgJQReM" },
    blurb: "The second book is more about position than about combinations: find the move that makes yours better." },
  { id: "had-repertoire-1", group: "drills", order: 1, kind: "drill", side: "b", title: "The Hyperaccelerated Dragon", about: fromStudy, source: study("Hyper-Accelerated Dragon Repertoire", "VV8eF6Ge"),
    blurb: "A whole repertoire: the open Dragon, the Maroczy Bind, 4.Qxd4, the Alapin, the Closed Sicilian and the gambits." },
  { id: "had-repertoire-2", group: "drills", order: 2, kind: "drill", side: "b", title: "The bishop on c4, and the Maroczy Bind", about: fromStudy, source: study("Hyperaccelerated Dragon", "sD7T4Seb"),
    blurb: "White's two main tries after 4.Nxd4, in depth." },
  { id: "dragon-yugoslav-accelerated", group: "drills", order: 3, kind: "drill", side: "b", chapter: "dragon-attack", title: "The Yugoslav Attack: Accelerated Dragon", about: fromStudy, source: study("Yugoslav Accelerated Dragon", "0SYyUJIx"),
    blurb: "White plays Be3 with Bc4 or f3, and your d-pawn is still at home, so ...d5 can come in one move." },
  { id: "dragon-yugoslav-attack", group: "drills", order: 4, kind: "drill", side: "b", chapter: "dragon-attack", title: "The Yugoslav Attack: classical Dragon", about: fromStudy, source: study("Dragon Yugoslav", "UEAlHDey"),
    blurb: "The same attack with ...d6 already played: White castles long, and both sides go for the king." },
  { id: "chesscom-jendire-tactics", group: "games", order: 1, kind: "tactics", title: "From your own games", about: fromGame, unfair: true, source: { name: "Your rapid games on chess.com", url: "https://www.chess.com" },
    blurb: "Moments when you had a chance: those you missed, and those you found." },
];

/** A set of Chessbird's as ours: { set, dropped: [[id, what's wrong with it]] }. */
export function convert({ early, about, unfair, ...ours }, theirs) {
  const dropped = [];
  let puzzles = theirs.puzzles.map((p) => {
    const start = position(p.fen); // written afresh: a few of the studies' positions claim castling rights that can't be
    return { id: p.id, fen: start ? start.fen() : p.fen, moves: p.moves.join(" "), setup: p.setupMoveFirst ? 1 : 0, ...about(p) };
  }).filter((p, i) => {
    const wrong = problemWith(p, theirs.puzzles[i].solverColor);
    if (wrong) dropped.push([p.id, wrong]);
    return !wrong;
  });
  if (early) {
    const goes = (p) => early.studies.some((s) => p.url.includes(`/study/${s}/`)) && p.id > early.before;
    const moving = puzzles.filter(goes), rest = puzzles.filter((p) => !goes(p)), at = rest.findIndex((p) => p.id >= early.before);
    puzzles = [...rest.slice(0, at), ...moving, ...rest.slice(at)];
  }
  return { set: { v: 1, side: "", chapter: "", ...ours, puzzles }, dropped };
}

/** Every puzzle of a set judged by Stockfish: what else is right, and how far to ask. One whose own answer is plainly bad goes. Gives the verdicts. */
async function makeFair(engines, set, dropped, soFar) {
  const found = await Promise.all(set.puzzles.map((p) => fair(engines, p, { soFar })));
  set.puzzles = set.puzzles.flatMap((p, i) => {
    const { also, fine, ask, bad, worse, better } = found[i];
    if (!bad) return [{ ...p, also, fine, ...(ask ? { ask } : {}) }];
    const [{ san }] = buildLine(position(p.fen), [{ uci: p.moves.split(" ")[0] }]), [best] = buildLine(position(p.fen), [{ uci: better }]);
    dropped.push([p.id, `its move ${san} is ${Math.round(worse)} points worse than ${best.san}`]);
    return [];
  });
  return found;
}

// The most of a set that may be left out. When it's more, it isn't the book that's wrong but the judging (or the checkout), and the set
// stays as it was.
const TOO_MANY = 0.01;

/**
 * A set of Chessbird's made into ours and written, unless too much of it would be left out (then it isOff). soFar: from what the engines
 * know already (see fair.js). dir: the folder, if it isn't puzzles/build. Gives { isOff, said: what there is to say about it, in lines }.
 */
export async function make(ours, theirs, engines, { soFar = false, dir } = {}) {
  const { set, dropped } = convert(ours, theirs), found = ours.unfair ? await makeFair(engines, set, dropped, soFar) : [];
  const isOff = dropped.length > TOO_MANY * (set.puzzles.length + dropped.length), isNew = !isOff && writeSet(set, dir);
  const said = [
    `${set.id}: ${set.puzzles.length} puzzles${dropped.length ? `, ${dropped.length} left out` : ""}${isOff ? ": too many, so NOT WRITTEN" : isNew ? "" : " (as it was)"}`,
    ...dropped.map(([id, why]) => `  ${id}: ${why}`),
  ];
  if (ours.unfair) {
    const many = (has) => set.puzzles.filter(has).length;
    said.push(`  ${many((p) => p.also.length)} have another solution, ${many((p) => p.fine.length)} a move that does no harm, ${many((p) => p.ask)} are asked for less than the whole line`);
  }
  if (ours.unfair && soFar) {
    const many = (...missing) => found.filter(({ open = [] }) => missing.some((what) => open.includes(what))).length, first = many("first"), closer = many("closer");
    said.push(`  so far, of ${found.length}: the first move is judged for good in ${found.length - first - closer}, for now in ${closer}, not yet in ${first}; the line is judged to the end in ${found.length - many("first", "line")}`);
  }
  return { isOff, said };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  const args = process.argv.slice(2), soFar = args.includes("--so-far"), [checkout, ...only] = args.filter((a) => !a.startsWith("--"));
  if (!checkout) { console.error("Give the folder of a Chessbird checkout."); process.exit(2); }
  const engines = new Engines({ workers: soFar ? 0 : enginesAsked(), cache: "chessbird" });
  for (const ours of SETS.filter((x) => !only.length || only.includes(x.id))) {
    const { isOff, said } = await make(ours, JSON.parse(readFileSync(join(checkout, "static/data/sets", `${ours.id}.json`), "utf8")), engines, { soFar });
    console.log(said.join("\n"));
    if (isOff) process.exitCode = 1;
  }
  await engines.close();
}
