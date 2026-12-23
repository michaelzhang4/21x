// The board and the line under study: one board for every screen, and the box beside it (under it on a phone) with
// the moves to step through, the comment on the move just played, and what the arrows' colours mean.
//
// A screen shows a scene: {
//   id, label (what's being shown), side ("w" or "b": who sits at the bottom), place: { pos, last } (where it starts),
//   arrows, squares, note (HTML) for the starting position, line (see readLine in course.js; [] for none),
//   bare (HTML said after a move with no comment), end (HTML said after the last move as well),
//   numbers (show the winning chances after each move), boxed (show the box even when there's nothing in it),
//   plain (no key to the arrows' colours: the screen says what they are),
//   canMove(ply): may the side to move be moved here? with onPlay(move, ply),
//   or movesFrom(sq) and onMove(from, to) to handle moves in its own way,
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

export class Stage {
  constructor({ board, box, settings }) {
    this.box = box;
    this.settings = settings; // () => the player's settings
    this.scene = null;
    this.ply = 0;
    this.flipped = false;
    this.board = new CoachBoard(board, { movesFrom: (sq) => this.movesFrom(sq), onMove: (from, to, how) => this.moved(from, to, how) });
    box.innerHTML = `<div class="lb-head"><span class="lb-label"></span><span class="lb-chances"></span></div>
      <div class="lb-line">
        <button type="button" class="lb-btn" data-step="start" aria-label="Back to the start of the line"><svg><use href="#i-first"/></svg></button>
        <button type="button" class="lb-btn" data-step="-1" aria-label="Previous move"><svg><use href="#i-prev"/></svg></button>
        <div class="lb-moves" aria-label="Moves"></div>
        <button type="button" class="lb-btn next" data-step="1" aria-label="Next move"><svg><use href="#i-next"/></svg></button>
      </div>
      <div class="lb-note" aria-live="polite"></div>
      <div class="lb-legend"></div>`;
    const part = (name) => box.querySelector(`.lb-${name}`);
    this.el = { label: part("label"), chances: part("chances"), line: part("line"), moves: part("moves"), note: part("note"), legend: part("legend") };
    box.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.ply) this.go(Number(b.dataset.ply));
      else if (b.dataset.step === "start") this.go(0);
      else if (b.dataset.step) this.step(Number(b.dataset.step));
    });
  }

  /** The position on the board. */
  get pos() { return this.ply ? this.scene.line[this.ply - 1].pos : this.scene.place.pos; }
  get atEnd() { return !this.scene || this.ply >= this.scene.line.length; }

  /** Show a scene, at a move of its line. slide: the move that led there slides in. */
  show(scene, { ply = 0, slide = false } = {}) {
    this.scene = scene;
    this.ply = Math.max(0, Math.min(ply, scene.line.length));
    const last = this.ply ? scene.line[this.ply - 1].move : scene.place.last;
    this.draw(slide && last ? slides(last) : null);
  }

  step(n) { return this.go(this.ply + n); }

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
    this.box.hidden = !(s.line.length || note || legend || s.boxed);
    if (this.box.hidden) return;
    this.el.label.textContent = s.label || "";
    this.el.chances.innerHTML = s.numbers && x && x.cp !== null && x.cp !== undefined ? `your chances <b>${Math.round(chances(x.cp))}%</b>` : "";
    this.el.line.hidden = !s.line.length;
    let html = "";
    s.line.forEach((m, i) => {
      const cls = [i + 1 === this.ply && "cur", m.t && "said", m.mark].filter(Boolean).join(" ");
      const move = `<button type="button" data-ply="${i + 1}"${cls ? ` class="${cls}"` : ""}>${esc(m.san)}${m.glyph ? `<span class="glyph ${m.mark || ""}">${esc(m.glyph)}</span>` : ""}</button>`;
      // A move stays with its number when the line wraps.
      html += i === 0 || m.before.turn !== BLACK ? `<span class="nb"><span class="num">${moveNumber(m.before)}</span>${move}</span>` : move;
    });
    this.el.moves.innerHTML = html;
    const cur = this.el.moves.querySelector(".cur");
    // Keep the move in view, scrolling only this strip.
    const strip = this.el.moves;
    if (cur) {
      strip.scrollLeft = cur.offsetLeft - strip.clientWidth / 2 + cur.offsetWidth / 2;
      if (cur.offsetTop < strip.scrollTop || cur.offsetTop + cur.offsetHeight > strip.scrollTop + strip.clientHeight) strip.scrollTop = cur.offsetTop - strip.clientHeight / 2;
    } else { strip.scrollLeft = 0; strip.scrollTop = 0; }
    this.box.querySelector('[data-step="start"]').disabled = this.box.querySelector('[data-step="-1"]').disabled = this.ply === 0;
    this.box.querySelector('[data-step="1"]').disabled = this.atEnd;
    this.el.note.innerHTML = note;
    // Room for the comments is kept while stepping through a line that has some, so that nothing jumps.
    this.el.note.hidden = !note && !(s.line.length && (!s.boxed || s.line.some((m) => m.t || m.html)));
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
    if (move) s.onPlay(move, ply);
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
