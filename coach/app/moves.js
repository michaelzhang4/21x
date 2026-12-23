// The moves on the analysis board. One line is on the board at a time, but nothing that was tried is lost: every position
// remembers what was played from it, and playing one of those moves again brings along what followed.
// No DOM here, so the tests can run it in Node.
import { Position } from "../../js/rules.js";
import { buildLine, position } from "./chess.js";

const LONGEST = 80; // moves brought along at most
const within = (n, most) => Math.max(0, Math.min(Number.isInteger(n) ? n : most, most));

export class Moves {
  /**
   * fen: where the game starts (null: the usual start); history: the moves from there (UCI); home: how many of them led to
   * the position the screen was about (what comes before isn't shown at first); at: how many are played on the board;
   * tried: what was played from each position, the last first (see toJSON).
   */
  constructor({ fen = null, history = [], home = 0, at, tried = {} } = {}) {
    const start = fen ? position(fen) : null;
    this.fen = start ? fen : null;
    this.start = start || Position.start();
    this.line = buildLine(this.start, (Array.isArray(history) && (start || !fen) ? history : []).map((uci) => ({ uci })));
    this.home = within(home, this.line.length);
    this.at = within(at, this.line.length);
    this.tried = new Map(Object.entries(tried && typeof tried === "object" ? tried : {}).filter(([, list]) => Array.isArray(list)));
    for (const x of this.line) this.remember(x);
  }

  /** The position on the board (or after so many moves). */
  get pos() { return this.after(this.at); }
  after(n) { return n ? this.line[n - 1].pos : this.start; }
  /** The move that comes next in the line, if there is one. */
  get next() { return this.line[this.at] || null; }

  remember({ before, uci }) {
    const key = before.key();
    this.tried.set(key, [uci, ...(this.tried.get(key) || []).filter((u) => u !== uci)]);
  }

  /** Play a move on the board: false if it can't be played. */
  play(uci) {
    if (!this.next || this.next.uci !== uci) {
      const [x] = buildLine(this.pos, [{ uci }]);
      if (!x) return false;
      this.turnOff([x, ...this.ahead(x.pos)]);
    }
    this.remember(this.next);
    this.at++;
    return true;
  }

  /** Go on with a whole line from here (what an engine found), and stand on its first move. */
  follow(ucis) {
    const line = buildLine(this.pos, ucis.map((uci) => ({ uci })));
    if (!line.length) return false;
    this.turnOff(line);
    for (const x of line) this.remember(x);
    this.at++;
    return true;
  }

  /** The line goes another way from here. */
  turnOff(line) {
    this.line = [...this.line.slice(0, this.at), ...line];
    this.home = Math.min(this.home, this.at);
  }

  /** What was played from a position on, the last time (up to one that's been on the board in this line already). */
  ahead(pos) {
    const out = [], seen = new Set([...this.line.slice(0, this.at).map((x) => x.before.key()), this.pos.key()]);
    for (let p = pos; out.length < LONGEST && !seen.has(p.key()); p = out[out.length - 1].pos) {
      seen.add(p.key());
      const [x] = buildLine(p, (this.tried.get(p.key()) || []).slice(0, 1).map((uci) => ({ uci })));
      if (!x) break;
      out.push(x);
    }
    return out;
  }

  /** The other moves tried in the position on the board. */
  others() { return (this.tried.get(this.pos.key()) || []).filter((uci) => !this.next || uci !== this.next.uci); }

  toJSON() {
    return { fen: this.fen, history: this.line.map((x) => x.uci), home: this.home, at: this.at, tried: Object.fromEntries(this.tried) };
  }
}
