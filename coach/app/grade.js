// What became of an answer: how good the move was, which plan it belongs to, and which of the ideas the player's
// own words mention. No DOM here, so the tests can run it in Node.
import { buildLine } from "./chess.js";
import { isNumber } from "./text.js";

/** The classes of the built table (see coach/SCHEMA.md), best first: in plain words, and what they're worth. */
export const CLASSES = {
  best: { words: "As strong as anything here", worth: 2, up: 2 },
  good: { words: "A good move", worth: 2, up: 5 },
  ok: { words: "Playable, but you have better", worth: 1, up: 10 },
  inaccuracy: { words: "This gives something away", worth: 0, up: 20 },
  mistake: { words: "A mistake", worth: 0, up: 30 },
  blunder: { words: "A blunder", worth: 0, up: Infinity },
};

/** Winning chances (0-100) from a score in centipawns, both from the player's side (Lichess's formula). */
export const chances = (cp) => (cp >= 50000 ? 100 : cp <= -50000 ? 0 : 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1));

/** The class of a move that gives up `drop` points of winning chances. */
export const classOf = (drop) => Object.keys(CLASSES).find((c) => drop <= CLASSES[c].up);
/** The marks chess books use for the bad ones. */
export const GLYPHS = { inaccuracy: "?!", mistake: "?", blunder: "??" };

/** A move by two scores, both from the side that played it: { cls, best, win } (chances after the best move, and after this one). */
export function gradeOf(bestCp, cp) {
  const win = chances(cp), best = Math.max(chances(bestCp), win);
  return { cls: classOf(best - win), best, win };
}

const winOf = (row) => (!row || typeof row !== "object" ? null : isNumber(row.win) ? row.win : isNumber(row.cp) ? chances(row.cp) : null);

/** The best winning chances any move keeps, from the table, or null. */
export function bestWin(table) {
  const wins = Object.values(table || {}).map(winOf).filter((w) => w !== null);
  return wins.length ? Math.max(...wins) : null;
}

/**
 * What became of a move in a question (see readAsk and readPractice in course.js):
 * { uci, san, move, cls, cp (its score), win, best (winning chances after it and after the best move), plan and how ("first" or
 *   "also": the plan it starts), mistake (index in q.mistakes), fine (index in q.alsoFine), answer (practice: one of the answers),
 *   humans ({ rating: share }), line (the move, then how play goes on), worth (2 full marks, 1 half, 0 none, null not known) }
 */
export function judgeMove(q, uci) {
  const move = q.pos.moveFromUci(uci);
  if (!move) return null;
  const san = q.pos.san(move);
  const row = q.table && typeof q.table[uci] === "object" ? q.table[uci] : null;
  const win = winOf(row), best = bestWin(q.table);
  const cls = row && CLASSES[row.cls] ? row.cls : win !== null && best !== null ? classOf(best - win) : null;
  const plans = q.plans || [];
  let plan = plans.findIndex((p) => p.uci === uci), how = plan >= 0 ? "first" : null;
  if (plan < 0) { plan = plans.findIndex((p) => p.also.includes(uci)); how = plan >= 0 ? "also" : null; }
  const mistake = (q.mistakes || []).findIndex((m) => m.uci === uci);
  const fine = (q.alsoFine || []).findIndex((m) => m.uci === uci);
  const answer = !!q.answers && q.answers.includes(uci);

  // How play goes on: the table's reply (tolerating one that repeats the move itself).
  const reply = row && Array.isArray(row.reply) ? row.reply : [];
  let line = buildLine(q.pos, [{ uci }, ...reply]);
  if (line.length < 2 && reply.length > 1) line = buildLine(q.pos, [{ uci }, ...reply.slice(1)]);

  let worth = cls ? CLASSES[cls].worth : null;
  if (q.answers) worth = answer ? 2 : worth === null ? null : Math.min(worth, 1); // practice: another good move isn't the pattern
  else if (plan >= 0) worth = plans[plan].tag === "playable" ? Math.max(worth ?? 0, 1) : 2;
  else if (mistake >= 0) worth = 0;
  else if (fine >= 0) worth = Math.max(worth ?? 0, 1);
  return { uci, san, move, cls, cp: row && isNumber(row.cp) ? row.cp : null, win, best, plan, how, mistake, fine, answer, humans: row && row.maia ? row.maia : null, line, worth };
}

/** What a question's move is held up against, judged: the lesson's own (its main plan, or the answer) if that's as good as any, or else the best in the table. */
export function starOf(q) {
  const rows = Object.entries(q.table || {}).filter(([, r]) => r && isNumber(r.cp));
  const own = q.answers || (q.plans || []).filter((p) => p.tag === "main").map((p) => p.uci), top = rows.sort((a, b) => b[1].cp - a[1].cp)[0];
  const judged = [...own, top && top[0]].filter(Boolean).map((uci) => judgeMove(q, uci)).filter(Boolean);
  return judged.find((j) => j.cls && CLASSES[j.cls].worth === 2) || judged[0] || null;
}

/** What to say of a move in a question: { words ("" when nothing's known), tone ("good", "fair", "bad" or "none") }. */
export function verdictOf(q, j) {
  const tone = j.worth === 2 ? "good" : j.worth === 1 ? "fair" : j.worth === 0 ? "bad" : "none";
  const plan = j.plan >= 0 ? q.plans[j.plan] : null, worth = j.cls ? CLASSES[j.cls].worth : null;
  let words = j.cls ? CLASSES[j.cls].words : "";
  if (j.answer) words = "That's the move";
  else if (q.answers && worth === 2) words = "A good move, but not the point of this position";
  else if (plan && worth !== 2) words = { main: "The main move here", good: "A good move", playable: "Playable" }[plan.tag];
  else if (j.mistake >= 0 && worth !== 0) words = "Not a good idea here";
  else if (j.fine >= 0) words = "A fine move, if not the main idea here";
  return { words, tone };
}

// ---------- The player's own words ----------

const DIGITS = { one: 1, two: 2, three: 3, four: 4, for: 4, five: 5, six: 6, seven: 7, eight: 8, ate: 8 };
const LETTER_NAMES = { ay: "a", bee: "b", be: "b", see: "c", sea: "c", cee: "c", dee: "d", eff: "f", ef: "f", gee: "g", aitch: "h" };
const PIECES = { n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
// "c four" is c4, but "a two bishop attack", "be one step ahead" and "see for yourself" are just words.
const JUST_WORDS = { a: /^(one|two|three|four|for)$/, be: /^(one|two|for)$/, see: /^(one|two|for)$/ };

// Words that mean the same in a chess plan: every word of a row counts as its first (all in their stemmed form).
const SAME = new Map(`
  trade exchange swap
  take capture grab recapture gobble
  sacrifice sac sack
  castle castling
  attack hit pressure press target threaten threat pile harass
  defend protect guard cover defence defense
  stop prevent avoid restrain
  block blockade
  push break advance strike lever thrust
  center centre central centralise centralize middle
  weak weakness weaken
  open opened opening
  space room cramp cramped
  endgame ending
  knight night horse
  rook rock ruck brook
  pawn pond prawn
  queenside qside
  kingside kside
  initiative tempo
  activity active activate
`.trim().split("\n").flatMap((row) => { const w = row.trim().split(/\s+/).map(stem); return w.map((x) => [x, w[0]]); }));

// On their own these say little: a plan's words need another hit beside them.
const VAGUE = new Set(["knight", "bishop", "rook", "queen", "king", "pawn", "piece", "attack", "push", "take", "stop", "move", "play", "square",
  "white", "black", "side", "file", "good", "bad", "better", "get", "make", "plan"].map((w) => { const s = stem(w); return SAME.get(s) || s; }));

function stem(word) {
  let w = word;
  if (w.length > 5 && w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith("ies")) w = w.slice(0, -3) + "y";
  else if (w.length > 4 && w.endsWith("ed")) w = w.slice(0, -2);
  else if (w.length > 4 && /(ss|x|ch|sh)es$/.test(w)) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  if (w.length > 4 && w.endsWith("e")) w = w.slice(0, -1);
  if (w.length > 3 && /([bdgmnprt])\1$/.test(w)) w = w.slice(0, -1);
  return w;
}

/**
 * The words of a text, each in a common form, with the squares, files and pieces its moves name: "Swapping knights
 * with Nxd4" -> trade, knight, take, d4. Dictated text works too ("night to c four" -> knight, c4).
 */
export function words(text) {
  const out = new Set();
  const add = (w) => { const s = stem(w); out.add(SAME.get(s) || s); };
  let s = ` ${String(text ?? "").toLowerCase().normalize("NFKC").replace(/[’‘]/g, "'").replace(/[‐-―]/g, "-")} `;
  s = s.replace(/\b[o0]-[o0]-[o0]\b/g, " castle queenside ").replace(/\b[o0]-[o0]\b/g, " castle kingside ")
    .replace(/\b(queen|king)(?:'s)?[- ]side\b/g, "$1side ").replace(/\b([qk])[- ]side\b/g, "$1side ")
    .replace(/\b([a-h])[- ](file|pawn)s?\b/g, " $1$2 $2 ")
    .replace(/\b(ay|bee?|see|sea|cee|dee|eff?|gee|aitch|[a-h])(?:[- ](one|two|three|four|for|five|six|seven|eight|ate)|[- ]?([1-8]))\b/g,
      (all, l, word, digit) => (word && JUST_WORDS[l] && JUST_WORDS[l].test(word) ? all : ` ${LETTER_NAMES[l] || l}${digit || DIGITS[word]} `));
  // Moves: the piece, the square it goes to, and a capture as "take".
  s = s.replace(/\b([nbrqk])?([a-h])?([1-8])?(x)?([a-h][1-8])(?:=?[nbrq])?(?![\w])/g, (_, piece, file, rank, takes, square) => {
    if (piece) add(PIECES[piece]);
    if (takes) add("take");
    out.add(square);
    return " ";
  });
  for (const w of s.split(/[^a-z0-9]+/)) if (w.length > 1) add(w);
  return out;
}

/**
 * For each of the question's ideas ({ text, match }), whether the player's words mention it. A match word like a
 * square or "outpost" is enough; vague ones ("knight", "attack") need a second hit unless they're all there is.
 */
export function matchIdeas(text, ideas) {
  const said = words(text);
  return ideas.map(({ match }) => {
    let score = 0, all = 0;
    for (const phrase of new Set(match.map((m) => [...words(m)].sort().join(" ")).filter(Boolean))) {
      const parts = phrase.split(" ");
      const weight = parts.length === 1 && VAGUE.has(parts[0]) ? 0.5 : 1;
      all += weight;
      if (parts.every((w) => said.has(w))) score += weight;
    }
    return score > 0 && score >= Math.min(1, all);
  });
}

/**
 * A fair first guess at how it went, for the player to change: "got", "partly" or "missed". `worth` is the move's
 * (see judgeMove), `ticks` which ideas they had.
 */
export function defaultRating({ worth, ticks = [], hints = 0, gaveUp = false }) {
  if (gaveUp) return "missed";
  const had = ticks.filter(Boolean).length;
  const enough = !ticks.length || had >= Math.max(1, Math.floor(ticks.length / 2));
  if (worth === 2) return enough && !hints ? "got" : "partly";
  if (worth === 0) return ticks.length && enough ? "partly" : "missed";
  return "partly";
}
