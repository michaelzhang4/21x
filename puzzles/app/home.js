// The front page of the puzzles: what to go on with, a mixed practice, and the sets in their groups.
import { esc, plural, thousands } from "../../coach/app/text.js";
import { answerOffer, lookForChessbird, offerHtml } from "./files.js";
import { viewOf } from "./program.js";
import { LEVELS, SIZES } from "./session.js";
import { missedIn, progressOf } from "./sets.js";
import { going, isMixed, mix, startSession } from "./start.js";
import { onDay, outOf, puzzlesWord, roundEnds, sizeWord } from "./words.js";

const enc = encodeURIComponent;
const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
export const LEVEL_WORDS = { any: "Any level", easy: "Easier", medium: "In between", hard: "Harder" };

/** A set in a list: how far you are in it, and its name. */
export function setRow(info, store) {
  const p = progressOf(info, store), done = p && p.count && p.tried >= p.count;
  return `<li><a class="row-link set-row ${done ? "done" : p && p.tried ? "started" : ""}" href="#/puzzles/set/${enc(info.id)}">
    <span class="state"${p ? ` style="--p:${Math.round((100 * p.tried) / p.count)}%"` : ""}></span>
    <span class="what"><b>${esc(info.title)}</b><small>${sizeWord(info)}${p && p.tried ? `, ${done ? "all" : thousands(p.tried)} done` : ""}</small></span>
    ${p && p.missed ? `<span class="due">${p.missed} missed</span>` : ""}</a></li>`;
}

export class HomeView {
  constructor(app) {
    this.app = app;
    this.open = null;   // the groups that are open
    this.mixing = false; // whether what's in the mixed practice is open
  }

  async mount() {
    const { app } = this, p = app.puzzles, still = app.wanted(), index = await p.sets.index(), had = p.session, left = await going(p);
    if (left && p.session === had) p.session = left;
    if (!still()) return false;
    this.index = index;
    p.from = "#/puzzles";
    this.open ||= new Set(matchMedia("(min-width: 860px)").matches ? index.groups.slice(0, 1).map((g) => g.id) : []); // (on a phone, the groups at a glance)
    app.layout("page");
    app.header({ title: "Puzzles", half: "solve", search: false });
    app.showing = this;
    this.draw();
    lookForChessbird(app).then((found) => { if (found && app.showing === this) this.offer(); });
    return false;
  }

  /** What was done in Chessbird, if there's something to bring over. */
  offer() { document.getElementById("offer").innerHTML = offerHtml(this.app); }

  draw() {
    const { app, index } = this, { store } = app.puzzles, first = !store.programs.length && !store.all.size;
    const cards = [this.programCard(), this.leftCard(), this.mixCard(), this.missedCard(), this.methodCard()].filter(Boolean);
    app.page.innerHTML = `<div class="home puzzles-home">
      <div id="offer">${offerHtml(app)}</div>
      <h1>${first ? "Find the move" : "What to do now"}</h1>
      ${first ? `<p class="intro">Positions of the kind you get in your own games, as White or as Black. Solve a few at a time, or go through one set again and again until you just see the moves.</p>` : ""}
      <div class="now">${cards.map((c, i) => (i ? c : c.replace('class="now-card"', 'class="now-card first" data-primary'))).join("")}</div>
      <h2>The sets</h2>
      ${index.groups.map((g) => this.groupHtml(g)).join("")}
      <footer class="foot"><a href="#/puzzles/add">Add a set of your own</a><button type="button" class="link" data-act="settings">Settings, keys and backups</button></footer>
    </div>`;
    for (const box of app.page.querySelectorAll("[data-some]")) box.indeterminate = true; // (HTML has no word for it)
  }

  // ---------- What to go on with ----------

  /** The Woodpecker Method: today's share of it, or what it is. */
  programCard() {
    const { store } = this.app.puzzles, { program, today: day } = store, v = program && viewOf(program, day);
    const card = (small, b, span, act = "") => (act ? `<button type="button" class="now-card" data-act="${act}"><small>${small}</small><b>${b}</b><span>${span}</span></button>`
      : `<a class="now-card" href="#/puzzles/program"><small>${small}</small><b>${b}</b><span>${span}</span></a>`);
    const name = `The Woodpecker Method`;
    if (!v) return "";
    const round = `${name}, round ${v.cycle + 1} of ${v.cycles}`;
    if (v.phase === "gone") return card(name, "Its puzzles are gone", "The sets it was made from aren't here any more");
    if (v.phase === "rest") return card(round, "A day off", `The next round begins ${onDay(v.readyOn, day)}`);
    if (v.phase === "ready") return card(name, `Round ${v.cycle + 2} can begin`, `The same ${puzzlesWord(v.total)}, faster this time`);
    if (v.phase === "late") return card(round, "The time for this round is over", `${puzzlesWord(v.left)} left: finish them, or take more days`);
    if (!v.toGo) return card(round, "Today's share is done", `${outOf(v.solved, v.total)} solved. ${roundEnds(v.due, day)}`);
    if (v.heavy) return card(round, "You're behind with this round", `${puzzlesWord(v.left)} left: take more days, or do what you can`);
    return card(round, `${puzzlesWord(v.toGo)} to do today`, `${v.today ? `${v.today} done already. ` : ""}${roundEnds(v.due, day)}`, "program");
  }

  /** A session that was left. */
  leftCard() {
    const { session } = this.app.puzzles;
    if (!session || session.over || session.kind === "program") return "";
    const { score } = session, what = { mixed: "Mixed practice", missed: "The ones you missed", check: "The level check" }[session.kind] || (this.index.sets.find((s) => s.id === session.ids[0]) || { title: "A set" }).title;
    return `<a class="now-card" href="#/puzzles/solve"><small>Carry on</small><b>${esc(what)}</b><span>${outOf(score.done + score.skipped, score.total)} done</span></a>`;
  }

  /** The Woodpecker Method when none is going on. */
  methodCard() {
    if (this.app.puzzles.store.program) return "";
    return `<a class="now-card" href="#/puzzles/program"><small>The Woodpecker Method</small><b>The same puzzles, faster each time</b><span>Until you don't have to work them out: you see them</span></a>`;
  }

  missedCard() {
    const n = missedIn(this.index, this.app.puzzles.store).length;
    return n ? `<button type="button" class="now-card" data-act="missed"><small>Again</small><b>The ones you missed</b><span>${puzzlesWord(n)}${n > 10 ? ", ten at a time" : ""}</span></button>` : "";
  }

  // ---------- The mixed practice ----------

  get mixed() { return this.index.sets.filter((s) => isMixed(s, this.app.puzzles.store.choices)); }

  /** What's in the mix, in a few words: the names of its groups, if it's a few whole ones, or else how many sets. */
  mixWords() {
    const { index, mixed } = this, { level } = this.app.puzzles.store.choices, of = (g) => index.sets.filter((s) => s.group === g.id);
    const whole = index.groups.filter((g) => of(g).every((s) => mixed.includes(s))), covered = whole.reduce((n, g) => n + of(g).length, 0);
    const from = !mixed.length ? "Nothing chosen yet" : covered === mixed.length && whole.length < 4 ? whole.map((g) => g.title).join(" · ") : `From ${plural(mixed.length, "set")}`;
    return `${from}${level && level !== "any" ? `, ${LEVEL_WORDS[level].toLowerCase()}` : ""}`;
  }

  mixCard() {
    const { size = SIZES[0], level = "any" } = this.app.puzzles.store.choices;
    const pick = (name, label, list, now) => `<div class="pick"><span id="pick-${name}">${label}</span><div class="chips" role="radiogroup" aria-labelledby="pick-${name}">${list.map(([v, words]) => `<button type="button" role="radio" aria-checked="${v === now}" data-act="pick" data-pick="${name}" data-v="${v}">${words}</button>`).join("")}</div></div>`;
    return `<div class="now-mix"><button type="button" class="now-card" data-act="mixed"><small>Practice</small><b>${size === 10 ? "Ten" : size} mixed puzzles</b><span id="mix-words">${esc(this.mixWords())}</span></button>
      <details class="mix" data-fold="mix"${this.mixing ? " open" : ""}><summary>Choose what's in it${icon("i-down")}</summary>
        ${pick("size", "How many", SIZES.map((n) => [n, n]), size)}
        ${pick("level", "How hard", LEVELS.map(({ id }) => [id, LEVEL_WORDS[id]]), level)}
        <div class="mix-sets">${this.index.groups.map((g) => this.mixGroup(g)).join("")}</div>
      </details></div>`;
  }

  mixGroup(g) {
    const list = this.index.sets.filter((s) => s.group === g.id), { mixed } = this, on = list.filter((s) => mixed.includes(s)).length;
    return `<fieldset class="mix-group"><label class="tick all"><input type="checkbox" data-mix-group="${esc(g.id)}"${on === list.length ? " checked" : ""}${on && on < list.length ? " data-some" : ""}><span><b>${esc(g.title)}</b> <small>${on && on < list.length ? `${on} of ${list.length}` : plural(list.length, "set")}</small></span></label>
      ${list.length > 1 ? `<details class="some"><summary>${icon("i-down")}<span class="sr-only">The sets of ${esc(g.title)}</span></summary>${list.map((s) => `<label class="tick"><input type="checkbox" data-mix="${esc(s.id)}"${mixed.includes(s) ? " checked" : ""}><span>${esc(s.title)}</span></label>`).join("")}</details>` : ""}</fieldset>`;
  }

  // ---------- The sets ----------

  groupHtml(g) {
    const { store } = this.app.puzzles, list = this.index.sets.filter((s) => s.group === g.id);
    const tried = list.map((s) => progressOf(s, store)).reduce((n, p) => n + (p ? p.tried : 0), 0);
    return `<details class="pattern-chapter set-group" data-fold="${esc(g.id)}"${this.open.has(g.id) ? " open" : ""}>
      <summary><span class="what"><b>${esc(g.title)}</b><small>${list.length > 1 ? `${plural(list.length, "set")}, ` : ""}${sizeWord(...list)}${tried ? `, ${thousands(tried)} done` : ""}</small></span>${icon("i-down")}</summary>
      ${g.blurb ? `<p class="small">${esc(g.blurb)}</p>` : ""}<ul class="lessons">${list.map((s) => setRow(s, store)).join("")}</ul></details>`;
  }

  // ---------- What the player does ----------

  act(name, el) {
    const { app } = this, { store } = app.puzzles;
    if (answerOffer(app, name)) this.draw();
    else if (["mixed", "missed", "program"].includes(name)) startSession(app, { kind: name });
    else if (name === "pick") {
      store.choices[el.dataset.pick] = el.dataset.pick === "size" ? Number(el.dataset.v) : el.dataset.v;
      this.chosen();
    } else return false;
    return true;
  }

  change(el) {
    const { choices } = this.app.puzzles.store, { mix: id, mixGroup } = el.dataset;
    if (id) mix(choices, this.index.sets.filter((s) => s.id === id), el.checked);
    else if (mixGroup) mix(choices, this.index.sets.filter((s) => s.group === mixGroup), el.checked);
    else return;
    this.chosen();
  }

  /** Something in the mix was changed: keep it, and show it without closing anything. */
  chosen() {
    const { app } = this, { store } = app.puzzles, { page } = app, { size = SIZES[0], level = "any" } = store.choices;
    if (store.save() === false) app.warn();
    for (const b of page.querySelectorAll("[data-pick]")) b.setAttribute("aria-checked", String(b.dataset.v === String(b.dataset.pick === "size" ? size : level)));
    page.querySelector("#mix-words").textContent = this.mixWords();
    page.querySelector('[data-act="mixed"] b').textContent = `${size === 10 ? "Ten" : size} mixed puzzles`;
    const { mixed } = this;
    for (const box of page.querySelectorAll("[data-mix]")) box.checked = mixed.some((s) => s.id === box.dataset.mix);
    for (const box of page.querySelectorAll("[data-mix-group]")) {
      const list = this.index.sets.filter((s) => s.group === box.dataset.mixGroup), on = list.filter((s) => mixed.includes(s)).length;
      box.checked = on === list.length;
      box.indeterminate = on > 0 && on < list.length;
      box.closest("label").querySelector("small").textContent = box.indeterminate ? `${on} of ${list.length}` : plural(list.length, "set");
    }
  }

  toggled(el) {
    if (el.dataset.fold === "mix") { this.mixing = el.open; return; }
    if (el.open) this.open.add(el.dataset.fold); else this.open.delete(el.dataset.fold);
  }

  key(e) {
    if (e.key !== "Enter" || e.target.closest("input, label")) return false;
    const b = this.app.page.querySelector("[data-primary]");
    if (b) b.click();
    return true;
  }
}
