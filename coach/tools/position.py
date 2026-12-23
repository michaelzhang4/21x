"""Positions and moves as people (and language models) type them, and how we write scores.

    p = parse_position("1.e4 c5 2.Nf3 g6")      # or UCI moves, or a FEN, or a FEN followed by moves
    p.board, p.moves, p.boards(8)               # the position, its moves, the last positions (Maia uses 8)

Everything that fails raises PositionError with a message that says what is wrong and what would be legal.
"""
import math
import re

import chess

NAMES = {chess.PAWN: "pawn", chess.KNIGHT: "knight", chess.BISHOP: "bishop", chess.ROOK: "rook", chess.QUEEN: "queen", chess.KING: "king"}
COLOR = {chess.WHITE: "White", chess.BLACK: "Black"}
MATE = 100000


class PositionError(ValueError):
    pass


# ---- Scores. cp: centipawns from one side's view, with a mate in n as +/-(MATE - n). ----

def win(cp):
    """Winning chances (0-100) for a centipawn score: Lichess's formula, as in reach.py."""
    return 100 / (1 + math.exp(-0.00368208 * max(-3000, min(3000, cp))))


def fmt_cp(cp):
    if abs(cp) > MATE - 1000:
        n = MATE - abs(cp)
        if n == 0:
            return "mate"
        return f"mates in {n}" if cp > 0 else f"mated in {n}"
    return f"{cp / 100:+.2f}"


def classify(loss):
    """The built format's classes, by points of winning chances given up."""
    for limit, name in ((2, "best"), (5, "good"), (10, "ok"), (20, "inaccuracy"), (30, "mistake")):
        if loss <= limit:
            return name
    return "blunder"


# ---- Moves ----

SAN = re.compile(r"^([KQRBN])?([a-h])?([1-8])?[-x:]?([a-h][1-8])(?:=?([QRBNqrbn]))?$")
UCI = re.compile(r"^[a-h][1-8][a-h][1-8][qrbnQRBN]?$")
FEN = re.compile(r"^[pnbrqkPNBRQK1-8]+(?:/[pnbrqkPNBRQK1-8]+){7}$")


def clean(text):
    """Typographic characters and glued move numbers made plain."""
    for a, b in (("…", "..."), ("–", "-"), ("—", "-"), ("−", "-"), ("\u00a0", " "), ("×", "x"), ("0-0-0", "O-O-O"), ("0-0", "O-O"), ("o-o-o", "O-O-O"), ("o-o", "O-O")):
        text = text.replace(a, b)
    return text


def bare(san):
    """A move without check signs, annotation marks or "e.p."."""
    return re.sub(r"(e\.?p\.?)$", "", re.sub(r"[+#!?]+$", "", san.strip())).rstrip("+#!? ")


def who(board, sq):
    p = board.piece_at(sq)
    return f"{COLOR[p.color]}'s {NAMES[p.piece_type]}" if p else "nothing"


def _targets(board, piece_type, color):
    """'c6 (a5, b4, e5), f6 (d7)': where each piece of a type can legally go."""
    out = []
    for sq in board.pieces(piece_type, color):
        to = [chess.square_name(m.to_square) for m in board.generate_legal_moves(chess.BB_SQUARES[sq])]
        out.append(f"{chess.square_name(sq)} ({', '.join(sorted(set(to))) or 'no legal moves'})")
    return "; ".join(out)


def explain(board, text):
    """Why a move can't be played here, and what can."""
    s = bare(clean(text))
    side = COLOR[board.turn]
    legal = list(board.legal_moves)
    if not legal:
        return f"the game is over here ({'checkmate' if board.is_check() else 'stalemate'})"
    check = ""
    if board.is_check():
        by = ", ".join(who(board, q) + " on " + chess.square_name(q) for q in board.checkers())
        check = f" {side} is in check from {by}; legal: {' '.join(sorted(board.san(m) for m in legal)[:20])}."
    if s in ("O-O", "O-O-O"):
        king = "king" if s == "O-O" else "queen"
        rights = board.has_kingside_castling_rights(board.turn) if s == "O-O" else board.has_queenside_castling_rights(board.turn)
        if not rights:
            return f"{side} can't castle {king}side: the king or that rook has moved (or has no castling right in the FEN)"
        return f"{side} can't castle {king}side yet: a piece is in the way or the king would cross an attacked square." + check
    m = SAN.match(s)
    if not m:
        return f"'{text}' isn't a move in algebraic notation (write Nf6, exd5, O-O, e8=Q)"
    letter, f, r, to, promo = m.groups()
    pt = chess.PIECE_SYMBOLS.index(letter.lower()) if letter else chess.PAWN
    sq = chess.parse_square(to)
    name = NAMES[pt]
    if check:
        return f"{text} isn't legal.{check}"
    mine = board.pieces(pt, board.turn)
    cands = [x for x in legal if x.to_square == sq and board.piece_type_at(x.from_square) == pt
             and (not f or chess.square_name(x.from_square)[0] == f) and (not r or chess.square_name(x.from_square)[1] == r)]
    if len({x.from_square for x in cands}) > 1:
        return f"{text} is ambiguous: write {' or '.join(sorted(board.san(x) for x in cands))}"
    if cands and cands[0].promotion and not promo:
        return f"{text} promotes: write {to}=Q" if not f else f"{text} promotes: write {bare(board.san(cands[0]))[:-1]}Q"
    if board.piece_at(sq) and board.color_at(sq) == board.turn:
        base = f"{to} is occupied by {side}'s own {NAMES[board.piece_type_at(sq)]}"
    elif pt == chess.PAWN:
        files = [f] if f else [to[0]]
        near = sorted({board.san(x) for x in legal if board.piece_type_at(x.from_square) == chess.PAWN and (chess.square_name(x.from_square)[0] in files or chess.square_name(x.to_square)[0] == to[0])})
        base = f"no {side} pawn can play it" + (f"; pawn moves near there: {', '.join(near)}" if near else "")
        if not f and any(board.piece_type_at(x.from_square) == chess.PAWN and x.to_square == sq for x in legal):
            base = "a pawn capture needs its file: write " + " or ".join(sorted(board.san(x) for x in legal if board.piece_type_at(x.from_square) == chess.PAWN and x.to_square == sq))
    elif not mine:
        base = f"{side} has no {name}"
    else:
        base = f"{side}'s {name}{'s' if len(mine) > 1 else ''} can go: {_targets(board, pt, board.turn)}"
        pinned = [chess.square_name(q) for q in mine if board.is_pinned(board.turn, q) and chess.BB_SQUARES[sq] & board.attacks_mask(q)]
        if pinned:
            base = f"the {name} on {pinned[0]} is pinned to its king; " + base
    # The commonest slip: a move by the side that isn't to move.
    other = board.copy(stack=False)
    other.push(chess.Move.null())
    try:
        other.parse_san(s)
        base = f"it's {side}'s move here, and {text} would be a {COLOR[not board.turn]} move. Also, {base}"
    except ValueError:
        pass
    return base


def parse_move(board, text):
    """A SAN or UCI move, legal here; PositionError says what's wrong otherwise.

    A capture that takes nothing, or a mate that isn't one, is refused too: whoever wrote it has another board in mind."""
    m, t = _parse(board, text), clean(text).strip()
    if "x" in t and not board.is_capture(m):
        raise PositionError(f"there's nothing to take on {chess.square_name(m.to_square)}; the move there is {board.san(m)}")
    end = t.rstrip("!?")[-1:]
    if end in ("+", "#"):
        san = board.san(m)
        if end == "#" and not san.endswith("#"):
            b = board.copy(stack=False)
            b.push(m)
            raise PositionError(f"{san.rstrip('+')} isn't mate: {COLOR[b.turn]} has {', '.join(b.san(x) for x in list(b.legal_moves)[:3])}")
        if end == "+" and san[-1] not in "+#":
            raise PositionError(f"{san} doesn't give check")
    return m


def _parse(board, text):
    s = bare(clean(text))
    if UCI.match(s):
        try:
            return board.parse_uci(s.lower())
        except ValueError:
            pass
    try:
        m = board.parse_san(s)
        if m:
            return m
    except ValueError:
        pass
    raise PositionError(explain(board, text))


TOKEN = re.compile(r"^(\d+)(\.{1,3}|…)?(.*)$")


def tokens(text):
    """[(number or None, dots, move)] from a movetext; comments, side lines, glyphs and results dropped."""
    text = re.sub(r"\{[^}]*\}|\$\d+", " ", clean(text))
    while re.search(r"\([^()]*\)", text):
        text = re.sub(r"\([^()]*\)", " ", text)
    text = re.sub(r"(\d)\s*(\.{1,3})\s*(?=[A-Za-z])", r"\1\2", text)      # "1. e4" -> "1.e4", "9... Bd7" -> "9...Bd7"
    out = []
    for t in text.replace(",", " ").split():
        if t in ("*", "1-0", "0-1", "1/2-1/2", "e.p.", "ep") or re.fullmatch(r"[!?]+", t):
            continue
        m = re.match(r"^(\d+)(\.{1,3})(.*)$", t)
        n, dots, mv = (int(m[1]), m[2], m[3]) if m else (None, "", t)
        if not m and t.startswith("..."):
            dots, mv = "...", t[3:]
        if mv:
            out.append((n, dots, mv))
    return out


def label(board):
    """'9.' or '9...' for the move about to be played."""
    return f"{board.fullmove_number}{'.' if board.turn == chess.WHITE else '...'}"


def play(board, text, numbers=True):
    """Play a movetext on `board` (changed in place) -> the moves. numbers: the move numbers written must fit."""
    done = []
    for n, dots, mv in tokens(text) if isinstance(text, str) else [(None, "", m) for m in text]:
        where = f"after {numbered(done, board)}" if done else "in the starting position given"
        if numbers and ((n is not None and n != board.fullmove_number) or (dots == "..." and board.turn == chess.WHITE) or (dots == "." and board.turn == chess.BLACK)):
            raise PositionError(f"you wrote {n if n is not None else ''}{dots}{mv}, but {where} the next move is {label(board)} ({COLOR[board.turn]}). A move is missing, or the numbers are off")
        try:
            m = parse_move(board, mv)
        except PositionError as e:
            raise PositionError(f"{label(board)}{mv} isn't possible {where}: {e}") from None
        board.push(m)
        done.append(m)
    return done


def numbered(moves, end):
    """Numbered SAN of the last moves played to reach `end` (a board that has them on its stack)."""
    b = end.copy()
    for _ in moves:
        b.pop()
    return line_san(b, moves)


def line_san(board, moves, limit=None):
    """'9...Na5 10.Bb3 Nc4': compact numbered SAN from a position."""
    b = board.copy(stack=False)
    out = []
    for i, m in enumerate(moves[:limit] if limit else moves):
        n = f"{b.fullmove_number}." if b.turn == chess.WHITE else (f"{b.fullmove_number}..." if i == 0 else "")
        out.append(n + b.san_and_push(m))
    return " ".join(out)


class Position:
    """A start, the moves from it, and the position they reach."""

    def __init__(self, start, moves=()):
        self.start = start.copy(stack=False)
        self.board = self.start.copy()
        for m in moves:
            self.board.push(m)
        self.moves = list(moves)
        self.from_fen = self.start.fen() != chess.STARTING_FEN

    def boards(self, n=8):
        """The last n positions, oldest first (what Maia looks at)."""
        b = self.board.copy(stack=n)
        out = [b.copy(stack=False)]
        while b.move_stack and len(out) < n:
            b.pop()
            out.append(b.copy(stack=False))
        return out[::-1]

    def after(self, *moves):
        return Position(self.start, self.moves + list(moves))

    def line(self):
        return line_san(self.start, self.moves)


def check_fen(board):
    """PositionError if a FEN's position can't occur (no king, side not to move in check, ...)."""
    st = board.status()
    if not st:
        return
    S = chess.Status
    words = {S.EMPTY_BOARD: "the board is empty", S.MISSING_KING: " and ".join(COLOR[c] for c in (True, False) if not board.pieces(chess.KING, c)) + " has no king", S.TOO_MANY_KINGS: "too many kings",
             S.PAWNS_ON_BACKRANK: "a pawn stands on the first or last rank", S.OPPOSITE_CHECK: f"{COLOR[not board.turn]} is in check but it's {COLOR[board.turn]}'s move",
             S.INVALID_CASTLING_RIGHTS: "the castling rights don't fit where the kings and rooks stand", S.INVALID_EP_SQUARE: "the en passant square doesn't fit",
             S.IMPOSSIBLE_CHECK: "no move leads to this check", S.TOO_MUCH_MATERIAL: "one side has too many pieces"}
    bad = [w for s, w in words.items() if st & s] or [str(st)]
    raise PositionError("the FEN isn't a possible position: " + "; ".join(bad))


def parse_position(text):
    text = clean(str(text)).strip().strip('"').strip()
    if not text or text.lower() in ("start", "startpos", "initial"):
        return Position(chess.Board())
    text = re.sub(r"^(?:position\s+)?(?:fen\s+)?", "", text)
    parts = text.split()
    if FEN.match(parts[0]):
        i = 1
        fields = [parts[0], "w", "-", "-", "0", "1"]
        for k, rx in ((1, r"[wb]"), (2, r"-|[KQABCDEFGH]{0,2}[kqabcdefgh]{0,2}"), (3, r"-|[a-h][36]"), (4, r"\d+"), (5, r"\d+")):
            if i < len(parts) and re.fullmatch(rx, parts[i]):
                fields[k] = parts[i]
                i += 1
            elif k <= 2:
                raise PositionError(f"the FEN needs the side to move (w or b) and castling rights after the board; got '{' '.join(parts[1:4])}'")
            else:
                break
        fields[5] = fields[5] if fields[5] != "0" else "1"
        try:
            b = chess.Board(" ".join(fields))
        except ValueError as e:
            raise PositionError(f"not a valid FEN: {e}") from None
        b.castling_rights = b.clean_castling_rights()
        check_fen(b)
        rest = parts[i:]
        if rest and rest[0] == "moves":
            rest = rest[1:]
        start = b.copy(stack=False)
        return Position(start, play(b, " ".join(rest), numbers=False))
    if "/" in parts[0]:
        raise PositionError("that looks like a FEN, but its board part doesn't have eight ranks of pieces and digits")
    if parts[0] in ("startpos",):
        parts = parts[2:] if parts[1:2] == ["moves"] else parts[1:]
    b = chess.Board()
    return Position(chess.Board(), play(b, " ".join(parts)))
