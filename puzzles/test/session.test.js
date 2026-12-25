import { test } from "node:test";
import assert from "node:assert/strict";
import { cycleOf, leftIn, viewOf } from "../app/program.js";
import { checkSession, keptSession, levelOf, missedSession, mixedSession, programSession, setSession, startProgram } from "../app/session.js";
import { LEGAL, WRONG, asBlack, clock, dice, mate, reload, setOf, solve, world } from "./help.js";

const right = { how: "right", ms: 4000 }, wrong = { how: "wrong", ms: 9000 };
const ids = (session) => session.queue.map((x) => x.puzzle.id);
const setIds = (session) => session.queue.map((x) => x.set.id);
/** Solve the whole session. how: how each goes (a word, or a function of its number). */
const run = (session, how = "right") => { const ends = []; for (let i = 0; !session.over; i++) { ends.push(solve(session, typeof how === "function" ? how(i) : how)); session.next(); } return ends; };

// ---------- A mixed practice ----------

test("a mixed practice: as many as asked for, from all the sets, each in turn, and none twice", async () => {
  const w = world([setOf("alpha", 60), setOf("beta", 20, { from: 100 }), setOf("gamma", 5, { from: 200 })]);
  for (let seed = 1; seed < 20; seed++) {
    const s = await mixedSession({ ...w, ids: ["alpha", "beta", "gamma"], size: 10, random: dice(seed) }), counts = ["alpha", "beta", "gamma"].map((id) => setIds(s).filter((x) => x === id).length);
    assert.deepEqual([s.queue.length, new Set(ids(s)).size], [10, 10]);
    assert.ok(counts.every((n) => n >= 3), `the large set doesn't push the small ones out: ${counts}`);
    assert.ok(setIds(s).every((x, i, all) => !i || x !== all[i - 1]), "neighbours from different sets");
  }
  assert.equal(await mixedSession({ ...w, ids: [], size: 10 }), null);
  assert.equal((await mixedSession({ ...w, ids: ["gamma"], size: 10 })).queue.length, 5, "fewer if there are no more");
});

test("the same position from two sets comes once", async () => {
  const w = world([setOf("alpha", 5), setOf("beta", 5)]), s = await mixedSession({ ...w, ids: ["alpha", "beta"], size: 10 });
  assert.equal(new Set(s.queue.map((x) => x.puzzle.fen)).size, s.queue.length);
  assert.equal(s.queue.length, 5);
});

test("what was missed comes first, but not today's, and not more than two in five", async () => {
  const w = world([setOf("alpha", 60), setOf("beta", 60, { from: 100 })]);
  for (let i = 0; i < 9; i++) w.store.add(`alpha_000${i}`, wrong);
  let s = await mixedSession({ ...w, ids: ["alpha", "beta"], size: 10, random: dice(3) });
  assert.equal(ids(s).filter((id) => w.store.about(id)).length, 0, "just missed: not again on the same day");
  w.time.go(1);
  s = await mixedSession({ ...w, ids: ["alpha", "beta"], size: 10, random: dice(3) });
  assert.equal(ids(s).filter((id) => w.store.about(id)).length, 4);
  s = await mixedSession({ ...w, ids: ["beta"], size: 10, random: dice(3) });
  assert.equal(ids(s).filter((id) => w.store.about(id)).length, 0, "only from the sets that were chosen");
});

test("what was right comes again only when there's nothing new, the longest ago first", async () => {
  const w = world([setOf("alpha", 12)]);
  for (let i = 0; i < 8; i++) { w.store.add(`alpha_000${i}`, right); w.time.go(1); }
  const s = await mixedSession({ ...w, ids: ["alpha"], size: 6 });
  assert.deepEqual(ids(s).sort(), ["alpha_0000", "alpha_0001", "alpha_0008", "alpha_0009", "alpha_0010", "alpha_0011"]);
});

test("the level: by rating, or by how many go wrong; without either they only fill up", async () => {
  assert.deepEqual([[1399, null], [1400, null], [1899, 0.1], [1900, null], [null, 0.1], [null, 0.4], [null, 0.8], [null, null]].map(([rating, miss]) => levelOf({ rating, miss })), ["easy", "medium", "medium", "hard", "easy", "medium", "hard", null]);
  const w = world([setOf("alpha", 40, { extra: (i) => ({ rating: 1000 + 50 * i }) }), setOf("beta", 40, { from: 100 })]);
  const hard = await mixedSession({ ...w, ids: ["alpha", "beta"], size: 10, level: "hard" });
  assert.ok(hard.queue.every((x) => x.puzzle.rating >= 1900));
  const easy = await mixedSession({ ...w, ids: ["alpha", "beta"], size: 20, level: "easy" });
  assert.deepEqual([easy.queue.filter((x) => x.puzzle.rating !== null && x.puzzle.rating < 1400).length, easy.queue.filter((x) => x.puzzle.rating === null).length], [8, 12]);
  assert.equal(await mixedSession({ ...world([setOf("alpha", 5, { extra: { rating: 1000 } })]), ids: ["alpha"], level: "hard" }), null);
});

test("only a few sets are loaded for ten puzzles, however many there are", async () => {
  const w = world(Array.from({ length: 30 }, (_, i) => setOf(`set-${i}`, 10, { from: i * 10 })));
  await mixedSession({ ...w, ids: Array.from({ length: 30 }, (_, i) => `set-${i}`), size: 10 });
  assert.ok(w.loads.length <= 7, `${w.loads.length} files`);
});

test("a set that can't be loaded is done without; none at all is said", async () => {
  const w = world([setOf("alpha", 5), setOf("beta", 5, { from: 50 })]);
  w.files.set("beta.json", new Error("offline"));
  assert.equal((await mixedSession({ ...w, ids: ["alpha", "beta"] })).queue.length, 5);
  w.files.set("alpha.json", new Error("offline"));
  await assert.rejects(mixedSession({ ...world([setOf("alpha", 5)]), sets: Object.assign(w.sets, {}), ids: ["beta"] }), /offline/);
});

test("lines of a drill can be mixed in too", async () => {
  const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", drill = { ...setOf("drill", 0), kind: "drill", puzzles: ["c7c5", "e7e5", "c7c6", "e7e6"].map((m, i) => ({ id: `d_${i}`, fen: START, setup: 1, moves: `e2e4 ${m}` })) };
  assert.equal((await mixedSession({ ...world([drill]), ids: ["drill"] })).queue.length, 4);
});

test("a puzzle that can't be played is never asked", async () => {
  const bad = { ...mate(3), moves: "a1h8" }, w = world([{ ...setOf("alpha", 3), puzzles: [mate(0), bad, mate(1)] }]);
  assert.deepEqual(ids(await mixedSession({ ...w, ids: ["alpha"] })).sort(), ["alpha_0000", "alpha_0001"]);
  const s = await setSession({ ...w, id: "alpha", which: "all" });
  run(s);
  assert.deepEqual([ids(s), s.score.done], [["alpha_0000", "alpha_0001"], 2]);
  assert.equal(await setSession({ ...world([{ ...setOf("alpha", 0), puzzles: [bad] }]), id: "alpha" }), null);
});

// ---------- Going through it ----------

test("a puzzle counts once, and a missed one comes again at the end", async () => {
  const w = world([setOf("alpha", 10)]), s = await mixedSession({ ...w, ids: ["alpha"], size: 5 }), first = s.item.puzzle.id;
  assert.equal(s.finish(), null, "not over yet");
  const end = solve(s, "wrong");
  assert.deepEqual([end.result.how, end.saved, end.again, s.finish()], ["wrong", true, true, end]);
  assert.equal(w.store.about(first).n, 1);
  assert.equal(s.queue.length, 6);
  s.next();
  run(s);
  assert.deepEqual([w.store.about(first).n, s.over, s.item, s.next(), s.solver], [1, true, null, null, null], "the second time isn't counted");
  assert.deepEqual(s.results.map((r) => [r.how, r.again]).at(-1), ["right", true]);
  assert.deepEqual([s.results[0].how, s.results[0].solved], ["wrong", true], "found in the end");
  const { total, done, right: ok, missed, skipped } = s.score;
  assert.deepEqual([total, done, ok, missed, skipped], [5, 5, 4, 1, 0]);
  assert.equal(w.store.session, null);
});

test("a missed one isn't asked again when it would come right after, or in other sessions", async () => {
  const w = world([setOf("alpha", 10)]), s = await mixedSession({ ...w, ids: ["alpha"], size: 3 });
  assert.deepEqual(run(s, "wrong").map((e) => e.again), [true, true, true, false, false, false].slice(0, s.results.length));
  const through = await setSession({ ...w, id: "alpha", which: "all" });
  assert.ok(run(through, "wrong").every((e) => !e.again));
});

test("going on from a solved puzzle counts it, whether or not somebody asked how it went", async () => {
  const w = world([setOf("alpha", 5)]), s = await setSession({ ...w, id: "alpha" });
  s.solver.play(s.item.puzzle.moves[0]);
  s.next();
  assert.deepEqual([w.store.about("alpha_0000").last.how, s.score.done, s.score.skipped], ["right", 1, 0]);
});

test("skipping counts nothing", async () => {
  const w = world([setOf("alpha", 5)]), s = await setSession({ ...w, id: "alpha" });
  s.skip();
  solve(s);
  s.next();
  assert.deepEqual([w.store.about("alpha_0000"), s.score.skipped, s.score.done, s.at], [null, 1, 1, 2]);
});

test("the missed ones, the longest ago first", async () => {
  const w = world([setOf("alpha", 20), setOf("beta", 20, { from: 100 })]);
  assert.equal(await missedSession(w), null);
  for (const id of ["beta_0104", "alpha_0003", "alpha_0009", "gone_1"]) { w.store.add(id, wrong); w.time.go(0, 1); }
  assert.deepEqual(ids(await missedSession(w)).sort(), ["alpha_0003", "alpha_0009", "beta_0104"]);
  assert.deepEqual(ids(await missedSession({ ...w, size: 1 })), ["beta_0104"]);
  assert.deepEqual(ids(await missedSession({ ...w, ids: ["alpha"] })), ["alpha_0003", "alpha_0009"]);
  w.time.go(1);
  run(await missedSession(w));
  assert.equal(await missedSession(w), null, "all right on a later day");
});

test("through one set: the new ones, all, the missed ones, in their order or not", async () => {
  const w = world([setOf("alpha", 8)]);
  w.store.add("alpha_0001", wrong);
  w.store.add("alpha_0002", right);
  assert.deepEqual(ids(await setSession({ ...w, id: "alpha" })), ["alpha_0000", "alpha_0003", "alpha_0004", "alpha_0005", "alpha_0006", "alpha_0007"]);
  assert.deepEqual(ids(await setSession({ ...w, id: "alpha", which: "missed" })), ["alpha_0001"]);
  const all = await setSession({ ...w, id: "alpha", which: "all", shuffled: true, random: dice(4) });
  assert.equal(all.queue.length, 8);
  assert.notDeepEqual(ids(all), [...ids(all)].sort());
  assert.equal(await setSession({ ...w, id: "nothing" }), null);
});

test("through one set from a puzzle of their choice: that one first, then the others in their order", async () => {
  const w = world([setOf("alpha", 5)]);
  w.store.add("alpha_0001", right);
  assert.deepEqual(ids(await setSession({ ...w, id: "alpha", first: "alpha_0003" })), ["alpha_0003", "alpha_0000", "alpha_0002", "alpha_0004"]);
  assert.deepEqual(ids(await setSession({ ...w, id: "alpha", first: "alpha_0001" })), ["alpha_0000", "alpha_0002", "alpha_0003", "alpha_0004"], "one that isn't among them changes nothing");
});

test("whether something would be lost by starting another session", async () => {
  const w = world([setOf("alpha", 40)]), all = { ...w, id: "alpha", which: "all" };
  const after = async (session, n = 1) => { for (const s = await session; ; s.next()) if (n-- <= 0 || s.over) return s.losable; else solve(s, n % 2 ? "wrong" : "right"); };
  assert.deepEqual([await after(mixedSession({ ...w, ids: ["alpha"] }), 0), await after(mixedSession({ ...w, ids: ["alpha"] }), 3), await after(checkSession({ ...w, ids: ["alpha"] }), 2)], [false, true, true]);
  const last = await mixedSession({ ...w, ids: ["alpha"], size: 4 });
  solve(last, "wrong"); last.next();
  for (let i = 0; i < 3; i++) { solve(last); last.next(); }
  assert.deepEqual([last.item.again, last.losable], [true, false], "only one that was missed is left, and that comes back another day");
  assert.deepEqual([await after(setSession({ ...w, id: "alpha" }), 3), await after(missedSession(w), 1)], [false, false], "what's left of these can be gone on with at any time");
  assert.deepEqual([await after(setSession(all), 3), await after(setSession({ ...all, shuffled: true, random: dice(3) }), 3)], [true, true], "but not the way through a whole set");
});

// ---------- The level check ----------

test("a level check: thirty puzzles, only the first move, and nothing goes on the missed list", async () => {
  const w = world([setOf("alpha", 50), { ...setOf("beta", 0), puzzles: [LEGAL] }]), s = await checkSession({ ...w, ids: ["alpha", "beta"] });
  assert.equal(s.queue.length, 30);
  for (let i = 0; !s.over; i++) {
    const v = s.solver;
    while (v.turn === "setup") v.advance();
    v.play(i % 3 ? s.item.puzzle.moves[s.item.puzzle.setup] : s.item.puzzle.id === "legal" ? "h2h3" : WRONG);
    assert.ok(v.over);
    s.finish();
    s.next();
  }
  assert.deepEqual([s.check.n, s.check.right, s.check.verdict, w.store.checks.length, w.store.all.size, w.store.missed().length], [30, 20, "hard", 1, 0, 0]);
  assert.equal(s.check.title, "Set alpha and 1 more");
  assert.deepEqual(s.results.slice(0, 2).map((r) => [r.right, r.solved]), [[false, false], [true, true]]);
  s.next();
  assert.equal(w.store.checks.length, 1);
});

// ---------- A program ----------

/** A program over `n` puzzles of two sets. */
async function program(n = 28, options = {}) {
  const w = world([setOf("alpha", 20), setOf("beta", 20, { from: 100 })]);
  return { w, p: await startProgram({ ...w, ids: ["alpha", "beta"], size: n, random: dice(2), ...options }) };
}

test("a program over a part of several sets, and today's share of it", async () => {
  const { w, p } = await program();
  assert.deepEqual([p.puzzles.length, p.title, p.sets, w.store.program], [28, "Set alpha and 1 more", ["alpha", "beta"], p]);
  assert.ok(new Set(p.puzzles.map((id) => id.split("_")[0])).size === 2);
  const s = await programSession(w);
  assert.deepEqual(ids(s), leftIn(p).slice(0, 4));
  const ends = run(s, (i) => (i ? "right" : "wrong"));
  assert.deepEqual(ends.map((e) => [e.again, e.share, e.cycle]), [[false, false, false], [false, false, false], [false, false, false], [false, true, false]]);
  assert.deepEqual([viewOf(w.store.program, w.store.today).toGo, await programSession(w)], [0, null], "the share is done");
  const more = await programSession({ ...w, more: true });
  assert.equal(more.queue.length, 4, "but nobody has to stop");
  w.time.go(1);
  assert.equal((await programSession(w)).queue.length, 4);
});

test("a whole program, to the last puzzle of the last cycle", async () => {
  const { w } = await program(6);
  let ends = [];
  for (let c = 0; c < 4; c++) {
    assert.equal(cycleOf(w.store.program), c);
    ends = run(await programSession({ ...w, more: true }));
    while (!w.store.programs[0].cycles[c].done) ends = run(await programSession({ ...w, more: true }));
    assert.equal(ends.at(-1).cycle, true);
    if (c < 3) { assert.equal(await programSession({ ...w, more: true }), null, "days off"); w.time.go(1); w.store.nextCycle(dice(c + 5)); }
  }
  assert.deepEqual([ends.at(-1).program, w.store.program, w.store.programs[0].status, w.store.about(w.store.programs[0].puzzles[0]).n], [true, null, "done", 4]);
});

test("the same puzzles once more, as a new program", async () => {
  const { w, p } = await program(6);
  w.store.stopProgram();
  const again = await startProgram({ ...w, again: p.id });
  assert.deepEqual([[...again.puzzles].sort(), again.title, again.sets, again.id === p.id, w.store.programs.length], [[...p.puzzles].sort(), p.title, p.sets, false, 2]);
  assert.equal(await startProgram({ ...w, ids: ["nothing"] }), null);
  assert.equal(w.store.program.id, again.id, "a program with nothing in it doesn't push the other aside");
});

test("a program over a drill has all of its lines", async () => {
  const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", drill = { ...setOf("drill", 0), kind: "drill", puzzles: ["c7c5", "e7e5", "c7c6", "e7e6"].map((m, i) => ({ id: `d_${i}`, fen: START, setup: 1, moves: `e2e4 ${m}` })) };
  assert.equal((await startProgram({ ...world([drill]), ids: ["drill"] })).puzzles.length, 4);
});

test("a program that's set aside while its sets are loading", async () => {
  const { w } = await program(28), r = reload(w), asked = programSession(r);
  r.store.stopProgram();
  assert.equal(await asked, null);
  assert.equal(r.store.session, null);
});

test("puzzles and sets that are gone since the program began", async () => {
  const { w } = await program(40);
  run(await programSession(w));
  w.files.set("beta.json", setOf("beta", 10, { from: 100 }));
  w.files.set("index.json", world([setOf("alpha", 20), setOf("beta", 10, { from: 100 })]).files.get("index.json"));
  let r = reload(w);
  const s = await programSession({ ...r, more: true });
  assert.ok(s.queue.length > 0);
  assert.equal(viewOf(r.store.program, r.store.today).total, 30, "it goes on with what there is");
  w.files.set("index.json", world([setOf("gamma", 3)]).files.get("index.json"));
  r = reload(w);
  assert.equal(await programSession({ ...r, more: true }), null);
  assert.equal(viewOf(r.store.program, r.store.today).phase, "gone");
  assert.ok(r.store.all.size > 0, "what was done stays");
});

test("a new group of sets appears while a program and a practice are going on: they go on as they were", async () => {
  const { w } = await program(30), old = ["alpha", "beta"].map((id) => w.files.get(`${id}.json`)), first = await programSession(w);
  solve(first);
  first.next();
  const queue = first.queue.map((x) => x.puzzle.id), p = w.store.program;
  // It comes first in the list, and all of an older set's puzzles are in it too.
  const attack = { ...setOf("attack-the-king", 4, { from: 90, group: "attack", side: "w" }) };
  attack.puzzles.push(...old[0].puzzles);
  const news = world([attack, ...old]).files;
  for (const name of ["index.json", "attack-the-king.json"]) w.files.set(name, news.get(name));
  const r = reload(w), kept = await keptSession(r), index = await r.sets.index();
  assert.ok(index.groups.some((g) => g.id === "attack"));
  assert.deepEqual([kept.at, kept.queue.map((x) => x.puzzle.id), kept.queue.some((x) => x.set.id === "attack-the-king")], [1, queue, false], "each still from the set it was from");
  solve(kept);
  assert.deepEqual([r.store.program.id, r.store.program.puzzles.length, r.store.program.gone, viewOf(r.store.program, r.store.today).solved], [p.id, p.puzzles.length, [], 2]);
  const from = new Set(); // the rest of the round, share by share
  for (let s; (s = await programSession({ ...r, more: true }));) { for (const id of setIds(s)) from.add(id); run(s); }
  assert.deepEqual([[...from].sort(), viewOf(r.store.program, r.store.today).left], [["alpha", "beta"], 0], "the program keeps to its own sets too");
  // A practice from before that, and one with the new sets in it.
  const mix = await mixedSession({ ...r, ids: ["alpha", "beta"], size: 10, random: dice(3) });
  assert.equal(mix.queue.some((x) => x.set.id === "attack-the-king"), false);
  const both = await mixedSession({ ...r, ids: index.sets.map((s) => s.id), size: 20, random: dice(4) });
  assert.ok(both.queue.some((x) => x.set.id === "attack-the-king") && both.queue.some((x) => x.set.id === "beta"));
  assert.equal(new Set(both.queue.map((x) => x.puzzle.id)).size, both.queue.length, "a puzzle that's in two sets comes once");
});

test("White in one puzzle, Black in the next: practice, program and level check", async () => {
  const white = setOf("attack-white", 12, { group: "attack", side: "w" }), black = { ...setOf("attack-black", 0, { group: "attack", side: "b" }), puzzles: setOf("attack-black", 12, { from: 40 }).puzzles.map(asBlack) };
  const w = world([white, black]), ids = ["attack-white", "attack-black"], through = (s) => {
    const sides = new Set();
    for (; !s.over; s.next()) {
      const { puzzle, set } = s.item;
      assert.deepEqual([puzzle.side, s.solver.side, s.solver.scene().side], [set.side, set.side, set.side]);
      sides.add(puzzle.side);
      assert.equal(solve(s).result.right, true);
    }
    return [...sides].sort();
  };
  assert.deepEqual(through(await mixedSession({ ...w, ids, size: 10 })), ["b", "w"]);
  await startProgram({ ...w, ids });
  const sides = []; // a share of four could be all White, so the whole round
  for (let s; (s = await programSession({ ...w, more: true }));) sides.push(...through(s));
  assert.deepEqual([[...new Set(sides)].sort(), viewOf(w.store.program, w.store.today).left], [["b", "w"], 0]);
  assert.deepEqual(through(await checkSession({ ...w, ids })), ["b", "w"]);
  assert.equal(w.store.checks[0].right, 24);
});

test("no network: the program doesn't take its puzzles for gone", async () => {
  const { w } = await program(40);
  w.files.set("beta.json", new Error("offline"));
  const r = reload(w);
  await assert.rejects(programSession(r), /offline/);
  assert.equal(r.store.program.gone.length, 0);
});

test("a puzzle of the program that can't be played is left out of it", async () => {
  for (let seed = 1; seed < 9; seed++) {
    const w = world([{ ...setOf("alpha", 0), puzzles: [mate(0), { ...mate(1), moves: "a1h8" }, mate(2)] }]);
    await startProgram({ ...w, ids: ["alpha"], random: dice(seed) });
    for (let i = 0; i < 3; i++) { const s = await programSession({ ...w, more: true }); if (s) run(s); } // (when it was the last one left, the round is over with it)
    const p = w.store.program;
    assert.deepEqual([p.gone, p.cycles[0].tries.size, !!p.cycles[0].done], [["alpha_0001"], 2, true], `seed ${seed}`);
  }
});

test("half a puzzle with a wrong move doesn't become a new try by leaving it", async () => {
  const { w } = await program(28), s = await programSession(w), id = s.item.puzzle.id;
  s.solver.play(WRONG);
  s.save();
  const again = await programSession(reload(w));
  assert.deepEqual([again.item.puzzle.id, again.solver.wrong], [id, 1]);
});

test("nor in a set, by whichever way they come back to it", async () => {
  const before = world([setOf("alpha", 12)]), s = await setSession({ ...before, id: "alpha" });
  solve(s); s.next();
  const { id } = s.item.puzzle, leave = (session) => { session.solver.play(WRONG); session.save(); };
  leave(s);
  const w = reload(before), again = await setSession({ ...w, id: "alpha" });
  assert.deepEqual([again.item.puzzle.id, again.solver.wrong], [id, 1]);
  leave(again);
  const whole = await setSession({ ...w, id: "alpha", which: "all", shuffled: true, random: dice(5) });
  assert.deepEqual([whole.item.puzzle.id, whole.solver.wrong, new Set(ids(whole)).size, whole.queue.length], [id, 2, 12, 12], "first, wherever the shuffling had put it");
  leave(whole);
  const check = await checkSession({ ...w, ids: ["alpha"] });
  assert.equal(check.solver.wrong, 0, "a level check asks for one move, whatever was tried before");
  leave(await setSession({ ...w, id: "alpha" }));
  const mixedUp = await mixedSession({ ...w, ids: ["alpha"], size: 11 });
  assert.deepEqual([mixedUp.item.puzzle.id, mixedUp.solver.wrong], [id, 1]);
  const other = await setSession({ ...w, id: "alpha", first: "alpha_0009" });
  assert.deepEqual([other.item.puzzle.id, other.solver.wrong], ["alpha_0009", 0], "unless they've chosen another one to begin with");
  leave(other);
  assert.equal(solve(await setSession({ ...w, id: "alpha", first: "alpha_0009" })).result.how, "wrong");
});

// ---------- After a reload ----------

test("a page that's dropped goes on where it was, half a puzzle too", async () => {
  let ms = 0; // (a clock of its own: the times are kept to a tenth of a second)
  const clock = () => (ms += 700), w = world([setOf("alpha", 30)]), s = await mixedSession({ ...w, ids: ["alpha"], size: 6, clock });
  solve(s, "wrong"); s.next();
  solve(s); s.next();
  s.skip();
  s.solver.play(WRONG);
  s.save();
  const r = reload(w), b = await keptSession({ ...r, clock });
  assert.ok(s.score.ms > 500);
  assert.deepEqual([ids(b), b.at, b.kind, b.solver.wrong, b.score, b.queue.map((x) => x.again)], [ids(s), 3, "mixed", 1, s.score, s.queue.map((x) => x.again)]);
  run(b);
  assert.deepEqual([r.store.session, r.store.about(b.queue[3].puzzle.id).last.how, await keptSession(r)], [null, "wrong", null]);
});

test("dropped with the solution still on show: it's not counted again", async () => {
  const w = world([setOf("alpha", 30)]), s = await mixedSession({ ...w, ids: ["alpha"], size: 6 }), { id } = solve(s, "wrong").result;
  const r = reload(w), b = await keptSession(r);
  assert.deepEqual([b.at, b.solver.over, b.solver.how, b.item.puzzle.id], [0, true, "wrong", id]);
  assert.equal(b.finish().result.how, "wrong");
  assert.deepEqual([r.store.about(id).n, b.queue.length], [1, s.queue.length]);
  b.next();
  assert.equal(b.solver.over, false);
});

test("dropped before the result was written down: it's counted then", async () => {
  const w = world([setOf("alpha", 30)]), s = await mixedSession({ ...w, ids: ["alpha"], size: 6 }), { id } = s.item.puzzle;
  s.solver.play(s.item.puzzle.moves[0]);
  s.save();
  const r = reload(w), b = await keptSession(r);
  assert.equal(b.solver.over, true);
  b.finish();
  assert.equal(r.store.about(id).n, 1);
});

test("a program's session taken up after midnight has the new day's share", async () => {
  const { w } = await program(28), s = await programSession(w);
  solve(s); s.next();
  s.solver.play(WRONG);
  s.save();
  const id = s.item.puzzle.id;
  let r = reload(w), b = await keptSession(r);
  assert.deepEqual([b.at, b.queue.length, b.solver.wrong], [1, 4, 1], "on the same day it's where it was");
  w.time.go(1);
  r = reload(w);
  b = await keptSession(r);
  assert.deepEqual([b.queue.length, b.at, b.item.puzzle.id, b.solver.wrong, b.day], [4, 0, id, 1, "2026-12-25"]);
  w.time.go(9);
  b = await keptSession(reload(w));
  assert.equal(b.queue.length, 27, "late: all of it");
});

test("a page left open over midnight", async () => {
  const { w } = await program(28), s = await programSession(w);
  solve(s); s.next();
  w.time.go(1);
  solve(s); s.next();
  const v = viewOf(w.store.program, w.store.today);
  assert.deepEqual([v.solved, v.today, v.share, v.toGo], [2, 1, 4, 3]);
});

test("the program went on elsewhere, or is over: its session is too", async () => {
  const { w } = await program(28), s = await programSession(w);
  solve(s); s.next();
  const other = reload(w);
  other.store.stopProgram();
  assert.equal(await keptSession(reload(w)), null);
  assert.equal(reload(w).store.session, null);
});

test("another tab solved some of them meanwhile", async () => {
  const { w } = await program(28), s = await programSession(w), [a, b, c, d] = ids(s);
  s.save();
  const other = reload(w);
  other.store.add(b, right, { program: w.store.program.id, cycle: 0 });
  other.store.add(c, right, { program: w.store.program.id, cycle: 0 });
  other.store.save();
  assert.deepEqual(ids(await keptSession(reload(w))), [a, d]);
});

test("a kept session whose puzzles are gone, or that's odd", async () => {
  const w = world([setOf("alpha", 10)]), s = await setSession({ ...w, id: "alpha" });
  solve(s); s.next();
  w.files.set("index.json", world([setOf("alpha", 10, { from: 5 })]).files.get("index.json"));
  w.files.set("alpha.json", setOf("alpha", 10, { from: 5 }));
  let b = await keptSession(reload(w));
  assert.deepEqual([b.item.puzzle.id, b.at, b.queue.length], ["alpha_0005", 0, 5]);
  w.files.set("index.json", world([setOf("gamma", 3)]).files.get("index.json"));
  assert.equal(await keptSession(reload(w)), null);
  w.files.set("gamma.json", setOf("gamma", 3));
  const good = { kind: "set", ids: ["gamma"], at: 0, queue: "gamma_ 0000 0001", results: "" };
  for (const odd of [{}, [], { ...good, kind: "???" }, { ...good, at: -1 }, { ...good, at: 9 }, { ...good, queue: 5 }, { ...good, kind: "program", program: "x" }]) {
    const r = reload(w);
    r.store.session = odd;
    assert.equal(await keptSession(r), null, JSON.stringify(odd));
  }
  const r = reload(w);
  r.store.session = { ...good, again: "x", results: "r9:3,zz,,,,", solver: 5, ids: 7, title: {}, day: 3 };
  b = await keptSession(r);
  assert.deepEqual([b.at, b.queue.length, b.title], [1, 2, ""]);
});

test("a level check taken up again gives its verdict once", async () => {
  const w = world([setOf("alpha", 12)]), s = await checkSession({ ...w, ids: ["alpha"] });
  for (let i = 0; i < 11; i++) { solve(s); s.next(); }
  const r = reload(w), b = await keptSession(r);
  run(b);
  assert.deepEqual([b.check.n, b.check.right, r.store.checks.length], [12, 12, 1]);
});

test("a session's time is the time at the board", async () => {
  let t = 0;
  const w = world([setOf("alpha", 5)]), s = await setSession({ ...w, id: "alpha", clock: () => t });
  assert.ok(s.solver);
  t = 7000;
  const { result } = solve(s);
  assert.deepEqual([result.ms, result.msFirst, w.store.about("alpha_0000").last.ms], [7000, 7000, 7000]);
  assert.equal(clock().now().getHours(), 10);
});
