// Chess rules: positions, legal moves, SAN, FEN and how games end. No DOM; runs in the page,
// in the engine worker and in Node (tests).
//
// Squares are 0..63 with a1 = 0, h1 = 7, a8 = 56 (rank * 8 + file), the same numbering Maia-3 uses.
// Pieces: 0 = empty, 1..6 = white pawn, knight, bishop, rook, queen, king; black = the same + 8.

export const WHITE = 0, BLACK = 1;
export const PAWN = 1, KNIGHT = 2, BISHOP = 3, ROOK = 4, QUEEN = 5, KING = 6;
export const BLACK_BIT = 8;

// Move flags
export const CAPTURE = 1, EN_PASSANT = 2, CASTLE = 4, DOUBLE_PUSH = 8, PROMOTION = 16;

// Castling rights bits
const WK = 1, WQ = 2, BK = 4, BQ = 8;

export const pieceType = (p) => p & 7;
export const pieceColor = (p) => (p & BLACK_BIT ? BLACK : WHITE);
export const makePiece = (color, type) => type | (color === BLACK ? BLACK_BIT : 0);
export const fileOf = (sq) => sq & 7;
export const rankOf = (sq) => sq >> 3;
export const squareName = (sq) => "abcdefgh"[sq & 7] + ((sq >> 3) + 1);
export function parseSquare(name) {
  if (typeof name !== "string" || name.length !== 2) return -1;
  const f = name.charCodeAt(0) - 97, r = name.charCodeAt(1) - 49;
  return f >= 0 && f < 8 && r >= 0 && r < 8 ? r * 8 + f : -1;
}

const PIECE_LETTERS = " PNBRQK";
const FEN_CHARS = { P: 1, N: 2, B: 3, R: 4, Q: 5, K: 6 };
export const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

// ---- Precomputed geometry ----

const KNIGHT_TARGETS = [], KING_TARGETS = [];
const RAYS = []; // RAYS[sq][dir] -> squares along that direction
const DIRS = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]];
const ROOK_DIRS = [0, 1, 2, 3], BISHOP_DIRS = [4, 5, 6, 7], QUEEN_DIRS = [0, 1, 2, 3, 4, 5, 6, 7];
for (let sq = 0; sq < 64; sq++) {
  const f = sq & 7, r = sq >> 3;
  const kn = [], kg = [];
  for (const [df, dr] of [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]) {
    if (f + df >= 0 && f + df < 8 && r + dr >= 0 && r + dr < 8) kn.push((r + dr) * 8 + f + df);
  }
  for (const [df, dr] of DIRS) {
    if (f + df >= 0 && f + df < 8 && r + dr >= 0 && r + dr < 8) kg.push((r + dr) * 8 + f + df);
  }
  KNIGHT_TARGETS.push(kn);
  KING_TARGETS.push(kg);
  RAYS.push(DIRS.map(([df, dr]) => {
    const ray = [];
    for (let k = 1; ; k++) {
      const nf = f + df * k, nr = r + dr * k;
      if (nf < 0 || nf > 7 || nr < 0 || nr > 7) break;
      ray.push(nr * 8 + nf);
    }
    return ray;
  }));
}

// Castling rights kept after a move touches a square (king or rook leaving home, rook captured).
const CASTLE_KEEP = new Uint8Array(64).fill(15);
CASTLE_KEEP[0] = 15 & ~WQ; CASTLE_KEEP[7] = 15 & ~WK; CASTLE_KEEP[4] = 15 & ~(WK | WQ);
CASTLE_KEEP[56] = 15 & ~BQ; CASTLE_KEEP[63] = 15 & ~BK; CASTLE_KEEP[60] = 15 & ~(BK | BQ);

/** Is `sq` attacked by any piece of colour `by` on `board`? */
export function isAttacked(board, sq, by) {
  const bit = by === BLACK ? BLACK_BIT : 0;
  const f = sq & 7;
  // Pawns: a white pawn on p attacks p+7 and p+9; a black pawn attacks p-7 and p-9.
  if (by === WHITE) {
    if (f > 0 && sq >= 9 && board[sq - 9] === (PAWN | bit)) return true;
    if (f < 7 && sq >= 7 && board[sq - 7] === (PAWN | bit)) return true;
  } else {
    if (f > 0 && sq + 7 < 64 && board[sq + 7] === (PAWN | bit)) return true;
    if (f < 7 && sq + 9 < 64 && board[sq + 9] === (PAWN | bit)) return true;
  }
  for (const t of KNIGHT_TARGETS[sq]) if (board[t] === (KNIGHT | bit)) return true;
  for (const t of KING_TARGETS[sq]) if (board[t] === (KING | bit)) return true;
  const rays = RAYS[sq];
  for (let d = 0; d < 8; d++) {
    const diagonal = d >= 4;
    for (const t of rays[d]) {
      const p = board[t];
      if (p === 0) continue;
      if ((p & BLACK_BIT) === bit) {
        const ty = p & 7;
        if (ty === QUEEN || ty === (diagonal ? BISHOP : ROOK)) return true;
      }
      break;
    }
  }
  return false;
}

export function moveToUci(m) {
  return squareName(m.from) + squareName(m.to) + (m.promotion ? " pnbrqk"[m.promotion] : "");
}

export class Position {
  constructor(board, turn, castling, ep, halfmove, fullmove) {
    this.board = board;       // Int8Array(64)
    this.turn = turn;         // WHITE | BLACK
    this.castling = castling; // bits WK WQ BK BQ
    this.ep = ep;             // square a pawn just skipped over, or -1
    this.halfmove = halfmove;
    this.fullmove = fullmove;
    this._legal = null; // cached legal moves
    this._key = null;   // cached key()
  }

  static start() { return Position.fromFEN(START_FEN); }

  static fromFEN(fen) {
    const parts = String(fen).trim().split(/\s+/);
    if (parts.length < 4) throw new Error("Bad FEN: " + fen);
    const board = new Int8Array(64);
    const rows = parts[0].split("/");
    if (rows.length !== 8) throw new Error("Bad FEN board: " + fen);
    for (let i = 0; i < 8; i++) {
      const rank = 7 - i;
      let file = 0;
      for (const ch of rows[i]) {
        if (ch >= "1" && ch <= "8") { file += ch.charCodeAt(0) - 48; continue; }
        const type = FEN_CHARS[ch.toUpperCase()];
        if (!type || file > 7) throw new Error("Bad FEN board: " + fen);
        board[rank * 8 + file] = type | (ch === ch.toUpperCase() ? 0 : BLACK_BIT);
        file++;
      }
      if (file !== 8) throw new Error("Bad FEN board: " + fen);
    }
    const turn = parts[1] === "b" ? BLACK : WHITE;
    let castling = 0;
    if (parts[2] !== "-") for (const ch of parts[2]) castling |= { K: WK, Q: WQ, k: BK, q: BQ }[ch] || 0;
    // Keep only rights that still have their king and rook at home.
    if (board[4] !== KING) castling &= ~(WK | WQ);
    if (board[7] !== ROOK) castling &= ~WK;
    if (board[0] !== ROOK) castling &= ~WQ;
    if (board[60] !== (KING | BLACK_BIT)) castling &= ~(BK | BQ);
    if (board[63] !== (ROOK | BLACK_BIT)) castling &= ~BK;
    if (board[56] !== (ROOK | BLACK_BIT)) castling &= ~BQ;
    // An en passant square only counts behind a pawn that has just made a double step.
    let ep = parts[3] === "-" ? -1 : parseSquare(parts[3]);
    if (ep >= 0) {
      const ok = turn === WHITE
        ? rankOf(ep) === 5 && board[ep - 8] === (PAWN | BLACK_BIT) && board[ep] === 0 && board[ep + 8] === 0
        : rankOf(ep) === 2 && board[ep + 8] === PAWN && board[ep] === 0 && board[ep - 8] === 0;
      if (!ok) ep = -1;
    }
    const halfmove = parts.length > 4 ? parseInt(parts[4], 10) || 0 : 0;
    const fullmove = parts.length > 5 ? Math.max(1, parseInt(parts[5], 10) || 1) : 1;
    return new Position(board, turn, castling, ep, halfmove, fullmove);
  }

  /** The en passant square only if an en passant capture is actually legal (as Lichess shows it). */
  legalEpSquare() {
    if (this.ep < 0) return -1;
    return this.legalMoves().some((m) => m.flags & EN_PASSANT) ? this.ep : -1;
  }

  /** Board, side to move, castling and en passant fields of the FEN: equal keys = same position. */
  key() {
    if (this._key) return this._key;
    let s = "";
    for (let rank = 7; rank >= 0; rank--) {
      let empty = 0;
      for (let file = 0; file < 8; file++) {
        const p = this.board[rank * 8 + file];
        if (!p) { empty++; continue; }
        if (empty) { s += empty; empty = 0; }
        const ch = PIECE_LETTERS[p & 7];
        s += p & BLACK_BIT ? ch.toLowerCase() : ch;
      }
      if (empty) s += empty;
      if (rank) s += "/";
    }
    let c = "";
    if (this.castling & WK) c += "K";
    if (this.castling & WQ) c += "Q";
    if (this.castling & BK) c += "k";
    if (this.castling & BQ) c += "q";
    const ep = this.legalEpSquare();
    this._key = `${s} ${this.turn === WHITE ? "w" : "b"} ${c || "-"} ${ep < 0 ? "-" : squareName(ep)}`;
    return this._key;
  }

  fen() { return `${this.key()} ${this.halfmove} ${this.fullmove}`; }

  kingSquare(color) {
    const k = makePiece(color, KING);
    for (let sq = 0; sq < 64; sq++) if (this.board[sq] === k) return sq;
    return -1;
  }

  inCheck() {
    const k = this.kingSquare(this.turn);
    return k >= 0 && isAttacked(this.board, k, 1 - this.turn);
  }

  /** All legal moves: {from, to, piece, captured, promotion, flags}. Cached. */
  legalMoves() {
    if (this._legal) return this._legal;
    const us = this.turn, them = 1 - us, board = this.board;
    const ourBit = us === BLACK ? BLACK_BIT : 0;
    const pseudo = [];
    const add = (from, to, flags, promotion = 0) => {
      const captured = flags & EN_PASSANT ? (PAWN | (them === BLACK ? BLACK_BIT : 0)) : board[to];
      pseudo.push({ from, to, piece: board[from], captured, promotion, flags });
    };
    const isOurs = (p) => p !== 0 && (p & BLACK_BIT) === ourBit;
    const isTheirs = (p) => p !== 0 && (p & BLACK_BIT) !== ourBit;

    for (let from = 0; from < 64; from++) {
      const p = board[from];
      if (!isOurs(p)) continue;
      const type = p & 7;
      if (type === PAWN) {
        const dir = us === WHITE ? 8 : -8;
        const startRank = us === WHITE ? 1 : 6, lastRank = us === WHITE ? 7 : 0;
        const one = from + dir;
        const pushTo = (to, flags) => {
          if (rankOf(to) === lastRank) for (const pr of [QUEEN, ROOK, BISHOP, KNIGHT]) add(from, to, flags | PROMOTION, pr);
          else add(from, to, flags);
        };
        if (board[one] === 0) {
          pushTo(one, 0);
          if (rankOf(from) === startRank && board[one + dir] === 0) add(from, one + dir, DOUBLE_PUSH);
        }
        for (const df of [-1, 1]) {
          const f = fileOf(from) + df;
          if (f < 0 || f > 7) continue;
          const to = one + df;
          if (isTheirs(board[to])) pushTo(to, CAPTURE);
          else if (to === this.ep && board[to] === 0) add(from, to, CAPTURE | EN_PASSANT);
        }
      } else if (type === KNIGHT || type === KING) {
        for (const to of (type === KNIGHT ? KNIGHT_TARGETS : KING_TARGETS)[from]) {
          const q = board[to];
          if (q === 0) add(from, to, 0);
          else if (isTheirs(q)) add(from, to, CAPTURE);
        }
      } else {
        const dirs = type === ROOK ? ROOK_DIRS : type === BISHOP ? BISHOP_DIRS : QUEEN_DIRS;
        for (const d of dirs) {
          for (const to of RAYS[from][d]) {
            const q = board[to];
            if (q === 0) { add(from, to, 0); continue; }
            if (isTheirs(q)) add(from, to, CAPTURE);
            break;
          }
        }
      }
    }

    // Castling: king and rook at home (kept true by the rights), squares between empty,
    // and the king neither in, passing through, nor landing on an attacked square.
    const home = us === WHITE ? 4 : 60;
    const kSide = us === WHITE ? WK : BK, qSide = us === WHITE ? WQ : BQ;
    if ((this.castling & (kSide | qSide)) && board[home] === (KING | ourBit) && !isAttacked(board, home, them)) {
      if ((this.castling & kSide) && board[home + 3] === (ROOK | ourBit) && board[home + 1] === 0 && board[home + 2] === 0 &&
          !isAttacked(board, home + 1, them) && !isAttacked(board, home + 2, them)) {
        add(home, home + 2, CASTLE);
      }
      if ((this.castling & qSide) && board[home - 4] === (ROOK | ourBit) && board[home - 1] === 0 && board[home - 2] === 0 &&
          board[home - 3] === 0 && !isAttacked(board, home - 1, them) && !isAttacked(board, home - 2, them)) {
        add(home, home - 2, CASTLE);
      }
    }

    // Keep the moves that don't leave our king attacked.
    const tmp = new Int8Array(64);
    const legal = [];
    const ourKing = this.kingSquare(us);
    for (const m of pseudo) {
      tmp.set(board);
      applyToBoard(tmp, m, us);
      const k = (m.piece & 7) === KING ? m.to : ourKing;
      if (k < 0 || !isAttacked(tmp, k, them)) legal.push(m);
    }
    this._legal = legal;
    return legal;
  }

  /** The position after `move` (one of this.legalMoves()). */
  play(m) {
    const us = this.turn;
    const board = new Int8Array(this.board);
    applyToBoard(board, m, us);
    const castling = this.castling & CASTLE_KEEP[m.from] & CASTLE_KEEP[m.to];
    const ep = m.flags & DOUBLE_PUSH ? (m.from + m.to) >> 1 : -1;
    const halfmove = (m.piece & 7) === PAWN || (m.flags & CAPTURE) ? 0 : this.halfmove + 1;
    const fullmove = this.fullmove + (us === BLACK ? 1 : 0);
    return new Position(board, 1 - us, castling, ep, halfmove, fullmove);
  }

  /** A legal move from UCI text like "e2e4" or "e7e8q", or null. */
  moveFromUci(uci) {
    if (typeof uci !== "string" || uci.length < 4) return null;
    const from = parseSquare(uci.slice(0, 2)), to = parseSquare(uci.slice(2, 4));
    const promo = uci.length > 4 ? " pnbrqk".indexOf(uci[4].toLowerCase()) : 0;
    return this.legalMoves().find((m) => m.from === from && m.to === to && m.promotion === (promo > 0 ? promo : 0)) || null;
  }

  /** Standard algebraic notation for a legal move, with + or #. */
  san(m) {
    let s;
    if (m.flags & CASTLE) {
      s = m.to > m.from ? "O-O" : "O-O-O";
    } else {
      const type = m.piece & 7;
      const capture = m.flags & CAPTURE;
      if (type === PAWN) {
        s = (capture ? "abcdefgh"[fileOf(m.from)] + "x" : "") + squareName(m.to);
        if (m.promotion) s += "=" + PIECE_LETTERS[m.promotion];
      } else {
        const rivals = this.legalMoves().filter((o) => o !== m && o.to === m.to && o.piece === m.piece && o.from !== m.from);
        let dis = "";
        if (rivals.length) {
          if (!rivals.some((o) => fileOf(o.from) === fileOf(m.from))) dis = "abcdefgh"[fileOf(m.from)];
          else if (!rivals.some((o) => rankOf(o.from) === rankOf(m.from))) dis = String(rankOf(m.from) + 1);
          else dis = squareName(m.from);
        }
        s = PIECE_LETTERS[type] + dis + (capture ? "x" : "") + squareName(m.to);
      }
    }
    const next = this.play(m);
    if (next.inCheck()) s += next.legalMoves().length ? "+" : "#";
    return s;
  }

  /** Neither side can possibly checkmate (the cases Lichess draws automatically). */
  insufficientMaterial() {
    let minors = 0, knights = 0, bishopColors = 0;
    for (let sq = 0; sq < 64; sq++) {
      const t = this.board[sq] & 7;
      if (t === PAWN || t === ROOK || t === QUEEN) return false;
      if (t === KNIGHT) { minors++; knights++; }
      if (t === BISHOP) { minors++; bishopColors |= ((fileOf(sq) + rankOf(sq)) & 1) ? 2 : 1; }
    }
    if (minors <= 1) return true;
    return knights === 0 && bishopColors !== 3;
  }
}

function applyToBoard(board, m, us) {
  const moving = m.promotion ? makePiece(us, m.promotion) : board[m.from];
  board[m.to] = moving;
  board[m.from] = 0;
  if (m.flags & EN_PASSANT) board[m.to + (us === WHITE ? -8 : 8)] = 0;
  if (m.flags & CASTLE) {
    if (m.to > m.from) { board[m.from + 1] = board[m.from + 3]; board[m.from + 3] = 0; }
    else { board[m.from - 1] = board[m.from - 4]; board[m.from - 4] = 0; }
  }
}

/**
 * How the game stands after the last of `positions` (the whole game, oldest first).
 * Returns null while it goes on, else { result: "1-0" | "0-1" | "1/2-1/2", reason }.
 * Like Lichess, threefold repetition and the fifty-move rule end the game by themselves.
 */
export function gameResult(positions) {
  const pos = positions[positions.length - 1];
  if (pos.legalMoves().length === 0) {
    if (pos.inCheck()) return { result: pos.turn === WHITE ? "0-1" : "1-0", reason: "checkmate" };
    return { result: "1/2-1/2", reason: "stalemate" };
  }
  if (pos.insufficientMaterial()) return { result: "1/2-1/2", reason: "insufficient material" };
  const key = pos.key();
  let seen = 0;
  // Only positions since the last capture or pawn move can repeat.
  for (let i = positions.length - 1, back = 0; i >= 0 && back <= pos.halfmove; i--, back++) {
    if (positions[i].key() === key) seen++;
  }
  if (seen >= 3) return { result: "1/2-1/2", reason: "threefold repetition" };
  if (pos.halfmove >= 100) return { result: "1/2-1/2", reason: "fifty-move rule" };
  return null;
}

/** PGN text for a game from the start position. `sans`: the moves in SAN, in order. */
export function toPgn({ white, black, result, date, sans, event = "Casual game" }) {
  const tags = [["Event", event], ["Site", "Maia Offline"], ["Date", date], ["White", white],
    ["Black", black], ["Result", result || "*"]];
  let out = tags.map(([k, v]) => `[${k} "${String(v).replace(/["\\]/g, "")}"]`).join("\n") + "\n\n";
  const words = [];
  sans.forEach((s, i) => { if (i % 2 === 0) words.push(`${i / 2 + 1}.`); words.push(s); });
  words.push(result || "*");
  let line = "";
  for (const w of words) {
    if (line && line.length + 1 + w.length > 79) { out += line + "\n"; line = w; }
    else line = line ? line + " " + w : w;
  }
  return out + line + "\n";
}
