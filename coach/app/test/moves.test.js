import { test } from "node:test";
import assert from "node:assert/strict";
import { Position } from "../../../js/rules.js";
import { Moves } from "../moves.js";

const san = (m) => m.line.map((x) => x.san).join(" ");
const OPENING = ["e2e4", "c7c5", "g1f3", "g7g6"]; // 1.e4 c5 2.Nf3 g6

test("the board as it was handed over", () => {
  const m = new Moves({ history: OPENING, home: 2, at: 3 });
  assert.equal(san(m), "e4 c5 Nf3 g6");
  assert.deepEqual([m.home, m.at, m.next.san], [2, 3, "g6"]);
  assert.equal(m.pos.key(), m.line[2].pos.key());
  assert.equal(m.after(0).key(), Position.start().key());
  const bare = new Moves();
  assert.deepEqual([san(bare), bare.at, bare.home, bare.next, bare.pos.key()], ["", 0, 0, null, Position.start().key()]);
  const fen = "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1", other = new Moves({ fen, history: ["e2e4", "e8e7"] });
  assert.deepEqual([other.start.fen(), san(other), other.at], [fen, "e4 Ke7", 2], "at the end, unless it says where");
});

test("the move that comes next just steps on; another one takes the line elsewhere", () => {
  const m = new Moves({ history: OPENING, home: 2, at: 2 });
  assert.equal(m.play("g1f3"), true);
  assert.deepEqual([san(m), m.at, m.home], ["e4 c5 Nf3 g6", 3, 2]);
  assert.equal(m.play("d7d6"), true);
  assert.deepEqual([san(m), m.at], ["e4 c5 Nf3 d6", 4]);
  assert.equal(m.play("f3f4"), false, "not a legal move");
  assert.deepEqual([san(m), m.at], ["e4 c5 Nf3 d6", 4]);
});

test("what was tried stays, and comes back with what followed", () => {
  const m = new Moves({ history: OPENING, home: 4 });
  m.play("d2d4"); m.play("c5d4"); m.play("f3d4");
  m.at = 4;
  assert.deepEqual(m.others(), [], "(the one in the line isn't another)");
  m.play("c2c3");
  assert.equal(san(m), "e4 c5 Nf3 g6 c3");
  m.at = 4;
  assert.deepEqual(m.others(), ["d2d4"]);
  m.play("d2d4");
  assert.deepEqual([san(m), m.at], ["e4 c5 Nf3 g6 d4 cxd4 Nxd4", 5]);
  m.at = 4;
  assert.deepEqual(m.others(), ["c2c3"]);
});

test("going another way before the position they came with: that's where the board starts then", () => {
  const m = new Moves({ history: OPENING, home: 4 });
  m.at = 2;
  m.play("b1c3");
  assert.deepEqual([san(m), m.home, m.at], ["e4 c5 Nc3", 2, 3]);
});

test("a whole line is followed from its first move", () => {
  const m = new Moves({ history: OPENING, home: 4 });
  assert.equal(m.follow(["d2d4", "c5d4", "f3d4", "f8g7"]), true);
  assert.deepEqual([san(m), m.at, m.next.san], ["e4 c5 Nf3 g6 d4 cxd4 Nxd4 Bg7", 5, "cxd4"]);
  assert.equal(m.follow(["a1a8"]), false);
  assert.equal(m.follow([]), false);
  assert.equal(m.at, 5);
  m.at = 4; m.play("c2c4"); m.at = 4; m.play("d2d4");
  assert.equal(san(m), "e4 c5 Nf3 g6 d4 cxd4 Nxd4 Bg7", "the rest of it is remembered too");
});

test("a line that repeats itself comes to an end", () => {
  const m = new Moves();
  for (const u of ["g1f3", "g8f6", "f3g1", "f6g8"]) m.play(u);
  m.at = 0;
  m.play("e2e4"); m.at = 0; m.play("g1f3");
  assert.equal(san(m), "Nf3 Nf6 Ng1 Ng8", "back at the first position it's what was tried there, not what follows");
  m.at = 4; m.play("g1f3");
  assert.deepEqual([san(m), m.at], ["Nf3 Nf6 Ng1 Ng8 Nf3", 5], "and it doesn't go round again");
});

test("it can be kept and taken up again", () => {
  const m = new Moves({ history: OPENING, home: 4 });
  m.play("d2d4"); m.at = 4; m.play("c2c3");
  const again = new Moves(JSON.parse(JSON.stringify(m)));
  assert.deepEqual([san(again), again.at, again.home], [san(m), 5, 4]);
  again.at = 4;
  assert.deepEqual(again.others(), ["d2d4"]);
  assert.deepEqual(JSON.parse(JSON.stringify(new Moves(m.toJSON()))), JSON.parse(JSON.stringify(m)));
});

test("damaged data doesn't break it", () => {
  for (const bad of [{ fen: "rubbish", history: OPENING }, { history: "e2e4" }, { history: null, home: "x", at: {} }, { tried: 7 }, { tried: { x: "e2e4" } }, { at: -4, home: 1e9 }, { fen: 5 }]) {
    const m = new Moves(bad);
    assert.deepEqual([m.line.length, m.at, m.home, m.fen], [0, 0, 0, null], JSON.stringify(bad));
    assert.equal(m.play("e2e4"), true);
  }
  assert.equal(san(new Moves({ history: ["e2e4", "e2e4", "c7c5"] })), "e4", "a move that isn't legal ends the line");
  const m = new Moves({ history: ["e2e4"], tried: { [Position.start().key()]: ["rubbish", "d2d4"] } });
  m.at = 0;
  assert.equal(m.play("e2e4"), true);
});
