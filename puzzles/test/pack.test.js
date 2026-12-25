import { test } from "node:test";
import assert from "node:assert/strict";
import { hashOf, idOf, isId, minuteOf, packIds, packTries, packTry, readTries, readTry, unpackIds } from "../app/pack.js";

test("ids as one string, and back", () => {
  const ids = ["lichess_EEAVF", "lichess_ZQ8jT", "the-woodpecker-method_0001", "plain", "a_b_c", "lichess_0", "x.y:z-1", "x.y:z-2"];
  assert.equal(packIds(ids), "lichess_ EEAVF ZQ8jT the-woodpecker-method_ 0001 _ plain a_ b_c lichess_ 0 _ x.y:z-1 x.y:z-2");
  assert.deepEqual(unpackIds(packIds(ids)), ids);
  assert.equal(packIds([]), "");
  assert.deepEqual(unpackIds(""), []);
});

test("what isn't an id is left out", () => {
  for (const x of ["a", "a_b", "A-1", "x.y:z", "0"]) assert.ok(isId(x), x);
  for (const x of ["", "_a", "a_", "a b", "a/b", "é", "a\n", null, 7, "x".repeat(121)]) assert.ok(!isId(x), String(x));
  assert.deepEqual(unpackIds(["a", "b c", null, "d_"]), ["a"]);
  assert.deepEqual(unpackIds("a_ 1 <b> 2"), ["a_1", "a_2"]);
  assert.deepEqual(unpackIds({}), []);
});

test("an id from elsewhere: itself, or always the same other name", () => {
  assert.equal(idOf("lichess_EEAVF"), "lichess_EEAVF");
  assert.equal(idOf("manual_a-b_"), idOf("manual_a-b_"));
  assert.ok(isId(idOf("manual_a-b_")));
  assert.notEqual(idOf("manual_a-b_"), idOf("manual_a-c_"));
  assert.equal(new Set(Array.from({ length: 20000 }, (_, i) => hashOf(`puzzle ${i}`))).size, 20000);
});

test("a try is nine letters", () => {
  const t = { at: minuteOf(new Date(2026, 11, 24, 23, 59)), ms: 12340, how: "right" }, s = packTry(t);
  assert.equal(s.length, 9);
  assert.deepEqual(readTry(s), { at: t.at, day: "2026-12-24", ms: 12300, how: "right", right: true });
  for (const how of ["wrong", "hint", "shown", "looked"]) assert.deepEqual([readTry(packTry({ ...t, how })).how, readTry(packTry({ ...t, how })).right], [how, false]);
  assert.equal(readTry(packTry({ ...t, ms: 1e9 })).ms, 4665500, "a page left open overnight");
  assert.equal(readTry(packTry({ ...t, ms: -5 })).ms, 0);
  for (const bad of ["", "abc", "26pbz03fx", "26PBZ03fr", null, 5]) assert.equal(readTry(bad), null);
  const many = [t, { ...t, at: t.at + 1, how: "wrong" }];
  assert.deepEqual(readTries(packTries(many)).map((x) => x.how), ["right", "wrong"]);
  assert.deepEqual(readTries(`${packTry(t)}????????!${packTry(t)}abc`).length, 2, "what's damaged is left out, the rest stays");
});

test("the day is the one on the player's clock, on every day of the year", () => {
  for (let i = 0; i < 800; i++) {
    for (const [h, m] of [[0, 0], [2, 30], [23, 59]]) {
      const d = new Date(2026, 0, 1 + i, h, m), { day } = readTry(packTry({ at: minuteOf(d), ms: 0, how: "right" }));
      assert.equal(day, `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
    }
  }
});
