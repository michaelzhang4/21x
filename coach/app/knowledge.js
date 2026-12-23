// Knowledge: the guides (one for each opening or idea, to look things up in), every pattern of the course, and a search
// over all of it, the lessons included.
import { GROUPS, KINDS } from "./course.js";
import { lessonRow } from "./home.js";
import { lessonState } from "./schedule.js";
import { deepen, deepenGuide, lessonWords, search, searchable, sectionsFound } from "./search.js";
import { bullets, esc, plural, rich } from "./text.js";

const enc = encodeURIComponent;
const KIND_WORDS = { ...KINDS, plan: "Plans", tactic: "Tactics" };

/** How long a guide is: "14 min · 8 boards". */
export const guideSize = (g) => [g.minutes && `${g.minutes} min`, g.boards && plural(g.boards, "board")].filter(Boolean).join(" · ");

export class KnowledgeView {
  constructor(app) {
    this.app = app;
    this.query = "";
    this.kind = "all"; // all | guides | patterns | a kind of lesson
    this.inside = null; // null: not looked inside the lessons yet; "busy"; "done"
    this.opened = new Map(); // which patterns and chapters are unfolded
  }

  async mount({ q = "", find = "" } = {}) {
    const { app } = this;
    if (!this.entries || this.trouble) {
      const wanted = app.wanted();
      let guides = [];
      this.trouble = "";
      try { guides = await app.guides.list(); } catch (err) { console.warn(err); this.trouble = err.message; }
      if (!wanted()) return;
      this.entries = searchable(app.course.index, guides);
      this.reading = null;
    }
    if (q) this.query = q;
    app.layout("page");
    app.header({ title: "Knowledge", half: "knowledge" });
    app.showing = this;
    const kinds = Object.keys(KINDS).filter((k) => app.course.index.chapters.some((c) => c.lessons.some((l) => l.kind === k)));
    const chip = (k, name) => `<button type="button" role="radio" data-act="kind" data-kind="${k}" aria-checked="${k === this.kind}">${name}</button>`;
    app.page.innerHTML = `<div class="browse-page">
      <h1 class="sr-only">Knowledge</h1>
      <input id="find" class="search" type="search" placeholder="Search: isolated pawn, ...d5, fork" autocomplete="off" aria-label="Search guides, patterns and lessons" value="${esc(this.query)}">
      <div class="chips" role="radiogroup" aria-label="Show">${chip("all", "All")}${chip("guides", "Guides")}${chip("patterns", "Patterns")}<span class="chips-word">Lessons:</span>${kinds.map((k) => chip(k, KIND_WORDS[k])).join("")}</div>
      <div id="found"></div></div>`;
    this.draw();
    if (this.query) this.readGuides();
    if (find || matchMedia("(hover: hover) and (pointer: fine)").matches) document.getElementById("find").focus({ preventScroll: true });
  }

  draw() {
    const { app } = this;
    const el = document.getElementById("found");
    if (!el) return;
    const wanted = (e) => this.kind === "all" || (this.kind === "guides" ? e.type === "guide" : this.kind === "patterns" ? e.type === "pattern" : e.type === "lesson" && e.lesson.kind === this.kind);
    // Drawn again (more was found inside the lessons, or they come back to it): what's open stays open.
    const what = `${this.kind} ${this.query}`;
    if (this.drawn !== what) this.opened.clear();
    this.drawn = what;
    if (!this.query.trim()) { el.innerHTML = this.everything(wanted); return; }
    const hits = search(this.entries, this.query).filter(wanted);
    const of = (type) => hits.filter((e) => e.type === type);
    const guides = of("guide"), patterns = of("pattern"), lessons = of("lesson"), chapters = of("chapter");
    const looking = this.inside === "busy" ? `<p class="muted">Looking inside the lessons…</p>` : "";
    el.innerHTML = [
      guides.length ? `<h2>Guides</h2><ul class="lessons">${guides.slice(0, this.kind === "guides" ? 40 : 6).map((e) => this.guideRow(e)).join("")}</ul>` : "",
      patterns.length ? `<h2>Patterns</h2>${patterns.slice(0, 40).map((e) => this.patternHtml(e, patterns.length === 1)).join("")}` : "",
      chapters.length ? `<h2>Chapters</h2><ul class="lessons">${chapters.map((e) => `<li><a class="row-link" href="#/chapter/${enc(e.chapter.id)}"><span class="what"><b>${esc(e.chapter.title)}</b><small>${rich(e.chapter.blurb)}</small></span></a></li>`).join("")}</ul>` : "",
      lessons.length ? `<h2>Lessons</h2><ul class="lessons">${lessons.slice(0, 60).map((e) => lessonRow(app, e.lesson, { chapter: e.chapter })).join("")}</ul>` : "",
      hits.length ? looking : looking || `<p class="muted">Nothing matches every word. Try fewer, or another name for it.</p>`,
    ].join("");
  }

  /** Without a search: the guides by group, then the patterns by chapter; or all lessons of a kind. */
  everything(wanted) {
    const mine = this.entries.filter(wanted), guides = mine.filter((e) => e.type === "guide"), patterns = mine.filter((e) => e.type === "pattern"), lessons = mine.filter((e) => e.type === "lesson");
    const out = [];
    if (this.trouble && ["all", "guides"].includes(this.kind)) out.push(`<p class="notice">The guides couldn't be loaded (${esc(this.trouble)}). <button type="button" class="inline" data-act="again">Try again</button></p>`);
    if (guides.length) {
      if (this.kind === "all") out.push(`<p class="intro">What the lessons teach, to look things up in: before a game, after one, or when you wonder what to do in a position.</p>`);
      for (const [g, name] of GROUPS) {
        const list = guides.filter((e) => e.guide.group === g);
        if (list.length) out.push(`<section><h2>${name}</h2><div class="chapters">${list.map((e) => this.guideCard(e.guide)).join("")}</div></section>`);
      }
    }
    if (this.kind === "all") {
      out.push(`<section><h2>Patterns</h2><p class="intro">The short rules behind the plans: what gives each away, and when it's wrong.</p>${this.app.course.index.chapters.map((c) => {
        const list = patterns.filter((e) => e.chapter === c);
        return list.length ? `<details class="pattern-chapter" data-fold="${esc(c.id)}"${this.opened.get(c.id) ? " open" : ""}><summary><b>${esc(c.title)}</b><small>${plural(list.length, "pattern")}</small><svg aria-hidden="true"><use href="#i-down"/></svg></summary>${list.map((e) => this.patternHtml(e)).join("")}</details>` : "";
      }).join("")}</section>`);
      return out.join("");
    }
    if (this.kind === "guides") return out.join("") || `<p class="muted">There are no guides yet.</p>`;
    for (const c of this.app.course.index.chapters) {
      const p = patterns.filter((e) => e.chapter === c), l = lessons.filter((e) => e.chapter === c);
      if (p.length || l.length) {
        out.push(`<section><h2><a href="#/chapter/${enc(c.id)}">${esc(c.title)}</a></h2>${p.map((e) => this.patternHtml(e)).join("")}
          ${l.length ? `<ul class="lessons">${l.map((e) => lessonRow(this.app, e.lesson)).join("")}</ul>` : ""}</section>`);
      }
    }
    return out.join("");
  }

  guideCard(g) {
    return `<a class="chapter guide-card" href="#/guide/${enc(g.id)}"><b>${esc(g.title)}</b><span class="blurb">${rich(g.blurb)}</span><small>${guideSize(g)}</small></a>`;
  }

  /** A guide that was found, with the sections where the words are. */
  guideRow(e) {
    const g = e.guide, parts = sectionsFound(e, this.query).slice(0, 3);
    return `<li><a class="row-link" href="#/guide/${enc(g.id)}"><span class="what"><b>${esc(g.title)}</b><small>${rich(g.blurb)}</small></span></a>
      ${parts.length ? `<p class="found-in">${parts.map((p) => `<a href="#/guide/${enc(g.id)}?at=${enc(p.id)}">${esc(p.title)}</a>`).join("")}</p>` : ""}</li>`;
  }

  patternHtml({ pattern: p, chapter: c, ref }, open = false) {
    const { store } = this.app;
    const all = c.lessons.filter((l) => l.patterns.includes(p.id)), done = all.filter((l) => lessonState(store.lessons, l.id) === "done");
    const left = all.length - done.length, met = done.length > 0 || Object.values(store.items).some((e) => e.ch === c.id && e.pat.includes(p.id));
    const rule = p.rule ? rich(p.rule) : "";
    return `<details class="pattern-row" data-fold="${esc(ref)}"${this.opened.get(ref) ?? open ? " open" : ""}><summary><b>${esc(p.name)}</b>${rule && met ? `<span>${rule}</span>` : ""}</summary><div>
      ${rule && !met ? `<p class="rule">${rule}</p>` : ""}
      ${p.signs.length ? `<h4>What gives it away</h4>${bullets(p.signs, "signs")}` : ""}
      ${p.notWhen.length ? `<h4>When it's wrong</h4>${bullets(p.notWhen, "nots")}` : ""}
      ${done.length ? `<h4>Lessons</h4><ul class="lessons">${done.map((l) => lessonRow(this.app, l)).join("")}</ul>` : ""}
      ${left ? `<p class="small">${done.length ? "Also in" : "In"} ${plural(left, "lesson")} of <a href="#/chapter/${enc(c.id)}">${esc(c.title)}</a> you haven't done yet.</p>` : all.length ? "" : `<p class="small">No lesson on it yet.</p>`}
      ${met ? `<a class="btn" href="#/practice?pattern=${enc(ref)}">Practise this pattern</a>` : ""}</div></details>`;
  }

  /** The guides' whole text, for the first search (they're small). */
  readGuides() {
    this.reading ||= (async () => {
      const { entries } = this;
      await Promise.all(entries.filter((e) => e.type === "guide").map(async (e) => {
        try { deepenGuide(entries, await this.app.guides.get(e.ref)); } catch { /* that one stays as the list has it */ }
      }));
      if (this.app.showing === this && this.query.trim()) this.draw();
    })();
  }

  /** When all that finds little, read through the chapters for the words inside the lessons. */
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
    if (this.query.trim().length >= 2) this.readGuides();
    if (this.query.trim().length >= 3) this.timer = setTimeout(() => { if (document.querySelectorAll("#found .row-link, #found .pattern-row").length < 6) this.lookInside(); }, 400);
  }

  toggled(d) { this.opened.set(d.dataset.fold, d.open); }

  act(name, el) {
    if (name === "again") { this.mount(); return true; }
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
