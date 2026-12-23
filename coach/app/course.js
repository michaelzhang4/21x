// The course: reading coach/build/ (index.json first, chapters when they're needed) into objects the screens can
// trust. The format is in coach/SCHEMA.md ("Built format"). Any field can be missing or odd: positions and lines
// are checked with the chess rules here, and whatever doesn't make sense is left out, so no screen has to worry.
import { BLACK, Position, moveToUci, parseSquare } from "../../js/rules.js";
import { buildLine, moveFromSan, position, positionHash, sanTokens } from "./chess.js";
import { isNumber } from "./text.js";

export const GROUPS = [
  ["openings", "Openings"], ["structures", "Pawn structures and plans"], ["tactics", "Tactics and attack"],
  ["endgames", "Endgames"], ["thinking", "Thinking"], ["games", "Whole games"], ["other", "More"],
];
export const KINDS = {
  plan: "Plan", tactic: "Tactic", defence: "Defence", structure: "Structure", endgame: "Endgame", game: "Game", thinking: "Thinking",
};
export const COLORS = ["green", "red", "blue", "yellow"];
/** The ratings the evidence is given for, weakest first. */
export const RATINGS = ["1800", "2000", "2200", "2500"];

const object = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : null);
const list = (x) => (Array.isArray(x) ? x : []);
const text = (x) => (typeof x === "string" ? x.trim() : isNumber(x) ? String(x) : "");
/** Texts, whether the data has a list or a single one. */
const texts = (x) => (Array.isArray(x) ? x : [x]).map(text).filter(Boolean);
const oneOf = (x, options, otherwise) => (options.includes(x) ? x : otherwise);
const titled = (id) => { const s = String(id).replace(/[-_]+/g, " ").trim(); return s.charAt(0).toUpperCase() + s.slice(1); };

// ---------- Arrows, squares, positions, lines ----------

/** Arrows as [{ from, to, color }], squares numbered as in js/rules.js. Accepts { from: "c6", to: "a5" } and "c6a5 red". */
export function readArrows(raw) {
  return list(raw).map((a) => {
    const o = typeof a === "string" ? { from: a.slice(0, 2), to: a.slice(2, 4), color: a.split(/\s+/)[1] } : object(a) || {};
    return { from: parseSquare(o.from), to: parseSquare(o.to), color: oneOf(o.color, COLORS, "green") };
  }).filter((a) => a.from >= 0 && a.to >= 0 && a.from !== a.to);
}

/** Squares as [{ sq, color }]. Accepts { sq: "d5", color } and "d5 red". */
export function readSquares(raw) {
  return list(raw).map((s) => {
    const o = typeof s === "string" ? { sq: s.slice(0, 2), color: s.split(/\s+/)[1] } : object(s) || {};
    return { sq: parseSquare(o.sq), color: oneOf(o.color, COLORS, "yellow") };
  }).filter((s) => s.sq >= 0);
}

const marks = (raw) => ({ arrows: readArrows(raw.arrows), squares: readSquares(raw.squares) });

/** Play `moves` (UCI) from the start: { pos, last } or null if one isn't legal. */
function replay(moves) {
  let pos = Position.start(), last = null;
  for (const uci of moves) {
    last = pos.moveFromUci(uci);
    if (!last) return null;
    pos = pos.play(last);
  }
  return { pos, last };
}

/**
 * Where something in the data stands: { pos, path (UCI moves from the start, or null), last (the move just played) }.
 * `raw` has fen and perhaps path (built), or start and at (as authors write them); `from` is the previous step's place.
 */
export function readPlace(raw, from = null) {
  const start = object(raw.start) || {};
  const path = typeof raw.path === "string" ? raw.path.split(/\s+/).filter(Boolean) : Array.isArray(raw.path) ? raw.path : null;
  const played = path && replay(path);
  const pos = position(raw.fen);
  if (pos) {
    if (played && played.pos.key() === pos.key()) return { pos, path, last: played.last };
    // No history given: the moves in `at` still tell which move was the last.
    const on = from && raw.at ? playOn(from, sanTokens(raw.at)) : null;
    return on && on.pos.key() === pos.key() ? { ...on, pos } : { pos, path: null, last: null };
  }
  if (played) return { pos: played.pos, path, last: played.last };
  const base = position(start.fen) ? { pos: position(start.fen), path: null, last: null }
    : start.moves ? playOn({ pos: Position.start(), path: [], last: null }, sanTokens(start.moves)) : from;
  return base && raw.at ? playOn(base, sanTokens(raw.at)) : base;
}

function playOn(place, sans) {
  let { pos, path, last } = place;
  for (const san of sans) {
    const m = moveFromSan(pos, san);
    if (!m) return null;
    pos = pos.play(m);
    path = path && [...path, moveToUci(m)];
    last = m;
  }
  return { pos, path, last };
}

/** Whether a step goes on from the one before it. If not it's another position (it has a start of its own). */
function follows(before, now, own) {
  if (before.pos.key() === now.pos.key()) return true;
  if (before.path && now.path) return before.path.length < now.path.length && before.path.every((m, i) => m === now.path[i]);
  return !own;
}

/** A line to step through, from `pos` (see buildLine): each move with t (its comment), arrows, squares and cp. */
export function readLine(pos, raw) {
  return buildLine(pos, raw).map((x) => ({
    san: x.san, uci: x.uci, move: x.move, before: x.before, pos: x.pos,
    t: text(x.t), cp: isNumber(x.cp) ? x.cp : null, ...marks(x),
  }));
}

/** A line's first move is also in the table, from another search: one number for one move. Returns the line. */
function agree(line, table) {
  const r = line.length && table ? object(table[line[0].uci]) : null;
  if (r && isNumber(r.cp)) line[0].cp = r.cp;
  return line;
}

const side = (x, otherwise) => ({ black: "b", b: "b", white: "w", w: "w" })[String(x ?? "").toLowerCase()] || otherwise;
const turn = (pos) => (pos.turn === BLACK ? "b" : "w");

// ---------- The index ----------

function readPattern(raw) {
  if (typeof raw === "string") return { id: raw, name: titled(raw), rule: "", signs: [], notWhen: [] };
  const p = object(raw);
  if (!p || !text(p.id)) return null;
  return { id: text(p.id), name: text(p.name) || titled(p.id), rule: text(p.rule), signs: texts(p.signs), notWhen: texts(p.not_when) };
}

const readSources = (raw) => list(raw).map((s) => (typeof s === "string" ? { title: s, url: "", usedFor: "" }
  : { title: text(object(s) && s.title) || text(object(s) && s.url), url: text(object(s) && s.url), usedFor: text(object(s) && s.used_for) }))
  .filter((s) => s.title);

/** index.json as { built, chapters: [{ id, title, group, order, blurb, reach, lessons, patterns }] }, in course order. */
export function readIndex(raw) {
  const seen = new Set();
  const chapters = list(raw && raw.chapters).map(object).filter((c) => c && text(c.id) && !seen.has(text(c.id)) && seen.add(text(c.id))).map((c, i) => ({
    id: text(c.id),
    title: text(c.title) || titled(c.id),
    group: oneOf(c.group, GROUPS.map(([g]) => g), "other"),
    order: isNumber(c.order) ? c.order : i + 1,
    blurb: text(c.blurb),
    reach: isNumber(c.reach) && c.reach > 0 ? Math.min(1, c.reach) : null,
    lessons: list(c.lessons).map(object).filter((l) => l && text(l.id)).map((l) => ({
      id: text(l.id), title: text(l.title) || titled(l.id), kind: oneOf(l.kind, Object.keys(KINDS), ""), level: level(l.level),
      patterns: texts(l.patterns), asks: count(l.asks), practice: count(l.practice), chapter: text(c.id),
    })),
    patterns: list(c.patterns).map(readPattern).filter(Boolean),
  }));
  const rank = (c) => GROUPS.findIndex(([g]) => g === c.group);
  chapters.sort((a, b) => a.order - b.order || rank(a) - rank(b));
  return { built: text(raw && raw.built), chapters };
}
const level = (x) => (isNumber(x) ? Math.min(3, Math.max(1, Math.round(x))) : 1);
const count = (x) => (isNumber(x) && x > 0 ? Math.round(x) : Array.isArray(x) ? x.length : 0);

// ---------- A chapter ----------

/** A chapter file: its own page, and its lessons as they came (each is read when it's opened). */
export function readChapter(raw, info = {}) {
  const c = { ...(object(raw && raw.chapter) || object(raw) || {}) };
  const lessons = Array.isArray(raw && raw.lessons) ? raw.lessons : Object.values(object(raw && raw.lessons) || {});
  const id = text(c.id) || info.id || "";
  return {
    id,
    title: text(c.title) || info.title || titled(id),
    group: info.group || c.group || "other",
    reach: info.reach ?? null,
    blurb: text(c.blurb) || info.blurb || "",
    lines: texts(c.lines),
    maps: list(c.maps).map(object).filter(Boolean).map((m) => readMap(m, c)).filter(Boolean),
    patterns: list(c.patterns).map(readPattern).filter(Boolean),
    sources: readSources(c.sources),
    raw: new Map(lessons.map(object).filter((l) => l && text(l.id)).map((l) => [text(l.id), l])),
    read: new Map(),
  };
}

function readMap(m, chapter) {
  const place = readPlace(m);
  const out = {
    title: text(m.title), side: side(m.side ?? chapter.side, "b"), ...marks(m), ...(place || { pos: null }),
    you: texts(m.you), them: texts(m.them), trades: texts(m.trades), endgame: texts(m.endgame),
  };
  return place || out.you.length || out.them.length || out.trades.length || out.endgame.length ? out : null;
}

/** One lesson of a chapter, read once: { id, title, kind, level, side, patterns, goal, steps, takeaway, practice, sources }. */
export function lessonOf(chapter, id) {
  if (!chapter.read.has(id) && chapter.raw.has(id)) chapter.read.set(id, readLesson(chapter.raw.get(id), chapter));
  return chapter.read.get(id) || null;
}

export function readLesson(raw, chapter = { id: "", title: "", patterns: [] }) {
  const id = text(raw.id);
  const keys = new Map(); // positions asked about so far, so that two questions on one position have their own names
  const key = (pos) => {
    const k = `${id}:${positionHash(pos)}`;
    keys.set(k, (keys.get(k) || 0) + 1);
    return keys.get(k) > 1 ? `${k}.${keys.get(k)}` : k;
  };
  const lesson = {
    id, chapter: chapter.id, title: text(raw.title) || titled(id), kind: oneOf(raw.kind, Object.keys(KINDS), ""), level: level(raw.level),
    side: side(raw.side ?? chapter.side, "b"), patterns: texts(raw.patterns), goal: text(raw.goal), sources: readSources(raw.sources), steps: [],
  };
  const about = { lesson, chapter };
  let at = readPlace({ fen: raw.fen, path: raw.path, start: raw.start });
  for (const s of list(raw.steps).map(object).filter(Boolean)) {
    const place = readPlace(s, at);
    if (!place) continue;
    const step = s.type === "ask" || (s.type !== "read" && s.prompt) ? readAsk(s, place, about) : readRead(s, place, about);
    const elsewhere = !!at && !follows(at, place, !!object(s.start));
    at = place;
    if (!step) continue;
    step.elsewhere = elsewhere && lesson.steps.length > 0;
    if (step.type === "ask") step.key = key(place.pos);
    lesson.steps.push(step);
  }
  const t = object(raw.takeaway);
  lesson.takeaway = t && { rule: text(t.rule), signs: texts(t.signs), notWhen: texts(t.not_when) };
  if (lesson.takeaway && !lesson.takeaway.rule && !lesson.takeaway.signs.length) lesson.takeaway = null;
  lesson.practice = list(raw.practice).map(object).filter(Boolean).map((p) => readPractice(p, about)).filter(Boolean);
  for (const p of lesson.practice) p.key = key(p.pos);
  return lesson;
}

function readRead(s, place, { lesson }) {
  const step = { type: "read", side: lesson.side, ...place, title: text(s.title), text: text(s.text), ...marks(s), line: readLine(place.pos, s.line) };
  return step.text || step.title || step.line.length ? step : null;
}

/** Everything a lesson asks: its questions, then its new positions. */
export const questionsOf = (lesson) => [...lesson.steps.filter((s) => s.type === "ask"), ...lesson.practice];

/** A lesson's question when it comes back on its own: without the lesson around it, its prompt may need other words. */
export const onItsOwn = (q) => (q.alone ? { ...q, prompt: q.alone } : q);

function readAsk(s, place, { lesson, chapter }) {
  const { pos } = place, table = object(s.table);
  const plans = list(s.plans).map(object).filter(Boolean).map((p) => readPlan(p, pos)).filter(Boolean);
  const mistakes = list(s.mistakes).map(object).filter(Boolean).map((m) => readMistake(m, pos)).filter(Boolean);
  const named = new Set([...plans.flatMap((p) => [p.uci, ...p.also]), ...mistakes.map((m) => m.uci)]);
  const alsoFine = list(s.also_fine).map((m) => (typeof m === "string" ? { move: m } : object(m))).filter(Boolean).map((m) => readFine(m, pos)).filter((m) => m && !named.has(m.uci));
  for (const x of [...plans, ...mistakes]) agree(x.line, table);
  const o = object(s.opponent) || (text(s.opponent) ? { text: s.opponent } : null);
  return {
    type: "ask", kind: "ask", chapter, lesson, patterns: lesson.patterns, side: side(s.side, lesson.side), ...place,
    prompt: text(s.prompt) || "What's your plan here?",
    alone: text(s.alone),
    hints: texts(s.hints),
    opponent: o && { text: text(o.text), ...marks(o), line: agree(readLine(pos, o.line), table) },
    plans, mistakes, alsoFine,
    ideas: list(s.ideas).map((i) => (typeof i === "string" ? { text: i } : object(i))).filter((i) => i && text(i.text))
      .map((i) => ({ text: text(i.text), match: texts(i.match) })),
    table,
    evidence: object(s.evidence) || {},
  };
}

function readPlan(p, pos) {
  const line = readLine(pos, p.line);
  const first = line.length ? line[0].move : pos.moveFromUci(p.uci);
  const plan = {
    name: text(p.name), tag: oneOf(p.tag, ["main", "good", "playable"], "good"), style: text(p.style),
    uci: first ? moveToUci(first) : null, san: first ? pos.san(first) : "", line,
    also: texts(p.also).map((san) => moveFromSan(pos, san) || pos.moveFromUci(san)).filter(Boolean).map(moveToUci),
    idea: text(p.idea), goal: text(p.goal), chooseWhen: text(p.choose_when), failsWhen: text(p.fails_when), ...marks(p),
    evidence: object(p.evidence) || {},
  };
  plan.name ||= plan.san ? `Play ${pos.turn === BLACK ? "..." : ""}${plan.san}` : "";
  return plan.name && (plan.line.length || plan.idea || plan.uci) ? plan : null;
}

function readMistake(m, pos) {
  const move = pos.moveFromUci(m.uci) || moveFromSan(pos, m.move) || (list(m.line).length ? (readLine(pos, m.line)[0] || {}).move : null);
  if (!move) return null;
  const uci = moveToUci(move);
  let line = readLine(pos, m.line);
  if (!line.length || line[0].uci !== uci) line = readLine(pos, [{ uci }, ...list(m.line)]); // the line should start with the mistake
  return {
    uci, san: pos.san(move), tempting: text(m.tempting), why: text(m.why), line, ...marks(m),
    cp: isNumber(m.cp) ? m.cp : null, win: isNumber(m.win) ? m.win : null, humans: object(m.humans),
  };
}

/** A sound move that is neither a plan nor a mistake: { uci, san, why, humans }. */
function readFine(m, pos) {
  const move = pos.moveFromUci(m.uci) || moveFromSan(pos, m.move);
  return move ? { uci: moveToUci(move), san: pos.san(move), why: text(m.why), humans: object(m.humans) } : null;
}

function readPractice(p, { lesson, chapter }) {
  const place = readPlace(p);
  if (!place) return null;
  const { pos } = place;
  const answers = texts(p.answers).map((san) => moveFromSan(pos, san) || pos.moveFromUci(san)).filter(Boolean).map(moveToUci);
  let line = readLine(pos, p.line);
  if (!line.length && (answers[0] || p.uci)) line = readLine(pos, [{ uci: answers[0] || p.uci }]);
  if (!answers.length && line.length) answers.push(line[0].uci);
  if (!answers.length) return null; // nothing to answer
  const pattern = text(p.pattern) || lesson.patterns[0] || "";
  return {
    type: "practice", kind: "practice", chapter, lesson, id: text(p.id), pattern, patterns: pattern ? [pattern] : [],
    side: side(p.side, turn(pos)), ...place, prompt: text(p.prompt) || `${pos.turn === BLACK ? "Black" : "White"} to play. What's the plan?`,
    hints: texts(p.hints), answers, line: agree(line, object(p.table)), why: text(p.why), ...marks(p), from: text(p.from), url: text(p.url),
    table: object(p.table), evidence: object(p.evidence) || {},
  };
}

// ---------- Loading ----------

export class Course {
  constructor(base, index, sample = false) {
    this.base = base;     // folder of the chapter files
    this.index = index;   // see readIndex
    this.sample = sample; // the sample lessons in fixtures/, not the real course
    this.loading = new Map();
    this.lessonInfo = new Map(index.chapters.flatMap((c) => c.lessons.map((l) => [l.id, l])));
    this.chapterInfo = new Map(index.chapters.map((c) => [c.id, c]));
  }

  /**
   * The built course, or the sample lessons when there isn't one yet (or `sample` asks for them). A course that is there
   * but can't be loaded is an error: showing the samples instead would look as if everything was lost.
   */
  static async open({ build, fixtures, sample = false, fetchJson = getJson }) {
    if (!sample) {
      try {
        const index = readIndex(await fetchJson(new URL("index.json", build).href));
        if (index.chapters.length) return new Course(build, index);
      } catch (err) {
        if (err.status !== 404) throw err;
      }
    }
    return new Course(fixtures, readIndex(await fetchJson(new URL("index.json", fixtures).href)), true);
  }

  /** A chapter with its lessons (loaded once; a failed load can be tried again). */
  chapter(id, fetchJson = getJson) {
    if (!this.loading.has(id)) {
      const p = fetchJson(new URL(`${encodeURIComponent(id)}.json`, this.base).href).then((raw) => readChapter(raw, this.chapterInfo.get(id) || { id }));
      this.loading.set(id, p);
      p.catch(() => this.loading.delete(id));
    }
    return this.loading.get(id);
  }

  /** A lesson by its id: { chapter, lesson } (lesson is null if its chapter doesn't have it any more). */
  async lesson(id) {
    const info = this.lessonInfo.get(id);
    if (!info) return { chapter: null, lesson: null };
    const chapter = await this.chapter(info.chapter);
    return { chapter, lesson: lessonOf(chapter, id) };
  }

  /** A pattern by "chapter/pattern", from the index or a loaded chapter. */
  pattern(ref) {
    const cut = ref.indexOf("/");
    const c = this.chapterInfo.get(ref.slice(0, cut));
    const id = ref.slice(cut + 1);
    return (c && c.patterns.find((p) => p.id === id)) || { id, name: titled(id), rule: "", signs: [], notWhen: [] };
  }
}

/** A file of the course, tried a few times: a little server can drop a request, and a build may be writing the file right now. */
async function getFile(url, read) {
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(url, { cache: "no-cache" }); // so a new build shows on the next load
      if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status });
      return await read(r);
    } catch (err) {
      if (n >= 4 || (err.status >= 400 && err.status < 500)) throw err;
      await new Promise((resolve) => setTimeout(resolve, 250 * n));
    }
  }
}
export const getJson = (url) => getFile(url, (r) => r.json());
export const getText = (url) => getFile(url, (r) => r.text());
