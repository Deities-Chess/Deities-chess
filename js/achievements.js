// Deities Chess · Achievements and titles
//
// Each achievement earns a title. A player picks one of their titles in the Hall of Titles (achievements.html); it is shown in
// the header, on the friend list and on the leaderboard. Achievements are worked out from what this device remembers (past
// games, puzzles, lessons, the campaign, the Boss Rush) and from the account's rated record and friends.
// Once earned, a title stays (dc-ach), even when the game it came from has left the past games.
// The chosen title is kept on this device (dc-title) and, for an account, in profiles.title
// (supabase/update-1.6.sql, which allows 2 to 16 small letters for a key). Without that update the title still works on this device.

// g: the group in the hall   n: the title   d: how to earn it   i: its sign (MEDALS, or a deity)   r: 1 bronze, 2 silver, 3 gold,
// 4 divine   v(x): how far the player is, x comes from achFacts   of: how far they have to get (1 if left out)
// dei: the deity whose colour it has   ch: the chapter it belongs to, its name is a secret until the story gets there
// acc: belongs to the account, not to the device
const ACH_GROUPS = {
  road: ["First steps", "Lessons, puzzles and the first battles."],
  great: ["Great games", "Against the computer or online. A game with a move taken back does not count here."],
  deity: ["The six deities of the story", "Each deity has three titles to give: one for puzzles, one for loyalty, one for a masterstroke."],
  story: ["Princess Valerie's road", "One title waits in every chapter of the campaign."],
  rush: ["The Boss Rush", "All eight bosses in one run. It opens once the story is finished."],
  foes: ["Reficul and the Jester", "Beat them from the Play menu, at the strength you choose."],
  court: ["The royal court", "Rated games and friends. These need an account."],
  crown: ["The highest honours", "For those who want them all."],
};
const won5 = (d) => (x) => x.st.dei[d] | 0;
const feat = (k) => (x) => x.st.f[k] | 0;
const level = (d, n) => ({ v: (x) => (x.lv[d] || 1), of: n });
const TITLES = {
  pawn: { g: "road", r: 1, n: "Pawn of the Realm", d: "Make an account or play your first game.", i: "pawn", v: (x) => x.games.length || x.st.games || (x.p ? 1 : 0) },
  victor: { g: "road", r: 1, n: "Victor", d: "Win a game against the computer or online.", i: "swords", v: (x) => x.old.victor },
  scholar: { g: "road", r: 1, n: "Scholar", d: "Finish every tutorial lesson.", i: "scroll", v: (x) => x.lessons, of: () => TUT.filter((l) => deityOpen(l.d)).length },
  puzzler: { g: "road", r: 1, n: "Puzzler", d: "Solve 5 puzzles.", i: "star", v: (x) => x.solved, of: 5 },
  sage: { g: "road", r: 2, n: "Sage of the Board", d: "Solve every puzzle.", i: "moon", v: (x) => x.solved, of: () => PUZ.filter((l) => deityOpen(l.d)).length },
  trickster: { g: "road", r: 1, n: "Trickster", d: "Win a game of Jester's Trap.", i: "dice", v: (x) => x.old.trickster },
  phantom: { g: "road", r: 1, n: "Phantom King", d: "Glide your king with Ghost Escort.", i: "ghost", v: (x) => x.old.phantom },
  chaos: { g: "road", r: 1, n: "Lord of Chaos", d: "Win a game in Chaos mode.", i: "swirl", v: (x) => x.old.chaos },
  veteran: { g: "road", r: 2, n: "Veteran", d: "Finish 50 games.", i: "flag", v: (x) => x.st.games, of: 50 },

  warlord: { g: "great", r: 2, n: "Warlord", d: "Win 25 games.", i: "banner", v: (x) => x.st.wins, of: 25 },
  unbroken: { g: "great", r: 2, n: "The Unbroken", d: "Win 5 games in a row.", i: "chain", v: (x) => x.st.top, of: 5 },
  lightning: { g: "great", r: 2, n: "Swift as Lightning", d: "Checkmate within 20 moves.", i: "bolt", v: feat("fast") },
  kingmaker: { g: "great", r: 1, n: "Queenmaker", d: "Win a game in which one of your pawns became a queen.", i: "queen", v: feat("promo") },
  favoured: { g: "great", r: 2, n: "Favoured by the Gods", d: "Claim a third deity and win the game.", i: "three", v: feat("third") },
  mortal: { g: "great", r: 3, n: "Only Mortal", d: "Checkmate without using any deity power.", i: "hand", v: feat("pure") },
  underdog: { g: "great", r: 3, n: "Against All Odds", d: "Checkmate with less material than your opponent.", i: "feather", v: feat("odds") },

  shadow: { g: "deity", r: 1, n: "Shadow Blade", d: "Reach level 5 in Assassin random puzzles.", i: "assassin", dei: "assassin", ...level("assassin", 5) },
  nightfall: { g: "deity", r: 2, n: "Child of the Night", d: "Win 5 games with the Assassin.", i: "hood", dei: "assassin", v: won5("assassin"), of: 5 },
  silent: { g: "deity", r: 3, n: "The Last Thing They Saw", d: "Checkmate with the Assassin's own move.", i: "eye", dei: "assassin", v: feat("assassin") },
  smith: { g: "deity", r: 1, n: "Master Smith", d: "Reach level 5 in Horse Smith random puzzles.", i: "horse", dei: "horse", ...level("horse", 5) },
  rider: { g: "deity", r: 2, n: "Rider of the Embers", d: "Win 5 games with the Horse Smith.", i: "knight", dei: "horse", v: won5("horse"), of: 5 },
  hammer: { g: "deity", r: 3, n: "Hammer and Anvil", d: "Take a queen with the Horse Smith's double strike.", i: "hammer", dei: "horse", v: feat("horse") },
  saint: { g: "deity", r: 1, n: "Saint", d: "Reach level 5 in Martyr random puzzles.", i: "martyr", dei: "martyr", ...level("martyr", 5) },
  candle: { g: "deity", r: 2, n: "Keeper of the Candle", d: "Win 5 games with the Martyr.", i: "candle", dei: "martyr", v: won5("martyr"), of: 5 },
  sacrifice: { g: "deity", r: 3, n: "A Life for a Life", d: "Let an armed Martyr take the enemy queen down.", i: "halo", dei: "martyr", v: feat("martyr") },
  guard: { g: "deity", r: 1, n: "Royal Guard", d: "Reach level 5 in Royal Escort random puzzles.", i: "escort", dei: "escort", ...level("escort", 5) },
  shieldbearer: { g: "deity", r: 2, n: "Shield of the Crown", d: "Win 5 games with the Royal Escort.", i: "tower", dei: "escort", v: won5("escort"), of: 5 },
  escape: { g: "deity", r: 3, n: "The King's Way", d: "Ride out of check with the Royal Escort.", i: "road", dei: "escort", v: feat("escort") },
  heart: { g: "deity", r: 1, n: "Heartbreaker", d: "Reach level 5 in Cupid random puzzles.", i: "cupid", dei: "cupid", ...level("cupid", 5) },
  beloved: { g: "deity", r: 2, n: "Cupid's Favourite", d: "Win 5 games with Cupid.", i: "bow", dei: "cupid", v: won5("cupid"), of: 5 },
  devotion: { g: "deity", r: 3, n: "Blind Devotion", d: "Let a seduced pawn leap in to shield your queen.", i: "heart", dei: "cupid", v: feat("cupid") },
  fool: { g: "deity", r: 1, n: "Court Jester", d: "Reach level 5 in Jester random puzzles.", i: "joker", dei: "joker", ...level("joker", 5) },
  laughter: { g: "deity", r: 2, n: "The Last Laugh", d: "Win 5 games with the Jester.", i: "mask", dei: "joker", v: won5("joker"), of: 5 },
  encore: { g: "deity", r: 3, n: "Three Curtain Calls", d: "Use all three of the Jester's tricks in a game you win.", i: "cards", dei: "joker", v: feat("joker") },
  pantheon: { g: "deity", r: 3, n: "Voice of the Gods", d: "Win with each of the six deities of the story in your team.", i: "six", v: (x) => SIX.filter((d) => x.st.dei[d]).length, of: 6 },
  oracle: { g: "deity", r: 3, n: "The Oracle", d: "Reach the highest level in any deity's random puzzles.", i: "orb", v: (x) => Math.max(...KEYS.map((d) => x.lv[d] || 1)), of: () => GMAX },

  pact: { g: "story", r: 1, n: "Keeper of the Pact", d: "Read the prologue of the campaign.", i: "book", v: (x) => x.pact },
  avenger: { g: "story", r: 1, n: "Crown's Avenger", d: "Defeat the Assassin in chapter one of the campaign.", i: "crown", ch: 1 },
  whisperer: { g: "story", r: 1, n: "Horse Whisperer", d: "Defeat the Horse Smith in chapter two.", i: "knight", ch: 2 },
  borderkeeper: { g: "story", r: 1, n: "Keeper of the Border", d: "Defeat the Royal Escort in chapter three.", i: "bridge", ch: 3 },
  candlelight: { g: "story", r: 2, n: "Light in the Dark", d: "Defeat the Martyr in chapter four.", i: "candle", ch: 4 },
  willing: { g: "story", r: 2, n: "The Will to Love", d: "Defeat Cupid in chapter five.", i: "heart", ch: 5 },
  unmasked: { g: "story", r: 2, n: "Breaker of Masks", d: "Tear off the last mask in chapter six.", i: "mask", ch: 6 },
  mirrored: { g: "story", r: 2, n: "True Reflection", d: "Defeat the reflection in chapter seven.", i: "mirror", ch: 7 },
  redeemer: { g: "story", r: 3, n: "Saviour of the King", d: "Defeat Reficul in chapter eight.", i: "sun", ch: 8 },
  fallen: { g: "story", r: 3, n: "The Broken Halo", d: "Win the battle of the bonus story.", i: "broken", ch: 9 },
  justice: { g: "story", r: 3, n: "Swift Justice", d: "Checkmate a boss of the story within 25 moves. The Boss Rush counts too.", i: "scales", v: feat("boss") },

  challenger: { g: "rush", r: 2, n: "The Challenger", d: "Beat 3 bosses in one Boss Rush.", i: "swords", v: (x) => x.rush.best | 0, of: 3 },
  bossbane: { g: "rush", r: 2, n: "Bane of Bosses", d: "Beat 6 bosses in one Boss Rush.", i: "skull", v: (x) => x.rush.best | 0, of: 6 },
  conqueror: { g: "rush", r: 3, n: "Conqueror of the Eight", d: "Beat all eight bosses in one Boss Rush.", i: "trophy", v: (x) => x.rush.best | 0, of: 8 },
  tempest: { g: "rush", r: 4, n: "The Tempest", d: "Finish a whole Boss Rush within 240 moves.", i: "hourglass", v: (x) => (x.rush.clears && x.rush.fast <= 240 ? 1 : 0) },
  eternal: { g: "rush", r: 4, n: "The Eternal", d: "Finish the whole Boss Rush three times.", i: "endless", v: (x) => x.rush.clears | 0, of: 3 },

  defiant: { g: "foes", r: 1, n: "The Defiant", d: "Beat Reficul at any strength.", i: "fist", v: (x) => x.old.defiant },
  deicide: { g: "foes", r: 2, n: "Deicide", d: "Beat Reficul at 1500 Elo or more.", i: "sun", v: (x) => x.old.deicide },
  godslayer: { g: "foes", r: 3, n: "Godslayer", d: "Beat Reficul at 2500 Elo or more.", i: "bolt", v: (x) => x.old.godslayer },
  ascendant: { g: "foes", r: 4, n: "Above the Gods", d: "Beat Reficul at 3500 Elo.", i: "wings", v: (x) => x.old.ascendant },
  jbane: { g: "foes", r: 2, n: "Jester's Bane", d: "Beat the Jester at 1500 Elo or more.", i: "mask", v: (x) => x.old.jbane },
  joke: { g: "foes", r: 3, n: "Not Laughing Now", d: "Beat the Jester at 2500 Elo or more.", i: "cards", v: (x) => x.old.joke },

  companion: { g: "court", r: 1, n: "Good Company", d: "Have a friend on your friend list.", i: "people", acc: 1, v: (x) => x.friends },
  fellowship: { g: "court", r: 2, n: "The Round Table", d: "Have 5 friends on your friend list.", i: "table", acc: 1, v: (x) => x.friends, of: 5 },
  champion: { g: "court", r: 2, n: "Champion", d: "Win 5 rated games.", i: "trophy", acc: 1, v: (x) => (x.p ? x.p.wins : 0), of: 5 },
  gladiator: { g: "court", r: 3, n: "Gladiator", d: "Win 25 rated games.", i: "helmet", acc: 1, v: (x) => (x.p ? x.p.wins : 0), of: 25 },
  knight: { g: "court", r: 1, n: "Knight of the Realm", d: "Reach a rating of 1000.", i: "knight", acc: 1, v: (x) => (x.p ? x.p.rating : 0), of: 1000 },
  lord: { g: "court", r: 2, n: "Lord of the Realm", d: "Reach a rating of 1300.", i: "queen", acc: 1, v: (x) => (x.p ? x.p.rating : 0), of: 1300 },
  regent: { g: "court", r: 4, n: "Regent of the Realm", d: "Reach a rating of 1600.", i: "throne", acc: 1, v: (x) => (x.p ? x.p.rating : 0), of: 1600 },

  collector: { g: "crown", r: 2, n: "Bearer of Many Names", d: "Earn 20 titles.", i: "star", v: (x) => x.n, of: 20 },
  renowned: { g: "crown", r: 3, n: "The Renowned", d: "Earn 40 titles.", i: "wreath", v: (x) => x.n, of: 40 },
  legend: { g: "crown", r: 4, n: "Legend of Hadevlnyia", d: "Earn every other title.", i: "crown", v: (x) => x.n, of: () => Object.keys(TITLES).length - 1 },
};
// the signs on the medals, lines on a field of 24 by 24; a deity has the sign it has everywhere (SIG in js/rules.js)
const MEDALS = {
  pawn: '<circle cx="12" cy="7" r="3.2"/><path d="M9 11h6M10.5 11c0 3-1 5-3 7h9c-2-2-3-4-3-7M6.5 20.5h11"/>',
  swords: '<path d="M4 4l11 11M20 4L9 15M4 4v3l9.5 9.5M20 4v3l-9.5 9.5M12.5 17.5l4-4M11.5 17.5l-4-4M16 16l4 4M8 16l-4 4"/>',
  scroll: '<path d="M7 5h11v11a3 3 0 0 0 3 3H9a3 3 0 0 1-3-3V6.5a2 2 0 1 0-3 1.5h3M10 9h5M10 12.5h5"/>',
  star: '<path d="M12 3l2.6 5.8 6.4.7-4.7 4.3 1.3 6.2L12 16.8 6.4 20l1.3-6.2L3 9.5l6.4-.7z"/>',
  moon: '<path d="M19.5 14.5A8.2 8.2 0 1 1 10 4.2a6.5 6.5 0 0 0 9.5 10.3z"/><path d="M17 4v4M15 6h4"/>',
  dice: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/><path d="M12 7.4v.1M8 13.8v.1M8 16.4v.1M16 15v.1"/>',
  ghost: '<path d="M5.5 20.5V11a6.5 6.5 0 0 1 13 0v9.5l-3-2.3-3.5 2.3-3.5-2.3z"/><path d="M9.7 11v1M14.3 11v1"/>',
  swirl: '<path d="M12 12c0-1.5 2.4-1.6 2.8.3.5 2.7-3.8 4-5.7 1.3C6.8 10 10 6.3 13.8 7c5 1 5.8 7.6 2 10.7-4.6 3.6-11.6.7-12-5.2"/>',
  flag: '<path d="M6 21V3.5M6 4.5c4-2.5 7 2.5 12 0v8.5c-5 2.5-8-2.5-12 0"/>',
  banner: '<path d="M5 4h14M7 4v15l5-3.5 5 3.5V4M12 7.5v4M10 9.5h4"/>',
  chain: '<rect x="3" y="9" width="9.5" height="6" rx="3"/><rect x="11.5" y="9" width="9.5" height="6" rx="3"/>',
  bolt: '<path d="M13.5 2.5L5.5 13.5H11l-1 8 8.5-11.5H13z"/>',
  queen: '<path d="M5 19.5h14M6 17L3.8 8l4.4 3.5L12 5l3.8 6.5L20.2 8 18 17z"/><circle cx="12" cy="3.8" r=".9"/><circle cx="3.5" cy="6.7" r=".9"/><circle cx="20.5" cy="6.7" r=".9"/>',
  three: '<path d="M12 3.5l1.5 3.3 3.5.4-2.6 2.4.7 3.5-3.1-1.8-3.1 1.8.7-3.5L7 7.2l3.5-.4z"/><path d="M4.5 20.5a7.8 7.8 0 0 1 15 0M6.5 14v1M17.5 14v1"/>',
  hand: '<path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11 5a1.5 1.5 0 0 1 3 0v6-4.5a1.5 1.5 0 0 1 3 0V15c0 3.5-2 6-5.3 6-2.7 0-4.2-1.3-5.5-3.6L4 13.5c-.6-1.3 1-2.3 2-1.2z"/>',
  scales: '<path d="M12 3.5v16M8 20.5h8M4.5 8.5L19.5 5M4.5 8.5L2 15h5zM19.5 5L17 11.5h5z"/><path d="M2 15a2.5 2.5 0 0 0 5 0M17 11.5a2.5 2.5 0 0 0 5 0"/>',
  feather: '<path d="M4 20.5L14.5 10M6.5 18C5 11 9 5 19.5 3.5 20 12 15 18 8.5 16M9.5 15h5M12 12.5h5.5M12.5 8v4"/>',
  hood: '<path d="M12 3C7 4.5 5 9 5 14c0 3 .7 5 1.5 6.5h11C18.3 19 19 17 19 14c0-5-2-9.5-7-11z"/><path d="M12 8c-3 1-4 3.5-4 6 1 2.5 2.5 3.5 4 3.5s3-1 4-3.5c0-2.5-1-5-4-6zM10 13l1 .5M14 13l-1 .5"/>',
  eye: '<path d="M2.5 12C5 7.5 8.3 5.5 12 5.5s7 2 9.5 6.5c-2.5 4.5-5.8 6.5-9.5 6.5S5 16.5 2.5 12z"/><path d="M12 8.5c-1.5 2-1.5 5 0 7 1.5-2 1.5-5 0-7z"/>',
  knight: '<path d="M7 20.5h11c.5-6-.5-12-6.5-14L10.5 3.5 8.8 6.8C6.5 8.5 5 11 4 13.5l1.5 2.3 2.5-.8c1.5 0 3-1 4-2.2-.2 2.7-3 4-4 5.7z"/><path d="M9.5 9.8v.1"/>',
  hammer: '<path d="M6 4h9l3 2.5-3 2.5H6zM10 9v5M12 9v5M4 15h16c-1 2.5-3 3-5 3v2.5H9V18c-2.5 0-4.5-1-5-3z"/>',
  candle: '<path d="M9 11h6v8H9zM6 20.5h12M12 11V9M12 2.5c2 2.3 2.3 3.3 2.3 4.3a2.3 2.3 0 0 1-4.6 0c0-1 .3-2 2.3-4.3z"/>',
  halo: '<ellipse cx="12" cy="5.5" rx="6" ry="2.3"/><path d="M12 10v11M8 14h8"/>',
  broken: '<path d="M10.5 3.6C6 4 3.5 5.8 3.5 8c0 2.4 3.2 4.3 7.3 4.5M13.5 12.4c4-.3 7-2.1 7-4.4 0-2-2-3.6-5.5-4.2M12 1.5l-1.5 3 2.5 1.5M10.5 10.5l2.5 2-1.5 2.5M7 17.5v3M12 17.5v4M17 17.5v3"/>',
  tower: '<path d="M6.5 20.5h11M8 20.5l.8-10h6.4l.8 10M6.5 4.5v4l2 2h7l2-2v-4h-2.8v2h-1.6v-2h-2.2v2H9.3v-2zM12 20.5V17"/>',
  road: '<path d="M8 21c0-5 9-5 7.5-9.5C14.5 8 9 9 10 4.5M15 21c0-4 5.5-5.5 4.5-9.5C18.5 7.5 13 8 13.5 4.5"/><path d="M4 4l1.5 1.5L7 4v3H4z"/>',
  bow: '<path d="M7 3.5c9 1 13 5 13.5 13.5M7 3.5L20.5 17M4 20L16 8M4 20v-4M4 20h4"/>',
  heart: '<path d="M12 20.5S3.5 15.5 3.5 9.3A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.3c0 6.2-8.5 11.2-8.5 11.2z"/><path d="M8 9.5c.3-1 1-1.5 1.8-1.5"/>',
  mask: '<path d="M4 5c5 1.5 11 1.5 16 0 .8 8-2.5 14-8 15.5C6.5 19 3.2 13 4 5z"/><path d="M7 10c1-1 2.5-1 3.5 0M13.5 10c1-1 2.5-1 3.5 0M8 14c2.3 2.3 5.7 2.3 8 0"/>',
  cards: '<path d="M9.5 4.5l8-1.5 2.5 13-8 1.5z"/><path d="M9.8 6L5 7.5l3.5 13 7-2"/><path d="M14.5 7.5l2 2.5-1.2 3-2.1-2.5z"/>',
  six: '<path d="M12 2.5l8.2 4.8v9.4L12 21.5l-8.2-4.8V7.3z"/><path d="M12 6.5l4.8 8.2H7.2zM12 17.5L7.2 9.3h9.6z"/>',
  orb: '<circle cx="12" cy="10" r="7"/><path d="M7 20.5h10M8.5 16.5l-1 4M15.5 16.5l1 4M12 6.5l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z"/>',
  book: '<path d="M12 6c-2.5-1.8-5.5-2-9-1.5v14c3.5-.5 6.5-.3 9 1.5 2.5-1.8 5.5-2 9-1.5v-14C17.5 4 14.5 4.2 12 6zM12 6v14M6 9h3M6 12h3M15 9h3M15 12h3"/>',
  crown: '<path d="M4.5 16.5L3 7l5 3.8L12 4l4 6.8L21 7l-1.5 9.5zM4.5 20h15"/><path d="M12 12.5v.1M8 13.5v.1M16 13.5v.1"/>',
  bridge: '<path d="M2.5 9h19M2.5 13h3a6.5 6.5 0 0 1 13 0h3M2.5 13v6M21.5 13v6M5.5 9V6M10 9V6M14 9V6M18.5 9V6"/>',
  mirror: '<ellipse cx="12" cy="9" rx="5.5" ry="6.5"/><path d="M12 15.5v5M9 21h6M9.5 8.5l3-3M10.5 11.5l4-4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  shield: '<path d="M12 3l7.5 2.5V12c0 4.5-3 7.5-7.5 9.5C7.5 19.5 4.5 16.5 4.5 12V5.5z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  skull: '<path d="M8 16.5c-2.5-1-4-3-4-6C4 6 7.5 3 12 3s8 3 8 7.5c0 3-1.5 5-4 6V20H8zM10.5 17.5V20M13.5 17.5V20"/><circle cx="9" cy="11" r="1.6"/><circle cx="15" cy="11" r="1.6"/>',
  trophy: '<path d="M7.5 4h9v5.5a4.5 4.5 0 0 1-9 0zM7.5 5.5H4c0 3.5 1.3 5 3.8 5.3M16.5 5.5H20c0 3.5-1.3 5-3.8 5.3M12 14v3.5M8 20.5h8M9.5 20.5c0-2 1-3 2.5-3s2.5 1 2.5 3"/>',
  hourglass: '<path d="M6 3.5h12M6 20.5h12M7.5 3.5c0 5 4.5 6 4.5 8.5s-4.5 3.5-4.5 8.5M16.5 3.5c0 5-4.5 6-4.5 8.5s4.5 3.5 4.5 8.5M10 18.5h4"/>',
  endless: '<path d="M12 12c-2-3-3.8-4-5.5-4a4 4 0 0 0 0 8c1.7 0 3.5-1 5.5-4s3.8-4 5.5-4a4 4 0 0 1 0 8c-1.7 0-3.5-1-5.5-4z"/>',
  fist: '<path d="M6 11V8a1.5 1.5 0 0 1 3 0 1.5 1.5 0 0 1 3 0 1.5 1.5 0 0 1 3 0 1.5 1.5 0 0 1 3 0v5c0 3-2 5-5 5H11c-3 0-5-2-5-5zM9 8v3M12 8v3M15 8v3M6 12.5h6a1.5 1.5 0 0 1 0 3h-2M9 18v3M15 18v3"/>',
  wings: '<path d="M12 7v13M12 10C9 5.5 6 4.5 2.5 4.5c0 4 1 6 3 7-1 0-1.5 0-2 .2C4.5 15 7 16.5 12 16M12 10c3-4.5 6-5.5 9.5-5.5 0 4-1 6-3 7 1 0 1.5 0 2 .2-1 3.3-3.5 4.8-8.5 4.3"/><circle cx="12" cy="4.5" r="1.5"/>',
  people: '<circle cx="8.5" cy="8" r="3.2"/><circle cx="16" cy="9" r="2.5"/><path d="M2.5 19.5c.5-4 2.8-6 6-6s5.5 2 6 6M16 14c3 0 5 1.7 5.5 5"/>',
  table: '<circle cx="12" cy="12" r="5"/><circle cx="12" cy="3.8" r="1.4"/><circle cx="19.8" cy="9.5" r="1.4"/><circle cx="16.8" cy="18.7" r="1.4"/><circle cx="7.2" cy="18.7" r="1.4"/><circle cx="4.2" cy="9.5" r="1.4"/>',
  helmet: '<path d="M5 20V12a7 7 0 0 1 14 0v8h-5v-6h-4v6zM12 5V2.5M8 11.5h8"/><path d="M12 2.5c4 0 7 2 8 5.5"/>',
  throne: '<path d="M7 13V4l2.5 2L12 2.5 14.5 6 17 4v9M5 11v10M19 11v10M5 13.5h14M7 17.5h10M5 11h2M17 11h2"/>',
  wreath: '<path d="M9 20.5C4.5 18.5 3 14 4.5 8M15 20.5c4.5-2 6-6.5 4.5-12.5M4.5 8c2 .5 2.5 2 2 3.5M4 12.5c2 0 3 1.3 2.8 3M6 16.8c1.8-.5 3.2.3 3.5 2M19.5 8c-2 .5-2.5 2-2 3.5M20 12.5c-2 0-3 1.3-2.8 3M18 16.8c-1.8-.5-3.2.3-3.5 2M12 6.5l1 2.3 2.5.2-1.9 1.6.6 2.4-2.2-1.3-2.2 1.3.6-2.4L8.5 9l2.5-.2z"/>',
  lock: '<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 14.5v2"/>',
};
// a medal: bronze, silver, gold or divine. off: not earned yet
const medal = (k, off) => {
  const t = TITLES[k];
  return `<span class="medal r${t.r}${off ? " off" : ""}"${t.dei ? ` style="--col:${DCOL[t.dei]}"` : ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIG[t.i] || MEDALS[t.i]}</svg></span>`;
};
const TKEY = "dc-title",
  ACHKEY = "dc-ach";
const lsJ = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k) || "null") ?? d;
  } catch (e) {
    return d;
  }
};
// the side that won a game, from its result text
const winner = (r) => (/White wins/.test(r || "") ? "w" : /Black wins/.test(r || "") ? "b" : null);
/* ---------- what the finished games add up to ---------- */
// Only the last 50 games are kept, so every finished game is counted once, here (dc-stats): { ids: games already counted,
// games, wins, row: wins in a row now, top: the longest row, dei: wins by deity, f: the masterstrokes that were played }
const STKEY = "dc-stats";
const PVAL = { p: 1, n: 3, b: 3, r: 5, q: 9 };
// the white or black pieces in a stored position, as one string of small letters
const fenMen = (fen, c) =>
  (fen.split(" ")[0].match(c === "w" ? /[A-Z]/g : /[a-z]/g) || []).join("").toLowerCase();
const fenWorth = (fen, c) => [...fenMen(fen, c)].reduce((n, t) => n + (PVAL[t] || 0), 0);
const fenQueens = (fen, c) => fenMen(fen, c).split("q").length - 1;
function fenCheck(fen, c) {
  const B = Array(64).fill(null);
  let i = 0;
  for (const x of fen.split(" ")[0])
    if (x === "/") continue;
    else if (x > "0" && x < "9") i += +x;
    else B[i++] = { t: x.toLowerCase(), c: x < "a" ? "w" : "b" };
  return attacked(B, kingSq(B, c), opp(c));
}
// the masterstrokes of one game. They count even in a game that is lost, unless the title asks for a win
function achFeats(g, won) {
  const f = {},
    me = g.me,
    L = g.log,
    mine = L.filter((l) => l.c === me),
    kind = (l) => (l.mv && l.mv.k) || "",
    mate = won && /^Checkmate/.test(g.result);
  L.forEach((l, i) => {
    const next = (L[i + 1] && L[i + 1].fen) || g.end;
    if (l.c === me) {
      if (kind(l) === "horse" && next && fenQueens(l.fen, opp(me)) > fenQueens(next, opp(me))) f.horse = 1;
      if (kind(l) === "escort" && fenCheck(l.fen, me)) f.escort = 1;
      if (kind(l) === "intercept") f.cupid = 1;
    } else if (/Martyr takes the queen/.test(l.fx || "")) f.martyr = 1;
  });
  if (won) {
    if (mine.some((l) => l.mv && l.mv.p === "q")) f.promo = 1;
    if (mine.some((l) => kind(l) === "claim" && /claims/.test(l.text))) f.third = 1;
    if (mine.filter((l) => /^(joker|jstep)$/.test(kind(l))).length >= 3) f.joker = 1;
  }
  if (mate) {
    const last = mine[mine.length - 1];
    if (last && last.n <= 20) f.fast = 1;
    if (last && last.n <= 25 && g.mode === "bot" && !isReficul(g.who) && g.who !== "jester") f.boss = 1;
    if (last && kind(last) === "assassin") f.assassin = 1;
    if (g.end && fenWorth(g.end, me) < fenWorth(g.end, opp(me))) f.odds = 1;
    // the Martyr works without a move of its own
    const team = (g.dei && g.dei[me]) || [];
    if (team.length && !mine.some((l) => TYPE2D[kind(l)]) && !L.some((l) => l.c !== me && /Martyr takes/.test(l.fx || "")))
      f.pure = 1;
  }
  return f;
}
function achStats(games) {
  const o = lsJ(STKEY, null) || {},
    st = { ids: o.ids || [], games: o.games | 0, wins: o.wins | 0, row: o.row | 0, top: o.top | 0, dei: o.dei || {}, f: o.f || {} },
    seen = new Set(st.ids),
    fresh = games.filter((g) => !seen.has(g.id)).sort((a, b) => a.t - b.t);
  if (!fresh.length) return st;
  for (const g of fresh) {
    st.ids.push(g.id);
    st.games++;
    // two players on one screen: nobody is "you"; and the author's code and moves taken back earn nothing
    if (g.mode === "local" || !g.me || g.undone || g.aided) continue;
    const won = winner(g.result) === g.me;
    st.row = won ? st.row + 1 : 0;
    st.top = Math.max(st.top, st.row);
    if (won) {
      st.wins++;
      for (const d of (g.dei && g.dei[g.me]) || []) st.dei[d] = (st.dei[d] | 0) + 1;
    }
    try {
      Object.assign(st.f, achFeats(g, won));
    } catch (e) {}
  }
  st.ids = st.ids.slice(-200);
  try {
    localStorage.setItem(STKEY, JSON.stringify(st));
  } catch (e) {}
  return st;
}
// everything the titles look at
function achFacts() {
  const games = loadGames(),
    puz = lsJ("dc-puz", {}),
    tut = lsJ("dc-tut", {}),
    old = {};
  for (const g of games) {
    const w = winner(g.result),
      won = !!(w && g.me && w === g.me && g.mode !== "local" && !g.aided),
      ref = won && g.mode === "bot" && isReficul(g.who),
      jes = won && g.mode === "bot" && g.who === "jester";
    if (won) old.victor = 1;
    if (ref) old.defiant = 1;
    if (ref && g.elo >= 1500) old.deicide = 1;
    if (ref && g.elo >= 2500) old.godslayer = 1;
    if (ref && g.elo >= 3500 && !g.undone) old.ascendant = 1;
    if (jes && g.elo >= 1500) old.jbane = 1;
    if (jes && g.elo >= 2500) old.joke = 1;
    if (won && g.modes && g.modes.trap) old.trickster = 1;
    if (won && g.chaos) old.chaos = 1;
    if (g.log.some((l) => l.fx === "Ghost Escort" && (g.mode === "local" || !g.me || l.c === g.me))) old.phantom = 1;
  }
  // the ladder remembers wins against Reficul that have left the past games
  const top = Math.max(0, ...lsJ("dc-ud-beaten", []).map(Number));
  if (top) old.victor = old.defiant = 1;
  if (top >= 1500) old.deicide = 1;
  if (top >= 2500) old.godslayer = 1;
  if (top >= 3500) old.ascendant = 1;
  return {
    games,
    old,
    st: achStats(games),
    p: (typeof acct !== "undefined" && acct.prof) || null,
    friends: typeof fr !== "undefined" && fr.list ? fr.list.filter((f) => f.state === "friend").length : 0,
    lessons: TUT.filter((_, i) => tut[i]).length,
    solved: PUZ.filter((x) => puz[x.id]).length,
    lv: puz.lv || {},
    camp: typeof campGet === "function" ? campGet() : { ch: 0, won: 0, ease: {} },
    rush: lsJ("dc-rush", {}),
    pact: lsJ("dc-story", 0) ? 1 : 0,
    n: 0,
  };
}
// what belongs to an account is remembered with the account's id, so two players on one device don't mix
const achKey = (k, p) => (TITLES[k].acc ? (p ? `${k}@${p.id}` : null) : k);
// how far the player is with every title: { got: the earned ones, val: { key: [how far, how far to go] } }
function achState() {
  const x = achFacts(),
    kept = new Set(lsJ(ACHKEY, [])),
    got = new Set(),
    val = {};
  for (const [k, t] of Object.entries(TITLES)) {
    if (k === "collector") x.n = got.size; // from here on the titles are counted
    const of = typeof t.of === "function" ? t.of() : t.of || 1,
      v = Math.min(of, +(t.ch ? x.camp.won >= t.ch : t.v(x)) || 0),
      on = v >= of || kept.has(achKey(k, x.p));
    if (on) got.add(k);
    val[k] = [on ? of : v, of];
    if (t.g === "crown") x.n = got.size;
  }
  return { got, val, x };
}
const earned = () => achState().got;
// the title this player shows: the account's, else the one chosen on this device (only while it is earned)
function myTitle() {
  const p = typeof acct !== "undefined" && acct.prof;
  const k = (p && p.title) || lsJ(TKEY, null);
  return k && TITLES[k] ? k : null;
}
async function chooseTitle(k) {
  if (k && (!TITLES[k] || !earned().has(k))) return;
  try {
    localStorage.setItem(TKEY, JSON.stringify(k));
  } catch (e) {}
  sfx("card");
  if (typeof ranked === "function" && ranked() && acct.prof) {
    try {
      const r = await sbReq("/rest/v1/rpc/set_title", { method: "POST", body: { p_title: k }, auth: true });
      acct.prof = Array.isArray(r) ? r[0] : r;
      acct.msg = k ? `You now carry the title “${TITLES[k].n}”.` : "Your title is cleared.";
    } catch (e) {
      acct.prof = { ...acct.prof, title: k };
      acct.msg = /set_title|schema cache|Could not find/i.test(e.message)
        ? "Title chosen on this device. It will show on the leaderboard once the account database has its 1.6 update."
        : "Title chosen on this device. " + e.message;
    }
  } else if (typeof acct !== "undefined")
    acct.msg = k ? `You now carry the title “${TITLES[k].n}”.` : "Your title is cleared.";
  render();
}
// the account page shows the title and the way to the hall
function titlesHTML() {
  const got = earned(),
    cur = myTitle();
  return `<div class="achp"><div class="achh"><h3>Your title</h3><span class="note">${got.size} of ${Object.keys(TITLES).length} earned</span></div>
    <a class="achgo" href="achievements.html">${cur ? medal(cur) : ""}<span><b>${cur ? TITLES[cur].n : "No title chosen"}</b><small>Open the Hall of Titles</small></span><i aria-hidden="true">→</i></a></div>`;
}
function wireTitles(root) {
  root.querySelectorAll("[data-title]").forEach((b) => (b.onclick = () => chooseTitle(b.dataset.title || null)));
}
/* ---------- a banner when something new is earned ---------- */
// ACHNEW: earned since the hall was last opened, they are marked as new there
const ACHNEW = "dc-ach-new";
function achCheck() {
  if (typeof loadGames !== "function") return;
  const { got, x } = achState(),
    first = lsJ(ACHKEY, null) === null,
    kept = new Set(lsJ(ACHKEY, [])),
    fresh = [...got].filter((k) => !kept.has(k) && !kept.has(achKey(k, x.p))),
    size = kept.size;
  for (const k of got) if (achKey(k, x.p)) kept.add(achKey(k, x.p));
  if (kept.size === size && !first) return;
  try {
    localStorage.setItem(ACHKEY, JSON.stringify([...kept]));
    // what was there before this device first looked is no news
    if (fresh.length && !first) localStorage.setItem(ACHNEW, JSON.stringify([...new Set([...lsJ(ACHNEW, []), ...fresh])]));
  } catch (e) {}
  if (first || !fresh.length) return;
  // the desktop app passes them on to its store, once it has one
  for (const k of fresh)
    try {
      Promise.resolve(window.dcDesktop && window.dcDesktop.achievements.unlock(k)).catch(() => {});
    } catch (e) {}
  if (PAGE === "ach") render();
  // at the end of a game the banner waits for the last scene on the board
  const wait = scr === "game" && S.phase === "over" && !RM ? 5000 : 600;
  // after an update many can come at once: one banner for all of them
  if (fresh.length > 3) setTimeout(achToast, wait, fresh[fresh.length - 1], fresh.length);
  else fresh.forEach((k, i) => setTimeout(achToast, wait + i * 5200, k));
}
function achToast(k, n) {
  const t = TITLES[k];
  if (!t) return;
  const o = document.createElement("a");
  o.className = "achtoast";
  o.href = PAGES.ach;
  o.setAttribute("role", "status");
  o.innerHTML = `${medal(k)}<span><small>${n ? "Achievements" : "Achievement · new title"}</small><b>${n ? `${n} new titles are yours` : t.n}</b></span>`;
  document.body.appendChild(o);
  sfx("chime");
  setTimeout(() => o.classList.add("out"), 4200);
  setTimeout(() => o.remove(), 5000);
}
