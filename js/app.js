// Maia Offline: screens, game flow, settings and saving. The chess rules are in rules.js, the
// board in board.js, and Maia runs in engine-worker.js.
import {
  BLACK, WHITE, PAWN, KNIGHT, BISHOP, ROOK, QUEEN, CAPTURE, CASTLE, PROMOTION,
  Position, gameResult, moveToUci, parseSquare, toPgn,
} from "./rules.js";
import { BoardView, pieceClass } from "./board.js";
import { LEVELS, MODEL_BYTES } from "./config.js";

const $ = (id) => document.getElementById(id);
const STORE_KEY = "maia-offline/v1";
const DEFAULT_SETTINGS = { level: 1200, color: "random", style: "human", dots: true, sound: true, theme: "wood" };

// ---------- Saved state ----------

function loadStore() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY));
    if (s && typeof s === "object") {
      return { settings: { ...DEFAULT_SETTINGS, ...s.settings }, stats: s.stats || {}, game: s.game || null };
    }
  } catch { /* fall through */ }
  return { settings: { ...DEFAULT_SETTINGS }, stats: {}, game: null };
}
const store = loadStore();
const settings = store.settings;
if (!LEVELS.includes(settings.level)) settings.level = DEFAULT_SETTINGS.level;
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { /* private mode or full */ }
}

// ---------- Game state (positions and SAN are rebuilt from the saved moves) ----------

let positions = [Position.start()];
let sans = [];
let viewPly = null; // null: following the game; else the position number being looked at
let flipped = false;
let thinking = false;
let pending = null; // { id, asked, minDelay } for the move Maia is working on
let requestSeq = 0;
let botTimer = 0;
let resultHidden = false;

const game = () => store.game;
const live = () => positions[positions.length - 1];
const playerColor = () => (game().color === "w" ? WHITE : BLACK);
const botName = () => `Maia ${game().level}`;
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

// ---------- Engine ----------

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

function maybeBotMove() {
  const g = game();
  if (!g || g.result || playerToMove() || thinking) return;
  thinking = true;
  // A short pause so replies don't land instantly; the network itself takes a fraction of a second.
  pending = { id: ++requestSeq, asked: performance.now(), minDelay: 350 + Math.random() * 650 };
  worker.postMessage({ type: "move", id: pending.id, moves: g.moves.slice(), elo: g.level, style: settings.style });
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
  store.game = { level, color, moves: [], result: null, recorded: false, started: new Date().toISOString() };
  flipped = false;
  resultHidden = false;
  rebuild();
  save();
  showGame();
  maybeBotMove();
}

function playMove(m, byBot) {
  const pos = live();
  const san = pos.san(m);
  const next = pos.play(m);
  game().moves.push(moveToUci(m));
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
  const end = gameResult(positions);
  if (end) finish(end);
  save();
  render(animate);
  announce(byBot ? `${botName()} played ${spokenSan(san)}` : "");
  if (!end) maybeBotMove();
}

function finish(end) {
  const g = game();
  g.result = end;
  cancelThinking();
  if (!g.recorded) {
    g.recorded = true;
    const outcome = end.result === "1/2-1/2" ? "d" : (end.result === "1-0") === (g.color === "w") ? "w" : "l";
    const s = (store.stats[g.level] ||= { w: 0, d: 0, l: 0 });
    s[outcome]++;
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
  save();
  render();
}

async function resign() {
  const g = game();
  if (!g || g.result) return;
  if (!(await confirmDialog("Resign this game?", "Resign"))) return;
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
  renderMoves();
  renderControls();
  renderResult();
}

function renderBoard(animate) {
  const ply = viewPly ?? positions.length - 1;
  const pos = positions[ply];
  const uci = ply > 0 ? game().moves[ply - 1] : null;
  board.render({
    board: pos.board,
    orientation: orientation(),
    lastMove: uci ? { from: parseSquare(uci.slice(0, 2)), to: parseSquare(uci.slice(2, 4)) } : null,
    check: pos.inCheck() ? pos.kingSquare(pos.turn) : -1,
    interactive: viewPly === null && playerToMove(),
    showDests: settings.dots,
    animate: viewPly === null ? animate : null,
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
    el.querySelector(".name").textContent = isBot ? botName() : "You";
    const status = el.querySelector(".status");
    let text = "", dots = false;
    if (!g.result && isBot && thinking) {
      if (engine.status === "downloading") text = `downloading Maia ${Math.round((100 * engine.loaded) / engine.total)}%`;
      else if (engine.status === "error") text = "couldn't load";
      else { text = "thinking"; dots = true; }
    } else if (!isBot && viewPly !== null) {
      text = viewPly === 0 ? "looking at the start" : `looking at move ${Math.ceil(viewPly / 2)}`;
    } else if (!isBot && playerToMove()) {
      text = "your move";
    }
    status.textContent = text;
    status.classList.toggle("thinking", dots);
    el.classList.toggle("to-move", !g.result && live().turn === color);
    el.querySelector(".material").innerHTML = materialFor(pos, color);
  }
  $("game-title").textContent = `vs ${botName()}`;
}

function renderMoves() {
  const el = $("moves");
  const cur = viewPly ?? positions.length - 1;
  let html = "";
  sans.forEach((san, i) => {
    if (i % 2 === 0) html += `<span class="num">${i / 2 + 1}.</span>`;
    html += `<button type="button" data-ply="${i + 1}"${i + 1 === cur ? ' class="cur"' : ""}>${san}</button>`;
  });
  const g = game();
  if (!sans.length) html = `<span class="hint">${playerToMove() ? "You start. Make your first move." : `${botName()} plays White.`}</span>`;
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
  $("resign").hidden = over;
  $("new-game").hidden = !over;
}

const REASONS = {
  checkmate: "by checkmate",
  resignation: "by resignation",
  stalemate: "Stalemate",
  "insufficient material": "Insufficient material",
  "threefold repetition": "Threefold repetition",
  "fifty-move rule": "Fifty-move rule",
};

function resultText() {
  const g = game();
  const { result, reason } = g.result;
  if (result === "1/2-1/2") return { title: "Draw", reason: REASONS[reason] || reason };
  const youWon = (result === "1-0") === (g.color === "w");
  if (reason === "resignation") return { title: youWon ? "You won" : `${botName()} won`, reason: youWon ? "Maia resigned" : "You resigned" };
  return { title: youWon ? "You won!" : `${botName()} won`, reason: REASONS[reason] || reason };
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
  $("result-record").textContent = `Your record vs ${botName()}: ${recordLine(g.level)}`;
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

// ---------- Home ----------

const LEVEL_NOTES = [
  [1000, "A beginner who knows the rules. Leaves pieces hanging now and then."],
  [1300, "An improving player: sensible moves, but misses tactics."],
  [1600, "Around the middle of Lichess: knows the main ideas, still blunders under pressure."],
  [1900, "An experienced club player: spots most tactics and converts an advantage."],
  [2000, "A strong club player who rarely gives anything away."],
];

function renderHome() {
  const levels = $("levels");
  levels.innerHTML = LEVELS.map((lv) => {
    const s = store.stats[lv];
    const rec = s ? `${s.w}–${s.d}–${s.l}` : "";
    return `<button type="button" role="radio" aria-checked="${lv === settings.level}" data-level="${lv}"
      aria-label="Maia ${lv}${s ? `, your record ${s.w} won ${s.d} drawn ${s.l} lost` : ""}"><b>${lv}</b><small>${rec}</small></button>`;
  }).join("");
  const note = LEVEL_NOTES.find(([max]) => settings.level <= max)[1];
  $("level-note").textContent = `Plays like a ${settings.level}-rated Lichess player. ${note}`;
  for (const b of $("colors").querySelectorAll("button")) b.setAttribute("aria-checked", String(b.dataset.color === settings.color));
  const g = game();
  const resume = $("resume");
  resume.hidden = !(g && !g.result);
  if (g && !g.result) {
    const n = Math.ceil(g.moves.length / 2);
    resume.innerHTML = `<span class="piece ${g.color === "w" ? "wk" : "bk"}" style="position:static;width:36px;height:36px"></span>
      <span><b>Continue vs Maia ${g.level}</b><small>You're ${g.color === "w" ? "White" : "Black"} · ${n ? `move ${n}` : "not started"}</small></span>`;
  }
  renderEngineStatus();
}

function renderEngineStatus() {
  const el = $("engine-status");
  el.className = "engine-status";
  if (engine.status === "ready") {
    const offline = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
    el.textContent = offline ? "✓ Ready, works offline" : "✓ Maia is ready";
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
  $("home").hidden = false;
  renderHome();
  window.scrollTo(0, 0);
}

function showGame() {
  $("home").hidden = true;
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
  const pgn = toPgn({
    white: g.color === "w" ? "You" : botName(),
    black: g.color === "b" ? "You" : botName(),
    result: g.result ? g.result.result : "*",
    date: g.started.slice(0, 10).replace(/-/g, "."),
    sans,
    event: `Casual game vs ${botName()}`,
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

$("levels").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-level]");
  if (!b) return;
  settings.level = Number(b.dataset.level);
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
  if (g && !g.result && g.moves.length >= 2 &&
      !(await confirmDialog(`Leave your game against Maia ${g.level}? It won't count.`, "New game"))) return;
  startGame(settings.level, settings.color);
});
$("resume").addEventListener("click", () => { showGame(); maybeBotMove(); });
$("home-settings").addEventListener("click", openSettings);
$("game-settings").addEventListener("click", openSettings);
$("back").addEventListener("click", showHome);
$("undo").addEventListener("click", takeBack);
$("flip").addEventListener("click", () => { flipped = !flipped; render(); });
$("resign").addEventListener("click", resign);
$("new-game").addEventListener("click", showHome);
$("rematch").addEventListener("click", () => startGame(game().level, settings.color));
$("result-new").addEventListener("click", showHome);
$("result-close").addEventListener("click", () => { resultHidden = true; renderResult(); });
$("copy-pgn").addEventListener("click", copyPgn);
$("reset-record").addEventListener("click", async () => {
  $("settings").close();
  if (await confirmDialog("Forget your wins, draws and losses against every bot?", "Reset")) {
    store.stats = {};
    save();
    renderHome();
  }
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
