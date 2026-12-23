// The Explore board: move either side freely from any position, with Stockfish's best lines and, if asked, what
// players of a rating would do (Maia).
import { BLACK, gameResult, moveToUci } from "../../js/rules.js";
import { buildLine, lineText, moveName, position } from "./chess.js";
import { lineCp } from "./engine.js";
import { bar } from "./evidence.js";
import { chances } from "./grade.js";
import { replayGame } from "./play.js";
import { esc } from "./text.js";

const KEY = "maia-coach/explore"; // this tab's board, so a reload keeps it
const RATINGS = [1800, 2000, 2200, 2500];

export class ExploreView {
  constructor(app) {
    this.app = app;
    this.known = new Map(); // Stockfish's lines by position
    this.people = new Map(); // Maia's moves by position and rating
    this.rating = null;     // whose moves to show (null: not asked for)
  }

  mount() {
    const { app } = this;
    let from = app.exploring;
    if (!from) { try { from = JSON.parse(sessionStorage.getItem(KEY)); } catch { /* start from the first position */ } }
    const set = replayGame(from && { fen: from.fen, history: [], moves: from.history }) || replayGame({ history: [], moves: [] });
    this.from = { side: from && from.side === "w" ? "w" : "b", title: from && typeof from.title === "string" ? from.title : "", back: from && Number.isInteger(from.back) ? from.back : 0, url: from && from.url };
    this.fen = from && from.fen && position(from.fen) ? from.fen : null;
    this.start = set.start;
    this.line = set.line;
    app.maia.onStatus = () => this.drawPeople();
    app.layout("desk");
    document.body.dataset.phase = "explore";
    app.header({ title: "Explore", back: this.from.url || "#/" });
    app.showing = this;
    app.panel.innerHTML = `<section class="explore">
      <p class="kicker"><span>Move either side. The arrow is Stockfish's best move.</span></p>
      <div id="eval" class="eval-line"></div>
      <div id="lines" class="sf-lines"></div>
      <h2>What people would play</h2>
      <div class="chips" role="radiogroup" aria-label="Players rated">${RATINGS.map((r) => `<button type="button" role="radio" data-act="people" data-r="${r}" aria-checked="${r === this.rating}">${r}</button>`).join("")}</div>
      <div id="people-here" class="people-here"></div>
      <div class="actions">
        <button type="button" data-act="reset" id="reset">Back to the position</button>
        <button type="button" data-act="flip">Flip the board</button>
        <button type="button" data-act="play">Play from here against Maia</button>
      </div></section>`;
    this.show(this.line.length);
  }

  get stage() { return this.app.stage; }

  scene() {
    return {
      id: "explore", side: this.from.side, place: this.start, arrows: this.best(0), squares: [], line: this.line, boxed: true, plain: true, label: "Moves",
      note: "", canMove: () => true, onPlay: (move, ply) => this.play(moveToUci(move), ply), onStep: () => this.look(),
    };
  }

  show(ply, slide = false) {
    this.stage.show(this.scene(), { ply, slide });
    this.look();
  }

  play(uci, ply = this.stage.ply) {
    const pos = this.stage.pos, move = pos.moveFromUci(uci);
    if (!move) return;
    this.stage.knock(move);
    if (!this.line[ply] || this.line[ply].uci !== uci) {
      this.line = [...this.line.slice(0, ply), ...buildLine(pos, [{ uci }]).map((x) => ({ ...x, t: "", cp: null, arrows: [], squares: [] }))];
    }
    this.show(ply + 1, true);
    this.keep();
  }

  keep() {
    this.app.exploring = { fen: this.fen, history: this.line.map((x) => x.uci), side: this.from.side, title: this.from.title, back: this.from.back, url: this.from.url };
    try { sessionStorage.setItem(KEY, JSON.stringify(this.app.exploring)); } catch { /* only this page then */ }
  }

  /** Stockfish's best move at a ply, as an arrow in the mover's colour. */
  best(ply) {
    const pos = ply ? this.line[ply - 1].pos : this.start.pos;
    const v = this.known.get(pos.key());
    const m = v && v.lines[0] && pos.moveFromUci(v.lines[0].uci);
    return m ? [{ from: m.from, to: m.to, color: (pos.turn === BLACK) === (this.from.side === "b") ? "green" : "red" }] : [];
  }

  /** What's on the board needs: Stockfish's lines, and Maia's moves if they're wanted. */
  async look() {
    const { stage, app } = this;
    const pos = stage.pos, key = pos.key();
    this.trouble = "";
    this.draw();
    if (this.known.has(key) && this.known.get(key).done) { app.analyst.rest(); }
    else if (pos.legalMoves().length) {
      const keep = (r, done) => {
        this.known.set(key, { ...r, done });
        if (app.showing === this && stage.pos.key() === key) this.draw();
      };
      app.analyst.search({ fen: pos.fen(), depth: 18, movetime: 5000, multipv: 3, onInfo: (r) => keep(r, false) })
        .then((r) => { if (r && stage.pos.key() === key) keep(r, true); })
        .catch((err) => { if (app.showing === this) { this.trouble = err.message; this.draw(); } });
    }
    if (this.rating) this.askPeople();
  }

  draw() {
    const { stage } = this;
    const pos = stage.pos, v = this.known.get(pos.key());
    // The arrow for the position on the board goes with the move that led to it.
    const x = stage.ply ? this.line[stage.ply - 1] : stage.scene;
    x.arrows = this.best(stage.ply);
    stage.refresh();
    const el = document.getElementById("eval");
    if (!el) return;
    const over = gameResult([pos]);
    const lines = v ? v.lines : [];
    const sign = (pos.turn === BLACK) === (this.from.side === "b") ? 1 : -1;
    if (over && !pos.legalMoves().length) el.innerHTML = `<b>${over.reason === "checkmate" ? "Checkmate" : "Stalemate"}</b>`;
    else if (!lines.length) el.innerHTML = `<span class="muted">${this.trouble ? `Stockfish couldn't start (${esc(this.trouble)}). It's tried again at the next move.` : "Stockfish is looking…"}</span>`;
    else el.innerHTML = `<span>Your chances <b>${Math.round(chances(sign * lineCp(lines[0])))}%</b></span><small>${v.done ? "" : "thinking, "}depth ${v.depth}</small>`;
    document.getElementById("lines").innerHTML = lines.map((l) => {
      const line = buildLine(pos, l.pv.slice(0, 8).map((uci) => ({ uci })));
      return line.length ? `<button type="button" class="sf-line" data-act="move" data-uci="${line[0].uci}"><b>${this.pawns(l, pos)}</b><span>${esc(lineText(line))}</span></button>` : "";
    }).join("");
    document.getElementById("reset").disabled = stage.ply === this.from.back && this.line.length === this.from.back;
    this.drawPeople();
  }

  /** A score as every chess program shows it: pawns, White's view. */
  pawns(l, pos) {
    const s = pos.turn === BLACK ? -1 : 1;
    if (l.mate !== undefined) return `${s * l.mate < 0 ? "−" : ""}M${Math.abs(l.mate)}`;
    const v = (s * l.cp) / 100;
    return `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(1)}`;
  }

  async askPeople() {
    const { app, stage } = this;
    const ply = stage.ply, pos = stage.pos, id = `${pos.key()} ${this.rating}`;
    this.drawPeople();
    if (this.people.has(id) || !pos.legalMoves().length) return;
    this.people.set(id, null);
    try {
      const r = await app.maia.ask({ fen: this.fen, moves: this.line.slice(0, ply).map((x) => x.uci), elo: this.rating, style: "top" });
      this.people.set(id, r.moves);
    } catch { this.people.delete(id); }
    if (app.showing === this) this.drawPeople();
  }

  drawPeople() {
    const el = document.getElementById("people-here");
    if (!el || this.app.showing !== this) return;
    if (!this.rating) { el.innerHTML = `<p class="muted">Pick a rating.</p>`; return; }
    const pos = this.stage.pos;
    if (!pos.legalMoves().length) { el.innerHTML = ""; return; }
    const moves = this.people.get(`${pos.key()} ${this.rating}`);
    const { maia } = this.app;
    if (!moves) {
      el.innerHTML = maia.status === "error" ? `<p>${esc(maia.statusText())} <button type="button" class="link" data-act="retry">Try again</button></p>` : `<p class="muted">${maia.statusText() || "Thinking…"}</p>`;
      return;
    }
    el.innerHTML = moves.map(({ uci, p }) => {
      const m = pos.moveFromUci(uci);
      return m ? `<button type="button" class="person-move" data-act="move" data-uci="${uci}"><b>${esc(moveName(pos, pos.san(m)))}</b>${bar(p)}</button>` : "";
    }).join("");
  }

  act(name, el) {
    if (name === "move") this.play(el.dataset.uci);
    else if (name === "people") {
      this.rating = Number(el.dataset.r);
      for (const b of this.app.panel.querySelectorAll("[data-act=people]")) b.setAttribute("aria-checked", String(Number(b.dataset.r) === this.rating));
      this.askPeople();
    } else if (name === "retry") { this.app.maia.retry(); this.people.clear(); this.askPeople(); }
    else if (name === "reset") { this.line = this.line.slice(0, this.from.back); this.show(this.line.length); this.keep(); }
    else if (name === "flip") this.stage.flip();
    else if (name === "play") {
      const { ply } = this.stage;
      this.app.playOut({ fen: this.fen, history: this.line.slice(0, ply).map((x) => x.uci), side: this.from.side, title: this.from.title || "From the board", goal: "", idea: "", plans: [] });
    } else return false;
    return true;
  }

  leave() {
    this.keep();
    this.app.analyst.rest();
    this.app.maia.onStatus = () => {};
  }
}

