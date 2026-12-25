import { test } from "node:test";
import assert from "node:assert/strict";
import { moveToUci } from "../../js/rules.js";
import { position } from "../../coach/app/chess.js";
import { MOST, formatOf, readText, setFile } from "../app/parse.js";
import { readPuzzle, readSet } from "../app/puzzle.js";
import { Store } from "../app/store.js";
import { LEGAL, clock, mate, setOf, storage } from "./help.js";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const HEADER = "PuzzleId,FEN,Moves,Rating,RatingDeviation,Popularity,NbPlays,Themes,GameUrl,OpeningTags";
const lines = (...rows) => readText(rows.join("\n"), { format: "lines" });
const whys = (r) => r.errors.map((e) => [e.line, e.why]);
const CANT = "can't be played there.";

// ---------- As Chessbird's own tests have it (lib/puzzles/parse.spec.ts) ----------

test("Lichess's file with its header: the first move is theirs", () => {
  const r = readText(`${HEADER}\n00001,${START},e2e4 e7e5,1500,80,90,100,opening fork,https://x,\n`), [p] = r.puzzles;
  assert.deepEqual([r.format, r.errors, r.puzzles.length], ["lichess", [], 1]);
  assert.deepEqual([p.id, p.setup, p.rating, p.themes], ["lichess_00001", 1, 1500, ["opening", "fork"]]);
  assert.equal(readPuzzle(p).side, "b");
});

test("without its header; a move that can't be played is reported", () => {
  const r = readText(`00002,${START},e2e5,1500,,,,,,\n00003,${START},e2e4 e7e5,1500,,,,,,\n`);
  assert.deepEqual([r.puzzles.map((p) => p.id), whys(r)], [["lichess_00003"], [[1, `e2e5 ${CANT}`]]]);
});

test("a position and its moves: it's your move, unless you say otherwise", () => {
  const r = readText(`${START}, e2e4 e7e5`);
  assert.deepEqual([r.format, r.errors, r.puzzles[0].setup, readPuzzle(r.puzzles[0]).side], ["lines", [], undefined, "w"]);
  const s = readText(`${START}, e2e4 e7e5`, { setup: true });
  assert.deepEqual([s.puzzles[0].setup, readPuzzle(s.puzzles[0]).side], [1, "b"]);
});

test("nothing between the position and the moves", () => {
  assert.deepEqual(whys(lines(`${START} e2e4`)), [[1, "There's no comma between the position and the moves."]]);
});

test("finding out what it is", () => {
  assert.equal(formatOf("PuzzleId,FEN,Moves,Rating"), "lichess");
  assert.equal(formatOf(`${START}, e2e4`), "lines");
  assert.equal(formatOf("hello world"), "");
  assert.equal(formatOf(`00002,${START},e2e4 e7e5`), "lichess", "only the first columns");
  assert.equal(formatOf(`# mine\n\n${START}\te2e4`), "lines");
  assert.equal(formatOf(`My puzzles, from a book\n${START}; e2e4`), "lines");
  assert.equal(formatOf('  {"v":1}'), "set");
  assert.equal(readText("hello world").errors.length, 1);
  assert.deepEqual([readText("").errors, readText(null).errors, readText("  \n ").errors], [[], [], []]);
});

test("the same puzzle twice is kept once, and counted", () => {
  const r = lines(`${START}, e2e4`, `${START}, e2e4`, `${START}, 1. e4`, `${START.replace("0 1", "7 9")}, e2e4`, `${START}, d2d4`);
  assert.deepEqual([r.puzzles.length, r.doubles, r.errors], [2, 3, []]);
});

// ---------- And what can go wrong ----------

test("quoted cells, commas and quotes in them, semicolons, Windows line ends, a mark at the start", () => {
  const r = readText(`\uFEFF${HEADER}\r\n"0000A","${START}","e2e4 e7e5","1500",80,90,100,"fork, pin","https://x/""y""",\r\n0000B,${START},"d2d4 d7d5",1600,,,,,,\r\n`);
  assert.deepEqual([r.errors, r.puzzles.map((p) => [p.id, p.themes, p.rating])], [[], [["lichess_0000A", ["fork", "pin"], 1500], ["lichess_0000B", undefined, 1600]]]);
  const semi = readText(`${HEADER.replaceAll(",", ";")}\n0000C;${START};e2e4 e7e5;1500;;;;fork;;`);
  assert.deepEqual(semi.puzzles.map((p) => p.id), ["lichess_0000C"]);
  const open = readText(`${HEADER}\n0000D,"${START},e2e4 e7e5,1500,,,,,,\n0000E,${START},e2e4 e7e5,1500,,,,,,`);
  assert.deepEqual([open.puzzles.map((p) => p.id), open.errors.length], [["lichess_0000E"], 1], "a quote that isn't closed costs its own line only");
});

test("columns in another order, or missing", () => {
  const r = readText(`Moves,Rating,FEN\ne2e4 e7e5,1700,${START}\n,1700,${START}\ne2e4,1700,${START}`);
  assert.match(r.puzzles[0].id, /^own_/);
  assert.deepEqual([r.puzzles[0].rating, whys(r)], [1700, [[3, "The position or the moves are missing."], [4, "It only has the other side's move."]]]);
});

test("moves as they're written down, with numbers and signs", () => {
  const r = lines(`${LEGAL.fen}, 4... g6? 5. Nxe5! Bxd1 6. Bxf7+ Ke7 7. Nd5# 1-0`, "7k/4P3/6K1/8/8/8/8/8 w - - 0 1 | e8=Q#", "7k/4P3/6K1/8/8/8/8/8 w - - 0 1 | e7e8R");
  assert.deepEqual([r.errors, r.puzzles.map((p) => p.moves)], [[], [LEGAL.moves, "e7e8q", "e7e8r"]]);
});

test("castling, also as some programs write it", () => {
  const fen = "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1";
  assert.deepEqual(lines(`${fen}; O-O`, `${fen}; e1a1`, `${fen}; e1h1 e8a8`, `${fen}; 0-0-0 O-O`).puzzles.map((p) => p.moves), ["e1g1", "e1c1", "e1g1 e8c8", "e1c1 e8g8"]);
  assert.deepEqual(whys(lines("4k3/8/8/8/8/8/8/4Q2R w - - 0 1; e1h1")), [[1, "That isn't a position."]], "no white king");
  assert.deepEqual(whys(lines("3k4/8/8/8/8/8/K7/4Q2R w - - 0 1; e1h1")), [[1, `e1h1 ${CANT}`]], "a queen doesn't castle");
});

test("a position without its last fields, and what isn't one", () => {
  const [p] = lines("7k/4P3/6K1/8/8/8/8/8 w, e8=Q").puzzles;
  assert.equal(p.fen, "7k/4P3/6K1/8/8/8/8/8 w - - 0 1");
  assert.deepEqual(whys(lines("hello, e2e4", "8/8/8/8/8/8/8/8 w - - 0 1, e2e4", "7k/4P3/6K1/8/8/8/8 w - - 0 1, e7e8q", "7k/4P3/6K1/8/8/8/8/8 x - - 0 1, e7e8q", ", e2e4", `${START},`)), [
    [1, "That isn't a position."], [2, "That isn't a position."], [3, "That isn't a position."], [4, "That isn't a position."], [5, "The position or the moves are missing."], [6, "The position or the moves are missing."]]);
  assert.deepEqual(whys(lines("4k3/8/8/8/8/8/8/K3R3 w - - 0 1, e1e8")), [[1, "It can't be that side's move: the other one is in check."]]);
});

test("comments and empty lines don't count, the numbers of the lines stay right", () => {
  const r = lines("# mine", "", `${START}, e2e4`, "   ", `${START}, e2e4 e2e4`);
  assert.deepEqual([r.puzzles.length, whys(r)], [1, [[5, `e2e4 ${CANT}`]]]);
});

test("the same puzzle has the same id every time", () => {
  const [a] = lines(`${START}, e2e4`).puzzles, [b] = lines("# again", `"${START}" ; "1.e4"`).puzzles;
  assert.equal(a.id, b.id);
  assert.notEqual(a.id, lines(`${START}, d2d4`).puzzles[0].id);
  assert.notEqual(readText(`${START}, e2e4 e7e5`, { setup: true }).puzzles[0].id, lines(`${START}, e2e4 e7e5`).puzzles[0].id);
});

test("a set of Chessbird's", () => {
  const file = { schema: "woodpecker-set@1", id: "my-set", title: "My set", description: "From a book", createdAt: "2026-06-01", source: "manual", puzzles: [
    { id: "manual_ab-c1", fen: START, moves: ["e2e4", "e7e5"], setupMoveFirst: false, solverColor: "w", source: "manual" },
    { id: "lichess_00001", fen: START, moves: ["e2e4", "c7c5"], setupMoveFirst: true, solverColor: "b", rating: 1500, themes: ["fork"], openingTags: ["Sicilian_Defense"], sourceUrl: "https://lichess.org/abc#3" },
    { id: "manual_ends_", fen: START, moves: ["d2d4"], setupMoveFirst: false, solverColor: "w", sourceUrl: "https://example.org/1" },
    { id: "bad", fen: START, moves: ["e2e5"], setupMoveFirst: false, solverColor: "w" }, null] };
  const r = readText(JSON.stringify(file));
  assert.deepEqual([r.format, r.title, r.blurb, r.unit, whys(r)], ["set", "My set", "From a book", "puzzle", [[4, `e2e5 ${CANT}`], [5, "That isn't a puzzle."]]]);
  assert.deepEqual(r.puzzles.slice(0, 2), [{ id: "manual_ab-c1", fen: START, moves: "e2e4 e7e5" }, { id: "lichess_00001", fen: START, moves: "e2e4 c7c5", setup: 1, themes: ["fork"], rating: 1500 }]);
  assert.match(r.puzzles[2].id, /^own_/, "an id of a kind we can't keep");
  assert.equal(r.puzzles[2].url, "https://example.org/1");
});

test("a set written to a file and read again is the same", () => {
  const raw = setOf("alpha", 5, { blurb: "Mates", side: "w", kind: "moves", source: { name: "Lichess", url: "https://lichess.org", licence: "CC0" }, extra: (i) => (i ? {} : { also: ["g1h1"], fine: ["g1f1"], why: "The back rank.", lesson: { id: "maroczy-01", key: "k", part: "ask" } }) });
  const { name, text } = setFile(readSet(raw)), r = readText(text);
  assert.equal(name, "set-alpha.json");
  assert.deepEqual([r.errors, r.title, r.blurb, r.kind, r.side, r.source, r.puzzles], [[], "Set alpha", "Mates", "moves", "w", raw.source, raw.puzzles]);
  const store = new Store(storage(), { now: clock().now }), { id } = store.addSet(r);
  assert.deepEqual([id, store.sets[0].source.licence, store.sets[0].puzzles], ["yours-set-alpha", "CC0", raw.puzzles]);
  assert.equal(setFile({ ...readSet(raw), title: "« Très joli ! »" }).name, "tres-joli.json");
  assert.equal(setFile({ ...readSet(raw), title: "象棋" }).name, "puzzles.json");
});

test("other files say what they are", () => {
  assert.match(whys(readText('{"schema":"woodpecker-backup@1"}'))[0][1], /backup/);
  assert.match(whys(readText(new Store(null).exportText()))[0][1], /backup/);
  assert.match(whys(readText('{"puzzles": [{"id"'))[0][1], /damaged/);
  for (const text of ["{}", "[]", '{"puzzles":5}', "[1,2]"]) assert.equal(readText(text).puzzles.length, 0, text);
  assert.equal(readText(JSON.stringify([mate(0), mate(1)])).puzzles.length, 2, "only a list of puzzles");
});

test("a game isn't a damaged file: it says so, and what's needed instead", () => {
  const game = '[Event "Casual game"]\n[Site "?"]\n[White "Maia 1700"]\n[Black "You"]\n[Result "0-1"]\n\n1. Nf3 b6 2. g3 Bb7 0-1\n';
  for (const text of [game, `\uFEFF${game}`, game.split("\n\n")[1], "1.e4 e5 2.Nf3", "1. O-O Kh8", "1.e4"]) {
    for (const format of ["auto", "set", "lines", "lichess"]) {
      const r = readText(text, { format });
      assert.deepEqual([r.format, r.puzzles.length, r.errors.length], ["game", 0, 1], text);
      assert.match(r.errors[0].why, /^That's a game\. .*position/);
    }
  }
  assert.deepEqual(["[1,2]", '["1. e4"]', '[ {"id":1} ]', "1b1r2k1/8/8/8/8/8/8/K7 w - - 0 1, Ka2", "1. a1b2c3"].map(formatOf), ["set", "set", "set", "lines", ""], "and these aren't games");
});

test("a whole database isn't read to the end", () => {
  const start = position(START), rows = [];
  for (const a of start.legalMoves()) {
    for (const b of start.play(a).legalMoves()) for (const c of start.play(a).play(b).legalMoves()) rows.push(`${START}, ${[a, b, c].map(moveToUci).join(" ")}`);
  }
  assert.ok(rows.length > MOST + 50);
  const r = lines("not a puzzle", ...rows.slice(0, MOST + 50));
  assert.deepEqual([r.puzzles.length, r.errors.length, r.left], [MOST, 1, 50]);
});
