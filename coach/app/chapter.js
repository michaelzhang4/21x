// A chapter's page: its lessons with their state, then what sums it up: the plan maps (what both sides want, drawn on
// the board) and the patterns as a cheat sheet. Those give the lessons' answers away, so they stay folded until the
// lessons are done, or until the player asks for them. Until then the board shows how the chapter's positions come about.
import { Position } from "../../js/rules.js";
import { sanTokens } from "./chess.js";
import { readLine } from "./course.js";
import { lessonRow } from "./home.js";
import { sourcesHtml } from "./lesson.js";
import { chapterProgress, lessonState, nextLesson, practisable } from "./schedule.js";
import { bullets, esc, howOften, rich } from "./text.js";

export class ChapterView {
  constructor(app) { this.app = app; this.map = 0; this.line = 0; }

  async mount({ id }) {
    const { app } = this;
    const info = app.course.chapterInfo.get(id);
    if (!info) { app.notFound("That chapter isn't in the course."); return; }
    if (this.id !== id) { this.id = id; this.map = 0; this.line = 0; }
    this.info = info;
    const wanted = app.wanted();
    const guide = app.guides.forChapter(id), chapter = await app.course.chapter(id);
    if (!wanted()) return;
    Object.assign(this, { chapter, guide: null });
    this.draw();
    // The lessons don't wait for the guide: its link is put in when it's known.
    guide.then((g) => { if (g && wanted()) { this.guide = g; this.drawGuide(); } });
  }

  draw() {
    const { app, chapter, info } = this;
    const { store } = app;
    const p = chapterProgress(info, store.lessons, store.items);
    this.done = p.done >= p.total; // nothing left to give away
    this.open = this.done || store.maps.includes(info.id);
    app.layout("desk");
    document.body.dataset.phase = this.open && chapter.maps.length ? "map" : "chapter";
    app.header({ title: chapter.title, back: "#/" });
    app.showing = this;
    const next = nextLesson({ chapters: [info] }, store.lessons);
    const often = howOften(chapter.reach);
    app.panel.innerHTML = `<section class="chapter-page">
      <h1>${esc(chapter.title)}</h1>
      ${often ? `<p class="kicker"><span>You meet it in ${often}</span></p>` : ""}
      ${chapter.blurb ? `<p class="lead-in">${rich(chapter.blurb)}</p>` : ""}
      ${chapter.lines.length > 1 || (chapter.lines.length && !this.opening().length) ? `<div class="how">${chapter.lines.map((l, i) => `<button type="button" class="link" data-act="line" data-i="${i}">${esc(l)}</button>`).join("")}</div>` : ""}
      ${next ? `<div class="actions"><a class="btn primary" href="#/lesson/${encodeURIComponent(next.id)}" data-primary>${lessonState(store.lessons, next.id) === "started" ? "Carry on" : p.done ? "Next" : "Start"}: ${esc(next.title)}</a></div>` : ""}
      ${p.total ? `<h2>Lessons<span class="keys">${p.done} of ${p.total} done</span></h2>
      <ul class="lessons">${info.lessons.map((l) => lessonRow(app, l)).join("")}</ul>` : ""}
      ${this.summaryHtml()}
      ${sourcesHtml(chapter.sources)}
    </section>`;
    if (this.open && chapter.maps.length) this.drawMap(); else this.drawOpening();
  }

  /** The plan maps and the patterns, or what they are and the button to see them early. */
  summaryHtml() {
    const { chapter: { maps, patterns } } = this;
    const names = [maps.length && `plan map${maps.length > 1 ? "s" : ""}`, patterns.length && "patterns"].filter(Boolean);
    const read = `<div id="read">${this.guideHtml()}</div>`;
    if (!names.length) return read;
    if (!this.open) {
      const [it, sums, gives, opens] = names.length === 1 && maps.length === 1 ? ["It", "sums", "gives", "opens"] : ["They", "sum", "give", "open"];
      return `<section class="later"><h2>The ${names.join(" and the ")}</h2>
        <p>${it} ${sums} the chapter up, so ${it.toLowerCase()} ${gives} its answers away. ${it} ${opens} when you've done the lessons.</p>
        <button type="button" class="soft" data-act="show-map">Show the ${names[0]} now</button></section>
        ${read}`;
    }
    return `${read}
      ${maps.length ? `<div id="map"></div>` : ""}
      ${patterns.length ? `<h2>The patterns, in short</h2><div class="cheats">${patterns.map((x) => this.patternHtml(x)).join("")}</div>` : ""}
      ${this.done ? "" : `<button type="button" class="link away" data-act="hide-map">Fold this away until the lessons are done</button>`}`;
  }

  /** The way to the chapter's guide, once it's known that there is one. */
  guideHtml() {
    const { guide } = this;
    return guide ? `<h2>To look things up</h2><a class="guide-link" href="#/guide/${encodeURIComponent(guide.id)}"><b>${esc(guide.title)}</b><small>The guide: everything on it in one place, to look things up</small></a>` : "";
  }

  drawGuide() { document.getElementById("read").innerHTML = this.guideHtml(); }

  /** The moves of one of the opening lines the chapter comes from. */
  opening() { return readLine(Position.start(), sanTokens(this.chapter.lines[this.line])); }

  /** How the chapter's positions come about; for a chapter without an opening, its first position with nothing drawn on it. */
  drawOpening() {
    const { app, chapter } = this;
    const line = this.opening(), m = chapter.maps.find((x) => x.pos), start = { pos: Position.start(), last: null };
    app.stage.show({
      id: "opening", side: (chapter.maps[0] || { side: "b" }).side, place: line.length || !m ? start : m, arrows: [], squares: [], line,
      label: line.length ? "How you get here" : "", note: "", boxed: line.length > 0,
    }, { ply: line.length });
    for (const b of app.panel.querySelectorAll("[data-act=line]")) b.setAttribute("aria-pressed", String(Number(b.dataset.i) === this.line));
  }

  /** One of the chapter's plan maps: its board, and both sides' plans in words. */
  drawMap() {
    const { app, chapter } = this;
    const m = chapter.maps[this.map], el = document.getElementById("map");
    const place = m && m.pos ? m : { pos: Position.start(), last: null };
    app.stage.show({
      id: "map", side: m ? m.side : "b", place, arrows: m && m.pos ? m.arrows : [], squares: m && m.pos ? m.squares : [], line: [],
      label: m && m.title ? m.title : "", note: "",
    });
    if (!m) { el.innerHTML = ""; return; }
    const you = m.side === "b" ? "Black" : "White", them = m.side === "b" ? "White" : "Black";
    const part = (title, items, cls) => (items.length ? `<div class="${cls}"><h3>${title}</h3>${items.length > 1 ? bullets(items) : `<p>${rich(items[0])}</p>`}</div>` : "");
    el.innerHTML = `${chapter.maps.length > 1 ? `<div class="chips" role="radiogroup" aria-label="Plan maps">${chapter.maps.map((x, i) =>
      `<button type="button" role="radio" data-act="map" data-i="${i}" aria-checked="${i === this.map}">${esc(x.title || `Map ${i + 1}`)}</button>`).join("")}</div>` : `<h2>${esc(m.title || "The plan map")}</h2>`}
      <div class="sides">${part(`You (${you})`, m.you, "you-side")}${part(them, m.them, "them-side")}</div>
      ${part("Trades", m.trades, "trades")}${part("The endgame", m.endgame, "endgame")}
      ${m.pos ? `<div class="actions"><button type="button" class="soft" data-act="play"><svg aria-hidden="true"><use href="#i-play"/></svg>Play it against Maia</button>
      <button type="button" class="soft" data-act="explore"><svg aria-hidden="true"><use href="#i-search"/></svg>Explore the board</button></div>` : ""}`;
  }

  patternHtml(x) {
    const { app: { store }, chapter, info } = this;
    const lessons = info.lessons.filter((l) => l.patterns.includes(x.id) && lessonState(store.lessons, l.id) === "done");
    const links = [
      practisable(chapter, x.id, store.items) && `<a href="#/practice?pattern=${encodeURIComponent(`${info.id}/${x.id}`)}">Practise it</a>`,
      ...lessons.map((l) => `<a href="#/lesson/${encodeURIComponent(l.id)}">${esc(l.title)}</a>`),
    ].filter(Boolean);
    return `<article class="cheat"><h3>${esc(x.name)}</h3>
      ${x.rule ? `<p class="rule">${rich(x.rule)}</p>` : ""}
      ${bullets(x.signs, "signs")}${bullets(x.notWhen, "nots")}
      ${links.length ? `<p class="small">${links.join("")}</p>` : ""}</article>`;
  }

  from() {
    const m = this.chapter.maps[this.map];
    return { fen: m.path ? null : m.pos.fen(), history: m.path || [], side: m.side, title: m.title || this.chapter.title };
  }

  act(name, el) {
    const { app: { store }, info } = this;
    if (name === "map") { this.map = Number(el.dataset.i); this.drawMap(); }
    else if (name === "line") { this.line = Number(el.dataset.i); this.drawOpening(); }
    else if (name === "show-map" || name === "hide-map") {
      const others = store.maps.filter((id) => id !== info.id);
      store.maps = name === "show-map" ? [...others, info.id] : others;
      this.app.save();
      this.draw();
      this.app.bringUp(this.app.panel.querySelector(name === "show-map" ? "#map, .cheats" : ".later"));
    }
    else if (name === "play") {
      const m = this.chapter.maps[this.map];
      this.app.playOut({ ...this.from(), goal: "", idea: "", plans: m.you.map((t) => ({ name: t, goal: "" })) });
    } else if (name === "explore") this.app.explore({ ...this.from(), back: (this.chapter.maps[this.map].path || []).length });
    else return false;
    return true;
  }

  key(e) {
    if (e.key === "Enter") { const a = this.app.panel.querySelector("[data-primary]"); if (a) a.click(); return true; }
    if (/^[1-9]$/.test(e.key) && this.open && this.chapter.maps[e.key - 1]) { this.map = e.key - 1; this.drawMap(); return true; }
    return false;
  }
}
