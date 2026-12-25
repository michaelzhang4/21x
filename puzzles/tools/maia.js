// What players do, for the tools that make the sets: Maia, the app's own (js/maia3.js), asked how likely a player of a rating is to
// play each move. The lessons' tables have the same numbers, from the same network. It runs in this process, about half a second a
// position, and what it says is kept in a file like the engine's (cache.js).
//
//   const people = new People({ cache: "lessons" });
//   const odds = await people.odds(positions);   // Position objects, the game up to now, oldest first: the last is the one to move in
//   odds.get("e2e4")                             // 0-1, for every legal move
import { constants, setPriority } from "node:os";
import { loadModel } from "../../js/maia3.js";
import { BLACK, Position, moveToUci } from "../../js/rules.js";
import { readModelFile } from "../../tools/model-file.js";
import { Kept } from "./cache.js";

const HISTORY = 8; // how many positions Maia looks at

export class People {
  constructor({ cache = "", elo = 1800, folder } = {}) {
    this.elo = elo;
    this.found = new Kept(cache && `${cache}-maia`, folder);
    this.last = Promise.resolve(); // one at a time
    this.asked = 0; // how many positions this run has worked out
  }

  async odds(positions) {
    const seen = positions.slice(-HISTORY), pos = seen[seen.length - 1];
    const name = `${this.elo} ${seen.map((p) => p.key().split(" ").slice(0, 2).join(" ")).join(" > ")} ${pos.key().split(" ").slice(2).join(" ")}`;
    if (!this.found.has(name)) {
      this.last = this.last.then(async () => {
        if (this.found.has(name)) return;
        if (!this.model) {
          setPriority(constants.priority.PRIORITY_BELOW_NORMAL);
          this.model = loadModel(readModelFile());
        }
        const { moves } = await this.model.predict(seen.map((p) => ({ board: p.board, blackToMove: p.turn === BLACK })), pos.legalMoves().map(moveToUci), this.elo, this.elo);
        this.found.keep(name, { odds: Object.fromEntries(moves.map((m) => [m.uci, Number(m.p.toFixed(4))])) });
        this.asked++;
      });
      await this.last;
    }
    return new Map(Object.entries(this.found.get(name).odds));
  }
}

/** The positions of a game: from `start` (a Position, or the start of a game), after each of `moves` (UCI). */
export function positionsOf(moves, start = Position.start()) {
  const out = [start];
  for (const uci of moves) {
    const pos = out[out.length - 1];
    out.push(pos.play(pos.moveFromUci(uci)));
  }
  return out;
}
