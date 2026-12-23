import { test } from "node:test";
import assert from "node:assert/strict";
import { readLesson } from "../course.js";
import { modelGames, peoplePlay, planEvidence, playedBy, realGames, similarGames } from "../evidence.js";

const plain = (html) => html.replace(/<[^>]*>/g, " ").replace(/&lt;/g, "<").replace(/\s+/g, " ").trim();
const FEN = "r1bq1rk1/pp2pp1p/3p1np1/8/2PQP3/2N5/PP2BPPP/R4RK1 b - - 4 11";
const question = (more) => readLesson({ id: "a-01", start: { fen: FEN }, steps: [{ type: "ask", prompt: "?", plans: [{ name: "A", line: ["Bd7"], also: ["Qa5"] }, { name: "B", line: ["Be6"] }], mistakes: [{ move: "Ng4" }], ...more }] }).steps[0];

test("how many play a move, in words", () => {
  assert.equal(playedBy({ 1800: 0.12, 2000: 0.2, 2500: 0.44 }), "Played by 12% of players at 1800 and 44% at 2500.");
  assert.equal(playedBy({ 2200: 0.3 }), "Played by 30% of players at 2200.");
  assert.equal(playedBy({ 1800: 0.001, 2500: 0.002 }), "Hardly anyone plays it.");
  for (const nothing of [null, undefined, {}, { 1800: "x" }]) assert.equal(playedBy(nothing), "");
});

test("similar games: the build's word on chance comes first", () => {
  const s = { label: "Games with the same pawns", n_with: 1200, score_with: 54, expected_with: 50, n_without: 5000, score_without: 48, expected_without: 50 };
  const says = (more) => plain(similarGames({ ...s, ...more }, "Black"));
  assert.match(says({ note: "more than chance", margin: 3 }), /those who did this scored 6 points more than those who didn't\.$/);
  assert.match(says({ note: "could be chance", margin: 7 }), /6 points more than those who didn't, which could still be chance\.$/);
  assert.match(says({ note: "too few games to mean anything", n_with: 12 }), /Too few games to mean anything\.$/);
  assert.match(says({ margin: 7 }), /could still be chance/, "a margin alone");
  assert.match(says({}), /than those who didn't\.$/, "neither: worked out from the numbers of games");
  assert.match(says({ n_with: 60 }), /could still be chance/);
  assert.match(says({ score_with: 44 }), /4 points less than those who didn't/);
  assert.match(says({ score_with: 48.5 }), /it made little difference/);
  assert.equal(says({ score_with: 0.54, expected_with: 0.5, score_without: 0.48, expected_without: 0.5 }), says({}), "scores of 0-1 as well");
});

test("a handful of games says nothing", () => {
  const text = plain(realGames({ club: { n: 4, score: 100, expected: 50 }, strong: { n: 0 }, masters: { n: 1500, score: 47.2, expected: 49.6 } }, "Black"));
  assert.match(text, /Online, 1800–2500 4 too few to say/);
  assert.doesNotMatch(text, /2300\+/);
  assert.match(text, /Masters 1,500 47% 50%/);
  assert.equal(realGames(null, "Black"), "");
  assert.equal(realGames({ club: "x" }, "Black"), "");
  assert.equal(similarGames({ n_with: 0 }, "Black"), "");
  assert.equal(similarGames("x", "Black"), "");
});

test("what people play: favourites, the plans' moves and yours, each called what it is", () => {
  const maia = (p) => ({ 1800: p, 2500: p });
  const q = question({ table: { c8d7: { san: "Bd7", maia: maia(0.3) }, c8e6: { san: "Be6", maia: maia(0.02) }, d8a5: { san: "Qa5", maia: maia(0.2) }, f6g4: { san: "Ng4", maia: maia(0.1) }, a7a6: { san: "a6", maia: maia(0.01) }, h7h5: { san: "h5", maia: maia(0.001) } } });
  const rows = peoplePlay(q, { san: "h5", humans: maia(0.001) }).split("<tr").slice(2).map(plain).map((r) => r.replace(/^[^>]*>/, "").trim());
  assert.deepEqual(rows, ["...Bd7 plan 1 30% 30%", "...Qa5 plan 1 20% 20%", "...Ng4 mistake 10% 10%", "...Be6 plan 2 2% 2%", "...h5 you <1% <1%"], "a6 is rare and nobody's plan");
});

test("a sound move beside the plans is called that", () => {
  const q = question({ also_fine: [{ move: "a6", why: "Sound." }], table: { a7a6: { san: "a6", maia: { 1800: 0.2 } }, c8d7: { san: "Bd7", maia: { 1800: 0.3 } } } });
  assert.match(plain(peoplePlay(q, null)), /\.\.\.Bd7 plan 1 30% \.\.\.a6 also fine 20%/);
});

test("evidence that isn't there takes no room", () => {
  const q = question();
  assert.equal(peoplePlay(q, null), "");
  assert.equal(planEvidence(q.plans[0], "Black"), "");
  assert.equal(modelGames(undefined), "");
  assert.equal(modelGames([{ white: "A" }, null, 7]), "");
});

test("names and links from the data stay text", () => {
  const html = modelGames([{ white: "<b>A</b>", black: "B&C", whiteElo: 2500, year: 1999, event: "<i>x</i>", result: "0-1", url: "javascript:alert(1)" }]);
  assert.doesNotMatch(html, /<b>A|<i>x|javascript:/);
  assert.match(html, /&lt;b&gt;A&lt;\/b&gt;/);
  assert.match(plain(html), /Black won/);
});
