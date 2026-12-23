// The lessons: what to do now, the patterns missed most, and the chapters.
import { GROUPS, KINDS } from "./course.js";
import { SESSION, chapterProgress, dueKeys, isDue, lessonState, missedPatterns, nextLesson } from "./schedule.js";
import { esc, howOften, plural, rich } from "./text.js";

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
    app.header({ title: "Lessons", half: "lessons" });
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
      <footer class="foot"><button type="button" class="link" data-act="settings">Settings, keys and backups</button></footer>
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
