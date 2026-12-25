// Chooses a set out of many puzzles: those with the best score, but spread over the ratings, the themes and the kinds of position, and
// never too many of the same trick. For the tools that make sets out of the Lichess database (openings.js); the same puzzles always
// give the same set.
import { boardOf, pawnsApart, pawnsOf, piecesAlike, piecesOf } from "./shape.js";

// How a set is spread over the ratings (from, share of the set): most of it where the player is, with some to warm up on and some to grow into.
const BANDS = [[1000, 0.08], [1200, 0.14], [1400, 0.21], [1600, 0.22], [1800, 0.17], [2000, 0.11], [2200, 0.07]];
// The most of a set that may have one of these themes, so that it isn't a flood of the same thing.
const MOST = { mateIn1: 0.04, oneMove: 0.08, hangingPiece: 0.1, mate: 0.18, fork: 0.25, discoveredAttack: 0.2, kingsideAttack: 0.2 };
// Nor of the same trick: ...Nxd4 when White has gone Bh6 and Qxh6, or ...Qa5+ and the bishop on b5 is gone, come up hundreds of times.
const SAME_ANSWER = 0.05, SAME_TRICK = 3; // the most of a set with the same answer, and the most puzzles with it after a move to the same square
const isTwin = (a, b) => pawnsApart(a.pawnsAt, b.pawnsAt) <= 1 && piecesAlike(a.pieces, a.board, b.pieces, b.board) >= 0.9;

/**
 * The best `count` of these puzzles (as readRow in lichess.js gives them, each with a `score`), easy ones first.
 * shares: how much of the set each kind of position may have; a puzzle's `part` is the number of its kind, the one after the last being
 * all the others. bands, most: other values than those above.
 */
export function choose(puzzles, count, { shares = [], bands = BANDS, most = MOST } = {}) {
  const order = puzzles.slice().sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1)), bandOf = (p) => Math.max(0, bands.findLastIndex(([from]) => p.rating >= from));
  const taken = [], inBand = bands.map(() => 0), inPart = [...shares, 0].map(() => 0), themes = {}, answers = {}, tricks = {}, seen = new Map();
  const look = (p) => {
    if (!seen.has(p)) { const board = boardOf(p.fen, p.moves.split(" ")[0]); seen.set(p, { board, pawnsAt: pawnsOf(board), pieces: piecesOf(board) }); }
    return seen.get(p);
  };
  const rest = 1 - shares.reduce((n, x) => n + x, 0), room = (share, has) => has < Math.round(share * count);
  const take = (p) => {
    const [theirs, mine] = p.moves.split(" "), trick = theirs.slice(2, 4) + mine, same = (answers[mine] ||= []);
    if (same.length >= SAME_ANSWER * count || (tricks[trick] || 0) >= SAME_TRICK || p.themes.some((t) => (themes[t] || 0) >= (most[t] ?? 1) * count)) return false;
    if (same.some((q) => isTwin(look(p), look(q)))) return false;
    same.push(p);
    tricks[trick] = (tricks[trick] || 0) + 1;
    for (const t of p.themes) themes[t] = (themes[t] || 0) + 1;
    inBand[bandOf(p)]++;
    inPart[p.part ?? 0]++;
    taken.push(p);
    return true;
  };
  const goOver = (list, fits) => list.filter((p) => taken.length >= count || !fits(p) || !take(p));
  const byRating = (p) => room(bands[bandOf(p)][1], inBand[bandOf(p)]), byPart = (p) => room(shares[p.part] ?? rest, inPart[p.part ?? 0]);
  // Where there's too little of a rating or of a kind of position, the others make up for it: first another rating, then anything.
  goOver(goOver(goOver(order, (p) => byRating(p) && byPart(p)), byPart), () => true);
  return taken.sort((a, b) => a.rating - b.rating || (a.id < b.id ? -1 : 1));
}
