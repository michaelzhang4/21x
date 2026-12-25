// The puzzles: reading a set, or the list of the sets, into objects the screens can trust (the format is in
// puzzles/SCHEMA.md), and the Solver, one try at one puzzle. Any field can be missing or odd: a puzzle that makes no sense
// is left out, and the rest goes on without it. No DOM here, so the tests can run it in Node.
//
// Reading only looks at the form. Whether the moves can be played is worked out when a puzzle is wanted (`sound`): for all
// the sets together that takes seconds on a phone, and nearly all of it would be for nothing.
import { BLACK, CAPTURE, CASTLE, DOUBLE_PUSH, EN_PASSANT, KING, PAWN, PROMOTION, moveToUci, parseSquare } from "../../js/rules.js";
import { buildLine, position } from "../../coach/app/chess.js";
import { isNumber, safeUrl } from "../../coach/app/text.js";
import { isId, unpackIds } from "./pack.js";

export const KINDS = ["tactics", "moves", "drill"];
/** The group of the sets the player made. */
export const YOURS = { id: "yours", title: "Your own sets", blurb: "Sets you made or added." };

// Themes that say how long a puzzle is, where in the game it's from or how much it wins, but not what it's about.
const NOT_IDEAS = new Set(["oneMove", "short", "long", "veryLong", "opening", "middlegame", "endgame", "equality", "advantage", "crushing",
  "master", "masterVsMaster", "superGM"]);
/** Whether a theme (Lichess's names) says what a puzzle is about: a fork, a pin. */
export const isIdea = (theme) => !NOT_IDEAS.has(theme);

const FEN = /^[1-8pnbrqkPNBRQK/]{15,90} [wb] (-|[KQkq]{1,4}) (-|[a-h][36])( \d{1,4} \d{1,4})?$/;
const UCI = /^[a-h][1-8][a-h][1-8][nbrq]?$/;
const LONGEST = 600; // moves in a line

const object = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : null);
const list = (x) => (Array.isArray(x) ? x : []);
const text = (x, most = 4000) => (typeof x === "string" ? x.trim().slice(0, most) : "");
const address = (x) => { const url = text(x); return url && safeUrl(url) ? url : ""; }; // a web page's: a set can be from somebody else
const whole = (x) => Number.isInteger(x) && x >= 0;
const moveList = (x) => [...new Set(typeof x === "string" ? x.split(/\s+/) : list(x))].filter((m) => typeof m === "string" && UCI.test(m));
const titled = (id) => { const s = String(id).replace(/[-_]+/g, " ").trim(); return s.charAt(0).toUpperCase() + s.slice(1); };
const sideOf = (x) => (x === "w" || x === "b" ? x : "");

// ---------- Reading ----------

/** A puzzle as it's read: its fields (see readPuzzle), and its position and moves, played out when they're first asked for. */
class Puzzle {
  #start; #line;
  constructor(fields) { Object.assign(this, fields); }
  /** Where it starts: a Position. */
  get start() { return (this.#start ??= position(this.fen)); }
  /** The moves of both sides, as buildLine in coach/app/chess.js gives them: as far as they're legal. */
  get line() { return (this.#line ??= buildLine(this.start, this.moves.map((uci) => ({ uci })))); }
  /** Whether it can be put on the board: the position is one, and every move can be played. */
  get sound() { return !!this.start && this.line.length === this.moves.length; }
}

/**
 * A puzzle: { id, fen, moves ([UCI]), setup (how many of them are played for you), side ("w" or "b": yours), mine (how many of the
 * moves are yours), ask (how many you have to find), also, fine ([UCI]), rating, miss (or null), themes, from, url, lesson ({ id, key,
 * part } or null), prompt, why, reasons ({ UCI: words }) }, with start, line and sound (see above); or null if it isn't one.
 */
export function readPuzzle(raw) {
  const p = object(raw);
  if (!p || !isId(p.id) || typeof p.fen !== "string" || !FEN.test(p.fen.trim())) return null;
  const moves = typeof p.moves === "string" ? p.moves.trim().split(/\s+/) : list(p.moves), setup = p.setup ?? 0;
  if (!moves.length || moves.length > LONGEST || !moves.every((m) => typeof m === "string" && UCI.test(m)) || !whole(setup) || setup >= moves.length) return null;
  const fen = p.fen.trim(), white = (fen.split(" ")[1] === "w") === (setup % 2 === 0), mine = Math.ceil((moves.length - setup) / 2);
  const also = moveList(p.also).filter((m) => m !== moves[setup]), lesson = object(p.lesson), lichess = lichessName(p.id);
  return new Puzzle({
    id: p.id, fen, moves, setup, side: white ? "w" : "b", mine,
    ask: whole(p.ask) && p.ask >= 1 ? Math.min(p.ask, mine) : mine,
    also, fine: moveList(p.fine).filter((m) => m !== moves[setup] && !also.includes(m)),
    rating: isNumber(p.rating) && p.rating > 0 ? Math.round(p.rating) : null,
    miss: isNumber(p.miss) && p.miss >= 0 && p.miss <= 1 ? p.miss : null,
    themes: [...new Set(list(p.themes).filter((t) => typeof t === "string" && /^\w{1,60}$/.test(t)))].slice(0, 40),
    from: text(p.from) || lichess.from, url: address(p.url) || lichess.url,
    lesson: lesson && text(lesson.id) ? { id: text(lesson.id), key: text(lesson.key), part: ["ask", "practice", "slip"].includes(lesson.part) ? lesson.part : "ask" } : null,
    prompt: text(p.prompt), why: text(p.why),
    reasons: Object.fromEntries(Object.entries(object(p.reasons) || {}).filter(([m, words]) => UCI.test(m) && typeof words === "string").map(([m, words]) => [m, text(words)])),
  });
}

/** Where a puzzle of Lichess's comes from: its id says it. */
function lichessName(id) {
  const [, name] = /^lichess_(\w+)$/.exec(id) || [];
  return name ? { from: `Lichess puzzle ${name}`, url: `https://lichess.org/training/${name}` } : { from: "", url: "" };
}

/** A puzzle as it stands in a file (see SCHEMA.md), with nothing in it that goes without saying. */
export function plainPuzzle(p) {
  const lichess = lichessName(p.id), out = { id: p.id, fen: p.fen, moves: p.moves.join(" ") };
  if (p.setup) out.setup = p.setup;
  if (p.ask < p.mine) out.ask = p.ask;
  for (const key of ["also", "fine", "themes"]) if (p[key].length) out[key] = [...p[key]];
  for (const key of ["rating", "miss", "lesson"]) if (p[key] !== null) out[key] = p[key];
  for (const key of ["from", "url", "prompt", "why"]) if (p[key] && p[key] !== lichess[key]) out[key] = p[key];
  if (Object.keys(p.reasons).length) out.reasons = { ...p.reasons };
  return out;
}

/** What a set and its entry in the list have in common. */
function readHead(s, own) {
  const source = object(s.source);
  return {
    id: s.id, title: text(s.title, 200) || titled(s.id), blurb: text(s.blurb), group: own ? YOURS.id : text(s.group) || "other",
    kind: KINDS.includes(s.kind) ? s.kind : "tactics", order: isNumber(s.order) ? s.order : 0, side: sideOf(s.side), chapter: text(s.chapter),
    source: source && text(source.name) ? { name: text(source.name), url: address(source.url), licence: text(source.licence) } : null, own,
  };
}

/** A set with its puzzles, and `dropped`: how many of them couldn't be read. Null if there's nothing in it. own: the player made it. */
export function readSet(raw, { own = false } = {}) {
  const s = object(raw);
  if (!s || !isId(s.id)) return null;
  const all = list(s.puzzles), byId = new Map();
  for (const p of all.map(readPuzzle)) if (p && !byId.has(p.id)) byId.set(p.id, p);
  return byId.size ? { ...readHead(s, own), puzzles: [...byId.values()], dropped: all.length - byId.size } : null;
}

/** A set as it stands in the list: what's at its top, and { count, rating ([lowest, middle, highest] or null), themes ([[name, how many]]), ids (or null) }. */
export function infoOf(set) {
  const { puzzles, dropped, ...head } = set, themes = new Map();
  const ratings = puzzles.map((p) => p.rating).filter((r) => r !== null).sort((a, b) => a - b);
  for (const t of puzzles.flatMap((p) => p.themes)) if (isIdea(t)) themes.set(t, (themes.get(t) || 0) + 1);
  return {
    ...head, count: puzzles.length, rating: ratings.length ? [ratings[0], ratings[ratings.length >> 1], ratings[ratings.length - 1]] : null,
    themes: [...themes].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 8), ids: puzzles.map((p) => p.id),
  };
}

/** The list of the sets (index.json): { built, groups: [{ id, title, blurb }], sets: [see infoOf] }. */
export function readIndex(raw) {
  const seen = new Set(), i = object(raw) || {};
  const sets = list(i.sets).map(object).filter((s) => s && isId(s.id) && !seen.has(s.id) && seen.add(s.id)).map((s) => {
    const ids = s.ids === undefined ? null : unpackIds(s.ids), rating = list(s.rating);
    return {
      ...readHead(s, false), count: ids && ids.length ? ids.length : whole(s.count) ? s.count : 0,
      rating: rating.length === 3 && rating.every(isNumber) ? rating : null,
      themes: list(s.themes).filter((t) => Array.isArray(t) && typeof t[0] === "string" && whole(t[1])).map(([name, n]) => [name, n]), ids: ids && ids.length ? ids : null,
    };
  }).filter((s) => s.count);
  const groups = list(i.groups).map(object).filter((g) => g && text(g.id) && g.id !== YOURS.id).map((g) => ({ id: text(g.id), title: text(g.title) || titled(g.id), blurb: text(g.blurb) }));
  for (const { group } of sets) if (!groups.some((g) => g.id === group)) groups.push({ id: group, title: titled(group), blurb: "" });
  return { built: text(i.built), groups: groups.filter((g) => sets.some((s) => s.group === g.id)), sets };
}

// ---------- What's on the board ----------

const placeOf = (puzzle, pos, last, path) => ({ pos, last, path, base: puzzle.fen, home: puzzle.setup });

/** A puzzle as a still picture, for the stage: the position where it's your move, with the last of the set-up moves marked. */
export function stillOf(puzzle) {
  const { line, setup } = puzzle, x = setup ? line[setup - 1] : null;
  return { id: `still:${puzzle.id}`, side: puzzle.side, place: placeOf(puzzle, x ? x.pos : puzzle.start, x ? x.move : null, puzzle.moves.slice(0, setup)), line: [] };
}

// ---------- Drills ----------
// The lines of a repertoire part ways all the time, and nobody can know which of them is meant. So what another line of the
// same set plays in a position isn't wrong there: it's the repertoire too.

/** The move a UCI names, without asking whether it's legal: to go through thousands of moves that are in no time. */
function moveOf(board, uci) {
  const from = parseSquare(uci.slice(0, 2)), to = parseSquare(uci.slice(2, 4)), piece = board[from], type = piece & 7, captured = board[to];
  const promotion = uci.length > 4 ? " pnbrqk".indexOf(uci[4]) : 0;
  let flags = captured ? CAPTURE : 0;
  if (type === PAWN && !captured && (from & 7) !== (to & 7)) flags = CAPTURE | EN_PASSANT;
  else if (type === PAWN && Math.abs(from - to) === 16) flags = DOUBLE_PUSH;
  else if (type === KING && Math.abs(from - to) === 2) flags = CASTLE;
  return { from, to, piece, captured, promotion, flags: promotion ? flags | PROMOTION : flags };
}

const placement = (pos) => String.fromCharCode(...pos.board) + pos.turn;
const books = new WeakMap();

/** The moves a drill's lines have for you, by position. */
function bookOf(set) {
  if (!books.has(set)) {
    const book = new Map();
    for (const { start, moves, setup } of set.puzzles) {
      let pos = start;
      moves.forEach((uci, i) => {
        if (!pos) return;
        if (i >= setup && (i - setup) % 2 === 0) {
          const key = placement(pos);
          if (!book.has(key)) book.set(key, new Set());
          book.get(key).add(uci);
        }
        pos = pos.play(moveOf(pos.board, uci));
      });
    }
    books.set(set, book);
  }
  return books.get(set);
}

// ---------- Solving ----------

const isMate = (pos) => pos.inCheck() && !pos.legalMoves().length;

/** One try at one puzzle: who's to move, what a move of yours is worth, their replies, hints, the solution, and how it went. */
export class Solver {
  #clock; #before = 0; #since = null; #paused = false; #step = 0;

  /**
   * set: the set it's solved in (for the drills: see above). once: only the first move counts, right or wrong (the level check).
   * kept: how far it was when the page was dropped (see toJSON). clock: the time in milliseconds.
   */
  constructor(puzzle, { set = null, once = false, kept = null, clock = () => performance.now() } = {}) {
    this.puzzle = puzzle;
    this.side = puzzle.side;
    this.once = once;
    this.asked = once ? 1 : puzzle.ask;
    this.played = [];       // the moves on the board
    this.found = 0;         // how many of them you found
    this.wrong = this.hints = this.fines = 0;
    this.tried = [];        // the wrong moves, each once
    this.shown = false;     // they asked for the solution
    this.looked = false;    // they had the analysis open before it was solved
    this.over = this.solved = false;
    this.strayed = false;   // it was solved by a move that isn't the line's own
    this.msFirst = null;    // how long the first move took (one that counts)
    this.drill = set && set.kind === "drill" ? set : null;
    this.#clock = clock;
    if (kept) this.#take(kept);
    this.#run();
  }

  get ply() { return this.played.length; }
  get pos() { return this.ply ? this.played[this.ply - 1].pos : this.puzzle.start; }

  /** What comes next: "setup" (moves played for you), "you", "reply" (they answer), or "over". */
  get turn() {
    const n = this.ply - this.puzzle.setup;
    return this.over ? "over" : n < 0 ? "setup" : n % 2 ? "reply" : "you";
  }

  /** How it went, or how it would be if it were over now. Only "right" is right first time. */
  get how() { return this.shown ? "shown" : this.wrong ? "wrong" : this.hints ? "hint" : this.looked ? "looked" : "right"; }

  /** Play the next set-up move, or their reply: the move, or null when it isn't theirs. */
  advance() {
    if (this.turn !== "setup" && this.turn !== "reply") return null;
    const x = this.puzzle.line[this.ply];
    this.played.push(x);
    this.#run();
    return x;
  }

  /** What a move of yours would be: { verdict ("right", "also", "fine", "wrong", or null if it can't be played now), move (as in a line) }. */
  judge(uci) {
    const legal = this.turn === "you" ? this.pos.moveFromUci(uci) : null;
    if (!legal) return { verdict: null, move: null };
    const [move] = buildLine(this.pos, [{ uci: moveToUci(legal) }]), { puzzle } = this, first = !this.found;
    let verdict = "wrong";
    if (move.uci === puzzle.moves[this.ply] || isMate(move.pos)) verdict = "right";
    else if (first && puzzle.also.includes(move.uci)) verdict = "also";
    else if ((first && puzzle.fine.includes(move.uci)) || (this.drill && (bookOf(this.drill).get(placement(this.pos)) || new Set()).has(move.uci))) verdict = "fine";
    return { verdict, move };
  }

  /** Your move. A right one is on the board then; any other isn't, and you can try again. */
  play(uci) {
    const { verdict, move } = this.judge(uci);
    if (!verdict) return { verdict, move };
    if (verdict === "fine") { this.fines++; return { verdict, move }; }
    this.msFirst ??= this.ms;
    if (verdict === "wrong") {
      this.wrong++;
      if (!this.tried.includes(move.uci)) this.tried.push(move.uci);
      if (this.once) this.#end(false);
      return { verdict, move };
    }
    const own = move.uci === this.puzzle.moves[this.ply];
    this.strayed = !own;
    this.played.push(own ? this.puzzle.line[this.ply] : move);
    this.found++;
    this.#step = 0;
    if (!own || this.found >= this.asked || isMate(move.pos)) this.#end(true);
    return { verdict, move };
  }

  /** What has been given away of the move to find: { step, from, to } (squares; to is null at the first step), or null. */
  get hinted() {
    if (!this.#step || this.turn !== "you") return null;
    const { from, to } = this.puzzle.line[this.ply].move;
    return { step: this.#step, from, to: this.#step > 1 ? to : null };
  }

  /** A hint: the piece first, then its square. */
  hint() {
    if (this.turn !== "you") return null;
    if (this.#step < 2) { this.#step++; this.hints++; }
    return this.hinted;
  }

  /** Give up: the solution. */
  show() {
    if (this.over) return;
    this.shown = true;
    this.#end(false);
  }

  /** They've seen what Stockfish thinks. */
  look() { if (!this.over) this.looked = true; }

  /** What the line has after the moves on the board. */
  get rest() { return this.strayed ? [] : this.puzzle.line.slice(this.ply); }
  /** Where the way that solved it leaves the line (the ply), or null if it doesn't. */
  get fork() { return this.strayed ? this.ply - 1 : null; }

  /** For the stage: the moves played so far. */
  scene() { return this.#scene(this.played.slice()); }
  /** For the stage: the puzzle's whole line. */
  solution() { return this.#scene(this.puzzle.line); }
  #scene(line) {
    const { puzzle } = this;
    return { id: `puzzle:${puzzle.id}`, side: this.side, place: placeOf(puzzle, puzzle.start, null, []), line, first: puzzle.setup };
  }

  result() {
    const { how, ms } = this;
    return { id: this.puzzle.id, how, right: how === "right", ms, msFirst: this.msFirst ?? ms, wrong: this.wrong, hints: this.hints };
  }

  #end(solved) {
    this.over = true;
    this.solved = solved;
    this.#halt();
  }

  // The time runs from your first turn to the end, and stands still while the page is hidden.
  get ms() { return Math.max(0, Math.round(this.#before + (this.#since === null ? 0 : this.#clock() - this.#since))); }
  #run() { if (this.#since === null && !this.#paused && !this.over && this.turn !== "setup") this.#since = this.#clock(); }
  #halt() { if (this.#since !== null) { this.#before += this.#clock() - this.#since; this.#since = null; } }
  pause() { this.#paused = true; this.#halt(); }
  resume() { this.#paused = false; this.#run(); }

  /** What to store, so that a page that's dropped goes on from here. */
  toJSON() {
    const { strayed, ply, wrong, hints, fines, tried, shown, looked, over, solved, ms, msFirst } = this;
    return { id: this.puzzle.id, ply: strayed ? ply - 1 : ply, other: strayed ? this.played[ply - 1].uci : "", step: this.#step, wrong, hints, fines, tried, shown, looked, over, solved, ms, msFirst };
  }

  #take(raw) {
    const k = object(raw), { puzzle } = this, { line, setup } = puzzle;
    if (!k || k.id !== puzzle.id) return;
    const n = (x) => (whole(x) ? x : 0), ply = Math.min(n(k.ply), line.length);
    this.played = line.slice(0, ply);
    const [other] = k.other && ply >= setup && (ply - setup) % 2 === 0 ? buildLine(this.pos, [{ uci: String(k.other) }]) : [];
    if (other) { this.played.push(other); this.strayed = true; }
    this.found = Math.ceil(Math.max(0, this.ply - setup) / 2);
    Object.assign(this, { wrong: n(k.wrong), hints: n(k.hints), fines: n(k.fines), tried: moveList(k.tried), shown: k.shown === true, looked: k.looked === true });
    this.#step = Math.min(2, n(k.step));
    this.#before = isNumber(k.ms) && k.ms > 0 ? k.ms : 0;
    this.msFirst = isNumber(k.msFirst) && k.msFirst >= 0 ? k.msFirst : null;
    // Over if it was, or if by now it has to be (what's stored can be odd).
    this.solved = !this.shown && !(this.once && this.wrong) && (this.strayed || this.found >= this.asked);
    this.over = this.solved || this.shown || (this.once && this.wrong > 0);
  }
}
