// Words for the lessons' puzzles, where the lesson's own don't fit. A lesson talks to somebody who reads the lesson: it says "the same
// question as before", it tells Black why a mistake was one (in lesson-slips you're White), and what it says about a wrong move often
// gives the right one away. puzzles/tools/lessons.js reads this file and puts it into the sets: run it after a change here, as its
// first lines say. An id holds the position, so no words can end up at another board.
//
// QUESTIONS: for the puzzle of a lesson's question, any of these:
//   last     [FEN, UCI]: the position before it and the move just played, where the lesson's own line doesn't have them. They come from
//            the Lichess puzzle that the position is from, or it's the one move that fits what the lesson says was just played
//   prompt   what's asked, in the place of the lesson's prompt
//   why      what's said when it's over: a text, or changes to the lesson's, [what it says, what to say instead]. "a … b" is
//            everything from a to b, and "" leaves it out
//   reasons  what's said about a first move that isn't it, while you're still looking, by move (without + and #): a text, or changes
// SLIPS: for a puzzle of lesson-slips, the mistake and the answer that the words are about, and the words, for White.

export const QUESTIONS = {
  "dragon-attack-01-before-the-storm_1agyx2j": {
    reasons: {
      Re8: [[", and now ...d5 just loses a pawn.", ", and your chance has gone."]],
      d6: [["White castles, and when ...d5 comes now, your d-pawn has needed two moves for what it could have done in one. Follow the line: you reach the very position of the next question, except that it's White's turn instead of yours.", ""]],
    },
  },
  "dragon-attack-01-before-the-storm_p20hj2": {
    reasons: {
      Bb7: [["It stands on your own open file, so the rook has nothing to do on b8, and it stares", "It stands on your own open file, where a rook should be, and it stares"]],
    },
  },
  "dragon-attack-01-before-the-storm_1fuusff": {
    reasons: {
      Be6: [["...Bf5 points at the king, and the king can't.", ""]],
      Rb8: [["You still have ...Bf5, but White has got the most useful defensive move for free. Threaten c2 first and there's no pawn move that helps.", "White has got the most useful defensive move for free."]],
    },
  },
  "dragon-attack-01-before-the-storm_2zcmou": {
    last: ["2b2rk1/p3ppbp/2p3p1/8/8/qrP1B3/P1PQ1PPP/1K1R3R w - - 0 16", "a2b3"],
  },
  "dragon-attack-01-before-the-storm_jf1ql7": {
    last: ["1rr3k1/p3pp1p/1q2b1p1/3p3P/3Q4/P4P2/1PP3P1/2KR1B1R w - - 1 18", "h5g6"],
  },
  "dragon-attack-02-now-what_1rg7eve": {
    prompt: "White has just pushed the f-pawn to f4, and nothing is attacked yet. What can you attack, what does White want, and what's your plan?",
    why: [["Two of the three questions have the same answer.", "Two things fit together."]],
  },
  "dragon-attack-02-now-what_byp6uo": {
    prompt: "White has pushed through to e5, and the pawn attacks your knight. It has five safe squares. Where does it go, and why there?",
    why: [["At move 11 the same jump was a wasted move, because nothing was loose behind the knight and g4 chased it back. Now 15.g4 is too slow:", "Chasing it with 15.g4 is too slow:"]],
  },
  "dragon-attack-02-now-what_1685ilw": {
    why: [["All three questions point the same way.", "Everything points the same way."]],
  },
  "dragon-attack-02-now-what_5lkn9m": {
    last: ["2r2rk1/pp2ppbp/2np1np1/q7/2BNPPb1/2N1B1Q1/PPP3PP/R4RK1 w - - 11 12", "c4b3"],
  },
  "dragon-attack-02-now-what_stuzvj": {
    last: ["r1b1k2r/pp1pP1bp/5np1/q1p1Q3/4P3/8/PPP2PPP/RN2KBNR w KQkq - 1 10", "b1c3"],
  },
  "dragon-attack-02-now-what_p0mm1w": {
    last: ["r2qr1k1/pb2ppbp/1p4p1/3nP3/3N4/1PN1B2P/1PPQ2P1/R4RK1 w - - 0 16", "e5e6"],
  },
  "dragon-attack-02-now-what_11nt9ja": {
    last: ["r1q2rk1/pp1nppbp/2b3p1/4P3/8/2N1BB2/PPP3PP/R2Q1RK1 w - - 0 14", "e5e6"],
    why: [["Two things are different this time.", "Two things speak for taking."]],
  },
  "dragon-attack-03-out-of-habit_18mx90j": {
    reasons: {
      bxc6: "Now White has time to take on e4, and your best moment has gone.",
    },
  },
  "dragon-attack-03-out-of-habit_yeovut": {
    prompt: "White's bishop has come to d4. It attacks your queen, and the other way along the diagonal it looks at the rook on h8. Your knight on e4 is still under attack as well. What now?",
  },
  "dragon-attack-03-out-of-habit_1tbn7w6": {
    last: ["r1bqk1nr/3pppbp/p1n3p1/1p6/1P1NP3/2N1B3/P1P1BPPP/R2QK2R w KQkq - 1 10", "d4c6"],
  },
  "dragon-attack-03-out-of-habit_c0xelr": {
    last: ["r2qk2r/p4pbp/2p3p1/2Bnpb2/8/5P2/PPPQ2PP/RN2KB1R w KQkq - 2 12", "f1c4"],
    prompt: "White has played f3, and the bishop on c5 keeps you from castling. What do you do?",
    why: [["The same two questions find it.", "Two questions find it."]],
  },
  "dragon-attack-03-out-of-habit_xxvxhb": {
    last: ["r1bq1rk1/5pbp/p1p2np1/3p4/3N4/2N1BP2/PPP3PP/R2Q1RK1 w - - 0 13", "d4c6"],
    prompt: "White's knight has just taken a pawn on c6 and attacks your queen. You have no check to help you. Where does she go?",
  },
  "dragon-attack-04-when-your-queen-is-attacked_su1pvp": {
    reasons: {
      Ng4: [[", and the free pawn on e4 is still standing there.", ", and you've left something better."]],
      "O-O": "It isn't terrible, but you had something better, and White has time to guard everything now. You've also castled into the attack that ...Qa5 was meant to prevent.",
    },
  },
  "dragon-attack-04-when-your-queen-is-attacked_l8ir8z": {
    prompt: "White's knight has just taken on c6 and attacks your queen, just as your knight attacks White's. What do you do?",
    reasons: {
      Bxc3: "Your queen is still standing on a5, and White simply takes her. You get White's queen back, but when the trades are over White has a piece more.",
    },
  },
  "dragon-attack-04-when-your-queen-is-attacked_3v7biv": {
    prompt: "White's bishop has stepped back to d3 and guards e4. Nothing of White's is hanging now. What do you play?",
  },
  "dragon-attack-04-when-your-queen-is-attacked_14tc559": {
    why: [["Ask the question every time, and accept the answer. Here there's nothing to take:", "Before you move an attacked queen, ask what she can take. Here there's nothing:"]],
  },
  "dragon-attack-05-a-bishop-in-front-of-d5_o38tsj": {
    reasons: {
      Na5: [["The bishop goes to b3, and when you push ...d5 White goes past with e5.", "The bishop just goes to b3, and your knight has left the centre."]],
      d6: [["But you give up the chance to play ...d5 in one move, and you let White off the hook.", "But you let White off the hook."]],
      e6: [["It prepares ...d5 with a pawn behind it. That's solid,", "It's solid,"]],
    },
  },
  "dragon-attack-05-a-bishop-in-front-of-d5_17s6vvl": {
    why: [["Ask what made the trick fail. It was White's knight jumping to d5.", "If you take on e4 at once, White's knight jumps to d5."], ["and now you threaten ...Nxe4 all over again,", "and now you really threaten ...Nxe4,"]],
  },
  "dragon-attack-05-a-bishop-in-front-of-d5_ovsqia": {
    last: ["r1b2rk1/pp1pppbp/1qn3p1/8/2BNP1n1/2N1BP2/PPP3PP/1R1QK2R w K - 3 10", "c3d5"],
  },
  "dragon-attack-05-a-bishop-in-front-of-d5_lvp4xb": {
    last: ["r1b2rk1/pp1p1pbp/1qn1pnp1/2p3B1/2B1P3/2NP1N2/PPP2PPP/R2QK2R w KQ - 0 9", "a2a3"],
    prompt: "Your queen on b6 looks at b2, and White has just played a3. What do you do, and what don't you do?",
  },
  "dragon-attack-05-a-bishop-in-front-of-d5_7mspbz": {
    prompt: "White has played f3 and put the bishop on e2. What's your plan?",
    why: [["In this lesson ...Qb6 was the move because White's other bishop stood on c4: it had no guard, and it held your d-pawn back.", "The queen goes to b6 when White's other bishop stands on c4: it has no guard there, and it holds your d-pawn back."]],
  },
  "dragon-attack-06-the-missing-move_110triz": {
    reasons: {
      Bd7: "It's healthy, like castling. But White gets a move to put things right.",
      Bg4: [["The same square was open to a piece that attacks something worth having.", ""]],
      "O-O": [["If White answers h3 you've got the position of lesson 2. White just gets away", "White just gets away"]],
    },
  },
  "dragon-attack-06-the-missing-move_my1ah9": {
    last: ["r1b2rk1/p1q1ppbp/2p2np1/2N5/8/3N4/PPPP1PPP/R1BQR1K1 w - - 1 13", "b2b3"],
  },
  "dragon-attack-06-the-missing-move_ut5up": {
    prompt: "You're White. Black has taken a knight on c3, and you can take back in three ways. What do you do?",
  },
  "dragon-attack-06-the-missing-move_1tt1hlu": {
    prompt: "White's queen stands on f3, and there's no pawn on h3. What do you do, and what do you leave alone?",
  },
  "dragon-attack-07-where-the-queen-lives_ru404n": {
    why: [["It's the same idea as in the last lesson: a familiar move is missing, so do what it was there to stop.", "White hasn't played h3, the move that keeps your knight out of g4, so go there."]],
  },
  "dragon-attack-07-where-the-queen-lives_1b7fd8k": {
    prompt: "White's b-pawn attacks your queen. Where does she go?",
  },
  "dragon-attack-07-where-the-queen-lives_1hdk6yu": {
    why: [["The pawn on a2 looks free again,", "The pawn on a2 looks free,"]],
  },
  "dragon-attack-07-where-the-queen-lives_yxr24m": {
    why: [["In the lesson this knight move was a mistake, because e5 and a jump to b5 followed. Now your pawns", "This knight move can be a mistake, when e5 and a jump to b5 follow. Here your pawns"], ["Always ask the same question, and be ready for a different answer.", ""]],
  },
  "dragon-attack-08-one-move-later_oi0lm4": {
    why: [["One detail has changed since the last move: your rook stands on e8.", "Your rook stands on e8, and that decides it."], ["Don't remember the move alone, remember the question: what went wrong last time, and is it still true?", "Often this capture goes wrong, so ask each time what's against it, and whether it's still true."]],
    reasons: {
      Ne5: [[": White gets time to trade on f6, and without your f6 knight nobody can take on e4.", ": White gets time to trade on f6, and the moment has gone."]],
      Nxd5: "White takes back with the pawn. You've a decent game, but you had more than that.",
    },
  },
  "dragon-attack-08-one-move-later_1yv9tit": {
    reasons: {
      Qh5: "She guards the h-file from there. She's a bit far from the centre, that's all.",
    },
  },
  "dragon-attack-08-one-move-later_1fnnp5s": {
    why: [["It's the same picture in a different line: White's", "White's"]],
  },
  "dragon-attack-08-one-move-later_dwsyno": {
    last: ["1rbq1rk1/p2pppbp/2p2np1/8/2B1P3/2N1B3/PPPQ1PPP/R3K2R w KQ - 6 10", "e1c1"],
  },
  "dragon-attack-09-knight-to-c4_aevjfy": {
    reasons: {
      Bg7: [["It has the same problem: after f4 the knight must go back, and this time the pawn on a7 will feel it too.", "After f4 the knight must go back, and the pawn on a7 will feel it too."]],
    },
  },
  "dragon-attack-09-knight-to-c4_gdzlgo": {
    reasons: {
      Rb8: [["Your knight has lost the square c4 as an escape, because the rook doesn't guard it any more.", "The rook was guarding your knight's way out."]],
    },
  },
  "dragon-quiet-01-quiet-and-castled_1n2h3si": {
    prompt: "Your pawns all stand one step from home, and White's pieces look at d6. What do you play?",
    why: [["The sign is the one from the lesson:", "The sign to look for:"]],
  },
  "dragon-quiet-03-king-still-home_1h26quh": {
    reasons: {
      Ng4: [["With a pawn on d6 your own bishop on c8 would take back. With the pawn on d7 it can't, so the knight is simply gone.", "Your bishop on c8 can't take back, because your own d-pawn is in its way, so the knight is simply gone."]],
      Re8: [[", and the same break that worked a move ago now costs a pawn.", ", and your best moment has gone."]],
    },
  },
  "dragon-quiet-03-king-still-home_cj7764": {
    reasons: {
      Qxd2: [[", and the pawn on g2 is safe.", "."]],
    },
  },
  "dragon-quiet-03-king-still-home_13cynzz": {
    reasons: {
      Qxh1: [["You find the pawn move a step too late, and when the captures are over White is a bishop ahead.", "When the captures are over White is a bishop ahead."]],
    },
  },
  "dragon-quiet-03-king-still-home_17mxzi6": {
    prompt: "White's bishop stands on f3, and White wants to castle next. What do you do?",
    why: [[", just like in the lesson.", "."]],
  },
  "dragon-quiet-03-king-still-home_xa9y96": {
    prompt: "You're White. You've castled, and Black's king is still on e8 with a queen in front of it. What do you play?",
    why: [["The same question in another opening.", ""]],
  },
  "dragon-quiet-04-the-wedge-on-e5_1it92mk": {
    prompt: "Nothing is attacked, and the board is quiet. What can you attack, which of your pieces does the least, and what does White want? Give your plan for the next five moves.",
    reasons: {
      c5: [["With the queen on e7 the same push works.", ""]],
    },
  },
  "dragon-quiet-04-the-wedge-on-e5_1nshfno": {
    prompt: "Your pawns stand on c6, d5 and e6 against White's pawn on e5. How do you play against White's centre?",
    why: [["In the lesson the f-pawn was right, because White's wedge stood alone and there was nothing else to hit. Here White has a pawn on d4 behind it.", "The f-pawn would be right if White's pawn on e5 stood alone. But it has a pawn on d4 behind it."]],
  },
  "dragon-quiet-04-the-wedge-on-e5_g0to8v": {
    prompt: "You're White, and Black has a pawn past the middle. It takes f3 and d3 from your pieces, and Black's queen and bishop stand behind it. What do you do about it?",
    why: [["It's the lesson with colours reversed.", ""]],
  },
  "dragon-quiet-05-why-take-on-c6_1yo1e9z": {
    why: [["This is the move that was a mistake a moment ago. What has changed is your queen.", "This move is only good because of your queen."]],
  },
  "dragon-quiet-05-why-take-on-c6_1u24xey": {
    last: ["rn1qkb1r/pb2pppp/1p1p1n2/2p5/2P1P3/2NP1B2/PP3PPP/R1BQK1NR b KQkq - 1 6", "g7g6"],
    prompt: "You're White. Both sides have a bishop on the long light-squared diagonal, and Black's knight stands on f6. What do you do?",
  },
  "dragon-quiet-06-the-extra-centre-pawn_2nev4z": {
    reasons: {
      "O-O": "It isn't a blunder, but it lets White in. The push hits your knight, and next the pawn takes on d6 and hits your queen. You can hold it, but White is the one having fun.",
    },
  },
  "dragon-quiet-06-the-extra-centre-pawn_w5uqe7": {
    last: ["r2q1rk1/3nppbp/p1pp1np1/6B1/P3P3/2N2Q1P/1PP2PP1/3RRBK1 b - - 1 15", "a6a5"],
    prompt: "You're White. Black has a knight on d7 and a pawn on d6, so e5 is covered twice. What do you play?",
  },
  "dragon-quiet-06-the-extra-centre-pawn_196gf6a": {
    last: ["r4r2/p1q1ppkp/2pp1np1/1pn5/3QP3/P1N2B2/1PP2PPP/1R2R1K1 b - - 3 18", "a7a5"],
  },
  "dragon-quiet-07-the-pawn-hits-your-knight_16ca1kt": {
    prompt: "White holds the pawn on e5 with the f-pawn, and your kingside is still at home. What do you play, and why is this the moment for it?",
    reasons: {
      d6: [["But get the knight out and castle first, and the same push will be worth twice as much.", "It's just worth much more later."]],
    },
  },
  "dragon-quiet-07-the-pawn-hits-your-knight_17jb5lu": {
    prompt: "Both kings are safe, and White's pawn on e5 takes f6 from your pieces. White threatens nothing yet. How do you go on?",
    reasons: {
      d5: [["There it had a job: it covered c6. Here nothing attacks c6, so the pawn", "The pawn"]],
    },
  },
  "dragon-quiet-07-the-pawn-hits-your-knight_yhia87": {
    last: ["2kr3r/pbqpppbp/2p3p1/4Pn2/5P2/1PN5/P1P1BBPP/R2Q1RK1 w - - 5 15", "f2a7"],
    prompt: "White has a pawn on e5, you've castled long, and White's bishop has picked up a pawn on a7. What do you do?",
  },
  "dragon-quiet-07-the-pawn-hits-your-knight_i3lc28": {
    last: ["r1bqkb1r/ppp2ppp/2n5/4p3/8/2P2NP1/P2PPPBP/R1BQK2R b KQkq - 0 7", "e5e4"],
    prompt: "You're White, and a pawn has just hit your knight. Where does it go?",
    why: [["The same story with colours reversed.", ""]],
  },
  "dragon-quiet-07-the-pawn-hits-your-knight_xl9db3": {
    prompt: "White has traded on c6, put the bishop on d4 and pushed the pawn to e5. Your knight is hit. Where does it go?",
    why: [["You don't go home because it's a rule. In the lesson the knight went home because every other square could be attacked. Here d5", "Often a knight has to go home here, because every other square can be attacked. This time d5"]],
  },
  "dragon-quiet-08-face-to-face_1xuclvx": {
    reasons: {
      Nh6: [["Against 9.f4 White's bishop still stood on e3 and the long diagonal was yours. Here the push", "The push"]],
      d6: [["It works when White's e-pawn can only take or stand still. Here taking opens", "Taking opens"], ["The rule about which pawn hits the wedge is a good one. It just comes second. Loose pieces come first.", "Loose pieces come first."]],
    },
  },
  "dragon-quiet-08-face-to-face_1a81y7r": {
    reasons: {
      f6: [["It shuts the diagonal, but it also takes f6 away from your knight, and that was its only good square. White takes", "It shuts the diagonal, but White takes"]],
    },
  },
  "dragon-quiet-08-face-to-face_1xbs73l": {
    last: ["r2qkb1r/pb1pppnp/2p3p1/4P3/3Q2P1/2N5/PPP2P1P/R1B1KB1R w KQkq - 3 10", "f1g2"],
    why: [[": the same picture as on d4 and g7, only on the other long diagonal, and this time the pawn is yours.", ", and the pawn is yours."]],
  },
  "dragon-quiet-08-face-to-face_8gkfez": {
    last: ["r1bq1rk1/1p2ppbp/p1np1np1/2p5/2P1P3/P1NP2P1/1P2NPBP/R1BQ1RK1 b - - 0 9", "b7b6"],
    prompt: "An English Opening, and you have White. What do you play?",
  },
  "dragon-quiet-08-face-to-face_uwmn71": {
    why: [["The rule says: check the push to e6 first. Do it, and you find nothing.", "Check the push to e6 first. You'll find nothing."], ["a good one again. On d4 against g7 it was a mistake; here", "a good one. With White's bishop on d4 it would be a mistake; here"]],
  },
  "dragon-quiet-09-the-knight-on-b3_n8okt4": {
    reasons: {
      Rc8: [["White's push to e5 is still in the air, and when it comes you'll want the knight on d7 anyway.", "But White's push to e5 is still in the air."]],
    },
  },
  "dragon-quiet-09-the-knight-on-b3_18p6dtk": {
    reasons: {
      Ne8: [["With your knight on e8 nobody attacks e4 any more, so giving a rook on c3 has lost its point. Before you save an attacked piece, look for what it can take.", "Before you save an attacked piece, look for something bigger."]],
    },
  },
  "dragon-quiet-09-the-knight-on-b3_43mnay": {
    last: ["2rq1rk1/pp1bppbp/3p1np1/4n3/3NPP2/2N1B3/PPP1B1PP/R2Q1R1K w - - 0 13", "f4f5"],
  },
  "dragon-quiet-09-the-knight-on-b3_1saw0bc": {
    prompt: "White has traded the knights and wants to open lines against your king with the f-pawn. What do you play?",
    why: [["The pawns look different, and your bishops stand elsewhere. The question is the same: who guards e4?", "Ask who guards e4."]],
  },
  "dragon-quiet-09-the-knight-on-b3_1qjhb80": {
    why: [["In the lesson your bishop had to guard c6 before the b-pawn could go on, and ...Bb7 is just as good here. But look at what has changed: White's", "Usually the bishop has to guard c6 before the b-pawn goes on, and ...Bb7 is just as good here. But White's"]],
  },
  "dragon-quiet-10-what-f4-leaves-behind_1sxudlp": {
    last: ["r3k2r/pp2ppbp/1qbp2p1/8/3NP3/2N1Q3/PPP2PPP/2KR3R w kq - 0 13", "f2f4"],
  },
  "dragon-quiet-10-what-f4-leaves-behind_11bn9bg": {
    prompt: "White's f-pawn has gone to f5, and now it looks at g6. Your pieces are developed. What do you play?",
  },
  "dragon-quiet-11-be3-first_ef8q6i": {
    prompt: "You're White. Two bishops stare at each other on the long diagonal, and yours has no guard. What do you play?",
  },
  "dragon-quiet-11-be3-first_2tti6i": {
    last: ["r1bqkbnr/pp1p1p1p/2n1p1p1/2p3B1/4P3/3P1N2/PPP1BPPP/RN1QK2R b KQkq - 1 5", "g8f6"],
    prompt: "You're White. Black's king's knight has come out and the g-pawn has moved, but look at what's still missing. What do you play?",
  },
  "maroczy-01-less-room_1dx3762": {
    prompt: "The queens and the dark-squared bishops are gone, and a white knight stands on d5. It wants to take on e7 with check. You can take it with the bishop or with the knight. Which of the two do you want to keep, and why?",
    reasons: {
      e6: [["Taking on d5 with the bishop saves you all that.", ""]],
    },
  },
  "maroczy-01-less-room_1n59tex": {
    last: ["r3k2r/2qbppbp/p1np2p1/1p1n4/3NP3/1B2BQ2/PPP2PPP/R4RK1 w kq - 0 13", "e4d5"],
    prompt: "White's e-pawn has just taken on d5 and attacks your knight on c6. What do you play?",
  },
  "maroczy-01-less-room_1jkik7j": {
    prompt: "White's bishop has taken a knight on g4. What do you play?",
    why: [["is wrong this time.", "is wrong here."]],
  },
  "maroczy-01-less-room_anwiuu": {
    why: [["The same choice again.", ""]],
  },
  "maroczy-02-who-goes-first_ijyxtj": {
    reasons: {
      Rc8: [["Put the queen on a5 first and the rook gets to c8 for free.", ""]],
      a6: "It's a move for later. Right now White answers 12.f4, f5 opens lines, and the knight reaches d5 while your king is still in the middle.",
    },
  },
  "maroczy-02-who-goes-first_1tk65qk": {
    reasons: {
      Nd7: [["It just lets the best moment for ...b5 go by.", "It just lets the best moment go by."]],
      Rab8: "A second rook gets ready. That's a fine idea while you still have to prepare something. Here you don't.",
    },
  },
  "maroczy-02-who-goes-first_fkprul": {
    prompt: "You're White, and it's Black who has the bind. What's the plan, and does the order of moves matter?",
  },
  "maroczy-03-nothing-is-happening_14a423g": {
    prompt: "White hasn't castled, and the rook has come to d1 at once. Where does your bishop go, or is it the queen's turn?",
    why: [["Most of this chapter tells you to put the bishop on e6. Here that's wrong.", "In the Maroczy your bishop often goes to e6. Here that's wrong."]],
  },
  "maroczy-04-a-price-worth-paying_1b70abe": {
    prompt: "White has the two bishops and is getting ready for e4 and f4. What's your plan, and does it matter which piece goes first?",
  },
  "maroczy-05-the-knight-lands-on-d5_u3x5nl": {
    reasons: {
      "O-O": [["Castling is the right move one step later, after the knight has been swapped off.", ""]],
    },
  },
  "maroczy-05-the-knight-lands-on-d5_15vaulw": {
    last: ["3rr3/1p2ppk1/p2p1n1p/2nP4/2P2B1q/1P2QP2/P1B2KP1/2R1R3 w - - 3 37", "f2e2"],
    why: [["In the lesson this push was wrong while White's queen stood on d4 and looked at f6.", "This push is wrong while White's queen stands on d4 and looks at f6."]],
  },
  "maroczy-05-the-knight-lands-on-d5_pj1d2m": {
    last: ["r2qr1k1/1b1n1ppp/1pp2b2/p2p4/PP1P4/2N1PN2/4BPPP/2RQ1RK1 w - - 0 14", "b4b5"],
    why: [["Another opening and another pawn, and the same thought: a", "A"]],
  },
  "maroczy-05-the-knight-lands-on-d5_1phlh1w": {
    why: [["You have no light-squared bishop left to give, so the rule from the lesson has nothing to work with.", "You'd like to give your light-squared bishop for that knight, but it has gone."]],
  },
  "maroczy-06-he-castles-long_m4ist7": {
    why: [["It's the same move as in the main road, for one more reason.", ""]],
    reasons: {
      Bd7: [["The queen on a5 does the same and attacks something as well.", "But it doesn't attack anything."]],
    },
  },
  "maroczy-06-he-castles-long_n29rtn": {
    why: [["After the trade on d5 you're back in a structure you know from the last lesson, with one difference that helps you:", "After the trade on d5 one thing helps you:"]],
    reasons: {
      Bd7: [["It doesn't cover d5, and that's the only thing that matters after Kb1. White plays 12.Nd5,", "White plays 12.Nd5,"], ["The best you can do is move the bishop again, to the square where it should have gone at once. That's one move too late: White", "The best you can do is move the bishop again, and that's one move too late: White"]],
    },
  },
  "maroczy-06-he-castles-long_1q3y92f": {
    reasons: {
      Nxd5: [["It's the same accident as in the last lesson, and it will be there in every line until you've castled.", ""]],
    },
  },
  "maroczy-06-he-castles-long_fql5hs": {
    prompt: "Both sides have castled, and White has a rook on d1 behind the queen. You'd like to bring your a-rook to c8. Is there time for it?",
    why: [["The kings stand elsewhere, but the file is the same as in the lesson:", "Look along the d-file:"]],
  },
  "maroczy-06-he-castles-long_17d5dfx": {
    last: ["7r/2qkpp1p/p1rp1bp1/8/2P1PB2/3Q4/P4PPP/2R2RK1 b - - 4 25", "h8c8"],
    prompt: "You're White, and Black's king is standing in the middle. Which of Black's pawns isn't really guarding anything?",
    why: [["It's the same trick from the other side of the board.", ""]],
  },
  "maroczy-06-he-castles-long_q3cj60": {
    why: [["Everything looks like the lesson, and the answer is the opposite.", "With White's queen and rook on the d-file castling is often a mistake, but not here."]],
  },
  "maroczy-07-the-f-pawn-moves_zfldb9": {
    reasons: {
      Qc5: [["One rook move earlier would have changed everything.", ""]],
    },
  },
  "maroczy-07-the-f-pawn-moves_rh90qk": {
    reasons: {
      "O-O": [["The offer on c5 is still there on the next move.", ""]],
    },
  },
  "maroczy-07-the-f-pawn-moves_hflm9u": {
    last: ["2r2r2/1p2ppkp/p2p1np1/q3n3/2P1P3/1PN2P2/P1NQ2PP/R4RK1 w - - 0 17", "f3f4"],
  },
  "maroczy-07-the-f-pawn-moves_1pb8sv3": {
    last: ["r4r2/1p2ppkp/1qnpb1p1/2n5/p1P1PP2/2N1Q3/PPN1B1PP/1R3RK1 b - - 2 16", "c5d7"],
    prompt: "You're White. Black's knight has just gone back to d7, and now the queens look at each other. What do you play?",
    why: [["That's why the lessons in this chapter keep telling you to look after that bishop before the f-pawn moves, and to keep d7 free for it.", "So when you have Black, look after that bishop before the f-pawn moves, and keep d7 free for it."]],
  },
  "maroczy-07-the-f-pawn-moves_18mxm8u": {
    why: [["is pinned, just as in the lesson, and", "is pinned, and"]],
  },
  "maroczy-08-an-early-visitor_v9a597": {
    why: [["In the first lesson this push was a mistake, because White had a knight that could live on d5 for the rest of the game.", "This push is a mistake when White has a knight that can live on d5 for the rest of the game."]],
  },
  "maroczy-08-an-early-visitor_1trf9dm": {
    last: ["r1bq1rk1/pp2ppbp/3p1np1/2n5/2PNPB2/2N5/PP2BPPP/R2Q1RK1 w - - 1 10", "e2f3"],
    why: [["White has a knight on c3, and the lesson says that ...e5 is wrong then.", "With a white knight on c3, ...e5 is usually wrong, because it gives the knight d5."]],
  },
  "queen-d4-01-must-it-move_c11523": {
    why: [["This time there's nothing bigger to attack,", "There's nothing bigger to attack,"]],
  },
  "queen-d4-01-must-it-move_4klz7h": {
    why: [[": the queen again.", ": the queen."]],
    reasons: {
      Bxe5: [["The pawn is worth one, the knight is worth three. After gxh5 you play ...d5 a move late, and now the queen just steps aside.", "The pawn is worth one, the knight is worth three, and after gxh5 you've nothing to show for it."]],
    },
  },
  "queen-d4-01-must-it-move_1omyzyl": {
    last: ["r1b1kb1r/ppqp1pp1/2n1p3/2p4p/2B1P1n1/2N2N1P/PPPP1PP1/R1BQR1K1 w kq - 0 8", "d1e2"],
    prompt: "White's h-pawn attacks your knight on g4. What do you play?",
  },
  "queen-d4-01-must-it-move_ajizu8": {
    last: ["2rqk2r/1p3pbp/pn1Bpnp1/3p4/3P1Q2/2PB4/PP1N1PPP/R3R1K1 w k - 4 16", "e1e2"],
    why: [["A knight on the edge again, and again it's right because of what it attacks.", "A knight on the edge needs a reason, and here it has one: what it attacks."]],
  },
  "queen-d4-01-must-it-move_1yi7xo5": {
    last: ["r1bqkbnr/1p3ppp/p1npp3/1B6/3PP3/5N2/PP3PPP/RNBQK2R w KQkq - 0 7", "c1g5"],
    why: [["This time White tries your trick: a piece is attacked, so White hits your queen instead of saving it.", "White's bishop is attacked, and White hits your queen instead of saving it."]],
  },
  "queen-d4-02-what-did-she-stop-guarding_1qxxmwv": {
    why: [["That's your next question.", ""]],
  },
  "queen-d4-02-what-did-she-stop-guarding_1vel7my": {
    reasons: {
      Ne4: [["This time White has something to take on the way.", "White has something to take on the way."]],
    },
  },
  "queen-d4-02-what-did-she-stop-guarding_1suyu67": {
    last: ["r2qkbnr/p2bpp1p/2pp2p1/1B6/4P3/2N5/PPP2PPP/R1BQK2R w KQkq - 0 8", "d1d4"],
  },
  "queen-d4-02-what-did-she-stop-guarding_104dd75": {
    last: ["r1bqk2r/pp1pppbp/2n2np1/8/Q3P3/2N2N2/PPP2PPP/R1B1KB1R w KQkq - 0 7", "e4e5"],
  },
  "queen-d4-03-only-centre-pawn_dzrbqi": {
    last: ["r1bq1rk1/pp1nppbp/6p1/8/3pBB2/5N2/PPP1QPPP/3R1RK1 w - - 0 13", "f3d4"],
  },
  "queen-d4-04-is-e5-free_1al4drb": {
    reasons: {
      Nd5: [["Here a pawn is there for the taking. You leave it, White's bishop", "Here there is. White's bishop"]],
      Qa5: [["It's the right idea in the wrong order. There's no white piece on e5 yet, so the check hits only the king.", "The check hits only the king."], ["Take first, then check.", ""]],
    },
  },
  "queen-d4-04-is-e5-free_19w3h6l": {
    reasons: {
      Nd5: [["From d5 the knight attacks one thing, and from g4 it attacks two.", "From d5 the knight attacks only one thing."]],
    },
  },
  "queen-d4-04-is-e5-free_y71eih": {
    prompt: "The pawn on e5 looks loose. What do you play?",
  },
  "queen-d4-04-is-e5-free_1ahbqn7": {
    last: ["r2qk1nr/1b1p1pbp/p1n1p1p1/1p2P3/5Q2/1PN2N2/PBP2PPP/R3KB1R w KQkq - 0 10", "e1c1"],
  },
  "queen-d4-04-is-e5-free_owskxh": {
    last: ["r1bqk1nr/pp3pbp/2n3p1/1B6/3p4/3PBN2/PP3PPP/RN1QK2R w KQkq - 0 10", "e3g5"],
  },
  "queen-d4-04-is-e5-free_6nbxd5": {
    last: ["r1bqkb1r/pp1ppp1p/2n3p1/4P3/1n2Q3/5N2/PPP2PPP/RNB1KB1R w KQkq - 5 8", "c1d2"],
    why: [["It's the same pair of moves as after 6.Qe3 Ng4 7.Qe4.", ""]],
  },
  "queen-d4-05-one-question-first_1xii4lr": {
    reasons: {
      Qc7: [[", though, so the pawn does the job better.", ", though."]],
    },
  },
  "queen-d4-05-one-question-first_1cde1a7": {
    why: [["Another opening, the same question.", ""]],
  },
  "queen-d4-05-one-question-first_1bzl4jv": {
    last: ["r1bqk2r/p2pppbp/2p2np1/8/4P3/2N1B3/PPP2PPP/R2QKB1R w KQkq - 0 8", "e4e5"],
  },
  "queen-d4-06-what-do-you-get_1up18vc": {
    prompt: "You're White, and a pawn down. Your rooks are on the c- and d-files. What's your move?",
    why: [["The colours have changed, the idea hasn't: your", "Your"]],
  },
  "queen-d4-06-what-do-you-get_jql7sq": {
    last: ["r2q1knr/p3pp1p/6p1/1Q6/8/2P5/P1P2PPP/R1B1K2R w KQ - 1 13", "c1b2"],
    prompt: "White has a bishop and pawns on the queenside, and the queen has come to b5. What do you play?",
    why: [["In the lesson a rook on b8 got nowhere, because it looked at a pawn that was easy to guard.", "A rook on b8 often gets nowhere, because it looks at a pawn that's easy to guard."]],
  },
  "queen-d4-07-three-threats-for-a-pawn_cy3jm7": {
    reasons: {
      Qc8: [["It's one step from the right square.", ""], ["In the second plan she goes to d7 at once, and that one move makes the difference.", ""]],
      Qxe7: [["But compare it with the first plan, where the same swap broke up White's pawns.", ""]],
    },
  },
  "queen-d4-07-three-threats-for-a-pawn_1ewvvcb": {
    reasons: {
      Be6: [["The rule is fine, and it doesn't fit here.", ""]],
    },
  },
  "queen-d4-07-three-threats-for-a-pawn_nbw37x": {
    prompt: "White is a pawn up and has castled long. What do you play?",
  },
  "queen-d4-07-three-threats-for-a-pawn_1g6jaqk": {
    last: ["2rq1rk1/p2bppbp/2B2np1/8/Q7/2N5/PPP2PPP/R1B2RK1 w - - 3 13", "c6d7"],
    why: [["In the lesson you kept the queens on, because White's king was in the open. Here White has castled short,", "If White's king were in the open, you'd keep the queens on. But White has castled short,"]],
  },
  "queen-d4-08-behind-the-pawns_m29l5": {
    why: [["It answers all three questions.", "There are three reasons for it."]],
  },
  "queen-d4-08-behind-the-pawns_phv5hy": {
    prompt: "A white pawn stands on d6, and your bishop could take it. What do you play?",
  },
  "queen-d4-08-behind-the-pawns_121b8ea": {
    prompt: "A white pawn stands on d6, in the middle of your position. What do you play?",
    why: [["In the lesson the pawn could wait, because it wasn't attacking anything. Here it hits your knight on c7, so after", "The pawn on d6 can't wait, because it hits your knight on c7. After"], ["The rule isn't 'never take back'. Ask what the pawn attacks.", "So ask what the pawn attacks before you leave it there."]],
  },
  "alapin-01-before-it-sets_1gehn5f": {
    reasons: {
      Nd7: "It's a sound idea and a slow one: this knight needs two moves to look after d5.",
    },
  },
  "alapin-01-before-it-sets_imm8ue": {
    reasons: {
      a6: [[", and ...b5 gets you nothing that ...Qc7 or ...Bg4 wouldn't have got you at once.", ", and ...b5 gets you nothing."]],
    },
  },
  "alapin-01-before-it-sets_1mxeznf": {
    why: [["An Italian Game, and the same picture: two pawns", "An Italian Game: White has two pawns"]],
  },
  "alapin-01-before-it-sets_14f8ifh": {
    last: ["r2q1rk1/pp2ppbp/2n1b1p1/8/3P4/4BN1P/PP1QBPP1/3R1RK1 b - - 3 14", "d8d7"],
  },
  "alapin-01-before-it-sets_12f0134": {
    last: ["rn3rk1/p3ppbp/1qpp2p1/8/1p1P2b1/1B3NB1/PPP2PPP/R2QR1K1 b - - 2 13", "f8e8"],
    why: [["In the lesson you learned to castle before you play ...Bg4. That's right as long as … then the rook takes back on f7.", "Black castled before the bishop went to g4, and that's enough as long as the rook stays on f8, because then the rook takes back on f7."], ["So the real question isn't whether you've castled.", "So the real question isn't whether Black has castled."]],
  },
  "alapin-02-pieces-first_kxj8wf": {
    reasons: {
      Bf5: "It gets the bishop out as well, and nothing attacks it yet. But from f5 it can't trade itself for the f3 knight.",
    },
  },
  "alapin-04-nothing-is-hanging_100b5iy": {
    reasons: {
      Nh4: [[", not the natural ...h5.", "."]],
    },
  },
  "alapin-04-nothing-is-hanging_1xd0cna": {
    prompt: "You're White, and Black's pawns on d5 and e4 leave you less space. What do you do?",
  },
  "alapin-06-no-way-to-g4_zpexez": {
    reasons: {
      Qb6: [["In the French there's a pawn on e6, so the queen is free to leave. Here she isn't.", ""]],
    },
  },
  "alapin-06-no-way-to-g4_1r4nfqe": {
    reasons: {
      e5: [["Bring the queen and a rook behind d5 first, then push.", ""]],
    },
  },
  "alapin-06-no-way-to-g4_h7msoi": {
    last: ["2rq1rk1/3b2bp/p1n1p1p1/1p1p3n/3P4/2N1BN1P/PP3PP1/1BRQ1RK1 w - - 0 16", "f3h2"],
    why: [["In the lesson ...e5 failed twice. Here it works.", "The push to e5 works now."]],
  },
  "alapin-06-no-way-to-g4_15vggbl": {
    last: ["r4rk1/pp1b2pp/2n5/2qpp3/3N1Pn1/P4N2/1PPQB1PP/R4RK1 w - - 0 18", "f4e5"],
    why: [["A French Defence this time, but the same picture: an open f-file,", "A French Defence, with an open f-file,"]],
  },
  "alapin-06-no-way-to-g4_uylboa": {
    last: ["r2q1rk1/pp2p1bp/2n3p1/3ppb2/3P4/2N1BN2/PP1Q1PPP/R4RK1 w - - 0 13", "f3e5"],
  },
  "alapin-09-it-isnt-running-away_ptreaq": {
    prompt: "White has turned a knight, a bishop and the queen on your knight on d5. What do you do about it?",
  },
  "alapin-09-it-isnt-running-away_j7ai99": {
    last: ["2r2rk1/1b1qbppp/p3pn2/1p4B1/3P4/P1N5/1PQ2PPP/1B1R1RK1 b - - 3 16", "d7c6"],
    prompt: "You're White. Black's queen, bishop, knight and pawn all look at d5, but nothing stands on it. What do you do?",
  },
  "alapin-11-a-wall-that-isnt-locked_1sjd0ox": {
    reasons: {
      Bf5: [["If you guard it with ...e6, White takes, and then the trick works after all: the pawn", "If you guard it with a pawn, White takes, and the pawn"]],
      Bg4: [["It's the trap from this chapter's first lesson.", ""], ["First take away one of the three things: castle, close the diagonal, or trade the bishop.", ""]],
      g6: "The bishop on b3 looks at f7, so White jumps to g5 and hits f7 twice. Then you have to shut the bishop out in a hurry, with your own bishop still at home. That isn't a disaster, but you've spent moves to get there.",
    },
  },
  "alapin-11-a-wall-that-isnt-locked_fcrlfs": {
    reasons: {
      e4: [[", so you still have to find ...e6 afterwards.", "."]],
    },
  },
  "alapin-11-a-wall-that-isnt-locked_1a48hfx": {
    last: ["r1bqkb1r/pp2pppp/1nnp4/4P3/3P4/1B6/PP3PPP/RNBQK1NR w KQkq - 0 8", "e5e6"],
  },
  "alapin-11-a-wall-that-isnt-locked_umw6cj": {
    last: ["r2qkbnr/p1pb1ppp/1pn1p3/8/2BPP3/1QN2P2/PP4PP/R1B1K1NR w KQkq - 2 8", "d4d5"],
  },
  "alapin-12-a-free-pawn_92umgg": {
    reasons: {
      Bg4: [["It's the check on f7 again. The b3 bishop takes,", "The b3 bishop takes on f7 with check,"]],
      e6: [["Order matters: first the bishop goes past, then the pawn.", ""]],
    },
  },
  "alapin-12-a-free-pawn_1vluyrp": {
    prompt: "White has taken a pawn on a7, and the pawn on a2 looks loose. What do you do?",
  },
  "alapin-12-a-free-pawn_powdv8": {
    last: ["r1bqk2r/pp2ppbp/2n3p1/2p5/2BP4/2P1BN2/P1P2PPP/R2Q1RK1 b kq - 3 9", "c8g4"],
    why: [["A different opening and a different pawn structure, and the same three things:", "Three things come together:"]],
  },
  "alapin-12-a-free-pawn_h6ti2u": {
    last: ["r3kb1r/pp2pppp/1nnqb3/8/3p4/1BP2N2/PP3PPP/RNBQ1RK1 w kq - 0 10", "b1a3"],
    why: [["In the lesson you left c3 alone, because White's queenside knight, still at home, would have taken back and developed for free. Now that knight", "Taking on c3 often helps White, because the knight takes back from b1 and comes out for free. Here that knight"]],
  },
  "alapin-14-must-win-with-black_1x1ztve": {
    reasons: {
      Qa7: [["Again you get ready", "You get ready"]],
    },
  },
  "anti-sicilians-attack-01-the-bishop-decides_u9sq4b": {
    reasons: {
      Nge7: [["The two pawn moves don't give White the time.", ""]],
      a6: [[", and once the knight can answer ...d5 with a check on d6, you've lost the move that made all the difference.", ", and once the knight looks at d6, your best moment has gone."]],
    },
  },
  "anti-sicilians-attack-01-the-bishop-decides_17wz65j": {
    reasons: {
      e6: [["That's the push this whole lesson is about, with doubled pawns on top of it, and with no white bishop left that ...d5 could hit.", "That pawn cramps you, your own pawns are doubled, and there's no white bishop left that ...d5 could hit."]],
    },
  },
  "anti-sicilians-attack-01-the-bishop-decides_ly50w": {
    last: ["r1bqk2r/3pnpbp/ppn1p1p1/2B5/2B1P3/P1NP1N2/1PP2PPP/R2QK2R w KQkq - 0 9", "c5e3"],
  },
  "anti-sicilians-attack-01-the-bishop-decides_1ftodxi": {
    last: ["r1bq1rk1/4bppp/ppnppn2/2p5/2B1P3/P1NP1N1P/1PP2PP1/R1BQ1R1K w - - 0 10", "c1e3"],
  },
  "anti-sicilians-attack-02-nobody-is-in-a-hurry_koogpz": {
    last: ["r1bq1rk1/1p2npbp/p1npp1p1/8/2B1P3/2NPBN2/PPP2PPP/R2Q1RK1 w - - 0 10", "a2a3"],
  },
  "anti-sicilians-attack-02-nobody-is-in-a-hurry_1oiau7u": {
    last: ["r1bqk1nr/1p1pb2p/p4pp1/1B2p3/4P1Q1/3PB3/PPP2PPP/RN3RK1 w kq - 0 12", "b5c4"],
  },
  "anti-sicilians-attack-03-one-job-each_1bea1m0": {
    why: [["which were blunders a moment ago,", "which would be blunders without it,"]],
  },
  "anti-sicilians-attack-03-one-job-each_14qxn7o": {
    last: ["r1bqr1k1/pp3ppp/2nb1n2/1B1p4/3N4/2N4P/PPP2PP1/R1BQR1K1 w - - 1 12", "c1g5"],
    why: [["This time it's White's piece that's overworked. The question … what else is it doing?", "White's queen has two jobs: she guards the knight on d4, and she has to take back on e1. Look at White's pieces the way you look at your own: what else are they doing?"]],
  },
  "anti-sicilians-attack-04-what-did-c3-cost_raaacg": {
    reasons: {
      Re8: [["The rook move helps ...d5, but ...d5 didn't need any help.", "The rook helps with something that didn't need any help."]],
    },
  },
  "anti-sicilians-attack-04-what-did-c3-cost_197b1tr": {
    last: ["r1bq1rk1/ppn1ppbp/n2p2p1/P1p1P3/2BPNP2/5N2/1PP3PP/R1BQ1RK1 w - - 2 13", "d4c5"],
    why: [["Different opening, same two squares:", "Look at two squares:"]],
  },
  "anti-sicilians-attack-04-what-did-c3-cost_156f3wd": {
    last: ["r4rk1/3qppbp/p2p2p1/1pp1n1B1/4P1b1/2PP1N2/PPBN1PK1/R2QR3 w - - 4 16", "e1h1"],
  },
  "anti-sicilians-attack-05-the-knight-has-jumped_17sewio": {
    reasons: {
      Qb6: "You're still fine, but White's bishop gets away and the chance has gone. Look at its way home.",
    },
  },
  "anti-sicilians-attack-05-the-knight-has-jumped_1ek2r70": {
    last: ["r2qk2r/p2nppbp/b4np1/1p1p4/3P1B2/1PN1PN1P/P3BPP1/R2QK2R w KQkq - 0 11", "e2b5"],
    why: [["The square a5 again.", ""]],
  },
  "anti-sicilians-attack-05-the-knight-has-jumped_rf8v40": {
    last: ["1nrq1rk1/p4ppp/1b6/1Q1p4/1P1Pb3/P3PN1P/3BBPP1/R3K2R w KQ - 4 21", "e1g1"],
  },
  "anti-sicilians-attack-05-the-knight-has-jumped_1pba3d": {
    last: ["2rr2k1/ppq1bp1p/4pnp1/8/3B4/2PB3P/PP2QPP1/3R1RK1 w - - 1 20", "d4a7"],
    why: [["This time the direct attack comes second.", "The direct attack comes second here."]],
  },
  "anti-sicilians-attack-06-the-bishop-came-out-first_vx16do": {
    prompt: "White's pawn attacks your knight. What do you play?",
    why: [["The same picture: a white pawn that has passed your d-pawn, and a bishop on c4.", "A white pawn has passed your d-pawn, and White's bishop stands on c4, where ...d5 hits it."]],
  },
  "anti-sicilians-attack-06-the-bishop-came-out-first_1oh4fbb": {
    last: ["r2qkb1r/1p2pppp/p1np4/4P3/1n1PQ3/2N2P2/PP3P1P/R1B1KB1R w KQkq - 1 11", "c1f4"],
  },
  "anti-sicilians-attack-07-two-lonely-pawns_1jiron5": {
    reasons: {
      Nf5: [["Castle first, and the same knight move is a good one later.", ""]],
    },
  },
  "anti-sicilians-attack-07-two-lonely-pawns_lpggu6": {
    reasons: {
      a6: [[", and with ...Bg4 instead you get the same pawns and a pin as well.", ", and you've spent yours on nothing."]],
    },
  },
  "anti-sicilians-attack-07-two-lonely-pawns_oywzpv": {
    last: ["r2qk2r/pp2npbp/2n1b1p1/1B1p2B1/3P4/5N2/PP3PPP/RN1Q1RK1 w kq - 4 11", "f3e5"],
  },
  "anti-sicilians-attack-07-two-lonely-pawns_qfw3yj": {
    last: ["r3k2r/pp1q1ppp/2nbb3/1B1p4/3P4/1Q2BN2/PP3PPP/R4RK1 w kq - 6 13", "f3e5"],
  },
  "anti-sicilians-attack-08-the-queen-heads-for-your-king_rvyhxa": {
    reasons: {
      d4: [["Leave your pawn on d5. As long as White has to think about ...dxe4, not every", "As long as your pawn stands on d5, White has to think about the centre, and not every"]],
    },
  },
  "anti-sicilians-attack-08-the-queen-heads-for-your-king_1j1rznj": {
    last: ["r1bq1rk1/3p1pbp/p1n3p1/1pp1p3/3nPP1Q/1BNP1N2/PPP3PP/R1B2RK1 w - - 2 12", "f4e5"],
  },
  "anti-sicilians-attack-08-the-queen-heads-for-your-king_t7pa0a": {
    last: ["r2q1rk1/1b2bppp/p3p3/1pp1P1B1/1nP1N3/3P1N2/PP2Q1PP/R4RK1 w - - 1 16", "e4d6"],
  },
  "anti-sicilians-attack-08-the-queen-heads-for-your-king_1xwsh4v": {
    last: ["r2qk2r/pp1bppbp/2np1np1/1B6/3NP3/2N1B3/PPPQ1PPP/R3K2R w KQkq - 6 9", "e3h6"],
  },
  "closed-and-flank-01-the-quiet-english_p1ty64": {
    prompt: "White has just pushed the pawn to d5, and your knight has to go. Where to, and what will it do there?",
    reasons: {
      Nb4: [["Compare it with a5: from there it hits something that White has to guard.", ""]],
    },
  },
  "closed-and-flank-01-the-quiet-english_qkzny8": {
    why: [["Taking on d4 was right this time,", "The trade on d4 was right,"]],
  },
  "closed-and-flank-01-the-quiet-english_11umi5p": {
    last: ["r1bq1rk1/pp3pbp/2n1pnp1/2pp4/2P5/P1NP1NP1/1P2PPBP/1RBQ1RK1 b - - 0 9", "d5d4"],
    why: [["It's the same picture with the colours swapped.", ""]],
  },
  "closed-and-flank-02-the-front-door_qytciv": {
    reasons: {
      Bf5: [["The same story as 10...Bg4.", ""]],
    },
  },
  "closed-and-flank-02-the-front-door_ymqvyg": {
    last: ["2rqk2r/1b1p1pp1/p1n1p1n1/1pb4p/4P3/3B1NB1/PPP1NPPP/R2QR1K1 w k - 0 12", "e2f4"],
  },
  "closed-and-flank-02-the-front-door_1gsgi68": {
    last: ["r4rk1/pp2ppbp/2np1np1/2p2q2/2P5/PPNP1NP1/1BQ1PPKP/R4R2 w - - 1 13", "e2e4"],
  },
  "closed-and-flank-02-the-front-door_1h5qcgr": {
    why: [["In the lesson the bishop stayed and let itself be taken. Two things are different here.", "Sometimes the bishop can stay and let itself be taken. Here two things speak against it."]],
  },
  "closed-and-flank-03-one-pawn-makes-the-difference_15tq7bs": {
    last: ["r1b2rk1/ppq1ppbp/2np1np1/8/2PN1B2/2N3P1/PP2PPBP/R2Q1RK1 w - - 0 10", "a1c1"],
    why: [["The question is the same, and here the answer is good news.", "Ask what White's queen hits if she takes back on d4."], [", so the queen hits nothing on d4.", ", so the answer is nothing."]],
  },
  "closed-and-flank-03-one-pawn-makes-the-difference_3oc7gx": {
    last: ["r2qk1nr/pp2pp1p/2npb1p1/8/2P5/2P3P1/P1N1PPBP/R1BQK2R b KQkq - 2 9", "e6c4"],
    why: [["This is the same picture from White's side.", ""]],
  },
  "closed-and-flank-03-one-pawn-makes-the-difference_16fgev7": {
    prompt: "The knights on c6 and d4 face each other, White's bishop has come to e3, and the pawn on b2 has no guard. What do you play?",
  },
  "closed-and-flank-05-which-break_17isxje": {
    prompt: "White has developed on the queenside, and the queen has gone to a4. What do you play?",
    why: [["The black pawns are the same as before, but White's e-pawn stands … the f-pawn has something to hit.", "White's e-pawn stands on e4, so your f-pawn has something to hit."]],
  },
  "closed-and-flank-05-which-break_uf9ngk": {
    last: ["r4rk1/pp3p1p/2np1qp1/2p1p3/2P3b1/P2PPNP1/1P3PBP/R2Q1RK1 w - - 0 14", "a1b1"],
  },
  "closed-and-flank-06-hole-on-d4_1kwxol2": {
    reasons: {
      e6: [[", and when you guard it with ...d6, White's d4 arrives before you've developed.", ", and while you guard it, White gets d4 in before you've developed."]],
    },
  },
  "closed-and-flank-06-hole-on-d4_3kndnf": {
    last: ["r4rk1/1p2ppbp/pNnp1np1/2p5/2P1P1q1/P2P1NPb/1PQ2PBP/R1B2RK1 w - - 5 13", "b6a8"],
  },
  "closed-and-flank-07-before-d5-hits-you_6oqzdg": {
    last: ["r1bq1rk1/p3npbp/2p3p1/3p4/2P5/2N1B3/PP2BPPP/R2Q1RK1 w - - 0 12", "a1c1"],
    why: [["The question works for your own pawns as well: what does my next push hit?", "Ask it about every pawn of yours: what does the next push hit?"]],
  },
  "closed-and-flank-07-before-d5-hits-you_iatg13": {
    last: ["r1q2rk1/pb2bppp/n4n2/3pN3/2p2B2/1QN3P1/PP2PPBP/R3R1K1 w - - 0 14", "e5c4"],
  },
  "closed-and-flank-07-before-d5-hits-you_1oiaqyz": {
    last: ["rn1qkb1r/pb3ppp/1p2pn2/2pp4/3P4/3BPN2/PPPNQPPP/R1B1K2R w KQkq - 0 7", "e3e4"],
    why: [["In the lesson the choice was to trade or to wait. There's a third one: go past.", "When two pawns face each other, you can trade or wait. There's a third way: go past."]],
  },
  "closed-and-flank-09-rook-b8-and-then_x6jv9a": {
    prompt: "White has just put a bishop next to yours and offers a trade. Is that a threat, and what do you do?",
    reasons: {
      Nd4: [["Take first, jump second.", ""]],
    },
  },
  "closed-and-flank-09-rook-b8-and-then_o45j3s": {
    prompt: "White's bishop on f4 attacks d6. Can you guard it and improve a piece at the same time?",
  },
  "closed-and-flank-09-rook-b8-and-then_pxxpdw": {
    last: ["r1bq1rk1/pp2bp1n/2np3Q/2pN4/2B1P3/P2P1NP1/1PP4P/R4RK1 b - - 2 14", "e7g5"],
    why: [["This is the other side of the rule.", ""], ["So before you let White's queen in,", "So before you let a queen in there,"]],
  },
  "closed-and-flank-12-take-e5-away_pcf1qg": {
    prompt: "White has put a knight on h4 and has now pushed the f-pawn two squares. What is White up to, and what's your answer?",
    why: [["It's the same idea as 5...e5, with other means.", ""], ["This time you trade the pawn first and then put your own on f5.", "You trade the pawn first, and then you put your own on f5."]],
  },
  "closed-and-flank-12-take-e5-away_tizsxl": {
    last: ["r4rk1/p2n1pb1/3p2pp/1Pp1p2q/P1P3n1/B1NPP1Pb/3N1PBP/1R1Q1RK1 w - - 1 17", "d1f3"],
    why: [["In the lesson the e-pawn stayed on e5 and the f-pawn did the work, because White had a pawn on e4 to hit. Here there is none,", "If White had a pawn on e4, the f-pawn would do the work. Here there is none,"]],
  },
  "gambits-and-odd-01-where-do-your-pieces-go_10d8bok": {
    reasons: {
      Nf6: [["While your pawn is still on d7, 8.e5 comes with a hit on the knight, and you can't answer it by taking with a pawn. You need to know that ...Ng4 is the only good reply", "8.e5 comes with a hit on the knight, and ...Ng4 is the only good reply"], ["One move of the d-pawn first, and none of this happens.", ""]],
    },
  },
  "gambits-and-odd-01-where-do-your-pieces-go_qtcs52": {
    why: [["The same question as before: which", "Which"]],
    reasons: {
      Nf6: "Your d-pawn hasn't moved, so 7.e5 comes with a hit on the knight. If it jumps to g4, White gives the bishop on f7, checks from g5, and the queen takes your knight.",
      d6: [["The plan is the same, but the order depends on what White can do now.", ""], [", as the line shows.", "."]],
      e6: [["You've seen this hole before, and here it's worse, because White doesn't even have to castle first.", "It leaves a hole on d6, and White doesn't even have to castle first."]],
    },
  },
  "gambits-and-odd-01-where-do-your-pieces-go_ye7d24": {
    why: [["The gambit again, with your bishop still on f8, and that changes one half of the rule. Here the e-pawn may stand on e6, because the bishop covers d6. The other half stays the same: White", "Your bishop is still on f8, so the e-pawn may stand on e6: the bishop covers d6. But White"]],
  },
  "gambits-and-odd-02-white-pushes-e5_11w06k1": {
    reasons: {
      Ng4: [["Now if you play ...d6, the open e-file belongs to White's rook and not to yours, and White's bishop takes on d6 for free.", "If the e-file opens after that, it belongs to White's rook and not to yours."]],
      e6: "It works, but it's slow, and if you don't follow up at once, the holes on d6 and f6 stay with you.",
    },
  },
  "gambits-and-odd-03-two-pieces-on-f7_1ez5mjd": {
    why: [[": remember that, because the next question is about what happens without it.", "."]],
  },
  "gambits-and-odd-03-two-pieces-on-f7_2ngdn8": {
    reasons: {
      Rf8: [["The rook on e8 gets more for the same piece, because the e-file opens.", ""]],
    },
  },
  "gambits-and-odd-03-two-pieces-on-f7_k592ag": {
    reasons: {
      e6: "It leaves a hole on d6. The knight comes from c3 to b5 and heads there. You've stopped one threat and made two targets.",
    },
  },
  "gambits-and-odd-03-two-pieces-on-f7_r5mlxv": {
    last: ["r2qkb1r/pppb1ppp/2n1pn2/8/2BP4/2N1PN2/PP3PPP/R1BQK2R w KQkq - 3 7", "d1b3"],
    why: [["A quiet Queen's Gambit, and the same two white pieces on the same two squares.", ""]],
  },
  "gambits-and-odd-03-two-pieces-on-f7_1ncd0f9": {
    last: ["r2qk1nr/pQ2bppp/3pb3/n3p3/2B1P3/2N2N2/PP3PPP/R1B2RK1 w kq - 1 10", "c4b5"],
  },
  "gambits-and-odd-03-two-pieces-on-f7_xhxc3g": {
    last: ["r3rn2/p1q1pkbp/2b3p1/1pP5/1P6/P4N1P/5PP1/1RBQ1RK1 w - - 0 19", "d1b3"],
  },
  "gambits-and-odd-03-two-pieces-on-f7_1emd7ab": {
    last: ["r1bqk2r/pp3ppp/3p3n/2p1b2Q/4P3/2N5/PPPP2PP/R1B1KB1R w KQkq - 0 9", "f1c4"],
  },
  "gambits-and-odd-04-white-is-ready-for-e5_199fk2g": {
    why: [[", and the next two questions are about that.", "."]],
    reasons: {
      Nh5: [["The plans above get a new piece into the game at the same time.", "It just doesn't bring a new piece into the game."]],
    },
  },
  "gambits-and-odd-04-white-is-ready-for-e5_7m56y4": {
    reasons: {
      Bxf3: [["You still get the pawn on e5, but a check on b5 gives her the time to take on b7, and the second extra pawn has gone back.", "A check on b5 gives her the time to take there."]],
    },
  },
  "gambits-and-odd-04-white-is-ready-for-e5_1mki7nq": {
    prompt: "White has just brought out the last bishop. It attacks d6 for the second time and would back up a push to e5. What do you do?",
    why: [["It's the same question as before: which piece makes the push work? This time it's the bishop on f4,", "Ask which piece makes the push to e5 work. It's the bishop on f4,"]],
    reasons: {
      Bxf3: [["Because the knight isn't the piece that matters any more. After the trade the bishop on f4 still backs up e5, the push comes,", "The knight isn't the piece that matters any more. After the trade the push to e5 comes all the same,"]],
      Nd7: [["The knight move to h5 leaves f6 too, but it attacks the bishop on f4, so White has no time for tricks.", ""]],
      "O-O": [["It's the third plan from the first question, a move worse.", ""]],
    },
  },
  "gambits-and-odd-04-white-is-ready-for-e5_1tjk8xd": {
    last: ["r2qr1k1/1bpn1ppp/p4n2/1p2p3/1P1P4/P2BPN2/3BQPPP/R4RK1 w - - 0 14", "d4e5"],
    why: [["It's the same thought as in the lesson: who holds that pawn?", "Ask first who holds that pawn."]],
  },
  "gambits-and-odd-04-white-is-ready-for-e5_1sie2p9": {
    last: ["r2q1rk1/1b1nbppp/pp2p3/2p1B2n/2BP4/2N1PN2/PP2QPPP/2R2RK1 w - - 0 13", "d4c5"],
    why: [["No break here, but the same question: what holds their best piece in place?", "Ask what holds White's best piece in place."]],
  },
  "gambits-and-odd-04-white-is-ready-for-e5_15wa87c": {
    prompt: "A Morra Gambit. Your bishop is still on f8 and your g-pawn at home. What's a good developing plan?",
    why: [["with ...Bg4, as in the lesson.", "with ...Bg4."]],
  },
  "gambits-and-odd-06-a-wing-pawn-for-the-centre_6q1eqo": {
    prompt: "White has pushed past your pawn on d5 and has a pawn chain on d4 and e5, and would like to win b4 back too. What do you do now, and what will you aim at for the next ten moves?",
  },
  "gambits-and-odd-06-a-wing-pawn-for-the-centre_1idr6xy": {
    last: ["rn1q1rk1/pp2bppp/2pp1nb1/8/1PPPp3/P1N1P1N1/1BQ2PPP/R3KB1R w KQ - 0 11", "c3e4"],
  },
  "gambits-and-odd-07-one-pawn-two-bishops_1vzu3oh": {
    why: [["A move ago the push was one of two good answers. Now it's the best one, because", "Push the pawn at once, because"]],
    reasons: {
      a6: [["The same as a move ago: the bishop", "The bishop"]],
    },
  },
  "gambits-and-odd-07-one-pawn-two-bishops_kg3f0t": {
    reasons: {
      Bg4: [["; ...h5 first makes White work for it.", "."]],
    },
  },
  "gambits-and-odd-07-one-pawn-two-bishops_b4il0c": {
    prompt: "You're White. A bishop from far away and a knight both look at your pawn on e4. What do you do?",
  },
  "gambits-and-odd-07-one-pawn-two-bishops_dydad9": {
    last: ["r1bqk2r/pp1nnppp/2p2b2/4p3/8/1P1BPN2/PBPP2PP/RN1Q1RK1 w kq - 4 9", "d1e1"],
  },
  "gambits-and-odd-08-white-wants-your-king_5ejh3k": {
    why: [["You know the picture White has in mind, so take its squares away first.", "White's attack needs the squares next to your king, so take them away first."]],
    reasons: {
      Nc6: [[", but it's more useful after ...g6 and ...Bg7.", ", but something else is more useful first."]],
    },
  },
  "gambits-and-odd-08-white-wants-your-king_1lzqakr": {
    reasons: {
      Nxd4: [["That's why the knight on f3 has to go first, and why the pawn has to come to e5.", ""]],
    },
  },
  "gambits-and-odd-08-white-wants-your-king_frl5zr": {
    reasons: {
      Nb4: "It's the right direction and the wrong square. From b4 the knight hits a pawn, and White can live with that: the bishop goes to g5, and everything lands on f6.",
    },
  },
  "gambits-and-odd-08-white-wants-your-king_1jvriko": {
    why: [["No gambit, no attack, and still the same question: who guards d4?", "Ask who guards d4."]],
  },
  "gambits-and-odd-08-white-wants-your-king_1c1aorp": {
    last: ["r2qk2r/pp2bppp/2n2n2/2pb4/3P4/3BBN2/PP3PPP/RN1Q1RK1 w kq - 2 10", "b1c3"],
  },
  "qgd-01-is-the-pin-real_1nxe6px": {
    reasons: {
      Bb4: [["The order is wrong. The check is the end of the trick, not the start.", ""]],
    },
  },
  "qgd-01-is-the-pin-real_y2qepf": {
    prompt: "White's knight has just jumped to d5. Your own knight is pinned against your queen. Can you take all the same, and what do you play?",
    why: [["On d5 the trick loses.", "Taking the knight loses."], ["In the lesson your knight landed on e4 and covered d2; here it lands one file to the side and doesn't.", ""], ["One knight on another square, and the answer turns around, so look at d2 every time.", "Look at d2 every time before you shrug off a pin like this one."]],
  },
  "qgd-01-is-the-pin-real_1vl91f7": {
    prompt: "White's knights stand on b5 and d5, and both of them look at c7. What do you play?",
  },
  "qgd-01-is-the-pin-real_1h4edqs": {
    why: [["because the pin has the same hole in it as before: a check on b4, and only one white piece that can go to d2. This time it isn't the pinned knight that shrugs off the pin. It's the queen.", "because the pin has a hole in it: there's a check on b4, and only one white piece can go to d2."]],
  },
  "qgd-01-is-the-pin-real_1fx7trc": {
    last: ["r2qkb1r/pp2pppp/2n2n2/3p4/6b1/1PP1PN2/P4PPP/RNBQKB1R b KQkq - 0 7", "c6e5"],
    prompt: "You're White. The bishop on g4 pins your knight, and Black's knight attacks it too. What do you play?",
    why: [["The same three questions, with the colours turned round.", ""]],
  },
  "qgd-02-three-ways-to-take-back_cxbid8": {
    last: ["rnbqkb1r/pp3ppp/5n2/3pp1B1/2PN4/2N5/PP2PPPP/R2QKB1R w KQkq - 0 7", "g5f6"],
  },
  "qgd-02-three-ways-to-take-back_20kzab": {
    last: ["r2qk2r/pp1n1ppp/3b1n2/3pNb2/Q2P1B2/2N5/PP2PPPP/R3KB1R w KQkq - 3 9", "e5d7"],
    why: [["It's the same question as in the lesson: which", "Which"]],
  },
  "qgd-03-a-pawn-on-its-own_12kvx5l": {
    prompt: "Your queen hits b2, and White's queen has come to d2 to guard it. White's king is still on e1. What's the best use you can make of this moment?",
  },
  "qgd-03-a-pawn-on-its-own_1w1pb37": {
    prompt: "Your knight has arrived on e4, and White's queen has crept back to c1. What do you do with this position?",
  },
  "qgd-03-a-pawn-on-its-own_dke2bz": {
    last: ["r2qk2r/1p2bppp/p1n1bn2/3p2B1/8/2N1PN2/PP2BPPP/R2Q1RK1 w kq - 4 11", "d1b3"],
  },
  "qgd-03-a-pawn-on-its-own_zhpoak": {
    last: ["r4rk1/pp3pp1/2b4p/3pq3/8/1QRBP3/PP3PPP/5RK1 w - - 4 17", "d3b5"],
  },
  "qgd-03-a-pawn-on-its-own_y3pkf9": {
    last: ["5rk1/pp3ppp/3qb3/2np4/1n6/4PN2/PPQ1BPPP/R3K2R w KQ - 4 18", "c2c3"],
  },
  "qgd-04-two-pawns-side-by-side_lz21fd": {
    last: ["r2q1rk1/p2nbppp/1pb1pn2/8/2PP4/2N2N1P/PB2BPP1/1R1Q1RK1 b - - 0 13", "h7h6"],
    prompt: "You're White, and the two centre pawns are yours. Black's pieces stand behind closed doors. What do you play?",
  },
  "qgd-04-two-pawns-side-by-side_gsguac": {
    last: ["r2q1rk1/p3bpp1/2n1bn1p/2pp4/8/PPNB1N2/2PB1PPP/R2QR1K1 w - - 1 13", "c3e2"],
    prompt: "Your two centre pawns stand side by side. What do you play?",
    why: [["In the lesson the c-pawn was the wrong one to push, because it hit only a queen and gave away d4. Here it hits two things at once,", "The push gives away d4, but it hits two things at once,"], ["The rule isn't 'push the d-pawn'. It's 'push the one that hits something'.", "When two pawns stand side by side, push the one that hits something."]],
  },
  "qgd-04-two-pawns-side-by-side_1wtqpd4": {
    last: ["r2q1rk1/p3nppp/4n3/1NppN3/8/4P3/PPQ2PPP/1R3RK1 w - - 0 18", "f1d1"],
  },
  "qgd-06-white-takes-the-centre_1ge7u71": {
    reasons: {
      Nc6: [["The knight stands in front of the pawn that should be hitting d4. Without ...c5 you have no way to touch White's centre, and after Nf3", "The knight stands in the way of your own c-pawn. After Nf3"]],
      "O-O": [["But the chance on e4 lasts for exactly one move. After Nf3 the bishop on g5 is guarded,", "But your chance lasts for exactly one move. After Nf3 White's bishop is guarded,"]],
      a6: [["The b-pawn would have hit a bishop, but the knight could have taken a pawn.", ""]],
      h6: [["And with that the knight is gone, the one piece that could have taken on e4.", ""]],
    },
  },
  "qgd-06-white-takes-the-centre_1oil96v": {
    prompt: "You have three pawns for a knight, and your d-pawn attacks the knight on c3. What do you play?",
    reasons: {
      Bb4: [["It wasn't running anywhere.", "The knight on c3 wasn't running anywhere."], ["If you do, the same trick comes, only now your bishop on b4 hangs too.", "If you do, the queens come off with check, the bishop takes on f6 with another one, and your bishop on b4 hangs too."]],
      Nc6: [["A guard on f6 stops the trick and keeps the pawn there too.", ""]],
    },
  },
  "qgd-06-white-takes-the-centre_439ra9": {
    last: ["rnbq1rk1/pp2bppp/2p1pn2/6B1/2BPN3/5P2/PPP3PP/R2QK1NR w KQ - 4 8", "g1e2"],
    prompt: "A Caro-Kann. What do you play?",
    why: [["It starts like the trick in the lesson: your", "Your"]],
  },
  "qgd-06-white-takes-the-centre_1tgnc6p": {
    last: ["r1bqk2r/pp5p/2np1p2/1Bb1N1B1/4p3/8/PPP2PPP/R2QK2R b KQkq - 0 10", "d6e5"],
    prompt: "You're White, and your g5 bishop is attacked by a pawn. There's a tempting check on h5. What do you play?",
    why: [["You've seen this one from the other side of the board.", ""]],
  },
  "qgd-06-white-takes-the-centre_fjqmxy": {
    last: ["r2q1rk1/1bp1bppp/p2p1n2/np2p1B1/4P3/1BNP1N2/PPP2PPP/R2QR1K1 w - - 2 11", "c3d5"],
    why: [["In the lesson a white knight on f3 would have spoiled this. There both of White's knights would look at g5, and here only one does, while your queen stands behind the bishop. So don't learn 'knight on f3 means no'. Learn to count:", "The knight on f3 guards g5, but it's the only one that does, and your queen stands behind your bishop. So don't give up when you see a guard. Count:"]],
  },
  "qgd-08-the-lonely-pawn-is-whites_1fq8c81": {
    reasons: {
      Qxe7: [["The best the queen can do is go home to d8, and then the knight goes to e7 after all. You get the position you could have had at once, with White's queen developed for nothing.", "The best she can do is go home to d8."]],
    },
  },
  "qgd-08-the-lonely-pawn-is-whites_1gqqq36": {
    prompt: "All the bishops and knights are gone, and both your rooks look at White's lonely pawn. White's rook on d2 guards it. How do you go on?",
  },
  "qgd-08-the-lonely-pawn-is-whites_1qrseaf": {
    last: ["2rqrbk1/pb3p2/1p2pn1p/3nN1p1/3P3B/P1NQ4/1P3PPP/1B1RR1K1 w - - 0 19", "c3d5"],
  },
  "qgd-08-the-lonely-pawn-is-whites_1h946mr": {
    prompt: "You're White, and the lonely pawn is Black's. It's stopped, and you've aimed everything at it. What now?",
  },
  "qgd-08-the-lonely-pawn-is-whites_2sdaxe": {
    last: ["2rq1rk1/1b3p1p/p1n1p1p1/1p1nN3/3PN3/P2Q4/1P3PPP/1BRR2K1 w - - 0 21", "d3f3"],
    why: [["First stop it, then swap, and win it last: that's the rule when nothing special is going on.", "A lonely pawn: first stop it, then swap, and win it last. That's the rule when nothing special is going on."]],
  },
  "qgd-09-read-white-first_ip5q8z": {
    last: ["r1b2rk1/pp2nppp/2nqp3/3p4/3P4/2PB1N2/PP3PPP/RN1QR1K1 b - - 0 10", "f7f6"],
    prompt: "You're White. Black has just played ...f6 to prepare ...e5. What's your plan?",
    why: [["It's the same skeleton with the colours changed: your pawns on c3 and d4 against d5 and e6.", "Look at the pawns: yours on c3 and d4 against d5 and e6."]],
  },
  "qgd-09-read-white-first_v24txu": {
    last: ["r2q1rk1/pp3pp1/2p1bn1p/3p4/3P1Q2/3BP1N1/PP3PPP/R4RK1 w - - 8 18", "f4f3"],
    prompt: "White hasn't moved the b-pawn or the f-pawn yet. What does that tell you, and what do you play?",
    why: [["No plan today.", "This isn't the moment for a plan."]],
  },
  "qgd-10-the-pawn-on-e4_svk18a": {
    last: ["2r1r1k1/pp2qpp1/2p3np/6b1/2BPp1b1/4P1B1/PPQN1PPP/2R2RK1 w - - 8 19", "c2b3"],
    why: [["White still has the light-squared bishop here, and that changes the question. The pawn on e4 doesn't only point at the king: it takes d3 away as well.", "Look at White's light-squared bishop. The pawn on e4 doesn't only point at the king: it takes d3 away from that bishop as well."]],
  },
  "qgd-12-white-builds-with-f3_1dj7cfw": {
    reasons: {
      Nh5: [["It was a good idea a move ago. Now White's", "White's"]],
      a5: "It works too, but White can answer a4, and then your pawns don't get any further there.",
    },
  },
  "qgd-12-white-builds-with-f3_cjrn16": {
    reasons: {
      Ng4: [["White swaps bishops, your queen takes back, and the pawn on e4 is still there. If a piece can leave with a capture, look at the capture first.", "White swaps bishops, your queen takes back, and White's centre stands as it did."]],
    },
  },
  "qgd-12-white-builds-with-f3_huaezy": {
    prompt: "White's pawn has reached e5, and your f6 knight has to go. Where does it go?",
  },
  "qgd-12-white-builds-with-f3_art4mv": {
    last: ["r2q1r1k/ppp1bppp/4nn2/4p1B1/2B1P3/3P2RP/PPP3P1/RN1Q3K w - - 5 13", "c4e6"],
    why: [["But the same thing is true as in the lesson: with your bishop on e7,", "But with your bishop on e7,"]],
  },
  "qgd-12-white-builds-with-f3_z670ie": {
    prompt: "White has pawns on d4 and e4, and e5 is coming. But look at White's bishop before you do anything. What now?",
    why: [["This time ...Nxe4 is simply a blunder:", "Taking on e4 is simply a blunder:"], ["In the lesson taking on e4 was right and ...Ng4 was wrong. Here it's the other way round, and only one white piece has moved. Don't remember the move, remember what you have to look at: is White's bishop loose?", "With the bishop on h4 or g5 it would be the other way round. So look each time whether White's bishop is loose."]],
  },
  "qgd-13-before-b5-lands_p2txhk": {
    why: [["In the lesson the same jump was wrong, because queen, rook and knight all looked at c4. Here only two pieces do,", "The jump would be wrong if three white pieces looked at c4. Here only two do,"]],
  },
  "qgd-13-before-b5-lands_juqxn2": {
    last: ["r2q1rk1/pp1bppbp/6p1/n7/3PP3/1B2BP2/P3N1PP/R2Q1RK1 w - - 1 14", "b3a4"],
    prompt: "White has a big centre, and no pawns left on the b- and c-files. Bishops look at each other on a4 and d7. What do you play?",
  },
  "london-and-catalan-01-the-triangle_12ed0jn": {
    why: [["Compare it with ...c4 a move ago: it was a mistake then, because it hit nothing. Now it gains", "With no queen on b3 to hit, ...c4 would be a mistake. Here it gains"]],
  },
  "london-and-catalan-01-the-triangle_yf12kd": {
    last: ["r1q1k2r/pp2bppp/2n1pn2/2pp4/3PbBPN/1QP1P2P/PP1NBP2/R3K2R w KQkq - 0 12", "f2f3"],
  },
  "london-and-catalan-01-the-triangle_wif30k": {
    last: ["r2qr1k1/4ppbp/ppn2np1/2pp1b2/2BP4/1NP1PN1P/PP3PPB/R2Q1RK1 w - - 0 13", "c4d3"],
  },
  "london-and-catalan-01-the-triangle_c2tj5k": {
    last: ["r2qk2r/1p2bppp/p1n1pn2/2pp2B1/3P2b1/1QP1PN2/PP1NBPPP/R3K2R w KQkq - 0 9", "b3b7"],
  },
  "london-and-catalan-02-queens-face-to-face_4b90ih": {
    reasons: {
      cxd4: [["You've also spent the c-pawn, the one piece of wood that could have chased the queen from b3.", "And nothing of yours can chase the queen from b3 any more."]],
    },
  },
  "london-and-catalan-02-queens-face-to-face_j0verj": {
    reasons: {
      Na4: [["That was the pawn that wanted to go to b4.", ""], ["But you had a break, this very move, and you've traded it for a square.", ""]],
    },
  },
  "london-and-catalan-02-queens-face-to-face_hvyw40": {
    prompt: "You're White, and it's your move. What do you do about the queens?",
    why: [["The same picture with colours reversed.", ""]],
  },
  "london-and-catalan-02-queens-face-to-face_1m1rpo0": {
    last: ["2r1kb1r/pp1b1ppp/1qn1pn2/2pp4/3P1B2/P1PBPN2/1P1N1PPP/R2QK2R w KQk - 1 9", "d1b3"],
    prompt: "The queens look at each other. What do you do about it?",
  },
  "london-and-catalan-03-look-where-she-goes_13qv792": {
    prompt: "White's queen has stepped back to c1. You're a pawn down, and White's pawn on e5 cramps you. What does White want to do next, and what do you play?",
  },
  "london-and-catalan-03-look-where-she-goes_1kdkom5": {
    reasons: {
      Rc8: "The c-pawn doesn't need help yet. White gets a quiet move in, and your king is still in the line of fire.",
    },
  },
  "london-and-catalan-03-look-where-she-goes_1h8uim1": {
    last: ["rn3rk1/pp3ppp/2Pb1p2/8/2B5/4BQ2/PqP2PPP/R4RK1 b - - 0 12", "b2e5"],
    prompt: "You're White. Black threatens mate on h2. What do you play, and what happens if the queen takes something?",
  },
  "london-and-catalan-03-look-where-she-goes_orydse": {
    last: ["r3kb1r/ppq1n2p/5p2/3p1Bp1/3P4/2P1P2P/PP3KP1/RN1Q3R w kq - 1 13", "d1g4"],
    why: [["In the lesson the pawns chased a bishop. It works on anything", "It works on anything"]],
  },
  "london-and-catalan-04-white-has-castled_47pj9s": {
    last: ["r3k2r/1pp2pp1/p3p1n1/3pP1qp/3N4/P3P1Bb/1PP1BP2/R2QR1K1 w kq - 0 18", "g1h2"],
  },
  "london-and-catalan-04-white-has-castled_c6be5a": {
    prompt: "You're White, and all your pieces are out. What's your plan, and what do you do with your king?",
    why: [["It's the same picture with colours reversed: the", "The"]],
  },
  "london-and-catalan-04-white-has-castled_dorkz": {
    last: ["r2qkb1r/ppp1p3/8/3p1bBp/3P4/3PP3/PP1Q1PPP/R4RK1 b kq - 0 13", "f8h6"],
    prompt: "You're White. You have castled, Black hasn't, and Black's kingside pawns have moved. How do you use that?",
    why: [["Here the rule turns round.", ""]],
  },
  "london-and-catalan-05-one-knight-further_87hpf7": {
    reasons: {
      Bg4: [["Again only one of the two threats.", "It meets only one of White's two threats."]],
      Bg7: [["But ...Qb6 and ...e6 stop both threats and give nothing away.", ""]],
    },
  },
  "london-and-catalan-05-one-knight-further_4nbf21": {
    why: [["It was a mistake a move ago and it's the right move now, and all that changed is who guards c5.", "It works because your queen on b6 guards c5."]],
    reasons: {
      c4: [["There, nothing of yours was hanging. Here White", "White"]],
    },
  },
  "london-and-catalan-05-one-knight-further_1xfk8gj": {
    reasons: {
      c4: [[", like in the lesson on the two queens.", "."]],
      e5: [["First ...g4, then ...e5.", ""]],
    },
  },
  "london-and-catalan-05-one-knight-further_x45ssi": {
    last: ["r4rk1/pp2qppp/3bpn2/3pN3/3P1B2/6Q1/PPP1RPPP/R5K1 w - - 3 18", "c2c3"],
    prompt: "White's queen, bishop and knight all look at your king. What do you play?",
  },
  "london-and-catalan-05-one-knight-further_12k7r5r": {
    last: ["r3k2r/ppqnppb1/2p4p/5bN1/2pP4/2N1P1P1/PP3PP1/2RQKB1R w Kkq - 1 13", "f1c4"],
    why: [["You've learned that the h-pawn can't take when the rook behind it hangs.", "An h-pawn can't take when the rook behind it hangs."]],
  },
  "london-and-catalan-05-one-knight-further_dd8dph": {
    prompt: "White has just pulled the knight back to d2. What has that uncovered, and what do you do about it?",
  },
  "london-and-catalan-06-same-question-other-answer_ovukr7": {
    reasons: {
      Be7: [["White can use the moment to take on c5, so trade on d4 first.", "But White can use the moment to take on c5."]],
      g5: [["There your h-pawn took back on g5, and the h-file opened for your rook, which guarded the knight. Here the f-pawn", "White takes on g5, and the f-pawn"], ["Keep the push in mind, though: it comes back later in this lesson, and then the question will be what has changed.", ""]],
    },
  },
  "london-and-catalan-06-same-question-other-answer_1qg2zaw": {
    prompt: "Both kings have castled, and White's bishop on h4 has only one way back. What do you play?",
    reasons: {
      g5: [["The check is gone, but there's a second line behind it. White's queen lands on h5 and looks at h7", "White's knight takes on g5 and uncovers the queen. She takes on h5 and looks at h7"]],
    },
  },
  "london-and-catalan-06-same-question-other-answer_qwuavy": {
    last: ["r1bqkb1r/6pp/p1n1pp2/1p1p3n/2pP3B/1PP1PN2/P1BN1PPP/R2QK2R b KQkq - 1 11", "g7g5"],
    prompt: "You're White. Black has just pushed a pawn at your bishop. What do you do?",
    why: [["Now you know what it looks like from the other side.", ""]],
  },
  "london-and-catalan-06-same-question-other-answer_bblgcg": {
    last: ["2rqk2r/pp1n1pp1/2p1p2p/3pP3/1b1P1B2/2N1P3/PP3PPP/2RQ1RK1 w k - 3 13", "d1g4"],
    prompt: "White's queen looks at g7, and your king is still in the middle. What do you play?",
    why: [["In the lesson you had to castle and guard h7 before the g-pawn could go. That was because a white knight could take on g5 and uncover the queen.", "Usually you have to castle and guard h7 before the g-pawn can go, because a white knight can take on g5 and uncover the queen."]],
  },
  "london-and-catalan-07-nothing-is-hanging_thfjmz": {
    last: ["2rq1rk1/pp3ppp/3bp1n1/3p1n2/3P4/2P2BB1/PPQNRPPP/5RK1 w - - 15 17", "g3d6"],
    prompt: "White's bishop has just come to d6. What do you play?",
  },
  "london-and-catalan-08-take-push-or-wait_twt5pa": {
    why: [["This is what the waiting was for.", ""]],
  },
  "london-and-catalan-08-take-push-or-wait_10d9lf4": {
    reasons: {
      Qc7: [["You never get the white pawn on e5, and that was the whole point.", "Your best moment has gone."]],
    },
  },
  "london-and-catalan-08-take-push-or-wait_14x9bkc": {
    reasons: {
      b5: [["and shuts the line from b6 to e3, and your chance has gone.", "and stands in your way, and your chance has gone."]],
    },
  },
  "london-and-catalan-08-take-push-or-wait_3ghk9c": {
    last: ["r1bq2k1/pp4pp/4p3/3pB3/Q3p3/2P1P3/PP3rPP/2KR3R w - - 0 17", "a4e4"],
    why: [["It's the same double attack from b6 as in the lesson.", "From b6 your queen attacks both."]],
  },
  "london-and-catalan-08-take-push-or-wait_1v8pt5z": {
    last: ["rn1qkb1r/p4pp1/1p2pn1p/2pp1b2/3P1B2/1NP1PN2/PP3PPP/R2QKB1R w KQkq - 0 8", "f1d3"],
  },
  "london-and-catalan-11-one-idea-e4_1lrsx0t": {
    reasons: {
      Bd6: [["So the bishop goes back to e7,", "So the bishop has to go back,"]],
    },
  },
  "london-and-catalan-11-one-idea-e4_197wo6z": {
    last: ["r3k2r/pp3pp1/1qpbpn1p/5b2/2BP4/2N1PNP1/PP1Q1PP1/R3R1K1 b kq - 4 14", "e8g8"],
  },
  "london-and-catalan-15-a-pawn-up-on-c4_64kncx": {
    last: ["1n1qk2r/rBp2ppp/4pn2/p3N3/1bpP4/6P1/PP1BPP1P/1R1QK2R w Kk - 1 10", "b7c6"],
  },
  "london-and-catalan-15-a-pawn-up-on-c4_1mj9zyn": {
    last: ["rn1qkb1r/1bp2ppp/p3p3/1p1nN3/P1pP4/2N3P1/1P2PPBP/R1BQK2R w KQkq - 1 9", "a4b5"],
  },
  "london-and-catalan-16-a4-takes-b5-away_1od3hif": {
    reasons: {
      Bg5: "Only your queen guards g5, and White's bishop stands behind White's queen, so she simply takes. You can hit queen and knight with a pawn, but she steps back, and White has the pawn back and the better centre.",
    },
  },
  "london-and-catalan-16-a4-takes-b5-away_8aiyh6": {
    last: ["1rbq1rk1/ppp2ppp/2n1p3/8/QnpP4/N4NP1/PP2PPBP/R4RK1 w - - 4 11", "a3c4"],
    prompt: "White's queen has come out to a4. What do you play?",
  },
  "london-and-catalan-16-a4-takes-b5-away_1n0zdho": {
    last: ["r1bq1rk1/pp2bppp/4pn2/3n4/3N4/6P1/PPQBPPBP/RN3RK1 w - - 1 11", "b1c3"],
    why: [["In the lesson it saved a knight. Here it wins one,", "It wins a piece,"]],
  },
  "london-and-catalan-16-a4-takes-b5-away_17w6wjn": {
    last: ["r1bq1rk1/pp3ppp/2n1pn2/8/1bPp4/5NP1/PP1BPPBP/RN1Q1RK1 w - - 0 10", "f3d4"],
    why: [["In the lesson taking on d4 was a mistake, because White got the long diagonal and the d-file for it.", "Taking on d4 is often a mistake, because White gets the long diagonal and the d-file for it."]],
  },
  "read-the-structure-01-look-at-the-pawns-first_13emmaa": {
    last: ["r5k1/pp1bppbp/3p1np1/8/q1rNP3/1NP1B2P/PPQ2PP1/R4RK1 w - - 0 16", "b3d2"],
    prompt: "You have the Dragon's pawns, and White has a pawn on c3. What do you play?",
    why: [["Before the six questions comes the zeroth one: is anything hanging?", "So before you make a plan, ask whether anything is hanging."]],
  },
  "read-the-structure-02-the-dragon_1c1ppnw": {
    why: [["The queens are gone, but the pawns still say the same thing, so the plan is the same too.", "The queens are gone, but the Dragon's pawns still want ...d5."]],
  },
  "read-the-structure-02-the-dragon_5gx2n6": {
    last: ["r1bq1rk1/pp2bppp/3ppn2/n5B1/2B1P3/1QP2N2/PP1N1PPP/R4RK1 w - - 6 11", "b3b4"],
    prompt: "A Morra Gambit. Read the pawns in the centre: where do they tell you to play?",
    why: [["The same centre pawns, the same break. This time you needn't count for long, because it attacks two things at once.", "With these pawns in the centre ...d5 is your break, and you needn't count for long: it attacks two things at once."]],
  },
  "read-the-structure-02-the-dragon_1c3uvfw": {
    last: ["3q1rk1/1p1bppbp/pn1p1np1/6B1/P2NP3/1Br4P/1PPQ1PP1/R4RK1 w - - 0 14", "d2c3"],
    prompt: "You have the Dragon's pawns, and White's knight has left c3. What do you play?",
  },
  "read-the-structure-03-the-pawn-on-e5_1g7t4ha": {
    prompt: "White has finished his development, and nothing is attacked twice yet. Do you go for the front pawn of White's chain or for the back one? Choose your target and play the first move.",
  },
  "read-the-structure-03-the-pawn-on-e5_rwnff4": {
    why: [["Go through the same list as before. The knight on f3 can't be traded this time,", "Look at the targets one by one. The knight on f3 can't be traded,"], ["So this time the front comes first.", "So the front comes first."]],
  },
  "read-the-structure-03-the-pawn-on-e5_1sw9diq": {
    last: ["r1bq1rk1/p2pppbp/2p3pn/8/4PP2/2N1B3/PPPQ2PP/2KR1B1R w - - 0 11", "e4e5"],
  },
  "read-the-structure-03-the-pawn-on-e5_ctmsdf": {
    last: ["r2qkb1r/p2b1pp1/1p2p3/3pPnBp/3P4/1N4Q1/PP3PPP/RN3RK1 w kq - 4 14", "g3f4"],
  },
  "read-the-structure-03-the-pawn-on-e5_1r7e1y": {
    prompt: "A Caro-Kann against Caruana, and you're Black. White wants Nb5 and Nd6. Do you go for the front pawn of White's chain or for the back one?",
  },
  "read-the-structure-04-the-locked-centre_1jj5irk": {
    last: ["r2q1rk1/1b1n1pb1/pp1pp1np/2p3p1/P2NP1N1/2PP2P1/1P3PBP/R1BQ1RK1 w - - 0 14", "d4e2"],
  },
  "read-the-structure-04-the-locked-centre_acxq5c": {
    last: ["r2q1rk1/pb2bppp/1pnppn2/2p5/2B1P3/P1NPBN1P/1PP2PP1/R2Q1RK1 w - - 2 10", "d1d2"],
  },
  "read-the-structure-05-the-london-turned-round_1wsxy1m": {
    why: [["The pawns come from a Dragon this time, but it's the same picture: your", "It's your"]],
  },
  "read-the-structure-05-the-london-turned-round_1c145q0": {
    prompt: "White's b-pawn wants to go one step further. What do you play?",
  },
  "read-the-structure-07-his-lonely-d-pawn_2zsuqo": {
    prompt: "White's pawn on d4 stands alone, and the knight has just jumped from c3 to e4. Your light-squared bishop is still at home. What do you play?",
  },
  "read-the-structure-07-his-lonely-d-pawn_1ej76ew": {
    last: ["rn2brk1/1p2bpp1/p4n1p/3pq3/8/1Q1BPN1P/PP1B1PP1/2R1R1K1 b - - 1 20", "e5e6"],
    why: [["This time it's Black who has the lonely d-pawn,", "It's Black who has the lonely d-pawn,"]],
  },
  "read-the-structure-07-his-lonely-d-pawn_1akjsp0": {
    prompt: "White's pawn on d4 stands alone, and your knight is already in front of it. White's queen has come to g4. What do you play?",
    why: [["The plan says: keep the knight on d5 and trade pieces.", "Against a lonely pawn you usually keep the knight on d5 and trade pieces."]],
  },
  "pawn-breaks-01-ready-or-not_nazb6k": {
    last: ["r2qr1k1/pppnppbp/3p1np1/8/3P1B2/3BPN1P/PPP2PP1/R2Q1RK1 w - - 1 10", "f1e1"],
  },
  "pawn-breaks-02-go-first_s0ci9v": {
    reasons: {
      d6: [["Playable, but it's the same story as castling: White", "Playable, but White"]],
    },
  },
  "pawn-breaks-02-go-first_1njguan": {
    why: [["The same Maroczy, a move or two earlier. White still wants", "White wants"]],
  },
  "pawn-breaks-03-which-comes-first_153etg2": {
    why: [["This time the trade on d4 would be a present.", "The trade on d4 would be a present."]],
  },
  "pawn-breaks-04-knock-the-wedge-down_1m4qz1z": {
    prompt: "White has a pawn on e5, has just taken back on f3 with the queen, and hasn't castled. Do you hit that pawn now, next, or not?",
    why: [["Go through the check. Count:", "Count first:"], ["That's the whole difference from the last position.", ""]],
  },
  "pawn-breaks-04-knock-the-wedge-down_gd1k92": {
    prompt: "White has a pawn on e5. How do you go at it?",
    why: [["This time the f-pawn is the wrong one:", "The f-pawn is the wrong one:"]],
  },
  "pawn-breaks-05-white-breaks-first_1qagvgl": {
    reasons: {
      Ba6: [["After ...b4 first, the same bishop on a6 can't be touched.", ""]],
    },
  },
  "pawn-breaks-05-white-breaks-first_1qsgqju": {
    why: [["The same break on the same square, and this time pushing past is wrong:", "White has hit your b-pawn with a4, and pushing past is wrong:"]],
  },
  "pawn-breaks-06-the-plan-can-wait_1lv6th0": {
    why: [["This time waiting is wrong.", "Waiting is wrong here."]],
  },
  "finding-plans-01-the-last-move_lwj86o": {
    last: ["r2q1rk1/pp1b1pbp/3p1np1/2p1p1N1/3nP3/1P1P2PP/PBPN1PB1/R2Q1RK1 w - - 0 12", "f2f4"],
  },
  "finding-plans-01-the-last-move_7fr2nc": {
    last: ["r1bq1rk1/p3ppbp/2pp2pn/4P3/5P2/2N1B2P/PPPQ2P1/R3KB1R w KQ - 0 12", "e1c1"],
  },
  "finding-plans-01-the-last-move_s4f38q": {
    why: [["This looks like the lesson, but the detail is different: White's", "Look at one detail: White's"]],
  },
  "finding-plans-02-is-it-worth-stopping_kjd1nk": {
    prompt: "A Queen's Gambit with the centre pawns fixed. White has played f3 and brought everything behind the e-pawn. What does White want? Can you stop it, and if not, what do you do?",
    reasons: {
      Bd7: [["The right counter-blow, ...c5, comes two moves too late now: the e-pawn is already on its way to e5.", "White plays it, and the pawn is already on its way to e5."]],
    },
  },
  "finding-plans-02-is-it-worth-stopping_if8u4q": {
    prompt: "White's f-pawn has got to f4. Pass for a moment: what would happen? What do you play?",
  },
  "finding-plans-02-is-it-worth-stopping_15xxn0a": {
    last: ["r1b2rk1/2q1npbp/2np2p1/1pp1p3/p3P3/PPPP1NPP/1B1N1PB1/2RQR1K1 w - - 0 15", "d3d4"],
  },
  "finding-plans-02-is-it-worth-stopping_srckqm": {
    prompt: "White's h-pawn has got to h4 and would like to go on to h5. What do you play?",
  },
  "finding-plans-03-nothing-needs-doing_2fom66": {
    reasons: {
      h6: "Sound: it takes g5 from White's knight. But it's only a preparation.",
    },
  },
  "finding-plans-04-the-piece-without-a-job_16mdl18": {
    reasons: {
      Qc7: [[", so ...a5 or ...c4 should follow soon.", "."]],
    },
  },
  "finding-plans-04-the-piece-without-a-job_1jlo7oi": {
    reasons: {
      d5: [["The same idea in one step.", "It breaks up White's chain in one step."]],
    },
  },
  "finding-plans-05-several-good-moves_1x8xeu8": {
    why: [["This time it isn't a matter of taste.", "This isn't a matter of taste."]],
  },
  "finding-plans-06-plan-or-calculate_gh83zw": {
    reasons: {
      Qc8: "It guards b7, but it's a preparation you don't need.",
      Rc8: "Useful if the c-file opens. But first something has to open it.",
    },
  },
  "finding-plans-06-plan-or-calculate_mck054": {
    last: ["r1bq1rk1/1p3pbp/p1np1np1/4p3/P2PP3/2N2N1P/1P2BPP1/R1BQ1K1R w - - 0 11", "d4d5"],
  },
  "finding-plans-06-plan-or-calculate_10yltvg": {
    last: ["r2qkb1r/pp1bpp1p/2np2p1/1B1nP3/3P4/5N1P/PP3PP1/RNBQK2R w KQkq - 1 9", "e5d6"],
  },
  "finding-plans-06-plan-or-calculate_i0yrp4": {
    prompt: "A Maroczy Bind, and White's queen stands on d2. What do you play?",
  },
  "finding-plans-07-when-the-queens-come-off_1yvn83s": {
    why: [["This time the king mustn't go first.", "The king mustn't go first here."], ["So the rule waits for one move:", "So the king waits for one move:"]],
  },
  "finding-plans-08-start-from-the-picture_gec1po": {
    reasons: {
      Qd7: [["First the knight has to leave c4.", ""]],
      b6: "It makes c5 and a5 safe before you do anything. That's sound, but slow.",
    },
  },
  "finding-plans-08-start-from-the-picture_sci6xp": {
    why: [["It's the plan from the lesson with colours reversed.", ""]],
  },
  "tactics-you-play-01-the-longest-line_8lt262": {
    prompt: "White has put a rook on c1, and everything is guarded. Which white piece could become a target, and which move gets you closer to it?",
    why: [["Go through the three.", ""]],
    reasons: {
      Rc7: "It takes the rooks away from where the play is, and White gets on with f4.",
    },
  },
  "tactics-you-play-01-the-longest-line_133kh81": {
    prompt: "White's queen has just taken a pawn on b5, and the two queens stare at each other. What has she left behind, and what do you play?",
    why: [["All three are there now.", ""]],
  },
  "tactics-you-play-01-the-longest-line_jpabqd": {
    reasons: {
      Nxc3: [["The check on a7 comes one move too late, because the knight that made it strong has gone.", "And your knight, the piece that made your position strong, has gone."]],
    },
  },
  "tactics-you-play-01-the-longest-line_2x0h2m": {
    last: ["rnq2rk1/pp2ppb1/2p1bnpp/3p4/8/1P1PPNPP/PBP2PB1/RN1Q1RK1 w - - 1 10", "g1h2"],
  },
  "tactics-you-play-01-the-longest-line_16itsek": {
    last: ["r3r1k1/4ppbp/1q1p1np1/p1p5/R3PP2/1P1P1N1P/1BP1Q1P1/R5K1 w - - 1 18", "g1h1"],
  },
  "tactics-you-play-01-the-longest-line_11apxv4": {
    prompt: "The centre has been cleared, and White's queen has taken back on d4. What do you play?",
  },
  "tactics-you-play-01-the-longest-line_h4uh40": {
    last: ["3q1rk1/4ppbp/p2p1np1/5bB1/2PQ4/2N3P1/Pr2PPBP/3R1RK1 w - - 0 14", "e2e4"],
  },
  "tactics-you-play-02-where-the-lines-cross_9b3zyt": {
    reasons: {
      Bd4: "It chases the queen first. But after Qd2 White can castle long.",
      Qa5: [["The list is empty again.", ""]],
      Qc7: "It stops e5. Sound, but you don't need the queen for what you want to do.",
    },
  },
  "tactics-you-play-02-where-the-lines-cross_o0ivhd": {
    why: [["So your list has two entries again, a4 and a1,", "So you have two targets, a4 and a1,"]],
  },
  "tactics-you-play-02-where-the-lines-cross_11hvury": {
    prompt: "White's knight has just taken a pawn on c5, and nobody guards it. What else has no guard, on both sides? What do you play?",
  },
  "tactics-you-play-02-where-the-lines-cross_6cdzet": {
    last: ["rnbqkb1r/pp3ppp/4pn2/6B1/2Bp4/4PN2/PP3PPP/RN1QK2R w KQkq - 0 7", "f3d4"],
    why: [["That's two entries on the list, and one of them is a check.", "That's two targets, and you hit one of them with a check."]],
  },
  "tactics-you-play-02-where-the-lines-cross_1m3zju0": {
    last: ["r1bqk2r/1p2npbp/p3p1p1/8/P3PP2/1B1p4/1PP1N1PP/R1B1QRK1 w kq - 0 14", "c2d3"],
  },
  "tactics-you-play-02-where-the-lines-cross_107eejd": {
    why: [[", so it looks like the pattern.", ", so it looks tempting."]],
  },
  "tactics-you-play-02-where-the-lines-cross_i4azvb": {
    last: ["r2q1rk1/p4pbp/2pp1np1/4p1B1/2B1PPb1/2N5/PPP3PP/R2QR1K1 w - - 1 12", "g5f6"],
  },
  "tactics-you-play-03-who-guards-that-square_xkceps": {
    reasons: {
      Qd7: "It brings the queen closer, and your bishop isn't in danger yet. But you can have more at once, and now White gets a move to stop it.",
      f5: [[", and with them the piece that could take on h3.", ", and your chance goes with them."]],
    },
  },
  "tactics-you-play-03-who-guards-that-square_4n099g": {
    last: ["2kr3r/pppq2pp/2n5/2Pp1b2/3p2n1/P1N1PNP1/1P1Q2P1/2KR1B1R w - - 0 15", "e3d4"],
  },
  "tactics-you-play-03-who-guards-that-square_14e1vvt": {
    last: ["r4rk1/1pq2pbp/p5p1/2p1n1B1/3n4/P1NP3P/BPP2PPQ/1R3RK1 w - - 5 17", "c3d5"],
  },
  "tactics-you-play-03-who-guards-that-square_peuxp2": {
    last: ["3rk2N/ppq2ppp/1np1pn2/8/3bP3/1BN2P1P/PP4P1/R2Q1R1K w - - 0 17", "d1e2"],
    prompt: "White's knight has eaten your rook in the corner. What do you play?",
  },
  "tactics-you-play-04-one-step-from-two-pieces_1yb3evn": {
    reasons: {
      f6: [[", and ...e6 first avoids that.", "."]],
    },
  },
  "tactics-you-play-04-one-step-from-two-pieces_10h6amr": {
    why: [["The two targets are the same as before, but count again.", "Pushing to d4 would hit two pieces, but count first."]],
    reasons: {
      Qc7: "It guards c6 and looks at e5. That's sound, but it's only a preparation.",
    },
  },
  "tactics-you-play-04-one-step-from-two-pieces_1y7stwa": {
    last: ["1n1q1rk1/r1N2pbp/pp2p1p1/3b4/3N4/4B1Q1/PPP2PPP/2KR3R w - - 2 15", "e3f4"],
  },
  "tactics-you-play-04-one-step-from-two-pieces_1gqgkfv": {
    last: ["r1b1kbnr/p4ppp/2p5/2qpp3/4P3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 8", "c1e3"],
  },
  "tactics-you-play-04-one-step-from-two-pieces_1qc8l0i": {
    last: ["r1r3k1/pp2ppbp/q2p1np1/8/P1bBP3/3B1P2/1PP1N1PP/R2Q1RK1 w - - 1 17", "e2f4"],
  },
  "tactics-you-play-05-too-many-jobs_nuj1rb": {
    reasons: {
      Nbxd5: "White can trade everything on d5 and is out of trouble, and your best knight has gone.",
      Rxc4: [["The fight on c2 then ends with your rook gone and two white pieces still on the board.", "It ends with your rook gone and two white pieces still on the board."]],
      a6: "White uses the time to bring the knight to d4, where it covers the weak square and hits your f5 bishop.",
    },
  },
  "tactics-you-play-05-too-many-jobs_1379h6": {
    last: ["2r1r1k1/1p2ppbp/p1b2np1/2B5/2B5/2P4P/PP1N1PP1/3R1RK1 w - - 4 16", "d2b3"],
  },
  "tactics-you-play-05-too-many-jobs_1fry7e1": {
    last: ["r1bqr1k1/ppp2ppp/4p1n1/8/3PQ3/3BPN2/PP3PPP/R3K2R w KQ - 3 13", "f3e5"],
  },
  "tactics-you-play-05-too-many-jobs_u49xgq": {
    last: ["3r1rk1/pp3pbp/2q2np1/4p3/2b5/1NP4P/PPBBQPP1/R3R1K1 w - - 1 18", "b3a5"],
  },
  "tactics-you-play-06-whats-on-the-c-file_lg8r3u": {
    last: ["2r1r1k1/4ppbp/p2pbnp1/q7/1p1BP1PP/P1N1QP2/1PP1B3/1K1R3R w - - 0 17", "d4b6"],
  },
  "tactics-you-play-06-whats-on-the-c-file_1os9r1o": {
    last: ["2r2rk1/p2n1pbp/1p2pnp1/7q/3P4/1QN1BN2/PP3PPP/2RR2K1 w - - 0 16", "b3b5"],
  },
  "tactics-you-play-06-whats-on-the-c-file_1izhymw": {
    last: ["2r2rk1/p4ppp/bpnqpn2/3p4/3P1P2/P3P3/1P1NN1PP/1BRQ1RK1 w - - 5 15", "f1f3"],
    why: [["It's the discovered attack from the first lesson, turned by ninety degrees.", "It's a discovered attack on a file."]],
  },
  "tactics-against-you-01-before-you-take_do2oj1": {
    prompt: "White has just taken back on e5, and the pawn attacks your bishop. Look at the move you'd like to play: what does White have after it? Then choose.",
  },
  "tactics-against-you-01-before-you-take_1ryo0jw": {
    prompt: "The Maroczy Bind, from a real game. White's knight has just landed on d5 and attacks your queen, and your own knight could take it. What do you play?",
    reasons: {
      Qc8: [["That's the same knight and the same question: which squares can it reach next?", "Ask which squares that knight can reach next."]],
    },
  },
  "tactics-against-you-01-before-you-take_1l1ukh4": {
    prompt: "White's knight has just jumped from c3 to d5. Is there a trick to worry about, or can you do something with the moment?",
    why: [["You did the check, and it came out clean. After", "The knight that jumped to d5 was the only guard of e4. After"], ["This is the same question that saved you a moment ago, and here it wins you a pawn: a", "It's worth a look every time: a"]],
    reasons: {
      Nxd4: "It's a normal trade in the Maroczy, and a sound one. But you could have had more.",
      Nxd5: "It's safe, and the captures on d5 and d4 end about level. But it lets White off.",
      Rc8: [["It just doesn't use the chance: next move White guards e4 with f3.", "It just doesn't use the chance."]],
      e6: "White trades on c6, and then the knight jumps to b6 with a hit on your rook. After that White puts everything in order with f3, and your own pawn on d6 has lost its neighbour.",
    },
  },
  "tactics-against-you-01-before-you-take_1ldxclz": {
    prompt: "White's pawn on d4 looks loose. What do you play?",
  },
  "tactics-against-you-01-before-you-take_mv4bne": {
    prompt: "White's knight has taken a pawn on d5. What do you play?",
  },
  "tactics-against-you-01-before-you-take_1xbjg7y": {
    last: ["rnbq1rk1/pp2bpp1/5n1p/2pp4/3P3B/2NBP3/PPQ2PPP/R3K1NR w KQ - 0 10", "d4c5"],
  },
  "tactics-against-you-01-before-you-take_11svliv": {
    last: ["r1bqk2r/pp2ppbp/3p1np1/2pP4/4P3/2P2N2/PP2BPPP/R1BQ1RK1 b kq - 5 10", "f6e4"],
    prompt: "You're White. Black's knight has just won a pawn and sits on e4. What do you play?",
  },
  "tactics-against-you-01-before-you-take_1d5zrfm": {
    last: ["r2q1rk1/pp2ppbp/2npbnp1/8/4P3/1NN1B3/PPP1BPPP/R2Q1RK1 w - - 0 10", "c3d5"],
    why: [["The check comes out clean, so take.", "You can take the pawn."]],
  },
  "tactics-against-you-02-open-line-loose-piece_1t957l": {
    reasons: {
      Nb4: [["Compare it with a5: the same check, the same double hit, but there the queen on d8 was watching.", ""]],
    },
  },
  "tactics-against-you-02-open-line-loose-piece_ikpks6": {
    prompt: "A Maroczy Bind, a few trades later. White has just guarded the pawn on c4. Nothing of yours is attacked. Where would White's queen like to go? Then play your move.",
    reasons: {
      Qd7: [["From d8 she could still have answered a queen on d4 by coming to b6. From d7 she can't. Now White's", "White's"]],
      a6: "Sound: the pawn leaves the line from d4 to a7, so White's queen has nothing to take.",
    },
  },
  "tactics-against-you-02-open-line-loose-piece_3drgfl": {
    reasons: {
      Bxf3: [["Your double hit on a5 is still there next move, so it isn't a disaster. But you've given up a good bishop first,", "It isn't a disaster. But you've given up a good bishop,"]],
    },
  },
  "tactics-against-you-02-open-line-loose-piece_1jwcc81": {
    last: ["r2qk2r/pp3pbp/4bnp1/n2p4/2pP1N2/P1N1P1P1/1P3PBP/R1BQ1RK1 w kq - 0 12", "d1a4"],
  },
  "tactics-against-you-02-open-line-loose-piece_nx5s3c": {
    last: ["rnbq1rk1/pp2nppp/8/3p4/8/1BB2N2/PP3PPP/R2Q1RK1 b - - 3 11", "c8g4"],
    prompt: "You're White. Your bishops look at Black's king. What do you play?",
    why: [["in two directions again. This time the first target isn't a check but a threat of mate, and that works just as well: it has to be answered.", "in two directions. The first target is mate, and that has to be answered."]],
  },
  "tactics-against-you-02-open-line-loose-piece_1glmfjp": {
    prompt: "White's queen stands on d4. She looks at a7, and everything White has is in the centre. What do you play?",
  },
  "tactics-against-you-03-e5-hits-f6_120klma": {
    last: ["r1bq1rk1/p3ppbp/2pp1np1/8/2B1PB2/2N5/PPP2PPP/R2Q1RK1 w - - 0 10", "e4e5"],
  },
  "tactics-against-you-03-e5-hits-f6_1506jio": {
    last: ["rn1qk2r/pb1pppbp/1p3np1/2P5/4P3/2N1BB2/PPP2PPP/R2QK1NR b KQkq - 0 7", "b6c5"],
    prompt: "You're White. What do you play?",
  },
  "tactics-against-you-03-e5-hits-f6_1obo66z": {
    last: ["r1bq1rk1/1p1B1pbp/p2ppnp1/6B1/3NPP2/2N5/PPP3PP/R2Q1RK1 b - - 0 11", "c8d7"],
  },
  "tactics-against-you-04-knight-to-d5_s0p17u": {
    reasons: {
      Nxe4: [["White's queen isn't there any more when you want to take her: she has just taken yours.", "White takes your queen first."]],
    },
  },
  "tactics-against-you-04-knight-to-d5_c8u2oe": {
    reasons: {
      b6: [["It's the same target as before: a queen on c7 or c6 that has to keep moving.", ""]],
    },
  },
  "tactics-against-you-04-knight-to-d5_2btuh8": {
    reasons: {
      Qxd2: [["Last time you got the pawn back on e4. Here f3 guards it.", "The pawn on e4 is guarded by the one on f3."], ["The trick is the same, but what's guarded has changed, and that decides it.", ""]],
    },
  },
  "tactics-against-you-04-knight-to-d5_lz881y": {
    last: ["5r2/pp2ppkp/3pb3/q5pP/2r1P1P1/P1N2P2/1PPQ4/1K1R3R w - - 0 19", "h5h6"],
  },
  "tactics-against-you-04-knight-to-d5_1p6heau": {
    prompt: "A white knight stands on d5. What do you play?",
    why: [["Run the check. Your queen is on a5 again,", "Your queen is on a5,"]],
  },
  "tactics-against-you-04-knight-to-d5_1k6daad": {
    last: ["2rr2k1/pp2ppbp/2bp1npB/q7/4P3/1BN4P/PPPQ1PP1/3RR1K1 b - - 10 15", "g7h8"],
    prompt: "You're White. What do you play?",
  },
  "tactics-against-you-04-knight-to-d5_1sol7cg": {
    last: ["r1bqk1nr/pp1pppbp/2n3p1/8/4P3/2N1B3/PPP2PPP/R2QKBNR b KQkq - 3 6", "a7a6"],
  },
  "tactics-against-you-05-queen-runs-out_vvife0": {
    reasons: {
      Nb4: [["You know this one from the lesson on d5.", ""]],
    },
  },
  "tactics-against-you-05-queen-runs-out_1ok6lta": {
    prompt: "Your queen stands on c5, and a white knight on d5. What does White want now, and what do you play?",
    reasons: {
      Bxd5: [["It's the trick from the first lesson: look", "Look"]],
    },
  },
  "tactics-against-you-05-queen-runs-out_1cqcgdm": {
    last: ["r1b2rk1/pp2bppp/2p1pn2/q1Pp4/3P1P2/2N1P2P/PP1N2P1/R2QKB1R b KQ - 0 11", "b7b6"],
  },
  "tactics-against-you-05-queen-runs-out_122k867": {
    last: ["r4rk1/pp2ppbp/3p2p1/2p5/NqP1PP2/3PB2P/PP4P1/R2Q2K1 b - - 4 18", "a7a6"],
  },
  "tactics-against-you-05-queen-runs-out_12psqwi": {
    last: ["r1bq1rk1/ppp2pbp/1nn1p1p1/1N6/3PPB2/PP3N2/5PPP/R2Q1RK1 b - - 2 12", "d8f6"],
    prompt: "You're White. What do you play?",
    why: [["The question is the same as on a5: if something hits her now, where does she go?", "So ask it in time: if something hits her now, where does she go?"]],
  },
  "tactics-against-you-06-bishop-sees-f7_1ylq7td": {
    reasons: {
      a6: "It gives your pawns b5 and hits nothing yet. White's bishop still looks at f7.",
    },
  },
  "tactics-against-you-06-bishop-sees-f7_2t0gua": {
    last: ["r1bqk1nr/p3ppbp/6p1/3BP3/5P2/8/PPP3PP/R1BQ1RK1 b kq - 0 12", "a8b8"],
    prompt: "You're White. The queens face each other on the d-file, with your bishop in between. What do you play?",
  },
  "tactics-against-you-06-bishop-sees-f7_1096vwy": {
    last: ["rnbqr1k1/ppp1ppbp/3p1np1/8/2BP1B2/2N1PN1P/PPP2PP1/R2QK2R b KQ - 0 7", "b8d7"],
    prompt: "You have White in a quiet London position. Black has castled, moved the rook to e8 and put a knight on d7. What do you play?",
  },
  "tactics-against-you-06-bishop-sees-f7_bpye5x": {
    prompt: "White's bishop attacks your knight on d5. What do you play?",
  },
  "tactics-against-you-07-one-line_bl52zi": {
    reasons: {
      Nxd4: [["When you have a check that wins material, a rule about trades can wait.", ""]],
    },
  },
  "tactics-against-you-07-one-line_1571k8j": {
    last: ["2r2rk1/pp1bbppp/1q1p1n2/4n3/3NP3/2N1B1PP/PPP3B1/1R1Q1RK1 b - - 2 14", "b6c5"],
    why: [[", this time on c5.", "."]],
  },
  "tactics-against-you-07-one-line_1hhhqlj": {
    last: ["r1b1k2r/pp1pppbp/1qn3p1/8/2PNn3/4BP2/PP1Q2PP/RN2KB1R w KQkq - 0 9", "d4c6"],
  },
  "tactics-against-you-07-one-line_zx2sse": {
    last: ["r1b1kb1r/pp2pppp/1qn2n2/1N6/3N4/2P1B3/PP3PPP/R2QKB1R b KQkq - 2 9", "f6g4"],
  },
  "tactics-against-you-07-one-line_41za0z": {
    last: ["r4rk1/p4ppp/1p4b1/3q4/3N4/2P5/PQ3PPP/3RR1K1 b - - 1 18", "h7h6"],
    prompt: "You're White. Black's queen stands in the middle on d5, and your knight and your rook stand on the same file. What do you play?",
    why: [["It needn't be a bishop. A rook behind its own knight on the d-file does the same to a queen on d5.", "Your rook stands behind your own knight on the d-file, so any jump of the knight attacks the queen on d5."]],
  },
};

export const SLIPS = {
  "dragon-attack-01-before-the-storm_1fuusff-c8b7": ["13...Bb7 14.Qc5", "The bishop only chases your queen to a better square: from c5 she offers a trade, and a pawn up that's what you want. Next comes c3, and the long diagonal is shut."],
  "dragon-attack-02-now-what_1vuyxym-a5g5": ["15...Qg5 16.exf7+", "Black threatens mate on g2, but you have a check first. After 16.exf7+ Kh8 your queen gets to g4, where she guards g2 and faces Black's queen, and you're a pawn up."],
  "dragon-attack-02-now-what_byp6uo-f6e4": ["14...Ne4 15.Nxe4", "To win the piece back, Black's bishop has to come to e4, and there 16.Qe1 hits it and the queen on a5 at once. The queens come off, your pawn on e5 stands, and g4 chases the bishop again."],
  "dragon-attack-03-out-of-habit_18mx90j-b7c6": ["10...bxc6 11.fxe4", "Black took back and left the knight on e4 hanging. Take it: the checks on c3 still come, but your king is safe on f2, and you have a piece for two pawns."],
  "dragon-attack-03-out-of-habit_18mx90j-d7c6": ["10...dxc6 11.fxe4", "The knight on e4 is still hanging. Without it Black's checks on c3 do nothing: your king walks to f2, and you have a piece for two pawns."],
  "dragon-attack-03-out-of-habit_18mx90j-e4c3": ["10...Nxc3 11.Nxb4", "Both queens are attacked, but it's your move. After 11.Nxb4 Nxd1 12.Rxd1 the queens are gone, and your knight on b4 is an extra piece."],
  "dragon-attack-03-out-of-habit_1xr1auk-b7c6": ["12...bxc6 13.fxe4", "The pawn is still on d7, so the c8 bishop can't come to g4 with check. That's why you can take on e4 in peace, and you have a piece for two pawns."],
  "dragon-attack-03-out-of-habit_1xr1auk-c3c6": ["12...Qxc6 13.fxe4", "The queen left her fine square on c3, and the knight falls anyway. If she takes back on e4, 14.Qd5 offers the queens and hits f7, and you have a bishop for three pawns."],
  "dragon-attack-03-out-of-habit_yeovut-c3a5": ["13...Qa5 14.Bxh8", "Your bishop on d4 was hitting two things at once, the queen on c3 and the rook on h8. The queen has moved, so the rook is yours."],
  "dragon-attack-03-out-of-habit_yeovut-c3b4": ["13...Qb4 14.Bxh8", "Your bishop attacked the queen and the rook on h8, and only one of them could move. Black can lock the bishop in with ...f6, but it has already eaten a rook."],
  "dragon-attack-03-out-of-habit_yeovut-e8g8": ["13...O-O 14.fxe4", "Castling saves the rook, but not the knight on e4. A check from g4 doesn't help Black now: your king steps to f2, and if Black takes your queen, your bishop takes the one on c3."],
  "dragon-attack-04-when-your-queen-is-attacked_3v7biv-c6e5": ["9...Ne5 10.Bc5", "Black attacks your bishop on d3 and misses that the queen has run out of squares. 10.Bc5 hits her, and everything she can reach is covered."],
  "dragon-attack-04-when-your-queen-is-attacked_3v7biv-d7d5": ["9...d5 10.Bc5", "Black hits the centre, but the queen on b4 needed a way out first. 10.Bc5 attacks her and shuts the way back to d6, and every other square is covered."],
  "dragon-attack-04-when-your-queen-is-attacked_3v7biv-d7d6": ["9...d6 10.a3", "Black's own pawn now stands on d6, the queen's last safe square. So the little 10.a3 is enough: she's trapped, and has to go for a knight."],
  "dragon-attack-04-when-your-queen-is-attacked_3v7biv-e8g8": ["9...O-O 10.Bc5", "Castling overlooks your threat. The bishop attacks the queen from c5, your other pieces cover every square around her, and she has to go for a knight."],
  "dragon-attack-04-when-your-queen-is-attacked_l8ir8z-b7c6": ["9...bxc6 10.Nxe4", "The knight on e4 was attacking your queen, and Black took back on c6 instead of using it. Take it: when the queens go on d2, the same knight takes back there, and you're a piece up for a pawn."],
  "dragon-attack-04-when-your-queen-is-attacked_l8ir8z-g7c3": ["9...Bxc3 10.Nxa5", "Black's queen is still standing on a5, and your knight takes her. Black gets your queen back, but then your pawn takes the bishop on c3, and you come out a piece ahead."],
  "dragon-attack-05-a-bishop-in-front-of-d5_17s6vvl-b6b2": ["9...Qxb2 10.Na4", "The queen gets in but not out. 10.Na4 attacks her, your pawn on a3 covers b4, and she has to sell herself."],
  "dragon-attack-05-a-bishop-in-front-of-d5_17s6vvl-f6e4": ["9...Nxe4 10.Nd5", "The jump to d5 hits the queen, so Black has no time for the knight on e4. The check on a5 changes nothing: your pawn is already on a3, so 11.b4 blocks it and hits her again, and then you take the knight."],
  "dragon-attack-05-a-bishop-in-front-of-d5_ebmr9h-d7d6": ["9...d6 10.Nf5", "The queen still stands opposite your bishop on e3, with only the knight on d4 between them. It jumps to f5 with two threats at once, and you get the g7 bishop for it, the one that guards Black's king."],
  "dragon-attack-06-the-missing-move_1r7w9e5-g4e5": ["11...Ne5 12.f4", "The knight is all that stands between your bishop on d4 and the one on g7, and 12.f4 attacks it. If Black hits your queen with 12...Bg4 first, she steps to d2, and nothing has changed."],
  "dragon-attack-07-where-the-queen-lives_a2p3yw-c6a5": ["11...Na5 12.e5", "Only the queen guards the knight on a5. 12.e5 hits the other knight, and if Black takes the pawn, 13.Nb5 chases the queen and you win the one on a5."],
  "dragon-quiet-02-the-pawn-on-d5_eakfrc-d8d6": ["12...Qd6 13.Nb5", "The queen is the only guard of the knight on d5. 13.Nb5 chases her and opens the d-file for your own queen, and the knight falls wherever she goes."],
  "dragon-quiet-03-king-still-home_1h26quh-f6g4": ["8...Ng4 9.Bxg4", "The square was free, but your bishop looks at it from e2. With the pawn still on d7 the c8 bishop can't take back, so the knight is simply gone."],
  "dragon-quiet-07-the-pawn-hits-your-knight_17jb5lu-h6f5": ["11...Nf5 12.Bxf5", "Your bishop on d3 was looking at f5. The g-pawn has to take back, and that opens the g-file in front of Black's king: your rook swings to f3, on its way to g3 or h3."],
  "dragon-quiet-07-the-pawn-hits-your-knight_1bzl4jv-f6g4": ["8...Ng4 9.Qxg4", "Your queen looks at g4 all the way from d1, and the pawn on d7 stops the c8 bishop from guarding it. The knight is free: if 9...d5 opens that bishop's line, your queen just moves on."],
  "dragon-quiet-07-the-pawn-hits-your-knight_1bzl4jv-f6h5": ["8...Nh5 9.g4", "The g-pawn guards the knight at the edge against your queen, but not against a pawn. After 9.g4 it has no way out: your bishop covers f4, and your pawns cover g3 and f6. Black gets only the pawn on b2 for it."],
  "dragon-quiet-08-face-to-face_1gjvjrr-c6c5": ["13...c5 14.Bxf6", "The c-pawn was guarding d5, and the knight on f6 is the other guard. Take the knight first, and when the bishop takes back, your own takes on d5 with check and looks at the rook on a8 as well."],
  "dragon-quiet-08-face-to-face_1xuclvx-d7d6": ["9...d6 10.exd6", "Your e-pawn was all that stood between the two bishops. Now it leaves with a capture, and your bishop looks at g7 and the rook on h8 behind it, so Black has no time to take back."],
  "dragon-quiet-09-the-knight-on-b3_n8okt4-c6a5": ["12...Na5 13.Nxa5", "With the knight gone from c6, only your e-pawn stands between your bishop on f3 and the one on b7. Trade the knights, and that bishop has no guard: 14.e5 opens the diagonal and hits the knight on f6, and Black can't answer both."],
  "dragon-quiet-10-what-f4-leaves-behind_1y7wgty-e7e5": ["9...e5 10.Nxc6", "Your knight doesn't have to run from the centre, because it can take on its way out. After 10.Nxc6 bxc6 11.fxe5 you're a pawn up, and if the d-pawn takes back, 12.Bc5 chases the rook on f8."],
  "dragon-quiet-11-be3-first_1pkkz83-d8b6": ["6...Qb6 7.Nf5", "The queen stands opposite your bishop on e3, with only your knight in between. When it jumps to f5 it hits the bishop on g7 too, and if the queen saves herself on b2, you take on g7 with check."],
  "maroczy-01-less-room_1dx3762-f8e8": ["16...Rfe8 17.Nc7", "The rook guards e7, but your knight has another jump. From c7 it hits both rooks at once, and you win one of them for a knight."],
  "maroczy-02-who-goes-first_1tk65qk-f6g4": ["15...Ng4 16.Nd5", "The knight on f6 kept yours out of d5. Now it jumps in and hits e7, so a rook has to go back, and 17.b4 sends the queen home as well."],
  "maroczy-03-nothing-is-happening_1vdy5t2-d7e5": ["13...Ne5 14.f4", "On e5 your f-pawn can hit the knight, and it has no good way out. Taking on c4 costs a piece for a pawn, and after 14...Nd7 the bishops come off on g7 and 16.b5 catches the one on c6."],
  "maroczy-04-a-price-worth-paying_1hbpi1-a7a6": ["8...a6 9.Nd5", "The pawn on a7 was guarding b6. After 9.Nd5 d6 your bishop goes there and hits the queen, who has only d7, and then a check from your knight on c7 wins her or the rook in the corner."],
  "maroczy-05-the-knight-lands-on-d5_1c50562-e7e5": ["15...e5 16.dxe6", "You can take the pawn in passing, and then nothing guards the knight on f6, with your queen looking straight at it. Black's king has to come and help, and your pawn runs on to e7."],
  "maroczy-06-he-castles-long_1q3y92f-e8g8": ["11...O-O 12.Nxe7+", "The king was the only guard of the pawn on e7, and it has just walked away. Your knight takes it with check, goes back to d5, and attacks f6 again."],
  "maroczy-06-he-castles-long_1q3y92f-f6d5": ["11...Nxd5 12.Qxh8+", "The knight on f6 was the door between your queen and the rook on h8. Now it's open: she takes the rook with check, and the knight on d5 falls next."],
  "maroczy-07-the-f-pawn-moves_zfldb9-e8c8": ["12...O-O-O 13.Nb5", "From c8 the king doesn't reach a7, so only the queen guards that pawn. After 13.Nb5 your knight and your queen both look at it, and the knight threatens to take it with check."],
  "maroczy-08-an-early-visitor_iljuix-d8b6": ["11...Qb6 12.Nd5", "One jump hits three things: the queen, the knight on f6 and the pawn on e7. The check on f2 is a clever try: a fork gets the queen back, but then your knight gives check on c7 and takes the rook."],
  "maroczy-08-an-early-visitor_v9a597-f6d5": ["10...Nxd5 11.Qxh8+", "The knight was all that stood between your queen and the rook on h8. She goes through with check, so the knight on d5 can wait: you take that one as well."],
  "queen-d4-01-must-it-move_c11523-f6g4": ["6...Ng4 7.Qxg4", "Your queen stands on a4, and the fourth rank is empty all the way across. She takes the knight, and if the d-pawn opens the c8 bishop's line to her, she just walks away."],
  "queen-d4-02-what-did-she-stop-guarding_1vel7my-d6e4": ["10...Ne4 11.Nxc6", "Your queen is attacked, but your knight has something to take on the way. From c6 it hits Black's queen, so both of them go, your knight picks up f7 as well, and you stay two pawns up."],
  "queen-d4-03-only-centre-pawn_t158ui-d6c4": ["14...Nc4 15.Rxd8", "The fork is real, but that knight was the only thing between your rook on d2 and Black's queen. The rook takes her first, takes again on f8 with check, and in the end you have a knight for a pawn."],
  "queen-d4-04-is-e5-free_1al4drb-d8a5": ["6...Qa5+ 7.Bd2", "Black checks before taking on e5, so your bishop can step in and hit the queen, with the knight on f6 hanging too. After 7...Qb6 don't rush to take it: 8.Nc3 comes first, or she eats b2 and hits your rook."],
  "queen-d4-06-what-do-you-get_1acc6t5-d8c7": ["8...Qc7 9.Bf4", "The queen has stepped onto the line your bishop was waiting for: after 9.Bf4 only your knight on e5 stands between them, and any jump attacks her. She has to move again, and you've brought out a piece for nothing."],
  "queen-d4-07-three-threats-for-a-pawn_cy3jm7-c6e7": ["11...Nxe7 12.Bb5+", "The knight has left c6, and that opens the line from b5 to the king. The check gives your attacked queen time to run, and she runs to b7 with a second pawn."],
  "queen-d4-07-three-threats-for-a-pawn_cy3jm7-d8c8": ["11...Qc8 12.Qe3", "Black's queen guards the bishop on f5, but not e7. Yours steps out of the attack to e3, where she backs up the pawn that keeps Black's king in the middle, and 13.Bb5 comes next."],
  "alapin-04-nothing-is-hanging_1g8ljvq-d6e4": ["17...Ne4 18.Bxe4", "The pawn on d5 holds the knight on e4, and it holds your d-pawn back as well. Take the knight, and when that pawn takes back, 19.d5 breaks through and wins a pawn."],
  "alapin-09-it-isnt-running-away_ptreaq-a7a6": ["16...a6 17.Nxd5", "Three of your pieces look at d5, and Black left it to you to choose the moment. If the rooks go first, your knight takes a second time on e7, with check, and you're a pawn up."],
  "alapin-11-a-wall-that-isnt-locked_1kjk514-c6d4": ["9...Nd4 10.Nxd4", "The knight was guarding Black's extra pawn on e5. Trade on d4, and the pawn has to come with it: your queen picks it up there and looks at g7, so the f8 bishop can't move."],
  "alapin-11-a-wall-that-isnt-locked_1kjk514-e5e4": ["9...e4 10.dxc6", "Black answers one attack with another, but it's your move. Take the knight: the queens come off, your own knight steps out of the pawn's reach to e5, and you have a piece for two pawns."],
  "alapin-14-must-win-with-black_1x1ztve-c6c5": ["23...c5 24.Nxc5", "The break comes one move too early: your knight on d3 already looks at c5, with the rook and the d-pawn behind it. It takes the pawn and hits the queen on d7 too."],
  "anti-sicilians-attack-04-what-did-c3-cost_5jifk1-c8g4": ["5...Bg4 6.Bxf7+", "Nothing guards the bishop on g4; a knight on f6 would have. You give your bishop on f7, your knight comes to g5 with check, and your queen takes on g4: a pawn up, and Black's king can't castle any more."],
  "closed-and-flank-03-one-pawn-makes-the-difference_1g0s7ui-c6d4": ["8...Nxd4 9.Bxh6", "Only the bishop on g7 guards the knight on d4. When it takes back on h6, your queen lands on d4 and hits the rook on h8 and the pawn on a7 at once, with or without a check on e2 first."],
  "closed-and-flank-03-one-pawn-makes-the-difference_1gqfohr-h6f5": ["8...Nf5 9.Nxc6", "Black moved the wrong knight: the one on c6 has only the pawn on b7 to guard it. When that pawn takes back, your g2 bishop comes to c6 with check and goes on to take the rook on a8."],
  "closed-and-flank-05-which-break_islhke-f7f5": ["16...f5 17.Ng5", "The pawn drives your knight to the square it wants: from g5 it hits the bishop on e6, which guards d5. Once that bishop is gone, your queen and your g2 bishop both lean on the knight there."],
  "closed-and-flank-06-hole-on-d4_1j5760m-c6d4": ["12...Nd4 13.Nxd4", "It looks as if the bishop on g7 guards d4, but Black's own knight on f6 stands in its way. You take, the c-pawn takes back, and your bishop on e3 picks the pawn up."],
  "closed-and-flank-09-rook-b8-and-then_dlw7ue-e7e5": ["19...e5 20.f5", "The centre is shut now, so your f-pawn goes past instead of trading itself. The bishop on g7 is buried behind its own pawn on e5, and the room on the kingside is yours."],
  "closed-and-flank-12-take-e5-away_h5xdob-d7d5": ["6...d5 7.exd5", "Your knight on f3 is all that stands between your g2 bishop and d5. If the queen takes back there, the knight takes on e5 and opens the bishop's line to her, and you're a pawn up."],
  "closed-and-flank-12-take-e5-away_pcf1qg-g8h7": ["11...Kh7 12.f5", "The king move did nothing about f5, and now the bishop on e6 has no good square. If it goes back, 13.f6 forks the other bishop and the knight, and if Black tries 12...g5, you simply take it."],
  "gambits-and-odd-01-where-do-your-pieces-go_10d8bok-e7e6": ["7...e6 8.Nb5", "With the bishop on g7, only the e-pawn guarded d6, and it has just left. Your knight jumps to b5: either it gets to d6 with check, or Black puts a pawn there, and 9.Bf4 makes it three pieces against that pawn."],
  "gambits-and-odd-01-where-do-your-pieces-go_qtcs52-e7e6": ["6...e6 7.Nb5", "The e-pawn was the only guard of d6. You needn't even castle first: the knight goes to b5 and wants a check on d6, and if a pawn steps in the way, 8.Bf4 attacks it for the third time."],
  "gambits-and-odd-01-where-do-your-pieces-go_qtcs52-g8f6": ["6...Nf6 7.e5", "Black hasn't castled, so 7.e5 comes at the right moment. If the knight jumps to g4, you give your bishop on f7, check from g5, and your queen takes the knight: the piece is back, and Black's king can't castle any more."],
  "gambits-and-odd-02-white-pushes-e5_tcdnrr-e7e5": ["9...e5 10.Bg5", "The file is shut, but no black pawn can stop yours on d6 now. 10.Bg5 hits the queen and wins the time to take the knight on h6, the guard of f7, and then d5 is free for your queen."],
  "gambits-and-odd-03-two-pieces-on-f7_2ngdn8-f6e8": ["11...Ne8 12.Ng5+", "The knight has taken the square Black's king needs. 12.Ng5+ sends the king to g8, 13.Qd5+ gives the next check, and your knight eats its way through e6 and g7, with the knight on a5 hanging as well."],
  "gambits-and-odd-03-two-pieces-on-f7_k592ag-e7e6": ["8...e6 9.Nb5", "The pawn stops your attack on f7, but on e7 it was guarding d6. After 9.Nb5 your knight and your queen both look at the pawn there, and 10.Bf4 brings the third piece."],
  "gambits-and-odd-04-white-is-ready-for-e5_199fk2g-f6d7": ["9...Nd7 10.Bxf7+", "The knight on d7 shuts in its own bishop, so nothing guards e6 once the f-pawn is gone. You give your bishop on f7, check from g5, and then the knight goes to e6 and hits the queen and the bishop on g7 at once."],
  "gambits-and-odd-04-white-is-ready-for-e5_1mki7nq-f6d7": ["10...Nd7 11.Bxf7+", "The knight on f6 was guarding the bishop on g4. Now you can give your own on f7: your knight steps out of the pin with check, your queen takes on g4, and Black's king can't castle any more."],
  "gambits-and-odd-07-one-pawn-two-bishops_kg3f0t-c8f5": ["7...Bf5 8.Nxf5", "The bishop wants to guard the pawn on e4, but your knight on g3 looks at f5 too, and nothing of Black's covers that square. You win a whole bishop."],
  "gambits-and-odd-08-white-wants-your-king_15runaj-c6d4": ["12...Nxd4 13.Rxf6", "Don't move the attacked rook away, use it: it takes the knight that holds Black's kingside together. If the bishop takes back, yours does too and hits the queen, and the dark squares around the king have no guard left."],
  "gambits-and-odd-08-white-wants-your-king_frl5zr-c6b4": ["12...Nb4 13.Bg5", "From b4 the knight hits nothing but pawns, so you have time to attack. 13.Bg5 is the third piece aimed at f6, and when the trades there are over, you have a piece for two pawns and Black's king is alone."],
  "qgd-01-is-the-pin-real_1pkpdxr-h7h6": ["6...h6 7.Bxf6", "You don't have to go back to h4: take on f6, and when the queen takes back, she lets go of d5. Your c-pawn takes there, and if the e-pawn takes back, so does your knight, with a hit on the queen and on c7."],
  "qgd-04-two-pawns-side-by-side_azaup2-c8g4": ["11...Bg4 12.Bxf6", "Your queen looks at the bishop on g4 along the fourth rank, and only the knight on f6 guards it. So take that knight: if Black takes on f3, your bishop goes on to e7 and hits the queen, and you stay a piece up."],
  "qgd-12-white-builds-with-f3_cjrn16-f6g4": ["13...Ng4 14.Bxe7", "The knight jumps, but it takes nothing on the way. Trade the bishops, and when the queen takes back, 15.Qe1 keeps her out of h4, and your pawns on d4 and e4 stand as they did."],
  "qgd-12-white-builds-with-f3_ydsbd4-d7b6": ["12...Nb6 13.e5", "Black needed an answer to e5, and this isn't one. The pawn hits the knight on f6 and wins time, the bishops come off on e7, and then your f-pawn follows to f4."],
  "london-and-catalan-01-the-triangle_12ed0jn-e7e6": ["6...e6 7.Qxb7", "Black gave d5 a guard it didn't need, and left b7 with none. The queen takes the pawn, and now she hits the knight on c6 and the rook on a8."],
  "london-and-catalan-02-queens-face-to-face_1mu32l9-f5d3": ["9...Bd3 10.Bxd3", "No pawn can chase the bishop from d3, but your own bishop is still on f1 and takes it. The c-pawn has to take back, and on d3 it's alone among your pieces: castle long, bring a knight to e1, and you win it."],
  "london-and-catalan-04-white-has-castled_qfi2lz-h3h2": ["20...h2+ 21.Kh1", "The check looks dangerous, but the pawn shuts the h-file for Black's own rook. Leave it there: on h1 your king is safe behind it, and you have time for 22.c5 and your play on the queenside."],
  "london-and-catalan-04-white-has-castled_xa9291-a8c8": ["21...Rc8 22.c5", "The rook has gone to the wrong side of the board. 22.c5 shuts its file and gives your knight the square on d6, and then a rook on h1 offers to trade the only one left in Black's attack."],
  "london-and-catalan-04-white-has-castled_xa9291-e6e5": ["21...e5 22.Bg3", "Black opens the centre with a king that's still standing there. Your bishop drops back to g3 and covers your own king, and then the trades on d5 and e5 come when they suit you."],
  "london-and-catalan-06-same-question-other-answer_1qg2zaw-g6g5": ["12...g5 13.Nxg5", "When your knight leaves f3, your queen sees the knight on h5, and from there she looks at h7 together with the bishop on d3. Only the king guards that square, so if Black takes on h4 as well, it's mate."],
  "london-and-catalan-06-same-question-other-answer_ovukr7-g7g5": ["8...g5 9.Nxg5", "The pawn attacks your bishop, but it leaves the knight on h5 behind. You take on g5, and if the f-pawn takes back, your queen comes to h5 with check: a pawn won, and Black's king can't castle any more."],
  "london-and-catalan-08-take-push-or-wait_10d9lf4-f6d7": ["12...Nd7 13.Nxf7", "The knight on d7 stands in front of its own queen, the only guard of the bishop on d6. When your knight takes on f7, the line from your bishop on g3 opens, and after 13...Rxf7 it takes on d6 and you're a pawn up."],
  "london-and-catalan-08-take-push-or-wait_ypnfle-d8b6": ["9...Qb6 10.Bxd6", "On d8 the queen was the only guard of the bishop on d6. On b6 her own knight stands in the way, so you just take a whole bishop."],
  "london-and-catalan-11-one-idea-e4_1lrsx0t-c8a6": ["6...Ba6 7.Bxa6", "After the trade nothing guards the knight on a6. Your queen gives a check from a4 and hits that knight in the same move, so it falls."],
  "london-and-catalan-15-a-pawn-up-on-c4_o5ef5n-c8f5": ["11...Bf5 12.a3", "The bishop makes d3 safe for the knight on b4, but that answers only half of your threat. After 12.a3 Nd3 your knight goes from e5 to c6 and hits the queen, the rook and the bishop at once."],
  "london-and-catalan-16-a4-takes-b5-away_1od3hif-e7g5": ["13...Bg5 14.Qxg5", "Only the queen guards the bishop on g5, and your own bishop stands behind yours, so you can simply take it. 14...f6 then hits queen and knight, but she steps back to g4, your d-pawn takes back on e5, and you have your pawn back and the better centre."],
  "read-the-structure-07-his-lonely-d-pawn_2zsuqo-c8b7": ["13...Bb7 14.Nxf6+", "First the knight on f6 goes, the piece that guards h7. Then your rook takes on c6, and when the bishop takes back, 16.Qc2 threatens mate on h7 and hits that bishop too: two pieces for a rook."],
  "pawn-breaks-01-ready-or-not_1ox1qnp-e6e5": ["8...e5 9.dxe5", "The break is one guard short. Your pawn takes and forks the bishop and the knight, and when everything is traded on e5, your bishop on g3 takes last: you're a piece up."],
  "pawn-breaks-06-the-plan-can-wait_11e11tt-a7a6": ["10...a6 11.h5", "Black starts on the queenside when your attack is already there. 11.h5 is going to open the h-file, the bishops come off on g7, and then hardly anything guards Black's king."],
  "finding-plans-08-start-from-the-picture_1gin880-b7b5": ["11...b5 12.Nxc6", "With both your knights ready to jump, ...b5 comes too early. After the trade on c6, 13.Nd5 threatens a check on e7 that forks king and queen, and if she guards it, the knight goes on to c7 and hits her and the rook."],
  "tactics-you-play-02-where-the-lines-cross_11hvury-d8d5": ["16...Qd5 17.Qxd4", "The queen attacks the knight on c5 and the pawn on g2, but on d4 yours guards the knight, wins a pawn and offers a trade. If she takes on g2, you castle long, and she's far from home while all your pieces are in play."],
  "tactics-you-play-03-who-guards-that-square_19pesku-d8d7": ["15...Qd7 16.f4", "The queen stands on the only square where the bishop on e6 could go back to. 16.f4 chases the knight, so Black has no time to take on h3, and then 17.f5 catches the bishop in the middle of the board."],
  "tactics-you-play-04-one-step-from-two-pieces_10h6amr-d5d4": ["11...d4 12.Be4", "The pawn attacks two pieces, but it has left d5 and opened a line for you. From e4 your bishop hits the pawn on c6 and the rook behind it, two threats for two, and then your queen picks up the pawn on d4."],
  "tactics-you-play-05-too-many-jobs_j88f3s-a7a6": ["10...a6 11.a3", "Black gets ready for ...b5, but 11.a3 hits the knight on b4 first, and it has no good square. After 11...b5 12.axb4 bxc4 your own knight goes to a5, and you're still a pawn up."],
  "tactics-you-play-06-whats-on-the-c-file_hbou8e-d6d5": ["16...d5 17.exd5", "Black opens the centre against your king, but you have time for everything. When the bishop takes back, 18.h6 sends the other one to the corner, and then you castle, a pawn up."],
  "tactics-you-play-06-whats-on-the-c-file_kg5jws-c8c3": ["20...Rxc3 21.Rxa5", "The b-pawn seems to guard the knight on a5, but it can't take back: your rook on b1 would take on b8 with check. So you win the knight for a pawn."],
  "tactics-you-play-06-whats-on-the-c-file_vjlq9l-d8a5": ["14...Qa5 15.h6", "The queen pins your knight on c3, but the c-file is shut, so nothing else gets at it. 15.h6 sends the bishop to the corner, you castle, and a knight on d5 will send her home again."],
  "tactics-against-you-01-before-you-take_1ryo0jw-c7c8": ["12...Qc8 13.Nb6", "The queen has left c7, and now nobody covers b6. Your knight jumps there and hits her and the rook on a8 together."],
  "tactics-against-you-01-before-you-take_do2oj1-d6e5": ["13...Bxe5 14.Qb5+", "From b5 your queen gives a check and looks along the rank at the bishop on e5. Black has to answer the check first, and then the bishop falls: your own on g3 looks at it too, so one guard isn't enough."],
  "tactics-against-you-02-open-line-loose-piece_1t957l-c6b4": ["9...Nb4 10.Qa4+", "Nobody guards the knight on b4. From a4 your queen gives a check along one line and hits the knight along another, and one move can't answer both."],
  "tactics-against-you-03-e5-hits-f6_1t9oyhh-d7d5": ["9...d5 10.e5", "Your pawn doesn't stay to be taken: it goes past to e5 and hits the pinned knight. If Black takes your bishop, you take the knight, and your pawn on f6 drives the g7 bishop home and keeps Black's king in the middle."],
  "tactics-against-you-03-e5-hits-f6_1t9oyhh-e8g8": ["9...O-O 10.e5", "The knight on f6 is pinned to the queen, so it can't run when your pawn comes to e5. 10...d5 hits your bishop, but you take the knight and attack a bishop yourself, and you stay a piece up."],
  "tactics-against-you-04-knight-to-d5_2btuh8-a5d2": ["13...Qxd2 14.Nxe7+", "Before you take the queen, your knight has a check on e7, and after 15.Bxd2 it leaves with the bishop on c8. Your pawn on f3 guards e4, so Black gets nothing back, and you're a pawn up."],
  "tactics-against-you-04-knight-to-d5_c8u2oe-b7b6": ["11...b6 12.Nxc6", "The b-pawn has moved, so only the queen can take back on c6. Then your bishop comes to f3 behind the e-pawn, and when that pawn goes to e5, it opens the line to her and hits the knight on f6 as well."],
  "tactics-against-you-05-queen-runs-out_vvife0-c6b4": ["14...Nb4 15.Nd5", "When your knight leaves c3, your queen looks along the line to a5, and the knight on b4 is stuck in front of its own queen, who has no guard. The jump to d5 hits e7 and f6 too, and Black can't hold it all."],
  "tactics-against-you-06-bishop-sees-f7_1v246ng-c6e5": ["13...Ne5 14.Nxe5", "Your knight on f3 was the only thing in your rook's way, and now it trades itself on e5. The rook takes on f7, the king can't take back because your bishop on c4 guards it, and the other rook comes to f1 next."],
  "tactics-against-you-06-bishop-sees-f7_1v246ng-e7e5": ["13...e5 14.Ng5", "The e-pawn can't go to e6 any more, so no pawn will shut the line from your bishop to f7. 14.Ng5 makes it three against that pawn, bishop, knight and rook, and a trade on d4 doesn't change that."],
  "tactics-against-you-06-bishop-sees-f7_1ylq7td-c8g4": ["6...Bg4 7.Bxf7+", "Nothing guards the bishop on g4, so your knight isn't really pinned. You give your bishop on f7, the knight goes to g5 with check, and your queen takes on g4: a pawn up, and Black's king can't castle any more."],
  "tactics-against-you-06-bishop-sees-f7_755j73-f7e6": ["9...Ke6 10.Ng5+", "The king walks out to win a pawn, and your pieces come into play one after the other, each with check: a knight, the other knight, the bishop. The king never gets home, and your queen gives mate on c5."],
  "tactics-against-you-07-one-line_yn6oue-a7a6": ["11...a6 12.Nf5", "The pawn attacks one knight, but the other one jumps to f5: your bishop hits the queen, and a move later the knight takes the bishop on g7. The other captures even out, and Black's king has lost its best guard."],
};
