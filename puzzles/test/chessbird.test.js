import { test } from "node:test";
import assert from "node:assert/strict";
import { bringOver, findChessbird, readChessbird } from "../app/chessbird.js";
import { cycleOf, leftIn, viewOf } from "../app/program.js";
import { programSession } from "../app/session.js";
import { MOST, Store } from "../app/store.js";
import { clock, mate, setOf, solve, storage, world } from "./help.js";

const at = (day, time = "12:00") => new Date(`2026-12-${String(day).padStart(2, "0")}T${time}`).getTime(), DAY = 864e5;

// ---------- Chessbird's data, made by hand from its types (src/lib/types.ts) ----------

/** A puzzle as Chessbird keeps it. */
const theirs = (raw, extra = {}) => ({ id: raw.id, fen: raw.fen, moves: raw.moves.split(" "), setupMoveFirst: false, solverColor: "w", source: "lichess", ...extra });
const setRow = (id, raws, extra = {}) => ({ id, title: `Set ${id}`, createdAt: "2026-06-01", source: "library", count: raws.length, puzzles: raws.map((r) => theirs(r)), origin: "user", ...extra });
const PLAN = [[7, 1], [4, 1], [2, 1], [1, 0]];
/** A program begun on a day of December 2026. cycles: what's different in each. */
function programRow(id, setId, puzzleOrder, { started = at(10), status = "active", current = 0, cycles = [], ...more } = {}) {
  return {
    id, setId, setTitle: `Set ${setId}`, puzzleOrder, totalPuzzles: puzzleOrder.length, startedAt: started, status, currentCycleIndex: current, ...more,
    cycles: PLAN.map(([allottedDays, breakDaysAfter], index) => ({
      index, allottedDays, breakDaysAfter, status: index === 0 ? "active" : "locked", deadlineResetCount: 0,
      ...(index === 0 ? { startedAt: started, deadlineAt: started + allottedDays * DAY } : {}), ...cycles[index],
    })),
  };
}
const attempt = (programId, cycleIndex, puzzleId, completedAt, extra = {}) => ({
  id: `${programId}:${cycleIndex}:${puzzleId}`, programId, cycleIndex, puzzleId, startedAt: completedAt - 8000, completedAt, msToFirstMove: 5000, msTotal: 8000,
  firstTryCorrect: true, numWrongMoves: 0, solved: true, usedSolution: false, ...extra,
});
const backup = (tables) => JSON.stringify({ schema: "woodpecker-backup@1", exportedAt: at(20), sets: [], programs: [], attempts: [], assessments: [], sessions: [], meta: [], ...tables });

const alpha = setOf("alpha", 6), ids = alpha.puzzles.map((p) => p.id);
/** A program in its second cycle: the first was finished on the 14th, after a reset; two puzzles of the second are solved. */
const second = () => ({
  sets: [setRow("alpha", alpha.puzzles)],
  programs: [programRow("Prog_1-x", "alpha", [ids[3], ids[0], ids[5], ids[1], ids[4], ids[2]], {
    current: 1, cycles: [{ status: "completed", startedAt: at(12), deadlineAt: at(12) + 7 * DAY, completedAt: at(14), breakEndsAt: at(15), deadlineResetCount: 1 }, { status: "active", startedAt: at(16), deadlineAt: at(16) + 4 * DAY }] })],
  attempts: [
    ...ids.map((id, i) => attempt("Prog_1-x", 0, id, at(i < 2 ? 10 : 14, `12:0${i}`), i === 0 ? { firstTryCorrect: false, numWrongMoves: 2 } : i === 1 ? { firstTryCorrect: false, usedSolution: true } : {})),
    attempt("Prog_1-x", 1, ids[3], at(16)), attempt("Prog_1-x", 1, ids[0], at(17)),
  ],
  meta: [{ key: "activeProgramId", value: "Prog_1-x" }],
});
const here = async (raws = [alpha, setOf("beta", 4, { from: 50 })], day = 18) => { const w = world(raws, { time: clock(2026, 11, day, 10, 0) }); return { ...w, index: await w.sets.index() }; };
const bring = (w, tables, options = {}) => bringOver(readChessbird(backup(tables)), { index: w.index, store: w.store, ...options });

// ---------- The backup file ----------

test("only a backup of Chessbird's is one", () => {
  for (const text of ["", "x", "null", "[]", "{}", '{"schema":"woodpecker-set@1"}', new Store(null).exportText()]) assert.equal(readChessbird(text), null);
  assert.deepEqual(readChessbird('{"schema":"woodpecker-backup@1","programs":[null,5,{"id":"x"}],"attempts":"no"}'), { sets: [], programs: [{ id: "x" }], attempts: [], assessments: [], meta: [] });
});

test("a program in the middle of its second cycle goes on here", async () => {
  const w = await here(), news = bring(w, second());
  assert.deepEqual(news, { programs: 1, tries: 8, sets: 0, checks: 0, notes: [] });
  const p = w.store.program, v = viewOf(p, w.store.today), [a, b] = p.cycles;
  assert.deepEqual([p.id, p.title, p.sets, p.started, cycleOf(p)], ["Prog_1-x", "Set alpha", ["alpha"], "2026-12-10", 1]);
  assert.deepEqual([a.began, a.from, a.due, a.done, a.resets], ["2026-12-10", "2026-12-12", "2026-12-19", "2026-12-14", 1], "begun when the first puzzle was solved, not when it was reset");
  assert.deepEqual([b.began, b.due, b.done], ["2026-12-16", "2026-12-20", null]);
  assert.deepEqual([v.phase, v.solved, v.left, v.day, v.daysLeft], ["on", 2, 4, 3, 2]);
  assert.deepEqual([a.tries.get(ids[0]).how, a.tries.get(ids[1]).how, a.tries.get(ids[2]).how, a.tries.get(ids[2]).ms], ["wrong", "shown", "right", 8000]);
  assert.deepEqual(leftIn(p), [ids[5], ids[1], ids[4], ids[2]], "in the order it had there");
  const s = await programSession({ sets: w.sets, store: w.store });
  assert.deepEqual([s.queue.length, solve(s).saved, viewOf(w.store.program, w.store.today).solved], [2, true, 3]);
});

test("twice changes nothing, and what was done here since stays", async () => {
  const w = await here();
  bring(w, second());
  const s = await programSession({ sets: w.sets, store: w.store });
  solve(s);
  const before = w.store.exportText();
  assert.deepEqual(bring(w, second()), { programs: 0, tries: 0, sets: 0, checks: 0, notes: [] });
  assert.equal(w.store.exportText(), before);
  assert.equal(viewOf(w.store.program, w.store.today).solved, 3);
  const later = second();
  later.attempts.push(attempt("Prog_1-x", 1, ids[2], at(18)));
  assert.equal(bring(w, later).tries, 1, "gone on with in Chessbird: only what's new");
});

test("on a copy it changes nothing: it only counts", async () => {
  const w = await here(), before = w.store.exportText();
  assert.deepEqual([bring(w, second(), { store: w.store.copy() }).tries, w.store.exportText(), w.box.m.size], [8, before, 0]);
  assert.equal(bring(w, second()).tries, 8);
  assert.equal(bring(w, second(), { store: w.store.copy() }).tries, 0);
});

test("finished, given up and forgotten programs", async () => {
  const w = await here(), done = PLAN.map((_, i) => ({ status: "completed", startedAt: at(1 + 3 * i), deadlineAt: at(5 + 3 * i), completedAt: at(2 + 3 * i) }));
  const news = bring(w, {
    programs: [programRow("done", "alpha", ids, { started: at(1), status: "completed", current: 3, cycles: done }), programRow("left", "alpha", ids, { status: "abandoned" }), programRow("old", "beta", ["beta_0050"], { started: at(5) })],
    attempts: [...[0, 1, 2, 3].flatMap((c) => ids.map((id) => attempt("done", c, id, at(2 + 3 * c)))), attempt("gone", 0, "beta_0051", at(3)), attempt("left", 0, "beta_0052", at(3)), attempt("left", 0, ids[0], at(3), { solved: false })],
    meta: [{ key: "activeProgramId", value: "left" }],
  });
  assert.deepEqual([news.programs, news.tries, news.notes], [3, 26, []]);
  assert.deepEqual(w.store.programs.map((p) => [p.id, p.status]).sort(), [["done", "done"], ["left", "stopped"], ["old", "stopped"]], "one that isn't the chosen one is set aside");
  assert.equal(w.store.program, null);
  assert.deepEqual([w.store.about("beta_0051").n, w.store.about("beta_0052").n], [1, 1], "puzzles of a program that's no more, or that aren't in theirs");
});

test("without a note of which program is going on, it's the one begun last", async () => {
  const w = await here();
  bring(w, { programs: [programRow("one", "alpha", ids, { started: at(5) }), programRow("two", "beta", ["beta_0050"], { started: at(8) })] });
  assert.equal(w.store.program.id, "two");
});

test("a program that's going on here isn't pushed aside", async () => {
  const w = await here();
  bring(w, { programs: [programRow("mine", "beta", ["beta_0050"])] });
  const news = bring(w, second());
  assert.equal(w.store.program.id, "mine");
  assert.deepEqual([w.store.programs.find((p) => p.id === "Prog_1-x").status, news.notes], ["stopped", ["“Set alpha” is set aside, because another program is going on here"]]);
});

// ---------- Its sets ----------

test("its copies of the sets that are here stay behind; the player's own come along", async () => {
  const w = await here(), mine = [mate(200, "manual"), { ...mate(201, "manual"), id: "manual_ends-in_" }];
  const news = bring(w, {
    sets: [setRow("alpha", alpha.puzzles), setRow("my-own", mine, { title: "My own", description: "From a book", source: "manual" }), setRow("pool-a_b-", alpha.puzzles.slice(0, 2), { title: "Custom pool (2)", source: "pool" })],
    programs: [programRow("p1", "my-own", ["manual_ends-in_", "manual_0200"]), programRow("p2", "pool-a_b-", ids.slice(0, 2), { status: "abandoned" })], attempts: [attempt("p1", 0, "manual_ends-in_", at(11))],
    meta: [{ key: "activeProgramId", value: "p1" }],
  });
  assert.deepEqual([news.sets, news.programs, news.tries, news.notes], [2, 2, 1, []]);
  assert.deepEqual(w.store.sets.map((s) => [s.id, s.title, s.puzzles.length]), [["my-own", "My own", 2], ["pool-a_b-", "Custom pool (2)", 2]]);
  const s = await programSession({ sets: w.sets, store: w.store });
  assert.deepEqual([s.queue.length, s.queue[0].set.title, s.queue[0].puzzle.id], [1, "My own", "manual_0200"]);
  assert.equal(viewOf(w.store.program, w.store.today).solved, 1, "an id we can't keep has the same new one everywhere");
  assert.equal((await programSession({ sets: w.sets, store: w.store, more: true })).queue.length, 1);
});

test("a set it once had and has no more comes along with its program", async () => {
  const w = await here(), old = [mate(300, "study-1"), mate(301, "study-1")];
  bring(w, { sets: [setRow("woodpecker-study-1", old)], programs: [programRow("p", "woodpecker-study-1", ["study-1_0300", "study-1_0301"])] });
  assert.equal((await programSession({ sets: w.sets, store: w.store })).queue.length, 2);
  // The same name, but other puzzles than the ones here.
  const x = await here();
  bring(x, { sets: [setRow("alpha", old)], programs: [programRow("p", "alpha", ["study-1_0300", "study-1_0301"])] });
  assert.deepEqual([x.store.sets.map((s) => s.id), x.store.program.sets], [["yours-alpha"], ["yours-alpha"]]);
});

test("puzzles that aren't here: the program goes on without them, and says so", async () => {
  const w = await here(), some = { programs: [programRow("p", "alpha", [...ids, "lost_1", "lost_2"])], attempts: [attempt("p", 0, "lost_1", at(11)), attempt("p", 0, ids[0], at(11))] };
  const news = bring(w, some);
  assert.deepEqual([news.programs, news.notes], [1, ["“Set alpha” goes on without 2 of its 8 puzzles, which aren't here"]]);
  await programSession({ sets: w.sets, store: w.store });
  assert.deepEqual([viewOf(w.store.program, w.store.today).total, viewOf(w.store.program, w.store.today).solved], [6, 1]);
  const none = bring(await here(), { programs: [programRow("p", "sample-tactics", ["s_1", "s_2"])], attempts: [attempt("p", 0, "s_1", at(11))] });
  assert.deepEqual([none.programs, none.tries, none.notes], [0, 0, ["“Set sample-tactics” couldn't come along: its puzzles aren't here"]]);
});

test("a program over a set that isn't here by that name finds its puzzles all the same", async () => {
  const w = await here();
  bring(w, { programs: [programRow("p", "pool-x", [ids[0], "beta_0050"])] });
  assert.deepEqual(w.store.program.sets, ["alpha", "beta"]);
});

test("no room for all of its sets: those that don't fit are named, and their programs too", async () => {
  const w = await here(), big = (name) => setRow(name, Array.from({ length: 480 }, (_, i) => mate(i, name)).map((p) => ({ ...p, id: `${p.id}${"x".repeat(90)}` })));
  const all = ["one", "two", "three", "four", "five", "six"], news = bring(w, { sets: all.map(big), programs: [programRow("p", "six", [`six_0001${"x".repeat(90)}`])] });
  assert.ok(news.sets > 0 && news.sets < 6 && w.store.room().used <= MOST);
  assert.deepEqual(news.notes, [...all.slice(news.sets).map((n) => `There's no room for the set “Set ${n}”`), "“Set six” couldn't come along: its puzzles aren't here"]);
});

test("level checks", async () => {
  const items = Array.from({ length: 30 }, (_, i) => ({ puzzleId: ids[i % 6], firstTryCorrect: i < 24, msToFirstMove: 6000, msTotal: 9000, slowFlag: false }));
  const run = { id: "a1", setId: "alpha", setTitle: "Set alpha", createdAt: at(9), sampleSize: 30, items, firstTryAccuracy: 0.8, medianMsToFirstMove: 6000, slowCount: 1, verdict: "eligible" };
  const w = await here(), news = bring(w, { assessments: [run, { ...run, id: "a2", setId: "nowhere" }, { ...run, id: "a3", items: undefined }] });
  assert.equal(news.checks, 2);
  assert.deepEqual(w.store.checks.map((c) => [c.id, c.ids, c.day, c.n, c.right, c.ms, c.slow, c.verdict]), [["a1", ["alpha"], "2026-12-09", 30, 24, 6000, 1, "good"], ["a3", ["alpha"], "2026-12-09", 30, 24, 6000, 1, "good"]]);
  assert.equal(bring(w, { assessments: [run] }).checks, 0);
});

test("odd rows cost only themselves", async () => {
  const w = await here(), good = second();
  const news = bring(w, {
    sets: [{}, { id: "empty", puzzles: [] }, { id: "x", puzzles: [null, { id: 5 }] }, ...good.sets], programs: [{}, { id: "no-cycles", puzzleOrder: ids }, { id: "no-order", cycles: [] }, ...good.programs],
    attempts: [{}, { puzzleId: 5, solved: true }, { ...attempt("Prog_1-x", 1, ids[4], NaN) }, ...good.attempts], assessments: [{}, { id: "x", setId: "alpha" }], meta: good.meta,
  });
  assert.deepEqual([news.programs, news.tries, news.sets, news.checks], [1, 8, 0, 0]);
});

test("while the list of the sets doesn't say what's in them, nothing is taken for lost", async () => {
  const w = world([alpha], { withIds: false, time: clock(2026, 11, 18, 10, 0) }), index = await w.sets.index();
  assert.deepEqual(bringOver(readChessbird(backup(second())), { index, store: w.store }), { programs: 1, tries: 8, sets: 0, checks: 0, notes: [] });
});

// ---------- Its database ----------

/** A small stand-in for IndexedDB, only what's needed to read, which writes down what it's asked. */
function database(stores, { databases = true, exists = true, fails = false } = {}) {
  const log = [], later = (fn) => { setTimeout(fn, 0); };
  const db = {
    objectStoreNames: { contains: (n) => !!stores && n in stores },
    transaction: (names, mode) => {
      log.push(`${mode} ${names.join(" ")}`);
      return { objectStore: (n) => ({ getAll: () => { const q = {}; later(() => { if (fails) { q.error = new Error("broken"); q.onerror(); } else { q.result = stores[n]; q.onsuccess(); } }); return q; } }) };
    },
    close: () => log.push("close"),
  };
  return {
    log,
    ...(databases ? { databases: async () => (stores ? [{ name: "other" }, { name: "woodpecker", version: 10 }] : [{ name: "other" }]) } : {}),
    open: (...args) => {
      log.push(`open ${args.join(" ")}`);
      const q = {};
      later(() => {
        if (exists) { q.result = db; q.onsuccess(); return; }
        q.transaction = { abort: () => { log.push("abort"); later(() => q.onerror()); } };
        q.onupgradeneeded();
      });
      return q;
    },
  };
}

test("straight from its database: only read, and closed again", async () => {
  const { sets, programs, attempts, meta } = second(), idb = database({ sets, programs, attempts, assessments: [], sessions: [], meta }), data = await findChessbird(idb), w = await here();
  assert.deepEqual(idb.log, ["open woodpecker", "readonly sets programs attempts assessments meta", "close"]);
  assert.equal(bringOver(data, { index: w.index, store: w.store }).tries, 8);
  assert.equal(bring(w, second()).tries, 0, "the file on top of it adds nothing");
});

test("where Chessbird wasn't used, its database isn't made", async () => {
  const none = database(null);
  assert.equal(await findChessbird(none), null);
  assert.deepEqual(none.log, []);
  const cantSay = database(second(), { databases: false });
  assert.equal(await findChessbird(cantSay), null);
  assert.deepEqual(cantSay.log, [], "a browser that can't say which databases there are: left alone");
  const vanished = database({}, { exists: false });
  assert.equal(await findChessbird(vanished), null);
  assert.deepEqual(vanished.log, ["open woodpecker", "abort"]);
  for (const idb of [undefined, null, {}, { databases: async () => { throw new Error("no"); } }]) assert.equal(await findChessbird(idb), null);
});

test("an empty, older or broken database", async () => {
  assert.equal(await findChessbird(database({ sets: [], programs: [], attempts: [], assessments: [], meta: [{ key: "x" }] })), null);
  assert.equal(await findChessbird(database({})), null);
  assert.equal((await findChessbird(database({ programs: [programRow("p", "alpha", ids)] }))).programs.length, 1);
  const broken = database({ programs: [] }, { fails: true });
  assert.equal(await findChessbird(broken), null);
  assert.equal(broken.log.at(-1), "close");
});

test("the storage is full: it's in memory, and says it isn't kept", async () => {
  const box = storage({}, { full: 50 }), w = world([alpha], { box, time: clock(2026, 11, 18, 10, 0) });
  bringOver(readChessbird(backup(second())), { index: await w.sets.index(), store: w.store });
  assert.deepEqual([w.store.keeping, w.store.all.size], [false, 6]);
});
