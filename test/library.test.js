// The opening library: the logic in js/library.js on a small made-up tree, and the real library
// file (library/hyperdragon.json) checked move by move.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Position, gameResult } from "../js/rules.js";
import {
  LIBRARY_URL, readLibrary, nodeAt, choicesAt, parentBranch, formatLine, bookAnalysis, parseEval,
  gameKey, recordTest, recordTraining, isLearned, isDue, nextNew, dueGames, addDays, REVIEW_DAYS,
  allGames, searchGames, lineEnd, moveWords, positionIndex, studyMoves,
} from "../js/library.js";

// 1.e4 (60%) c5 and then 2.Nf3 (70%) g6 or 2.c3 (20%) g6; or 1.d4 (40%) d5. Three games.
const tiny = {
  name: "Tiny", side: "b", branch: 2, games: 3,
  tree: { c: [
    { m: "e2e4", p: 0.6, c: [{ m: "c7c5", e: 30, best: "e7e5", be: 20, c: [
      { m: "g1f3", p: 0.7, c: [{ m: "g7g6", e: 37, c: [{ m: "d2d4", p: 0.6, end: { result: "*", reason: "end of the line", id: "00" } }] }] },
      { m: "c2c3", p: 0.2, c: [{ m: "g7g6", e: "#-9", end: { result: "*", reason: "end of the line", id: "01" } }] },
    ] }] },
    { m: "d2d4", p: 0.4, c: [{ m: "d7d5", e: 24, end: { result: "*", reason: "end of the line", id: "10" } }] },
  ] },
};

test("games are numbered from the most likely", () => {
  const lib = readLibrary(tiny);
  assert.deepEqual(lib.games.map((g) => [g.no, g.id, Math.round(g.weight * 100)]), [[1, "00", 42], [2, "10", 40], [3, "01", 12]]);
  assert.deepEqual(lib.games[0].moves, ["e2e4", "c7c5", "g1f3", "g7g6", "d2d4"]);
  assert.equal(lib.games[0].key, "g");      // trailing zeros dropped: the same game if the library grows
  assert.equal(gameKey("0120"), "g012");
});

test("browsing goes from branch point to branch point", () => {
  const lib = readLibrary(tiny);
  const top = choicesAt(lib, []);
  assert.deepEqual(top.map((c) => [c.moves.join(" "), c.p, c.games.length, c.end]), [["e2e4 c7c5", 0.6, 2, false], ["d2d4 d7d5", 0.4, 1, true]]);
  const next = choicesAt(lib, top[0].to);
  assert.deepEqual(next.map((c) => [c.moves.join(" "), c.games.map((g) => g.no), c.end]), [["g1f3 g7g6 d2d4", [1], true], ["c2c3 g7g6", [3], true]]);
  assert.deepEqual(parentBranch(lib, top[0].to), []);
  assert.equal(nodeAt(lib, ["e2e4", "e7e5"]), null);
});

test("lines read as numbered moves", () => {
  const moves = ["e2e4", "c7c5", "g1f3", "g7g6", "d2d4", "c5d4"];
  assert.equal(formatLine(moves), "1.e4 c5 2.Nf3 g6 3.d4 cxd4");
  assert.equal(formatLine(moves, 3), "2...g6 3.d4 cxd4");
  assert.equal(formatLine(moves, 2, 4), "2.Nf3 g6");
});

test("the library's Stockfish results, for analysis", () => {
  const lib = readLibrary(tiny);
  // Black to move after 1.e4: the set-up move c5 was played, Stockfish preferred e5.
  assert.deepEqual(bookAnalysis(lib, ["e2e4"]), { best: "e7e5", score: { cp: 20 } });
  // White to move after 1...c5: that move's evaluation.
  assert.deepEqual(bookAnalysis(lib, ["e2e4", "c7c5"]), { score: { cp: 30 } });
  assert.deepEqual(bookAnalysis(lib, ["e2e4", "c7c5", "c2c3"]), { best: "g7g6", score: { mate: -9 } });
  assert.equal(bookAnalysis(lib, []), null);
  assert.equal(bookAnalysis(lib, ["a2a3"]), null);
  assert.deepEqual(parseEval("#4"), { mate: 4 });
});

test("reviews: each pass waits longer, a slip brings the game back tomorrow", () => {
  const day = "2026-12-30";
  let e = recordTraining(undefined, day);
  assert.equal(e.trained, 1);
  assert.ok(!isLearned(e));
  e = recordTest(e, false, day);
  assert.ok(!isLearned(e) && !e.due);
  e = recordTest(e, true, day);
  assert.ok(isLearned(e));
  assert.equal(e.learned, day);
  assert.equal(e.due, addDays(day, REVIEW_DAYS[0]));
  assert.equal(e.due, "2026-12-31");
  e = recordTest(e, true, "2026-12-31");
  assert.equal(e.due, "2027-01-03"); // 3 days, across the new year
  assert.ok(!isDue(e, "2027-01-02") && isDue(e, "2027-01-03"));
  e = recordTest(e, false, "2027-01-03");
  assert.equal(e.streak, 0);
  assert.equal(e.due, "2027-01-04");
  assert.ok(isLearned(e)); // still learned, just due again
});

test("what to learn and review next", () => {
  const games = readLibrary(tiny).games;
  const progress = {};
  assert.equal(nextNew(games, progress, "b").no, 1);
  progress["b:g"] = recordTest(undefined, true, "2026-12-01");
  progress["b:g1"] = recordTest(undefined, true, "2026-12-05");
  assert.equal(nextNew(games, progress, "b").no, 3);
  assert.equal(nextNew(games, progress, "w").no, 1); // each side has its own progress
  assert.deepEqual(dueGames(games, progress, "b", "2026-12-02").map((g) => g.no), [1]);
  assert.deepEqual(dueGames(games, progress, "b", "2026-12-10").map((g) => g.no), [1, 2]);
});

test("your games: names, changed library games, your own games first", () => {
  const lib = readLibrary(tiny);
  const lines = {
    g: { name: "Main line" },                                            // renamed
    g01: { moves: ["e2e4", "c7c5", "c2c3", "d7d5"], updated: "x" },      // changed
    cb: { name: "Later", moves: ["d2d4", "g8f6"], created: "2026-12-21" },
    ca: { name: "Mine", moves: ["c2c4", "c7c5"], created: "2026-12-20" },
  };
  const games = allGames(lib, lines);
  assert.deepEqual(games.map((g) => [g.key, g.no, g.name, g.custom, g.edited]), [
    ["ca", null, "Mine", true, false], ["cb", null, "Later", true, false],
    ["g", 1, "Main line", false, false], ["g1", 2, "Game #2", false, false], ["g01", 3, "Game #3", false, true],
  ]);
  const changed = games.find((g) => g.key === "g01");
  assert.deepEqual(changed.moves, ["e2e4", "c7c5", "c2c3", "d7d5"]);
  assert.deepEqual(changed.original, ["e2e4", "c7c5", "c2c3", "g7g6"]);
  assert.equal(changed.end, null);
  assert.equal(nextNew(games, {}, "b").key, "ca"); // your own games are learned first
  assert.deepEqual(allGames(null, lines).map((g) => g.key), ["ca", "cb"]); // before the library loads
});

test("search: every word, in the name, the number or the moves", () => {
  const games = allGames(readLibrary(tiny), { g: { name: "Open Sicilian" }, ca: { name: "London idea", moves: ["d2d4", "d7d5", "c1f4"], created: "1" } });
  const keys = (q) => searchGames(games, q).map((g) => g.key);
  assert.deepEqual(keys(""), games.map((g) => g.key));
  assert.deepEqual(keys("sicilian"), ["g"]);
  assert.deepEqual(keys("#2"), ["g1"]);
  assert.deepEqual(keys("#20"), []);             // a number is that game, not #2's neighbours
  assert.deepEqual(keys("Bf4"), ["ca"]);
  assert.deepEqual(keys("f4"), []);              // the pawn move, not Bf4
  assert.deepEqual(keys("c5 nf3"), ["g"]);       // moves, any case, every word
  assert.deepEqual(keys("nf"), ["g"]);           // the start of a move
  assert.deepEqual(keys("2.c3"), ["g01"]);
  assert.deepEqual(keys("1...d5 2.bf4+"), ["ca"]);
  assert.deepEqual(keys("c5 london"), []);
  assert.deepEqual(moveWords(["e2e4", "c7c5"]), ["e4", "1.e4", "c5", "1...c5"]);
});

test("positions in the games, whatever the move order", () => {
  const games = allGames(readLibrary(tiny), { ca: { name: "Mine", moves: ["g1f3", "c7c5", "e2e4", "g7g6"], created: "1" } });
  const index = positionIndex(games);
  const at = (moves) => {
    let pos = Position.start();
    for (const u of moves) pos = pos.play(pos.moveFromUci(u));
    return studyMoves(index, pos);
  };
  // 1.e4 c5: in the three library games that start so (not 1.d4, not "Mine" yet).
  const sicilian = at(["e2e4", "c7c5"]);
  assert.deepEqual(sicilian.hits.map((h) => h.game.key), ["g", "g01"]);
  assert.deepEqual(sicilian.next.map((n) => [n.uci, n.count]), [["g1f3", 1], ["c2c3", 1]]);
  // 1.e4 c5 2.Nf3 g6 and 1.Nf3 c5 2.e4 g6 are the same position.
  const same = at(["e2e4", "c7c5", "g1f3", "g7g6"]);
  assert.deepEqual(same.hits.map((h) => [h.game.key, h.ply]), [["ca", 4], ["g", 4]]);
  assert.deepEqual(same.next.map((n) => n.uci), ["d2d4"]); // "Mine" ends there
  assert.deepEqual(at(["a2a3"]).hits, []);
  assert.equal(at([]).hits.length, games.length); // the start is in every game
});

test("how a line ends", () => {
  assert.equal(lineEnd(["e2e4", "e7e5"]), null);
  assert.deepEqual(lineEnd(["f2f3", "e7e5", "g2g4", "d8h4"]), { result: "0-1", reason: "checkmate" });
  assert.equal(lineEnd(["e2e4", "e2e4"]), null); // not legal: not an ending
});

// ---------- The real library ----------

const data = JSON.parse(readFileSync(new URL("../" + LIBRARY_URL, import.meta.url), "utf8"));
const lib = readLibrary(data);

test("library file: complete, numbered, one Black reply everywhere", () => {
  assert.equal(lib.games.length, data.games);
  assert.ok(lib.games.length > 0);
  assert.equal(new Set(lib.games.map((g) => g.key)).size, lib.games.length, "game keys are unique");
  const walk = (node, ply) => {
    const kids = node.c || [];
    if (!kids.length) assert.ok(node.end, "every leaf ends a game");
    if (ply % 2 === 1) assert.ok(kids.length <= 1, "Black always has one move: the game is fixed for you");
    else assert.ok(kids.length <= 3, "White has at most Maia's top 3");
    for (const [i, c] of kids.entries()) {
      if (ply % 2 === 0) {
        assert.ok(c.p > 0 && c.p <= 1, `White move ${c.m} has Maia's probability`);
        if (i > 0) assert.ok(c.p >= (data.minP || 0), `White's alternative ${c.m} isn't too rare (${c.p})`);
      } else {
        assert.ok(parseEval(c.e), `Black move ${c.m} has Stockfish's evaluation`);
      }
      walk(c, ply + 1);
    }
  };
  walk(data.tree, 0);
});

test("library file: every game is legal and ends as it says", () => {
  for (const g of lib.games) {
    const positions = [Position.start()];
    for (const uci of g.moves) {
      const pos = positions[positions.length - 1];
      const m = pos.moveFromUci(uci);
      assert.ok(m, `game #${g.no}: ${uci} is legal`);
      positions.push(pos.play(m));
    }
    const end = gameResult(positions);
    if (g.end.result === "*") assert.equal(end, null, `game #${g.no} stops before the end`);
    else assert.deepEqual(end, g.end, `game #${g.no} ends as recorded`);
  }
});

test("library file: the set-up (...c5, ...g6, ...Bg7) against all but 1.d4 and 1.b4", () => {
  for (const g of lib.games) {
    const node = (ply) => nodeAt(lib, g.moves.slice(0, ply + 1));
    const setupFirst = !["d2d4", "b2b4"].includes(g.moves[0]);
    for (let ply = 1; ply < g.moves.length; ply += 2) {
      const n = node(ply);
      // Weighed against Stockfish's best: played within 0.3 pawns of it, else noted and skipped.
      if (n.best) assert.ok(setupFirst && ["c7c5", "g7g6", "f8g7"].includes(n.m), `game #${g.no}: ${n.m} is a set-up move`);
      if (n.setup) assert.ok(setupFirst && n.se !== undefined, `game #${g.no}: ${n.setup} noted with its evaluation`);
    }
    if (!setupFirst) continue;
    assert.equal(g.moves[1], "c7c5", `game #${g.no}: 1...c5`);
    // ...g6 comes early, unless Stockfish ruled it out (the library says so where it did).
    const blackEarly = [1, 3, 5, 7, 9, 11, 13, 15].filter((p) => p < g.moves.length);
    assert.ok(g.moves.slice(0, 16).includes("g7g6") || blackEarly.some((p) => node(p).setup === "g7g6"), `game #${g.no}: ...g6, or why not`);
  }
});
