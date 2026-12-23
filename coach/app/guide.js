// The knowledge guides: reading coach/knowledge/<id>.md (the format is in coach/GUIDES.md) into sections a screen can
// draw. The page, the tests and coach/tools/guides.js all read them with this. Whatever doesn't make sense is left out and
// named in `problems`, with its line, for the checker. No DOM here. (guides.js draws them.)
import { Position, moveToUci } from "../../js/rules.js";
import { moveFromSan, moveNumber, position, sanTokens } from "./chess.js";
import { COLORS, GROUPS, getJson, getText, readArrows, readLine, readSquares } from "./course.js";

const HEAD = ["group", "order", "chapters", "side", "names", "blurb"];
const BOARD = ["moves", "fen", "line", "arrows", "squares", "side", "text"];
const SIDES = { black: "b", white: "w" };

export const slug = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const commas = (text) => text.split(",").map((x) => x.trim()).filter(Boolean);

/**
 * A guide's text as { id, title, group, order, chapters: [chapter ids], side ("b" or "w"), names (what books call what's in
 * it), blurb, sections: [{ id, title, blocks }], problems: ["line 12: ..."] }. A block is { type: "text", text }, { type: "head", text }, { type: "list", items }
 * or { type: "board", n (its number in the guide), title, text, side, place: { pos, path, last }, arrows, squares, line }.
 */
export function readGuide(id, source) {
  const lines = String(source ?? "").replace(/\r\n?/g, "\n").split("\n");
  const guide = { id, title: "", group: "other", order: 0, chapters: [], side: "b", names: [], blurb: "", sections: [], problems: [] };
  const wrong = (i, what) => guide.problems.push(`line ${i + 1}: ${what}`);

  // The title, then "key: value" lines up to the first empty one.
  let i = 0;
  while (i < lines.length && !lines[i].trim()) i++;
  if (/^# \S/.test(lines[i] || "")) guide.title = lines[i++].slice(2).trim();
  else wrong(i, 'the first line should be "# Title"');
  const given = {};
  for (; i < lines.length && lines[i].trim(); i++) {
    const m = /^([a-z]+):\s*(.*)$/.exec(lines[i]);
    if (!m || !HEAD.includes(m[1])) { wrong(i, `"${lines[i]}" isn't one of ${HEAD.join(", ")}`); continue; }
    given[m[1]] = m[2].trim();
  }
  if (GROUPS.some(([g]) => g === given.group)) guide.group = given.group; else wrong(0, `the group should be one of ${GROUPS.map(([g]) => g).join(", ")}`);
  if (/^\d+$/.test(given.order || "")) guide.order = Number(given.order); else wrong(0, "the order should be a number");
  if (given.side && !SIDES[given.side]) wrong(0, 'the side should be "black" or "white"');
  guide.side = SIDES[given.side] || "b";
  guide.chapters = commas(given.chapters || "");
  guide.names = commas(given.names || "");
  guide.blurb = given.blurb || "";

  let section = null, block = null, boards = 0; // block: the paragraph or list that the next line may go on with
  const add = (x) => { section.blocks.push(x); return x; };
  for (; i < lines.length; i++) {
    const raw = lines[i], text = raw.trim();
    if (!text) { block = null; continue; }
    if (raw.startsWith("## ")) {
      const title = raw.slice(3).trim();
      section = { id: slug(title), title, blocks: [] };
      if (guide.sections.some((s) => s.id === section.id)) wrong(i, `there are two sections called "${title}"`);
      guide.sections.push(section);
      block = null;
      continue;
    }
    if (!section) { wrong(i, "text before the first section (## ...)"); section = { id: "start", title: "", blocks: [] }; guide.sections.push(section); }
    if (raw.startsWith("### ")) { add({ type: "head", text: raw.slice(4).trim() }); block = null; continue; }
    if (raw.startsWith("```")) {
      const from = i, m = /^```board (\S.*)$/.exec(raw), inside = [];
      for (i++; i < lines.length && !lines[i].startsWith("```"); i++) inside.push(lines[i]);
      if (i >= lines.length) wrong(from, "this block has no end (```)");
      block = null;
      if (!m) { wrong(from, 'a block starts with "```board Its title"'); continue; }
      const board = readBoard(m[1].trim(), inside, guide.side, (n, what) => wrong(from + 1 + n, what));
      if (board) add({ type: "board", n: boards++, ...board });
      continue;
    }
    if (/^#|^[*+] |^> |^\||^<|^\d+[.)] /.test(raw)) { wrong(i, `"${text.slice(0, 40)}" is a kind of Markdown the guides don't have`); continue; }
    if (raw.startsWith("- ")) {
      if (!block || block.type !== "list") block = add({ type: "list", items: [] });
      block.items.push(raw.slice(2).trim());
    } else if (block && block.type === "list") {
      if (!/^ {2}/.test(raw)) wrong(i, "a line that goes on with a list item starts with two spaces (or leave an empty line after the list)");
      block.items[block.items.length - 1] += ` ${text}`;
    } else if (block) block.text += ` ${text}`;
    else block = add({ type: "text", text });
  }
  return guide;
}

/** What's inside a board block: "key: value" lines; a line without a key goes on with the value before it. */
function readBoard(title, inside, side, wrong) {
  const at = {}, given = {};
  let key = "";
  inside.forEach((raw, n) => {
    const m = /^([a-z]+):\s*(.*)$/.exec(raw);
    if (m && BOARD.includes(m[1])) { key = m[1]; at[key] = n; given[key] = m[2].trim(); }
    else if (raw.trim() && key) given[key] += ` ${raw.trim()}`;
    else if (raw.trim()) wrong(n, `"${raw.trim()}" isn't one of ${BOARD.join(", ")}`);
  });
  if (given.side && !SIDES[given.side]) wrong(at.side, 'the side should be "black" or "white"');

  // The position: a FEN, moves from the start, or a FEN and moves from there.
  let place = { pos: Position.start(), path: [], last: null };
  if (given.fen !== undefined) {
    place = { pos: position(given.fen), path: null, last: null };
    if (!place.pos) { wrong(at.fen, "this FEN isn't a position"); return null; }
  } else if (given.moves === undefined) { wrong(0, "a board needs moves or a fen"); return null; }
  for (const san of sanTokens(given.moves)) {
    const m = moveFromSan(place.pos, san);
    if (!m) { wrong(at.moves, `${moveNumber(place.pos)}${san} can't be played`); return null; }
    place = { pos: place.pos.play(m), path: place.path && [...place.path, moveToUci(m)], last: m };
  }

  // The line to step through: moves, each with a comment after it if it has one: "9...Nxe4 {the point} 10.Nxe4 d5".
  const items = [];
  for (const [, note, move] of (given.line || "").matchAll(/\{([^}]*)\}|([^\s{]+)/g)) {
    if (note !== undefined) { if (items.length) items[items.length - 1].t = note.trim(); else wrong(at.line, "a comment goes after its move"); continue; }
    for (const san of sanTokens(move)) items.push({ san });
  }
  const line = readLine(place.pos, items);
  if (line.length < items.length) wrong(at.line, `${moveNumber(line.length ? line[line.length - 1].pos : place.pos)}${items[line.length].san} can't be played`);

  // Arrows and squares, each with one of the four colours.
  const marked = (name, read, shape) => {
    const wanted = commas(given[name] || ""), out = [];
    for (const x of wanted) {
      const [mark] = shape.test(x) && COLORS.includes(x.split(/\s+/)[1]) ? read([x]) : [];
      if (mark) out.push(mark); else wrong(at[name], `"${x}" isn't ${name === "arrows" ? 'an arrow like "c6a5 green"' : 'a square like "d5 yellow"'}`);
    }
    return out;
  };
  return {
    title, text: given.text || "", side: SIDES[given.side] || side, place, line,
    arrows: marked("arrows", readArrows, /^[a-h][1-8][a-h][1-8] \w+$/), squares: marked("squares", readSquares, /^[a-h][1-8] \w+$/),
  };
}

/** Every piece of prose in a guide: [{ text, block (null for the blurb), section }]. */
export function guideTexts(guide) {
  const out = [{ text: guide.blurb, block: null, section: null }];
  for (const section of guide.sections) {
    out.push({ text: section.title, block: null, section });
    for (const block of section.blocks) {
      if (block.type === "list") out.push(...block.items.map((text) => ({ text, block, section })));
      else if (block.type === "board") out.push({ text: block.title, block, section }, { text: block.text, block, section }, ...block.line.filter((m) => m.t).map((m) => ({ text: m.t, block, section })));
      else out.push({ text: block.text, block, section });
    }
  }
  return out.filter((x) => x.text);
}

/** The links in a text: [{ label, to }]. */
export const linksIn = (text) => [...String(text).matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)].map(([, label, to]) => ({ label, to }));

/** A text without its marks: "**Knight** to [d5](...)" -> "Knight to d5". */
export const plain = (text) => String(text).replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1").replace(/\*\*/g, "");

/** A guide in the list of guides (coach/knowledge/index.json). */
export function guideInfo(guide) {
  const words = guideTexts(guide).map((x) => plain(x.text)).join(" ").split(/\s+/).filter(Boolean).length;
  return {
    id: guide.id, title: guide.title, group: guide.group, order: guide.order, chapters: guide.chapters, names: guide.names, blurb: guide.blurb,
    minutes: Math.max(1, Math.round(words / 200)), boards: guide.sections.flatMap((s) => s.blocks).filter((b) => b.type === "board").length,
    sections: guide.sections.map((s) => s.title),
  };
}

/** index.json as a list of guides in order, with anything odd left out. */
export function readGuideList(raw) {
  const text = (x) => (typeof x === "string" ? x : ""), texts = (x) => (Array.isArray(x) ? x : []).filter((t) => text(t));
  const rank = (g) => GROUPS.findIndex(([id]) => id === g.group);
  return (raw && Array.isArray(raw.guides) ? raw.guides : []).filter((g) => g && text(g.id) && text(g.title)).map((g) => ({
    id: g.id, title: g.title, group: GROUPS.some(([id]) => id === g.group) ? g.group : "other", order: Number(g.order) || 0,
    chapters: texts(g.chapters), names: texts(g.names), blurb: text(g.blurb),
    minutes: Number(g.minutes) || 0, boards: Number(g.boards) || 0, sections: texts(g.sections),
  })).sort((a, b) => rank(a) - rank(b) || a.order - b.order || (a.id < b.id ? -1 : 1));
}

/** The guides as the page loads them, from the folder they're in. */
export class Guides {
  constructor(base, { fetchJson = getJson, fetchText = getText } = {}) {
    Object.assign(this, { base, fetchJson, fetchText });
    this.all = null;
    this.loading = new Map();
  }

  /** The list of them: [guideInfo]. (Loaded once; a failed load is tried again the next time.) */
  list() {
    if (!this.all) {
      this.all = this.fetchJson(new URL("index.json", this.base).href).then(readGuideList);
      this.all.catch(() => { this.all = null; });
    }
    return this.all;
  }

  /** The guide that goes with a chapter; null if there's none, or it can't be had right now. */
  forChapter(id) { return this.list().then((all) => all.find((g) => g.chapters.includes(id)) || null, () => null); }

  /** A guide, read; null if there's none of that name. */
  async get(id) {
    if (!(await this.list()).some((g) => g.id === id)) return null;
    if (!this.loading.has(id)) {
      const p = this.fetchText(new URL(`${encodeURIComponent(id)}.md`, this.base).href).then((text) => readGuide(id, text));
      this.loading.set(id, p);
      p.catch(() => this.loading.delete(id));
    }
    return this.loading.get(id);
  }
}
