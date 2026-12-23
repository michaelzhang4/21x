import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Guides, guideInfo, guideTexts, linksIn, plain, readGuide, readGuideList } from "../guide.js";
import { deepenGuide, search, searchable, sectionsFound } from "../search.js";
import { readIndex } from "../course.js";
import { inline } from "../text.js";
import { checkGuide, guideIds, guideList, knownPlaces, loadGuide, strangeMoves } from "../../tools/guides.js";

const HEAD = `# The Maroczy
group: openings
order: 3
chapters: maroczy
names: Maroczy Bind, isolated pawn (IQP)
blurb: White's pawns on **c4** and e4 take away ...d5.
`;
const TEXT = `${HEAD}
## In a minute
White holds **d5**. You trade pieces,
because you have less room.

- first
- second, which
  goes on

### Smaller
\`\`\`board The bind
moves: 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Nc6 5.c4
line: 5...Bg7 {hits **d4**} 6.Be3 Nf6 7.Nc3
arrows: g7d4 green, f3d4 blue
squares: d5 yellow
text: Every white pawn
  watches d5.
\`\`\`

## Sources
- [A page](https://example.org/a): the plan
`;

test("a guide's text becomes sections, lists and boards", () => {
  const g = readGuide("maroczy", TEXT);
  assert.deepEqual(g.problems, []);
  assert.deepEqual([g.title, g.group, g.order, g.chapters, g.side, g.names], ["The Maroczy", "openings", 3, ["maroczy"], "b", ["Maroczy Bind", "isolated pawn (IQP)"]]);
  assert.deepEqual(g.sections.map((s) => [s.id, s.blocks.map((b) => b.type)]), [["in-a-minute", ["text", "list", "head", "board"]], ["sources", ["list"]]]);
  const [text, list, , board] = g.sections[0].blocks;
  assert.equal(text.text, "White holds **d5**. You trade pieces, because you have less room.");
  assert.deepEqual(list.items, ["first", "second, which goes on"]);
  assert.deepEqual([board.n, board.title, board.text, board.side], [0, "The bind", "Every white pawn watches d5.", "b"]);
  assert.equal(board.place.path.length, 9);
  assert.equal(board.place.last.to, 26, "c4 was the last move");
  assert.deepEqual(board.line.map((m) => [m.san, m.t]), [["Bg7", "hits **d4**"], ["Be3", ""], ["Nf6", ""], ["Nc3", ""]]);
  assert.deepEqual([board.arrows.length, board.squares], [2, [{ sq: 35, color: "yellow" }]]);
  assert.equal(readGuide("maroczy", TEXT.replace(/\n/g, "\r\n")).problems.length, 0, "Windows line ends");
});

test("what doesn't make sense is named with its line, and left out", () => {
  const problems = (text) => readGuide("x", text).problems;
  const board = (inside) => problems(`${HEAD}\n## A\n\`\`\`board T\n${inside}\n\`\`\`\n`);
  assert.match(problems("text")[0], /^line 1: the first line should be/);
  assert.match(problems(`${HEAD}colour: red\n`)[0], /^line 7: "colour: red" isn't one of/);
  assert.match(problems(`${HEAD}\n## A\n1. one\n`)[0], /^line 9: .*Markdown/);
  assert.match(problems(`${HEAD}\n## A\ntext\n## A\ntext\n`)[0], /two sections/);
  assert.match(board("moves: 1.e4 c5 2.Nd5")[0], /^line 10: 2\.Nd5 can't be played/);
  assert.match(board("moves: 1.e4\nline: 1...c5 2.Nf6")[0], /^line 11: 2\.Nf6 can't be played/);
  assert.match(board("moves: 1.e4\narrows: e7e5 purple")[0], /^line 11: "e7e5 purple" isn't an arrow/);
  assert.match(board("fen: nonsense")[0], /^line 10: this FEN/);
  assert.match(board("text: only this")[0], /needs moves or a fen/);
  assert.match(problems(`${HEAD}\n## A\n\`\`\`board T\nmoves: 1.e4\n`)[0], /^line 9: this block has no end/);
  assert.doesNotThrow(() => [undefined, null, "", "## ", "```", "# \n\n```board"].map((t) => readGuide("x", t)));
});

test("texts, links and the entry in the list", () => {
  const g = readGuide("maroczy", TEXT);
  assert.deepEqual(guideTexts(g).map((x) => x.text).slice(0, 5), ["White's pawns on **c4** and e4 take away ...d5.", "In a minute", "White holds **d5**. You trade pieces, because you have less room.", "first", "second, which goes on"]);
  assert.deepEqual(linksIn("see [this](#/guide/a) and [that](https://b.c)"), [{ label: "this", to: "#/guide/a" }, { label: "that", to: "https://b.c" }]);
  assert.equal(plain("**Knight** to [d5](https://a.b)"), "Knight to d5");
  const info = guideInfo(g);
  assert.deepEqual([info.id, info.minutes, info.boards, info.sections], ["maroczy", 1, 1, ["In a minute", "Sources"]]);
  assert.deepEqual(readGuideList({ guides: [{ ...info, id: "b", order: 9 }, info, null, { id: "no title" }, { ...info, id: "t", group: "tactics", order: 1 }, { ...info, id: "u", group: "?" }] }).map((x) => x.id), ["maroczy", "b", "t", "u"]);
  assert.deepEqual([readGuideList(null), readGuideList({ guides: "x" })], [[], []]);
});

test("a guide's text as HTML", () => {
  assert.equal(inline("**Hit** it: [the lesson](#/lesson/a) & [a page](https://a.b/?x=1&y)"),
    '<b>Hit</b> it: <a href="#/lesson/a">the lesson</a> &amp; <a href="https://a.b/?x=1&amp;y" target="_blank" rel="noopener noreferrer">a page</a>');
  assert.match(inline("...Nd4"), /class="mv" data-sq="d4">\.\.\.Nd4</);
  assert.equal(inline('[x](javascript:alert) <b> "q"'), "<span>x</span> &lt;b&gt; &quot;q&quot;");
  assert.match(inline("[A - B](https://explorer.lichess.ovh/masters/pgn/JsGkuFb9)"), /href="https:\/\/lichess\.org\/import\/master\/JsGkuFb9\/black"/);
});

test("guides are loaded once, and again after a failure", async () => {
  const info = guideInfo(readGuide("maroczy", TEXT)), asked = [];
  let broken = true;
  const get = (what) => async (url) => { asked.push(url); if (broken) throw new Error("offline"); return what; };
  const guides = new Guides("https://x.y/k/", { fetchJson: get({ guides: [info] }), fetchText: get(TEXT) });
  await assert.rejects(guides.list(), /offline/);
  assert.equal(await guides.forChapter("maroczy"), null, "a chapter goes without");
  broken = false;
  assert.equal((await guides.forChapter("maroczy")).id, "maroczy");
  assert.equal(await guides.forChapter("alapin"), null);
  assert.equal(await guides.get("nothing"), null);
  broken = true;
  await assert.rejects(guides.get("maroczy"), /offline/);
  broken = false;
  assert.equal(await guides.get("maroczy"), await guides.get("maroczy"));
  assert.deepEqual(asked.slice(-2), ["https://x.y/k/maroczy.md", "https://x.y/k/maroczy.md"]);
});

test("searching guides: by title, then by what each section says", () => {
  const index = readIndex({ chapters: [{ id: "maroczy", title: "The bind", lessons: [{ id: "m1", title: "Trade first" }] }] });
  const g = readGuide("maroczy", TEXT), entries = searchable(index, [guideInfo(g)]);
  assert.equal(search(entries, "maroczy")[0].type, "guide");
  assert.deepEqual(["isolated pawn", "IQP", "bind"].map((q) => search(entries, q).some((e) => e.type === "guide")), [true, true, true], "by the names in books");
  assert.deepEqual(search(entries, "less room"), []);
  deepenGuide(entries, g);
  const [hit] = search(entries, "less room");
  assert.equal(hit.ref, "maroczy");
  assert.deepEqual(sectionsFound(hit, "less room").map((s) => s.id), ["in-a-minute"]);
  assert.deepEqual(sectionsFound(hit, "example"), [], "the sources aren't searched");
  deepenGuide(entries, readGuide("other", TEXT)); // one that isn't in the list: nothing happens
  // Where the words stand together comes before where they're all over the place.
  const two = ["## A\nThe pawn is weak. Nothing is hanging here.", "## A\nThese are hanging pawns."].map((s, i) => readGuide(`g${i}`, `${HEAD.replace(/names.*\n/, "")}\n${s}\n\n## B\ntext`));
  const both = searchable(index, two.map(guideInfo));
  for (const x of two) deepenGuide(both, x);
  assert.deepEqual(search(both, "hanging pawns").map((e) => e.ref), ["g1", "g0"]);
});

test("the checker names moves that nobody can play on a board", () => {
  const [board] = readGuide("x", `${HEAD}\n## A\n\`\`\`board T\nmoves: 1.e4 c5 2.Nf3 g6\nline: 3.d4 cxd4 4.Nxd4\n\`\`\`\n`).sections[0].blocks;
  assert.deepEqual(strangeMoves("After 3.d4 cxd4 4.Nxd4 the knight on d4 is hit by ...Bg7 or ...Nc6.", board), []);
  assert.deepEqual(strangeMoves("Now ...Ra3 wins, and 3.Rxa7 too.", board), ["...Ra3", "3.Rxa7"]);
  assert.deepEqual(strangeMoves("In other lines ...Ra3 would win.", board), [], "a sentence about another game");
});

test("every guide in the course is right, and the list of them is up to date (run: npm run stamp)", () => {
  const known = knownPlaces(), guides = guideIds().map(loadGuide);
  for (const g of guides) assert.deepEqual(checkGuide(g, known).errors, [], g.id);
  assert.equal(readFileSync(new URL("../../knowledge/index.json", import.meta.url), "utf8"), guideList(guides));
  const all = readGuideList(JSON.parse(guideList(guides)));
  assert.equal(all.length, guides.length);
  for (const chapter of known.chapters) assert.equal(all.filter((g) => g.chapters.includes(chapter)).length, 1, `one guide goes with ${chapter}`);
});
