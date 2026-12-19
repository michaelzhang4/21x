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
import { Position, gameResult } from "./rules.js";

export const LIBRARY_URL = "library/hyperdragon.json";
/** The rating Maia plays White at in the library (and in the editor, to carry a game on). */
export const LIBRARY_ELO = 2500;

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

/**
 * Every game to learn, in the order to learn them: your own games first (oldest first), then the
 * library's, with your names and changes. `lines` is what you've saved, by game key: { name,
 * moves, created, updated }; keys starting "c" are your own games (made in the editor), the others
 * are library games you've renamed or changed. Each game: { key, no (the library's number, or null),
 * name, moves, custom, edited, end (as the library has it; null for changed games) }.
 */
export function allGames(lib, lines = {}) {
  const own = Object.entries(lines)
    .filter(([key, l]) => key.startsWith("c") && l && Array.isArray(l.moves))
    .map(([key, l]) => ({ key, no: null, name: l.name || "My game", moves: l.moves, custom: true, edited: false, end: null, created: l.created || "" }))
    .sort((a, b) => (a.created < b.created ? -1 : a.created > b.created ? 1 : 0));
  const library = !lib ? [] : lib.games.map((g) => {
    const l = lines[g.key] || {};
    const edited = Array.isArray(l.moves);
    return { ...g, name: l.name || `Game #${g.no}`, moves: edited ? l.moves : g.moves, original: g.moves, custom: false, edited, end: edited ? null : g.end };
  });
  return [...own, ...library];
}

/**
 * Every position in the games, by position (board, side to move, castling, en passant: the same
 * position reached by another move order matches too): Map(key -> [{ game, ply }]), ply being
 * the number of moves into the game, in the games' order.
 */
export function positionIndex(games) {
  const index = new Map();
  const add = (pos, game, ply) => {
    const k = pos.key();
    const list = index.get(k);
    if (!list) index.set(k, [{ game, ply }]);
    else if (!list.some((h) => h.game === game)) list.push({ game, ply });
  };
  for (const game of games) {
    let pos = Position.start();
    add(pos, game, 0);
    for (let i = 0; i < game.moves.length; i++) {
      const m = pos.moveFromUci(game.moves[i]);
      if (!m) break;
      pos = pos.play(m);
      add(pos, game, i + 1);
    }
  }
  return index;
}

/**
 * What the games play in a position: { hits: [{ game, ply }], next: [{ uci, count, game }] }, the
 * moves most games play first (each with the first game that plays it).
 */
export function studyMoves(index, pos) {
  const hits = index.get(pos.key()) || [];
  const next = new Map();
  for (const h of hits) {
    const uci = h.game.moves[h.ply];
    if (!uci) continue;
    if (!next.has(uci)) next.set(uci, { uci, count: 0, game: h.game, ply: h.ply });
    next.get(uci).count++;
  }
  return { hits, next: [...next.values()].sort((a, b) => b.count - a.count) };
}

/** How a line ends: the result if its last move ends the game, else null. */
export function lineEnd(moves) {
  const positions = [Position.start()];
  for (const uci of moves) {
    const pos = positions[positions.length - 1];
    const m = pos.moveFromUci(uci);
    if (!m) return null;
    positions.push(pos.play(m));
  }
  return gameResult(positions);
}

/** A game's moves as search words: "nf3", "2.nf3" for White, "g6", "2...g6" for Black (lower case, no + or #). */
export function moveWords(moves) {
  const out = [];
  let pos = Position.start();
  for (let i = 0; i < moves.length; i++) {
    const m = pos.moveFromUci(moves[i]);
    if (!m) break;
    const san = pos.san(m).replace(/[+#]/g, "").toLowerCase();
    const n = Math.floor(i / 2) + 1;
    out.push(san, i % 2 === 0 ? `${n}.${san}` : `${n}...${san}`);
    pos = pos.play(m);
  }
  return out;
}

/**
 * The games matching every word of a search; case doesn't matter. A word matches a game whose name
 * contains it, a number ("#12": that game), or a move ("Nc6", "3.c3", "2...g6"), whole or its start
 * ("nf" finds Nf3 and Nf6; "c3" is the pawn move, not Nc3). wordsOf(game) gives moveWords (cache it).
 */
export function searchGames(games, query, wordsOf = (g) => moveWords(g.moves)) {
  const tokens = String(query).toLowerCase().split(/\s+/).filter(Boolean);
  if (!tokens.length) return games;
  return games.filter((g) => {
    const name = String(g.name).toLowerCase();
    let words = null;
    return tokens.every((t) => {
      const number = /^#(\d+)$/.exec(t);
      if (number) return g.no === Number(number[1]);
      if (name.includes(t)) return true;
      const move = t.replace(/[+#!?]+$/, "");
      words ||= wordsOf(g);
      return !!move && words.some((w) => w.startsWith(move));
    });
  });
}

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

/** The first of `games` (in their order, e.g. from allGames) not learned yet, or null. */
export const nextNew = (games, progress, side) => games.find((g) => !isLearned(progress[`${side}:${g.key}`])) || null;

/** Learned games due for review today, the most overdue first (then in their order). */
export function dueGames(games, progress, side, day = today()) {
  const due = (g) => progress[`${side}:${g.key}`].due;
  return games
    .map((g, i) => ({ g, i }))
    .filter(({ g }) => isDue(progress[`${side}:${g.key}`], day))
    .sort((a, b) => (due(a.g) < due(b.g) ? -1 : due(a.g) > due(b.g) ? 1 : a.i - b.i))
    .map(({ g }) => g);
}
