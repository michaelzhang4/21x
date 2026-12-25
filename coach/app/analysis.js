// Analysis: any position of the course on a board where both sides can be moved, with what Stockfish makes of it in words:
// what became of the move just played and why, the best moves, what the other side threatens, and what people would play.
// Every board of the course leads here from the position on it (app.analyse in main.js), and "Back" leads to that screen, as
// it was left. While a question isn't answered yet, Stockfish's view of it waits until it's asked for.
import { BLACK, WHITE, moveToUci } from "../../js/rules.js";
import { buildLine, lineText, moveName, passed } from "./chess.js";
import { questionsOf } from "./course.js";
import { bar } from "./evidence.js";
import { CLASSES, GLYPHS, chances, verdictOf } from "./grade.js";
import { Known } from "./known.js";
import { Moves } from "./moves.js";
import { noteKey } from "./stage.js";
import { esc, rich } from "./text.js";
import { comesTo, nameOf, whatItDoes, why } from "./why.js";

const KEY = "maia-coach/analysis"; // this tab's board, so that a reload keeps it
const RATINGS = [1800, 2000, 2200, 2500];
/** What "Back" leads to, by the first word of its address. */
const PLACES = { lesson: "the lesson", practice: "practice", chapter: "the chapter", guide: "the guide", play: "your game", puzzles: "the puzzle" };
/** How long Stockfish looks: at the position on the board, and at one that's only needed to compare with. */
const WELL = { depth: 18, movetime: 5000, multipv: 3 }, BRIEFLY = { depth: 14, movetime: 2000, multipv: 1 };

const items = (ucis) => ucis.map((uci) => ({ uci }));
const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const sentence = (text) => (text ? ` ${text.charAt(0).toUpperCase()}${text.slice(1)}.` : "");

/** Remember the board for this tab. */
export function keepBoard(board) {
  try { if (board) sessionStorage.setItem(KEY, JSON.stringify(board)); else sessionStorage.removeItem(KEY); } catch { /* only this page, then */ }
}
function keptBoard() {
  try { const board = JSON.parse(sessionStorage.getItem(KEY)); return board && typeof board === "object" ? board : null; } catch { return null; }
}

/** What the lesson says about the moves in a question's lines. */
const notesOf = (q) => Object.fromEntries([...q.plans || [], ...q.mistakes || [], q.opponent, q].flatMap((x) => (x && x.line) || []).filter((x) => x.t).map((x) => [noteKey(x), x.t]));

export class AnalysisView {
  constructor(app) {
    this.app = app;
    this.known = new Known(); // what Stockfish found stays while the page is open
    this.marks = new Map();   // the ?!, ? and ?? of the moves judged so far, as classes
    this.people = new Map();  // Maia's moves by position and rating
    this.rating = null;       // whose moves to show (null: not asked for)
    this.threat = false;      // whether to show what the other side threatens
    this.round = 0;
  }

  async mount() {
    const { app } = this, wanted = app.wanted(), from = app.exploring || keptBoard() || {};
    const q = await this.question(from.ask);
    if (!wanted()) return false;
    from.side = from.side === "w" ? "w" : "b";
    from.url = /^#\/(?!analysis)/.test(from.url) ? from.url : "#/";
    app.exploring = from;
    if (from.cover && !from.hidden && !from.answered) app.looked.add(from.cover); // (they had a look before a reload: that still counts)
    const [place] = from.url.slice(2).split(/[/?]/), moves = new Moves(from);
    Object.assign(this, { from, q, moves, leaving: false, you: from.side === "w" ? WHITE : BLACK, word: PLACES[place] || "the lessons" });
    from.origin ||= { ...moves.toJSON(), tried: null }; // for starting over
    this.known.about(q);
    this.notes = { ...(q && from.answered ? notesOf(q) : null), ...from.notes };
    app.maia.onStatus = () => this.drawPeople();
    app.layout("desk");
    document.body.dataset.phase = "analysis";
    app.header({ title: "Analysis", sub: typeof from.title === "string" ? from.title : "", back: from.url, act: "back" });
    app.showing = this;
    app.panel.innerHTML = this.html();
    this.stage.flipped = !!from.flipped;
    this.show();
    return true;
  }

  /** The question the position belongs to: { lesson, key }. */
  async question(ask) {
    if (!ask) return null;
    const { lesson } = await this.app.course.lesson(ask.lesson).catch(() => ({ lesson: null }));
    return (lesson && questionsOf(lesson).find((q) => q.key === ask.key)) || null;
  }

  get stage() { return this.app.stage; }
  get hidden() { return !!this.from.hidden; }
  /** The move that led to the position on the board; null at the position they came with. */
  get played() { const { line, at, home } = this.moves; return at && at !== home ? line[at - 1] : null; }
  /** A score of the side to move as your winning chances. */
  yours(cp, pos) { return chances(pos.turn === this.you ? cp : -cp); }

  html() {
    return `<section class="explore">
      <div id="said" aria-live="polite"></div>
      <div id="tried"></div>
      <div id="best">
        <h2 id="best-head"></h2>
        <div class="sf-lines">${[0, 1, 2].map((i) => `<button type="button" class="sf-line" data-act="line" data-i="${i}" hidden></button>`).join("")}</div>
        <div id="threat"></div>
      </div>
      <div id="others">
        <h2>What people would play</h2>
        <div class="chips" role="radiogroup" aria-label="Players rated">${RATINGS.map((r) => `<button type="button" role="radio" data-act="people" data-r="${r}" aria-checked="${r === this.rating}">${r}</button>`).join("")}</div>
        <div id="people-here" class="people-here"></div>
      </div>
      <div class="actions">
        <button type="button" class="soft" data-act="play">${icon("i-play")}Play from here against Maia</button>
        <button type="button" class="soft" data-act="flip">${icon("i-flip")}Flip the board</button>
        <button type="button" class="soft" data-act="reset" id="reset">${icon("i-undo")}Start over</button>
      </div></section>`;
  }

  // ---------- The board ----------

  scene() {
    const { moves, from } = this;
    for (const x of moves.line) Object.assign(x, { t: this.notes[noteKey(x)] || "", cp: null, arrows: [], squares: [], ...this.markOf(x) });
    return {
      id: "analysis", side: from.side, place: { pos: moves.start, last: from.last || null }, arrows: [], squares: [],
      line: moves.line, first: moves.home, boxed: true, plain: true, head: "",
      corner: `<button type="button" class="from-analysis" data-act="back">${icon("i-back")}Back<span class="to-where"> to ${this.word}</span></button>`,
      canMove: () => true, onPlay: (move, ply, how) => this.play(moveToUci(move), how),
      canGoOn: () => !this.hidden && this.known.lines(moves.pos).length > 0, goOn: () => this.follow(this.known.lines(moves.pos)[0].pv),
      onStep: (ply) => { moves.at = ply; this.look(); },
    };
  }

  markOf(x) {
    const cls = this.hidden ? "" : this.marks.get(noteKey(x)) || "";
    return { mark: cls, glyph: GLYPHS[cls] || "" };
  }

  /** Put the line on the board as it is now. played: with the sound of the move just played; dragged: its piece is there already. */
  show({ played = false, dragged = false } = {}) {
    if (played) this.stage.knock(this.moves.line[this.moves.at - 1].move);
    this.stage.show(this.scene(), { ply: this.moves.at, slide: played && !dragged });
    this.look();
  }

  play(uci, { dragged = false } = {}) { if (this.moves.play(uci)) this.show({ played: true, dragged }); }

  /** Go on with a line: its first move is played, and the rest waits in the strip. */
  follow(ucis) { if (this.moves.follow(ucis)) this.show({ played: true }); }

  /** The best move, instead of the one just played. */
  instead() {
    const { moves } = this, r = this.played && this.known.judge(this.played);
    if (!r) return;
    moves.at--;
    this.follow(r.star.map((x) => x.uci));
  }

  reset() {
    this.moves = new Moves({ ...this.from.origin, tried: this.moves.toJSON().tried });
    this.show();
  }

  // ---------- What the engines say ----------

  /**
   * What's on the board needs, one after the other: the position before, briefly, if the move that was played can't be
   * judged without it; the best moves here; what's threatened, if that's shown.
   */
  async look() {
    const { app, known } = this, { analyst } = app, { pos } = this.moves, x = this.played, mine = ++this.round;
    const still = () => mine === this.round && app.showing === this;
    this.keep();
    this.trouble = "";
    this.draw();
    if (this.hidden) { analyst.rest(); return; }
    if (this.rating) this.askPeople();
    const turned = this.threat && pos.legalMoves().length ? passed(pos) : null, jobs = [];
    if (x && !known.ready(x.before)) jobs.push([x.before, BRIEFLY]);
    if (!known.done(pos)) jobs.push([pos, WELL]);
    if (turned && !known.ready(turned)) jobs.splice(known.ready(pos) ? 0 : jobs.length, 0, [turned, BRIEFLY]);
    if (!jobs.length) analyst.rest();
    try {
      for (const [p, how] of jobs) {
        const r = await analyst.search({ fen: p.fen(), ...how, onInfo: (found) => { if (still()) { known.keep(p, found); this.draw(); } } });
        if (r) known.keep(p, r, how === WELL && still());
        if (!still()) return;
        this.draw();
      }
    } catch (err) {
      if (still()) { this.trouble = err.message || "it stopped"; this.draw(); }
    }
  }

  keep() {
    const { from } = this;
    Object.assign(from, this.moves.toJSON());
    this.app.tried.set(from.url, from.tried);
    keepBoard(from);
  }

  // ---------- In words ----------

  /** Change a part of the panel only when it says something else, so that nothing moves under a finger. */
  put(id, html) { const el = document.getElementById(id); if (el && el.drawn !== html) el.innerHTML = el.drawn = html; }

  draw() {
    const { stage, moves, known, played: x, hidden } = this, { pos } = moves;
    const r = x && !hidden ? known.judge(x) : null, lines = hidden ? [] : known.lines(pos), threat = hidden || !this.threat ? null : this.threatNow();
    if (r) { this.marks.set(noteKey(x), GLYPHS[r.cls] ? r.cls : ""); Object.assign(x, this.markOf(x)); }
    // The arrows of a position go with the move that led to it: the best move in green for you and red for them.
    const arrow = (p, uci) => { const m = uci && p.moveFromUci(uci); return m ? [{ from: m.from, to: m.to, color: p.turn === this.you ? "green" : "red" }] : []; };
    const holder = stage.ply ? moves.line[stage.ply - 1] : stage.scene;
    holder.arrows = [...arrow(pos, lines[0] && lines[0].uci), ...(threat && threat.first ? arrow(threat.pos, threat.first.uci) : [])];
    const cp = hidden ? null : known.score(pos);
    stage.scene.head = this.headHtml();
    stage.scene.now = cp === null || !pos.legalMoves().length ? "" : `${Math.round(this.yours(cp, pos))}%`;
    stage.refresh();
    if (!document.getElementById("said")) return;
    const tried = this.triedHtml();
    this.put("said", hidden ? this.coverHtml() : x ? this.verdictHtml(x, r) : tried ? "" : `<p class="muted">Play any move, for either side, to see what becomes of it and why.</p>`);
    this.put("tried", tried);
    document.getElementById("best").hidden = document.getElementById("others").hidden = hidden || !pos.legalMoves().length;
    this.drawBest(lines);
    this.put("threat", this.threatHtml(threat));
    const { origin: { at, history } } = this.from;
    document.getElementById("reset").disabled = moves.at === at && moves.line.map((m) => m.uci).join() === history.join();
    this.drawPeople();
  }

  /** The top of the box beside the board: your chances. */
  headHtml() {
    const { pos } = this.moves;
    if (this.hidden) return "<span>Analysis</span>";
    const cp = this.known.score(pos), over = !pos.legalMoves().length;
    if (cp === null) return this.trouble ? "<span>Stockfish couldn't start</span>" : `<span class="muted">Stockfish is looking…</span>`;
    const n = Math.round(this.yours(cp, pos));
    return `<span class="meter" aria-hidden="true"><i style="width:${n}%"></i></span><span>${over ? (pos.inCheck() ? "checkmate" : "stalemate") : `<i>your chances </i><b>${n}%</b>`}</span>`;
  }

  /** Before the question is answered, or the puzzle solved. */
  coverHtml() {
    const puzzle = this.from.url.startsWith("#/puzzles");
    return `<section class="part cover"><p>${this.from.hidden === "soon" ? "There's a question about this position coming up" : `You haven't ${puzzle ? "solved" : "answered"} this one yet`}, so what Stockfish says stays covered. You can move the pieces as you like.</p>
      <div class="actions"><button type="button" class="soft" data-act="uncover">Show me anyway</button><span class="small">It counts like a hint.</span></div></section>`;
  }

  /** What became of the move that was just played, and why. */
  verdictHtml(x, r) {
    const { q, you, from, moves } = this, name = `<b class="san">${esc(moveName(x.before, x.san))}</b>`, mine = x.before.turn === you;
    if (!r) return `<section class="part verdict none"><p class="head">${name} <span>${this.trouble ? `Stockfish couldn't start, so this can't be judged (${esc(this.trouble)}). It's tried again at the next move.` : "Judging it…"}</span></p></section>`;
    const own = r.j && from.answered ? verdictOf(q, r.j) : null, { worth } = CLASSES[r.cls];
    const tone = own ? own.tone : ["bad", "fair", "good"][worth];
    const words = (own && own.words) || (r.cls === "ok" && !mine ? "Playable, but there's better" : CLASSES[r.cls].words);
    const [was, now] = [r.best, r.win].map((c) => Math.round(mine ? c : 100 - c));
    const what = (own && this.lessonSays(r.j)) || rich(worth === 2 ? whatItDoes(x, you)
      : why({ line: r.line, best: r.star, you, cp: r.cp, bestCp: r.bestCp, last: moves.at > 1 ? moves.line[moves.at - 2].move : from.last || null }));
    const [star] = r.star, more = tone !== "good" && r.line.length > 1, other = tone !== "good" && star && star.uci !== x.uci;
    const looking = tone !== "good" && r.line.length < 2 && x.pos.legalMoves().length > 0 && !this.trouble; // (what the answer to it is)
    return `<section class="part verdict ${tone}" id="verdict">
      <p class="head">${name} <span>${words}.</span></p>
      ${what || looking ? `<div class="why">${looking ? `<p class="muted">Looking for the answer to it…</p>` : ""}${what ? `<p>${what}</p>` : ""}</div>` : ""}
      <p class="small">${was === now ? `Your chances stay at <b>${now}%</b>.` : `Your chances went from <b>${was}%</b> to <b>${now}%</b>.`}</p>
      ${more ? this.lineButton("onward", "See what happens", r.line.slice(1)) : ""}
      ${other ? this.lineButton("instead", `See ${esc(moveName(star.before, star.san))} instead`, r.star) : ""}</section>`;
  }

  /** The lesson's own words for a move of its question, if it has any. */
  lessonSays(j) {
    const { q } = this, plan = j.plan >= 0 ? q.plans[j.plan] : null, mistake = j.mistake >= 0 ? q.mistakes[j.mistake] : null, fine = j.fine >= 0 ? q.alsoFine[j.fine] : null;
    if (plan) return `${j.how === "first" ? "It starts one of the lesson's plans" : "It serves the same purpose as one of the lesson's plans"}: ${esc(plan.name)}.`;
    return rich((mistake && mistake.why) || (fine && fine.why) || "");
  }

  lineButton(act, label, line) {
    const n = Math.min(line.length, 5);
    return `<button type="button" class="line-btn" data-act="${act}">${icon("i-next")}<span><b>${label}</b><small>${esc(lineText(line, 0, n))}${line.length > n ? " …" : ""}</small></span></button>`;
  }

  /** The best moves here. (The buttons stay while Stockfish is thinking: only their words change.) */
  drawBest(lines) {
    const { known, you } = this, { pos } = this.moves;
    const depth = known.depth(pos), looking = !known.done(pos);
    this.put("best-head", `${pos.turn === you ? "Your" : `${nameOf(pos.turn)}'s`} best moves<span class="depth">${this.trouble ? (lines.length ? "" : "Stockfish couldn't start") : lines.length ? `${this.pawns(lines[0].cp, pos)}${looking ? ", still looking" : ""}${depth ? `, depth ${depth}` : ""}` : "looking…"}</span>`);
    this.app.panel.querySelectorAll(".sf-line").forEach((b, i) => {
      const l = lines[i], shown = l ? `${pos.key()} ${l.cp} ${l.pv.join(" ")}` : "";
      b.hidden = !l;
      if (!l || b.shown === shown) return;
      const line = buildLine(pos, items(l.pv)), says = Math.abs(l.cp) >= 50000 ? this.mateIn(l.cp, pos) : comesTo(line, pos.turn, you);
      b.shown = shown;
      b.dataset.pv = l.pv.join(" ");
      b.innerHTML = `<b>${Math.round(this.yours(l.cp, pos))}%</b><span>${esc(lineText(line, 0, 8))}${says ? `<small>${esc(says)}</small>` : ""}</span>`;
    });
  }

  mateIn(cp, pos) {
    const side = cp > 0 ? pos.turn : 1 - pos.turn, n = 100000 - Math.abs(cp);
    return `${side === this.you ? "you mate" : `${nameOf(side)} mates`} in ${n}`;
  }

  /** A score as every chess program shows it: pawns, White's view. */
  pawns(cp, pos) {
    const v = pos.turn === BLACK ? -cp : cp;
    if (Math.abs(v) >= 50000) return `${v < 0 ? "−" : ""}M${100000 - Math.abs(v)}`;
    return `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v / 100).toFixed(1)}`;
  }

  /** What the side that isn't to move would do if it were: { pos, first (its move), line, serious } or null in check. */
  threatNow() {
    const { known } = this, { pos } = this.moves, turned = pos.legalMoves().length ? passed(pos) : null;
    if (!turned) return null;
    const [l] = known.lines(turned), now = known.score(pos), line = l ? buildLine(turned, items(l.pv)) : [];
    return { pos: turned, line, first: line[0] || null, serious: l && now !== null ? chances(l.cp) - chances(-now) >= 10 : false };
  }

  threatHtml(threat) {
    const { you } = this, { pos } = this.moves, side = 1 - pos.turn, them = nameOf(side);
    if (this.hidden || !pos.legalMoves().length || pos.inCheck()) return "";
    let says = "";
    if (threat && !threat.first) says = threat.pos.legalMoves().length ? `<p class="muted">Looking…</p>` : "";
    else if (threat) {
      const { first, line, serious } = threat, name = moveName(first.before, first.san), won = comesTo(line, side, you);
      says = `<p>${serious ? `${side === you ? "You threaten" : `${them} threatens`} ${rich(name)}. ${rich(whatItDoes(first, you))}${won ? sentence(won) : ""}`
        : `Nothing that can't wait. With a free move, ${side === you ? "you" : them} would play ${rich(name)}.`}</p>`;
    }
    return `<button type="button" class="soft" data-act="threat" aria-pressed="${!!threat}">${icon("i-threat")}${side === you ? "What do you threaten?" : `What does ${them} threaten?`}</button>${says}`;
  }

  /** The moves played from here so far, when there's more than the one in the strip. */
  triedHtml() {
    const { moves, known, you } = this, others = moves.others();
    if (!others.length) return "";
    const line = [...(moves.next ? [moves.next.uci] : []), ...others].map((uci) => buildLine(moves.pos, [{ uci }])[0]).filter(Boolean);
    return `<h2>Tried here</h2><div class="people-here">${line.map((x) => {
      const r = this.hidden ? null : known.judge(x), tone = r ? ["bad", "fair", "good"][CLASSES[r.cls].worth] : "";
      return `<button type="button" class="person-move" data-act="move" data-uci="${x.uci}"><b>${esc(moveName(x.before, x.san))}</b>${r ? `<span class="tone ${tone}">${Math.round(x.before.turn === you ? r.win : 100 - r.win)}%</span>` : ""}</button>`;
    }).join("")}</div>`;
  }

  // ---------- What people would play ----------

  async askPeople() {
    const { app, moves } = this, { pos } = moves, id = `${pos.key()} ${this.rating}`;
    this.drawPeople();
    if (this.people.has(id) || !pos.legalMoves().length) return;
    this.people.set(id, null);
    try {
      const r = await app.maia.ask({ fen: moves.fen, moves: moves.line.slice(0, moves.at).map((x) => x.uci), elo: this.rating, style: "top" });
      this.people.set(id, r.moves);
    } catch { this.people.delete(id); }
    if (app.showing === this) this.drawPeople();
  }

  drawPeople() {
    if (this.app.showing !== this) return;
    const { maia } = this.app, { pos } = this.moves;
    if (!this.rating) { this.put("people-here", `<p class="muted">Pick a rating.</p>`); return; }
    const moves = this.people.get(`${pos.key()} ${this.rating}`);
    this.put("people-here", moves ? moves.map(({ uci, p }) => {
      const m = pos.moveFromUci(uci);
      return m ? `<button type="button" class="person-move" data-act="move" data-uci="${uci}"><b>${esc(moveName(pos, pos.san(m)))}</b>${bar(p)}</button>` : "";
    }).join("") : maia.status === "error" ? `<p>${esc(maia.statusText())} <button type="button" class="link" data-act="retry">Try again</button></p>`
      : `<p class="muted">${maia.statusText() || "Thinking…"}</p>`);
  }

  // ---------- What they do ----------

  act(name, el) {
    const { app, from, moves } = this;
    if (name === "back") this.back();
    else if (name === "move") this.play(el.dataset.uci);
    else if (name === "line") this.follow(el.dataset.pv.split(" "));
    else if (name === "onward") this.follow(this.known.judge(this.played).line.slice(1).map((x) => x.uci));
    else if (name === "instead") this.instead();
    else if (name === "threat") {
      this.threat = !this.threat;
      this.look();
      if (this.threat) app.bringUp(document.getElementById("threat")); // (what it says is below the button)
    }
    else if (name === "uncover") {
      app.looked.add(from.cover || from.ask.key); // (a board kept from before has only the question)
      from.hidden = "";
      this.look();
    } else if (name === "people") {
      this.rating = Number(el.dataset.r);
      for (const b of app.panel.querySelectorAll("[data-act=people]")) b.setAttribute("aria-checked", String(b === el));
      this.askPeople();
    } else if (name === "retry") { app.maia.retry(); this.people.clear(); this.askPeople(); }
    else if (name === "reset") this.reset();
    else if (name === "flip") { this.stage.flip(); from.flipped = this.stage.flipped; }
    else if (name === "play") {
      // (There's one game at a time: playing on from the last one's analysis takes its place, and its way back.)
      const back = from.url === "#/play" ? (app.store.game || {}).back : "";
      app.playOut({ fen: moves.fen, history: moves.line.slice(0, moves.at).map((x) => x.uci), side: from.side, title: "From your analysis", goal: "", idea: "", plans: [], ...(back && { back }) });
    } else return false;
    return true;
  }

  key(e) {
    if (["Escape", "Backspace", "e"].includes(e.key)) this.back();
    else if (e.key === "t" && !this.hidden) this.act("threat");
    else if (e.key === "f") this.act("flip");
    else if (/^[1-3]$/.test(e.key) && !this.hidden) { const l = this.known.lines(this.moves.pos)[e.key - 1]; if (l) this.follow(l.pv); }
    else return false;
    return true;
  }

  /** To where they came from: back in the browser's history if that's the screen before this one, so that it doesn't get in the way there. */
  back() {
    if (this.leaving) return;
    this.leaving = true;
    if (history.state && history.state.back === this.from.url) history.back(); else this.app.go(this.from.url);
  }

  /** A phone may drop the page meanwhile: the question they came from, as it was. */
  snapshot() { const { question, url } = this.from; return question ? { ...question, hash: url } : null; }

  leave() {
    this.round++;
    this.keep();
    this.app.analyst.rest();
    this.app.maia.onStatus = () => {};
  }
}
