// Deities Chess · The campaign: progress, and the battles fought on the board
//
// The story itself (the map and the book) is on campaign.html: js/pages/campaign.js, with its pictures in
// js/campaign-art.js, js/campaign-scenes.js and js/campaign-map.js. This file is loaded by every page.
//   play.html?battle=1    chapter one: Valerie against the Assassin
//   play.html?battle=2    chapter two: Valerie against the Horse Smith
// Progress is kept on this device (dc-camp): { ch: chapters finished, won: battles won, dei: deities earned,
// lost: defeats in a row and ease: steps of 100 Elo given, both by battle }

const CAMP_KEY = "dc-camp";
function campGet() {
  const d = { ch: 0, won: 0, dei: [], lost: {}, ease: {} };
  try {
    const v = JSON.parse(localStorage.getItem(CAMP_KEY) || "null");
    if (v && typeof v === "object")
      return { ch: v.ch | 0, won: v.won | 0, dei: Array.isArray(v.dei) ? v.dei.filter((k) => DEI[k]) : [], lost: v.lost || {}, ease: v.ease || {} };
  } catch (e) {}
  return d;
}
function campSet(o) {
  try {
    localStorage.setItem(CAMP_KEY, JSON.stringify({ ...campGet(), ...o }));
  } catch (e) {}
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
    dei: ["assassin"],
    fell: "The Horse Smith bows his head",
    after: "Princess Valerie has earned the horse that knows the way.",
    lost: "Only checkmate wins the horse.",
  },
};
const campB = () => BATTLES[S.camp] || BATTLES[1];
// after three defeats in a row a battle can be fought 100 Elo lower, and again after three more
const campEase = (n) => Math.max(0, (campGet().ease[n] | 0));
const campElo = (n) => Math.max(500, BATTLES[n].elo - 100 * campEase(n));
function campEasier() {
  const c = campGet();
  campSet({ ease: { ...c.ease, [S.camp]: campEase(S.camp) + 1 }, lost: { ...c.lost, [S.camp]: 0 } });
  startBattle(S.camp);
}
const campCanEase = () => S.camp && !campWon() && (campGet().lost[S.camp] | 0) >= 3 && campElo(S.camp) > 500;
// the boss has a power that never runs out (S.endless); Princess Valerie's own deities work as in any other game
function startBattle(n) {
  n = BATTLES[n] && campGet().ch >= n - 1 ? n : 1;
  const b = BATTLES[n],
    elo = campElo(n);
  botStop();
  S = fresh();
  S.camp = n;
  S.bot = { c: "b", lvl: eloCfg(elo).lv, elo, who: b.who };
  S.dei = { w: b.dei.slice(), b: [b.d] };
  S.endless = { b: true };
  S.third = { w: "claimed", b: "claimed" }; // no third deity in these battles
  S.modes = { trap: false, ghost: false };
  S.clock = null;
  S.step = 4;
  S.phase = "play";
  S.fx = { n: rid(), k: "start" };
  flip = false;
  pre = psel = null;
  lastFx = null;
  sfStart();
  settle();
  render();
  if (typeof musSync === "function") musSync();
}
const campWon = () => !!(S.camp && S.phase === "over" && /^Checkmate/.test(S.result || "") && outcome(S) === "w");
// called whenever the board is drawn: puts the boss behind the board, and a checkmate wins the battle
let campShown = null,
  campOver = null;
function campHook() {
  if (typeof bossStage === "function") bossStage();
  if (!S.camp || S.phase !== "over") return void (campOver = null);
  // everything below happens once, when the battle ends (not when a finished battle is opened again)
  if (campOver === S.gid) return;
  campOver = S.gid;
  if (typeof musSync === "function") musSync();
  const fresh1 = S.fx && S.fx.n !== lastFx,
    c = campGet(),
    b = campB();
  if (!campWon()) {
    if (fresh1 && !S.undone) campSet({ lost: { ...c.lost, [S.camp]: (c.lost[S.camp] | 0) + 1 } });
    return;
  }
  const o = { lost: { ...c.lost, [S.camp]: 0 } };
  if (c.won < S.camp) o.won = S.camp;
  if (b.win) o.dei = [...new Set([...c.dei, b.win])];
  campSet(o);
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
  o.innerHTML = `<div>${figSvg(b.d)}<h3>${b.fell}</h3><p>${b.after}</p><div class="btns"><a class="btn pri" href="campaign.html?after=${S.camp}">Continue the story</a><button class="btn" type="button">Look at the board</button></div></div>`;
  o.querySelector("button").onclick = () => o.remove();
  document.body.appendChild(o);
  sfx("ascend");
  o.querySelector("a").focus();
}
