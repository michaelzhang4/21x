// The board and the line under study: one board for every screen, and the box beside it (under it on a phone) with
// the moves to step through, the comment on the move just played, and what the arrows' colours mean.
//
// A screen shows a scene: {
//   id, label (what's being shown, for a screen reader), head (HTML above the moves), side ("w" or "b": who sits at the bottom),
//   place (where it starts): { pos, last, path (the moves that led there, UCI; null: not known), base (the FEN they start from;
//     null: the usual start), home (how many of them led to the position the screen is about; all, if it's left out) },
//   arrows, squares, note (HTML) for the starting position, line (see readLine in course.js; [] for none),
//   first (the strip starts at this move; the ones before it only show when they're stepped back to),
//   bare (HTML said after a move with no comment), end (HTML said after the last move as well),
//   numbers (show the winning chances after each move, or now: the text for the one on the board), boxed (show the box even when there's nothing in it),
//   plain (no key to the arrows' colours: the screen says what they are), corner (another button than the stage's own),
//   canMove(ply): may the side to move be moved here? with onPlay(move, ply, { dragged }),
//   or movesFrom(sq) and onMove(from, to) to handle moves in its own way,
//   canGoOn() and goOn(): what "next" does at the end of the line,
//   onStep(ply) }
import { BLACK, CAPTURE } from "../../js/rules.js";
import { CoachBoard } from "./cboard.js";
import { destinations, moveNumber, slides } from "./chess.js";
import { chances } from "./grade.js";
import { sound } from "./sound.js";
import { esc, rich } from "./text.js";

const swatch = (color) => (color === "yellow"
  ? `<svg viewBox="0 0 26 12" aria-hidden="true"><rect class="yellow" x="7" y="0" width="12" height="12" rx="2"/></svg>`
  : `<svg viewBox="0 0 26 12" aria-hidden="true"><path class="${color}" d="${{
    green: "M0 4.2H16V7.8H0Z", red: "M0 4.2H4.5V7.8H0Z M6.8 4.2H11.3V7.8H6.8Z M13.6 4.2H16V7.8H13.6Z", blue: "M0 5H16V7H0Z",
  }[color]} M15.5 0.5L25 6L15.5 11.5Z"/></svg>`);

/** The button that takes the position on the board to the analysis (analysis.js). */
export const analyseButton = (label = "Analyse", cls = "to-analysis") => `<button type="button" class="${cls}" data-act="analyse"><svg aria-hidden="true"><use href="#i-analyse"/></svg>${label}</button>`;

/** A move in a position, as a name for what's said about it. */
export const noteKey = ({ before, uci }) => `${before.key()} ${uci}`;

export class Stage {
  /** settings: () => the player's settings; corner: the button at the right end of the moves (HTML), on every scene that has none of its own. */
  constructor({ board, box, settings, corner = "" }) {
    this.box = box;
    this.settings = settings;
    this.corner = corner;
    this.scene = null;
    this.ply = 0;
    this.flipped = false;
    this.board = new CoachBoard(board, { movesFrom: (sq) => this.movesFrom(sq), onMove: (from, to, how) => this.moved(from, to, how) });
    box.setAttribute("role", "group");
    box.innerHTML = `<div class="lb-head"></div>
      <div class="lb-line">
        <button type="button" class="lb-btn" data-step="start" aria-label="Back to the start of the line"><svg><use href="#i-first"/></svg></button>
        <button type="button" class="lb-btn" data-step="-1" aria-label="Previous move"><svg><use href="#i-prev"/></svg></button>
        <div class="lb-moves" aria-label="Moves"></div>
        <button type="button" class="lb-btn next" data-step="1" aria-label="Next move"><svg><use href="#i-next"/></svg></button>
        <span class="lb-corner"></span>
      </div>
      <div class="lb-note" aria-live="polite"></div>
      <div class="lb-legend"></div>`;
    const part = (name) => box.querySelector(`.lb-${name}`);
    this.el = Object.fromEntries(["head", "corner", "line", "moves", "note", "legend"].map((name) => [name, part(name)]));
    box.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.ply) this.go(Number(b.dataset.ply));
      else if (b.dataset.step === "start") this.start();
      else if (b.dataset.step) this.step(Number(b.dataset.step));
    });
  }

  /** The position on the board. */
  get pos() { return this.ply ? this.scene.line[this.ply - 1].pos : this.scene.place.pos; }
  get atEnd() { return !this.scene || this.ply >= this.scene.line.length; }

  /** How the position on the board came about, for going on from it elsewhere (see Moves in moves.js): { fen, history, home, at }. */
  get trail() {
    const { place, line } = this.scene, before = place.path || [];
    return {
      fen: place.path ? place.base || null : place.pos.fen(), history: [...before, ...line.map((x) => x.uci)],
      home: place.home ?? before.length, at: before.length + this.ply,
    };
  }

  /** What's said about the moves of the line. */
  get notes() { return Object.fromEntries(this.scene.line.filter((x) => x.t).map((x) => [noteKey(x), x.t])); }

  /** Show a scene, at a move of its line. slide: the move that led there slides in. */
  show(scene, { ply = 0, slide = false } = {}) {
    this.scene = scene;
    this.ply = Math.max(0, Math.min(ply, scene.line.length));
    const last = this.ply ? scene.line[this.ply - 1].move : scene.place.last;
    this.draw(slide && last ? slides(last) : null);
  }

  step(n) {
    const s = this.scene;
    if (n > 0 && this.atEnd && s && s.canGoOn && s.canGoOn()) { s.goOn(); return true; }
    return this.go(this.ply + n);
  }

  /** Back to the start of what the strip shows, and from there to the very first position. */
  start() { const first = (this.scene && this.scene.first) || 0; return this.go(this.ply > first ? first : 0); }

  go(ply) {
    const s = this.scene;
    if (!s) return false;
    const to = Math.max(0, Math.min(ply, s.line.length)), was = this.ply;
    if (to === was) return false;
    this.ply = to;
    let animate = null;
    if (to === was + 1) { animate = slides(s.line[was].move); this.knock(s.line[was].move); }
    else if (to === was - 1) animate = slides(s.line[to].move).map((a) => ({ from: a.to, to: a.from }));
    this.draw(animate);
    if (s.onStep) s.onStep(this.ply);
    return true;
  }

  knock(move) { if (this.settings().sound) sound(move.flags & CAPTURE ? "capture" : "move"); }

  draw(animate = null) {
    const s = this.scene;
    if (!s) return;
    const x = this.ply ? s.line[this.ply - 1] : null, pos = this.pos;
    const last = x ? x.move : s.place.last;
    const legal = pos.legalMoves().length > 0;
    this.board.render({
      board: pos.board,
      orientation: (s.side === "b") !== this.flipped ? "black" : "white",
      lastMove: last ? { from: last.from, to: last.to } : null,
      check: pos.inCheck() ? pos.kingSquare(pos.turn) : -1,
      interactive: s.movesFrom ? true : legal && !!(s.canMove && s.canMove(this.ply)),
      showDests: this.settings().dots,
      animate,
      arrows: (x ? x.arrows : s.arrows) || [],
      squares: (x ? x.squares : s.squares) || [],
    });
    this.drawBox();
  }

  /** The arrows and the box again, without touching the pieces (one may be in the player's hand). */
  refresh() {
    const s = this.scene;
    if (!s) return;
    const x = this.ply ? s.line[this.ply - 1] : null;
    this.board.drawArrows((x ? x.arrows : s.arrows) || []);
    this.drawBox();
  }

  drawBox() {
    const s = this.scene, x = this.ply ? s.line[this.ply - 1] : null;
    const note = x ? (x.t ? rich(x.t) : x.html || (this.atEnd ? "" : s.bare) || "") + (s.end && this.atEnd ? `<span class="lb-end">${s.end}</span>` : "") : s.note || "";
    const legend = s.plain ? "" : this.legend(x || s);
    const corner = s.corner ?? this.corner, set = (el, html) => { if (el.drawn !== html) el.innerHTML = el.drawn = html; }; // (what's being pressed stays the same button)
    this.box.hidden = !(s.line.length || note || legend || s.boxed || corner);
    if (this.box.hidden) return;
    this.box.setAttribute("aria-label", s.label || "Moves");
    set(this.el.head, s.head || "");
    this.el.head.hidden = !s.head;
    set(this.el.corner, corner);
    // One row for everything: the moves and the button; without moves, what the colours mean and the button.
    const row = legend && !s.line.length ? this.el.line : this.box;
    if (this.el.legend.parentElement !== row) { if (row === this.box) row.append(this.el.legend); else row.prepend(this.el.legend); }
    for (const el of this.el.line.querySelectorAll(".lb-btn, .lb-moves")) el.hidden = !s.line.length;
    this.el.line.hidden = !s.line.length && !corner && row === this.box;
    const now = s.now ?? (s.numbers && x && x.cp !== null && x.cp !== undefined ? `${Math.round(chances(x.cp))}%` : ""); // your chances, at the move on the board
    let html = "";
    const from = s.first && this.ply >= s.first ? s.first : 0;
    s.line.forEach((m, i) => {
      if (i < from) return;
      const cls = [i + 1 === this.ply && "cur", m.t && "said", m.mark].filter(Boolean).join(" ");
      const move = `<button type="button" data-ply="${i + 1}"${cls ? ` class="${cls}"` : ""}>${esc(m.san)}${m.glyph ? `<span class="glyph ${m.mark || ""}">${esc(m.glyph)}</span>` : ""}${now && i + 1 === this.ply ? `<small title="Your chances">${esc(now)}</small>` : ""}</button>`;
      // A move stays with its number when the line wraps.
      html += i === from || m.before.turn !== BLACK ? `<span class="nb"><span class="num">${moveNumber(m.before)}</span>${move}</span>` : move;
    });
    set(this.el.moves, html);
    const cur = this.el.moves.querySelector(".cur");
    // Keep the move in view, scrolling only this strip.
    const strip = this.el.moves;
    if (cur) {
      strip.scrollLeft = cur.offsetLeft - strip.clientWidth / 2 + cur.offsetWidth / 2;
      if (cur.offsetTop < strip.scrollTop || cur.offsetTop + cur.offsetHeight > strip.scrollTop + strip.clientHeight) strip.scrollTop = cur.offsetTop - strip.clientHeight / 2;
    } else { strip.scrollLeft = 0; strip.scrollTop = 0; }
    this.box.querySelector('[data-step="start"]').disabled = this.box.querySelector('[data-step="-1"]').disabled = this.ply === 0;
    this.box.querySelector('[data-step="1"]').disabled = this.atEnd && !(s.canGoOn && s.canGoOn());
    this.el.note.innerHTML = note;
    // Beside the board, room for the comments is kept once a line that has some is stepped through, so that nothing jumps. (On a phone the words need it.)
    this.el.note.hidden = !note && !s.line.some((m) => m.t || m.html);
    this.el.legend.innerHTML = legend;
    this.el.legend.hidden = !legend;
    this.box.classList.toggle("moved", !!x);
  }

  legend({ arrows = [], squares = [] }) {
    const used = new Set([...arrows, ...squares].map((a) => a.color));
    const them = this.scene.side === "b" ? "White" : "Black";
    return [["green", "you"], ["red", them], ["blue", "support<i> or alternative</i>"], ["yellow", "key square"]]
      .filter(([c]) => used.has(c)).map(([c, what]) => `<span>${swatch(c)}<span>${what}</span></span>`).join("");
  }

  flip() { this.flipped = !this.flipped; this.draw(); }

  /** A few words on the board itself, for a moment: that this isn't the position it was. */
  announce(text) {
    const { el } = this.board, wrap = el.parentElement;
    for (const old of wrap.querySelectorAll(".board-word")) old.remove();
    const word = document.createElement("div");
    word.className = "board-word";
    word.setAttribute("role", "status");
    word.textContent = text;
    wrap.append(word);
    setTimeout(() => word.remove(), 2200);
    el.classList.remove("fresh");
    void el.offsetWidth; // so that it plays again
    el.classList.add("fresh");
  }

  // ---------- Moves made on the board ----------

  movesFrom(sq) {
    const s = this.scene;
    if (!s) return null;
    if (s.movesFrom) return s.movesFrom(sq);
    return s.canMove && s.canMove(this.ply) ? destinations(this.pos, sq) : null;
  }

  async moved(from, to, how) {
    const s = this.scene;
    if (s.onMove) { s.onMove(from, to, how); return; }
    const ply = this.ply, move = await this.pick(this.pos, from, to);
    if (this.scene !== s || this.ply !== ply) return;
    if (move) s.onPlay(move, ply, how);
    else this.draw();
  }

  /** The legal move between two squares, asking what to promote to; null if that's cancelled. */
  async pick(pos, from, to) {
    const options = pos.legalMoves().filter((m) => m.from === from && m.to === to);
    if (options.length < 2) return options[0] || null;
    const type = await this.board.choosePromotion(to, pos.turn);
    return options.find((m) => m.promotion === type) || null;
  }
}
