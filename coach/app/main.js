// The course: the Learn tab of Maia Offline (see coach/BRIEF.md), with its lessons and the knowledge behind them, and the
// Puzzles tab (puzzles/app/, fetched when it's first wanted), which shares its board, analysis and settings. The app (js/app.js)
// starts it when it's first wanted and shows it whenever the address has a # in it; this module draws the screen for that
// address and passes on clicks and keys. What the page has only one of comes from the app ("the host"): Maia and Stockfish, the
// board's colours and sounds, the tabs, the toast and the confirm dialog.
//
//   #/                    the lessons     (home.js)      #/chapter/<id>   a chapter   (chapter.js)
//   #/lesson/<id>         a lesson        (lesson.js)    #/practice       reviews     (practice.js)
//   #/knowledge           guides, search  (knowledge.js) #/guide/<id>     a guide     (guides.js)
//   #/play          a game against Maia (play.js)       #/analysis       any position on a free board (analysis.js)
//   #/puzzles, #/puzzles/<screen>, #/puzzles/<screen>/<id>    the puzzles' screens (puzzles/app/main.js)
//
// ?fixtures shows the sample lessons in app/fixtures/ (they also show while there's no coach/build/index.json).
import { AnalysisView } from "./analysis.js";
import { ChapterView } from "./chapter.js";
import { Course } from "./course.js";
import { Maia } from "./engine.js";
import { Guides } from "./guide.js";
import { GuideView } from "./guides.js";
import { HomeView } from "./home.js";
import { KnowledgeView } from "./knowledge.js";
import { LessonView } from "./lesson.js";
import { PlayView } from "./play.js";
import { PracticeView, keptSession } from "./practice.js";
import { today } from "./schedule.js";
import { Stage, analyseButton } from "./stage.js";
import { LEVELS, Store } from "./store.js";
import { esc, plural } from "./text.js";

const $ = (id) => document.getElementById(id);
const PLACES = { build: new URL("../build/", import.meta.url), fixtures: new URL("./fixtures/", import.meta.url), knowledge: new URL("../knowledge/", import.meta.url) };

const storage = (() => { try { return window.localStorage; } catch { return null; } })(); // blocked: nothing is kept

/** The tabs that lead here, each with its screens to choose from at the top: [its name, address, words]. (The puzzles' come with them.) */
const HALVES = {
  learn: { label: "Learn", screens: [["lessons", "#/", "Lessons"], ["knowledge", "#/knowledge", "Knowledge"]] },
};

let host = null; // the app around the course: see courseHost in js/app.js
let on = false;  // the course is on show

let scrolls = 0;    // how often the page was told where to scroll to
let moving = false; // it's being scrolled, or glides somewhere (always, once it was, in a browser that doesn't tell when that ends)
window.addEventListener("scroll", () => { moving = true; }, { passive: true });
window.addEventListener("scrollend", () => { moving = false; });

const app = {
  page: $("page"), panel: $("panel"),
  course: null, guides: null, store: null, stage: null,
  maia: null, analyst: null, // the engines: people's moves, and Stockfish
  puzzles: null,       // what the puzzles' screens share, once there are any: their store, the sets, the session (see open in puzzles/app/main.js)
  sessions: new Map(), // lessons as they were left, by id
  practice: null,      // the practice session
  exploring: null,     // the analysis: where it started and what's on its board (see analysis.js)
  tried: new Map(),    // the moves tried there, by the screen they came from
  looked: new Set(),   // questions whose answer they've seen there before giving their own, by key
  resume: null,        // a question that was open when the page was reloaded (see question.js)
  kept: { lessons: {}, practice: null }, // and the lessons and the practice session that were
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
   * The bar at the top. half: a screen that a tab leads to (see HALVES), which has the tabs; the others have a way back (act:
   * the screen's own action for that). steps: [{ mark, open, label }], how far along a lesson or a practice session is; or
   * share (0-1), where that would be too many. search: whether the guides and lessons can be searched from here.
   */
  header({ title = "", sub = "", back = null, act = "", half = "", steps = null, at = 0, share = null, search = half !== "knowledge" }) {
    if (!on) return; // (something finished loading after the app took the page back)
    const up = /^#\//.test(back || "") ? back : "#/"; // (some come from what was stored)
    document.title = `${title} · Maia Offline`;
    app.title = title;
    const tab = half ? Object.keys(HALVES).find((t) => HALVES[t].screens.some(([h]) => h === half)) : "", { label, screens } = HALVES[tab] || { screens: [] };
    host.tabs(tab, (screens.find(([h]) => h === half) || [])[1]);
    $("coach-top").innerHTML = `${half ? `<nav class="halves" aria-label="${label}">${screens.map(([h, to, name]) => `<a href="${to}"${h === half ? ' aria-current="page"' : ""}>${name}</a>`).join("")}</nav>`
      : `<a class="icon" href="${esc(up)}"${act ? ` data-act="${act}"` : ""} aria-label="Back"><svg><use href="#i-prev"/></svg></a><div class="top-title"><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</div>`}
      ${steps ? `<div class="steps" role="list" aria-label="Step ${at + 1} of ${steps.length}">${steps.map((s, i) =>
    `<button type="button" role="listitem" class="step ${s.mark}${i === at ? " at" : ""}" data-act="step" data-i="${i}"${s.open ? "" : " disabled"} title="${esc(s.label)}" aria-label="${esc(s.label)}"${i === at ? ' aria-current="step"' : ""}></button>`).join("")}</div>` : ""}
      ${share === null ? "" : `<div class="steps share" role="img" aria-label="${Math.round(100 * share)}% done"><span class="progress"><i style="width:${100 * share}%"></i></span></div>`}
      <nav class="tools">${!search ? "" : `<a class="icon" href="#/knowledge?find=1" aria-label="Search guides, patterns and lessons" title="Search"><svg><use href="#i-search"/></svg></a>`}
        <button type="button" class="icon" data-act="settings" aria-label="Settings" title="Settings"><svg><use href="#i-gear"/></svg></button></nav>`;
  },

  isShowing(x) { return app.showing === x; },
  /** For a screen that has to wait for something, asked before it waits: () => whether it's still the one to show then. */
  wanted() { const mine = turn; return () => mine === turn; },
  /** What a promise brings, or something else if it takes longer than that many milliseconds. */
  within: (ms, promise, instead) => Promise.race([promise, new Promise((go) => setTimeout(go, ms, instead))]),
  settings: () => app.store.settings,
  save() { if (!app.store.save()) app.warn(); },
  /** Something couldn't be kept: say so, once. */
  warn() { if (!app.warned) { app.warned = true; host.toast("This browser isn't keeping your progress. Save it to a file in Settings.", 6000); } },
  /** A word at the bottom of the screen; a question with yes or no (a promise; "other" for a second thing that can be done); one for a name (a promise of it, or null). */
  toast: (text, ms) => host.toast(text, ms), // (without words: take it away)
  confirm: (text, ok, other) => host.confirm(text, ok, other),
  ask: (title, value, ok) => host.ask(title, value, ok),

  /** The records of questions that are still in the course. */
  dueItems() { return Object.fromEntries(Object.entries(app.store.items).filter(([, e]) => app.course.lessonInfo.has(e.le))); },

  /** Go to a screen (again: even if it's the one on show). */
  go(hash, again = false) { if (location.hash === hash || (again && !hash)) route(); else location.hash = hash; },

  /** Start a game against Maia: { fen, history, side, title, goal, idea, plans, back (the screen to return to; else this one) }. */
  playOut(game) {
    app.store.game = { back: location.hash || "#/", ...game, moves: [], level: app.store.settings.level };
    app.save();
    app.go("#/play");
  },

  /**
   * Open the analysis at the position on the board. What the screen knows beyond that: ask (the question it belongs to, for
   * the lesson's own numbers), answered (then for its words too), hidden ("now": it isn't answered yet; "soon": it's still to
   * come; Stockfish's view waits to be asked for then), cover (what app.looked calls it, if that's not the question's key),
   * question (its snapshot, in case the page is dropped meanwhile).
   */
  analyse({ stage = app.stage, ask = null, answered = false, hidden = "", cover = ask ? ask.key : "", question = null } = {}) {
    if (!stage.scene) return;
    const url = location.hash || "#/", { scene } = stage;
    app.exploring = {
      ...stage.trail, last: scene.place.path ? null : scene.place.last, side: scene.side, flipped: stage.flipped, notes: stage.notes, tried: app.tried.get(url),
      title: app.title, url, ask: ask && { lesson: ask.lesson.id, key: ask.key }, answered, cover, hidden: cover && !app.looked.has(cover) ? hidden : "", question,
      under: url === "#/play" ? app.exploring : null, // (the game may have come from an analysis itself)
    };
    location.hash = "#/analysis";
    history.replaceState({ back: url }, ""); // (the screen before this one is the one to go back to)
  },

  notFound(text, { to = "#/", label = "The lessons" } = {}) {
    app.layout("page");
    app.header({ title: "Not found", back: to });
    app.page.innerHTML = `<section class="center"><h1>${esc(text)}</h1><div class="actions"><a class="btn primary" href="${to}">${label}</a></div></section>`;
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
    if (at < top || at > innerHeight * 0.75) app.glideTo(window.scrollY + at - top - 12);
  },

  /** Glide to a place down the page, or go straight there if they'd rather have less motion. */
  glideTo(y) {
    scrolls++;
    moving = true;
    window.scrollTo({ top: y, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  },

  /** Go straight to a place down the page. If it was moving, the browser adds the last bit of that, so the next frames make sure of it. */
  scrollTo(y) {
    const mine = ++scrolls;
    let frames = moving ? 4 : 0;
    const go = () => {
      if (mine !== scrolls) return;
      window.scrollTo(0, y);
      if (frames--) requestAnimationFrame(go);
    };
    go();
  },
};

// ---------- Moving between screens ----------

const VIEWS = { "": HomeView, chapter: ChapterView, lesson: LessonView, practice: PracticeView, knowledge: KnowledgeView, guide: GuideView, play: PlayView, analysis: AnalysisView };
const MOVED = { browse: "knowledge", explore: "analysis" }; // screens that had another name, for old links
const views = {};
const places = new Map(); // where each screen was, for coming back to it: { y, scene, ply, flipped } (how far down, and its board)
let turn = 0, shown = null;

let puzzles = null; // the puzzles' part of the app (puzzles/app/main.js), once it's here
/** Fetch it, the first time it's wanted. (The lessons get on without it.) */
async function loadPuzzles() {
  const part = await host.part(() => import("../../puzzles/app/main.js"));
  if (!puzzles) {
    puzzles = part;
    app.puzzles = part.open(storage);
    HALVES.puzzles = part.HALVES;
    Object.assign(VIEWS, part.VIEWS); // (these have two words to their name: "puzzles/set")
  }
}

/** Remember where the screen on show is: how far down, and at which move its board. */
function notePlace() {
  if (shown === null) return;
  const { stage } = app, board = document.body.dataset.layout === "desk" && stage.scene ? { scene: stage.scene.id, ply: stage.ply, flipped: stage.flipped } : {};
  places.set(shown, { y: window.scrollY, ...board });
}

/** The same, on the way to another screen; until that one is there, nothing is on show. */
function keepPlace() {
  notePlace();
  shown = null;
}

/** Draw the screen for the address. (The app calls this too, when the address changes: as `show`.) */
async function route() {
  const mine = ++turn;
  on = true;
  keepPlace();
  const [path, search = ""] = location.hash.replace(/^#\/?/, "").split("?");
  const words = path.split("/"), [first] = words, long = first === "puzzles" && words.length > 1 ? 2 : 1;
  const name = long > 1 ? words.slice(0, long).join("/") : MOVED[first] || first, id = words[long] || "";
  if (app.view && app.view.leave) app.view.leave();
  app.showing = null;
  if (app.stage) app.stage.flipped = false;
  const was = places.get(location.hash) || { y: 0 };
  let fresh = false; // a screen that starts anew says so, and begins at the top; or it says how far down to begin
  const slow = setTimeout(() => { if (mine === turn && !app.showing) { app.layout("page"); app.page.innerHTML = `<p class="center muted">Loading…</p>`; } }, 400);
  try {
    if (first === "puzzles" && !puzzles) { app.view = null; await loadPuzzles(); if (mine !== turn) return; }
    const View = VIEWS[name];
    if (!View) { location.replace(first === "puzzles" ? "#/puzzles" : "#/"); return; } // (in the history too, or Back would lead here again)
    app.view = (views[name] ||= new View(app));
    let key = id;
    try { key = decodeURIComponent(id); } catch { /* as it is */ }
    fresh = await app.view.mount({ id: key, ...Object.fromEntries(new URLSearchParams(search)) });
  } catch (err) {
    if (mine !== turn) return;
    console.warn(err);
    const [to, label] = first === "puzzles" ? ["#/puzzles", "The puzzles"] : ["#/", "The lessons"];
    app.layout("page");
    app.header({ title: "Couldn't load this", back: to });
    app.page.innerHTML = `<section class="center"><h1>Couldn't load this</h1><p class="muted">${esc(err.message)}</p>
      <div class="actions"><button type="button" class="primary" data-act="reload">Try again</button><a class="btn" href="${to}">${label}</a></div></section>`;
  } finally {
    clearTimeout(slow);
  }
  if (mine !== turn) return;
  shown = location.hash;
  // A list, or an answer you left to analyse it or to play it out, is where it was, and so is its board. (After a reload
  // everything starts anew, but this may be the same step.)
  const { stage } = app, same = !!was.scene && document.body.dataset.layout === "desk" && !!stage.scene && stage.scene.id === was.scene;
  if (was.reloaded && same) fresh = false;
  if (!fresh && same && (was.ply !== stage.ply || was.flipped)) {
    stage.flipped = !!was.flipped;
    stage.show(stage.scene, { ply: was.ply });
  }
  app.scrollTo(typeof fresh === "number" ? fresh : fresh ? 0 : was.y);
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
  $("puzzles-note").textContent = "";
  withPuzzles(() => { $("puzzles-note").textContent = puzzles.progressWords(app.puzzles); }, "They couldn't be loaded. Are you online?");
  $("progress-note").textContent = n || done ? `${plural(done, "lesson")} done, ${plural(n, "question")} answered. It's kept in this browser only.` : "Nothing yet. It will be kept in this browser only.";
  const built = app.course.index.built;
  $("built").textContent = app.course.sample ? "Showing the sample lessons." : built ? `Course built ${/^\d{4}-\d\d-\d\d/.test(built) ? built.slice(0, 16).replace("T", " ") : built}.` : "";
  $("coach-settings").showModal();
}

$("coach-settings").addEventListener("change", (e) => {
  if (e.target.type === "file") return;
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

/** Do something with the puzzles' part, from the settings: it may not be here yet, or not to be had (sorry: what the settings say then). */
const withPuzzles = (fn, sorry) => loadPuzzles().then(fn, (err) => { console.warn(err); if (sorry) $("puzzles-note").textContent = sorry; });

$("puzzles-file").addEventListener("change", () => {
  const [file] = $("puzzles-file").files;
  $("puzzles-file").value = "";
  if (file) withPuzzles(async () => {
    if (!(await puzzles.loadProgress(app, await file.text().catch(() => "")))) return;
    $("coach-settings").close();
    if (location.hash === "#/puzzles/solve" && !app.puzzles.session) app.go("#/puzzles"); else route(); // (in the place of what was here, that puzzle too)
  });
});

async function forgetPuzzles() {
  if (!(await puzzles.forgetProgress(app))) return;
  $("coach-settings").close();
  if (location.hash.startsWith("#/puzzles")) app.go("#/puzzles");
}

async function forget() {
  if (!(await host.confirm("Forget every answer and every finished lesson? You could save them to a file first.", "Forget it all"))) return;
  app.store.clearProgress();
  app.sessions.clear();
  app.practice = null;
  app.kept = { lessons: {}, practice: null };
  $("coach-settings").close();
  app.go("#/");
}

// ---------- Clicks and keys ----------

const OWN = {
  settings: openSettings, export: exportProgress, import: () => $("import-file").click(), forget, reload: route,
  "puzzles-export": () => withPuzzles(() => puzzles.saveProgress(app)), "puzzles-import": () => $("puzzles-file").click(), "puzzles-forget": () => withPuzzles(forgetPuzzles),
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
  if (!on || !view || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return; // (the name dialog closes with the same Enter)
  const target = e.target instanceof Element ? e.target : document.body;
  if (e.key === "Enter" && target.closest("button, a, summary")) return; // it presses that
  if (view.key && view.key(e)) { e.preventDefault(); return; }
  if (target.closest("textarea, select, input:not([type=checkbox])") || document.body.dataset.layout !== "desk") return;
  if (e.key === "ArrowLeft") app.stage.step(-1);
  else if (e.key === "ArrowRight") app.stage.step(1);
  else if (e.key === "Home" && app.stage.scene && app.stage.scene.line.length) app.stage.start();
  else if (e.key === "End" && app.stage.scene && app.stage.scene.line.length) app.stage.go(Infinity);
  else if (e.key === "f") app.stage.flip();
  else if (e.key === "e") { const b = $("desk").querySelector('[data-act="analyse"]'); if (b) b.click(); }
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
// open (or that's being analysed), where each screen was, and how far the lessons and the practice session are, are kept for
// this tab.
const OPEN = "maia-coach/question", SCROLLS = "maia-coach/scrolls", SESSIONS = "maia-coach/sessions";
function keepOpen() {
  const kept = app.showing && app.showing.snapshot ? app.showing.snapshot() : null, { practice } = app;
  notePlace();
  try {
    sessionStorage.setItem(SCROLLS, JSON.stringify([...places]));
    sessionStorage.setItem(SESSIONS, JSON.stringify({
      day: today(), lessons: { ...app.kept.lessons, ...Object.fromEntries([...app.sessions].map(([id, { at, far, picture }]) => [id, { at, far, picture }])) },
      practice: practice && !practice.over ? keptSession(practice) : app.kept.practice,
    }));
    if (kept) sessionStorage.setItem(OPEN, JSON.stringify({ hash: location.hash, ...kept })); else sessionStorage.removeItem(OPEN);
  } catch { /* they aren't kept, then */ }
}
document.addEventListener("visibilitychange", () => { if (app.store && document.visibilityState === "hidden") keepOpen(); });
window.addEventListener("pagehide", () => { if (app.store) keepOpen(); if (app.view && app.view.leave) app.view.leave(); });
// The browser may keep the page itself while they're on another site, and bring it back. Another tab may have saved something
// meanwhile; and the screen was left (above), so set it up again.
window.addEventListener("pageshow", (e) => {
  if (!e.persisted || !app.store) return;
  if (!app.warned && app.store.get(app.store.key)) app.store.load();
  if (app.puzzles) puzzles.reread(app.puzzles);
  if (on) route();
});
// Another tab answered something: take it over, so this one doesn't write over it.
window.addEventListener("storage", (e) => {
  if (!app.store) return;
  if (e.key === app.store.key) {
    app.store.load();
    if (app.view === views[""]) app.view.mount();
  } else if (app.puzzles && e.key === app.puzzles.store.key) {
    const { session } = app.puzzles, overtaken = puzzles.reread(app.puzzles);
    if (app.view === views.puzzles) app.view.mount();
    else if (overtaken && app.view && app.view.session === session) route(); // (it's on the board here too: on from where the other tab is)
  }
});

// ---------- Start ----------

/** Load the course: { show (draw the screen for the address), hide }. It fails if the course can't be loaded. */
export async function start(theApp) {
  host = theApp;
  if (location.hash.startsWith("#/puzzles")) loadPuzzles().catch(() => {}); // (wanted right away: they needn't wait for the course. If it fails, route sees to that)
  const sample = new URLSearchParams(location.search).has("fixtures");
  app.course = await Course.open({ ...PLACES, sample });
  app.guides = new Guides(PLACES.knowledge);
  try {
    app.resume = JSON.parse(sessionStorage.getItem(OPEN));
    sessionStorage.removeItem(OPEN);
    for (const [hash, was] of JSON.parse(sessionStorage.getItem(SCROLLS)) || []) places.set(hash, typeof was === "number" ? { y: was } : { ...was, reloaded: true }); // (it used to be only that)
    const sessions = JSON.parse(sessionStorage.getItem(SESSIONS));
    if (sessions && sessions.day === today()) app.kept = { lessons: sessions.lessons || {}, practice: sessions.practice || null };
  } catch { /* blocked, or damaged */ }
  app.store = new Store(storage, { sample: app.course.sample, shared: host.settings });
  app.maia = new Maia(host.maia);
  app.analyst = host.stockfish();
  app.stage = new Stage({ board: $("coach-board"), box: $("linebox"), settings: app.settings, corner: analyseButton() });
  return { show: route, hide };
}
