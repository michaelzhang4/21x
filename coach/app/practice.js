// Practice: the questions due for review, or a mixed set when nothing is due, or one pattern's. Chapters are mixed so
// that recognising the kind of position is part of the task: where a position comes from is only said afterwards.
import { lessonOf, onItsOwn, questionsOf } from "./course.js";
import { youAre } from "./lesson.js";
import { Question } from "./question.js";
import { RATED_WORDS, SESSION, askAgain, dueKeys, mixed, mixedPractice, shakiness, whenDue } from "./schedule.js";
import { esc, plural, rich } from "./text.js";

/** A session as it's kept over a reload (see kept below): which questions, and how they went so far. */
export const keptSession = ({ wanted, queue, results }) => ({ wanted, queue: queue.map(({ key, q, again }, i) => ({ le: q.lesson.id, key, again, rating: results[i] ? results[i].rating : null })) });

export class PracticeView {
  constructor(app) { this.app = app; }

  async mount({ pattern = "", mode = "" }) {
    const { app } = this;
    const wanted = pattern ? `pattern:${pattern}` : mode;
    let s = app.practice;
    const fresh = !s || s.over || s.wanted !== wanted;
    if (fresh) {
      const still = app.wanted(), kept = await this.kept(wanted);
      s = { wanted, pattern, at: 0, results: [], question: null, over: false, ...kept };
      s.queue = kept ? kept.queue : pattern ? await this.patternQueue(pattern) : mode === "mixed" ? await this.mixedQueue() : await this.dueQueue();
      if (!s.queue.length && !pattern && mode !== "mixed") s.queue = await this.mixedQueue();
      if (!still()) return;
      s.queue = s.queue.map((x) => ({ ...x, q: onItsOwn(x.q) }));
      app.practice = s;
    }
    this.s = s;
    this.show({ slide: true });
    return fresh;
  }

  /** The session that was open when the page was reloaded, if it's this one: { at, queue, results }; or null. */
  async kept(wanted) {
    const { app } = this, was = app.kept.practice;
    app.kept.practice = null;
    if (!was || was.wanted !== wanted || !Array.isArray(was.queue)) return null;
    const queue = [];
    for (const { le, key, again, rating } of was.queue) {
      const { lesson } = await app.course.lesson(le).catch(() => ({ lesson: null }));
      const q = lesson && questionsOf(lesson).find((x) => x.key === key);
      if (!q) return null;
      queue.push({ key, q, chapter: q.chapter.id, again: !!again, rating });
    }
    const results = queue.map(({ q, rating, again }) => (RATED_WORDS[rating] ? { q, rating, again } : null)), at = results.findIndex((r) => !r);
    return at < 0 ? null : { at, queue, results: results.slice(0, at) };
  }

  /** The question with this key, or null if the course doesn't have it any more (then its record goes too). */
  async find(key) {
    const { course, store } = this.app;
    const e = store.items[key];
    const { lesson } = await course.lesson(e.le);
    const q = lesson && questionsOf(lesson).find((x) => x.key === key);
    if (!q && lesson) delete store.items[key]; // the lesson has changed
    return q || null;
  }

  async dueQueue() {
    const { app } = this;
    const found = [];
    for (const key of dueKeys(app.dueItems())) {
      if (found.length >= SESSION) break;
      const q = await this.find(key).catch(() => null);
      if (q) found.push({ key, q, chapter: q.chapter.id });
    }
    return mixed(found);
  }

  /** The shakiest questions seen before, with practice positions nobody has asked yet. */
  async mixedQueue() {
    const { store, course } = this.app;
    const seen = Object.entries(store.items).filter(([, e]) => course.lessonInfo.has(e.le))
      .map(([key, entry]) => ({ key, entry, chapter: entry.ch }));
    const picked = mixedPractice(seen, await this.freshPositions());
    const out = [];
    for (const x of picked) {
      const q = x.q || await this.find(x.key).catch(() => null);
      if (q) out.push({ key: x.key, q, chapter: q.chapter.id });
    }
    return mixed(out);
  }

  /** Practice positions not seen yet, from a few chapters (those begun, and those the player meets most, come first). */
  async freshPositions() {
    const { store, course } = this.app;
    const begun = new Set(Object.values(store.items).map((e) => e.ch));
    const some = course.index.chapters.filter((c) => c.lessons.some((l) => l.practice))
      .map((c) => ({ c, s: Math.random() + (begun.has(c.id) ? 1 : 0) + (c.reach || 0) })).sort((a, b) => b.s - a.s).slice(0, 6);
    const out = [];
    for (const chapter of await Promise.all(some.map(({ c }) => course.chapter(c.id).catch(() => null)))) {
      if (!chapter) continue;
      // Finished lessons first, then the must-know ones.
      const info = (id) => course.lessonInfo.get(id) || { level: 3 };
      const ids = [...chapter.raw.keys()].map((id) => ({ id, s: (store.lessons[id] && store.lessons[id].done ? 0 : info(id).level) + Math.random() * 0.9 })).sort((a, b) => a.s - b.s).slice(0, 5);
      for (const { id } of ids) {
        for (const q of lessonOf(chapter, id).practice) if (!store.items[q.key]) out.push({ key: q.key, q, chapter: chapter.id });
      }
    }
    return out;
  }

  /** Everything on one pattern ("chapter/pattern"): questions seen before, shakiest first, then new positions. */
  async patternQueue(ref) {
    const { store, course } = this.app;
    const cut = ref.indexOf("/");
    const chapter = await course.chapter(ref.slice(0, cut)).catch(() => null);
    if (!chapter) return [];
    const all = [...chapter.raw.keys()].flatMap((id) => questionsOf(lessonOf(chapter, id))).filter((q) => q.patterns.includes(ref.slice(cut + 1)));
    const seen = all.filter((q) => store.items[q.key]).sort((a, b) => shakiness(store.items[b.key]) - shakiness(store.items[a.key]));
    const fresh = all.filter((q) => !store.items[q.key] && q.kind === "practice");
    return [...seen, ...fresh].slice(0, SESSION).map((q) => ({ key: q.key, q, chapter: q.chapter.id }));
  }

  show({ slide = false } = {}) {
    const { app, s } = this;
    if (!s.queue.length) { this.showEmpty(); return; }
    if (s.at >= s.queue.length) { this.showEnd(); return; }
    const { q, again } = s.queue[s.at];
    app.layout("desk");
    app.header({
      title: s.pattern ? app.course.pattern(s.pattern).name : "Practice", back: "#/", at: s.at,
      steps: s.queue.map((x, i) => ({ mark: s.results[i] ? s.results[i].rating : "", open: false, label: "Position" })),
    });
    s.question ||= new Question(app, q, {
      kicker: `${youAre(q.side)}<span>${again ? "Once more" : `Position ${s.at + 1} of ${s.queue.length}`}</span>`,
      from: `From <a href="#/lesson/${encodeURIComponent(q.lesson.id)}">${esc(q.lesson.title)}</a> in ${esc(q.chapter.title)}.`,
      nextLabel: s.at === s.queue.length - 1 ? "Finish" : "Next",
      onNext: (rating) => this.next(rating),
    });
    app.showing = s.question;
    s.question.show({ slide });
  }

  next(rating) {
    const { s } = this;
    const item = s.queue[s.at];
    s.results[s.at] = { q: item.q, rating, again: item.again };
    if (rating === "missed" && !item.again) s.queue = askAgain(s.queue, s.at, { ...item, again: true });
    s.at++;
    s.question = null;
    window.scrollTo(0, 0);
    this.show({ slide: true });
  }

  showEmpty() {
    const { app, s } = this;
    s.over = true;
    app.layout("page");
    app.header({ title: "Practice", back: "#/" });
    app.showing = this;
    const c = s.pattern && app.course.chapterInfo.get(s.pattern.slice(0, s.pattern.indexOf("/")));
    app.page.innerHTML = `<section class="center"><h1>Nothing to practise ${s.pattern ? "on this" : ""} yet</h1>
      <p class="muted">${s.pattern ? "Its questions come back here once you've done its lessons." : "Do a lesson first: its questions come back here."}</p>
      <div class="actions">${c ? `<a class="btn primary" href="#/chapter/${encodeURIComponent(c.id)}" data-primary>${esc(c.title)}</a><a class="btn" href="#/">Home</a>` : `<a class="btn primary" href="#/" data-primary>Home</a>`}</div></section>`;
  }

  showEnd() {
    const { app, s } = this;
    s.over = true;
    app.layout("page");
    app.header({ title: "Practice", back: "#/" });
    app.showing = this;
    const firsts = s.results.filter((r) => !r.again);
    const n = (rating) => firsts.filter((r) => r.rating === rating).length;
    const left = dueKeys(app.dueItems()).length;
    app.page.innerHTML = `<section class="wrap-up">
      <h1>${n("got") === firsts.length ? "All of them. Well done." : `${n("got")} of ${plural(firsts.length, "position")} right`}</h1>
      <p class="muted">${[n("partly") && `${n("partly")} partly`, n("missed") && `${n("missed")} missed`].filter(Boolean).join(", ") || "They'll be back later each time."}</p>
      <ul class="results">${firsts.map(({ q, rating }) => {
    const e = app.store.items[q.key];
    return `<li><span class="dot ${rating}"></span><span><a href="#/lesson/${encodeURIComponent(q.lesson.id)}">${esc(q.pattern ? app.course.pattern(`${q.chapter.id}/${q.pattern}`).name : q.lesson.title)}</a>
          <small>${rich(q.prompt)}</small></span><small>${RATED_WORDS[rating]}${e ? `, back ${whenDue(e.due)}` : ""}</small></li>`;
  }).join("")}</ul>
      <div class="actions">
        ${left ? `<a class="btn primary" href="#/practice" data-act="again" data-primary>Review ${left > SESSION ? `the next ${SESSION}` : `${left} more`}</a>`
    : `<a class="btn primary" href="#/practice?mode=mixed" data-act="again" data-primary>More mixed practice</a>`}
        <a class="btn" href="#/">Home</a></div></section>`;
  }

  act(name, el) {
    if (this.s && this.s.question && this.s.question.act(name, el)) return true;
    if (name === "again") { this.app.go(el.getAttribute("href"), true); return true; }
    return false;
  }

  key(e) {
    if (this.s && this.s.question) return this.s.question.key(e);
    if (e.key === "Enter") { const a = this.app.page.querySelector("[data-primary]"); if (a) a.click(); return true; }
    return false;
  }

  input(el) { if (this.s && this.s.question) this.s.question.input(el); }
  change(el) { if (this.s && this.s.question) this.s.question.change(el); }
  tap(el) { if (this.s && this.s.question) this.s.question.tap(el); }
  leave() { if (this.s && this.s.question) this.s.question.leave(); }
}

