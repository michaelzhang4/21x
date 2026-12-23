// A knowledge guide on the page (what's in one: guide.js): its text, and its boards, each with its own line to step through.
import { GROUPS } from "./course.js";
import { guideInfo, plain } from "./guide.js";
import { lessonRow } from "./home.js";
import { guideSize } from "./knowledge.js";
import { chapterProgress } from "./schedule.js";
import { Stage } from "./stage.js";
import { esc, inline, plural } from "./text.js";

const enc = encodeURIComponent;
const short = (title) => title.split(":")[0]; // "The wall: d4 and e5 against your d5" in a list of sections

export class GuideView {
  constructor(app) {
    this.app = app;
    this.figures = [];
    this.plies = new Map(); // how far each board's line was stepped through, by guide: they may come back
  }

  /** at: the section to go to. Returns how far down that is, or nothing: then the page is where it was left. */
  async mount({ id, at = "" }) {
    const { app } = this;
    const wanted = app.wanted();
    const guide = await app.guides.get(id);
    if (!wanted()) return undefined;
    if (!guide) { app.notFound("There's no guide of that name."); return undefined; }
    this.guide = guide;
    app.layout("page");
    app.header({ title: guide.title, sub: (GROUPS.find(([g]) => g === guide.group) || [])[1], back: "#/knowledge" });
    app.showing = this;
    app.page.innerHTML = this.html();
    this.figures = guide.sections.flatMap((s) => s.blocks).filter((b) => b.type === "board").map((board) => this.figure(board));
    this.used = null;
    if (!at) return undefined;
    history.replaceState(null, "", `#/guide/${enc(id)}`); // so that coming back leads to where they were reading, not here again
    const section = document.getElementById(`s-${at}`);
    return section ? this.placeOf(section) : 0;
  }

  html() {
    const { app, guide } = this;
    const last = guide.sections[guide.sections.length - 1], sources = last && last.title === "Sources" ? last : null;
    const sections = guide.sections.filter((s) => s !== sources);
    const chapters = guide.chapters.map((c) => app.course.chapterInfo.get(c)).filter(Boolean);
    const undone = chapters.filter((c) => { const p = chapterProgress(c, app.store.lessons, app.store.items); return p.done < p.total; });
    const lessons = chapters.flatMap((c) => c.lessons);
    const jump = (id, title) => `<li><a href="#/guide/${enc(guide.id)}?at=${enc(id)}" data-act="jump" data-to="${esc(id)}">${esc(title)}</a></li>`;
    return `<article class="guide">
      <header class="guide-head">
        <h1>${esc(guide.title)}</h1>
        <p class="small">${guideSize(guideInfo(guide))}</p>
        <p class="lead-in">${inline(guide.blurb)}</p>
        ${guide.names.length ? `<p class="small names">In books: ${guide.names.map(esc).join(" · ")}</p>` : ""}
        ${undone.length ? `<p class="heads-up">It gives away the answers of the lessons in ${undone.map((c) => `<a href="#/chapter/${enc(c.id)}">${esc(c.title)}</a>`).join(" and ")}. If you're going to do those, do them first.</p>` : ""}
      </header>
      <nav class="guide-parts" aria-label="On this page"><ul>${sections.map((s) => jump(s.id, short(s.title))).join("")}${lessons.length ? jump("lessons", "The lessons") : ""}</ul></nav>
      <div class="guide-text">
        ${sections.map((s) => `<section id="s-${esc(s.id)}"><h2>${esc(s.title)}</h2>${s.blocks.map((b) => this.blockHtml(b)).join("")}</section>`).join("")}
        ${lessons.length ? `<section id="s-lessons"><h2>The lessons</h2><p>Find the plans yourself: ${plural(lessons.length, "lesson")}, with positions you really get.</p><ul class="lessons">${lessons.map((l) => lessonRow(app, l)).join("")}</ul></section>` : ""}
        ${sources ? `<details class="sources"><summary>Sources</summary>${sources.blocks.map((b) => this.blockHtml(b)).join("")}</details>` : ""}
      </div></article>`;
  }

  blockHtml(b) {
    if (b.type === "head") return `<h3>${esc(b.text)}</h3>`;
    if (b.type === "list") return `<ul>${b.items.map((t) => `<li>${inline(t)}</li>`).join("")}</ul>`;
    if (b.type === "text") return `<p>${inline(b.text)}</p>`;
    return `<figure class="fig" data-n="${b.n}">
      <figcaption><b>${esc(b.title)}</b>${b.text ? `<p>${inline(b.text)}</p>` : ""}</figcaption>
      <div class="fig-board"><div class="board-wrap"><div class="board" role="img" aria-label="${esc(b.title)}"></div></div></div>
      <div class="fig-line"><div class="linebox"></div>
        <div class="fig-acts"><button type="button" class="soft" data-act="play"><svg aria-hidden="true"><use href="#i-play"/></svg>Play it against Maia</button>
          <button type="button" class="soft" data-act="explore"><svg aria-hidden="true"><use href="#i-search"/></svg>Explore</button></div></div></figure>`;
  }

  /** Set up one of the boards: { el, board, stage }. */
  figure(board) {
    const el = this.app.page.querySelector(`.fig[data-n="${board.n}"]`);
    const stage = new Stage({ board: el.querySelector(".board"), box: el.querySelector(".linebox"), settings: this.app.settings });
    const f = { el, board, stage };
    stage.show({
      id: `fig-${board.n}`, side: board.side, place: board.place, arrows: board.arrows, squares: board.squares, line: board.line,
      label: board.line.length ? "Step through it" : "", note: "", onStep: () => { this.used = f; },
    }, { ply: (this.plies.get(this.guide.id) || [])[board.n] || 0 });
    return f;
  }

  /** The board that a square named in the text is on: the one the text belongs to. */
  stageFor(el) {
    const fig = el.closest(".fig"), f = fig && this.figures[Number(fig.dataset.n)];
    return f ? f.stage : null;
  }

  /** The board the arrow keys move: the one used last while it's in view, or the one nearest to the middle of the window. */
  get current() {
    const away = ({ el }) => { const r = el.getBoundingClientRect(); return r.bottom < 60 || r.top > innerHeight - 60 ? Infinity : Math.abs((r.top + r.bottom) / 2 - innerHeight / 2); };
    if (this.used && away(this.used) < Infinity) return this.used;
    return this.figures.filter((f) => f.board.line.length && away(f) < Infinity).sort((a, b) => away(a) - away(b))[0] || null;
  }

  /** Where the page has to be scrolled to for a section to start right below the bar at the top. */
  placeOf(section) { return Math.max(0, section.getBoundingClientRect().top + window.scrollY - this.app.coveredTop() - 14); }

  act(name, el) {
    if (name === "jump") {
      const section = document.getElementById(`s-${el.dataset.to}`);
      if (!section) return true;
      window.scrollTo({ top: this.placeOf(section), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      const title = section.querySelector("h2"); // the Tab key, and a screen reader, go on from there
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
      return true;
    }
    const fig = el.closest(".fig"), f = fig && this.figures[Number(fig.dataset.n)];
    if (!f || (name !== "play" && name !== "explore")) return false;
    // From the position on the board, wherever they are in its line.
    const { board: { place, line, side, title, text }, stage: { ply } } = f;
    const history = [...(place.path || []), ...line.slice(0, ply).map((x) => x.uci)];
    const from = { fen: place.path ? null : place.pos.fen(), history, side, title };
    if (name === "play") this.app.playOut({ ...from, goal: "", idea: plain(text), plans: [] });
    else this.app.explore({ ...from, back: history.length });
    return true;
  }

  key(e) {
    const n = { ArrowLeft: -1, ArrowRight: 1, Home: -Infinity, End: Infinity }[e.key];
    if (!n || e.target.closest("input, textarea, select")) return false;
    const f = this.current;
    if (!f || (!Number.isFinite(n) && !this.used)) return false; // Home and End are the page's, until a board is in use
    return Number.isFinite(n) ? f.stage.step(n) : f.stage.go(n > 0 ? Infinity : 0);
  }

  leave() {
    if (this.figures.length) this.plies.set(this.guide.id, this.figures.map((f) => f.stage.ply));
    this.figures = [];
    this.used = null;
  }
}
