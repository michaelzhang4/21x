// The puzzle sets as they lie in puzzles/build: every file is in the form puzzles/SCHEMA.md promises, every puzzle in it can be
// played, and the list of the sets is up to date. After that, how the tools find puzzles (lichess.js, shape.js), choose (choose.js) and
// make them fair (fair.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Kept } from "../tools/cache.js";
import { make } from "../tools/chessbird.js";
import { choose } from "../tools/choose.js";
import { fair } from "../tools/fair.js";
import { GAMES, setOf } from "../tools/games.js";
import { usedInLessons } from "../tools/known.js";
import { readRow } from "../tools/lichess.js";
import { boardOf, pawnsApart, pawnsOf, piecesAlike, piecesOf } from "../tools/shape.js";
import { indexText, readSets } from "../tools/index.js";
import { BUILD, problemWith, setText } from "../tools/sets.js";
import { isId, unpackIds } from "../app/pack.js";
import { Position } from "../../js/rules.js";

const sets = readSets(), chapters = JSON.parse(readFileSync(new URL("../../coach/build/index.json", import.meta.url), "utf8")).chapters.map((c) => c.id);
const text = (x, most = 400) => typeof x === "string" && x.trim() === x && x.length > 0 && x.length <= most;
const words = (x) => Array.isArray(x) && x.length > 0 && x.every((w) => text(w, 40));
const link = (x) => text(x) && /^https:\/\/[\w.-]+(\/\S*)?$/.test(x);

// What a puzzle may say about itself, and how it may say it.
const FIELDS = {
  id: isId, fen: text, moves: (x) => text(x, 2000), setup: (x) => Number.isInteger(x) && x > 0, ask: (x) => Number.isInteger(x) && x > 0,
  also: words, fine: words, rating: (x) => Number.isInteger(x) && x >= 300 && x <= 3500, miss: (x) => x >= 0 && x <= 1, themes: words, from: text, url: link,
  lesson: (x) => text(x.id) && text(x.key) && ["ask", "practice", "slip"].includes(x.part), prompt: (x) => text(x, 1000), why: (x) => text(x, 4000),
  reasons: (x) => Object.keys(x).length > 0 && Object.entries(x).every(([uci, why]) => /^([a-h][1-8]){2}[qrbn]?$/.test(uci) && (why === "" || text(why, 1000))),
};

test("every set says what it is", () => {
  assert.ok(sets.length > 0);
  for (const s of sets) {
    assert.equal(s.v, 1);
    assert.ok(text(s.title, 80) && text(s.blurb, 430), `${s.id}: a title and a few sentences at most`);
    assert.ok(!/[!\u{1f300}-\u{1faff}]/u.test(s.title + s.blurb), `${s.id}: no exclamation marks or emoji`);
    assert.ok(["tactics", "moves", "drill"].includes(s.kind), `${s.id}: kind ${s.kind}`);
    assert.ok(["w", "b", ""].includes(s.side) && Number.isInteger(s.order), `${s.id}: side and order`);
    assert.ok(s.chapter === "" || chapters.includes(s.chapter), `${s.id}: there's no chapter ${s.chapter}`);
    const { name, url } = s.source, isOurs = ["lessons", "games"].includes(s.group) || s.id === "your-lines"; // (made of the app's own lessons and games)
    assert.ok(text(name) && (link(url) || (isOurs && url === undefined)), `${s.id}: where it comes from`);
    assert.ok(s.puzzles.length > 0, `${s.id} is empty`);
  }
  assert.deepEqual(sets.map((s) => s.title).filter((t, i, all) => all.indexOf(t) !== i), [], "two sets have the same title: nobody could tell them apart in a list");
});

test("every puzzle can be played, and says nothing the app doesn't know", () => {
  for (const s of sets) {
    const seen = new Set();
    for (const p of s.puzzles) {
      const where = `${s.id}, ${p.id}`;
      for (const [k, v] of Object.entries(p)) assert.ok(FIELDS[k] && FIELDS[k](v), `${where}: ${k} is ${JSON.stringify(v)}`);
      assert.equal(problemWith(p, s.side), "", where);
      assert.ok(!seen.has(p.id), `${where} is there twice`);
      seen.add(p.id);
    }
  }
});

test("the files are written the way the tools write them, a puzzle to a line", () => {
  for (const s of sets) assert.equal(readFileSync(join(BUILD, `${s.id}.json`), "utf8"), setText(s), `${s.id}: write it with writeSet (puzzles/tools/sets.js)`);
});

test("the puzzles of a game played here are what games.js makes of it", () => {
  for (const game of GAMES) assert.equal(readFileSync(join(BUILD, `${game.id}.json`), "utf8"), setText(setOf(game)), "run node puzzles/tools/games.js");
  assert.throws(() => setOf({ ...GAMES[0], moves: "1. e4 e5 2. Ke3" }), /Ke3 can't be played after e4 e5/);
});

test("a puzzle that's in two sets is the same one in both, since what you did with it is kept under its id", () => {
  const first = new Map();
  for (const s of sets) {
    for (const p of s.puzzles) {
      const same = { fen: p.fen, moves: p.moves, setup: p.setup, ask: p.ask, also: p.also }, was = first.get(p.id);
      if (was) assert.deepEqual(same, was.same, `${p.id} is another puzzle in ${s.id} than in ${was.set}`);
      else first.set(p.id, { set: s.id, same });
    }
  }
});

test("the sets of the openings have no puzzle in common, nor one the lessons use or Chessbird had", () => {
  const seen = new Map([...usedInLessons()].map((id) => [`lichess_${id}`, "the lessons"]));
  for (const s of sets.filter((x) => x.group === "openings" && x.id !== "your-lines").sort((a, b) => b.order - a.order)) {
    const isNew = s.id.startsWith("open-");
    for (const p of s.puzzles) {
      if (isNew) assert.ok(!seen.has(p.id), `${p.id} is in ${s.id} and in ${seen.get(p.id)}`);
      seen.set(p.id, s.id);
    }
  }
});

test("the list of the sets is what index.js makes of them now", () => {
  const list = readFileSync(join(BUILD, "index.json"), "utf8");
  assert.equal(list, indexText(), "run node puzzles/tools/index.js, then npm run stamp");
  const { groups, sets: listed } = JSON.parse(list);
  assert.deepEqual(listed.map((s) => s.id), sets.map((s) => s.id));
  assert.ok(listed.every((s) => groups.some((g) => g.id === s.group)));
  for (const [i, s] of listed.entries()) assert.deepEqual(unpackIds(s.ids), sets[i].puzzles.map((p) => p.id), `the ids of ${s.id}`);
});

test("all of it stays small enough to keep on a phone", () => {
  const size = readdirSync(BUILD).reduce((n, f) => n + statSync(join(BUILD, f)).size, 0);
  assert.ok(size < 3e6, `${(size / 1e6).toFixed(1)} MB`);
});

// ---------- Finding and choosing puzzles for the openings ----------

test("a line of the Lichess database is read as a puzzle", () => {
  const p = readRow("00sHx,q3k1nr/1pp1nQpp/3p4/1P2p3/4P3/B1PP1b2/B5PP/5K2 b k - 0 17,e8d7 a2e6 d7d8 f7f8,1760,80,83,72,mate mateIn2 middlegame short,https://lichess.org/yyznGmXs/black#34,Italian_Game Italian_Game_Classical_Variation,");
  assert.deepEqual([p.id, p.side, p.move, p.rating, p.deviation, p.popularity, p.plays], ["00sHx", "w", 17, 1760, 80, 83, 72]);
  assert.deepEqual([p.themes, p.tags], [["mate", "mateIn2", "middlegame", "short"], ["Italian_Game", "Italian_Game_Classical_Variation"]]);
});

test("the quick board plays a move as the rules do", () => {
  const moves = [
    ["r3k2r/pppq1ppp/2np1n2/2b1p1B1/2B1P1b1/2NP1N2/PPPQ1PPP/R3K2R w KQkq - 0 1", "e1g1 e1c1 c4f7 g5f6"], ["r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1", "e8g8 e8c8 a8a1"],
    ["4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2", "e5d6 e5e6"], ["4k3/8/8/8/3Pp3/8/8/4K3 b - d3 0 2", "e4d3 e4e3"], ["1n2k3/P7/8/8/8/8/p7/1N2K3 w - - 0 1", "a7a8q a7b8n"], ["1n2k3/P7/8/8/8/8/p7/1N2K3 b - - 0 1", "a2a1r a2b1b"],
  ];
  for (const [fen, list] of moves) {
    const pos = Position.fromFEN(fen);
    for (const uci of list.split(" ")) assert.deepEqual([...boardOf(fen, uci)], [...pos.play(pos.moveFromUci(uci)).board], `${uci} in ${fen}`);
  }
});

test("positions are alike when their pawns and pieces stand alike", () => {
  const start = boardOf("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"), e4 = boardOf("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1");
  const a3 = boardOf("rnbqkbnr/pppppppp/8/8/8/P7/1PPPPPPP/RNBQKBNR b KQkq - 0 1"), nf3 = boardOf("rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R b KQkq - 1 1");
  const apart = (a, b) => pawnsApart(pawnsOf(a), pawnsOf(b)), alike = (a, b) => piecesAlike(piecesOf(a), a, piecesOf(b), b);
  assert.deepEqual([apart(start, start), apart(start, e4), apart(start, a3), apart(e4, a3)], [0, 2, 1, 3]);
  assert.equal(alike(start, e4), 1);
  assert.ok(alike(start, nf3) < 1 && alike(start, nf3) > 0.9);
  assert.equal(alike(start, nf3), alike(nf3, start));
});

test("the best puzzles are chosen, but not too many of the same", () => {
  const pool = sets.filter((s) => ["open-qgd", "open-alapin"].includes(s.id)).flatMap((s) => s.puzzles).map((p, i) => ({ ...p, score: (i * 37) % 101, part: i % 3 ? 1 : 0 }));
  const count = 100, chosen = choose(pool, count, { shares: [0.3] }), many = (f) => Math.max(...Object.values(chosen.reduce((n, p) => { for (const k of [f(p)].flat()) n[k] = (n[k] || 0) + 1; return n; }, {})));
  assert.equal(chosen.length, count);
  assert.deepEqual(choose(pool.slice().reverse(), count, { shares: [0.3] }).map((p) => p.id), chosen.map((p) => p.id), "whatever order they come in");
  assert.ok(chosen.every((p, i) => !i || p.rating >= chosen[i - 1].rating), "easy ones first");
  assert.equal(chosen.filter((p) => p.part === 0).length, 30);
  assert.ok(many((p) => p.moves.split(" ")[1]) <= 5 && many((p) => p.themes.filter((t) => t === "fork")) <= 25);
  const mean = (list) => list.reduce((n, p) => n + p.score, 0) / list.length;
  assert.ok(mean(chosen) > mean(pool) + 10, "those that fit best");
  assert.equal(choose([pool[0], { ...pool[0], id: "again", score: 1 }], 2).length, 1, "the same position twice is one puzzle");
});

// ---------- Making them fair ----------

/** An engine that knows what it's told: { the pieces of a position: { move: winning chances } }. seen: whether it has looked at a position that deep. */
const engine = (told, seen = () => true) => ({
  analyse: async (fen, { depth, multipv, only = [] }) => {
    const pieces = fen.split(" ")[0];
    if (!told[pieces] || !seen(depth, pieces)) throw Object.assign(new Error("Not looked at yet"), { unknown: true });
    const moves = Object.entries(told[pieces]).filter(([uci]) => !only.length || only.includes(uci));
    return { lines: moves.sort((a, b) => b[1] - a[1]).slice(0, multipv).map(([uci, win]) => ({ uci, win, mate: null })) };
  },
});
const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", e5 = "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR";

test("a move that's as good counts too, and a good one does no harm", async () => {
  const told = engine({ [START.split(" ")[0]]: { e2e4: 55, d2d4: 56, g1f3: 53.5, c2c4: 51, a2a3: 47, g2g4: 30 } });
  assert.deepEqual(await fair(told, { fen: START, moves: "e2e4" }), { also: ["d2d4", "g1f3"], fine: ["c2c4"], worse: 1, win: 55 });
  // Where even the given move doesn't hold, another one isn't a solution, but it does no more harm than that one.
  const lost = engine({ [START.split(" ")[0]]: { e2e4: 44, d2d4: 43, g2g4: 30 } }), { also, fine } = await fair(lost, { fen: START, moves: "e2e4" });
  assert.deepEqual([also, fine], [[], ["d2d4"]]);
});

test("a puzzle whose own answer is plainly bad is found out", async () => {
  const told = engine({ [START.split(" ")[0]]: { e2e4: 55, d2d4: 54, g2g4: 30 } }), { bad, better, worse } = await fair(told, { fen: START, moves: "g2g4" });
  assert.deepEqual([bad, better, worse], [true, "e2e4", 25]);
});

test("a line is asked as far as there's one good move, and to the end when that's mate", async () => {
  const first = { [START.split(" ")[0]]: { e2e4: 60, d2d4: 40 } }, puzzle = { fen: START, moves: "e2e4 e7e5 g1f3" };
  assert.equal((await fair(engine({ ...first, [e5]: { g1f3: 60, b1c3: 57 } }), puzzle)).ask, 1);
  assert.equal((await fair(engine({ ...first, [e5]: { g1f3: 60, b1c3: 50 } }), puzzle)).ask, undefined);
  const mate = { fen: START, moves: "f2f3 e7e5 g2g4 d8h4", setup: 1 }, f3 = "rnbqkbnr/pppppppp/8/8/8/5P2/PPPPP1PP/RNBQKBNR";
  assert.equal((await fair(engine({ [f3]: { e7e5: 60 } }), mate)).ask, undefined); // (the engine isn't even asked about the last move)
});

test("what has been found so far is used for what it's worth, and what's missing is named", async () => {
  const told = { [START.split(" ")[0]]: { e2e4: 55, d2d4: 56, c2c4: 51, g2g4: 30 }, [e5]: { g1f3: 60, b1c3: 57 } };
  const puzzle = { fen: START, moves: "e2e4 e7e5 g1f3" }, soFar = (seen, p = puzzle) => fair(engine(told, seen), p, { soFar: true });
  const all = { also: ["d2d4"], fine: ["c2c4"], ask: 1, worse: 1, win: 55 };
  assert.deepEqual(await soFar(() => true), all, "nothing is missing: the same as ever");
  assert.deepEqual(await soFar((depth) => depth <= 16), { ...all, open: ["closer"] }, "the first look counts until there's a closer one");
  assert.deepEqual(await soFar((depth) => depth >= 16), { also: ["d2d4"], fine: ["c2c4"], worse: 1, win: 55, open: ["line"] }, "the whole line is asked until it's judged");
  assert.deepEqual(await soFar((depth) => depth < 16), { also: [], fine: [], open: ["first"] });
  // It takes the closest look to leave a puzzle out.
  const bad = { fen: START, moves: "g2g4" }, { also, bad: isBad, open } = await soFar((depth) => depth <= 18, bad);
  assert.deepEqual([also, isBad, open], [["d2d4", "e2e4", "c2c4"], undefined, ["closer"]]);
  assert.equal((await soFar(() => true, bad)).bad, true);
  await assert.rejects(fair(engine(told, (depth) => depth <= 16), puzzle), /Not looked at yet/, "without soFar nothing may be missing");
  await assert.rejects(fair({ analyse: async () => { throw new Error("Stockfish stopped"); } }, puzzle, { soFar: true }), /Stockfish stopped/, "an engine that fails isn't one that hasn't looked yet");
});

test("a set can be made from what has been found so far, and that writes nothing but the set", async () => {
  const dir = mkdtempSync(join(tmpdir(), "puzzles-")), file = join(dir, "book.json"), open = `${e5} w KQkq - 0 2`, closed = "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2";
  const ours = { id: "book", group: "woodpecker", order: 1, kind: "tactics", title: "A book", blurb: "For this test.", source: { name: "Nowhere" }, about: () => ({}), unfair: true };
  const theirs = (...list) => ({ puzzles: list.map(([id, fen, moves]) => ({ id, fen, moves: moves.split(" "), solverColor: "w" })) });
  // The start is looked at closely, the position after 1.e4 e5 once, and the one after 1.d4 d5 not at all.
  const told = engine({ [START.split(" ")[0]]: { e2e4: 55, d2d4: 56, g2g4: 30 }, [e5]: { g1f3: 60, b1c3: 59, d2d4: 57, a2a3: 40 } }, (depth, pieces) => pieces !== e5 || depth <= 16);
  try {
    const { isOff, said } = await make(ours, theirs(["one", START, "e2e4 e7e5 g1f3"], ["two", open, "g1f3 b8c6 f1b5"], ["three", closed, "c2c4 e7e6 b1c3"]), told, { soFar: true, dir });
    assert.equal(isOff, false);
    assert.deepEqual(JSON.parse(readFileSync(file, "utf8")).puzzles, [
      { id: "one", fen: START, moves: "e2e4 e7e5 g1f3", ask: 1, also: ["d2d4"] },
      { id: "two", fen: open, moves: "g1f3 b8c6 f1b5", also: ["b1c3"], fine: ["d2d4"] },
      { id: "three", fen: closed, moves: "c2c4 e7e6 b1c3" },
    ]);
    assert.match(said.at(-1), /so far, of 3: .* for good in 1, for now in 1, not yet in 1; .* to the end in 1$/);
    // What's plainly bad goes, but when that's too much of a set, the file stays as it is.
    const was = readFileSync(file, "utf8"), off = await make(ours, theirs(["one", START, "g2g4"]), told, { soFar: true, dir });
    assert.deepEqual([off.isOff, readFileSync(file, "utf8")], [true, was]);
    assert.match(off.said.join("\n"), /1 left out: too many, so NOT WRITTEN\n {2}one: its move g4 is 26 points worse than d4/);
    // Another run is writing to what's kept: whoever only reads it leaves it alone, and a new result starts a line of its own.
    const torn = '{"at":"a","n":1}\n{"at":"b","n', at = join(dir, "kept.jsonl");
    writeFileSync(at, torn);
    const kept = new Kept("kept", dir);
    assert.deepEqual([kept.get("a"), kept.has("b"), readFileSync(at, "utf8")], [{ n: 1 }, false, torn]);
    for (const n of [3, 4]) kept.keep(`c${n}`, { n });
    assert.equal(readFileSync(at, "utf8"), `${torn}\n{"at":"c3","n":3}\n{"at":"c4","n":4}\n`);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
