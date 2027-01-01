// Deities Chess · The soundtrack
// What is on screen decides which kind of music plays (musPick), quietly in the background:
//   menu   the lobby and every other page without a board, the campaign's map and book included
//   dark   the campaign's dark scenes, while the story has set musMood("dark")
//   boss   a campaign battle, from the first move until it is decided; some chapters have a piece of their own
//   calm   every other game, lesson and puzzle
// The songs of a kind (except boss music) take turns in a shuffled order: each is played once before any comes back, also over several
// visits. Music starts after the first click or key press (browsers forbid sound before that), carries on from where it
// was when you open another page, and fades out when the game's sound is muted, the tab is hidden or the music button is
// turned off. Call musSync() whenever something it depends on has changed. A song is only loaded once it is needed.
// All songs but Misty Morning are written in tools/soundtrack. To add one, put it in assets/audio and in a list here.

// vol: how loud a song plays (Misty Morning is a much quieter recording than the others)
const DARK = [
  { id: "under", src: "assets/audio/underworld.mp3", vol: 0.27 }, // The Underworld
  { id: "whisper", src: "assets/audio/whispers.mp3", vol: 0.27 }, // Whispers in the Dark
];
const SONGS = {
  menu: [
    { id: "pact", src: "assets/audio/menu.mp3", vol: 0.26 }, // The Pact
    { id: "market", src: "assets/audio/market.mp3", vol: 0.26 }, // Market Day in Hadevlnyia
    { id: "road", src: "assets/audio/road.mp3", vol: 0.26 }, // The Road to the Fields
    { id: "forest", src: "assets/audio/forest.mp3", vol: 0.26 }, // The Forest of Love
    ...DARK,
  ],
  dark: DARK,
  // ch: the chapter whose battle it belongs to; the first is for all others
  boss: [
    { id: "boss", src: "assets/audio/boss.mp3", vol: 0.28 }, // Behind the Board
    { id: "jester", ch: 6, src: "assets/audio/jester.mp3", vol: 0.28 }, // The Man Without a Face
    { id: "mirror", ch: 7, src: "assets/audio/mirror.mp3", vol: 0.28 }, // The Other Valerie
    { id: "reficul", ch: 8, src: "assets/audio/reficul.mp3", vol: 0.28 }, // Reficul
  ],
  calm: [
    { id: "misty", src: "assets/audio/misty-morning.mp3", vol: 0.6 }, // Misty Morning
    { id: "candle", src: "assets/audio/candle.mp3", vol: 0.18 }, // Candlelight
    { id: "stone", src: "assets/audio/stone.mp3", vol: 0.18 }, // Quiet Stone
  ],
};
const MUS = {
  on: true,
  now: null, // the kind of music that should be playing
  duck: false, // true while somebody in the story speaks: the music steps back
  mood: "", // "dark" during the story's dark scenes
  gid: null, // the battle the boss music belongs to
  fade: 0,
  // one player for each kind: el = the audio element, song = what it plays, lv = its fade level from 0 to 1
  tr: {
    menu: { el: null, song: null, lv: 0 },
    dark: { el: null, song: null, lv: 0 },
    boss: { el: null, song: null, lv: 0 },
    calm: { el: null, song: null, lv: 0 },
  },
};
try {
  MUS.on = localStorage.getItem("dc-music") !== "0";
} catch (e) {}

const musGame = () => (typeof S !== "undefined" && S ? S : null);
// which kind of music belongs to what is on screen; null = silence (a battle that has just been decided)
function musPick() {
  if (typeof scr === "undefined" || scr !== "game") {
    // a dark song that the menu's turn has already brought simply plays on
    const T = MUS.tr.menu;
    return MUS.mood === "dark" && !(T.el && !T.el.ended && DARK.includes(T.song)) ? "dark" : "menu";
  }
  const s = musGame();
  if (!s) return null; // the page is still loading its game
  if (s.camp > 0 && !s.lesson) return s.phase === "over" ? null : "boss";
  return "calm";
}
// the next song of a kind: taken from the shuffled queue (dc-music-q), which is refilled once it is empty
function musNext(k) {
  const all = SONGS[k];
  if (k === "boss") return all.find((s) => s.ch && s.ch === (campB().song || musGame().camp)) || all[0];
  if (all.length < 2) return all[0];
  let o = {};
  try {
    o = JSON.parse(localStorage.getItem("dc-music-q") || "{}") || {};
  } catch (e) {}
  const v = o[k] || {},
    q = (Array.isArray(v.q) ? v.q : []).filter((id) => all.some((s) => s.id === id));
  if (!q.length) {
    for (const s of all) q.splice(Math.floor(Math.random() * (q.length + 1)), 0, s.id);
    if (q[0] === v.last) q.push(q.shift()); // never the same song twice in a row
  }
  const id = q.shift();
  o[k] = { q, last: id };
  try {
    localStorage.setItem("dc-music-q", JSON.stringify(o));
  } catch (e) {}
  return all.find((s) => s.id === id);
}
function musEl(k) {
  const T = MUS.tr[k];
  if (T.el) return T.el;
  // pick up where the last page left off (a new battle starts its music from the top)
  let o = null;
  try {
    o = JSON.parse(sessionStorage.getItem("dc-music-" + k) || "null");
  } catch (e) {}
  if (o && k === "boss" && o.gid !== MUS.gid) o = null;
  const old = o && SONGS[k].find((s) => s.id === o.song);
  T.song = old || musNext(k);
  const a = new Audio(T.song.src);
  a.loop = k === "boss";
  a.preload = "auto";
  a.volume = 0;
  if (old && o.t > 0)
    a.addEventListener("loadedmetadata", () => (a.currentTime = o.t % (a.duration || 1e9)), { once: true });
  // the same player goes on with the next song: browsers let it, because a click has started it before
  a.addEventListener("ended", () => {
    T.song = musNext(k);
    T.lv = 0;
    a.src = T.song.src;
    musSync();
  });
  T.el = a;
  return a;
}
// fade every player towards where it should be, over about a second; pause the ones that have become silent.
// The level is kept in lv, because iPhones ignore the volume a page sets.
function musFade() {
  if (MUS.fade) return;
  MUS.fade = setInterval(() => {
    let busy = false;
    for (const k in MUS.tr) {
      const T = MUS.tr[k];
      if (!T.el || T.el.paused) continue;
      const to = k === MUS.now ? (MUS.duck ? 0.45 : 1) : 0;
      T.lv = to > T.lv ? Math.min(to, T.lv + 0.05) : Math.max(to, T.lv - 0.05);
      T.el.volume = T.lv * T.song.vol;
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
      const T = MUS.tr.boss,
        s = musNext("boss");
      if (T.el && T.song !== s) {
        T.song = s;
        T.el.src = s.src;
      } else if (T.el) T.el.currentTime = 0;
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
// the story calls this: musMood("dark") before a dark scene, musMood("") when it is over
function musMood(m) {
  MUS.mood = m || "";
  musSync();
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
      if (a)
        sessionStorage.setItem(
          "dc-music-" + k,
          JSON.stringify({ song: MUS.tr[k].song.id, t: a.currentTime, gid: MUS.gid }),
        );
    }
  } catch (e) {}
});
window.addEventListener("pageshow", (e) => e.persisted && musSync());
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", musButton);
else musButton();
