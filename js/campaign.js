// Deities Chess · The campaign: progress, and the battles fought on the board
//
// The story itself (the map and the book) is on campaign.html: js/pages/campaign.js, with its pictures in
// js/campaign-art.js, js/campaign-scenes.js and js/campaign-map.js. This file is loaded by every page.
//   play.html?battle=1    chapter one: Valerie against the Assassin
//   play.html?battle=2    chapter two: Valerie against the Horse Smith, and so on to 8
//   play.html?battle=9    the bonus story: Reficul against the Martyr
// Progress is kept on this device (dc-camp): { ch: chapters finished, won: battles won, dei: deities earned,
// lost: defeats in a row and ease: steps of 100 Elo given, both by battle, team: the deities
// she brings, by battle }

const CAMP_KEY = "dc-camp";
function campGet() {
  const d = { ch: 0, won: 0, dei: [], lost: {}, ease: {}, team: {} };
  try {
    const v = JSON.parse(localStorage.getItem(CAMP_KEY) || "null");
    if (v && typeof v === "object")
      return { ch: v.ch | 0, won: v.won | 0, song: !!v.song, dei: Array.isArray(v.dei) ? v.dei.filter((k) => DEI[k]) : [], lost: v.lost || {}, ease: v.ease || {}, team: v.team || {} };
  } catch (e) {}
  return d;
}
function campSet(o) {
  try {
    localStorage.setItem(CAMP_KEY, JSON.stringify({ ...campGet(), ...o }));
  } catch (e) {}
}
/* ---------- the two deities that are won by reading ---------- */
const DEITY_CH = { minstrel: 1, reficul: 9 }; // the chapter that has to be finished
const deityOpen = (d) => !DEITY_CH[d] || campGet().ch >= DEITY_CH[d];
const openKeys = () => KEYS.filter(deityOpen);
// online, the other player's own device decides what they may choose
const deityHas = (c, d) => (net && net.me !== c) || deityOpen(d);
const deityLock = { minstrel: "Finish chapter one of the story to unlock him", reficul: "Read Reficul’s side of the story to unlock him" };
// the deities Valerie can take into a battle: those she has won, and the Minstrel once he has sung for her (chapter two)
const campOwn = () => {
  const c = campGet();
  return [...(c.song || c.ch >= 2 ? ["minstrel"] : []), ...c.dei];
};
// a deity that has just been won is shown once, on the map, in the book and in the menu
function deityNews() {
  let seen = [];
  try {
    seen = JSON.parse(localStorage.getItem("dc-deity-seen") || "[]") || [];
  } catch (e) {}
  const d = Object.keys(DEITY_CH).find((k) => deityOpen(k) && !seen.includes(k));
  if (!d || document.querySelector(".cwon")) return;
  try {
    localStorage.setItem("dc-deity-seen", JSON.stringify([...seen, d]));
  } catch (e) {}
  const o = document.createElement("div"),
    last = document.activeElement;
  o.className = "cwon dnew";
  o.setAttribute("role", "dialog");
  o.setAttribute("aria-modal", "true");
  o.setAttribute("aria-label", `New deity: ${DEI[d].n}`);
  o.style.setProperty("--col", DCOL[d]);
  o.innerHTML = `<div>${figSvg(d)}<small>A new deity</small><h3>${DEI[d].n}</h3><p><b>${DEI[d].s}.</b> ${DEI[d].t}</p><div class="btns"><a class="btn" href="tutorial.html">Learn his power</a><button class="btn pri" type="button">Wonderful</button></div></div>`;
  const off = () => {
    o.remove();
    document.removeEventListener("keydown", esc);
    if (last && last.focus) last.focus({ preventScroll: true });
    deityNews();
  };
  const esc = (e) => e.key === "Escape" && off();
  document.addEventListener("keydown", esc);
  o.querySelector("button").onclick = off;
  document.body.appendChild(o);
  sfx("ascend");
  o.querySelector("button").focus();
}
// the battles, by chapter. dei: what Valerie brings, win: the deity she earns
const BATTLES = {
  1: {
    who: "assassin",
    d: "assassin",
    elo: 800,
    t: "The Fallen Crown",
    dei: [],
    win: "assassin",
    fell: "The Assassin has fallen",
    after: "His art now belongs to Princess Valerie.",
    lost: "Only checkmate avenges the king.",
  },
  2: {
    who: "smith",
    d: "horse",
    elo: 900,
    t: "The Borrowed Horse",
    dei: ["assassin", "minstrel"], // the Minstrel's song, given to her just before
    fell: "The Horse Smith bows his head",
    after: "Princess Valerie has earned the horse that knows the way.",
    lost: "Only checkmate wins the horse.",
  },
  3: {
    who: "escort",
    d: "escort",
    elo: 1200,
    t: "The Burning Border",
    win: "escort",
    fell: "The Royal Escort lowers his shield",
    after: "His oath now protects Princess Valerie.",
    lost: "Only checkmate opens the bridge.",
  },
  4: {
    who: "martyr",
    d: "martyr",
    elo: 1050,
    t: "The Price of a Life",
    fell: "The Martyr bows his head",
    after: "The horse's candle may burn again.",
    lost: "Only checkmate lights the candle.",
  },
  5: {
    who: "cupid",
    d: "cupid",
    elo: 1250,
    t: "The Will to Love",
    win: "cupid",
    fell: "Cupid lowers his bow",
    after: "One arrow is left, and it is meant for her heart.",
    lost: "Only checkmate proves her will to love.",
  },
  6: {
    who: "mask",
    d: "joker",
    elo: 1100,
    t: "The Last Mask",
    win: "joker",
    fell: "The last mask falls",
    after: "The Jester's art now belongs to Princess Valerie.",
    lost: "Only checkmate tears off his masks.",
  },
  7: {
    who: "mirror",
    d: "mirror",
    elo: 1300,
    t: "The Mirror of Olympus",
    same: true, // her reflection brings the same deities as she does
    her: true,
    fell: "The reflection kneels",
    after: "There is nothing left for her to hide.",
    lost: "Only checkmate opens the mirror.",
  },
  8: {
    who: "reficul",
    d: "ud",
    elo: 1490,
    t: "The Throne Below",
    all: true, // both sides have all six deities
    fell: "The crown of Reficul breaks",
    after: "Her father is free.",
    lost: "Only checkmate frees the king.",
  },
  // the bonus story: the player is Reficul, and the Martyr guards the highest throne
  9: {
    who: "martyr",
    d: "martyr",
    elo: 1500,
    t: "The Broken Halo",
    six: true, // White has all six deities
    say: "martyr9",
    arena: "heaven",
    song: 8,
    fell: "The Martyr has fallen",
    after: "Nobody stands between Reficul and the throne.",
    lost: "Only checkmate clears the way to the throne.",
  },
};
// the deities Valerie takes into battle n: two of those she has won. The Royal Escort serves no one who also calls on
// the Assassin or Cupid, as in any other game
const campFit = (a, b) => a !== b && !(a === "escort" && ["assassin", "cupid"].includes(b)) && !(b === "escort" && ["assassin", "cupid"].includes(a));
function campTeam(n) {
  const b = BATTLES[n],
    c = campGet(),
    out = [];
  if (b.all || b.six) return SIX.slice();
  if (b.dei) return b.dei.slice();
  // what she chose for this battle, or else the newest two that fit together
  const saved = c.team[n],
    own = campOwn();
  for (const d of Array.isArray(saved) ? saved : own.slice().reverse())
    if (out.length < 2 && own.includes(d) && out.every((x) => campFit(x, d))) out.push(d);
  return out;
}
// does she have to leave anyone behind? then the book asks her whom to bring
const campPicks = (n) => !BATTLES[n].all && !BATTLES[n].six && !BATTLES[n].dei && (campOwn().length > 2 || !campOwn().every((a) => campOwn().every((b) => a === b || campFit(a, b))));
const campB = () => BATTLES[S.camp] || BATTLES[1];
// after three defeats in a row a battle can be fought 100 Elo lower, and again after three more
const campEase = (n) => Math.max(0, (campGet().ease[n] | 0));
const campElo = (n) => Math.max(500, BATTLES[n].elo - 100 * campEase(n));
function campEasier() {
  const c = campGet();
  campSet({ ease: { ...c.ease, [S.camp]: campEase(S.camp) + 1 }, lost: { ...c.lost, [S.camp]: 0 } });
  startBattle(S.camp);
}
const campCanEase = () => S.camp && !S.rush && !campWon() && (campGet().lost[S.camp] | 0) >= 3 && campElo(S.camp) > 500;
// the boss has a power that never runs out (S.endless), only the Royal Escort is held to ESC_RIDES; Princess Valerie's own deities work as in any other game
function startBattle(n) {
  n = BATTLES[n] && campGet().ch >= n - 1 ? n : 1;
  campBoard(n, campElo(n), campTeam(n));
}
// sets up the board for battle n. more(S): what the Boss Rush adds before the board is drawn
function campBoard(n, elo, team, more) {
  const b = BATTLES[n];
  botStop();
  S = fresh();
  S.camp = n;
  S.bot = { c: "b", lvl: eloCfg(elo).lv, elo, who: b.who };
  S.dei = { w: team, b: b.all || b.same ? team.slice() : [b.d] };
  if (!b.all && !b.same) S.endless = { b: true };
  S.third = { w: "claimed", b: "claimed" }; // no third deity in these battles
  S.modes = { trap: false, ghost: false };
  S.clock = null;
  S.step = 4;
  S.phase = "play";
  // a boss with the Jester hides it at once; Valerie chooses her own pawn on the board
  if (S.dei.b.includes("joker")) S.pw.b.joker.id = S.board[I(1, 2 + Math.floor(Math.random() * 4))].id;
  if (S.dei.b.includes("minstrel")) {
    const p = S.board[I(1, 2 + Math.floor(Math.random() * 4))];
    if (p.id === S.pw.b.joker.id) S.pw.b.joker.id = S.board[I(1, 1)].id;
    S.pw.b.minstrel.id = p.id;
    p.mi = true;
  }
  const q = pickQueue(S).filter((c) => c === "w");
  if (q.length) S.pending = { queue: q };
  S.fx = { n: rid(), k: "start" };
  if (more) more(S);
  flip = false;
  pre = psel = null;
  lastFx = null;
  sfStart();
  settle();
  render();
  if (typeof musSync === "function") musSync();
}
// battle n is won: the story goes on, and Valerie earns its deity
function campWin(n) {
  const c = campGet(),
    b = BATTLES[n],
    o = { lost: { ...c.lost, [n]: 0 } };
  if (c.won < n) o.won = n;
  if (b.win) o.dei = [...new Set([...c.dei, b.win])];
  campSet(o);
}
const campWon = () => !!(S.camp && S.phase === "over" && /^Checkmate/.test(S.result || "") && outcome(S) === "w");
// called whenever the board is drawn: puts the boss behind the board, and a checkmate wins the battle
let campShown = null,
  campOver = null;
function campHook() {
  if (typeof bossStage === "function") bossStage();
  if (S.rush) return rushHook();
  if (!S.camp || S.phase !== "over") return void (campOver = null);
  // everything below happens once, when the battle ends (not when a finished battle is opened again)
  if (campOver === S.gid) return;
  campOver = S.gid;
  if (typeof musSync === "function") musSync();
  const fresh1 = S.fx && S.fx.n !== lastFx,
    c = campGet();
  if (!campWon()) {
    if (fresh1 && !S.undone) campSet({ lost: { ...c.lost, [S.camp]: (c.lost[S.camp] | 0) + 1 } });
    return;
  }
  campWin(S.camp);
  if (!fresh1 || campShown === S.gid) return;
  campShown = S.gid;
  setTimeout(campVictory, RM ? 900 : 4200);
}
function campVictory() {
  if (!campWon() || document.querySelector(".cwon")) return;
  const b = campB(),
    o = document.createElement("div");
  o.className = "cwon";
  o.setAttribute("role", "dialog");
  o.setAttribute("aria-modal", "true");
  o.setAttribute("aria-label", b.fell);
  o.innerHTML = `<div>${FIG[b.d] ? figSvg(b.d) : ""}<h3>${b.fell}</h3><p>${b.after}</p><div class="btns"><a class="btn pri" href="campaign.html?after=${S.camp}">Continue the story</a><button class="btn" type="button">Look at the board</button></div></div>`;
  o.querySelector("button").onclick = () => o.remove();
  document.body.appendChild(o);
  sfx("ascend");
  o.querySelector("a").focus();
}

/* ---------- winning a battle without a fight, for the author ---------- */
// Pasting or typing the author's code in the story or at the board switches this on for this device, and once more switches it off.
// Only the SHA-256 of the code is kept here, so the code can't be read from the source. The device keeps the code
// itself (dc-key), and it is checked again on every page.
const SKIP_SHA = "978941293c11c9a73acf934484887abf1b70ea067843bd653b615341b8b0be14";
function sha256(s) {
  const rot = (x, n) => (x >>> n) | (x << (32 - n)),
    K = [],
    H = [];
  for (let n = 2; K.length < 64; n++) {
    let prime = true;
    for (let i = 2; i * i <= n; i++) if (n % i === 0) prime = false;
    if (!prime) continue;
    const frac = (x) => ((x - Math.floor(x)) * 4294967296) | 0;
    if (H.length < 8) H.push(frac(Math.sqrt(n)));
    K.push(frac(Math.cbrt(n)));
  }
  const b = [...s].map((x) => x.charCodeAt(0) & 255),
    bits = b.length * 8;
  b.push(128);
  while (b.length % 64 !== 56) b.push(0);
  for (let i = 7; i >= 0; i--) b.push(i > 3 ? 0 : (bits >>> (i * 8)) & 255);
  for (let o = 0; o < b.length; o += 64) {
    const w = [];
    for (let i = 0; i < 64; i++) {
      if (i < 16) w[i] = (b[o + i * 4] << 24) | (b[o + i * 4 + 1] << 16) | (b[o + i * 4 + 2] << 8) | b[o + i * 4 + 3];
      else {
        const x = w[i - 15],
          y = w[i - 2];
        w[i] = (w[i - 16] + (rot(x, 7) ^ rot(x, 18) ^ (x >>> 3)) + w[i - 7] + (rot(y, 17) ^ rot(y, 19) ^ (y >>> 10))) | 0;
      }
    }
    let [a, c, d, e, f, g, h, j] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (j + (rot(f, 6) ^ rot(f, 11) ^ rot(f, 25)) + ((f & g) ^ (~f & h)) + K[i] + w[i]) | 0,
        t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & c) ^ (a & d) ^ (c & d))) | 0;
      [a, c, d, e, f, g, h, j] = [(t1 + t2) | 0, a, c, d, (e + t1) | 0, f, g, h];
    }
    [a, c, d, e, f, g, h, j].forEach((x, i) => (H[i] = (H[i] + x) | 0));
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
}
const skipFit = (s) => {
  const k = String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return k.length === 16 && sha256(k) === SKIP_SHA ? k : null;
};
let skipHas = null;
function skipOn() {
  if (skipHas === null)
    try {
      skipHas = !!skipFit(localStorage.getItem("dc-key"));
    } catch (e) {
      skipHas = false;
    }
  return skipHas;
}
function skipTry(s) {
  const k = skipFit(s);
  if (!k) return;
  skipHas = !skipOn();
  try {
    skipHas ? localStorage.setItem("dc-key", k) : localStorage.removeItem("dc-key");
  } catch (e) {}
  const o = document.createElement("div");
  o.className = "skipn";
  o.setAttribute("role", "status");
  o.textContent = skipHas ? "You can now win any battle without a fight." : "Battles have to be won on the board again.";
  document.body.appendChild(o);
  setTimeout(() => o.remove(), 4000);
  if (PAGE === "play") S && S.camp && render();
  else if (typeof stAt === "number" && stAt >= 0) showPage(stAt);
}
function campSkip() {
  const n = S.camp;
  if (!n || !skipOn()) return;
  if (S.rush) return rushSkip();
  botStop();
  campWin(n);
  S = fresh();
  saveCur();
  go("camp", "?after=" + n);
}
if (PAGE === "campaign" || PAGE === "play") {
  let typed = "";
  // on a phone the code can come with the link instead: campaign.html#code (it only switches this on)
  if (skipFit(location.hash)) {
    if (!skipOn()) skipTry(location.hash);
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch (e) {}
  }
  const inField = (e) => e.target && e.target.closest && e.target.closest("input,textarea,[contenteditable]");
  document.addEventListener("paste", (e) => !inField(e) && e.clipboardData && skipTry(e.clipboardData.getData("text")));
  document.addEventListener("keydown", (e) => {
    if (inField(e) || e.ctrlKey || e.metaKey || e.altKey || !/^[a-z0-9]$/i.test(e.key)) return;
    typed = (typed + e.key).slice(-16);
    if (typed.length === 16) skipTry(typed);
  });
}
