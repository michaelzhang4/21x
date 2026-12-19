// The opening library (library/hyperdragon.json, made by tools/build-library.js): full games to
// memorise, stored as a tree of moves. This module reads it, lists and browses its games, and keeps
// the review schedule. No DOM here, so the tests can run it in Node.
//
// The file: { name, side, made, white, black, branch, games, tree }, where tree is a node and a node
// is { m: uci, c: [children], end?: { result, reason, id } }. White moves carry p (how likely Maia
// thought the move was), Black moves e (Stockfish's evaluation after it, White's view: centipawns
// or "#n" / "#-n" for mate); where the set-up move was played instead of Stockfish's first choice,
// best and be (that move and its evaluation); where the set-up move was due but too far behind,
// setup and se (the set-up move and its evaluation).
import { Position } from "./rules.js";

export const LIBRARY_URL = "library/hyperdragon.json";

/** Progress is kept per game; extending the library (a larger branch) keeps the old games' keys. */
export const gameKey = (id) => "g" + String(id).replace(/0+$/, "");

/**
 * The library, ready to use: { name, side, made, white, black, branch, tree, games }, games being
 * [{ no, key, moves: [uci], end: { result, reason }, weight }] numbered from 1, most likely first
 * (weight: the product of Maia's probabilities for White's choices wherever it had several).
 */
export function readLibrary(data) {
  if (!data || !data.tree) throw new Error("Not an opening library");
  const games = [];
  const moves = [];
  const walk = (node, weight) => {
    if (node.end) {
      games.push({ id: node.end.id, key: gameKey(node.end.id), moves: moves.slice(), end: { result: node.end.result, reason: node.end.reason }, weight });
    }
    const kids = node.c || [];
    for (const c of kids) {
      moves.push(c.m);
      walk(c, kids.length > 1 && moves.length % 2 === 1 ? weight * (c.p || 0) : weight);
      moves.pop();
    }
  };
  walk(data.tree, 1);
  games.sort((a, b) => b.weight - a.weight || (a.id < b.id ? -1 : 1));
  games.forEach((g, i) => { g.no = i + 1; });
  return { name: data.name, side: data.side || "b", made: data.made, white: data.white, black: data.black, branch: data.branch, tree: data.tree, games };
}

/** The tree node reached by `moves` (null if the library doesn't have them). */
export function nodeAt(lib, moves) {
  let node = lib.tree;
  for (const uci of moves) {
    node = (node.c || []).find((c) => c.m === uci);
    if (!node) return null;
  }
  return node;
}

const startsWith = (moves, prefix) => prefix.every((m, i) => moves[i] === m);

/** The games that begin with `moves`, most likely first. */
export const gamesUnder = (lib, moves) => lib.games.filter((g) => startsWith(g.moves, moves));

/**
 * The choices at the branch point reached by `moves` (the start, or a White move with several
 * options): [{ moves: the moves up to the next branch point or the end of the game, to: `moves`
 * followed by them, p: how likely Maia thought the first one was (White moves), games: the games
 * down that way, end: true if it's a single game }].
 */
export function choicesAt(lib, moves) {
  const node = nodeAt(lib, moves);
  if (!node) return [];
  return (node.c || []).map((c) => {
    const seq = [c.m];
    let n = c;
    while (n.c && n.c.length === 1) { n = n.c[0]; seq.push(n.m); }
    const to = [...moves, ...seq];
    return { moves: seq, to, p: c.p, games: gamesUnder(lib, to), end: !(n.c && n.c.length) };
  });
}

/** The branch point before the one reached by `moves` (the start if there is none). */
export function parentBranch(lib, moves) {
  let node = lib.tree, last = 0;
  for (let i = 0; i < moves.length && node; i++) {
    if ((node.c || []).length > 1) last = i;
    node = (node.c || []).find((c) => c.m === moves[i]);
  }
  return moves.slice(0, last);
}

/** Moves as numbered SAN ("3.d4 cxd4 4.Nxd4"), from ply `from` (0-based) to ply `to` (exclusive). */
export function formatLine(moves, from = 0, to = moves.length) {
  let pos = Position.start();
  const out = [];
  for (let i = 0; i < to && i < moves.length; i++) {
    const m = pos.moveFromUci(moves[i]);
    if (!m) break;
    if (i >= from) {
      const n = Math.floor(i / 2) + 1;
      if (i % 2 === 0) out.push(`${n}.${pos.san(m)}`);
      else out.push(i === from ? `${n}...${pos.san(m)}` : pos.san(m));
    }
    pos = pos.play(m);
  }
  return out.join(" ");
}

/** Stockfish's view of the position after `moves`, from the library, when it has one. */
export function bookAnalysis(lib, moves) {
  if (!lib) return null;
  const node = nodeAt(lib, moves);
  if (!node) return null;
  const out = {};
  // Black to move: the book reply is Stockfish's choice, or the set-up move next to it.
  if (moves.length % 2 === 1 && node.c && node.c.length) {
    const reply = node.c[0];
    out.best = reply.best || reply.m;
    out.score = parseEval(reply.best ? reply.be : reply.e);
  }
  // White to move after a book reply: that reply's evaluation is this position's.
  if (moves.length % 2 === 0 && moves.length && node.e !== undefined) out.score = parseEval(node.e);
  return out.score ? out : null;
}

/** A library evaluation (centipawns, or "#n" / "#-n") as { cp } or { mate }, White's view. */
export function parseEval(e) {
  if (typeof e === "number") return { cp: e };
  const m = /^#(-?\d+)$/.exec(String(e));
  return m ? { mate: Number(m[1]) } : null;
}

// ---------- Review schedule ----------
// A game is learned once you have played it from memory, start to finish (a test with no move off
// the line). Each pass sends it further into the future; a slip brings it back the next day.

export const REVIEW_DAYS = [1, 3, 7, 14, 30, 60, 120];

/** Today's date as YYYY-MM-DD, local time. */
export function today(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function addDays(day, n) {
  const [y, m, d] = day.split("-").map(Number);
  return today(new Date(y, m - 1, d + n));
}

/** Update a game's progress after a test (passed: played the whole line without leaving it). */
export function recordTest(entry = {}, passed, day = today()) {
  const e = { trained: 0, tests: 0, passed: 0, streak: 0, ...entry };
  e.tests++;
  e.last = day;
  if (passed) {
    if (!e.passed) e.learned = day;
    e.passed++;
    e.streak++;
    e.due = addDays(day, REVIEW_DAYS[Math.min(e.streak, REVIEW_DAYS.length) - 1]);
  } else {
    e.streak = 0;
    if (e.passed) e.due = addDays(day, 1);
  }
  return e;
}

export function recordTraining(entry = {}, day = today()) {
  const e = { trained: 0, tests: 0, passed: 0, streak: 0, ...entry };
  e.trained++;
  e.lastTrained = day;
  return e;
}

export const isLearned = (e) => !!(e && e.passed > 0);
export const isDue = (e, day = today()) => isLearned(e) && !!e.due && e.due <= day;

/** The first game (most likely first) not learned yet, or null. */
export const nextNew = (lib, progress, side) => lib.games.find((g) => !isLearned(progress[`${side}:${g.key}`])) || null;

/** Learned games due for review today, the most overdue first. */
export function dueGames(lib, progress, side, day = today()) {
  const due = (g) => progress[`${side}:${g.key}`].due;
  return lib.games
    .filter((g) => isDue(progress[`${side}:${g.key}`], day))
    .sort((a, b) => (due(a) < due(b) ? -1 : due(a) > due(b) ? 1 : a.no - b.no));
}
