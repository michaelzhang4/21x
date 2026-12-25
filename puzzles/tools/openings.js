// Puzzles that fit the way this player opens the game, out of the Lichess puzzle database (https://database.lichess.org/#puzzles, CC0):
// a set for each of the ten opening chapters of the course, with Black to play, and one with White's tricks against the same set-ups.
//   node puzzles/tools/openings.js <lichess_db_puzzle.csv.zst>          (some minutes; then puzzles/tools/index.js and npm run stamp)
// After chessbird.js, if that has to run too: what's in its sets is left out here.
//
// The name of an opening doesn't say enough: a "Sicilian, Alapin" can come from a line this player never enters. So a puzzle has to look
// like a position they get (known.js: the games they memorise, and what the lessons show), first by its pawns, then by its pieces; and it
// has to be what its chapter is about (`is` below). The name only tips the scales. The same database always gives the same sets.
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { choose } from "./choose.js";
import { CHAPTERS, closest, knownPositions, usedInLessons } from "./known.js";
import { asPuzzle, isLiked, isTested, readRow, readRows } from "./lichess.js";
import { boardOf, piecesWorth, stands } from "./shape.js";
import { BUILD, LICHESS_DB, problemWith, writeSet } from "./sets.js";

// ---------- What each chapter is about ----------

const no = (b, letters, where) => !stands(b, letters, where), yes = stands;
// An open Sicilian: White's d-pawn went for Black's c-pawn (a pawn on c6 or c5 has come from b7).
const isOpen = (b) => no(b, "P", "d2 d3 d4") && (no(b, "p", "c") || (yes(b, "p", "c6 c5") && no(b, "p", "b")));
const isBind = (b) => isOpen(b) && yes(b, "p", "g6") && yes(b, "P", "c4") && yes(b, "P", "e4 d5");
const isDragon = (b) => isOpen(b) && yes(b, "p", "g6") && no(b, "b", "f8") && yes(b, "P", "c") && no(b, "P", "c4 c5 c6");
const isAttack = (b) => yes(b, "B", "c4 b3 a2 d5 h6") || yes(b, "K", "c1 b1") || yes(b, "P", "g4 g5 h4 h5") || (yes(b, "P", "f3") && yes(b, "QB", "d2 e3"));

/**
 * The sets, by chapter. is: what a position must have to belong there (letters as in a FEN); names: openings (Lichess's tags) that belong
 * there; count: how many puzzles, as far as there are good ones; parts: the kinds of position the chapter is about, each with its share of
 * the set (a position counts for the first one it is; what's left of the share goes to all the others), so that the commonest doesn't
 * crowd out the rest; least: how much like a known position a puzzle must be, where there would be too few with LEAST. title: not just
 * the chapter's, since the set that's made of its lessons has that one (lessons.js).
 */
const SETS = {
  "dragon-attack": {
    title: "Tactics when White goes for your king", blurb: "The open Dragon with f3, Bc4 or long castling: the shots you have while White's attack is still on its way.",
    is: (b) => isDragon(b) && isAttack(b), names: /Accelerated_Dragon|Dragon_Variation|Hyperaccelerated/, count: 240,
  },
  "dragon-quiet": {
    title: "Tactics in the quiet Dragon", blurb: "The open Dragon when White castles short, trades on c6 or steps back to b3.",
    is: (b) => isDragon(b) && !isAttack(b), names: /Accelerated_Dragon|Dragon_Variation|Hyperaccelerated/, count: 220,
    parts: [[0.25, (b) => yes(b, "p", "c5 c6")], [0.25, (b) => no(b, "p", "d")]], // White took on c6; ...d5 has been played
  },
  maroczy: {
    title: "Tactics in the Maroczy Bind", blurb: "White has pawns on c4 and e4 and more room. These are the moments when something behind them is loose.",
    is: isBind, names: /Accelerated_Dragon|Hyperaccelerated|English_Opening_Symmetrical|Prins_Variation/, count: 180, least: 0.4,
  },
  "queen-d4": {
    title: "Tactics after 4.Qxd4", blurb: "White's queen is out early: tempo moves, forks, and a pawn on e5 that's hard to hold.",
    is: (b) => isOpen(b) && yes(b, "p", "g6") && yes(b, "P", "c2 c3") && no(b, "P", "c4 f3") && no(b, "Q", "d1") && no(b, "N", "d4 b3 e2"),
    names: /Hyperaccelerated|Chekhover|Sicilian_Defense_Closed/, count: 180,
    parts: [[0.25, (b) => yes(b, "P", "e5")]],
  },
  alapin: {
    title: "Tactics in the Alapin: 2.c3 and 3.c3", blurb: "White has a pawn on d4, as part of a wall with e5 or all alone, and there are ways to get at it.",
    is: (b) => yes(b, "P", "d4") && no(b, "P", "c2 c4") && no(b, "p", "c6 c7") && (yes(b, "p", "g6") || no(b, "p", "d5")),
    names: /Alapin|Hyperaccelerated/, count: 220,
    parts: [[0.4, (b) => yes(b, "P", "e5")], [0.45, (b) => no(b, "P", "e")]], // the wall; the lonely pawn on d4
  },
  "anti-sicilians-attack": {
    title: "Tactics when White aims at your king without d4", blurb: "Bishops on c4 and pawns on f4: the Grand Prix, the Bowdler and their relatives.",
    is: (b) => yes(b, "p", "c5 d4") && yes(b, "P", "d2 d3") && no(b, "P", "c4 g3") && no(b, "p", "c7"),
    names: /Grand_Prix|Bowdler|McDonnell|Sicilian_Defense_Closed|Hyperaccelerated|Old_Sicilian/, count: 200, least: 0.4,
    parts: [[0.3, (b) => yes(b, "P", "f4 f5")], [0.45, (b) => yes(b, "B", "a2 b3 c4 d5")]], // the Grand Prix; the bishop on c4
  },
  "closed-and-flank": {
    title: "Tactics in the Closed Sicilian, English and King's Indian Attack", blurb: "White plays slowly, behind a bishop on g2 or a pawn on c4.",
    is: (b) => yes(b, "p", "g6") && no(b, "P", "d4") && !isBind(b) && (yes(b, "P", "c4") || ((yes(b, "P", "g3") || yes(b, "B", "g2")) && yes(b, "P", "d2 d3"))),
    names: /English_Opening_Symmetrical|Kings_Indian_Attack|Sicilian_Defense_Closed|Sicilian_Invitation|Hyperaccelerated/, count: 170, least: 0.4,
    parts: [[0.5, (b) => yes(b, "P", "c4")]], // the English
  },
  "gambits-and-odd": {
    title: "Tactics in gambits and odd openings", blurb: "The Morra above all, then the Wing Gambit, 1.b3 and the Blackmar-Diemer.",
    is: (b, tags) => /Smith-Morra|Wing_Gambit|Nimzo-Larsen|Blackmar-Diemer/.test(tags) || (no(b, "P", "c d") && no(b, "p", "c") && yes(b, "P", "e4 e5")),
    names: /Smith-Morra|Wing_Gambit|Nimzo-Larsen|Blackmar-Diemer/, count: 180,
    parts: [[0.5, (b) => no(b, "P", "c d") && yes(b, "P", "e")], [0.12, (b) => no(b, "P", "b")], [0.18, (b) => yes(b, "P", "b3")], [0.1, (b) => yes(b, "P", "d4") && no(b, "P", "e")]],
  },
  qgd: {
    title: "Tactics in the Queen's Gambit with Nc3", blurb: "The Carlsbad pawns, isolated pawns on both sides, and open centres.",
    is: (b) => no(b, "p", "g6 e7") && no(b, "P", "c2") && (no(b, "P", "c3") || no(b, "P", "b")) && !(yes(b, "P", "e5") && yes(b, "p", "d5")) && (yes(b, "P", "d4") || yes(b, "p", "d5") || no(b, "p", "d")),
    names: /Queens_Gambit_Declined|Tarrasch_Defense|Semi-Slav|Queens_Gambit_Accepted/, count: 250,
    parts: [ // Carlsbad; Black's lonely d-pawn; White's; White's broad centre
      [0.22, (b) => yes(b, "P", "d4") && yes(b, "p", "d5") && no(b, "P", "c") && no(b, "p", "e")], [0.18, (b) => yes(b, "p", "d5") && no(b, "p", "c e")],
      [0.18, (b) => yes(b, "P", "d4") && no(b, "P", "c e")], [0.15, (b) => yes(b, "P", "d4") && yes(b, "P", "e4 e5")],
    ],
  },
  "london-and-catalan": {
    title: "Tactics in the London, Colle and Catalan", blurb: "White plays the same set-up against everything. These are the moments when something hangs after all.",
    is: (b, tags) => no(b, "p", "g6") && yes(b, "p", "d5 c4") && (yes(b, "P", "c2 c3") || yes(b, "P", "g3")) && (no(b, "P", "e4 e5") || /London|Colle|Zukertort_Variation|Catalan|Queens_Pawn_Game/.test(tags)),
    names: /London|Colle|Zukertort_Variation|Catalan|Queens_Pawn_Game|Jobava/, count: 250,
    parts: [[0.22, (b) => yes(b, "P", "g3") && yes(b, "P", "h")], [0.5, (b) => yes(b, "B", "f4 g3 h2 e5 g5 h4")]], // the Catalan (not h2xg3); the London
  },
};
const AGAINST = {
  id: "open-against-you", title: "White's tricks against you", blurb: "The other side of your openings: you play White, to learn to see these coming.",
  count: 25, // from each chapter
};

// ---------- Finding them ----------

const LIKED = 0.03;  // what it adds to how well a puzzle fits when many have played and liked it
const RATINGS = [1000, 2400], LAST_MOVE = 28, NO_ENDING = 26; // what the pieces of both sides have to be worth (62 at the start)
const LEAST = 0.5;   // less like any known position than this: not theirs
const NAMED = 0.05;  // what the right opening's name adds to how well a puzzle fits, and another opening's takes away
const LATER = 0.012; // what each move adds: a game leaves what's known further behind the longer it lasts, and that's no reason to leave it out

/** Every puzzle that belongs to a chapter, in the best place for it: [{ ...puzzle, chapter, fit, pawns, known, score }]. */
export function findPuzzles(path, skip = new Set(), count = {}) {
  const known = knownPositions(), found = [];
  const bump = (what) => { count[what] = (count[what] || 0) + 1; };
  for (const line of readRows(path)) {
    const p = readRow(line);
    bump("in the database");
    if (!(p.rating >= RATINGS[0] && p.rating < RATINGS[1]) || p.move > LAST_MOVE || p.themes.includes("endgame") || !isTested(p)) continue;
    const board = boardOf(p.fen, p.moves.split(" ")[0]);
    if (piecesWorth(board) < NO_ENDING) continue;
    bump("well tested, and no ending");
    const tags = p.tags.join(" ");
    let best = null;
    for (const [chapter, { is, names, least = LEAST }] of Object.entries(SETS)) {
      if (!is(board, tags)) continue;
      const near = closest(known.get(chapter), board);
      if (!near || near.fit < least) continue;
      const score = near.fit + (names.test(tags) ? NAMED : tags ? -NAMED : 0) + (isLiked(p) ? LIKED : 0) + LATER * Math.min(p.move, 20);
      if (!best || score > best.score) best = { ...p, chapter, score, fit: near.fit, pawns: near.pawns, known: near.known };
    }
    if (!best) continue;
    bump("like a position of a chapter");
    if (skip.has(p.id)) bump("of those, already in another set");
    else found.push(best);
  }
  return found;
}

// ---------- The sets ----------

/** The sets made of what was found: [{ set, chosen }]. */
export function makeSets(found) {
  const head = { v: 1, group: "openings", kind: "tactics", source: LICHESS_DB };
  const best = (side, chapter, count) => {
    const { parts = [] } = SETS[chapter], puzzles = found.filter((p) => p.side === side && p.chapter === chapter).map((p) => {
      const board = boardOf(p.fen, p.moves.split(" ")[0]), part = parts.findIndex(([, is]) => is(board));
      return { ...p, part: part < 0 ? parts.length : part };
    });
    return choose(puzzles, count, { shares: parts.map(([share]) => share) });
  };
  const out = CHAPTERS.map(({ id, order }) => {
    const { title, blurb, count } = SETS[id], chosen = best("b", id, count);
    return { set: { ...head, id: `open-${id}`, title, blurb, order, side: "b", chapter: id, puzzles: chosen.map(asPuzzle) }, chosen };
  });
  const { id, title, blurb, count } = AGAINST;
  const chosen = CHAPTERS.flatMap((c) => best("w", c.id, count)).sort((a, b) => a.rating - b.rating || (a.id < b.id ? -1 : 1));
  return [...out, { set: { ...head, id, title, blurb, order: CHAPTERS.length + 1, side: "w", chapter: "", puzzles: chosen.map(asPuzzle) }, chosen }];
}

/** The Lichess puzzles in the sets that came from Chessbird: a new set should bring new ones. */
export function inOtherSets() {
  const files = ["dragon-complex-tactics", "hyperaccelerated-dragon-tactics"].map((id) => join(BUILD, `${id}.json`)).filter((f) => existsSync(f));
  return files.flatMap((f) => JSON.parse(readFileSync(f, "utf8")).puzzles.map((p) => p.id.replace("lichess_", "")));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  if (!process.argv[2]) throw new Error("Say where the database is: node puzzles/tools/openings.js <lichess_db_puzzle.csv.zst>");
  const count = {}, found = findPuzzles(process.argv[2], new Set([...usedInLessons(), ...inOtherSets()]), count);
  for (const [what, n] of Object.entries(count)) console.log(`${String(n).padStart(9)} ${what}`);
  for (const { set, chosen } of makeSets(found)) {
    const wrong = set.puzzles.map((p) => [p.id, problemWith(p, set.side)]).filter(([, w]) => w);
    if (wrong.length) throw new Error(`${set.id}: ${wrong.join("; ")}`);
    const pool = found.filter((p) => (set.chapter ? p.side === "b" && p.chapter === set.chapter : p.side === "w")).length, on = (most) => chosen.filter((p) => p.pawns <= most).length;
    const ratings = chosen.map((p) => p.rating), middle = (list) => list.slice().sort((a, b) => a - b)[list.length >> 1];
    console.log(`${set.id.padEnd(27)}${String(chosen.length).padStart(4)} of ${String(pool).padEnd(6)} pawns the same ${on(0)}, one step off ${on(1) - on(0)}, two ${chosen.length - on(1)}; ` +
      `move ${middle(chosen.map((p) => p.move))}; rating ${ratings[0]}-${middle(ratings)}-${ratings.at(-1)}${writeSet(set) ? "" : " (as it was)"}`);
  }
}
