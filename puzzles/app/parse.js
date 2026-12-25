// Sets of the player's own, from a text they paste or a file they open: rows of Lichess's puzzle file, lines with a
// position (FEN) and its moves, or a set that was saved to a file, here or in Chessbird. What can't be used is reported with
// the number of its line and the reason, in plain words. And a set written out as such a file.
// No DOM here, so the tests can run it in Node.
import { KING, isAttacked, moveToUci, parseSquare } from "../../js/rules.js";
import { moveFromSan, position, sanTokens } from "../../coach/app/chess.js";
import { hashOf, isId, slugOf } from "./pack.js";
import { KINDS, plainPuzzle, readPuzzle } from "./puzzle.js";

/** What the text can be, for the choice on the screen. */
export const FORMATS = [["auto", "Find out"], ["lichess", "Lichess's puzzle file"], ["lines", "Positions with moves"], ["set", "A set saved to a file"]];
/** The most puzzles read at once: more wouldn't fit in the browser's storage, and playing them all through takes time. */
export const MOST = 3000;

const COLUMNS = ["puzzleid", "fen", "moves", "rating", "ratingdeviation", "popularity", "nbplays", "themes", "gameurl", "openingtags"];
const looksLikeFen = (s) => /^"?\s*[1-8a-zA-Z]+(\/[1-8a-zA-Z]+){7}\s+[wb]\b/.test(s || "");
const list = (x) => (Array.isArray(x) ? x : []);
const text = (x) => (typeof x === "string" ? x.trim() : "");
/** A whole game (PGN): what's said about it in brackets, or its moves from the first on. */
const isGame = (s) => /^\s*(\[\s*\w+\s+"|1\.\s*(O-O|[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8])([\s+#!?-]|$))/.test(s);
const splitCut = (line) => (line.split(";").length > line.split(",").length ? ";" : ","); // (some spreadsheets write semicolons)

/** The cells of a row in a CSV file; a quoted one can have commas in it, and quotes written twice. */
function cellsOf(row, cut) {
  const out = [];
  let cell = "", quoted = false;
  for (let i = 0; i < row.length; i++) {
    const c = row[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (row[i + 1] === '"') { cell += c; i++; } else quoted = false;
    } else if (c === '"' && !cell.trim()) { quoted = true; cell = ""; } else if (c === cut) { out.push(cell.trim()); cell = ""; } else cell += c;
  }
  return [...out, cell.trim()];
}

/** The columns a header names, or null if it isn't one. */
function headerOf(line) {
  const names = cellsOf(line, splitCut(line)).map((c) => c.toLowerCase().replace(/[\s_]/g, ""));
  return names.includes("fen") && names.includes("moves") ? names : null;
}

/** What a text is: "lichess", "lines", "set", "game" (that's no use here), or "" if nothing in its first lines says so. */
export function formatOf(whole) {
  if (isGame(whole)) return "game";
  if (/^\s*[{[]/.test(whole)) return "set";
  for (const line of whole.split(/\r\n|\n|\r/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#")).slice(0, 20)) {
    const cells = cellsOf(line, splitCut(line));
    if (headerOf(line) || (/puzzleid/i.test(line) && /fen/i.test(line)) || cells.length >= 8 || (!looksLikeFen(cells[0]) && looksLikeFen(cells[1]))) return "lichess";
    if (looksLikeFen(line) && /[,;|\t]/.test(line)) return "lines";
  }
  return "";
}

// ---------- One puzzle ----------

const CASTLED = { e1h1: "e1g1", e1a1: "e1c1", e8h8: "e8g8", e8a8: "e8c8" }; // some programs write castling as the king taking its rook

/** The move a word names: UCI ("g1f3", "e7e8q") or as it's written down ("Nf3", "e8=Q"). */
function moveOf(pos, word) {
  const [, from, to, promotion = ""] = /^([a-h][1-8])-?([a-h][1-8])=?([nbrqNBRQ])?[+#!?]*$/.exec(word) || [];
  if (!from) return moveFromSan(pos, word);
  const uci = from + to + promotion.toLowerCase();
  return pos.moveFromUci(uci) || ((pos.board[parseSquare(from)] & 7) === KING && CASTLED[uci] ? pos.moveFromUci(CASTLED[uci]) : null);
}

/** A position and its moves, played through: { fen, moves (UCI) }, or { why } it can't be. */
function playThrough(fen, words, setup) {
  if (!text(fen) || !words.length) return { why: "The position or the moves are missing." };
  // What's missing at the end of a FEN (castling, en passant, the counters) goes without saying.
  const [board, turn, castling = "-", ep = "-", half = "0", full = "1"] = text(fen).split(/\s+/), start = /^[wb]$/.test(turn) ? position([board, turn, castling, ep, half, full].join(" ")) : null;
  if (!start) return { why: "That isn't a position." };
  if (isAttacked(start.board, start.kingSquare(1 - start.turn), start.turn)) return { why: "It can't be that side's move: the other one is in check." };
  const moves = [];
  let pos = start;
  for (const word of words) {
    const move = moveOf(pos, word);
    if (!move) return { why: `${word.slice(0, 20)} can't be played there.` };
    moves.push(moveToUci(move));
    pos = pos.play(move);
  }
  return moves.length > setup ? { fen: start.fen(), moves } : { why: "It only has the other side's move." };
}

/** A puzzle of Chessbird's in our form. */
export const fromChessbird = (p) => ({ id: p.id, fen: p.fen, moves: p.moves, setup: p.setupMoveFirst === true ? 1 : 0, rating: p.rating, themes: p.themes, url: /^lichess_/.test(p.id) ? "" : p.sourceUrl });

// ---------- A whole text ----------

/**
 * Puzzles from a text. format: see FORMATS; setup: in lines of a position and moves, the first move is the other side's. Gives {
 *   format (see formatOf), title, blurb, kind, side, source (what a file says about its set),
 *   puzzles (as in a set's file, ready for store.addSet), errors: [{ line, why }], unit ("line", or "puzzle": what the number counts),
 *   doubles (how many came twice), left (lines that weren't looked at, because there are enough puzzles) }
 */
export function readText(whole, { format = "auto", setup = false } = {}) {
  const all = String(whole ?? "").replace(/^\uFEFF/, ""), kind = format === "auto" || isGame(all) ? formatOf(all) : format;
  const out = { format: kind, title: "", blurb: "", kind: "tactics", side: "", source: null, puzzles: [], errors: [], unit: "line", doubles: 0, left: 0 };
  const seen = new Set(), ids = new Set(), wrong = (line, why) => { out.errors.push({ line, why }); };

  const add = (line, raw, words) => {
    if (out.puzzles.length >= MOST) { out.left++; return; }
    const first = Number.isInteger(raw.setup) && raw.setup > 0 ? raw.setup : 0, { why, fen, moves } = playThrough(raw.fen, words, first);
    if (why) { wrong(line, why); return; }
    const same = [...fen.split(" ").slice(0, 4), first, ...moves].join(" ");
    if (seen.has(same)) { out.doubles++; return; }
    seen.add(same);
    // Without an id of its own, one from what's in it: the same puzzle always has the same one, and what was done with it is found again.
    const id = isId(raw.id) && !ids.has(raw.id) ? raw.id : `own_${hashOf(same)}`, puzzle = readPuzzle({ ...raw, id, fen, moves });
    if (!puzzle) { wrong(line, "That isn't a puzzle."); return; }
    ids.add(id);
    out.puzzles.push(plainPuzzle(puzzle));
  };

  if (kind === "game") wrong(1, "That's a game. What goes in here are positions to solve: each line a position (FEN), a comma and the moves.");
  else if (kind === "set") readFile(all, out, add, wrong);
  else if (kind === "lichess" || kind === "lines") {
    let columns = null, cut = ",";
    all.split(/\r\n|\n|\r/).forEach((row, i) => {
      const line = row.trim();
      if (!line || line.startsWith("#")) return;
      if (kind === "lines") {
        const at = line.search(/[,;|\t]/), bare = (s) => s.trim().replace(/^"+|"+$/g, "").trim();
        if (at < 0) wrong(i + 1, "There's no comma between the position and the moves.");
        else add(i + 1, { fen: bare(line.slice(0, at)), setup: setup ? 1 : 0 }, sanTokens(line.slice(at + 1).replace(/[,;|\t"]/g, " ")));
        return;
      }
      if (!columns) {
        cut = splitCut(line);
        columns = headerOf(line);
        if (columns) return;
        columns = COLUMNS;
      }
      const cells = cellsOf(line, cut), cell = (name) => cells[columns.indexOf(name)] || "", id = cell("puzzleid");
      add(i + 1, { id: id && `lichess_${id}`, fen: cell("fen"), setup: 1, rating: Number(cell("rating")), themes: cell("themes").split(/[\s,]+/) }, sanTokens(cell("moves")));
    });
  } else if (all.trim()) wrong(1, "This doesn't look like puzzles. Each line needs a position, a comma and the moves.");
  return out;
}

/** A file with a set in it, from here or from Chessbird (or only a list of puzzles). */
function readFile(all, out, add, wrong) {
  let raw = null;
  try { raw = JSON.parse(all); } catch { wrong(1, "This isn't a whole file: it's damaged, or a part of it is missing."); return; }
  if (raw && (raw.schema === "woodpecker-backup@1" || raw.kind === "puzzles-progress")) { wrong(1, "This is a backup of everything, not a set. Open it as a backup."); return; }
  const theirs = !!raw && raw.schema === "woodpecker-set@1", puzzles = Array.isArray(raw) ? raw : list(raw && raw.puzzles);
  if (!puzzles.length) { wrong(1, "There are no puzzles in it."); return; }
  out.unit = "puzzle";
  if (!Array.isArray(raw)) {
    Object.assign(out, { title: text(raw.title), blurb: text(theirs ? raw.description : raw.blurb), kind: KINDS.includes(raw.kind) ? raw.kind : "tactics" });
    if (!theirs) Object.assign(out, { side: raw.side === "w" || raw.side === "b" ? raw.side : "", source: raw.source || null });
  }
  puzzles.forEach((x, i) => {
    const p = theirs && x && typeof x === "object" ? fromChessbird(x) : x;
    if (!p || typeof p !== "object") wrong(i + 1, "That isn't a puzzle.");
    else add(i + 1, p, (Array.isArray(p.moves) ? p.moves : text(p.moves).split(/\s+/)).filter((m) => typeof m === "string" && m));
  });
}

/** A set as a file that readText reads back: { name, text }, with a puzzle to a line. */
export function setFile(set) {
  const { id, title, blurb, kind, side, source, puzzles } = set, head = { v: 1, id, title, ...(blurb ? { blurb } : {}), kind, ...(side ? { side } : {}), ...(source ? { source } : {}) };
  return { name: `${slugOf(title) || "puzzles"}.json`, text: `${JSON.stringify(head, null, 2).slice(0, -2)},\n  "puzzles": [\n${puzzles.map((p) => `    ${JSON.stringify(plainPuzzle(p))}`).join(",\n")}\n  ]\n}\n` };
}
