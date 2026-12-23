# Where the project stands (kept by the manager)

**23 December, 09:15.** 124 lessons in 15 chapters are written, checked, built and live in the player. No agents are running and the engine
service is stopped (`coach/ask` starts it again; Maia then takes some minutes to load from D:).

## The caps we worked to (all reached; no writers are running)

dragon-attack 8-9, dragon-quiet 11, london-and-catalan 11, qgd 9-10, alapin 8, closed-and-flank 8, maroczy 8, queen-d4 8,
gambits-and-odd 8, anti-sicilians-attack 8, finding-plans 8, read-the-structure 8, tactics-against-you 7, pawn-breaks 6,
tactics-you-play 6. The top of each `research/<id>.md` says what is done and which lessons would come next.

**Finished chapters** (lessons): dragon-attack 9, dragon-quiet 11, queen-d4 8, qgd 10, london-and-catalan 11, tactics-against-you 7, alapin 8, closed-and-flank 8, maroczy 8, read-the-structure 8, gambits-and-odd 8, pawn-breaks 6 (no lesson on ...b5 or ...a4 yet), anti-sicilians-attack 8 (2.f4 and 3.h4 have no lesson yet), tactics-you-play 6 (Maroczy games there skip 8...Bxd4), finding-plans 8. What they'd write next is at the top
or in the last section of each research file (qgd also has two drafts in `research/qgd-drafts`).

**Finished tools:** engines, databases, lesson player (tried with a real build), Lichess and Wikibooks notes (`ask notes`).

**Builds:** a script builds each chapter when a file with its name is put in `tmp/manager/ready`; results in `tmp/manager/builds.log`.

## Not started

trades, sacrifices-for-position, piece-play, what-they-get-wrong, converting, attack-the-king, defend-the-king,
endgames-from-your-openings, endgames-to-know, model-games. Scope in `CHAPTERS.md`, how to write them in `THEMES.md`.

## Good to know

- **Backup (23 December):** the user chose to put the course in the app's own, public GitHub repository: lessons, builds, player, tools and
  notes. `bin`, `data`, `tmp` and `.venv` stay on this PC (too big, can be made again, or other people's studies, which aren't ours to
  publish); `.git/info/exclude` keeps them out. To save new work, in the app's folder: `git add coach`, commit, push.
- Start the course with `coach/start.cmd`, then http://localhost:8000/coach/. Only this PC can see that address.
- After changing a lesson: `coach/ask check <chapter>`, then `coach/ask build <chapter>`, then `node --test coach/app/test/*.test.js`.
- For the user: `tmp/tactics-against-you` (33 MB) can be emptied; the writer was not allowed to.
- Where lessons recommend something else than their trainer: English 6...d6 or 6...a6 (trainer 6...Nh6); Maroczy 6.Be3 d6 in every
   move order (the trainer plays 6...Qb6 after 3.c4 or 1.Nf3) and 10...Be6 after 8...Nf6; QGD after 5.e4 ...Be7 and ...c5 (trainer ...b5) and
   after 10.a3 ...b6 (trainer ...h6); Alapin 8.Bb5 dxe5 (trainer 8...g6). Trainer gap: Grand Prix 6.f5 ... 11.Bd3 c4 12.exd5, where 12...cxd3 is
   needed; the trainer has nothing there and no lesson covers it. Offered beside the trainer's move: Morra 3...Nf6, ...Kg8.

## To continue later

A new writer needs: BRIEF, STANDARD (with its two pilot lessons), CHAPTERS, DECISIONS, SCHEMA, TOOLS, THEMES, and the top of the
chapter's research file. One writer per chapter. Fewer at once costs no more tokens in total and is easier on the PC.
