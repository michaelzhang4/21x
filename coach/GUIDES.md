# The knowledge guides

`coach/knowledge/<id>.md`: one guide per topic, for the reader. In the app they're under Learn > Knowledge. A lesson asks and
lets you find out; **a guide is for looking things up**: what both sides want, where the pieces go, when a break works, what to
trade, which ending to aim for. The notes in `coach/research/` are for authors; a guide is what a player should get out of them.

`coach/knowledge/alapin.md` is the model, in depth, length and voice. Read it before you write.

Check with `node coach/tools/guides.js <id>`. Fix every ERROR; read every WARNING (most are right). `npm run stamp` checks all
guides, writes the list the app reads (`coach/knowledge/index.json`) and updates the offline copy.

## Format

A small part of Markdown, read strictly by `coach/app/guide.js`:

    # The title, 60 characters at most
    group: openings            (openings, structures, thinking or tactics)
    order: 5                   (its place in the group)
    chapters: alapin           (the course chapters it belongs to, with commas; may be left out)
    side: black                (who "you" are, and who sits at the bottom of the boards)
    names: Alapin Variation, isolated pawn (IQP)
                               (on one line: what books call what's in it, with commas; may be left out)
    blurb: One or two sentences for the card, 220 characters at most.

    ## A section
    A paragraph. Lines that follow each other are one paragraph; an empty line ends it.

    ### A smaller heading
    - A list item
      that goes on in the next line (two spaces)
    - **A name first.** Then what it means.

    ```board What the board shows
    moves: 1.e4 c5 2.Nf3 g6 3.c3 Bg7 4.d4 cxd4 5.cxd4
    line: 5...d5 {A comment on the move just played.} 6.e5
    arrows: g8f6 green, f3e5 red
    squares: d4 yellow
    text: What to look at, and why.
    ```

- **In the text**: `**bold**`, and links: `[words](https://...)`, `[words](#/lesson/<lesson id>)`, `[words](#/guide/<id>)`,
  `[words](#/chapter/<chapter id>)`. Nothing else: no italics, tables, numbered lists or code. A web address with brackets in it
  needs `%28` and `%29`.
- **A board** needs a position: `moves` from the start (best: then Maia knows the history), or `fen` (with `moves` after it, if you
  like). `line` is what the reader steps through from there. `side: white` turns this one board.
- **Arrows and squares** mean what they mean in the lessons: green is you, red the opponent, blue support or an alternative, yellow
  the key square. Three or four arrows say more than eight. An arrow starts on a piece, or where another arrow ends (`c6a5`, `a5c4`).
- **`names`** are for the search and for reading on elsewhere: the usual names of the openings, structures and ideas the guide
  covers, above all where it uses plainer words ("a pawn on its own": isolated pawn). Only what's really in it.
- Moves and squares in the text are recognised by themselves. Write Black's as `...Nf6`, White's as `Nf3`, both with numbers when the
  move number helps (`9...Nf6`).
- The last section is `## Sources`: a list of links, each with a few words on what it's good for.

## What a guide says

Something like this, in the order that helps this topic, with your own headings:

1. **In a minute**: the one idea that explains most of the rest, and the questions to ask at the board.
2. **What White wants, and what you want**: each plan with the sign that it's coming, or the reason to choose it.
3. **Where the pieces go**, and why there.
4. **The breaks**: what has to be true first, and what you get.
5. **What to trade, what to keep**, and the endings to aim for or avoid.
6. **What goes wrong**: the usual mix-ups, and natural moves that fail here.
7. **Where teachers disagree**, if they do, and what decides it on the board.
8. **Games to play through**, with a link and what to watch for.

Seven to twelve boards, 1,500 to 2,700 words (a small topic needs less). If the notes have more, choose what a player needs at the
board most often. The lessons have the rest, and a guide can link to them.

## The rules

They're the course's (`coach/BRIEF.md`, "Truth" and "What a great annotation does"), and three more for guides:

- **No chess from memory.** Everything a guide claims about a position comes from the chapter's notes or its built lessons. In the
  notes, what's marked as checked ([E]) can be said plainly; what a person wrote ([S12]) is an opinion: say so when it matters, or
  leave it out. What the notes call unchecked or stored stays out, unless you check it (`coach/TOOLS.md`).
- **Boards come from the notes or the lessons**, with lines that were checked there. Don't make a line longer from your own head.
- **No numbers from the tools**: no evaluations, percentages, "costs 5 points", or counts of games. "Most players take here" is fine
  if the notes show it. No codes ([E], [S11]), no plans for lessons, nothing about how the course was made.
- When a guide recommends something else than the opening trainer, it says so (`coach/PROGRESS.md` and `coach/DECISIONS.md` list the cases).
- Write to the reader: "you" are Black (or whoever `side` says), the opponent is "White" or "they", a queen is "she". Short
  sentences, plain words, a reason for everything. If a sentence would still be true with the pieces moved around, cut it.
- Own words. Name only people, games and pages that the notes give, with their link.
