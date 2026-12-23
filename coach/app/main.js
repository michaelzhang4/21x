// The coach: a course of interactive lessons on top of Maia Offline (see coach/BRIEF.md). This module starts it: it
// loads the course, moves between screens (each has an address after the #), and passes on clicks and keys.
//
//   #/                    home            (home.js)      #/chapter/<id>   a chapter   (chapter.js)
//   #/lesson/<id>         a lesson        (lesson.js)    #/practice       reviews     (practice.js)
//   #/browse              search          (home.js)      #/play, #/explore            (play.js, explore.js)
//
// ?fixtures shows the sample lessons in app/fixtures/ (they also show while there's no coach/build/index.json).
import { ChapterView } from "./chapter.js";
import { Course } from "./course.js";
import { Analyst, Maia } from "./engine.js";
import { ExploreView } from "./explore.js";
import { BrowseView, HomeView } from "./home.js";
import { LessonView } from "./lesson.js";
import { PlayView } from "./play.js";
import { PracticeView } from "./practice.js";
import { today } from "./schedule.js";
import { Stage } from "./stage.js";
import { LEVELS, Store } from "./store.js";
import { esc, plural } from "./text.js";

const $ = (id) => document.getElementById(id);
const PLACES = { build: new URL("../build/", import.meta.url), fixtures: new URL("./fixtures/", import.meta.url) };

const storage = (() => { try { return window.localStorage; } catch { return null; } })(); // blocked: nothing is kept

const app = {
  page: $("page"), panel: $("panel"),
  course: null, store: null,
  maia: new Maia(), analyst: new Analyst(),
  sessions: new Map(), // lessons as they were left, by id
  practice: null,      // the practice session
  exploring: null,     // what the Explore board starts from
  resume: null,        // a question that was open when the page was reloaded (see question.js)
  view: null,          // the screen
  showing: null,       // what's being shown on it: the view itself, or a question

  /** "page": a screen without a board; "desk": one with. */
  layout(kind) {
    if (kind === "page") document.body.dataset.phase = "";
    document.body.dataset.layout = kind;
    $("page").hidden = kind !== "page";
    $("desk").hidden = kind !== "desk";
  },

  /** The bar at the top. steps: [{ mark, open, label }], how far along a lesson or a practice session is. */
  header({ title = "", sub = "", back = null, home = false, steps = null, at = 0 }) {
    document.title = title ? `${title} · Coach` : "Coach";
    $("top").innerHTML = `${home ? `<span class="brand"><span class="piece bn" aria-hidden="true"></span>Coach</span>`
      : `<a class="icon" id="back" href="${esc(back || "#/")}" aria-label="Back"><svg><use href="#i-prev"/></svg></a><div class="top-title"><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</div>`}
      ${steps ? `<div class="steps" role="list" aria-label="Step ${at + 1} of ${steps.length}">${steps.map((s, i) =>
    `<button type="button" role="listitem" class="step ${s.mark}${i === at ? " at" : ""}" data-act="step" data-i="${i}"${s.open ? "" : " disabled"} title="${esc(s.label)}" aria-label="${esc(s.label)}"${i === at ? ' aria-current="step"' : ""}></button>`).join("")}</div>` : ""}
      <nav><a class="icon" href="#/browse" aria-label="Search patterns and lessons" title="Search"><svg><use href="#i-search"/></svg></a>
        <button type="button" class="icon" data-act="settings" aria-label="Settings" title="Settings"><svg><use href="#i-gear"/></svg></button></nav>`;
  },

  isShowing(x) { return app.showing === x; },
  settings: () => app.store.settings,
  save() { if (!app.store.save() && !app.warned) { app.warned = true; toast("This browser isn't keeping your progress. Save it to a file in Settings.", 6000); } },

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
    app.page.innerHTML = `<section class="center"><h1>${esc(text)}</h1><div class="actions"><a class="btn primary" href="#/">Home</a></div></section>`;
  },

  /** How much of the top of the window the board and its line cover, for scrolling to things. */
  coveredTop() {
    const box = $("linebox"), board = document.querySelector(".desk-board");
    const bars = [$("top")];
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

const VIEWS = { "": HomeView, chapter: ChapterView, lesson: LessonView, practice: PracticeView, browse: BrowseView, play: PlayView, explore: ExploreView };
const views = {};
const scrolls = new Map(); // where each screen was scrolled to, for coming back to it
let turn = 0, shown = null;

async function route() {
  const mine = ++turn;
  if (shown !== null) scrolls.set(shown, window.scrollY);
  const [path, search = ""] = location.hash.replace(/^#\/?/, "").split("?");
  const [name, id = ""] = path.split("/");
  if (app.view && app.view.leave) app.view.leave();
  app.showing = null;
  if (app.stage) app.stage.flipped = false;
  const View = VIEWS[name];
  if (!View) { app.go("#/"); return; }
  const view = (views[name] ||= new View(app));
  app.view = view;
  const back = scrolls.get(location.hash) || 0;
  let fresh = false; // a screen that starts anew says so, and begins at the top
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
      <div class="actions"><button type="button" class="primary" data-act="reload">Try again</button><a class="btn" href="#/">Home</a></div></section>`;
  } finally {
    clearTimeout(slow);
  }
  if (mine !== turn) return;
  shown = location.hash;
  // A list, or an answer you left to play it out, is where it was.
  window.scrollTo(0, fresh ? 0 : back);
}

// ---------- Settings, progress files, dialogs ----------

const field = (name) => $("settings").querySelector("form").elements.namedItem(name);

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
  $("settings").showModal();
}

$("settings").addEventListener("change", (e) => {
  if (e.target.id === "import-file") return;
  const s = app.store.settings;
  s.theme = field("theme").value;
  s.dots = field("dots").checked;
  if (s.full !== field("full").checked) {
    s.full = field("full").checked;
    if (app.showing && app.showing.openAll) app.showing.openAll(s.full); // the answer behind the settings too
  }
  s.sound = field("sound").checked;
  s.level = Number(field("level").value);
  s.style = field("style").value;
  document.body.dataset.theme = s.theme;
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
  toast("Saved to your downloads");
}

$("import-file").addEventListener("change", async () => {
  const file = $("import-file").files[0];
  $("import-file").value = "";
  if (!file) return;
  const data = Store.readExport(await file.text().catch(() => ""));
  if (!data) { toast("That file isn't coach progress."); return; }
  const n = Object.keys(data.items).length, l = Object.values(data.lessons).filter((x) => x.done).length;
  if (!(await confirm(`Add this file's progress (${plural(l, "lesson")} done, ${plural(n, "question")} answered)? Where both have a question, the more recent answer stays.`, "Add it"))) return;
  app.store.merge(data);
  $("settings").close();
  toast("Progress added");
  route();
});

async function forget() {
  if (!(await confirm("Forget every answer and every finished lesson? You could save them to a file first.", "Forget it all"))) return;
  app.store.clearProgress();
  app.sessions.clear();
  app.practice = null;
  $("settings").close();
  location.hash = "#/";
  route();
}

function confirm(text, ok = "OK") {
  const d = $("confirm");
  $("confirm-text").textContent = text;
  $("confirm-ok").textContent = ok;
  d.returnValue = "";
  d.showModal();
  return new Promise((resolve) => d.addEventListener("close", () => resolve(d.returnValue === "ok"), { once: true }));
}

let toastTimer = 0;
function toast(text, ms = 2800) {
  $("toast").textContent = text;
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $("toast").hidden = true; }, ms);
}

// ---------- Clicks and keys ----------

const OWN = {
  settings: openSettings, export: exportProgress, import: () => $("import-file").click(), forget, reload: route,
};

document.addEventListener("click", (e) => {
  const target = e.target instanceof Element ? e.target : null;
  if (!target || !app.view) return;
  // After a click with the mouse, Enter should mean "go on" again, not what was clicked. (First: a dialog gives the focus back.)
  if (e.detail > 0) { const b = target.closest("button, a, summary"); if (b) b.blur(); }
  const move = target.closest(".mv[data-sq]");
  if (move) point(move, 1400);
  const el = target.closest("[data-act]");
  if (el) {
    const name = el.dataset.act;
    if (OWN[name]) { e.preventDefault(); OWN[name](); } else if (app.view.act && app.view.act(name, el)) e.preventDefault();
  } else if (!target.closest("a, button, input, textarea, select, label, summary, dialog, .board, .linebox") && app.view.tap && !String(getSelection())) {
    app.view.tap(target);
  }
});
document.addEventListener("toggle", (e) => { if (e.target.dataset && e.target.dataset.fold && app.showing && app.showing.toggled) app.showing.toggled(e.target); }, true); // it doesn't bubble
document.addEventListener("input", (e) => { if (app.view && app.view.input && !e.target.closest("dialog")) app.view.input(e.target); });
document.addEventListener("change", (e) => { if (app.view && app.view.change && !e.target.closest("dialog")) app.view.change(e.target); });

document.addEventListener("keydown", (e) => {
  if (!app.view || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
  const target = e.target instanceof Element ? e.target : document.body;
  if (e.key === "Enter" && target.closest("button, a, summary")) return; // it presses that
  if (app.view.key && app.view.key(e)) { e.preventDefault(); return; }
  if (target.closest("textarea, select, input:not([type=checkbox])") || document.body.dataset.layout !== "desk") return;
  if (e.key === "ArrowLeft") app.stage.step(-1);
  else if (e.key === "ArrowRight") app.stage.step(1);
  else if (e.key === "Home" && app.stage.scene && app.stage.scene.line.length) app.stage.go(0);
  else if (e.key === "End" && app.stage.scene && app.stage.scene.line.length) app.stage.go(Infinity);
  else if (e.key === "f") app.stage.flip();
  else return;
  e.preventDefault();
});

// A square or move named in the text, shown on the board while the mouse is on it (or for a moment after a tap).
let pointTimer = 0;
function point(el, ms = 0) {
  if (document.body.dataset.layout !== "desk") return;
  clearTimeout(pointTimer);
  const files = "abcdefgh";
  app.stage.board.point(el ? el.dataset.sq.split(" ").map((s) => (Number(s[1]) - 1) * 8 + files.indexOf(s[0])) : []);
  if (el && ms) pointTimer = setTimeout(() => app.stage.board.point([]), ms);
}
document.addEventListener("mouseover", (e) => { const el = e.target instanceof Element && e.target.closest(".mv[data-sq]"); if (el) point(el); });
document.addEventListener("mouseout", (e) => { if (e.target instanceof Element && e.target.closest(".mv[data-sq]")) point(null); });

window.addEventListener("hashchange", route);
// A phone may drop a page in the background, with a half-written idea on it: the question that's open is kept for this tab.
const OPEN = "maia-coach/question";
function keepOpen() {
  const kept = app.showing && app.showing.snapshot ? app.showing.snapshot() : null;
  try { if (kept) sessionStorage.setItem(OPEN, JSON.stringify({ ...kept, hash: location.hash })); else sessionStorage.removeItem(OPEN); } catch { /* it isn't kept, then */ }
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") keepOpen(); });
window.addEventListener("pagehide", () => { keepOpen(); if (app.view && app.view.leave) app.view.leave(); });
// Another tab answered something: take it over, so this one doesn't write over it.
window.addEventListener("storage", (e) => {
  if (!app.store || e.key !== app.store.key) return;
  app.store.load();
  if (app.view === views[""]) app.view.mount();
});

// ---------- Start ----------

(async () => {
  try {
    sessionStorage.removeItem("maia-coach/reloads"); // everything has arrived (see index.html)
    app.resume = JSON.parse(sessionStorage.getItem(OPEN));
    sessionStorage.removeItem(OPEN);
  } catch { /* blocked, or damaged */ }
  const sample = new URLSearchParams(location.search).has("fixtures");
  try {
    app.course = await Course.open({ ...PLACES, sample });
  } catch (err) {
    app.page.innerHTML = `<section class="center"><h1>The course couldn't be loaded</h1><p class="muted">${esc(err.message)}. Is the server still running (<code>npm run serve</code> in the repository's folder)?</p>
      <div class="actions"><button type="button" class="primary" id="again">Try again</button></div></section>`;
    $("again").onclick = () => location.reload();
    return;
  }
  app.store = new Store(storage, { sample: app.course.sample });
  document.body.dataset.theme = app.store.settings.theme;
  app.stage = new Stage({ board: $("board"), box: $("linebox"), settings: app.settings });
  await route();
})();

