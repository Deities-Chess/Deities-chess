// Deities Chess · The campaign: progress, and the battles fought on the board
//
// The story itself (the map and the book) is on campaign.html: js/pages/campaign.js, with its pictures in
// js/campaign-art.js, js/campaign-scenes.js and js/campaign-map.js. This file is loaded by every page.
//   play.html?battle=1    chapter one: Valerie against the Assassin
// Progress is kept on this device (dc-camp): { ch: chapters finished, won: battles won, dei: deities earned }

const CAMP_KEY = "dc-camp";
function campGet() {
  const d = { ch: 0, won: 0, dei: [] };
  try {
    const v = JSON.parse(localStorage.getItem(CAMP_KEY) || "null");
    if (v && typeof v === "object")
      return { ch: v.ch | 0, won: v.won | 0, dei: Array.isArray(v.dei) ? v.dei.filter((k) => DEI[k]) : [] };
  } catch (e) {}
  return d;
}
function campSet(o) {
  try {
    localStorage.setItem(CAMP_KEY, JSON.stringify({ ...campGet(), ...o }));
  } catch (e) {}
}
// the first battle: no deities for Valerie, and an Assassin whose rooks never run out of their power
function startBattle() {
  botStop();
  S = fresh();
  S.camp = 1;
  S.bot = { c: "b", lvl: eloCfg(1000).lv, elo: 1000, who: "assassin" };
  S.dei = { w: [], b: ["assassin"] };
  S.endless = { b: true };
  S.third = { w: "claimed", b: "claimed" }; // no third deity in this battle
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
}
const campWon = () => !!(S.camp && S.phase === "over" && /^Checkmate/.test(S.result || "") && outcome(S) === "w");
// called whenever the board is drawn: a checkmate wins the battle and earns the deity
let campShown = null;
function campHook() {
  if (!S.camp || S.phase !== "over" || !campWon()) return;
  const c = campGet();
  if (c.won < 1) campSet({ won: 1, dei: [...new Set([...c.dei, "assassin"])] });
  if (campShown === S.gid || !S.fx || S.fx.n === lastFx) return;
  campShown = S.gid;
  setTimeout(campVictory, RM ? 900 : 4200);
}
function campVictory() {
  if (!campWon() || document.querySelector(".cwon")) return;
  const o = document.createElement("div");
  o.className = "cwon";
  o.setAttribute("role", "dialog");
  o.setAttribute("aria-modal", "true");
  o.setAttribute("aria-label", "The Assassin has fallen");
  o.innerHTML = `<div>${figSvg("assassin")}<h3>The Assassin has fallen</h3><p>His art now belongs to Princess Valerie.</p><div class="btns"><a class="btn pri" href="campaign.html?after=1">Continue the story</a><button class="btn" type="button">Look at the board</button></div></div>`;
  o.querySelector("button").onclick = () => o.remove();
  document.body.appendChild(o);
  sfx("ascend");
  o.querySelector("a").focus();
}
