// Maia Offline: screens, game flow, settings and saving. The chess rules are in rules.js, the
// board in board.js, Maia runs in engine-worker.js, the opening library is read in library.js and
// Stockfish analyses games in analysis.js.
//
// The page has two halves, with one row of tabs: this app (Play, Openings) and the chess course (Learn, and the Puzzles),
// which lives in coach/app/ and puzzles/app/ and shares the engines, the settings, dialogs and tabs from here (see "The
// course" below). An address with a # is one of the course's screens; without one the app is on show.
//
// A game is played in one of four modes: "play" (against Maia), or with a game from the opening
// library, "train" (the app plays the game's moves for the other side and an arrow shows yours;
// other moves aren't accepted), "test" (you play from memory; the other side keeps to the game
// until you leave it, then Maia plays on) and "on" (from the end of a line that stops before the
// game is over, against Maia; it isn't counted in your record).
import {
  BLACK, WHITE, PAWN, KNIGHT, BISHOP, ROOK, QUEEN, CAPTURE, CASTLE, PROMOTION,
  Position, gameResult, moveToUci, parseSquare, toPgn,
} from "./rules.js";
import { BoardView, pieceClass } from "./board.js";
import { LEVELS, MODEL_BYTES } from "./config.js";
import { keepMaia } from "./kept.js";
import {
  LIBRARY_URL, LIBRARY_ELO, ATTACK_URL, readLibrary, readAttack, choicesAt, branchFrom, parentBranch, formatLine,
  bookAnalysis, recordTest, recordTraining, isLearned, isDue, nextNew, dueGames, today, addDays, allGames, partOf,
  openingOf, notesOn, signed, realWords, searchGames, lineEnd, moveWords, positionIndex, studyMoves, backupOf, readBackup, restoreInto,
} from "./library.js";
import { Stockfish, toWhite, formatScore, judge, GLYPHS, stored, store as keepAnalysis } from "./analysis.js";

const $ = (id) => document.getElementById(id);
const STORE_KEY = "maia-offline/v1";
const DEFAULT_SETTINGS = {
  level: 1200, color: "random", style: "human", dots: true, sound: true, theme: "wood",
  trainSide: "b", trainLevel: 2500,
  trainSet: "library", attackSide: "w", // the part of the Openings tab on show, and your colour in the attacking openings
};

// ---------- Saved state ----------

/** The saved text as { settings, stats, ... }, with whatever is missing filled in; null if it's nothing of the kind. */
function readStore(text) {
  let s = null;
  try { s = JSON.parse(text); } catch { /* damaged */ }
  if (!s || typeof s !== "object") return null;
  const settings = { ...DEFAULT_SETTINGS, ...s.settings };
  if (!LEVELS.includes(settings.level)) settings.level = DEFAULT_SETTINGS.level;
  if (!LEVELS.includes(settings.trainLevel)) settings.trainLevel = DEFAULT_SETTINGS.trainLevel;
  if (!["w", "b"].includes(settings.trainSide)) settings.trainSide = DEFAULT_SETTINGS.trainSide;
  if (!["library", "attack"].includes(settings.trainSet)) settings.trainSet = DEFAULT_SETTINGS.trainSet;
  if (!["w", "b"].includes(settings.attackSide)) settings.attackSide = DEFAULT_SETTINGS.attackSide;
  return {
    settings, stats: s.stats || {}, game: s.game || null,
    progress: s.progress || {}, // the trainer: "b:g012" -> { trained, tests, passed, streak, due, ... } ("w:a1b2c3d4" in the attacking openings)
    lines: s.lines || {},       // your names and changes, and your own games (see allGames in library.js)
    sandbox: s.sandbox || [],   // the moves on the sandbox's board
  };
}
const savedText = () => { try { return localStorage.getItem(STORE_KEY); } catch { return null; } }; // null: nothing yet, or blocked
let kept = savedText(); // what's saved, as far as this tab knows; undefined: it couldn't save its own
const store = readStore(kept) || readStore("{}");
const settings = store.settings;
function save() {
  const text = JSON.stringify(store);
  try { localStorage.setItem(STORE_KEY, text); kept = text; } catch { kept = undefined; /* private mode or full */ }
}

/**
 * Another tab has saved something (one may have the lessons open, and another a game): take it over, because the next
 * save here writes everything, and would undo it.
 */
function catchUp() {
  const text = savedText();
  if (text === kept || kept === undefined) return;
  const now = readStore(text);
  if (!now) return;
  kept = text;
  const playedOn = !!now.game && JSON.stringify(now.game) !== JSON.stringify(store.game);
  Object.assign(settings, now.settings);
  Object.assign(store, now, { settings, game: playedOn ? now.game : store.game });
  applySettings();
  invalidateStudies();
  if (playedOn) { cancelThinking(); rebuild(); }
  if (!inCourse()) redraw();
}
window.addEventListener("storage", catchUp);
window.addEventListener("pageshow", catchUp); // (a page that was put away doesn't hear of it)
document.addEventListener("visibilitychange", catchUp);

// ---------- Game state (positions and SAN are rebuilt from the saved moves) ----------

let positions = [Position.start()];
let sans = [];
let viewPly = null; // null: following the game; else the position number being looked at
let flipped = false;
let thinking = false;
let pending = null; // { id, asked, minDelay } for the move the opponent is working on
let requestSeq = 0;
let botTimer = 0;
let resultHidden = false;

const game = () => store.game;
const live = () => positions[positions.length - 1];
const playerColor = () => (game().color === "w" ? WHITE : BLACK);
const mode = () => (game() && game().mode) || "play";
const training = () => mode() === "train" || mode() === "test";
const onBook = () => training() && !game().offBook;
/** The part of the trainer that the game on the board is from (see "Opening library" below). */
const gamePart = (g = game()) => (g && g.lineKey ? partOf(g.lineKey, store.lines) : "");
/** The library game's next move while the player is still on its line, else null. */
function bookMove() {
  const g = game();
  if (!g || !g.line || g.offBook) return null;
  return g.moves.length < g.line.length ? g.line[g.moves.length] : null;
}
const botName = () => `Maia ${game().level}`;
/** A training game's name (games saved before names existed only have their number). */
const lineTitle = (g = game()) => g.lineName || (g.lineNo ? `Game #${g.lineNo}` : "Your game");
/** Who the player is up against: while on its line the library game (or whoever an attacking line is made for), else Maia. */
const opponentName = () => (!onBook() ? botName() : gamePart() ? "A player of 2200 to 2500" : lineTitle());
const playerToMove = () => !!game() && !game().result && live().turn === playerColor();

function rebuild() {
  positions = [Position.start()];
  sans = [];
  const moves = game() ? game().moves : [];
  for (let i = 0; i < moves.length; i++) {
    const pos = live();
    const m = pos.moveFromUci(moves[i]);
    if (!m) { moves.length = i; break; } // a damaged save: keep the legal part
    sans.push(pos.san(m));
    positions.push(pos.play(m));
  }
  viewPly = null;
}

// ---------- Maia ----------

// One Maia for the whole page, the course included. It loads when something needs it: at once in the app, in the course
// when you play or ask what people would play. status: off | loading | downloading | ready | error
const engine = { status: "off", loaded: 0, total: MODEL_BYTES, cached: false, error: "", model: "", threads: 1 };
const maiaListeners = new Set(); // the course hears what Maia says too
let worker = null, helpers = [];

function startWorker() {
  if (worker) worker.terminate();
  for (const h of helpers) h.terminate();
  helpers = [];
  worker = new Worker(new URL("./engine-worker.js", import.meta.url), { type: "module" });
  const pass = (m) => { for (const hear of maiaListeners) hear(m); };
  worker.onmessage = (e) => { hearMaia(e.data); pass(e.data); };
  worker.onerror = (e) => {
    engine.status = "error";
    engine.error = e.message || "The engine stopped";
    engine.stopped = true; // the next try needs a new one
    if (pending && pending.asked) { // for its move in a game (a library game's own moves come without it)
      cancelThinking();
      toast("Maia stopped.", { label: "Try again", fn: maybeBotMove });
    }
    for (const resolve of maiaWaiters.values()) resolve(null);
    maiaWaiters.clear();
    renderMaia();
    pass({ type: "error", message: engine.error });
  };
}

// Helper threads, so Maia thinks on several cores: each holds a slice of the network and is
// wired straight to the engine worker (see js/parts.js). Up to 3, if the device has the cores.
function startHelpers() {
  const ports = [];
  const count = Math.max(0, Math.min(3, (navigator.hardwareConcurrency || 2) - 1));
  for (let i = 0; i < count; i++) {
    try {
      const helper = new Worker(new URL("./part-worker.js", import.meta.url), { type: "module" });
      const channel = new MessageChannel();
      helper.postMessage({ type: "port", port: channel.port1 }, [channel.port1]);
      helpers.push(helper);
      ports.push(channel.port2);
    } catch {
      break; // the engine manages with fewer
    }
  }
  return ports;
}

/** Load Maia, if it isn't loaded or loading; after a failure it's tried again. */
function loadMaia() {
  if (engine.status !== "off" && engine.status !== "error") return;
  let ports = [];
  if (!worker || engine.stopped) {
    engine.stopped = false;
    startWorker();
    ports = startHelpers();
  }
  engine.status = "loading";
  worker.postMessage({ type: "load", ports }, ports);
  renderEngineStatus();
}

// Moves asked for by the editor, by request id: resolve to the reply ({ uci, moves }) or null.
const maiaWaiters = new Map();
let maiaChain = Promise.resolve();

/** Maia's most likely moves after `moves` (one request at a time, so none is dropped). */
function askMaia(moves, elo = LIBRARY_ELO) {
  const ask = async () => {
    await onShow; // (the course has the engines to itself meanwhile)
    loadMaia();
    return new Promise((resolve) => {
      const id = ++requestSeq;
      maiaWaiters.set(id, resolve);
      worker.postMessage({ type: "move", id, moves: moves.slice(), elo, style: "top" });
    });
  };
  const p = maiaChain.then(ask, ask);
  maiaChain = p.catch(() => {});
  return p;
}

function hearMaia(m) {
  if (m.id !== undefined && maiaWaiters.has(m.id)) {
    const resolve = maiaWaiters.get(m.id);
    maiaWaiters.delete(m.id);
    if (m.type === "error") toast(`Maia couldn't move: ${m.message}`);
    resolve(m.type === "move" ? m : null);
    return;
  }
  if (m.type === "skipped") {
    // A move asked for in a game, overtaken by another request: ask again when the game is back.
    if (pending && m.id === pending.id) { pending = null; thinking = false; }
    return;
  }
  if (m.type === "progress") {
    engine.status = "downloading";
    engine.loaded = m.loaded;
    engine.total = m.total || MODEL_BYTES;
  } else if (m.type === "ready") {
    engine.status = "ready";
    engine.cached = m.cached;
    engine.model = m.model;
    engine.threads = m.threads;
    if (!m.cached && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    keepMaia(engine, loadMaia);
  } else if (m.type === "error") {
    if (m.id !== undefined) {
      if (pending && m.id === pending.id) {
        pending = null;
        thinking = false;
        toast(`Maia couldn't move: ${m.message}`, { label: "Try again", fn: maybeBotMove });
      }
    } else {
      engine.status = "error";
      engine.error = m.message;
    }
  } else if (m.type === "move") {
    onBotMove(m);
  }
  renderMaia();
  if (m.type === "ready" && !$("editor").hidden) edLookup(); // what it was asked for while it couldn't be loaded
}

/** What Maia is doing, wherever the app shows it. */
function renderMaia() {
  renderEngineStatus();
  if (!$("game").hidden) renderPlayers();
  if (ed && !$("editor").hidden) renderEdChips();
}

/** The opponent's turn: the library game's move while on its line, else Maia's. */
function maybeBotMove() {
  const g = game();
  if (!g || g.result || playerToMove() || thinking) return;
  thinking = true;
  if (onBook()) {
    const uci = bookMove();
    if (!uci) { thinking = false; return; }
    const id = ++requestSeq;
    pending = { id };
    botTimer = setTimeout(() => {
      if (!pending || pending.id !== id) return;
      pending = null;
      thinking = false;
      const move = live().moveFromUci(uci);
      if (move) playMove(move, true);
      else render();
    }, g.mode === "train" ? 450 : 300);
  } else {
    // A short pause so replies don't land instantly; the network itself takes a fraction of a second.
    loadMaia();
    pending = { id: ++requestSeq, asked: performance.now(), minDelay: 350 + Math.random() * 650 };
    worker.postMessage({ type: "move", id: pending.id, moves: g.moves.slice(), elo: g.level, style: settings.style });
  }
  renderPlayers();
}

function onBotMove(m) {
  if (!pending || m.id !== pending.id) return; // from before a takeback or a new game
  const wait = Math.max(0, pending.minDelay - (performance.now() - pending.asked));
  const id = m.id;
  botTimer = setTimeout(() => {
    if (!pending || pending.id !== id) return;
    pending = null;
    thinking = false;
    const move = live().moveFromUci(m.uci);
    if (move) playMove(move, true);
    else render();
  }, wait);
}

function cancelThinking() {
  clearTimeout(botTimer);
  pending = null;
  thinking = false;
}

// ---------- Playing ----------

function startGame(level, colorChoice) {
  cancelThinking();
  const color = colorChoice === "random" ? (Math.random() < 0.5 ? "w" : "b") : colorChoice;
  store.game = { mode: "play", level, color, moves: [], result: null, recorded: false, started: new Date().toISOString() };
  flipped = false;
  resultHidden = false;
  rebuild();
  save();
  showGame();
  maybeBotMove();
}

/** Train or test a game: entry is one of games() (or the same shape). */
function startLine(entry, kind, side = sideOf(entry.part)) {
  cancelThinking();
  store.game = {
    mode: kind, level: settings.trainLevel, color: side, moves: [], line: entry.moves.slice(),
    lineNo: entry.no, lineName: entry.name || (entry.no ? `Game #${entry.no}` : "Your game"), lineKey: `${side}:${entry.key}`,
    offBook: null, // { ply, played, expected } while the game has left the line (test)
    slip: null,    // the first time it did (it stays, even after a take back): the test isn't passed
    slips: 0,      // wrong tries (train)
    result: null, recorded: false, started: new Date().toISOString(),
  };
  flipped = false;
  resultHidden = false;
  rebuild();
  save();
  showGame();
  maybeBotMove();
}

/** The same library game again, in either mode. */
function restartLine(kind) {
  const g = game();
  const [side, key] = g.lineKey.split(":");
  const entry = gameByKey(key, gamePart(g)) || { moves: g.line, no: g.lineNo, name: g.lineName, key };
  startLine(entry, kind, side);
}

/** The line is over, but the game isn't: play it on against Maia. */
function playOn() {
  const g = game(), from = g.from || g.line;
  cancelThinking();
  store.game = {
    mode: "on", level: settings.trainLevel, color: g.color, moves: from.slice(), from, lineNo: g.lineNo, lineName: g.lineName, lineKey: g.lineKey,
    result: null, recorded: true, started: new Date().toISOString(), // (recorded: there's nothing to count)
  };
  flipped = false;
  resultHidden = false;
  rebuild();
  save();
  showGame();
  maybeBotMove();
}

function playMove(m, byBot) {
  const who = opponentName();
  const pos = live();
  const san = pos.san(m);
  const next = pos.play(m);
  const g = game();
  g.moves.push(moveToUci(m));
  sans.push(san);
  positions.push(next);
  viewPly = null;
  sound(m.flags & CAPTURE ? "capture" : "move");
  const animate = [];
  if (byBot || !m.dragged) animate.push({ from: m.from, to: m.to });
  if (m.flags & CASTLE) {
    const kingside = m.to > m.from;
    animate.push({ from: kingside ? m.from + 3 : m.from - 4, to: kingside ? m.from + 1 : m.from - 1 });
  }
  let end = gameResult(positions);
  // A library game cut off at the move limit: its last move ends the session.
  if (!end && onBook() && g.moves.length >= g.line.length) end = { result: "*", reason: "end of the line" };
  if (end) finish(end);
  save();
  render(animate);
  announce(byBot ? `${who} played ${spokenSan(san)}` : "");
  if (!end) maybeBotMove();
}

function finish(end) {
  const g = game();
  g.result = end;
  cancelThinking();
  if (!g.recorded) {
    g.recorded = true;
    if (g.mode === "train") {
      store.progress[g.lineKey] = recordTraining(store.progress[g.lineKey]);
    } else if (g.mode === "test") {
      g.passed = !g.slip && !g.offBook && g.moves.length >= g.line.length;
      store.progress[g.lineKey] = recordTest(store.progress[g.lineKey], g.passed);
    } else {
      const outcome = end.result === "1/2-1/2" ? "d" : (end.result === "1-0") === (g.color === "w") ? "w" : "l";
      const s = (store.stats[g.level] ||= { w: 0, d: 0, l: 0 });
      s[outcome]++;
    }
  }
  resultHidden = false;
  setTimeout(() => sound("end"), 150);
  save();
}

/** Board callbacks */
function movesFrom(sq) {
  if (!playerToMove() || viewPly !== null) return null;
  const pos = live();
  const p = pos.board[sq];
  if (!p || ((p & 8) ? BLACK : WHITE) !== playerColor()) return null;
  return [...new Set(pos.legalMoves().filter((m) => m.from === sq).map((m) => m.to))];
}

async function onUserMove(from, to, { dragged }) {
  if (!playerToMove()) return;
  const pos = live();
  const options = pos.legalMoves().filter((m) => m.from === from && m.to === to);
  if (!options.length) return;
  let move = options[0];
  if (move.flags & PROMOTION) {
    const type = await board.choosePromotion(to, pos.turn);
    if (!type || live() !== pos) { renderBoard(); return; }
    move = options.find((m) => m.promotion === type);
  }
  const g = game();
  const expected = bookMove();
  if (expected && moveToUci(move) !== expected) {
    const em = pos.moveFromUci(expected);
    const expectedSan = em ? pos.san(em) : expected;
    if (g.mode === "train") {
      // Not the game's move: it doesn't count. Try again (the arrow shows the right one).
      g.slips = (g.slips || 0) + 1;
      save();
      renderBoard();
      sound("wrong");
      toast(`Not this one: the ${gamePart() ? "line goes" : "game plays"} ${expectedSan}.`);
      return;
    }
    // Test: off the line from here on, and Maia plays on.
    const n = Math.floor(g.moves.length / 2) + 1;
    const at = `${n}${pos.turn === BLACK ? "..." : "."}`;
    g.offBook = { ply: g.moves.length, played: moveToUci(move), expected };
    if (!g.slip) g.slip = { ...g.offBook, playedSan: at + pos.san(move), expectedSan: at + expectedSan };
    toast(`Off the line: ${gamePart() ? "it goes" : "the game plays"} ${expectedSan}. ${botName()} plays on.`, { label: "Take back", fn: takeBack });
  }
  playMove({ ...move, dragged }, false);
}

function takeBack() {
  const g = game();
  if (!g || g.result) return;
  const mine = g.color === "w" ? 0 : 1; // the player's moves are the even (White) or odd plies
  let last = g.moves.length - 1;
  while (last >= 0 && last % 2 !== mine) last--;
  if (last < 0) return;
  cancelThinking();
  g.moves.length = last;
  positions.length = last + 1;
  sans.length = last;
  viewPly = null;
  if (g.offBook && g.moves.length <= g.offBook.ply) g.offBook = null; // back on the line
  save();
  render();
  maybeBotMove();
}

async function resign() {
  const g = game();
  if (!g || g.result) return;
  if (!(await confirmDialog(g.mode === "test" ? "Stop this test? It won't count as passed." : "Resign this game?", g.mode === "test" ? "Stop" : "Resign"))) return;
  finish({ result: g.color === "w" ? "0-1" : "1-0", reason: "resignation" });
  render();
}

// ---------- Rendering ----------

const board = new BoardView($("board"), { movesFrom, onMove: onUserMove });

function orientation() {
  return (game() && game().color === "b") !== flipped ? "black" : "white";
}

function render(animate) {
  renderNote(); // (first: the board makes room for it)
  renderBoard(animate);
  renderPlayers();
  renderMoves();
  renderControls();
  renderResult();
}

const arrow = (uci, kind) => ({ from: parseSquare(uci.slice(0, 2)), to: parseSquare(uci.slice(2, 4)), kind });

function renderBoard(animate) {
  const ply = viewPly ?? positions.length - 1;
  const pos = positions[ply];
  const uci = ply > 0 ? game().moves[ply - 1] : null;
  const arrows = [];
  if (mode() === "train" && viewPly === null && playerToMove() && bookMove()) arrows.push(arrow(bookMove(), "hint"));
  board.render({
    pos,
    orientation: orientation(),
    lastMove: uci ? { from: parseSquare(uci.slice(0, 2)), to: parseSquare(uci.slice(2, 4)) } : null,
    check: pos.inCheck() ? pos.kingSquare(pos.turn) : -1,
    interactive: viewPly === null && playerToMove(),
    showDests: settings.dots,
    animate: viewPly === null ? animate : null,
    arrows,
  });
}

const VALUES = { [PAWN]: 1, [KNIGHT]: 3, [BISHOP]: 3, [ROOK]: 5, [QUEEN]: 9 };

/** Material each side is up: piece icons (of the other side's pieces it has taken) and points. */
function materialFor(pos, color) {
  const count = [new Array(7).fill(0), new Array(7).fill(0)];
  for (const p of pos.board) if (p) count[p & 8 ? 1 : 0][p & 7]++;
  const us = color === WHITE ? 0 : 1, them = 1 - us;
  let html = "", points = 0;
  for (const t of [PAWN, KNIGHT, BISHOP, ROOK, QUEEN]) {
    const d = count[us][t] - count[them][t];
    points += d * VALUES[t];
    for (let i = 0; i < d; i++) html += `<span class="piece ${pieceClass(t | (them ? 8 : 0))}"></span>`;
  }
  return html + (points > 0 ? `<span class="score">+${points}</span>` : "");
}

function renderPlayers() {
  const g = game();
  if (!g) return;
  const pos = positions[viewPly ?? positions.length - 1];
  const bottom = orientation() === "white" ? WHITE : BLACK;
  for (const [id, color] of [["player-bottom", bottom], ["player-top", 1 - bottom]]) {
    const el = $(id);
    const isBot = color !== playerColor();
    el.querySelector(".avatar").innerHTML = `<span class="piece ${color === WHITE ? "wk" : "bk"}"></span>`;
    el.querySelector(".name").textContent = isBot ? opponentName() : "You";
    const status = el.querySelector(".status");
    let text = "", dots = false;
    if (!g.result && isBot && thinking && !onBook()) {
      if (engine.status === "downloading") text = `downloading Maia ${Math.round((100 * engine.loaded) / engine.total)}%`;
      else if (engine.status === "error") text = "couldn't load";
      else { text = "thinking"; dots = true; }
    } else if (!isBot && viewPly !== null) {
      text = viewPly === 0 ? "looking at the start" : `looking at move ${Math.ceil(viewPly / 2)}`;
    } else if (!isBot && playerToMove()) {
      text = mode() === "train" ? "play the arrow's move" : mode() === "test" ? (g.offBook ? "your move (off the line)" : "your move, from memory") : "your move";
    }
    status.textContent = text;
    status.classList.toggle("thinking", dots);
    el.classList.toggle("to-move", !g.result && live().turn === color);
    el.querySelector(".material").innerHTML = materialFor(pos, color);
  }
  $("game-title").textContent = mode() === "train" ? `Train · ${lineTitle()}` : mode() === "test" ? `Test · ${lineTitle()}` : `vs ${botName()}`;
}

/** Under the board while an attacking line is trained: how likely his last move was, and what yours is for (the one to play, or that was played there). */
function renderNote() {
  const g = game(), lib = mode() === "train" ? libOf(gamePart()) : null, notes = lib && lib.openings.length ? notesOn(lib, g.line) : [], el = $("line-note");
  el.hidden = !notes.length;
  $("game").classList.toggle("noted", !el.hidden);
  if (el.hidden) return;
  const ply = viewPly ?? positions.length - 1, first = g.color === "w" ? 0 : 1, here = ply % 2 === first && ply < g.line.length;
  const i = here ? ply : ply % 2 === first ? ply - 2 : ply - 1; // your move: the one to play, or else your last
  const at = (j) => { const pos = positions[j], m = pos && g.line[j] && pos.moveFromUci(g.line[j]); return m ? `${Math.floor(j / 2) + 1}${j % 2 ? "..." : "."}${pos.san(m)}` : ""; };
  const opening = openingOf(lib, g.line), move = at(i), note = notes[i] || {}, his = notes[i - 1] ? at(i - 1) : "";
  // The first move is where the line introduces itself.
  const start = i <= first && opening && opening.idea;
  const text = start ? `<b>${esc(opening.name)}</b> ${esc(opening.idea)}` : move ? `<b>${move}</b> ${esc(note.why || "")}` : "";
  el.innerHTML = `${note.forecast && !start ? FORECAST : ""}${his ? `<span class="his">${his}: ${oddsText(notes[i - 1].p)}</span>` : ""}<span>${text}</span>`;
  el.scrollTop = 0;
}
const FORECAST = '<span class="tag">forecast only</span>';
/** How many play a move, of those it's asked of. */
const oddsText = (p) => (p >= 0.995 ? "everybody plays it" : p >= 0.01 ? `${Math.round(100 * p)} in 100 play it` : "hardly anybody plays it");

function startHint() {
  const g = game();
  if (mode() === "train") return playerToMove() ? "Play the move the arrow shows." : `${lineTitle(g)}: play the moves the arrows show.`;
  if (mode() === "test") return `${lineTitle(g)} from memory.${playerToMove() ? " Your move." : ""}`;
  return playerToMove() ? "You start. Make your first move." : `${botName()} plays White.`;
}

function renderMoves() {
  const el = $("moves");
  const cur = viewPly ?? positions.length - 1;
  const g = game();
  let html = "";
  sans.forEach((san, i) => {
    if (i % 2 === 0) html += `<span class="num">${i / 2 + 1}.</span>`;
    const cls = [i + 1 === cur && "cur", g && g.slip && g.slip.ply === i && "off"].filter(Boolean).join(" ");
    html += `<button type="button" data-ply="${i + 1}"${cls ? ` class="${cls}"` : ""}>${san}</button>`;
  });
  if (!sans.length) html = `<span class="hint">${startHint()}</span>`;
  if (g && g.result) {
    html += `<button type="button" class="result" data-result aria-label="Show the result">${g.result.result.replace("1/2-1/2", "½–½")}</button>`;
  }
  el.innerHTML = html;
  // Keep the current move in view (scrolling just this strip, not the page).
  const curEl = el.querySelector(".cur") || el.lastElementChild;
  if (curEl) el.scrollLeft = curEl.offsetLeft - el.clientWidth / 2 + curEl.offsetWidth / 2;
}

function renderControls() {
  const g = game();
  const over = !!(g && g.result);
  const mine = g && g.color === "w" ? 0 : 1;
  const hasMyMove = !!g && g.moves.some((_, i) => i % 2 === mine);
  $("undo").disabled = over || !hasMyMove;
  const cur = viewPly ?? positions.length - 1;
  $("prev").disabled = cur === 0;
  $("next").disabled = viewPly === null;
  $("resign").hidden = over || mode() === "train";
  $("new-game").hidden = !over;
}

const REASONS = {
  checkmate: "by checkmate",
  resignation: "by resignation",
  stalemate: "Stalemate",
  "insufficient material": "Insufficient material",
  "threefold repetition": "Threefold repetition",
  "fifty-move rule": "Fifty-move rule",
  "end of the line": "The game stops here",
};

/** Win, loss or draw, from the player's side. */
function outcomeText() {
  const g = game();
  const { result, reason } = g.result;
  if (result === "*") return { title: "Game over", reason: REASONS[reason] || reason };
  if (result === "1/2-1/2") return { title: "Draw", reason: REASONS[reason] || reason };
  const youWon = (result === "1-0") === (g.color === "w");
  if (reason === "resignation") return { title: youWon ? "You won" : `${botName()} won`, reason: youWon ? "Maia resigned" : "You resigned" };
  return { title: youWon ? "You won!" : `${botName()} won`, reason: REASONS[reason] || reason };
}

function whenText(day) {
  if (!day) return "";
  const t = today();
  if (day <= t) return "today";
  if (day === addDays(t, 1)) return "tomorrow";
  const [y1, m1, d1] = t.split("-").map(Number), [y2, m2, d2] = day.split("-").map(Number);
  return `in ${Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / 864e5)} days`;
}

function progressLine(key) {
  const p = store.progress[key];
  if (!p) return "";
  const bits = [];
  if (p.trained) bits.push(`trained ${p.trained}×`);
  if (p.tests) bits.push(`passed ${p.passed} of ${p.tests} tests`);
  return bits.join(" · ");
}

/** What to do after a passed test: the next review if one's due, else the next new game (of the same part of the trainer). */
function nextAction() {
  const part = gamePart(), all = games(part);
  const due = dueGames(all, store.progress, sideOf(part));
  if (due.length) return ["review", "Review next"];
  const n = nextNew(all, store.progress, sideOf(part));
  return n ? ["learn", "Learn next"] : null;
}

/** The result card: { title, reason, record, actions: [[action, label]], on } (the first is the main one; on: the game isn't over, and can be played on). */
function resultText() {
  const g = game(), on = g.result.result === "*";
  if (g.mode === "train") {
    return {
      title: `${lineTitle(g)}: done`,
      reason: g.slips ? `${g.slips} wrong ${g.slips === 1 ? "try" : "tries"} on the way` : "Every move right",
      record: progressLine(g.lineKey),
      actions: [["test", "Test it"], ["train", "Train again"]], on,
    };
  }
  if (g.mode === "test") {
    if (g.passed) {
      const p = store.progress[g.lineKey];
      return {
        title: `You know ${lineTitle(g)}!`,
        reason: `Played from memory to the end. Next review ${whenText(p && p.due)}.`,
        record: progressLine(g.lineKey),
        actions: [nextAction() || ["library", "Library"], ["test", "Test again"]], on,
      };
    }
    const part = gamePart(g);
    if (!g.slip) {
      return { title: "Test stopped", reason: `Before the end of the ${part ? "line" : "game"}`, record: progressLine(g.lineKey), actions: [["train", "Train it"], ["test", "Test again"]] };
    }
    const o = outcomeText(), why = part ? (notesOn(libOf(part), g.line)[g.slip.ply] || {}).why : "";
    return {
      title: o.title,
      reason: o.reason,
      record: `You left the line with ${g.slip.playedSan}; ${part ? "it goes" : "the game plays"} ${g.slip.expectedSan}.${why ? ` ${why}` : ""}`,
      actions: [["train", "Train it"], ["test", "Test again"]],
    };
  }
  const o = outcomeText();
  if (g.mode === "on") return { ...o, record: `Played on from the end of ${lineTitle(g)}.`, actions: [["on", "Play it on again"], ["library", "Library"]] };
  return { ...o, record: `Your record vs ${botName()}: ${recordLine(g.level)}`, actions: [["rematch", "Play again"], ["home", "New opponent"]] };
}

function recordLine(level) {
  const s = store.stats[level];
  if (!s) return "";
  return `${s.w} won · ${s.d} drawn · ${s.l} lost`;
}

function renderResult() {
  const g = game();
  const show = !!(g && g.result) && !resultHidden && viewPly === null;
  $("result").hidden = !show;
  if (!show) return;
  const t = resultText();
  $("result-title").textContent = t.title;
  $("result-reason").textContent = t.reason;
  $("result-record").textContent = t.record || "";
  $("result-main").innerHTML = t.actions.map(([act, label], i) =>
    `<button type="button" data-act="${act}"${i === 0 ? ' class="primary"' : ""}>${label}</button>`).join("") +
    (t.on ? `<button type="button" class="wide" data-act="on">Play on against Maia ${settings.trainLevel}</button>` : "");
  const small = [...(training() ? [["library", "Library"]] : []), ["analyse", "Analyse"], ["pgn", "Copy PGN"], ["close", "See the board"]];
  $("result-small").innerHTML = small.map(([act, label]) => `<button type="button" class="link" data-act="${act}">${label}</button>`).join("");
}

function spokenSan(san) {
  return san.replace("O-O-O", "castles queenside").replace("O-O", "castles kingside").replace("x", " takes ")
    .replace("+", " check").replace("#", " checkmate").replace(/^N/, "Knight ").replace(/^B/, "Bishop ")
    .replace(/^R/, "Rook ").replace(/^Q/, "Queen ").replace(/^K/, "King ");
}

let announceTimer = 0;
function announce(text) {
  const g = game();
  if (g && g.result) { const t = resultText(); text = `${text ? text + ". " : ""}${t.title}. ${t.reason}.`; }
  if (!text) return;
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => { $("announce").textContent = text; }, 100);
}

// ---------- Opening library ----------

// The Openings tab has two parts with a switch between them, each with games, studies and progress of its own: the library that was
// there first, and the attacking openings, which have other lines for White than for Black. So there are three lists, and what's called
// a part in the code is one of those: "" (the library), "w" or "b" (the attacking openings, by your colour).

let library = null, attack = null; // (attack: { w, b })
const SETS = { // the files, by settings.trainSet
  library: { url: LIBRARY_URL, read: (data) => { library = readLibrary(data); }, parts: [""], loading: null, error: "" },
  attack: { url: ATTACK_URL, read: (data) => { attack = readAttack(data); }, parts: ["w", "b"], loading: null, error: "" },
};
const paths = { "": [], w: [], b: [] }; // the branch point being looked at, in each part
let libraryFilter = "all"; // all | mine | learned | due | new
let librarySearch = "";
let sheetGame = null; // the game in the line sheet

/** Fetch a file of openings; a second call gives the same promise, unless it has failed. */
function ensureSet(name) {
  const set = SETS[name];
  set.loading ||= fetch(set.url)
    .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
    .then((data) => { set.read(data); set.error = ""; invalidateStudies(); })
    .catch((err) => { set.loading = null; set.error = (err && err.message) || String(err); throw err; });
  return set.loading;
}
const forgetErrors = () => { for (const set of Object.values(SETS)) set.error = ""; };

/** The part on show, its library (null: not here yet) and your colour in it. */
const partOn = () => (settings.trainSet === "attack" ? settings.attackSide : "");
const libOf = (part) => (part ? attack && attack[part] : library) || null;
const sideOf = (part) => part || settings.trainSide;
const colour = (side) => (side === "w" ? "White" : "Black");

/** Every game to learn: your own, then the library's with your names and changes (library.js). */
const games = (part = partOn()) => allGames(libOf(part), store.lines, part);
const gameByKey = (key, part = partOn()) => games(part).find((g) => g.key === key) || null;
const progressAt = (key, part) => store.progress[`${sideOf(part)}:${key}`];
const progressOf = (x) => progressAt(x.key, x.part);
const resetProgress = (key) => { delete store.progress[`b:${key}`]; delete store.progress[`w:${key}`]; };
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const pctText = (p) => (p >= 0.01 ? `${Math.round(p * 100)}%` : p >= 0.001 ? `${(p * 100).toFixed(1)}%` : "<0.1%");

// A game's moves as search words, and how it ends, worked out once per line of moves.
const wordsCache = new Map(), endCache = new Map();
function wordsOf(g) {
  const k = g.moves.join(" ");
  if (!wordsCache.has(k)) wordsCache.set(k, moveWords(g.moves));
  return wordsCache.get(k);
}
function endOf(g) {
  if (g.end) return g.end;
  const k = g.moves.join(" ");
  if (!endCache.has(k)) endCache.set(k, lineEnd(g.moves));
  return endCache.get(k);
}

/** How far you are in some parts together: { all, learned, due }. */
function countIn(parts) {
  const out = { all: 0, learned: 0, due: 0 };
  for (const part of parts) for (const x of games(part)) {
    const p = progressOf(x);
    out.all++;
    if (isLearned(p)) out.learned++;
    if (isDue(p)) out.due++;
  }
  return out;
}

function renderTrainerCard() {
  const el = $("open-library");
  const part = partOn(), side = sideOf(part), lib = libOf(part), set = SETS[settings.trainSet];
  const icon = `<span class="piece ${side === "b" ? "bk" : "wk"}" style="position:static;width:36px;height:36px"></span>`;
  if (!lib) {
    const text = set.parts.some(libOf) ? `No lines for ${colour(side)} yet` : set.error ? "Couldn't load it. Tap to try again." : "Loading…";
    el.innerHTML = `${icon}<span><b>${part ? "Attacking openings" : "Opening library"}</b><small>${text}</small></span>`;
    return;
  }
  const { all, learned, due } = countIn([part]);
  const elsewhere = countIn(["", "w", "b"].filter((p) => p !== part && libOf(p))).due; // (they come back by the day, so it's worth saying)
  el.innerHTML = `${icon}<span><b>${esc(lib.name)}</b><small>${part ? `${plural(all, "line")} as ${colour(part)}` : plural(all, "game")} · ${learned} learned${due ? ` · ${due} to review` : ""}</small>` +
    `${elsewhere ? `<small>${elsewhere} to review in ${part ? "the other openings" : "the attacking openings"}</small>` : ""}</span>`;
}

const SCREENS = { home: "play", library: "openings", game: "", editor: "" }; // each with its tab, if it shows the tabs
const setScreen = (id) => { for (const s of Object.keys(SCREENS)) $(s).hidden = s !== id; };

function showScreen(id) {
  leaveCourse();
  if ($("toast").querySelector("button")) toast(""); // (Take back and the like belong to the screen that's left)
  setScreen(id);
  showTabs(SCREENS[id]);
}

function showLibrary() {
  showScreen("library");
  renderLibrary();
  for (const name of Object.keys(SETS)) if (!SETS[name].parts.some(libOf)) ensureSet(name).then(renderLibrary, renderLibrary);
  window.scrollTo(0, 0);
}

/** Show a part from now on. */
function showPart(part) {
  settings.trainSet = part ? "attack" : "library";
  if (part) settings.attackSide = part;
  save();
}

/** The Openings tab, at the part that the game on the board is from. */
function showItsLibrary() {
  showPart(gamePart());
  showLibrary();
}

function renderLibrary() {
  if ($("library").hidden) return;
  const part = partOn(), side = sideOf(part), lib = libOf(part), one = part ? "line" : "game", set = SETS[settings.trainSet];
  for (const b of $("train-set").querySelectorAll("button")) {
    const { error, parts } = SETS[b.dataset.set], n = parts.some(libOf) ? countIn(parts) : null;
    b.setAttribute("aria-checked", String(b.dataset.set === settings.trainSet));
    b.querySelector("small").innerHTML = n ? `${n.learned} of ${n.all} learned${n.due ? ` · <span class="due">${n.due} due</span>` : ""}` : error ? "couldn't be loaded" : "loading…";
  }
  for (const b of $("train-side").querySelectorAll("button")) b.setAttribute("aria-checked", String(b.dataset.side === side));
  for (const b of $("filters").querySelectorAll("button")) b.setAttribute("aria-checked", String(b.dataset.filter === libraryFilter));
  $("train-level").innerHTML = LEVELS.map((lv) => `<option value="${lv}"${lv === settings.trainLevel ? " selected" : ""}>Maia ${lv}</option>`).join("");
  $("list-title").textContent = part ? "Lines" : "Games";
  $("search").placeholder = `Search names and moves (e.g. ${part ? "gambit" : "Maroczy"}, Nc6, #12)`;
  if ($("search").value !== librarySearch) $("search").value = librarySearch;
  if (!lib) {
    const loaded = set.parts.some(libOf); // (there may be lines for the other colour only)
    $("library-title").textContent = part ? "Attacking openings" : "Opening trainer";
    $("library-summary").textContent = loaded ? `There are no lines for ${colour(side)} yet.` : set.error ? `Couldn't load the openings (${set.error}).` : "Loading the openings…";
    for (const id of ["learn-next", "review-due"]) $(id).hidden = true;
    for (const id of ["browse", "browse-path", "browse-idea", "library-about"]) $(id).innerHTML = "";
    return;
  }
  const all = games(part);
  const day = today();
  const learned = all.filter((x) => isLearned(progressOf(x)));
  const due = dueGames(all, store.progress, side, day);
  const fresh = nextNew(all, store.progress, side);
  const newToday = learned.filter((x) => progressOf(x).learned === day).length;
  const own = all.filter((x) => x.custom).length;
  $("library-title").textContent = lib.name;
  $("library-summary").textContent = `${plural(all.length, one)}${part ? ` as ${colour(side)}` : ""}${own ? ` (${own} yours)` : ""} · ${learned.length} learned · ${newToday} new today`;
  const learn = $("learn-next");
  learn.hidden = false;
  learn.disabled = !fresh;
  learn.innerHTML = fresh ? `<b>Learn: ${esc(fresh.name)}</b><small>${formatLine(fresh.moves, 0, part ? undefined : 10)}${part ? "" : " …"}</small>` : `<b>Every ${one} learned</b>`;
  const review = $("review-due");
  review.hidden = !due.length;
  if (due.length) review.innerHTML = `<b>Review ${plural(due.length, one)}</b><small>Next: ${esc(due[0].name)}, from memory</small>`;
  renderBrowse();
  $("library-about").textContent = part ? aboutAttack(lib) : `White is ${lib.white}. Black is ${lib.black}. Made ${lib.made}.`;
}

/** What the attacking openings are, and what they bring. */
function aboutAttack(lib) {
  const { measured: m, side, made, draft } = lib, points = m && `${m[0].toFixed(1)} points per 100 games as ${colour(side)}, give or take ${m[1].toFixed(1)}`;
  return `The line that brings most comes first: how often it comes up, times how much better you score. ${m ? `Knowing them all brings about ${points}. ` : ""}` +
    `That's a forecast, for somebody rated 1900 against players of 2200 to 2500 and compared with ordinary moves; the odds of their moves are those of that level. ` +
    `An opening's points count all the study's lines in it, and these are the ones that matter most. “Forecast only” marks moves with next to no real games: there it's Maia's word alone. ${draft ? "These lines are a draft. " : ""}Made ${made}.`;
}

function gameStatus(x) {
  const p = progressOf(x);
  if (isDue(p)) return `<span class="due">review due</span>`;
  if (isLearned(p)) return `<span class="learned">learned</span>`;
  if (p && (p.tests || p.trained)) return "started";
  return "new";
}

function resultShort(g) {
  const end = endOf(g), n = plural(Math.ceil(g.moves.length / 2), "move");
  return end ? `${end.result.replace("1/2-1/2", "½–½")} in ${n}` : g.part ? n : `stops in ${n}`;
}

const tags = (g) => (g.custom ? '<span class="tag mine">yours</span>' : g.edited ? '<span class="tag edited">edited</span>' : "");

/** The games: by the other side's choices (all, no search), or as a list (a filter or a search). */
function renderBrowse() {
  const part = partOn(), lib = libOf(part), path = paths[part];
  $("browse-idea").innerHTML = "";
  if (libraryFilter !== "all" || librarySearch.trim()) { renderGameList(); return; }
  if (!lib) return;
  if (part && !path.length) { renderOpenings(lib); return; }
  $("browse-path").innerHTML = !path.length
    ? `<span>White's first moves, and how often Maia 2500 plays each</span>`
    : `<button type="button" data-up>‹ Back</button><span>${formatLine(path)}</span>`;
  const opening = part && openingOf(lib, path), hisChoice = (path.length % 2 === 0) === (lib.side === "b");
  if (opening && pageOf(lib, opening).length === path.length) $("browse-idea").innerHTML = aboutOpening(opening, lib.side);
  $("browse").innerHTML = choicesAt(lib, path).map((c, i) => {
    const pct = hisChoice && c.p !== undefined ? pctText(c.p) : "";
    if (c.end) return lineRow(gameByKey(c.games[0].key), path.length, pct);
    return `<button type="button" data-choice="${i}"><span class="mv">${formatLine(c.to, path.length)}</span><span class="pct">${pct}</span><span class="sub">${countText(c.games, part)} ›</span></button>`;
  }).join("") || lib.games.filter((g) => g.opening === opening).map((g) => lineRow(gameByKey(g.key), 0)).join(""); // (an opening that is one line, and no more than its own moves)
}

/** Where an opening's own page is in the tree: its first branch point, or if it has one line only, after its last move. */
function pageOf(lib, { moves }) {
  const to = branchFrom(lib, moves);
  return choicesAt(lib, to).length ? to : moves;
}

/** A game in the tree: its moves from ply `from` on. */
function lineRow(g, from, pct = "") {
  const to = g.part ? g.original.length : from + 6;
  return `<button type="button" data-key="${esc(g.key)}"><span class="mv">${formatLine(g.original, from, to)}${g.part ? "" : " …"}</span>` +
    `<span class="pct">${pct}</span><span class="sub">${g.name !== g.title ? `${esc(g.name)} · ` : ""}${esc(g.title)}${tags(g)} · ${resultShort(g)} · ${gameStatus(g)}</span></button>`;
}

/** How many games there are down a way, and how many of them you've learned. */
function countText(list, part) {
  const learned = list.filter((x) => isLearned(progressAt(x.key, part))).length;
  return `${plural(list.length, part ? "line" : "game")} · ${learned ? `<span class="learned">${learned} learned</span>` : "none learned yet"}`;
}

/** The attacking openings of a colour: how often each comes up, what it brings, and how far you are with it. */
function renderOpenings(lib) {
  const part = lib.side;
  $("browse-path").innerHTML = `<span>How many of your games as ${colour(part)} each comes up in, and the points it brings per 100 of those${
    lib.openings.some((o) => o.error === null) ? " (“about”: a first forecast)" : ""}</span>`;
  const rows = lib.openings.map((o, i) => {
    const list = lib.games.filter((g) => g.opening === o);
    return !list.length ? "" : `<button type="button" data-opening="${i}"><span class="mv">${esc(o.name)}</span><span class="pct">${pctText(o.often / 100)}</span>` +
      `<span class="sub">${pointsText(o)} · ${countText(list, part)} ›</span></button>`;
  });
  const rest = lib.games.filter((g) => !g.opening).map((g) => lineRow(gameByKey(g.key), 0));
  $("browse").innerHTML = rows.join("") + rest.join("");
}
const pointsText = ({ brings, error }) => (error === null ? `about ${signed(brings)}` : `${signed(brings)} ± ${error.toFixed(1)}`);

/** What an opening is about, what it's worth, and what that rests on. */
function aboutOpening({ name, moves, idea, often, brings, error, guess, real }, side) {
  const points = `${Math.abs(brings).toFixed(1)} points ${brings < 0 ? "less" : "more"} per 100 of them than ordinary moves`;
  return `<p><b>${esc(name)}</b> ${esc(idea)}</p><p class="muted">It comes up in ${often < 10 ? often.toFixed(1) : Math.round(often)} of 100 games as ${colour(side)} and brings ${points}${
    error === null ? " (a first forecast: it hasn't been played out yet)" : `, give or take ${error.toFixed(1)}`}.${error !== null && Math.abs(brings) < error ? " It could be nothing at all." : ""}${
    guess >= 0.25 && brings > 0 ? ` ${guess > 0.95 ? "All" : `About ${Math.round(10 * guess) * 10}%`} of that rests on Maia's forecast alone: moves that hardly anybody has been seen to play.` : ""}</p>${
    real ? `<p class="muted">${realWords({ moves, real })}</p>` : ""}`;
}

function renderGameList() {
  const part = partOn(), one = part ? "line" : "game";
  let list = games(part);
  if (libraryFilter === "mine") list = list.filter((g) => g.custom || g.edited || g.name !== g.title);
  else if (libraryFilter === "learned") list = list.filter((g) => isLearned(progressOf(g)));
  else if (libraryFilter === "due") list = dueGames(list, store.progress, sideOf(part));
  else if (libraryFilter === "new") list = list.filter((g) => { const p = progressOf(g); return !p || (!p.tests && !p.trained); });
  list = searchGames(list, librarySearch, wordsOf);
  $("browse-path").innerHTML = `<span class="count">${plural(list.length, one)}</span>`;
  const shown = list.slice(0, 80);
  const rows = shown.map((g) => `<button type="button" data-key="${esc(g.key)}"><span class="mv">${esc(g.name)}${tags(g)}</span>` +
    `<span class="pct">${g.no && g.name !== g.title ? `#${g.no}` : ""}</span>` +
    `<span class="sub">${part ? formatLine(g.moves) : `${formatLine(g.moves, 0, 8)} …`} · ${resultShort(g)} · ${gameStatus(g)}</span></button>`).join("");
  const more = list.length > shown.length ? `<p class="muted">And ${list.length - shown.length} more: search to narrow it down.</p>` : "";
  $("browse").innerHTML = rows + more || `<p class="muted">${libraryFilter === "mine" && !librarySearch.trim()
    ? `None yet. Edit a ${one} (its page has Edit) or start a new one, and it shows here.` : `No ${one}s match.`}</p>`;
}

const RESULT_WORDS = { "1-0": "White wins", "0-1": "Black wins", "1/2-1/2": "Draw", "*": "Stops" };
const END_WORDS = { checkmate: "by checkmate", "move limit": "at the move limit" };

/** The game's page: its moves, where it came from, your progress, and what you can do with it. */
function fillSheet(x) {
  sheetGame = x;
  const p = progressOf(x);
  const end = endOf(x);
  const n = Math.ceil(x.moves.length / 2);
  const ending = end ? `${RESULT_WORDS[end.result] || end.result} ${END_WORDS[end.reason] ?? `(${end.reason})`} after ${plural(n, "move")}`
    : `${x.part ? `As ${colour(x.part)}, stops` : "Stops"} after ${plural(n, "move")}`;
  const origin = x.custom ? (x.part ? "Your line" : "Your game") : x.edited ? `Your version of ${titleIn(x)}` : x.name !== x.title ? x.title : "";
  let status;
  if (isLearned(p)) {
    status = `<span class="${isDue(p) ? "due" : "learned"}">${isDue(p) ? "Review due" : "Learned"}</span> · passed ${p.passed} of ${plural(p.tests, "test")} · next review ${whenText(p.due)}`;
  } else if (p && (p.tests || p.trained)) {
    status = `Trained ${p.trained || 0}× · tested ${p.tests || 0}×, not passed yet`;
  } else {
    status = "New";
  }
  $("line-title").textContent = x.name;
  $("line-status").innerHTML = `${origin ? esc(origin) + " · " : ""}${ending}<br>${status}`;
  if (x.part) $("line-moves").innerHTML = movesInWords(x);
  else $("line-moves").textContent = formatLine(x.moves);
  $("line-restore").hidden = !x.edited;
  $("line-delete").hidden = !x.custom;
}

/** A library game's name inside a sentence. */
const titleIn = (x) => (x.part ? x.title : `game #${x.no}`);

/** An attacking line to read through: how likely each of the other side's moves is, and what yours are for. */
function movesInWords(x) {
  const lib = libOf(x.part), notes = notesOn(lib, x.moves), on = x.joins && !x.edited && gameByKey(x.joins, x.part);
  return x.moves.map((_, i) => {
    const move = formatLine(x.moves, i, i + 1), { p, why, forecast } = notes[i] || {};
    return (i % 2 === 0) === (x.part === "w") ? `<p><b>${move}</b> ${esc(why || "")}${forecast ? ` ${FORECAST}` : ""}</p>` : `<p class="his">${move}${p === undefined ? "" : `: ${oddsText(p)}`}</p>`;
  }).join("") + (on ? `<p class="muted">Now it's a position of ${esc(on.name)}, and goes on as it does.</p>` : "");
}

function openLine(x) {
  if (!x) return;
  fillSheet(x);
  const d = $("line-sheet");
  d.returnValue = "";
  if (!d.open) d.showModal();
  $("line-moves").scrollTop = 0;
}

/** Ask for a name. actions: [[value, label]] (the last is the main one). Resolves { action, name } or null. */
function askName({ title, value = "", note = "", actions }) {
  const d = $("name-dialog");
  const input = $("name-input");
  $("name-title").textContent = title;
  input.value = value;
  $("name-note").textContent = note;
  $("name-actions").innerHTML = `<button value="cancel" type="submit">Cancel</button>` + actions.map(([v, label], i) =>
    `<button value="${v}" type="submit"${i === actions.length - 1 ? ' class="primary"' : ""}>${esc(label)}</button>`).join("");
  d.returnValue = "";
  d.showModal();
  input.focus();
  input.select();
  return new Promise((resolve) => d.addEventListener("close", () => {
    const v = d.returnValue;
    resolve(v && v !== "cancel" ? { action: v, name: input.value.trim().replace(/\s+/g, " ").slice(0, 60) } : null);
  }, { once: true }));
}

async function renameGame(x) {
  const r = await askName({
    title: "Rename", value: x.name, actions: [["save", "Save"]],
    note: x.custom ? "" : `Leave it empty to go back to “${x.title}”.`,
  });
  if (!r) return;
  const l = (store.lines[x.key] ||= {});
  if (r.name && (x.custom || r.name !== x.title)) l.name = r.name;
  else if (!x.custom) delete l.name;
  if (!x.custom && !l.name && !l.moves) delete store.lines[x.key];
  save();
  refreshAfterChange(x);
}

async function restoreGame(x) {
  if (!(await confirmDialog(`Go back to the ${x.part ? "book" : "library"}'s moves for ${titleIn(x)}? Your version, and your progress on it, go.`, "Restore"))) return;
  const l = store.lines[x.key];
  if (l) { delete l.moves; if (!l.name) delete store.lines[x.key]; }
  resetProgress(x.key);
  invalidateStudies();
  save();
  refreshAfterChange(x);
}

async function deleteGame(x) {
  if (!(await confirmDialog(`Delete “${x.name}”? This can't be undone.`, "Delete"))) return;
  delete store.lines[x.key];
  resetProgress(x.key);
  invalidateStudies();
  save();
  $("line-sheet").close();
  renderLibrary();
}

function refreshAfterChange({ key, part }) {
  const g = gameByKey(key, part);
  if (g && $("line-sheet").open) fillSheet(g);
  renderLibrary();
}

// Back up: your own games, your changes and names, and your progress, as a file to keep or move
// to another device (a phone's home-screen app keeps its own storage). Restoring merges it in.
function backup() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(backupOf(store))], { type: "application/json" }));
  a.download = `maia-trainer-${today()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  toast("Backup saved");
}

async function restoreBackup(file) {
  const data = readBackup(await file.text());
  if (!data) { toast("That file isn't a backup from here."); return; }
  const own = Object.keys(data.lines).filter((k) => k.startsWith("c")).length;
  if (!(await confirmDialog(`Restore this backup (${plural(own, "game")} of your own, your changes and names, and your progress)? Where you have the same game here, the backup's version wins.`, "Restore"))) return;
  restoreInto(store, data);
  invalidateStudies();
  save();
  wordsCache.clear();
  endCache.clear();
  renderLibrary();
  toast("Backup restored");
}

// ---------- Board: analysis, sandbox and editing ----------
// One board screen, three ways in:
// - Analysis (Analyse, after a game): the game's moves, every position evaluated and every move
//   judged (?! ? ??). Move a piece anywhere to try something else: a sideline, evaluated as you go,
//   with Stockfish's three best moves in each position; ↩ goes back to the game. Sidelines tried
//   are kept while you're here. Solve plays one on to the end; Save keeps it as a study.
// - Sandbox: move both sides as you like. When the position is in one of your studies (by any move
//   order) it says which, and what the study plays (Follow plays the rest); when it isn't, Solve
//   plays on from there. Save keeps the moves as a new study to learn.
// - Edit (a study's page): change a study's moves; after your move Maia answers; Finish plays on.
// When the app plays on, your moves are Stockfish's and the other side's are Maia 2500's most
// likely, as in the library (in the attacking openings Maia 2400's, the level they're made for).
// The board belongs to a part of the trainer: those are "your studies", and there Save puts a new one.

const FILL_DEPTH = 16; // Stockfish, for moves the app plays
const INFO_DEPTH = 14; // Stockfish, for evaluations on screen
const MAX_PLIES = 200;
const VERDICT_WORDS = { inaccuracy: "Inaccuracy", mistake: "Mistake", blunder: "Blunder" };

let stockfish = null; // started when something needs it; the course's analysis uses the same one
const theStockfish = () => (stockfish ||= new Stockfish());
let ed = null; // the board (see openBoard)
const edSf = new Map(); // Stockfish by the moves to a position: { best, score, depth, lines, book }
const edMaia = new Map(); // Maia's three most likely moves by its rating and the moves to a position (see edMaiaKey): [{ uci, p }]
let edLooking = false;
let studyIndex = null; // { part, index }: positionIndex of your studies, built when first needed

const edBoard = new BoardView($("ed-board"), { movesFrom: edMovesFrom, onMove: edOnMove });
const studies = () => {
  if (!studyIndex || studyIndex.part !== ed.part) studyIndex = { part: ed.part, index: positionIndex(games(ed.part)) };
  return studyIndex.index;
};
const invalidateStudies = () => { studyIndex = null; };
const edElo = () => (ed && ed.part ? 2400 : LIBRARY_ELO);
const edMaiaKey = (moves) => `${edElo()} ${moves}`; // (moves as edKey has them)

/**
 * Open the board. mode: "analysis" | "sandbox" | "edit"; main: the moves (in analysis the game's,
 * which stay as they are); part: the part of the trainer it belongs to; you: your side; name, title,
 * key, no, custom: the study being edited; from: the screen Back returns to; ply: the position to
 * show first.
 */
function openBoard({ mode, main = [], part = partOn(), you = sideOf(part), name = "", title = "", key = null, no = null, custom = false, from = "library", ply = 0 }) {
  if (stockfish) stockfish.stop();
  ed = {
    mode, part, you, name, title, key, no, custom, from,
    base: main.slice(), main: main.slice(), side: null, tried: new Map(),
    ply, filling: false, waiting: false, flipped: false, pass: null,
  };
  edRebuild();
  ed.ply = Math.min(ply, ed.path.length);
  showScreen("editor");
  for (const m of ["analysis", "sandbox", "edit"]) $("editor").classList.toggle(m, m === mode);
  renderEditor();
  if (mode === "analysis") edFullPass();
  edLookup();
  window.scrollTo(0, 0);
}

const openEditor = (entry) => openBoard({ mode: "edit", main: entry.moves, part: entry.part, key: entry.key, no: entry.no, name: entry.name, title: entry.title, custom: entry.custom });
const openSandbox = (from) => openBoard({ mode: "sandbox", main: Array.isArray(store.sandbox) ? store.sandbox : [], name: "Sandbox", from, ply: Infinity });
/** Analysis always starts at the beginning of the game, before the first move. */
function openAnalysis() {
  const g = game();
  openBoard({ mode: "analysis", main: g.moves, part: g.lineKey ? gamePart(g) : partOn() && g.color, you: g.color, name: training() ? lineTitle(g) : `vs ${botName()}`, from: "game", ply: 0 });
}

/** The line on screen: the main moves, or the game's up to a sideline and then the sideline's. */
function edRebuild() {
  ed.path = ed.side ? [...ed.main.slice(0, ed.side.at), ...ed.side.moves] : ed.main.slice();
  ed.positions = [Position.start()];
  ed.sans = [];
  for (let i = 0; i < ed.path.length; i++) {
    const pos = ed.positions[i];
    const m = pos.moveFromUci(ed.path[i]);
    if (!m) { ed.path.length = i; break; }
    ed.sans.push(pos.san(m));
    ed.positions.push(pos.play(m));
  }
  ed.ply = Math.min(ed.ply, ed.path.length);
}

const edPos = () => ed.positions[ed.ply];
const edKey = (ply = ed.ply) => ed.path.slice(0, ply).join(" ");
const edMine = (pos) => (pos.turn === WHITE ? "w" : "b") === ed.you; // your move in this position
const edOver = (ply) => !!gameResult(ed.positions.slice(0, ply + 1));
const edDirty = () => !!ed && ed.mode === "edit" && ed.main.join(" ") !== ed.base.join(" ");
const edOnSide = (ply = ed.ply) => !!ed.side && ply > ed.side.at; // reached through the sideline
const edMoveLabel = (i) => `${Math.floor(i / 2) + 1}${i % 2 ? "..." : "."}${ed.sans[i]}`;
const edSaveSandbox = () => { if (ed && ed.mode === "sandbox") { store.sandbox = ed.main.slice(); save(); } };

/** Done with the board; false if they'd rather stay, because of changes they haven't saved. */
async function edLeave() {
  if (ed.filling) edStopFill();
  if (edDirty() && !(await confirmDialog("Leave without saving your changes?", "Leave"))) return false;
  if (stockfish) stockfish.stop();
  ed = null;
  return true;
}

async function edBack() {
  if (!ed) return;
  const { mode, key, from, part } = ed;
  if (!(await edLeave())) return;
  if (mode === "analysis") { showGame(); return; }
  if (from === "home") { showHome(); return; }
  showPart(part);
  showLibrary();
  if (mode === "edit" && key) openLine(gameByKey(key));
}

function edMovesFrom(sq) {
  if (!ed || ed.filling || ed.waiting) return null;
  const pos = edPos();
  const p = pos.board[sq];
  if (!p || ((p & 8) ? BLACK : WHITE) !== pos.turn) return null;
  return [...new Set(pos.legalMoves().filter((m) => m.from === sq).map((m) => m.to))];
}

async function edOnMove(from, to) {
  const pos = edPos();
  const options = pos.legalMoves().filter((m) => m.from === from && m.to === to);
  if (!options.length) return;
  let move = options[0];
  if (move.flags & PROMOTION) {
    const type = await edBoard.choosePromotion(to, pos.turn);
    if (!ed || !type || edPos() !== pos) { renderEditor(); return; }
    move = options.find((m) => m.promotion === type);
  }
  edPlay(moveToUci(move));
}

const slide = (m) => {
  const a = [{ from: m.from, to: m.to }];
  if (m.flags & CASTLE) {
    const kingside = m.to > m.from;
    a.push({ from: kingside ? m.from + 3 : m.from - 4, to: kingside ? m.from + 1 : m.from - 1 });
  }
  return a;
};

/**
 * Play a move in the position on screen. Along the line, it just steps on. Otherwise: in analysis
 * it starts a sideline there (or changes the sideline from there); elsewhere the line changes from
 * there (the moves after it go). When editing, Maia answers your move at the end of the line.
 */
function edPlay(uci, quiet = false) {
  if (!ed) return;
  const i = ed.ply, pos = edPos();
  const m = pos.moveFromUci(uci);
  if (!m) return;
  if (ed.path[i] === uci) {
    ed.ply++;
  } else if (ed.mode === "analysis") {
    if (!edOnSide(i)) {
      // From a position of the game: back onto the game, or into a sideline (one tried before
      // carries on where it was).
      edKeepSide();
      ed.side = ed.main[i] === uci ? null : { at: i, moves: (ed.tried.get(i) && ed.tried.get(i).get(uci)) || [uci] };
    } else {
      ed.side.moves = [...ed.side.moves.slice(0, i - ed.side.at), uci];
    }
    edRebuild();
    ed.ply = i + 1;
  } else {
    ed.main = [...ed.path.slice(0, i), uci];
    edRebuild();
    ed.ply = i + 1;
    edSaveSandbox();
  }
  if (!quiet) sound(m.flags & CAPTURE ? "capture" : "move");
  renderEditor(slide(m));
  if (ed.mode === "edit" && edMine(pos) && ed.ply === ed.path.length && !edOver(ed.ply)) edReply();
  else edLookup();
}

/** Remember the sideline on screen, to come back to it. */
function edKeepSide() {
  if (!ed.side || !ed.side.moves.length) return;
  if (!ed.tried.has(ed.side.at)) ed.tried.set(ed.side.at, new Map());
  ed.tried.get(ed.side.at).set(ed.side.moves[0], ed.side.moves.slice());
}

function edBackToGame() {
  if (!ed || !ed.side) return;
  edKeepSide();
  const at = ed.side.at;
  ed.side = null;
  edRebuild();
  ed.ply = at;
  renderEditor();
  edLookup();
}

/** Maia's three most likely moves after `moves`: [{ uci, p }] (or null if it couldn't). */
async function edMaiaTop(moves) {
  const k = edMaiaKey(moves.join(" "));
  if (edMaia.has(k)) return edMaia.get(k);
  const r = await askMaia(moves, edElo());
  const top = r && r.moves ? r.moves.slice(0, 3) : null;
  if (top) edMaia.set(k, top);
  return top;
}

/** Stockfish's results for a position, merged: the library's (full Stockfish) best move and score stay. */
function edMerge(k, v) {
  const old = edSf.get(k);
  if (old && old.book && !v.book) edSf.set(k, { ...old, lines: v.lines || old.lines });
  else edSf.set(k, { ...old, ...v, lines: v.lines || (old && old.lines) });
}

const edEnough = (v, depth, multipv, pos) => !!v && v.depth >= depth &&
  (multipv === 1 || (!!v.lines && v.lines.length >= Math.min(multipv, pos.legalMoves().length)));

/** Stockfish on a position (its best `multipv` moves), from the library or the store when it can. */
async function edStockfish(moves, pos, depth, multipv = 1) {
  const k = moves.join(" ");
  if (edEnough(edSf.get(k), depth, multipv, pos)) return edSf.get(k);
  if (!(edSf.get(k) || {}).book) {
    const book = library && bookAnalysis(library, moves);
    if (book && book.best) edMerge(k, { best: book.best, score: book.score, depth: 99, book: true });
    if (edEnough(edSf.get(k), depth, multipv, pos)) return edSf.get(k);
  }
  const s = await stored(pos.key());
  if (s && edEnough(s, depth, multipv, pos)) { edMerge(k, s); return edSf.get(k); }
  await onShow; // (the course has the engines to itself meanwhile)
  const r = await theStockfish().analyse(moves, { depth, multipv, movetime: depth >= FILL_DEPTH ? 4000 : 2500 });
  if (!r) return edSf.get(k) || null;
  const black = pos.turn === BLACK;
  const v = { best: r.best, score: toWhite(r.score, black), depth: r.depth, lines: r.lines.map((l) => ({ uci: l.uci, score: toWhite(l.score, black) })) };
  keepAnalysis(pos.key(), v);
  edMerge(k, { ...v, depth: Math.max(v.depth, depth) }); // as deep as asked for (time may have cut it short)
  return edSf.get(k);
}

/**
 * The move the app plays: Stockfish's for you, and Maia's most likely for the other side ("study",
 * as the library does), or Stockfish's for either side ("best").
 */
async function edEngineMove(moves, pos, rule) {
  if (rule === "best" || edMine(pos)) {
    const v = await edStockfish(moves, pos, FILL_DEPTH);
    return v && v.best;
  }
  const top = await edMaiaTop(moves);
  return top && top[0] && top[0].uci;
}

/** Editing: the other side's answer at the end of the line, Maia's most likely move. */
async function edReply() {
  const token = ed, at = ed.path.join(" ");
  ed.waiting = true;
  renderEditor();
  const top = await edMaiaTop(ed.path.slice());
  if (ed !== token) return;
  ed.waiting = false;
  if (top && top[0] && ed.path.join(" ") === at && ed.ply === ed.path.length) edPlay(top[0].uci);
  else { renderEditor(); edLookup(); }
}

const edTried = new Set(); // what was asked for since they last did something: if it can't be had, that's it for now

/** What's on screen needs: the position's evaluation and best moves, the one before it (to judge the move), Maia's moves. */
async function edLookup(again = false) {
  if (!again) edTried.clear();
  if (!ed || edLooking || ed.filling || ed.waiting) return;
  const pos = edPos(), k = edKey();
  if (!pos.legalMoves().length && !edSf.has(k)) {
    edSf.set(k, { score: { cp: pos.inCheck() ? (pos.turn === BLACK ? 100000 : -100000) : 0 }, depth: 99 });
  }
  const jobs = [];
  const want = (kind, ply) => {
    const id = `${kind} ${edKey(ply)}`;
    if (!edTried.has(id)) jobs.push({ id, kind, moves: ed.path.slice(0, ply), pos: ed.positions[ply] });
  };
  if (pos.legalMoves().length) {
    if (!edEnough(edSf.get(k), INFO_DEPTH, 3, pos)) want("sf3", ed.ply);
    if (ed.mode !== "analysis" && !edMine(pos) && !edMaia.has(edMaiaKey(k))) want("maia", ed.ply);
  }
  if (ed.ply > 0 && !edSf.has(edKey(ed.ply - 1))) want("sf1", ed.ply - 1);
  if (!jobs.length) return;
  edLooking = true;
  const token = ed;
  try {
    for (const job of jobs) {
      if (ed !== token) break;
      edTried.add(job.id);
      if (job.kind === "maia") await edMaiaTop(job.moves);
      else await edStockfish(job.moves, job.pos, INFO_DEPTH, job.kind === "sf3" ? 3 : 1);
      if (ed === token && !$("editor").hidden) edRenderLight();
    }
  } catch { /* shown as not known */ }
  edLooking = false;
  if (ed !== token || $("editor").hidden) return;
  edLookup(true); // the position on screen may have changed meanwhile
}

/** Analysis: every position of the game, in order, so every move gets judged. */
async function edFullPass() {
  const token = ed;
  const main = ed.main.slice();
  const ps = [Position.start()];
  for (const uci of main) ps.push(ps[ps.length - 1].play(ps[ps.length - 1].moveFromUci(uci)));
  ed.pass = { done: 0, total: ps.length };
  for (let i = 0; i < ps.length; i++) {
    if (ed !== token) return;
    const k = main.slice(0, i).join(" ");
    if (!ps[i].legalMoves().length) {
      if (!edSf.has(k)) edSf.set(k, { score: { cp: ps[i].inCheck() ? (ps[i].turn === BLACK ? 100000 : -100000) : 0 }, depth: 99 });
    } else if (!edSf.has(k)) {
      try { await edStockfish(main.slice(0, i), ps[i], INFO_DEPTH); } catch { break; }
    }
    if (ed !== token) return;
    ed.pass.done = i + 1;
    if (!$("editor").hidden) edRenderLight();
  }
  if (ed === token) { ed.pass = null; if (!$("editor").hidden) edRenderLight(); }
}

/** Best: the engine's move in the position on screen. */
async function edBest() {
  if (!ed || ed.filling || ed.waiting) return;
  const pos = edPos();
  if (!pos.legalMoves().length) return;
  const token = ed, moves = ed.path.slice(0, ed.ply), at = moves.join(" ");
  ed.waiting = true;
  renderEditor();
  let uci = null;
  try { uci = await edEngineMove(moves, pos, ed.mode === "edit" ? "study" : "best"); } catch { /* nothing to play */ }
  if (ed !== token) return;
  ed.waiting = false;
  if (uci && edKey() === at) edPlay(uci);
  else renderEditor();
}

/**
 * Finish (editing: from the end of the study) or Solve (the sandbox: from the position on screen,
 * what followed goes; analysis: a sideline from here, or the rest of this one): Stockfish plays
 * for you and Maia for the other side, to the end of the game.
 */
async function edFinish() {
  if (!ed || ed.waiting) return;
  if (ed.filling) { edStopFill(); return; }
  if (ed.mode === "edit") ed.ply = ed.path.length;
  else if (ed.mode === "sandbox") ed.main = ed.path.slice(0, ed.ply);
  else if (edOnSide()) ed.side.moves = ed.side.moves.slice(0, ed.ply - ed.side.at);
  else { edKeepSide(); ed.side = { at: ed.ply, moves: [] }; }
  edRebuild();
  const token = ed;
  ed.filling = true;
  renderEditor();
  while (ed === token && ed.filling && !edOver(ed.path.length) && ed.path.length < MAX_PLIES) {
    const moves = ed.path.slice(), pos = ed.positions[moves.length];
    let uci = null;
    try { uci = await edEngineMove(moves, pos, "study"); } catch { /* stop below */ }
    if (ed !== token || !ed.filling) break;
    const m = uci && pos.moveFromUci(uci);
    if (!m) { toast("Couldn't play on from here."); break; }
    if (ed.mode === "analysis") ed.side.moves.push(uci);
    else ed.main.push(uci);
    edRebuild();
    ed.ply = ed.path.length;
    renderEditor(slide(m));
  }
  if (ed === token) {
    ed.filling = false;
    if (ed.mode === "analysis" && ed.side && !ed.side.moves.length) { ed.side = null; edRebuild(); }
    edSaveSandbox();
    renderEditor();
    edLookup();
  }
}

function edStopFill() {
  if (!ed) return;
  ed.filling = false;
  if (stockfish) stockfish.stop();
  renderEditor();
}

/** Cut: the moves after the position on screen go (in analysis, only a sideline's). */
function edCut() {
  if (!ed || ed.filling || ed.waiting || ed.ply >= ed.path.length) return;
  if (ed.mode === "analysis") {
    if (!ed.side || ed.ply < ed.side.at) return;
    ed.side.moves = ed.side.moves.slice(0, ed.ply - ed.side.at);
    if (!ed.side.moves.length) ed.side = null;
  } else {
    ed.main = ed.path.slice(0, ed.ply);
    edSaveSandbox();
  }
  edRebuild();
  renderEditor();
}

function edStep(delta) {
  if (!ed || ed.filling) return;
  ed.ply = Math.max(0, Math.min(ed.path.length, ed.ply + delta));
  renderEditor();
  edLookup();
}

/** Sandbox: play the rest of the study this position is in (the one most of them follow). */
function edFollow() {
  if (!ed || ed.filling || ed.waiting) return;
  const pick = studyMoves(studies(), edPos()).next[0];
  if (!pick) return;
  ed.main = [...ed.path.slice(0, ed.ply), ...pick.game.moves.slice(pick.ply)];
  edRebuild();
  edSaveSandbox();
  renderEditor();
  edLookup();
  toast(`Following ${pick.game.name}: ▶ steps through it.`);
}

function edArrows() {
  const pos = edPos();
  const arrows = [];
  const next = ed.path[ed.ply] || (ed.mode === "sandbox" && pos.legalMoves().length ? (studyMoves(studies(), pos).next[0] || {}).uci : null);
  if (next) arrows.push(arrow(next, "hint"));
  const info = edSf.get(edKey());
  if (info && info.best && info.best !== next && (ed.mode !== "edit" || edMine(pos))) arrows.push(arrow(info.best, "best"));
  return arrows;
}

function edHelp() {
  const pos = edPos(), one = ed.part ? "line" : "game";
  if (ed.filling) return "Playing on: Stockfish for you, Maia for the other side.";
  if (ed.waiting) return ed.mode !== "edit" || edMine(pos) ? "Stockfish is thinking…" : "Maia is choosing its move…";
  if (ed.mode === "analysis") {
    return ed.side ? "A sideline: try more moves; Solve plays it on; ↩ Game goes back."
      : "Move a piece to try another move. Every move is judged; blue is Stockfish's best.";
  }
  if (ed.mode === "sandbox") return "Move either side. Green: your study's move. Solve plays on from here; Save keeps it as a study.";
  if (!pos.legalMoves().length || edOver(ed.ply)) return "The game ends here. Save it, or go back and change a move.";
  if (ed.ply < ed.path.length) return `Green: the ${one}'s next move. Play a different move to change the ${one} from here.`;
  return edMine(pos) ? "Your move: play one, or Best for Stockfish's. Finish plays on to the end."
    : "The other side's move: one of Maia's, or play any move for it.";
}

const edScore = (ply) => { const v = edSf.get(edKey(ply)); return v && v.score; };

/** How the move from position i was judged (null if fine, Stockfish's own, or not known yet). */
function edVerdict(i) {
  const before = edSf.get(edKey(i)), after = edSf.get(edKey(i + 1));
  if (!before || !after || !before.score || !after.score) return null;
  if (before.best && ed.path[i] === before.best) return null;
  return judge(before.score, after.score, i % 2 === 0);
}

const moveChip = (pos, uci, small, kind = "") => {
  const m = pos.moveFromUci(uci);
  return m ? `<button type="button" class="chip ${kind}" data-play="${uci}">${pos.san(m)}${small ? `<small>${small}</small>` : ""}</button>` : "";
};

function renderEditor(animate) {
  if (!ed || $("editor").hidden) return;
  const pos = edPos();
  const last = ed.ply > 0 ? ed.path[ed.ply - 1] : null;
  const legal = pos.legalMoves().length > 0;
  edBoard.render({
    pos,
    orientation: (ed.you === "b") !== ed.flipped ? "black" : "white",
    lastMove: last ? { from: parseSquare(last.slice(0, 2)), to: parseSquare(last.slice(2, 4)) } : null,
    check: pos.inCheck() ? pos.kingSquare(pos.turn) : -1,
    interactive: !ed.filling && !ed.waiting && legal,
    showDests: settings.dots,
    animate,
    arrows: edArrows(),
  });
  $("ed-title").textContent = ed.mode === "edit" ? `Edit · ${ed.name}` : ed.mode === "sandbox" ? "Sandbox" : `Analysis · ${ed.name}`;
  $("ed-save").disabled = ed.filling || !ed.path.length || (ed.mode === "edit" && !edDirty());
  $("ed-help").textContent = edHelp();
  edRenderLight();
  $("ed-prev").disabled = ed.filling || ed.ply === 0;
  $("ed-next").disabled = ed.filling || ed.ply >= ed.path.length;
  $("ed-best").disabled = ed.filling || ed.waiting || !legal;
  $("ed-cut").disabled = ed.filling || ed.waiting || ed.ply >= ed.path.length || (ed.mode === "analysis" && !(ed.side && ed.ply >= ed.side.at));
  const finish = $("ed-finish");
  const [word, sub] = ed.mode === "edit" ? ["Finish", "to the end"] : ["Solve", "from here"];
  const from = ed.mode === "edit" ? ed.path.length : ed.ply;
  finish.classList.toggle("running", ed.filling);
  finish.innerHTML = ed.filling ? "<b>Stop</b><span>playing on…</span>" : `<b>${word}</b><span>${sub}</span>`;
  finish.disabled = !ed.filling && (ed.waiting || edOver(from) || from >= MAX_PLIES);
}

/** Everything but the pieces (so a piece being dragged isn't dropped). */
function edRenderLight() {
  if (!ed) return;
  renderEdInfo();
  renderEdChips();
  renderEdStudy();
  renderEdMoves();
  edBoard.drawArrows(edArrows());
}

function renderEdInfo() {
  const pos = edPos();
  const sc = edScore(ed.ply);
  let evalText = "…", black = false;
  if (!pos.legalMoves().length) { evalText = pos.inCheck() ? "Mate" : "Draw"; black = pos.inCheck() && pos.turn === WHITE; }
  else if (sc) { evalText = formatScore(sc); black = "mate" in sc ? sc.mate < 0 : sc.cp < 0; }
  let note = `<span class="muted">The start</span>`;
  if (ed.ply > 0) {
    const i = ed.ply - 1;
    const label = `<b>${edMoveLabel(i)}</b>`;
    const verdict = edVerdict(i);
    const before = edSf.get(edKey(i));
    const bm = before && before.best && ed.positions[i].moveFromUci(before.best);
    if (verdict) note = `${label} ${VERDICT_WORDS[verdict]}${bm ? `<span class="muted">best ${ed.positions[i].san(bm)}</span>` : ""}`;
    else if (bm && ed.path[i] === before.best) note = `${label}<span class="muted">best move</span>`;
    else note = label;
  }
  const progress = ed.filling ? `move ${Math.ceil(ed.path.length / 2)}` : ed.pass ? `game ${ed.pass.done}/${ed.pass.total}` : "";
  $("ed-info").innerHTML = `<span class="eval${black ? " black" : ""}" title="Evaluation (White's view)">${evalText}</span>` +
    `<span class="note">${note}</span>${progress ? `<span class="progress">${progress}</span>` : ""}`;
}

/** Moves to try: Stockfish's best three, Maia's most likely three (the other side), sidelines tried here. */
function renderEdChips() {
  const pos = edPos(), k = edKey();
  let html = "";
  if (ed.mode === "analysis" && ed.side) html += `<button type="button" class="chip back" data-back>↩ Game</button>`;
  if (pos.legalMoves().length) {
    if (ed.mode !== "edit" || edMine(pos)) {
      const v = edSf.get(k);
      html += `<span class="muted">Stockfish</span>` + (v && v.lines ? v.lines.map((l) => moveChip(pos, l.uci, formatScore(l.score), "best")).join("") : `<span class="muted">…</span>`);
    }
    if (ed.mode !== "analysis" && !edMine(pos)) {
      const top = edMaia.get(edMaiaKey(k));
      html += `<span class="muted">Maia ${edElo()}</span>` + (top ? top.map((t) => moveChip(pos, t.uci, pctText(t.p))).join("")
        : `<span class="muted">${engine.status === "downloading" ? `loading ${Math.round((100 * engine.loaded) / engine.total)}%` : engine.status === "error" ? "couldn't be loaded" : "…"}</span>`);
    }
    const tried = ed.mode === "analysis" && !edOnSide() && ed.tried.get(ed.ply);
    if (tried) {
      const others = [...tried.keys()].filter((u) => u !== ed.path[ed.ply]);
      if (others.length) {
        html += `<span class="muted">Tried</span>` + others.map((u) => {
          const after = edSf.get([...ed.path.slice(0, ed.ply), u].join(" "));
          return moveChip(pos, u, after && after.score ? formatScore(after.score) : "", "tried");
        }).join("");
      }
    }
  }
  $("ed-chips").innerHTML = html;
}

/** Sandbox: is the position in your studies, and what do they play here? */
function renderEdStudy() {
  const el = $("ed-study");
  el.hidden = ed.mode !== "sandbox";
  if (el.hidden) return;
  const pos = edPos();
  const { hits, next } = studyMoves(studies(), pos);
  if (!hits.length) {
    const can = pos.legalMoves().length && !edOver(ed.ply);
    el.innerHTML = `<span class="study-tag off">Not in your studies</span>${can ? `<button type="button" class="chip" data-solve>Solve from here ▸</button>` : ""}`;
    return;
  }
  const first = hits[0].game;
  let html = `<span class="study-tag">In your studies</span><button type="button" class="chip" data-open="${esc(first.key)}">${esc(first.name)}${hits.length > 1 ? ` +${hits.length - 1}` : ""}</button>`;
  if (next.length) {
    html += `<span class="muted">plays</span>` + next.slice(0, 4).map((n) => moveChip(pos, n.uci, next.length > 1 ? String(n.count) : "", "study")).join("") +
      `<button type="button" class="chip" data-follow>Follow ▸</button>`;
  } else {
    html += `<span class="muted">where it ends</span>`;
  }
  el.innerHTML = html;
}

function renderEdMoves() {
  const el = $("ed-moves");
  let html = "";
  ed.sans.forEach((san, i) => {
    const sideMove = !!ed.side && i >= ed.side.at;
    if (i % 2 === 0) html += `<span class="num">${i / 2 + 1}.</span>`;
    else if (sideMove && i === ed.side.at) html += `<span class="num">${Math.floor(i / 2) + 1}...</span>`;
    const verdict = ed.mode === "analysis" && edVerdict(i);
    const cls = [i + 1 === ed.ply && "cur", sideMove && "var"].filter(Boolean).join(" ");
    html += `<button type="button" data-ply="${i + 1}"${cls ? ` class="${cls}"` : ""}>${san}${verdict ? `<span class="glyph ${verdict}">${GLYPHS[verdict]}</span>` : ""}</button>`;
  });
  if (!ed.sans.length) html = `<span class="hint">${ed.mode === "sandbox" ? "Move either side to start." : "Play the first move on the board, or tap one of the moves above."}</span>`;
  const end = ed.path.length && gameResult(ed.positions);
  if (end) html += `<span class="result">${end.result.replace("1/2-1/2", "½–½")}</span>`;
  el.innerHTML = html;
  const cur = el.querySelector(".cur") || (ed.ply === 0 ? el.firstElementChild : el.lastElementChild);
  if (cur) el.scrollLeft = cur.offsetLeft - el.clientWidth / 2 + cur.offsetWidth / 2;
}

/** Save: editing changes the study; the sandbox and analysis keep the moves on the board as a new study. */
async function edSave() {
  if (!ed || ed.filling || !ed.path.length) return;
  if (ed.mode === "edit") { await edSaveEdit(); return; }
  const { part } = ed, ownCount = games(part).filter((g) => g.custom).length;
  const suggested = ed.mode === "analysis" ? `${ed.name}${ed.side ? `, ${edMoveLabel(ed.side.at)}` : ""}` : `Study ${ownCount + 1}`;
  const r = await askName({
    title: "Save as a study", value: suggested, actions: [["save", "Save"]],
    note: `All the moves on the board, from the first, go into your studies${part ? ` as ${colour(part)} in the attacking openings` : ""}, to train, test and review like the others.`,
  });
  if (!r || !ed) return;
  const now = new Date().toISOString();
  const key = "c" + Date.now().toString(36);
  store.lines[key] = { name: r.name || suggested, moves: ed.path.slice(), created: now, updated: now, ...(part ? { attack: part } : {}) };
  invalidateStudies();
  save();
  renderEditor();
  toast(`Saved as a study: ${store.lines[key].name}`, { label: "Open", fn: () => { ed = null; showPart(part); showLibrary(); openLine(gameByKey(key)); } });
}

/** Editing: your version of a library game, changes to your own study, or a copy as a new one. */
async function edSaveEdit() {
  const builtIn = !!ed.key && !ed.custom, part = ed.part, it = titleIn(ed);
  const ownCount = games(part).filter((g) => g.custom).length;
  const actions = builtIn ? [["new", "Save as new"], ["save", "Replace"]] : [["new", "Save as new"], ["save", "Save"]];
  const note = builtIn
    ? `Replace: your version takes the place of ${it} (its page can restore the original), and your progress on it starts again. Save as new: ${it} stays as it is and this becomes a study of your own.`
    : "Save: your progress on this study starts again. Save as new: keeps this one as it was.";
  const r = await askName({ title: "Save", value: builtIn && ed.name === ed.title ? "" : ed.name || `Study ${ownCount + 1}`, note, actions });
  if (!r || !ed) return;
  const now = new Date().toISOString();
  let key = ed.key;
  if (r.action === "new") {
    key = "c" + Date.now().toString(36);
    store.lines[key] = { name: r.name || `Study ${ownCount + 1}`, moves: ed.main.slice(), created: now, updated: now, ...(part ? { attack: part } : {}) };
  } else {
    const l = (store.lines[key] ||= {});
    const original = builtIn && libOf(part) ? libOf(part).games.find((g) => g.key === key) : null;
    if (original && original.moves.join(" ") === ed.main.join(" ")) delete l.moves; // the same as the library's
    else l.moves = ed.main.slice();
    l.updated = now;
    if (r.name && (!builtIn || r.name !== ed.title)) l.name = r.name;
    else if (builtIn) delete l.name;
    if (builtIn && !l.name && !l.moves) delete store.lines[key];
    if (edDirty()) resetProgress(key);
  }
  invalidateStudies();
  save();
  ed = null;
  toast("Saved");
  showPart(part);
  showLibrary();
  openLine(gameByKey(key));
}

// ---------- Home ----------

function renderHome() {
  $("level").innerHTML = LEVELS.map((lv) => `<option value="${lv}"${lv === settings.level ? " selected" : ""}>Maia ${lv}</option>`).join("");
  const s = store.stats[settings.level];
  $("level-record").textContent = s ? `${s.w} won · ${s.d} drawn · ${s.l} lost` : "";
  for (const b of $("colors").querySelectorAll("button")) b.setAttribute("aria-checked", String(b.dataset.color === settings.color));
  renderStyleToggle();
  const g = game();
  const resume = $("resume");
  resume.hidden = !(g && !g.result);
  $("home").classList.toggle("resuming", !resume.hidden);
  if (g && !g.result) {
    const n = Math.ceil(g.moves.length / 2);
    const title = g.mode === "train" ? `Continue training: ${lineTitle(g)}` : g.mode === "test" ? `Continue testing: ${lineTitle(g)}` : `Continue vs Maia ${g.level}`;
    resume.innerHTML = `<span class="piece ${g.color === "w" ? "wk" : "bk"}" style="position:static;width:36px;height:36px"></span>
      <span><b>${esc(title)}</b><small>You're ${g.color === "w" ? "White" : "Black"} · ${n ? `move ${n}` : "not started"}</small></span>`;
  }
  renderTrainerCard();
  renderEngineStatus();
}

function renderStyleToggle() {
  for (const b of $("style-toggle").querySelectorAll("button")) b.setAttribute("aria-checked", String(b.dataset.style === settings.style));
}

function renderEngineStatus() {
  const el = $("engine-status");
  el.className = "engine-status";
  if (engine.status === "ready") {
    el.textContent = "";
    el.classList.add("ok");
  } else if (engine.status === "downloading") {
    const mb = (n) => (n / 1e6).toFixed(1);
    el.textContent = `Downloading Maia: ${mb(engine.loaded)} of ${mb(engine.total)} MB`;
  } else if (engine.status === "error") {
    el.textContent = `Couldn't load Maia (${engine.error}).`;
    el.classList.add("bad");
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = "Retry";
    b.onclick = loadMaia;
    el.appendChild(b);
  } else {
    el.textContent = "Loading Maia…";
  }
  const about = $("about-engine");
  if (about) {
    about.textContent = engine.status === "ready"
      ? `${engine.model} is stored on this device and thinks on ${engine.threads === 1 ? "1 thread" : engine.threads + " threads"}.`
      : "";
  }
}

function showHome() {
  showScreen("home");
  renderHome();
  window.scrollTo(0, 0);
}

function showGame() {
  showScreen("game");
  render();
}

// ---------- Settings, dialogs, toast ----------

function applySettings() {
  document.body.dataset.theme = settings.theme;
}

// Form controls by name ("style" can't be read as form.style: that's the element's CSS).
const field = (name) => $("settings").querySelector("form").elements.namedItem(name);

function openSettings() {
  field("style").value = settings.style;
  field("theme").value = settings.theme;
  field("dots").checked = settings.dots;
  field("sound").checked = settings.sound;
  renderRecordSummary();
  $("settings").showModal();
}

function renderRecordSummary() {
  const rows = LEVELS.filter((lv) => store.stats[lv]).map((lv) => {
    const s = store.stats[lv];
    return `<span><b>${lv}</b> ${s.w}W ${s.d}D ${s.l}L</span>`;
  });
  $("record-summary").innerHTML = rows.length ? rows.join("") : "No games finished yet.";
  $("reset-record").hidden = !rows.length;
}

$("settings").addEventListener("change", () => {
  settings.style = field("style").value;
  settings.theme = field("theme").value;
  settings.dots = field("dots").checked;
  settings.sound = field("sound").checked;
  applySettings();
  save();
  renderStyleToggle();
  if (!$("game").hidden) renderBoard();
});

/** A question: resolves true or false. otherLabel: a second thing that can be done, "other" then. */
function confirmDialog(text, okLabel = "OK", otherLabel = "") {
  const d = $("confirm");
  $("confirm-text").textContent = text;
  $("confirm-ok").textContent = okLabel;
  $("confirm-other").textContent = otherLabel;
  $("confirm-other").hidden = !otherLabel;
  d.returnValue = "";
  d.showModal();
  return new Promise((resolve) => d.addEventListener("close", () => resolve(d.returnValue === "other" ? "other" : d.returnValue === "ok"), { once: true }));
}

let toastTimer = 0;
let toastLeaves = false; // it has a button that belongs to the screen on show ("Take back"), so it goes with that
function toast(text, action, ms = action ? 8000 : 2500) {
  const el = $("toast"), dialog = [...document.querySelectorAll("dialog[open]")].pop();
  // An open dialog lies over the whole page, and only what's in it can be seen and pressed. So that's where it's said, until it closes.
  (dialog || document.body).append(el);
  if (dialog) dialog.addEventListener("close", () => { if (el.parentNode === dialog) document.body.append(el); }, { once: true });
  el.textContent = text;
  if (action) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = action.label;
    b.onclick = () => { el.hidden = true; action.fn(); };
    el.appendChild(b);
  }
  el.hidden = !text; // (no text takes it away)
  clearTimeout(toastTimer);
  if (ms) toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

async function copyPgn() {
  const g = game();
  const opponent = training() && !g.slip && !g.offBook ? lineTitle(g) : botName();
  const pgn = toPgn({
    white: g.color === "w" ? "You" : opponent,
    black: g.color === "b" ? "You" : opponent,
    result: g.result ? g.result.result : "*",
    date: g.started.slice(0, 10).replace(/-/g, "."),
    sans,
    event: training() ? `${g.mode === "train" ? "Training" : "Test"}: ${lineTitle(g)}` : `Casual game vs ${botName()}`,
  });
  try {
    await navigator.clipboard.writeText(pgn);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = pgn;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  toast("PGN copied");
}

// ---------- Sound ----------

let audio = null;
function sound(kind) {
  if (!settings.sound) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    const t0 = audio.currentTime + 0.005;
    const knock = (t, freq, vol, len) => {
      const o = audio.createOscillator();
      const gain = audio.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(freq, t);
      o.frequency.exponentialRampToValueAtTime(freq * 0.45, t + len);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(gain).connect(audio.destination);
      o.start(t);
      o.stop(t + len + 0.02);
    };
    if (kind === "move") knock(t0, 440, 0.22, 0.07);
    else if (kind === "capture") { knock(t0, 330, 0.28, 0.08); knock(t0 + 0.045, 250, 0.2, 0.08); }
    else if (kind === "wrong") { knock(t0, 170, 0.26, 0.12); knock(t0 + 0.11, 150, 0.22, 0.16); }
    else if (kind === "end") [523, 659, 784].forEach((f, i) => knock(t0 + i * 0.1, f, 0.1, 0.4));
  } catch { /* no audio */ }
}
// Browsers only allow sound after a tap: wake the audio on the first one.
document.addEventListener("pointerdown", () => {
  if (settings.sound && !audio) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { /* none */ } }
}, { once: true });

// ---------- No zooming ----------
// The viewport tag and touch-action in app.css switch zooming off, but Safari on iPhone still
// zooms on a pinch, and can take tapping a piece and then a square for a double tap.
// (The course is for reading: there you may zoom. Whoever comes back from it zoomed in can zoom out again.)
const zoomed = () => !!window.visualViewport && window.visualViewport.scale > 1.01;
const mayZoom = () => inCourse() || zoomed();
if (window.visualViewport) window.visualViewport.addEventListener("resize", () => document.documentElement.classList.toggle("zoomed", zoomed()));
for (const type of ["gesturestart", "gesturechange", "gestureend"]) {
  document.addEventListener(type, (e) => { if (!mayZoom()) e.preventDefault(); }, { passive: false });
}
let lastTouchEnd = -Infinity;
document.addEventListener("touchend", (e) => {
  if (mayZoom()) return;
  const el = e.target instanceof Element ? e.target : e.target.parentElement;
  const quick = e.timeStamp - lastTouchEnd < 500;
  lastTouchEnd = e.timeStamp;
  if (!el || !e.cancelable) return;
  // Cancelling a touch cancels its click too. The board uses pointer events, not clicks, so its
  // touches are always cancelled; elsewhere only a quick second tap is, and never on a control.
  if (el.closest("#board") || (quick && !el.closest("button, a, input, select, textarea, label, summary"))) {
    e.preventDefault();
  }
}, { passive: false });

// ---------- The tabs, and the course ----------
// Learn is the course in coach/app/: its lessons, and the knowledge behind them. Puzzles (puzzles/app/) is a tab of its own
// that lives with it, on the same board. They're loaded when they're first wanted. Their screens go by the address after the
// #, so Back works there; what a page should have only one of, they get from here.

let half = "app";      // the half of the page on show: "app" or "course"
let course = null;     // { show, hide } once it has started
let starting = null;   // the promise of it
const leads = { learn: "#/", puzzles: "#/puzzles" }; // where the course's tabs lead: to the screen of theirs that was on show last
let appScroll = 0;     // how far down the app was when the course took its place
let onShow = Promise.resolve(), nowOnShow = () => {}; // for work that waits until the app is on show again
const inCourse = () => half === "course";

/** Fetch a part of the app that's wanted now. If it doesn't arrive, ask again: Python's little server turns callers away when many files are asked for at once. */
const part = (get, tries = 3) => get().catch((err) => { if (tries < 2) throw err; return new Promise((go) => setTimeout(go, 400)).then(() => part(get, tries - 1)); });

const courseHost = {
  part,
  settings, // the board's colours, the dots, the sounds and how Maia picks its moves are the same everywhere
  saveSettings() { applySettings(); save(); },
  maia: { engine, load: loadMaia, post: (m) => worker.postMessage(m), listen: (fn) => maiaListeners.add(fn) },
  stockfish: theStockfish,
  confirm: confirmDialog,
  ask: (title, value, ok) => askName({ title, value, actions: [["ok", ok]] }).then((r) => r && r.name),
  toast: (text, ms) => toast(text, null, ms),
  /** The course tells which tab its screen belongs to ("" for one inside a tab, without them), and the address that tab should lead back to. */
  tabs(tab, address) { showTabs(tab); if (tab) leads[tab] = address; },
};

/** The tabs, with the current one marked; "" on the screens inside a tab (a game, a lesson), which need the room. */
function showTabs(current) {
  const root = document.documentElement;
  if (current) root.dataset.tabs = current; else delete root.dataset.tabs;
  $("tabs").hidden = !current;
  for (const b of $("tabs").querySelectorAll("button")) {
    if (b.dataset.tab === current) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  }
}

history.scrollRestoration = "manual"; // each half puts its screens back where they were (the browser would first move the one on show)
const viewport = document.querySelector('meta[name="viewport"]');
const VIEWPORTS = { app: viewport.content, course: "width=device-width, initial-scale=1, viewport-fit=cover" };

/** Swap the halves. The course's styles only count while it's on show, so neither can upset the other's. */
function setHalf(which) {
  for (const d of document.querySelectorAll("dialog[open]")) d.close(); // (it belongs to the half that goes)
  half = which;
  document.documentElement.dataset.half = which;
  for (const sheet of document.querySelectorAll(".course-css")) sheet.media = which === "course" ? "all" : "not all";
  viewport.content = VIEWPORTS[which];
}

async function showCourse() {
  if (!inCourse()) {
    appScroll = window.scrollY;
    cancelThinking(); // Maia's move in a game is asked for again when the app is back
    if (ed && ed.filling) edStopFill();
    onShow = new Promise((resolve) => { nowOnShow = resolve; });
    setHalf("course");
    showTabs(location.hash.startsWith("#/puzzles") ? "puzzles" : "learn");
  }
  try {
    starting ||= part(() => import("../coach/app/main.js")).then((m) => m.start(courseHost));
    course = await starting;
    if (inCourse()) course.show();
  } catch (err) {
    console.warn(err);
    starting = null;
    if (!inCourse()) return;
    $("page").innerHTML = `<section class="center"><h1>The course couldn't be loaded</h1><p class="muted">${esc((err && err.message) || err)}</p>
      <div class="actions"><button type="button" class="primary" id="course-again">Try again</button></div></section>`;
    $("course-again").onclick = () => location.reload();
  }
}

const screenOnShow = () => Object.keys(SCREENS).find((id) => !$(id).hidden);

/** Draw the app's screen again. */
function redraw() {
  ({ home: renderHome, library: renderLibrary, game: render, editor: renderEditor })[screenOnShow()]();
}

/** The app again, as it was left. */
function showApp() {
  if (!inCourse()) return;
  if (course) course.hide();
  setHalf("app");
  document.title = "Maia Offline";
  nowOnShow();
  loadMaia(); // (not yet, if the page was opened at a lesson)
  const screen = screenOnShow();
  showTabs(SCREENS[screen]);
  redraw();
  if (screen === "game") maybeBotMove();
  else if (screen === "editor") edLookup();
  window.scrollTo(0, appScroll);
}

/** Out of the course by a tab. Its screen stays in the history, for Back. */
function leaveCourse() {
  if (!inCourse()) return;
  history.pushState(null, "", location.pathname + location.search);
  showApp();
}

window.addEventListener("hashchange", () => { if (location.hash.startsWith("#/")) showCourse(); else showApp(); });

$("tabs").addEventListener("click", async (e) => {
  const b = e.target.closest("button[data-tab]"), tab = b && b.dataset.tab;
  if (!b) return;
  if (e.detail > 0) b.blur(); // after a click with the mouse, Enter means "go on" in the lessons, not this tab again
  if (leads[tab]) {
    if (document.documentElement.dataset.tabs === tab) window.scrollTo(0, 0); else location.hash = leads[tab];
    return;
  }
  // A study with changes that aren't saved may be behind the lessons (they got there with Back).
  if (inCourse() && edDirty()) { leaveCourse(); if (!(await edLeave())) return; }
  if (tab === "play") showHome();
  else { forgetErrors(); showLibrary(); }
});

// ---------- Wiring ----------

$("level").addEventListener("change", () => {
  settings.level = Number($("level").value);
  save();
  renderHome();
});
$("style-toggle").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-style]");
  if (!b) return;
  settings.style = b.dataset.style;
  save();
  renderStyleToggle();
});
$("colors").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-color]");
  if (!b) return;
  settings.color = b.dataset.color;
  save();
  renderHome();
});
$("play").addEventListener("click", async () => {
  const g = game();
  if (g && !g.result && mode() === "play" && g.moves.length >= 2 &&
      !(await confirmDialog(`Leave your game against Maia ${g.level}? It won't count.`, "New game"))) return;
  startGame(settings.level, settings.color);
});
$("resume").addEventListener("click", () => { showGame(); maybeBotMove(); });
$("open-library").addEventListener("click", () => { forgetErrors(); showLibrary(); });
$("home-settings").addEventListener("click", openSettings);
$("game-settings").addEventListener("click", openSettings);
$("library-settings").addEventListener("click", openSettings);
const leaveGame = () => (game() && game().lineKey ? showItsLibrary() : showHome()); // (a game from the trainer leads back there)
$("back").addEventListener("click", leaveGame);
$("undo").addEventListener("click", takeBack);
$("flip").addEventListener("click", () => { flipped = !flipped; render(); });
$("resign").addEventListener("click", resign);
$("new-game").addEventListener("click", leaveGame);
$("result").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-act]");
  if (!b) return;
  const g = game();
  const act = b.dataset.act;
  if (act === "rematch") startGame(g.level, settings.color);
  else if (act === "home") showHome();
  else if (act === "library") showItsLibrary();
  else if (act === "on") playOn();
  else if (act === "pgn") copyPgn();
  else if (act === "close") { resultHidden = true; renderResult(); }
  else if (act === "analyse") openAnalysis();
  else if (act === "train" || act === "test") restartLine(act);
  else if (act === "review" || act === "learn") {
    startNext(act, gamePart(g));
  }
});
$("reset-record").addEventListener("click", async () => {
  $("settings").close();
  if (await confirmDialog("Forget your wins, draws and losses against every bot?", "Reset")) {
    store.stats = {};
    save();
    renderHome();
  }
});

// Opening library
/** What's next in a part: the game most overdue for a review ("review"), or the first that isn't learned yet ("learn"). */
function startNext(what, part = partOn()) {
  const all = games(part), side = sideOf(part);
  const next = what === "review" ? dueGames(all, store.progress, side)[0] : nextNew(all, store.progress, side);
  if (next) startLine(next, what === "review" ? "test" : "train");
}
$("learn-next").addEventListener("click", () => startNext("learn"));
$("review-due").addEventListener("click", () => startNext("review"));
$("train-set").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-set]");
  if (!b) return;
  settings.trainSet = b.dataset.set;
  save();
  forgetErrors();
  showLibrary();
});
$("train-side").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-side]");
  if (!b) return;
  settings[partOn() ? "attackSide" : "trainSide"] = b.dataset.side;
  save();
  renderLibrary();
});
$("train-level").addEventListener("change", () => {
  settings.trainLevel = Number($("train-level").value);
  save();
});
/** Look around in the tree of the part on show: at the branch point after these moves. toTop: with that at the top of the screen. */
function browseTo(moves, toTop = false) {
  paths[partOn()] = moves;
  renderBrowse();
  const el = $("browse-path");
  if (toTop || el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" }); // (further down they may have been in a longer list)
}
$("browse").addEventListener("click", (e) => {
  const b = e.target.closest("button"), part = partOn(), lib = libOf(part);
  if (!b || !lib) return;
  if (b.dataset.key) openLine(gameByKey(b.dataset.key));
  else if (b.dataset.choice) browseTo(choicesAt(lib, paths[part])[Number(b.dataset.choice)].to);
  else if (b.dataset.opening) browseTo(pageOf(lib, lib.openings[Number(b.dataset.opening)]), true); // (its page has a good deal to say)
});
$("browse-path").addEventListener("click", (e) => {
  const part = partOn(), lib = libOf(part);
  if (!lib || !e.target.closest("button[data-up]")) return;
  const up = parentBranch(lib, paths[part]);
  browseTo(part && !openingOf(lib, up) ? [] : up); // (above an opening is the list of them)
});
$("filters").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-filter]");
  if (!b) return;
  libraryFilter = b.dataset.filter;
  renderLibrary();
});
$("search").addEventListener("input", () => {
  librarySearch = $("search").value;
  renderBrowse();
});
$("new-line").addEventListener("click", () => openSandbox("library"));
$("home-sandbox").addEventListener("click", () => openSandbox("home"));
$("line-sheet").addEventListener("close", () => {
  const v = $("line-sheet").returnValue;
  if (!sheetGame) return;
  if (v === "train" || v === "test") startLine(sheetGame, v);
  else if (v === "edit") openEditor(sheetGame);
});
$("line-rename").addEventListener("click", () => { if (sheetGame) renameGame(sheetGame); });
$("line-restore").addEventListener("click", () => { if (sheetGame) restoreGame(sheetGame); });
$("line-delete").addEventListener("click", () => { if (sheetGame) deleteGame(sheetGame); });
$("name-input").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  e.preventDefault(); // Enter means the main action, not the first button (Cancel)
  const buttons = $("name-actions").querySelectorAll("button");
  $("name-dialog").close(buttons[buttons.length - 1].value);
});
$("backup").addEventListener("click", backup);
$("restore").addEventListener("click", () => $("restore-file").click());
$("restore-file").addEventListener("change", () => {
  const file = $("restore-file").files[0];
  $("restore-file").value = "";
  if (file) restoreBackup(file);
});

// Editor
$("ed-back").addEventListener("click", edBack);
$("ed-save").addEventListener("click", edSave);
$("ed-prev").addEventListener("click", () => edStep(-1));
$("ed-next").addEventListener("click", () => edStep(1));
$("ed-best").addEventListener("click", edBest);
$("ed-finish").addEventListener("click", edFinish);
$("ed-cut").addEventListener("click", edCut);
$("ed-flip").addEventListener("click", () => { if (ed) { ed.flipped = !ed.flipped; renderEditor(); } });
$("ed-moves").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-ply]");
  if (!b || !ed || ed.filling) return;
  ed.ply = Number(b.dataset.ply);
  renderEditor();
  edLookup();
});
$("ed-chips").addEventListener("click", (e) => {
  if (!ed || ed.filling || ed.waiting) return;
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.play) edPlay(b.dataset.play);
  else if ("back" in b.dataset) edBackToGame();
});
$("ed-study").addEventListener("click", (e) => {
  if (!ed || ed.filling || ed.waiting) return;
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.play) edPlay(b.dataset.play);
  else if ("follow" in b.dataset) edFollow();
  else if ("solve" in b.dataset) edFinish();
  else if (b.dataset.open) openLine(gameByKey(b.dataset.open, ed.part));
});

function step(delta) {
  const cur = viewPly ?? positions.length - 1;
  const next = Math.max(0, Math.min(positions.length - 1, cur + delta));
  viewPly = next === positions.length - 1 ? null : next;
  render();
}
$("prev").addEventListener("click", () => step(-1));
$("next").addEventListener("click", () => step(1));
$("moves").addEventListener("click", (e) => {
  if (e.target.closest("button[data-result]")) { resultHidden = false; viewPly = null; render(); return; }
  const b = e.target.closest("button[data-ply]");
  if (!b) return;
  const ply = Number(b.dataset.ply);
  viewPly = ply === positions.length - 1 ? null : ply;
  render();
});
document.addEventListener("keydown", (e) => {
  if (inCourse() || document.querySelector("dialog[open]")) return;
  if (!$("editor").hidden && !(e.target instanceof HTMLInputElement)) {
    if (e.key === "ArrowLeft") { edStep(-1); e.preventDefault(); }
    else if (e.key === "ArrowRight") { edStep(1); e.preventDefault(); }
    return;
  }
  if ($("game").hidden) return;
  if (e.key === "ArrowLeft") { step(-1); e.preventDefault(); }
  else if (e.key === "ArrowRight") { step(1); e.preventDefault(); }
  else if (e.key === "Home") { viewPly = positions.length > 1 ? 0 : null; render(); }
  else if (e.key === "End") { viewPly = null; render(); }
});

// ---------- Offline support ----------

if ("serviceWorker" in navigator && (location.protocol === "https:" || ["localhost", "127.0.0.1"].includes(location.hostname))) {
  const hadController = !!navigator.serviceWorker.controller;
  // The lessons, guides and puzzles are stored for later as well: those that aren't yet, or have changed. And the app's own files, if they've gone.
  const keepCourse = () => { const sw = navigator.serviceWorker.controller; if (sw) sw.postMessage("keep the course"); };
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController) toast("A new version is ready.", { label: "Reload", fn: () => location.reload() }, 0);
    renderEngineStatus();
    keepCourse();
  });
  keepCourse();
}

// ---------- Start ----------

applySettings();
if (game()) rebuild();
const unfinished = !!game() && !game().result;
if (location.hash.startsWith("#/")) {
  setScreen(unfinished ? "game" : "home"); // what's behind the course
  showCourse();
} else {
  loadMaia();
  if (unfinished) {
    showGame();
    maybeBotMove();
  } else {
    showHome();
  }
}
// The course's code comes along when nothing else is going on, and the puzzles' after it: then their tabs open at once, and
// they're of the same version as the rest even if the app is updated meanwhile. Maia's network comes last, if it was here and has gone.
(window.requestIdleCallback || ((fn) => setTimeout(fn, 3000)))(() => part(() => import("../coach/app/main.js")).then(() => part(() => import("../puzzles/app/main.js"))).catch(() => {}).then(() => keepMaia(engine, loadMaia)));
for (const name of Object.keys(SETS)) {
  const show = () => {
    if (!$("home").hidden) renderTrainerCard();
    renderLibrary();
    if (!$("game").hidden) renderNote();
  };
  ensureSet(name).then(show, show);
}
