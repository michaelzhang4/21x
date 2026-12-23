// The app's board (js/board.js) with what lessons need: arrows in four colours and highlighted squares.
//
// The colours mean the same everywhere (coach/SCHEMA.md): green your plan, red the opponent's, blue support or an
// alternative, yellow the key square. They also differ in shape, for anyone who can't tell red from green: the
// opponent's arrows are dashed, and support is thin.
import { BoardView } from "../../js/board.js";

const SHAPES = {
  green: { shaft: 0.085, head: 0.25 },
  red: { shaft: 0.085, head: 0.25, dashed: true },
  blue: { shaft: 0.05, head: 0.2 },
  yellow: { shaft: 0.085, head: 0.25 },
};

export class CoachBoard extends BoardView {
  constructor(el, handlers) {
    super(el, handlers);
    this.marked = [];
    this.pointed = [];
  }

  /** state: as in js/board.js, with arrows [{ from, to, color }] and squares [{ sq, color }]. */
  render(state) {
    this.marked = state.squares || [];
    this.pointed = [];
    this.el.classList.toggle("still", !state.interactive);
    super.render(state);
  }

  /** Draw arrows (squares numbered as in js/rules.js), the player's own on top. */
  drawArrows(arrows = []) {
    const order = ["blue", "yellow", "red", "green"];
    const list = arrows.filter((a) => SHAPES[a.color]).sort((a, b) => order.indexOf(a.color) - order.indexOf(b.color));
    this.arrowLayer.innerHTML = list.map((a) => this.arrowSvg(a, list)).join("");
  }

  arrowSvg({ from, to, color }, all) {
    const { shaft, head, dashed } = SHAPES[color];
    const [c1, r1] = this.cell(from), [c2, r2] = this.cell(to);
    const dx = c2 - c1, dy = r2 - r1, len = Math.hypot(dx, dy);
    if (!len) return "";
    const ux = dx / len, uy = dy / len, px = -uy, py = ux; // along the arrow, and across it
    const headLen = head * 1.55;
    // Arrows that meet on a square stop a little short of its middle, so each head can be seen.
    const crowded = all.some((o) => o.to === to && (o.from !== from || o.color !== color));
    const start = 0.24, tip = len - (crowded ? 0.2 : 0.04), neck = tip - headLen;
    const at = (along, across) => `${(c1 + 0.5 + ux * along + px * across).toFixed(3)},${(r1 + 0.5 + uy * along + py * across).toFixed(3)}`;
    let d = "";
    const bar = (a, b, w = shaft) => { d += `M${at(a, w)}L${at(b, w)}L${at(b, -w)}L${at(a, -w)}Z`; };
    if (dashed) {
      // Whole dashes only, ending at the head.
      const room = neck - start, n = Math.max(1, Math.round(room / 0.34)), step = room / n;
      for (let i = 0; i < n; i++) bar(start + i * step, start + i * step + step * (i === n - 1 ? 1 : 0.64));
    } else if (neck > start) {
      bar(start, neck);
    }
    d += `M${at(neck, head)}L${at(tip, 0)}L${at(neck, -head)}Z`;
    return `<path class="${color}" d="${d}"/>`;
  }

  paint() {
    super.paint();
    this.squares.forEach((el) => el.classList.remove("hl-green", "hl-red", "hl-blue", "hl-yellow", "pointed"));
    for (const { sq, color } of this.marked) this.squares[sq].classList.add(`hl-${color}`);
    for (const sq of this.pointed) this.squares[sq].classList.add("pointed");
  }

  /** Point at squares named in the text ([] to stop). */
  point(squares) {
    this.pointed = squares;
    if (this.boardState) this.paint();
  }
}
