// Deities Chess · Ambient music
// Plays "Misty Morning" (assets/audio/misty-morning.mp3) quietly on a loop. It starts after the first click or
// key press (browsers forbid sound before that), carries on from where it was when you open another page,
// and fades out when the game's sound is muted, the tab is hidden or the music button is turned off.

const MUS = { on: true, el: null, fade: 0, vol: 0.22 };
try {
  MUS.on = localStorage.getItem("dc-music") !== "0";
} catch (e) {}

function musEl() {
  if (MUS.el) return MUS.el;
  const a = new Audio("assets/audio/misty-morning.mp3");
  a.loop = true;
  a.preload = "auto";
  a.volume = 0;
  // pick up where the last page left off
  try {
    const t = parseFloat(sessionStorage.getItem("dc-music-t") || "0");
    if (t > 0)
      a.addEventListener("loadedmetadata", () => (a.currentTime = t % (a.duration || 1e9)), { once: true });
  } catch (e) {}
  MUS.el = a;
  return a;
}
// fade the volume to v over about a second; pause once it is silent
function musFade(v) {
  const a = MUS.el;
  if (!a) return;
  clearInterval(MUS.fade);
  MUS.fade = setInterval(() => {
    const d = v - a.volume;
    if (Math.abs(d) < 0.02) {
      a.volume = v;
      clearInterval(MUS.fade);
      if (v === 0) a.pause();
    } else a.volume = Math.max(0, Math.min(1, a.volume + Math.sign(d) * 0.02));
  }, 45);
}
const musWanted = () => MUS.on && !muted && !document.hidden && !window.NO_MUSIC;
// keep the music in step with the mute button, the music button and the tab being visible
function musSync() {
  if (musWanted()) {
    const a = musEl();
    if (a.paused) {
      const p = a.play();
      if (p && p.catch) p.catch(() => {}); // not allowed yet: the next click tries again
    }
    musFade(MUS.vol);
  } else musFade(0);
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
    if (MUS.el && !MUS.el.paused) sessionStorage.setItem("dc-music-t", String(MUS.el.currentTime));
  } catch (e) {}
});
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", musButton);
else musButton();
