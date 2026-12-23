// The course: the Learn tab of Maia Offline (see coach/BRIEF.md), with its lessons and the knowledge behind them. The app
// (js/app.js) starts it when it's first wanted and shows it whenever the address has a # in it; this module draws the screen
// for that address and passes on clicks and keys. What the page has only one of comes from the app ("the host"): Maia and
// Stockfish, the board's colours and sounds, the tabs, the toast and the confirm dialog.
//
//   #/                    the lessons     (home.js)      #/chapter/<id>   a chapter   (chapter.js)
//   #/lesson/<id>         a lesson        (lesson.js)    #/practice       reviews     (practice.js)
//   #/knowledge           guides, search  (knowledge.js) #/guide/<id>     a guide     (guides.js)
//   #/play, #/explore                     (play.js, explore.js)
//
// ?fixtures shows the sample lessons in app/fixtures/ (they also show while there's no coach/build/index.json).
import { ChapterView } from "./chapter.js";
import { Course } from "./course.js";
import { Maia } from "./engine.js";
import { ExploreView } from "./explore.js";
import { Guides } from "./guide.js";
import { GuideView } from "./guides.js";
import { HomeView } from "./home.js";
import { KnowledgeView } from "./knowledge.js";
import { LessonView } from "./lesson.js";
import { PlayView } from "./play.js";
import { PracticeView } from "./practice.js";
import { today } from "./schedule.js";
import { Stage } from "./stage.js";
import { LEVELS, Store } from "./store.js";
import { esc, plural } from "./text.js";

const $ = (id) => document.getElementById(id);
const PLACES = { build: new URL("../build/", import.meta.url), fixtures: new URL("./fixtures/", import.meta.url), knowledge: new URL("../knowledge/", import.meta.url) };

const storage = (() => { try { return window.localStorage; } catch { return null; } })(); // blocked: nothing is kept

let host = null; // the app around the course: see courseHost in js/app.js
let on = false;  // the course is on show

const app = {
  page: $("page"), panel: $("panel"),
  course: null, guides: null, store: null, stage: null,
  maia: null, analyst: null, // the engines: people's moves, and Stockfish
  sessions: new Map(), // lessons as they were left, by id
  practice: null,      // the practice session
  exploring: null,     // what the Explore board starts from
  resume: null,        // a question that was open when the page was reloaded (see question.js)
  view: null,          // the screen
  showing: null,       // what's being shown on it: the view itself, or a question

  /** "page": a screen without a board of its own; "desk": one with. */
  layout(kind) {
    if (kind === "page") document.body.dataset.phase = "";
    document.body.dataset.layout = kind;
    $("page").hidden = kind !== "page";
    $("desk").hidden = kind !== "desk";
  },

  /**
   * The bar at the top. half: the screens the Learn tab leads to ("lessons" or "knowledge"), which have the tabs; the others
   * have a way back. steps: [{ mark, open, label }], how far along a lesson or a practice session is.
   */
  header({ title = "", sub = "", back = null, half = "", steps = null, at = 0 }) {
    if (!on) return; // (something finished loading after the app took the page back)
    const up = /^#\//.test(back || "") ? back : "#/"; // (some come from what was stored)
    document.title = `${title} · Maia Offline`;
    host.tabs(!!half, half === "knowledge" ? "#/knowledge" : "#/");
    const halves = [["lessons", "#/", "Lessons"], ["knowledge", "#/knowledge", "Knowledge"]];
    $("coach-top").innerHTML = `${half ? `<nav class="halves" aria-label="Learn">${halves.map(([h, to, name]) => `<a href="${to}"${h === half ? ' aria-current="page"' : ""}>${name}</a>`).join("")}</nav>`
      : `<a class="icon" href="${esc(up)}" aria-label="Back"><svg><use href="#i-prev"/></svg></a><div class="top-title"><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</div>`}
      ${steps ? `<div class="steps" role="list" aria-label="Step ${at + 1} of ${steps.length}">${steps.map((s, i) =>
    `<button type="button" role="listitem" class="step ${s.mark}${i === at ? " at" : ""}" data-act="step" data-i="${i}"${s.open ? "" : " disabled"} title="${esc(s.label)}" aria-label="${esc(s.label)}"${i === at ? ' aria-current="step"' : ""}></button>`).join("")}</div>` : ""}
      <nav class="tools">${half === "knowledge" ? "" : `<a class="icon" href="#/knowledge?find=1" aria-label="Search guides, patterns and lessons" title="Search"><svg><use href="#i-search"/></svg></a>`}
        <button type="button" class="icon" data-act="settings" aria-label="Settings" title="Settings"><svg><use href="#i-gear"/></svg></button></nav>`;
  },

  isShowing(x) { return app.showing === x; },
  /** For a screen that has to wait for something, asked before it waits: () => whether it's still the one to show then. */
  wanted() { const mine = turn; return () => mine === turn; },
  settings: () => app.store.settings,
  save() { if (!app.store.save() && !app.warned) { app.warned = true; host.toast("This browser isn't keeping your progress. Save it to a file in Settings.", 6000); } },

  /** The records of questions that are still in the course. */
  dueItems() { return Object.fromEntries(Object.entries(app.store.items).filter(([, e]) => app.course.lessonInfo.has(e.le))); },

  /** Go to a screen (again: even if it's the one on show). */
  go(hash, again = false) { if (location.hash === hash || (again && !hash)) route(); else location.hash = hash; },

  /** Start a game against Maia: { fen, history, side, title, goal, idea, plans }. */
  playOut(game) {
    app.store.game = { ...game, moves: [], level: app.store.settings.level, back: location.hash || "#/" };
    app.save();
    app.go("#/play");
  },

  /** Open the Explore board: { fen, history, side, title, back (the move to return to) }. */
  explore(from) {
    app.exploring = { ...from, url: location.hash || "#/" };
    app.go("#/explore");
  },

  notFound(text) {
    app.layout("page");
    app.header({ title: "Not found", back: "#/" });
    app.page.innerHTML = `<section class="center"><h1>${esc(text)}</h1><div class="actions"><a class="btn primary" href="#/">The lessons</a></div></section>`;
  },

  /** How much of the top of the window the board and its line cover, for scrolling to things. */
  coveredTop() {
    const box = $("linebox"), board = document.querySelector(".desk-board");
    const bars = [$("coach-top")];
    if (!box.hidden && getComputedStyle(box).position === "sticky") bars.push(box);
    if (getComputedStyle($("desk")).display !== "grid" && getComputedStyle(board).position === "sticky") bars.push(board);
    return Math.max(0, ...bars.map((el) => el.getBoundingClientRect().bottom));
  },

  /** Scroll something into view if it isn't there (below the board on a phone). */
  bringUp(el) {
    if (!el) return;
    const top = app.coveredTop(), at = el.getBoundingClientRect().top;
    if (at < top || at > innerHeight * 0.75) window.scrollBy({ top: at - top - 12, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  },
};

// ---------- Moving between screens ----------

const VIEWS = {
  "": HomeView, chapter: ChapterView, lesson: LessonView, practice: PracticeView, knowledge: KnowledgeView, guide: GuideView, play: PlayView, explore: ExploreView,
};
const MOVED = { browse: "knowledge" }; // screens that had another name, for old links
const views = {};
const scrolls = new Map(); // where each screen was scrolled to, for coming back to it
let turn = 0, shown = null;

/** Remember how far down the screen on show is; until the next one is there, nothing is on show. */
function keepPlace() {
  if (shown !== null) scrolls.set(shown, window.scrollY);
  shown = null;
}

/** Draw the screen for the address. (The app calls this too, when the address changes: as `show`.) */
async function route() {
  const mine = ++turn;
  on = true;
  keepPlace();
  const [path, search = ""] = location.hash.replace(/^#\/?/, "").split("?");
  const [first, id = ""] = path.split("/"), name = MOVED[first] || first;
  if (app.view && app.view.leave) app.view.leave();
  app.showing = null;
  if (app.stage) app.stage.flipped = false;
  const View = VIEWS[name];
  if (!View) { location.replace("#/"); return; } // (in the history too, or Back would lead here again)
  const view = (views[name] ||= new View(app));
  app.view = view;
  const back = scrolls.get(location.hash) || 0;
  let fresh = false; // a screen that starts anew says so, and begins at the top; or it says how far down to begin
  const slow = setTimeout(() => { if (mine === turn) { app.layout("page"); app.page.innerHTML = `<p class="center muted">Loading…</p>`; } }, 400);
  try {
    let key = id;
    try { key = decodeURIComponent(id); } catch { /* as it is */ }
    fresh = await view.mount({ id: key, ...Object.fromEntries(new URLSearchParams(search)) });
  } catch (err) {
    if (mine !== turn) return;
    console.warn(err);
    app.layout("page");
    app.header({ title: "Couldn't load this", back: "#/" });
    app.page.innerHTML = `<section class="center"><h1>Couldn't load this</h1><p class="muted">${esc(err.message)}</p>
      <div class="actions"><button type="button" class="primary" data-act="reload">Try again</button><a class="btn" href="#/">The lessons</a></div></section>`;
  } finally {
    clearTimeout(slow);
  }
  if (mine !== turn) return;
  shown = location.hash;
  // A list, or an answer you left to play it out, is where it was.
  window.scrollTo(0, typeof fresh === "number" ? fresh : fresh ? 0 : back);
}

/** The app takes the page back. The screen is kept, as when you go to another one. */
function hide() {
  turn++; // what's still loading isn't wanted any more
  keepPlace();
  if (app.view && app.view.leave) app.view.leave();
  app.view = app.showing = null;
  delete document.body.dataset.phase;
  delete document.body.dataset.layout;
  on = false;
}

// ---------- Settings, progress files, dialogs ----------

const field = (name) => $("coach-settings").querySelector("form").elements.namedItem(name);

function openSettings() {
  const { settings, items, lessons } = app.store;
  field("theme").value = settings.theme;
  field("dots").checked = settings.dots;
  field("full").checked = settings.full;
  field("sound").checked = settings.sound;
  field("level").innerHTML = LEVELS.map((l) => `<option value="${l}">Maia ${l}</option>`).join("");
  field("level").value = String(settings.level);
  field("style").value = settings.style;
  const n = Object.keys(items).length, done = Object.values(lessons).filter((l) => l.done).length;
  $("progress-note").textContent = n || done ? `${plural(done, "lesson")} done, ${plural(n, "question")} answered. It's kept in this browser only.` : "Nothing yet. It will be kept in this browser only.";
  const built = app.course.index.built;
  $("built").textContent = app.course.sample ? "Showing the sample lessons." : built ? `Course built ${/^\d{4}-\d\d-\d\d/.test(built) ? built.slice(0, 16).replace("T", " ") : built}.` : "";
  $("coach-settings").showModal();
}

$("coach-settings").addEventListener("change", (e) => {
  if (e.target.id === "import-file") return;
  const s = app.store.settings; // (the board's colours, dots, sounds and Maia's style are the app's own)
  s.theme = field("theme").value;
  s.dots = field("dots").checked;
  if (s.full !== field("full").checked) {
    s.full = field("full").checked;
    if (app.showing && app.showing.openAll) app.showing.openAll(s.full); // the answer behind the settings too
  }
  s.sound = field("sound").checked;
  s.level = Number(field("level").value);
  s.style = field("style").value;
  host.saveSettings();
  app.save();
  app.stage.draw();
});

function exportProgress() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([app.store.exportText()], { type: "application/json" }));
  a.download = `coach-progress-${today()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  host.toast("Saved to your downloads");
}

$("import-file").addEventListener("change", async () => {
  const file = $("import-file").files[0];
  $("import-file").value = "";
  if (!file) return;
  const data = Store.readExport(await file.text().catch(() => ""));
  if (!data) { host.toast("That file isn't progress from these lessons."); return; }
  const n = Object.keys(data.items).length, l = Object.values(data.lessons).filter((x) => x.done).length;
  if (!(await host.confirm(`Add this file's progress (${plural(l, "lesson")} done, ${plural(n, "question")} answered)? Where both have a question, the more recent answer stays.`, "Add it"))) return;
  app.store.merge(data);
  $("coach-settings").close();
  host.toast("Progress added");
  route();
});

async function forget() {
  if (!(await host.confirm("Forget every answer and every finished lesson? You could save them to a file first.", "Forget it all"))) return;
  app.store.clearProgress();
  app.sessions.clear();
  app.practice = null;
  $("coach-settings").close();
  app.go("#/");
}

// ---------- Clicks and keys ----------

const OWN = {
  settings: openSettings, export: exportProgress, import: () => $("import-file").click(), forget, reload: route,
};

/** The screen on show, for what they press or type. While the next one loads there's none: it isn't meant for the last one. */
const ready = () => (app.showing ? app.view : null);

const root = $("coach"); // everything of the course is in here, its settings too
root.addEventListener("click", (e) => {
  const target = e.target instanceof Element ? e.target : null, view = ready();
  if (!target) return;
  // After a click with the mouse, Enter should mean "go on" again, not what was clicked. (First: a dialog gives the focus back.)
  if (e.detail > 0) { const b = target.closest("button, a, summary"); if (b) b.blur(); }
  const move = target.closest(".mv[data-sq]");
  if (move) point(move, 1400);
  const el = target.closest("[data-act]");
  if (el) {
    const name = el.dataset.act;
    if (OWN[name]) { e.preventDefault(); OWN[name](); } else if (view && view.act && view.act(name, el)) e.preventDefault();
  } else if (view && view.tap && !target.closest("a, button, input, textarea, select, label, summary, dialog, .board, .linebox") && !String(getSelection())) {
    view.tap(target);
  }
});
root.addEventListener("toggle", (e) => { if (e.target.dataset && e.target.dataset.fold && app.showing && app.showing.toggled) app.showing.toggled(e.target); }, true); // it doesn't bubble
for (const type of ["input", "change"]) root.addEventListener(type, (e) => { const view = ready(); if (view && view[type] && !e.target.closest("dialog")) view[type](e.target); });

document.addEventListener("keydown", (e) => {
  const view = ready();
  if (!on || !view || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
  const target = e.target instanceof Element ? e.target : document.body;
  if (e.key === "Enter" && target.closest("button, a, summary")) return; // it presses that
  if (view.key && view.key(e)) { e.preventDefault(); return; }
  if (target.closest("textarea, select, input:not([type=checkbox])") || document.body.dataset.layout !== "desk") return;
  if (e.key === "ArrowLeft") app.stage.step(-1);
  else if (e.key === "ArrowRight") app.stage.step(1);
  else if (e.key === "Home" && app.stage.scene && app.stage.scene.line.length) app.stage.go(0);
  else if (e.key === "End" && app.stage.scene && app.stage.scene.line.length) app.stage.go(Infinity);
  else if (e.key === "f") app.stage.flip();
  else return;
  e.preventDefault();
});

// A square or move named in the text, shown on the board while the mouse is on it (or for a moment after a tap). A screen
// with boards of its own (a guide) says which one the text belongs to.
let pointTimer = 0, pointed = null;
function point(el, ms = 0) {
  clearTimeout(pointTimer);
  if (pointed) pointed.board.point([]);
  const view = ready();
  pointed = !el || !view ? null : view.stageFor ? view.stageFor(el) : document.body.dataset.layout === "desk" ? app.stage : null;
  if (!pointed) return;
  const files = "abcdefgh";
  pointed.board.point(el.dataset.sq.split(" ").map((s) => (Number(s[1]) - 1) * 8 + files.indexOf(s[0])));
  if (ms) pointTimer = setTimeout(() => point(null), ms);
}
root.addEventListener("mouseover", (e) => { const el = e.target instanceof Element && e.target.closest(".mv[data-sq]"); if (el) point(el); });
root.addEventListener("mouseout", (e) => { if (e.target instanceof Element && e.target.closest(".mv[data-sq]")) point(null); });

// A phone may drop a page in the background, with a half-written idea on it, or halfway down a guide: the question that's
// open, and how far down each screen was, are kept for this tab.
const OPEN = "maia-coach/question", SCROLLS = "maia-coach/scrolls";
function keepOpen() {
  const kept = app.showing && app.showing.snapshot ? app.showing.snapshot() : null;
  if (shown !== null) scrolls.set(shown, window.scrollY);
  try {
    sessionStorage.setItem(SCROLLS, JSON.stringify([...scrolls]));
    if (kept) sessionStorage.setItem(OPEN, JSON.stringify({ ...kept, hash: location.hash })); else sessionStorage.removeItem(OPEN);
  } catch { /* they aren't kept, then */ }
}
document.addEventListener("visibilitychange", () => { if (app.store && document.visibilityState === "hidden") keepOpen(); });
window.addEventListener("pagehide", () => { if (app.store) keepOpen(); if (app.view && app.view.leave) app.view.leave(); });
// The browser may keep the page itself while they're on another site, and bring it back. Another tab may have saved something
// meanwhile; and the screen was left (above), so set it up again.
window.addEventListener("pageshow", (e) => {
  if (!e.persisted || !app.store) return;
  if (!app.warned && app.store.get(app.store.key)) app.store.load();
  if (on) route();
});
// Another tab answered something: take it over, so this one doesn't write over it.
window.addEventListener("storage", (e) => {
  if (!app.store || e.key !== app.store.key) return;
  app.store.load();
  if (app.view === views[""]) app.view.mount();
});

// ---------- Start ----------

/** Load the course: { show (draw the screen for the address), hide }. It fails if the course can't be loaded. */
export async function start(theApp) {
  host = theApp;
  const sample = new URLSearchParams(location.search).has("fixtures");
  app.course = await Course.open({ ...PLACES, sample });
  app.guides = new Guides(PLACES.knowledge);
  try {
    app.resume = JSON.parse(sessionStorage.getItem(OPEN));
    sessionStorage.removeItem(OPEN);
    for (const [hash, y] of JSON.parse(sessionStorage.getItem(SCROLLS)) || []) scrolls.set(hash, y);
  } catch { /* blocked, or damaged */ }
  app.store = new Store(storage, { sample: app.course.sample, shared: host.settings });
  app.maia = new Maia(host.maia);
  app.analyst = host.stockfish();
  app.stage = new Stage({ board: $("coach-board"), box: $("linebox"), settings: app.settings });
  return { show: route, hide };
}
