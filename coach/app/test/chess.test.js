import { test } from "node:test";
import assert from "node:assert/strict";
import { Position, moveToUci } from "../../../js/rules.js";
import { buildLine, destinations, lineText, moveFromSan, moveName, passed, plainSan, position, positionHash, sanTokens, slides } from "../chess.js";
import { bullets, esc, howOften, link, paragraphs, plural, rich, safeUrl, share, thousands } from "../text.js";

const start = () => Position.start();
const after = (...sans) => buildLine(start(), sans).at(-1).pos;
const uci = (pos, san) => { const m = moveFromSan(pos, san); return m && moveToUci(m); };

test("a FEN that isn't a playable position is null, not an error", () => {
  assert.ok(position("r1bq1rk1/pp2pp1p/3p1np1/8/2PQP3/2N5/PP2BPPP/R4RK1 b - - 4 11"));
  for (const bad of [undefined, null, "", "rubbish", 7, "8/8/8/8/8/8/8/8 w - - 0 1", "k7/8/8/8/8/8/8/8 w - - 0 1"]) assert.equal(position(bad), null);
});

test("SAN is read as people write it", () => {
  assert.equal(plainSan("9...Nf6!?"), "Nf6");
  assert.equal(plainSan("...d5"), "d5");
  assert.equal(uci(start(), "Nf3"), "g1f3");
  assert.equal(uci(start(), "1.e4"), "e2e4");
  assert.equal(uci(start(), "e4!"), "e2e4");
  assert.equal(uci(start(), "Ngf3"), "g1f3", "more disambiguation than needed");
  assert.equal(uci(start(), "Nf6"), null);
  assert.equal(uci(start(), ""), null);
  assert.equal(uci(start(), undefined), null);
  const open = position("r3k2r/pppq1ppp/2n5/3pp3/3PP3/2N5/PPPQ1PPP/R3K2R w KQkq - 0 10");
  assert.equal(uci(open, "O-O"), "e1g1");
  assert.equal(uci(open, "0-0-0"), "e1c1");
  assert.equal(uci(open, "exd5"), "e4d5");
  assert.equal(uci(open, "ed5"), "e4d5");
  const rooks = position("6k1/8/8/8/8/8/6K1/R4R2 w - - 0 1");
  assert.equal(uci(rooks, "Rd1"), null, "two rooks could go there");
  assert.equal(uci(rooks, "Rad1"), "a1d1");
  const promo = position("6k1/2P5/8/8/8/8/6K1/8 w - - 0 1");
  assert.equal(uci(promo, "c8=Q+"), "c7c8q");
  assert.equal(uci(promo, "c8N"), "c7c8n");
  assert.equal(uci(promo, "c8"), null, "it has to say what it becomes");
});

test("a line stops before the first move that isn't legal", () => {
  const line = buildLine(start(), ["e4", { m: "c5", t: "The Sicilian" }, { uci: "g1f3" }, "Qxf7", "a6"]);
  assert.deepEqual(line.map((x) => x.san), ["e4", "c5", "Nf3"]);
  assert.equal(line[1].t, "The Sicilian");
  assert.equal(line[2].before.key(), line[1].pos.key());
  assert.deepEqual(buildLine(start(), null), []);
  assert.deepEqual(buildLine(null, ["e4"]), []);
  assert.deepEqual(buildLine(start(), [null, "e4"]), []);
});

test("lines are numbered from where they start", () => {
  assert.equal(lineText(buildLine(start(), ["e4", "c5", "Nf3"])), "1.e4 c5 2.Nf3");
  const line = buildLine(after("e4"), ["c5", "Nf3", "g6"]);
  assert.equal(lineText(line), "1...c5 2.Nf3 g6");
  assert.equal(lineText(line, 2), "2...g6");
  assert.equal(lineText([]), "");
});

test("moves from a text", () => {
  assert.deepEqual(sanTokens("1.e4 c5 2. Nf3 g6 {a comment} 3.d4 ... cxd4 1-0"), ["e4", "c5", "Nf3", "g6", "d4", "cxd4"]);
  assert.deepEqual(sanTokens("9.O-O Bd7"), ["O-O", "Bd7"]);
  assert.deepEqual(sanTokens(undefined), []);
});

test("a move as it's named in a sentence", () => {
  assert.equal(moveName(start(), "e4"), "e4");
  assert.equal(moveName(after("e4"), "c5"), "...c5");
});

test("passing gives the same position with the other side to move", () => {
  const p = passed(after("e4", "c5"));
  assert.equal(p.turn, after("e4").turn);
  assert.equal(p.key().split(" ")[0], after("e4", "c5").key().split(" ")[0]);
  assert.equal(passed(position("4k3/8/8/8/8/8/4r3/4K3 w - - 0 1")), null, "not out of check");
});

test("where a piece can go, and what slides", () => {
  assert.deepEqual(destinations(start(), 1).sort((a, b) => a - b), [16, 18]); // Nb1: a3, c3
  assert.equal(destinations(start(), 57), null, "not their piece");
  assert.equal(destinations(start(), 30), null, "no piece");
  const castle = moveFromSan(position("4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1"), "O-O-O");
  assert.deepEqual(slides(castle), [{ from: 4, to: 2 }, { from: 0, to: 3 }]);
});

test("a position's name depends on the position alone, not on the move count", () => {
  const a = position("r1bq1rk1/pp2pp1p/3p1np1/8/2PQP3/2N5/PP2BPPP/R4RK1 b - - 4 11");
  const b = position("r1bq1rk1/pp2pp1p/3p1np1/8/2PQP3/2N5/PP2BPPP/R4RK1 b - - 0 30");
  assert.equal(positionHash(a), positionHash(b));
  assert.notEqual(positionHash(a), positionHash(passed(a)));
  assert.match(positionHash(a), /^[0-9a-z]+$/);
});

// ---------- Text ----------

test("nothing in the data can put markup on the page", () => {
  const evil = `<img src=x onerror="alert(1)"> & 'quotes'`;
  assert.ok(!/[<>"]/.test(esc(evil)));
  for (const html of [rich(evil), paragraphs(evil), bullets([evil])]) {
    assert.ok(!/<img/.test(html), html);
    assert.ok(html.includes("&lt;img"));
  }
  assert.equal(rich("**<b>x</b>**"), "<b>&lt;b&gt;x&lt;/b&gt;</b>");
  assert.equal(esc(null), "");
  assert.equal(esc(0), "0");
});

test("moves and squares in a text point at the board", () => {
  const squares = (s) => [...rich(s).matchAll(/<span class="mv"(?: data-sq="([^"]*)")?>([^<]*)<\/span>/g)].map((m) => [m[2], m[1]]);
  assert.deepEqual(squares("Play ...Nc4, then f4-f5 and O-O."), [["...Nc4", "c4"], ["f4-f5", "f4 f5"], ["O-O", undefined]]);
  assert.deepEqual(squares("The pawn on d5, 9...exd4 and 10.Qxd4+"), [["d5", "d5"], ["9...exd4", "d4"], ["10.Qxd4+", "d4"]]);
  assert.deepEqual(squares("A1 steak, abc3, e45, x.a4b"), [], "words that only look like squares");
  assert.equal(rich("a &amp; b"), "a &amp;amp; b");
});

test("bold, line breaks and paragraphs", () => {
  assert.equal(rich("**Now** wait"), "<b>Now</b> wait");
  assert.equal(rich("2 ** 3"), "2 ** 3");
  assert.equal(paragraphs("One\n\nTwo\nthree"), "<p>One</p><p>Two<br>three</p>");
  assert.equal(paragraphs(undefined), "");
  assert.equal(bullets([]), "");
  assert.equal(bullets(undefined), "");
});

test("only web links are links", () => {
  assert.equal(safeUrl("https://lichess.org/abc"), "https://lichess.org/abc");
  for (const bad of ["javascript:alert(1)", "data:text/html,x", "", undefined, "lichess.org"]) assert.equal(safeUrl(bad), "");
  assert.match(link("https://lichess.org/a\"b", "x"), /^<a href="https:\/\/lichess\.org\/a%22b"/);
  assert.equal(link("javascript:alert(1)", "x"), "<span>x</span>");
});

test("numbers as words", () => {
  assert.equal(share(0.314), "31%");
  assert.equal(share(0.004), "<1%");
  assert.equal(share(0), "0%");
  assert.equal(share(undefined), "");
  assert.equal(thousands(1234567), "1,234,567");
  assert.equal(plural(1, "game"), "1 game");
  assert.equal(plural(3, "game"), "3 games");
  assert.equal(howOften(0.17), "about 1 game in 6");
  assert.equal(howOften(0.5), "about every other game");
  assert.equal(howOften(null), "");
  assert.equal(howOften(-1), "");
});
