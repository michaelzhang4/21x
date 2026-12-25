// Puzzles from games the player played in this app: the moments of an attack that are worth another look, picked and explained by hand
// after going over the game with Stockfish and Maia. The game's moves are here too, so its positions are worked out from them. Each game
// makes a set of its own.
//   node puzzles/tools/games.js        then: node puzzles/tools/index.js, npm run stamp
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Position } from "../../js/rules.js";
import { buildLine, sanTokens } from "../../coach/app/chess.js";
import { problemWith, writeSet } from "./sets.js";

// puzzles, easy ones first. at: which move of the game it asks about, counting both sides' (the one before it is played for you);
// answer: the solution; ask, also, fine, miss, themes, prompt, why: as in puzzles/SCHEMA.md, the moves written as in the answer.
export const GAMES = [
  {
    id: "mygame-20261224", order: 2, side: "b", title: "Your game of 24 December",
    blurb: "Three moments from your attack against Maia 1700: the finish you found, and two you can learn.",
    from: "Your game against Maia 1700, 24 December 2026",
    moves: "1. Nf3 b6 2. g3 Bb7 3. Bg2 Nc6 4. O-O d6 5. d3 e5 6. Nbd2 h5 7. Ne1 g5 8. Nb3 f5 9. d4 e4 10. d5 Ne5 11. f3 h4 12. fxe4 hxg3 13. hxg3 f4 " +
      "14. gxf4 gxf4 15. Bxf4 Qh4 16. Be3 Qh2+ 17. Kf2 Be7 18. Nf3 Bh4+ 19. Nxh4 Qxh4+ 20. Kg1 Ng4 21. Bf4 O-O-O 22. Qe1 Qh5 23. Qg3 N8f6 24. Nd4 Rdg8 " +
      "25. Qf3 Nxe4 26. Qxe4 Bxd5 27. Qxd5 Ne3 28. Qxh5 Rxg2+ 29. Kh1 Rxh5+ 30. Bh2 Rhxh2#",
    puzzles: [
      {
        at: 56, answer: "Rxg2+ Kh1 Rxh5+ Bh2 Rhxh2#", miss: 0.23, themes: ["mate", "mateIn3", "intermezzo", "kingsideAttack", "middlegame"],
        prompt: "White has just taken your queen. What now?",
        why: "Don't take back yet. First the rook checks on g2, where the knight on e3 protects it. The king has to go to h1, and then the other rook " +
          "takes the queen with check and mates on the h-file. You found this in the game.",
      },
      {
        at: 40, answer: "Qh2+ Kf2 Ng4+ Ke1 Nxe3 Qd3 Nxf1", ask: 1, fine: "Nf6", miss: 0.69, themes: ["exposedKing", "kingsideAttack", "fork", "middlegame"],
        prompt: "White's king has slipped back to g1. How do you go on?",
        why: "The queen's check comes first: the king has to step out to f2, and now the knight arrives on g4 with check. After Ke1 the knight takes on e3 " +
          "and hits queen, rook and bishop at once. After Kf3 the rook gives itself up on h3 and it's mate, as it was three moves earlier. In the game " +
          "you played ...Ng4 straight away, and that gave White a move to defend with Bf4.",
      },
      {
        at: 34, answer: "Ng4+ Kf3 Rh3+ Kxg4 Qg3+ Kf5 Bc8#", ask: 2, fine: "Be7 Nf6 Qh4+", miss: 0.92,
        themes: ["mate", "mateIn4", "sacrifice", "attraction", "exposedKing", "kingsideAttack", "middlegame"],
        prompt: "White's king has just been forced out to f2. There's a mate in four.",
        why: "The knight's check leaves the king one square, f3. Then the rook gives itself up on h3. If the king takes the knight, the queen checks on g3 " +
          "and the bishop mates from c8. If the bishop takes the rook, the knight goes back to e5 and that's mate. In the game you played ...Be7, which " +
          "still wins but lets him out of the net.",
      },
    ],
  },
];

/** Moves in words, played from a position. */
function play(pos, words) {
  const san = sanTokens(words), line = buildLine(pos, san);
  if (line.length < san.length) throw new Error(`${san[line.length]} can't be played after ${san.slice(0, line.length).join(" ") || "that"}`);
  return line;
}

/** The set made of a game. */
export function setOf({ moves, puzzles, from, ...head }) {
  const played = play(Position.start(), moves);
  return {
    v: 1, group: "games", kind: "tactics", chapter: "", source: { name: "Your own game in this app" }, ...head,
    puzzles: puzzles.map(({ at, answer, also = "", fine = "", ...rest }) => {
      const theirs = played[at - 2], uci = (words) => sanTokens(words).map((san) => play(theirs.pos, san)[0].uci);
      return {
        id: `${head.id.replace("-", "_")}_${at}`, fen: theirs.before.fen(), moves: [theirs, ...play(theirs.pos, answer)].map((x) => x.uci).join(" "), setup: 1,
        also: uci(also), fine: uci(fine), from, ...rest,
      };
    }),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  for (const game of GAMES) {
    const set = setOf(game), wrong = set.puzzles.map((p) => [p.id, problemWith(p, set.side)]).filter(([, w]) => w);
    if (wrong.length) throw new Error(`${set.id}: ${wrong.join("; ")}`);
    console.log(`${set.id}: ${set.puzzles.length} puzzles${writeSet(set) ? "" : " (as it was)"}`);
  }
}
