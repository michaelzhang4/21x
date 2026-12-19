// Maia Offline: screens, game flow, settings and saving. The chess rules are in rules.js, the
// board in board.js, Maia runs in engine-worker.js, the opening library is read in library.js and
// Stockfish analyses games in analysis.js.
//
// A game is played in one of three modes: "play" (against Maia), or with a game from the opening
// library, "train" (the app plays the game's moves for the other side and an arrow shows yours;
// other moves aren't accepted) and "test" (you play from memory; the other side keeps to the game
// until you leave it, then Maia plays on).
import {
  BLACK, WHITE, PAWN, KNIGHT, BISHOP, ROOK, QUEEN, CAPTURE, CASTLE, PROMOTION,
  Position, gameResult, moveToUci, parseSquare, toPgn,
} from "./rules.js";
import { BoardView, pieceClass } from "./board.js";
import { LEVELS, MODEL_BYTES } from "./config.js";
import {
  LIBRARY_URL, readLibrary, choicesAt, parentBranch, formatLine, bookAnalysis, recordTest,
  recordTraining, isLearned, isDue, nextNew, dueGames, today, addDays,
} from "./library.js";
import { Stockfish, DEPTH, toWhite, formatScore, judge, GLYPHS, stored, store as keepAnalysis } from "./analysis.js";

const $ = (id) => document.getElementById(id);
const STORE_KEY = "maia-offline/v1";
const DEFAULT_SETTINGS = {
  level: 1200, color: "random", style: "human", dots: true, sound: true, theme: "wood",
  trainSide: "b", trainLevel: 2500,
};

// ---------- Saved state ----------

function loadStore() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY));
    if (s && typeof s === "object") {
      return {
        settings: { ...DEFAULT_SETTINGS, ...s.settings }, stats: s.stats || {}, game: s.game || null,
        progress: s.progress || {}, // opening library: "b:g012" -> { trained, tests, passed, streak, due, ... }
      };
    }
  } catch { /* fall through */ }
  return { settings: { ...DEFAULT_SETTINGS }, stats: {}, game: null, progress: {} };
}
const store = loadStore();
const settings = store.settings;
if (!LEVELS.includes(settings.level)) settings.level = DEFAULT_SETTINGS.level;
if (!LEVELS.includes(settings.trainLevel)) settings.trainLevel = DEFAULT_SETTINGS.trainLevel;
if (!["w", "b"].includes(settings.trainSide)) settings.trainSide = DEFAULT_SETTINGS.trainSide;
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { /* private mode or full */ }
}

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
/** The library game's next move while the player is still on its line, else null. */
function bookMove() {
  const g = game();
  if (!g || !g.line || g.offBook) return null;
  return g.moves.length < g.line.length ? g.line[g.moves.length] : null;
}
const botName = () => `Maia ${game().level}`;
/** Who the player is up against: the library game while on its line, else Maia. */
const opponentName = () => (onBook() ? `Game #${game().lineNo}` : botName());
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

const engine = { status: "loading", loaded: 0, total: MODEL_BYTES, cached: false, error: "", model: "", threads: 1 };
const worker = new Worker(new URL("./engine-worker.js", import.meta.url), { type: "module" });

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
      ports.push(channel.port2);
    } catch {
      break; // the engine manages with fewer
    }
  }
  return ports;
}
worker.onmessage = (e) => {
  const m = e.data;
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
  renderEngineStatus();
  if (!$("game").hidden) renderPlayers();
};
worker.onerror = (e) => {
  engine.status = "error";
  engine.error = e.message || "The engine stopped";
  thinking = false;
  pending = null;
  renderEngineStatus();
};
const helperPorts = startHelpers();
worker.postMessage({ type: "load", ports: helperPorts }, helperPorts);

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
  stopAnalysis();
  const color = colorChoice === "random" ? (Math.random() < 0.5 ? "w" : "b") : colorChoice;
  store.game = { mode: "play", level, color, moves: [], result: null, recorded: false, started: new Date().toISOString() };
  flipped = false;
  resultHidden = false;
  rebuild();
  save();
  showGame();
  maybeBotMove();
}

/** Train or test a library game: entry is one of library.games (or the same shape). */
function startLine(entry, kind, side = settings.trainSide) {
  cancelThinking();
  stopAnalysis();
  store.game = {
    mode: kind, level: settings.trainLevel, color: side, moves: [], line: entry.moves.slice(),
    lineNo: entry.no, lineKey: `${side}:${entry.key}`,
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
  const entry = (library && library.games.find((x) => x.key === key)) || { moves: g.line, no: g.lineNo, key };
  startLine(entry, kind, side);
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
      toast(`Not this one: the game plays ${expectedSan}.`);
      return;
    }
    // Test: off the line from here on, and Maia plays on.
    const n = Math.floor(g.moves.length / 2) + 1;
    const at = `${n}${pos.turn === BLACK ? "..." : "."}`;
    g.offBook = { ply: g.moves.length, played: moveToUci(move), expected };
    if (!g.slip) g.slip = { ...g.offBook, playedSan: at + pos.san(move), expectedSan: at + expectedSan };
    toast(`Off the line: the game plays ${expectedSan}. ${botName()} plays on.`, { label: "Take back", fn: takeBack });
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
  renderBoard(animate);
  renderPlayers();
  renderAnalysis();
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
  const a = currentAnalysis();
  if (a && a.bests[ply]) arrows.push(arrow(a.bests[ply], "best"));
  board.render({
    board: pos.board,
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
  $("game-title").textContent = mode() === "train" ? `Train · game #${g.lineNo}` : mode() === "test" ? `Test · game #${g.lineNo}` : `vs ${botName()}`;
}

function startHint() {
  const g = game();
  if (mode() === "train") return playerToMove() ? "Play the move the arrow shows." : `Game #${g.lineNo}: play the moves the arrows show.`;
  if (mode() === "test") return `Game #${g.lineNo} from memory.${playerToMove() ? " Your move." : ""}`;
  return playerToMove() ? "You start. Make your first move." : `${botName()} plays White.`;
}

function renderMoves() {
  const el = $("moves");
  const cur = viewPly ?? positions.length - 1;
  const g = game();
  const a = currentAnalysis();
  let html = "";
  sans.forEach((san, i) => {
    if (i % 2 === 0) html += `<span class="num">${i / 2 + 1}.</span>`;
    const verdict = a && verdictAt(a, i);
    const cls = [i + 1 === cur && "cur", g && g.slip && g.slip.ply === i && "off"].filter(Boolean).join(" ");
    html += `<button type="button" data-ply="${i + 1}"${cls ? ` class="${cls}"` : ""}>${san}${verdict ? `<span class="glyph ${verdict}">${GLYPHS[verdict]}</span>` : ""}</button>`;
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

/** What to do after a passed test: the next review if one's due, else the next new game. */
function nextAction() {
  if (!library) return null;
  const due = dueGames(library, store.progress, settings.trainSide);
  if (due.length) return ["review", `Review #${due[0].no}`];
  const n = nextNew(library, store.progress, settings.trainSide);
  return n ? ["learn", `Learn #${n.no}`] : null;
}

/** The result card: { title, reason, record, actions: [[action, label]] } (the first is the main one). */
function resultText() {
  const g = game();
  if (g.mode === "train") {
    return {
      title: `Game #${g.lineNo}: done`,
      reason: g.slips ? `${g.slips} wrong ${g.slips === 1 ? "try" : "tries"} on the way` : "Every move right",
      record: progressLine(g.lineKey),
      actions: [["test", "Test it"], ["train", "Train again"]],
    };
  }
  if (g.mode === "test") {
    if (g.passed) {
      const p = store.progress[g.lineKey];
      return {
        title: `You know game #${g.lineNo}!`,
        reason: `Played from memory to the end. Next review ${whenText(p && p.due)}.`,
        record: progressLine(g.lineKey),
        actions: [nextAction() || ["library", "Library"], ["test", "Test again"]],
      };
    }
    if (!g.slip) {
      return { title: "Test stopped", reason: "Before the end of the game", record: progressLine(g.lineKey), actions: [["train", "Train it"], ["test", "Test again"]] };
    }
    const o = outcomeText();
    return {
      title: o.title,
      reason: o.reason,
      record: `You left the line with ${g.slip.playedSan}; the game plays ${g.slip.expectedSan}.`,
      actions: [["train", "Train it"], ["test", "Test again"]],
    };
  }
  const o = outcomeText();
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
    `<button type="button" data-act="${act}"${i === 0 ? ' class="primary"' : ""}>${label}</button>`).join("");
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

// ---------- Analysis (Stockfish) ----------

let stockfish = null;
let analysis = null; // { id (the game's start time), evals, bests (per position), done, total, running, error }
const currentAnalysis = () => (analysis && game() && analysis.id === game().started ? analysis : null);

function stopAnalysis() {
  if (analysis && analysis.running && stockfish) stockfish.stop();
  analysis = null;
}

/** How the move from position i was judged (null if fine, Stockfish's own, or not known yet). */
function verdictAt(a, i) {
  if (!a.evals[i] || !a.evals[i + 1]) return null;
  if (a.bests[i] && game().moves[i] === a.bests[i]) return null;
  return judge(a.evals[i], a.evals[i + 1], i % 2 === 0);
}

async function startAnalysis() {
  const g = game();
  if (!g) return;
  resultHidden = true;
  if (currentAnalysis()) { render(); return; }
  const moves = g.moves.slice(), ps = positions.slice();
  const a = { id: g.started, evals: new Array(ps.length).fill(null), bests: new Array(ps.length).fill(null), done: 0, total: ps.length, running: true, error: "" };
  analysis = a;
  render();
  if (training()) await ensureLibrary().catch(() => {});
  const finished = (i) => !!a.evals[i] && (!!a.bests[i] || !ps[i].legalMoves().length);
  const count = () => { a.done = ps.filter((_, i) => finished(i)).length; };
  // What's known already: the end of the game, the opening library, earlier analysis.
  for (let i = 0; i < ps.length; i++) {
    const pos = ps[i];
    if (!pos.legalMoves().length) { a.evals[i] = { cp: pos.inCheck() ? (pos.turn === BLACK ? 100000 : -100000) : 0 }; continue; }
    const book = library && bookAnalysis(library, moves.slice(0, i));
    if (book) { a.evals[i] = book.score; if (book.best) a.bests[i] = book.best; }
    if (!finished(i)) {
      const s = await stored(pos.key());
      if (analysis !== a) return;
      if (s && s.depth >= DEPTH) { a.evals[i] ||= s.score; a.bests[i] ||= s.best; }
    }
  }
  count();
  renderAnalysisAll();
  stockfish ||= new Stockfish();
  for (let i = 0; i < ps.length; i++) {
    if (finished(i)) continue;
    let r;
    try {
      r = await stockfish.analyse(moves.slice(0, i));
    } catch (err) {
      a.error = (err && err.message) || "stopped";
      break;
    }
    if (analysis !== a) return;
    if (r) {
      const score = toWhite(r.score, ps[i].turn === BLACK);
      a.evals[i] ||= score;
      a.bests[i] = r.best;
      keepAnalysis(ps[i].key(), { best: r.best, score, depth: r.depth });
    }
    count();
    renderAnalysisAll();
  }
  a.running = false;
  renderAnalysisAll();
}

function renderAnalysisAll() {
  if ($("game").hidden) return;
  renderBoard();
  renderAnalysis();
  renderMoves();
}

const VERDICT_WORDS = { inaccuracy: "Inaccuracy", mistake: "Mistake", blunder: "Blunder" };

function renderAnalysis() {
  const a = currentAnalysis();
  const el = $("analysis");
  $("game").classList.toggle("analysing", !!a);
  el.hidden = !a;
  if (!a) return;
  const ply = viewPly ?? positions.length - 1;
  const pos = positions[ply];
  const sc = a.evals[ply];
  let evalText = "…", black = false;
  if (!pos.legalMoves().length) { evalText = pos.inCheck() ? "Mate" : "Draw"; black = pos.inCheck() && pos.turn === WHITE; }
  else if (sc) { evalText = formatScore(sc); black = "mate" in sc ? sc.mate < 0 : sc.cp < 0; }
  let note = "";
  if (ply > 0) {
    const i = ply - 1;
    const label = `<b>${Math.floor(i / 2) + 1}${i % 2 ? "..." : "."}${sans[i]}</b>`;
    const verdict = verdictAt(a, i);
    const bm = a.bests[i] && positions[i].moveFromUci(a.bests[i]);
    if (verdict) note = `${label} ${VERDICT_WORDS[verdict]}${bm ? `<span class="muted">best was ${positions[i].san(bm)}</span>` : ""}`;
    else if (bm && game().moves[i] === a.bests[i]) note = `${label}<span class="muted">best move</span>`;
    else note = label;
  }
  const progress = a.running ? `Stockfish ${a.done}/${a.total}` : a.error ? `Stockfish: ${a.error}` : "";
  el.innerHTML = `<span class="eval${black ? " black" : ""}" title="Evaluation (White's view)">${evalText}</span>` +
    `<span class="note">${note}</span>${progress ? `<span class="progress">${progress}</span>` : ""}`;
}

// ---------- Opening library ----------

let library = null;
let libraryLoading = null;
let libraryError = "";
let browsePath = []; // the branch point being looked at
let sheetGame = null; // the game in the line sheet

function ensureLibrary() {
  if (library) return Promise.resolve(library);
  if (!libraryLoading) {
    libraryLoading = fetch(LIBRARY_URL)
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then((data) => { library = readLibrary(data); libraryError = ""; return library; })
      .catch((err) => { libraryLoading = null; libraryError = (err && err.message) || String(err); throw err; });
  }
  return libraryLoading;
}

const progressOf = (x, side = settings.trainSide) => store.progress[`${side}:${x.key}`];
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

function renderTrainerCard() {
  const el = $("open-library");
  const side = settings.trainSide;
  const icon = `<span class="piece ${side === "b" ? "bk" : "wk"}" style="position:static;width:36px;height:36px"></span>`;
  if (!library) {
    el.innerHTML = `${icon}<span><b>Opening library</b><small>${libraryError ? "Couldn't load it. Tap to try again." : "Loading…"}</small></span>`;
    return;
  }
  const learned = library.games.filter((x) => isLearned(progressOf(x))).length;
  const due = dueGames(library, store.progress, side).length;
  el.innerHTML = `${icon}<span><b>${library.name}</b><small>${plural(library.games.length, "game")} · ${learned} learned${due ? ` · ${due} to review` : ""}</small></span>`;
}

function showLibrary() {
  $("home").hidden = true;
  $("game").hidden = true;
  $("library").hidden = false;
  renderLibrary();
  if (!library) ensureLibrary().then(renderLibrary, renderLibrary);
  window.scrollTo(0, 0);
}

function renderLibrary() {
  if ($("library").hidden) return;
  const side = settings.trainSide;
  for (const b of $("train-side").querySelectorAll("button")) b.setAttribute("aria-checked", String(b.dataset.side === side));
  $("train-level").innerHTML = LEVELS.map((lv) => `<option value="${lv}"${lv === settings.trainLevel ? " selected" : ""}>Maia ${lv}</option>`).join("");
  if (!library) {
    $("library-summary").textContent = libraryError ? `Couldn't load the library (${libraryError}).` : "Loading the library…";
    $("learn-next").hidden = true;
    $("review-due").hidden = true;
    $("browse").innerHTML = "";
    $("browse-path").innerHTML = "";
    return;
  }
  const day = today();
  const learned = library.games.filter((x) => isLearned(progressOf(x)));
  const due = dueGames(library, store.progress, side, day);
  const fresh = nextNew(library, store.progress, side);
  const newToday = learned.filter((x) => progressOf(x).learned === day).length;
  $("library-title").textContent = library.name;
  $("library-summary").textContent = `${plural(library.games.length, "game")} · ${learned.length} learned · ${newToday} new today`;
  const learn = $("learn-next");
  learn.hidden = false;
  learn.disabled = !fresh;
  learn.innerHTML = fresh ? `<b>Learn game #${fresh.no}</b><small>${formatLine(fresh.moves, 0, 10)} …</small>` : "<b>Every game learned</b>";
  const review = $("review-due");
  review.hidden = !due.length;
  if (due.length) review.innerHTML = `<b>Review ${plural(due.length, "game")}</b><small>Next: game #${due[0].no}, from memory</small>`;
  renderBrowse();
  $("library-about").textContent = `White is ${library.white}. Black is ${library.black}. Made ${library.made}.`;
}

function gameStatus(x) {
  const p = progressOf(x);
  if (isDue(p)) return `<span class="due">review due</span>`;
  if (isLearned(p)) return `<span class="learned">learned</span>`;
  if (p && (p.tests || p.trained)) return "started";
  return "new";
}

const resultShort = (x) => `${x.end.result.replace("1/2-1/2", "½–½")} in ${Math.ceil(x.moves.length / 2)} moves`;

function renderBrowse() {
  const atStart = !browsePath.length;
  $("browse-path").innerHTML = atStart
    ? `<span>White's first moves, and how often Maia 2500 plays each</span>`
    : `<button type="button" data-up>‹ Back</button><span>${formatLine(browsePath)}</span>`;
  const whiteChoice = browsePath.length % 2 === 0;
  $("browse").innerHTML = choicesAt(library, browsePath).map((c, i) => {
    const pct = !whiteChoice || c.p === undefined ? "" : c.p >= 0.01 ? `${Math.round(c.p * 100)}%`
      : c.p >= 0.001 ? `${(c.p * 100).toFixed(1)}%` : "<0.1%";
    if (c.end) {
      const x = c.games[0];
      return `<button type="button" data-game="${x.no}"><span class="mv">${formatLine(c.to, browsePath.length, browsePath.length + 6)} …</span>` +
        `<span class="pct">${pct}</span><span class="sub">Game #${x.no} · ${resultShort(x)} · ${gameStatus(x)}</span></button>`;
    }
    const learned = c.games.filter((x) => isLearned(progressOf(x))).length;
    return `<button type="button" data-choice="${i}"><span class="mv">${formatLine(c.to, browsePath.length)}</span><span class="pct">${pct}</span>` +
      `<span class="sub">${plural(c.games.length, "game")} · ${learned ? `<span class="learned">${learned} learned</span>` : "none learned yet"} ›</span></button>`;
  }).join("");
}

const RESULT_WORDS = { "1-0": "White wins", "0-1": "Black wins", "1/2-1/2": "Draw", "*": "Stops" };

function openLine(x) {
  sheetGame = x;
  const p = progressOf(x);
  const reason = { checkmate: "by checkmate", "end of the line": "", "move limit": "at the move limit" }[x.end.reason] ?? `(${x.end.reason})`;
  let status;
  if (isLearned(p)) {
    status = `<span class="${isDue(p) ? "due" : "learned"}">${isDue(p) ? "Review due" : "Learned"}</span> · passed ${p.passed} of ${plural(p.tests, "test")} · next review ${whenText(p.due)}`;
  } else if (p && (p.tests || p.trained)) {
    status = `Trained ${p.trained || 0}× · tested ${p.tests || 0}×, not passed yet`;
  } else {
    status = "New";
  }
  $("line-title").textContent = `Game #${x.no}`;
  $("line-status").innerHTML = `${RESULT_WORDS[x.end.result] || x.end.result} ${reason} after ${Math.ceil(x.moves.length / 2)} moves<br>${status}`;
  $("line-moves").textContent = formatLine(x.moves);
  $("line-sheet").returnValue = "";
  $("line-sheet").showModal();
  $("line-moves").scrollTop = 0;
}

// ---------- Home ----------

function renderHome() {
  $("level").innerHTML = LEVELS.map((lv) => `<option value="${lv}"${lv === settings.level ? " selected" : ""}>Maia ${lv}</option>`).join("");
  const s = store.stats[settings.level];
  $("level-record").textContent = s ? `${s.w} won · ${s.d} drawn · ${s.l} lost` : "";
  for (const b of $("colors").querySelectorAll("button")) b.setAttribute("aria-checked", String(b.dataset.color === settings.color));
  const g = game();
  const resume = $("resume");
  resume.hidden = !(g && !g.result);
  if (g && !g.result) {
    const n = Math.ceil(g.moves.length / 2);
    const title = g.mode === "train" ? `Continue training game #${g.lineNo}` : g.mode === "test" ? `Continue testing game #${g.lineNo}` : `Continue vs Maia ${g.level}`;
    resume.innerHTML = `<span class="piece ${g.color === "w" ? "wk" : "bk"}" style="position:static;width:36px;height:36px"></span>
      <span><b>${title}</b><small>You're ${g.color === "w" ? "White" : "Black"} · ${n ? `move ${n}` : "not started"}</small></span>`;
  }
  renderTrainerCard();
  renderEngineStatus();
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
    b.onclick = () => { engine.status = "loading"; renderEngineStatus(); worker.postMessage({ type: "load" }); };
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
  $("game").hidden = true;
  $("library").hidden = true;
  $("home").hidden = false;
  renderHome();
  window.scrollTo(0, 0);
}

function showGame() {
  $("home").hidden = true;
  $("library").hidden = true;
  $("game").hidden = false;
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
  if (!$("game").hidden) renderBoard();
});

function confirmDialog(text, okLabel = "OK") {
  const d = $("confirm");
  $("confirm-text").textContent = text;
  $("confirm-ok").textContent = okLabel;
  d.returnValue = "";
  d.showModal();
  return new Promise((resolve) => d.addEventListener("close", () => resolve(d.returnValue === "ok"), { once: true }));
}

let toastTimer = 0;
function toast(text, action, ms = action ? 8000 : 2500) {
  const el = $("toast");
  el.textContent = text;
  if (action) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = action.label;
    b.onclick = () => { el.hidden = true; action.fn(); };
    el.appendChild(b);
  }
  el.hidden = false;
  clearTimeout(toastTimer);
  if (ms) toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

async function copyPgn() {
  const g = game();
  const opponent = training() && !g.slip && !g.offBook ? `${library ? library.name : "Library"} game #${g.lineNo}` : botName();
  const pgn = toPgn({
    white: g.color === "w" ? "You" : opponent,
    black: g.color === "b" ? "You" : opponent,
    result: g.result ? g.result.result : "*",
    date: g.started.slice(0, 10).replace(/-/g, "."),
    sans,
    event: training() ? `${g.mode === "train" ? "Training" : "Test"}: game #${g.lineNo}` : `Casual game vs ${botName()}`,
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
for (const type of ["gesturestart", "gesturechange", "gestureend"]) {
  document.addEventListener(type, (e) => e.preventDefault(), { passive: false });
}
let lastTouchEnd = -Infinity;
document.addEventListener("touchend", (e) => {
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

// ---------- Wiring ----------

$("level").addEventListener("change", () => {
  settings.level = Number($("level").value);
  save();
  renderHome();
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
$("open-library").addEventListener("click", () => { libraryError = ""; showLibrary(); });
$("home-settings").addEventListener("click", openSettings);
$("game-settings").addEventListener("click", openSettings);
$("library-settings").addEventListener("click", openSettings);
$("back").addEventListener("click", () => (training() ? showLibrary() : showHome()));
$("library-back").addEventListener("click", showHome);
$("undo").addEventListener("click", takeBack);
$("flip").addEventListener("click", () => { flipped = !flipped; render(); });
$("resign").addEventListener("click", resign);
$("new-game").addEventListener("click", () => (training() ? showLibrary() : showHome()));
$("result").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-act]");
  if (!b) return;
  const g = game();
  const act = b.dataset.act;
  if (act === "rematch") startGame(g.level, settings.color);
  else if (act === "home") showHome();
  else if (act === "library") showLibrary();
  else if (act === "pgn") copyPgn();
  else if (act === "close") { resultHidden = true; renderResult(); }
  else if (act === "analyse") startAnalysis();
  else if (act === "train" || act === "test") restartLine(act);
  else if (act === "review" || act === "learn") {
    const next = act === "review" ? dueGames(library, store.progress, settings.trainSide)[0] : nextNew(library, store.progress, settings.trainSide);
    if (next) startLine(next, act === "review" ? "test" : "train");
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
$("learn-next").addEventListener("click", () => {
  const next = library && nextNew(library, store.progress, settings.trainSide);
  if (next) startLine(next, "train");
});
$("review-due").addEventListener("click", () => {
  const next = library && dueGames(library, store.progress, settings.trainSide)[0];
  if (next) startLine(next, "test");
});
$("train-side").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-side]");
  if (!b) return;
  settings.trainSide = b.dataset.side;
  save();
  renderLibrary();
});
$("train-level").addEventListener("change", () => {
  settings.trainLevel = Number($("train-level").value);
  save();
});
$("browse").addEventListener("click", (e) => {
  if (!library) return;
  const choice = e.target.closest("button[data-choice]");
  if (choice) {
    browsePath = choicesAt(library, browsePath)[Number(choice.dataset.choice)].to;
    renderBrowse();
    return;
  }
  const g = e.target.closest("button[data-game]");
  if (g) openLine(library.games[Number(g.dataset.game) - 1]);
});
$("browse-path").addEventListener("click", (e) => {
  if (!library || !e.target.closest("button[data-up]")) return;
  browsePath = parentBranch(library, browsePath);
  renderBrowse();
});
$("line-sheet").addEventListener("close", () => {
  const v = $("line-sheet").returnValue;
  if (sheetGame && (v === "train" || v === "test")) startLine(sheetGame, v);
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
  if ($("game").hidden || document.querySelector("dialog[open]")) return;
  if (e.key === "ArrowLeft") { step(-1); e.preventDefault(); }
  else if (e.key === "ArrowRight") { step(1); e.preventDefault(); }
  else if (e.key === "Home") { viewPly = positions.length > 1 ? 0 : null; render(); }
  else if (e.key === "End") { viewPly = null; render(); }
});

// ---------- Offline support ----------

if ("serviceWorker" in navigator && (location.protocol === "https:" || ["localhost", "127.0.0.1"].includes(location.hostname))) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController) toast("A new version is ready.", { label: "Reload", fn: () => location.reload() }, 0);
    renderEngineStatus();
  });
}

// ---------- Start ----------

applySettings();
if (game()) rebuild();
if (game() && !game().result) {
  showGame();
  maybeBotMove();
} else {
  showHome();
}
ensureLibrary().then(() => {
  if (!$("home").hidden) renderTrainerCard();
  if (!$("library").hidden) renderLibrary();
}, () => {
  if (!$("home").hidden) renderTrainerCard();
});
