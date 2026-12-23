// Chess helpers on top of js/rules.js: moves written in SAN, lines to step through, and positions given as a
// FEN or as moves from the start. No DOM here, so the tests can run it in Node.
import { BLACK, CASTLE, PAWN, WHITE, Position, moveToUci, parseSquare } from "../../js/rules.js";

const LETTERS = { N: 2, B: 3, R: 4, Q: 5, K: 6 };
const SAN = /^([NBRQK])?([a-h])?([1-8])?[x:]?([a-h][1-8])(?:=?\(?([NBRQ])\)?)?$/;

/** The position of a FEN, or null if it isn't a playable one (both kings on the board). */
export function position(fen) {
  try {
    const pos = Position.fromFEN(fen);
    return pos.kingSquare(WHITE) >= 0 && pos.kingSquare(BLACK) >= 0 ? pos : null;
  } catch {
    return null;
  }
}

/** A move as written, without its number, dots, check marks and glyphs: "9...Nf6!?" -> "Nf6". */
export const plainSan = (san) => String(san ?? "").trim().replace(/^\d+\s*\.+\s*|^\.+\s*/, "").replace(/[+#!?]+$/, "");

/** The legal move a SAN names in a position, or null. Extra disambiguation ("Nbd7" for "Nd7") is accepted. */
export function moveFromSan(pos, san) {
  const s = plainSan(san);
  const castle = /^[O0o]-[O0o](-[O0o])?$/.exec(s);
  if (castle) return pos.legalMoves().find((m) => (m.flags & CASTLE) && (castle[1] ? m.to < m.from : m.to > m.from)) || null;
  const p = SAN.exec(s);
  if (!p) return null;
  const [, letter, file, rank, to, promo] = p;
  const type = letter ? LETTERS[letter] : PAWN;
  const fromFile = file || (letter ? null : to[0]); // "d5" is a push along the d-file
  const found = pos.legalMoves().filter((m) => (m.piece & 7) === type && m.to === parseSquare(to) &&
    m.promotion === (promo ? LETTERS[promo] : 0) &&
    (!fromFile || "abcdefgh"[m.from & 7] === fromFile) && (!rank || (m.from >> 3) + 1 === Number(rank)));
  return found.length === 1 ? found[0] : null;
}

/** "5." before White's move, "5..." before Black's. */
export const moveNumber = (pos) => `${pos.fullmove}${pos.turn === BLACK ? "..." : "."}`;

/** How a single move reads in a sentence: "Nf3" for White, "...Nf6" for Black. */
export const moveName = (pos, san) => (pos.turn === BLACK ? "..." : "") + san;

/**
 * A line of moves from `pos`, checked move by move: [{ san, uci, move, before, pos, ...what the item carried }].
 * An item is a SAN, or an object with uci, san or m. The line stops before the first move that isn't legal.
 */
export function buildLine(pos, items) {
  const out = [];
  let at = pos;
  for (const item of at && Array.isArray(items) ? items : []) {
    const it = typeof item === "string" ? { san: item } : item;
    if (!it || typeof it !== "object") break;
    const move = at.moveFromUci(it.uci) || moveFromSan(at, it.san ?? it.m);
    if (!move) break;
    const next = at.play(move);
    out.push({ ...it, san: at.san(move), uci: moveToUci(move), move, before: at, pos: next });
    at = next;
  }
  return out;
}

/** The moves in a text like "1.e4 c5 2.Nf3 g6" as SAN. */
export function sanTokens(text) {
  return String(text ?? "").replace(/\{[^}]*\}/g, " ").split(/\s+/)
    .map((t) => t.replace(/^\d+\.+/, "").replace(/^\.+/, "")).filter((t) => t && !/^(\*|1-0|0-1|1\/2-1\/2)$/.test(t));
}

/** The numbered moves of a line: "9...Na5 10.Bb3 Nc4". */
export function lineText(line, from = 0, to = line.length) {
  return line.slice(from, to).map((x, i) => (i === 0 || x.before.turn === WHITE ? moveNumber(x.before) : "") + x.san).join(" ");
}

/** The same position with the other side to move (what they'd do if you passed), or null if you're in check. */
export function passed(pos) {
  if (pos.inCheck()) return null;
  const f = pos.fen().split(" ");
  f[1] = pos.turn === WHITE ? "b" : "w";
  f[3] = "-";
  if (pos.turn === BLACK) f[5] = String(pos.fullmove + 1);
  return position(f.join(" "));
}

/** Where a piece of the side to move can go from `sq`, or null if it isn't theirs. */
export function destinations(pos, sq) {
  const p = pos.board[sq];
  if (!p || ((p & 8) ? BLACK : WHITE) !== pos.turn) return null;
  return [...new Set(pos.legalMoves().filter((m) => m.from === sq).map((m) => m.to))];
}

/** Which pieces slide when a move is played (the rook too when castling): [{ from, to }]. */
export function slides(m) {
  const out = [{ from: m.from, to: m.to }];
  if (m.flags & CASTLE) {
    const kingside = m.to > m.from;
    out.push({ from: kingside ? m.from + 3 : m.from - 4, to: kingside ? m.from + 1 : m.from - 1 });
  }
  return out;
}

/** A short, stable name for a position (its board, side to move, castling and en passant). */
export function positionHash(pos) {
  let h = 0x811c9dc5;
  for (const c of pos.key()) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  return h.toString(36);
}
