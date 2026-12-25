// The Woodpecker Method: what it is, starting it with some puzzles, and where it stands: today's share, the rounds, the days
// off, and what to do when time has run out. (Its rules are in program.js.)
import { esc, plural, thousands } from "../../coach/app/text.js";
import { PLAN, viewOf } from "./program.js";
import { startProgram } from "./session.js";
import { once, startSession } from "./start.js";
import { cyclesOf } from "./stats.js";
import { howLong, onDay, outOf, percent, putOff, puzzlesWord, roundEnds, sizeWord } from "./words.js";

const SIZES = [50, 100, 200, 300, 500];
const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const DAYS = ["", "one day", "two days", "three days", "four days", "five days", "six days", "a week"];
const daysWord = (n) => DAYS[n] || plural(n, "day");
const NAME = "The Woodpecker Method";

export class WoodpeckerView {
  constructor(app) { this.app = app; }

  /** sets: ids to start with, from a set's page or a level check. */
  async mount({ sets = "", start = "" }) {
    const { app } = this, still = app.wanted(), index = await app.puzzles.sets.index(), { store } = app.puzzles;
    if (!still()) return false;
    const wanted = sets.split(",").filter((id) => index.sets.some((s) => s.id === id)), setting = wanted.length > 0 || start !== "" || !store.program;
    const program = setting ? "" : store.program.id, same = this.index && this.setting === setting && this.asked === sets && this.shown === program;
    Object.assign(this, { index, setting, asked: sets, shown: program });
    if (setting && !same) Object.assign(this, { chosen: new Set(wanted), size: 200, all: false, name: "" }); // all: every puzzle there is, however many; name: what they'd like to call it
    app.layout("page");
    app.header({ title: NAME, back: "#/puzzles", search: false });
    app.showing = this;
    this.draw();
    return !same;
  }

  draw() { this.app.page.innerHTML = `<div class="chapter-page program-page">${this.setting ? this.beginHtml() : this.nowHtml()}</div>`; if (this.setting) this.count(); }

  // ---------- Starting ----------

  beginHtml() {
    const { index, chosen } = this, { program } = this.app.puzzles.store;
    const group = (g) => {
      const list = index.sets.filter((s) => s.group === g.id), open = list.some((s) => chosen.has(s.id));
      return `<details class="pattern-chapter"${open ? " open" : ""}><summary><b>${esc(g.title)}</b><small>${plural(list.length, "set")}</small>${icon("i-down")}</summary>
        ${list.map((s) => `<label class="tick"><input type="checkbox" data-set="${esc(s.id)}"${chosen.has(s.id) ? " checked" : ""}><span>${esc(s.title)} <small>${sizeWord(s)}</small></span></label>`).join("")}</details>`;
    };
    return `<h1>${NAME}</h1>
      <p class="intro">Solve a set of puzzles. Then solve the same ones again in less time, and again, until you don't have to work the moves out: you just see them, in your own games too.</p>
      <p class="how-it-goes">There are four rounds: ${PLAN.map(({ days }) => daysWord(days)).join(", ").replace(/, ([^,]+)$/, " and $1")}, with a day off in between. Every day has its share. A puzzle counts as right when you solve it without a wrong move and without help.</p>
      ${program ? `<p class="heads-up">You're in the middle of one: ${esc(program.title)}. Starting another sets it aside; you can take it up again later.</p>` : ""}
      <h2>With which puzzles</h2>
      <p class="small">About three in four should be right at the first try. If you're not sure, a set's page has a check for that.</p>
      <div class="choose">${index.groups.map(group).join("")}</div>
      <h2 id="many">How many of them</h2>
      <div class="chips" role="radiogroup" aria-labelledby="many" id="sizes"></div>
      <p id="plan-words" class="plan-words" aria-live="polite"></p>
      <label class="idea-label" for="program-name">A name for it, if you like</label>
      <input id="program-name" class="search" type="text" maxlength="80" autocomplete="off" value="${esc(this.name)}">
      <div class="actions"><button type="button" class="primary" data-act="begin" id="begin">Start today</button>${program ? `<a class="btn" href="#/puzzles/program">Not now</a>` : ""}</div>
      ${this.pastHtml()}`;
  }

  /** How many different puzzles are in the sets that are chosen. (The same position can have two names, so it may come to a few less.) */
  get pool() {
    const picked = this.index.sets.filter((s) => this.chosen.has(s.id));
    return picked.every((s) => s.ids) ? new Set(picked.flatMap((s) => s.ids)).size : picked.reduce((n, s) => n + s.count, 0);
  }

  /** What it's called if they don't give it a name: after its sets. */
  get title() {
    const [first, ...more] = this.index.sets.filter((s) => this.chosen.has(s.id));
    return !first ? "" : more.length ? `${first.title} and ${plural(more.length, "more set")}` : first.title;
  }

  /** What the choice comes to: how many a day. */
  count() {
    document.getElementById("program-name").placeholder = this.title;
    const { pool } = this, sizes = [...SIZES.filter((n) => n < pool), pool], size = this.all || this.size >= pool ? pool : this.size;
    document.getElementById("sizes").innerHTML = pool ? sizes.map((n) => `<button type="button" role="radio" data-act="size" data-n="${n}" aria-checked="${n === size}">${n === pool ? `All ${thousands(n)}` : n}</button>`).join("") : "";
    document.getElementById("begin").disabled = !pool;
    document.getElementById("plan-words").innerHTML = !pool ? "Choose a set first."
      : `That's ${PLAN.map(({ days }, i) => `<b>${thousands(Math.ceil(size / days))}</b>${i ? "" : " a day"} in the ${["first", "second", "third", "fourth"][i]}`).join(", ").replace(/, (<b>[\d,]+<\/b> in the fourth)$/, " and $1")} round.`;
  }

  /** Start with the sets that are chosen, or once more with the puzzles of an earlier one (its id). Gives whether it has begun. */
  async begin(again = "") {
    const { app, index, chosen, pool, title } = this, { sets, store } = app.puzzles, { program } = store, ids = index.sets.filter((s) => chosen.has(s.id)).map((s) => s.id);
    if (!again && !ids.length) return false;
    if (program && !(await app.confirm(`Set aside “${program.title}” and start this one?`, "Start it"))) return false;
    const what = again ? { again } : { ids, title: this.name.trim() || title, size: this.all || this.size >= pool ? 0 : this.size };
    const begun = await startProgram({ sets, store, ...what }).catch((err) => { console.warn(err); return null; });
    if (!begun) { app.toast(again ? "Its puzzles aren't here any more" : "Those puzzles couldn't be loaded. Are you online?", 5000); return false; }
    if (store.keeping === false) app.warn();
    app.puzzles.session = null;
    app.go("#/puzzles/program");
    return true;
  }

  // ---------- Where it stands ----------

  nowHtml() {
    const { store } = this.app.puzzles, { program, today: day } = store, v = viewOf(program, day);
    const act = (name, words, first = true) => `<button type="button" class="${first ? "primary" : "soft"}" data-act="${name}"${first ? " data-primary" : ""}>${words}${first ? "<kbd>Enter</kbd>" : ""}</button>`;
    let head = "", text = "", acts = "";
    const more = `give yourself ${daysWord(v.days)} more`, solved = `${outOf(v.solved, v.total)} solved in this round.`;
    if (v.phase === "late") {
      head = "The time for this round is over";
      text = v.heavy ? `${solved} You could ${more}, or finish it now.` : `${puzzlesWord(v.left)} ${v.left === 1 ? "is" : "are"} left of ${thousands(v.total)}. Finish ${v.left === 1 ? "it" : "them"} now, or ${more}.`;
      acts = v.heavy ? act("extend", "Take more days") + act("program", "Finish the round", false) : act("program", "Finish the round") + act("extend", "Take more days", false);
    } else if (v.phase === "on" && v.toGo && v.heavy) { // (so many that nobody would do them today)
      head = "You're behind with this round";
      text = `${solved} ${roundEnds(v.due, day)}. You could ${more}, or do what you can.`;
      acts = act("extend", "Take more days") + act("program", "Go on as it is", false);
    } else if (v.phase === "on") {
      head = v.toGo ? `${puzzlesWord(v.toGo)} to do today` : "Today's share is done";
      text = `${solved} ${roundEnds(v.due, day)}.`;
      acts = v.toGo ? act("program", v.today ? "Go on" : "Start") : act("more", "Do a few more", false);
    } else if (v.phase === "rest") {
      head = "A day off";
      text = `Round ${v.cycle + 1} is done. The next one can begin ${onDay(v.readyOn, day)}: the same puzzles in another order, in ${daysWord(program.cycles[v.cycle + 1].days)}.`;
    } else if (v.phase === "ready") {
      const next = program.cycles[v.cycle + 1];
      head = `Round ${v.cycle + 2} can begin`;
      text = `The same ${puzzlesWord(v.total)} in another order, in ${daysWord(next.days)}: ${Math.ceil(v.total / next.days)} a day. It starts counting when you do.`;
      acts = act("next", "Begin the round");
    } else {
      head = "Its puzzles are gone";
      text = "The sets it was made from aren't here any more.";
    }
    const done = cyclesOf(program, day);
    const rows = program.cycles.map((c, i) => {
      const r = done[i], state = c.done ? "done" : c.began ? "started" : "";
      const words = c.done ? `Done in ${daysWord(r.took)}${putOff(r.resets)}: ${percent(r.rate)} right first time, about ${howLong(r.ms)} each`
        : c.began ? `${outOf(r.solved, r.total)} solved${r.solved ? `, ${percent(r.rate)} right first time` : ""}${v.phase === "late" ? `. It was due ${onDay(c.due, day)}` : ""}${putOff(r.resets)}`
        : `${daysWord(c.days).replace(/^./, (l) => l.toUpperCase())}`;
      return `<li class="round ${state}"><span class="state" style="--p:${r ? Math.round((100 * r.solved) / Math.max(1, r.total)) : 0}%"></span><span class="what"><b>Round ${i + 1}</b><small>${words}</small></span></li>`;
    });
    return `<h1>${head}</h1><p class="intro">${text}</p>
      ${acts ? `<div class="actions">${acts}</div>` : ""}
      <h2>${esc(program.title || "The rounds")}</h2><ul class="lessons rounds">${rows.join("")}</ul>
      <p class="small">A puzzle counts as right when you solve it without a wrong move and without help. In each round the first try stands.</p>
      <div class="own"><a href="#/puzzles/stats">How it's going</a><a href="#/puzzles/program?start=1">Start another one</a><button type="button" class="link" data-act="stop">Set it aside</button></div>
      ${this.pastHtml()}`;
  }

  pastHtml() {
    const { store } = this.app.puzzles, past = store.programs.filter((p) => p !== store.program);
    if (!past.length) return "";
    return `<h2>Earlier ones</h2><ul class="lessons past">${past.map((p) => {
      const v = viewOf(p, store.today), done = p.cycles.filter((c) => c.done).length;
      return `<li class="round"><span class="what"><b>${esc(p.title || NAME)}</b><small>${puzzlesWord(v.total)}, ${v.phase === "done" ? "all rounds done" : `${plural(done, "round")} done`}, begun ${onDay(p.started, store.today)}</small></span>
        <button type="button" class="link" data-act="${v.phase === "stopped" ? "take-up" : "again"}" data-id="${esc(p.id)}">${v.phase === "stopped" ? "Take it up" : "Once more"}</button><button type="button" class="link" data-act="remove" data-id="${esc(p.id)}">Remove</button></li>`;
    }).join("")}</ul>`;
  }

  // ---------- What the player does ----------

  async act(name, el) {
    const { app } = this, { store } = app.puzzles;
    const did = (to = location.hash) => { if (store.keeping === false) app.warn(); app.puzzles.session = null; app.go(to); };
    if (name === "program") startSession(app, { kind: "program" });
    else if (name === "more") startSession(app, { kind: "program", more: true });
    else if (name === "next") { store.nextCycle(); app.puzzles.session = null; startSession(app, { kind: "program" }); }
    else if (name === "extend") { store.resetDeadline(); did(); }
    else if (name === "stop") { if (await app.confirm("Set this one aside? What you've solved is kept, and you can take it up again.", "Set it aside")) { store.stopProgram(); did(); } }
    else if (name === "take-up") {
      if (store.program && !(await app.confirm(`Go on with this one, and set aside “${store.program.title}”?`, "Go on with it"))) return;
      store.takeUp(el.dataset.id);
      did("#/puzzles/program");
    } else if (name === "remove") { if (await app.confirm("Remove it for good, with everything about its rounds?", "Remove it")) { store.removeProgram(el.dataset.id); did(); } }
    else if (name === "size") { const n = Number(el.dataset.n); this.all = n === this.pool; this.size = n; this.count(); }
    else if (name === "begin") once(app, () => this.begin());
    else if (name === "again") once(app, () => this.begin(el.dataset.id));
  }

  input(el) { if (el.id === "program-name") this.name = el.value; }

  change(el) {
    const id = el.dataset.set;
    if (!id) return;
    if (el.checked) this.chosen.add(id); else this.chosen.delete(id);
    this.count();
  }

  key(e) {
    if (e.key !== "Enter" || e.target.closest("input, label")) return false;
    const b = this.app.page.querySelector("[data-primary]");
    if (b) b.click();
    return true;
  }
}
