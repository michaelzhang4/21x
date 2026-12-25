// What the screens do, without a browser: a stand-in for the page keeps what they write on it, and a few lines play the rest of
// the app (the board, the router, the dialogs). How it all looks is for a real browser to say.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { AddView } from "../app/add.js";
import { forgetProgress, loadProgress } from "../app/files.js";
import { HomeView } from "../app/home.js";
import { reread } from "../app/main.js";
import { cycleOf, leftIn, viewOf } from "../app/program.js";
import { ProgressView } from "../app/progress.js";
import { Solver, readPuzzle } from "../app/puzzle.js";
import { checkSession, keptSession, mixedSession, programSession, setSession, startProgram } from "../app/session.js";
import { SetView } from "../app/setview.js";
import { SolveView } from "../app/solve.js";
import { Solving } from "../app/solving.js";
import { startSession } from "../app/start.js";
import { WoodpeckerView } from "../app/woodpecker.js";
import { WRONG, clock, dice, mate, reload, setOf, solve, world } from "./help.js";

const soon = () => new Promise((go) => setTimeout(go, 5));
const OK = { how: "right", ms: 4000 };

/** Something on the page: it keeps what's written into it, and whatever is looked for in it is there. */
function element() {
  const inside = new Map(), el = { innerHTML: "", textContent: "", className: "", value: "", dataset: {}, isConnected: true };
  el.querySelector = (q) => inside.get(q) || inside.set(q, element()).get(q);
  el.querySelectorAll = () => [];
  el.insertAdjacentHTML = (_, html) => { el.innerHTML += html; };
  return el;
}

/**
 * The app around the screens: { app, said (the words at the bottom), asked (its questions), went (where it was told to go), leave (another screen
 * has come) }. answers: what the player says to the questions.
 */
function page({ store, sets }, answers = []) {
  let turn = 0;
  const said = [], asked = [], went = [];
  const app = {
    page: element(), panel: element(), looked: new Set(), showing: null, puzzles: { store, sets, session: null },
    course: { chapterInfo: new Map(), pattern: () => null, lesson: async () => ({ lesson: null }) },
    stage: {
      show(scene, { ply = 0 } = {}) { Object.assign(this, { scene, ply }); }, knock() {}, refresh() {}, step() {},
      get pos() { return this.ply ? this.scene.line[this.ply - 1].pos : this.scene.place.pos; },
    },
    layout() {}, header() {}, scrollTo() {}, warn() {}, settings: () => ({ sound: false }), within: (ms, promise) => promise,
    wanted: () => { const mine = turn; return () => mine === turn; }, isShowing: (x) => app.showing === x,
    toast: (text) => { said.push(text); }, go: (to) => { went.push(to); }, confirm: async (...question) => { asked.push(question); return answers.shift(); },
  };
  globalThis.document = { body: element(), visibilityState: "visible", addEventListener() {}, querySelectorAll: () => [], getElementById: (id) => app.page.querySelector(`#${id}`) };
  globalThis.location = { hash: "#/puzzles" };
  globalThis.HTMLInputElement = class {};
  return { app, said, asked, went, leave: () => { turn++; } };
}
const press = (view, name, data = {}) => view.act(name, { dataset: data });
/** The right move for the puzzle on the board, and then "Next" may be pressed. */
function find(view) {
  const { solving } = view, { solver, puzzle } = solving;
  solving.play(solver.pos.moveFromUci(puzzle.moves[solver.ply]));
  solving.overAt = 0;
}
/** The page's heading. */
const heading = ({ page }) => (/<h1>(.*?)<\/h1>/.exec(page.innerHTML) || [])[1].replaceAll("&#39;", "'");
/** Solve everything that's left of the session on the screen. between: what happens before each puzzle, by its number. */
async function toTheEnd(view, between = () => {}) {
  const { session } = view;
  while (!session.over) { between(session.at); find(view); press(view, "next"); await soon(); }
}

// ---------- Solving ----------

test("Next or Skip, pressed again while the next puzzle is on its way, doesn't pass that one over", async () => {
  const lesson = (i) => (i ? { lesson: { id: `lesson-${i}`, key: "q", part: "ask" } } : {}), w = world([setOf("alpha", 4, { extra: lesson })]), { app } = page(w), waiting = [];
  const arrive = async () => { for (const go of waiting.splice(0)) go({ lesson: null }); await soon(); };
  app.course.lesson = () => new Promise((go) => { waiting.push(go); });
  const session = app.puzzles.session = await setSession({ ...w, id: "alpha" }), view = new SolveView(app);
  await view.mount({});
  find(view);
  for (let i = 0; i < 3; i++) press(view, "next");
  assert.equal(session.at, 1);
  await arrive();
  assert.equal(view.solving.puzzle.id, "alpha_0001");
  for (let i = 0; i < 3; i++) press(view, "skip");
  assert.equal(session.at, 2);
  await arrive();
  find(view);
  assert.deepEqual(session.results.map((r) => (r.skipped ? "skipped" : r.how)), ["right", "skipped", "right"]);
});

test("the last hint is the move itself: after that there's none, by the key either", async () => {
  const w = world([setOf("alpha", 3, { extra: { themes: ["backRankMate"] } })]), { app } = page(w), view = new SolveView(app);
  app.puzzles.session = await setSession({ ...w, id: "alpha" });
  await view.mount({});
  const { solving } = view, button = () => /data-act="hint"/.test(solving.askHtml());
  for (const there of [true, true, false, false, false]) { view.key({ key: "h" }); assert.equal(button(), there); }
  assert.deepEqual([solving.hints.length, solving.hints.filter((x) => /The move is/.test(x)).length], [3, 1]);
});

test("what the set says about a first move that isn't it goes before the lesson's words, which can give the answer away", async () => {
  const lesson = { id: "a", key: "k", part: "ask" }, puzzle = readPuzzle(mate(0, "alpha", { lesson, fine: ["a1a2", "a1a3", "a1a4"], reasons: { a1a2: "Not far enough.", a1a3: "", g1f1: "The king isn't needed.", g1h1: "" } }));
  const words = ["a1a2", "a1a3", "a1a4", "g1f1", "g1h1", "g1f2"].map((uci) => ({ uci, why: `${uci}: the rook goes to a8.`, line: [] }));
  const { app } = page(world([setOf("alpha", 1)])), q = { pos: puzzle.start, side: "w", hints: [], answers: ["a1a8"], alsoFine: words.slice(0, 3), mistakes: words.slice(3), lesson: { title: "" }, chapter: { title: "" } };
  app.analyst = { search: async () => null };
  const says = async (uci) => {
    const solving = new Solving(app, { solver: new Solver(puzzle), q });
    app.showing = solving;
    solving.show();
    solving.play(solving.solver.pos.moveFromUci(uci));
    await soon();
    solving.leave();
    return solving.said.replace(/<.*?>/g, "").replaceAll("&#39;", "'");
  };
  assert.match(await says("a1a2"), /look for more\. Not far enough\.$/i);
  assert.match(await says("a1a3"), /look for more\.$/i, "nothing, if it says so");
  assert.match(await says("a1a4"), /a1a4: the rook goes to a8\.$/, "the lesson's where the set has no word");
  assert.match(await says("g1f1"), /isn't it\. The king isn't needed\.$/);
  assert.match(await says("g1h1"), /isn't it\. Have another look\.$/);
  assert.match(await says("g1f2"), /g1f2: the rook goes to a8\.$/);
});

test("words of its own for a lesson's question take the place of the lesson's, and what goes with them stays", () => {
  const { app } = page(world([setOf("alpha", 1)])), theirs = "White is mated on the back rank.";
  app.course = { pattern: () => ({ name: "The back rank", rule: "Give your king a way out." }) };
  const after = (more, q) => {
    const puzzle = readPuzzle(mate(0, "alpha", more)), solver = new Solver(puzzle);
    solver.play("a1a8");
    return new Solving(app, { solver, q: q && { pos: puzzle.start, side: "w", hints: [], answers: ["a1a8"], chapter: { id: "a" }, ...q } }).wordsHtml().replace(/<\/p>/g, " ").replace(/<.*?>/g, "").trim().replace(/\s+/g, " ");
  };
  const ask = { lesson: { id: "a", key: "k", part: "ask" } }, practice = { lesson: { id: "a", key: "k", part: "practice" } }, why = theirs;
  const plans = { plans: [{ uci: "a1a8", also: [], name: "Down the open file", idea: "As in the last question." }] }, pattern = { pattern: "back-rank", why: "The same again." };
  assert.equal(after(ask, plans), "Down the open file As in the last question.");
  assert.equal(after({ ...ask, why }, plans), `Down the open file ${theirs}`);
  assert.equal(after(practice, pattern), "The same again. The back rank Give your king a way out.");
  assert.equal(after({ ...practice, why }, pattern), `${theirs} The back rank Give your king a way out.`);
  assert.equal(after({ ...ask, why }, { plans: [] }), theirs, "a question without a plan for the move");
  assert.equal(after({ lesson: { ...ask.lesson, part: "slip" }, why }, plans), theirs, "a mistake that's punished isn't the lesson's question");
  assert.equal(after({ ...ask, why }, null), theirs, "with no signal, and the lesson not here");
  assert.equal(after(ask, null), "");
});

test("the lists of what was missed name no move and no theme: they're there to be tried again", async () => {
  const w = world([setOf("alpha", 5, { extra: { themes: ["backRankMate"] } }), setOf("beta", 5, { from: 50, extra: { themes: ["backRankMate"] } })]), { app } = page(w), view = new SolveView(app);
  const s = app.puzzles.session = await mixedSession({ ...w, ids: ["alpha", "beta"], size: 5 }), missed = [];
  await view.mount({});
  while (!s.over) { if (s.at % 2) { missed.push([s.at + 1, s.item]); s.solver.play(WRONG); } solve(s); s.next(); }
  await view.mount({});
  const [, list] = /<ul class="results">(.*?)<\/ul>/s.exec(app.page.innerHTML), rows = list.match(/<li>.*?<\/li>/gs);
  assert.equal(rows.length, 2);
  rows.forEach((row, i) => { const [n, { puzzle, set }] = missed[i]; assert.match(row, new RegExp(`puzzle=${puzzle.id}">Puzzle ${n}</a>\\s+<small>White to move · ${set.title}<`)); });
  assert.doesNotMatch(list, /R[a-e]8|[Bb]ack-rank/);

  await startProgram({ ...w, ids: ["alpha"], random: dice(2) });
  for (let c = 0; c < 2; c++) {
    for (const id of leftIn(w.store.program)) w.store.add(id, { how: id === "alpha_0003" ? "wrong" : "right", ms: 4000 }, { program: w.store.program.id, cycle: c });
    w.time.go(1);
    w.store.nextCycle();
  }
  const progress = Object.assign(new ProgressView(app), { shown: w.store.program });
  await progress.drawStubborn(() => true);
  const { innerHTML: stubborn } = app.page.querySelector("#stubborn");
  assert.match(stubborn, /puzzle=alpha_0003">Puzzle 4<\/a> <small>White to move · rounds 1, 2<\/small>/, "its number in the set");
  assert.doesNotMatch(stubborn, /R[a-e]8|[Bb]ack-rank/);
});

test("Forget it all, in the middle of a practice: leaving that doesn't bring it back", async () => {
  const w = world([setOf("alpha", 5)]), { app } = page(w, [true]), view = new SolveView(app);
  app.puzzles.session = await setSession({ ...w, id: "alpha" });
  await view.mount({});
  find(view);
  press(view, "next");
  await soon();
  view.leave();
  assert.equal(reload(w).store.session.at, 1, "(leaving a practice keeps it)");
  await view.mount({});
  assert.equal(await forgetProgress(app), true);
  view.leave();
  assert.deepEqual([w.store.session, reload(w).store.session, w.store.all.size], [null, null, 0]);
});

test("a day's share that's finished after midnight: the new day has one of its own", async () => {
  const time = clock(2026, 11, 24, 23, 30), w = world([setOf("alpha", 105)], { time }), { app } = page(w), view = new SolveView(app);
  await startProgram({ ...w, ids: ["alpha"] });
  app.puzzles.session = await programSession(w);
  await view.mount({});
  await toTheEnd(view, (i) => { if (i === 5) time.go(0, 1); });
  assert.equal(viewOf(w.store.program, w.store.today).toGo, 5, "(five were done yesterday, and ten of today's fifteen)");
  assert.equal(heading(app), "5 puzzles left for today");
  app.puzzles.session = await programSession(w);
  await view.mount({});
  await toTheEnd(view);
  assert.equal(heading(app), "That's today's share");
  time.go(5, 23); // (five days later, late in the evening)
  app.puzzles.session = await programSession(w);
  await view.mount({});
  await toTheEnd(view, (i) => { if (i === 5) time.go(0, 1); });
  assert.equal(viewOf(w.store.program, w.store.today).heavy, true);
  assert.deepEqual([heading(app), view.acts[0][2]], ["A new day has begun", "#/puzzles/program"], "with far too much for it: what to do then is said there");
});

test("the last round of a program that was taken up again: it's that program that's done", async () => {
  const w = world([setOf("alpha", 4), setOf("beta", 4, { from: 50 })]), { app } = page(w), view = new SolveView(app);
  const first = await startProgram({ ...w, ids: ["alpha"], title: "The first" });
  while (cycleOf(w.store.program) < 3) {
    for (let s; (s = await programSession(w)); w.time.go(1)) while (!s.over) { solve(s); s.next(); }
    w.time.go(2);
    w.store.nextCycle();
  }
  w.time.go(1);
  await startProgram({ ...w, ids: ["beta"], title: "The second" });
  w.time.go(1);
  w.store.takeUp(first.id);
  app.puzzles.session = await programSession(w);
  await view.mount({});
  await toTheEnd(view);
  assert.deepEqual(w.store.programs.map((p) => p.status), ["stopped", "done"]);
  assert.equal(heading(app), "That's all of it");
});

test("two tabs: what was left here isn't gone on with once it was gone on with there", async () => {
  const w = world([setOf("alpha", 6)]), there = await setSession({ ...w, id: "alpha" });
  solve(there);
  there.next();
  const here = { ...reload(w), session: null }, left = here.session = await keptSession(here);
  assert.deepEqual([reread(here), here.session === left], [false, true], "nothing has happened to it");
  solve(there, "wrong");
  assert.deepEqual([reread(here), here.session], [true, null]);
  here.session = await keptSession(here);
  assert.deepEqual([here.session.at, here.session.results.filter(Boolean).length], [1, 2], "as it stands there");
  there.next();
  assert.deepEqual([reread(here), (await keptSession(here)).at], [true, 2], "nor does it stay behind at one that was solved there");
  here.session = await keptSession(here);
  while (!there.over) { there.next(); if (!there.over) solve(there); }
  assert.deepEqual([reread(here), here.session, await keptSession(here)], [true, null, null], "and now it's over");
});

test("two tabs: a practice stays as it is here when the other one writes something else, or has one of its own", async () => {
  const w = world([setOf("alpha", 6)]), here = { ...w, session: await setSession({ ...w, id: "alpha" }) }, there = reload(w), { session } = here;
  const stays = (why) => assert.deepEqual([reread(here), here.session === session], [false, true], why);
  session.solver.look(); // (that isn't stored yet)
  there.store.choices.size = 20;
  there.store.save();
  stays("only a choice was made there");
  assert.equal(w.store.choices.size, 20);
  const theirs = await setSession({ ...there, id: "alpha", which: "all" });
  solve(theirs);
  theirs.next();
  stays("another practice is stored now");
  while (theirs.at < 5) { solve(theirs); theirs.next(); }
  solve(theirs);
  session.save();
  there.store.load();
  theirs.next();
  stays("that one is over, not this one");
  assert.deepEqual([theirs.over, reload(w).store.session.name], [true, session.name]);
});

test("two tabs: a practice that's over there isn't gone on with here, whatever came after it", async () => {
  const w = world([setOf("alpha", 6)]), there = await setSession({ ...w, id: "alpha" }), here = { ...reload(w), session: null }, late = { ...reload(w), session: null };
  for (const p of [here, late]) p.session = await keptSession(p);
  while (!there.over) { solve(there); there.next(); }
  const next = await setSession({ ...w, id: "alpha", which: "all" }); // (and only now does this tab hear of it all, as one that was asleep)
  assert.deepEqual([reread(here), here.session, here.store.session.name], [true, null, next.name]);
  late.session.solver.look();
  late.session.save(); // (and this one before it hears of anything)
  assert.equal(reload(w).store.session.name, next.name);
  assert.deepEqual([reread(late), late.session], [true, null]);
});

test("two tabs: a day's share that's done there, or everything forgotten, is done or forgotten here too", async () => {
  const w = world([setOf("alpha", 20)]);
  await startProgram({ ...w, ids: ["alpha"] });
  const here = { ...w, session: await programSession(w) }, there = reload(w), theirs = await programSession(there);
  assert.deepEqual([theirs.name === here.session.name, reread(here)], [false, false], "each has its own way through it");
  solve(theirs);
  assert.deepEqual([reread(here), here.session], [true, null], "it's the same puzzles");
  here.session = await setSession({ ...here, id: "alpha" });
  there.store.load();
  there.store.clear();
  assert.deepEqual([reread(here), here.session], [true, null]);
});

test("the front page, with a practice of its own that's over: one that was left in another tab can be gone on with", async () => {
  const w = world([setOf("alpha", 3), setOf("beta", 4, { from: 50 })]), { app } = page(w), view = Object.assign(new HomeView(app), { open: new Set() });
  const theirs = await setSession({ ...reload(w), id: "beta" }), mine = app.puzzles.session = await setSession({ ...w, id: "alpha" });
  while (!mine.over) { solve(mine); mine.next(); }
  await view.mount();
  assert.equal(app.puzzles.session, mine);
  assert.doesNotMatch(app.page.innerHTML, /Carry on/);
  solve(theirs);
  theirs.next();
  reread(app.puzzles);
  await view.mount();
  assert.match(app.page.innerHTML, /Carry on<\/small><b>Set beta<\/b><span>1 of 4 done/);
});

// ---------- Buttons that wait for the sets ----------

test("pressed twice while the sets are on their way: that's one program, and one practice", async () => {
  const w = world([setOf("alpha", 20)]), { app, went, leave } = page(w), view = new WoodpeckerView(app);
  await view.mount({ sets: "alpha" });
  for (let i = 0; i < 3; i++) press(view, "begin");
  await soon();
  press(view, "begin"); // (it's there, and the next screen will be in a moment)
  await soon();
  assert.deepEqual([w.store.programs.length, went], [1, ["#/puzzles/program"]]);
  leave();
  await Promise.all([1, 2, 3].map(() => startSession(app, { kind: "program" })));
  assert.deepEqual(went.slice(1), ["#/puzzles/solve"]);
});

test("a button that came to nothing can be pressed again, and one on another screen isn't held up", async () => {
  const w = world([setOf("alpha", 20)]), { app, said, went, leave } = page(w), file = w.files.get("alpha.json");
  w.files.set("alpha.json", new Error("no signal"));
  await startSession(app, { kind: "set", id: "alpha" });
  assert.deepEqual([went, said.length], [[], 1]);
  w.files.set("alpha.json", file);
  await startSession(app, { kind: "set", id: "alpha" });
  assert.deepEqual(went, ["#/puzzles/solve"]);
  leave();
  const never = w.sets.set;
  w.sets.set = () => new Promise(() => {});
  startSession(app, { kind: "set", id: "alpha" });
  leave();
  w.sets.set = never;
  await startSession(app, { kind: "set", id: "alpha" });
  assert.equal(went.length, 2);
});

test("a set of their own, kept twice before its page is there: that's one set", () => {
  const w = world([]), { app, said, went } = page(w), view = new AddView(app);
  view.mount();
  view.text = "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1, Rd8#";
  view.look();
  for (let i = 0; i < 2; i++) press(view, "keep");
  assert.deepEqual([w.store.sets.length, went.length, said.length], [1, 1, 1]);
});

test("a practice that would be lost isn't ended by another one without asking", async () => {
  const w = world([setOf("alpha", 60)]), half = async (session) => { const s = await session; solve(s); s.next(); solve(s); s.next(); return s; };
  await startProgram({ ...w, ids: ["alpha"] });
  const start = async (app, kind = "program") => { await startSession(app, { kind, id: "alpha", ids: ["alpha"] }); };
  await half(mixedSession({ ...w, ids: ["alpha"] }));
  const { name } = w.store.session;

  let p = page(w, [false]);
  await start(p.app); // (it was left before a reload: it's only in the store)
  assert.match(p.asked[0][0], /You haven't finished your mixed practice: 2 of 10 done\./);
  assert.deepEqual([p.went, w.store.session.name], [[], name], "they'd rather not");
  p = page(w, ["other"]);
  await start(p.app);
  assert.deepEqual([p.went, p.app.puzzles.session.name, p.app.puzzles.session.at], [["#/puzzles/solve"], name, 2], "that one first");
  p = page(w, [true]);
  await start(p.app);
  assert.deepEqual([p.asked.length, p.went, p.app.puzzles.session.kind], [1, ["#/puzzles/solve"], "program"]);

  p = page(w);
  p.app.puzzles.session = await half(programSession(w));
  await start(p.app, "set");
  await half(p.app.puzzles.session);
  p.leave();
  await start(p.app, "mixed");
  assert.deepEqual([p.asked, p.app.puzzles.session.kind], [[], "mixed"], "the rest of a day's share, or of a set, is there all the same");
  p.leave();
  await start(p.app, "missed");
  assert.equal(p.asked.length, 0, "nothing was done in that one yet");
  p.app.puzzles.session = await half(checkSession({ ...w, ids: ["alpha"] }));
  p.leave();
  await start(p.app);
  assert.match(p.asked[0][0], /the level check: 2 of 30 done/);
});

// ---------- A set, a program ----------

test("Solve this one: a real try, if they've never had it, and then on through the set; or else only another look", async () => {
  const w = world([setOf("alpha", 5), setOf("drill", 4, { kind: "drill", from: 50 })]), { app, went, leave } = page(w), view = new SetView(app), solving = new SolveView(app);
  globalThis.document.createElement = element;
  view.look = function look() { this.puzzle = this.set.puzzles[2]; }; // (that draws a board)
  await view.mount({ id: "alpha" });
  press(view, "solve-this");
  await soon();
  const { session } = app.puzzles;
  assert.deepEqual([went.pop(), session.kind, session.queue.map((x) => x.puzzle.id.slice(-1)).join("")], ["#/puzzles/solve", "set", "20134"]);
  await solving.mount({});
  find(solving);
  assert.equal(w.store.about("alpha_0002").n, 1, "it counts");
  leave();
  press(view, "solve-this");
  assert.equal(went.pop(), "#/puzzles/solve?puzzle=alpha_0002");

  view.look = () => {};
  await view.mount({ id: "drill" });
  press(view, "solve-this", { id: "drill_0052" });
  await soon();
  assert.deepEqual([went.pop(), app.puzzles.session.item.puzzle.id], ["#/puzzles/solve", "drill_0052"], "a line of a drill too");

  const title = async (id) => { let given; Object.assign(app, { header: (h) => { given = h; } }); await solving.mount({ puzzle: id }); return given.title; };
  assert.deepEqual([await title("alpha_0002"), await title("alpha_0004")], ["Once more", "Set alpha"], "nor is one called that by its own address");
});

test("the Woodpecker Method says one thing about its time, and with far too much for a day it offers more of it", async () => {
  const w = world([setOf("alpha", 160)], { time: clock(2026, 11, 21, 20, 0) }), { app } = page(w), view = new WoodpeckerView(app), front = Object.assign(new HomeView(app), { open: new Set() });
  await startProgram({ ...w, ids: ["alpha"] });
  Object.assign(w.store, { programs: w.store.programs.map((p) => ({ ...p, cycles: p.cycles.map((c, i) => (i ? c : { ...c, days: 4, due: "2026-12-25" })) })) });
  front.index = await w.sets.index();
  const plain = (html) => html.replace(/<kbd>.*?<\/kbd>/g, "").replace(/<[^>]+>/g, "|").replace(/\|[|\s]*/g, "|").replaceAll("&#39;", "'");
  const card = () => plain(front.programCard(w.store.today)), here = async () => { await view.mount({}); return plain(app.page.innerHTML.split("<h2>")[0]); }, row = () => plain(/<li class="round started">.*?<\/li>/.exec(app.page.innerHTML)[0]);

  assert.equal(card(), "|The Woodpecker Method, round 1 of 4|40 puzzles to do today|The round goes on until Friday|");
  assert.equal(await here(), "|40 puzzles to do today|0 of 160 solved in this round. The round goes on until Friday.|Start|");
  assert.equal(row(), "|Round 1|0 of 160 solved|", "and it isn't said twice");
  w.time.go(2);
  assert.match(card(), /54 puzzles to do today\|The round goes on until Friday/);
  w.time.go(1);
  assert.equal(card(), "|The Woodpecker Method, round 1 of 4|You're behind with this round|160 puzzles left: take more days, or do what you can|");
  assert.equal(await here(), "|You're behind with this round|0 of 160 solved in this round. The round goes on until tomorrow. You could give yourself four days more, or do what you can.|Take more days|Go on as it is|");
  w.time.go(1);
  assert.match(await here(), /Today is the round's last day\./);
  w.time.go(1);
  assert.equal(await here(), "|The time for this round is over|0 of 160 solved in this round. You could give yourself four days more, or finish it now.|Take more days|Finish the round|");
  assert.match(row(), /0 of 160 solved\. It was due yesterday\|/);
  await press(view, "extend");
  assert.match(await here(), /^\|40 puzzles to do today\|0 of 160 solved in this round\. The round goes on until Wednesday\./);
  assert.match(row(), /0 of 160 solved, put off once\|/);
  for (const id of leftIn(w.store.program).slice(0, 150)) w.store.add(id, OK, { program: w.store.program.id, cycle: 0 });
  assert.match(card(), /Today's share is done\|150 of 160 solved\. The round goes on until Wednesday\|/);
  w.time.go(6);
  assert.match(await here(), /10 puzzles are left of 160\. Finish them now, or give yourself four days more\.\|Finish the round\|Take more days\|/, "a few of them are soon done");
});

test("the lines of a drill are only played through when somebody wants to see them", async () => {
  const w = world([setOf("drill", 70, { kind: "drill" })]), { app } = page(w), view = new SetView(app), list = element();
  let played = 0;
  for (const p of (await w.sets.set("drill")).puzzles) Object.defineProperty(p, "sound", { get: () => { played++; return true; } });
  await view.mount({ id: "drill" });
  assert.equal(played, 0);
  await view.toggled({ open: true, dataset: { fold: "lines" }, querySelector: (q) => (q === "ol" ? list : null) });
  assert.deepEqual([played, list.innerHTML.match(/<li>/g).length], [60, 60]);
});

test("a program has the name that's given to it, or else that of its sets", async () => {
  const w = world([setOf("alpha", 9), setOf("beta", 9, { from: 50 })]), { app, leave } = page(w, [true]), view = new WoodpeckerView(app);
  await view.mount({ sets: "alpha,beta" });
  press(view, "begin");
  await soon();
  assert.equal(w.store.program.title, "Set alpha and 1 more set");
  leave();
  w.time.go(1);
  await view.mount({ sets: "alpha", start: "1" });
  view.input({ id: "program-name", value: "  Before the tournament " });
  press(view, "begin");
  await soon();
  assert.equal(w.store.program.title, "Before the tournament");
});

test("how often the end of a round was put off stands beside its days", async () => {
  const w = world([setOf("alpha", 3)]), { app } = page(w), view = new WoodpeckerView(app), said = () => (view.draw(), app.page.innerHTML);
  await startProgram({ ...w, ids: ["alpha"] });
  await view.mount({});
  assert.doesNotMatch(said(), /put off/);
  w.time.go(9);
  assert.match(said(), /It was due on [\w ]+</);
  w.store.resetDeadline();
  assert.match(said(), /0 of 3 solved, put off once</);
  w.time.go(9);
  w.store.resetDeadline();
  w.time.go(9);
  assert.match(said(), /It was due on [\w ]+, put off twice</);
  w.store.resetDeadline();
  for (const id of w.store.program.puzzles) w.store.add(id, OK, { program: w.store.program.id, cycle: 0 });
  assert.match(said(), /Done in 28 days, put off 3 times: 100% right first time/);
});

// ---------- Files ----------

/** A browser with some of it done: tries at so many puzzles, from a number on, and a set of its own. */
function done(from, count, title) {
  const w = world([setOf("alpha", 60)]);
  for (let i = from; i < from + count; i++) w.store.add(`alpha_${String(i).padStart(4, "0")}`, OK);
  if (title) w.store.addSet({ title, puzzles: [mate(100 + from, "own"), mate(101 + from, "own")] });
  w.store.save();
  return w;
}
const all = ({ store }) => [store.all.size, store.sets.map((s) => s.title).sort()];

test("a file is added to what's here, or takes its place, and that's asked twice", async () => {
  const file = done(0, 5, "The phone's").store.exportText(), here = () => done(3, 4, "The PC's");
  let w = here(), p = page(w, [true]);
  assert.equal(await loadProgress(p.app, file), true);
  assert.match(p.asked[0][0], /3 solved puzzles and 1 set of your own/, "what's new in it");
  assert.deepEqual([p.asked.length, all(w)], [1, [7, ["The PC's", "The phone's"]]]);

  w = here();
  p = page(w, ["other", false]);
  assert.equal(await loadProgress(p.app, file), false);
  assert.match(p.asked[1][0], /2 solved puzzles and 1 set of your own/, "what's here and not in it");
  assert.deepEqual([p.asked.length, all(w)], [2, [4, ["The PC's"]]], "nothing has happened");

  w = here();
  p = page(w, ["other", true]);
  p.app.puzzles.session = await setSession({ ...w, id: "alpha" });
  assert.equal(await loadProgress(p.app, file), true);
  assert.deepEqual([all(w), all(reload(w))], [[5, ["The phone's"]], [5, ["The phone's"]]]);
  assert.deepEqual([p.app.puzzles.session, w.store.session], [null, null], "nor is there a practice of before to go on with");
});

test("a file when there's nothing to choose", async () => {
  const older = done(0, 3).store.exportText();
  let w = done(0, 0), p = page(w, [true]);
  await loadProgress(p.app, older);
  assert.deepEqual([p.asked.length, p.asked[0].length, all(w)[0]], [1, 2, 3], "nothing would be lost either way: it's only asked whether to add it");
  await loadProgress(p.app, older);
  assert.deepEqual([p.asked.length, p.said.at(-1)], [1, "That's all here already"]);
  w = done(0, 8);
  p = page(w, [true, true]);
  assert.equal(await loadProgress(p.app, older), true, "all of it is here, and more: it can still be put back to how it was");
  assert.deepEqual([p.asked.length, p.asked[0].length, all(w)[0]], [2, 2, 3]);
  await loadProgress(p.app, "{}");
  assert.match(p.said.at(-1), /isn't progress/);
});

// ---------- The style sheet ----------

test("puzzles.css is there for the lessons too, so it has no rule that reaches them", () => {
  const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8"), theirs = new Set();
  const put = (names, tag) => { for (const name of names.match(/[a-z][\w-]*/gi) || []) { theirs.add(name); if (tag) theirs.add(`${tag}.${name}`); } };
  // The classes the course gives its elements: what's in class="…" (in its ${…} only the strings), and wherever a list of them is put together.
  for (const file of readdirSync(new URL("../../coach/app/", import.meta.url)).filter((f) => f.endsWith(".js"))) {
    const source = read(`coach/app/${file}`);
    for (const { index } of source.matchAll(/class="/g)) {
      const [, tag] = /<(\w+)[^<]*$/.exec(source.slice(0, index)) || [];
      let at = index + 7, deep = 0, plain = "", inside = "";
      for (; source[at] !== '"' || deep; at++) {
        if (source[at] === "{") deep++; else if (source[at] === "}") deep--; else if (deep) inside += source[at]; else plain += source[at];
      }
      put(plain, tag);
      for (const [, words] of inside.matchAll(/"([^"]*)"/g)) put(words, tag);
    }
    for (const line of source.split("\n")) if (/\bcls\b|className|classList/.test(line) && !line.includes('class="')) for (const [, words] of line.matchAll(/"([^"]*)"/g)) put(words);
  }
  assert.ok(theirs.has("said") && theirs.has("a.now-card") && !theirs.has("button.now-card") && !theirs.has("puzzle"));
  theirs.delete("share"); // (the header draws that one, but only for the puzzles)
  const css = read("puzzles/app/puzzles.css").replace(/\/\*[\s\S]*?\*\//g, "").replace(/@[^{;]*\{/g, "");
  const rules = [...css.matchAll(/([^{}]+)\{/g)].flatMap(([, s]) => s.split(",")).map((s) => s.trim());
  assert.ok(rules.length > 100);
  const classes = (s) => [...s.matchAll(/([a-z]\w*)?((?:\.[\w-]+)+)/gi)].flatMap(([, tag, names]) => names.slice(1).split(".").map((name) => (tag ? `${tag}.${name}` : name)));
  assert.deepEqual(rules.filter((s) => !/#[a-z]|"puzzle"|"#\/puzzles\//.test(s) && classes(s).every((c) => theirs.has(c))), []);
  assert.doesNotMatch(css, /\.prompt[^{}]*\{[^}]*(line-clamp|overflow)/, "and a question is never cut short");
});
