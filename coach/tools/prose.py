"""Checks a lesson's text against its positions: moves that can't be played, pieces that aren't there, numbers that
belong to the tools, answers given away. Everything here is about words; lessons.py decides what is an error.

A Scope is the set of positions a text can be about: usually the step's position and every position in its lines.
"""
import re

import chess

from position import COLOR, NAMES, clean, win  # noqa: F401 (win is used by callers)

W, B = chess.WHITE, chess.BLACK
PT = {"N": chess.KNIGHT, "B": chess.BISHOP, "R": chess.ROOK, "Q": chess.QUEEN, "K": chess.KING, "": chess.PAWN}
BY_NAME = {v: k for k, v in NAMES.items()}

# ======================================================================== Moves named in text

MOVE = re.compile(r"""(?<![A-Za-z0-9])
    (?:(?P<num>\d{1,3})\s?(?P<ndots>\.{1,3})\s?|(?P<ell>\.\.\.)\s?)?
    (?P<body>O-O-O|O-O|(?P<piece>[KQRBN])(?P<ff>[a-h])?(?P<fr>[1-8])?(?P<x>x)?(?P<to>[a-h][1-8])
        |(?P<pf>[a-h])x(?P<pto>[a-h][1-8])(?:=[QRBN])?
        |(?P<push>[a-h][1-8])(?:=[QRBN])?)
    (?P<chain>(?:-[a-h][1-8])+)?
    (?P<sfx>[+#])?(?![A-Za-z0-9])""", re.X)


class Move:
    """A move written in prose. side: True/False when the dots tell, None when they don't."""

    def __init__(self, m):
        self.text = m[0].strip()
        self.start = m.start()
        self.side = B if m["ell"] or (m["ndots"] or "") == "..." else W if m["ndots"] else None
        self.castle = m["body"] if m["body"].startswith("O-O") else None
        self.piece = PT[m["piece"] or ""] if not self.castle else chess.KING
        self.capture = bool(m["x"] or m["pf"])
        self.file = m["ff"] or m["pf"]
        self.rank = m["fr"]
        self.to = chess.parse_square(m["to"] or m["pto"] or m["push"]) if not self.castle else None
        self.push = bool(m["push"])
        self.check = bool(m["sfx"])
        self.chain = [chess.parse_square(s) for s in (m["chain"] or "").split("-") if s]
        self.key = (self.castle,) if self.castle else (self.piece, self.to)


def moves_in(text):
    """The moves a text names. A bare square ("d5") is a square; with dots or a number ("...d5", "12.f4") it's a move."""
    out = []
    for m in MOVE.finditer(clean(text)):
        if m["push"] and not (m["num"] or m["ell"]):
            continue
        out.append(Move(m))
    return out


def fits(board, mv, move):
    """Is `mv` the move the text means?"""
    if move.castle:
        return board.is_castling(mv) and (chess.square_file(mv.to_square) == 6) == (move.castle == "O-O")
    if mv.to_square != move.to or board.piece_type_at(mv.from_square) != move.piece or board.is_castling(mv):
        return False
    if move.file and chess.FILE_NAMES[chess.square_file(mv.from_square)] != move.file:
        return False
    if move.rank and str(chess.square_rank(mv.from_square) + 1) != move.rank:
        return False
    return board.is_capture(mv) or not move.capture


def turned(board, color):
    """The board with `color` to move, or None if the other side is in check then."""
    if board.turn == color:
        return board
    b = board.copy(stack=False)
    b.turn, b.ep_square = color, None
    return None if b.was_into_check() else b


HYPO = re.compile(r"\b(would|wouldn't|had|hadn't|were|weren't|imagine|suppose|already played|would have|in another|in other|elsewhere|usually|often|normally|in general|typical(?:ly)?|versions?|other lines?|other openings?|cousins?)\b", re.I)


def sentence_at(text, i):
    """The sentence around position i ("9.O-O" and "...Nc5" don't end one)."""
    cuts = [m.end() for m in re.finditer(r"(?<![\d.])[.!?;](?=\s)|[\n]", text)]
    a = max([c for c in cuts if c <= i], default=0)
    b = min([c for c in cuts if c > i], default=len(text))
    return text[a:b]


def same(b):
    """A key for the position on a board, quick to make."""
    return b.pawns, b.knights, b.bishops, b.rooks, b.queens, b.kings, b.occupied_co[W], b.turn, b.castling_rights, b.ep_square


class Scope:
    def __init__(self, boards):
        self.boards, self.moves, seen = [], {}, set()
        for b in boards:
            k = same(b)
            if k not in seen:
                seen.add(k)
                self.boards.append(b)

    def plus(self, other):
        return Scope(self.boards + (other.boards if isinstance(other, Scope) else list(other)))

    def stands(self, piece, sq, color=None):
        return any((p := b.piece_at(sq)) and p.piece_type == piece and color in (None, p.color) for b in self.boards)

    def options(self, board, color):
        """(the board with that side to move, its legal moves), or None"""
        k = (id(board), color)
        if k not in self.moves:
            t = turned(board, color)
            self.moves[k] = (t, list(t.legal_moves), board) if t else None        # keeps the board alive, so its id stays its own
        return self.moves[k]

    def missing(self, text):
        """[Move] named in the text that nobody can play in any of these positions, nor after the moves named before it.

        A piece standing on the square counts too ("the Nc4", "Be3"), and so does a quiet move the piece can make in two."""
        extra, bad = [], []
        for m in moves_in(text):
            sides = (m.side,) if m.side is not None else (W, B)
            found = []
            for b in extra[::-1] + self.boards:
                for c in sides:
                    o = self.options(b, c)
                    if not o:
                        continue
                    t = o[0]
                    for mv in o[1]:
                        if fits(t, mv, m):
                            n = t.copy(stack=False)
                            n.push(mv)
                            found.append(n)
                            break
                if len(found) >= 3:
                    break
            here = extra + self.boards
            if not found and m.castle:
                f = 6 if m.castle == "O-O" else 2
                if any((k := b.king(c)) is not None and (chess.square_file(k) == f and chess.square_rank(k) == (0 if c else 7) or
                       (b.has_kingside_castling_rights(c) if f == 6 else b.has_queenside_castling_rights(c))) for b in here for c in sides):
                    continue
            if not found and not m.capture and not m.castle:
                if any((p := b.piece_at(m.to)) and p.piece_type == m.piece and p.color in sides for b in here):
                    extra += self.chain(here, m, sides)
                    continue
                for b in here:
                    for c in sides:
                        frm = near(b, c, m)
                        if frm is not None:
                            n = b.copy(stack=False)
                            n.remove_piece_at(frm)
                            n.set_piece_at(m.to, chess.Piece(m.piece, c))
                            n.turn, n.ep_square = not c, None
                            if n.king(W) is not None and n.king(B) is not None and not n.was_into_check():
                                found.append(n)
                            break
                    if found:
                        break
            if not found:
                if not HYPO.search(sentence_at(clean(text), m.start)):
                    bad.append(m)
                continue
            extra = (extra + found)[-12:]
            extra += self.chain(found, m, sides)
        return bad

    @staticmethod
    def chain(boards, m, sides):
        """'Na5-c4': the piece walks on, so later moves in the text can start from there."""
        out = []
        if not m.chain:
            return out
        for b in boards[-6:]:
            p = b.piece_at(m.to)
            if p and p.piece_type == m.piece and p.color in sides:
                n = b.copy(stack=False)
                n.remove_piece_at(m.to)
                n.set_piece_at(m.chain[-1], p)
                n.turn, n.ep_square = not p.color, None
                if n.king(W) is not None and n.king(B) is not None and not n.was_into_check():
                    out.append(n)
        return out


def near(board, color, m):
    """Where a piece stands that could reach m.to in two moves (pawns: by walking up their file), or None."""
    if m.piece == chess.PAWN:
        f, r = chess.square_file(m.to), chess.square_rank(m.to)
        for s in board.pieces(chess.PAWN, color):
            if chess.square_file(s) == f and (chess.square_rank(s) < r if color == W else chess.square_rank(s) > r):
                return s
        return None
    if m.check:
        return None
    own, goal = board.occupied_co[color], chess.BB_SQUARES[m.to]
    for s in board.pieces(m.piece, color):
        if m.file and chess.FILE_NAMES[chess.square_file(s)] != m.file:
            continue
        occ = board.occupied & ~chess.BB_SQUARES[s]
        first = sees(m.piece, s, occ)
        # One of our own pieces on the target may be gone by then; on the way there it would be in the way.
        if first & goal or any(sees(m.piece, q, occ) & goal for q in chess.scan_forward(first & ~own)):
            return s
    return None


def sees(piece, q, occ):
    """The squares a piece on q attacks with these squares occupied."""
    if piece == chess.KNIGHT:
        return chess.BB_KNIGHT_ATTACKS[q]
    if piece == chess.KING:
        return chess.BB_KING_ATTACKS[q]
    a = 0
    if piece in (chess.BISHOP, chess.QUEEN):
        a |= chess.BB_DIAG_ATTACKS[q][chess.BB_DIAG_MASKS[q] & occ]
    if piece in (chess.ROOK, chess.QUEEN):
        a |= chess.BB_FILE_ATTACKS[q][chess.BB_FILE_MASKS[q] & occ] | chess.BB_RANK_ATTACKS[q][chess.BB_RANK_MASKS[q] & occ]
    return a


# ======================================================================== Pieces said to be somewhere

_SQ = r"[a-h][1-8]"
_PC = r"(?P<piece>knight|bishop|rook|queen|king|pawn)s?"
_WHO = r"(?:(?P<who>white's|black's|your|his|her|their|the enemy|enemy|the opponent's|the|a|an|another|this|that|its|both|two|white|black)\s+(?:(?!on\b|at\b)[a-z-]+\s+)?)?"
ON = re.compile(rf"\b{_WHO}{_PC}\s+(?:(?:is|are|was|stands?|sits?|standing|sitting|still|already|now|both)\s+)*(?:on|at)\s+(?P<sq>{_SQ})(?:(?:\s*,\s*|\s+and\s+|\s*/\s*)(?P<sq2>{_SQ})(?![\s-]*(?:is|are|falls|was)\b))?", re.I)
OF = re.compile(rf"\b{_WHO}(?P<sq>{_SQ})(?:(?:\s+and\s+|\s*/\s*)(?P<sq2>{_SQ}))?[\s-]{_PC}\b(?!\s+(?:push|break|advance|move|storm|trade|sac|sacrifice|lever))", re.I)
WISH = re.compile(r"\b(put|puts|putting|get|gets|getting|place|places|bring|brings|want|wants|plant|plants|post|land|lands|imagine|dream|reach|reaches|arrive|arrives|settle|settles|head|heads|with a|needs?|needed|requires?|depends? on|relies on|(?:lines?|positions?|games|openings?|cases|setups?|versions?|structures?) (?:where|in which)|once|if|until|would|could|might|should|will|were|had|no|without|when)\b[^.;:!?]*$", re.I)


def misplaced(text, scope, you):
    """[(what it says, why it's wrong)] for claims like "the knight on c4" and "White's d6 pawn" that hold in no position of
    the scope. Wishes and conditions ("put a knight on c4", "if the rook were on c8") are left alone. you: the player's colour."""
    out, t = [], clean(text)
    for rx in (ON, OF):
        for m in rx.finditer(t):
            who = (m["who"] or "").lower()
            before = t[:m.start()] + (m["who"] or "")
            if who in ("a", "an", "another", "two") or rx is ON and (WISH.search(before) or re.search(r"\bwith\b[^.;:!?]*$", before, re.I) and HYPO.search(sentence_at(t, m.start()))):
                continue
            if rx is OF and re.search(r"(?:\.\.\.|\d\.)\s?$", t[:m.start("sq")]):
                continue                    # "...d5 pawn trades"
            color = {"white's": W, "white": W, "black's": B, "black": B, "your": you, "his": not you, "her": not you, "their": not you, "the enemy": not you, "enemy": not you, "the opponent's": not you}.get(who)
            pt = BY_NAME[m["piece"].lower()]
            for sq in filter(None, (m["sq"], m["sq2"])):
                s = chess.parse_square(sq.lower())
                if scope.stands(pt, s, color):
                    continue
                b = scope.boards[0]
                there = b.piece_at(s)
                if scope.stands(pt, s):
                    why = f"the {NAMES[pt]} on {sq} is {COLOR[not color]}'s"
                else:
                    where = [chess.square_name(q) for q in b.pieces(pt, W if color is None else color)] + ([chess.square_name(q) for q in b.pieces(pt, B)] if color is None else [])
                    why = f"no {NAMES[pt]} is ever on {sq} here" + (f"; {COLOR[there.color]}'s {NAMES[there.piece_type]} is" if there else "") + (f" ({NAMES[pt]}s: {' '.join(where)})" if where and pt != chess.PAWN else "")
                out.append((m[0].strip(), why))
    return out


# ======================================================================== What's said about the opening trainer

TRAINER = re.compile(r"\b(?:opening )?trainer\b(?!'s board)|\bopening library\b|\b(?:your|the) repertoire\b", re.I)
DENIED = re.compile(r"\b(?:isn't|aren't|not|doesn't|don't|won't|never|no longer|without|instead|rather than|other way|other order|different(?:ly)?|unlike|leaves?|left|stops?|runs? out|ends?|beyond)\b", re.I)


def about_trainer(text):
    """[(snippet, the moves named in that sentence, does it speak of a move?)] for each sentence that says what the trainer plays or
    knows. Sentences that say it doesn't are left alone."""
    out, t = [], clean(text)
    for m in TRAINER.finditer(t):
        s = sentence_at(t, m.start()).strip()
        if not DENIED.search(s) and not any(s.startswith(x[0].rstrip(".")) for x in out):
            out.append((s if len(s) <= 90 else s[:87].rstrip() + "...", moves_in(s), bool(re.search(r"\b(?:moves?|answers?|repl(?:y|ies)|plays?|taught|teaches|learnt|learned)\b", s, re.I))))
    return out


# ======================================================================== Numbers and empty phrases

NUMBERS = (
    (re.compile(r"\d+(?:[.,]\d+)?\s?(?:%|per ?cent\b|percent\b)", re.I), "a percentage"),
    (re.compile(r"(?<![\w.])[+\-−±]\s?\d+[.,]\d+"), "an evaluation"),
    (re.compile(r"(?<![\w.\-/])\d+\.\d+(?![\w.])"), "a decimal, which reads as an evaluation"),
    (re.compile(r"\+/[-−=]|[-−=]/\+|±|∓|⩲|⩱|\+[-−](?!\d)|(?<![\w)])[-−]\+(?!\w)"), "an evaluation sign"),
    (re.compile(r"\bcentipawns?\b|\b\d+\s?cp\b", re.I), "an evaluation"),
    (re.compile(r"\b(?:[\d,.]*\d{3,}|\d+(?:,\d{3})+|\d+k)\s+(?:\w+\s+)?games\b", re.I), "a count of games"),
    (re.compile(r"\b(?:\d+|nine|eight|seven|six|four|three|two|one)\s+(?:out of|in every|times out of)\s+(?:\d+|ten|five|four|three|two)\b", re.I), "a statistic"),
    (re.compile(r"(?<![\w.\-])[+−]\d+(?![\d.]*\w)"), "an evaluation"),
)
EMPTY = (
    (re.compile(r"\b(?:stockfish|the engine|engines?|the computer|computers?|maia)(?:'s)?\s+(?:\w+\s+)?(?:prefers?|likes?|says?|thinks?|gives?|recommends?|wants?|suggests?|considers?|approves?|choice|top choice|first choice|evaluation|favou?rite|line|move)\b", re.I), "say why, not who says so"),
    (re.compile(r"\b(?:improves?|improving)\s+(?:the|your|his|their|white's|black's)\s+position\b", re.I), "say which piece gets better and how"),
    (re.compile(r"\bwith (?:good |some |active |enough |sufficient |strong |plenty of )?counterplay\b", re.I), "say what the counterplay is"),
    (re.compile(r"\b(?:slightly|a (?:bit|little|touch|shade)|somewhat|marginally) (?:better|worse)\b", re.I), "say what makes it better or worse"),
    (re.compile(r"\ba (?:solid|good|useful|natural|flexible|logical|strong|nice) (?:move|developing move|choice|option)\b(?=\s*[.!;,])", re.I), "say what it does on this board"),
    (re.compile(r"\b(?:maintains?|keeps?|preserves?) (?:the )?(?:balance|tension|equality)\b(?=\s*[.!;])", re.I), "say what stays unresolved and why that suits you"),
    (re.compile(r"\bboth sides have (?:their )?(?:chances|play|counterplay)\b|\b(?:a )?(?:complex|complicated|dynamic|double-edged|rich) (?:position|struggle|game|middlegame)\b(?=\s*[.!;])", re.I), "say who wants what"),
)


def numbers(text):
    """[(snippet, what it looks like)]"""
    out, t = [], clean(text)
    for rx, what in NUMBERS:
        for m in (rx.finditer(text) if "±" in rx.pattern or "%" in rx.pattern else rx.finditer(t)):
            if not any(m[0].strip() in s for s, _ in out):
                out.append((m[0].strip(), what))
    return out


def empty_phrases(text):
    return [(m[0], fix) for rx, fix in EMPTY for m in rx.finditer(clean(text))]


# ======================================================================== What lines are said to win

_THING = {"pawn": 100, "piece": 300, "knight": 300, "bishop": 300, "exchange": 200, "rook": 500, "queen": 900}
WINS = re.compile(r"\b(?:wins?|winning|won|loses?|losing|lost|costs?|drops?|dropping|nets?|picks? up|picking up)\s+(?:(?:you|him|white|black|them)\s+)?(?:at least\s+)?(?:a|an|the|your|his|white's|black's|another|one)\s+(?:(?:clean|whole|full|clear|healthy|back|c|d|e|f|g|h|b|b2|e4|c4|d4|d5|e5)[- ])?(pawn|piece|knight|bishop|rook|queen|exchange)\b", re.I)


def claims_material(text):
    """[(snippet, least centipawns that must change hands)]; conditions and denials left out."""
    out, t = [], clean(text)
    for m in WINS.finditer(t):
        before = re.split(r"[.;:!?]", t[:m.start()])[-1]
        if re.search(r"\b(if|would|could|might|can't|cannot|doesn't|don't|not|never|without|trying to|tries to|try to|hopes?|hoping|wants?|threatens?|threatening|threat|instead of|unless|before|may|or)\b|'d\b", before, re.I):
            continue
        out.append((m[0], _THING[m[1].lower()]))
    return out


# ======================================================================== Giving the answer away

STOP = set("a an and at by for from in into is it its of on or the to up with your you his their this that then than as be are was not no but so play plan move moves get gets make makes take takes keep let "
           "first second one two black white black's white's side good better best strong active simple when how what why which where who before after against using use find finding".split())


def content(text):
    return {w for w in re.findall(r"[a-z][a-z'-]+|[a-h][1-8]", clean(text).lower()) if w not in STOP and len(w) > 1}


def gives_away(text, answers, names=()):
    """What in a text shown before the question answers it: ("move", snippet) for the move itself or its square with its
    piece, ("name", plan name) when it says everything the plan's name does. answers: [(piece, to-square, SAN)]."""
    out, t = [], clean(text)
    keys = {(p, s): san for p, s, san in answers}
    for m in moves_in(t):
        if m.castle:
            hit = next((san for _, _, san in answers if san.rstrip("+#") == m.castle), None)
        else:
            hit = keys.get(m.key)
        if hit:
            out.append(("move", m.text, hit))
    for p, s, san in answers:
        if san.startswith("O-O"):
            continue
        sq = chess.square_name(s)
        rx = rf"\b{NAMES[p]}s?\s+(?:\w+\s+)?(?:to|on|for|at|into|onto|towards?|heads? for|belongs on)\s+(?:the\s+)?{sq}\b" if p != chess.PAWN else rf"\b(?:push|pushing|break with|the break|advance)\s+(?:\w+\s+)?\.*{sq}\b|\b{sq}[- ](?:push|break|advance)\b"
        m = re.search(rx, t, re.I)
        if m and not any(k == "move" for k, *_ in out):
            out.append(("square", m[0], san))
    words = content(t)
    for n in names:
        c = content(n)
        if len(c) >= 2 and c <= words:
            out.append(("name", n, n))
    return out


# ======================================================================== What the player might say

VAGUE = set("knight bishop rook queen king pawn piece pieces attack attacks push take stop move moves play square white black side file good bad better get make plan position win wins winning strong weak idea best "
            "because threat threatens active activity control pressure development develop center centre".split())


def stem(w):
    w = w.lower()
    for a, b in (("ing", ""), ("ies", "y"), ("ed", ""), ("es", ""), ("s", "")):
        if w.endswith(a) and len(w) - len(a) >= 3 and not w.endswith("ss"):
            return w[:-len(a)] + b
    return w


def unmatched(text, match):
    """Would a player who says exactly this idea be recognised? -> the reason it wouldn't, or None."""
    said = {stem(w) for w in re.findall(r"[a-h][1-8]|[a-z]+", clean(text).lower())}
    names = {"n": "knight", "b": "bishop", "r": "rook", "q": "queen", "k": "king"}
    for m in moves_in(text):
        if not m.castle:
            said |= {NAMES[m.piece], chess.square_name(m.to)}
        else:
            said |= {"castl", "castle"}
    hit = lambda phrase: all(stem(w) in said or names.get(w) in said for w in re.findall(r"[a-h][1-8]|[a-z]+", clean(phrase).lower()))
    if not any(hit(p) for p in match):
        return "none of its match words is in the idea itself, so a player who says exactly this isn't recognised"
    if all(p.lower() in VAGUE for p in match):
        return "every match word is so common that almost any answer has it"
    return None
