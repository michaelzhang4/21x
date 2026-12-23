// Play it out: from a question or the end of a plan, against Maia at 1800-2500, with the plan's goal in view. The game
// is kept (in the store), so it's still there after a reload. "Check my moves" has Stockfish go over what was played.
import { BLACK, Position, gameResult, moveToUci } from "../../js/rules.js";
import { keepBoard } from "./analysis.js";
import { buildLine, moveName, position } from "./chess.js";
import { lineCp } from "./engine.js";
import { chances } from "./grade.js";
import { youAre } from "./lesson.js";
import { sound } from "./sound.js";
import { LEVELS } from "./store.js";
import { bullets, esc, paragraphs, plural, rich } from "./text.js";
import { why } from "./why.js";

const ENDS = {
  stalemate: "stalemate", "insufficient material": "not enough material to win",
  "threefold repetition": "the position came up three times", "fifty-move rule": "fifty moves without progress",
};
const text = (x, max = 4000) => (typeof x === "string" ? x.slice(0, max) : "");

/** Set a kept game up again, move by move: { start, line } or null if it doesn't make sense any more. */
export function replayGame(g) {
  if (!g || typeof g !== "object" || !Array.isArray(g.history) || !Array.isArray(g.moves)) return null;
  let pos = g.fen ? position(g.fen) : Position.start(), last = null;
  if (!pos) return null;
  const before = [];
  for (const uci of g.history) {
    last = pos.moveFromUci(uci);
    if (!last) return null;
    before.push(pos);
    pos = pos.play(last);
  }
  const start = { pos, last };
  const line = [];
  for (const uci of g.moves) {
    const move = pos.moveFromUci(uci);
    if (!move) break;
    const next = pos.play(move);
    line.push({ san: pos.san(move), uci, move, before: pos, pos: next, cp: null, t: "", arrows: [], squares: [] });
    pos = next;
  }
  return { start, before, line };
}

export class PlayView {
  constructor(app) { this.app = app; }

  mount() {
    const { app } = this;
    const g = app.store.game, set = replayGame(g);
    if (!set) { app.store.game = null; app.notFound("There's no game to carry on. Start one from any question or plan."); return; }
    g.moves = set.line.map((x) => x.uci);
    g.side = g.side === "w" ? "w" : "b";
    g.level = LEVELS.includes(g.level) ? g.level : app.store.settings.level;
    // Back from this game's analysis (then the one it came from is the one to go back to), what was checked still holds.
    if (app.exploring && app.exploring.url === "#/play") { app.exploring = app.exploring.under; keepBoard(app.exploring); }
    const moves = ({ start, line }) => [start.pos.key(), ...line.map((x) => x.uci)].join(), same = !!this.line && moves(this) === moves(set);
    Object.assign(this, { g, start: set.start, before: set.before, line: same ? this.line : set.line, checked: same ? this.checked : "", thinking: false, checking: null, turn: 0 });
    app.maia.onStatus = () => this.status();
    app.layout("desk");
    document.body.dataset.phase = "play";
    app.header({ title: "Play it out", back: g.back || "#/" });
    app.showing = this;
    this.draw();
    this.show(this.line.length);
    this.reply();
  }

  get pos() { return this.line.length ? this.line[this.line.length - 1].pos : this.start.pos; }
  get mine() { return this.pos.turn === (this.g.side === "b" ? BLACK : 0); }
  get result() { return gameResult([...this.before, this.start.pos, ...this.line.map((x) => x.pos)]); }

  scene() {
    return {
      id: "play", side: this.g.side, place: { ...this.start, path: this.g.history, base: this.g.fen || null }, arrows: [], squares: [], line: this.line,
      boxed: true, numbers: !!this.checked,
      label: this.line.length ? "The game" : "", note: this.line.length ? "" : `<span class="muted">The position you're playing from.</span>`,
      canMove: (ply) => ply === this.line.length && this.mine && !this.result,
      onPlay: (move) => this.play(move),
    };
  }

  show(ply, slide = false) { this.app.stage.show(this.scene(), { ply, slide }); this.status(); }

  draw() {
    const { app, g } = this;
    const goals = (Array.isArray(g.plans) ? g.plans : []).filter((p) => p && text(p.name)).slice(0, 6);
    app.panel.innerHTML = `<section class="play">
      <p class="kicker">${youAre(g.side)}<label class="against">against <select id="play-level" aria-label="Maia's rating">${LEVELS.map((l) => `<option value="${l}"${l === g.level ? " selected" : ""}>Maia ${l}</option>`).join("")}</select></label></p>
      <h1>${esc(text(g.title) || "Play it out")}</h1>
      ${text(g.goal) ? `<div class="part goal-box"><h2>Your goal</h2><p class="rule">${rich(g.goal)}</p></div>` : ""}
      ${text(g.idea) ? `<details class="idea-again"><summary>The idea</summary><div class="prose">${paragraphs(g.idea)}</div></details>` : ""}
      ${goals.length ? `<div class="part goal-box"><h2>${goals.length > 1 ? "Plans to choose from" : "The plan"}</h2>${bullets(goals.map((p) => (text(p.goal) ? `**${text(p.name)}.** ${text(p.goal)}` : text(p.name))))}</div>` : ""}
      <p id="status" class="status" aria-live="polite"></p>
      <div class="actions">
        <button type="button" data-act="undo" id="play-undo">Take back</button>
        <button type="button" data-act="restart" id="restart">Start again</button>
        <button type="button" data-act="check" id="check">Check my moves</button>
      </div>
      <div id="checked">${this.checked}</div></section>`;
    this.status();
  }

  status() {
    const el = document.getElementById("status");
    if (!el || !this.g || this.app.showing !== this) return;
    const { maia } = this.app, r = this.result;
    el.className = "status";
    if (r) {
      const won = r.result !== "1/2-1/2" && (r.result === "1-0") === (this.g.side === "w");
      el.innerHTML = r.result === "1/2-1/2" ? `<b>A draw</b>: ${ENDS[r.reason] || esc(r.reason)}.` : `<b>${won ? "You won" : `Maia ${this.g.level} won`}</b> by checkmate.`;
    } else if (this.failed) el.innerHTML = `${esc(this.failed)} <button type="button" class="link" data-act="retry">Try again</button>`;
    else if (this.mine) el.textContent = "Your move.";
    else { el.textContent = maia.status === "ready" ? `Maia ${this.g.level} is thinking` : maia.statusText() || "Maia is thinking"; el.classList.add("thinking"); }
    document.getElementById("play-undo").disabled = !this.line.some((x) => (x.before.turn === BLACK) === (this.g.side === "b"));
    document.getElementById("restart").disabled = !this.line.length;
    document.getElementById("check").disabled = !this.line.length || !!this.checking;
  }

  add(move) {
    const pos = this.pos;
    this.line.push({ san: pos.san(move), uci: moveToUci(move), move, before: pos, pos: pos.play(move), cp: null, t: "", arrows: [], squares: [] });
    this.keep();
  }

  keep() {
    this.g.moves = this.line.map((x) => x.uci);
    this.app.store.game = this.g; // (another tab may have changed the store)
    this.app.save();
  }

  play(move) {
    this.add(move);
    this.app.stage.knock(move);
    this.show(this.line.length);
    this.after();
  }

  after() {
    if (this.result) { if (this.app.store.settings.sound) setTimeout(() => sound("end"), 200); return; }
    this.reply();
  }

  /** Maia's move, when it's its turn. */
  async reply() {
    if (this.mine || this.result) return;
    const { app, g } = this;
    const turn = ++this.turn; // a take back, a restart or leaving makes the answer stale
    this.failed = "";
    this.status();
    const asked = Date.now();
    try {
      const m = await app.maia.ask({ fen: g.fen || null, moves: [...g.history, ...g.moves], elo: g.level, style: app.store.settings.style });
      await new Promise((r) => setTimeout(r, Math.max(0, 450 - (Date.now() - asked)))); // so the answer doesn't land at once
      if (turn !== this.turn || app.showing !== this) return;
      const move = this.pos.moveFromUci(m.uci);
      if (!move) throw new Error("Maia's move didn't fit the position.");
      const following = app.stage.ply === this.line.length;
      this.add(move);
      if (following) { app.stage.knock(move); this.show(this.line.length, true); }
      else this.show(app.stage.ply); // looking back at an earlier move: stay there
      if (this.result) this.after();
    } catch (err) {
      if (turn !== this.turn || app.showing !== this) return;
      this.failed = app.maia.status === "error" ? app.maia.statusText() : `Maia couldn't move: ${err.message}`;
      this.status();
    }
  }

  cut(n) {
    this.turn++;
    this.failed = "";
    this.line.length = n;
    this.keep();
    this.checked = "";
    this.show(n);
    document.getElementById("checked").innerHTML = "";
    this.reply();
  }

  /** Stockfish goes over the game so far and marks the player's moves that gave something up. */
  async check() {
    const { app, line } = this;
    const run = (this.checking = {});
    const out = document.getElementById("checked");
    const all = [this.start.pos, ...line.map((x) => x.pos)], cps = [], best = []; // (the best line in each position)
    this.status();
    let slips = 0, stopped = false;
    for (let i = 0; i < all.length; i++) {
      out.innerHTML = `<p class="muted">Checking move ${Math.min(i + 1, line.length)} of ${line.length}…</p>`;
      const pos = all[i];
      let r = null;
      if (pos.legalMoves().length) {
        r = await app.analyst.search({ fen: pos.fen(), depth: 13, movetime: 1200, multipv: 1 }).catch(() => null);
        if (this.checking !== run || app.showing !== this || this.line !== line) return;
        if (!r) { stopped = true; break; }
      }
      const cp = r ? lineCp(r.lines[0]) : pos.inCheck() ? -100000 : 0; // for the side to move
      cps.push(pos.turn === (this.g.side === "b" ? BLACK : 0) ? cp : -cp);
      best.push(r ? r.lines[0].pv : []);
      if (i === 0) continue;
      const x = line[i - 1];
      x.cp = cps[i];
      const mine = (x.before.turn === BLACK) === (this.g.side === "b");
      const drop = chances(cps[i - 1]) - chances(cps[i]);
      if (mine && drop >= 7 && best[i - 1].length && best[i - 1][0] !== x.uci) {
        slips++;
        x.mark = drop >= 30 ? "blunder" : drop >= 15 ? "mistake" : "inaccuracy";
        x.glyph = { blunder: "??", mistake: "?", inaccuracy: "?!" }[x.mark];
        const after = (ucis) => buildLine(x.before, ucis.map((uci) => ({ uci })));
        const what = why({ line: after([x.uci, ...best[i]]), best: after(best[i - 1]), you: x.before.turn, cp: cps[i], bestCp: cps[i - 1], last: i > 1 ? line[i - 2].move : this.start.last });
        x.html = `<b>${esc(moveName(x.before, x.san))}</b> gives up about ${Math.round(drop)} points of your chances. ${rich(what)}`;
        x.arrows = [];
      }
      app.stage.refresh();
    }
    this.checking = null;
    if (stopped) { out.innerHTML = `<p>Stockfish couldn't look at every move. Try it again.</p>`; this.status(); return; }
    const now = cps.length ? Math.round(chances(cps[cps.length - 1])) : null;
    out.innerHTML = this.checked = `<p>${slips ? `${plural(slips, "move")} gave something up: ${slips === 1 ? "it's" : "they're"} marked in the game. Step to ${slips === 1 ? "it" : "each"} to see why.` : "None of your moves gave much up."}${now !== null ? ` Your chances now: <b>${now}%</b>.` : ""}</p>`;
    app.stage.scene.numbers = true;
    app.stage.refresh();
    this.status();
  }

  act(name) {
    const { g, line } = this;
    if (name === "undo") {
      let n = line.length - 1;
      while (n >= 0 && (line[n].before.turn === BLACK) !== (g.side === "b")) n--;
      if (n >= 0) this.cut(n);
    } else if (name === "restart") this.cut(0);
    else if (name === "check") this.check();
    else if (name === "retry") this.reply();
    else if (name === "analyse") this.app.analyse();
    else return false;
    return true;
  }

  change(el) {
    if (el.id !== "play-level") return;
    this.g.level = Number(el.value);
    this.app.store.settings.level = this.g.level; // and for the next game
    this.keep();
    this.status();
  }

  leave() {
    this.turn++;
    if (this.checking) { this.checking = null; this.app.analyst.rest(); }
    this.app.maia.onStatus = () => {};
  }
}
