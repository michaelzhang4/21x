import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Course, lessonOf, onItsOwn, readArrows, readChapter, readIndex, readLesson, readPlace, readSquares } from "../course.js";
import { judgeMove } from "../grade.js";
import { deepen, lessonWords, search, searchable } from "../search.js";

const FEN = "r1bq1rk1/pp2pp1p/3p1np1/8/2PQP3/2N5/PP2BPPP/R4RK1 b - - 4 11";
const lesson = (more) => readLesson({ id: "a-01", title: "A", start: { fen: FEN }, ...more });
const ask = (more) => ({ type: "ask", prompt: "What now?", plans: [{ name: "Plan", line: ["Bd7"] }], ...more });

test("arrows and squares, built or as authors write them", () => {
  assert.deepEqual(readArrows([{ from: "c6", to: "a5", color: "red" }, "c6a5 blue", "c6a5", { from: "c6", to: "c6" }, { from: "z9", to: "a1" }, null, 7, "x"]),
    [{ from: 42, to: 32, color: "red" }, { from: 42, to: 32, color: "blue" }, { from: 42, to: 32, color: "green" }]);
  assert.deepEqual(readSquares([{ sq: "d5", color: "pink" }, "d5 red", "", null]), [{ sq: 35, color: "yellow" }, { sq: 35, color: "red" }]);
  assert.deepEqual(readArrows("c6a5"), []);
  assert.deepEqual(readSquares(undefined), []);
});

test("where a position comes from", () => {
  const path = "e2e4 c7c5 g1f3";
  const built = readPlace({ fen: "rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2", path });
  assert.deepEqual(built.path, path.split(" "));
  assert.equal(built.last.to, 21);
  assert.equal(readPlace({ path }).pos.key(), built.pos.key(), "a path alone");
  assert.equal(readPlace({ start: { moves: "1.e4 c5" }, at: "2.Nf3" }).pos.key(), built.pos.key(), "as authors write it");
  assert.equal(readPlace({ fen: FEN, path }).path, null, "a path that leads elsewhere isn't used");
  assert.equal(readPlace({ fen: FEN, path: "e2e5" }).path, null);
  const next = readPlace({ fen: "rnbqkbnr/pp1ppp1p/6p1/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3", at: "g6" }, built);
  assert.deepEqual([next.path.length, next.last.to], [4, 46], "from the step before");
  assert.equal(readPlace({}, built), built, "nothing said: the same place");
  assert.equal(readPlace({ at: "Qxf7" }, built), null);
  assert.equal(readPlace({}), null);
});

test("the index, whatever is missing or odd", () => {
  const { chapters, built } = readIndex({ built: "2026-01-01T10:00:00", chapters: [
    { id: "b", order: 2, title: "B", group: "tactics", reach: 0.2, lessons: [{ id: "b1", asks: 2, practice: 3, level: 9, kind: "nonsense" }, null, { title: "no id" }], patterns: ["bad-bishop", { id: "p", name: "P", rule: "R", signs: "one" }] },
    { id: "a", order: 1, group: "openings" }, { id: "a", title: "twice" }, null, "x", { title: "no id" }, { id: "c", group: "unknown", reach: "often" },
  ] });
  assert.equal(built, "2026-01-01T10:00:00");
  assert.deepEqual(chapters.map((c) => c.id), ["a", "b", "c"]);
  assert.deepEqual([chapters[0].title, chapters[0].lessons, chapters[0].patterns, chapters[0].reach], ["A", [], [], null]);
  assert.deepEqual(chapters[1].lessons, [{ id: "b1", title: "B1", kind: "", level: 3, patterns: [], asks: 2, practice: 3, chapter: "b" }]);
  assert.deepEqual(chapters[1].patterns.map((p) => [p.id, p.name, p.signs]), [["bad-bishop", "Bad bishop", []], ["p", "P", ["one"]]]);
  assert.equal(chapters[2].group, "other");
  for (const bad of [null, undefined, 7, {}, { chapters: "x" }]) assert.deepEqual(readIndex(bad).chapters, []);
});

test("a chapter file in either layout", () => {
  const l = { id: "a-01", steps: [ask()], start: { fen: FEN } };
  for (const raw of [{ id: "a", title: "A", lessons: [l] }, { chapter: { id: "a", title: "A" }, lessons: [l] }, { id: "a", title: "A", lessons: { x: l } }]) {
    const c = readChapter(raw, { id: "a", reach: 0.1 });
    assert.equal(c.title, "A");
    assert.equal(c.reach, 0.1);
    assert.equal(lessonOf(c, "a-01").steps.length, 1);
    assert.equal(lessonOf(c, "a-01"), lessonOf(c, "a-01"), "read once");
    assert.equal(lessonOf(c, "a-02"), null);
  }
  for (const bad of [null, [], "x", {}]) assert.equal(readChapter(bad, { id: "z", title: "Z" }).title, "Z");
});

test("plan maps", () => {
  const { maps } = readChapter({ id: "a", maps: [{ title: "T", fen: FEN, you: "one plan", them: ["x"], endgame: "E", arrows: ["c8d7"] }, { fen: "bad" }, { you: ["words only"] }, null] });
  assert.equal(maps.length, 2);
  assert.deepEqual([maps[0].you, maps[0].endgame, maps[0].arrows.length, maps[0].side], [["one plan"], ["E"], 1, "b"]);
  assert.equal(maps[1].pos, null);
});

test("a question with only what it can't do without", () => {
  const [q] = lesson({ steps: [ask()] }).steps;
  assert.deepEqual([q.hints, q.mistakes, q.ideas, q.opponent, q.table, q.evidence], [[], [], [], null, null, {}]);
  assert.deepEqual([q.side, q.path, q.last], ["b", null, null]);
  assert.deepEqual(q.plans.map((p) => [p.name, p.tag, p.uci, p.san, p.also]), [["Plan", "good", "c8d7", "Bd7", []]]);
  assert.match(q.key, /^a-01:[0-9a-z]+$/);
});

test("one number for one move, whichever search it came from", () => {
  const table = { c8d7: { san: "Bd7", cp: -40 }, f6g4: { san: "Ng4", cp: -300 }, d8a5: { san: "Qa5" } };
  const [q] = lesson({ steps: [ask({
    table, mistakes: [{ move: "Ng4", line: [{ san: "Ng4", cp: -280 }, { san: "Qxg7", cp: -290 }] }],
    plans: [{ name: "A", line: [{ san: "Bd7", cp: -35 }, { san: "h3", cp: -36 }] }, { name: "B", line: [{ san: "Qa5", cp: -50 }] }, { name: "C", line: [{ san: "Be6", cp: -60 }] }],
  })] }).steps;
  assert.deepEqual(q.plans.map((p) => p.line.map((x) => x.cp)), [[-40, -36], [-50], [-60]]);
  assert.equal(q.mistakes[0].line[0].cp, -300);
  const [p] = lesson({ practice: [{ fen: FEN, answers: ["Bd7"], line: [{ san: "Bd7", cp: 5 }], table }] }).practice;
  assert.equal(p.line[0].cp, -40);
});

test("odd parts of a question are left out", () => {
  const [q] = lesson({ steps: [ask({
    prompt: 7, hints: "one", ideas: ["just text", { text: "" }, { text: "x", match: "word" }, null], opponent: "Words only",
    plans: [{ name: "By its move", uci: "d8a5" }, { idea: "no name, no move" }, { name: "Illegal", line: ["Nxe9"], idea: "still worth reading" }, { line: ["Be6", "h3", "Qxh9", "a6"], also: ["Qa5", "Nd9"] }, "x"],
    mistakes: [{ move: "b5", why: "w", line: ["cxb5"] }, { why: "which move?" }, { uci: "f6g4" }],
  })] }).steps;
  assert.deepEqual([q.prompt, q.hints, q.opponent.text, q.opponent.line], ["7", ["one"], "Words only", []]);
  assert.deepEqual(q.ideas, [{ text: "just text", match: [] }, { text: "x", match: ["word"] }]);
  assert.deepEqual(q.plans.map((p) => [p.name, p.uci, p.line.length]), [["By its move", "d8a5", 0], ["Illegal", null, 0], ["Play ...Be6", "c8e6", 2]]);
  assert.deepEqual(q.plans[2].also, ["d8a5"]);
  assert.deepEqual(q.mistakes.map((m) => [m.san, m.line.map((x) => x.san)]), [["b5", ["b5", "cxb5"]], ["Ng4", ["Ng4"]]], "the line starts with the mistake");
});

test("sound moves that are neither a plan nor a mistake", () => {
  const [q] = lesson({ steps: [ask({
    plans: [{ name: "Plan", line: ["Bd7"], also: ["Be6"] }], mistakes: [{ move: "Ng4", line: ["Ng4", "Bxg4"] }],
    also_fine: [{ move: "Qa5", why: "Sound.", uci: "d8a5", humans: { 1800: 0.2 } }, "a6", { move: "b6" }, { move: "Bd7", why: "is a plan" }, { move: "Be6" }, { move: "Ng4" }, { move: "Nxe9" }, null, 7],
  })] }).steps;
  assert.deepEqual(q.alsoFine, [
    { uci: "d8a5", san: "Qa5", why: "Sound.", humans: { 1800: 0.2 } }, { uci: "a7a6", san: "a6", why: "", humans: null }, { uci: "b7b6", san: "b6", why: "", humans: null },
  ], "without the ones that have their place already");
  assert.deepEqual(lesson({ steps: [ask(), ask({ also_fine: "Qa5" })] }).steps.map((s) => s.alsoFine), [[], []]);
  assert.match(lessonWords({ steps: [{ also_fine: [{ move: "Qa5", why: "Lifts the rook" }] }] }), /Lifts the rook/);
});

test("a question that comes back on its own", () => {
  const [q, plain] = lesson({ steps: [ask({ prompt: "The same position, but with a3. What now?", alone: "White has played a3. What now?" }), ask()] }).steps;
  assert.equal(q.prompt, "The same position, but with a3. What now?", "in the lesson, the lesson's words");
  const back = onItsOwn(q);
  assert.equal(back.prompt, "White has played a3. What now?");
  assert.equal(back.key, q.key, "still the same question");
  assert.equal(back.plans, q.plans);
  assert.equal(onItsOwn(plain), plain);
});

test("a step that begins somewhere else", () => {
  const white = (last) => `1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.c4 Nc6 ${last}`;
  const steps = [
    { type: "read", text: "the start" }, { type: "read", text: "still there" }, { type: "ask", at: "6...Nf6", prompt: "on from there", plans: [{ name: "P", line: ["Nc3"] }] },
    { type: "ask", start: { moves: white("6.Nc2") }, prompt: "after another move", plans: [{ name: "P", line: ["Nf6"] }] }, { type: "read", at: "6...Nf6", text: "on from the new one" },
    { type: "read", start: { fen: FEN }, text: "no history" }, { type: "read", start: { fen: FEN }, text: "the same again" }, { type: "read", at: "11...Bd7", text: "on" },
    { type: "read", start: { moves: white("6.Be3") }, text: "back" }, { type: "read", start: { moves: white("6.Be3 Nf6 7.Nc3") }, text: "further along the same line" },
  ];
  const l = readLesson({ id: "a-01", start: { moves: white("6.Be3") }, steps });
  assert.equal(l.steps.length, steps.length);
  const where = [false, false, false, true, false, true, false, false, true, false];
  assert.deepEqual(l.steps.map((s) => s.elsewhere), where);
  // Built: every step has its fen, and its path when that's known.
  const built = steps.map((s, i) => ({ ...s, fen: l.steps[i].pos.fen(), ...(l.steps[i].path && { path: l.steps[i].path.join(" ") }) }));
  assert.deepEqual(readLesson({ id: "a-01", start: { moves: white("6.Be3") }, steps: built }).steps.map((s) => s.elsewhere), where);
  assert.equal(readLesson({ id: "a-01", start: { fen: FEN }, steps: [{ type: "read", start: { moves: "1.e4" }, text: "x" }] }).steps[0].elsewhere, false, "nothing came before the first");
});

test("questions keep their names", () => {
  const twice = lesson({ steps: [ask(), ask({ prompt: "And now?" })], practice: [{ start: { fen: FEN }, answers: ["Bd7"] }] });
  const keys = [...twice.steps, ...twice.practice].map((q) => q.key);
  assert.equal(new Set(keys).size, 3);
  assert.equal(lesson({ steps: [{ type: "read", text: "new first step" }, ask({ prompt: "Reworded" })] }).steps[1].key, keys[0], "rewording a lesson doesn't lose the record");
});

test("whose board it is", () => {
  const w = "2r2rk1/p4ppp/1pn2q2/2pbp3/Q7/P2P1NP1/1P2PPBP/R1R3K1 w - - 1 16";
  const l = lesson({ side: "black", steps: [ask()], practice: [{ fen: w, answers: ["b4"], side: "white" }, { fen: w, answers: ["b4"] }, { fen: FEN, answers: ["Bd7"], side: "black" }] });
  assert.deepEqual([l.steps[0].side, ...l.practice.map((p) => p.side)], ["b", "w", "w", "b"]);
});

test("practice positions need an answer", () => {
  const l = lesson({ patterns: ["x"], practice: [{ fen: FEN, answers: ["Bd7", "Nxe9"] }, { fen: FEN, line: ["Be6", "h3"] }, { fen: FEN, uci: "d8a5" }, { fen: FEN }, { fen: "bad", answers: ["e4"] }, null] });
  assert.deepEqual(l.practice.map((p) => p.answers), [["c8d7"], ["c8e6"], ["d8a5"]]);
  assert.deepEqual(l.practice.map((p) => p.line.length), [1, 2, 1]);
  assert.deepEqual(l.practice[0].patterns, ["x"], "the lesson's pattern when it names none");
});

test("a lesson without a takeaway, steps or anything", () => {
  const l = readLesson({ id: "a-01" });
  assert.deepEqual([l.steps, l.practice, l.takeaway, l.title], [[], [], null, "A 01"]);
  assert.equal(lesson({ takeaway: {} }).takeaway, null);
  assert.deepEqual(lesson({ takeaway: { rule: "R" } }).takeaway, { rule: "R", signs: [], notWhen: [] });
});

// ---------- Loading ----------

const BUILD = new URL("https://example.test/build/"), FIXTURES = new URL("https://example.test/fixtures/");
const net = (files, status = 404) => async (url) => { if (!(url in files)) throw Object.assign(new Error(`HTTP ${status}`), { status }); return files[url]; };
const one = { chapters: [{ id: "a", lessons: [{ id: "a-01" }], patterns: [{ id: "p", name: "P" }] }] };

test("the built course, or the samples while there's none", async () => {
  const files = { [`${BUILD}index.json`]: one, [`${FIXTURES}index.json`]: { chapters: [{ id: "s" }] } };
  const open = (f, more) => Course.open({ build: BUILD, fixtures: FIXTURES, fetchJson: net(f), ...more });
  assert.deepEqual([(await open(files)).sample, (await open(files)).index.chapters[0].id], [false, "a"]);
  assert.deepEqual([(await open(files, { sample: true })).sample], [true]);
  const { [`${BUILD}index.json`]: _, ...none } = files;
  assert.equal((await open(none)).sample, true);
  assert.equal((await open({ ...files, [`${BUILD}index.json`]: { chapters: [] } })).sample, true, "an empty build");
  await assert.rejects(open({}));
  // A course that's there but doesn't load isn't "no course yet".
  for (const status of [500, null]) await assert.rejects(Course.open({ build: BUILD, fixtures: FIXTURES, fetchJson: net(none, status) }));
});

test("chapters load once, and again after a failure", async () => {
  const course = new Course(BUILD, readIndex(one));
  let asked = 0;
  await assert.rejects(course.chapter("a", async () => { asked++; throw new Error("offline"); }));
  const file = async () => { asked++; return { id: "a", lessons: [{ id: "a-01", start: { fen: FEN }, steps: [ask()] }] }; };
  await course.chapter("a", file);
  await course.chapter("a", file);
  assert.equal(asked, 2);
  assert.equal((await course.lesson("a-01")).lesson.id, "a-01");
  assert.deepEqual(await course.lesson("gone"), { chapter: null, lesson: null });
  assert.equal(course.pattern("a/p").name, "P");
  assert.equal(course.pattern("a/some-other").name, "Some other");
  assert.equal(course.pattern("nowhere/x-y").name, "X y");
});

// ---------- Search ----------

const index = readIndex({ chapters: [
  { id: "m", title: "The Maroczy Bind", blurb: "White stops ...d5", lessons: [{ id: "m1", title: "Cramped? Trade first", kind: "plan", patterns: ["t"] }, { id: "m2", title: "Sacrificing the exchange on c3", kind: "tactic" }],
    patterns: [{ id: "t", name: "Trade pieces when you have less space", rule: "Swap a pair of knights." }, { id: "b", name: "The bad bishop", rule: "Your own pawns are in its way.", signs: ["Pawns on d5 and e6"] }] },
] });

test("searching patterns and lessons", () => {
  const entries = searchable(index);
  const find = (q) => search(entries, q).map((e) => e.ref);
  assert.deepEqual(find("bad bishop"), ["m/b"]);
  assert.equal(find("exchange sacrifice")[0], "m2");
  assert.ok(find("...d5").includes("m/b"));
  assert.equal(find("exchanging knights")[0], "m/t", "another word for it");
  assert.ok(find("tra").includes("m1"), "while typing");
  assert.ok(find("maroczy").includes("m"));
  assert.deepEqual(find("zugzwang"), []);
  assert.deepEqual(find("  ... "), []);
  assert.deepEqual(find(undefined), []);
});

test("words inside a lesson can be found once it's read", () => {
  const entries = searchable(index);
  assert.deepEqual(search(entries, "fianchetto"), []);
  deepen(entries, "m1", lessonWords({ goal: "g", steps: [{ plans: [{ name: "Fianchetto", idea: "x" }, null] }, null, { ideas: "x" }], takeaway: { rule: "r", signs: ["s"] } }));
  assert.deepEqual(search(entries, "fianchetto").map((e) => e.ref), ["m1"]);
  assert.equal(lessonWords({}), "");
});

// ---------- The files ----------

for (const [name, dir] of [["the sample lessons", new URL("../fixtures/", import.meta.url)], ["the built course", new URL("../../build/", import.meta.url)]]) {
  test(`${name} read without losing anything`, { skip: !existsSync(new URL("index.json", dir)) }, () => {
    const json = (f) => JSON.parse(readFileSync(new URL(f, dir), "utf8"));
    const course = readIndex(json("index.json"));
    assert.ok(course.chapters.length);
    const keys = new Set();
    for (const info of course.chapters) {
      const raw = json(`${info.id}.json`), chapter = readChapter(raw, info);
      assert.equal(chapter.maps.length, (raw.maps || (raw.chapter || {}).maps || []).length, `${info.id}: maps`);
      assert.deepEqual([...chapter.raw.keys()], info.lessons.map((l) => l.id), `${info.id}: the lessons in the index are the ones in the file`);
      for (const [id, l] of chapter.raw) {
        const got = lessonOf(chapter, id), at = (what) => `${id}: ${what}`;
        assert.equal(got.steps.length, l.steps.length, at("steps"));
        assert.equal(got.practice.length, (l.practice || []).length, at("practice"));
        got.steps.forEach((s, i) => {
          const from = l.steps[i];
          if (s.type === "read") { assert.equal(s.line.length, (from.line || []).length, at(`the line of step ${i + 1}`)); return; }
          s.plans.forEach((p, k) => assert.equal(p.line.length, from.plans[k].line.length, at(`the line of plan ${k + 1} in step ${i + 1}`)));
          assert.equal(s.mistakes.length, (from.mistakes || []).length, at(`mistakes in step ${i + 1}`));
          assert.equal(s.alsoFine.length, (from.also_fine || []).length, at(`moves that are also fine in step ${i + 1}`));
          for (const m of s.alsoFine) assert.equal(judgeMove(s, m.uci).worth > 0, true, at(`${m.san} should be worth something`));
          for (const p of s.plans) assert.equal(judgeMove(s, p.uci).worth > 0, true, at(`${p.san} should be worth something`));
          for (const m of s.mistakes) assert.equal(judgeMove(s, m.uci).worth, 0, at(`${m.san} should be worth nothing`));
        });
        got.practice.forEach((p, i) => assert.equal(p.line.length, l.practice[i].line.length, at(`the line of practice ${i + 1}`)));
        for (const q of [...got.steps.filter((s) => s.type === "ask"), ...got.practice]) { assert.ok(!keys.has(q.key), at("two questions with one name")); keys.add(q.key); }
      }
    }
  });
}
