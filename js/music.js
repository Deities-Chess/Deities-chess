// Deities Chess · The soundtrack
// Three pieces, each quietly on a loop, chosen by what is on screen (musPick):
//   menu   "The Pact" (assets/audio/menu.mp3): the lobby and every other page without a board, the campaign included
//   boss   "Behind the Board" (assets/audio/boss.mp3): a campaign battle, from the first move until it is decided
//   calm   "Misty Morning" (assets/audio/misty-morning.mp3): every other game, lesson and puzzle
// Music starts after the first click or key press (browsers forbid sound before that), carries on from where it was
// when you open another page, and fades out when the game's sound is muted, the tab is hidden or the music button is
// turned off. Call musSync() whenever something it depends on has changed. A piece is only loaded once it is needed.
// The two new pieces are written in tools/soundtrack.

const MUS = {
  on: true,
  now: null, // the piece that should be playing
  gid: null, // the battle the boss music belongs to
  fade: 0,
  // vol: how loud each piece plays (Misty Morning is a much quieter recording)
  tr: {
    menu: { src: "assets/audio/menu.mp3", vol: 0.26, el: null, lv: 0 },
    boss: { src: "assets/audio/boss.mp3", vol: 0.28, el: null, lv: 0 },
    calm: { src: "assets/audio/misty-morning.mp3", vol: 0.22, el: null, lv: 0 },
  },
};
try {
  MUS.on = localStorage.getItem("dc-music") !== "0";
} catch (e) {}

const musGame = () => (typeof S !== "undefined" && S ? S : null);
// which piece belongs to what is on screen; null = silence (a battle that has just been decided)
function musPick() {
  if (typeof scr === "undefined" || scr !== "game") return "menu";
  const s = musGame();
  if (s && s.camp > 0 && !s.lesson) return s.phase === "over" ? null : "boss";
  return "calm";
}
function musEl(k) {
  const T = MUS.tr[k];
  if (T.el) return T.el;
  const a = new Audio(T.src);
  a.loop = true;
  a.preload = "auto";
  a.volume = 0;
  // pick up where the last page left off (a new battle starts its music from the top)
  try {
    const o = JSON.parse(sessionStorage.getItem("dc-music-" + k) || "null");
    if (o && o.t > 0 && (k !== "boss" || o.gid === MUS.gid))
      a.addEventListener("loadedmetadata", () => (a.currentTime = o.t % (a.duration || 1e9)), { once: true });
  } catch (e) {}
  T.el = a;
  return a;
}
// fade every piece towards where it should be, over about a second; pause the ones that have become silent.
// The level is kept in lv, because iPhones ignore the volume a page sets.
function musFade() {
  if (MUS.fade) return;
  MUS.fade = setInterval(() => {
    let busy = false;
    for (const k in MUS.tr) {
      const T = MUS.tr[k];
      if (!T.el || T.el.paused) continue;
      const to = k === MUS.now ? 1 : 0;
      T.lv = to > T.lv ? Math.min(to, T.lv + 0.05) : Math.max(to, T.lv - 0.05);
      T.el.volume = T.lv * T.vol;
      if (T.lv !== to) busy = true;
      else if (!to) T.el.pause();
    }
    if (!busy) {
      clearInterval(MUS.fade);
      MUS.fade = 0;
    }
  }, 50);
}
const musWanted = () => MUS.on && !muted && !document.hidden && !window.NO_MUSIC;
// keep the music in step with what is on screen, the mute button, the music button and the tab being visible
function musSync() {
  const k = musWanted() ? musPick() : null;
  if (k === "boss") {
    const g = musGame().gid;
    if (g !== MUS.gid) {
      MUS.gid = g;
      if (MUS.tr.boss.el) MUS.tr.boss.el.currentTime = 0;
    }
  }
  MUS.now = k;
  if (k) {
    const a = musEl(k);
    if (a.paused) {
      MUS.tr[k].lv = 0;
      a.volume = 0;
      const p = a.play();
      if (p && p.then) p.then(musFade, () => {}); // not allowed yet: the next click tries again
    }
  }
  musFade();
  const b = document.getElementById("musb");
  if (b) {
    b.setAttribute("aria-pressed", String(MUS.on));
    b.title = MUS.on ? "Music: on" : "Music: off";
    b.setAttribute("aria-label", MUS.on ? "Turn music off" : "Turn music on");
    b.classList.toggle("off", !MUS.on);
  }
}
function musToggle() {
  MUS.on = !MUS.on;
  try {
    localStorage.setItem("dc-music", MUS.on ? "1" : "0");
  } catch (e) {}
  musSync();
}
// a music button in every page's header, next to the menu button
function musButton() {
  const hb = document.querySelector("header .hbtns");
  if (!hb || document.getElementById("musb")) return;
  const b = document.createElement("button");
  b.id = "musb";
  b.className = "hib musb";
  b.type = "button";
  b.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/><path class="musx" d="M3 3l18 18"/></svg>';
  b.onclick = musToggle;
  const at = document.getElementById("menub");
  hb.insertBefore(b, at || hb.firstChild);
  musSync();
}
document.addEventListener("pointerdown", () => setTimeout(musSync, 30), { passive: true });
document.addEventListener("keydown", () => setTimeout(musSync, 30));
document.addEventListener("visibilitychange", musSync);
window.addEventListener("pagehide", () => {
  try {
    for (const k in MUS.tr) {
      const a = MUS.tr[k].el;
      if (a && a.currentTime > 0)
        sessionStorage.setItem("dc-music-" + k, JSON.stringify({ t: a.currentTime, gid: MUS.gid }));
    }
  } catch (e) {}
});
window.addEventListener("pageshow", (e) => e.persisted && musSync());
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", musButton);
else musButton();
