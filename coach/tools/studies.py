"""What people have written about a position: comments, arrows and moves from public Lichess studies.

    coach/ask notes "1.e4 c5 2.Nf3 g6" [--like] [--limit 10] [--json]     (or: coach/.venv/Scripts/python.exe coach/tools/studies.py notes "...")
    coach/ask notes --chapter converting [--words "trade queens"]

Upkeep:
    studies.py fetch [--limit N]    get the studies listed in data/studies/wanted.tsv that aren't here yet
    studies.py index                build the index anew from everything fetched so far
"""
import argparse
import datetime
import json
import os
import re
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
DATA = os.path.join(os.path.dirname(HERE), "data", "studies")
WANTED, REQUESTS, REFUSALS, STOPPED = (os.path.join(DATA, n) for n in ("wanted.tsv", "requests.jsonl", "refusals.jsonl", "STOPPED"))
PGN = os.path.join(DATA, "pgn")


# ================================================================ getting them
# Lichess invites programs to use its API but asks crawlers to stay away. So this behaves like an app that opens studies somebody
# chose: single studies by id, each once, one at a time, slowly, under a plain name. A study its owner keeps private is left alone
# for good; any other refusal ends the fetching for good.

AGENT = "chess-study-script/1.0"
API = "https://lichess.org/api/study/{}.pgn?clocks=false&orientation=true"
GAP = 5.0                # seconds from the end of one request to the start of the next
SLOWER = 15.0            # the same, after the first "too many requests"
MOST = 200               # requests ever, refused ones included
SOON = 6 * 3600          # a second "too many requests" within this time ends the fetching for good
IN_A_ROW = 8             # so many private studies one after the other: stop and ask the manager; also when more than half of
HALF_OF = 40             # at least this many requests have been refused
REFUSED = (401, 403)     # Lichess answers either for a private study, with the same page


def now():
    return datetime.datetime.now(datetime.timezone.utc).timestamp()


def read_wanted(path=None):
    """[{"rank", "id", "chapters": [...], "by", "found"}], best first. Lines: rank, id, chapters, by, found (tabs between); # starts a comment."""
    out, seen = [], set()
    with open(path or WANTED, encoding="utf-8") as f:
        for n, line in enumerate(f, 1):
            if not line.strip() or line.startswith("#"):
                continue
            c = [x.strip() for x in line.rstrip("\n").split("\t")] + [""] * 4
            if not re.fullmatch(r"[A-Za-z0-9]{8}", c[1]) or not c[0].isdigit():
                raise SystemExit(f"{path or WANTED}, line {n}: needs a rank and an 8-letter study id, then chapters, by, found")
            if c[1] not in seen:
                seen.add(c[1])
                out.append({"rank": int(c[0]), "id": c[1], "chapters": c[2].replace(",", " ").split(), "by": c[3], "found": c[4]})
    return sorted(out, key=lambda w: w["rank"])


def read_jsonl(path):
    try:
        with open(path, encoding="utf-8") as f:
            return [json.loads(x) for x in f if x.strip()]
    except FileNotFoundError:
        return []


def add_jsonl(path, row):
    with open(path, "a", encoding="utf-8") as f:
        f.write(json.dumps(row, ensure_ascii=False) + "\n")


def next_step(log, wanted, stopped=False):
    """What the rules allow now -> ("get", study, seconds to wait first) or ("end", why, None)."""
    if stopped:
        return "end", "a refusal ended the fetching (see data/studies/STOPPED)", None
    if len(log) >= IN_A_ROW and all(r["status"] in REFUSED for r in log[-IN_A_ROW:]):
        return "end", f"{IN_A_ROW} refusals in a row: ask the manager before going on", None
    if len(log) >= HALF_OF and 2 * sum(r["status"] in REFUSED for r in log) > len(log):
        return "end", "more than half of all requests were refused: ask the manager before going on", None
    if len(log) >= MOST:
        return "end", f"{MOST} requests have been made, the agreed limit", None
    settled = {r["id"] for r in log if r["status"] in (200, 404, *REFUSED)}
    todo = [w for w in wanted if w["id"] not in settled]
    if not todo:
        return "end", "every study on the list is settled", None
    busy = [r["t"] for r in log if r["status"] == 429]
    gap = SLOWER if busy else GAP
    due = max([r["t"] + gap for r in log[-1:]] + [t + 90 for t in busy[-1:]] + [0])
    return "get", todo[0], max(0.0, due - now())


def page_text(html):
    """(title, visible text) of an HTML page."""
    import html as H
    title = re.search(r"(?is)<title[^>]*>(.*?)</title>", html)
    body = re.sub(r"(?is)<(script|style|head|nav|header|footer|noscript)\b.*?</\1>|<!--.*?-->", " ", html)
    clean = lambda t: " ".join(H.unescape(re.sub(r"<[^>]+>", " ", t)).split())
    return clean(title[1]) if title else "", clean(body)


def is_private(status, body):
    """Lichess's own page saying that this study is private (or that its owner doesn't share it)."""
    if status not in REFUSED or "Lichess is open source" not in body[:3000]:
        return False
    return bool(re.search(r"\bstudy\b.{0,80}\bprivate\b|\bprivate\b.{0,80}\bstudy\b", " ".join(page_text(body)), re.I | re.S))


def refusal(status, body, log):
    """Why this reply ends the fetching for good, or None."""
    if status == 429:
        before = [r for r in log if r["status"] == 429 and r["t"] > now() - SOON]
        return "a second 429 (too many requests) soon after the first" if before else None
    if status == 200:
        return None if body.lstrip("\ufeff \r\n").startswith("[") else "the reply isn't a PGN (a block page?)"
    if status in (404, 0) or status >= 500 or is_private(status, body):
        return None                      # gone, no connection, trouble at their end, or a study its owner keeps private
    return f"HTTP {status}"


def get(study):
    """-> (status, text, note); status 0 when there was no answer at all."""
    import urllib.error
    import urllib.request
    q = urllib.request.Request(API.format(study), headers={"User-Agent": AGENT, "Accept": "application/x-chess-pgn"})
    try:
        with urllib.request.urlopen(q, timeout=90) as r:
            return r.status, r.read().decode("utf-8", "replace"), ""
    except urllib.error.HTTPError as e:
        return e.code, e.read(400_000).decode("utf-8", "replace"), str(e.reason)
    except Exception as e:
        return 0, "", f"{type(e).__name__}: {e}"


class OneAtATime:
    """A lock file, so that two of these never ask at the same time."""
    path = os.path.join(DATA, "fetch.lock")

    def __enter__(self):
        import msvcrt
        self.f = open(self.path, "a+")
        try:
            msvcrt.locking(self.f.fileno(), msvcrt.LK_NBLCK, 1)
        except OSError:
            raise SystemExit("Another fetch is running.") from None

    def __exit__(self, *_):
        self.f.close()


def cmd_fetch(a):
    os.makedirs(PGN, exist_ok=True)
    with OneAtATime():
        got = 0
        while got < a.limit:
            log = read_jsonl(REQUESTS)
            step, w, wait = next_step(log, read_wanted(), os.path.exists(STOPPED))
            if step == "end":
                print("Done:", w)
                return
            time.sleep(wait)
            status, body, note = get(w["id"])
            add_jsonl(REQUESTS, {"t": now(), "id": w["id"], "status": status, "bytes": len(body), "note": note})
            why = refusal(status, body, log)
            if status not in (200, 0):
                title, text = page_text(body)
                add_jsonl(REFUSALS, {"t": now(), "id": w["id"], "status": status, "title": title, "text": text[:1500], "private": is_private(status, body)})
            if why:
                with open(STOPPED, "w", encoding="utf-8") as f:
                    f.write(f"{datetime.datetime.now():%Y-%m-%d %H:%M} {w['id']}: {why}\n{page_text(body)}\n")
                raise SystemExit(f"STOPPED for good at {w['id']}: {why}")
            if status == 200:
                tmp = os.path.join(PGN, w["id"] + ".tmp")
                with open(tmp, "w", encoding="utf-8", newline="\n") as f:
                    f.write(body)
                os.replace(tmp, tmp[:-4] + ".pgn")
                got += 1
                words = len(re.sub(r"\[%[^\]]*\]", " ", " ".join(re.findall(r"\{([^}]*)\}", body))).split())
                name = re.search(r'\[StudyName "(.*)"\]', body) or re.search(r'\[Event "(.*)"\]', body)
                who = re.search(r'\[Annotator ".*/@/(.*)"\]', body)
                print(f"{w['id']}  {body.count('[Event ')} chapters, {words:,} words  {name[1] if name else '?'}  by {who[1] if who else '?'}", flush=True)
            else:
                print(f"{w['id']}  {status or 'no answer'} {note}" + ("  (private: left alone)" if is_private(status, body) else ""), flush=True)
                if status == 0 or status >= 500:
                    raise SystemExit("Trouble with the connection or the server: stopping this run; try again later.")




# ================================================================ reading them
# A note is one comment, with its arrows, tied to the position it was written at.

TAG = re.compile(r"\[%(\w+)\s*([^\]]*)\]")
COLOURS = {"G": "green", "R": "red", "B": "blue", "Y": "yellow"}
ENGINE = re.compile(r"(?:\([^()]*→[^()]*\)\s*)?\b(?:Inaccuracy|Mistake|Blunder|Checkmate is now unavoidable|Lost forced checkmate sequence)\.(?:\s*\S+ was best\.)?")
MOVE = re.compile(r"^[(\[\"']*(?:\d+\.*)?(?:[KQRBN]?[a-h]?[1-8]?[x:]?[a-h][1-8](?:=?[QRBN])?|[a-h]x[a-h]|[O0]-[O0](?:-[O0])?|[KQRBN]?[a-h]?x?[a-h][1-8]/[a-h]?[1-8])[+#]*[!?]*[)\].,;:!?\"']*$|^\d+\.*$|^[.…]+$")
WORD = re.compile(r"[^\W\d_]{2,}")
CUES = {
    # why and what for
    "because": 1.5, "since": 1, "therefore": 1.5, "hence": 1, "thus": 1, "so": .5, "reason": 1.5, "why": 1.5, "idea": 1.5, "ideas": 1.5, "point": 1, "purpose": 1.5, "means": .7,
    "plan": 2, "plans": 2, "aim": 1.5, "aims": 1.5, "aiming": 1.5, "goal": 1.5, "want": 1, "wants": 1.2, "wanted": .7, "intends": 1.5, "intending": 1.5, "intention": 1.5, "prepare": 1.2,
    "prepares": 1.5, "preparing": 1.5, "prevent": 1.2, "prevents": 1.5, "preventing": 1.5, "stops": 1.2, "stopping": 1, "allows": 1, "allowing": 1, "threat": 1.2, "threatens": 1.2,
    "threatening": 1.2, "trying": .8, "tries": .8, "hope": .7, "hoping": .7, "instead": .8, "otherwise": 1, "if": .5, "when": .5, "unless": 1, "however": .7, "but": .4, "although": .7,
    # advice
    "should": 1, "shouldn't": 1.2, "must": .8, "never": 1, "always": 1, "remember": 1.5, "important": 1, "key": 1, "principle": 1.5, "rule": 1.5, "typical": 1.5, "thematic": 1.5, "common": .8,
    "usually": 1, "often": .8, "careful": 1, "avoid": 1, "try": .6, "tempting": 1.2, "natural": 1, "mistake": 1, "wrong": .8, "problem": 1, "problems": 1, "difficult": .7,
    # what they talk about
    "weak": 1.2, "weakness": 1.5, "weaknesses": 1.5, "weaken": 1.2, "weakens": 1.2, "outpost": 1.5, "square": .7, "squares": .8, "structure": 1.5, "pawns": .6, "break": 1.2, "control": 1,
    "controls": 1, "pressure": 1.2, "initiative": 1.2, "attack": .8, "attacking": .8, "defend": .8, "defends": .8, "defending": .8, "exchange": .8, "trade": 1, "trades": 1, "trading": 1, "exchanging": 1,
    "active": 1, "activity": 1.2, "passive": 1.2, "development": 1, "develop": .8, "space": 1, "cramped": 1.5, "tempo": 1, "open": .5, "file": .6, "diagonal": 1, "queenside": .8, "kingside": .8,
    "centre": .7, "center": .7, "endgame": 1, "compensation": 1.2, "advantage": .7, "counterplay": 1, "blockade": 1.5, "isolated": 1.2, "backward": 1.2, "passed": .8, "majority": 1.5, "minority": 1.5,
}
PLANNING = set("""plan plans idea ideas aim aims aiming goal prepare prepares preparing structure structures break breaks outpost weakness weaknesses weak majority minority trade trades trading
exchange exchanging blockade isolated backward space cramped typical thematic usually endgame queenside kingside principle pressure compensation activity passive active file route reroute manoeuvre maneuver""".split())
STOPWORDS = {
    "en": "the and to of is in this with for that white black it you on are be has not can now but his her will have",
    "es": "el la de que los las con para una negras blancas por del se es en un como pero no",
    "fr": "le la les des est et que pour noirs blancs une dans pas sur avec ce qui au du",
    "de": "der die das und ist mit den nicht weiß schwarz auf ein eine zu im für auch nach hat",
    "it": "il di che per bianco nero con una non sono alla del della gli le ma più",
    "pt": "o que para brancas pretas com não uma do da em os as um por mais se",
    "nl": "de het een van en is wit zwart met op niet dat voor zijn",
    "pl": "i w na nie się że z do jest białe czarne to",
    "tr": "ve bir bu için ile beyaz siyah da de çok",
}
STOPWORDS = {k: frozenset(v.split()) for k, v in STOPWORDS.items()}


def key(b):
    """One number per position: the pieces and who's to move (castling rights left out: studies that start from a diagram often have them wrong)."""
    import hashlib
    import struct
    w, k = b.occupied_co[True], b.occupied_co[False]
    raw = struct.pack("<9Q", b.pawns, b.knights, b.bishops, b.rooks, b.queens, b.kings, w, k, b.turn)
    return int.from_bytes(hashlib.blake2b(raw, digest_size=8).digest(), "little", signed=True)


def tidy(text):
    """A comment's words on as few lines as its author meant: line breaks inside a sentence go."""
    import html
    text = html.unescape(text).replace("\r", "").replace("\u00a0", " ")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"(?<![.!?:)\n])\n(?!\s*(?:[-*•\n]|\d+[.)]\s))", " ", text)
    return re.sub(r"\n\s*\n+", "\n", re.sub(r" *\n *", "\n", text)).strip()


def read_comments(raws):
    """The comments at one node -> (text, arrows, squares); arrows as "d8a5 green", squares as "d5 red"."""
    text, arrows, squares = [], [], []
    for raw in raws:
        for name, args in TAG.findall(raw):
            if name in ("cal", "csl"):
                for x in args.replace(" ", "").split(","):
                    m = re.fullmatch(r"([GRBY])([a-h][1-8])([a-h][1-8])?", x)
                    if m:
                        (arrows if m[3] else squares).append(f"{m[2]}{m[3] or ''} {COLOURS[m[1]]}")
        t = tidy(ENGINE.sub(" ", TAG.sub(" ", raw)))
        if t:
            text.append(t)
    return "\n".join(text), list(dict.fromkeys(arrows)), list(dict.fromkeys(squares))


def weigh(text):
    """How much explaining a comment does -> {"words", "cues", "plan", "lang"}. Moves and links don't count as words."""
    plain = re.sub(r"https?://\S+", " ", text)
    words = [w.lower() for t in plain.split() if not MOVE.match(t) for w in WORD.findall(t)]
    n = len(words)
    if re.search(r"[\u0400-\u04ff]", text) and len(re.findall(r"[\u0400-\u04ff]", text)) > len(text) / 5:
        lang = "ru"
    else:
        hits = {k: sum(w in v for w in words) for k, v in STOPWORDS.items()}
        best = max(hits, key=hits.get)
        lang = "en" if hits["en"] >= .8 * hits[best] or n < 4 else best
    cues = sum(CUES.get(w, 0) for w in set(words))
    if lang != "en":
        cues = n / 8                     # the cue words are English: assume an ordinary amount of explaining
    return {"words": n, "cues": round(cues, 1), "plan": sum(w in PLANNING for w in set(words)), "lang": lang}


def worth(w, quality=1.0):
    """A note's score: more explaining is better, up to a point, and from a good source better still."""
    n = min(w["words"], 160)
    if not n:
        return 0.0
    return round(n ** .6 * (.5 + min(1.0, w["cues"] / (2.5 + n / 14))) * quality * (1 if w["lang"] == "en" else .7), 3)


def numbered(sans, board):
    """SAN moves from a position as '9...Na5 10.Bb3 Nc4'."""
    n, white, out = board.fullmove_number, board.turn, []
    for i, s in enumerate(sans):
        out.append((f"{n}." if white else f"{n}..." if i == 0 else "") + s)
        n, white = n + (not white), not white
    return " ".join(out)


def read_chapter(game):
    """Every comment in one chapter, as dicts with the position, the moves before it, and the moves its author gives after it."""
    import chess
    try:
        b = game.board()
    except ValueError:
        return []
    if type(b) is not chess.Board:
        return []                        # (diagrams with pawns only, without kings, are welcome: --like finds them)
    b.chess960 = False                   # hand-made diagrams often have castling rights that can't be: those go, the others stay
    b.castling_rights = b.clean_castling_rights()
    start, standard = b.copy(stack=False), b.fen() == chess.STARTING_FEN
    sans, keys, san_of, found = [], [key(b)], {}, []
    stack = [(game, True, 0)]
    while stack:
        node, main, nth = stack.pop()
        depth = node.ply() - game.ply()
        if depth:
            while len(b.move_stack) >= depth:
                b.pop()
            del sans[depth - 1:], keys[depth:]
            if node.move not in b.legal_moves:
                continue
            sans.append(b.san(node.move))
            b.push(node.move)
            keys.append(key(b))
            san_of[id(node)] = sans[-1]
        if node.comments:
            text, arrows, squares = read_comments(node.comments)
            if text or arrows or squares:
                found.append((node, {
                    "text": text, "arrows": arrows, "squares": squares, "fen": b.fen(), "near": keys[-5:][::-1], "ply": b.ply(), "main": main, "nth": nth,
                    "move": numbered(sans[-1:], _before(b)) if sans else "", "line": numbered(sans, start), "start": "" if standard else start.fen(),
                    "bits": [b.pieces_mask(t, c) for c in (True, False) for t in range(1, 7)], "turn": b.turn, "number": (b.fullmove_number, b.turn)}))
        for i in range(len(node.variations) - 1, -1, -1):
            stack.append((node.variations[i], main and i == 0, i))
    out = []
    for node, d in found:
        def run(x, n):
            r = []
            while x is not None and len(r) < n and id(x) in san_of:
                r.append(san_of[id(x)])
                x = x.variations[0] if x.variations else None
            return r
        n, turn = d["at"] = d.pop("number")
        at = type("At", (), {"fullmove_number": n, "turn": turn})
        d["next"] = numbered(run(node.variations[0], 10), at) if node.variations else ""
        d["other"] = [numbered(run(v, 4), at) for v in node.variations[1:6]]
        if not d["line"] and standard:   # a chapter's introduction: it belongs to where the chapter really begins
            x = node
            while x.variations and len(x.variations) == 1 and (x is node or not x.comments):
                x = x.variations[0]
            home = next((e for m, e in found if m is x), None)
            if home:
                d.update({k: home[k] for k in ("fen", "near", "ply", "line", "move", "bits", "turn")}, intro=True)
                n = home.get("number") or home["at"]
                at = type("At", (), {"fullmove_number": n[0], "turn": n[1]})
                d["next"] = numbered(run(x.variations[0], 10), at) if x.variations else ""
                d["other"] = [numbered(run(v, 4), at) for v in x.variations[1:6]]
        out.append(d)
    return out


def _before(b):
    """Move number and side of the last move played on b."""
    return type("At", (), {"fullmove_number": b.fullmove_number - b.turn, "turn": not b.turn})


def read_study(path):
    """-> {"id", "title", "author", "parts": [{"id", "title", "url", "notes": [...]}]}."""
    import logging
    import chess.pgn
    logging.getLogger("chess.pgn").setLevel(logging.CRITICAL)      # a chapter with an impossible move is read up to there
    study = {"id": os.path.basename(path)[:-4], "kind": "study", "title": "", "author": "", "licence": "", "parts": []}
    study["url"] = "https://lichess.org/study/" + study["id"]
    with open(path, encoding="utf-8") as f:
        while True:
            g = chess.pgn.read_game(f)
            if g is None:
                break
            h = g.headers
            study["title"] = study["title"] or h.get("StudyName") or h.get("Event", "").split(":")[0]
            who = h.get("Annotator", "").rsplit("/", 1)[-1]
            study["author"] = study["author"] or who
            if h.get("Variant", "Standard") not in ("Standard", "From Position"):
                continue
            url = h.get("ChapterURL") or h.get("Site", "")
            study["parts"].append({"id": url.rsplit("/", 1)[-1], "title": h.get("ChapterName", ""), "url": url, "author": who, "side": h.get("Orientation", ""), "notes": read_chapter(g)})
    return study




# ================================================================ the index
# One SQLite file: works (a study), parts (its chapters), notes, and `near`, which ties each note to its own position (dist 0), to the
# position before the move it comments on (1) and to those up to four half-moves back. Notes also carry the pawn-skeleton keys of
# ingest_core, the same ones the games database uses, for --like.

CURRENT = os.path.join(DATA, "notes.current")
QUALITY = os.path.join(DATA, "quality.tsv")
RANKS = {1: .5, 2: .75, 3: 1.0, 4: 1.2, 5: 1.4}     # my verdict on a source, after reading it, as a factor on its notes' scores
REAL = 12                                            # words from which a comment counts as an explanation (it needs a cue word too)
TABLES = """
create table work (id integer primary key, key text, kind text, title text, author text, url text, licence text, rank integer, chapters text, parts integer, notes integer, words integer);
create table part (id integer primary key, work integer, key text, title text, url text, author text, side text);
create table note (id integer primary key, part integer, fen text, line text, start text, ply integer, main integer, nth integer, intro integer, move text, turn integer, text text, words integer,
  cues real, plan integer, lang text, arrows text, squares text, next text, other text, score real, feat integer, k0 integer, k1 integer, k2 integer, k3 integer, k4 integer, same integer, copies integer);
create table near (key integer, dist integer, note integer, primary key (key, dist, note)) without rowid;
"""


def quietly():
    """Idle priority: the user is compiling."""
    try:
        import ctypes
        k = ctypes.windll.kernel32
        k.SetPriorityClass(k.GetCurrentProcess(), 0x40)
    except Exception:
        pass


def explains(n):
    """Is it a real explanation, not a label or a verdict?"""
    return n["words"] >= REAL and (n["cues"] >= 1.5 or n["words"] >= 25)


def shingles(text):
    """What near-copies share, whatever their punctuation, moves and case: the runs of four words."""
    w = [x.lower() for t in re.sub(r"https?://\S+", " ", text).split() if not MOVE.match(t) for x in WORD.findall(t)]
    return {hash_words(w[i:i + 4]) for i in range(max(1, len(w) - 3))} if w else set()


def hash_words(w):
    import zlib
    return zlib.crc32(" ".join(w).encode())


def find_copies(notes, enough=.6):
    """notes, best first -> marks each near-copy of a better one with d["same"] = that one's place in the list."""
    seen = {}                            # shingle -> first few notes that have it
    sets = []
    for i, d in enumerate(notes):
        s = shingles(d["text"]) if d["words"] >= 5 else set()
        sets.append(s)
        d["same"], d["copies"] = None, 0
        if not s:
            continue
        hits = {}
        for x in s:
            for j in seen.get(x, ()):
                hits[j] = hits.get(j, 0) + 1
        for j, n in sorted(hits.items(), key=lambda x: -x[1])[:5]:
            if n >= enough * len(s) or n >= enough * len(sets[j]) and len(sets[j]) >= 8:
                d["same"] = j
                notes[j]["copies"] += notes[j]["part"] != d["part"]
                break
        else:
            for x in s:
                if len(seen.setdefault(x, [])) < 6:
                    seen[x].append(i)


def read_quality():
    """{work: (rank 1-5, remark)}"""
    try:
        with open(QUALITY, encoding="utf-8") as f:
            rows = [x.rstrip("\n").split("\t") for x in f if x.strip() and not x.startswith("#")]
        return {r[0]: (int(r[1]), r[2] if len(r) > 2 else "") for r in rows}
    except FileNotFoundError:
        return {}


def works():
    """Everything that has been fetched, read."""
    import glob
    for p in sorted(glob.glob(os.path.join(PGN, "*.pgn"))):
        yield read_study(p)
    w = read_wikibook()
    if w:
        yield w


def cmd_index(a):
    quietly()
    import sqlite3
    import numpy as np
    import ingest_core as core
    t0, ranks = time.time(), read_quality()
    tags = {w["id"]: w for w in read_wanted()}
    W, P, N = [], [], []
    for w in works():
        rank = ranks.get(w["id"], (3, ""))[0]
        if rank < 1:                     # 0: read, and not worth having (a bare move dump, or a copy of a paid book or course)
            continue
        mine = []
        for p in w["parts"]:
            for d in p["notes"]:
                d.update(weigh(d["text"]), part=len(P))
                mine.append(d)
            P.append(dict(p, work=len(W)))
            del P[-1]["notes"]
        said = [d for d in mine if d["words"] >= 3]
        total = sum(d["words"] for d in said)
        q = RANKS[rank] * (.8 + .1 * min(1, total / 3000) + .2 * min(1, total / max(1, len(said)) / 25))
        for d in mine:
            d["score"] = worth(d, q)
        N += mine
        W.append(dict(w, rank=rank, notes=sum(explains(d) for d in mine), words=total, n_parts=len(w["parts"]), chapters=" ".join(tags.get(w["id"], {}).get("chapters", w.get("chapters", []))),
                      author=tags.get(w["id"], {}).get("by") or w["author"]))
        if a.verbose:
            print(f"{time.time() - t0:6.0f} s  {w['id']}  {len(mine):>6,} notes, {total:>7,} words  {w['title']}", flush=True)
    N.sort(key=lambda d: -d["score"])
    find_copies(N)
    bits = np.array([[0] + d["bits"] for d in N], np.uint64).reshape(-1, 13)
    keys = [k.astype(np.int64) for k in core.skeleton_keys(bits[:, 1], bits[:, 7])]
    feats = core.features(bits, np.zeros(len(N), np.uint8)) & 0xFFFFF
    name = f"notes-{datetime.datetime.now():%Y%m%d-%H%M%S}.sqlite"
    db = sqlite3.connect(os.path.join(DATA, name))
    db.execute("pragma journal_mode=off")
    db.execute("pragma synchronous=off")
    db.executescript(TABLES)
    db.executemany("insert into work values (?,?,?,?,?,?,?,?,?,?,?,?)", [(i, w["id"], w["kind"], w["title"], w["author"], w["url"], w["licence"], w["rank"], w["chapters"], w["n_parts"], w["notes"], w["words"]) for i, w in enumerate(W)])
    db.executemany("insert into part values (?,?,?,?,?,?,?)", [(i, p["work"], p["id"], p["title"], p["url"], p["author"], p["side"]) for i, p in enumerate(P)])
    db.executemany(f"insert into note values ({','.join('?' * 29)})", (
        (i, d["part"], d["fen"], d["line"], d["start"], d["ply"], d["main"], d["nth"], d.get("intro", False), d["move"], d["turn"], d["text"], d["words"], d["cues"], d["plan"], d["lang"], " ".join(x.replace(" ", ":") for x in d["arrows"]),
         " ".join(x.replace(" ", ":") for x in d["squares"]), d["next"], "\n".join(d["other"]), d["score"], int(feats[i]), *(int(k[i]) for k in keys), d["same"], d["copies"]) for i, d in enumerate(N)))
    db.executemany("insert or ignore into near values (?,?,?)", ((k, n, i) for i, d in enumerate(N) for n, k in enumerate(d["near"])))
    for i in range(5):
        db.execute(f"create index like{i} on note (k{i}, score desc) where words >= 8 and same is null")
    db.execute("analyze")
    db.commit()
    db.close()
    tmp = CURRENT + ".tmp"
    with open(tmp, "w") as f:
        f.write(name)
    os.replace(tmp, CURRENT)
    for old in os.listdir(DATA):         # those still open stay until next time
        if re.fullmatch(r"notes-[\d-]+\.sqlite", old) and old != name:
            try:
                os.remove(os.path.join(DATA, old))
            except OSError:
                pass
    print(f"{len(W)} works, {len(P):,} chapters, {len(N):,} notes: {sum(d['words'] > 0 for d in N):,} with words, {sum(explains(d) and d['same'] is None for d in N):,} real explanations, "
          f"{sum(d['same'] is not None for d in N):,} near-copies; {time.time() - t0:.0f} s")


# ================================================================ asking

class NoNotes(Exception):
    """Something the person asking should read, not a crash."""


def open_db():
    import sqlite3
    for tries in range(3):               # a new index may be taking over right now
        try:
            with open(CURRENT) as f:
                path = os.path.join(DATA, f.read().strip())
            if not os.path.exists(path):
                raise FileNotFoundError(path)
            db = sqlite3.connect(f"file:{path.replace(os.sep, '/')}?mode=ro&immutable=1", uri=True)
            db.row_factory = sqlite3.Row
            return db
        except FileNotFoundError:
            time.sleep(.2)
    raise NoNotes("There is no index of what people have written yet: run `studies.py index`.")


FIELDS = """note.*, part.title ptitle, part.url purl, part.author pauthor, part.side side, work.key wkey, work.kind kind, work.title wtitle, work.author wauthor, work.licence licence, work.rank rank
  from note join part on part.id = note.part join work on work.id = part.work"""
WHERE = {0: "here", 1: "move", 2: "later", 3: "later", 4: "later"}
NEAR = {0: 1.0, 1: 1.0, 2: .6, 3: .5, 4: .4}
CLOSE = [1.0, .95, .85, .65, .45]        # --like: how much each looser level of "the same pawns" counts


def card(r, where, **more):
    """One note as the JSON output gives it."""
    colour = lambda t: [x.replace(":", " ") for x in t.split()]
    who = r["pauthor"] or r["wauthor"]
    d = {"where": where, "text": r["text"], "words": r["words"], "who": who, "work": r["wtitle"], "chapter": r["ptitle"], "url": r["purl"] + (f"#{r['ply']}" if r["kind"] == "study" and r["main"] and r["ply"] and not r["start"] else ""),
         "kind": r["kind"], "move": r["move"], "line": r["line"], "fen": r["fen"], "arrows": colour(r["arrows"]), "squares": colour(r["squares"]), "next": r["next"], "other": r["other"].split("\n") if r["other"] else [],
         "main_line": bool(r["main"]), "explains": explains(r), "lang": r["lang"], "also_in": r["copies"], "score": r["score"]}
    if r["wauthor"] and r["wauthor"] != who:
        d["who_calls"] = r["wauthor"]
    for k, v in (("start", r["start"]), ("licence", r["licence"]), ("introduction", bool(r["intro"]))):
        if v:
            d[k] = v
    return dict(d, **more)


def choose(rows, limit):
    """The best, but not all from one person: each further note from the same source counts a bit less."""
    out, used, rows = [], {}, sorted(rows, key=lambda x: -x[0])
    while rows and len(out) < limit:
        i = max(range(min(len(rows), 200)), key=lambda i: rows[i][0] * .85 ** used.get(rows[i][1]["wkey"], 0))
        s, r, more = rows.pop(i)
        used[r["wkey"]] = used.get(r["wkey"], 0) + 1
        out.append((s, r, more))
    return out


def notes_on(position, limit=10):
    """What people say about a position (a position.Position or anything parse_position reads) -> {"fen", "line", "found", "people", "notes": [...], "arrows_only": [...]}.

    Each note has "where": "here" (a comment on this very position), "move" (on a move played from it), "later" (two to four
    half-moves on), or "earlier" (on the way here; only when there's little else)."""
    from position import Position, parse_position
    p = position if isinstance(position, Position) else parse_position(position)
    db = open_db()
    rows = db.execute(f"select near.dist dist, {FIELDS} join near on near.note = note.id where near.key = ? and note.same is null", (key(p.board),)).fetchall()
    said = [(r["score"] * NEAR[r["dist"]], r, {"where": WHERE[r["dist"]]}) for r in rows if r["words"] >= 3]
    direct = [x for x in said if x[2]["where"] in ("here", "move")]
    picked = choose(said, limit)
    if len(picked) < limit and p.moves:
        b, have = p.board.copy(), {r["id"] for _, r, _ in said}
        for back in range(1, min(6, len(p.moves)) + 1):
            b.pop()
            more = db.execute(f"select 0 dist, {FIELDS} join near on near.note = note.id where near.key = ? and near.dist = 0 and note.same is null and note.words >= 8", (key(b),)).fetchall()
            picked += choose([(r["score"] * (.5 - .05 * back), r, {"where": "earlier", "back": back}) for r in more if r["id"] not in have], limit - len(picked))
            if len(picked) >= limit:
                break
    drawn = [r for r in rows if not r["words"] and r["dist"] <= 1]
    return {"fen": p.board.fen(), "line": p.line(), "found": len(direct), "explained": sum(explains(r) for _, r, _ in direct), "people": len({r["pauthor"] or r["wauthor"] for _, r, _ in direct}),
            "later": len(said) - len(direct), "notes": [card(r, **m) for _, r, m in picked], "arrows_only": [card(r, WHERE[r["dist"]]) for r in sorted(drawn, key=lambda r: (r["dist"], r["nth"]))[:6]]}


def placed(fen):
    """The pieces of a FEN with their squares, pawns left out."""
    out, sq = set(), 0
    for c in fen.split(" ", 1)[0].replace("/", ""):
        if c.isdigit():
            sq += int(c)
        else:
            if c not in "pP":
                out.add((c, sq))
            sq += 1
    return out


def notes_like(position, limit=10):
    """The same for other positions with this pawn structure; each note says how alike it is. Nearly the same position (another move
    order, one piece elsewhere) counts most, then the same pawns with the pieces elsewhere, then looser structures."""
    import numpy as np
    import gamesdb as G
    import ingest_core as core
    from position import Position, parse_position
    p = position if isinstance(position, Position) else parse_position(position)
    db, best, own = open_db(), {}, key(p.board)
    mine = {r[0] for r in db.execute("select note from near where key = ? and dist <= 1", (own,))}
    levels = []
    for board, flipped in ((p.board, False), (G.flip(p.board), True)):
        keys = [int(np.asarray(k).astype(np.int64)[0]) for k in core.skeleton_keys([int(board.pieces(1, True))], [int(board.pieces(1, False))])]
        want = core.features(*core.board_arrays(board)) & np.uint32(0xFFFFF)
        here = placed(board.fen())
        for level, k in enumerate(keys):
            rows = db.execute(f"select {FIELDS} where note.k{level} = ? and note.words >= 8 and note.same is null order by note.score desc limit 400", (k,)).fetchall()
            for r in rows:
                if r["id"] in mine or r["id"] in best:
                    continue
                same = bool(G.alike(np.array([r["feat"]], np.uint32), want)[0])
                there = placed(r["fen"])
                moved = max(len(here - there), len(there - here))
                s = r["score"] * CLOSE[level] * (1 if same else .6) * (.85 if flipped else 1) * (1 + .12 * min(3, r["plan"])) * (1 if explains(r) else .5) * (1 + 1.5 * .7 ** moved)
                best[r["id"]] = (s, r, {"where": "like", "level": core.LEVELS[level], "alike": G.LEVEL_TEXT[level] + (f", {moved or 'no'} piece{'s' * (moved != 1)} elsewhere" if moved < 5 else "" if same else "; kings, queens or material differ"),
                                        "moved": moved, "colours_reversed": flipped})
            levels.append(len(best))
    picked = choose(list(best.values()), limit)
    return {"fen": p.board.fen(), "line": p.line(), "found": len(best), "people": len({r["pauthor"] or r["wauthor"] for _, r, _ in best.values()}), "notes": [card(r, **m) for _, r, m in picked]}


def notes_about(chapter="", words="", limit=10):
    """The best explanations filed under a chapter of the course, or that have all these words in them, whatever the position."""
    db, where, args = open_db(), [f"note.same is null and note.words >= {REAL}"], []
    if chapter:
        known = sorted({c for r in db.execute("select chapters from work") for c in r[0].split()})
        if chapter not in known:
            raise NoNotes(f"No study is filed under '{chapter}'. There are: {', '.join(known)}")
        where.append("' ' || work.chapters || ' ' like ?")
        args.append(f"% {chapter} %")
    for w in words.split():
        where.append("note.text like ?")
        args.append(f"%{w}%")
    rows = [r for r in db.execute(f"select {FIELDS} where {' and '.join(where)} order by note.score desc", args) if explains(r)]
    picked = choose([(r["score"] * (1 + .12 * min(3, r["plan"])), r, {"where": "about"}) for r in rows], limit)
    return {"chapter": chapter, "words": words, "found": len(rows), "people": len({r["pauthor"] or r["wauthor"] for r in rows}), "notes": [card(r, **m) for _, r, m in picked]}


# ---------------------------------------------------------------- printing

WIDTH = 150
HEADS = {"here": "ON THIS POSITION", "move": "ON THE MOVES FROM HERE", "later": "A LITTLE LATER IN THIS LINE", "earlier": "EARLIER ON THE WAY HERE", "like": "POSITIONS WITH THE SAME PAWNS", "about": "THE BEST"}


def fold(text, indent, width=WIDTH):
    import textwrap
    return "\n".join(textwrap.fill(t, width, initial_indent=" " * indent, subsequent_indent=" " * indent, break_long_words=False, break_on_hyphens=False) for t in text.split("\n"))


def by_colour(xs):
    d = {}
    for x in xs:
        a, c = x.split(" ")
        d.setdefault(c, []).append(a)
    return "; ".join(f"{c} {' '.join(v)}" for c, v in d.items())


def show_note(i, d, full):
    words = d["text"].split(" ")
    text = d["text"] if full or len(words) <= 130 else " ".join(words[:120]) + f" ... ({len(words) - 120} more words: --full)"
    at = {"here": f"after {d['move']}" if d["move"] else "", "move": f"on {d['move']}", "later": f"on {d['move']}", "earlier": f"after {d['move']}", "like": "", "about": ""}[d["where"]]
    who = d["who"] or "unknown"
    head = f"{i}. " + (f"[{at}] " if at else "") + f"{who}, \"{d['work']}\"" + (f": {d['chapter']}" if d["chapter"] and d["chapter"] != d["work"] else "") + (" (introduction)" if d.get("introduction") else "")
    print(fold(head, 0))
    print(f"   {d['url']}" + (f"   ({d['licence']})" if d.get("licence") else "") + (f"   also in {d['also_in']} other places" if d["also_in"] else ""))
    if d["where"] == "like":
        print(f"   {d['fen']}   {d['alike']}" + ("  [colours reversed]" if d["colours_reversed"] else ""))
        if d["line"] and not d.get("start"):
            print(fold(d["line"], 3))
    elif d["where"] == "about":
        print(f"   {d['fen']}")
        if d["line"] and not d.get("start"):
            print(fold(d["line"], 3))
    elif d["where"] == "later":
        print(fold("Line: " + d["line"], 3))
    print(fold(text, 6))
    if d["arrows"] or d["squares"]:
        print(fold("Arrows: " + (by_colour(d["arrows"]) or "none") + (f".  Squares: {by_colour(d['squares'])}" if d["squares"] else ""), 3))
    if d["next"] or d["other"]:
        print(fold("Goes on: " + (d["next"] or "-") + ("".join(f"  |  or {x}" for x in d["other"])), 3))


def cmd_notes(a):
    about = bool(a.chapter or a.words)
    if about == bool(a.position):
        raise NoNotes("Give a position, or --chapter and/or --words instead of one.")
    d = notes_about(a.chapter, a.words, a.limit) if about else (notes_like if a.like else notes_on)(a.position, a.limit)
    if a.json:
        return print(json.dumps(d, ensure_ascii=False, indent=1))
    if about:
        print(f"{d['found']} explanations by {d['people']} people" + (f", filed under {a.chapter}" if a.chapter else "") + (f", with the words: {a.words}" if a.words else "") + ":\n")
    else:
        turn = "White" if " w " in d["fen"] else "Black"
        print(fold((d["line"] or d["fen"]) + f"   {turn} to move.", 0))
    if about:
        pass
    elif a.like:
        print(f"{d['found']} comments by {d['people']} people on other positions with these pawns, or nearly; the best {len(d['notes'])}:\n")
    else:
        print(f"{d['found']} comments by {d['people']} people on this position and the moves from it ({d['explained']} real explanations), {d['later']} a little later.\n")
    last, i = None, 0
    for where in HEADS:
        for n in [n for n in d["notes"] if n["where"] == where]:
            i += 1
            if where != last:
                print(HEADS[where])
                last = where
            show_note(i, n, a.full)
            print()
    if len(d["notes"]) < a.limit and d.get("arrows_only"):
        print("ARROWS WITHOUT WORDS")
        for n in d["arrows_only"]:
            print(fold(f"[{'after' if n['where'] == 'here' else 'on'} {n['move'] or 'the start'}] {n['who']}: {by_colour(n['arrows'])}" + (f"; squares {by_colour(n['squares'])}" if n["squares"] else "") + f"   {n['url']}", 0))
        print()
    if not d["notes"]:
        print("Nobody here has written about it. " + ("Try fewer words." if about else "Try the position a move or two earlier." if a.like else "Try --like (the same pawn structure), or a position a move or two earlier."))
    else:
        print("People's own words, not checked: moves and verdicts may be wrong (ask try / ask line). Explain it in your own words and link the page you used.")


def cmd_report(a):
    """What's there, by chapter of the course, and how many of the player's positions somebody has explained."""
    import chess
    quietly()
    db = open_db()
    works = db.execute("select * from work order by notes desc").fetchall()
    kinds = {k: [w for w in works if w["kind"] == k] for k in ("study", "wikibook")}
    n = lambda q, *x: db.execute(q, x).fetchone()[0]
    print(f"{len(kinds['study'])} studies" + (f" and {sum(w['parts'] for w in kinds['wikibook'])} Wikibooks pages" if kinds["wikibook"] else "") + f"; {n('select count(*) from note where words >= 3 and same is null'):,} comments with words, "
          f"{sum(explains(r) for r in db.execute('select words, cues from note where same is null')):,} real explanations, {n('select count(*) from note where words = 0'):,} times arrows only")
    chapters = {}
    for w in works:
        for c in w["chapters"].split():
            chapters.setdefault(c, []).append(w)
    print("\nBy chapter (a study can serve several):")
    for c, ws in sorted(chapters.items(), key=lambda x: -sum(w["notes"] for w in x[1])):
        print(f"  {c:<28}{len(ws):>3} studies {sum(w['notes'] for w in ws):>6,} explanations   {', '.join(w['title'][:34] for w in ws[:3])}")
    good = {}
    for r in db.execute("select near.key, near.dist, note.words, note.cues from near join note on note.id = near.note where near.dist <= 1 and note.same is null and note.words >= ?", (REAL,)):
        if explains(r):
            good[r[0]] = good.get(r[0], 0) + 1
    like = [{r[0] for r in db.execute(f"select distinct k{i} from note where words >= ? and same is null and plan >= 1", (REAL,))} for i in range(4)]
    import numpy as np
    import ingest_core as core
    with open(os.path.join(os.path.dirname(DATA), "reach.json"), encoding="utf-8") as f:
        ps = json.load(f)["positions"]
    tot = sum(p["reach"] for p in ps)
    hit, near, bare = [], [], []
    for p in ps:
        b = chess.Board(p["fen"])
        ks = [int(np.asarray(k).astype(np.int64)[0]) for k in core.skeleton_keys([int(b.pieces(1, True))], [int(b.pieces(1, False))])]
        (hit if key(b) in good else near if any(ks[i] in like[i] for i in range(4)) else bare).append(p)
    share = lambda xs: f"{len(xs):,} ({100 * len(xs) / len(ps):.0f}%; {100 * sum(p['reach'] for p in xs) / tot:.0f}% by how often they come up)"
    print(f"\nOf the player's {len(ps):,} positions in reach.json:\n  {share(hit)} have a real explanation of that very position or a move from it\n  {share(near)} more have one about the same pawns (--like)\n  {share(bare)} have neither")
    if a.gaps:
        print("\nMost often met without an explanation of their own (* = nothing with the same pawns either):")
        for p in sorted(near + bare, key=lambda p: -p["reach"])[:a.gaps]:
            print(f"  {100 * p['reach']:5.2f}%  {'*' if p in bare else ' '} {re.sub(r'([.]) ', r'.', p['line'])}")


def register(sub):
    """Add `notes` to an argparse subparsers object; ask.py calls it as a.fn(a)."""
    text = "What people have written about a position, or (--like) about others with its pawn structure"
    p = sub.add_parser("notes", help=text, description=text)
    p.add_argument("position", nargs="?", default="", help='"1.e4 c5 2.Nf3 g6", "e2e4 c7c5", or a FEN')
    p.add_argument("--like", action="store_true", help="comments on other positions with the same pawn structure, colours reversed included")
    p.add_argument("--chapter", default="", metavar="ID", help="instead of a position: the best of the studies filed under this chapter of the course")
    p.add_argument("--words", default="", help='instead of a position: comments with all these words in them, such as "bad bishop trade"')
    p.add_argument("--limit", type=int, default=10, help="how many (10)")
    p.add_argument("--full", action="store_true", help="long comments in full")
    p.add_argument("--json", action="store_true", default=argparse.SUPPRESS, help="machine-readable output")

    def fn(a):
        a.json = getattr(a, "json", False)
        try:
            return cmd_notes(a)
        except NoNotes as e:
            print(json.dumps({"error": str(e)}) if a.json else e)
            return 1
    p.set_defaults(fn=fn)
    return p




# ================================================================ Wikibooks: Chess Opening Theory
# A page per position, its title the moves. Openly licensed. Its API allows small scripts: one request at a time, a plain name, fifty
# titles per request; here at least 5 seconds apart. Only pages on or beside the player's own roads are asked for.

WIKI = os.path.join(DATA, "wiki")
WIKI_API = "https://en.wikibooks.org/w/api.php?"
WIKI_ROOT = "Chess Opening Theory/"
WIKI_LICENCE = "CC BY-SA 4.0, Wikibooks contributors"


def wiki_get(**params):
    import gzip
    import urllib.error
    import urllib.parse
    import urllib.request
    path = os.path.join(WIKI, "requests.jsonl")
    log = read_jsonl(path)
    if log and log[-1]["status"] in (403, 429):
        raise SystemExit("Wikibooks refused the last request: stopped (data/studies/wiki/requests.jsonl)")
    time.sleep(max(0, (log[-1]["t"] if log else 0) + GAP - now()))
    url = WIKI_API + urllib.parse.urlencode({"format": "json", "formatversion": "2", "maxlag": "5", **params})
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": AGENT, "Accept-Encoding": "gzip"}), timeout=90) as r:
            raw, status = r.read(), r.status
            raw = gzip.decompress(raw) if r.headers.get("Content-Encoding") == "gzip" else raw
    except urllib.error.HTTPError as e:
        raw, status = b"{}", e.code
    add_jsonl(path, {"t": now(), "url": url[:200], "status": status, "bytes": len(raw)})
    if status != 200:
        raise SystemExit(f"Wikibooks answered {status}: stopping this run")
    return json.loads(raw)


def wiki_board(title):
    """The position a page is about, or None; 'Chess Opening Theory/1. e4/1...c5' -> board."""
    import chess
    from position import PositionError, parse_move
    b = chess.Board()
    for t in title[len(WIKI_ROOT):].split("/"):
        t = re.sub(r"^\d+\s*\.+\s*", "", t.strip())
        if not t:
            return None
        try:
            b.push(parse_move(b, t))
        except PositionError:
            return None
    return b


def roads():
    """The keys of every position on the way to one in reach.json."""
    import chess
    out = {key(chess.Board())}
    with open(os.path.join(os.path.dirname(DATA), "reach.json"), encoding="utf-8") as f:
        for p in json.load(f)["positions"]:
            b = chess.Board()
            for m in p["path"]:
                b.push_uci(m)
                out.add(key(b))
    return out


def wiki_text(t):
    """Wikitext as plain lines, headings kept as '== ... =='."""
    t = re.sub(r"(?s)<!--.*?-->|<ref[^>/]*>.*?</ref>|<ref[^>]*/>|<gallery.*?</gallery>|<math.*?</math>", "", t)
    t = re.sub(r"\{\{\s*Chess/not\s*\|\s*([^|{}]*?)\s*(?:\|[^{}]*)?\}\}", lambda m: {"only": " (the only move)", "!": "!", "?": "?", "!!": "!!", "??": "??", "!?": "!?", "?!": "?!"}.get(m[1], ""), t)
    while re.search(r"\{\{[^{}]*\}\}", t):
        t = re.sub(r"\{\{[^{}]*\}\}", "", t)
    t = re.sub(r"(?s)\{\|.*?\|\}", "", t)
    t = re.sub(r"\[\[(?:File|Image|Category):[^\[\]]*(?:\[\[[^\]]*\]\][^\[\]]*)*\]\]", "", t, flags=re.I)
    t = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]", r"\1", t)
    t = re.sub(r"\[https?://\S+\s*([^\]]*)\]", r"\1", t)
    t = re.sub(r"<br\s*/?>", " ", t)
    t = re.sub(r"</?[a-zA-Z][^>]*>", "", t)
    return re.sub(r"'{2,}", "", t)


LEAD = re.compile(r"^(\d+)\s*(\.{1,3}|…)\s*(.*)$", re.S)
SKIP = re.compile(r"^(references?|see also|external links?|further reading|theory tables?|all possible .*moves|statistics|move tables?|notes|bibliography)\b", re.I)


def wiki_moves(board, text):
    """The moves a paragraph opens with, if they can be played from this position -> list of moves."""
    from position import PositionError, clean, parse_move
    m = LEAD.match(clean(text))
    if not m or int(m[1]) != board.fullmove_number or (len(m[2]) == 3) == board.turn:
        return []
    b, out = board.copy(stack=False), []
    for t in re.sub(r"\d+\s*\.+\s*", " ", m[3]).split():
        t = t.strip(",;:()")
        if not MOVE.match(t):
            break
        try:
            out.append(parse_move(b, t.rstrip(".")))
        except PositionError:
            break
        b.push(out[-1])
    return out


def read_wikibook():
    """The pages fetched so far, as one work with a part per page."""
    import urllib.parse
    from position import line_san
    import chess
    store = os.path.join(WIKI, "pages.json")
    if not os.path.exists(store):
        return None
    with open(store, encoding="utf-8") as f:
        pages = json.load(f)
    work = {"id": "wikibooks", "kind": "wikibook", "title": "Chess Opening Theory", "author": "Wikibooks", "licence": WIKI_LICENCE, "url": "https://en.wikibooks.org/wiki/Chess_Opening_Theory", "chapters": [], "parts": []}
    for title, page in sorted(pages.items()):
        board = wiki_board(title)
        if board is None:
            continue
        at, extra, skip, notes = board, [], False, {}
        for line in wiki_text(page["text"]).split("\n"):
            line = line.strip()
            head = re.match(r"^(=+)\s*(.*?)\s*=+$", line)
            if head:
                skip = bool(SKIP.match(head[2]))
                extra = wiki_moves(board, head[2])[:1]
                continue
            line = re.sub(r"^[*#:;]+\s*", "", line)
            if skip or len(line.split()) < 5 or line.startswith(("|", "!", "{", "}")):
                continue
            base = board.copy()
            for m in extra:
                base.push(m)
            moves = wiki_moves(base, line) or ([] if extra else wiki_moves(board, line))
            if moves:
                base.push(moves[0])
            b = notes.setdefault(base.fen(), {"board": base, "text": [], "next": []})
            b["text"].append(line)
            if len(moves) > len(b["next"]) + 1:
                b["next"] = moves[1:9]
        part = {"id": title[len(WIKI_ROOT):], "title": title[len(WIKI_ROOT):].replace("/", " ").replace("...", "... "), "url": "https://en.wikibooks.org/wiki/" + urllib.parse.quote(title.replace(" ", "_"), safe="/"), "author": "Wikibooks", "side": "", "notes": []}
        name = re.search(r"\{\{\s*Chess Opening Theory/Position\s*\|\s*([^|{}]*?)\s*(?:\||\}\})", page["text"])
        part["title"] = (name[1].split("=")[-1].strip() if name else "") or line_san(chess.Board(), board.move_stack)
        for n in notes.values():
            b = n["board"]
            back, near = b.copy(), [key(b)]
            while back.move_stack and len(near) < 5:
                back.pop()
                near.append(key(back))
            text, chunk = [], ""
            for t in n["text"]:              # long pages: pieces of up to some 170 words
                if chunk and len((chunk + t).split()) > 170:
                    text.append(chunk)
                    chunk = ""
                chunk = (chunk + "\n" + t).strip()
            last = b.copy()
            last.pop()
            for t in text + [chunk]:
                part["notes"].append({"text": tidy(t), "arrows": [], "squares": [], "fen": b.fen(), "near": near, "ply": b.ply(), "main": True, "nth": 0, "move": line_san(last, [b.peek()]), "line": line_san(chess.Board(), b.move_stack), "start": "",
                                      "bits": [b.pieces_mask(t, c) for c in (True, False) for t in range(1, 7)], "turn": b.turn, "next": line_san(b, n["next"]) if n["next"] else "", "other": []})
        if part["notes"]:
            work["parts"].append(part)
    return work


def cmd_wikibooks(a):
    os.makedirs(WIKI, exist_ok=True)
    titles, store = os.path.join(WIKI, "titles.json"), os.path.join(WIKI, "pages.json")
    if not os.path.exists(titles):
        found = []
        for first in ("1. e4/1...c5", "1. d4/1...d5", "1. c4", "1. Nf3", "1. g3", "1. b3", "1. f4", "1. b4", "1. e3", "1. Nc3", "1. d3", "1. c3"):
            more = {}
            while True:
                d = wiki_get(action="query", list="allpages", apprefix=WIKI_ROOT + first, aplimit="500", apfilterredir="nonredirects", **more)
                found += [p["title"] for p in d["query"]["allpages"]]
                more = d.get("continue")
                if not more:
                    break
        with open(titles, "w", encoding="utf-8") as f:
            json.dump(sorted(set(found)), f)
    known, chosen = roads(), []
    with open(titles, encoding="utf-8") as f:
        for t in json.load(f):
            b = wiki_board(t)
            if b is not None and b.move_stack:
                here = key(b)
                b.pop()
                if here in known or key(b) in known:
                    chosen.append(t)
    pages = {}
    if os.path.exists(store):
        with open(store, encoding="utf-8") as f:
            pages = json.load(f)
    todo = [t for t in chosen if t not in pages]
    print(f"{len(chosen)} pages are on or beside the player's roads; {len(todo)} still to get")
    for i in range(0, len(todo), 50):
        d = wiki_get(action="query", prop="revisions", rvprop="content|ids", rvslots="main", titles="|".join(todo[i:i + 50]))
        for p in d["query"]["pages"]:
            if "revisions" in p:
                r = p["revisions"][0]
                pages[p["title"]] = {"rev": r["revid"], "text": r["slots"]["main"]["content"]}
        with open(store + ".tmp", "w", encoding="utf-8") as f:
            json.dump(pages, f, ensure_ascii=False)
        os.replace(store + ".tmp", store)
    print(f"{len(pages)} pages here")


def main():
    for s in (sys.stdout, sys.stderr):
        s.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("fetch", help="get the studies on the list, by the rules at the top of that part")
    p.add_argument("--limit", type=int, default=MOST, help="at most this many now")
    p.set_defaults(fn=cmd_fetch)
    p = sub.add_parser("wikibooks", help="get the pages of Wikibooks' Chess Opening Theory on the player's roads")
    p.set_defaults(fn=cmd_wikibooks)
    p = sub.add_parser("index", help="read everything fetched so far and build the index anew")
    p.add_argument("--verbose", action="store_true")
    p.set_defaults(fn=cmd_index)
    p = sub.add_parser("report", help="what's there by chapter, and how many of the player's positions somebody has explained")
    p.add_argument("--gaps", type=int, default=0, metavar="N", help="list the N most frequent positions nobody explains")
    p.set_defaults(fn=cmd_report)
    register(sub)
    a = ap.parse_args()
    from position import PositionError
    try:
        sys.exit(a.fn(a) or 0)
    except PositionError as e:
        print(f"Error: {e}", file=sys.stderr)
        sys.exit(2)


if __name__ == "__main__":
    main()
