// The attacking openings: the tool that makes them (tools/build-attack.js) on a small made-up study, how the trainer keeps them apart
// from the library that was there first (js/library.js), and the file itself (library/attack.json), move by move.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { attackLibrary } from "../tools/build-attack.js";
import { IDEAS, MORE } from "../tools/attack-words.js";
import { MOVES } from "../puzzles/tools/attack-words.js";
import { Position, WHITE } from "../js/rules.js";
import {
  ATTACK_URL, readLibrary, readAttack, allGames, partOf, openingOf, notesOn, nextNew, dueGames, recordTest, recordTraining, searchGames,
  choicesAt, branchFrom, parentBranch, backupOf, readBackup, restoreInto, formatLine, realWords,
} from "../js/library.js";

// ---------- a made-up study ----------

const mine = (san, uci, up, once, learn, replies = [], more = {}) => ({ san, uci, "comes up": up, "at once": once, "to learn": learn, "maia only": false, replies, ...more });
const his = (san, uci, odds, then, more = {}) => ({ san, uci, odds, then, ...more });

// As White 1.e4, and then:
//   1...c5 2.b4, 2...cxb4 3.Bb2 (forecast only), and after 3...e5, which nearly everybody plays, 4.Bxe5, though that's beyond the first five
//   1...d6 2.d4 e6 3.Nf3, and 1...e6 2.d4 d6: the same position, by a rarer way
//   1...g6 2.h4: beyond the first five
// As Black: 1.d4 e5 2.dxe5 Nc6, and 1.e4 e5 2.Nf3 d5.
const knight = () => mine("Nf3", "g1f3", 7, 0.2, 5);
const study = () => ({
  draft: true,
  sets: [{
    side: "w",
    numbers: { 5: { "gain on average": [1.5, 0.2] }, 50: { "gain on average": [2, 0.3] }, 100: null },
    openings: [
      { name: null, moves: ["e2e4", "d7d6", "d2d4"], "comes up": 10.04, brings: 0.26 },
      { name: "Sicilian: Wing Gambit, with the bishop", moves: ["e2e4", "c7c5", "b2b4"], "comes up": 40, brings: 3.26, error: 0.51,
        "real games": { "all who played it": [3119, -0.5, 0.4], "who then kept to the set for one move or more": [28, 7.4, 4.8] } },
    ],
    tree: mine("e4", "e2e4", 100, 0, null, [
      his("c5", "c7c5", 40, mine("b4", "b2b4", 40, 2, 1, [
        his("cxb4", "c5b4", 70, mine("Bb2", "c1b2", 28, 1, 4, [
          his("e5", "e7e5", 80, mine("Bxe5", "b2e5", 22, 0.5, 60)),
          his("e6", "e7e6", 15, mine("a3", "a2a3", 4, 0.5, 70)),
        ], { "maia only": true })),
        his("d6", "d7d6", 8, mine("bxc5", "b4c5", 3, 9, 2), { blind: true }),
        his("a6", "a7a6", 2, null),
      ])),
      his("e6", "e7e6", 20, mine("d4", "d2d4", 20, 0.1, 2, [his("d6", "d7d6", 10, knight())])),
      his("d6", "d7d6", 10, mine("d4", "d2d4", 10, 0.1, 3, [his("e6", "e7e6", 50, knight())])),
      his("g6", "g7g6", 5, mine("h4", "h2h4", 5, 0.1, 61)),
    ]),
  }, {
    side: "b", numbers: null,
    openings: [{ name: "Englund Gambit", moves: ["d2d4", "e7e5"], "comes up": 45, brings: 2, error: 0.4 }],
    tree: { replies: [
      his("e4", "e2e4", 50, mine("e5", "e7e5", 50, 0, null, [his("Nf3", "g1f3", 60, mine("d5", "d7d5", 30, 2, 3))])),
      his("d4", "d2d4", 45, mine("e5", "e7e5", 45, 3, 1, [his("dxe5", "d4e5", 60, mine("Nc6", "b8c6", 27, 1, 2))])),
      his("c4", "c2c4", 5, null),
    ] },
  }],
});
const words = [
  ["1.e4 d6 2.d4 e6 3.Nf3", "The knight comes out."],
  ["1.e4 c5 2.b4", "A pawn for the middle."],
];
const ideas = [{ moves: "1.e4 c5 2.b4", idea: "Lure the c-pawn away.", prompt: "Not for here." }];
const make = (s = study()) => attackLibrary(s, { positions: 5, words, ideas, made: "2026-12-25" });
const lines = (lib) => lib.games.map((g) => `${g.title}: ${formatLine(g.moves)}`);

test("a line for each way he's likely to go, the ones that bring most first", () => {
  const { library, said } = make(), { w, b } = readAttack(library);
  assert.deepEqual(lines(w), [
    "Wing Gambit #1: 1.e4 c5 2.b4 cxb4 3.Bb2 e5 4.Bxe5", // 4.Bxe5 because nearly everybody answers 3...e5
    "1.e4 e6 #2: 1.e4 e6 2.d4 d6 3.Nf3",
    "1.e4 d6 2.d4 #3: 1.e4 d6 2.d4 e6 3.Nf3",
  ].map((x) => x.replace("1.e4 d6 2.d4 #3", w.games[2].title)));
  assert.deepEqual(lines(b), ["Englund Gambit #1: 1.d4 e5 2.dxe5 Nc6", "1.e4 e5 #2: 1.e4 e5 2.Nf3 d5"]); // 1...e5 goes without saying, but it's on the way
  assert.deepEqual([w.side, w.draft, w.made, w.measured, b.measured], ["w", true, "2026-12-25", [1.5, 0.2], null]);
  assert.match(said.join("\n"), /draft[\s\S]*White: 3 lines, 7 positions[\s\S]*Black: 2 lines, 4 positions/);
});

test("where two ways meet, the rarer one ends in the position they share", () => {
  const { w } = readAttack(make().library), by = (moves) => w.games.find((g) => formatLine(g.moves) === moves);
  const rare = by("1.e4 e6 2.d4 d6 3.Nf3"), usual = by("1.e4 d6 2.d4 e6 3.Nf3"); // 2 in 100 games go one way, 5 the other
  assert.equal(rare.joins, usual.key);
  assert.equal(usual.joins, undefined);
});

test("odds, words, and what rests on Maia's word alone", () => {
  const { w } = readAttack(make().library), notes = (text) => notesOn(w, w.games.find((g) => formatLine(g.moves) === text).moves);
  const wing = notes("1.e4 c5 2.b4 cxb4 3.Bb2 e5 4.Bxe5");
  assert.deepEqual(wing.map((n) => n.p), [undefined, 0.4, undefined, 0.7, undefined, 0.8, undefined]);
  assert.equal(wing[2].why, "A pawn for the middle.");
  assert.equal(wing[6].why, "It takes Black's pawn, and nothing can take back."); // nobody has written about it, so it says what can be counted
  assert.deepEqual(wing.map((n) => n.forecast), [false, false, false, false, true, false, false]);
  // The words belong to the position: they're there by the other way too.
  assert.equal(notes("1.e4 e6 2.d4 d6 3.Nf3")[4].why, "The knight comes out.");
  assert.equal(notesOn(w, ["e2e4", "c7c5", "g1f3", "d7d6"]).length, 2, "as far as the tree goes");
  assert.deepEqual(notesOn(null, ["e2e4"]), []);
});

test("the trainer's own words are short, and for moves that can be played", () => {
  attackLibrary(study()); // (it stops at a move that can't be played, in these words and in the puzzles')
  for (const [text, most] of [...MORE.map(([, w]) => [w, 200]), ...IDEAS.map((o) => [o.idea, 160])]) {
    assert.ok(text.length <= most && /^[A-Z][^<>*_!]*\.$/.test(text), text); // (as much as there's room for under the board)
  }
  const twice = attackLibrary(study(), { positions: 5, ideas, words: [["1.e4", "One."], ["1.e4", "Another."]] }).library;
  assert.equal(notesOn(readAttack(twice).w, ["e2e4"])[0].why, "Another.", "where there are two, the later one, so the puzzles' words count before these");
});

test("an opening says how often it comes up and what it brings", () => {
  const { w } = readAttack(make().library);
  assert.deepEqual(w.openings, [
    { name: "Sicilian: Wing Gambit, with the bishop", moves: ["e2e4", "c7c5", "b2b4"], often: 40, brings: 3.3, error: 0.5, guess: 0.23, idea: "Lure the c-pawn away.", real: { all: [3119, -0.5, 0.4], kept: [28, 7.4, 4.8] } },
    { name: "1.e4 d6 2.d4", moves: ["e2e4", "d7d6", "d2d4"], often: 10, brings: 0.3, error: null, guess: 0, idea: "" },
  ]);
  assert.equal(openingOf(w, ["e2e4", "c7c5", "b2b4", "e7e5"]).idea, "Lure the c-pawn away.");
  assert.equal(openingOf(w, ["e2e4", "c7c5"]), null);
  assert.deepEqual(w.games.map((g) => g.opening && g.opening.name), ["Sicilian: Wing Gambit, with the bishop", null, "1.e4 d6 2.d4"]);
});

test("what real games say of an opening, and no more than they say: a loss as plainly as a gain", () => {
  const say = (all, kept) => realWords({ moves: ["e2e4", "c7c6", "b1c3"], real: { all, kept } }), then = (kept) => say([3000, 0.1, 0.5], kept).replace(/^.*?\)\. /, "");
  assert.equal(say([7725, -0.3, 0.3], [147, -3, 1.9]), "By itself 2.Nc3 brought no clear gain in 7,725 real games (−0.3 ± 0.3 points per 100). " +
    "Those who then played at least one more move as here, and no other, got −3.0 ± 1.9, in 147 games: no clear gain.");
  assert.match(say([1076, 1.8, 0.8], null), /^By itself 2\.Nc3 brought a clear gain in 1,076 real games \(\+1\.8 ± 0\.8 points per 100\)\. None of them went on with at least one more move as here, and no other\.$/);
  assert.match(say([900, -2, 0.5], null), /^By itself 2\.Nc3 brought a clear loss in 900 real games \(−2\.0 ± 0\.5 points per 100\)\. /);
  assert.match(then([178, 6.3, 1.7]), /got \+6\.3 ± 1\.7, in 178 games: a clear gain\.$/);
  assert.match(then([120, -6, 2]), /got −6\.0 ± 2\.0, in 120 games: a clear loss\.$/);
  assert.match(then([62, 1.7, 3.1]), /in 62 games: no clear gain\.$/);
  assert.match(then([28, 21.6, 7]), /got \+21\.6 ± 7\.0, in 28 games: too few to be sure\.$/, "however high the figure is");
  assert.equal(then([2, -23.9, 16]), "Only 2 of them went on with at least one more move as here, and no other.");
  assert.equal(say([18, 2.6, 5.4], null), "There are hardly any real games to go by (18).");
  assert.deepEqual([realWords({ moves: ["d2d4", "e7e5"] }), say(null, null)], ["", ""]);
  assert.match(realWords({ moves: ["d2d4", "e7e5"], real: { all: [500, 1, 1], kept: null } }), /^By itself 1\.\.\.e5 brought/);
});

test("a line keeps its key when the study's figures change, so its progress isn't lost", () => {
  const before = make().library, s = study();
  assert.deepEqual(make().library, before);
  s.sets[0].tree.replies.reverse();
  s.sets[0].tree.replies[0].then["to learn"] = 5; // 1...g6 is among the first five now, and 3.Nf3 no longer
  for (const i of [1, 2]) s.sets[0].tree.replies[i].then.replies[0].then["to learn"] = 61;
  s.sets[0].tree.replies[3].then["at once"] = 0;
  const [a, b] = [readAttack(before).w, readAttack(make(s).library).w], key = (lib, start) => lib.games.find((g) => formatLine(g.moves).startsWith(start)).key;
  assert.equal(key(b, "1.e4 c5"), key(a, "1.e4 c5"));
  assert.notEqual(key(b, "1.e4 e6"), key(a, "1.e4 e6"), "a line with other moves is another line");
  assert.ok(b.games.some((g) => formatLine(g.moves) === "1.e4 g6 2.h4"));
});

test("the tool stops at moves that can't be right", () => {
  const illegal = study(), two = study();
  illegal.sets[0].tree.replies[0].then.uci = "b2b5";
  assert.throws(() => make(illegal), /b2b5 can't be played after 1\.e4 c5/);
  two.sets[0].tree.replies[1].then.replies[0].then.uci = "g1e2";
  assert.throws(() => make(two), /Two moves for one position/);
  const old = study(); // (one from before the figure was in it: that nobody has counted mustn't read as if nobody had played on)
  delete old.sets[0].openings[1]["real games"]["who then kept to the set for one move or more"];
  assert.throws(() => make(old), /doesn't say what those got in real games who went on like it for one move or more: Sicilian/);
});

// ---------- in the trainer ----------

const old = { name: "Old", side: "b", branch: 1, tree: { c: [{ m: "e2e4", p: 1, c: [{ m: "c7c5", c: [{ m: "g1f3", p: 1, end: { id: "0", result: "*", reason: "end of the line" } }] }] }] } };
const parts = () => ({ "": readLibrary(old), ...readAttack(make().library) });

test("each part has lines of its own, and nothing is offered from another", () => {
  const libs = parts(), progress = {};
  const own = {
    cold: { name: "From before", moves: ["e2e4", "c7c5"], created: "1" },
    cw: { name: "White's", moves: ["e2e4", "e7e5"], created: "2", attack: "w" },
    cb: { name: "Black's", moves: ["d2d4", "e7e5"], created: "3", attack: "b" },
  };
  const games = (part) => allGames(libs[part], own, part), side = (part) => part || "b"; // (the old part played as Black, as the attacking ones for Black)
  assert.deepEqual(games("").map((g) => g.name), ["From before", "Game #1"]);
  assert.deepEqual(games("w").map((g) => g.name), ["White's", ...libs.w.games.map((g) => g.title)]);
  assert.deepEqual(games("b").map((g) => g.name), ["Black's", "Englund Gambit #1", "1.e4 e5 #2"]);
  for (const part of ["", "w", "b"]) {
    const all = games(part);
    assert.ok(all.every((g) => g.part === part && partOf(`${side(part)}:${g.key}`, own) === part));
    for (const g of all) { // learn them all: always one of this part, until there's none left
      assert.equal(nextNew(all, progress, side(part)).key, g.key);
      progress[`${side(part)}:${g.key}`] = recordTest(recordTraining(undefined, "2026-12-20"), true, "2026-12-20");
    }
    assert.equal(nextNew(all, progress, side(part)), null);
    assert.deepEqual(dueGames(all, progress, side(part), "2026-12-21").map((g) => g.key), all.map((g) => g.key));
  }
  assert.equal(Object.keys(progress).length, 2 + 4 + 3, "each under a key of its own");
});

test("your names and changes work on the new lines as on the old ones", () => {
  const { b } = parts(), key = b.games[0].key;
  const [g] = allGames(b, { [key]: { name: "The Englund", moves: ["d2d4", "e7e5", "d4d5"] } }, "b");
  assert.deepEqual([g.name, g.title, g.edited, g.no, g.moves.length, g.original.length], ["The Englund", "Englund Gambit #1", true, 1, 3, 4]);
});

test("search finds a line by its number, its opening and its moves", () => {
  const { w } = parts(), all = allGames(w, {}, "w"), found = (q) => searchGames(all, q).map((g) => g.no);
  assert.deepEqual([found("#2"), found("sicilian"), found("wing"), found("Bb2")], [[2], [1], [1], [1]]);
});

test("browsing: his choices, with your answers", () => {
  const { w } = parts(), top = choicesAt(w, branchFrom(w, []));
  assert.deepEqual(top.map((c) => [formatLine(c.to, 1), c.p, c.end]), [["1...c5 2.b4 cxb4 3.Bb2 e5 4.Bxe5", 0.4, true], ["1...e6 2.d4 d6 3.Nf3", 0.2, true], ["1...d6 2.d4 e6 3.Nf3", 0.1, true]]);
  assert.deepEqual(parentBranch(w, top[0].to), ["e2e4"]);
});

test("a backup has the progress of all parts, and one from before still goes in", () => {
  const store = { lines: { cw: { name: "White's", moves: ["e2e4"], attack: "w" } }, progress: { "w:a1b2c3d4": { passed: 1 }, "b:g": { passed: 1 } } };
  const file = JSON.stringify(backupOf(store, "2026-12-25T12:00:00.000Z"));
  assert.deepEqual(JSON.parse(file), { app: "maia-offline", kind: "trainer-backup", version: 1, exported: "2026-12-25T12:00:00.000Z", ...store });
  const empty = { lines: {}, progress: {} };
  restoreInto(empty, readBackup(file));
  assert.deepEqual(empty, store);
  // As the app wrote them until now.
  const before = '{"app":"maia-offline","kind":"trainer-backup","version":1,"exported":"2026-12-02T10:00:00.000Z","lines":{"c1":{"name":"Mine","moves":["d2d4"]},"g0":{"name":"A name"}},"progress":{"b:g":{"passed":4},"b:c1":{"passed":2}}}';
  restoreInto(store, readBackup(before));
  assert.deepEqual(store.progress, { "w:a1b2c3d4": { passed: 1 }, "b:g": { passed: 4 }, "b:c1": { passed: 2 } });
  assert.deepEqual(Object.keys(store.lines), ["cw", "c1", "g0"]);
  assert.equal(partOf("b:c1", store.lines), "");
  for (const bad of ["", "[]", "{}", '{"kind":"trainer-backup","lines":{}}', '{"kind":"other","lines":{},"progress":{}}']) assert.equal(readBackup(bad), null, bad);
});

// ---------- the file ----------

const file = JSON.parse(readFileSync(new URL(`../${ATTACK_URL}`, import.meta.url), "utf8"));

for (const [side, lib] of Object.entries(readAttack(file))) {
  const name = side === "w" ? "White" : "Black", first = side === "w" ? 0 : 1; // (first: the ply of your first move)
  const written = new Set([...MORE, ...MOVES].map(([, w]) => w));

  test(`${name}'s lines: every move can be played, and each position has one move of yours`, () => {
    const moveIn = new Map();
    const visit = (node, pos, ply) => {
      const kids = node.c || [];
      if (ply % 2 === first) assert.ok(kids.length <= 1);
      else assert.ok(kids.length || node.end, "a line doesn't stop at a move of his");
      if (ply % 2 !== first) assert.ok(kids.reduce((sum, c) => sum + c.p, 0) < 1.01, "his odds");
      if (node.end) assert.ok(!kids.length && ply % 2 !== first, "it ends with a move of yours");
      for (const c of kids) {
        const m = pos.moveFromUci(c.m);
        assert.ok(m, `${c.m} at ply ${ply}`);
        if (ply % 2 === first) {
          const key = pos.key();
          assert.equal(moveIn.get(key) ?? c.m, c.m, `two moves for ${key}`);
          moveIn.set(key, c.m);
          assert.ok(!c.w || (c.w.length <= 260 && !/[<>*_]|undefined/.test(c.w)), c.w);
          assert.ok(!/ hanging/.test(c.w) || written.has(c.w), `that isn't sure from counting alone: ${c.w}`);
        } else assert.ok(c.p > 0 && c.p <= 1, `${c.m}: ${c.p}`);
        visit(c, pos.play(m), ply + 1);
      }
    };
    assert.equal(Position.start().turn, WHITE);
    visit(lib.tree, Position.start(), 0);
  });

  test(`${name}'s lines have numbers, names and keys of their own`, () => {
    assert.ok(lib.games.length >= 10, String(lib.games.length));
    assert.deepEqual(lib.games.map((g) => g.no), lib.games.map((_, i) => i + 1));
    assert.equal(new Set(lib.games.map((g) => g.key)).size, lib.games.length);
    for (const g of lib.games) {
      assert.match(g.key, /^a[0-9a-f]{8}$/);
      assert.ok(g.title.endsWith(` #${g.no}`) && g.title.length <= 40, g.title);
      if (g.joins) assert.ok(lib.games.some((x) => x.key === g.joins && !x.joins));
    }
  });

  test(`${name}'s openings lead to lines, and say what they bring`, () => {
    assert.ok(lib.openings.some((o) => lib.games.some((g) => g.opening === o)));
    assert.ok(lib.openings[0].idea, "the first one has a word on what it's about");
    for (const o of lib.openings) {
      assert.ok(o.name && o.often > 0 && o.often <= 100 && Number.isFinite(o.brings) && (o.error === null || o.error > 0) && o.guess >= 0 && o.guess <= 1, JSON.stringify(o));
      if (o.real) for (const x of [o.real.all, o.real.kept]) assert.ok(x === null || (x.length === 3 && x.every(Number.isFinite) && x[0] > 0 && x[2] > 0), JSON.stringify(o.real));
      if (lib.games.some((g) => g.opening === o)) assert.ok(notesOn(lib, o.moves).length === o.moves.length, o.name);
    }
  });
}

test("the puzzles' front pages say the same of real games as the openings' own pages", () => {
  const folder = new URL("../puzzles/build/", import.meta.url), { w } = readAttack(file), claims = (text) => text.replaceAll("−", "-").match(/\d+\.[a-zA-Z]\w+|[-+]?\d+\.\d ± \d+\.\d|(no|a) clear (gain|loss)|too few to be sure/g).sort().join(", ");
  const pages = readdirSync(folder).filter((f) => /^attack-w-e4-/.test(f)).map((f) => JSON.parse(readFileSync(new URL(f, folder), "utf8")));
  assert.equal(pages.length, w.openings.length); // (as White there's a set for each opening; Black's openings share theirs, by his first move)
  for (const own of w.openings.filter((o) => o.real.all[0] >= 100).map((o) => claims(realWords(o)))) { // ("-0.3 ± 0.3, -3.0 ± 1.9, 2.Nc3, no clear gain, no clear gain")
    assert.equal(pages.filter((p) => claims(p.blurb.replace(/^.* In real games/, "")) === own).length, 1, own);
  }
});
