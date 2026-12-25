// Puzzles from the attacking openings: what the study in research/ev found to bring a 1900 the most points against players of 2200 to
// 2500, as White and as Black, a set for each opening (the group "attack"). Learning them is the point, so a set begins with what's
// worth most: how often a position comes up, times what knowing it brings.
//   node puzzles/tools/attack.js research/ev/results/lines.json [--to=<folder>]        then: puzzles/tools/index.js and npm run stamp
// Lines that are marked as a draft are only written to a folder of their own (--to): what's published comes from the final ones.
//
// What's asked and what's right is the study's word, from forecasts and real games. An engine has no say in it, but where the study has
// asked Stockfish about a mistake of his, that must be one by its count too, and the puzzle says when it agrees with the answer. A puzzle
// begins with a move of his, his likeliest one or his usual mistake, and goes on as long as most people answer alike and nothing else is
// as good for you. Its id comes from the position alone, so that what the player did with it is kept when the figures change. The words
// are in attack-words.js; where nobody has written any, it says what can be counted on the board.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, realpathSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { BLACK, CAPTURE, EN_PASSANT, Position } from "../../js/rules.js";
import { buildLine, lineText, moveName, moveNumber, passed, sanTokens } from "../../coach/app/chess.js";
import { effects, hanging, nameOf, whatItDoes } from "../../coach/app/why.js";
import { MOVES, OPENINGS, REST, TRICKS } from "./attack-words.js";
import { BUILD, problemWith, writeSet } from "./sets.js";

const EQUAL = 0.5;      // points in a hundred games: a move that's so little behind the set's own is as good
const CLOSE = 1;        // and one that's so little behind does no harm
const LOOKED_INTO = 10; // positions after a move that the search must have seen: with fewer, what the move brings is a guess
const MOST_DO = 50;     // in a hundred: when so many answer alike, the puzzle goes on after that answer
const MANY_DO = 25;     // and when so many do, it's shown how the game goes on
const ASKED = 3;        // moves to find in a puzzle, at most
const SHOWN = 2;        // moves of yours that are shown after those, at most
const EVERYONE = 90;    // in a hundred: a move that so many find by themselves needn't be learned
const WORTH = 0.01;     // points in a hundred games with a colour: what's worth less isn't a puzzle
const SLIP_WORTH = 0.005; // but his mistakes are more fun
const SURE = 3;         // points in a hundred games: an answer that's so far ahead of all the others punishes a mistake, even if the study has only had one look at each
const NEWS = 1;         // points in a hundred games: what such an answer has to bring by itself; those that bring less are found by everybody
const SLIP_OFTEN = 0.01; // in a hundred games: a mistake that comes up less often isn't worth a puzzle
const COSTS = 5;        // points in a hundred between equals, by Stockfish: what costs him less isn't called a mistake, and it agrees with an answer that gives you all but so much of it
const PUZZLES = 40;     // in a set, at most (his mistakes that the set has no position for aren't counted)
const FEW = 6;          // an opening with fewer puzzles goes to the rest
const RARE = 10;        // in a hundred games: as Black, a first move of White's that comes up less often does so too
const TRICK = 5;        // in a hundred, by Maia's odds: a trick that fewer fall for isn't worth learning
const FRONT = 430;      // letters on the front page of a set, at most
const PLAYED = 100;     // real games: with fewer, what people got in them says next to nothing
const A_GOOD_PART = 0.25; // of what an opening brings: when so much of it has no real games behind it, its page says so

const SOURCE = { name: "Games from the Lichess database, and Maia's forecasts", url: "https://database.lichess.org/" };
const START = Position.start();

const say = (x) => moveName(x.before, x.san);                // "Nf3", "...Nf6"
const numbered = (x) => `${moveNumber(x.before)}${x.san}`;   // "5.Bg5", "5...Nf6"
const number = (x) => String(Math.round(10 * x) / 10);       // "3.2", "14"
const tenths = (x) => (Math.round(10 * x) / 10).toFixed(1);  // "3.2", "14.0": beside its error
const points = (x) => { const n = number(Math.abs(x)); return `${n} ${n === "1" ? "point" : "points"}`; };
const end = (line) => (line.length ? line[line.length - 1].pos : START);

/** Moves from the start (UCI) as a line; a mistake in them stops the tool. */
function played(moves) {
  const line = buildLine(START, moves.map((uci) => ({ uci })));
  if (line.length < moves.length) throw new Error(`${moves[line.length]} can't be played after ${lineText(line) || "the start"}`);
  return line;
}

// ---------- The positions of a set ----------

// A mistake that isn't on the study's list, by a hair: the list begins at 10 points in a hundred by Maia's forecast, and so many make this one that the forecast for the position before has it in it already.
// By the study's own Stockfish it costs Black a piece (White's 44 in a hundred become 78), and in 31 of 65 real games people of 2150 to 2600 made it.
const ALSO = [{ moves: lineOf("1.e4 d5 2.d4 dxe4 3.Nc3 Nf6 4.Bg5 Bf5 5.Bxf6 exf6 6.Qe2").map((x) => x.uci), "your chances before, by Stockfish": 44, mistakes: [{ uci: "f8b4", "answer uci": "e2b5", "your chances then": 78, "with your answer": 78 }] }];

/** Whether one of his usual mistakes really is one. (They're found by Maia's forecasts; Stockfish has looked at many of them, but not at all.) */
const isMistake = (moment, x) => !(x["your chances then"] - moment["your chances before, by Stockfish"] < COSTS);
/** Whether Stockfish has looked at an answer of yours to a mistake of his (or none), and found it about as good as its own. */
const isAgreed = (x, move) => !!x && x["answer uci"] === move.uci && x["your chances then"] - x["with your answer"] < COSTS;

/**
 * The positions of yours that a set of the study has a move for, each once and by the way it comes about most often: Map(key -> { key,
 * pos, line (the moves that lead there), odds (how many in a hundred play the last of them), move (yours), node (what the study says of
 * it), replies ([{ odds, key, move }], the likeliest first), slips (those of them that are usual mistakes), isSlip (his last move is one),
 * isAgreed (and Stockfish agrees that yours punishes it), worth }). The moves are as buildLine in coach/app/chess.js gives them.
 */
export function spotsOf({ tree, moments = [] }) {
  const slips = new Map(), spots = new Map();
  for (const m of moments) {
    const key = end(played(m.moves)).key();
    slips.set(key, new Map([...(slips.get(key) || []), ...m.mistakes.filter((x) => isMistake(m, x)).map((x) => [x.uci, x])]));
  }
  const visit = (node, line, chance, odds) => {
    if (!node.san) return; // (the set has ended there)
    const pos = end(line), key = pos.key(), was = spots.get(key), [move] = buildLine(pos, [{ uci: node.uci }]), last = line[line.length - 1];
    if (!move || move.san !== node.san) throw new Error(`${node.san} (${node.uci}) can't be played after ${lineText(line)}`);
    const wrong = slips.get(move.pos.key()) || new Map(), replies = [];
    for (const r of [...(node.replies || [])].filter((x) => !x.blind).sort((a, b) => b.odds - a.odds || (a.uci < b.uci ? -1 : 1))) {
      const [answer] = buildLine(move.pos, [{ uci: r.uci }]);
      if (!answer) throw new Error(`${r.uci} can't be played after ${lineText([...line, move])}`);
      replies.push({ odds: r.odds, key: answer.pos.key(), move: answer });
      if (r.then) visit(r.then, [...line, move, answer], chance * r.odds / 100, r.odds);
    }
    if (was && was.chance >= chance) return;
    const slip = last && (slips.get(last.before.key()) || new Map()).get(last.uci);
    spots.set(key, { key, pos, line, odds, move, node, chance, replies, slips: replies.filter((r) => wrong.has(r.move.uci)), isSlip: !!slip, isAgreed: isAgreed(slip, move), worth: worthOf(node) });
  };
  if (tree.san) visit(tree, [], 1, 0);
  else for (const r of tree.replies) if (r.then) visit(r.then, played([r.uci]), r.odds / 100, r.odds);
  return spots;
}

/**
 * His usual mistakes that the set has no position for, where the study can tell which answer punishes them: like spotsOf. It has looked
 * closely at the best one, or the best is far ahead of all the others. What it's worth is counted by what the move brings by itself.
 * (A pawn that had better become a knight, by a forecast alone, isn't asked for: whoever takes a queen there has done nothing wrong.)
 */
export function slipsBeside({ moments = [] }, spots) {
  const out = new Map();
  for (const m of moments) {
    for (const x of m.mistakes.filter((x) => isMistake(m, x))) {
      const [best, next] = x.punish || [], line = played([...m.moves, x.uci]), pos = end(line), key = pos.key(), often = (m["comes up"] * x.odds) / 100;
      const isSure = best && ((best["looked into"] || 0) >= LOOKED_INTO || (next && best.brings - next.brings >= SURE));
      if (spots.has(key) || !isSure || (/^....[rbn]$/.test(best.uci) && best.answers < 4) || best["at once"] < NEWS || often < SLIP_OFTEN || (out.has(key) && out.get(key).node["comes up"] >= often)) continue;
      const [move] = buildLine(pos, [{ uci: best.uci }]), once = best["at once"];
      if (!move) throw new Error(`${best.san} (${best.uci}) can't be played after ${lineText(line)}`);
      const node = { san: best.san, uci: best.uci, "comes up": often, brings: once, "at once": once, "found alone": 0, "maia only": best.answers < 4, options: x.punish };
      out.set(key, { key, pos, line, odds: x.odds, move, node, chance: 0, replies: [], slips: [], isSlip: true, isAgreed: isAgreed(x, move), isBeside: true, worth: worthOf(node) });
    }
  }
  return out;
}

/**
 * What knowing the move of a position is worth, in points in a hundred games with that colour: how often it comes up, times what the
 * move brings by itself and, for those who wouldn't find it, everything the set has after it.
 */
const worthOf = (n) => (n["comes up"] / 100) * (n["at once"] + (1 - n["found alone"] / 100) * (n.brings - n["at once"]));
const goesWithoutSaying = (spot) => spot.node["found alone"] >= EVERYONE;
const hasQuestion = (spot) => !!(wordsFor(spot) || {}).prompt; // (one of its own in attack-words.js: then it's asked, whatever it's worth)
const isPuzzle = (spot) => spot.isBeside || (spot.line.length > 0 && (hasQuestion(spot) || (!goesWithoutSaying(spot) && spot.worth >= (spot.isSlip ? SLIP_WORTH : WORTH))));

// ---------- What's right ----------

/** The other moves the study has looked at: [{ uci, behind (points in a hundred games; below zero when it's ahead), known (it's more than a guess) }]. */
function othersAt({ move, node }) {
  const all = node.options || [], own = all.find((o) => o.uci === move.uci);
  return all.filter((o) => o !== own && o.brings !== undefined).map((o) => ({ uci: o.uci, behind: own ? own.brings - o.brings : 0, known: (o["looked into"] || 0) >= LOOKED_INTO }));
}

/** The same promotion with a queen, where the study has another piece (it's often taken at once, and then it's all the same); else null. */
const asQueen = ({ move, node }) => {
  const uci = /^....[rbn]$/.test(move.uci) ? `${move.uci.slice(0, 4)}q` : "";
  return uci && !othersAt({ move, node }).some((o) => o.uci === uci && o.behind > CLOSE) ? uci : null;
};
/** Whether nothing else is about as good there, as far as the study can tell. It has to be so at a later move of a puzzle, where no other move counts. */
const isClear = (spot) => spot.pos.legalMoves().length === 1 || ((spot.node.options || []).length > 1 && othersAt(spot).every((o) => o.behind > CLOSE) && !asQueen(spot));

/**
 * What the other moves are worth at the first move of a puzzle: { also, fine, reasons }. isChoice: it's the move that makes the opening.
 * Then the others make other openings: none of them is wrong, but it's yours that's asked for.
 */
export function verdicts(spot, isChoice = false) {
  const queen = asQueen(spot), out = { also: queen ? [queen] : [], fine: [], reasons: {} };
  for (const { uci, behind, known } of othersAt(spot)) {
    if (uci === queen) continue;
    if (behind <= EQUAL && known && !isChoice) { out.also.push(uci); continue; }
    const much = !known ? (behind <= CLOSE ? "The study hasn't looked at it closely." : "By the study's first look it brings less.")
      : behind <= EQUAL ? "By the study it brings about as much." : behind <= CLOSE ? "By the study it brings a little less." : `By the study it brings ${points(behind)} less per 100 games.`;
    if (isChoice || behind <= CLOSE) out.fine.push(uci);
    out.reasons[uci] = isChoice ? `That's another opening. ${much}` : much;
  }
  return out;
}

// ---------- Which puzzles ----------

/**
 * The puzzles of some positions (`own`, out of all of them): [{ asked (the positions whose move is asked, one after the other), shown
 * (those after them, whose moves are only shown), worth }]. Every position is asked once at most. Those worth most begin a puzzle first;
 * where most people answer alike it goes on, and where they don't, each of their answers begins another.
 */
export function chainsOf(own, all = own) {
  const taken = new Set(), out = [], starts = [...own.values()].filter(isPuzzle).sort((a, b) => b.worth - a.worth || (a.key < b.key ? -1 : 1));
  const next = (spot, least) => { const [r] = spot.replies; return r && r.odds >= least ? all.get(r.key) : null; };
  for (const start of starts) {
    if (taken.has(start.key)) continue;
    const asked = [start], shown = [];
    while (asked.length < ASKED) {
      const n = next(asked[asked.length - 1], MOST_DO);
      if (!n || !own.has(n.key) || taken.has(n.key) || asked.includes(n) || !isClear(n) || (n.isSlip && isPuzzle(n))) break; // (his mistakes are puzzles of their own)
      asked.push(n);
    }
    while (asked.length > 1 && goesWithoutSaying(asked[asked.length - 1])) asked.pop();
    for (let n = next(asked[asked.length - 1], MANY_DO); n && shown.length < SHOWN && !asked.includes(n) && !shown.includes(n); n = next(n, MANY_DO)) shown.push(n);
    for (const s of asked) taken.add(s.key);
    out.push({ asked, shown, worth: asked.reduce((sum, s) => sum + s.worth, 0) });
  }
  return inOrder(out);
}

/** Those worth most first, but none before the one it comes out of. */
function inOrder(chains) {
  const out = [], by = new Map(chains.flatMap((c) => c.asked.map((s) => [s.key, c])));
  const add = (c) => {
    if (out.includes(c) || c.isNext) return;
    c.isNext = true; // (openings can go round in circles)
    for (const x of c.asked[0].line) { const from = by.get(x.before.key()); if (from && from !== c) add(from); }
    delete c.isNext;
    out.push(c);
  };
  for (const c of [...chains].sort((a, b) => b.worth - a.worth || (a.asked[0].key < b.asked[0].key ? -1 : 1))) add(c);
  return out;
}

// ---------- Words ----------

const PARTS = [[90, "nearly everyone", 1], [75, "most people"], [58, "two in three"], [43, "about half of them"], [29, "one in three", 1], [22, "one in four", 1], [18, "one in five", 1], [14, "one in six", 1], [11, "one in eight", 1],
  [8, "one in ten", 1], [6, "one in fifteen", 1], [4, "one in twenty", 1], [2.5, "one in thirty", 1], [0, "very few"]];
/** How many that is, from the odds in a hundred: "about half of them"; with a verb: "about half of them do", "one in four does". */
function howMany(odds, many = "", one = "") {
  const [, words, isOne] = PARTS.find(([least]) => odds >= least), verb = isOne ? one : many;
  return verb ? `${words} ${verb}` : words;
}
const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const andJoin = (list) => (list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}` : list[0] || "");

/** Moves written like "1.e4 e5 2.Bc4" as a line from the start. */
export function lineOf(text) {
  const sans = sanTokens(text), line = buildLine(START, sans);
  if (line.length < sans.length) throw new Error(`${sans[line.length]} can't be played in "${text}"`);
  return line;
}
const lastOf = (text) => { const line = lineOf(text); return line[line.length - 1]; };
const at = (x) => `${x.before.key()} ${x.uci}`; // a move where it's played, whatever way led there
const WORDS = new Map(MOVES.map(([moves, why, prompt = ""]) => [at(lastOf(moves)), { why, prompt }]));
const NAMED = new Map(OPENINGS.map((o) => [at(lastOf(o.moves)), o]));
const CHOICES = new Set(OPENINGS.flatMap((o) => { const line = lineOf(o.moves); return line.filter((x) => x.before.turn === line[line.length - 1].before.turn).map(at); })); // (your moves on the way to an opening)
const wordsFor = (spot) => WORDS.get(at(spot.move)) || null;

/** What you give up with a move, in centipawns: what can be taken with profit after it and couldn't be before, less what the move takes itself. */
function givenUp({ before, move, pos }) {
  const worth = [0, 100, 300, 300, 500, 900, 0], was = passed(before), already = new Map((was ? hanging(was) : []).map((x) => [x.move.to, x.gain]));
  const most = Math.max(0, ...hanging(pos).map((x) => x.gain - (x.move.to === move.to ? 0 : already.get(x.move.to) || 0)));
  return Math.max(0, most - (move.flags & EN_PASSANT ? 100 : move.flags & CAPTURE ? worth[before.board[move.to] & 7] : 0));
}

/** What a move does, where nobody has written about it: only what can be counted on the board. */
function plainWords({ move }) {
  const does = whatItDoes(move, move.before.turn), gives = givenUp(move);
  return does || (gives >= 200 ? "It gives up a piece." : gives >= 100 ? "It gives up a pawn." : "By the study it's the move that brings most here.");
}

/**
 * What a puzzle says when it's over: its moves one by one, what usually goes wrong for him after the last, and which moves have no real
 * games behind them, and whether Stockfish agrees. `asked` as in chainsOf, `moves` the same moves as they're played in the puzzle (the
 * numbers may be others).
 */
function whyOf(asked, moves) {
  const last = asked[asked.length - 1], slips = last.slips.filter((s) => s.odds >= 4).slice(0, 3), bare = moves.filter((x, i) => asked[i].node["maia only"] && x.pos.legalMoves().length); // (mate is mate)
  const [agreed, guessed] = [true, false].map((is) => bare.filter((x) => asked[moves.indexOf(x)].isAgreed === is));
  const wrong = slips.length && `What goes wrong for ${nameOf(1 - last.pos.turn)} here: ${andJoin(slips.map((s) => `${say(s.move)} (${howMany(s.odds)})`))}.`;
  const names = (list) => andJoin(list.map(numbered)), few = "there are next to no real games to go by";
  const rests = agreed.length && guessed.length ? `${capital(bare.length < moves.length ? `for ${names(bare)} ${few}` : few)}. Stockfish agrees with ${names(agreed)}, but ${names(guessed)} ${guessed.length > 1 ? "rest" : "rests"} on Maia's forecast alone.`
    : agreed.length ? `${capital(moves.length > 1 ? `for ${names(agreed)} ${few}` : few)}, but Stockfish agrees with it.`
    : guessed.length && `${guessed.length === moves.length ? "This rests" : moves[moves.length - guessed.length] === guessed[0] ? `From ${numbered(guessed[0])} on it rests` : `${names(guessed)} ${guessed.length > 1 ? "rest" : "rests"}`} on Maia's forecast alone: ${few}.`;
  return [...asked.map((s, i) => `**${numbered(moves[i])}** ${(wordsFor(s) || { why: plainWords(s) }).why}`), [wrong, rests].filter(Boolean).join(" ")].filter(Boolean).join("\n\n");
}

/** What's asked: in words of its own, or what he has just played and how many do. */
function promptOf(spot, opening) {
  const words = (opening && opening.prompt) || (wordsFor(spot) || {}).prompt, { odds, line, isSlip } = spot, last = line[line.length - 1];
  if (words) return words;
  return isSlip ? `${say(last)} is a mistake, and ${howMany(odds, "make", "makes")} it. How do you punish it?` : `${nameOf(last.before.turn)} plays ${say(last)}, as ${howMany(odds, "do", "does")}. What's your move?`;
}

/** How often a position comes up, from the games in a hundred. */
function howOften(percent, side) {
  const n = 100 / percent, round = (step) => Math.round(n / step) * step;
  return `${n > 1500 ? "in fewer than 1 game in 1,500" : n < 3 ? `in ${Math.round(percent)} of 100 games` : `in about 1 game in ${thousands(round(n > 200 ? 50 : n > 60 ? 10 : n > 20 ? 5 : 1))}`} as ${nameOf(side)}`;
}
const thousands = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");

/** What a puzzle is about, in Lichess's names; a pawn that's given up is a "gambit". The first of them is a hint the app gives. */
function themesOf(asked) {
  const out = new Set(), { pos } = asked[asked.length - 1].move;
  if (pos.inCheck() && !pos.legalMoves().length) out.add(`mateIn${asked.length}`);
  for (const { move: x } of asked) {
    const gives = givenUp(x), hits = effects(x.before, x.move).hits.filter((h) => h.direct && h.gain >= 200).length + (x.pos.inCheck() ? 1 : 0);
    if (gives >= 200) out.add("sacrifice"); else if (gives >= 100) out.add("gambit");
    if (hits >= 2) out.add("fork");
    if (x.move.flags & CAPTURE && /..f[27]/.test(x.uci)) out.add("attackingF2F7");
  }
  return [...out];
}

// ---------- Puzzles ----------

/** The same position and side always give the same id. (A trick may be played where a set has another move, so those have ids of their own.) */
export const idOf = (spot, kind = "attack") => `${kind}-${spot.pos.turn === BLACK ? "b" : "w"}-${createHash("sha256").update(spot.key).digest("hex").slice(0, 10)}`;

/** A puzzle out of a chain (see chainsOf). opening: its words, if the first move is the one that makes it. */
function puzzleOf({ asked, shown }, opening) {
  const [first] = asked, all = [...asked, ...shown], last = first.line[first.line.length - 1];
  const moves = [last.uci, ...all.flatMap((s, i) => (i ? [all[i - 1].replies[0].move.uci, s.move.uci] : [s.move.uci]))], line = buildLine(last.before, moves.map((uci) => ({ uci })));
  return {
    id: idOf(first), fen: last.before.fen(), moves: moves.join(" "), setup: 1, ...(shown.length ? { ask: asked.length } : {}), ...verdicts(first, !!opening), themes: themesOf(asked),
    from: `${lineText(first.line)}: ${howOften(first.node["comes up"], first.pos.turn)}`, prompt: promptOf(first, opening), why: whyOf(asked, asked.map((_, i) => line[2 * i + 1])),
  };
}

const times = (n) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);
const trickWords = (move) => (TRICKS.find(([line]) => at(lastOf(line)) === at(move)) || [])[1] || "";

/** Whether you'd have to leave the set's own moves to get to the last move of a line. */
const leaves = (line, spots) => line.slice(0, -1).some((x) => x.before.turn === line[line.length - 1].before.turn && !(spots.has(x.before.key()) && spots.get(x.before.key()).move.uci === x.uci));

/** A trick that only works on somebody who has his answer ready: his last move, yours, that answer, and what you take then; null when it isn't worth a puzzle. */
function trickOf({ uci, "falls for it": falls, "comes up": often, "real players": players, "real games": games }, line, isElsewhere) {
  const move = line[line.length - 1], last = line[line.length - 2], answers = falls.map((x) => buildLine(move.pos, [{ uci: x.uci }])[0]), [answer] = answers;
  const [take] = hanging(answer.pos), [taken] = take ? buildLine(answer.pos, [{ san: answer.pos.san(take.move) }]) : [], spot = { key: move.before.key(), pos: move.before };
  const odds = falls.reduce((n, x) => n + x.odds, 0);
  if (!last || !taken || odds < TRICK) return null;
  const real = !players ? "Nobody has counted yet how real players answer it." : players[1] ? `In the real games strong players have had to answer it ${times(players[1])}, and ${players[0] ? `they fell for it ${times(players[0])}` : "nobody fell for it"}.` : "In the real games nobody has had to answer it yet.";
  const brought = games && games[0] >= 20 ? ` It brought ${points(games[1])} ${games[1] < 0 ? "less" : "more"} per 100 games than usual, give or take ${number(games[2])}, in ${games[0]} games.` : "";
  return {
    id: idOf(spot, "trick"), fen: last.before.fen(), moves: [last, move, answer, taken].map((x) => x.uci).join(" "), setup: 1, ask: 2,
    from: `${lineText(line.slice(0, -1))}: ${howOften(often, move.before.turn)}${isElsewhere ? ", if you play for it" : ""}`,
    prompt: `${nameOf(answer.before.turn)} may well have ${andJoin(answers.map(say))} ready here. Which move makes that a blunder?`.replace(" and ", " or "),
    why: `**${numbered(move)}** ${trickWords(move) || plainWords({ move })}\n\nThis only works on somebody who has moved in advance: Maia expects about ${Math.round(odds)} in 100 to have ${andJoin(answers.map(say)).replace(" and ", " or ")} ready. ${real}${brought}`,
  };
}

// ---------- Sets ----------

/**
 * How much of what an opening brings hangs on moves that hardly anybody has been seen to play: { share (0 to 1), most (the first such move
 * on the way to more than half of it, or null) }. own: its positions, all: those of the set. (What it brings is the sum of what each move
 * brings by itself, times how often it comes up.)
 */
function unplayed(own, all) {
  const isMine = (x, s) => x.before.turn === s.pos.turn, part = (s) => (s.node["comes up"] * s.node["at once"]) / 100, by = new Map(), sum = (list) => list.reduce((n, x) => n + x, 0);
  for (const s of own.values()) {
    if (!all.has(s.key)) continue; // (a mistake that isn't in the set's figures)
    const first = [...s.line.filter((x) => isMine(x, s)).map((x) => all.get(x.before.key())), s].find((x) => x && x.node["maia only"]);
    if (s.node["maia only"]) by.set(first, (by.get(first) || 0) + part(s));
  }
  const guessed = sum([...by.values()]), [[most, much] = [null, 0]] = [...by].sort((a, b) => b[1] - a[1]);
  return { share: Math.max(0, Math.min(1, guessed / sum([...own.values()].filter((s) => all.has(s.key)).map(part)))) || 0, most: much > guessed / 2 && most.line.length < 8 ? most : null }; // ("8.Kf1" alone would tell nobody anything)
}

/** What people got in the real games with some openings, taken together: { n (games), points (a hundred of them, above what their ratings promise), error }; null when there are none. what: whose games. */
function gotIn(parts, what) {
  const rows = parts.map((o) => (o["real games"] || {})[what]).filter(Boolean), n = rows.reduce((sum, r) => sum + r[0], 0);
  return n ? { n, points: rows.reduce((sum, r) => sum + r[0] * r[1], 0) / n, error: Math.sqrt(rows.reduce((sum, r) => sum + (r[0] * r[2]) ** 2, 0)) / n } : null;
}
const plusMinus = ({ points: x, error }) => `${Math.abs(x) < 0.05 ? "" : x > 0 ? "+" : "-"}${tenths(Math.abs(x))} \u00b1 ${tenths(error)}`; // "+6.4 (plus or minus) 5.2"
const gamesOf = (n) => `${thousands(n)} ${n === 1 ? "game" : "games"}`;

/** What the promise rests on, in a sentence: what everybody got in real games who played these openings, and those who then played on like the set (two moves of it or more). */
function realWords(parts) {
  const all = gotIn(parts, "all who played it"), kept = gotIn(parts, "who then kept to the set for two moves or more"), one = parts.length < 2, name = one ? numbered(parts[0].move) : "these openings";
  if (!parts.some((o) => o["real games"])) return "";
  if (!all) return ` Nobody has been seen to play ${name} in real games.`;
  const score = all.points >= 2 * all.error ? "better than average" : all.points <= -2 * all.error ? "worse than average" : "about average";
  const then = !kept ? "nobody has been seen to play on like this." : kept.n < PLAYED ? `the few who played on like this got ${plusMinus(kept)}, but that's only ${gamesOf(kept.n)}.` : `those who played on like this got ${plusMinus(kept)} (${gamesOf(kept.n)}).`;
  return all.n < PLAYED ? ` There ${all.n === 1 ? "is" : "are"} only ${all.n} real ${all.n === 1 ? "game" : "games"} with ${name} (${plusMinus(all)}); ${then}`
    : ` In real games ${name} by ${one ? "itself scores" : "themselves score"} ${score} (${plusMinus(all)}, ${gamesOf(all.n)}); ${then}`;
}

/** What a group of openings brings, in a few sentences: no more than the study says. (Its points are a forecast for a 1900 against 2200 to 2500; that's said once, over all the sets, in index.js.) */
function gain({ parts, brings, error, own, "comes up": often }, side, all) {
  const isMeasured = error !== null, { share, most } = unplayed(own, all), one = parts.length < 2;
  return `${one ? "This" : "All this"} comes up in ${often < 10 ? number(often) : Math.round(often)} of 100 games as ${nameOf(side)}. The study expects ${
    isMeasured ? `${tenths(Math.abs(brings))} \u00b1 ${tenths(error)} points` : `about ${points(brings)}`} ${brings < 0 ? "less" : "more"} than usual from 100 of them${share >= A_GOOD_PART && brings > 0 ? `, ${tenths(brings * share)} of those on Maia's word alone${
    most ? `, mostly for ${one ? numbered(most.move) : lineText([...most.line.slice(-1), most.move])}` : ""}` : ""}.${isMeasured && Math.abs(brings) < error ? " It could be nothing at all." : ""}${realWords(parts)}`;
}

/** The openings of one set, taken together: { parts, main (the one that brings most), own (their positions, Map), "comes up", brings, error (null: not played out) }. */
function groupOf(parts) {
  const often = parts.reduce((n, o) => n + o["comes up"], 0), part = (f) => parts.reduce((n, o) => n + f(o), 0);
  return {
    parts, main: [...parts].sort((a, b) => b["per hundred games"] - a["per hundred games"])[0], own: new Map(), "comes up": often, brings: often ? part((o) => o["comes up"] * o.brings) / often : 0,
    error: often && parts.every((o) => o.measured && o.error !== null) ? Math.sqrt(part((o) => (o["comes up"] * o.error) ** 2)) / often : null,
  };
}

/** The sets that a file of lines makes, and what there is to say about them: { sets, said: [text] }. few: openings with fewer puzzles are put together. */
export function setsOf(lines, few = FEW) {
  const sets = [], said = [], tricks = [], sum = (list) => list.reduce((n, s) => n + s.worth, 0);
  for (const { side: letter, openings, tricks: some = [], moments = [], ...given } of lines.sets) {
    const study = { ...given, moments: [...moments, ...ALSO] };
    const spots = spotsOf(study), beside = slipsBeside(study, spots), side = letter === "b" ? BLACK : 1 - BLACK, parts = openings.map((o) => { const line = played(o.moves); return { ...o, line, move: line[line.length - 1] }; });
    // As White you choose the first move, and each of his answers makes a set; as Black it's his first move that does.
    const first = (o) => (side === BLACK ? o.line[0].uci : o.moves.join(" ")), groups = [...new Set(parts.map(first))].map((k) => groupOf(parts.filter((o) => first(o) === k)));
    const often = [...parts].sort((a, b) => b["comes up"] - a["comes up"]), none = groupOf([]);
    // An opening begins with its last move; what's before that goes with the commonest of those it leads to.
    for (const spot of [...spots.values(), ...beside.values()]) {
      const way = new Set([...spot.line, spot.move].map(at)), part = parts.find((o) => way.has(at(o.move))) || often.find((o) => o.line.some((x) => at(x) === at(spot.move)));
      (groups.find((g) => (part ? g.parts.includes(part) : side === BLACK && g.parts[0].line[0].uci === spot.line[0].uci)) || none).own.set(spot.key, spot);
    }
    const all = new Map([...spots, ...beside]), small = groups.filter((g) => chainsOf(g.own, all).length < few || (side === BLACK && g["comes up"] < RARE));
    if (small.length < 2) small.length = 0; // (one alone needn't be put with others)
    const rest = groupOf(small.flatMap((g) => g.parts));
    for (const g of [...small, none]) for (const [key, spot] of g.own) rest.own.set(key, spot);

    const add = (id, group, title, idea) => {
      const found = chainsOf(group.own, all), isOwn = (c) => !c.asked[0].isBeside, chains = [...found.filter(isOwn).slice(0, PUZZLES), ...found.filter((c) => !isOwn(c))], asked = chains.flatMap((c) => c.asked), blurb = `${idea} ${group.parts.length ? gain(group, side, spots) : ""}`.trim();
      if (!chains.length) return;
      if (blurb.length > FRONT) throw new Error(`${id}: its front page has ${blurb.length} letters, and ${FRONT} is the most`);
      sets.push({ v: 1, id, title, blurb, group: "attack", kind: "moves", order: sets.length + 1, side: letter, chapter: "", source: SOURCE, puzzles: chains.map((c) => puzzleOf(c, CHOICES.has(at(c.asked[0].move)) ? NAMED.get(at(c.asked[0].move)) || {} : null)) });
      const own = (list) => sum(list.filter((s) => s.line.length && !s.isBeside));
      said.push(`${title}: ${chains.length} puzzles (${chains.filter((c) => !isOwn(c)).length} of them mistakes that the set has no position for), ${asked.length} moves, ${Math.round((100 * own(asked)) / own([...group.own.values()]))}% of what it brings`,
        ...asked.filter((s) => !wordsFor(s)).map((s) => `  no words: ${lineText([...s.line, s.move])}`));
    };
    const total = (g) => g["comes up"] * g.brings;
    for (const g of groups.filter((g) => !small.includes(g)).sort((a, b) => total(b) - total(a))) {
      const { title, idea } = [...g.main.line].reverse().map((x) => NAMED.get(at(x))).find(Boolean) || { title: `As ${nameOf(side)}: ${g.main.name}`, idea: "" };
      add(`attack-${letter}-${(side === BLACK ? g.main.line.slice(0, 1) : g.main.line.slice(0, -1)).map((x) => x.san.replace(/\W/g, "").toLowerCase()).join("-")}`, g, title, idea);
    }
    add(`attack-${letter}-rest`, rest, REST[letter].title, REST[letter].idea);
    for (const t of some) {
      const line = played([...t.moves, t.uci]), isElsewhere = leaves(line, spots), puzzle = trickOf(t, line, isElsewhere);
      if (puzzle) tricks.push({ letter, puzzle, isElsewhere }); else said.push(`A trick is left out (too few fall for it, or there's nothing to take): ${lineText(line)}`);
      if (puzzle && !trickWords(line[line.length - 1])) said.push(`  no words: ${lineText(line)}`);
    }
  }
  if (tricks.length) {
    const colours = [...new Set(tricks.map((t) => t.letter))], { title, idea } = REST.tricks;
    const blurb = tricks.every((t) => t.isElsewhere) ? `${idea} They start in other openings than your sets do, so you'd have to play for them.` : idea;
    sets.push({ v: 1, id: "attack-tricks", title, blurb, group: "attack", kind: "moves", order: sets.length + 1, side: colours.length > 1 ? "" : colours[0], chapter: "", source: SOURCE, puzzles: tricks.map((t) => t.puzzle) });
    said.push(`${title}: ${tricks.length} puzzles`);
  }
  for (const s of sets) for (const p of s.puzzles) { const wrong = problemWith(p, s.side); if (wrong) throw new Error(`${s.id}, ${p.from}: ${wrong}`); }
  return { sets, said };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  const [file, ...rest] = process.argv.slice(2).filter((a) => !a.startsWith("--")), to = (process.argv.find((a) => a.startsWith("--to=")) || "").slice(5), dir = to ? resolve(to) : BUILD;
  if (!file || rest.length) throw new Error("node puzzles/tools/attack.js <lines.json> [--to=<folder>]");
  const lines = JSON.parse(readFileSync(file, "utf8"));
  if (lines.draft && dir === BUILD) throw new Error("These lines are a draft: write them to a folder of their own (--to=<folder>)");
  const { sets, said } = setsOf(lines);
  mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(dir)) if (/^attack-.*\.json$/.test(f) && !sets.some((s) => `${s.id}.json` === f)) { rmSync(join(dir, f)); said.push(`${f} is gone: these lines have no such set`); }
  for (const s of sets) if (writeSet(s, dir)) said.push(`${s.id}.json written`);
  console.log(said.join("\n"));
}
