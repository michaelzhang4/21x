// The positions this player gets, each with the chapter of the course it belongs to: from the games they memorise
// (library/hyperdragon.json) and from what the lessons show (coach/build). Puzzles that look like one of them fit the way they open.
import { readFileSync } from "node:fs";
import { Position } from "../../js/rules.js";
import { readLibrary } from "../../js/library.js";
import { buildLine, sanTokens } from "../../coach/app/chess.js";
import { boardOf, pawnsApart, pawnsOf, piecesAlike, piecesOf, piecesWorth } from "./shape.js";

const read = (path) => JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), "utf8"));

/** The chapters of the course that are about an opening, in their order: [{ id, title, ... }]. */
export const CHAPTERS = read("coach/build/index.json").chapters.filter((c) => c.group === "openings").sort((a, b) => a.order - b.order);

const FROM = 8, TO = 60;     // the plies of a memorised game that count: before that it could still become anything
const AN_ENDING = 26;        // pieces worth less than this (both sides', without pawns; 62 at the start) make an ending
const PAWN_STEP = 0.08;      // what a pawn on another square takes off the likeness of the pieces
export const FARTHEST = 2.5; // pawns further apart than this: another opening

/** The chapter a memorised game belongs to: by the lines the chapters are about, and for the few that leave them early by White's moves. */
function chapterOf(moves, ends) {
  let pos = Position.start(), chapter = "";
  for (const uci of moves.slice(0, 30)) {
    pos = pos.play(pos.moveFromUci(uci));
    chapter = ends.get(pos.key()) || chapter;
  }
  if (chapter) return chapter;
  const white = (n) => new Set(moves.slice(0, 2 * n).filter((_, i) => i % 2 === 0)), five = white(5), eight = white(8);
  if (moves[0] === "d2d4") return five.has("c2c4") && eight.has("b1c3") && !five.has("g2g3") ? "qgd" : "london-and-catalan";
  if (eight.has("d1d4")) return five.has("c2c3") ? "gambits-and-odd" : "queen-d4";
  if (five.has("c2c3")) return five.has("g2g3") && moves[0] !== "e2e4" ? "closed-and-flank" : "alapin";
  if (five.has("c2c4") && eight.has("e2e4") && eight.has("f3d4")) return "maroczy";
  return five.has("g2g3") || five.has("c2c4") ? "closed-and-flank" : "gambits-and-odd";
}

/** Everything a lesson shows with Black to play: the way to each question, its position, and the lines that go on from there. */
function* shownIn(lesson) {
  for (const step of lesson.steps) {
    const path = Array.isArray(step.path) ? step.path : String(step.path || "").split(" ").filter(Boolean);
    for (const { pos } of buildLine(Position.start(), path.map((uci) => ({ uci }))).slice(FROM - 1)) yield pos.fen();
    if (step.fen) yield step.fen;
    const lines = [step.line, step.opponent?.line, ...(step.plans || []).map((p) => p.line), ...(step.mistakes || []).map((m) => m.line)];
    for (const move of lines.flatMap((l) => l || [])) if (move.fen) yield move.fen;
  }
}

/**
 * Every position they know, by chapter and by pawns: Map(chapter -> [{ pawns, positions: [{ board, pieces, fen, from }] }]), each once in
 * a chapter. The positions of the lessons' practice are left out: they come from other openings too, picked for the idea.
 */
export function knownPositions() {
  const known = new Map(CHAPTERS.map((c) => [c.id, new Map()])), seen = new Set(), ends = new Map();
  const add = (chapter, fen, from) => {
    const key = `${chapter} ${fen.split(" ").slice(0, 2).join(" ")}`;
    if (seen.has(key)) return;
    seen.add(key);
    const board = boardOf(fen);
    if (piecesWorth(board) < AN_ENDING) return;
    const pawns = pawnsOf(board), groups = known.get(chapter);
    if (!groups.has(pawns.join())) groups.set(pawns.join(), { pawns, positions: [] });
    groups.get(pawns.join()).positions.push({ board, pieces: piecesOf(board), fen, from });
  };
  for (const { id } of CHAPTERS) {
    const chapter = read(`coach/build/${id}.json`);
    for (const l of chapter.lines) ends.set(buildLine(Position.start(), sanTokens(l)).at(-1).pos.key(), id);
    for (const lesson of chapter.lessons) if (lesson.side !== "white") for (const fen of shownIn(lesson)) add(id, fen, lesson.id);
  }
  for (const game of readLibrary(read("library/hyperdragon.json")).games) {
    const chapter = chapterOf(game.moves, ends);
    for (const { pos } of buildLine(Position.start(), game.moves.slice(0, TO).map((uci) => ({ uci }))).slice(FROM - 1)) add(chapter, pos.fen(), `game ${game.no}`);
  }
  return new Map([...known].map(([id, groups]) => [id, [...groups.values()]]));
}

/** The Lichess puzzles the lessons already use, by their ids: they're in the lessons' own sets. */
export function usedInLessons() {
  const used = new Set();
  for (const { id } of read("coach/build/index.json").chapters) {
    for (const [, puzzle] of JSON.stringify(read(`coach/build/${id}.json`)).matchAll(/(?:lichess\.org\/training\/|Lichess puzzle )([A-Za-z0-9]{5})\b/g)) used.add(puzzle);
  }
  return used;
}

/**
 * The known position of a chapter that a board is most like: { pawns (how far apart they are), pieces (how alike, 0-1), fit (both in one
 * number), known }, or null when none has pawns like it.
 */
export function closest(groups, board) {
  const pawns = pawnsOf(board), pieces = piecesOf(board);
  let best = null;
  for (const group of groups) {
    const apart = pawnsApart(pawns, group.pawns);
    if (apart > FARTHEST || (best && 1 - apart * PAWN_STEP <= best.fit)) continue;
    for (const known of group.positions) {
      const alike = piecesAlike(pieces, board, known.pieces, known.board), fit = alike - apart * PAWN_STEP;
      if (!best || fit > best.fit) best = { pawns: apart, pieces: alike, fit, known };
    }
  }
  return best;
}
