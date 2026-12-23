// Finding patterns and lessons by any words: "...d5", "exchange sacrifice", "bad bishop". Every word has to match, as
// written (or its beginning, while typing) or in another form of it ("sac", "sacrificing"). No DOM here.
import { words } from "./grade.js";

const rawWords = (text) => String(text ?? "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const entry = (type, ref, title, text, about) => ({ type, ref, title: { raw: rawWords(title), forms: words(title) }, text: { raw: rawWords(text), forms: words(text) }, ...about });

/** Everything index.json knows, ready to search: patterns, lessons and chapters. */
export function searchable(index) {
  return index.chapters.flatMap((c) => {
    const names = new Map(c.patterns.map((p) => [p.id, p.name]));
    return [
      entry("chapter", c.id, c.title, c.blurb, { chapter: c }),
      ...c.patterns.map((p) => entry("pattern", `${c.id}/${p.id}`, p.name, [p.rule, ...p.signs, ...p.notWhen, c.title].join(" "), { chapter: c, pattern: p })),
      ...c.lessons.map((l) => entry("lesson", l.id, l.title, [l.kind, c.title, ...l.patterns.map((p) => names.get(p) || p)].join(" "), { chapter: c, lesson: l })),
    ];
  });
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
  if (e) e.deep = { raw: rawWords(text), forms: words(text) };
}

/** The entries that match every word of the query, the best first. */
export function search(entries, query) {
  const tokens = String(query ?? "").toLowerCase().split(/\s+/).map((t) => t.replace(/^\.+|[.,;:!?+#]+$/g, "")).filter(Boolean)
    .map((t) => ({ raw: rawWords(t), forms: words(t) })).filter((t) => t.raw.length);
  if (!tokens.length) return [];
  const has = (part, t) => !!part && (t.raw.every((w) => part.raw.some((x) => x.startsWith(w))) || (t.forms.size > 0 && [...t.forms].every((f) => part.forms.has(f))));
  const found = [];
  for (const e of entries) {
    let score = 0;
    for (const t of tokens) {
      const s = has(e.title, t) ? 4 : has(e.text, t) ? 2 : has(e.deep, t) ? 1 : 0;
      if (!s) { score = 0; break; }
      score += s;
    }
    if (score) found.push({ e, score: score / tokens.length + (e.type === "pattern" ? 0.5 : 0) });
  }
  return found.sort((a, b) => b.score - a.score).map((x) => x.e);
}
