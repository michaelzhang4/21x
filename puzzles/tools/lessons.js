// Puzzles from the lessons (coach/build/): writes puzzles/build/lesson-<chapter>.json, a set for each chapter, and lesson-slips.json.
//   node puzzles/tools/lessons.js        after the lessons have changed, and then node puzzles/tools/index.js and npm run stamp
// The first run takes about half an hour; what Stockfish and Maia found is kept, so the next one takes seconds, and what's new.
// With --engines=1 it uses one engine instead of four, for when the PC is busy. With --engines=0 it uses none: slips that Stockfish
// hasn't looked at yet are left out, and counted.
//
// - A lesson's question, or practice position, stays as it is. Its table says which first moves are right, sound or wrong. It's left
//   out when there's hardly anything to find, or when nearly any move will do (whyNot). It asks for more than one move where the
//   lesson's own line goes on with the only good move (clear.js).
// - Moments in the lessons' lines where the other side goes wrong and there's one strong answer are in the chapter's set as well.
// - lesson-slips has the mistakes the lessons explain, from the other side of the board: one has just been made, and you punish it.
// - The words are the lesson's. Where they only make sense inside the lesson, or to the other side, lesson-words.js has others. It also
//   has the last move before many of the questions, so that you see it being played.
//
// What a player has done is kept under a puzzle's id, so that has to stay the same when a lesson's words are edited. It's made of the
// lesson's id and the position (the hash that the course's own keys have): "<lesson>_<hash>" for a question, and for a slip
// "<lesson>_<hash of the position before it>-<the slip in UCI>".
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { moveName, moveNumber, position, positionHash } from "../../coach/app/chess.js";
import { lessonOf, questionsOf, readChapter, readIndex } from "../../coach/app/course.js";
import { CLASSES, bestWin, chances } from "../../coach/app/grade.js";
import { BLACK } from "../../js/rules.js";
import { GAIN, howFar, ifKnown, punished } from "./clear.js";
import { Engines, enginesAsked } from "./engine.js";
import { QUESTIONS, SLIPS } from "./lesson-words.js";
import { People, positionsOf } from "./maia.js";
import { problemWith, writeSet } from "./sets.js";

const COURSE = new URL("../../coach/build/", import.meta.url);
const AS_GOOD = CLASSES.best.up, SOUND = CLASSES.ok.up; // points behind the best move: as good as any; not a mistake
const MISS = 0.1, COST = 3, MOST = 2 / 3, FEW = 0.25; // see whyNot
const LOOK = { depth: 16, multipv: 6 };

const BLURBS = {
  "dragon-attack": "White builds up with f3 and Qd2 and comes for your king: hit the centre in time, and find a plan when the attack never comes.",
  "dragon-quiet": "White develops quietly: when ...d5 works at once, what to do about a pawn on e5, and where your pieces go when nothing is happening.",
  maroczy: "White's pawns on c4 and e4 take your space: which pieces to trade, where the others belong, and when ...b5 works.",
  "queen-d4": "White's queen comes out on move four: chase her with a purpose, break up the pawn on e5, and play on from there.",
  alapin: "White wants a big centre with c3 and d4: see what kind of d4-pawn it is, and get at it.",
  "anti-sicilians-attack": "White leaves the d-pawn at home and points everything at your king: hit the centre first, and take over when the attack runs dry.",
  "closed-and-flank": "White plays slowly, with a bishop on g2: find the pawn of yours that has something to hit.",
  "gambits-and-odd": "The Morra, the Wing Gambit, 1.b3 and others: see the trick coming, and use your extra pawn.",
  qgd: "The Queen's Gambit with a knight on c3: read the pawns, and know what to do with them.",
  "london-and-catalan": "White plays the same set-up against anything: find what it leaves behind, and make a plan of it.",
  "read-the-structure": "Look at the pawns first: where do they tell you to play?",
  "pawn-breaks": "Is your pawn break ready? Now, next, or not.",
  "finding-plans": "Quiet positions where nothing hangs, and it's your move. What would you do?",
  "tactics-you-play": "The six shots you get most often in your openings: see them build up, check them, and keep what you've won.",
  "tactics-against-you": "White's tricks against your openings: see them coming, or see that there's nothing to fear.",
};

// ---------- What the lessons say ----------

/** The course as it's built, in its order: [{ info (the chapter as it's listed), questions }]. */
export function readCourse(folder = COURSE) {
  const read = (id) => JSON.parse(readFileSync(new URL(`${id}.json`, folder), "utf8"));
  return readIndex(read("index")).chapters.map((info) => {
    const chapter = readChapter(read(info.id), info);
    return { info, questions: info.lessons.flatMap((l) => questionsOf(lessonOf(chapter, l.id))) };
  });
}

/** The line that starts with the answer: the main plan's, or the practice position's own. */
const lineOf = (q) => (q.kind === "ask" ? (q.plans.find((p) => p.tag === "main") || q.plans[0]).line : q.line);
const movesOf = (line) => line.map((x) => x.uci);
const odds = (q, uci) => q.table[uci].maia["1800"];
const sum = (list, f) => list.reduce((n, x) => n + f(x), 0);

/**
 * What a question's table says: { right, fine, wrong (UCI, the lesson's own first choice first), found, miss (the share of players rated
 * 1800 who play a right one, a wrong one), cost (the points that their moves give away, on average) }.
 * Right: what the lesson accepts, and what's as good as the best move. Fine: sound, or playable by the lesson's own words.
 */
export function judged(q) {
  const best = bestWin(q.table), all = Object.keys(q.table).sort((a, b) => q.table[b].win - q.table[a].win), behind = (uci) => best - q.table[uci].win;
  const plans = (tags) => (q.plans || []).filter((p) => tags.includes(p.tag)).flatMap((p) => [p.uci, ...p.also]);
  const right = [...new Set([lineOf(q)[0].uci, ...(q.answers || []), ...plans(["main", "good"]), ...all.filter((uci) => behind(uci) <= AS_GOOD)])];
  const playable = [...plans(["playable"]), ...(q.alsoFine || []).map((m) => m.uci)];
  const fine = all.filter((uci) => !right.includes(uci) && (behind(uci) <= SOUND || playable.includes(uci)));
  const wrong = all.filter((uci) => !right.includes(uci) && !fine.includes(uci));
  return { right, fine, wrong, found: sum(right, (uci) => odds(q, uci)), miss: sum(wrong, (uci) => odds(q, uci)), cost: sum(all, (uci) => odds(q, uci) * behind(uci)) };
}

/**
 * Why a question makes no puzzle, or "" when it does. There has to be something to find: enough players go wrong, or what they play,
 * sound moves too, gives away enough to matter. And there has to be a way to go wrong: where two moves in three are right or do no
 * harm, and few players choose one of the others, you can play what you like.
 */
export function whyNot({ right, fine, wrong, miss, cost }) {
  if (miss < MISS && cost < COST) return "nothing much to find";
  const harmless = right.length + fine.length;
  return harmless / (harmless + wrong.length) >= MOST && miss < FEW ? "nearly any move will do" : "";
}

/** The mistakes a question explains, each with the line that punishes it: [{ game (the positions up to it), line, why (the lesson's words) }]. */
export const mistakesOf = (q) => (q.mistakes || []).filter((m) => bestWin(q.table) - q.table[m.uci].win >= GAIN).map((m) => ({ game: gameUpTo(q), line: m.line, why: m.why }));

/**
 * The moments in a question's own lines where the other side goes wrong, by the scores they have: the same as mistakesOf. Only where
 * the lesson says something about that move: a slip it doesn't mention is one it didn't see, and its words after it won't fit.
 */
export function chancesOf(q) {
  const out = [], lines = q.kind === "ask" ? [...q.plans.map((p) => p.line), q.opponent ? q.opponent.line : []] : [q.line];
  for (const line of lines) {
    for (let i = 1; i < line.length; i += 2) {
      const [had, has] = [line[i - 1].cp, line[i].cp];
      if (line[i].t && had !== null && has !== null && chances(has) - chances(had) >= GAIN) out.push({ game: [...gameUpTo(q), ...line.slice(0, i).map((x) => x.pos)], line: line.slice(i) });
    }
  }
  return out;
}

const gameUpTo = (q) => (q.path ? positionsOf(q.path) : [q.pos]);

// ---------- Puzzles ----------

/** Where the puzzle of a question starts, and its moves. When it's known what was played just before, you see it being played. */
function startOf(q, last) {
  const moves = movesOf(lineOf(q)), [fen, uci] = q.last ? [positionsOf(q.path).slice(-2)[0].fen(), q.path[q.path.length - 1]] : last || [];
  if (!fen) return { fen: q.pos.fen(), moves: moves.join(" ") };
  if (positionsOf([uci], position(fen)).pop().key() !== q.pos.key()) throw new Error(`${idOf(q)}: the last move in lesson-words.js leads to another position`);
  return { fen, moves: [uci, ...moves].join(" "), setup: 1 };
}

/** A question as a puzzle: { puzzle, easy (how likely a player of 1800 solves it), saved (moves that are sound after all) }. words: { prompt, why, reasons }. */
export async function questionPuzzle(tools, q, words = {}) {
  const { right, fine, wrong, found, miss } = judged(q);
  // The table's search had every move to look at. A longer one of a few may see that one of the wrong ones isn't so bad (but
  // what the lesson itself explains as a mistake stays one).
  const { lines } = await tools.engines.analyse(q.pos.fen(), LOOK), named = (q.mistakes || []).map((m) => m.uci);
  const saved = lines.filter((l) => l.win >= lines[0].win - SOUND).map((l) => l.uci).filter((uci) => wrong.includes(uci) && !named.includes(uci));
  const { ask, odds: later } = await howFar(tools, gameUpTo(q), movesOf(lineOf(q))), goesOn = later.reduce((all, p) => all * p, 1);
  const wrongs = miss - sum(saved, (uci) => odds(q, uci));
  return {
    puzzle: {
      id: idOf(q), ...startOf(q, (QUESTIONS[idOf(q)] || {}).last), ask, also: right.slice(1), fine: [...fine, ...saved], miss: round(1 - (1 - wrongs) * goesOn),
      lesson: { id: q.lesson.id, key: q.key, part: q.kind }, ...words,
    },
    easy: found * goesOn, saved,
  };
}

/** A slip out of a question's lines as a puzzle: { puzzle, easy }, or { no: why it isn't one }. words: { prompt, why }. */
export async function slipPuzzle(tools, q, { game, line }, words) {
  const made = await punished(tools, game, movesOf(line)), before = game[game.length - 1];
  if (made.no) return made;
  return {
    puzzle: {
      id: slipId(q, before, line[0].uci), fen: before.fen(), moves: movesOf(line).join(" "), setup: 1, ask: made.ask, fine: made.fine, miss: round(made.miss),
      lesson: { id: q.lesson.id, key: q.key, part: "slip" }, ...words,
    },
    easy: made.easy,
  };
}

export const idOf = (q) => q.key.replace(":", "_");
const slipId = (q, before, uci) => `${q.lesson.id}_${positionHash(before)}-${uci}`;
const round = (x) => Number(x.toFixed(2));

// ---------- Words ----------

/** A lesson's text after the changes that lesson-words.js has for it. What they say to change and isn't there (any more) goes on the list `lost`. */
export function reworded(text, changes, lost = []) {
  if (!Array.isArray(changes)) return changes ?? text;
  for (const [old, now] of changes) {
    const [from, to = ""] = old.split(" … "), at = text.indexOf(from), end = text.indexOf(to, at + (to ? from.length : 0));
    if (at < 0 || end < 0) lost.push(old); else text = text.slice(0, at) + now + text.slice(to ? end + to.length : at + from.length);
  }
  return text.replace(/ {2,}/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{3,}/g, "\n\n").trim(); // (where a sentence has gone)
}

const SAN = "(?:O-O(?:-O)?|[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h](?:x[a-h])?[1-8](?:=[QRBN])?)";
/** A move as it's called, without the sign for check or mate. */
export const bare = (san) => san.replace(/[+#]/g, "");

/**
 * The moves of one side that a text names. Black's are written "...Nf6", or come second in "5.Nc3 Nf6". White's have a number, or begin
 * with the letter of a piece: "e4" by itself is mostly the square.
 */
export function named(text, turn) {
  const all = (pattern) => [...text.matchAll(new RegExp(pattern, "g"))];
  if (turn === BLACK) return new Set([...all(`\\.\\.\\.(${SAN})`), ...all(`\\d+\\.${SAN}[+#]? (${SAN})(?![\\w-])`)].map((m) => m[1]));
  return new Set(all(`(?:\\d+\\.|(?<![\\w.-])(?=[KQRBNO]))(${SAN})(?![\\w-])`).filter((m) => !/\d+\.\S+ $/.test(text.slice(0, m.index))).map((m) => m[1]));
}

/**
 * The words that a question's puzzle has of its own, because the lesson's won't do: { words: { prompt, why, reasons }, told, lost }.
 * reasons: what's said about a first move that isn't it, while you're still looking. The lesson says it to somebody who has seen the
 * answer, so a reason that names a right move isn't shown: "" takes its place, and the move is listed in told.
 */
export function questionWords(q, own = QUESTIONS[idOf(q)] || {}) {
  const { right } = judged(q), answers = right.map((uci) => bare(q.table[uci].san)), told = [], lost = [], reasons = {};
  for (const { uci, san, why } of [...(q.mistakes || []), ...(q.alsoFine || [])]) {
    if (right.includes(uci)) continue;
    let says = reworded(why, (own.reasons || {})[bare(san)], lost);
    if ([...named(says, q.pos.turn)].some((move) => answers.includes(move))) { told.push(san); says = ""; }
    if (says !== why) reasons[uci] = says;
  }
  const after = q.kind === "ask" ? q.plans.find((p) => p.line === lineOf(q)).idea : q.why, why = reworded(after, own.why, lost);
  return { words: { prompt: own.prompt, why: why === after ? undefined : why, reasons }, told, lost };
}

/** The words written for a slip, or "": they're about these two moves, so without them there are none. */
export function slipWords({ line }, id) {
  const [moves, words] = SLIPS[id] || [];
  return moves === line.slice(0, 2).map((x) => moveNumber(x.before) + x.san).join(" ") ? words : "";
}

/**
 * What a mistake's puzzle says (mistakesOf). It names the move that was just played, and nothing of the answer. Afterwards: the lesson
 * explains the mistake to Black, and here you're White, so the words are written anew (lesson-words.js). Where they're still missing,
 * the lesson's follow, and it's said whose they are.
 */
export const mistakeWords = (m, id) => ({
  prompt: `Black has just played ${lastMove(m.game, m.line)}. How do you punish it?`,
  why: slipWords(m, id) || `In the lesson you're Black, and this is what it says about ${lastMove(m.game, m.line)}:\n\n${m.why}`,
});

/** The words of a chance in a line (chancesOf): why it works is what the lesson says beside those two moves. */
export function chanceWords({ game, line }) {
  const side = game[game.length - 1].turn === BLACK ? "Black" : "White";
  return { prompt: `${side} has just played ${lastMove(game, line)}, and it's a slip. What do you play?`, why: [line[0].t, line[1].t].map(byItself).filter(Boolean).join("\n\n") };
}
/** What's said beside a move in a lesson, without the sentences that only make sense there. */
const byItself = (words) => words.replace(/ ?\([^()]*next question[^()]*\)/g, "").split(/(?<=[.!?:]) (?=[A-Z(])/).filter((s) => !LEANS.test(s)).join(" ");
const LEANS = /next question|you were asked|you'll see|you can see why|let's see|^say white|:$/i;
const lastMove = (game, line) => moveName(game[game.length - 1], line[0].san);

// ---------- The sets ----------

/** All the sets, and a count of what happened: { sets, counts: Map(words -> number) }. progress(done, all) is called now and then. */
export async function makeSets(tools, { course = readCourse(), progress = () => {} } = {}) {
  const counts = new Map(), count = (words, n = 1) => counts.set(words, (counts.get(words) || 0) + n);
  const jobs = [], seen = new Set();
  const later = (into, make) => jobs.push({ into, make });
  /** The slips among some moments, each position and move once. */
  const slips = (q, moments, into, what, words) => {
    for (const m of moments) {
      const before = m.game[m.game.length - 1], uci = m.line[0].uci, once = `${positionHash(before)} ${uci}`, id = slipId(q, before, uci);
      if (seen.has(once)) continue;
      seen.add(once);
      later(into, async () => {
        const made = await ifKnown(() => slipPuzzle(tools, q, m, words(m, id)));
        count(`${what}: ${made.no || "a puzzle"}`);
        if (made.puzzle && into === slipSet && !slipWords(m, id)) count(`mistake explained in the lesson's words for Black (${id})`);
        return made;
      });
    }
  };
  const slipSet = [], chapters = course.map(({ info, questions }) => ({ info, questions, into: [] }));
  for (const { questions, into } of chapters) {
    for (const q of questions) {
      const no = whyNot(judged(q)), { words, told, lost } = questionWords(q);
      count(`question: ${no || "a puzzle"}`);
      if (!no) {
        later(into, () => questionPuzzle(tools, q, words));
        if (told.length) count("reason that names the answer: left out", told.length);
        for (const old of lost) count(`lesson-words.js, ${idOf(q)}: the lesson doesn't say this any more: ${old}`);
      }
      slips(q, chancesOf(q), into, "chance in a line", chanceWords);
      slips(q, mistakesOf(q), slipSet, "mistake", mistakeWords);
    }
  }
  let done = 0;
  await Promise.all(jobs.map(async ({ into, make }) => {
    const made = await make();
    if (made.puzzle) into.push(made);
    progress(++done, jobs.length);
  }));
  const head = { v: 1, group: "lessons", source: { name: "The lessons in the Learn tab" } };
  const sets = chapters.filter((c) => c.into.length).map(({ info, into }) => ({
    ...head, id: `lesson-${info.id}`, title: info.title, blurb: BLURBS[info.id] || info.blurb, kind: "moves", order: info.order, chapter: info.id, ...inOrder(into),
  }));
  const order = 1 + Math.max(...sets.map((s) => s.order));
  sets.push({
    ...head, id: "lesson-slips", title: "Punish the slip", kind: "tactics", order, chapter: "", ...inOrder(slipSet),
    blurb: "The natural mistakes from the lessons, seen from White's side: find the move that punishes each of them, and you won't fall for it as Black.",
  });
  return { sets, counts };
}

/** The puzzles of a set, easy ones first, and the side they're for. */
function inOrder(made) {
  const puzzles = made.sort((a, b) => b.easy - a.easy || (a.puzzle.id < b.puzzle.id ? -1 : 1)).map((m) => m.puzzle);
  const sides = new Set(puzzles.map((p) => ((p.fen.split(" ")[1] === "b") === !p.setup ? "b" : "w")));
  return { side: sides.size === 1 ? [...sides][0] : "", puzzles };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  const tools = { engines: new Engines({ cache: "lessons", workers: enginesAsked() }), people: new People({ cache: "lessons" }) }, began = Date.now();
  try {
    const { sets, counts } = await makeSets(tools, {
      progress: (done, all) => { if (done % 50 === 0 || done === all) console.log(`${done} of ${all}, ${Math.round((Date.now() - began) / 1000)} s`); },
    });
    for (const s of sets) {
      for (const p of s.puzzles) { const problem = problemWith(p, s.side); if (problem) throw new Error(`${s.id}, ${p.id}: ${problem}`); }
      console.log(`${s.id.padEnd(32)}${String(s.puzzles.length).padStart(4)}${writeSet(s) ? "  (changed)" : ""}`);
    }
    for (const [words, n] of [...counts].sort()) console.log(`${String(n).padStart(5)}  ${words}`);
  } finally { await tools.engines.close(); }
}
