<p align="center"><img src="logo.png" width="160" alt="Deities Chess logo"></p>

# Deities Chess

Chess with the powers of the gods. Each player drafts two deities, each with a special power, and unlocks a third when their king reaches the far rank.

**Version 1.2** · Made by Nathan Borkovec and Marvin Schunke

## Play

Play in your browser at **https://deities-chess.github.io/Deities-chess/** (once GitHub Pages is switched on), or download `index.html` and open it in any modern browser (Chrome, Edge, Firefox or Safari). Everything is in that one file; no installation is needed.

- **Play on this device:** two players, one screen.
- **Play online:** host a game and send the 6-character code to a friend (needs an internet connection; both players need the same version. If a direct connection between your networks is not possible, the game switches to a relay automatically).
- **Challenge the Ultimate Deity:** play the computer at 500 to 3500 Elo.
- **Tutorial and puzzles:** one lesson per deity, 10 puzzles that can only be solved with a deity power, and random puzzles for all six deities that get harder as you solve them (levels 1 to 12).

## The six deities

| Deity | Piece | Power |
|---|---|---|
| The Assassin | Rook | Once: pass through one piece and carry on, or capture the first enemy behind it. |
| The Horse Smith | Knight | Wakes when one of your knights is captured. The other knight's captures also remove a second enemy piece it attacks. Recharges once. |
| The Martyr | Bishop | A bishop that captures is armed: the first non-king piece that captures it is removed too. A quiet move by the armed bishop disarms it until it captures again. |
| The Royal Escort | King and rook | Once: the king rides with a friendly rook and lands behind it or in front of it. Can escape check. |
| Cupid | Queen | Once: convert the first enemy pawn in any of the queen's lines. |
| The Joker | Secret pawn | Three uses: strike an enemy piece beside it, or step diagonally forward. |

Full rules are in the game under **How to play**.

## Features

Draft or Chaos mode, chess clock, premove, game review with deity-aware analysis, past games, seven themes, sound effects and animations.

## License

Copyright (C) 2026 Nathan Borkovec. Released under the GNU General Public License v3.0 or later; see [LICENSE](LICENSE).

The computer opponent uses [Stockfish.js 10](https://github.com/nmrugg/stockfish.js) (GPL v3), and online play uses [PeerJS](https://peerjs.com) (MIT). Both are bundled unmodified in `index.html`.
