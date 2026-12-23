"""Facts about a position, computed from the board: few, always right, and worth saying.

    f = facts(board)                  # a dict (see the keys below); board.move_stack is used for the last move
    lines = in_words(f)               # [(label, text), ...] as `ask pos` prints them
    see(board, move)                  # what a move wins or loses in captures on its square
    story(board, moves, side)         # what a line wins for a side, in words

"Hanging" always means static exchange evaluation: play out the captures on that square with legal moves, each side
taking with its cheapest piece and free to stop. It sees pins and batteries, but not what happens elsewhere.
"""
import chess

from position import COLOR, NAMES

P, N, B, R, Q, K = chess.PAWN, chess.KNIGHT, chess.BISHOP, chess.ROOK, chess.QUEEN, chess.KING
VALUE = {P: 100, N: 300, B: 300, R: 500, Q: 900, K: 10000}
W, BL = chess.WHITE, chess.BLACK
name = chess.square_name
FILES = "abcdefgh"


def sq_list(mask):
    return list(chess.scan_forward(mask))


def piece(board, sq):
    """'Nf6', or 'e4' for a pawn."""
    pt = board.piece_type_at(sq)
    return (chess.piece_symbol(pt).upper() if pt != P else "") + name(sq)


# ======================================================================== Exchanges

def see(board, move):
    """Centipawns `move` nets once the captures on its square are played out (negative: it loses material there)."""
    if board.is_en_passant(move):
        won = VALUE[P]
    else:
        t = board.piece_type_at(move.to_square)
        won = VALUE[t] if t and not board.is_castling(move) else 0
    if move.promotion:
        won += VALUE[move.promotion] - VALUE[P]
    board.push(move)
    try:
        return won - swap(board, move.to_square)
    finally:
        board.pop()


def swap(board, sq):
    """What the side to move wins by capturing on sq, or 0 if it's better not to."""
    best = None
    for m in board.generate_legal_captures(chess.BB_ALL, chess.BB_SQUARES[sq]):
        if m.promotion and m.promotion != Q:
            continue
        v = VALUE[board.piece_type_at(m.from_square)]
        if best is None or v < best[0]:
            best = (v, m)
    return max(0, see(board, best[1])) if best else 0


def captures_that_win(board, least=100):
    """[(gain, move)] for the side to move, best per target, by exchanges on the target square."""
    best = {}
    for m in board.generate_legal_captures():
        g = see(board, m)
        if g >= least and g > best.get(m.to_square, (0,))[0]:
            best[m.to_square] = (g, m)
    return sorted(best.values(), key=lambda x: -x[0])


def passed_to(board, color):
    """The position with `color` to move (a null move if needed), or None when that isn't possible."""
    if board.turn == color:
        return board
    if board.is_check():
        return None
    b = board.copy(stack=False)
    b.push(chess.Move.null())
    return b


# ======================================================================== What a line wins

def balance(board, side):
    return sum(VALUE[pt] * (len(board.pieces(pt, side)) - len(board.pieces(pt, not side))) for pt in (P, N, B, R, Q))


def count_words(d, pieces=False):
    """{ROOK: 1, PAWN: 2} -> 'a rook and two pawns'. pieces: call knights and bishops just pieces."""
    if pieces:
        d = {Q: d.get(Q, 0), R: d.get(R, 0), "piece": max(0, d.get(B, 0)) + max(0, d.get(N, 0)), P: d.get(P, 0)}
    num = {1: "a", 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight"}
    out = []
    for pt in (Q, R, "piece", B, N, P):
        n = d.get(pt, 0)
        if n > 0:
            out.append(("the queen" if pt == Q and n == 1 else num.get(n, str(n)) + " " + NAMES.get(pt, pt) + ("s" if n > 1 else "")))
    return " and ".join([", ".join(out[:-1]), out[-1]] if len(out) > 1 else out)


def material_words(a, b, side):
    """How the material changed from board a to board b, for a side: ('wins a pawn', +100)."""
    n = lambda board, pt, c: len(board.pieces(pt, c))
    lost = {pt: n(a, pt, side) - n(b, pt, side) for pt in (P, N, B, R, Q)}
    won = {pt: n(a, pt, not side) - n(b, pt, not side) for pt in (P, N, B, R, Q)}
    for d in (lost, won):                                  # promotions: the pawn became a piece
        for pt in (Q, R, B, N):
            while d[pt] < 0:
                d[pt] += 1
                d[P] -= 1
                d[f"new {pt}"] = d.get(f"new {pt}", 0) + 1
    many = lost[N] + lost[B] + won[N] + won[B] > 1          # after trades of minor pieces, which one is missing is a matter of luck
    for x, y in ((P, P), (N, N), (B, B), (R, R), (Q, Q), (N, B), (B, N)):       # equal trades cancel; a bishop is worth a knight
        k = min(lost[x], won[y])
        if k > 0:
            lost[x] -= k
            won[y] -= k
    diff = balance(b, side) - balance(a, side)
    mine = [f"a new {NAMES[pt]}" for pt in (Q, R, B, N) if lost.get(f"new {pt}")]
    theirs = [f"a new {NAMES[pt]}" for pt in (Q, R, B, N) if won.get(f"new {pt}")]
    w, l = count_words(won, many), count_words(lost, many)
    w = " and ".join(filter(None, [w] + mine))
    l = " and ".join(filter(None, [l] + ([f"letting the other side get {theirs[0]}"] if theirs else [])))
    big = {k: v for k, v in won.items() if v}, {k: v for k, v in lost.items() if v}
    if big == ({R: 1}, {B: 1}) or big == ({R: 1}, {N: 1}):
        return f"wins the exchange (a rook for a {'bishop' if B in big[1] else 'knight'})", diff
    if big == ({B: 1}, {R: 1}) or big == ({N: 1}, {R: 1}):
        return f"gives up the exchange (a rook for a {'bishop' if B in big[0] else 'knight'})", diff
    if not w and not l:
        return "material stays level" if diff == 0 else "changes the material", diff
    if diff > 0:
        return f"wins {w}" + (f" for {l}" if l else ""), diff
    if diff < 0:
        return f"loses {l}" + (f" for {w}" if w else ""), diff
    return f"trades {l or 'nothing'} for {w or 'nothing'}", diff


def quiet(board):
    """Nothing is about to be recaptured: the side to move is not in check and has no winning capture."""
    return not board.is_check() and not captures_that_win(board)


def story(board, moves, side, limit=14):
    """What a line comes to for `side`: {"gain": centipawns, "words", "plies": how many moves it takes, "mate": bool}.

    The end of an engine line is often in the middle of an exchange, so the line is read up to its last quiet position.
    `plies` is the first quiet moment from which (most of) that gain stays won, and the words describe that moment."""
    b = board.copy(stack=False)
    boards = [b.copy(stack=False)]
    for m in moves[:limit]:
        b.push(m)
        boards.append(b.copy(stack=False))
    full = board.copy(stack=False)
    for m in moves:
        full.push(m)
    if full.is_checkmate():
        won = full.turn != side
        return {"gain": 100000 if won else -100000, "words": "mates" if won else "is mated", "plies": len(moves), "mate": True}
    end = len(boards) - 1
    while end > 0 and not quiet(boards[end]):
        end -= 1
    gains = [balance(x, side) - balance(boards[0], side) for x in boards]
    last = gains[end]
    if abs(last) >= 100:
        most = max(100, 0.6 * abs(last))
        stays = lambda g: g >= most if last > 0 else g <= -most
        n = end
        while n > 1 and stays(gains[n - 1]):
            n -= 1
        while n < end and not quiet(boards[n]):
            n += 1
    else:
        n = end
    words, diff = material_words(boards[0], boards[n], side)
    return {"gain": diff, "words": words, "plies": n, "mate": False}


# ======================================================================== Attack and defence

def bearing(board, color, sq):
    """Mask of a colour's pieces that attack sq, including those lined up behind each other (rook behind rook)."""
    occ, found = board.occupied, 0
    lines = board.bishops | board.rooks | board.queens | board.pawns
    while True:
        new = board.attackers_mask(color, sq, occ) & board.occupied_co[color] & ~found
        if not new:
            return found
        found |= new
        occ &= ~(new & lines)


def ray_next(board, frm, first):
    """The next piece behind `first` on the line from `frm`, or None."""
    df = (chess.square_file(first) > chess.square_file(frm)) - (chess.square_file(first) < chess.square_file(frm))
    dr = (chess.square_rank(first) > chess.square_rank(frm)) - (chess.square_rank(first) < chess.square_rank(frm))
    f, r = chess.square_file(first) + df, chess.square_rank(first) + dr
    while 0 <= f < 8 and 0 <= r < 8:
        s = chess.square(f, r)
        if board.piece_at(s):
            return s
        f, r = f + df, r + dr
    return None


def pins(board):
    """[(pinned square, by, to, absolute)]: to the king, or to something worth more that would then be lost."""
    out = []
    for color in (W, BL):
        for s in sq_list((board.bishops | board.rooks | board.queens) & board.occupied_co[not color]):
            for x in sq_list(board.attacks_mask(s) & board.occupied_co[color]):
                y = ray_next(board, s, x)
                if y is None or board.color_at(y) != color or board.piece_type_at(x) == K:
                    continue
                tx, ty, ts = board.piece_type_at(x), board.piece_type_at(y), board.piece_type_at(s)
                if ty == K:
                    out.append((x, s, y, True))
                elif tx != P and VALUE[ty] > VALUE[tx]:
                    b = board.copy(stack=False)
                    b.remove_piece_at(x)
                    b.turn = not color
                    b.ep_square = None
                    m = chess.Move(s, y)
                    if not b.was_into_check() and b.is_legal(m) and see(b, m) >= 100 and VALUE[ty] > VALUE[ts]:
                        out.append((x, s, y, False))
                    elif not b.was_into_check() and b.is_legal(m) and see(b, m) >= 100 and not b.attackers_mask(color, y):
                        out.append((x, s, y, False))
    return out


def uncoverings(board):
    """[(piece that would move, line piece behind it, enemy piece it would uncover)]: discovered attacks in waiting."""
    out = []
    for s in sq_list(board.bishops | board.rooks | board.queens):
        color = board.color_at(s)
        for x in sq_list(board.attacks_mask(s) & board.occupied_co[color] & ~board.pawns & ~board.kings):
            y = ray_next(board, s, x)
            if y is None or board.color_at(y) == color:
                continue
            tx, ts = board.piece_type_at(x), board.piece_type_at(s)
            along = {B: (B, Q), R: (R, Q), Q: (Q,)}[ts]
            if tx in along and ts != Q or (ts == Q and tx in (B, R, Q) and y in chess.SquareSet(board.attacks_mask(x))):
                continue                       # that's a battery: the front piece already attacks along the line
            if board.piece_type_at(y) != P:
                out.append((x, s, y))
    return out


# ======================================================================== Pawns

def pawn_facts(board, color):
    mine, theirs = sq_list(board.pieces_mask(P, color)), sq_list(board.pieces_mask(P, not color))
    file, rank = chess.square_file, chess.square_rank
    ahead = (lambda a, b: rank(a) > rank(b)) if color == W else (lambda a, b: rank(a) < rank(b))       # a is in front of b
    step = 8 if color == W else -8
    by_file = {}
    for p in mine:
        by_file.setdefault(file(p), []).append(p)
    mine.sort(key=file)
    out = {"squares": mine, "isolated": [], "doubled": [], "backward": [], "unguardable": [], "passed": [], "protected_passed": []}
    for p in mine:
        near = [q for q in mine if abs(file(q) - file(p)) == 1]
        if not near:
            out["isolated"].append(p)
        elif all(ahead(q, p) for q in near):
            # Its neighbours have gone past it. On a file the enemy has no pawn on, held back by an enemy pawn: backward.
            # Otherwise (the foot of a chain, say) just note that no pawn can guard it any more.
            if board.attackers_mask(not color, p + step) & board.pawns and not any(file(q) == file(p) for q in theirs):
                out["backward"].append(p)
            elif rank(p) != (1 if color == W else 6):
                out["unguardable"].append(p)
        if not any(abs(file(q) - file(p)) <= 1 and ahead(q, p) for q in theirs) and not any(file(q) == file(p) and ahead(q, p) for q in mine):
            out["passed"].append(p)
            if board.attackers_mask(color, p) & board.pieces_mask(P, color):
                out["protected_passed"].append(p)
    out["doubled"] = [ps for ps in by_file.values() if len(ps) > 1]
    out["islands"] = sum(1 for f in by_file if f - 1 not in by_file)
    return out


def breaks(board, color):
    """Pawn moves that make contact with an enemy pawn: [{"move": 'd5', "hits": ['c4', 'e4'], "see": -100, "blocker": 'Nf6' or None}]"""
    out, step = [], 8 if color == W else -8
    b = passed_to(board, color)
    for p in sq_list(board.pieces_mask(P, color)):
        path = [p + step] if 0 <= p + step < 64 else []
        if chess.square_rank(p) == (1 if color == W else 6):
            path.append(p + 2 * step)
        blockers = []
        for to in path:
            if board.piece_at(to):
                blockers.append(to)
            hits = [name(q) for q in sq_list(chess.BB_PAWN_ATTACKS[color][to] & board.pieces_mask(P, not color))]
            if not hits:
                continue
            if not blockers:
                m = chess.Move(p, to)
                if b is None or not b.is_legal(m):
                    continue
                out.append({"move": name(to), "from": name(p), "hits": hits, "see": see(b.copy(stack=False), m), "blocker": None})
            elif len(blockers) == 1 and board.color_at(blockers[0]) == color and board.piece_type_at(blockers[0]) not in (P, K):
                out.append({"move": name(to), "from": name(p), "hits": hits, "see": None, "blocker": piece(board, blockers[0])})
    return out


def challengers(board, color, sq):
    """Enemy pawns that could still advance to attack a piece of `color` on sq."""
    f, r = chess.square_file(sq), chess.square_rank(sq)
    return [p for p in sq_list(board.pieces_mask(P, not color)) if abs(chess.square_file(p) - f) == 1 and (chess.square_rank(p) > r if color == W else chess.square_rank(p) < r)]


def knight_routes(board, color, sq, limit=3):
    """Shortest routes of a colour's knights to sq over squares not covered by enemy pawns: [[from, ..., sq], ...]"""
    routes = []
    pawn_cover = 0
    for p in sq_list(board.pieces_mask(P, not color)):
        pawn_cover |= chess.BB_PAWN_ATTACKS[not color][p]
    for k in sq_list(board.pieces_mask(N, color)):
        frontier, seen = [[k]], {k}
        while frontier and len(frontier[0]) <= limit:
            nxt = []
            for path in frontier:
                for t in sq_list(chess.BB_KNIGHT_ATTACKS[path[-1]]):
                    if t == sq and board.color_at(t) != color:
                        routes.append(path + [t])
                        nxt = None
                        break
                    if t in seen or board.piece_at(t) or chess.BB_SQUARES[t] & pawn_cover:
                        continue
                    seen.add(t)
                    nxt.append(path + [t])
                if nxt is None:
                    break
            if nxt is None:
                break
            frontier = nxt
    return sorted(routes, key=len)


def outposts(board, color):
    """Squares in the enemy's half or on the fourth rank that no enemy pawn can ever attack, and that this side can use."""
    out = []
    for sq in chess.SQUARES:
        f, r = chess.square_file(sq), chess.square_rank(sq) if color == W else 7 - chess.square_rank(sq)
        if r not in (3, 4, 5) or board.piece_type_at(sq) == P or challengers(board, color, sq):
            continue
        support = [name(q) for q in sq_list(board.attackers_mask(color, sq) & board.pieces_mask(P, color))]
        on = board.piece_type_at(sq) if board.color_at(sq) == color else None
        routes = knight_routes(board, color, sq) if on not in (N, B) else []
        central = 2 <= f <= 5
        # An enemy square next to an enemy pawn's front is only worth naming if a pawn of ours holds it, or it's central and near.
        if on in (N, B) or (support and (routes or central)) or (central and r >= 4 and routes and len(routes[0]) <= 3):
            if on in (N, B) and not support and r < 4:
                continue
            out.append({"sq": name(sq), "support": support, "on": piece(board, sq) if on in (N, B) else None, "routes": [[name(x) for x in rt] for rt in routes[:1]], "score": (on in (N, B), bool(support), central, r)})
    out.sort(key=lambda o: o.pop("score"), reverse=True)
    return out[:4]


# ======================================================================== Pieces, kings, space

def mobility(board, color):
    """Safe moves of each knight, bishop, rook and queen (moves that don't lose material on the square they go to)."""
    b = passed_to(board, color)
    if b is None:
        return {}
    b = b.copy(stack=False)
    out = {}
    for s in sq_list(board.occupied_co[color] & ~board.pawns & ~board.kings):
        out[piece(board, s)] = [name(m.to_square) for m in b.generate_legal_moves(chess.BB_SQUARES[s]) if see(b, m) >= 0]
    return out


def bad_bishops(board, color):
    """Bishops shut in by their own pawns: most of the pawns (three or more) stand on its colour, one of them is fixed in
    the centre (c-f) by an enemy pawn, and the bishop is still behind it."""
    out = []
    step = 8 if color == W else -8
    foes = board.pieces_mask(P, not color)
    for s in board.pieces(B, color):
        shade = chess.BB_LIGHT_SQUARES if chess.BB_SQUARES[s] & chess.BB_LIGHT_SQUARES else chess.BB_DARK_SQUARES
        pawns = sorted(sq_list(board.pieces_mask(P, color)), key=chess.square_file)
        own = [p for p in pawns if chess.BB_SQUARES[p] & shade]
        fixed = [p for p in own if 2 <= chess.square_file(p) <= 5 and 0 <= p + step < 64 and chess.BB_SQUARES[p + step] & foes]
        behind = lambda p: chess.square_rank(s) <= chess.square_rank(p) if color == W else chess.square_rank(s) >= chess.square_rank(p)
        if len(own) >= 3 and len(own) > len(pawns) / 2 and any(behind(p) for p in fixed):
            out.append((piece(board, s), [name(p) for p in own], [name(p) for p in fixed]))
    return out


def king_facts(board, color):
    k = board.king(color)
    f, home = chess.square_file(k), 0 if color == W else 7
    files = [x for x in (f - 1, f, f + 1) if 0 <= x < 8]
    pawns = board.pieces_mask(P, color)
    cover, gaps, opened = [], [], []
    for x in files:
        own = sq_list(pawns & chess.BB_FILES[x])
        own = [p for p in own if (chess.square_rank(p) > chess.square_rank(k)) == (color == W) or chess.square_rank(p) == chess.square_rank(k)]
        if own:
            cover.append(name(min(own, key=lambda p: abs(chess.square_rank(p) - home))))
        else:
            gaps.append(FILES[x])
            if not board.pieces_mask(P, not color) & chess.BB_FILES[x]:
                opened.append(FILES[x])
    ring = chess.BB_KING_ATTACKS[k]
    aimed = [piece(board, s) for s in sq_list(board.occupied_co[not color] & ~board.kings & ~board.pawns) if board.attacks_mask(s) & ring]
    rights = [w for w, h in (("short", board.has_kingside_castling_rights(color)), ("long", board.has_queenside_castling_rights(color))) if h]
    return {"on": name(k), "cover": cover, "no_pawn_on": gaps, "open": opened, "aimed": aimed, "can_castle": rights}


def space(board, color):
    """Squares in the other half of the board that this side attacks."""
    half = (chess.BB_RANK_5 | chess.BB_RANK_6 | chess.BB_RANK_7 | chess.BB_RANK_8) if color == W else (chess.BB_RANK_1 | chess.BB_RANK_2 | chess.BB_RANK_3 | chess.BB_RANK_4)
    seen = 0
    for s in sq_list(board.occupied_co[color]):
        seen |= board.attacks_mask(s)
    return bin(seen & half).count("1")


def last_move(board):
    """What the last move newly attacks, newly defends, and stopped defending or attacking (for the pieces, not empty squares)."""
    if not board.move_stack or not board.peek():
        return None
    b = board.copy(stack=1)
    m = b.pop()
    side = b.turn
    san = b.san(m)
    before, after = {}, {}
    for d, bd in ((before, b), (after, board)):
        for s in sq_list(board.occupied & ~board.kings):
            if bd.piece_at(s) and bd.color_at(s) == board.color_at(s):
                d[s] = bearing(bd, side, s)
    gone, to = chess.BB_SQUARES[m.from_square], m.to_square
    new_hit, new_guard, dropped = [], [], []
    for s in after:
        if s == to or s not in before:
            continue
        was, now = before[s], after[s]
        # Only what the moved piece did, or a line it opened: compare counts, naming what changed.
        n0, n1, foes = bin(was).count("1"), bin(now).count("1"), bin(bearing(board, not side, s)).count("1")
        if board.color_at(s) != side:
            if n1 > n0:
                new_hit.append(piece(board, s))
        elif n1 > n0 and (foes or not n0):         # guarding what nobody attacks isn't news
            new_guard.append(piece(board, s))
        elif n1 < n0 and (foes >= n1 or not n1):
            dropped.append(piece(board, s) + ("" if n1 else " (now undefended)"))
    return {"san": san, "side": COLOR[side], "from": name(m.from_square), "attacks": new_hit, "defends": new_guard, "leaves": dropped, "captured": NAMES[b.piece_type_at(to)] if b.piece_at(to) else None}


# ======================================================================== All together

STRUCTURES = (
    # (name, white pawns that must be there, files where White has none, black pawns (any of), files where Black has none)
    ("Maroczy Bind: White's c4 and e4 hold d5", ["c4", "e4"], "d", [["d6", "d7"]], "c"),
    ("Carlsbad (Queen's Gambit Exchange)", ["d4"], "c", [["d5"], ["c6", "c7"]], "e"),
    ("White's e5 wedge: d4-e5 against d5-e6", ["d4", "e5"], "", [["d5"], ["e6"]], ""),
    ("Isolated d-pawn (White)", ["d4"], "ce", [], "d"),
    ("Isolated d-pawn (Black)", [], "d", [["d5"]], "ce"),
    ("Hanging pawns (White): c4 and d4", ["c4", "d4"], "be", [], ""),
    ("Hanging pawns (Black): c5 and d5", [], "", [["c5"], ["d5"]], "be"),
    ("Open Sicilian: White's e4 against ...d6 and ...e7", ["e4"], "d", [["d6"], ["e7", "e6", "e5"]], "c"),
    ("Black's ...bxc6 centre: c6 with no b-pawn", ["e4"], "d", [["c6"], ["d7", "d6", "d5"]], "b"),
    ("Closed Sicilian centre: e4 and d3 against c5", ["e4", "d3"], "", [["c5"]], ""),
)


def structure(board):
    has = lambda sq, c: board.piece_at(chess.parse_square(sq)) == chess.Piece(P, c)
    none = lambda files, c: not any(board.pieces_mask(P, c) & chess.BB_FILES[FILES.index(f)] for f in files)
    for title, white, wn, black, bn in STRUCTURES:
        if all(has(s, W) for s in white) and none(wn, W) and all(any(has(s, BL) for s in alt) for alt in black) and none(bn, BL):
            return title
    return None


def material(board):
    n = {c: {pt: len(board.pieces(pt, c)) for pt in (Q, R, B, N, P)} for c in (W, BL)}
    diff = {pt: n[W][pt] - n[BL][pt] for pt in n[W]}
    army = lambda c: " ".join((str(n[c][pt]) if n[c][pt] > 1 else "") + chess.piece_symbol(pt).upper() for pt in (Q, R, B, N) if n[c][pt]) or "no pieces"
    up = {c: {pt: max(0, diff[pt] if c == W else -diff[pt]) for pt in diff} for c in (W, BL)}
    v = balance(board, W)
    if not any(diff.values()):
        text = f"level: {army(W)} and {n[W][P]} pawns each"
    else:
        w, b = count_words(up[W]), count_words(up[BL])
        lead = "level in value" if v == 0 else f"{COLOR[v > 0]} is ahead by {abs(v) / 100:g} (pawn 1, knight and bishop 3, rook 5, queen 9)"
        text = f"{lead}: White has {w or 'nothing'} extra, Black {b or 'nothing'}. White {army(W)} + {n[W][P]}, Black {army(BL)} + {n[BL][P]}"
        if w and not b:
            text = f"White is {w} up. White {army(W)} + {n[W][P]} pawns, Black {army(BL)} + {n[BL][P]}"
        if b and not w:
            text = f"Black is {b} up. White {army(W)} + {n[W][P]} pawns, Black {army(BL)} + {n[BL][P]}"
    extra = []
    pair = {c: any(chess.BB_SQUARES[s] & chess.BB_LIGHT_SQUARES for s in board.pieces(B, c)) and any(chess.BB_SQUARES[s] & chess.BB_DARK_SQUARES for s in board.pieces(B, c)) for c in (W, BL)}
    if pair[W] != pair[BL]:
        extra.append(f"{COLOR[pair[W]]} has the bishop pair")
    if n[W][B] == n[BL][B] == 1:
        a, b = (next(iter(board.pieces(B, c))) for c in (W, BL))
        if bool(chess.BB_SQUARES[a] & chess.BB_LIGHT_SQUARES) != bool(chess.BB_SQUARES[b] & chess.BB_LIGHT_SQUARES):
            extra.append("opposite-coloured bishops")
    return {"text": text, "extra": extra, "white": {NAMES[k]: v for k, v in n[W].items()}, "black": {NAMES[k]: v for k, v in n[BL].items()}, "balance": v}


def facts(board):
    f = {"turn": COLOR[board.turn], "check": [piece(board, s) for s in board.checkers()], "material": material(board), "structure": structure(board), "last": last_move(board)}
    f["pieces"] = {COLOR[c]: [piece(board, s) for pt in (K, Q, R, B, N) for s in board.pieces(pt, c)] for c in (W, BL)}
    f["pawns"] = {}
    for c in (W, BL):
        p = pawn_facts(board, c)
        weak = lambda key: [name(s) for s in p[key]]
        f["pawns"][COLOR[c]] = {"squares": weak("squares"), "isolated": weak("isolated"), "doubled": ["".join(sorted({name(s)[0] for s in g})) + "-pawns " + " ".join(name(s) for s in g) for g in p["doubled"]],
                                "backward": weak("backward"), "unguardable": weak("unguardable"), "passed": weak("passed"), "protected_passed": weak("protected_passed"), "islands": p["islands"]}
    wing = {"queenside (a-c)": "abc", "centre (d, e)": "de", "kingside (f-h)": "fgh"}
    cnt = lambda c, fs: sum(bin(board.pieces_mask(P, c) & chess.BB_FILES[FILES.index(x)]).count("1") for x in fs)
    f["wings"] = {w: [cnt(W, fs), cnt(BL, fs)] for w, fs in wing.items()}
    f["files"] = {"open": [], "White": {}, "Black": {}}
    for i, x in enumerate(FILES):
        w, b = sq_list(board.pieces_mask(P, W) & chess.BB_FILES[i]), sq_list(board.pieces_mask(P, BL) & chess.BB_FILES[i])
        if not w and not b:
            f["files"]["open"].append(x)
        elif not w:
            f["files"]["White"][x] = [name(s) for s in b]
        elif not b:
            f["files"]["Black"][x] = [name(s) for s in w]
    heavy = lambda c: [piece(board, s) for s in sq_list((board.rooks | board.queens) & board.occupied_co[c])]
    f["files"]["on"] = {x: {COLOR[c]: [q for q in heavy(c) if q[1] == x] for c in (W, BL)} for x in FILES}
    f["attacked"], f["loose"], f["hanging"] = [], {}, {}
    for c in (W, BL):
        for s in sq_list(board.occupied_co[c] & ~board.kings):
            by, dfn = bearing(board, not c, s), bearing(board, c, s)
            if by:
                cheap = lambda mask: [piece(board, q) for q in sorted(sq_list(mask), key=lambda q: VALUE[board.piece_type_at(q)])]
                f["attacked"].append({"piece": piece(board, s), "side": COLOR[c], "by": cheap(by), "defended_by": cheap(dfn)})
        f["loose"][COLOR[c]] = [piece(board, s) for s in sq_list(board.occupied_co[c] & ~board.kings) if not board.attackers_mask(c, s)]
        b = passed_to(board, not c)
        f["hanging"][COLOR[c]] = None if b is None else [{"piece": piece(board, m.to_square) if board.piece_at(m.to_square) else name(m.to_square), "by": b.san(m), "gain": g} for g, m in captures_that_win(b)]
    f["pins"] = [{"piece": piece(board, x), "by": piece(board, s), "to": piece(board, y), "absolute": a, "side": COLOR[board.color_at(x)]} for x, s, y, a in pins(board)]
    f["uncover"] = [{"piece": piece(board, x), "line": piece(board, s), "target": piece(board, y), "side": COLOR[board.color_at(x)]} for x, s, y in uncoverings(board)]
    f["breaks"] = {COLOR[c]: breaks(board, c) for c in (W, BL)}
    f["outposts"] = {COLOR[c]: outposts(board, c) for c in (W, BL)}
    f["kings"] = {COLOR[c]: king_facts(board, c) for c in (W, BL)}
    f["mobility"] = {COLOR[c]: mobility(board, c) for c in (W, BL)}
    f["bad_bishops"] = {COLOR[c]: bad_bishops(board, c) for c in (W, BL)}
    f["space"] = {COLOR[c]: space(board, c) for c in (W, BL)}
    return f


def in_words(f, full=False):
    """The facts as [(label, text)], most of what matters first. full: every piece's safe squares too."""
    out = []
    add = lambda a, t: out.append((a, t))
    me, you = f["turn"], "Black" if f["turn"] == "White" else "White"
    if f["check"]:
        add("Check", f"{me} is in check from {' and '.join(f['check'])}")
    add("Material", "; ".join([f["material"]["text"]] + f["material"]["extra"]))
    l = f["last"]
    if l:
        bits = [t for t in (f"takes a {l['captured']}" if l["captured"] else "", f"now hits {', '.join(l['attacks'])}" if l["attacks"] else "",
                            f"now guards {', '.join(l['defends'])}" if l["defends"] else "", f"no longer guards {', '.join(l['leaves'])}" if l["leaves"] else "") if t]
        add("Last move", f"{l['side']}'s {l['san']}" + (f" (from {l['from']})" if not l["san"].startswith("O") else "") + (": " + "; ".join(bits) if bits else ": attacks and guards nothing new"))
    hang = []
    for side, by in ((you, me), (me, you)):
        for h in f["hanging"][side] or []:
            what = h["piece"] if h["piece"][0].isupper() else f"{h['piece']} pawn"
            hang.append(f"{side}'s {what} to {h['by']} (nets {h['gain'] / 100:g})" + ("" if by == me else f" if {by} were to move"))
    add("Hanging", "; ".join(hang) if hang else "nothing, by counting captures on each square")
    att = sorted(f["attacked"], key=lambda a: (a["side"] != me, -VALUE.get(chess.PIECE_SYMBOLS.index(a["piece"][0].lower()) if a["piece"][0].isupper() else P, 0)))
    for i, side in enumerate((me, you)):
        rows = [f"{a['piece']} ({len(a['by'])} v {len(a['defended_by'])}: {' '.join(a['by'])} v {' '.join(a['defended_by']) or 'none'})" for a in att if a["side"] == side]
        if rows:
            add("Attacked" if not any(x[0] == "Attacked" for x in out) else "", f"{side}: " + ", ".join(rows))
    corner = {"White": ("Ra1", "Rh1"), "Black": ("Ra8", "Rh8")}          # a rook at home is undefended in most games
    loose = [f"{s}: {' '.join(v)}" for s in (me, you) for v in [[x for x in f["loose"][s] if x not in corner[s]]] if v]
    if loose:
        add("Undefended", "; ".join(loose))
    if f["pins"]:
        add("Pins", "; ".join(f"{p['side']}'s {p['piece']} is pinned to {'its king' if p['absolute'] else p['to']} by {p['by']}" for p in f["pins"]))
    un = sorted(f["uncover"], key=lambda u: -VALUE[chess.PIECE_SYMBOLS.index(u["target"][0].lower())])[:4]
    if un:
        add("Uncovers", "; ".join(f"if {u['side']}'s {u['piece']} moves, {u['line']} hits {u['target']}" for u in un))
    if f["structure"]:
        add("Structure", f["structure"])
    for s in ("White", "Black"):
        p = f["pawns"][s]
        notes = [f"isolated {' '.join(p['isolated'])}" if p["isolated"] else "", f"doubled {', '.join(p['doubled'])}" if p["doubled"] else "", f"backward {' '.join(p['backward'])}" if p["backward"] else "",
                 f"no pawn can guard {' '.join(p['unguardable'])}" if p["unguardable"] else "",
                 f"passed {' '.join(x + (' (protected)' if x in p['protected_passed'] else '') for x in p['passed'])}" if p["passed"] else ""]
        add("Pawns" if s == "White" else "", f"{s} {' '.join(p['squares']) or 'none'}" + ("".join(f"; {n}" for n in notes if n)))
    uneven = [f"{w} {a} v {b}" for w, (a, b) in f["wings"].items() if a != b]
    if uneven:
        add("", "White v Black by wing: " + ", ".join(uneven))
    fl = f["files"]
    own = lambda x: " ".join(fl["on"][x]["White"] + fl["on"][x]["Black"])
    files = []
    if fl["open"]:
        files.append("open " + ", ".join(x + (f" ({own(x)})" if own(x) else "") for x in fl["open"]))
    for s in ("White", "Black"):
        if fl[s]:
            files.append(f"half-open for {s} " + ", ".join(f"{x} (at {' '.join(v)}{'; ' + ' '.join(fl['on'][x][s]) + ' there' if fl['on'][x][s] else ''})" for x, v in fl[s].items()))
    add("Files", "; ".join(files) or "no open or half-open files")
    first = True
    for s in (me, you):
        b = []
        for k in f["breaks"][s]:
            dots = "..." if s == "Black" else ""
            note = f"once {k['blocker']} moves" if k["blocker"] else ("loses a pawn as things stand" if k["see"] < 0 else "")
            b.append(f"{dots}{k['move']} (hits {' '.join(k['hits'])}{'; ' + note if note else ''})")
        if b:
            add("Breaks" if first else "", f"{s}: " + ", ".join(b))
            first = False
    first = True
    for s, foe in ((me, you), (you, me)):
        o = []
        for k in f["outposts"][s]:
            how = f"{k['on']} is there" if k["on"] else (f"{'-'.join([('N' + k['routes'][0][0])] + k['routes'][0][1:])}" if k["routes"] else "")
            o.append(f"{k['sq']} ({', '.join(x for x in ('backed by ' + ' '.join(k['support']) if k['support'] else '', how) if x)})")
        if o:
            add("Strong squares" if first else "", f"for {s}, where no {foe} pawn can ever attack a piece: " + ", ".join(o))
            first = False
    for s in ("White", "Black"):
        k = f["kings"][s]
        t = f"{s} {k['on']}" + (f", may still castle {' or '.join(k['can_castle'])}" if k["can_castle"] else f"; pawns in front {' '.join(k['cover'])}" if k["cover"] else "; no pawns in front")
        if k["no_pawn_on"] and not k["can_castle"]:
            t += f"; no pawn on {', '.join(k['no_pawn_on'])}" + (f" ({', '.join(k['open'])} open)" if k["open"] else "")
        if k["aimed"]:
            t += f"; squares next to it hit by {' '.join(k['aimed'])}"
        add("Kings" if s == "White" else "", t)
    first = True
    for s in (me, you):
        m = {p: v for p, v in f["mobility"][s].items() if p[0] in "NB"}
        if m:
            add("Safe moves" if first else "", f"{s}: " + ", ".join(f"{p} {len(v)}" + (f" ({' '.join(v)})" if full or len(v) in (1, 2) else "") for p, v in m.items()))
            first = False
        if full:
            q = {p: v for p, v in f["mobility"][s].items() if p[0] in "RQ"}
            if q:
                add("", f"{s}: " + ", ".join(f"{p} {len(v)}" + (f" ({' '.join(v)})" if v else "") for p, v in q.items()))
    bad = [f"{s}'s {b}, behind its own pawns {' '.join(ps)} ({' '.join(fx)} can't move)" for s in (me, you) for b, ps, fx in f["bad_bishops"][s]]
    if bad:
        add("Bad bishop", "; ".join(bad))
    add("Space", f"squares attacked in the other half: White {f['space']['White']}, Black {f['space']['Black']}")
    return out


if __name__ == "__main__":
    import sys
    from position import parse_position
    for a, t in in_words(facts(parse_position(sys.argv[1]).board), "--full" in sys.argv):
        print(f"  {a:<14} {t}")
