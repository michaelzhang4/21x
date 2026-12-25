// Solving a session of puzzles (session.js), one after the other (solving.js), and how it went at the end. The session is kept
// in the browser as it goes, so it's still there after a reload, or tomorrow.
import { esc, plural } from "../../coach/app/text.js";
import { VERDICTS } from "./check.js";
import { viewOf } from "./program.js";
import { Solver } from "./puzzle.js";
import { keptSession } from "./session.js";
import { missedIn } from "./sets.js";
import { Solving, questionOf } from "./solving.js";
import { startSession } from "./start.js";
import { HOW, howLong, inNumbers, markOf, nameOf, nth, onDay, outOf, percent, puzzlesWord, toMove } from "./words.js";

const MARKS = 24; // more puzzles than this get one bar at the top, not a mark each
const enc = encodeURIComponent;

export class SolveView {
  constructor(app) {
    this.app = app;
    this.session = this.item = this.solving = null;
    document.addEventListener("visibilitychange", () => {
      if (!this.solving || app.showing !== this.solving) return;
      if (document.visibilityState === "hidden") this.pause(); else this.solving.solver.resume();
    });
  }

  /** puzzle: only this one, to look at it again (it isn't counted). */
  async mount({ puzzle = "" }) {
    const { app } = this, p = app.puzzles, still = app.wanted();
    if (puzzle) return this.mountOne(puzzle, still);
    if (!p.session) {
      const kept = await keptSession(p);
      if (!still()) return false;
      p.session ||= kept;
    }
    const s = p.session;
    if (!s) { this.nothing(); return true; }
    const fresh = s !== this.session;
    if (fresh) Object.assign(this, { session: s, item: null, solving: null, title: await this.titleOf(s) });
    if (!still()) return false;
    await this.show({ slide: true, still });
    return fresh || s.over;
  }

  /** What a session is called at the top: { title, sub, back }. (And what the end of it needs to know: the list of the sets, and its set.) */
  async titleOf(s) {
    const { sets, store } = this.app.puzzles, one = s.ids.length === 1 ? s.ids[0] : "";
    const set = one && (s.kind === "set" || s.kind === "check") ? await sets.set(one).catch(() => null) : null;
    Object.assign(this, { index: await sets.index(), set });
    const back = set ? `#/puzzles/set/${enc(one)}` : "#/puzzles";
    if (s.kind === "program") {
      const program = store.programs.find((p) => p.id === s.program);
      return { title: "The Woodpecker Method", sub: program ? `Round ${s.cycle + 1} of ${program.cycles.length}` : "", back: "#/puzzles/program" };
    }
    if (s.kind === "check") return { title: "Is it the right level?", sub: set ? set.title : "", back };
    if (s.kind === "missed") return { title: "The ones you missed", sub: "", back };
    if (s.kind === "set") return { title: set ? set.title : "A set", sub: "", back };
    return { title: "Mixed practice", sub: "", back };
  }

  async show({ slide = false, still = this.app.wanted() } = {}) {
    const { app, session: s, title } = this;
    if (s.over || !s.item) { this.showEnd(); return; }
    if (this.item !== s.item) {
      const { item } = s, q = await app.within(2500, questionOf(app, item.puzzle), null);
      if (!still() || s.item !== item) return;
      this.item = item;
      this.solving = this.solvingOf(s, q);
      const next = s.queue[s.at + 1];
      if (next) questionOf(app, next.puzzle); // (its lesson is there then)
    }
    const { queue, at, results } = s, few = queue.length <= MARKS;
    app.layout("desk");
    app.header({
      title: title.title, sub: title.sub || (few ? "" : outOf(at + 1, queue.length)), back: title.back, search: false, at,
      steps: few ? queue.map((x, i) => ({ mark: markOf(results[i]), open: false, label: `Puzzle ${i + 1}` })) : null,
      share: few ? null : at / queue.length,
    });
    app.showing = this.solving;
    this.solving.show({ slide });
  }

  solvingOf(s, q) {
    const { item, queue, at, kind } = s, last = at === queue.length - 1, n = queue.filter((x) => !x.again).length;
    return new Solving(this.app, {
      solver: s.solver, set: item.set, q,
      where: item.again ? "Once more" : n > 100 ? "" : `${at + 1} of ${n}`, // (through a whole set, the bar at the top says enough)
      timed: kind === "program" || kind === "check", skip: kind !== "check" && kind !== "program" && !item.again, nextLabel: last ? "Finish" : "Next",
      onChange: () => this.keep(s.save()),
      onOver: () => this.finished(s),
      onNext: () => { s.next(); this.onward(); },
      onSkip: () => { s.skip(); this.onward(); },
    });
  }

  /** The puzzle's been solved, or given up: count it. What the session has to say about that, as HTML. */
  finished(s) {
    const end = s.finish();
    if (!end) return "";
    this.keep(end.saved);
    this.end = end;
    const marks = document.querySelectorAll("#coach-top .step"), mark = marks[s.at];
    if (mark) mark.classList.add(markOf(end.result));
    return end.again ? `<p class="small">It comes back at the end.</p>` : "";
  }

  keep(saved) { if (saved === false) this.app.warn(); }

  onward() {
    this.app.scrollTo(0);
    this.show({ slide: true });
  }

  /** One puzzle by itself, to look at again: nothing is counted. */
  async mountOne(id, still) {
    const { app } = this, p = app.puzzles;
    if (this.one !== id || !this.solving) {
      const found = (await p.sets.find([id])).get(id), q = found && await app.within(2500, questionOf(app, found.puzzle), null);
      if (!still()) return false;
      if (!found) { this.nothing("That puzzle isn't there any more"); return true; }
      const back = p.from || "#/puzzles";
      Object.assign(this, { one: id, session: null, item: null, title: { title: p.store.all.has(id) ? "Once more" : found.set.title, sub: "", back } });
      this.solving = new Solving(app, { solver: new Solver(found.puzzle, { set: found.set }), set: found.set, q, where: "Not counted", nextLabel: "Back", onNext: () => { this.solving = null; app.go(back); } });
      this.show1();
      return true;
    }
    this.show1();
    return false;
  }

  show1() {
    const { app, title } = this;
    app.layout("desk");
    app.header({ ...title, search: false });
    app.showing = this.solving;
    this.solving.show();
  }

  nothing(text = "Nothing is waiting here") {
    const { app } = this;
    app.layout("page");
    app.header({ title: "Puzzles", back: "#/puzzles", search: false });
    app.showing = this;
    this.solving = null;
    app.page.innerHTML = `<section class="center"><h1>${esc(text)}</h1><p class="muted">Pick a set, or start with a few mixed ones.</p>
      <div class="actions"><a class="btn primary" href="#/puzzles" data-primary>The puzzles</a></div></section>`;
  }

  // ---------- How it went ----------

  showEnd() {
    const { app, session: s, title } = this, { store } = app.puzzles;
    this.solving = null;
    app.puzzles.from = "#/puzzles/solve";
    app.layout("page");
    app.header({ title: title.title, sub: title.sub, back: title.back, search: false });
    app.showing = this;
    const { score } = s, end = s.kind === "program" ? this.programEnd(s) : s.kind === "check" ? this.checkEnd(s) : this.practiceEnd(s);
    this.acts = end.acts.filter(Boolean);
    const rows = s.queue.map((x, i) => ({ ...x, n: i + 1, r: s.results[i] })).filter(({ r, again }) => r && !r.skipped && r.how !== "right" && !again);
    app.page.innerHTML = `<section class="wrap-up">
      <h1>${esc(end.head)}</h1>${end.text ? `<p class="muted">${esc(end.text)}</p>` : ""}${end.html || ""}
      ${rows.length ? `<h2>Worth another look</h2><ul class="results">${rows.map((x) => this.row(x)).join("")}</ul>` : ""}
      <div class="actions">${this.acts.map(([act, label], i) => `<button type="button"${i ? ' class="soft"' : ' class="primary" data-primary'} data-act="${act}" data-i="${i}">${esc(label)}${i ? "" : "<kbd>Enter</kbd>"}</button>`).join("")}
        <a class="btn" href="${title.back}"${this.acts.length ? "" : " data-primary"}>${title.back === "#/puzzles" ? "The puzzles" : "Back"}</a></div></section>`;
  }

  /** A mixed practice, the missed ones, or a way through a set. */
  practiceEnd({ kind, ids, score }) {
    const { store } = this.app.puzzles, { index, set } = this, { done, right, skipped, total } = score, all = right === done;
    const missed = missedIn(index, store, kind === "set" ? ids : null).length, left = set ? set.puzzles.filter((p) => !store.all.has(p.id)).length : 0;
    const again = missed > 0 && ["again", "Try the ones you missed", { kind: "missed", ...(kind === "set" ? { ids } : {}) }];
    return {
      head: !done ? "Another time, then" : all ? (done > 1 ? "All of them right. Well done." : "Right. Well done.") : `${outOf(right, done)} right first time`,
      text: [done && `About ${howLong(score.ms)} each.`, !all && kind !== "set" && "The ones you missed come back another day.", skipped && `${inNumbers(skipped).replace(/^./, (l) => l.toUpperCase())} skipped.`].filter(Boolean).join(" "),
      acts: kind === "set" ? [left > 0 && ["again", "Go on with this set", { kind, id: ids[0] }], again] : kind === "missed" ? [again] : [["again", `Another ${inNumbers(total)}`, { kind }], again],
    };
  }

  /** A puzzle that wasn't right first time, and how it went. (Neither its move nor what it's about: it's to be looked at once more.) */
  row({ puzzle, set, n, r }) {
    return `<li><span class="dot ${markOf(r)}"></span><span><a href="#/puzzles/solve?puzzle=${enc(puzzle.id)}">${nameOf(n, set)}</a>
      <small>${[toMove(puzzle), set && this.session.ids.length > 1 && set.title].filter(Boolean).map(esc).join(" · ")}</small></span><small>${this.session.kind === "check" ? "" : HOW[r.how]}</small></li>`;
  }

  /** Today's share of the Woodpecker Method, a round, or all of it: of the program they were solved for, whatever else is on the list. */
  programEnd({ program: id, score }) {
    const { store } = this.app.puzzles, program = store.programs.find((p) => p.id === id), v = program && viewOf(program, store.today), on = v && (v.phase === "on" || v.phase === "late");
    const how = score.done ? `${outOf(score.right, score.done)} right first time, about ${howLong(score.ms)} each.` : "";
    if (v && v.phase === "done") return { head: "That's all of it", text: `${plural(v.cycles, "round")} of ${puzzlesWord(v.total)}. Well done.`, acts: [["go", "See how it went", "#/puzzles/stats"]] };
    if (v && (v.phase === "rest" || v.phase === "ready")) {
      return {
        head: `The ${nth(v.cycle + 1)} round is done`,
        text: `${outOf(v.right, v.total)} right first time. ${v.phase === "ready" ? "The next one can begin" : `Now a rest: the next one begins ${onDay(v.readyOn)}`}.`, acts: [["go", "The Woodpecker Method", "#/puzzles/program"]],
      };
    }
    // Midnight went by meanwhile: those counted for the new day, but that has a share of its own. (Or the round's time is over now, or it's too many: its page says what to do then.)
    if (on && v.toGo && (v.heavy || v.phase === "late")) return { head: "A new day has begun", text: how, acts: [["go", "The Woodpecker Method", "#/puzzles/program"], ["go", "Done for now", "#/puzzles"]] };
    if (on && v.toGo) return { head: `${puzzlesWord(v.toGo)} left for today`, text: `A new day has begun, with a share of its own. ${how}`, acts: [["again", "Go on", { kind: "program" }], ["go", "Done for now", "#/puzzles"]] };
    return { head: "That's today's share", text: how, acts: [["go", "Done for today", "#/puzzles"], on && v.left > 0 && ["again", "Keep going", { kind: "program", more: true }]] };
  }

  checkEnd(s) {
    const { check } = s, { title, words } = (check && VERDICTS[check.verdict]) || { title: "That's all", words: "" };
    if (!check) return { head: title, text: "", acts: [] };
    return {
      head: title, text: words,
      html: `<p class="numbers"><span><b>${percent(check.rate)}</b> right at the first move</span><span><b>${howLong(check.ms)}</b> for a move</span>${check.slow ? `<span><b>${check.slow}</b> took over 90 s</span>` : ""}</p>`,
      acts: [["go", check.verdict === "tooHard" || check.verdict === "tooEasy" ? "Pick another set" : "Start the Woodpecker Method", check.verdict === "tooHard" || check.verdict === "tooEasy" ? "#/puzzles" : `#/puzzles/program?sets=${enc(s.ids.join(","))}`]],
    };
  }

  // ---------- What the player does ----------

  act(name, el) {
    if (this.solving && this.app.showing === this.solving) return this.solving.act(name, el);
    const [, , what] = (this.acts || [])[el.dataset.i] || [];
    if (name === "again" && what) startSession(this.app, what);
    else if (name === "go" && what) this.app.go(what);
    else return false;
    return true;
  }

  key(e) {
    if (this.solving && this.app.showing === this.solving) return this.solving.key(e);
    if (e.key !== "Enter") return false;
    const b = this.app.page.querySelector("[data-primary]");
    if (b) b.click();
    return true;
  }

  pause() {
    const { session: s, solving } = this;
    solving.solver.pause();
    if (s && s === this.app.puzzles.session && !s.over) this.keep(s.save()); // (it isn't any more if they've had it all forgotten, or gone on in another tab)
  }

  leave() {
    if (!this.solving) return;
    this.solving.leave();
    this.pause();
  }
}
