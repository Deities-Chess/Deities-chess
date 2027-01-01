// Deities Chess · Board helpers, the six deities and a fresh game
const R = (i) => i >> 3,
  F = (i) => i & 7,
  I = (r, f) => r * 8 + f,
  inB = (r, f) => r >= 0 && r < 8 && f >= 0 && f < 8;
const opp = (c) => (c === "w" ? "b" : "w"),
  dirOf = (c) => (c === "w" ? -1 : 1),
  CN = { w: "White", b: "Black" };
const NAME = (i) => "abcdefgh"[F(i)] + (8 - R(i));
const GL = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟", m: "\uE001" }; // m: the Minstrel, in a font of our own (css/minstrel-font.css)
const G = (t) => (t === "m" ? GL.m : GL[t] + "\uFE0E");
// the shape in which a piece stands on the board
const shape = (p) => (p.mi && p.t === "p" ? "m" : p.t);
const look = (p) => shape(p) + (p.sh ? "~" : ""); // for the stage of js/fx-stage.js
const PN = { k: "King", q: "Queen", r: "Rook", b: "Bishop", n: "Knight", p: "Pawn" };
const KN = [
  [1, 2],
  [2, 1],
  [-1, 2],
  [-2, 1],
  [1, -2],
  [2, -1],
  [-1, -2],
  [-2, -1],
];
const RK = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ],
  BS = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ],
  QN = RK.concat(BS);
const ORDER = ["w", "b", "w", "b"];
const SIG = {
  assassin: '<path d="M12 2l2.2 9h-4.4z"/><path d="M7.5 11h9M12 11v6M10 17h4M12 17v4"/>',
  horse:
    '<path d="M6.5 4v8a5.5 5.5 0 0 0 11 0V4"/><path d="M5 4h3M16 4h3"/><circle cx="7" cy="9" r=".6"/><circle cx="17" cy="9" r=".6"/><circle cx="8.5" cy="14.5" r=".6"/><circle cx="15.5" cy="14.5" r=".6"/>',
  martyr:
    '<path d="M12 3c3.5 4 5.5 6.5 5.5 10.5a5.5 5.5 0 0 1-11 0c0-3 1.8-4.5 3-7.3 1.2 2 2.5 3.2 2.5 5.3"/><ellipse cx="12" cy="2.6" rx="4" ry="1.2"/>',
  escort:
    '<path d="M12 3l7 3v6c0 4.2-3 7.2-7 9-4-1.8-7-4.8-7-9V6z"/><path d="M9 8v3M12 8v3M15 8v3M8.5 11h7"/>',
  cupid:
    '<path d="M12 20s-7-4.4-7-9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.4C19 15.6 12 20 12 20z"/><path d="M3 21L21 3M17 3h4v4"/>',
  joker:
    '<path d="M4 8l4 4.5L12 5l4 7.5L20 8l-2 11H6z"/><circle cx="4" cy="7" r="1"/><circle cx="12" cy="4" r="1"/><circle cx="20" cy="7" r="1"/>',
  // a lute, and a note of its song
  minstrel:
    '<path d="M12.6 11.4c2 2 1.6 5.2-.8 7.4s-6 2.4-7.6.8-1.4-5.2.8-7.6 5.6-2.6 7.6-.6z"/><circle cx="9" cy="15" r="1.5"/><path d="M12.2 11.8L19 5M17.6 3.4l3 3"/><path d="M19.5 18v-6l2.5 1"/><circle cx="18.2" cy="18" r="1.3"/>',
  // a broken halo over two burnt wings
  reficul:
    '<path d="M8 4.6C9 3.6 15 3.6 16 4.6M7.5 6c1.4 1 3.2 1.2 4 1.2M13.5 7.100c1.2-.1 2.2-.4 3-1"/><path d="M12 21V11M12 12C10 9 6 9 2.5 10.5c.5 2 1.5 3 3 3.5-.5 1.5.5 3 2 3.5 0 1.5 1.5 2.5 4.5 1.500M12 12c2-3 6-3 9.5-1.5-.5 2-1.5 3-3 3.5.5 1.5-.5 3-2 3.5 0 1.5-1.5 2.5-4.5 1.5"/>',
};
const svg = (k) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIG[k]}</svg>`;
const DEI = {
  assassin: {
    n: "The Assassin",
    s: "The Art of Penetration",
    p: "Rook · once",
    t: "One rook may pass through exactly one piece (either colour, not a king) and carry on: to move beyond it or to capture the first enemy behind it.",
    pt: "r",
  },
  horse: {
    n: "The Horse Smith",
    s: "The Art of the Double Strike",
    p: "Knight · wakes when a knight falls",
    t: "Asleep at the start. Once one of your knights is captured, your remaining knight gains the power: when it captures, it also removes a second enemy piece it attacks from its landing square. Not allowed if that square also attacks the enemy king. To recharge, walk that same knight back to its starting square with ordinary moves; it recharges when it lands there. Recharges once.",
    pt: "n",
  },
  martyr: {
    n: "The Martyr",
    s: "The Art of Sacrifice",
    p: "Bishop · once",
    t: "When one of your bishops captures, it is armed (gold badge). The first non-king piece that captures an armed bishop is removed too. If the armed bishop itself makes a move without capturing, it is disarmed; it re-arms with its next capture. Moves by other pieces do not affect it.",
    pt: "b",
  },
  escort: {
    n: "The Royal Escort",
    s: "The King’s Way",
    p: "King + rook · once · exclusive",
    t: "The king rides with a friendly rook on its rank or file and lands either behind that rook (any empty square beyond it, up to the next piece) or in front of it (any empty square between the rook and the king, back to the next piece). Pieces between the king and the rook don\u2019t matter, and it can be used to escape check. The king must not end in check.",
    pt: "r",
  },
  cupid: {
    n: "Cupid",
    s: "The Queen’s Way",
    p: "Queen · once · exclusive",
    t: "Your queen converts the first enemy pawn in any of her lines. It becomes yours (pink badge), moves forward for you, can capture, give check and promote, and once per game, while your queen is attacked by a rook, bishop or queen, it may leap to any empty square between them.",
    pt: "q",
  },
  joker: {
    n: "The Jester",
    s: "The Art of Deception",
    p: "Secret pawn · 3 uses",
    t: "Choose one of your pawns in secret. Three times, it may take a non-king enemy standing directly beside it by stepping diagonally forward onto the empty square behind that enemy, or simply step one square diagonally forward onto an empty square without capturing. Each use costs one of the three and your turn. After its first use it is revealed.",
    pt: "p",
  },
  minstrel: {
    n: "The Minstrel",
    s: "The Minstrel’s Story",
    p: "Chosen pawn · once",
    t: "Choose one of your pawns: it takes the shape of the Minstrel, for all to see. Once per game, he may tell a story to an enemy piece on any square next to him, even to the king. It sleeps for your opponent’s next three moves: it can’t move, capture or give check, but it can be captured. A sleeping king can’t flee: if nothing stops the check, it is mate. The story takes your turn.",
    pt: "p",
  },
  reficul: {
    n: "Reficul",
    s: "Reficul’s Shadow",
    p: "The last fallen piece · once",
    t: "Call back the last piece you lost as a shadow, on its own starting square if that is empty. It moves, captures and gives check like the real piece, but has no deity powers. The shadow fades right after your third move. Calling it takes your turn.",
    pt: "k",
  },
};
const KEYS = Object.keys(DEI);
// the six deities of the story; the other two are won by reading it (deityOpen in js/campaign.js)
const SIX = KEYS.slice(0, 6);
const STORIES = 1, // how many stories the Minstrel can tell
  SLEEP = 3, // for how many moves of its owner a piece sleeps
  // what Reficul can call back: the last piece a side has lost
  lastLost = (T, c) => ((T.fallen || {})[c] || []).slice(-1)[0],
  SHADE = 3; // after how many moves of its owner a shadow fades

// how often the boss of chapter three may use the Royal Escort in one battle
const ESC_RIDES = 5;
const newPw = () => ({
  assassin: false,
  horse: { ch: 1, kid: null, ret: false, act: false },
  martyr: false,
  escort: false,
  cupid: false,
  joker: { id: null, left: 3, rev: false },
  minstrel: { id: null, left: STORIES },
  reficul: false,
});
const TCS = [
  ["off", "No clock"],
  ["1+0", "1 min"],
  ["3+2", "3 | 2"],
  ["5+0", "5 min"],
  ["10+0", "10 min"],
  ["15+10", "15 | 10"],
  ["30+0", "30 min"],
];
let clkPref = "off";
try {
  const v = localStorage.getItem("dc-clock");
  if (TCS.some((t) => t[0] === v)) clkPref = v;
} catch (e) {}
function mkClock(tc) {
  if (!tc || tc === "off") return null;
  const [m, i] = tc.split("+").map(Number);
  return { tc, w: m * 60000, b: m * 60000, inc: i * 1000 };
}
// game modes chosen before the draft: Jester's Trap and Ghost Escort (both may be on)
let modePref = { trap: false, ghost: false };
try {
  const v = JSON.parse(localStorage.getItem("dc-modes") || "{}");
  modePref = { trap: !!v.trap, ghost: !!v.ghost };
} catch (e) {}
const MODES = [
  [
    "trap",
    "Jester's Trap",
    "No draft: both players have only the Jester. Take it and it slips straight into another pawn, hidden again, with the strikes it had left.",
  ],
  [
    "ghost",
    "Ghost Escort",
    "Once one of your rooks has fallen, your king may move to any empty square three times a game (not onto the far rank). For both players, on top of the deities.",
  ],
];
// the ways to start a game between two players: [key, name, one line]. The menu (js/lobby.js) and the online page
// (js/online.js) offer them; modeStart in js/actions.js sets a new game up
const PLAY_MODES = [
  ["classic", "Classic", "Draft two deities each, and earn a third"],
  ["chaos", "Chaos mode", "No draft: both players get every deity"],
  ["trap", "Jester's Trap", "No draft: only the Jester, who slips away when taken"],
  ["ghost", "Ghost Escort", "Normal draft; after a rook falls, the king glides three times"],
];
const playMode = (k) => PLAY_MODES.find((x) => x[0] === k);
// the pawns that still have to be chosen, one entry for each choice
const pickQueue = (T) =>
  ["w", "b"].flatMap((c) => ["minstrel", "joker"].filter((d) => T.dei[c].includes(d) && T.pw[c][d].id == null).map(() => c));
// what c has to choose next
const pickWhat = (T, c) => (T.dei[c].includes("minstrel") && T.pw[c].minstrel && T.pw[c].minstrel.id == null ? "minstrel" : "joker");
const canPick = (T, c, d, p) => !!p && p.c === c && p.t === "p" && !p.conv && !p.sh && (d === "minstrel" ? p.id !== T.pw[c].joker.id : !p.mi);
// Jester's Trap skips the draft: both players get only the Jester, and there is no third deity
function trapSetup(T) {
  T.modes = { ...(T.modes || {}), trap: true };
  T.dei = { w: ["joker"], b: ["joker"] };
  T.chaos = false;
  T.third = { w: "claimed", b: "claimed" };
  T.step = 4;
  T.phase = "play";
  T.pending = { queue: ["w", "b"] };
  T.fx = { n: rid(), k: "trapgo" };
  return T;
}
const modeLabel = (T) =>
  MODES.filter(([k]) => T && T.modes && T.modes[k])
    .map((x) => x[1])
    .join(" · ");
function fresh() {
  const B = Array(64).fill(null);
  let id = 0;
  const back = "rnbqkbnr";
  const mk = (t, c, sq) => (B[sq] = { t, c, id: id++, home: sq, moved: false, caps: 0, conv: false });
  for (let f = 0; f < 8; f++) {
    mk(back[f], "b", I(0, f));
    mk("p", "b", I(1, f));
    mk("p", "w", I(6, f));
    mk(back[f], "w", I(7, f));
  }
  return {
    phase: "draft",
    step: 0,
    board: B,
    turn: "w",
    ep: null,
    dei: { w: [], b: [] },
    pw: { w: newPw(), b: newPw() },
    third: { w: "locked", b: "locked" },
    cap: { w: [], b: [] },
    fallen: { w: [], b: [] }, // the pieces each side has lost, with their starting squares
    clock: mkClock(clkPref),
    gid: Math.random().toString(36).slice(2, 10) + Date.now().toString(36),
    log: [],
    hist: [],
    pending: null,
    result: null,
    last: null,
    moveNo: 1,
    modes: { trap: false, ghost: !!modePref.ghost },
    ghost: { w: 3, b: 3 },
    rookDead: { w: false, b: false },
  };
}
