// One puzzle on the board, and the few words beside it. The moves that aren't theirs slide in by themselves; a right move is
// answered, a wrong one goes back and may be followed by the reason it's wrong: the lesson's, or what the best answer to it
// does (coach/app/why.js, after a short look by Stockfish). What the right move is, nobody says until it's over. Then: how it
// went, the line to step through, and for a lesson's puzzle why it works.
//
// The rules of solving are in puzzle.js (Solver), the session around it in solve.js.
import { moveToUci, squareName } from "../../js/rules.js";
import { buildLine, lineText, moveFromSan, moveName } from "../../coach/app/chess.js";
import { onItsOwn, questionsOf } from "../../coach/app/course.js";
import { lineCp } from "../../coach/app/engine.js";
import { judgeMove } from "../../coach/app/grade.js";
import { youAre } from "../../coach/app/lesson.js";
import { sound } from "../../coach/app/sound.js";
import { esc, link, paragraphs, rich } from "../../coach/app/text.js";
import { outcome, why } from "../../coach/app/why.js";
import { clock, howLong, ideasOf, inNumbers, nth, themeName } from "./words.js";

/** How long a move that isn't it stays on the board before it goes back, and how long the other side takes to answer. */
const BACK = 700, ANSWER = 450, HURRY = 160;
const LONG = 150; // letters: a question longer than this is set a little smaller on a phone
const wait = (ms) => new Promise((go) => setTimeout(go, ms));
const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const say = (x) => `<b class="san">${esc(moveName(x.before, x.san))}</b>`;

/** The lesson's question a puzzle was made from, as it's asked on its own; null if there's none, or it can't be had now. */
export async function questionOf(app, puzzle) {
  if (!puzzle.lesson) return null;
  const { lesson } = await app.course.lesson(puzzle.lesson.id).catch(() => ({ lesson: null }));
  const q = lesson && questionsOf(lesson).find((x) => x.key === puzzle.lesson.key);
  return q ? onItsOwn(q) : null;
}

export class Solving {
  /**
   * solver: the try (puzzle.js); set: where the puzzle's from; q: the lesson's question it was made from, or null.
   * where: HTML beside whose move it is; timed: show the clock; skip: whether it can be left out; nextLabel.
   * onChange(): something was counted that should be kept; onOver(): it's over → HTML the session has to add; onNext(), onSkip().
   */
  constructor(app, { solver, set = null, q = null, where = "", timed = false, skip = false, nextLabel = "Next", onChange = () => {}, onOver = () => "", onNext, onSkip }) {
    Object.assign(this, { app, solver, set, q, where, timed, skip, nextLabel, onChange, onOver, onNext, onSkip });
    this.puzzle = solver.puzzle;
    this.name = `puzzle:${this.puzzle.id}`; // (what it's called in app.looked)
    this.them = solver.side === "b" ? "White" : "Black";
    this.said = "";      // what was said about the last move
    this.tone = "";
    this.hints = [];     // the hints given for this move, in words
    this.shows = !!solver.hinted; // and whether the board shows what they gave away (the words come first)
    this.ideas = [...(this.asks ? q.hints || [] : []).map(rich), ...this.themeHint()]; // hints in words, to begin with
    this.added = "";     // what the session has to say at the end
    this.round = 0;      // changes whenever something happens, so that what was waiting knows it's too late
    this.typed = false;  // the last move was typed
    this.finished = false;
    this.through = false; // they've gone on: the next one may take a moment to come, and nothing they press is meant for it
  }

  get stage() { return this.app.stage; }
  get panel() { return this.app.panel; }
  /** Whether the puzzle is the lesson's question itself (and not something that comes of a wrong answer to it). */
  get asks() { return !!this.q && this.puzzle.lesson.part !== "slip"; }
  part(name) { return this.panel.querySelector(`[data-part="${name}"]`); }

  /** Draw it, from the start or as it was left. */
  show({ slide = true } = {}) {
    const { app, solver } = this;
    document.body.dataset.phase = "puzzle";
    if (!solver.over && app.looked.has(this.name)) { solver.look(); this.onChange(); }
    this.panel.innerHTML = `<section class="puzzle">
      <div class="kicker">${youAre(solver.side)}<span>${this.where}</span>${this.timed ? `<span class="clock" role="timer" aria-label="Your time"></span>` : ""}</div>
      <div class="puzzle-head"><div data-part="said" aria-live="polite"></div><div data-part="next"></div></div>
      <div data-part="rest"></div>
      <p class="sr-only" data-part="position"></p></section>`;
    this.draw();
    this.board({ slide });
    solver.resume();
    this.tick();
    clearInterval(this.ticking);
    if (this.timed) this.ticking = setInterval(() => this.tick(), 1000);
    if (solver.over) this.over(); else this.theirs();
  }

  tick() {
    const el = this.panel.querySelector(".clock");
    if (el) el.textContent = clock(this.solver.ms);
  }

  // ---------- The board ----------

  scene() {
    const { solver, puzzle } = this, base = solver.over && !solver.strayed ? solver.solution() : solver.scene();
    const scene = {
      ...base, line: base.line.map((x) => ({ ...x, arrows: [], squares: [] })), arrows: [], squares: [],
      first: Math.max(0, puzzle.setup - 1), // (the move that led there is worth seeing)
      label: "The puzzle", boxed: true, plain: true,
      canMove: (ply) => solver.turn === "you" && ply === solver.ply && !this.through, onPlay: (move, ply, how) => this.play(move, how),
    };
    // What a hint has given away, on the position it's about.
    const { hinted } = solver, given = this.shows ? hinted : null;
    if (given) Object.assign(scene.line[solver.ply - 1] || scene, given.to === null ? { squares: [{ sq: given.from, color: "yellow" }] } : { arrows: [{ from: given.from, to: given.to, color: "green" }] });
    return scene;
  }

  board({ slide = false } = {}) {
    this.stage.show(this.scene(), { ply: this.solver.ply, slide });
    const el = this.part("position");
    if (el) el.textContent = inWords(this.stage.pos);
  }

  /** The moves that are played for them: the ones that lead to the puzzle, and the answers to theirs. */
  async theirs() {
    const { solver, app } = this, mine = ++this.round;
    let last = null;
    while (solver.turn === "setup" || solver.turn === "reply") {
      const left = solver.turn === "setup" ? this.puzzle.setup - solver.ply : 1;
      await wait(left > 2 ? HURRY : ANSWER);
      if (mine !== this.round || !app.isShowing(this)) return;
      const answers = solver.turn === "reply";
      const x = solver.advance();
      if (!x) break;
      if (answers) last = x;
      this.stage.knock(x.move);
      this.board({ slide: true });
    }
    if (last) this.tell("good", `Right. ${this.them} answers ${say(last)}. And now?`);
    solver.resume(); // (their time runs from here)
  }

  // ---------- Their moves ----------

  play(move, { dragged = false, typed = false } = {}) {
    const { solver } = this, r = solver.play(moveToUci(move));
    this.typed = typed;
    if (!r.verdict) { this.board(); return; }
    if (r.verdict === "fine" || r.verdict === "wrong") { this.goesBack(r, dragged); return; }
    this.round++;
    this.stage.knock(move);
    this.hints = [];
    this.shows = false;
    if (solver.over) { this.over({ also: r.verdict === "also" ? r.move : null, slide: !dragged }); return; }
    this.board({ slide: !dragged });
    this.tell("good", "Right.");
    this.draw();
    this.theirs();
  }

  /** A move that isn't it: shown for a moment, and then it goes back. */
  async goesBack({ verdict, move: x }, dragged) {
    const { app, solver, stage } = this, wrong = verdict === "wrong", mine = ++this.round;
    if (wrong) this.onChange();
    const scene = this.scene(), at = solver.ply;
    scene.line = [...scene.line, { ...x, arrows: [], squares: [{ sq: x.move.to, color: wrong ? "red" : "blue" }] }];
    stage.show(scene, { ply: at + 1, slide: !dragged });
    if (!wrong) stage.knock(x.move); else if (app.settings().sound) sound("wrong");
    if (solver.over) { await wait(BACK); if (mine === this.round && app.isShowing(this)) this.over(); return; } // (the level check: one move each)
    if (wrong) this.wrongMove(x, mine); else this.fineMove(x);
    await wait(BACK);
    if (mine !== this.round || !app.isShowing(this) || stage.scene !== scene) return;
    if (stage.ply === at + 1) stage.go(at);
    scene.line = scene.line.slice(0, at);
    stage.refresh();
  }

  /** What the set itself says about a first move that isn't it, in the place of the lesson's words: "" for none of them, undefined if it has nothing to say. */
  ownWords(x) { return this.solver.found ? undefined : this.puzzle.reasons[x.uci]; }

  fineMove(x) {
    const { q, set } = this, j = q && this.sameAs(q, x.before) ? judgeMove(q, x.uci) : null, fine = this.ownWords(x) ?? (j && j.fine >= 0 ? q.alsoFine[j.fine].why : "");
    this.tell("fair", set && set.kind === "drill" ? `${say(x)} is in your lines too, but this one goes another way.`
      : `${say(x)} is playable, but it isn't the point here. Look for more.${fine ? ` ${rich(fine)}` : ""}`);
  }

  async wrongMove(x, mine) {
    const { solver, app } = this, more = solver.wrong > 2 ? "Try a hint, if you like." : "Have another look.";
    this.tell("bad", `${say(x)} isn't it. ${more}`);
    if (this.set && this.set.kind === "drill") return; // (it needn't be bad: it isn't the line)
    const reason = await this.reason(x).catch(() => "");
    if (reason && mine === this.round && app.isShowing(this) && !solver.over) this.tell("bad", `${say(x)} isn't it. ${reason}`);
  }

  sameAs(q, pos) { return q.pos.key() === pos.key(); }

  /** Why a move is bad, if the set or the lesson says so, or if it loses something that can be counted. ("" when it doesn't.) */
  async reason(x) {
    const { q, app } = this, side = x.before.turn, j = q && this.sameAs(q, x.before) ? judgeMove(q, x.uci) : null;
    const words = this.ownWords(x) ?? (j && j.mistake >= 0 ? q.mistakes[j.mistake].why : "");
    if (words) return rich(words);
    if (!x.pos.legalMoves().length) return "That would be stalemate, and a draw.";
    let line = j && j.line.length > 1 ? j.line : null, cp = j ? j.cp : null;
    if (!line) {
      const found = await app.analyst.search({ fen: x.pos.fen(), depth: 14, movetime: 1500, multipv: 1 });
      if (!found || !found.lines.length) return "";
      cp = -lineCp(found.lines[0]);
      line = buildLine(x.before, [x.uci, ...found.lines[0].pv].map((uci) => ({ uci })));
    }
    const comes = outcome(line, side);
    if (comes.mate >= 0 && comes.gain > -100 && !(cp !== null && cp <= -90000)) return "";
    // (No best move is given, so it doesn't tell which one that is.)
    return rich(why({ line, best: [], you: side, cp }));
  }

  // ---------- Hints, giving up ----------

  themeHint() {
    const [idea] = ideasOf(this.puzzle.themes);
    return idea ? [`The idea: <b>${esc(themeName(idea).toLowerCase())}</b>.`] : [];
  }

  /** Whether there's another one to give: after the move itself there isn't. */
  get hasHint() { const { hinted } = this.solver; return this.ideas.length > 0 || !this.shows || !hinted || hinted.to === null; }

  hint() {
    const { solver } = this;
    if (solver.turn !== "you" || !this.hasHint) return;
    const text = this.ideas.shift();
    if (!solver.hinted || (!text && this.shows)) solver.hint(); // (the words count as the first one)
    if (text) this.hints.push(text);
    else {
      const { from, to } = solver.hinted, [, name] = PIECES.find(([l]) => l === " PNBRQK"[solver.pos.board[from] & 7]);
      this.shows = true;
      this.hints.push(to === null ? `It's your ${name.toLowerCase()} on <b>${squareName(from)}</b> that moves.` : `The move is ${say(this.puzzle.line[solver.ply])}.`);
      this.board();
    }
    this.onChange();
    this.draw();
  }

  /** Show the solution: the rest of the line plays itself. */
  giveUp() {
    const { solver } = this;
    if (solver.over) return;
    solver.show();
    this.over();
  }

  // ---------- When it's over ----------

  /** also: the move that solved it, if it's one that's as good as the puzzle's own. */
  over({ also = this.also || null, slide = false } = {}) {
    const { solver, app } = this, fresh = !this.finished;
    this.also = also;
    this.round++;
    clearInterval(this.ticking);
    if (fresh) {
      this.finished = true;
      this.added = this.onOver() || "";
      this.overAt = Date.now();
      app.looked.delete(this.name); // (the next time is another try)
    }
    this.draw();
    this.tick();
    this.board({ slide });
    if (fresh && !solver.solved) this.unfold();
    if (this.typed) { const b = this.part("next").querySelector("button"); if (b) b.focus({ preventScroll: true }); }
  }

  /** The solution, played out on the board; it stops when they step through it themselves. */
  async unfold() {
    const { stage, app, solver } = this, mine = this.round, { scene } = stage, until = Math.min(scene.line.length, this.puzzle.setup + 2 * this.puzzle.ask - 1);
    for (let ply = solver.ply; ply < until; ply++) {
      await wait(ply === solver.ply ? 350 : 750);
      if (mine !== this.round || !app.isShowing(this) || stage.scene !== scene || stage.ply !== ply) return;
      stage.step(1);
    }
  }

  // ---------- The words ----------

  tell(tone, html) {
    this.tone = tone;
    this.said = html;
    const el = this.part("said");
    if (el) { el.innerHTML = this.saidHtml(); el.className = tone; }
  }

  /** The parts of the panel, as things are now. */
  draw() {
    const { solver } = this, head = this.part("said");
    if (!head) return;
    head.className = solver.over ? "" : this.tone;
    head.innerHTML = this.saidHtml();
    this.part("next").innerHTML = solver.over ? `<button type="button" class="primary" data-act="next">${esc(this.nextLabel)}<kbd>Enter</kbd></button>` : "";
    this.part("rest").innerHTML = solver.over ? this.afterHtml() : this.askHtml();
    if (this.typed && !solver.over) document.getElementById("typed").focus({ preventScroll: true }); // (it's a new field, and they're still typing)
  }

  /** What there is to find. The lesson's own question where it has one. */
  prompt() {
    const { puzzle, q, set, solver } = this, left = solver.asked - solver.found;
    if (solver.found && !(set && set.kind === "drill")) return left > 1 ? `${inNumbers(left).replace(/^./, (l) => l.toUpperCase())} more moves to find.` : "One more move to find.";
    if (puzzle.prompt) return rich(puzzle.prompt);
    if (this.asks && q.prompt) return rich(q.prompt);
    if (set && set.kind === "drill") return "Play your line. What comes next?";
    if (set && set.kind === "moves") return "What would you play?";
    return solver.asked > 1 ? `Find the best move, and the ${inNumbers(solver.asked - 1)} after it.` : "Find the best move.";
  }

  saidHtml() {
    const { solver, said } = this, prompt = solver.over ? "" : this.prompt();
    if (solver.over) return this.verdictHtml();
    return said ? `<p class="said">${said}</p><p class="prompt again">${prompt}</p>` : `<h1 class="prompt${prompt.length > LONG ? " long" : ""}">${prompt}</h1>`;
  }

  askHtml() {
    return `${this.hints.length ? `<div class="hints" aria-live="polite">${this.hints.map((h) => `<p>${h}</p>`).join("")}</div>` : ""}
      <div class="actions">
        ${this.hasHint ? `<button type="button" class="soft" data-act="hint">${this.hints.length || this.shows ? "Another hint" : "Hint"}</button>` : ""}
        <button type="button" class="link" data-act="solution">Show the solution</button>
        ${this.skip ? `<button type="button" class="link" data-act="skip">Skip it</button>` : ""}
        <input id="typed" class="typed" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" maxlength="10" placeholder="Or type it: Nf3" aria-label="Type your move, like Nf3">
      </div>`;
  }

  verdictHtml() {
    const { solver, also, puzzle } = this, first = puzzle.line[puzzle.setup], took = howLong(solver.ms);
    const [tone, words, more] = {
      right: ["good", "Right, first time", took],
      wrong: solver.solved ? ["fair", `Found it at the ${nth(solver.wrong + 1)} try`, took] : ["bad", `It was ${say(first)}.`, ""],
      hint: ["fair", "Found it with a hint", took],
      looked: ["fair", "Found it after a look at the analysis", took],
      shown: ["bad", solver.found ? `It went on ${say(puzzle.line[solver.ply] || first)}.` : `It was ${say(first)}.`, ""],
    }[solver.how] || ["none", "", ""];
    return `<p class="said ${tone}"><b>${words}</b>${more ? ` <small>${more}</small>` : ""}</p>${also ? `<p class="small">${say(also)} is as good as ${say(first)}, the move it was about.</p>` : ""}${this.added}`;
  }

  /** Why it works, for a lesson's puzzle; what it's about, for the others; and where it's from. */
  afterHtml() {
    const { solver, puzzle, q } = this, { lesson } = puzzle, ideas = ideasOf(puzzle.themes).map((t) => `<span>${esc(themeName(t))}</span>`);
    const onward = solver.rest.length && !solver.strayed && solver.solved ? `<button type="button" class="line-btn" data-act="onward">${icon("i-next")}<span><b>See how it goes on</b><small>${esc(lineText(solver.rest, 0, 5))}${solver.rest.length > 5 ? " …" : ""}</small></span></button>` : "";
    const facts = [
      puzzle.rating && `Rated ${puzzle.rating}.`,
      puzzle.miss !== null && puzzle.miss >= 0.05 && `About ${Math.round(100 * puzzle.miss)} in 100 players rated 1800 go wrong here.`,
    ].filter(Boolean).join(" ");
    const from = lesson && q ? `From the lesson <a href="#/lesson/${encodeURIComponent(lesson.id)}">${esc(q.lesson.title)}</a> in ${esc(q.chapter.title)}.`
      : puzzle.from ? `${link(puzzle.url, esc(puzzle.from))}` : puzzle.url ? link(puzzle.url, "Where it's from") : "";
    return `${this.wordsHtml()}${onward}
      ${ideas.length ? `<p class="tags">${ideas.join("")}</p>` : ""}
      ${facts || from ? `<p class="small">${[facts, from].filter(Boolean).join(" ")}</p>` : ""}
      <div class="onward"><button type="button" class="soft" data-act="play">${icon("i-play")}Play on from here against Maia</button></div>`;
  }

  wordsHtml() {
    const { puzzle, q, app } = this;
    // (A lesson's question can have words of its own, where the lesson's don't fit here: they stand in their place, and what goes with them stays.)
    const own = puzzle.why && `<div class="prose">${paragraphs(puzzle.why)}</div>`;
    if (!q || (own && !this.asks)) return own;
    const { part } = puzzle.lesson, { before, uci } = puzzle.line[puzzle.setup];
    if (part === "practice") {
      const pattern = q.pattern ? app.course.pattern(`${q.chapter.id}/${q.pattern}`) : null;
      return `${own || `<div class="prose">${paragraphs(q.why)}</div>`}${pattern && pattern.rule ? `<div class="part"><p class="head"><b>${esc(pattern.name)}</b></p><p>${rich(pattern.rule)}</p></div>` : ""}`;
    }
    const plan = (q.plans || []).find((p) => p.uci === uci) || (q.plans || []).find((p) => p.also.includes(uci));
    const mistake = (q.mistakes || []).find((m) => m.line.some((x) => x.pos.key() === before.key()));
    if (part === "slip") return mistake && mistake.why ? `<div class="prose">${paragraphs(mistake.why)}</div>` : "";
    return plan ? `<p class="head"><b>${esc(plan.name)}</b></p>${own || `<div class="prose">${paragraphs(plan.idea)}</div>`}` : own;
  }

  // ---------- What the player does ----------

  act(name) {
    const { app, solver, stage } = this;
    if (this.through) return true;
    if (name === "next") this.next();
    else if (name === "hint") this.hint();
    else if (name === "solution") this.giveUp();
    else if (name === "skip" && this.skip) this.goOn(this.onSkip);
    else if (name === "analyse") this.analyse();
    else if (name === "onward") stage.go(solver.ply + 1);
    else if (name === "play") {
      const { fen, history, at } = stage.trail;
      app.playOut({ fen, history: history.slice(0, at), side: solver.side, title: "On from the puzzle", goal: "", idea: "", plans: [] });
    } else return false;
    return true;
  }

  key(e) {
    const { solver } = this, input = e.target instanceof HTMLInputElement ? e.target : null;
    if (this.through) return e.key === "Enter";
    if (input) {
      if (e.key === "Enter") { this.typedMove(input); return true; }
      if (e.key === "Escape") { input.blur(); return true; }
      return false;
    }
    if (solver.over) {
      if (e.key !== "Enter" || e.repeat) return e.key === "Enter";
      this.next();
      return true;
    }
    if (e.key === "h") this.hint();
    else if (e.key === "s") this.giveUp();
    else if (e.key === "m") { const el = document.getElementById("typed"); if (el) el.focus(); } else return e.key === "Enter";
    return true;
  }

  /** A move in letters, for a hand that's on the keyboard: "Nf3", or "g1f3". */
  typedMove(input) {
    const { solver } = this, text = input.value.trim(), { pos } = solver;
    if (!text || solver.turn !== "you") return;
    const move = moveFromSan(pos, text) || moveFromSan(pos, text.charAt(0).toUpperCase() + text.slice(1)) || pos.moveFromUci(text.toLowerCase());
    if (!move) { this.tell("none", `${esc(text)} isn't a move here.`); input.select(); return; }
    input.value = "";
    if (this.stage.ply !== solver.ply) this.board();
    this.play(move, { typed: true });
  }

  next() {
    if (!this.solver.over || Date.now() - this.overAt < 250) return; // (not the same press that solved it)
    this.goOn(this.onNext);
  }

  goOn(on) {
    this.through = true;
    for (const b of this.panel.querySelectorAll("button")) b.disabled = true;
    on();
  }

  /** The analysis, from the position on the board. While the puzzle isn't solved, what Stockfish says there stays covered. */
  analyse() {
    const { app, q, solver } = this, { over } = solver, own = over && this.asks ? q : null;
    app.analyse({ ask: own, answered: over, cover: over ? "" : this.name, hidden: over ? "" : "now" });
  }

  leave() {
    this.round++;
    clearInterval(this.ticking);
    this.solver.pause();
  }
}

const PIECES = [["K", "King", "Kings"], ["Q", "Queen", "Queens"], ["R", "Rook", "Rooks"], ["B", "Bishop", "Bishops"], ["N", "Knight", "Knights"], ["P", "Pawn", "Pawns"]];
/** The pieces on the board in words, for who can't see them: "White: King g1, Rooks a1 f1, Pawns ... Black: ..." */
export function inWords(pos) {
  const at = {};
  pos.board.forEach((p, sq) => { if (p) (at[`${p & 8 ? "b" : "w"}${" PNBRQK"[p & 7]}`] ||= []).push(squareName(sq)); });
  const side = (c) => PIECES.filter(([l]) => at[c + l]).map(([l, one, many]) => `${at[c + l].length > 1 ? many : one} ${at[c + l].join(" ")}`).join(", ");
  return `White: ${side("w")}. Black: ${side("b")}. ${pos.turn ? "Black" : "White"} to move.`;
}
