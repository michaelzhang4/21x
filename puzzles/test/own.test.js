// The puzzles made out of the player's own things: the lessons (puzzles/tools/lessons.js) and the games learned by heart in the
// Openings tab (lines.js). They're held against the lessons and the library as these are now, so that a set that has fallen behind
// is noticed: the message says what to run. Then what they say (lesson-words.js), the rules they're made by, and the driver of the
// engine, on made-up engines. Nothing here needs Stockfish or Maia.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildLine, position } from "../../coach/app/chess.js";
import { onItsOwn } from "../../coach/app/course.js";
import { chances } from "../../coach/app/grade.js";
import { BLACK, WHITE, moveToUci } from "../../js/rules.js";
import { clearMove, howFar, ifKnown, punished } from "../tools/clear.js";
import { Engines } from "../tools/engine.js";
import { QUESTIONS, SLIPS } from "../tools/lesson-words.js";
import { bare, chanceWords, chancesOf, idOf, judged, mistakeWords, mistakesOf, named, questionWords, readCourse, reworded, slipWords, whyNot } from "../tools/lessons.js";
import { fromWords, readGames, slipsIn } from "../tools/lines.js";
import { positionsOf } from "../tools/maia.js";
import { BUILD, problemWith } from "../tools/sets.js";

const again = (tool) => `run node puzzles/tools/${tool}, then node puzzles/tools/index.js and npm run stamp`, LESSONS = again("lessons.js"), LINES = again("lines.js");
const read = (id) => { const file = join(BUILD, `${id}.json`); return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { puzzles: [] }; };

const course = readCourse().map((c) => ({ ...c, set: read(`lesson-${c.info.id}`) }));
const byKey = new Map(course.flatMap((c) => c.questions).map((q) => [q.key, q]));
const slips = read("lesson-slips"), yours = read("your-lines");
const isSlip = (p) => p.lesson.part === "slip", asked = course.flatMap((c) => c.set.puzzles).filter((p) => !isSlip(p));

/** Where it's the player's move in a puzzle, and the moves from there on. */
function opened({ fen, moves, setup = 0 }) {
  const all = moves.split(" ");
  return { pos: positionsOf(all.slice(0, setup), position(fen)).pop(), moves: all.slice(setup) };
}

test("every question of the lessons that's worth asking is in its chapter's set", () => {
  for (const { info, questions, set } of course) {
    const want = questions.filter((q) => !whyNot(judged(q))).map((q) => q.key), have = set.puzzles.filter((p) => !isSlip(p)).map((p) => p.lesson.key);
    const off = { missing: want.filter((k) => !have.includes(k)), extra: have.filter((k) => !want.includes(k)) };
    assert.deepEqual(off, { missing: [], extra: [] }, `the set of the chapter ${info.id} isn't what the lessons ask now: ${LESSONS}`);
    assert.equal(set.chapter, info.id);
  }
});

test("a lesson's puzzle asks the lesson's question, and judges the first move as the lesson does", () => {
  for (const p of asked) {
    const q = byKey.get(p.lesson.key), { pos, moves } = opened(p), says = judged(q), { words } = questionWords(q), old = `${p.id} is out of date: ${LESSONS}`;
    assert.equal(p.id, p.lesson.key.replace(":", "_"));
    assert.deepEqual([p.prompt, p.why, p.reasons || {}], [words.prompt, words.why, words.reasons], old);
    assert.deepEqual([p.lesson.id, p.lesson.part, pos.key()], [q.lesson.id, q.kind, q.pos.key()], old);
    assert.deepEqual([moves[0], ...(p.also || [])], says.right, old);
    // A longer look can find a move sound that the table calls wrong. What the lesson explains as a mistake stays one, though.
    const fine = p.fine || [], saved = fine.filter((m) => !says.fine.includes(m)), mistakes = (q.mistakes || []).map((m) => m.uci);
    assert.deepEqual(fine.filter((m) => says.fine.includes(m)), says.fine, old);
    assert.deepEqual(saved.filter((m) => !says.wrong.includes(m) || mistakes.includes(m)), [], old);
    const share = says.miss - saved.reduce((n, m) => n + q.table[m].maia["1800"], 0);
    assert.ok(p.ask > 1 ? p.miss >= share - 0.01 : Math.abs(p.miss - share) < 0.01, old);
  }
});

test("a slip comes out of its question's lines, and is played there as in the puzzle", () => {
  const all = [...slips.puzzles, ...course.flatMap((c) => c.set.puzzles).filter(isSlip)];
  assert.ok(slips.puzzles.length > 50, `there's no lesson-slips: ${LESSONS}`);
  for (const p of all) {
    const q = byKey.get(p.lesson.key), old = `${p.id} is out of date: ${LESSONS}`, own = slips.puzzles.includes(p);
    assert.ok(q && q.lesson.id === p.lesson.id && isSlip(p), old);
    const from = (own ? mistakesOf(q) : chancesOf(q)).find((m) => m.game[m.game.length - 1].key() === position(p.fen).key() && m.line.map((x) => x.uci).join(" ") === p.moves);
    assert.ok(from, old);
    const { prompt, why = "" } = own ? mistakeWords(from, p.id) : chanceWords(from);
    assert.deepEqual([p.setup, p.prompt, p.why ?? ""], [1, prompt, why], old);
    assert.equal(opened(p).pos.turn === 0, own, "in lesson-slips it's White's move, in the chapters' sets Black's");
  }
});

test("White's slips in your-lines are in the games learned in the Openings tab, under those numbers", () => {
  const known = new Map(slipsIn(readGames()).map((x) => [x.id, x]));
  assert.ok(yours.puzzles.length > 30, `there's no your-lines: ${LINES}`);
  for (const p of yours.puzzles) {
    const x = known.get(p.id), old = `${p.id} is out of date: ${LINES}`;
    assert.ok(x, old);
    assert.deepEqual([p.fen, p.setup, p.from], [x.positions[x.positions.length - 1].fen(), 1, fromWords(x)], old);
    assert.ok(x.moves.join(" ").startsWith(p.moves), old);
  }
});

test("every puzzle can be played, once in each set", () => {
  const ids = new Set();
  for (const set of [...course.map((c) => c.set), slips, yours]) {
    for (const p of set.puzzles) {
      assert.equal(problemWith(p, set.side), "", `${set.id}, ${p.id}`);
      assert.ok(!ids.has(p.id), `${p.id} is there twice`);
      assert.ok(p.miss >= 0 && p.miss <= 1, p.id);
      ids.add(p.id);
    }
  }
});

// ---------- What they say ----------

/** What a question's puzzle says, in its own words or else the lesson's: { prompt, why, reasons (what's said about each other first move) }. */
function says(p) {
  const q = byKey.get(p.lesson.key), [uci] = opened(p).moves, right = [uci, ...(p.also || [])], others = [...(q.mistakes || []), ...(q.alsoFine || [])];
  const why = q.kind === "practice" ? q.why : q.plans.find((x) => x.uci === uci).idea;
  return { prompt: p.prompt || onItsOwn(q).prompt, why: p.why || why, reasons: others.filter((m) => !right.includes(m.uci)).map((m) => (p.reasons || {})[m.uci] ?? m.why) };
}

test("lesson-words.js speaks of puzzles that are there, and changes what the lessons say now", () => {
  const byId = new Map([...byKey.values()].map((q) => [idOf(q), q])), fix = "put it right in puzzles/tools/lesson-words.js";
  for (const [id, own] of Object.entries(QUESTIONS)) {
    assert.ok(asked.some((p) => p.id === id), `${id}: there's no such puzzle (any more), ${fix}`);
    const q = byId.get(id), moves = [...(q.mistakes || []), ...(q.alsoFine || [])].map((m) => bare(m.san));
    assert.deepEqual(questionWords(q).lost, [], `${id}: the lesson doesn't say this any more, ${fix}`);
    assert.deepEqual(Object.keys(own.reasons || {}).filter((san) => !moves.includes(san)), [], `${id}: the lesson has nothing to say about this move, ${fix}`);
    assert.ok(!(own.last && q.last), `${id}: the lesson has the last move itself, ${fix}`);
  }
  for (const id of Object.keys(SLIPS)) assert.ok(slips.puzzles.some((p) => p.id === id), `${id}: there's no such slip (any more), ${fix}`);
});

test("nothing that's said before a question is solved names a right move", () => {
  for (const p of asked) {
    const { prompt, reasons } = says(p), { pos, moves } = opened(p), answers = [moves[0], ...(p.also || [])].map((uci) => bare(pos.san(pos.moveFromUci(uci))));
    for (const words of [prompt, ...reasons]) assert.deepEqual([...named(words, pos.turn)].filter((move) => answers.includes(move)), [], `${p.id} gives it away: ${words}`);
  }
});

test("the words don't lean on the lesson around the question", () => {
  const LEANS = /\b(the|this|first|last|next|previous) (lesson|chapter)\b|\b(same|last|next|previous|second) question\b|\bsame (picture|story|trick) (as|again|with|from)\b|\ball three questions\b|\bon the list\b/i;
  for (const p of asked) {
    const { prompt, why, reasons } = says(p);
    for (const words of [prompt, why, ...reasons]) assert.doesNotMatch(words, LEANS, `${p.id} has to make sense by itself: give it other words in puzzles/tools/lesson-words.js`);
  }
});

test("when a question says what has just been played, you see it being played", () => {
  for (const p of asked) if (/\bjust\b|\blast move\b/i.test(says(p).prompt)) assert.equal(p.setup, 1, `${p.id}: "${says(p).prompt}" needs its last move, in puzzles/tools/lesson-words.js`);
});

test("a slip is explained to White, who punishes it, in moves that can be played there", () => {
  for (const p of slips.puzzles) {
    const line = buildLine(position(p.fen), p.moves.split(" ").map((uci) => ({ uci }))), m = { line, game: [line[0].before] };
    if (!slipWords(m, p.id)) { assert.match(p.why, /^In the lesson you're Black/, p.id); continue; }
    assert.doesNotMatch(p.why, /\bWhite\b|\blesson\b|[!–—]/, `${p.id}: you're White here`);
    assert.deepEqual(unplayable(p.why, line), [], `${p.id}: ${p.why}`);
  }
});

/** The moves a text names by number ("17...Ne4", "18.Bxe4 Qd7") that can't be played: in the line, in what it says after it, or after any one move there. */
function unplayable(text, line) {
  const known = [line[0].before, ...line.map((x) => x.pos)], out = [], ply = (no, turn) => 2 * no + turn, at = (n) => known.filter((pos) => ply(pos.fullmove, pos.turn) === n);
  const after = (list, san) => { for (const pos of list) for (const move of pos.legalMoves()) if (pos.san(move) === san) return pos.play(move); return null; };
  for (const [, no, dots, row] of text.matchAll(/(\d+)(\.\.\.|\.)((?:(?:O-O(?:-O)?|[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?)[+#]?(?![\w-]) ?)+)/g)) {
    row.trim().split(" ").forEach((san, i) => {
      const n = ply(Number(no), dots === "." ? WHITE : BLACK) + i, pos = after(at(n), san) || after(at(n - 1).flatMap((x) => x.legalMoves().map((move) => x.play(move))), san);
      if (pos) known.push(pos); else out.push(san);
    });
  }
  return out;
}

test("the moves of one side in a text are found, and only as moves", () => {
  const text = "The right counter-blow, ...c5, comes too late: 17.Bg4 Qf7+ 18.Nc3, and e4 falls. Without ...O-O-O White has Nxe4 or O-O.";
  assert.deepEqual([...named(text, BLACK)], ["c5", "O-O-O", "Qf7"]);
  assert.deepEqual([...named(text, WHITE)], ["Bg4", "Nc3", "Nxe4", "O-O"]);
  assert.deepEqual([...named("The knight goes from c3 to e4, and the pawn on d5 hangs.", BLACK)], []);
});

test("a lesson's words are changed sentence by sentence, and what isn't there any more is said", () => {
  const text = "One. Two is here. Three.\n\nFour.", lost = [];
  assert.equal(reworded(text), text);
  assert.equal(reworded(text, "All new."), "All new.");
  assert.equal(reworded(text, ""), "");
  assert.equal(reworded(text, [["Two is here.", ""]]), "One. Three.\n\nFour.");
  assert.equal(reworded(text, [["One. … here.", "Both."], ["Four.", ""]]), "Both. Three.");
  assert.equal(reworded(text, [["Five.", "Six."], ["Three. … Nine.", ""]], lost), text);
  assert.deepEqual(lost, ["Five.", "Three. … Nine."]);
});

// ---------- What makes a puzzle ----------

test("a question is a puzzle when there's something to find, and a way to go wrong", () => {
  const asks = (right, fine, wrong, miss, cost = 5) => whyNot({ right: Array(right).fill(""), fine: Array(fine).fill(""), wrong: Array(wrong).fill(""), miss, cost });
  assert.equal(asks(2, 5, 25, 0.4), "");
  assert.equal(asks(2, 5, 25, 0.02, 1), "nothing much to find");
  assert.equal(asks(2, 5, 25, 0.02, 4), "");                         // hardly anybody goes wrong, but what they play is worse
  assert.equal(asks(5, 23, 14, 0.02), "nearly any move will do");    // two in three
  assert.equal(asks(5, 22, 15, 0.02), "");
  assert.equal(asks(2, 0, 1, 0.6), "");                              // two in three as well, but most players choose the other one
  for (const p of asked) {
    const all = opened(p).pos.legalMoves().length, harmless = 1 + (p.also || []).length + (p.fine || []).length;
    assert.ok(harmless / all < 2 / 3 || p.miss >= 0.25, `${p.id}: ${harmless} of ${all} moves will do`);
  }
});


// 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nd4, and White takes the pawn: 4.Nxe5 Qg5 5.Nxf7 Qxg2 6.Rf1 Qxe4+ 7.Be2 Nf3 mate.
const TRAP = "e2e4 e7e5 g1f3 b8c6 f1c4 c6d4 f3e5 d8g5 e5f7 g5g2 h1f1 g2e4 c4e2 d4f3".split(" ");
const START = positionsOf(TRAP), GAME = START.slice(0, 7), LINE = TRAP.slice(6);

/**
 * An engine that finds the trap's moves best, and one other move well behind; behind: { ply: points } for the exceptions, win: what the
 * best moves are worth. And players who all find the next move with the same odds.
 */
function made({ behind = {}, win = 70, odds = 0.5 } = {}) {
  const plyOf = (pos) => START.findIndex((p) => p.key() === pos.key());
  const analyse = async (fen, { multipv, only = [] }) => {
    const pos = position(fen), ply = plyOf(pos), best = { uci: TRAP[ply], win }, other = pos.legalMoves().map(moveToUci).find((uci) => uci !== best.uci);
    const lines = [best, { uci: other, win: win - (behind[ply] ?? 30) }].filter((l) => !only.length || only.includes(l.uci));
    return { lines: lines.slice(0, multipv) };
  };
  return { engines: { analyse }, people: { odds: async (game) => new Map(game[game.length - 1].legalMoves().map((m, _, all) => [moveToUci(m), moveToUci(m) === TRAP[plyOf(game[game.length - 1])] ? odds : (1 - odds) / (all.length - 1)])) } };
}

test("a line goes on as long as the next move is the only decent one", async () => {
  const far = async (options) => howFar(made(options), START.slice(0, 8), LINE.slice(1));
  assert.deepEqual(await far(), { ask: 4, odds: [0.5, 0.5, 0.5] });
  assert.equal((await far({ behind: { 9: 8 } })).ask, 1);           // at the second move another one is nearly as good
  assert.equal((await far({ behind: { 11: 12 } })).ask, 2);         // at the third the other one is worse, but you stand well after it
  assert.equal((await far({ behind: { 11: 12 }, win: 60 })).ask, 4); // here you don't
  const after = START[7];
  assert.equal(await clearMove(made({ behind: { 7: 8 } }), after), null);
  assert.deepEqual(await clearMove(made({ behind: { 7: 12 } }), after), { uci: "d8g5", win: 70, alone: false });
  assert.deepEqual(await clearMove(made(), after), { uci: "d8g5", win: 70, alone: true });
});

test("a slip makes a puzzle when its answer is clear, wins something, and isn't there for everybody to see", async () => {
  const slip = (options, line = LINE) => punished(made(options), GAME, line);
  assert.deepEqual(await slip(), { ask: 4, fine: [], miss: 1 - 0.5 ** 4, easy: 0.5 ** 4 });
  const decent = await slip({ behind: { 7: 12 } });
  assert.equal(decent.fine.length, 1);
  assert.ok(decent.miss < 1 - 0.5 ** 4 && decent.easy === 0.5 ** 4, "a decent move isn't a miss, but it doesn't solve it either");
  assert.match((await slip({ odds: 0.95 })).no, /everybody/);
  assert.match((await slip({ behind: { 7: 5 } })).no, /more than one/);
  assert.match((await slip({ win: 48 })).no, /only saves/);
  assert.match((await slip({}, [LINE[0], "d4f3"])).no, /isn't the line's/);
  assert.match((await slip({}, LINE.slice(0, 1))).no, /no answer/);
  assert.match((await slip({}, ["f3d4", "e5d4"])).no, /takes back/);
});

// ---------- The driver of the engine ----------

// It writes down how often it was started: the first process never answers, the second stops in the middle, the next one is well.
const BAD = `const fs = require("fs"), file = process.env.PUZZLES_TEST_COUNT, n = fs.existsSync(file) ? Number(fs.readFileSync(file, "utf8")) + 1 : 1;
fs.writeFileSync(file, String(n));
require("readline").createInterface({ input: process.stdin }).on("line", (l) => {
  if (!l.startsWith("go") || n === 1) return;
  if (n === 2) process.exit(3);
  console.log("info depth 5 multipv 1 score cp 12 nodes 1 pv e2e4 e7e5\\nbestmove e2e4");
}).on("close", () => process.exit());`;

test("an engine that hangs or dies is replaced, and what was found is kept", async () => {
  const folder = mkdtempSync(join(tmpdir(), "puzzles-")), script = join(folder, "bad.cjs"), fen = START[0].fen();
  process.env.PUZZLES_TEST_COUNT = join(folder, "count");
  writeFileSync(script, BAD);
  const began = performance.now();
  spawnSync(process.execPath, ["-e", "0"]);
  const silence = Math.max(2500, 8 * (performance.now() - began)); // (time enough to start one: on a busy PC that takes seconds)
  const open = () => new Engines({ workers: 1, script, folder, cache: "kept", silence, low: false });
  try {
    const engines = open(), [a, b] = await Promise.all([1, 2].map(() => engines.analyse(fen, { depth: 5, multipv: 1 })));
    await engines.close();
    assert.deepEqual(a, { depth: 5, lines: [{ uci: "e2e4", pv: ["e2e4", "e7e5"], cp: 12, mate: null, win: chances(12) }] });
    assert.deepEqual([b, engines.searched, readFileSync(process.env.PUZZLES_TEST_COUNT, "utf8")], [a, 1, "3"]);
    // The PC went down while a line was written: that costs only this line.
    writeFileSync(join(folder, "kept.jsonl"), `${readFileSync(join(folder, "kept.jsonl"), "utf8")}{"at":"half a li`);
    const next = open();
    assert.deepEqual(await next.analyse(fen, { depth: 5, multipv: 1 }), a);
    assert.equal(next.searched, 0);
    await next.close();
    // Without a process it still knows what was found, and says so when asked for anything else.
    const none = new Engines({ workers: 0, folder, cache: "kept" });
    assert.deepEqual(await ifKnown(() => none.analyse(fen, { depth: 5, multipv: 1 })), a);
    assert.deepEqual(await ifKnown(() => none.analyse(fen, { depth: 6, multipv: 1 })), { no: "still to be looked at" });
    await assert.rejects(ifKnown(async () => { throw new Error("something else"); }), /something else/);
  } finally {
    delete process.env.PUZZLES_TEST_COUNT;
    rmSync(folder, { recursive: true, force: true });
  }
});
