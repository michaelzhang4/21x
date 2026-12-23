import { test } from "node:test";
import assert from "node:assert/strict";
import { questionsOf, readLesson } from "../course.js";
import { PracticeView, keptSession } from "../practice.js";

const FEN = "r1bq1rk1/pp2pp1p/3p1np1/8/2PQP3/2N5/PP2BPPP/R4RK1 b - - 4 11";
const lesson = readLesson({ id: "a-01", title: "A", start: { fen: FEN }, steps: [1, 2, 3].map((n) => ({ type: "ask", prompt: `Question ${n}?`, plans: [{ name: "Plan", line: ["Bd7"] }] })) });
const questions = questionsOf(lesson).map((q) => ({ ...q, lesson, chapter: { id: "a" } }));
lesson.steps = questions; // (as in a chapter that has been loaded)
const app = (practice) => ({ kept: { practice }, course: { lesson: async (id) => { if (id !== "a-01") throw new Error("no such lesson"); return { lesson }; } } });
const session = { wanted: "mixed", queue: questions.map((q, i) => ({ key: q.key, q, again: i === 2 })), results: [{ rating: "got" }, { rating: "missed" }] };

test("a practice session survives a page that's dropped", async () => {
  const kept = JSON.parse(JSON.stringify(keptSession(session)));
  assert.deepEqual(kept.queue.map((x) => [x.le, x.again, x.rating]), [["a-01", false, "got"], ["a-01", false, "missed"], ["a-01", true, null]]);
  const back = await new PracticeView(app(kept)).kept("mixed");
  assert.equal(back.at, 2, "at the first one that isn't answered");
  assert.deepEqual(back.queue.map((x) => x.q.prompt), ["Question 1?", "Question 2?", "Question 3?"]);
  assert.deepEqual(back.results.map((r) => [r.rating, r.q.prompt]), [["got", "Question 1?"], ["missed", "Question 2?"]]);
  assert.equal(back.queue[2].again, true);
});

test("...if it's the one that's wanted, still there, and not finished", async () => {
  const kept = () => JSON.parse(JSON.stringify(keptSession(session))), wanted = (k, what = "mixed") => new PracticeView(app(k)).kept(what);
  assert.equal(await wanted(kept(), "pattern:a/x"), null);
  assert.equal(await wanted(null), null);
  assert.equal(await wanted({ wanted: "mixed", queue: "x" }), null);
  const gone = kept(); gone.queue[1].key = "another";
  assert.equal(await wanted(gone), null, "a question that isn't in the course any more");
  const lost = kept(); lost.queue[0].le = "z-99";
  assert.equal(await wanted(lost), null);
  const over = kept(); over.queue[2].rating = "got";
  assert.equal(await wanted(over), null);
  const view = new PracticeView(app(kept()));
  await view.kept("mixed");
  assert.equal(await view.kept("mixed"), null, "only once");
});
