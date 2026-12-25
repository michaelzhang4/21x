import { test } from "node:test";
import assert from "node:assert/strict";
import { newProgram, leftIn, viewOf } from "../app/program.js";
import { KEY, MOST, Store } from "../app/store.js";
import { LEGAL, clock, dice, mate, setOf, storage } from "./help.js";

const right = { how: "right", ms: 4000 }, wrong = { how: "wrong", ms: 9000 };
const open = (box = storage(), time = clock()) => new Store(box, { now: time.now });
/** A store with a program over these puzzles going on. */
function withProgram(n = 6, box = storage(), time = clock()) {
  const s = open(box, time);
  s.addProgram(newProgram({ id: "prog", title: "Mates", sets: ["alpha"], puzzles: Array.from({ length: n }, (_, i) => `alpha_${i}`), day: s.today, touched: time.at.getTime(), random: dice() }));
  return { s, box, time, solve: (k, r = right) => { for (const id of leftIn(s.program).slice(0, k)) s.add(id, r, { program: "prog", cycle: 0 }); } };
}
const everything = (s) => [...s.all].map(([id, tries]) => [id, tries.map((t) => `${t.day} ${t.how}`)]).sort();

test("what's saved comes back", () => {
  const { s, box, time } = withProgram(5), day = s.today;
  s.add("lichess_a", wrong);
  s.add("alpha_0", right, { program: "prog", cycle: 0 });
  s.choices = { sets: ["alpha", "beta"], size: 20, level: "hard", quiet: true };
  s.session = { kind: "mixed" };
  s.addCheck({ id: "c1", ids: ["alpha"], title: "Alpha", day, n: 30, right: 24, ms: 9000, slow: 1 });
  assert.equal(s.addSet({ title: "My own", puzzles: [mate(1), mate(2)] }).id, "yours-my-own");
  assert.equal(s.save(), true);
  const b = open(box, time);
  assert.deepEqual(everything(b), [["alpha_0", [`${day} right`]], ["lichess_a", [`${day} wrong`]]]);
  assert.deepEqual([b.programs, b.program], [s.programs, s.program]);
  assert.deepEqual([b.sets, b.choices, b.session, b.checks[0].verdict], [s.sets, s.choices, s.session, "good"]);
  assert.equal(b.sets[0].puzzles.length, 2);
});

test("nothing there, no storage, a blocked one: it works, and says it isn't kept", () => {
  for (const s of [open(), new Store(null), open(storage({}, { blocked: true }))]) {
    assert.deepEqual([s.programs, s.program, s.sets, s.checks, s.choices, s.missed(), s.about("x"), s.size()], [[], null, [], [], {}, [], null, 0]);
    s.add("a", wrong);
    assert.equal(s.about("a").missed, true);
  }
  assert.equal(new Store(null).save(), false);
  assert.equal(open(storage({}, { blocked: true })).save(), false);
  assert.equal(new Store(null).addSet({ title: "x", puzzles: [mate(0)] }).id, "yours-x", "for as long as the page is open");
});

test("damaged data is kept aside, and the last good copy is taken", () => {
  const time = clock(), box = storage(), s = open(box, time);
  s.add("a", right);
  s.save();
  time.go(1);
  s.add("b", right);
  s.save(); // yesterday's goes to the backup
  box.m.set(KEY, box.m.get(KEY).slice(0, 40));
  const b = open(box, time);
  assert.deepEqual([b.all.has("a"), b.all.has("b")], [true, false]);
  assert.equal(box.m.get(`${KEY}.damaged`).length, 40);
  const good = box.m.get(`${KEY}.backup`);
  time.go(3);
  assert.equal(b.save(), true);
  assert.equal(box.m.get(`${KEY}.backup`), good, "the damaged one doesn't take the good one's place");
  assert.ok(open(box, time).all.has("a"));
  box.m.set(KEY, "null"); box.m.delete(`${KEY}.backup`);
  assert.equal(open(box, time).all.size, 0);
});

test("odd data costs only itself", () => {
  const { s, box, time } = withProgram(3);
  s.add("a", right);
  s.save();
  const raw = JSON.parse(box.m.get(KEY));
  raw.tries["x_"] = { y: 5, "z z": raw.tries[""].a, ok: `${raw.tries[""].a}!!!!!!!!!` };
  raw.tries.list = [1, 2];
  raw.programs.push(null, { id: "nothing" }, raw.programs[0]);
  raw.sets = [5, { id: "yours-x" }, { id: "yours-y", puzzles: [mate(0), { id: "bad" }] }];
  raw.checks = [{}, { id: "c", ids: ["alpha"], day: "2026-12-24", n: 10, right: 99 }];
  raw.choices = { a: 1, b: { deep: 1 }, c: ["x", 5], d: null, e: "x".repeat(900) };
  raw.removed = 7;
  raw.session = "no";
  box.m.set(KEY, JSON.stringify(raw));
  const b = open(box, time);
  assert.deepEqual([...b.all.keys()].sort(), ["a", "x_ok"]);
  assert.deepEqual([b.programs.length, b.sets.map((x) => x.puzzles.length), b.checks.map((c) => c.right), b.choices, b.session], [1, [1], [10], { a: 1, c: ["x"] }, null]);
  for (const text of ["[]", "5", '"x"', "{}", '{"tries":[],"programs":{},"sets":{},"checks":5,"choices":[],"removed":[]}']) {
    box.m.set(KEY, text);
    assert.equal(open(box, time).programs.length, 0, text);
  }
});

test("names that mean something to JavaScript are only names", () => {
  const box = storage({ [KEY]: '{"tries":{"__proto__":{"a":"26pbz03fr"},"constructor_":{"b":"26pbz03fr"}},"choices":{"__proto__":{"x":1},"toString":"y"},"removed":{"__proto__":5}}' }), s = open(box);
  assert.deepEqual([...s.all.keys()], ["constructor_b"]);
  s.save();
  assert.equal({}.x, undefined);
  assert.deepEqual([...open(box).all.keys()], ["constructor_b"]);
});

// ---------- Puzzles ----------

test("a miss stays on the list until it's right on a later day", () => {
  const time = clock(), s = open(storage(), time);
  s.add("a", wrong);
  time.go(0, 1);
  s.add("a", right);
  assert.deepEqual([s.about("a").missed, s.missed()], [true, ["a"]], "the answer was still in mind");
  time.go(1);
  s.add("b", { how: "hint", ms: 1 });
  s.add("c", right);
  assert.deepEqual(s.missed(), ["a", "b"], "the longest ago first");
  s.add("a", right);
  assert.deepEqual(s.missed(), ["b"]);
  time.go(1);
  s.add("a", { how: "shown", ms: 1 });
  assert.deepEqual(s.missed(), ["b", "a"]);
  const a = s.about("a");
  assert.deepEqual([a.n, a.right, a.last.how, a.last.day], [4, 2, "shown", "2026-12-26"]);
});

test("a puzzle's tries: the last thirty are kept", () => {
  const time = clock(), s = open(storage(), time);
  for (let i = 0; i < 40; i++) { s.add("a", right); time.go(1); }
  s.save();
  assert.equal(s.log.get("a").length, 30);
  assert.equal(s.log.get("a")[29].day, "2027-02-01");
});

test("a puzzle solved for the program is kept there, and once", () => {
  const { s, box, time, solve } = withProgram(4), id = leftIn(s.program)[0];
  solve(1, wrong);
  assert.deepEqual([viewOf(s.program, s.today).solved, s.log.size, s.about(id).n, s.missed()], [1, 0, 1, [id]]);
  time.go(0, 1);
  s.add(id, right, { program: "prog", cycle: 0 });
  assert.deepEqual([viewOf(s.program, s.today).right, s.about(id).n, s.log.size], [0, 2, 1], "again in the same cycle: it's a puzzle by itself then");
  solve(3);
  assert.equal(viewOf(s.program, s.today).phase, "rest");
  time.go(1);
  assert.equal(s.nextCycle(dice()), true);
  s.add(id, right, { program: "prog", cycle: 0 });
  assert.equal(s.program.cycles[1].tries.size, 0, "a page left open over the break doesn't count for the new cycle");
  s.add(id, right, { program: "prog", cycle: 1 });
  assert.equal(s.program.cycles[1].tries.size, 1);
  s.save();
  assert.deepEqual(everything(open(box, time)), everything(s));
});

// ---------- Programs ----------

test("only one program goes on", () => {
  const { s, box, time } = withProgram(3);
  time.go(1);
  s.addProgram(newProgram({ id: "two", title: "Two", sets: [], puzzles: ["b_1"], day: s.today, touched: time.at.getTime() }));
  assert.deepEqual([s.program.id, s.programs.map((p) => [p.id, p.status])], ["two", [["two", "active"], ["prog", "stopped"]]]);
  assert.equal(s.takeUp("prog"), true);
  assert.equal(s.program.id, "prog");
  assert.equal(s.programs.find((p) => p.id === "two").status, "stopped");
  assert.equal(s.takeUp("prog"), false);
  assert.equal(s.takeUp("nothing"), false);
  assert.equal(open(box, time).program.id, "prog");
  const raw = JSON.parse(box.m.get(KEY));
  raw.programs.forEach((p) => { p.status = "active"; });
  box.m.set(KEY, JSON.stringify(raw));
  assert.deepEqual(open(box, time).programs.filter((p) => p.status === "active").map((p) => p.id), ["prog"], "two of them: the one touched last");
});

test("what can't be done says so", () => {
  const s = open();
  assert.deepEqual([s.nextCycle(), s.resetDeadline(), s.stopProgram(), s.removeProgram("x"), s.removeSet("x"), s.renameSet("x", "y")], [false, false, false, false, false, false]);
  const { s: t } = withProgram(3);
  assert.equal(t.nextCycle(), false);
  assert.deepEqual([t.resetDeadline(), t.program.cycles[0].resets, t.stopProgram(), t.program], [true, 1, true, null]);
});

test("a program that's removed takes nothing with it", () => {
  const { s, box, time, solve } = withProgram(4);
  solve(3, wrong);
  const before = everything(s);
  assert.equal(s.removeProgram("prog"), true);
  assert.deepEqual([everything(s), s.programs.length, s.missed().length], [before, 0, 3]);
  assert.deepEqual(everything(open(box, time)), before);
});

// ---------- Own sets ----------

test("own sets: a name of their own, renamed, removed", () => {
  const s = open(), puzzles = [mate(0), mate(1)];
  assert.equal(s.addSet({ title: "  Très joli!  ", puzzles }).id, "yours-tres-joli");
  assert.equal(s.addSet({ title: "Très joli", puzzles }).id, "yours-tres-joli-2");
  assert.equal(s.addSet({ title: "???", puzzles }).id, "yours-set");
  assert.equal(s.addSet({ puzzles }).id, "yours-my-set");
  assert.deepEqual(s.addSet({ title: "empty", puzzles: [{}] }), { id: null, why: "There are no puzzles in it." });
  assert.equal(s.renameSet("yours-set", " Mates "), true);
  assert.equal(s.renameSet("yours-set", " "), false);
  assert.equal(s.sets.find((x) => x.id === "yours-set").title, "Mates");
  assert.equal(s.removeSet("yours-set"), true);
  assert.equal(s.sets.length, 3);
});

test("own sets take only so much room", () => {
  const s = open(), big = Array.from({ length: 480 }, (_, i) => mate(i, "big", { why: "x".repeat(500) }));
  assert.ok(s.addSet({ title: "One", puzzles: big }).id);
  const { used, most } = s.room();
  assert.equal(most, MOST);
  assert.ok(used > 250000 && used < most);
  const no = s.addSet({ title: "Two", puzzles: big });
  assert.equal(no.id, null);
  assert.match(no.why, /room/);
  assert.match(open().addSet({ title: "Huge", puzzles: big.map((p) => ({ ...p, why: "x".repeat(2000) })) }).why, /too much/);
  assert.equal(s.sets.length, 1);
});

test("a full storage: yesterday's copy goes first, and a set that doesn't fit isn't kept", () => {
  const time = clock(), box = storage(), s = open(box, time);
  for (let i = 0; i < 200; i++) s.add(`alpha_${i}`, right);
  s.save();
  time.go(1);
  s.save();
  assert.ok(box.m.has(`${KEY}.backup`));
  box.full = box.m.get(KEY).length + 200;
  s.add("beta_1", right);
  assert.equal(s.save(), true);
  assert.ok(!box.m.has(`${KEY}.backup`));
  assert.match(s.addSet({ title: "x", puzzles: Array.from({ length: 50 }, (_, i) => mate(i)) }).why, /no room left/);
  assert.equal(s.sets.length, 0);
  box.full = 100;
  s.add("beta_2", right);
  assert.deepEqual([s.save(), s.keeping, s.about("beta_2").n], [false, false, 1], "it goes on in memory");
  box.full = Infinity;
  assert.deepEqual([s.save(), s.keeping, open(box, time).all.size], [true, true, 202]);
});

test("only so much is kept twice", () => {
  const time = clock(), box = storage(), s = open(box, time), big = (n) => Array.from({ length: 480 }, (_, i) => mate(i, `big-${n}`, { why: "x".repeat(600) }));
  s.save();
  time.go(1);
  s.addSet({ title: "One", puzzles: big(1) });
  assert.ok(box.m.get(`${KEY}.backup`));
  time.go(1);
  s.save();
  assert.ok(box.m.get(`${KEY}.backup`).length > 300000);
  s.sets = [1, 2, 3].flatMap((n) => s.sets.map((x) => ({ ...x, id: `${x.id}-${n}` }))); // (more than addSet would take)
  s.save();
  time.go(1);
  s.save();
  assert.ok(!box.m.has(`${KEY}.backup`));
});

// ---------- Another tab ----------

test("what couldn't be written down isn't lost when another tab writes something", () => {
  const time = clock(), box = storage(), a = open(box, time), b = open(box, time);
  b.add("x", right);
  b.save();
  box.full = 60;
  a.add("y", wrong);
  assert.equal(a.save(), false);
  a.load();
  assert.deepEqual([[...a.all.keys()].sort(), a.missed()], [["x", "y"], ["y"]]);
  box.full = Infinity;
  a.save();
  b.load();
  assert.deepEqual([...b.all.keys()].sort(), ["x", "y"]);
});

test("two tabs: neither loses what the other did", () => {
  const { s: a, box, time } = withProgram(6), b = open(box, time), order = leftIn(a.program);
  a.add(order[0], right, { program: "prog", cycle: 0 });
  a.add("x", wrong);
  a.save();
  b.add(order[1], wrong, { program: "prog", cycle: 0 });
  b.add("y", right);
  b.addSet({ title: "B's", puzzles: [mate(0)] });
  a.addSet({ title: "A's", puzzles: [mate(1)] });
  for (const s of [a, open(box, time)]) {
    assert.deepEqual([...s.all.keys()].sort(), [order[0], order[1], "x", "y"].sort());
    assert.deepEqual([viewOf(s.program, s.today).solved, s.sets.length, s.programs.length], [2, 2, 1]);
  }
  a.save(); b.save(); a.save(); b.save();
  assert.deepEqual(everything(a), everything(b));
  assert.equal(a.about("x").n, 1, "and nothing counts twice");
});

test("two tabs: what's removed or forgotten in one doesn't come back from the other", () => {
  const { s: a, box, time } = withProgram(6);
  a.addSet({ title: "One", puzzles: [mate(0)] });
  a.add("x", wrong);
  a.save();
  const b = open(box, time);
  time.go(0, 1);
  a.removeSet("yours-one");
  a.removeProgram("prog");
  b.add("y", right);
  b.save();
  assert.deepEqual([b.sets.length, b.programs.length, [...b.all.keys()].sort()], [0, 0, ["x", "y"]]);
  const c = open(box, time);
  time.go(0, 1);
  a.clear();
  c.add("z", right);
  c.save();
  assert.deepEqual([[...c.all.keys()], open(box, time).all.size], [["z"], 1], "what was done since is kept");
  assert.equal(a.addSet({ title: "One", puzzles: [mate(0)] }).id, "yours-one", "and a set of the same name can be made again");
  c.save();
  assert.equal(c.sets.length, 1);
});

test("two tabs: a program is removed in one just after the other solved something in it", () => {
  const { s: a, box, time } = withProgram(6), b = open(box, time), [id] = leftIn(b.program);
  time.go(0, 1);
  b.add(id, wrong, { program: "prog", cycle: 0 });
  b.save();
  time.go(0, 1);
  a.removeProgram("prog");
  assert.deepEqual([a.programs.length, a.about(id).n, open(box, time).missed()], [0, 1, [id]]);
});

test("two tabs: a new cycle, begun in both", () => {
  const { s: a, box, time, solve } = withProgram(3);
  solve(3);
  a.save();
  time.go(1);
  const b = open(box, time);
  a.nextCycle(dice(3));
  time.go(0, 1);
  b.nextCycle(dice(8));
  const id = leftIn(b.program)[0];
  b.add(id, right, { program: "prog", cycle: 1 });
  b.save();
  a.save();
  assert.deepEqual(a.program, b.program, "the same order in both, and the puzzle solved in both");
  assert.equal(viewOf(a.program, a.today).solved, 1);
});

// ---------- Files ----------

test("a file, and loading it again: nothing twice", () => {
  const { s, time, solve } = withProgram(5);
  solve(2, wrong);
  s.add("x", right);
  s.addSet({ title: "Mine", puzzles: [mate(0), mate(1), LEGAL] });
  s.addCheck({ id: "c1", ids: ["alpha"], day: s.today, n: 30, right: 20, ms: 5000, slow: 0 });
  const file = s.exportText();
  assert.deepEqual(s.merge(Store.readExport(file)), { tries: 0, programs: 0, sets: 0, checks: 0, left: 0 });
  const other = open(storage(), time);
  other.add("x", wrong);
  other.add("y", right);
  assert.deepEqual(other.merge(Store.readExport(file)), { tries: 3, programs: 1, sets: 1, checks: 1, left: 0 });
  assert.deepEqual([other.about("x").n, other.about("y").n, other.program.id, other.sets, other.missed().length], [2, 1, "prog", s.sets, 3]);
  assert.deepEqual(other.merge(Store.readExport(file)), { tries: 0, programs: 0, sets: 0, checks: 0, left: 0 });
});

test("what isn't such a file is null", () => {
  for (const text of ["", "x", "{}", "[]", "null", '{"kind":"progress"}', '{"schema":"woodpecker-backup@1"}']) assert.equal(Store.readExport(text), null);
});

test("loading a file doesn't push aside the program that's going on, and brings back what was removed", () => {
  const { s, time, solve } = withProgram(5);
  solve(2);
  const file = s.exportText(), other = open(storage(), time);
  other.addProgram(newProgram({ id: "mine", title: "", sets: [], puzzles: ["b_1"], day: other.today, touched: 5 }));
  other.merge(Store.readExport(file));
  assert.deepEqual([other.program.id, other.programs.find((p) => p.id === "prog").status], ["mine", "stopped"]);
  s.removeProgram("prog");
  assert.equal(s.programs.length, 0);
  const news = s.merge(Store.readExport(file));
  assert.deepEqual([news.programs, news.tries, s.programs.length], [1, 0, 1]);
  s.save();
  assert.equal(s.programs.length, 1);
});

test("forgetting: own sets stay, unless they're to go too", () => {
  const { s, box, time, solve } = withProgram(5);
  solve(2);
  s.addSet({ title: "Mine", puzzles: [mate(0)] });
  s.choices = { size: 20 };
  s.save();
  time.go(1);
  assert.equal(s.clear(), true);
  assert.deepEqual([s.all.size, s.programs.length, s.checks.length, s.sets.length, s.choices.size, s.session], [0, 0, 0, 1, 20, null]);
  assert.ok(!box.m.has(`${KEY}.backup`));
  assert.equal(open(box, time).all.size, 0);
  s.clear({ sets: true });
  assert.equal(open(box, time).sets.length, 0);
});

test("a file in the place of what's here: everything is forgotten first, and then there's only what's in the file", () => {
  const { s, time, solve } = withProgram(5);
  solve(3, wrong);
  s.addSet({ title: "Mine", puzzles: [mate(0)] });
  s.save();
  const file = s.exportText(), box = storage(), here = open(box, time), tab = open(box, time);
  here.addProgram(newProgram({ id: "old", title: "", sets: [], puzzles: ["b_1"], day: here.today, touched: here.now().getTime() }));
  here.add("b_1", right);
  here.addSet({ title: "Old", puzzles: [mate(1)] });
  here.save();
  tab.load(); // (another tab that's open the whole time)
  time.go(0, 1);
  here.clear({ sets: true });
  here.merge(Store.readExport(file));
  tab.add("b_2", right);
  tab.save();
  for (const x of [tab, open(box, time)]) {
    assert.deepEqual([x.programs.map((p) => p.id), x.sets.map((y) => y.title), x.all.has("b_1"), x.all.has("b_2"), x.missed().length], [["prog"], ["Mine"], false, true, 3]);
  }
});

test("two devices each have a set of that name, with other puzzles in it: a file brings the other one along, and what was done with it", () => {
  const time = clock(), puzzles = (from) => [0, 1, 2].map((i) => mate(from + i, "own")), phone = open(storage(), time), pc = open(storage(), time);
  const names = (s) => Object.fromEntries(s.sets.map((x) => [x.puzzles[0].id, x.id])), titles = (s) => s.sets.map((x) => x.title).sort();
  for (const [s, from] of [[phone, 0], [pc, 100]]) {
    assert.equal(s.addSet({ puzzles: puzzles(from) }).id, "yours-my-set");
    const ids = s.sets[0].puzzles.map((p) => p.id);
    s.addProgram(newProgram({ id: `prog-${from}`, title: "My set", sets: ["yours-my-set"], puzzles: ids, day: s.today, touched: time.at.getTime() }));
    s.add(ids[0], wrong, { program: `prog-${from}`, cycle: 0 });
    s.addCheck({ id: `check-${from}`, ids: ["yours-my-set"], day: s.today, n: 30, right: 20, ms: 5000, slow: 0 });
  }
  assert.deepEqual(pc.merge(Store.readExport(phone.exportText())), { tries: 1, programs: 1, sets: 1, checks: 1, left: 0 });
  const other = names(pc).own_0000;
  assert.deepEqual([pc.sets.length, names(pc).own_0100, titles(pc)], [2, "yours-my-set", ["My set", "My set 2"]], "the PC's own keeps its place, and they can be told apart");
  assert.notEqual(other, "yours-my-set");
  assert.deepEqual([pc.programs.find((p) => p.id === "prog-0").sets, pc.programs.find((p) => p.id === "prog-100").sets, pc.checks.find((c) => c.id === "check-0").ids], [[other], ["yours-my-set"], [other]]);
  // The same file again, and the PC's on the phone, there and back: each knows the other's by its puzzles, whatever it's called there.
  const none = { tries: 0, programs: 0, sets: 0, checks: 0, left: 0 };
  assert.deepEqual(pc.merge(Store.readExport(phone.exportText())), none);
  assert.deepEqual(phone.merge(Store.readExport(pc.exportText())), { tries: 1, programs: 1, sets: 1, checks: 1, left: 0 });
  assert.deepEqual([phone.sets.length, names(phone).own_0000, phone.programs.find((p) => p.id === "prog-0").sets], [2, "yours-my-set", ["yours-my-set"]]);
  assert.deepEqual([pc.merge(Store.readExport(phone.exportText())), phone.merge(Store.readExport(pc.exportText()))], [none, none]);
  // A renamed one is still the same.
  pc.renameSet("yours-my-set", "The PC's");
  assert.deepEqual([phone.merge(Store.readExport(pc.exportText())), titles(phone)], [none, ["My set", "My set 2"]]);
});

test("two tabs: sets of one name, made at the same moment", () => {
  const box = storage(), time = clock(), a = open(box, time), b = open(box, time);
  a.addSet({ puzzles: [mate(0)] });
  b.addSet({ puzzles: [mate(1)] });
  a.save();
  assert.deepEqual([a.sets.length, b.sets.length, open(box, time).sets.length], [2, 2, 2]);
});

test("two tabs: a practice that's gone on with in one, or over, isn't put back by the other", () => {
  const box = storage(), time = clock(), a = open(box, time), b = open(box, time), kept = () => open(box, time).session, session = (s, x) => { s.session = x; s.save(); };
  session(a, { at: 1 });
  b.save(); // (it hasn't heard of it yet)
  assert.deepEqual(kept(), { at: 1 });
  session(a, { at: 2 });
  b.save();
  assert.deepEqual(kept(), { at: 2 });
  session(a, null);
  b.save();
  assert.equal(kept(), null);
  session(b, { at: 7 });
  assert.deepEqual(kept(), { at: 7 }, "one that's begun here counts");
  a.save();
  session(b, null);
  a.save();
  assert.equal(kept(), null);
});

test("a copy is kept nowhere", () => {
  const { s, box } = withProgram(5), before = box.m.get(KEY), c = s.copy();
  c.add("x", right);
  assert.equal(c.save(), false);
  assert.deepEqual([c.program, s.all.size, box.m.get(KEY)], [s.program, 0, before]);
});

test("thousands of puzzles over four cycles, with years of practice, stay small and quick", () => {
  const time = clock(), box = storage(), s = open(box, time), sets = ["the-woodpecker-method", "lichess", "open-maroczy"];
  s.addProgram(newProgram({ id: "prog", title: "All", sets, puzzles: Array.from({ length: 1138 }, (_, i) => `the-woodpecker-method_${String(i).padStart(4, "0")}`), day: s.today, touched: 1, random: dice() }));
  const before = process.cpuUsage();
  for (let c = 0; c < 4; c++) {
    for (const id of leftIn(s.program)) s.add(id, c ? right : wrong, { program: "prog", cycle: c });
    time.go(2);
    s.nextCycle(dice(c + 2));
  }
  assert.equal(s.programs[0].status, "done");
  for (let i = 0; i < 2000; i++) for (let k = 0; k < 3; k++) s.add(`lichess_${(i * 7919 + 1e6).toString(36)}`, right);
  s.save();
  const size = box.m.get(KEY).length;
  assert.ok(size < 150000, `${size} letters`);
  assert.equal(open(box, time).all.size, 3138);
  const { user, system } = process.cpuUsage(before), took = (user + system) / 1e6;
  assert.ok(took < 10, `${took} s`); // (of the processor's time, not the clock's: other programs may keep it busy. Half a second, as a rule; this is for work that grows out of hand)
});
