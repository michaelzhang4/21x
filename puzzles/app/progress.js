// How it's going with the puzzles: the last weeks, the rounds of the Woodpecker Method, and what's found and what's missed, by
// theme and by set. Every chart has its numbers beside it, or in a table under it.
import { esc, plural, thousands } from "../../coach/app/text.js";
import { byDay, bySet, byTheme, cyclesOf, stubborn, totals, weakest } from "./stats.js";
import { dayName, howLong, nameOf, onDay, outOf, percent, putOff, themeName, toMove } from "./words.js";

const ROWS = 12; // in a list before the rest folds away
const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const enc = encodeURIComponent;

/** Bars with their names and numbers: [{ name (HTML), share (0-1), value, more }]. */
const bars = (rows) => `<ul class="bars">${rows.map(({ name, share, value, more = "" }) => `<li><span class="name">${name}${more ? ` <small>${more}</small>` : ""}</span><span class="track"><i style="width:${Math.round(1000 * share) / 10}%"></i></span><b>${value}</b></li>`).join("")}</ul>`;

export class ProgressView {
  constructor(app) {
    this.app = app;
    this.program = ""; // the id of the program that's shown
  }

  async mount() {
    const { app } = this, p = app.puzzles, still = app.wanted(), index = await p.sets.index();
    if (!still()) return false;
    this.index = index;
    p.from = "#/puzzles/stats";
    app.layout("page");
    app.header({ title: "Progress", half: "progress", search: false });
    app.showing = this;
    this.draw();
    await app.within(150, this.drawRest(still)); // (soon there the second time, and then the page can be where it was)
    return false;
  }

  /** What puzzles are about is in the sets themselves, so that comes a little later. */
  async drawRest(still) {
    const { store, sets } = this.app.puzzles, themes = await byTheme(store, sets).catch(() => null);
    if (still()) this.drawThemes(themes);
    if (still()) await this.drawStubborn(still);
  }

  draw() {
    const { app } = this, { store } = app.puzzles, t = totals(store);
    if (!t.tries) {
      app.page.innerHTML = `<section class="center"><h1>Nothing to show yet</h1><p class="muted">Solve a few puzzles, and you'll see here how it's going: what you find, what you miss, and how fast.</p>
        <div class="actions"><a class="btn primary" href="#/puzzles" data-primary>The puzzles</a></div></section>`;
      return;
    }
    const tile = (value, words) => `<div class="tile"><b>${value}</b><span>${words}</span></div>`;
    app.page.innerHTML = `<div class="progress-page">
      <h1>How it's going</h1>
      <div class="tiles">${tile(thousands(t.puzzles), t.puzzles === 1 ? "puzzle tried" : "puzzles tried")}${tile(percent(t.rate), "right first time")}${tile(howLong(t.ms), "for a puzzle, as a rule")}${t.row > 1 ? tile(t.row, "days in a row") : tile(t.days, t.days === 1 ? "day with puzzles" : "days with puzzles")}</div>
      ${this.daysHtml()}
      ${this.programHtml()}
      <section id="themes"></section>
      ${this.setsHtml()}
    </div>`;
    const days = document.getElementById("days");
    if (!days) return;
    days.addEventListener("pointerover", (e) => this.tap(e.target)); // (a mouse needn't click)
    this.pick(this.days.length - 1);
  }

  // ---------- Day by day ----------

  daysHtml() {
    const days = this.days = byDay(this.app.puzzles.store, { days: 28 }), most = Math.max(...days.map((d) => d.n));
    if (!most) return "";
    const height = (n) => `${(100 * n) / most}%`;
    return `<section><h2>The last four weeks</h2>
      <div class="days-chart"><span class="top-value">${most}</span>
        <div class="days" id="days" tabindex="0" role="group" aria-label="Puzzles by day. The arrow keys go from one day to the next.">${days.map((d, i) => `<span class="day" data-day="${i}"><i class="rest" style="height:${height(d.n - d.right)}"></i><i class="right" style="height:${height(d.right)}"></i></span>`).join("")}</div>
        <div class="days-axis" aria-hidden="true">${days.map((d, i) => ((days.length - 1 - i) % 7 ? "" : `<span style="left:${(100 * (i + 0.5)) / days.length}%">${i === days.length - 1 ? "today" : new Date(`${d.day}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>`)).join("")}</div></div>
      <p class="readout" id="readout" aria-live="polite"></p>
      <p class="legend"><span><i class="right"></i>right first time</span><span><i class="rest"></i>not at first</span></p>
      ${this.table("As a table", ["Day", "Puzzles", "Right first time", "Time"], days.filter((d) => d.n).reverse().map((d) => [dayName(d.day), d.n, d.right, howLong(d.ms)]))}</section>`;
  }

  table(title, heads, rows) {
    return `<details class="fold as-table" data-fold="${esc(title)}"><summary><b>${title}</b>${icon("i-down")}</summary><div class="fold-body"><table class="facts"><thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(([first, ...rest]) => `<tr><th scope="row">${first}</th>${rest.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div></details>`;
  }

  /** Say what a day's column stands for. */
  pick(i) {
    const el = document.getElementById("readout"), d = this.days[i];
    if (!el || !d) return;
    this.at = i;
    for (const col of document.querySelectorAll(".day")) col.classList.toggle("on", Number(col.dataset.day) === i);
    const name = dayName(d.day).replace(/^./, (l) => l.toUpperCase());
    el.innerHTML = `<b>${name}</b>: ${d.n ? `${d.right} of ${d.n} right first time, ${howLong(d.ms > 60000 ? Math.round(d.ms / 60000) * 60000 : d.ms)}` : "none"}`;
  }

  // ---------- The Woodpecker Method ----------

  programHtml() {
    const { store } = this.app.puzzles, { programs } = store;
    if (!programs.length) return "";
    const program = programs.find((p) => p.id === this.program) || programs[0], rounds = cyclesOf(program, store.today).filter((r) => r.solved), slowest = Math.max(1, ...rounds.map((r) => r.ms || 0));
    this.shown = program;
    return `<section><h2>The Woodpecker Method</h2>
      ${programs.length > 1 ? `<label class="against"><span class="sr-only">Which one</span><select id="which-program">${programs.map((p) => `<option value="${esc(p.id)}"${p === program ? " selected" : ""}>${esc(p.title || "A program")}, ${onDay(p.started).replace(/^on /, "")}</option>`).join("")}</select></label>` : `<p class="small">${esc(program.title)}, begun ${onDay(program.started)}</p>`}
      ${rounds.length ? `<div class="two-charts"><div><h3>Right first time</h3>${bars(rounds.map((r) => ({ name: `Round ${r.cycle + 1}`, share: r.rate || 0, value: percent(r.rate) })))}</div>
        <div><h3>Time for a puzzle</h3>${bars(rounds.map((r) => ({ name: `Round ${r.cycle + 1}`, share: (r.ms || 0) / slowest, value: howLong(r.ms) })))}</div></div>
      ${this.table("Round by round", ["Round", "Solved", "Right", "Time each", "All together", "Took"], rounds.map((r) => [r.cycle + 1, outOf(r.solved, r.total), percent(r.rate), howLong(r.ms), howLong(r.time), `${plural(r.took, "day")} of ${r.days}${r.late ? `, ${r.late} late` : ""}${putOff(r.resets)}`]))}
      <div id="stubborn"></div>` : `<p class="muted">Its first round has just begun.</p>`}</section>`;
  }

  /** The puzzles that were missed in more than one round. */
  async drawStubborn(still) {
    const el = document.getElementById("stubborn"), { sets } = this.app.puzzles, list = this.shown ? stubborn(this.shown).slice(0, ROWS) : [];
    if (!el || !list.length) return;
    const found = await sets.find(list.map((x) => x.id), { prefer: this.shown.sets }).catch(() => new Map());
    if (!still() || !el.isConnected) return;
    const rows = list.map((x) => ({ ...x, ...found.get(x.id) })).filter((x) => x.puzzle && x.puzzle.sound);
    if (!rows.length) return;
    el.innerHTML = `<h3>The stubborn ones</h3><p class="small">Missed in more than one round.</p><ul class="results">${rows.map(({ puzzle, set, cycles }) => // (not by its move, nor by what it's about: that would give it away)
      `<li><span class="dot missed"></span><span><a href="#/puzzles/solve?puzzle=${enc(puzzle.id)}">${nameOf(set.puzzles.indexOf(puzzle) + 1, set)}</a> <small>${[toMove(puzzle), this.shown.sets.length > 1 && set.title, `rounds ${cycles.map((c) => c + 1).join(", ")}`].filter(Boolean).map(esc).join(" · ")}</small></span></li>`).join("")}</ul>`;
  }

  // ---------- By theme, by set ----------

  drawThemes(themes) {
    const el = document.getElementById("themes");
    if (!el || !themes) return;
    const inMoves = themes.some((t) => t.enough && /^mateIn\d/.test(t.theme)), known = themes.filter((t) => t.enough && !(inMoves && t.theme === "mate")).sort((a, b) => a.rate - b.rate);
    if (!known.length) { el.innerHTML = ""; return; }
    const weak = weakest(themes).map((t) => themeName(t.theme).toLowerCase()), rows = known.map((t) => ({ name: esc(themeName(t.theme)), more: t.n, share: t.rate, value: percent(t.rate) }));
    el.innerHTML = `<h2>What you find, and what you miss</h2>
      <p class="intro small-intro">${weak.length ? `You miss these more than the rest: <b>${weak.map(esc).join("</b>, <b>")}</b>.` : "Nothing stands out as a weakness so far."} The bars show how often you were right first time, and the small numbers how many of them you've had.</p>
      ${bars(rows.slice(0, ROWS))}${rows.length > ROWS ? `<details class="fold" data-fold="more-themes"><summary><b>The others</b><small>${rows.length - ROWS} more</small>${icon("i-down")}</summary><div class="fold-body">${bars(rows.slice(ROWS))}</div></details>` : ""}`;
  }

  setsHtml() {
    const rows = bySet(this.app.puzzles.store, this.index).map((s) => ({ name: `<a href="#/puzzles/set/${enc(s.info.id)}">${esc(s.info.title)}</a>`, more: s.n, share: s.rate, value: percent(s.rate) }));
    if (!rows.length) return "";
    return `<section><h2>Set by set</h2>${bars(rows.slice(0, ROWS))}${rows.length > ROWS ? `<details class="fold" data-fold="more-sets"><summary><b>The others</b><small>${rows.length - ROWS} more</small>${icon("i-down")}</summary><div class="fold-body">${bars(rows.slice(ROWS))}</div></details>` : ""}</section>`;
  }

  // ---------- What the player does ----------

  tap(el) { const col = el.closest("[data-day]"); if (col) this.pick(Number(col.dataset.day)); }

  change(el) {
    if (el.id !== "which-program") return;
    this.program = el.value;
    this.mount();
  }

  key(e) {
    if (e.target.id === "days" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      this.pick(Math.max(0, Math.min(this.days.length - 1, this.at + (e.key === "ArrowLeft" ? -1 : 1))));
      return true;
    }
    if (e.key !== "Enter" || e.target.closest("select")) return false;
    const a = this.app.page.querySelector("[data-primary]");
    if (a) a.click();
    return !!a;
  }
}
