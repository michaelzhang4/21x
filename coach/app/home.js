// Home: what to do now, the patterns missed most, and the chapters. Browse: every pattern and lesson, with a search.
import { GROUPS, KINDS } from "./course.js";
import { SESSION, chapterProgress, dueKeys, isDue, lessonState, missedPatterns, nextLesson } from "./schedule.js";
import { deepen, lessonWords, search, searchable } from "./search.js";
import { bullets, esc, howOften, plural, rich } from "./text.js";

const enc = encodeURIComponent;
const LEVEL_WORDS = { 1: "must know", 2: "useful", 3: "deeper" };

/** A lesson in a list: its state, title and what it's like. What it teaches would give it away, so that's named once it's done. */
export function lessonRow(app, l, { chapter = null } = {}) {
  const { store } = app;
  const state = lessonState(store.lessons, l.id), done = state === "done";
  const due = Object.values(store.items).filter((e) => e.le === l.id && isDue(e)).length;
  const taught = done ? l.patterns.map((id) => app.course.pattern(`${l.chapter}/${id}`).name) : [];
  const about = [chapter && esc(chapter.title), done && KINDS[l.kind], l.level > 1 && LEVEL_WORDS[l.level], l.asks && plural(l.asks, "question")].filter(Boolean).join(" · ");
  return `<li><a class="row-link ${state}" href="#/lesson/${enc(l.id)}">
    <span class="state" aria-label="${{ new: "New", started: "Begun", done: "Done" }[state]}"></span>
    <span class="what"><b>${esc(l.title)}</b><small>${about}</small>${taught.length ? `<small class="taught">${taught.map((t) => esc(t)).join(" · ")}</small>` : ""}</span>
    ${due ? `<span class="due">${due} to review</span>` : state === "started" ? `<span class="due">carry on</span>` : ""}</a></li>`;
}

export class HomeView {
  constructor(app) { this.app = app; }

  mount() {
    const { app } = this;
    const { course, store } = app;
    app.layout("page");
    app.header({ home: true });
    app.showing = this;
    const due = dueKeys(app.dueItems()).length, next = nextLesson(course.index, store.lessons);
    const fresh = !Object.keys(store.lessons).length && !Object.keys(store.items).length;
    const cards = [];
    if (due) {
      const now = Math.min(due, SESSION);
      cards.push(`<a class="now-card" href="#/practice"><small>Reviews</small><b>${plural(due, "position")} to look at again</b>
        <span>${due > SESSION ? `The ${SESSION} most overdue first, a` : "A"}bout ${Math.max(2, Math.round(now * 1.5))} minutes</span></a>`);
    }
    if (next) {
      const c = course.chapterInfo.get(next.chapter);
      const begun = lessonState(store.lessons, next.id) === "started";
      cards.push(`<a class="now-card" href="#/lesson/${enc(next.id)}"><small>${begun ? "Carry on" : fresh ? "Start here" : "Next lesson"}</small><b>${esc(next.title)}</b>
        <span>${esc(c.title)}${next.asks ? `, ${plural(next.asks, "question")}` : ""}</span></a>`);
    }
    cards.push(`<a class="now-card" href="#/practice?mode=mixed"><small>Practice</small><b>Mixed positions</b><span>From every chapter, so you have to recognise the idea</span></a>`);

    // (Not those of a lesson that's still going on: its next questions are about them too.)
    const over = Object.fromEntries(Object.entries(store.items).filter(([, e]) => e.kind === "practice" || lessonState(store.lessons, e.le) === "done"));
    const missed = missedPatterns(over).filter((m) => course.chapterInfo.has(m.ref.slice(0, m.ref.indexOf("/"))));
    const groups = GROUPS.map(([g, name]) => [name, course.index.chapters.filter((c) => c.group === g)]).filter(([, list]) => list.length);
    app.page.innerHTML = `<div class="home">
      ${course.sample ? `<p class="notice">These are sample lessons. The course appears here once it's built (<code>coach/ask build</code>).</p>` : ""}
      <h1>${fresh ? "Understand your positions" : "What to do now"}</h1>
      ${fresh ? `<p class="intro">You'll see positions you really get. Play your move, say the idea in a few words, and then see the plans a strong player would weigh up there, and why.</p>` : ""}
      <div class="now">${cards.map((c, i) => (i ? c : c.replace('class="now-card"', 'class="now-card first" data-primary'))).join("")}</div>
      ${missed.length ? `<section class="missed"><h2>You miss these most</h2><ul>${missed.map((m) => {
    const p = course.pattern(m.ref);
    return `<li><a href="#/practice?pattern=${enc(m.ref)}"><span class="what"><b>${esc(p.name)}</b>${p.rule ? `<small>${rich(p.rule)}</small>` : ""}</span>
        <span class="count">right ${m.got} of ${m.n}</span><span class="go">Practise</span></a></li>`;
  }).join("")}</ul></section>` : ""}
      ${groups.map(([name, list]) => `<section class="group"><h2>${name}</h2><div class="chapters">${list.map((c) => this.chapterCard(c)).join("")}</div></section>`).join("")}
      <footer class="foot"><a href="../">Maia Offline</a><button type="button" class="link" data-act="settings">Settings, keys and backups</button></footer>
    </div>`;
  }

  chapterCard(c) {
    const { store } = this.app;
    const p = chapterProgress(c, store.lessons, store.items), often = howOften(c.reach);
    return `<a class="chapter" href="#/chapter/${enc(c.id)}"><b>${esc(c.title)}</b>
      ${often ? `<small class="often">You meet it in ${often}</small>` : ""}
      ${c.blurb ? `<span class="blurb">${rich(c.blurb)}</span>` : ""}
      <span class="progress" role="img" aria-label="${p.done} of ${plural(p.total, "lesson")} done"><i style="width:${p.total ? (100 * p.done) / p.total : 0}%"></i></span>
      <small>${p.done ? `${p.done} of ${plural(p.total, "lesson")} done` : plural(p.total, "lesson")}${p.due ? ` · <span class="due">${p.due} to review</span>` : ""}</small></a>`;
  }

  key(e) {
    if (e.key !== "Enter") return false;
    const a = this.app.page.querySelector("[data-primary]");
    if (a) a.click();
    return true;
  }
}

export class BrowseView {
  constructor(app) {
    this.app = app;
    this.query = "";
    this.kind = "all"; // all | patterns | a kind of lesson
    this.inside = null; // null: not looked inside the lessons yet; "busy"; "done"
  }

  mount({ q = "" } = {}) {
    const { app } = this;
    this.entries ||= searchable(app.course.index);
    if (q) this.query = q;
    app.layout("page");
    app.header({ title: "Patterns and lessons", back: "#/" });
    app.showing = this;
    const kinds = Object.entries(KINDS).filter(([k]) => app.course.index.chapters.some((c) => c.lessons.some((l) => l.kind === k)));
    app.page.innerHTML = `<div class="browse-page">
      <h1 class="sr-only">Patterns and lessons</h1>
      <input id="find" class="search" type="search" placeholder="Search: ...d5, exchange sacrifice, bad bishop" autocomplete="off" aria-label="Search patterns and lessons" value="${esc(this.query)}">
      <div class="chips" role="radiogroup" aria-label="Show">${[["all", "All"], ["patterns", "Patterns"], ...kinds.map(([k, w]) => [k, w === "Tactic" ? "Tactics" : w === "Plan" ? "Plans" : w])]
    .map(([k, w]) => `<button type="button" role="radio" data-act="kind" data-kind="${k}" aria-checked="${k === this.kind}">${w}</button>`).join("")}</div>
      <div id="found"></div></div>`;
    this.draw();
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) document.getElementById("find").focus();
  }

  draw() {
    const { app } = this;
    const el = document.getElementById("found");
    if (!el) return;
    const wanted = (e) => (this.kind === "all" ? true : this.kind === "patterns" ? e.type === "pattern" : e.type === "lesson" && e.lesson.kind === this.kind);
    // The same search drawn again (more was found inside the lessons): what's open stays open.
    const what = `${this.kind} ${this.query}`;
    this.opened = new Map(this.drawn === what ? [...el.querySelectorAll(".pattern-row")].map((d) => [d.dataset.ref, d.open]) : []);
    this.drawn = what;
    if (!this.query.trim()) { el.innerHTML = this.everything(wanted); return; }
    const hits = search(this.entries, this.query).filter(wanted);
    const of = (type) => hits.filter((e) => e.type === type);
    const patterns = of("pattern"), lessons = of("lesson"), chapters = of("chapter");
    const looking = this.inside === "busy" ? `<p class="muted">Looking inside the lessons…</p>` : "";
    el.innerHTML = [
      patterns.length ? `<h2>Patterns</h2>${patterns.slice(0, 40).map((e) => this.patternHtml(e, patterns.length === 1)).join("")}` : "",
      chapters.length ? `<h2>Chapters</h2><ul class="lessons">${chapters.map((e) => `<li><a class="row-link" href="#/chapter/${enc(e.chapter.id)}"><span class="what"><b>${esc(e.chapter.title)}</b><small>${rich(e.chapter.blurb)}</small></span></a></li>`).join("")}</ul>` : "",
      lessons.length ? `<h2>Lessons</h2><ul class="lessons">${lessons.slice(0, 60).map((e) => lessonRow(app, e.lesson, { chapter: e.chapter })).join("")}</ul>` : "",
      hits.length ? looking : looking || `<p class="muted">Nothing matches every word. Try fewer, or another name for it.</p>`,
    ].join("");
  }

  everything(wanted) {
    const { app } = this;
    return app.course.index.chapters.map((c) => {
      const mine = this.entries.filter((e) => e.chapter === c && wanted(e));
      const patterns = mine.filter((e) => e.type === "pattern"), lessons = mine.filter((e) => e.type === "lesson");
      if (!patterns.length && !lessons.length) return "";
      return `<section><h2><a href="#/chapter/${enc(c.id)}">${esc(c.title)}</a></h2>
        ${patterns.map((e) => this.patternHtml(e)).join("")}
        ${lessons.length ? `<ul class="lessons">${lessons.map((e) => lessonRow(app, e.lesson)).join("")}</ul>` : ""}</section>`;
    }).join("");
  }

  patternHtml({ pattern: p, chapter: c, ref }, open = false) {
    const { store } = this.app;
    const all = c.lessons.filter((l) => l.patterns.includes(p.id)), done = all.filter((l) => lessonState(store.lessons, l.id) === "done");
    const left = all.length - done.length, met = done.length > 0 || Object.values(store.items).some((e) => e.ch === c.id && e.pat.includes(p.id));
    const rule = p.rule ? rich(p.rule) : "";
    return `<details class="pattern-row" data-ref="${esc(ref)}"${this.opened.get(ref) ?? open ? " open" : ""}><summary><b>${esc(p.name)}</b>${rule && met ? `<span>${rule}</span>` : ""}</summary><div>
      ${rule && !met ? `<p class="rule">${rule}</p>` : ""}
      ${p.signs.length ? `<h4>What gives it away</h4>${bullets(p.signs, "signs")}` : ""}
      ${p.notWhen.length ? `<h4>When it's wrong</h4>${bullets(p.notWhen, "nots")}` : ""}
      ${done.length ? `<h4>Lessons</h4><ul class="lessons">${done.map((l) => lessonRow(this.app, l)).join("")}</ul>` : ""}
      ${left ? `<p class="small">${done.length ? "Also in" : "In"} ${plural(left, "lesson")} of <a href="#/chapter/${enc(c.id)}">${esc(c.title)}</a> you haven't done yet.</p>` : all.length ? "" : `<p class="small">No lesson on it yet.</p>`}
      ${met ? `<a class="btn" href="#/practice?pattern=${enc(ref)}">Practise this pattern</a>` : ""}</div></details>`;
  }

  /** When the index alone finds little, read through the chapters for the words inside the lessons. */
  async lookInside() {
    if (this.inside) return;
    this.inside = "busy";
    this.draw();
    for (const c of this.app.course.index.chapters) {
      try {
        const chapter = await this.app.course.chapter(c.id);
        for (const [id, raw] of chapter.raw) deepen(this.entries, id, lessonWords(raw));
      } catch { /* that chapter stays as the index has it */ }
      if (this.app.showing !== this) { this.inside = null; return; }
      this.draw();
    }
    this.inside = "done";
    this.draw();
  }

  input(el) {
    if (el.id !== "find") return;
    this.query = el.value;
    this.draw();
    clearTimeout(this.timer);
    if (this.query.trim().length >= 3) this.timer = setTimeout(() => { if (document.querySelectorAll("#found .row-link, #found .pattern-row").length < 6) this.lookInside(); }, 400);
  }

  act(name, el) {
    if (name !== "kind") return false;
    this.kind = el.dataset.kind;
    for (const b of this.app.page.querySelectorAll("[data-act=kind]")) b.setAttribute("aria-checked", String(b.dataset.kind === this.kind));
    this.draw();
    return true;
  }

  key(e) {
    if (e.key === "Enter" && e.target.id === "find") {
      const first = document.querySelector("#found a.row-link");
      if (first && this.query.trim()) first.click();
      return true;
    }
    return false;
  }

  leave() { clearTimeout(this.timer); }
}
