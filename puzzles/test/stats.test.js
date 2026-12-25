import { test } from "node:test";
import assert from "node:assert/strict";
import { leftIn, newProgram } from "../app/program.js";
import { bySet, byDay, byTheme, cyclesOf, middle, stubborn, totals, weakest } from "../app/stats.js";
import { dice, setOf, world } from "./help.js";

const t = (how, ms = 4000) => ({ how, ms });
const row = (theme, n, right) => ({ theme, n, right, rate: right / n });

test("the middle one", () => {
  assert.deepEqual([middle([]), middle([5]), middle([9, 1, 5]), middle([1, 2, 4, 100])], [null, 5, 5, 3]);
});

test("a program's cycles: faster and surer", () => {
  const { store, time } = world([setOf("alpha", 4)]);
  store.addProgram(newProgram({ id: "p", sets: ["alpha"], puzzles: ["alpha_0000", "alpha_0001", "alpha_0002", "alpha_0003"], day: store.today, touched: 1, random: dice() }));
  const solve = (cycle, tries) => leftIn(store.program).slice(0, tries.length).forEach((id, i) => store.add(id, tries[i], { program: "p", cycle }));
  solve(0, [t("wrong", 10000), t("right", 20000), t("shown", 30000)]);
  time.go(9);
  solve(0, [t("right", 60000)]);
  time.go(1);
  store.nextCycle(dice(2));
  solve(1, [t("right", 5000), t("right", 7000)]);
  const [a, b, ...none] = cyclesOf(store.program, store.today);
  assert.deepEqual(a, { cycle: 0, days: 7, solved: 4, total: 4, right: 2, rate: 0.5, ms: 25000, average: 30000, time: 120000, took: 10, late: 2, resets: 0 });
  assert.deepEqual([b.solved, b.rate, b.ms, b.took, b.late, none], [2, 1, 6000, 1, 0, []]);
  time.go(30);
  assert.deepEqual([cyclesOf(store.program, store.today)[1].took, cyclesOf(store.program, store.today)[1].late], [31, 26]);
  store.stopProgram();
  assert.deepEqual([cyclesOf(store.programs[0], store.today)[1].took, cyclesOf(store.programs[0], store.today)[1].late], [1, 0], "set aside: until its last puzzle");
});

test("the ones that go wrong cycle after cycle", () => {
  const { store, time } = world([setOf("alpha", 3)]), ids = ["alpha_0000", "alpha_0001", "alpha_0002"];
  store.addProgram(newProgram({ id: "p", sets: ["alpha"], puzzles: ids, day: store.today, touched: 1 }));
  [["wrong", "right", "wrong"], ["hint", "wrong", "wrong"], ["right", "right", "shown"]].forEach((hows, cycle) => {
    ids.forEach((id, i) => store.add(id, t(hows[i]), { program: "p", cycle }));
    time.go(2);
    store.nextCycle();
  });
  assert.deepEqual(stubborn(store.program), [{ id: "alpha_0002", cycles: [0, 1, 2] }, { id: "alpha_0000", cycles: [0, 1] }]);
});

test("day by day, the empty ones too", () => {
  const { store, time } = world([setOf("alpha", 5)]);
  store.add("a", t("right", 1000));
  store.add("b", t("wrong", 2000));
  time.go(2);
  store.add("a", t("right", 3000));
  const days = byDay(store, { days: 4 });
  assert.deepEqual(days.map((d) => [d.day, d.n, d.right, d.ms]), [["2026-12-23", 0, 0, 0], ["2026-12-24", 2, 1, 3000], ["2026-12-25", 0, 0, 0], ["2026-12-26", 1, 1, 3000]]);
  assert.equal(byDay(store).length, 28);
});

test("everything together, and the days in a row", () => {
  const { store, time } = world([setOf("alpha", 5)]);
  assert.deepEqual(totals(store), { tries: 0, puzzles: 0, right: 0, rate: null, ms: null, days: 0, row: 0, missed: 0 });
  for (const go of [0, 2, 1, 1]) { time.go(go); store.add("a", t("right")); }
  store.add("b", t("wrong"));
  assert.deepEqual(totals(store), { tries: 5, puzzles: 2, right: 4, rate: 0.8, ms: 4000, days: 4, row: 3, missed: 1 });
  time.go(1);
  assert.equal(totals(store).row, 3, "today isn't over yet");
  time.go(1);
  assert.equal(totals(store).row, 0);
});

test("by set and by theme", async () => {
  const { store, sets } = world([setOf("alpha", 10, { extra: (i) => ({ themes: i % 2 ? ["fork", "short"] : ["pin", "short"] }) }), setOf("beta", 3, { from: 50, extra: { themes: ["fork"] } })]), index = await sets.index();
  for (let i = 0; i < 10; i++) store.add(`alpha_000${i}`, t(i % 2 ? "wrong" : "right"));
  store.add("beta_0050", t("right"));
  store.add("gone_1", t("wrong"));
  assert.deepEqual(bySet(store, index).map((s) => [s.info.id, s.n, s.right]), [["alpha", 10, 5], ["beta", 1, 1]]);
  assert.deepEqual((await byTheme(store, sets)).map((x) => [x.theme, x.n, x.right, x.enough]), [["fork", 6, 1, false], ["pin", 5, 5, false]]);
  assert.deepEqual(await byTheme(world([setOf("alpha", 3)]).store, sets), []);
});

test("a weakness takes more than a few tries, and more than bad luck", () => {
  const names = (rows) => weakest(rows).map((r) => r.theme);
  assert.deepEqual(names([row("pin", 3, 0), row("fork", 60, 50)]), [], "three tries say nothing");
  assert.deepEqual(names([row("pin", 8, 5), row("fork", 60, 50)]), [], "five out of eight can happen to anyone");
  assert.deepEqual(names([row("pin", 12, 3), row("fork", 60, 50)]), ["pin"]);
  assert.deepEqual(names([row("pin", 200, 130), row("fork", 400, 340)]), ["pin"], "many tries show a smaller gap");
  assert.deepEqual(names([row("pin", 2000, 1660), row("fork", 4000, 3480)]), [], "but a gap of a few in a hundred isn't worth a word");
  assert.deepEqual(names([row("pin", 30, 5), row("fork", 30, 10), row("skewer", 300, 270)]), ["pin", "fork"], "the worst first");
  assert.deepEqual(names([row("pin", 20, 2)]), [], "nothing to compare it with");
  assert.deepEqual(names([]), []);
  assert.deepEqual(names([row("pin", 20, 14), row("fork", 40, 40)]), ["pin"], "also for someone who gets everything else right");
});

test("chance alone seldom makes a weakness", () => {
  const random = dice(77);
  let named = 0;
  for (let player = 0; player < 300; player++) {
    const rows = Array.from({ length: 25 }, (_, i) => { const n = 8 + 4 * i; let right = 0; for (let k = 0; k < n; k++) if (random() < 0.7) right++; return row(`t${i}`, n, right); });
    if (weakest(rows).length) named++;
  }
  assert.ok(named / 300 < 0.25, `${named} of 300 players without a weakness are told of one`);
});
