// Reads the Lichess puzzle database as it comes (lichess_db_puzzle.csv.zst from https://database.lichess.org/#puzzles, CC0), and tells
// the good puzzles in it from the others. For the tools that make sets out of it.
import { closeSync, fstatSync, openSync, readSync } from "node:fs";
import { zstdDecompressSync } from "node:zlib";

// The file is a chain of zstd frames, each behind a little frame of 12 bytes that says how long it is ("pzstd"). Node's own stream
// stops at the end of the first one, so they're read one at a time.
const MARK = 0x184d2a50, HEAD = 12;

/** Every line of the file, the headings left out: PuzzleId,FEN,Moves,Rating,RatingDeviation,Popularity,NbPlays,Themes,GameUrl,OpeningTags,... */
export function* readRows(path) {
  const file = openSync(path, "r"), end = fstatSync(file).size, head = Buffer.alloc(HEAD);
  let rest = "", first = true;
  try {
    for (let at = 0; at < end;) {
      readSync(file, head, 0, HEAD, at);
      if (head.readUInt32LE(0) !== MARK || head.readUInt32LE(4) !== 4) throw new Error(`${path} isn't in the form Lichess publishes it in`);
      const packed = Buffer.alloc(head.readUInt32LE(8));
      readSync(file, packed, 0, packed.length, at + HEAD);
      at += HEAD + packed.length;
      const lines = (rest + zstdDecompressSync(packed).toString("latin1")).split("\n");
      rest = lines.pop();
      if (first) first = !lines.shift();
      yield* lines;
    }
    if (rest) yield rest;
  } finally {
    closeSync(file);
  }
}

/** A line of the file as a puzzle. Its position is one move early: the first of its moves is the other side's. */
export function readRow(line) {
  const [id, fen, moves, rating, deviation, popularity, plays, themes, , tags = ""] = line.split(",");
  return {
    id, fen, moves, rating: +rating, deviation: +deviation, popularity: +popularity, plays: +plays,
    themes: themes.split(" ").filter(Boolean), tags: tags.trim().split(" ").filter(Boolean),
    side: fen.includes(" w ") ? "b" : "w", move: +fen.slice(fen.lastIndexOf(" ") + 1),
  };
}

/** Well tested: enough players have tried a puzzle for its rating to mean something, and nearly all who voted liked it. */
export const isTested = (p) => p.deviation <= 110 && p.popularity >= 80 && p.plays >= 100;
/** More of both: the better ones among them. */
export const isLiked = (p) => p.popularity >= 90 && p.plays >= 500;

/** A puzzle of the file as one of ours (puzzles/SCHEMA.md). */
export const asPuzzle = (p) => ({
  id: `lichess_${p.id}`, fen: p.fen, moves: p.moves, setup: 1, rating: p.rating, themes: p.themes,
  from: `Lichess puzzle ${p.id}`, url: `https://lichess.org/training/${p.id}`,
});
