// The puzzles' facts in words: what a puzzle is about, how long it took, when something is due. No DOM here.
import { today } from "../../js/library.js";
import { daysBetween } from "../../coach/app/schedule.js";
import { thousands } from "../../coach/app/text.js";

// Lichess's names for what puzzles are about, where taking their words apart isn't enough ("discoveredAttack").
const NAMES = {
  advancedPawn: "Pawn near the last rank", attackingF2F7: "Attack on f2 or f7", backRankMate: "Back-rank mate", capturingDefender: "Take the defender", collinearMove: "Slide along the line",
  defensiveMove: "Find the defence", enPassant: "En passant", exposedKing: "Open king", hangingPiece: "Loose piece", intermezzo: "In-between move", kingsideAttack: "Attack on the kingside",
  mate: "Mate", queensideAttack: "Attack on the queenside", queenRookEndgame: "Queen and rook ending", trappedPiece: "Trapped piece", underPromotion: "Underpromotion", xRayAttack: "X-ray attack",
  bishopEndgame: "Bishop ending", knightEndgame: "Knight ending", pawnEndgame: "Pawn ending", queenEndgame: "Queen ending", rookEndgame: "Rook ending", smotheredMate: "Smothered mate",
};
/** Those that only say how long a puzzle is, where in the game it comes from or how much it wins. */
const NOT_IDEAS = new Set(["oneMove", "short", "long", "veryLong", "opening", "middlegame", "endgame", "equality", "advantage", "crushing", "master", "masterVsMaster", "superGM"]);

/** A theme as words: "discoveredAttack" -> "Discovered attack". */
export function themeName(theme) {
  if (Object.hasOwn(NAMES, theme)) return NAMES[theme];
  const words = String(theme).replace(/([a-z])([A-Z0-9])/g, "$1 $2").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** What a puzzle is about, the most telling first (a mate's own name, and only then that it's mate). */
export function ideasOf(themes) {
  const ideas = themes.filter((t) => !NOT_IDEAS.has(t)), mateIn = ideas.some((t) => /^mateIn\d/.test(t));
  const weight = (t) => (t === "mate" ? 2 : /^mateIn\d|sideAttack$/.test(t) ? 1 : 0);
  return ideas.filter((t) => t !== "mate" || !mateIn).sort((a, b) => weight(a) - weight(b));
}

/** How long something took: "8 s", "1 min 20 s", "25 min", "2 h 10 min". */
export function howLong(ms) {
  const s = Math.round(ms / 1000), min = Math.round(s / 60);
  if (s < 60) return `${Math.max(1, s)} s`;
  if (s < 600) return `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ""}`;
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ""}`;
}

/** A running clock: "0:08". */
export const clock = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

export const percent = (rate) => (rate === null || rate === undefined ? "" : `${Math.round(100 * rate)}%`);

/** A day as you'd say it: "today", "tomorrow", "Friday", "3 January". */
export function dayName(day, now = today()) {
  const n = daysBetween(now, day), date = new Date(`${day}T12:00:00`);
  if (n === 0) return "today";
  if (n === 1) return "tomorrow";
  if (n === -1) return "yesterday";
  return n > 1 && n < 7 ? date.toLocaleDateString("en-GB", { weekday: "long" }) : date.toLocaleDateString("en-GB", { day: "numeric", month: "long" });
}
/** The same with its "on": "on Friday". */
export const onDay = (day, now) => { const name = dayName(day, now); return /^(today|tomorrow|yesterday)$/.test(name) ? name : `on ${name}`; };

const count = (n, word) => `${thousands(n)} ${n === 1 ? word : `${word}s`}`;
export const puzzlesWord = (n) => count(n, "puzzle");
/** How much there is in a set, or in several: "1,138 puzzles", or "130 lines" when they're all lines to know by heart. */
export const sizeWord = (...sets) => count(sets.reduce((n, s) => n + s.count, 0), sets.length && sets.every((s) => s.kind === "drill") ? "line" : "puzzle");
/** "3 of 1,138" */
export const outOf = (n, all) => `${thousands(n)} of ${thousands(all)}`;
const NUMBERS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
export const inNumbers = (n) => NUMBERS[n] || String(n);
const NTH = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"];
export const nth = (n) => NTH[n - 1] || `${n}th`;
/** How long a round of the Woodpecker Method goes on, as a sentence without its stop. */
export const roundEnds = (due, now = today()) => (due > now ? `The round goes on until ${dayName(due, now)}` : "Today is the round's last day");
/** How often the end of a round was put off, to go after its days: ", put off twice", or nothing. */
export const putOff = (n) => (n ? `, put off ${n > 2 ? `${n} times` : n > 1 ? "twice" : "once"}` : "");

/** What a puzzle is called in a list of them, without a word about its answer: by its number, and whose move it is. */
export const nameOf = (n, set) => `${set && set.kind === "drill" ? "Line" : "Puzzle"} ${thousands(n)}`;
export const toMove = ({ side }) => `${side === "b" ? "Black" : "White"} to move`;

/** How a puzzle went, in a few words, for lists. */
export const HOW = { right: "Right first time", wrong: "Missed at first", hint: "With a hint", looked: "After a look", shown: "Not found" };
/** The colour that goes with it: a class of the marks in coach.css. */
export const markOf = (r) => (!r ? "" : r.skipped ? "seen" : r.how === "right" ? "got" : r.how === "hint" || r.how === "looked" ? "partly" : "missed");
