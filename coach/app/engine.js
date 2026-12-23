// The two engines, both the app's own: Maia-3 (js/engine-worker.js) to play against and to ask what people would
// play, and Stockfish (js/analysis.js) for the Explore board. Each starts when it's first needed.
import { Stockfish } from "../../js/analysis.js";
import { MODEL_BYTES } from "../../js/config.js";

export class Maia {
  constructor() {
    this.status = "off"; // off | loading | downloading | ready | error
    this.loaded = 0;
    this.total = MODEL_BYTES;
    this.error = "";
    this.onStatus = () => {};
    this.waiting = new Map(); // request id -> { resolve, reject }
    this.id = 0;
    this.chain = Promise.resolve();
  }

  start() {
    if (this.worker) return;
    this.set("loading");
    this.worker = new Worker(new URL("../../js/engine-worker.js", import.meta.url), { type: "module" });
    this.worker.onmessage = (e) => this.hear(e.data || {});
    this.worker.onerror = (e) => { this.stopped = true; this.fail(e.message || "part of it didn't load"); };
    // Helper threads, as in js/app.js: each holds a slice of the network, wired straight to the engine worker.
    const ports = [];
    const helpers = Math.max(0, Math.min(3, (navigator.hardwareConcurrency || 2) - 1));
    try {
      for (let i = 0; i < helpers; i++) {
        const helper = new Worker(new URL("../../js/part-worker.js", import.meta.url), { type: "module" });
        const channel = new MessageChannel();
        helper.postMessage({ type: "port", port: channel.port1 }, [channel.port1]);
        ports.push(channel.port2);
      }
    } catch { /* it manages with fewer */ }
    this.worker.postMessage({ type: "load", ports }, ports);
  }

  set(status) { this.status = status; this.onStatus(this); }

  fail(message) {
    this.error = message;
    for (const w of this.waiting.values()) w.reject(new Error(message));
    this.waiting.clear();
    this.set("error");
  }

  hear(m) {
    const w = m.id !== undefined && this.waiting.get(m.id);
    if (w) {
      this.waiting.delete(m.id);
      if (m.type === "move") w.resolve(m);
      else w.reject(new Error(m.message || "Maia couldn't move"));
    } else if (m.type === "progress") {
      this.loaded = m.loaded;
      this.total = m.total || MODEL_BYTES;
      this.set("downloading");
    } else if (m.type === "ready") {
      this.set("ready");
    } else if (m.type === "error" && m.id === undefined) {
      this.fail(m.message);
    }
  }

  /** Try again after a failure to load. */
  retry() {
    if (this.status !== "error") return;
    if (this.stopped) { // its own files didn't load, or it broke down: a new one
      this.worker.terminate();
      this.worker = null;
      this.stopped = false;
      this.start();
      return;
    }
    this.set("loading");
    this.worker.postMessage({ type: "load" });
  }

  /**
   * What a player rated `elo` does after `moves` (UCI) from `fen` (the start position if null):
   * { uci (the move to play), moves: [{ uci, p }] (the five most likely), result: { win, draw, loss } (side to move) }.
   * One request at a time: the worker drops a request when a newer one arrives. After a failure it's tried afresh.
   */
  ask({ fen = null, moves, elo, style = "human" }) {
    if (this.status === "error") this.retry(); else this.start();
    const run = () => new Promise((resolve, reject) => {
      const id = ++this.id;
      this.waiting.set(id, { resolve, reject });
      this.worker.postMessage({ type: "move", id, moves, elo, style, startFen: fen || undefined });
    });
    const p = this.chain.then(run);
    this.chain = p.catch(() => {});
    return p;
  }

  /** What to say while it isn't ready ("" when it is). */
  statusText() {
    if (this.status === "downloading") return `Loading Maia: ${Math.round((100 * this.loaded) / this.total)}% of ${Math.round(this.total / 1e6)} MB`;
    if (this.status === "loading") return "Loading Maia…";
    if (this.status === "error") return `Maia couldn't load (${this.error}).`;
    return "";
  }
}

/** The app's Stockfish, from any position (js/analysis.js only searches from the start position), with whole lines. */
export class Analyst extends Stockfish {
  constructor(...args) {
    super(...args);
    this.latest = 0;
  }

  /**
   * The best `multipv` lines after `moves` from `fen`: { depth, lines: [{ uci, pv: [uci], cp or mate, depth }] }, scores
   * from the side to move. A newer search ends this one: then it resolves with what it has, or null. onInfo hears
   * the lines as they deepen.
   */
  search({ fen, moves = [], depth = 18, movetime = 4000, multipv = 3, onInfo = null }) {
    const id = ++this.latest;
    if (this.busy) this.stop();
    const run = async () => {
      if (id !== this.latest) return null;
      await this.start();
      if (id !== this.latest) return null;
      this.busy = true;
      if (this.known !== this.worker) { this.known = this.worker; this.multipv = 1; } // a new one, after an error
      if (this.multipv !== multipv) { this.send(`setoption name MultiPV value ${multipv}`); this.multipv = multipv; }
      return new Promise((resolve) => {
        const lines = [];
        this.listener = (text) => {
          if (text.startsWith("bestmove")) {
            this.listener = null;
            this.busy = false;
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
    if (this.busy) this.stop();
  }
}

/** A line's score as centipawns for the side to move (mates as in the built format: +/-(100000 - moves)). */
export const lineCp = (l) => (l.mate !== undefined ? (l.mate > 0 ? 100000 - l.mate : -100000 - l.mate) : l.cp);
