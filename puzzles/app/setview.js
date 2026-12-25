// One set: what's in it, how it's going, and what to do with it. For a set of your own also: rename it, save it, delete it.
import { CoachBoard } from "../../coach/app/cboard.js";
import { lineText } from "../../coach/app/chess.js";
import { esc, link, plural, thousands } from "../../coach/app/text.js";
import { LEAST, SAMPLE, VERDICTS, lastCheck } from "./check.js";
import { saveText } from "./files.js";
import { setFile } from "./parse.js";
import { stillOf } from "./puzzle.js";
import { progressOf } from "./sets.js";
import { once, startSession } from "./start.js";
import { bySet } from "./stats.js";
import { howLong, onDay, outOf, percent, puzzlesWord, sizeWord, themeName } from "./words.js";

const enc = encodeURIComponent;
const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const LINES = 60; // of a drill, in the list
const SLICE = 12; // ms: so long at a time is spent on them

export class SetView {
  constructor(app) { this.app = app; }

  async mount({ id }) {
    const { app } = this, { sets } = app.puzzles, still = app.wanted(), index = await sets.index();
    if (!still()) return false;
    const info = index.sets.find((s) => s.id === id), again = this.info && this.info.id === id;
    if (!info) { app.notFound("That set isn't here", { to: "#/puzzles", label: "The puzzles" }); return true; }
    Object.assign(this, { index, info, set: again ? this.set : null, at: again ? this.at : 0, listing: again && this.listing }); // listing: the lines of a drill are open
    app.layout("page");
    app.header({ title: info.title, back: "#/puzzles", search: false });
    app.showing = this;
    app.puzzles.from = `#/puzzles/set/${enc(id)}`;
    this.draw();
    // (One of its puzzles comes a little later, when the set is there. The page doesn't wait for it.)
    await app.within(150, sets.set(id).then((set) => { if (still()) { this.set = set; this.look(this.at); } }, () => {}));
    return !again;
  }

  draw() {
    const { app, info, index } = this, { store } = app.puzzles, p = progressOf(info, store), [mine] = bySet(store, { ...index, sets: [info] });
    const group = index.groups.find((g) => g.id === info.group), chapter = info.chapter && app.course.chapterInfo.get(info.chapter), check = lastCheck(store, [info.id]);
    const left = p ? info.count - p.tried : info.count, begun = p && p.tried > 0;
    const about = [group && group.title !== info.title && group.title, sizeWord(info), info.side ? `You're ${info.side === "b" ? "Black" : "White"}` : "Both colours", info.rating && `Rated ${info.rating[0]} to ${info.rating[2]}, most around ${info.rating[1]}`];
    app.page.innerHTML = `<div class="chapter-page set-page">
      <h1>${esc(info.title)}</h1>
      <p class="kicker">${about.filter(Boolean).map((t) => `<span>${esc(t)}</span>`).join("")}</p>
      ${info.blurb ? `<p class="intro">${esc(info.blurb)}</p>` : ""}
      ${begun ? `<div class="far"><span class="progress" role="img" aria-label="${p.tried} of ${info.count} done"><i style="width:${(100 * p.tried) / info.count}%"></i></span>
        <small>${outOf(p.tried, info.count)} done${mine && mine.rate !== null ? `, ${percent(mine.rate)} right first time, about ${howLong(mine.ms)} each` : ""}</small></div>` : ""}
      <div class="now">
        <button type="button" class="now-card first" data-primary data-act="${left ? "new" : "all"}"><small>Practise</small><b>${!begun ? "Start with the first" : left ? "Go on where you were" : "Once more from the start"}</b>
          <span>${left && begun ? `${thousands(left)} you haven't done yet` : info.kind === "drill" ? "Line by line, from the first move" : info.rating ? "One after the other, the easy ones first" : "One after the other, as long as you like"}</span></button>
        ${p && p.missed ? `<button type="button" class="now-card" data-act="missed"><small>Again</small><b>The ones you missed</b><span>${puzzlesWord(p.missed)}</span></button>` : ""}
        <button type="button" class="now-card" data-act="shuffled"><small>Practise</small><b>In a random order</b><span>All ${thousands(info.count)} of them, mixed up</span></button>
        <a class="now-card" href="#/puzzles/program?sets=${enc(info.id)}"><small>The Woodpecker Method</small><b>Over and over, faster each time</b><span>Four rounds of the same puzzles, a share each day</span></a>
        ${info.kind === "drill" || info.count < LEAST ? "" : `<button type="button" class="now-card" data-act="check"><small>Is it the right level?</small><b>${check ? esc(VERDICTS[check.verdict].title) : `Try ${info.count > SAMPLE ? `${SAMPLE} of them` : "them once"}`}</b>
          <span>${check ? `${check.right} of ${check.n} right at the first move, ${onDay(check.day)}. Try again` : "Only the first move counts"}</span></button>`}
      </div>
      <section id="inside" class="inside"></section>
      ${info.themes.length ? `<h2>What they're about</h2><p class="tags">${info.themes.map(([t, n]) => `<span>${esc(themeName(t))} <small>${n}</small></span>`).join("")}</p>` : ""}
      ${chapter ? `<p class="away">It goes with the chapter <a href="#/chapter/${enc(chapter.id)}">${esc(chapter.title)}</a> of the lessons.</p>` : ""}
      ${info.source && !(chapter && !info.source.url) ? `<p class="small from">From: ${link(info.source.url, esc(info.source.name))}${info.source.licence ? ` (${esc(info.source.licence)})` : ""}</p>` : ""}
      ${info.own ? `<div class="own"><button type="button" class="link" data-act="rename">Rename it</button><button type="button" class="link" data-act="file">Save it to a file</button><button type="button" class="link danger" data-act="delete">Delete it</button></div>` : ""}
    </div>`;
  }

  /** A look at what's in it: a puzzle on a small board, or the lines of a drill. */
  look(at) {
    const { set } = this, el = document.getElementById("inside");
    if (!set || !el) return;
    const { puzzles } = set;
    this.at = at % puzzles.length;
    if (set.kind === "drill") {
      el.innerHTML = `<details class="fold" data-fold="lines"${this.listing ? " open" : ""}><summary><b>The lines</b><small>${puzzles.length > LINES ? `the first ${LINES} of ${puzzles.length}` : plural(puzzles.length, "line")}</small>${icon("i-down")}</summary>
        <ol class="lines"></ol></details>`;
      this.toggled(el.querySelector("details"));
      return;
    }
    const puzzle = [...puzzles.slice(this.at), ...puzzles].find((p) => p.sound);
    if (!puzzle) return;
    if (!el.firstElementChild) {
      el.innerHTML = `<h2>One of them</h2><div class="peek"><div class="board-wrap"><div class="board" id="peek" aria-label="A position from this set"></div></div>
        <div><p></p><div class="actions"><button type="button" class="soft" data-act="solve-this">Solve this one</button><button type="button" class="link" data-act="another">Show another</button></div></div></div>`;
      this.board = new CoachBoard(document.getElementById("peek"), { movesFrom: () => null, onMove() {} });
    }
    const { place, side } = stillOf(puzzle), { pos, last } = place;
    this.puzzle = puzzle;
    this.board.render({ pos, orientation: side === "b" ? "black" : "white", lastMove: last ? { from: last.from, to: last.to } : null, check: pos.inCheck() ? pos.kingSquare(pos.turn) : -1, interactive: false, showDests: false, animate: null, arrows: [], squares: [] });
    el.querySelector("p").textContent = `${side === "b" ? "Black" : "White"} to move.`;
  }

  /** The lines of a drill are listed when somebody opens that: each has to be played through for it, so they come a few at a time. */
  async toggled(el) {
    this.listing = el.open;
    if (!el.open || el.dataset.filled) return;
    el.dataset.filled = "yes";
    const { app, set } = this, still = app.wanted(), list = el.querySelector("ol"), waiting = set.puzzles.slice(0, LINES);
    const text = (p) => `<li><a href="#/puzzles/solve?puzzle=${enc(p.id)}" data-act="solve-this" data-id="${esc(p.id)}">${esc(lineText(p.line.slice(0, 24)))}${p.line.length > 24 ? " …" : ""}</a></li>`;
    while (waiting.length && still() && list.isConnected) {
      const until = performance.now() + SLICE, some = [];
      do { const p = waiting.shift(); if (p.sound) some.push(text(p)); } while (waiting.length && performance.now() < until);
      list.insertAdjacentHTML("beforeend", some.join(""));
      if (waiting.length) await new Promise((go) => setTimeout(go));
    }
  }

  async act(name, el) {
    const { app, info, set } = this, { store, sets } = app.puzzles, { id } = info;
    if (name === "new" || name === "all") startSession(app, { kind: "set", id, which: name });
    else if (name === "missed") startSession(app, { kind: "set", id, which: "missed" });
    else if (name === "shuffled") startSession(app, { kind: "set", id, which: "all", shuffled: true });
    else if (name === "check") startSession(app, { kind: "check", ids: [id] });
    else if (name === "another" && set) this.look(this.at + 1 + Math.floor(Math.random() * Math.max(1, set.puzzles.length - 1)));
    else if (name === "solve-this") { // (one they've had is only looked at again: that isn't counted)
      const first = el.dataset.id || this.puzzle.id;
      if (store.all.has(first)) app.go(`#/puzzles/solve?puzzle=${enc(first)}`); else startSession(app, { kind: "set", id, first });
    }
    else if (name === "file") once(app, async () => { const { name: file, text } = setFile(set || await sets.set(id)); saveText(app, file, text); });
    else if (name === "rename") {
      const title = (await app.ask("What should it be called?", info.title, "Rename")) || "";
      if (!title.trim() || title.trim() === info.title) return;
      if (store.renameSet(id, title.trim()) === false) app.warn();
      this.set = null;
      this.mount({ id });
    } else if (name === "delete") {
      if (!(await app.confirm(`Delete “${info.title}”? You could save it to a file first. What you did with its puzzles is kept.`, "Delete it"))) return;
      if (store.removeSet(id) === false) app.warn();
      app.go("#/puzzles");
    }
  }

  key(e) {
    if (e.key !== "Enter") return false;
    const b = this.app.page.querySelector("[data-primary]");
    if (b) b.click();
    return true;
  }
}
