// One question, in a lesson or in practice. First the position and the prompt: the player moves on the board (and can
// change their mind), says the idea in a few words, and may take hints one at a time. Then the answer. It leads with what
// became of their move and the best plan, then their words beside the ideas; the rest is named and waits to be opened
// (the other plans, what the opponent wants, what's also fine, what goes wrong, what people play), so that nobody faces
// a wall of text. They end by rating themselves, starting from a fair guess.
//
// After the reveal every part has its scene on the board (see stage.js). Playing any other move from the question's
// position shows what becomes of that one, and from every position the analysis is one tap away (analysis.js).
import { BLACK, WHITE, moveToUci } from "../../js/rules.js";
import { buildLine, destinations, lineText, moveName, passed } from "./chess.js";
import { lineCp } from "./engine.js";
import { modelGames, peoplePlay, planEvidence, playedBy, realGames } from "./evidence.js";
import { CLASSES, defaultRating, gradeOf, judgeMove, matchIdeas, starOf, verdictOf } from "./grade.js";
import { RATED, RATED_WORDS, answered, daysBetween, today, whenDue } from "./schedule.js";
import { analyseButton } from "./stage.js";
import { cleanProgress } from "./store.js";
import { bullets, esc, link, paragraphs, rich } from "./text.js";
import { why } from "./why.js";

const TAGS = { main: "main plan", good: "good", playable: "playable" };
/** The parts of an answer that wait to be opened. */
const FOLDS = ["when", "numbers", "opponent", "fine", "ideas", "mistakes", "people", "pattern"];
const LOOKING = "Looking for the answer to it…"; // Stockfish is
const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
/** A computer with a real keyboard: worth moving the cursor for. On a phone it would bring the keyboard up. */
const typing = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

export class Question {
  /**
   * q: a question from course.js (an ask step or a practice position). kicker: what stands above the prompt; from: HTML
   * said after the answer about where it comes from; nextLabel; onNext(rating): the player is done with it.
   */
  constructor(app, q, { kicker = "", from = "", nextLabel = "Continue", onNext }) {
    Object.assign(this, { app, q, kicker, from, nextLabel, onNext });
    this.you = q.side === "b" ? "Black" : "White";
    this.them = q.side === "b" ? "White" : "Black";
    this.phase = "ask";
    this.move = null;    // the move on the board, not committed until the reveal
    this.idea = "";
    this.hints = 0;
    this.gaveUp = false;
    this.judged = null;
    this.judgements = new Map(); // what became of that move, and of the others tried after it, by UCI
    this.ticks = [];
    this.rating = null;  // the player's own choice; until then defaultRating
    this.plan = 0;       // the plan that's open
    this.open = new Set(app.store.settings.full ? FOLDS : []); // and the other parts that are
    this.at = null;      // the scene on the board and the move it's at, to come back to
    this.before = app.store.items[q.key] || null; // the record as it was, so rating again replaces this answer
    this.saved = false;
    const kept = app.resume; // the question that was open when the page was reloaded: this one, or none
    app.resume = null;
    if (kept && kept.key === q.key && kept.hash === location.hash) this.restore(kept);
  }

  /** What's been done on it so far, to go on from after a reload (null: nothing yet). */
  snapshot() {
    const { phase, uci, idea, hints, looked, ticks, rating, plan, at, before, saved } = this;
    if (phase === "ask" && !uci && !idea.trim() && !hints && !looked) return null;
    return { key: this.q.key, phase, uci, idea, hints, looked, ticks, rating, plan, open: [...this.open], at, before, saved };
  }

  restore(s) {
    const { q } = this;
    this.move = q.pos.moveFromUci(s.uci);
    this.idea = typeof s.idea === "string" ? s.idea.slice(0, 1000) : "";
    this.hints = Math.max(0, Math.min(Number(s.hints) || 0, q.hints.length));
    if (s.looked) this.app.looked.add(q.key);
    if (s.phase !== "reveal") return;
    this.phase = "reveal";
    this.revealedAt = 0;
    this.gaveUp = !this.move;
    this.judged = this.move ? this.judge(this.uci) : null;
    this.ticks = (q.ideas || []).map((_, i) => !!(Array.isArray(s.ticks) && s.ticks[i]));
    this.rating = RATED.includes(s.rating) ? s.rating : null;
    this.plan = Number.isInteger(s.plan) && q.plans && q.plans[s.plan] ? s.plan : 0;
    if (Array.isArray(s.open)) this.open = new Set(FOLDS.filter((f) => s.open.includes(f)));
    this.at = s.at && typeof s.at.id === "string" && Number.isInteger(s.at.ply) ? { id: s.at.id, ply: s.at.ply } : null;
    this.before = cleanProgress({ items: { x: s.before } }).items.x || null;
    this.saved = !!s.saved;
  }

  get panel() { return this.app.panel; }
  get stage() { return this.app.stage; }
  get isPractice() { return this.q.kind === "practice"; }
  /** Whether they had Stockfish's answer shown in the analysis before giving theirs. */
  get looked() { return this.app.looked.has(this.q.key); }

  /** Draw it, from the start or as it was left. */
  show({ slide = true } = {}) {
    document.body.dataset.phase = this.phase;
    if (this.phase === "ask") {
      this.panel.innerHTML = this.askHtml();
      this.stage.show(this.askScene(), { slide: slide && !this.move });
      this.drawAnswer();
    } else {
      this.panel.innerHTML = this.revealHtml();
      this.drawAll();
      this.drawRating();
      this.activate(this.at ? this.at.id : this.firstScene(), this.at ? this.at.ply : null, { slide: false });
      if (this.judged && this.lacks(this.judged)) this.askStockfish(this.judged);
    }
  }

  // ---------- Asking ----------

  askHtml() {
    const { q } = this;
    return `<section class="ask">
      <div class="kicker"><div class="kicker">${this.kicker}</div>${analyseButton()}</div>
      <h1 class="prompt">${rich(q.prompt)}</h1>
      <div id="mymove" class="mymove" aria-live="polite"></div>
      <label class="idea-label" for="idea">What's the idea?</label>
      <textarea id="idea" class="idea" rows="2" maxlength="1000" enterkeyhint="done" placeholder="In a few words: what does it do, and what comes next?">${esc(this.idea)}</textarea>
      <div id="hints" class="hints" aria-live="polite"></div>
      <div class="actions">
        <button type="button" class="primary" id="reveal" data-act="reveal">${this.isPractice ? "Show me the answer" : "Show me the plans"}<kbd>Enter</kbd></button>
        <button type="button" data-act="hint" id="hint" hidden></button>
        <button type="button" class="link" data-act="giveup">I don't know</button>
      </div>
    </section>`;
  }

  /** The parts of the asking screen that change (never the text box: someone may be dictating into it). */
  drawAnswer() {
    const { q } = this;
    const el = document.getElementById("mymove");
    if (!el) return;
    el.classList.toggle("empty", !this.move);
    el.innerHTML = this.move
      ? `<span>Your move <b>${esc(moveName(q.pos, q.pos.san(this.move)))}</b></span><button type="button" class="link" data-act="unmove">Change it</button>`
      : `<span>Play your move on the board.</span>`;
    document.getElementById("reveal").classList.toggle("waiting", !this.move);
    const left = q.hints.length - this.hints;
    const b = document.getElementById("hint");
    b.hidden = left <= 0;
    b.textContent = this.hints ? "Another hint" : "Hint";
    document.getElementById("hints").innerHTML = q.hints.slice(0, this.hints).map((h) => `<p>${rich(h)}</p>`).join("");
  }

  askScene() {
    const { q } = this, { fen, history } = this.historyTo([]);
    return {
      id: "ask", side: q.side, arrows: [], squares: [], line: [], corner: "", // (the way to the analysis is above the question)
      place: this.move ? { pos: q.pos.play(this.move), last: this.move, path: [...history, this.uci], base: fen, home: history.length } : q,
      movesFrom: (sq) => this.movesFrom(sq),
      onMove: (from, to, how) => this.moved(from, to, how),
    };
  }

  /** Any piece can be picked up again after a move: that takes the move back, or sends the same piece elsewhere. */
  movesFrom(sq) {
    const { q } = this;
    if (this.move && sq === this.move.to) return [...destinations(q.pos, this.move.from).filter((to) => to !== sq), this.move.from];
    const to = destinations(q.pos, sq);
    if (to && this.move) this.setMove(null, { quiet: true });
    return to;
  }

  async moved(from, to, { dragged }) {
    const { q, stage } = this;
    if (this.move && from === this.move.to) {
      if (to === this.move.from) { this.setMove(null); return; }
      from = this.move.from;
    }
    const move = await stage.pick(q.pos, from, to);
    if (this.phase !== "ask" || !this.app.isShowing(this)) return;
    if (!move) { this.stage.show(this.askScene()); return; }
    this.setMove(move, { slide: !dragged });
  }

  setMove(move, { slide = false, quiet = false } = {}) {
    this.move = move;
    this.stage.show(this.askScene(), { slide: slide && !!move });
    if (move) this.stage.knock(move);
    this.drawAnswer();
    if (move && !quiet && typing()) document.getElementById("idea").focus({ preventScroll: true });
  }

  hint() {
    if (this.hints >= this.q.hints.length) return;
    this.hints++;
    this.drawAnswer();
  }

  /** Show the answer. Without a move, only when the player says they don't know. */
  reveal(gaveUp = false) {
    const { q } = this;
    if (!this.move && !gaveUp) {
      const el = document.getElementById("mymove");
      el.classList.remove("nudge");
      void el.offsetWidth; // so the nudge plays again
      el.classList.add("nudge");
      el.firstElementChild.innerHTML = "Play your move on the board first, or say <b>I don't know</b>.";
      return;
    }
    this.phase = "reveal";
    this.revealedAt = Date.now();
    this.gaveUp = !this.move;
    this.judged = this.move ? this.judge(this.uci) : null;
    this.ticks = matchIdeas(this.idea, q.ideas || []);
    this.plan = 0; // the best one, whichever they chose: that's the news
    this.at = null;
    this.show({ slide: false });
    window.scrollTo(0, 0);
  }

  get uci() { return this.move ? moveToUci(this.move) : null; }

  /** What became of a move here (see judgeMove). */
  judge(uci) {
    if (!this.judgements.has(uci)) this.judgements.set(uci, judgeMove(this.q, uci));
    return this.judgements.get(uci);
  }

  /** Does the lesson leave out how good a move is, or what the answer to a bad one is? */
  lacks(j) {
    if (j.checking) return false;
    if (!j.cls) return j.plan < 0 && j.mistake < 0 && j.fine < 0 && !j.answer;
    return CLASSES[j.cls].worth < 2 && this.lineOf(j).length < 2 && this.q.pos.play(j.move).legalMoves().length > 0;
  }

  /** Then the browser's own Stockfish finds it. */
  async askStockfish(j) {
    const { q } = this, { analyst } = this.app, briefly = { depth: 14, movetime: 2500, multipv: 1 };
    const line = (ucis) => buildLine(q.pos, ucis.map((uci) => ({ uci })));
    j.checking = true;
    if (j === this.judged) this.redraw("verdict");
    try {
      const before = j.cls ? null : await analyst.search({ fen: q.pos.fen(), ...briefly });
      if (!this.app.isShowing(this) || !(j.cls || before)) throw new Error("interrupted"); // something else has Stockfish now
      const next = q.pos.play(j.move);
      let cp = next.inCheck() ? 99999 : 0, reply = []; // mate, or stalemate, when there's no answer
      if (next.legalMoves().length) {
        const after = await analyst.search({ fen: next.fen(), ...briefly });
        if (!after) throw new Error("interrupted");
        cp = -lineCp(after.lines[0]);
        reply = after.lines[0].pv;
      }
      j.line = line([j.uci, ...reply]);
      if (before) {
        const [top] = before.lines;
        Object.assign(j, gradeOf(lineCp(top), cp), { cp, star: { cp: lineCp(top), line: line(top.pv) } });
        j.worth = q.answers ? Math.min(1, CLASSES[j.cls].worth) : CLASSES[j.cls].worth;
      }
    } catch { /* it stays as it is */ }
    j.checking = false;
    if (!this.app.isShowing(this) || this.phase !== "reveal") return;
    if (j === this.judged) { this.redraw("verdict"); this.drawRating(); }
    const { id } = this.at || {}, { stage } = this;
    if (stage.ply === 1 && (id === `try:${j.uci}` || (id === "move" && j === this.judged))) { // (the pieces stay as they are: one may be in their hand)
      Object.assign(stage.scene, this.scene(id));
      stage.refresh();
    }
  }

  // ---------- The answer ----------

  revealHtml() {
    const lead = [this.verdictHtml(), this.isPractice ? this.answerHtml() : this.plansHtml(), this.ideasHtml()];
    const rest = (this.isPractice ? [this.peopleHtml()] : [this.opponentHtml(), this.mistakesHtml(), this.peopleHtml()]).filter(Boolean);
    return `<section class="reveal">
      <p class="asked">${rich(this.q.prompt)}</p>
      ${lead.filter(Boolean).join("")}
      ${rest.length ? `<section class="rest"><div class="rest-head"><h2>More on this position</h2><button type="button" class="link" data-act="all" id="all"></button></div>${rest.join("")}</section>` : ""}
      ${this.onwardHtml()}
    </section>
    <div class="ratebar" id="ratebar"></div>`;
  }

  /** A part that waits to be opened: its name, and in a few words what's in it. */
  fold(id, title, about, body) {
    return `<details class="fold" data-fold="${id}"${this.open.has(id) ? " open" : ""}><summary><b>${title}</b>${about ? `<small>${about}</small>` : ""}${icon("i-down")}</summary>
      <div class="fold-body">${body}</div></details>`;
  }

  /** The moves of a list, to name what's in a part: "...Nd5, ...Ne4". */
  names(list) { return list.map((m) => esc(moveName(this.q.pos, m.san))).join(", "); }

  /** What became of their move. */
  verdictHtml() {
    const { q, judged: j } = this;
    if (!j) {
      return `<section class="part verdict none" id="verdict"><h2>Your move</h2>
        <p>None this time. That's fine: see how a strong player would think about it, and it'll come back soon.</p></section>`;
    }
    const plan = j.plan >= 0 ? q.plans[j.plan] : null, mistake = j.mistake >= 0 ? q.mistakes[j.mistake] : null, fine = j.fine >= 0 ? q.alsoFine[j.fine] : null;
    const { words, tone } = verdictOf(q, j), head = words || (j.checking ? "Not in the notes: checking it…" : "This one isn't in the notes");
    let more = "";
    if (plan) {
      const which = `<button type="button" class="inline" data-act="plan" data-i="${j.plan}">${q.plans.length > 1 ? `plan ${j.plan + 1}, ` : ""}${esc(plan.name)}</button>`;
      more = `<p>${j.how === "first" ? "It starts" : "It serves the same plan as"} ${which}.</p>`;
    } else if (mistake && mistake.why) {
      more = `${mistake.tempting ? `<p><span class="lead">Why it's tempting</span> ${rich(mistake.tempting)}</p>` : ""}<p><span class="lead">Why it fails</span> ${rich(mistake.why)}</p>`;
    } else {
      const what = (fine && fine.why) || this.reason(j);
      if (what) more = `<p>${what === LOOKING ? `<span class="muted">${what}</span>` : rich(what)}</p>`;
    }
    const numbers = [];
    if (j.win !== null) {
      numbers.push(`Your chances after it: <b>${Math.round(j.win)}%</b>${j.best !== null && j.best - j.win >= 1 ? `, against ${Math.round(j.best)}% after the best move` : ""}.`);
    }
    const played = j.humans && playedBy(j.humans);
    if (played) numbers.push(esc(played));
    const line = this.lineOf(j);
    return `<section class="part verdict ${tone}" id="verdict" data-scene="move"><h2>Your move</h2>
      <p class="head"><b class="san">${esc(moveName(q.pos, j.san))}</b> <span>${head}.</span></p>
      ${more}
      <div class="ways">${line.length > 1 ? this.lineButton("move", line, plan ? "See the plan unfold" : tone === "bad" ? "See what happens" : "See how play goes on") : ""}
        <button type="button" class="line-btn" data-act="analyse-move">${icon("i-analyse")}<span><b>Analyse it</b><small>Try other moves, and see what Stockfish says</small></span></button></div>
      ${numbers.length ? `<p class="small">${numbers.join(" ")}</p>` : ""}</section>`;
  }

  /** Why a move isn't the best one, where the lesson doesn't say so itself: "" for the good ones. */
  reason(j) {
    const { q } = this, star = j.star || starOf(q);
    if (!star || !j.cls || CLASSES[j.cls].worth === 2) return "";
    if (j.checking) return LOOKING;
    return why({ line: j.line, best: star.line, you: q.side === "b" ? BLACK : WHITE, cp: j.cp, bestCp: star.cp, last: q.last });
  }

  /** The line that shows what becomes of a move: the lesson's own where it has one. */
  lineOf(j) {
    const { q } = this;
    if (j.mistake >= 0 && q.mistakes[j.mistake].line.length > 1) return q.mistakes[j.mistake].line;
    if (j.how === "first" && q.plans[j.plan].line.length > 1) return q.plans[j.plan].line;
    if (j.answer && q.line.length > 1 && q.line[0].uci === j.uci) return q.line;
    return j.line;
  }

  /** Their own words beside what a good answer mentions, ticked where they said it. */
  ideasHtml() {
    const { q } = this;
    const last = this.before && this.before.log && this.before.log[this.before.log.length - 1];
    const said = this.idea.trim();
    const words = said ? `<blockquote>${rich(said)}</blockquote>` : `<p class="muted">You didn't write anything this time.</p>`;
    let earlier = "";
    if (last && (last.idea || last.move)) {
      const m = last.move && q.pos.moveFromUci(last.move);
      const n = daysBetween(last.day, today());
      earlier = `<p class="small">${n === 0 ? "Earlier today" : n === 1 ? "Yesterday" : `${n} days ago`}: ${m ? `<b>${esc(moveName(q.pos, q.pos.san(m)))}</b>` : "no move"}${last.idea ? `, “${rich(last.idea)}”` : ""} (${RATED_WORDS[last.rating].toLowerCase()})</p>`;
    }
    if (!q.ideas || !q.ideas.length) return said || earlier ? `<section class="part" id="ideas"><h2>Your idea</h2>${words}${earlier}</section>` : "";
    const list = (legend) => `<fieldset class="ticks"><legend>${legend}</legend>
        ${q.ideas.map((i, n) => `<label class="tick"><input type="checkbox" data-tick="${n}"${this.ticks[n] ? " checked" : ""}><span>${rich(i.text)}</span></label>`).join("")}
      </fieldset>`;
    // Nothing written: nothing to compare, so the list waits too.
    if (!said) return `<section id="ideas">${this.fold("ideas", "What a good answer mentions", "tick what you had in mind", `${earlier}${list("Tick what you had in mind.")}`)}</section>`;
    return `<section class="part" id="ideas"><h2>Your idea</h2>
      <div class="beside"><div>${words}${earlier}</div>
      ${list("A good answer mentions these. Tick what you had in mind.")}</div></section>`;
  }

  opponentHtml() {
    const { q } = this;
    const o = q.opponent;
    const threat = this.threatLine();
    if (!o && !threat.length) return "";
    const line = o && o.line.length ? o.line : threat;
    const text = o && o.text ? paragraphs(o.text) : `<p>If it were ${this.them}'s move: ${rich(lineText(threat))}.</p>`;
    return this.fold("opponent", `What ${this.them} wants`, "", `<section class="part" id="opponent" data-scene="opponent">
      <div class="prose">${text}</div>
      ${line.length ? this.lineButton("opponent", line, o && o.line.length ? "See what happens if you do nothing" : "See the threat")
    : o.arrows.length || o.squares.length ? this.sceneButton("opponent", "Show it on the board") : ""}</section>`);
  }

  /** What the opponent would play if it were their move, when the lesson doesn't show it itself. */
  threatLine() {
    if (this.threat === undefined) {
      const { q } = this;
      const threat = !(q.opponent && q.opponent.line.length) && Array.isArray(q.evidence.threat) ? q.evidence.threat : [];
      const pos = threat.length ? passed(q.pos) : null;
      this.threat = pos ? buildLine(pos, threat) : [];
    }
    return this.threat;
  }

  plansHtml() {
    const { q } = this;
    if (!q.plans.length) return "";
    return `<section class="plans" id="plans"><h2>${q.plans.length > 1 ? "The plans" : "The plan"}${q.plans.length > 1 ? `<span class="keys">keys <kbd>1</kbd>–<kbd>${q.plans.length}</kbd></span>` : ""}</h2>
      ${q.plans.map((p, i) => this.planHtml(p, i)).join("")}${this.fineHtml()}</section>`;
  }

  /** Sound moves that are neither a plan nor a mistake, in brief (without the one they played: that's at the top). */
  fineHtml() {
    const { q, judged: j } = this;
    const rest = q.alsoFine.filter((_, i) => !j || i !== j.fine);
    return rest.length ? this.fold("fine", "Also fine", this.names(rest), rest.map((m) => `<p><b>${esc(moveName(q.pos, m.san))}</b> ${rich(m.why)}</p>`).join("")) : "";
  }

  planHtml(p, i) {
    const { q, judged: j } = this;
    const open = i === this.plan, mine = j && j.plan === i;
    const points = (list) => { const known = list.filter(([, t]) => t); return known.length ? `<dl class="points">${known.map(([k, t]) => `<div><dt>${k}</dt><dd>${rich(t)}</dd></div>`).join("")}</dl>` : ""; };
    const when = points([["Choose it when", p.chooseWhen], ["It fails when", p.failsWhen]]);
    const evidence = open ? planEvidence(p, this.you) : "";
    return `<article class="plan${open ? " open" : ""}" id="plan-${i}" data-scene="plan:${i}">
      <h3><button type="button" class="plan-head" data-act="plan" data-i="${i}" aria-expanded="${open}">
        <span class="plan-no">${i + 1}</span><span class="plan-name">${esc(p.name)}${mine ? '<span class="you">you</span>' : ""}</span>
        <span class="plan-tags">${[q.plans.length > 1 && TAGS[p.tag], p.style && esc(p.style)].filter(Boolean).join(" · ")}</span>${icon("i-down")}
      </button></h3>
      ${!open ? "" : `<div class="plan-body">
        <div class="prose">${paragraphs(p.idea)}</div>
        ${p.line.length ? this.lineButton(`plan:${i}`, p.line, "Step through it") : ""}
        ${points([["When it has worked", p.goal]])}
        ${when || evidence ? `<div class="folds">${when ? this.fold("when", [p.chooseWhen && "When to choose it", p.failsWhen && (p.chooseWhen ? "when it fails" : "When it fails")].filter(Boolean).join(", "), "", when) : ""}
        ${evidence ? this.fold("numbers", "How it does in games", "", `<div class="evidence">${evidence}</div>`) : ""}</div>` : ""}
        <button type="button" class="soft" data-act="play" data-i="${i}">${icon("i-play")}Play this plan out against Maia</button>
      </div>`}</article>`;
  }

  mistakesHtml() {
    const { q } = this;
    // The one they played is already explained at the top.
    const rest = q.mistakes.map((m, i) => ({ m, i })).filter(({ i }) => !this.judged || i !== this.judged.mistake);
    if (!rest.length) return "";
    return this.fold("mistakes", "What goes wrong", this.names(rest.map(({ m }) => m)), `<div class="mistakes" id="mistakes">
      ${rest.map(({ m, i }) => `<article class="part mistake" id="mistake-${i}" data-scene="mistake:${i}">
        <p class="head"><b class="san">${esc(moveName(q.pos, m.san))}</b> ${m.humans ? `<span class="small">${esc(playedBy(m.humans))}</span>` : ""}</p>
        ${m.tempting ? `<p><span class="lead">Why it's tempting</span> ${rich(m.tempting)}</p>` : ""}
        ${m.why ? `<p><span class="lead">Why it fails</span> ${rich(m.why)}</p>` : ""}
        ${this.lineButton(`mistake:${i}`, m.line, "See what happens")}
      </article>`).join("")}</div>`);
  }

  peopleHtml() {
    const { q } = this;
    const html = [peoplePlay(q, this.judged), realGames(q.evidence.games, this.you), modelGames(q.evidence.model, "Games that reached this")].filter(Boolean).join("");
    return html ? this.fold("people", "What people do here", "the moves by rating, and real games", `<div class="evidence people-play" id="people">${html}</div>`) : "";
  }

  /** Practice: the answer, why, and the pattern it's an example of. */
  answerHtml() {
    const { q } = this;
    const p = this.app.course.pattern(`${q.chapter.id}/${q.pattern}`);
    const from = q.from ? `<p class="small">${link(q.url, esc(q.from))}</p>` : q.url ? `<p class="small">${link(q.url, "Where it's from")}</p>` : "";
    const others = q.answers.slice(1).map((uci) => q.pos.moveFromUci(uci)).filter(Boolean).map((m) => moveName(q.pos, q.pos.san(m)));
    return `<section class="part answer" id="answer" data-scene="answer"><h2>The answer</h2>
      <p class="head"><b class="san">${esc(moveName(q.pos, q.pos.san(q.pos.moveFromUci(q.answers[0]))))}</b>${others.length ? ` <span>or ${esc(others.join(", "))}</span>` : ""}</p>
      <div class="prose">${paragraphs(q.why)}</div>
      ${q.line.length ? this.lineButton("answer", q.line, "Step through it") : ""}${from}</section>
      ${q.pattern ? `<section class="part pattern"><h2>The pattern</h2><p class="head">${esc(p.name)}</p>
        ${p.rule ? `<p class="rule">${rich(p.rule)}</p>` : ""}
        ${p.signs.length || p.notWhen.length ? this.fold("pattern", p.notWhen.length ? "What gives it away, when it's wrong" : "What gives it away", "", `${bullets(p.signs, "signs")}${bullets(p.notWhen, "nots")}`) : ""}</section>` : ""}`;
  }

  onwardHtml() {
    return `<div class="onward">
      <button type="button" class="soft" data-act="play">${icon("i-play")}Play this position against Maia</button>
      ${analyseButton("Analyse what's on the board", "soft")}
      ${this.from ? `<p class="small">${this.from}</p>` : ""}</div>`;
  }

  /** A line's first moves, as the button that starts stepping through it. */
  lineButton(scene, line, label) {
    if (!line.length) return "";
    const n = Math.min(line.length, 5);
    return `<button type="button" class="line-btn" data-act="line" data-line="${scene}">${icon("i-next")}<span><b>${label}</b><small>${esc(lineText(line, 0, n))}${line.length > n ? " …" : ""}</small></span></button>`;
  }

  sceneButton(scene, label) {
    return `<button type="button" class="line-btn" data-act="scene" data-line="${scene}">${icon("i-next")}<span><b>${label}</b></span></button>`;
  }

  // ---------- The board after the reveal ----------

  firstScene() { return this.judged ? "move" : this.isPractice ? "answer" : this.q.plans.length ? "plan:0" : "opponent"; }

  scene(id) {
    const { q, judged: j } = this;
    const [kind, n] = id.split(":");
    const base = {
      id, side: q.side, place: q, arrows: [], squares: [], line: [], numbers: true,
      canMove: (ply) => ply === 0, onPlay: (move) => this.tryMove(move),
      onStep: () => { this.at = { id, ply: this.stage.ply }; },
    };
    const glance = (what) => `<span class="muted">${what}</span>`;
    if (kind === "move" && j) {
      const line = this.lineOf(j);
      const bare = line === j.line ? glance(j.checking ? "Checking your move…" : "Best play for both sides from here.") : j.mistake >= 0 ? glance("Step on to see what happens.") : "";
      return { ...base, label: `Your move: ${moveName(q.pos, j.san)}`, line, bare, note: glance("The position in the question. Try any other move on the board.") };
    }
    if (kind === "opponent") {
      const o = q.opponent || { arrows: [], squares: [], line: [] };
      const threat = this.threatLine();
      if (o.line.length || !threat.length) return { ...base, label: `What ${this.them} wants`, arrows: o.arrows, squares: o.squares, line: o.line, note: o.line.length ? glance("If you do nothing about it…") : "" };
      return { ...base, label: `What ${this.them} wants`, place: { pos: threat[0].before, last: q.last }, arrows: o.arrows, squares: o.squares, line: threat, canMove: null, note: glance(`If it were ${this.them}'s move…`) };
    }
    if (kind === "plan" && q.plans[n]) {
      const p = q.plans[n];
      return {
        ...base, label: `${q.plans.length > 1 ? `Plan ${Number(n) + 1}: ` : ""}${p.name}`, arrows: p.arrows, squares: p.squares, line: p.line,
        note: glance(p.line.length ? "The plan at a glance. Step through it with the arrows." : "The plan at a glance."),
        end: `<button type="button" class="link" data-act="play" data-i="${n}">Play on from here against Maia</button>`,
      };
    }
    if (kind === "mistake" && q.mistakes[n]) {
      const m = q.mistakes[n];
      return { ...base, label: `${moveName(q.pos, m.san)}?`, arrows: m.arrows, squares: m.squares, line: m.line, bare: glance("Step on to see what happens.") };
    }
    if (kind === "answer") return { ...base, label: "The answer", arrows: q.arrows, squares: q.squares, line: q.line, note: glance("Step through it with the arrows.") };
    if (kind === "try") return this.tryScene(n, base);
    return { ...base, label: "The question", note: glance("Try any move on the board.") };
  }

  /** Put a part of the answer on the board. ply null: where it's best begun. */
  activate(id, ply = null, { slide = true } = {}) {
    const tried = id.startsWith("try:") ? this.judge(id.slice(4)) : null;
    if (tried && this.lacks(tried)) this.askStockfish(tried);
    const scene = this.scene(id);
    const start = ply ?? (id === "move" ? 1 : 0);
    this.stage.show(scene, { ply: start, slide: slide && start > 0 });
    this.at = { id, ply: this.stage.ply };
    for (const el of this.panel.querySelectorAll("[data-scene]")) el.classList.toggle("on", el.dataset.scene === id);
  }

  /** Another move from the question's position: the plan or mistake it is, or what the table says of it. */
  tryMove(move) {
    const { q } = this;
    const uci = moveToUci(move), plan = (q.plans || []).findIndex((p) => p.uci === uci), mistake = (q.mistakes || []).findIndex((m) => m.uci === uci);
    this.stage.knock(move);
    if (plan >= 0) { this.openPlan(plan, 1); return; }
    if (mistake >= 0) {
      this.unfold("mistakes");
      this.activate(`mistake:${mistake}`, 1, { slide: false });
      this.app.bringUp(document.getElementById(`mistake-${mistake}`));
      return;
    }
    this.activate(`try:${uci}`, 1, { slide: false });
  }

  tryScene(uci, base) {
    const { q } = this;
    const j = this.judge(uci);
    if (!j) return this.scene("question");
    const line = j.line.map((x) => ({ ...x }));
    const plan = j.plan >= 0 ? q.plans[j.plan] : null, fine = j.fine >= 0 ? q.alsoFine[j.fine] : null;
    const words = j.answer ? "That's the move" : plan ? `It serves the same plan as ${plan.name}` : fine ? "A fine move" : j.cls ? CLASSES[j.cls].words : j.checking ? "Not in the notes: checking it…" : "This one isn't in the notes";
    const more = plan ? "" : (fine && fine.why) || this.reason(j);
    line[0].html = `<b>${esc(words)}${/…$/.test(words) ? "" : "."}</b>${more ? ` ${rich(more)}` : ""}${j.win !== null ? ` Your chances: ${Math.round(j.win)}%${j.best !== null && j.best - j.win >= 1 ? `, against ${Math.round(j.best)}% after the best move` : ""}.` : ""}`;
    return { ...base, label: `You try ${moveName(q.pos, j.san)}`, line, bare: `<span class="muted">Best play for both sides from here.</span>`, note: `<span class="muted">Try any other move on the board.</span>` };
  }

  openPlan(i, ply = null) {
    if (!this.q.plans || !this.q.plans[i]) return;
    const was = this.plan;
    this.plan = i;
    for (const n of new Set([was, i])) {
      const el = document.getElementById(`plan-${n}`);
      if (el) el.outerHTML = this.planHtml(this.q.plans[n], n);
    }
    this.drawAll();
    this.activate(`plan:${i}`, ply, { slide: ply !== null });
    this.app.bringUp(document.getElementById(`plan-${i}`));
  }

  // ---------- The parts that wait to be opened ----------

  unfold(id) {
    const el = this.panel.querySelector(`[data-fold="${id}"]`);
    if (!el) return null;
    this.open.add(id);
    el.open = true;
    this.drawAll();
    return el;
  }

  /** One was opened or closed by hand. */
  toggled(el) {
    const id = el.dataset.fold;
    if (!el.isConnected || el.open === this.open.has(id)) return; // it was drawn that way, or opened from here
    if (el.open) this.open.add(id); else this.open.delete(id);
    if (el.open && id === "opponent") this.activate("opponent");
    this.drawAll();
  }

  /** Is there a part that's still closed? */
  get closed() { return [...this.panel.querySelectorAll("[data-fold]")].some((d) => !this.open.has(d.dataset.fold)); }

  /** Open everything there is, or close it again. */
  openAll(yes = this.closed) {
    this.open = new Set(yes ? FOLDS : []);
    for (const d of this.panel.querySelectorAll("[data-fold]")) d.open = yes;
    this.drawAll();
  }

  /** The button for that. */
  drawAll() {
    const b = document.getElementById("all");
    if (b) b.textContent = this.closed ? "Open all" : "Close all";
  }

  redraw(id) {
    const el = document.getElementById(id);
    if (!el || id !== "verdict") return;
    const on = el.classList.contains("on");
    el.outerHTML = this.verdictHtml();
    if (on) document.getElementById(id).classList.add("on");
  }

  // ---------- Rating ----------

  get worth() { return this.judged ? this.judged.worth : null; }
  /** The help they had: hints, and Stockfish's answer. */
  get helped() { return this.hints + (this.looked ? 1 : 0); }
  get rated() { return this.rating || defaultRating({ worth: this.worth, ticks: this.ticks, hints: this.helped, gaveUp: this.gaveUp }); }

  record() {
    return answered(this.before && { ...this.before }, { rating: this.rated, move: this.uci, idea: this.idea.trim(), hints: this.helped });
  }

  drawRating() {
    const el = document.getElementById("ratebar");
    if (!el) return;
    const rated = this.rated;
    el.innerHTML = `<div class="rate" role="radiogroup" aria-label="How did it go?">
        ${RATED.map((r) => `<button type="button" role="radio" class="${r}" aria-checked="${r === rated}" data-act="rate" data-rating="${r}">${RATED_WORDS[r]}</button>`).join("")}
      </div>
      <button type="button" class="primary" data-act="next">${esc(this.nextLabel)}<kbd>Enter</kbd></button>
      <p class="small">Comes back ${whenDue(this.record().due)}.</p>`;
  }

  /** Keep the answer with its rating (again if it changes: it replaces the one kept before). */
  save() {
    if (this.phase !== "reveal") return;
    const { q, app } = this;
    app.store.items[q.key] = { ...this.record(), ch: q.chapter.id, le: q.lesson.id, kind: q.kind, pat: q.patterns };
    this.saved = true;
    app.save();
  }

  // ---------- What the player does ----------

  act(name, el) {
    const i = el && el.dataset.i !== undefined ? Number(el.dataset.i) : null;
    if (name === "reveal") this.reveal();
    else if (name === "giveup") this.reveal(true);
    else if (name === "hint") this.hint();
    else if (name === "unmove") this.setMove(null);
    else if (name === "plan") { if (el.classList.contains("plan-head") && i === this.plan && this.at && this.at.id === `plan:${i}`) this.activate(`plan:${i}`); else this.openPlan(i); }
    else if (name === "line") { this.activate(el.dataset.line, 1); }
    else if (name === "scene") this.activate(el.dataset.line);
    else if (name === "all") this.openAll();
    else if (name === "rate") { this.rating = el.dataset.rating; this.drawRating(); if (this.saved) this.save(); }
    else if (name === "next") this.next();
    else if (name === "play") this.play(i);
    else if (name === "analyse") this.analyse();
    else if (name === "analyse-move") { this.activate("move", 1); this.analyse(); }
    else return false;
    return true;
  }

  /** A tap on a part of the answer (not on something in it) puts that part on the board. */
  tap(el) {
    const part = el.closest("[data-scene]");
    if (part && this.phase === "reveal" && this.at && this.at.id !== part.dataset.scene) this.activate(part.dataset.scene);
  }

  input(el) { if (el.id === "idea") this.idea = el.value; }

  change(el) {
    if (el.dataset.tick === undefined) return;
    this.ticks[Number(el.dataset.tick)] = el.checked;
    this.drawRating();
    if (this.saved) this.save();
  }

  key(e) {
    const typingNow = e.target instanceof HTMLTextAreaElement;
    if (this.phase === "ask") {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        if (typingNow && !typing()) e.target.blur(); // a phone's "done": put the keyboard away
        else this.reveal();
        return true;
      }
      if (typingNow) { if (e.key === "Escape") { e.target.blur(); return true; } return false; }
      if (e.key === "h") { this.hint(); return true; }
      if ((e.key === "Escape" || e.key === "Backspace") && this.move) { this.setMove(null); return true; }
      return false;
    }
    if (e.key === "Enter") {
      if (Date.now() - this.revealedAt > 700) this.next(); // not the Enter that revealed it, held down
      return true;
    }
    if (/^[1-9]$/.test(e.key) && this.q.plans && this.q.plans[e.key - 1]) { this.openPlan(e.key - 1); return true; }
    if (e.key === "0" && this.judged) { this.activate("move"); this.app.bringUp(document.getElementById("verdict")); return true; }
    if (e.key === "o" && this.unfold("opponent")) { this.activate("opponent"); this.app.bringUp(document.getElementById("opponent").closest(".fold")); return true; }
    if (e.key === "m" && this.unfold("mistakes")) { this.app.bringUp(document.getElementById("mistakes").closest(".fold")); return true; }
    if (e.key === "a") { this.openAll(); return true; }
    const rate = { z: "missed", x: "partly", c: "got" }[e.key];
    if (rate) { this.rating = rate; this.drawRating(); if (this.saved) this.save(); return true; }
    return false;
  }

  next() {
    this.save();
    const { rated } = this;
    this.app.looked.delete(this.q.key); // (the next time it's asked is another day)
    this.onNext(rated);
  }

  /** Play on against Maia, from the question or from the end of a plan. */
  play(i = null) {
    const plan = i !== null && this.q.plans ? this.q.plans[i] : null;
    this.save();
    this.app.playOut({
      ...this.historyTo(plan ? plan.line : []), side: this.q.side,
      title: plan ? plan.name : this.isPractice ? "The practice position" : "The question's position",
      goal: plan ? plan.goal : "", idea: plan ? plan.idea : "",
      plans: plan || !this.q.plans ? [] : this.q.plans.map((p) => ({ name: p.name, goal: p.goal })),
    });
  }

  /** The analysis, from the position on the board now. Coming back, they find all this as it is. */
  analyse() {
    const asking = this.phase === "ask";
    this.save();
    this.app.analyse({ ask: this.q, answered: !asking, hidden: asking ? "now" : "", question: this.snapshot() });
  }

  /** How a position was reached, for Maia (which looks at the moves before) and for stepping back: { fen, history }. */
  historyTo(line) {
    const { q } = this;
    return { fen: q.path ? null : q.pos.fen(), history: [...(q.path || []), ...line.map((x) => x.uci)] };
  }

  leave() { this.save(); }
}
