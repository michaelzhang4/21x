import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { readIndex, readSet } from "../app/puzzle.js";
import { missedIn, progressOf, withoutDoubles } from "../app/sets.js";
import { mate, setOf, world } from "./help.js";

const right = { how: "right", ms: 4000 }, wrong = { how: "wrong", ms: 9000 };
const raws = () => [setOf("alpha", 5), setOf("beta", 4, { from: 3 }), setOf("drill", 2, { from: 100, kind: "drill" })];
const items = (raw) => readSet(raw).puzzles.map((puzzle) => ({ puzzle, set: raw }));

test("the list, once; the sets when they're wanted, once", async () => {
  const { sets, loads } = world(raws()), index = await sets.index();
  assert.deepEqual(index.sets.map((s) => s.id), ["alpha", "beta", "drill"]);
  const [a, b] = await Promise.all([sets.set("alpha"), sets.set("alpha")]);
  assert.equal(a, b);
  await sets.index();
  assert.equal(await sets.set("nothing"), null);
  assert.deepEqual(loads, ["index.json", "alpha.json"]);
});

test("no network: it says so, and can be tried again", async () => {
  const w = world(raws()), index = w.files.get("index.json");
  w.files.set("index.json", new Error("offline"));
  await assert.rejects(w.sets.index(), /offline/);
  await assert.rejects(w.sets.set("alpha"), /offline/);
  w.files.set("index.json", index);
  w.files.set("alpha.json", new Error("offline"));
  await assert.rejects(w.sets.set("alpha"), /offline/);
  w.files.set("alpha.json", setOf("alpha", 5));
  assert.equal((await w.sets.set("alpha")).puzzles.length, 5);
});

test("a set that's in the list but not there, or is empty, is gone", async () => {
  const w = world(raws());
  w.files.delete("alpha.json");
  w.files.set("beta.json", { id: "beta", puzzles: [] });
  assert.equal(await w.sets.set("alpha"), null);
  assert.equal(await w.sets.set("beta"), null);
  assert.deepEqual((await w.sets.pool(["alpha", "drill", "nothing"])).gone, ["alpha", "nothing"]);
});

test("the player's own sets are in the list, at the end, and always as they are now", async () => {
  const { sets, store, loads } = world(raws());
  assert.ok(!(await sets.index()).groups.some((g) => g.id === "yours"));
  const { id } = store.addSet({ title: "Mine", puzzles: [mate(7, "mine")] });
  let index = await sets.index();
  assert.deepEqual([index.groups.at(-1).id, index.sets.at(-1).id, index.sets.at(-1).own, index.sets.at(-1).count], ["yours", id, true, 1]);
  const before = await sets.set(id);
  assert.equal(await sets.set(id), before, "read once");
  store.renameSet(id, "Ours");
  assert.equal((await sets.set(id)).title, "Ours");
  store.removeSet(id);
  index = await sets.index();
  assert.deepEqual([index.sets.length, await sets.set(id), loads], [3, null, ["index.json"]]);
});

test("the same position twice counts as one: the longer line stays, in the first one's place", () => {
  const long = { ...mate(1), id: "long", moves: `${mate(1).moves} h8h7` }, list = withoutDoubles([...items({ id: "a", puzzles: [mate(0), mate(1), mate(2)] }), ...items({ id: "b", puzzles: [long, { ...mate(0), id: "again" }] })]);
  assert.deepEqual(list.map((x) => x.puzzle.id), ["alpha_0000", "long", "alpha_0002"]);
  const counters = { ...mate(0), id: "counters", fen: mate(0).fen.replace("0 1", "12 34") };
  assert.equal(withoutDoubles(items({ id: "a", puzzles: [mate(0), counters] })).length, 1, "the move counters don't matter");
});

test("the same position after another last move is another puzzle", () => {
  // After 1.e4 e5 2.Bc4 it's Black's move: what he plays then is played for you, and makes the puzzle.
  const fen = "rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 2", puzzles = (...list) => list.map(([id, moves, setup]) => ({ id, fen, moves, ...(setup ? { setup } : {}) }));
  const left = (...list) => withoutDoubles(items({ id: "a", puzzles: puzzles(...list) })).map((x) => x.puzzle.id);
  assert.deepEqual(left(["nf6", "g8f6 d2d4", 1], ["nc6", "b8c6 d2d4", 1]), ["nf6", "nc6"]);
  assert.deepEqual(left(["short", "g8f6 d2d4", 1], ["nc6", "b8c6 d2d4", 1], ["long", "g8f6 d2d4 e5d4 d1e2", 1]), ["long", "nc6"], "after the same one it's the same puzzle, and the longer line stays");
  assert.deepEqual(left(["short", "g8f6"], ["long", "b8c6 d2d4 e5d4"]), ["long"], "nothing is played for you: it's one position to solve, whatever the line");
});

test("a pool of several sets", async () => {
  const { sets } = world(raws()), { items: pool, all, gone } = await sets.pool(["alpha", "beta", "alpha"]);
  assert.deepEqual([pool.length, all, gone], [7, 9, []]);
  assert.deepEqual(pool.map((x) => x.set.id), ["alpha", "alpha", "alpha", "alpha", "alpha", "beta", "beta"]);
});

test("the lines of a drill all begin in the same position, and stay apart", async () => {
  const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const drill = { ...setOf("drill", 0), kind: "drill", puzzles: [["d_1", "e2e4 c7c5"], ["d_2", "e2e4 e7e5"], ["d_3", "e2e4 c7c5"]].map(([id, moves]) => ({ id, fen: START, setup: 1, moves })) };
  const { sets } = world([drill, setOf("alpha", 2)]), { items: pool } = await sets.pool(["drill", "alpha"]);
  assert.deepEqual(pool.map((x) => x.puzzle.id), ["d_1", "d_2", "alpha_0000", "alpha_0001"]);
});

test("finding puzzles loads only the sets they're in", async () => {
  const { sets, loads } = world([...raws(), { ...setOf("gamma", 1), puzzles: [mate(0), mate(9, "gamma")] }]);
  const found = await sets.find(["beta_0004", "alpha_0001", "nowhere"]);
  assert.deepEqual([...found].map(([id, x]) => [id, x.set.id]).sort(), [["alpha_0001", "alpha"], ["beta_0004", "beta"]]);
  assert.deepEqual(loads.slice(1).sort(), ["alpha.json", "beta.json"]);
  assert.equal((await sets.find(["alpha_0000"], { prefer: ["gamma"] })).get("alpha_0000").set.id, "gamma", "where there's a choice");
  assert.equal((await sets.find([])).size, 0);
});

test("finding puzzles without a list of what's in the sets", async () => {
  const { sets, loads } = world(raws(), { withIds: false });
  assert.equal((await sets.find(["beta_0004"], { prefer: ["beta"] })).size, 1);
  assert.deepEqual(loads, ["index.json", "beta.json"]);
  assert.equal((await sets.find(["beta_0004", "nowhere"])).size, 1);
});

test("a set that can't be loaded now isn't gone", async () => {
  const w = world(raws());
  w.files.set("beta.json", new Error("offline"));
  await assert.rejects(w.sets.find(["alpha_0001", "beta_0004"]), /offline/);
  assert.equal((await w.sets.find(["alpha_0001", "beta_0004"], { strict: false })).size, 1);
});

test("how far you are in a set, and what's missed in which", async () => {
  const { sets, store, time } = world(raws()), index = await sets.index();
  store.add("alpha_0000", right);
  store.add("alpha_0001", wrong);
  store.add("beta_0004", wrong);
  store.add("gone_0001", wrong);
  assert.deepEqual(progressOf(index.sets[0], store), { count: 5, tried: 2, right: 1, missed: 1 });
  time.go(1);
  store.add("alpha_0001", right);
  assert.deepEqual(progressOf(index.sets[0], store), { count: 5, tried: 2, right: 2, missed: 0 });
  assert.equal(progressOf({ ids: null, count: 5 }, store), null);
  assert.deepEqual(missedIn(index, store), ["beta_0004"], "not the one that isn't there any more");
  assert.deepEqual(missedIn(index, store, ["alpha"]), []);
});

test("every set that's shipped can be read whole, and is what the list says", () => {
  const dir = fileURLToPath(new URL("../build/", import.meta.url)), read = (f) => JSON.parse(readFileSync(dir + f, "utf8")), index = readIndex(read("index.json"));
  assert.ok(index.sets.length);
  const files = readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "index.json");
  assert.deepEqual(files.map((f) => f.slice(0, -5)).sort(), index.sets.map((s) => s.id).sort());
  for (const info of index.sets) {
    const set = readSet(read(`${info.id}.json`));
    assert.deepEqual([set.id, set.dropped, set.puzzles.map((p) => p.id)], [info.id, 0, info.ids], info.id);
  }
});
