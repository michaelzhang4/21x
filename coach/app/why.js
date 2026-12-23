// Why a move is bad, in plain words: what the best answer to it does, what it costs, and what was better. It's all worked
// out from the rules of chess and the lines an engine found, so it only says what can be counted: mates, pieces won and
// lost, what's attacked. Where a move is bad for reasons that can't be counted, it says that instead of guessing.
// No DOM here, so the tests can run it in Node.
import { BISHOP, BLACK, CAPTURE, EN_PASSANT, KING, KNIGHT, PAWN, Position, QUEEN, ROOK, squareName } from "../../js/rules.js";
import { moveName, moveNumber } from "./chess.js";

const VALUE = [0, 100, 300, 300, 500, 900, 10000];
const NAMES = ["", "pawn", "knight", "bishop", "rook", "queen", "king"];
const TYPES = [QUEEN, ROOK, BISHOP, KNIGHT, PAWN];

// ---------- Exchanges ----------

/** What a move wins at once: the piece it takes, and what a pawn becomes. */
const worth = (m) => (m.flags & EN_PASSANT ? VALUE[PAWN] : VALUE[m.captured & 7]) + (m.promotion ? VALUE[m.promotion] - VALUE[PAWN] : 0);

/** Centipawns a move nets once the captures on its square are played out: each side takes with its cheapest piece, and may stop. */
export const exchange = (pos, m) => worth(m) - takesBack(pos.play(m), m.to);

/** What the side to move wins by capturing on a square, or 0 if it had better not. */
function takesBack(pos, sq) {
  let least = Infinity, by = [];
  for (const m of pos.legalMoves()) {
    const v = VALUE[m.piece & 7];
    if (m.to !== sq || !(m.flags & CAPTURE) || (m.promotion && m.promotion !== QUEEN) || v > least) continue;
    if (v < least) { least = v; by = []; }
    by.push(m);
  }
  return Math.max(0, ...by.map((m) => exchange(pos, m)));
}

/** The captures that win something for the side to move, the best one on each square: [{ gain, move }], the biggest first. */
export function hanging(pos) {
  const best = new Map();
  for (const move of pos.legalMoves()) {
    if (!(move.flags & CAPTURE)) continue;
    const gain = exchange(pos, move);
    if (gain >= 100 && !(best.has(move.to) && best.get(move.to).gain >= gain)) best.set(move.to, { gain, move });
  }
  return [...best.values()].sort((a, b) => b.gain - a.gain);
}

/** The same position with the other side to move, even out of a check: to see what a move threatens. */
const again = (pos) => new Position(pos.board, 1 - pos.turn, pos.castling, -1, pos.halfmove, pos.fullmove);

// ---------- What a line comes to ----------

const quiet = (pos) => !pos.inCheck() && !hanging(pos).length;

/** How many pieces of each type a side has. */
function count(pos, side) {
  const n = [0, 0, 0, 0, 0, 0, 0];
  for (const p of pos.board) if (p && (p & 8 ? BLACK : 0) === side) n[p & 7]++;
  return n;
}
function balance(pos, side) {
  const mine = count(pos, side), theirs = count(pos, 1 - side);
  return TYPES.reduce((sum, t) => sum + VALUE[t] * (mine[t] - theirs[t]), 0);
}

/**
 * What a line (from buildLine) comes to for a side, in material: { gain (centipawns), lost and won ("a rook", "" for
 * nothing), exchange (a rook for a knight or a bishop, or the other way round), by (the move that takes what's lost, if it's
 * one piece and one move), plies (how many moves it takes), sure, mate (1 it mates, -1 it's mated, 0) }.
 * An engine's line often ends in the middle of an exchange, so it's read up to its last quiet position. If it has none, the
 * captures are played out in two ways: with both sides stopping when that's better, and with both always taking the most
 * they can. If the two come to about the same, it's the lesser of them; if not, nobody knows without looking further, and
 * it's nothing. (sure: it didn't take that.) plies is the first quiet moment from which (most of) the gain stays, and the
 * words are about that moment.
 */
export function outcome(line, side, limit = 14) {
  const none = { gain: 0, lost: "", won: "", exchange: false, by: null, plies: line.length, sure: true, mate: 0 };
  if (!line.length) return none;
  const end = line[line.length - 1].pos;
  if (end.inCheck() && !end.legalMoves().length) return { ...none, mate: end.turn === side ? -1 : 1 };
  const at = [line[0].before, ...line.slice(0, limit).map((x) => x.pos)], stop = at[at.length - 1];
  let last = at.length - 1;
  while (last > 0 && !quiet(at[last])) last--;
  if (last > 0) return { ...reading(line, at.slice(0, last + 1), side), sure: true, mate: 0 };
  const [less, more] = [settled(stop).line, greedy(stop)].map((then) => reading(line, [...at, ...then], side)).sort((a, b) => Math.abs(a.gain) - Math.abs(b.gain));
  return { ...(less.gain * more.gain > 0 && less.gain / more.gain >= 0.5 ? less : none), sure: false, mate: 0 };
}

/** What a side has won and lost by the last of these positions (the ones of the line, and perhaps some more). */
function reading(line, at, side) {
  const gains = at.map((p) => balance(p, side) - balance(at[0], side)), last = at.length - 1, total = gains[last];
  let n = last;
  if (Math.abs(total) >= 100) {
    const most = Math.max(100, 0.6 * Math.abs(total)), stays = (g) => (total > 0 ? g >= most : g <= -most);
    while (n > 1 && stays(gains[n - 1])) n--;
    while (n < last && !quiet(at[n])) n++;
  }
  const { piece, ...what } = traded(at[0], at[n], side), takers = line.slice(0, n).filter((x) => piece && x.before.turn !== side && (x.move.captured & 7) === piece);
  return { ...what, by: takers.length === 1 ? takers[0] : null, gain: gains[n], plies: Math.min(n, line.length) };
}

/** The positions as both sides take the most they can. */
function greedy(pos) {
  const out = [];
  for (let p = pos, [best] = hanging(p); best && out.length < 10; [best] = hanging(p)) out.push(p = p.play(best.move));
  return out;
}

/** The positions as both sides go on taking what gains them something in the end, or stop: { gain (for the side to move), line }. */
function settled(pos, left = 6, enough = Infinity) {
  let best = { gain: 0, line: [] };
  for (const { move } of left ? hanging(pos) : []) {
    const next = pos.play(move), won = worth(move), then = settled(next, left - 1, won - best.gain);
    if (won - then.gain > best.gain) best = { gain: won - then.gain, line: [next, ...then.line] };
    if (best.gain >= enough) break; // (the other side won't let it come to this)
  }
  return best;
}

/** What a side has lost and won between two positions, equal trades left out, in words; piece: the type it has lost, if that's all. */
function traded(a, b, side) {
  const gone = (color) => { const was = count(a, color), is = count(b, color); return was.map((n, t) => n - is[t]); };
  const lost = gone(side), won = gone(1 - side), fresh = { lost: [], won: [] };
  for (const [name, d] of [["lost", lost], ["won", won]]) {
    for (const t of TYPES) while (t !== PAWN && d[t] < 0) { d[t]++; d[PAWN]--; fresh[name].push(NAMES[t]); } // a pawn became one
  }
  let many = lost[KNIGHT] + lost[BISHOP] + won[KNIGHT] + won[BISHOP] > 1; // after some trades, which of them is missing is chance
  for (const [x, y] of [...TYPES.map((t) => [t, t]), [KNIGHT, BISHOP], [BISHOP, KNIGHT]]) {
    const k = Math.min(lost[x], won[y]);
    if (k > 0) { lost[x] -= k; won[y] -= k; }
  }
  const only = (d, ...types) => types.some((t) => d[t] === 1) && d.reduce((s, n) => s + Math.abs(n), 0) === 1;
  const swap = !fresh.lost.length && !fresh.won.length && ((only(lost, ROOK) && only(won, KNIGHT, BISHOP)) || (only(won, ROOK) && only(lost, KNIGHT, BISHOP)));
  if (swap) many = false;
  const one = !fresh.won.length && lost.reduce((s, n) => s + Math.max(0, n), 0) === 1 ? lost.indexOf(1) : 0;
  return { lost: inWords(lost, many, fresh.won), won: inWords(won, many, fresh.lost), exchange: swap, piece: many && (one === KNIGHT || one === BISHOP) ? 0 : one }; // (their new queen is one of your losses)
}

const NUMBERS = ["", "a", "two", "three", "four", "five", "six", "seven", "eight"];
function inWords(d, many, fresh) {
  const out = [];
  const add = (n, name) => { if (n > 0) out.push(n > 1 ? `${NUMBERS[n] || n} ${name}s` : `${name === "queen" ? "the" : "a"} ${name}`); };
  add(d[QUEEN], "queen");
  add(d[ROOK], "rook");
  if (many) add(Math.max(0, d[BISHOP]) + Math.max(0, d[KNIGHT]), "piece");
  else { add(d[BISHOP], "bishop"); add(d[KNIGHT], "knight"); }
  add(d[PAWN], "pawn");
  for (const name of fresh) out.push(`a new ${name}`);
  return join(out);
}
const join = (list) => (list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}` : list[0] || "");

// ---------- What a move does ----------

/**
 * What a move does to the other side, as far as it can be counted: { check, mate, takes (what it wins by taking, in
 * centipawns), free (nothing can take back), hits: [{ sq, type, gain, direct, trapped }] (pieces that can be taken next with
 * profit and couldn't before, the biggest first; direct: the piece that moved attacks it; trapped: it has nowhere safe to
 * go), threat (the mate it threatens, in SAN, or "") }.
 */
export function effects(pos, m) {
  const next = pos.play(m), answers = next.legalMoves(), check = next.inCheck(), takes = !!(m.flags & CAPTURE);
  const out = { check, mate: check && !answers.length, takes: takes ? Math.max(0, exchange(pos, m)) : 0, free: takes && !answers.some((x) => x.to === m.to && x.flags & CAPTURE), hits: [], threat: "" };
  if (out.mate) return out;
  const already = new Map(hanging(pos).map((x) => [x.move.to, x.gain])), turn = again(next), more = turn.legalMoves();
  const takenOff = (sq) => answers.some((x) => x.to === sq && x.flags & CAPTURE && exchange(next, x) >= 0); // that attacker can simply be taken
  for (const { gain, move } of hanging(turn)) {
    const type = move.captured & 7, sq = move.to;
    if (type === KING || gain <= (already.get(sq) || 0) || takenOff(move.from)) continue; // (a king in check: that's said already)
    const direct = move.from === m.to || more.some((x) => x.from === m.to && x.to === sq);
    out.hits.push({ sq, type, gain, direct, trapped: !check && type !== PAWN && answers.every((x) => x.from !== sq || exchange(next, x) < 0) });
  }
  if (!check) {
    const mates = more.find((x) => { const p = turn.play(x); return p.inCheck() && !p.legalMoves().length; });
    if (mates) out.threat = moveName(turn, turn.san(mates));
  }
  return out;
}

// ---------- In words ----------

export const nameOf = (color) => (color === BLACK ? "Black" : "White");
const at = (x) => moveName(x.before, x.san);

/** Who does what, in sentences: `you` are BLACK or WHITE. */
function speaker(you) {
  return {
    does: (side, verb, others = `${verb}s`) => (side === you ? `you ${verb}` : `${nameOf(side)} ${others}`),
    owns: (side, what) => (side === you ? `your ${what}` : `${nameOf(side)}'s ${what}`),
  };
}
const sentence = (text) => `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;

/** What a move does, to follow the move in a sentence: ", which attacks your queen on c7 and your rook on a8 at once" ("" for nothing). */
function clause(e, victim, { owns }) {
  if (e.mate) return ", and that's mate";
  if (e.threat) return `, threatening mate with ${e.threat}`;
  const big = e.hits.filter((h) => h.gain >= 200), hits = big.length ? big : e.hits.slice(0, 1); // a pawn only when that's all there is
  const list = (some) => join(some.map((h) => `${owns(victim, NAMES[h.type])} on ${squareName(h.sq)}`));
  const direct = hits.filter((h) => h.direct), left = hits.filter((h) => !h.direct), parts = [];
  if (direct.length) parts.push(`which ${e.check ? "gives check and attacks" : "attacks"} ${list(direct)}${direct.length > 1 ? " at once" : direct[0].trapped ? ", and there's no safe square for it" : ""}`);
  if (left.length) parts.push(`${parts.length ? "and leaves" : e.check ? "with check, and leaves" : "which leaves"} ${list(left)} hanging`);
  if (!parts.length && e.check) parts.push("with check");
  return parts.length ? `, ${parts.join(", ")}` : "";
}

/** The same for a capture: what else it does, or that it's for free. */
function besides(e, victim, words) {
  const hits = e.hits.filter((h) => h.gain >= 200);
  return e.mate || e.threat || hits.length ? clause({ ...e, hits }, victim, words) : e.free ? ", and nothing can take back" : "";
}

const deal = (o, a, b) => (o.exchange ? `the exchange (a rook for a ${/bishop/.test(o.lost + o.won) ? "bishop" : "knight"})` : `${o[a]}${o[b] ? ` for ${o[b]}` : ""}`);

/** What a line comes to for a side: "you lose a knight for a pawn", "White wins the exchange (a rook for a bishop)", "" when nothing's won or lost. */
export function comesTo(line, side, you) {
  const o = outcome(line, side), { does } = speaker(you);
  if (o.mate) return o.mate > 0 ? does(side, "mate") : `${does(side, "are", "is")} mated`;
  return o.gain >= 100 ? `${does(side, "win")} ${deal(o, "won", "lost")}` : o.gain <= -100 ? `${does(side, "lose")} ${deal(o, "lost", "won")}` : "";
}

/** What a move does, as a sentence of its own ("" when there's nothing to count): "It attacks your queen on c7." */
export function whatItDoes(x, you) {
  const e = effects(x.before, x.move), victim = 1 - x.before.turn, words = speaker(you);
  if (e.mate) return "That's mate.";
  if (e.takes >= 100) return `It takes ${words.owns(victim, NAMES[x.move.captured & 7])}${besides(e, victim, words).replace(/^, which gives/, ", gives").replace(/^, which/, " and")}.`;
  const text = clause(e, victim, words).replace(/^, (which )?/, "It ").replace(/^It with/, "It comes with").replace(/^It threatening/, "It's threatening");
  return text && `${text}.`;
}

/**
 * Why a move isn't the best one, for whoever `you` are (BLACK or WHITE): a few sentences, or "".
 * line: the move and the best play after it; best: the best move and the play after that (both from buildLine; best may be
 * empty); cp, bestCp: their scores for the side that moves (mates as +/-(100000 - n)), if they're known; last: the move before.
 */
export function why({ line, best = [], you, cp = null, bestCp = null, last = null }) {
  const [first, reply] = line, [star] = best;
  if (!first) return "";
  const mover = first.before.turn, other = 1 - mover, words = speaker(you), { does, owns } = words, out = [];
  const now = outcome(line, mover), then = outcome(best, mover);
  // Material only counts as the reason if the scores say so too: a line may stop before something is won back.
  const less = then.gain - now.gain, drop = cp !== null && bestCp !== null ? bestCp - cp : less;
  const worse = less > 50 && drop >= less / 2 && (now.sure || drop <= 4 * less);
  const loses = now.gain <= -100 && (worse || !star), mated = now.mate < 0 || (cp !== null && cp <= -90000);

  // What the other side does about it.
  if (reply) {
    const e = effects(reply.before, reply.move), taken = NAMES[reply.move.captured & 7];
    let text = `${does(other, "answer")} ${at(reply)}`;
    if (!e.mate && e.takes >= 100) text = `${does(other, "take")} ${owns(mover, taken)} ${reply.move.flags & EN_PASSANT ? "en passant" : `on ${squareName(reply.move.to)}`} with ${at(reply)}${besides(e, mover, words)}`;
    else {
      text += clause(e, mover, words);
      const next = [line[3], line[5]].filter(Boolean).map(at); // where it's heading, when nothing is lost by force
      if (!loses && !mated && next.length) text += `, with ${join(next)} to follow`;
    }
    out.push(sentence(text));
    // What it costs, unless that's what was just taken.
    if (mated) { if (!e.mate) out.push(sentence(`${owns(mover, "king")} can't get out of it: it's mate`)); } else if (loses && !(e.takes >= 100 && now.lost === `${taken === "queen" ? "the" : "a"} ${taken}` && !now.won)) {
      const { by } = now, later = by && by !== reply ? ` to ${moveNumber(by.before)}${by.san}` : "";
      out.push(sentence(`${now.plies > 6 && !later ? "in the end " : ""}${does(mover, "lose")} ${deal(now, "lost", "won")}${later}`));
    } else if (first.move.flags & CAPTURE && now.gain >= 100 && then.gain < 100) out.push(sentence(`${does(mover, "do win", "does win")} ${deal(now, "won", "lost")}, but it costs more than it's worth`));
    else if (e.takes >= 100 && !(first.move.flags & CAPTURE) && now.sure && now.gain > -100 && !(cp !== null && cp < -200)) out.push(sentence(`${does(mover, "win")} that back in the end`));
  } else if (loses) out.push(sentence(`${does(mover, "lose")} ${deal(now, "lost", "won")}`));

  // What was there instead.
  if (star && star.uci !== first.uci) {
    const back = last && last.flags & CAPTURE && star.move.flags & CAPTURE && star.move.to === last.to;
    if (then.mate > 0 || (bestCp !== null && bestCp >= 90000)) out.push(sentence(`${does(mover, "miss", "misses")} ${at(star)}, which leads to mate`));
    else if (back && worse) out.push(sentence(`${does(mover, "had", "had")} to take back: ${at(star)}`));
    else if (then.gain >= 100 && worse) out.push(sentence(`${does(mover, "miss", "misses")} ${at(star)}, which wins ${deal(then, "won", "lost")}`));
    else out.push(sentence(`better was ${at(star)}${clause(effects(star.before, star.move), other, words)}`));
  }
  return out.join(" ");
}
