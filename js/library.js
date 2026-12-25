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
//
// The attacking openings (library/attack.json, made by tools/build-attack.js) are the trainer's other
// part: lines that stop where the book does, for White and for Black. Each colour is a library of its
// own, with a tree of the same kind; what else there is in it is told at the top of that tool.
import { Position, gameResult } from "./rules.js";

export const LIBRARY_URL = "library/hyperdragon.json";
export const ATTACK_URL = "library/attack.json";
/** The rating Maia plays White at in the library (and in the editor, to carry a game on). */
export const LIBRARY_ELO = 2500;

/** Progress is kept per game; extending the library (a larger branch) keeps the old games' keys. */
export const gameKey = (id) => "g" + String(id).replace(/0+$/, "");

const startsWith = (moves, prefix) => prefix.every((m, i) => moves[i] === m);

export const signed = (x) => (Math.abs(x) < 0.05 ? "0.0" : `${x < 0 ? "−" : "+"}${Math.abs(x).toFixed(1)}`);

const PLAYED = 100; // real games: fewer of them say next to nothing (as in puzzles/tools/attack.js, whose words these are)
const SOME = 30; // from here on, a figure of twice its error counts
const FEW = 10; // under that there's no point in giving one
/**
 * What real games say of an attacking opening, in a sentence or two; "" if nobody has counted. real: { all, kept } as the tool has it:
 * [games, points, error] for all who played it, and for those who then played two or more of the next moves, and no others than these.
 */
export function realWords(real) {
  if (!real || !real.all) return "";
  const { all, kept } = real, number = (n) => n.toLocaleString("en-GB"), figure = ([, brought, error]) => `${signed(brought)} ± ${error.toFixed(1)}`;
  if (all[0] < PLAYED) return `There are hardly any real games to go by (${all[0]}).`;
  const isGood = all[1] >= 2 * all[2];
  const first = isGood ? `Real games point the same way: ${figure(all)} points per 100, over ${number(all[0])} of them.`
    : `By itself the opening brought ${all[1] <= -2 * all[2] ? "less than usual" : "no clear gain"} in ${number(all[0])} real games (${figure(all)} points per 100).`;
  if (!kept || kept[0] < FEW) return `${first} In ${kept ? `only ${kept[0]}` : "none"} of them were two or more of the next moves played as here.`;
  const [games, brought, error] = kept, few = games < PLAYED, sure = games >= SOME && Math.abs(brought) >= 2 * error;
  const second = `${few ? "the few" : "those"} who played two or more of the next moves as here got ${figure(kept)}, in ${number(games)} games${
    sure ? "" : few ? ", which is too few to be sure" : ": no clear gain"}.`;
  return `${first} ${brought <= 0 ? "But " : isGood ? "" : "What counts is what follows: "}${brought > 0 && isGood ? second.charAt(0).toUpperCase() + second.slice(1) : second}`;
}

/** The opening of a library (one of its `openings`) that a line belongs to: the one that goes with it longest; or null. */
export const openingOf = (lib, moves) =>
  lib.openings.filter((o) => startsWith(moves, o.moves)).sort((a, b) => b.moves.length - a.moves.length)[0] || null;

/**
 * The library, ready to use: { name, side, made, white, black, branch, tree, games }, games being
 * [{ no, key, title, moves: [uci], end: { result, reason }, weight }] numbered from 1, most likely first
 * (weight: the product of Maia's probabilities for the other side's choices wherever it had several).
 * Lines that come with a number and a name of their own (the attacking openings) keep them, and their
 * order; they have an opening too (one of the library's `openings`, or null), and joins: the key of
 * the line that they run into, if they do.
 */
export function readLibrary(data) {
  if (!data || !data.tree) throw new Error("Not an opening library");
  const { side = "b", openings = [] } = data;
  const games = [];
  const moves = [];
  const his = () => (moves.length % 2 === 1) === (side === "b"); // the last move is the other side's
  const walk = (node, weight) => {
    if (node.end) {
      const { id, no, name, joins, result, reason } = node.end;
      games.push({
        id, key: no ? id : gameKey(id), no, title: name, moves: moves.slice(), end: result ? { result, reason } : null, weight,
        opening: openingOf({ openings }, moves), joins,
      });
    }
    const kids = node.c || [];
    for (const c of kids) {
      moves.push(c.m);
      walk(c, kids.length > 1 && his() ? weight * (c.p || 0) : weight);
      moves.pop();
    }
  };
  walk(data.tree, 1);
  if (games.every((g) => g.no)) {
    games.sort((a, b) => a.no - b.no);
  } else {
    games.sort((a, b) => b.weight - a.weight || (a.id < b.id ? -1 : 1));
    games.forEach((g, i) => { g.no = i + 1; g.title = `Game #${g.no}`; });
  }
  return {
    name: data.name, side, made: data.made, white: data.white, black: data.black, branch: data.branch, tree: data.tree, games,
    openings, measured: data.measured || null, draft: !!data.draft,
  };
}

/** The attacking openings, by your colour: { w, b }, each a library as readLibrary gives it (or missing). */
export function readAttack(data) {
  if (!data || !Array.isArray(data.sets)) throw new Error("Not a file of attacking openings");
  return Object.fromEntries(data.sets.map((s) => [s.side, readLibrary({ ...s, name: data.name, made: data.made, draft: data.draft })]));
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

/**
 * Every game to learn, in the order to learn them: your own games first (oldest first), then the
 * library's, with your names and changes. `lines` is what you've saved, by game key: { name,
 * moves, created, updated, attack }; keys starting "c" are your own games (made in the editor), the
 * others are library games you've renamed or changed. Each game: { key, no (the library's number, or
 * null), title (the library's name for it, or ""), name, moves, custom, edited, part, end (as the
 * library has it; null for changed games) }.
 *
 * part: which part of the trainer the library is: "" is the one that was there first, "w" and "b"
 * are the attacking openings as White and as Black. A game of your own is in one of the three (the
 * colour in `attack`, or nothing), and shows there only.
 */
export function allGames(lib, lines = {}, part = "") {
  const own = Object.entries(lines)
    .filter(([key, l]) => key.startsWith("c") && l && Array.isArray(l.moves) && (l.attack || "") === part)
    .map(([key, l]) => ({ key, no: null, title: "", name: l.name || "My game", moves: l.moves, custom: true, edited: false, part, end: null, created: l.created || "" }))
    .sort((a, b) => (a.created < b.created ? -1 : a.created > b.created ? 1 : 0));
  const library = !lib ? [] : lib.games.map((g) => {
    const l = lines[g.key] || {};
    const edited = Array.isArray(l.moves);
    return { ...g, name: l.name || g.title, moves: edited ? l.moves : g.moves, original: g.moves, custom: false, edited, part, end: edited ? null : g.end };
  });
  return [...own, ...library];
}

/**
 * The part of the trainer that a game is in, from the key its progress is kept under ("w:a1b2c3d4").
 * Library keys begin with "g", those of the attacking openings with "a".
 */
export function partOf(progressKey, lines = {}) {
  const [side, key = ""] = String(progressKey).split(":");
  return key.startsWith("a") ? side : (lines[key] && lines[key].attack) || "";
}

/**
 * What a library knows of the moves of a line, one by one, as far as it has them: [{ p (how likely
 * it is, for the other side's moves), why (what it's for, in words), forecast (next to no real games
 * have it: it rests on Maia's word) }].
 */
export function notesOn(lib, moves) {
  const out = [];
  let node = lib && lib.tree;
  for (const uci of moves) {
    node = node && (node.c || []).find((c) => c.m === uci);
    if (!node) break;
    out.push({ p: node.p, why: node.w || "", forecast: !!node.f });
  }
  return out;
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
 * (or whose opening's name) contains it, a number ("#12": that game), or a move ("Nc6", "3.c3",
 * "2...g6"), whole or its start ("nf" finds Nf3 and Nf6; "c3" is the pawn move, not Nc3).
 * wordsOf(game) gives moveWords (cache it).
 */
export function searchGames(games, query, wordsOf = (g) => moveWords(g.moves)) {
  const tokens = String(query).toLowerCase().split(/\s+/).filter(Boolean);
  if (!tokens.length) return games;
  return games.filter((g) => {
    const name = `${g.name} ${g.opening ? g.opening.name : ""}`.toLowerCase();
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
 * followed by them, p: how likely the first one is (the other side's moves), games: the games
 * down that way, end: true if it's a single game }].
 */
export function choicesAt(lib, moves) {
  const node = nodeAt(lib, moves);
  if (!node) return [];
  return (node.c || []).map((c) => {
    const to = branchFrom(lib, [...moves, c.m]);
    return { moves: to.slice(moves.length), to, p: c.p, games: gamesUnder(lib, to), end: !(nodeAt(lib, to).c || []).length };
  });
}

/** From `moves` on as long as there's only one way: the next branch point, or the end of the game. */
export function branchFrom(lib, moves) {
  const out = moves.slice();
  let node = nodeAt(lib, moves);
  while (node && node.c && node.c.length === 1) { node = node.c[0]; out.push(node.m); }
  return out;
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

// ---------- Backups ----------
// The trainer's file: your games, names and changes, and your progress, those of the attacking
// openings among them. Restoring merges it in; what both have, the file wins.

export const backupOf = ({ lines, progress }, exported = new Date().toISOString()) =>
  ({ app: "maia-offline", kind: "trainer-backup", version: 1, exported, lines, progress });

/** A backup file's text as { lines, progress, ... }; null if it isn't one. */
export function readBackup(text) {
  let data = null;
  try { data = JSON.parse(text); } catch { /* not JSON */ }
  const isObject = (x) => !!x && typeof x === "object";
  return data && data.kind === "trainer-backup" && isObject(data.lines) && isObject(data.progress) ? data : null;
}

export function restoreInto(store, { lines, progress }) {
  Object.assign(store.lines, lines);
  Object.assign(store.progress, progress);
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
