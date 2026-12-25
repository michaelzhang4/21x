import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays } from "../../js/library.js";
import { minuteOf, packTry, readTry } from "../app/pack.js";
import { PLAN, cycleOf, keepTry, leftIn, mergePrograms, newProgram, nextCycle, orderOf, packProgram, readProgram, resetDeadline, stop, takeUp, viewOf, without } from "../app/program.js";
import { dice } from "./help.js";

const DAY = "2026-12-24";
const ids = (n) => Array.from({ length: n }, (_, i) => `p_${i}`);
const made = (n = 300, day = DAY) => newProgram({ id: "prog", title: "S", sets: ["s"], puzzles: ids(n), day, touched: 1, random: dice() });
/** A try on a day, at noon. */
const on = (day, how = "right", minute = 0) => readTry(packTry({ at: minuteOf(new Date(`${day}T12:00`)) + minute, ms: 5000, how }));
/** Solve the next so many of them. */
const solve = (p, n, day, how = "right") => leftIn(p).slice(0, n).reduce((q, id, i) => keepTry(q, id, on(day, how, i), 10), p);
const phase = (p, day) => viewOf(p, day).phase;

// ---------- As Chessbird's own tests have it (lib/schedule/program.spec.ts), in days ----------

test("the first cycle begins with a deadline in 7 days; the others wait", () => {
  const p = made();
  assert.deepEqual([p.status, p.cycles.length, cycleOf(p)], ["active", 4, 0]);
  assert.deepEqual([p.cycles[0].began, p.cycles[0].due], [DAY, "2026-12-31"]);
  assert.equal(p.cycles[1].began, null);
  assert.equal(viewOf(p, DAY).total, 300);
});

test("on the first day: the number of the day and the share", () => {
  const v = viewOf(made(), DAY);
  assert.deepEqual([v.phase, v.day, v.days, v.share, v.toGo, v.daysLeft], ["on", 1, 7, Math.ceil(300 / 7), 43, 7]);
});

test("over the deadline", () => {
  const v = viewOf(solve(made(), 100, DAY), addDays(DAY, 8));
  assert.deepEqual([v.phase, v.left, v.late, v.day], ["late", 200, 1, 7]);
  assert.equal(v.share, 200, "all that's left is for now");
});

test("a day off after the first cycle, and then the next can begin", () => {
  const p = solve(made(20), 20, DAY);
  assert.equal(p.cycles[0].done, DAY);
  assert.deepEqual([phase(p, DAY), viewOf(p, DAY).rest, viewOf(p, DAY).readyOn], ["rest", 1, "2026-12-25"]);
  assert.equal(phase(p, addDays(DAY, 1)), "ready");
  assert.equal(nextCycle(p, { day: DAY }), p, "not yet");
  const q = nextCycle(p, { day: addDays(DAY, 1), touched: 2, random: dice(5) });
  assert.deepEqual([cycleOf(q), q.cycles[1].began, q.cycles[1].due, phase(q, "2026-12-25"), viewOf(q, "2026-12-25").left], [1, "2026-12-25", "2026-12-29", "on", 20]);
});

test("four cycles, and it's done", () => {
  let p = made(5), day = DAY;
  PLAN.forEach(({ rest }, i) => {
    assert.equal(cycleOf(p), i);
    p = solve(p, 5, day);
    if (i < 3) { assert.equal(p.status, "active"); day = addDays(day, rest); p = nextCycle(p, { day, random: dice(i + 2) }); }
  });
  assert.deepEqual([p.status, phase(p, day), viewOf(p, day).readyOn], ["done", "done", null]);
  assert.equal(nextCycle(p, { day: addDays(day, 9) }), p, "there's no fifth");
});

test("what's left is spread over the days that are left", () => {
  assert.equal(viewOf(made(300), DAY).share, Math.ceil(300 / 7));
  assert.equal(viewOf(solve(made(300), 260, DAY), addDays(DAY, 6)).share, 40);
  assert.equal(viewOf(solve(made(300), 260, DAY), addDays(DAY, 9)).share, 40, "late: all of it now");
  assert.equal(viewOf(solve(made(10), 10, DAY), DAY).share, 0);
});

test("a new deadline is counted from today, and it's remembered", () => {
  const p = resetDeadline(made(), addDays(DAY, 10), 5), v = viewOf(p, addDays(DAY, 10));
  assert.deepEqual([p.cycles[0].due, p.cycles[0].resets, p.cycles[0].began, p.touched], ["2027-01-10", 1, DAY, 5]);
  assert.deepEqual([v.phase, v.day, v.daysLeft, v.resets], ["on", 1, 7, 1]);
});

// ---------- Days ----------

test("the share stays the same all day, however much of it is done", () => {
  let p = made(300);
  for (const [n, toGo] of [[10, 33], [33, 0], [20, 0]]) {
    p = solve(p, n, DAY);
    const v = viewOf(p, DAY);
    assert.deepEqual([v.share, v.toGo], [43, toGo]);
  }
  const next = viewOf(p, addDays(DAY, 1));
  assert.deepEqual([next.share, next.today, next.daysLeft], [Math.ceil(237 / 6), 0, 6], "the next day counts anew");
});

test("just before midnight and just after", () => {
  const late = keepTry(made(300), "p_0", readTry(packTry({ at: minuteOf(new Date(2026, 11, 24, 23, 59)), ms: 1, how: "right" })));
  const p = keepTry(late, "p_1", readTry(packTry({ at: minuteOf(new Date(2026, 11, 25, 0, 1)), ms: 1, how: "right" })));
  assert.deepEqual([viewOf(p, "2026-12-24").today, viewOf(p, "2026-12-25").today, viewOf(p, "2026-12-25").solved], [1, 1, 2]);
  assert.equal(viewOf(p, "2026-12-25").share, 43, "a usual day's: the one to spare makes up for the first, with next to nothing done");
});

test("days that were missed: the one to spare is counted on, and after that the share is too much", () => {
  const p = made(638), share = (q, n) => { const v = viewOf(q, addDays(DAY, n)); return [v.share, v.heavy]; }, two = { ...p, cycles: p.cycles.map((c, i) => (i ? c : { ...c, days: 4, due: addDays(DAY, 4) })) };
  assert.deepEqual([0, 1, 2, 3, 4].map((n) => share(two, n)), [[160, false], [160, false], [213, false], [319, true], [638, true]], "nothing done: a fifth day's worth can be made up for");
  const steady = solve(solve(solve(two, 160, DAY), 160, addDays(DAY, 1)), 160, addDays(DAY, 2));
  assert.deepEqual([share(steady, 3), viewOf(solve(steady, 158, addDays(DAY, 3)), addDays(DAY, 3)).phase], [[158, false], "rest"], "whoever does their share is through a day before the time is over");
  assert.deepEqual([share(two, 5), share(solve(two, 500, DAY), 5)], [[638, true], [138, false]], "late: whether that's all of it or a day's worth");
  assert.deepEqual([5, 7].map((n) => share(made(20), n)), [[7, false], [20, false]], "a few are never too many");
  assert.deepEqual(share(resetDeadline(two, addDays(DAY, 4)), 4), [160, false], "with the deadline put off it's a usual day's again");
});

test("the deadline day is still in time, and a clock change doesn't cost a day", () => {
  for (const start of ["2026-03-26", "2026-10-22", "2026-12-28", "2028-02-26"]) {
    const p = made(300, start), due = addDays(start, 7);
    for (let i = 0; i <= 7; i++) {
      const v = viewOf(p, addDays(start, i));
      assert.deepEqual([v.phase, v.day, v.daysLeft], ["on", Math.min(7, i + 1), Math.max(1, 7 - i)], `${start} + ${i}`);
    }
    assert.equal(viewOf(p, due).phase, "on");
    assert.equal(viewOf(p, addDays(due, 1)).phase, "late");
  }
});

test("falling behind, and being ahead", () => {
  const p = made(70);
  assert.equal(viewOf(p, DAY).behind, 0, "on the first day nobody is behind");
  assert.equal(viewOf(p, addDays(DAY, 3)).behind, 30);
  assert.equal(viewOf(solve(p, 30, DAY), addDays(DAY, 3)).behind, 0);
  assert.equal(viewOf(solve(p, 50, DAY), addDays(DAY, 3)).behind, -20);
  assert.equal(viewOf(solve(p, 5, addDays(DAY, 3)), addDays(DAY, 3)).behind, 30, "what's done today doesn't change what the day began with");
  assert.equal(viewOf(p, addDays(DAY, 30)).behind, 70);
});

test("a phone that was off for weeks", () => {
  const p = solve(made(300), 50, DAY), v = viewOf(p, addDays(DAY, 40));
  assert.deepEqual([v.phase, v.late, v.share, v.toGo, v.day], ["late", 33, 250, 250, 7]);
  const rested = solve(made(20), 20, DAY);
  assert.deepEqual([phase(rested, addDays(DAY, 40)), viewOf(rested, addDays(DAY, 40)).rest], ["ready", 0]);
});

test("a clock that was put back breaks nothing", () => {
  const p = solve(made(300), 50, DAY), v = viewOf(p, addDays(DAY, -3));
  assert.deepEqual([v.phase, v.day, v.solved, v.today, v.behind], ["on", 1, 50, 0, -50]);
  assert.deepEqual([v.daysLeft, v.share], [7, 36], "it never has more days than it was given");
});

test("a clock that was months ahead doesn't hold the program up once it's right again", () => {
  const ahead = addDays(DAY, 200), going = solve(made(70), 5, DAY), v = viewOf(resetDeadline(going, ahead), DAY);
  assert.deepEqual([v.phase, v.day, v.daysLeft, v.share], ["on", 1, 7, 10]);
  const done = solve(made(20), 20, ahead), w = viewOf(done, DAY);
  assert.deepEqual([w.phase, w.rest], ["ready", 0], "no days off until that date");
  assert.equal(viewOf(nextCycle(done, { day: DAY, random: dice(2) }), DAY).cycle, 1);
});

// ---------- Order ----------

test("every cycle has an order of its own, which stays the same within it", () => {
  let p = made(50);
  const first = orderOf(p);
  assert.deepEqual([...first].sort(), [...p.puzzles].sort());
  assert.notDeepEqual(first, p.puzzles);
  p = solve(p, 20, DAY);
  assert.deepEqual(leftIn(p), first.slice(20), "in order, without those that are done");
  assert.deepEqual(orderOf(readProgram(packProgram(p))), first, "after a reload too");
  p = nextCycle(solve(p, 30, DAY), { day: addDays(DAY, 1), random: dice(9) });
  assert.notDeepEqual(orderOf(p), first);
  assert.deepEqual([...orderOf(p)].sort(), [...first].sort());
});

test("seed 0 is the order as listed (programs from Chessbird)", () => {
  const p = made(5);
  p.cycles[0] = { ...p.cycles[0], seed: 0 };
  assert.deepEqual(leftIn(p), p.puzzles);
});

// ---------- Solving, stopping, going on ----------

test("the first time in a cycle stands", () => {
  const p = keepTry(made(3), "p_1", on(DAY, "wrong"), 7);
  assert.equal(p.touched, 7);
  assert.equal(keepTry(p, "p_1", on(DAY, "right")), p);
  assert.equal(keepTry(p, "not-in-it", on(DAY)), p);
  assert.deepEqual([viewOf(p, DAY).solved, viewOf(p, DAY).right], [1, 0]);
  const done = solve(p, 9, DAY);
  assert.equal(keepTry(done, "p_0", on(addDays(DAY, 1))), done, "between two cycles nothing counts");
  assert.equal(keepTry(stop(p), "p_0", on(DAY)).cycles[0].tries.size, 1, "nor when it's set aside");
});

test("nothing changes in place", () => {
  const p = made(5), before = JSON.stringify(packProgram(p));
  solve(p, 5, DAY); resetDeadline(p, DAY); stop(p); without(p, new Set(["p_1"]));
  assert.equal(JSON.stringify(packProgram(p)), before);
});

test("set aside, and taken up again with a new deadline", () => {
  const p = stop(solve(made(30), 10, DAY), 3);
  assert.deepEqual([phase(p, DAY), viewOf(p, DAY).solved, stop(p), takeUp(made(3))], ["stopped", 10, p, takeUp(made(3))]);
  const q = takeUp(p, addDays(DAY, 20), 4), v = viewOf(q, addDays(DAY, 20));
  assert.deepEqual([v.phase, v.solved, v.daysLeft, v.day, v.resets], ["on", 10, 7, 1, 1]);
  const resting = takeUp(stop(solve(made(5), 5, DAY)), addDays(DAY, 20));
  assert.deepEqual([phase(resting, addDays(DAY, 20)), resting.cycles[0].resets], ["ready", 0], "between two cycles there's no deadline to put off");
});

test("puzzles that aren't there any more don't count, and do again when they come back", () => {
  const p = solve(made(10), 8, DAY), left = leftIn(p), q = without(p, new Set([...left, "other"]), DAY, 9);
  assert.deepEqual([q.gone.length, viewOf(q, DAY).total, q.cycles[0].done], [2, 8, DAY], "the last ones are gone, so the cycle is finished");
  const r = without(p, new Set([left[0]]), DAY);
  assert.deepEqual([leftIn(r), viewOf(r, DAY).left], [[left[1]], 1]);
  assert.equal(viewOf(without(r, new Set(), DAY), DAY).total, 10);
  assert.equal(without(r, new Set([left[0]])), r, "nothing new, nothing changed");
  assert.equal(phase(without(p, new Set(p.puzzles), DAY), DAY), "gone");
});

// ---------- Two copies ----------

test("two copies of a program: what was solved in either is solved, once", () => {
  const p = made(10), [a, b, c, d] = leftIn(p);
  const one = keepTry(keepTry(p, a, on(DAY, "right", 1), 20), b, on(DAY, "wrong", 2), 21), two = keepTry(keepTry(p, b, on(DAY, "right", 1), 30), c, on(DAY, "right", 3), 31);
  for (const m of [mergePrograms(one, two), mergePrograms(two, one)]) {
    assert.deepEqual([...m.cycles[0].tries.keys()].sort(), [a, b, c].sort());
    assert.equal(m.cycles[0].tries.get(b).how, "right", "the earlier one stands");
    assert.deepEqual([m.touched, m.cycles[0].tries.has(d)], [31, false]);
  }
});

test("two copies, one of them further on", () => {
  const p = solve(made(4), 3, DAY), rest = leftIn(p), done = solve(p, 1, DAY), next = nextCycle(done, { day: addDays(DAY, 1), touched: 50, random: dice(3) });
  const behind = keepTry(p, rest[0], on(DAY, "wrong", 500), 20);
  for (const m of [mergePrograms(behind, next), mergePrograms(next, behind)]) assert.deepEqual([cycleOf(m), m.cycles[0].done, m.cycles[1].began, m.status], [1, DAY, addDays(DAY, 1), "active"]);
  const [x, y] = leftIn(solve(made(4), 2, DAY)), half = solve(made(4), 2, DAY);
  const both = mergePrograms(keepTry(half, x, on(DAY), 11), keepTry(half, y, on(addDays(DAY, 1)), 12));
  assert.deepEqual([both.cycles[0].done, both.status], [addDays(DAY, 1), "active"], "each had a part of it: together that's all, on the day of the last");
  const aside = mergePrograms(stop(half, 99), keepTry(half, x, on(DAY), 11));
  assert.deepEqual([aside.status, aside.cycles[0].tries.size], ["stopped", 3], "whether it goes on is up to the one that changed last");
});

test("two copies, one of them finished: so is the program, whatever was done to the other one later", () => {
  let p = made(3), day = DAY;
  for (let c = 0; c < 3; c++) { day = addDays(day, 1); p = nextCycle(solve(p, 3, addDays(day, -1)), { day, touched: 20 + c, random: dice(c + 1) }); }
  const nearly = solve(p, 2, day), end = solve(nearly, 1, day), [left] = leftIn(nearly);
  assert.equal(end.status, "done");
  for (const later of [stop(nearly, 99), resetDeadline(nearly, day, 99), keepTry(nearly, left, on(day, "wrong", 9), 99)]) {
    for (const m of [mergePrograms(end, later), mergePrograms(later, end)]) assert.deepEqual([m.status, viewOf(m, day).phase, viewOf(m, day).left], ["done", "done", 0]);
  }
});

// ---------- Stored ----------

test("it's stored small, and comes back the same", () => {
  let p = solve(made(300), 300, DAY);
  p = solve(nextCycle(p, { day: addDays(DAY, 1), random: dice(4) }), 120, addDays(DAY, 1), "wrong");
  p = without(resetDeadline(p, addDays(DAY, 2), 77), new Set(["p_7"]), DAY, 78);
  const text = JSON.stringify(packProgram(p));
  assert.deepEqual(readProgram(JSON.parse(text)), p);
  assert.ok(text.length < 300 * 4 + 420 * 12 + 800, `${text.length} letters`);
});

test("an odd one: what can be read of it", () => {
  const good = packProgram(solve(made(5), 2, DAY));
  for (const bad of [null, {}, { ...good, id: "" }, { ...good, id: "a b" }, { ...good, puzzles: "" }, { ...good, cycles: [] }, { ...good, cycles: [{ days: 0 }] }]) assert.equal(readProgram(bad), null);
  const odd = readProgram({ ...good, title: 5, status: "???", started: "soon", touched: "x", gone: "p_ 1 99", cycles: [{ ...good.cycles[0], due: "2026-99-99", resets: -1, tries: `${good.cycles[0].tries}zzz????` }, { days: 4 }] });
  assert.deepEqual([odd.title, odd.status, odd.started, odd.touched, odd.gone, odd.cycles[0].tries.size, odd.cycles[0].due, odd.cycles[0].resets, odd.cycles[1].began], ["", "stopped", DAY, 0, ["p_1"], 2, "2026-12-31", 0, null]);
  assert.equal(readProgram({ ...good, cycles: [{ days: 7 }] }).cycles[0].began, DAY, "a cycle has to be going on");
});
