// Where there's one clear answer, and how far it goes on: what the tools that make puzzles out of lines (lessons.js, lines.js) share.
// The numbers are points of winning chances (0-100), as coach/app/grade.js counts them. `tools` is { engines, people }: Stockfish
// (engine.js) and Maia (maia.js), with everything they find kept in their files.

export const GAIN = 12; // a slip gives away at least this, by the scores it comes with
const CLEAR = 10;       // the best move is this far ahead of the second one: nobody can call another as good
const DECENT = 15, WELL = 55; // another move is still a decent one when it's no further behind than this, and leaves you standing well
const BETTER = 52;      // an answer to a slip that leaves you with less than this only saves you
const SEEN = 0.1;       // when fewer players than this would miss the answer, there's nothing to find
const QUICK = { depth: 14, multipv: 2 }, SURE = { depth: 18, multipv: 2 }, REPLY = { depth: 16, multipv: 3 }, OTHERS = { depth: 16, multipv: 5 };
const NEARLY = 6;       // less far ahead than this at the quick look: the long one isn't worth its time
const SOUND = 5, NATURAL = 0.3; // a reply is one to reckon with when it gives up no more than this, or when this many players choose it
const MOST = 6;         // moves asked in one puzzle

const isDecent = (line, best) => line.win >= best.win - DECENT && line.win >= WELL;

/** The best move in a position (a Position) if it's clearly the best: { uci, win, alone (there isn't even another decent one) }, or null. */
export async function clearMove({ engines }, pos) {
  const ahead = ([best, second]) => (best ? best.win - (second ? second.win : 0) : 0);
  if (ahead((await engines.analyse(pos.fen(), QUICK)).lines) < NEARLY) return null;
  const { lines } = await engines.analyse(pos.fen(), SURE), [best, second] = lines;
  return ahead(lines) >= CLEAR ? { uci: best.uci, win: best.win, alone: !second || !isDecent(second, best) } : null;
}

/** Whether a move (as js/rules.js has them) only takes back what the move before it took. */
export const takesBack = (last, move) => !!(last && last.captured && move.captured && move.to === last.to);

/**
 * How many moves of a line can be asked one after the other: { ask, odds }. The first one is taken as given. Each later one has to be
 * the only decent move, and the reply before it one that has to be reckoned with. The last one asked is never just taking back.
 * game: the positions up to where the line starts (Positions, oldest first); moves: the line, UCI, both sides'.
 * odds: how likely a player (of people's rating) is to play each move asked after the first.
 */
export async function howFar(tools, game, moves) {
  const seen = game.slice(), odds = [];
  let ask = 1, last = null;
  for (let i = 0; i < Math.min(moves.length, 2 * MOST - 1); i++) {
    const pos = seen[seen.length - 1], move = pos.moveFromUci(moves[i]);
    if (!move) break;
    if (i && i % 2 === 0) {
      const best = await clearMove(tools, pos);
      if (!best || !best.alone || best.uci !== moves[i] || !(await isLikely(tools, seen.slice(0, -1), moves[i - 1]))) break;
      odds.push((await tools.people.odds(seen)).get(moves[i]));
      if (!takesBack(last, move) && pos.legalMoves().length > 1) ask = i / 2 + 1;
    }
    last = move;
    seen.push(pos.play(move));
  }
  return { ask, odds: odds.slice(0, ask - 1) };
}

/** Whether a reply is a sound one or the natural one: only then what comes after it is worth asking. */
async function isLikely({ engines, people }, game, uci) {
  const fen = game[game.length - 1].fen(), { lines } = await engines.analyse(fen, REPLY);
  const own = lines.find((l) => l.uci === uci) || (await engines.analyse(fen, { ...REPLY, multipv: 1, only: [uci] })).lines[0];
  return own.win >= lines[0].win - SOUND || (await people.odds(game)).get(uci) >= NATURAL;
}

/** What `make` gives, or { no: ... } when that needs a look that hasn't been taken yet, and there's no engine to take it (workers: 0). */
export const ifKnown = (make) => make().catch((err) => { if (err.unknown) return { no: "still to be looked at" }; throw err; });

/**
 * A slip and its answer as a puzzle: { ask, fine (other first moves that are decent), miss (the share of players who'd go wrong),
 * easy (the share who'd find it all) }, or { no: why it isn't one }.
 * game: the positions up to where the slip is played; moves: a line that starts with it (UCI).
 */
export async function punished(tools, game, moves) {
  const before = game[game.length - 1], slip = before.moveFromUci(moves[0]), after = before.play(slip), now = [...game, after];
  const answer = moves[1] && after.moveFromUci(moves[1]);
  if (!answer) return { no: "no answer to it is given" };
  if (takesBack(slip, answer)) return { no: "the answer just takes back" };
  const best = await clearMove(tools, after);
  if (!best) return { no: "there's more than one good answer" };
  if (best.uci !== moves[1]) return { no: "the best answer isn't the line's" };
  if (best.win < BETTER) return { no: "the answer only saves the game" };
  const odds = await tools.people.odds(now), seen = odds.get(moves[1]);
  if (1 - seen < SEEN) return { no: "nearly everybody sees the answer" };
  // (The scores it comes with say what it costs. Here it only has to be a slip at all.)
  if (best.win - (100 - (await tools.engines.analyse(before.fen(), SURE)).lines[0].win) < GAIN / 2) return { no: "it isn't a slip" };
  const others = best.alone ? [] : (await tools.engines.analyse(after.fen(), OTHERS)).lines;
  const fine = others.filter((l) => l.uci !== moves[1] && isDecent(l, others[0])).map((l) => l.uci);
  const { ask, odds: later } = await howFar(tools, now, moves.slice(1)), goesOn = later.reduce((all, p) => all * p, 1);
  return { ask, fine, miss: 1 - (seen + fine.reduce((n, uci) => n + odds.get(uci), 0)) * goesOn, easy: seen * goesOn };
}
