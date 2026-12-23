// What's known of the positions on the analysis board. The lesson's own numbers come first (every move of its questions was
// judged by a long search), so that the lesson and the analysis say the same; elsewhere it's what Stockfish finds here.
// No DOM here, so the tests can run it in Node.
import { buildLine } from "./chess.js";
import { lineCp } from "./engine.js";
import { gradeOf, judgeMove, starOf } from "./grade.js";
import { isNumber } from "./text.js";

const ENOUGH = 14; // how deep a search has to be to judge a move by it
const items = (ucis) => ucis.map((uci) => ({ uci }));

/** A position without a move left, for the side that just moved: 100000 for mate, 0 for stalemate; null if the game goes on. */
const over = (pos) => (pos.legalMoves().length ? null : pos.inCheck() ? 100000 : 0);

export class Known {
  constructor() {
    this.found = new Map(); // Stockfish's lines by position: { depth, lines: [{ uci, pv, cp }], done (there's no more to look for) }
    this.about(null);
  }

  /** The question they came from, with its table of moves (null: none). */
  about(q) {
    this.star = q && q.table ? starOf(q) : null; // what its moves are held up against
    this.q = this.star ? q : null;
    this.after = new Map(); // where its moves lead: the move, by position
    this.lesson = new Map(); // what it knows of them, once it's asked for (see own)
    for (const [uci, row] of this.q ? Object.entries(q.table) : []) {
      const move = row && isNumber(row.cp) ? q.pos.moveFromUci(uci) : null;
      if (move) this.after.set(q.pos.play(move).key(), uci);
    }
  }

  /** What the lesson knows of a position: the best moves in its question, or the best answer to a move there. */
  own(pos) {
    const { q, star, after, lesson } = this, key = pos.key();
    if (!q) return [];
    if (!lesson.has(key)) {
      const line = (x, from, cp) => ({ uci: x[from].uci, pv: x.slice(from).map((m) => m.uci), cp });
      let lines = [];
      if (key === q.pos.key()) {
        const rows = [...after.values()].sort((a, b) => q.table[b].cp - q.table[a].cp).filter((uci) => uci !== star.uci);
        lines = [star, ...rows.slice(0, 2).map((uci) => judgeMove(q, uci))].filter((j) => j.cp !== null).map((j) => line(j.line, 0, j.cp));
      } else if (after.has(key)) {
        const j = judgeMove(q, after.get(key));
        if (j.line.length > 1) lines = [line(j.line, 1, -j.cp)];
      }
      lesson.set(key, lines);
    }
    return lesson.get(key);
  }

  /** The best moves in a position, the best one first: [{ uci, pv (it and what follows), cp (for the side to move) }]. */
  lines(pos) {
    const own = this.own(pos), found = this.found.get(pos.key());
    // The others come from a shorter search: none of them counts for more than the lesson's best.
    const rest = (found ? found.lines : []).filter((l) => !own.some((o) => o.uci === l.uci)).map((l) => (own.length ? { ...l, cp: Math.min(l.cp, own[0].cp) } : l));
    return [...own, ...rest].slice(0, 3);
  }

  /** A position's score for the side to move (mates as in engine.js), or null. */
  score(pos) {
    const end = over(pos), lines = end === null ? this.lines(pos) : [];
    return end !== null ? -end : lines.length ? Math.max(...lines.map((l) => l.cp)) : null;
  }

  depth(pos) { const found = this.found.get(pos.key()); return found ? found.depth : 0; }

  /** Is that enough to judge a move by? */
  ready(pos) {
    const found = this.found.get(pos.key());
    return over(pos) !== null || this.own(pos).length > 0 || !!(found && (found.done || found.depth >= ENOUGH));
  }

  /** Is there nothing more to look for? */
  done(pos) {
    const found = this.found.get(pos.key());
    return over(pos) !== null || !!(found && found.done) || (!!this.q && pos.key() === this.q.pos.key());
  }

  /** Keep what Stockfish found (as it comes from js/analysis.js), unless what's here is better. */
  keep(pos, { depth, lines }, done = false) {
    const key = pos.key(), was = this.found.get(key);
    if (was && !done && (was.done || (was.depth > depth && was.lines.length >= lines.length))) return;
    this.found.set(key, { depth, done, lines: lines.map((l) => ({ uci: l.uci, pv: l.pv, cp: lineCp(l) })) });
  }

  /**
   * What became of a move ({ before, uci, pos }, as in buildLine): { cls, win and best (the mover's chances after it, and after
   * the best move), cp and bestCp (the same as scores), line (it, and the best play after it), star (the best move, and the
   * play after that), j (the lesson's judgement, for a move of its question: see judgeMove) }; null while it isn't known.
   */
  judge({ before, uci, pos }) {
    const { q, star } = this;
    const j = q && before.key() === q.pos.key() ? judgeMove(q, uci) : null;
    const end = over(pos);
    if (j && j.cls && j.cp !== null) {
      const then = j.line.length < 2 && end === null && this.ready(pos) ? this.lines(pos)[0].pv : []; // (the lesson has no answer to some of the bad ones)
      return { cls: j.cls, win: j.win, best: j.best, cp: j.cp, bestCp: star.cp, line: then.length ? buildLine(before, items([uci, ...then])) : j.line, star: star.line, j };
    }
    if (!this.ready(before)) return null;
    const lines = this.lines(before), here = lines.find((l) => l.uci === uci);
    if (!lines.length) return null;
    let cp, then;
    if (end !== null) { cp = end; then = []; }
    else if (this.ready(pos)) { cp = -this.score(pos); then = this.lines(pos)[0].pv; }
    else if (here) { cp = here.cp; then = here.pv.slice(1); }
    else return null;
    // It's held up against the other moves: what the search before it thought of the move itself doesn't count any more.
    const bestCp = Math.max(cp, ...lines.filter((l) => l !== here).map((l) => l.cp)), grade = gradeOf(bestCp, cp);
    if (here === lines[0] && grade.cls === "good") Object.assign(grade, { cls: "best", best: grade.win }); // (two searches never agree to the point)
    return { ...grade, cp, bestCp, line: buildLine(before, items([uci, ...then])), star: buildLine(before, items(lines[0].pv)), j: null };
  }
}
