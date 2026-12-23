// Maia as the course asks it. The engine itself is the app's (js/app.js): there's one on the page, and it loads when
// something needs it. Stockfish is the app's too (js/analysis.js: search).

export class Maia {
  /** host: the app's Maia: { engine (its state), load(), post(message), listen(fn) }. */
  constructor(host) {
    this.host = host;
    this.onStatus = () => {};
    this.waiting = new Map(); // request id -> { resolve, reject }
    this.id = 0;
    this.chain = Promise.resolve();
    host.listen((m) => this.hear(m));
  }

  get status() { return this.host.engine.status; } // off | loading | downloading | ready | error

  hear(m) {
    if (m.id !== undefined) {
      const w = this.waiting.get(m.id);
      if (!w) return; // the app's own
      this.waiting.delete(m.id);
      if (m.type === "move") w.resolve(m);
      else w.reject(new Error(m.message || "Maia was asked for something else"));
      return;
    }
    if (m.type === "error") { // it didn't load, or it broke down
      for (const w of this.waiting.values()) w.reject(new Error(m.message));
      this.waiting.clear();
    }
    this.onStatus(this);
  }

  /** Try again after a failure to load. */
  retry() { if (this.status === "error") { this.host.load(); this.onStatus(this); } }

  /**
   * What a player rated `elo` does after `moves` (UCI) from `fen` (the start position if null):
   * { uci (the move to play), moves: [{ uci, p }] (the five most likely), result: { win, draw, loss } (side to move) }.
   * One request at a time: the engine drops a request when a newer one arrives. After a failure it's tried afresh.
   */
  ask({ fen = null, moves, elo, style = "human" }) {
    const run = () => new Promise((resolve, reject) => {
      this.host.load();
      const id = `course-${++this.id}`;
      this.waiting.set(id, { resolve, reject });
      this.host.post({ type: "move", id, moves, elo, style, startFen: fen || undefined });
    });
    const p = this.chain.then(run);
    this.chain = p.catch(() => {});
    return p;
  }

  /** What to say while it isn't ready ("" when it is). */
  statusText() {
    const { status, loaded, total, error } = this.host.engine;
    if (status === "downloading") return `Loading Maia: ${Math.round((100 * loaded) / total)}% of ${Math.round(total / 1e6)} MB`;
    if (status === "error") return `Maia couldn't load (${error}).`;
    return status === "ready" ? "" : "Loading Maia…";
  }
}

/** A line's score as centipawns for the side to move (mates as in the built format: +/-(100000 - moves)). */
export const lineCp = (l) => (l.mate !== undefined ? (l.mate > 0 ? 100000 - l.mate : -100000 - l.mate) : l.cp);
