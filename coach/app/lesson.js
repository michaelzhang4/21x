// A lesson: its steps one at a time (reading and questions), the takeaway, then the practice positions.
import { Position } from "../../js/rules.js";
import { Question } from "./question.js";
import { RATED_WORDS, lessonState, nextLesson, today, whenDue } from "./schedule.js";
import { bullets, esc, link, paragraphs, plural, rich } from "./text.js";

/** Who the player is in a question: "You're Black". */
export const youAre = (side) => `<span class="side"><span class="piece ${side}k"></span>You're ${side === "b" ? "Black" : "White"}</span>`;

const ELSEWHERE = `<span class="elsewhere">Another position</span>`;

export const sourcesHtml = (sources) => (sources.length ? `<details class="sources"><summary>Sources</summary><ul>
  ${sources.map((s) => `<li>${link(s.url, esc(s.title))}${s.usedFor ? `<small>${esc(s.usedFor)}</small>` : ""}</li>`).join("")}</ul></details>` : "");

export class LessonView {
  constructor(app) { this.app = app; }

  async mount({ id }) {
    const { app } = this;
    let s = app.sessions.get(id);
    const fresh = !s;
    if (fresh) {
      const wanted = app.wanted();
      const { chapter, lesson } = await app.course.lesson(id);
      if (!wanted()) return;
      if (!lesson) { app.notFound("That lesson isn't in the course any more."); return; }
      const parts = lesson.steps.map((step) => ({ kind: step.type, step }));
      if (lesson.takeaway) parts.push({ kind: "takeaway" });
      parts.push(...lesson.practice.map((step) => ({ kind: "practice", step })), { kind: "end" });
      const was = app.store.lessons[id], kept = app.kept.lessons[id]; // (it was open when the page was reloaded)
      delete app.kept.lessons[id];
      const place = (n) => Math.max(0, Math.min(Math.floor(Number(n)) || 0, parts.length - 1));
      const at = place(kept ? kept.at : was && !was.done ? was.step : 0), far = Math.max(at, place(kept && kept.far));
      // Begun before: how its questions went, as they were rated then.
      const rated = ({ step }) => { const e = step && app.store.items[step.key]; return e && e.log.length ? e.log[e.log.length - 1].rating : "seen"; };
      s = { lesson, chapter, parts, at, far, marks: parts.slice(0, Math.max(at, far)).map(rated), questions: new Map(), picture: place(kept && kept.picture) };
      app.sessions.set(id, s);
    }
    this.s = s;
    this.show({ slide: true });
    return fresh;
  }

  get part() { return this.s.parts[this.s.at]; }
  get question() { return this.s.questions.get(this.s.at) || null; }

  /** jumped: they come here from a position that has nothing to do with this one. */
  show({ slide = false, jumped = false } = {}) {
    const { app, s } = this;
    const { lesson, chapter } = s;
    app.layout("desk");
    document.body.dataset.phase = "read";
    const nth = (kind) => [s.parts.slice(0, s.at + 1).filter((p) => p.kind === kind).length, s.parts.filter((p) => p.kind === kind).length];
    app.header({
      title: lesson.title, sub: chapter.title, back: `#/chapter/${encodeURIComponent(chapter.id)}`, at: s.at,
      steps: s.parts.slice(0, -1).map((p, i) => ({
        mark: s.marks[i] || (i < s.far ? "seen" : ""), open: i <= s.far,
        label: { read: "Read", ask: "Question", takeaway: "The takeaway", practice: "New position" }[p.kind],
      })),
    });
    const { kind, step } = this.part;
    if (kind === "ask" || kind === "practice") {
      const [n, of] = nth(kind);
      const last = s.parts[s.at + 1].kind === "end";
      if (!this.question) {
        s.questions.set(s.at, new Question(app, step, {
          kicker: `${youAre(step.side)}<span>${kind === "ask" ? "Question" : "New position"} ${n} of ${of}</span>${step.elsewhere ? ELSEWHERE : ""}`,
          nextLabel: last ? "Finish" : "Continue",
          onNext: (rating) => { s.marks[s.at] = rating; this.next(); },
        }));
      }
      app.showing = this.question;
      this.question.show({ slide });
      if (jumped && kind === "ask") app.stage.announce("Another position"); // practice says so itself
      return;
    }
    app.showing = this;
    if (kind === "read") {
      this.showRead(step, slide);
      if (jumped) app.stage.announce("Another position");
    }
    else if (kind === "takeaway") this.showTakeaway();
    else this.showEnd();
  }

  showRead(step, slide) {
    const { app, s } = this;
    app.stage.show({
      id: `read:${s.at}`, side: step.side, place: step, arrows: step.arrows, squares: step.squares, line: step.line,
      note: step.line.length ? `<span class="muted">Step through the moves with the arrows.</span>` : "",
      label: step.line.length ? step.title || "The moves" : "",
    }, { slide });
    const first = s.at === 0;
    app.panel.innerHTML = `<section class="read">
      ${first || step.elsewhere ? `<p class="kicker">${youAre(step.side)}${step.elsewhere ? ELSEWHERE : ""}</p>` : ""}
      <h1>${esc(step.title || (first ? s.lesson.title : ""))}</h1>
      ${first && s.lesson.goal ? `<p class="goal">${rich(s.lesson.goal)}</p>` : ""}
      <div class="prose">${paragraphs(step.text)}</div>
      ${this.moveOn("Continue")}
    </section>`;
  }

  /** The questions that have plans: their boards, with the main plan drawn, are the pictures to remember. */
  get pictures() { return this.s.parts.filter((p) => p.kind === "ask" && p.step.plans.length).map((p) => p.step); }

  /** The one on show (the rule is mostly about the first), or the lesson's first board. */
  get pictured() { const { s } = this; return this.pictures[s.picture || 0] || (s.parts.find((p) => p.step) || {}).step || { side: s.lesson.side, pos: Position.start(), last: null }; }

  picture() {
    const { s, pictured: step } = this;
    const plan = step.plans && step.plans[0];
    return {
      id: `picture:${s.picture || 0}`, side: step.side, place: step, line: plan ? plan.line : [], label: plan ? plan.name : "",
      arrows: (plan || step).arrows || [], squares: (plan || step).squares || [],
      note: plan && plan.line.length ? `<span class="muted">${this.pictures.length > 1 ? "Step through it with the arrows." : "The main plan once more."}</span>` : "",
    };
  }

  showTakeaway() {
    const { app, s } = this;
    const t = s.lesson.takeaway, n = s.lesson.practice.length, pictures = this.pictures;
    app.stage.show(this.picture());
    app.panel.innerHTML = `<section class="takeaway">
      <p class="kicker"><span>Take this with you</span></p>
      <h1 class="rule">${rich(t.rule)}</h1>
      ${t.signs.length ? `<h2>What gives it away</h2>${bullets(t.signs, "signs")}` : ""}
      ${t.notWhen.length ? `<h2>When it doesn't apply</h2>${bullets(t.notWhen, "nots")}` : ""}
      ${pictures.length > 1 ? `<h2>The main plans once more</h2><div class="chips" role="radiogroup" aria-label="Show on the board">${pictures.map((q, i) =>
    `<button type="button" role="radio" data-act="picture" data-i="${i}" aria-checked="${i === (s.picture || 0)}">${esc(q.plans[0].name)}</button>`).join("")}</div>` : ""}
      ${this.moveOn(n ? `Try it in ${n === 1 ? "a new position" : `${n} new positions`}` : "Finish")}
    </section>`;
  }

  showEnd() {
    const { app, s } = this;
    const asked = s.parts.map((p, i) => ({ p, rating: s.marks[i] })).filter(({ p, rating }) => p.step && p.step.key && RATED_WORDS[rating]);
    const next = nextLesson(app.course.index, app.store.lessons);
    const got = asked.filter((x) => x.rating === "got").length;
    app.stage.show(this.picture());
    app.panel.innerHTML = `<section class="end">
      <p class="kicker"><span>Lesson finished</span></p>
      <h1>${esc(s.lesson.title)}</h1>
      ${asked.length ? `<p>You got ${got} of ${plural(asked.length, "question")}. They'll come back in your reviews, the shaky ones first.</p>
        <ul class="results">${asked.map(({ p, rating }) => `<li><span class="dot ${rating}"></span><span>${this.nameOf(p.step)}</span>
          <small>${RATED_WORDS[rating]}, back ${whenDue((app.store.items[p.step.key] || {}).due || today())}</small></li>`).join("")}</ul>` : ""}
      <div class="actions">
        ${next ? `<a class="btn primary" href="#/lesson/${encodeURIComponent(next.id)}" data-primary>${lessonState(app.store.lessons, next.id) === "started" ? "Carry on with" : "Next:"} ${esc(next.title)}</a>` : ""}
        <a class="btn" href="#/chapter/${encodeURIComponent(s.chapter.id)}">Back to the chapter</a>
      </div>
      ${sourcesHtml(s.lesson.sources)}
    </section>`;
  }

  /** What to call a question once it's been answered: a new position by its pattern, since they all ask the same thing. */
  nameOf(q) { return q.kind === "practice" && q.pattern ? esc(this.app.course.pattern(`${q.chapter.id}/${q.pattern}`).name) : rich(q.prompt); }

  moveOn(label) {
    return `<div class="actions"><button type="button" class="primary" data-act="next">${label}<kbd>Enter</kbd></button>
      ${this.s.at ? `<button type="button" class="link" data-act="prev">Back</button>` : ""}</div>`;
  }

  /** The analysis, from the board of a step that asks nothing. A question may be about the same position: one that's still to come isn't given away. */
  analyse() {
    const { app, s } = this, { scene } = app.stage, here = new Set([scene.place, ...scene.line].map((x) => x.pos.key()));
    const isAnswered = (i) => { const q = s.questions.get(i); return q ? q.phase === "reveal" : !!RATED_WORDS[s.marks[i]]; };
    const about = s.parts.map((p, i) => ({ q: p.step, answered: isAnswered(i) })).filter(({ q }) => q && q.key && here.has(q.pos.key())).sort((a, b) => a.answered - b.answered)[0];
    app.analyse(about ? { ask: about.q, answered: about.answered, hidden: about.answered ? "" : "soon" } : {});
  }

  // ---------- Moving through it ----------

  go(at) {
    const { app, s } = this;
    if (at < 0 || at >= s.parts.length || at === s.at) return;
    if (this.question) this.question.leave();
    const from = s.at;
    s.marks[from] ||= "seen";
    s.at = at;
    s.far = Math.max(s.far, at);
    const taught = s.parts.findIndex((p) => p.kind === "takeaway" || p.kind === "practice" || p.kind === "end");
    const was = app.store.lessons[s.lesson.id];
    app.store.lessons[s.lesson.id] = { step: at, done: (was && was.done) || (at >= taught ? today() : null), last: today() };
    app.save();
    const before = s.parts[at - 1] && s.parts[at - 1].step, now = this.part.step;
    // Somewhere on the way, in either direction, the lesson went on from another position.
    const jumped = s.parts.slice(Math.min(from, at) + 1, Math.max(from, at) + 1).some((p) => p.step && p.step.elsewhere);
    window.scrollTo(0, 0);
    this.show({ slide: at > from && !jumped && !!now && !!before && before.pos.key() !== now.pos.key(), jumped });
  }

  next() { this.go(this.s.at + 1); }

  act(name, el) {
    if (name === "step") { const i = Number(el.dataset.i); if (i <= this.s.far) this.go(i); return true; }
    if (this.question) return this.question.act(name, el);
    if (name === "next") this.next();
    else if (name === "prev") this.go(this.s.at - 1);
    else if (name === "analyse") this.analyse();
    else if (name === "picture") {
      this.s.picture = Number(el.dataset.i);
      for (const b of this.app.panel.querySelectorAll("[data-act=picture]")) b.setAttribute("aria-checked", String(b === el));
      this.app.stage.show(this.picture());
    }
    else return false;
    return true;
  }

  key(e) {
    if (this.question) return this.question.key(e);
    if (e.key === "Enter") {
      const a = this.app.panel.querySelector("[data-primary]");
      if (a) a.click(); else this.next();
      return true;
    }
    const picture = /^[1-9]$/.test(e.key) && this.app.panel.querySelector(`[data-act=picture][data-i="${e.key - 1}"]`);
    return picture ? this.act("picture", picture) : false;
  }

  input(el) { if (this.question) this.question.input(el); }
  change(el) { if (this.question) this.question.change(el); }
  tap(el) { if (this.question) this.question.tap(el); }

  leave() {
    if (!this.s) return;
    if (this.question) this.question.leave();
    if (this.part.kind === "end" && location.hash !== "#/analysis") this.app.sessions.delete(this.s.lesson.id); // opening it again starts it again (coming back from the analysis doesn't)
  }
}
