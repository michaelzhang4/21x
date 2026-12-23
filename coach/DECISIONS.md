# Decisions (kept by the manager; read before writing)

## Who uses which model game

A chapter may use a game listed under its name as a lesson or a practice position. `model-games`
treats whole games; if a game is listed there, other chapters leave it alone.

| Game | Chapter |
|---|---|
| Geller - Larsen 1967 | `model-games` |
| Abdusattorov - Carlsen 2026 | `dragon-attack` (lesson 10, not written yet) |
| Cramling - Petursson 1984 | `maroczy` |
| Andersson - Larsen 1985 | `maroczy` (the ending may be used by `endgames-from-your-openings`) |
| Razuvaev - Honfi 1976, Petrakov - Mololkin 1994, Dokhoian - Glek 1994, Trifunovic - Stoltz 1946 | `maroczy` |
| Gukesh - Sindarov, 2026 title match, game 6 | `queen-d4` |
| Vykouk - Straka, Ceres - Bogdan, Dvoirys - Manik, Pridorozhni - Zvjaginsev, Murzin - Galchenko, Hebden - Anand 2014, Kveinys - Malakhov, Glek - Reinderman, Nanu - Navara, Acs - Almasi, De Dovitiis - Delgado, Karjakin - Carlsen 2019, Lugovskoy - Fedoseev, Movsesian - Gashimov 2010 | `alapin` |
| Almiron - Fier, Visakh - Ganguly, Shimanov - Jumabayev, Tari - Firouzja, Goganov - Dubov, Grischuk - Le Quang Liem | `london-and-catalan` |
| Dzagnidze - Hou Yifan 2019, Jones - Gunnarsson 2015, Hjartarson - Landa 2015, Jirovsky - Navara 2024, Petrosian - Fischer 1970, Filguth - Mestel 1980, Dominguez - Wojtaszek 2016, Bisguier - Karpov 1972, Niemann - Carlsen 2022, Harika - A. Muzychuk 2012, Pantev - Petkov 2012, Flak - Cyborowski 2021, Yudasin - Gelfand 1991, McShane - Volokitin 2006, McShane - Zhang 2005, Smyslov - Botvinnik 1954, Stefanova - Hou Yifan 2015, Danielian - Hou Yifan 2011, Beshukov - Filippov 1997, Paravyan - Sethuraman 2019, Amin - Vachier-Lagrave 2019, Kozul - Dominguez 2016 | `closed-and-flank` |

## Choices about the repertoire

- `maroczy`: teach the repertoire's 8...Bxd4 as the main road and 8...Nf6 as a real alternative (they're
  equal on the board); let the practical results at 1800-2500 decide how strongly to recommend each.
- `dragon-quiet`, 6.Nb3: teach ...Nf6 and ...O-O first, then choose (...Bb7 against f4, ...Be6 against Re1), as long as
  `ask try` shows it gives up no more than 2 points against the repertoire's early ...Be6 and ...Rc8. Say in the
  lesson that the opening trainer's memorised line does it the other way round, and why both work.
- `gambits-and-odd`, 1.b3 e5 2.Bb2 and so on: 4...e4 (repertoire) and 4...Bd6 get equal billing.
- `closed-and-flank`: after 1.c4 c5 2.Nc3 g6 3.g3 Bg7 4.Bg2 Nc6 5.Nf3, teach ...d6 with ...Bf5, ...Qd7 and ...Bh3 as a full
  plan next to 5...Rb8; after 5...Rb8 6.O-O teach ...d6 or ...a6, because 6...Nh6 at once runs into 7.d4 cxd4 8.Nxd4. The other
  four changes in that chapter's section 12 are approved too.
- In general: where a repertoire move and a more natural human move are level (within 2 points), teach the one
  that's easier to understand and play, and name the other. The player is told about every such case.

## Who covers what, where chapters touch

- 4.Qxd4 Nf6 5.e5 Nc6 ... 7.Bc4 Nb6 8.Bxf7+: `tactics-against-you` (as a White trick to see coming). `queen-d4` may
  mention it in a sentence.
- 8.Bxf7+ in the Alapin: stays in `alapin` (the ...Bg4 / Bxf7+ / Ng5+ trap runs through four of its lessons).
  `tactics-against-you` may use the pattern in other positions and refer to it.
- Blackmar-Diemer (1.d4 d5 2.e4, or 2.Nc3 and 3.e4): `gambits-and-odd`. Jobava (2.Nc3 with Bf4): `london-and-catalan`.
- 5.Be3 Nf6 6.f3 (no Nc3 yet): `dragon-quiet`. 7.Qd2 with Nc3 and Be3: `dragon-attack`.
- The rook ending with four pawns against three on one side: `endgames-from-your-openings`.
