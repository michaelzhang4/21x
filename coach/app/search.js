// Finding guides, patterns and lessons by any words: "...d5", "exchange sacrifice", "bad bishop". Every word has to match,
// as written (or its beginning, while typing) or in another form of it ("sac", "sacrificing"); where they stand together,
// as typed, comes first. No DOM here.
import { words } from "./grade.js";
import { guideTexts, plain, slug } from "./guide.js";

const rawWords = (text) => String(text ?? "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
/** A text ready to be searched: its words as written, in one line with a space before each, and their other forms. */
const searched = (text) => ({ line: ` ${rawWords(text).join(" ")} `, forms: words(text) });
const entry = (type, ref, title, text, about) => ({ type, ref, title: searched(title), text: searched(text), ...about });

/** Everything the two lists know (index.json of the course and of the guides), ready to search. */
export function searchable(index, guides = []) {
  return [
    // A guide also has its sections to find: by their titles, until the guide itself is loaded (deepenGuide).
    ...guides.map((g) => entry("guide", g.id, g.title, [g.names, g.blurb, g.sections].flat().join(" . "), {
      guide: g, parts: g.sections.map((title) => ({ id: slug(title), title, words: searched(title) })),
    })),
    ...index.chapters.flatMap((c) => {
      const names = new Map(c.patterns.map((p) => [p.id, p.name]));
      return [
        entry("chapter", c.id, c.title, c.blurb, { chapter: c }),
        ...c.patterns.map((p) => entry("pattern", `${c.id}/${p.id}`, p.name, [p.rule, ...p.signs, ...p.notWhen, c.title].join(" "), { chapter: c, pattern: p })),
        ...c.lessons.map((l) => entry("lesson", l.id, l.title, [l.kind, c.title, ...l.patterns.map((p) => names.get(p) || p)].join(" "), { chapter: c, lesson: l })),
      ];
    }),
  ];
}

/** The words inside a lesson file (as it comes) worth searching: its goal, plans, ideas and takeaway. */
export function lessonWords(raw) {
  const out = [];
  const take = (x) => { if (typeof x === "string") out.push(x); else if (Array.isArray(x)) x.forEach(take); };
  const each = (list, fn) => { if (Array.isArray(list)) for (const x of list) if (x && typeof x === "object") fn(x); };
  take(raw.goal);
  each(raw.steps, (s) => { each(s.plans, (p) => { take(p.name); take(p.goal); take(p.idea); }); each(s.also_fine, (m) => take(m.why)); each(s.ideas, (i) => take(i.text)); });
  each([raw.takeaway], (t) => { take(t.rule); take(t.signs); });
  return out.join(" ");
}

/** Make a lesson's own words searchable too. */
export function deepen(entries, lessonId, text) {
  const e = entries.find((x) => x.type === "lesson" && x.ref === lessonId);
  if (e) e.deep = searched(text);
}

/** Make everything a guide says searchable, section by section. (guide: see readGuide in guide.js.) */
export function deepenGuide(entries, guide) {
  const e = entries.find((x) => x.type === "guide" && x.ref === guide.id);
  if (!e) return;
  const texts = guideTexts(guide).filter((x) => x.section && x.section.title !== "Sources");
  e.parts = [...new Set(texts.map((x) => x.section))].map((s) => ({ id: s.id, title: s.title, words: searched(texts.filter((x) => x.section === s).map((x) => plain(x.text)).join(" ")) }));
  e.deep = { line: e.parts.map((p) => p.words.line).join("|"), forms: new Set(e.parts.flatMap((p) => [...p.words.forms])) };
}

const tokensOf = (query) => String(query ?? "").toLowerCase().split(/\s+/).map((t) => t.replace(/^\.+|[.,;:!?+#]+$/g, "")).filter(Boolean)
  .map((t) => ({ raw: rawWords(t), forms: words(t) })).filter((t) => t.raw.length);
const has = (part, t) => !!part && (t.raw.every((w) => part.line.includes(` ${w}`)) || (t.forms.size > 0 && [...t.forms].every((f) => part.forms.has(f))));
/** Whether several words stand together in a text as they were typed. */
const together = (part, query) => { const phrase = rawWords(query).join(" "); return !!part && phrase.includes(" ") && part.line.includes(` ${phrase}`); };

/** The sections of a guide's entry where every word of the query is, those with it in their title first: [{ id, title }]. */
export function sectionsFound(e, query) {
  const tokens = tokensOf(query);
  if (!tokens.length) return [];
  const rank = (p) => { const title = searched(p.title); return (tokens.some((t) => has(title, t)) ? 2 : 0) + (together(p.words, query) ? 1 : 0); };
  return e.parts.filter((p) => tokens.every((t) => has(p.words, t))).sort((a, b) => rank(b) - rank(a));
}

/** The entries that match every word of the query, the best first. */
export function search(entries, query) {
  const tokens = tokensOf(query);
  if (!tokens.length) return [];
  const found = [];
  for (const e of entries) {
    let score = 0;
    for (const t of tokens) {
      const s = has(e.title, t) ? 4 : has(e.text, t) ? 2 : has(e.deep, t) ? 1 : 0;
      if (!s) { score = 0; break; }
      score += s;
    }
    if (!score) continue;
    // A guide with all the words in most of its sections is about them more than one that has them in one place.
    const spread = e.type === "guide" ? sectionsFound(e, query).length / Math.max(1, e.parts.length) : 0;
    const phrase = [e.title, e.text, e.deep].some((part) => together(part, query)) ? 1.5 : 0;
    found.push({ e, score: score / tokens.length + spread + phrase + (e.type === "pattern" ? 0.5 : 0) });
  }
  return found.sort((a, b) => b.score - a.score).map((x) => x.e);
}
