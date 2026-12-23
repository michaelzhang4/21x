// Checks the knowledge guides (coach/knowledge/*.md; the format and the rules are in coach/GUIDES.md) and writes the list
// of them that the app reads, coach/knowledge/index.json.
//
//   node coach/tools/guides.js            check every guide and write the list   (npm run stamp does this first)
//   node coach/tools/guides.js maroczy    check one, or some, and leave the list alone
//
// An ERROR has to be fixed. A WARNING is usually right: read it, and leave it only if the text is true as it stands.
import { existsSync, readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { moveFromSan, passed } from "../app/chess.js";
import { guideInfo, guideTexts, linksIn, plain, readGuide } from "../app/guide.js";

const coach = join(dirname(fileURLToPath(import.meta.url)), "..");
const KNOWLEDGE = join(coach, "knowledge");

// What a reader shouldn't meet: numbers that belong to the tools, the notes' own shorthand, and words that say nothing.
// (The same rules as for lessons: see tools/prose.py.)
const NUMBERS = [
  [/\d+(?:[.,]\d+)?\s?(?:%|per ?cent\b|percent\b)/i, "a percentage"],
  [/(?<![\w.])[+\-−±]\s?\d+[.,]\d+/, "an evaluation"],
  [/(?<![\w.\-/])\d+\.\d+(?![\w.])/, "a decimal, which reads as an evaluation"],
  [/\+\/[-−=]|[-−=]\/\+|±|∓|⩲|⩱/, "an evaluation sign"],
  [/\bcentipawns?\b|\b\d+\s?cp\b|\b(?:costs?|gives? up|loses?)\s+(?:about\s+)?\d+\s+points?\b/i, "an evaluation"],
  [/\b(?:[\d,.]*\d{3,}|\d+(?:,\d{3})+|\d+k)\s+(?:\w+\s+)?games\b/i, "a count of games"],
  [/\b(?:\d+|nine|eight|seven|six|four|three|two|one)\s+(?:out of|in every|times out of)\s+(?:\d+|ten|five|four|three|two)\b/i, "a statistic"],
];
const SHORTHAND = [
  [/\[(?:E|M|G|S\d+[a-z]?)(?:[:,\]])/, "a code from the notes"],
  [/\breach\.json\b|\bask (?:pos|try|line|human|reach|similar|games|notes)\b|\bthis player\b|\bthe player's\b|\bthe (?:lesson|chapter)'s author\b/i, "written for the authors, not for the reader"],
];
const EMPTY = [
  [/\b(?:stockfish|the engine|engines?|the computer|computers?|maia)(?:'s)?\s+(?:\w+\s+)?(?:prefers?|likes?|says?|thinks?|gives?|recommends?|wants?|suggests?|considers?|approves?|choice|top choice|first choice|evaluation|favou?rite|line|move)\b/i, "say why, not who says so"],
  [/\b(?:improves?|improving)\s+(?:the|your|his|their|white's|black's)\s+position\b/i, "say which piece gets better and how"],
  [/\bwith (?:good |some |active |enough |sufficient |strong |plenty of )?counterplay\b/i, "say what the counterplay is"],
  [/\b(?:slightly|a (?:bit|little|touch|shade)|somewhat|marginally) (?:better|worse)\b/i, "say what makes it better or worse"],
  [/\ba (?:solid|good|useful|natural|flexible|logical|strong|nice) (?:move|developing move|choice|option)\b(?=\s*[.!;,])/i, "say what it does on this board"],
  [/\b(?:maintains?|keeps?|preserves?) (?:the )?(?:balance|tension|equality)\b(?=\s*[.!;])/i, "say what stays unresolved and why that suits you"],
  [/\bboth sides have (?:their )?(?:chances|play|counterplay)\b|\b(?:a )?(?:complex|complicated|dynamic|double-edged|rich) (?:position|struggle|game|middlegame)\b(?=\s*[.!;])/i, "say who wants what"],
];

const MOVE = /(?<![A-Za-z0-9])(?:(\d{1,3})\s?(\.{1,3})\s?|(\.\.\.)\s?)?(O-O-O|O-O|[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8](?:=[QRBN])?|[a-h][1-8](?:=[QRBN])?)(?:-[a-h][1-8])*[+#]?(?![A-Za-z0-9])/g;

// A sentence about another game or another moment may name moves that this board doesn't have.
const ELSEWHERE = /\b(?:would|wouldn't|had|hadn't|were|weren't|imagine|suppose|elsewhere|usually|often|normally|in general|typical(?:ly)?|versions?|(?:an)?other (?:lines?|openings?|games?|order))\b/i;
const sentenceAt = (text, i) => {
  const cuts = [...text.matchAll(/(?<![\d.])[.!?;](?=\s)/g)].map((m) => m.index + 1);
  return text.slice(Math.max(0, ...cuts.filter((c) => c <= i)), Math.min(text.length, ...cuts.filter((c) => c > i)));
};

/**
 * The moves a text names that nobody can play on a board: not in its position or its line, not after the moves named just
 * before them, and not one quiet move later either ("the knight goes to c4": by a5).
 */
export function strangeMoves(text, board) {
  const spots = [board.place.pos, ...board.line.map((m) => m.pos)], after = [], out = [], words = plain(text);
  for (const m of words.matchAll(MOVE)) {
    const [whole, number, dots, ellipsis, san] = m;
    if (/^[a-h][1-8]/.test(san) && !number && !ellipsis) continue; // a square, not a move
    const side = ellipsis || (dots && dots.length > 1) ? 1 : number ? 0 : null; // 1: Black's, 0: White's
    const turned = (pos, to = side) => (to === null ? [pos, passed(pos)] : [pos.turn === to ? pos : passed(pos)]).filter(Boolean);
    const here = [...after.slice().reverse(), ...spots];
    let found = null;
    const seek = (pos) => { const move = moveFromSan(pos, san); if (move) found = pos.play(move); return !!move; };
    // A piece that stands there already is fine: "the Nc4", "Be3".
    const letter = /^[KQRBN]/.test(san) && " PNBRQK".indexOf(san[0]), to = san.match(/[a-h][1-8]/g);
    const sq = to && (Number(to[to.length - 1][1]) - 1) * 8 + "abcdefgh".indexOf(to[to.length - 1][0]);
    const stands = letter && spots.some((pos) => (pos.board[sq] & 7) === letter && (side === null || (pos.board[sq] & 8 ? 1 : 0) === side));
    if (here.some((pos) => turned(pos).some(seek))) after.push(found);
    else if (!stands && !here.some((pos) => turned(pos).some((at) => at.legalMoves().some((x) => turned(at.play(x), at.turn).some(seek)))) && !ELSEWHERE.test(sentenceAt(words, m.index))) out.push(whole.trim());
  }
  return out;
}

/** Everything wrong with a guide: { errors: [text], warnings: [text] }. known: what its links may lead to. */
export function checkGuide(guide, known) {
  const errors = [...guide.problems], warnings = [];
  const words = (text) => plain(text).split(/\s+/).filter(Boolean).length;
  const quote = (text) => `"${text.length > 90 ? `${text.slice(0, 88)}…` : text}"`;
  if (!guide.blurb) errors.push("there's no blurb");
  else if (guide.blurb.length > 220) errors.push(`the blurb has ${guide.blurb.length} characters; 220 at most, it stands on a card`);
  if (guide.title.length > 60) errors.push(`the title has ${guide.title.length} characters; 60 at most`);
  if (guide.names.join(", ").length > 200) warnings.push("a long list of names: only what a reader would look for");
  for (const c of guide.chapters) if (!known.chapters.has(c)) errors.push(`there's no chapter called "${c}"`);
  if (guide.sections.length < 4) errors.push("a guide has at least four sections");
  const last = guide.sections[guide.sections.length - 1];
  if (!last || last.title !== "Sources") errors.push('the last section should be "Sources"');
  else if (!last.blocks.some((b) => b.type === "list" && b.items.some((x) => linksIn(x).some((l) => l.to.startsWith("https:"))))) errors.push("the sources should be a list of links");
  for (const s of guide.sections) if (!s.blocks.length) errors.push(`the section "${s.title}" is empty`);

  for (const { text, block, section } of guideTexts(guide)) {
    const where = section ? `in "${section.title}"${block && block.type === "board" ? `, board "${block.title}"` : ""}` : "in the blurb";
    for (const { to } of linksIn(text)) {
      const [, kind, id] = /^#\/(lesson|guide|chapter)\/([\w-]+)$/.exec(to) || [];
      if (kind ? !known[`${kind}s`].has(id) : !/^https:\/\/\S+$/.test(to)) errors.push(`${where}: the link to ${to} leads nowhere`);
    }
    const bare = text.replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1");
    for (const [rx, what] of SHORTHAND) if (rx.test(text)) errors.push(`${where}: ${what}: ${quote(text)}`);
    if (/[<>`_|]|\[|\]/.test(bare) || (bare.match(/\*\*/g) || []).length % 2 || /(^|[^*])\*([^*]|$)/.test(bare)) errors.push(`${where}: marks left in the text: ${quote(text)}`);
    for (const part of text.split(/\[[^\]]+\]\([^)\s]+\)/)) if ((part.match(/\*\*/g) || []).length % 2) { errors.push(`${where}: bold can't go across a link: ${quote(text)}`); break; }
    if (last && section === last) continue; // titles of other people's pages
    for (const [rx, what] of NUMBERS) { const m = rx.exec(bare); if (m) errors.push(`${where}: "${m[0].trim()}" is ${what}: ${quote(text)}`); }
    for (const [rx, fix] of EMPTY) { const m = rx.exec(bare); if (m) warnings.push(`${where}: "${m[0]}": ${fix}`); }
    if (block && block.type === "text" && words(text) > 130) warnings.push(`${where}: a paragraph of ${words(text)} words; two short ones read better`);
    if (block && block.type === "board") for (const move of strangeMoves(text, block)) warnings.push(`${where}: nobody can play ${move} here, or in the line`);
  }

  for (const s of guide.sections) for (const b of s.blocks.filter((x) => x.type === "board")) {
    const where = `in "${s.title}", board "${b.title}"`;
    if (!b.text) errors.push(`${where}: it needs a text: what to look at, and why`);
    else if (words(b.text) > 110) warnings.push(`${where}: its text has ${words(b.text)} words; say the rest outside the board`);
    // An arrow starts on a piece, or where another arrow ends.
    const ends = new Set(b.arrows.map((a) => a.to));
    const name = (sq) => "abcdefgh"[sq & 7] + ((sq >> 3) + 1);
    for (const a of b.arrows) if (!b.place.pos.board[a.from] && !ends.has(a.from)) errors.push(`${where}: the arrow ${name(a.from)}${a.to >= 0 ? name(a.to) : ""} starts on an empty square`);
    if (b.arrows.length > 6) warnings.push(`${where}: ${b.arrows.length} arrows; more than five or six can't be read`);
  }
  const { minutes, boards } = guideInfo(guide), total = guideTexts(guide).reduce((n, x) => n + words(x.text), 0);
  if (total > 3000) warnings.push(`${total} words (${minutes} minutes): long for something to look things up in`);
  if (boards < 3) warnings.push(`only ${boards} board${boards === 1 ? "" : "s"}: show it, don't only say it`);
  return { errors, warnings };
}

export const guideIds = () => (existsSync(KNOWLEDGE) ? readdirSync(KNOWLEDGE) : []).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3)).sort();
export const loadGuide = (id) => readGuide(id, readFileSync(join(KNOWLEDGE, `${id}.md`), "utf8"));

/** What a guide's links may lead to: the course's chapters and lessons, and the other guides. */
export function knownPlaces() {
  const index = JSON.parse(readFileSync(join(coach, "build", "index.json"), "utf8"));
  return {
    chapters: new Set(index.chapters.map((c) => c.id)), lessons: new Set(index.chapters.flatMap((c) => c.lessons.map((l) => l.id))), guides: new Set(guideIds()),
  };
}

/** The list of guides, as index.json has it. */
export function guideList(guides) {
  const list = guides.map(guideInfo).sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : 1));
  return `{"guides":[\n${list.map((g) => JSON.stringify(g)).join(",\n")}\n]}\n`;
}

// (Real paths: on the author's PC the coach folder is a link, and then the two would never be the same.)
if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  const wanted = process.argv.slice(2), ids = guideIds(), known = knownPlaces();
  const missing = wanted.filter((id) => !ids.includes(id));
  if (missing.length) { console.log(`There's no coach/knowledge/${missing[0]}.md`); process.exit(1); }
  let bad = 0;
  const guides = (wanted.length ? wanted : ids).map(loadGuide);
  for (const g of guides) {
    const { errors, warnings } = checkGuide(g, known), info = guideInfo(g);
    bad += errors.length;
    console.log(`${g.id}: ${errors.length} errors, ${warnings.length} warnings (${info.minutes} minutes, ${info.boards} boards)`);
    for (const e of errors) console.log(`  ERROR   ${e}`);
    for (const w of warnings) console.log(`  WARNING ${w}`);
  }
  if (bad) process.exit(1);
  if (!wanted.length) { writeFileSync(join(KNOWLEDGE, "index.json"), guideList(guides)); console.log(`coach/knowledge/index.json: ${guides.length} guides`); }
}
