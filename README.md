<p align="center"><img src="assets/img/logo.png" width="160" alt="Deities Chess logo"></p>

# Deities Chess

Chess with the powers of the gods. Each player drafts two deities, each with a special power, and unlocks a third when their king reaches the far rank.

**Version 2.1.1** · Made by Nathan Borkovec and Marvin Schunke

## Play

Play in your browser at **https://deities-chess.github.io/Deities-chess/** (once GitHub Pages is switched on), or download the whole folder and open `index.html` in any modern browser (Chrome, Edge, Firefox or Safari). No installation is needed.

- **Play on this device:** two players, one screen.
- **Play online:** host a game and send the 6-character code to a friend (needs an internet connection; both players need the same version. If a direct connection between your networks is not possible, the game switches to a relay automatically).
- **Share a game:** send a friend a game (from the friend list or as a link) and play it by turns, without a clock, as many games at once as you like. Both players need an account.
- **Challenge Reficul:** play the computer at 500 to 3500 Elo.
- **Challenge the Jester:** a trickster computer opponent who always plays Jester's Trap.
- **Daily puzzle:** one puzzle a day, the same for everyone, that only a deity power can solve, with a streak. Mate in one on Monday and Tuesday, mate in two from Wednesday, harder each day, and on Sunday White has two deities and needs both.
- **Tutorial and puzzles:** one lesson per deity, 16 puzzles that can only be solved with a deity power, and random puzzles for all eight deities that get harder as you solve them (levels 1 to 12).

## The eight deities

| Deity | Piece | Power |
|---|---|---|
| The Assassin | Rook | Once: pass through one piece and carry on, or capture the first enemy behind it. |
| The Horse Smith | Knight | Wakes when one of your knights is captured. The other knight's captures also remove a second enemy piece it attacks. Recharges once. |
| The Martyr | Bishop | A bishop that captures is armed: the first non-king piece that captures it is removed too. A quiet move by the armed bishop disarms it until it captures again. |
| The Royal Escort | King and rook | Once: the king rides with a friendly rook and lands behind it or in front of it. Can escape check. |
| Cupid | Queen | Once: convert the first enemy pawn in any of the queen's lines. |
| The Jester | Secret pawn | Three uses: strike an enemy piece beside it, or step diagonally forward. |
| The Minstrel | Chosen pawn | Once: an enemy piece next to him, even the king, sleeps for its next three moves. Unlocked by finishing chapter one. |
| Reficul | Last lost piece | Once: the last piece you lost returns to its starting square as a shadow and fades after your third move. Unlocked by reading Reficul's side. |

## Game modes

Start them from the menu or the draft screen. Ghost Escort can be added to any game.

- **Jester's Trap:** no draft: both players have only the Jester (and no third deity). When the Jester is taken, it slips straight into another of its owner's pawns, hidden again.
- **Ghost Escort:** not a deity, but on for both players. Once one of your rooks has fallen, three times a game your king may glide to any empty square (not onto the far rank).

Full rules are in the game under **How to play**.

## Features

Draft or Chaos mode with flippable deity cards (explanations can be turned off), drag-and-drop or click to move, chess clock, premove, game review with deity-aware analysis by Princess Valerie, an opponent called Reficul who comments on your moves, a royal leaderboard, a soundtrack (six menu songs and three calm songs for games that take turns, dark music for the story, and boss fight music for the campaign), sound effects and animations, including Valerie's Sacrifice when a knight is given up to wake the Horse Smith. Sixteen themes: seven story themes (one of them, The Pact, is unlocked by reading the campaign's prologue), eight cinematic deity themes and a secret one, all with animated backgrounds. 68 achievements (the six deities, the story, the Boss Rush, great games, the royal court) earn titles that players can carry on the leaderboard and the friend list; the Hall of Titles shows them as medals, with progress.

The lobby has four tabs. Story is the way into the campaign, in front of a scene that changes as you finish chapters. Play has every other way to play, in front of your theme. Then come Learn & Puzzles and the leaderboard. The campaign is a map of Princess Valerie's road, with eight chapters: an animated storybook and a battle in each, from the Assassin to Reficul. Once it is finished, a ninth place appears on the map: a bonus story, Reficul's side. In these battles the boss stands behind the board and answers what happens on it.

## Files

Each screen is its own page. All pages share the same styles and scripts; each page also has a small script of its own.

| Page | What it is |
|---|---|
| `index.html` | The lobby: Story, Play (locally, online or bosses), Learn & Puzzles and the leaderboard, side by side |
| `play.html` | The board: a game on one screen, against Reficul, or a lesson or puzzle |
| `online.html` | Play online: host or join, then the game |
| `shared-game.html` | Shared games: the list and a new game, or with `?game=CODE` one game on the board |
| `ultimate-deity.html` | Settings for a game against the computer |
| `campaign.html` | The campaign: the map, and chapters one and two as a storybook |
| `tutorial.html`, `puzzles.html` | Learn: lessons, puzzles and random puzzles |
| `login.html`, `account.html` | Log in or create an account; your profile, username and favourite deity |
| `friends.html` | Friend list: requests, who is online, and invitations to a game |
| `achievements.html` | The Hall of Titles: every achievement, progress, and the title you carry |
| `leaderboard.html` | Ratings of all players with a rated game |
| `past-games.html` | Finished games on this device, with game review |
| `boss-rush.html` | The Boss Rush: all eight bosses of the story in one run |
| `how-to-play.html` | The deity powers and table rules |

| Folder | What is in it |
|---|---|
| `css/` | Styles: colours and themes (`base.css`), board, draft, dialogs, layout, deity themes, animations, links that look like buttons (`pages.css`), and the ornate look of every button (`buttons.css`, loaded last; its pictures come from `tools/buttons/ornaments.py`) |
| `js/` | The game, shared by every page: rules and engine, moves and clock, online play, accounts, Reficul, lessons and puzzles, the daily puzzle (`daily.js`; its 52 weeks of puzzles in `daily-puzzles.js` are made and proved by `tools/daily/make.js`), drawing, themes (`themes.js` has the background engine, the near layer that follows the mouse and the moments of light over the deity themes, `classic-themes.js` The Pact and The Forest of Love, `story-landscapes.js` the other story landscapes, `deity-landscapes.js` the landscapes of the deity themes and Ascended). `animations.js` decides what is shown after a move, `fx-stage.js` is the canvas over the board that exists only while something is animated, and `fx-scenes.js` holds the scenes of the moves and abilities. `valerie.js` is Princess Valerie and Reficul's comments, `music.js` plays the soundtrack from `assets/audio/` and picks the piece that fits the screen. `lobby.js` is the sliding lobby, the leaderboard and the prologue, `menu-scene.js` draws the scene behind Story, `news.js` holds the patch notes in the corner of the menu (add each new version there), `achievements.js` the achievements and titles. `friends.js` is the friend list and game invitations, `shared.js` the games that are sent to a friend and played by turns. `campaign.js` keeps the campaign's progress and its battles, `boss-stage.js` puts the boss behind the board; `campaign-art.js`, `campaign-scenes.js`, and `campaign-scenes-2.js` draw its pictures, `campaign-map.js` shows the map (the picture itself is made by `tools/map-art/`) and `campaign-travel.js` the journey to the next chapter (`campaign-heaven.js` and `campaign-scenes-5.js` those of the bonus story), and the story text is in `campaign-story.js`. `main.js` starts each page |
| `js/pages/` | One small script for each page |
| `js/vendor/` | PeerJS and Stockfish.js |
| `assets/audio/` | The soundtrack: `menu.mp3` ("The Pact"), `market.mp3`, `road.mp3` and `forest.mp3` for the menu, `underworld.mp3` and `whispers.mp3` for the menu and dark scenes, `boss.mp3`, `jester.mp3`, `mirror.mp3` and `reficul.mp3` for battles, `misty-morning.mp3`, `candle.mp3` and `stone.mp3` for other games |
| `tools/daily/` | Makes the year of daily puzzles and proves each of them with the game's own rules |
| `tools/fx-art/` | The scripts that draw the pictures in `assets/img/fx/` from the props of the story and the deity landscapes |
| `tools/soundtrack/` | The notes of all songs but "Misty Morning", and the script that records them with sampled instruments |
| `assets/img/` | Logo, browser icons and the Reficul emblem |
| `supabase/` | Database setup for accounts and ratings (`setup.sql` for a new database, `update-1.2.sql`, `update-1.6.sql`, `update-friends.sql` and then `update-shared-games.sql` to update one) |

The game in progress on one screen or against Reficul is kept in the browser (`localStorage`), so you can leave the board and continue it from the menu.

## License

Copyright (C) 2026 Nathan Borkovec. Released under the GNU General Public License v3.0 or later; see [LICENSE](LICENSE).

The computer opponent uses [Stockfish.js 10](https://github.com/nmrugg/stockfish.js) (GPL v3), and online play uses [PeerJS](https://peerjs.com) (MIT). All music but "Misty Morning" was recorded with the MuseScore General sound library (MIT). PeerJS and Stockfish.js are included in `js/vendor/`: PeerJS unmodified, and Stockfish.js with its original code wrapped in one function so that it can also start from a downloaded copy.
