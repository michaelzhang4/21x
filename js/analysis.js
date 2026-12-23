// Game analysis with Stockfish 19 (the lite, single-threaded WebAssembly build of stockfish.js, in
// vendor/stockfish/), run in its own worker. What it finds is stored by position in IndexedDB, so a
// position is analysed once, ever; the opening library's own Stockfish results come first.
//
// The page has one Stockfish. The app analyses positions of a game with it (analyse), and the course's Explore board
// asks it about any position, with whole lines, as they deepen (search). They take turns.
//
// Scores here are { cp } or { mate } from White's point of view unless a name says otherwise.

export const STOCKFISH_URL = new URL("../vendor/stockfish/stockfish-19-lite-single.js", import.meta.url).href;
export const DEPTH = 14;

export class Stockfish {
  constructor(url = STOCKFISH_URL, makeWorker = (u) => new Worker(u)) {
    this.url = url;
    this.makeWorker = makeWorker;
    this.worker = null;
    this.started = null;
    this.listener = null;
    this.queue = Promise.resolve();
    this.multipv = 1;       // how many lines it's set to look for
    this.latest = 0;        // the newest search
    this.searching = false; // a search is running (not an analysis)
  }

  send(cmd) { this.worker.postMessage(cmd); }

  start() {
    if (!this.started) {
      this.started = new Promise((resolve, reject) => {
        const w = this.makeWorker(this.url);
        this.worker = w;
        this.multipv = 1; // (a new one, after an error, starts with one line again)
        w.onmessage = (e) => { if (this.listener) this.listener(String(e.data)); };
        w.onerror = (e) => {
          if (e && e.preventDefault) e.preventDefault();
          const err = new Error((e && e.message) || "Stockfish stopped");
          this.started = null;
          if (this.listener) this.listener("bestmove (error)");
          reject(err);
        };
        this.listener = (line) => {
          if (line === "uciok") { this.send("setoption name Hash value 32"); this.send("isready"); }
          else if (line === "readyok") { this.listener = null; resolve(); }
        };
        this.send("uci");
      });
    }
    return this.started;
  }

  /**
   * Search the position after `moves` (UCI, from the start). Resolves to { best, score, depth,
   * lines } with scores from the side to move's view (lines: the best `multipv` moves, each
   * { uci, score, depth }, best first), or null if there was nothing to search.
   */
  analyse(moves, { depth = DEPTH, movetime = 4000, multipv = 1 } = {}) {
    const run = async () => {
      await this.start();
      if (this.multipv !== multipv) { this.send(`setoption name MultiPV value ${multipv}`); this.multipv = multipv; }
      return new Promise((resolve) => {
        const lines = [];
        this.listener = (line) => {
          if (line.startsWith("info ") && / score (cp|mate) /.test(line) && !/bound/.test(line) && / pv /.test(line)) {
            const n = Number((line.match(/ multipv (\d+)/) || [0, 1])[1]);
            const s = line.match(/ score (cp|mate) (-?\d+)/);
            lines[n - 1] = {
              uci: line.match(/ pv (\S+)/)[1],
              score: s[1] === "cp" ? { cp: Number(s[2]) } : { mate: Number(s[2]) },
              depth: Number(line.match(/ depth (\d+)/)[1]),
            };
          } else if (line.startsWith("bestmove")) {
            this.listener = null;
            const best = line.split(/\s+/)[1];
            const top = lines.filter(Boolean);
            if (!top.length || !best || best.startsWith("(")) { resolve(null); return; }
            resolve({ best, score: top[0].score, depth: top[0].depth, lines: top });
          }
        };
        this.send(`position startpos${moves.length ? " moves " + moves.join(" ") : ""}`);
        this.send(`go depth ${depth} movetime ${movetime}`);
      });
    };
    const p = this.queue.then(run, run);
    this.queue = p.catch(() => {});
    return p;
  }

  /** End the current search early (its result still arrives). */
  stop() { if (this.worker) this.send("stop"); }

  /**
   * The best `multipv` lines after `moves` from `fen`: { depth, lines: [{ uci, pv: [uci], cp or mate, depth }] }, scores
   * from the side to move. A newer search ends this one: then it resolves with what it has, or null. onInfo hears
   * the lines as they deepen.
   */
  search({ fen, moves = [], depth = 18, movetime = 4000, multipv = 3, onInfo = null }) {
    const id = ++this.latest;
    if (this.searching) this.stop();
    const run = async () => {
      if (id !== this.latest) return null;
      await this.start();
      if (id !== this.latest) return null;
      this.searching = true;
      if (this.multipv !== multipv) { this.send(`setoption name MultiPV value ${multipv}`); this.multipv = multipv; }
      return new Promise((resolve) => {
        const lines = [];
        this.listener = (text) => {
          if (text.startsWith("bestmove")) {
            this.listener = null;
            this.searching = false;
            const found = lines.filter(Boolean);
            resolve(found.length ? { depth: found[0].depth, lines: found } : null);
            return;
          }
          const s = / score (cp|mate) (-?\d+)/.exec(text), pv = / pv (.+)$/.exec(text);
          if (!text.startsWith("info ") || !s || !pv || /bound/.test(text)) return;
          const n = Number((/ multipv (\d+)/.exec(text) || [0, 1])[1]);
          const moves = pv[1].trim().split(/\s+/);
          lines[n - 1] = { uci: moves[0], pv: moves, [s[1]]: Number(s[2]), depth: Number((/ depth (\d+)/.exec(text) || [0, 0])[1]) };
          if (onInfo && id === this.latest && n === lines.length) onInfo({ depth: lines[n - 1].depth, lines: lines.filter(Boolean) });
        };
        this.send(`position fen ${fen}${moves.length ? ` moves ${moves.join(" ")}` : ""}`);
        this.send(`go depth ${depth} movetime ${movetime}`);
      });
    };
    const p = this.queue.then(run, run);
    this.queue = p.catch(() => {});
    return p;
  }

  /** Nothing more to look for: end the search that's running. */
  rest() {
    this.latest++;
    if (this.searching) this.stop();
  }
}

/** A side-to-move score as White's. */
export const toWhite = (score, blackToMove) => (!blackToMove ? score
  : "cp" in score ? { cp: -score.cp } : { mate: -score.mate });

/** How a score reads: "+0.4", "−1.2", "#3", "#−5". */
export function formatScore(s) {
  if (!s) return "";
  if ("mate" in s) return s.mate > 0 ? `#${s.mate}` : `#−${-s.mate}`;
  const v = s.cp / 100;
  return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(Math.abs(v) >= 10 ? 0 : 1);
}

/** White's chances in percent (Lichess's formula from centipawns; a mate is 0 or 100). */
export function winPercent(s) {
  if ("mate" in s) return s.mate > 0 ? 100 : s.mate < 0 ? 0 : 50;
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * s.cp)) - 1);
}

/**
 * How bad a move was, from the scores before and after it (White's view) and whether it was
 * White's: null, "inaccuracy", "mistake" or "blunder" (a drop of 10, 20 or 30 in the mover's
 * winning chances, as Lichess marks them).
 */
export function judge(before, after, whiteMoved) {
  if (!before || !after) return null;
  const drop = whiteMoved ? winPercent(before) - winPercent(after) : winPercent(after) - winPercent(before);
  return drop >= 30 ? "blunder" : drop >= 20 ? "mistake" : drop >= 10 ? "inaccuracy" : null;
}

export const GLYPHS = { inaccuracy: "?!", mistake: "?", blunder: "??" };

// ---------- The store: what Stockfish found, by position ----------

let dbPromise = null;
function db() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open("maia-analysis", 1);
        req.onupgradeneeded = () => req.result.createObjectStore("positions");
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null); // no IndexedDB: analyse every time
      }
    });
  }
  return dbPromise;
}

/** { best, score (White's view), depth } stored for a position key, or null. */
export async function stored(key) {
  const d = await db();
  if (!d) return null;
  return new Promise((resolve) => {
    try {
      const req = d.transaction("positions").objectStore("positions").get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function store(key, value) {
  const d = await db();
  if (!d) return;
  try { d.transaction("positions", "readwrite").objectStore("positions").put(value, key); } catch { /* full: fine */ }
}
