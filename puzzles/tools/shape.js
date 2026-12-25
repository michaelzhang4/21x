// How like each other two positions are: the pawns first, since they make an opening what it is, then the pieces and where they stand.
// For the tools that look for puzzles like the positions the player gets, so it has to be quick: they compare millions.
import { KING, PAWN, Position, parseSquare } from "../../js/rules.js";

/** The board of a FEN (js/rules.js: 64 numbers, a1 first), after a move if one is given (UCI, taken to be legal). */
export function boardOf(fen, uci = "") {
  const board = Position.fromFEN(fen).board;
  if (!uci) return board;
  const from = parseSquare(uci.slice(0, 2)), to = parseSquare(uci.slice(2, 4)), piece = board[from], type = piece & 7;
  if (type === PAWN && (from - to) % 8 && !board[to]) board[to + (to > from ? -8 : 8)] = 0; // en passant
  board[to] = uci[4] ? " pnbrq".indexOf(uci[4]) | (piece & 8) : piece;
  board[from] = 0;
  if (type === KING && Math.abs(from - to) === 2) {
    const corner = to > from ? to + 1 : to - 2;
    board[(from + to) / 2] = board[corner];
    board[corner] = 0;
  }
  return board;
}

const PIECES = " PNBRQK  pnbrqk", FILES = "abcdefgh", squares = new Map();
/** Whether one of these pieces (letters as in a FEN) stands on one of these squares: stands(board, "Bb", "g2 g7 c"), "c" being all of the c-file. */
export function stands(board, letters, where) {
  if (!squares.has(where)) squares.set(where, where.split(" ").flatMap((w) => (w[1] ? [parseSquare(w)] : [0, 1, 2, 3, 4, 5, 6, 7].map((rank) => rank * 8 + FILES.indexOf(w)))));
  return squares.get(where).some((sq) => board[sq] && letters.includes(PIECES[board[sq]]));
}

// ---------- Pawns ----------

const EDGES = 0x81818181 | 0; // the a- and h-files of four ranks
const bits = (n) => {
  n -= (n >>> 1) & 0x55555555;
  n = (n & 0x33333333) + ((n >>> 2) & 0x33333333);
  return (((n + (n >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
};

/** The pawns of a board as four numbers, a bit to a square: White's in the lower and the upper half, then Black's. */
export function pawnsOf(board) {
  const out = [0, 0, 0, 0];
  for (let sq = 8; sq < 56; sq++) if ((board[sq] & 7) === PAWN) out[(board[sq] >> 3) * 2 + (sq >> 5)] |= 1 << (sq & 31);
  return out;
}

/** How far apart two pawn structures are: 1 for a pawn that's only in one of them, so 2 for one that stands elsewhere. Half of that at the edges. */
export function pawnsApart(a, b) {
  let n = 0;
  for (let i = 0; i < 4; i++) {
    const other = a[i] ^ b[i];
    n += bits(other & ~EDGES) + bits(other & EDGES) / 2;
  }
  return n;
}

// ---------- Pieces ----------

const WORTH = [0, 0, 2, 2, 1, 2, 2]; // rooks say least about where a position comes from
const ELSEWHERE = 0.3;               // what a piece counts that both have, but on another square

/** The pieces of a board, without the pawns: [[piece, square], ...]. */
export function piecesOf(board) {
  const out = [];
  for (let sq = 0; sq < 64; sq++) if ((board[sq] & 7) > PAWN) out.push([board[sq], sq]);
  return out;
}

/** How alike the pieces of two boards stand, from 0 to 1 (the same ones on the same squares). `a` and `b` are what piecesOf gives. */
export function piecesAlike(a, boardA, b, boardB) {
  let same = 0, allA = 0, allB = 0;
  const left = new Int8Array(16);
  for (const [piece, sq] of a) {
    allA += WORTH[piece & 7];
    if (boardB[sq] === piece) same += WORTH[piece & 7];
    else left[piece]++;
  }
  for (const [piece, sq] of b) {
    allB += WORTH[piece & 7];
    if (boardA[sq] !== piece && left[piece] > 0) { left[piece]--; same += WORTH[piece & 7] * ELSEWHERE; }
  }
  return same / Math.max(allA, allB, 1);
}

const VALUE = [0, 0, 3, 3, 5, 9, 0];
/** What the pieces of both sides are worth together, without the pawns (62 at the start of a game). */
export const piecesWorth = (board) => board.reduce((n, piece) => n + VALUE[piece & 7], 0);
