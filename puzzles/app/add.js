// A set of your own: paste puzzles, or open a file, see at once what could be read and what couldn't, and keep it. And what
// was done in Chessbird, from its backup.
import { lineText } from "../../coach/app/chess.js";
import { esc, plural, thousands } from "../../coach/app/text.js";
import { answerOffer, isBackup, loadProgress, lookForChessbird, offerHtml } from "./files.js";
import { FORMATS, readText } from "./parse.js";
import { readPuzzle } from "./puzzle.js";
import { puzzlesWord } from "./words.js";

const SHOWN = 6;     // puzzles, and lines that couldn't be read, before "and 12 more"
const SIZES = [50, 100, 200, 500];
const LONGEST = 3e6; // letters read from a file with a puzzle to a line: far more than fits (Lichess's whole one has a gigabyte)
const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;

export class AddView {
  constructor(app) {
    this.app = app;
    this.blank();
  }

  /** text: what's to be read; file: the name of the file it's from ("" when it was pasted). */
  blank() { Object.assign(this, { text: "", file: "", format: "auto", setup: false, title: "", named: false, most: 0, read: null }); }

  mount() {
    const { app } = this;
    app.layout("page");
    app.header({ title: "Add a set of your own", back: "#/puzzles", search: false });
    app.showing = this;
    this.draw();
    lookForChessbird(app).then((found) => { if (found && app.showing === this) this.offer(); });
    return false;
  }

  offer() { document.getElementById("offer").innerHTML = offerHtml(this.app); }

  draw() {
    const { app } = this;
    app.page.innerHTML = `<div class="chapter-page add-page">
      <h1>Add a set of your own</h1>
      <p class="intro">Paste puzzles here, one to a line, or open a file: rows of Lichess's puzzle file, positions (FEN) with their moves, or a set that was saved from here or from Chessbird.</p>
      <label class="idea-label" for="puzzle-text">The puzzles</label>
      <textarea id="puzzle-text" class="idea puzzle-text" rows="4" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1, Rd8#">${this.file ? "" : esc(this.text)}</textarea>
      <div class="actions"><button type="button" class="soft" data-act="open-file">Open a file</button><button type="button" class="link" data-act="blank">Clear it</button>
        <input id="puzzle-file" type="file" accept=".csv,.txt,.json,.epd,text/plain,text/csv,application/json" hidden></div>
      <details class="fold" data-fold="how"${this.how ? " open" : ""}><summary><b>If it's read the wrong way</b><small>what it is, and whose the first move is</small>${icon("i-down")}</summary><div class="fold-body">
        <div class="pick"><span id="pick-format">It is</span><div class="chips" role="radiogroup" aria-labelledby="pick-format">${FORMATS.map(([id, words]) => `<button type="button" role="radio" data-act="format" data-v="${id}" aria-checked="${id === this.format}">${esc(words)}</button>`).join("")}</div></div>
        <label class="tick"><input type="checkbox" id="setup-first"${this.setup ? " checked" : ""}><span>In positions with moves, the first move is the other side's, and is played for you</span></label></div></details>
      <div id="read" aria-live="polite"></div>
      <h2>From Chessbird</h2>
      <div id="offer">${offerHtml(app)}</div>
      <p class="small">What you did there comes over from a backup: in Chessbird, Settings, Export. A file with your progress from here can be loaded in the same way.</p>
      <div class="actions"><button type="button" class="soft" data-act="open-backup">Open a backup</button><input id="backup-file" type="file" accept="application/json,.json" hidden></div>
    </div>`;
    this.drawRead();
  }

  /** Read what's there, and show what came of it. */
  look() {
    this.read = this.text.trim() ? readText(this.text, { format: this.format, setup: this.setup }) : null;
    if (this.read && !this.named) this.title = this.read.title || this.file.replace(/\.\w+$/, "").replace(/[-_]+/g, " ").trim();
    this.most = 0;
    this.drawRead();
  }

  drawRead() {
    const el = document.getElementById("read"), { read, file } = this;
    if (!el) return;
    if (!read) { el.innerHTML = ""; return; }
    const { puzzles, errors, doubles, left, unit } = read, n = puzzles.length, some = puzzles.slice(0, SHOWN).map(readPuzzle).filter((p) => p && p.sound);
    const keep = this.most && this.most < n ? this.most : n, sizes = SIZES.filter((x) => x < n), Unit = unit === "puzzle" ? "Puzzle" : "Line";
    const whole = !n && errors.length === 1 && unit === "line" && !["lines", "lichess"].includes(read.format); // (what's said is about all of it, and not about a line)
    const line = (p) => `<li>${p.side === "b" ? "Black" : "White"} to move: <b>${esc(lineText(p.line.slice(p.setup, p.setup + 5)))}${p.line.length > p.setup + 5 ? " …" : ""}</b></li>`;
    el.innerHTML = `<h2>${n ? puzzlesWord(n) : "No puzzles yet"}</h2>${file ? `<p class="small">From the file ${esc(file)}</p>` : ""}
      ${n ? `<ul class="readable">${some.map(line).join("")}</ul>${n > some.length ? `<p class="small">and ${thousands(n - some.length)} more</p>` : ""}` : `<p class="muted">Nothing in there could be read as a puzzle.</p>`}
      ${doubles ? `<p class="small">${plural(doubles, "puzzle")} came twice and ${doubles === 1 ? "is" : "are"} kept once.</p>` : ""}
      ${left ? `<p class="small">That's as many as can be read at once: the ${thousands(left)} ${left === 1 ? `${unit} after them wasn't` : `${unit}s after them weren't`} looked at.</p>` : ""}
      ${whole ? `<p class="heads-up">${esc(errors[0].why)}</p>` : errors.length ? `<div class="heads-up"><b>${errors.length === 1 ? `One ${unit}` : `${thousands(errors.length)} ${unit}s`} couldn't be read</b><ul>${errors.slice(0, SHOWN).map((x) => `<li>${Unit} ${x.line}: ${esc(x.why)}</li>`).join("")}</ul>${errors.length > SHOWN ? `<p>and ${thousands(errors.length - SHOWN)} more</p>` : ""}</div>` : ""}
      ${n ? `<label class="idea-label" for="set-title">What should it be called?</label><input id="set-title" class="search" type="text" maxlength="80" autocomplete="off" value="${esc(this.title)}" placeholder="My set">
        ${sizes.length ? `<div class="pick"><span id="pick-most">Keep</span><div class="chips" role="radiogroup" aria-labelledby="pick-most">${[...sizes, n].map((x) => `<button type="button" role="radio" data-act="most" data-n="${x}" aria-checked="${x === keep}">${x === n ? `All ${thousands(n)}` : `The first ${x}`}</button>`).join("")}</div></div>` : ""}
        <div class="actions"><button type="button" class="primary" data-act="keep">Keep ${keep === 1 ? "it" : `these ${thousands(keep)}`}</button></div>` : ""}`;
  }

  act(name, el) {
    const { app } = this, { store } = app.puzzles;
    if (answerOffer(app, name)) this.offer();
    else if (name === "open-file") document.getElementById("puzzle-file").click();
    else if (name === "open-backup") document.getElementById("backup-file").click();
    else if (name === "blank") { this.blank(); this.draw(); document.getElementById("puzzle-text").focus(); }
    else if (name === "format") {
      this.format = el.dataset.v;
      for (const b of app.page.querySelectorAll('[data-act="format"]')) b.setAttribute("aria-checked", String(b === el));
      this.look();
    } else if (name === "most") { this.most = Number(el.dataset.n); this.drawRead(); }
    else if (name === "keep") {
      const { read, most } = this;
      if (!read) return true; // (it's kept already, and its page is on the way)
      const { id, why } = store.addSet({ ...read, title: this.title.trim(), puzzles: most ? read.puzzles.slice(0, most) : read.puzzles });
      if (!id) { app.toast(why, 6000); return true; }
      this.blank();
      app.toast("Saved. It's among your own sets now.", 4000);
      app.go(`#/puzzles/set/${encodeURIComponent(id)}`);
    } else return false;
    return true;
  }

  input(el) {
    if (el.id === "puzzle-text") {
      Object.assign(this, { text: el.value, file: "" });
      clearTimeout(this.waiting);
      this.waiting = setTimeout(() => this.look(), 250);
    } else if (el.id === "set-title") { this.title = el.value; this.named = !!el.value.trim(); }
  }

  async change(el) {
    const { app } = this;
    if (el.id === "setup-first") { this.setup = el.checked; this.look(); return; }
    if (el.type !== "file" || !el.files[0]) return;
    const [file] = el.files, whole = file.size <= LONGEST || /json$/i.test(file.name + file.type);
    const text = await (whole ? file : file.slice(0, LONGEST)).text().catch(() => "");
    const backup = el.id === "backup-file" || isBackup(text);
    el.value = "";
    if (backup) { if (await loadProgress(app, text)) app.go("#/puzzles"); return; }
    if (app.showing !== this) return;
    Object.assign(this, { text: whole ? text : text.slice(0, text.lastIndexOf("\n")), file: file.name, named: false });
    document.getElementById("puzzle-text").value = "";
    this.look();
    app.bringUp(document.getElementById("read"));
  }

  toggled(el) { if (el.dataset.fold === "how") this.how = el.open; }
  leave() { clearTimeout(this.waiting); }
}
