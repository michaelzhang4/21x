// Fair judging for puzzles that come with one line and nothing else: a book's solution as somebody typed it over, or an engine's.
// Only the exact move would count, and that punishes good ones. So Stockfish has a look: which other first moves are as good
// (`also`), which are good without being the point (`fine`), and up to where is the line forced (`ask`)? What comes after that is
// shown, but not asked. A line whose first move is plainly bad was typed over wrongly: such a puzzle is left out.
//
// All in points of winning chances (0-100), as coach/app/grade.js counts them.
import { buildLine, position } from "../../coach/app/chess.js";

const LOOK = { depth: 16, multipv: 4 };   // the first move of every puzzle gets this much,
const WIDER = { depth: 16, multipv: 12 }; // and this much when there are more than four good ones
const CLOSER = 18;     // the depth for first moves that came close at that look, and
const CLOSEST = 24;    // the one for a verdict that would leave a puzzle out
const AFTER = { depth: 14, multipv: 2 };  // the moves after the first: this shows whether there's a second good one
const NEAR = 7;        // how close is close: a little more than GOOD, as the deeper look may still change it
const AS_GOOD = 2;     // "as strong as anything here", in the words of grade.js
const GOOD = 5;        // "a good move". Further on in the line that's enough to stop asking, as the point has been found by then
const PLAINLY_BAD = 20;
const HOLDS = 45;      // no other move counts as a solution if it doesn't at least hold the balance (it's fine all the same if the given one doesn't either)
const MOST = 8;        // the most other first moves that get the deeper look

/**
 * What makes a puzzle ({ fen, moves, setup }) fair: { also, fine, ask, worse, win, bad }. `ask` is left out when the whole line is forced.
 * `worse` is by how much the best move beats the given one, `win` what the given one is worth; `bad` says that the puzzle should go, and
 * `better` the move that shows it.
 *
 * soFar: make do with what has been found up to now (by engines without a process: workers: 0). `open` names what's missing: "first",
 * the first move hasn't been looked at, so nothing is known; "closer", it needs a closer look, and until then the one it had counts
 * (but not to call it `bad`); "line", nobody knows yet how far to ask, so `ask` is left out.
 */
export async function fair(engines, { fen, moves, setup = 0 }, { soFar = false } = {}) {
  const uci = moves.split(" "), line = buildLine(position(fen), uci.map((m) => ({ uci: m })));
  const at = line[setup].before.fen(), first = uci[setup], open = new Set();
  const look = async (where, settings, what) => {
    try { return (await engines.analyse(where, settings)).lines; } catch (err) {
      if (!soFar || !err.unknown) throw err;
      open.add(what);
      return null;
    }
  };
  let seen = await look(at, LOOK, "first"), given = seen && seen.find((l) => l.uci === first);
  if (seen && !given) [given] = (await look(at, { depth: LOOK.depth, multipv: 1, only: [first] }, "first")) || [];
  if (!given) return { also: [], fine: [], open: [...open] };
  if (seen.length === LOOK.multipv && seen.at(-1).win >= given.win - NEAR) seen = (await look(at, WIDER, "closer")) || seen;
  let others = seen.filter((l) => l.uci !== first && l.win >= given.win - NEAR).slice(0, MOST);
  if (others.length) {
    const only = [first, ...others.map((l) => l.uci)], lines = await look(at, { depth: CLOSER, multipv: only.length, only }, "closer");
    if (lines) {
      given = lines.find((l) => l.uci === first);
      others = lines.filter((l) => l !== given);
    }
  }
  let worse = others.length ? Math.max(0, others[0].win - given.win) : 0;
  if (worse >= PLAINLY_BAD - 5) {
    const better = others[0].uci, lines = await look(at, { depth: CLOSEST, multipv: 2, only: [first, better] }, "closer");
    if (lines) worse = Math.max(0, lines.find((l) => l.uci === better).win - lines.find((l) => l.uci === first).win);
    if (lines && worse >= PLAINLY_BAD) return { also: [], fine: [], worse, win: given.win, bad: true, better };
  }
  const also = others.filter((l) => l.win >= Math.max(given.win - AS_GOOD, HOLDS)), fine = others.filter((l) => !also.includes(l) && l.win >= given.win - GOOD);

  const mine = Math.ceil((uci.length - setup) / 2);
  let ask = 1;
  for (; ask < mine; ask++) {
    const { before, pos, uci: next } = line[setup + 2 * ask];
    // The end of a combination: mate on the move is there to be seen, whatever else wins. (Any mate is right.)
    if (pos.inCheck() && !pos.legalMoves().length) continue;
    const lines = await look(before.fen(), AFTER, "line");
    if (!lines) { ask = mine; break; } // (all of it, as in the book)
    const it = lines.find((l) => l.uci === next);
    if (!it || lines.some((l) => l !== it && l.win >= it.win - GOOD)) break; // (when it isn't one of the best two, those two are as good)
  }
  return { also: also.map((l) => l.uci), fine: fine.map((l) => l.uci), ...(ask < mine ? { ask } : {}), worse, win: given.win, ...(open.size ? { open: [...open] } : {}) };
}
