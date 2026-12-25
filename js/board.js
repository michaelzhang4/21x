// The board on screen: squares, pieces, highlights, and moving pieces by tapping or dragging.
import { QUEEN, ROOK, BISHOP, KNIGHT, CASTLE } from "./rules.js";

const LETTERS = " pnbrqk";
/** CSS class of a piece code, e.g. 9 (black pawn) -> "bp". */
export const pieceClass = (p) => (p & 8 ? "b" : "w") + LETTERS[p & 7];

/**
 * A king can also castle by going onto its rook, as on Lichess: the squares of the rooks that will do, each with the one the king
 * lands on. pos: the position on the board; from: the king's square; dests: where it can go.
 * It has to be castling by the rules; the squares alone don't tell. (In a lesson's question a move can be taken up again: a king that
 * has just gone from f7 to e8 can then still go to g8, and tapping the rook picks up the rook.) Where a piece may be put anywhere, the
 * rook's own square means what it says.
 */
export function castlingOnto(pos, from, dests) {
  const onto = new Map();
  for (const { from: king, to, flags } of pos.legalMoves()) {
    if (king !== from || !(flags & CASTLE)) continue;
    const rook = to > from ? from + 3 : from - 4;
    if (dests.includes(to) && !dests.includes(rook)) onto.set(rook, to);
  }
  return onto;
}

export class BoardView {
  /**
   * el: the board element.
   * movesFrom(sq): destination squares for the player's piece on sq ([] if it has none), or null
   *   if the player can't move that piece now.
   * onMove(from, to, { dragged }): the player picked a move (the app checks promotions).
   */
  constructor(el, { movesFrom, onMove }) {
    this.el = el;
    this.movesFrom = movesFrom;
    this.onMove = onMove;
    this.orientation = "white";
    this.interactive = false;
    this.showDests = true;
    this.selected = -1;
    this.dests = [];
    this.onto = new Map(); // of these, the rooks a king can castle with (see castlingOnto)
    this.drag = null;
    this.pieceEls = new Array(64).fill(null);
    this.squares = [];
    for (let sq = 0; sq < 64; sq++) {
      const d = document.createElement("div");
      d.className = "sq " + (((sq >> 3) + (sq & 7)) % 2 ? "l" : "d");
      this.squares.push(d);
      el.appendChild(d);
    }
    // Arrows (the move to play when training, Stockfish's best move): an SVG over the pieces,
    // in board units (one square = 1).
    this.arrowLayer = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    this.arrowLayer.setAttribute("class", "arrows");
    this.arrowLayer.setAttribute("viewBox", "0 0 8 8");
    this.arrowLayer.setAttribute("aria-hidden", "true");
    el.appendChild(this.arrowLayer);
    this.layout();
    el.addEventListener("pointerdown", (e) => this.pointerDown(e));
    el.addEventListener("pointermove", (e) => this.pointerMove(e));
    el.addEventListener("pointerup", (e) => this.pointerUp(e));
    el.addEventListener("pointercancel", () => this.cancelDrag());
    el.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  /** [column, row] on screen, counted from the top left. */
  cell(sq) {
    const f = sq & 7, r = sq >> 3;
    return this.orientation === "white" ? [f, 7 - r] : [7 - f, r];
  }

  squareAt(x, y) {
    const rect = this.el.getBoundingClientRect();
    const col = Math.floor(((x - rect.left) / rect.width) * 8);
    const row = Math.floor(((y - rect.top) / rect.height) * 8);
    if (col < 0 || col > 7 || row < 0 || row > 7) return -1;
    return this.orientation === "white" ? (7 - row) * 8 + col : row * 8 + (7 - col);
  }

  place(el, sq) {
    const [c, r] = this.cell(sq);
    el.style.transform = `translate(${c * 100}%, ${r * 100}%)`;
  }

  layout() {
    this.squares.forEach((d, sq) => {
      const [c, r] = this.cell(sq);
      d.style.left = c * 12.5 + "%";
      d.style.top = r * 12.5 + "%";
      d.textContent = "";
      if (c === 0) d.insertAdjacentHTML("beforeend", `<span class="coord rank">${(sq >> 3) + 1}</span>`);
      if (r === 7) d.insertAdjacentHTML("beforeend", `<span class="coord file">${"abcdefgh"[sq & 7]}</span>`);
    });
  }

  /** Draw arrows: [{ from, to, kind }] (kind is a CSS class: "hint" or "best"). */
  drawArrows(arrows = []) {
    let svg = "";
    for (const { from, to, kind } of arrows) {
      const [c1, r1] = this.cell(from), [c2, r2] = this.cell(to);
      const x1 = c1 + 0.5, y1 = r1 + 0.5, x2 = c2 + 0.5, y2 = r2 + 0.5;
      const len = Math.hypot(x2 - x1, y2 - y1);
      if (!len) continue;
      const ux = (x2 - x1) / len, uy = (y2 - y1) / len; // along the arrow
      const px = -uy, py = ux;                          // across it
      const shaft = 0.09, head = 0.26, headLen = 0.42, start = 0.18;
      const sx = x1 + ux * start, sy = y1 + uy * start; // start a little off the piece's centre
      const bx = x2 - ux * headLen, by = y2 - uy * headLen;
      const pts = [
        [sx + px * shaft, sy + py * shaft], [bx + px * shaft, by + py * shaft], [bx + px * head, by + py * head],
        [x2, y2], [bx - px * head, by - py * head], [bx - px * shaft, by - py * shaft], [sx - px * shaft, sy - py * shaft],
      ];
      svg += `<polygon class="${kind || "hint"}" points="${pts.map(([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`).join(" ")}"/>`;
    }
    this.arrowLayer.innerHTML = svg;
  }

  /**
   * Show a position. state: { pos (a Position), orientation, lastMove: {from, to} | null, check (square or -1),
   * interactive, showDests, animate: [{from, to}] pieces to slide (already at `to` in the position),
   * arrows: [{ from, to, kind }] }.
   */
  render(state) {
    this.cancelDrag();
    this.closePromotion();
    if (state.orientation !== this.orientation) {
      this.orientation = state.orientation;
      this.layout();
    }
    this.interactive = state.interactive;
    this.showDests = state.showDests;
    this.boardState = state;
    if (!this.interactive) { this.selected = -1; this.dests = []; }

    // Pieces: rebuilt each time (there are at most 32).
    this.pieceEls.forEach((p) => p && p.remove());
    this.pieceEls.fill(null);
    for (let sq = 0; sq < 64; sq++) {
      const p = state.pos.board[sq];
      if (!p) continue;
      const el = document.createElement("div");
      el.className = "piece " + pieceClass(p);
      this.place(el, sq);
      this.el.appendChild(el);
      this.pieceEls[sq] = el;
    }
    for (const a of state.animate || []) {
      const el = this.pieceEls[a.to];
      if (!el) continue;
      this.place(el, a.from);
      el.getBoundingClientRect(); // start from the old square
      el.classList.add("anim");
      this.place(el, a.to);
      el.addEventListener("transitionend", () => el.classList.remove("anim"), { once: true });
    }
    this.drawArrows(state.arrows);
    this.paint();
  }

  /** Square highlights: last move, check, selection and where the selected piece can go. */
  paint() {
    const s = this.boardState;
    this.squares.forEach((d, sq) => {
      d.classList.toggle("last", !!s.lastMove && (sq === s.lastMove.from || sq === s.lastMove.to));
      d.classList.toggle("check", sq === s.check);
      d.classList.toggle("sel", sq === this.selected);
      const dest = this.showDests && this.dests.includes(sq);
      d.classList.toggle("dest", dest);
      d.classList.toggle("capture", dest && !!s.pos.board[sq]);
      d.classList.remove("over");
    });
  }

  select(sq, dests) {
    this.selected = sq;
    this.onto = castlingOnto(this.boardState.pos, sq, dests);
    this.dests = [...dests, ...this.onto.keys()];
    this.paint();
  }

  clearSelection() {
    this.selected = -1;
    this.dests = [];
    if (this.boardState) this.paint();
  }

  pointerDown(e) {
    if (!this.interactive || e.button > 0 || this.promo) return;
    const sq = this.squareAt(e.clientX, e.clientY);
    if (sq < 0) return;
    e.preventDefault();
    if (this.selected >= 0 && sq !== this.selected && this.dests.includes(sq)) {
      const from = this.selected;
      this.clearSelection();
      this.onMove(from, this.onto.get(sq) ?? sq, { dragged: false });
      return;
    }
    const dests = this.movesFrom(sq);
    if (!dests) { this.clearSelection(); return; }
    const wasSelected = this.selected === sq;
    this.select(sq, dests);
    this.drag = { sq, id: e.pointerId, x: e.clientX, y: e.clientY, active: false, wasSelected, el: this.pieceEls[sq], over: -1 };
    try { this.el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  }

  pointerMove(e) {
    const d = this.drag;
    if (!d || e.pointerId !== d.id || !d.el) return;
    if (!d.active) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
      d.active = true;
      d.el.classList.add("drag");
    }
    const rect = this.el.getBoundingClientRect();
    const size = rect.width / 8;
    d.el.style.transform = `translate(${e.clientX - rect.left - size / 2}px, ${e.clientY - rect.top - size / 2}px)`;
    const over = this.squareAt(e.clientX, e.clientY);
    if (over !== d.over) {
      if (d.over >= 0) this.squares[d.over].classList.remove("over");
      if (over >= 0 && this.dests.includes(over)) this.squares[over].classList.add("over");
      d.over = over;
    }
  }

  pointerUp(e) {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    this.drag = null;
    if (d.over >= 0) this.squares[d.over].classList.remove("over");
    if (d.active) {
      d.el.classList.remove("drag");
      const over = this.squareAt(e.clientX, e.clientY), to = this.onto.get(over) ?? over;
      if (over >= 0 && over !== d.sq && this.dests.includes(over)) {
        this.place(d.el, to);
        this.clearSelection();
        this.onMove(d.sq, to, { dragged: true });
      } else {
        this.place(d.el, d.sq); // back where it was, still selected
      }
    } else if (d.wasSelected) {
      this.clearSelection(); // tapped the selected piece again
    }
  }

  cancelDrag() {
    const d = this.drag;
    this.drag = null;
    if (d && d.el) {
      d.el.classList.remove("drag");
      this.place(d.el, d.sq);
    }
  }

  /** Ask which piece to promote to; resolves to a piece type, or null if cancelled. */
  choosePromotion(to, color) {
    this.closePromotion();
    return new Promise((resolve) => {
      const layer = document.createElement("div");
      layer.className = "promo";
      const picker = { cancel: () => done(null) };
      const done = (type) => {
        if (this.promo !== picker) return; // already answered
        this.promo = null;
        layer.remove();
        resolve(type);
      };
      const [c, r] = this.cell(to);
      const step = r === 0 ? 1 : -1;
      [QUEEN, KNIGHT, ROOK, BISHOP].forEach((type, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", { [QUEEN]: "Queen", [KNIGHT]: "Knight", [ROOK]: "Rook", [BISHOP]: "Bishop" }[type]);
        b.style.left = c * 12.5 + "%";
        b.style.top = (r + i * step) * 12.5 + "%";
        b.innerHTML = `<span class="piece ${color === 1 ? "b" : "w"}${LETTERS[type]}"></span>`;
        b.addEventListener("pointerdown", (e) => { e.stopPropagation(); done(type); });
        layer.appendChild(b);
      });
      layer.addEventListener("pointerdown", (e) => { e.stopPropagation(); done(null); });
      this.promo = picker;
      this.el.appendChild(layer);
    });
  }

  closePromotion() {
    if (this.promo) this.promo.cancel();
  }
}
