// Tests for the puzzles from the attacking openings (puzzles/tools/attack.js), on a small made-up study, and for their words
// (attack-words.js). What the made-up figures say is nonsense: only what the tool makes of them counts.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { buildLine } from "../../coach/app/chess.js";
import { strangeMoves } from "../../coach/tools/guides.js";
import { Position } from "../../js/rules.js";
import { readSet } from "../app/puzzle.js";
import { chainsOf, idOf, lineOf, setsOf, slipsBeside, spotsOf, verdicts } from "../tools/attack.js";
import { MOVES, OPENINGS, REST, TRICKS } from "../tools/attack-words.js";
import { setText } from "../tools/sets.js";

const TOOL = fileURLToPath(new URL("../tools/attack.js", import.meta.url));

/** A position of the study: my move, what's known of it, the other moves ([san, points behind, positions looked into]) and his replies ([san, odds, what comes then]). */
function place(before, san, { often = 10, brings = 10, once = 5, alone = 10, others = [], guessed = false } = {}, replies = []) {
  const [mine] = buildLine(before, [san]), of = (x) => x.move && x.uci;
  assert.ok(mine, `${san} can be played`);
  const options = [{ san, uci: mine.uci, brings, "looked into": 50 }, ...others.map(([s, behind, seen = 50]) => ({ san: s, uci: of(buildLine(before, [s])[0]), brings: brings - behind, "looked into": seen }))];
  return { san, uci: mine.uci, "comes up": often, brings, "at once": once, "found alone": alone, "maia only": guessed, options,
    replies: replies.map(([s, odds, then]) => { const [his] = buildLine(mine.pos, [s]); assert.ok(his, `${s} can be played`); return { san: s, uci: his.uci, odds, ...(then ? { then: then(his.pos) } : {}) }; }) };
}
const mine = (san, known, ...replies) => (before) => place(before, san, known, replies);
const uci = (text) => lineOf(text).map((x) => x.uci);
const opening = (text, name, often, brings) => ({ name, moves: uci(text), line: text, "comes up": often, brings, error: null, "per hundred games": (often * brings) / 100 });

const clear = [["Nc3", 3], ["d3", 4]];
/** Against 1...e5 and 1...c5. What comes after 1...e5 2.Bc4 can be reached by way of 2...Nc6 3.Nf3 Nf6 and 2...Nf6 3.Nf3 Nc6. */
const tree = (change = {}) => mine("e4", { often: 100, alone: 60 },
  ["c5", 60, mine("b4", { often: 60, brings: 2, once: 1, others: [["Nf3", 0.1], ["d4", 5]] },
    ["cxb4", 80, mine("a3", { often: 48, brings: 3, others: [["d4", 0.3], ["Bb2", 0.3, 2], ["Nf3", 0.8], ["c4", 2]], ...change.a3 },
      ["bxa3", 40, mine("Nxa3", { often: 19, brings: 1, once: 1, alone: 95 })], ["d5", 35, mine("exd5", { often: 17, brings: 5, others: [["e5", 4]] })])],
    ["b6", 10, mine("bxc5", { often: 6, brings: 1, once: 1 })])],
  ["e5", 40, mine("Bc4", { often: 40, brings: 6, once: 1, others: [["Nf3", 0.2]] },
    ["Nc6", 50, mine("Nf3", { often: 20, brings: 5, others: clear }, ["Nf6", 70, mine("Ng5", { often: 16, brings: 9, others: [["d3", 0.4]], guessed: true }, ["d5", 60, mine("exd5", { often: 9, brings: 4, alone: 30, others: [["Bxd5", 6]] })], ["h6", 20, mine("Nxf7", { often: 3, brings: 30 })])])],
    ["Nf6", 30, mine("Nf3", { often: 12, brings: 5, others: clear }, ["Nc6", 20, mine("Ng5", { often: 16, brings: 9 })])])])(Position.start());
const study = (change) => ({ sets: [{ side: "w", tree: tree(change), openings: [opening("1.e4 c5 2.b4", "Gambit", 60, 2), opening("1.e4 e5 2.Bc4", "Bishop", 40, 6)],
  moments: [{ moves: uci("1.e4 e5 2.Bc4 Nc6 3.Nf3 Nf6 4.Ng5"), mistakes: [{ san: "h6", uci: "h7h6", odds: 20 }] }], tricks: [] }] });
const spots = (change) => spotsOf(study(change).sets[0]);
const spot = (text, change) => spots(change).get(lineOf(text).at(-1).pos.key());
const moves = (chain) => chain.asked.map((s) => s.move.san).join(" ");

test("every position is there once, by its likeliest way", () => {
  const at = spot("1.e4 e5 2.Bc4 Nf6 3.Nf3 Nc6");
  assert.equal(at.line.map((x) => x.san).join(" "), "e4 e5 Bc4 Nc6 Nf3 Nf6");
  assert.equal(at.odds, 70);
  assert.equal(at.move.san, "Ng5");
  assert.equal(spots().size, 12);
});

test("a move that's as good is right, one that's nearly as good is playable, and one that was hardly looked into isn't called good", () => {
  const { also, fine, reasons } = verdicts(spot("1.e4 c5 2.b4 cxb4"));
  assert.deepEqual(also, ["d2d4"]);
  assert.deepEqual(fine, ["c1b2", "g1f3"]);
  assert.match(reasons.c1b2, /hasn't looked at it closely/);
  assert.match(reasons.g1f3, /a little less/);
  assert.match(reasons.c2c4, /2 points less/);
});

test("where the study promotes to a rook that's taken at once, a queen is right too", () => {
  const [move] = buildLine(Position.fromFEN("4k3/8/8/8/8/8/5p1K/6N1 b - - 0 1"), ["fxg1=R"]), known = (...options) => verdicts({ move, node: { brings: 5, options: [{ uci: move.uci, brings: 5 }, ...options] } });
  assert.deepEqual(known().also, ["f2g1q"]);
  assert.deepEqual(known({ uci: "f2g1q", brings: 4.8, "looked into": 0 }), { also: ["f2g1q"], fine: [], reasons: {} });
  assert.deepEqual(known({ uci: "f2g1q", brings: 1, "looked into": 50 }).also, []);
});

test("where an opening begins, the other openings aren't wrong, but they aren't it either", () => {
  const { also, fine, reasons } = verdicts(spot("1.e4 c5"), true);
  assert.deepEqual([also, fine], [[], ["g1f3", "d2d4"]]);
  assert.match(reasons.g1f3, /^That's another opening\. .*about as much/);
});

test("a puzzle goes on while most people answer alike and nothing else is as good, and shows a little more", () => {
  const all = spots(), chains = chainsOf(all);
  const e5 = chains.find((c) => c.asked[0].move.san === "Bc4");
  assert.equal(moves(e5), "Bc4 Nf3"); // (4.d3 is about as good as 4.Ng5, so that's a puzzle of its own)
  assert.deepEqual(e5.shown.map((s) => s.move.san), ["Ng5", "exd5"]);
  assert.ok(chains.some((c) => moves(c) === "Ng5 exd5"));
});

test("his usual mistake begins a puzzle of its own, and what everybody finds doesn't", () => {
  const firsts = chainsOf(spots()).map((c) => c.asked[0]), slip = firsts.find((s) => s.isSlip);
  assert.equal(slip.move.san, "Nxf7");
  assert.ok(!firsts.some((s) => s.move.san === "Nxa3"));
  const asked = chainsOf(spots()).flatMap((c) => c.asked.map((s) => s.key));
  assert.equal(new Set(asked).size, asked.length);
});

test("a mistake that the set has no answer to is a puzzle too, when one answer is sure to punish it", () => {
  const x = study(), [set] = x.sets, answer = (san, move, brings, once, seen) => ({ san, uci: move, brings, "at once": once, answers: 0, "looked into": seen });
  const slips = ({ ahead = 7, seen = 3, once = 6, odds = 5 } = {}) => {
    set.moments = [{ moves: uci("1.e4 e5 2.Bc4"), "comes up": 40, mistakes: [{ san: "f6", uci: "f7f6", odds, punish: [answer("Qh5+", "d1h5", 9, once, seen), answer("d3", "d2d3", 9 - ahead, 1, 40)] }] }];
    return slipsBeside(set, spotsOf(set));
  };
  assert.equal(slips({ ahead: 2 }).size, 0);
  assert.equal(slips({ ahead: 2, seen: 30 }).size, 1); // (it has been looked into closely)
  assert.equal(slips({ once: 0.2 }).size, 0);          // (everybody finds it)
  assert.equal(slips({ odds: 0.02 }).size, 0);         // (hardly anybody goes wrong like that)
  slips();
  Object.assign(set.moments[0], { "your chances before, by Stockfish": 60 });
  const checked = (then) => { set.moments[0].mistakes[0]["your chances then"] = then; return slipsBeside(set, spotsOf(set)).size; };
  assert.deepEqual([checked(62), checked(80)], [0, 1]); // (what Stockfish thinks little of isn't called a mistake)
  const words = (then) => { Object.assign(set.moments[0].mistakes[0], { "answer uci": "d1h5", "with your answer": then }); return setsOf(x, 3).sets[0].puzzles.at(-1).why; };
  assert.match(words(78), /There are next to no real games to go by, but Stockfish agrees with it\.$/);
  assert.match(words(70), /This rests on Maia's forecast alone/); // (it knows a much better one, and says nothing)
  const [spot] = [...slips().values()], [first] = setsOf(x, 3).sets, puzzle = first.puzzles.at(-1);
  assert.deepEqual([spot.node["comes up"], spot.isSlip, spot.worth], [2, true, 0.12]);
  assert.ok(puzzle.moves.startsWith("f7f6 d1h5")); // (after the opening's own moves, though it's worth more than some of them)
  assert.match(puzzle.prompt, /^\.\.\.f6 is a mistake/);
  assert.match(puzzle.reasons.d2d3, /7 points less/);
  assert.match(puzzle.why, /rests on Maia's forecast alone/);
  assert.equal(first.blurb, setsOf(study(), 3).sets[0].blurb); // (it isn't in the set's figures)
  set.moments = [{ moves: uci("1.e4 e5 2.Bc4 Nc6 3.Qh5"), "comes up": 10, mistakes: [{ san: "Nf6", uci: "g8f6", odds: 30, punish: [answer("Qxf7#", "h5f7", 50, 50, 0), answer("Qxe5+", "h5e5", 2, 2, 0)] }] }];
  assert.doesNotMatch(setsOf(x, 3).sets[0].puzzles.at(-1).why, /Maia/); // (mate is mate)
  const knight = (answers) => { set.moments = [{ moves: uci("1.e4 d5 2.exd5 c6 3.dxc6 Nf6 4.cxb7"), "comes up": 10, mistakes: [{ san: "Nbd7", uci: "b8d7", odds: 30, punish: [{ ...answer("bxa8=N", "b7a8n", 50, 50, 30), answers }, answer("bxa8=Q", "b7a8q", 2, 2, 30)] }] }]; return slipsBeside(set, spotsOf(set)).size; };
  assert.deepEqual([knight(0), knight(40)], [0, 1]); // (a knight and not a queen: only if real games say so)
});

test("the trap in the Blackmar-Diemer is asked in both its ways, and only the one that costs a piece is called a mistake", () => {
  const known = (often, x = {}) => ({ often, brings: 4, once: 2, ...x }), small = { brings: 2.6, once: 2.6 };
  const tree = mine("e4", known(100), ["d5", 100, mine("d4", known(6), ["dxe4", 80, mine("Nc3", known(5), ["Nf6", 70, mine("Bg5", known(3), ["Bf5", 60, mine("Bxf6", known(2), ["exf6", 80, mine("Qe2", known(1.6),
    ["Bb4", 45, mine("Qb5+", known(0.7))], ["Qxd4", 21, mine("Qb5+", known(0.33, small))], ["Nc6", 11, mine("O-O-O", known(0.33, small))])])])])])])(Position.start());
  const [set] = setsOf({ sets: [{ side: "w", tree, openings: [opening("1.e4 d5 2.d4", "Gambit", 6, 4)] }] }, 3).sets, after = (last) => set.puzzles.find((p) => p.from.startsWith(`1.e4 d5 2.d4 dxe4 3.Nc3 Nf6 4.Bg5 Bf5 5.Bxf6 exf6${last}:`));
  assert.match(after("").why, /45 of 65 real games.*goes wrong for Black here: \.\.\.Bb4 \(about half of them\)\.$/s);
  assert.match(after(" 6.Qe2 Bb4").prompt, /^\.\.\.Bb4 is a mistake/);
  assert.match(after(" 6.Qe2 Bb4").why, /31 of 65 real games/);
  assert.match(after(" 6.Qe2 Qxd4").prompt, /14 of 65 real games/); // (it has a question of its own, so it's asked: what's worth as little isn't otherwise)
  assert.equal(after(" 6.Qe2 Nc6"), undefined);
});

test("those worth most come first, but none before the one it comes out of", () => {
  const chains = chainsOf(spots({ a3: { brings: 90 } })), place = (san) => chains.findIndex((c) => c.asked.some((s) => s.move.san === san));
  assert.ok(place("b4") < place("a3"));
  assert.ok(place("a3") < place("Bc4"));
});

test("a set for each opening, with what it brings, and what the app reads", () => {
  const { sets } = setsOf(study(), 3);
  assert.deepEqual(sets.map((s) => s.id), ["attack-w-e4-e5", "attack-w-e4-c5"]); // (240 points against 120)
  for (const s of sets) {
    assert.deepEqual([s.group, s.kind, s.side], ["attack", "moves", "w"]);
    const { puzzles, dropped } = readSet(JSON.parse(setText(s)));
    assert.deepEqual([puzzles.length, dropped], [s.puzzles.length, 0]);
  }
  assert.match(sets[0].blurb, /in 40 of 100 games as White\. The study expects about 6 points more than usual from 100 of them\./);
  assert.equal(sets.flatMap((s) => s.puzzles).filter((p) => p.moves.startsWith("e2e4")).length, 0); // (your first move answers nothing)
});

test("openings with only a few puzzles are put together, unless there's just one of them", () => {
  const { sets: [rest, ...more] } = setsOf(study()), count = (few) => setsOf(study(), few).sets.map((s) => s.puzzles.length);
  assert.deepEqual([rest.id, rest.title, more.length], ["attack-w-rest", REST.w.title, 0]);
  assert.match(rest.blurb, /All this comes up in 100 of 100 games as White\. The study expects about 3\.6 points more/);
  assert.deepEqual(count(4), count(3));
  assert.equal(rest.puzzles.length, count(3)[0] + count(3)[1]);
});

test("as Black it's his first move that makes a set, and the rare ones go together", () => {
  const start = Position.start(), known = (often) => ({ often, brings: 5, once: 3 }), root = (...rows) => ({ replies: rows.map(([san, odds, then]) => { const [his] = buildLine(start, [san]); return { san, uci: his.uci, odds, then: then(his.pos) }; }) });
  const blacks = root(["e4", 60, mine("e6", known(60), ["d4", 50, mine("b5", known(30))], ["Nf3", 30, mine("d5", known(18))])], ["d4", 30, mine("e5", known(30), ["dxe5", 90, mine("Nc6", known(27))])], ["Nf3", 5, mine("Nc6", known(5))], ["c4", 5, mine("b5", known(5))]);
  const part = (text, often, brings, error) => ({ ...opening(text, "", often, brings), measured: true, error });
  const { sets } = setsOf({ sets: [{ side: "b", tree: blacks, openings: [part("1.e4 e6 2.d4 b5", 30, 6, 1), part("1.e4 e6 2.Nf3 d5", 18, 1, 1), part("1.d4 e5", 30, 5, 0.5), part("1.Nf3 Nc6", 5, 2, 1), part("1.c4 b5", 5, 2, 1)] }] }, 1);
  assert.deepEqual(sets.map((s) => [s.id, s.side, s.puzzles.length]), [["attack-b-e4", "b", 3], ["attack-b-d4", "b", 2], ["attack-b-rest", "b", 2]]);
  assert.match(sets[0].blurb, /All this comes up in 48 of 100 games as Black\. The study expects 4\.1 \u00b1 0\.7 points more than usual from 100 of them[.,]/); // (30 x 6 + 18 x 1 in 48)
  assert.match(sets[1].blurb, /This comes up in 30 of 100 games as Black\. The study expects 5\.0 \u00b1 0\.5 points more than usual/);
});

test("a front page says what people got in real games, with the opening and with the set's next moves, and what rests on a forecast alone", () => {
  const page = (...got) => {
    const x = study();
    x.sets[0].openings.forEach((o, i) => { if (got[i]) o["real games"] = { "all who played it": got[i][0], "who then kept to the set for one move or more": got[i][1] || null }; });
    return setsOf(x, got.length > 1 ? undefined : 3).sets.find((s) => got.length > 1 || s.id === "attack-w-e4-c5").blurb;
  };
  assert.match(page([[3119, -0.5, 0.4], [28, 7.4, 4.8]]), / In real games 2\.b4 by itself brought no clear gain \(-0\.5 \u00b1 0\.4 in 3,119\); with at least one more move as here, and no other, \+7\.4 \u00b1 4\.8 in 28: too few to be sure\.$/);
  assert.match(page([[3000, 1.8, 0.6], [178, 6.3, 1.7]]), /brought a clear gain \(\+1\.8 \u00b1 0\.6 in 3,000\); with .*, \+6\.3 \u00b1 1\.7 in 178: a clear gain\.$/);
  assert.match(page([[3000, 0.1, 0.6], [147, -3, 1.9]]), /, -3\.0 \u00b1 1\.9 in 147: no clear gain\.$/);
  assert.match(page([[3000, 0.1, 0.6], [147, -6, 2]]), /, -6\.0 \u00b1 2\.0 in 147: a clear loss\.$/); // (said as plainly as a gain)
  assert.match(page([[3000, -2, 0.5]]), /brought a clear loss \(-2\.0 \u00b1 0\.5 in 3,000\); nobody has been seen to play on as here\.$/);
  assert.match(page([[18, 0.04, 5.4]]), /There are only 18 real games with 2\.b4 \(0\.0 \u00b1 5\.4\); nobody has been seen/);
  assert.match(page([[1, 3, 5]]), /There is only 1 real game with 2\.b4 \(/);
  assert.match(page([null]), /Nobody has been seen to play 2\.b4 in real games\.$/);
  assert.doesNotMatch(page(null), /real games/); // (nobody has counted them)
  // The games of several openings are taken together: 500 x 3 and 700 x -2 make 0.1 for each of the 1,200.
  assert.match(page([[500, 3, 0.4], [10, 4, 6]], [[700, -2, 0.4], [30, 8, 2]]), /In real games these openings brought no clear gain \(\+0\.1 \u00b1 0\.3 in 1,200\); with .*, \+7\.0 \u00b1 2\.1 in 40: a clear gain\.$/);
  const old = study(); // (one from before the figure was in it: that nobody has counted mustn't read as if nobody had played on)
  old.sets[0].openings[0]["real games"] = { "all who played it": [3000, 1, 1] };
  assert.throws(() => setsOf(old, 3), /doesn't say what those got in real games who then kept to the set for one move or more/);
  const half = study({ a3: { guessed: true } }), [, wing] = setsOf(half, 3).sets;
  assert.match(wing.blurb, /, \d\.\d of those on Maia's word alone, mostly for 3\.a3\./);
});

test("a puzzle says what he played, what goes wrong for him, and where there's only a forecast", () => {
  const puzzles = setsOf(study()).sets.flatMap((s) => s.puzzles), by = (from) => puzzles.find((p) => p.from.startsWith(`${from}:`));
  const slip = by("1.e4 e5 2.Bc4 Nc6 3.Nf3 Nf6 4.Ng5 h6"), before = by("1.e4 e5 2.Bc4 Nc6 3.Nf3 Nf6");
  assert.match(slip.prompt, /^\.\.\.h6 is a mistake, and one in five makes it\./);
  assert.match(before.why, /4\.Ng5 rests on Maia's forecast alone/);
  assert.match(by("1.e4 c5 2.b4 cxb4").prompt, /as most people do/);
});

test("the ids come from the position and the side alone", () => {
  const ids = (x) => new Map(setsOf(x).sets.flatMap((s) => s.puzzles.map((p) => [p.from.split(":")[0], p.id]))), one = ids(study()), other = study({ a3: { brings: 40, often: 44 } });
  other.sets[0].openings.reverse();
  const two = ids(other);
  assert.ok(one.size > 5);
  for (const [from, id] of one) assert.equal(two.get(from), id);
  assert.match(idOf(spot("1.e4 c5")), /^attack-w-[0-9a-f]{10}$/);
});

test("the tricks have a set of their own, with what really happened", () => {
  const trick = (more) => { const x = study(); x.sets[0].tricks = [{ line: "", moves: uci("1.e4 e6 2.d4 b6"), san: "Bg5", uci: "c1g5", "falls for it": [{ san: "Bb7", uci: "c8b7", odds: 15 }], "comes up": 0.4, "real players": [5, 42], "real games": [42, 1.8, 3.5], ...more }]; return setsOf(x); };
  const { sets } = trick(), set = sets.at(-1), [p] = set.puzzles;
  assert.equal(set.id, "attack-tricks");
  assert.equal(p.moves, "b7b6 c1g5 c8b7 g5d8");
  assert.match(p.why, /strong players have had to answer it 42 times, and they fell for it 5 times\./);
  assert.match(p.why, /1\.8 points more per 100 games than usual, give or take 3\.5, in 42 games/);
  const why = (more) => trick(more).sets.at(-1).puzzles[0].why;
  assert.match(why({ "real players": null, "real games": null }), /Nobody has counted yet how real players answer it\.$/);
  assert.match(why({ "real players": [0, 0], "real games": null }), /nobody has had to answer it yet\.$/);
  assert.match(p.from, /^1\.e4 e6 2\.d4 b6: .* as White, if you play for it$/); // (the set has other moves there)
  assert.match(set.blurb, /you'd have to play for them\.$/);
  const near = trick({ moves: uci("1.e4 c5 2.b4 cxb4"), san: "d4", uci: "d2d4", "falls for it": [{ san: "e5", uci: "e7e5", odds: 20 }] }).sets.at(-1);
  assert.match(near.puzzles[0].from, /^1\.e4 c5 2\.b4 cxb4: .* as White$/);
  assert.equal(near.blurb, REST.tricks.idea);
  const rare = trick({ "falls for it": [{ san: "Bb7", uci: "c8b7", odds: 3 }] }); // (it isn't worth learning for so few)
  assert.ok(!rare.sets.some((s) => s.id === "attack-tricks"));
  assert.match(rare.said.join("\n"), /A trick is left out .*3\.Bg5/);
});

test("a draft is never published", () => {
  const dir = mkdtempSync(join(tmpdir(), "attack-")), file = join(dir, "lines.json"), run = (...args) => spawnSync(process.execPath, [TOOL, file, ...args], { encoding: "utf8" });
  try {
    writeFileSync(file, JSON.stringify({ draft: true, ...study() }));
    const refused = run();
    assert.notEqual(refused.status, 0);
    assert.match(refused.stderr, /are a draft/);
    const out = join(dir, "build");
    assert.equal(run(`--to=${out}`).status, 0);
    assert.deepEqual(readdirSync(out).sort(), ["attack-w-rest.json"]);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("the words belong to moves that can be played, and name no others", () => {
  const seen = new Set();
  for (const [text, why, prompt = ""] of [...MOVES, ...TRICKS, ...OPENINGS.map((o) => [o.moves, o.idea, o.prompt])]) {
    const x = lineOf(text).at(-1); // (which stops at a move that can't be played)
    assert.ok(why && !/[!\u{1F000}-\u{1FFFF}]/u.test(why + prompt), `${text}: no words, or loud ones`);
    if (!OPENINGS.some((o) => o.moves === text && o.idea === why)) assert.deepEqual(strangeMoves(why, { place: { pos: x.before }, line: [{ pos: x.pos }] }), [], text);
  }
  for (const [text] of MOVES) {
    const x = lineOf(text).at(-1), key = `${x.before.key()} ${x.uci}`;
    assert.ok(!seen.has(key), `${text} has its words twice`);
    seen.add(key);
  }
  for (const o of OPENINGS) assert.ok(o.title && o.title.length <= 80 && o.idea.length <= 230 && o.prompt, o.moves);
  for (const r of Object.values(REST)) assert.ok(r.title && r.title.length <= 80 && r.idea.length <= 400);
});
