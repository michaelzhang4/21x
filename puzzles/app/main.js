// The Puzzles tab: its screens, for the course's half of the page to show (coach/app/main.js), and what they share. The format
// of the puzzles and the rules of solving are in puzzles/SCHEMA.md.
//
//   #/puzzles              what to do now, the sets   (home.js)
//   #/puzzles/set/<id>     a set                      (setview.js)
//   #/puzzles/solve        solving                    (solve.js, and one puzzle: solving.js)
//   #/puzzles/program      the Woodpecker Method      (woodpecker.js)
//   #/puzzles/stats        how it's going             (progress.js)
//   #/puzzles/add          sets of your own           (add.js)
import { AddView } from "./add.js";
import { HomeView } from "./home.js";
import { ProgressView } from "./progress.js";
import { SetView } from "./setview.js";
import { Sets } from "./sets.js";
import { SolveView } from "./solve.js";
import { Store } from "./store.js";
import { WoodpeckerView } from "./woodpecker.js";

export { forgetProgress, loadProgress, progressWords, saveProgress } from "./files.js";

/** What the tab leads to: its screens to choose from at the top, each with its name, address and words. */
export const HALVES = { label: "Puzzles", screens: [["solve", "#/puzzles", "Solve"], ["progress", "#/puzzles/stats", "Progress"]] };

export const VIEWS = {
  puzzles: HomeView, "puzzles/set": SetView, "puzzles/solve": SolveView, "puzzles/program": WoodpeckerView, "puzzles/stats": ProgressView, "puzzles/add": AddView,
};

/** What the screens share: { store, sets, session (the puzzles being solved now) }. */
export function open(storage) {
  const store = new Store(storage);
  return { store, sets: new Sets(new URL("../build/", import.meta.url), { own: () => store.sets }), session: null };
}

/**
 * Another tab has written something: read it. If it has got further with the session that's here, or finished it, or had everything
 * forgotten, this copy is out of date: it's let go of, and whoever wants to go on takes it from what's stored. Gives whether that was so.
 */
export function reread(p) {
  const { store, session } = p, { since } = store;
  store.load();
  if (!session || session.over || (store.since === since && !session.overtaken())) return false;
  p.session = null;
  return true;
}
