// Deities Chess · The spoken lines of the story
//
// When a page of the book opens, the people on it speak their lines one after the other, and the music steps back a little
// meanwhile. The button in the corner of the book turns the voices off for good. A line without a recording stays silent.
//   voxPage(el)   the book shows a new page: el holds its text
//   voxStop()     the page was turned or the book closed
// A recording is found by who says what (voxKey), so a line whose words are changed falls silent instead of saying the old
// ones. tools/voices/list.js writes the list below from the files in assets/audio/voices and names the lines still missing.
// The voices were made with ElevenLabs (elevenlabs.io); see tools/voices/README.md.

const VOICES = {
  // list
  "cupid-8035842f": "assets/audio/voices/cupid-8035842f.mp3",
  "cupid-811204aa": "assets/audio/voices/cupid-811204aa.mp3",
  "cupid-a439d83b": "assets/audio/voices/cupid-a439d83b.mp3",
  "horse-smith-35cd6550": "assets/audio/voices/horse-smith-35cd6550.mp3",
  "horse-smith-8aea2fcf": "assets/audio/voices/horse-smith-8aea2fcf.mp3",
  "horse-smith-bc2414f0": "assets/audio/voices/horse-smith-bc2414f0.mp3",
  "horse-smith-d8008c45": "assets/audio/voices/horse-smith-d8008c45.mp3",
  "jester-150a5ff6": "assets/audio/voices/jester-150a5ff6.mp3",
  "jester-25fe343d": "assets/audio/voices/jester-25fe343d.mp3",
  "jester-27e44caa": "assets/audio/voices/jester-27e44caa.mp3",
  "jester-5396777b": "assets/audio/voices/jester-5396777b.mp3",
  "jester-69a3e72e": "assets/audio/voices/jester-69a3e72e.mp3",
  "jester-76832b27": "assets/audio/voices/jester-76832b27.mp3",
  "jester-798dbd62": "assets/audio/voices/jester-798dbd62.mp3",
  "jester-9c791f9d": "assets/audio/voices/jester-9c791f9d.mp3",
  "jester-9ea38aed": "assets/audio/voices/jester-9ea38aed.mp3",
  "jester-be697e62": "assets/audio/voices/jester-be697e62.mp3",
  "jester-d552f6c4": "assets/audio/voices/jester-d552f6c4.mp3",
  "martyr-217da8f2": "assets/audio/voices/martyr-217da8f2.mp3",
  "martyr-38fba89c": "assets/audio/voices/martyr-38fba89c.mp3",
  "martyr-3cc47a9d": "assets/audio/voices/martyr-3cc47a9d.mp3",
  "martyr-5d25e424": "assets/audio/voices/martyr-5d25e424.mp3",
  "martyr-88468512": "assets/audio/voices/martyr-88468512.mp3",
  "martyr-912747ba": "assets/audio/voices/martyr-912747ba.mp3",
  "martyr-b632381d": "assets/audio/voices/martyr-b632381d.mp3",
  "martyr-be024ff3": "assets/audio/voices/martyr-be024ff3.mp3",
  "martyr-dd022c29": "assets/audio/voices/martyr-dd022c29.mp3",
  "martyr-f1279de1": "assets/audio/voices/martyr-f1279de1.mp3",
  "minstrel-1a94ea25": "assets/audio/voices/minstrel-1a94ea25.mp3",
  "minstrel-b01b85f8": "assets/audio/voices/minstrel-b01b85f8.mp3",
  "reficul-104a3bb6": "assets/audio/voices/reficul-104a3bb6.mp3",
  "reficul-2a1d293c": "assets/audio/voices/reficul-2a1d293c.mp3",
  "reficul-2a761859": "assets/audio/voices/reficul-2a761859.mp3",
  "reficul-49239960": "assets/audio/voices/reficul-49239960.mp3",
  "reficul-5ab910dc": "assets/audio/voices/reficul-5ab910dc.mp3",
  "reficul-6cbb96cf": "assets/audio/voices/reficul-6cbb96cf.mp3",
  "reficul-d69b3aa8": "assets/audio/voices/reficul-d69b3aa8.mp3",
  "reficul-fc1436f5": "assets/audio/voices/reficul-fc1436f5.mp3",
  "reflection-bd443a70": "assets/audio/voices/reflection-bd443a70.mp3",
  "reflection-db874db8": "assets/audio/voices/reflection-db874db8.mp3",
  "reflection-dcc5142d": "assets/audio/voices/reflection-dcc5142d.mp3",
  "valerie-00be65eb": "assets/audio/voices/valerie-00be65eb.mp3",
  "valerie-110a8421": "assets/audio/voices/valerie-110a8421.mp3",
  "valerie-19b92d93": "assets/audio/voices/valerie-19b92d93.mp3",
  "valerie-1bef1e0f": "assets/audio/voices/valerie-1bef1e0f.mp3",
  "valerie-1f92ed85": "assets/audio/voices/valerie-1f92ed85.mp3",
  "valerie-266286e4": "assets/audio/voices/valerie-266286e4.mp3",
  "valerie-4708e4aa": "assets/audio/voices/valerie-4708e4aa.mp3",
  "valerie-481ec840": "assets/audio/voices/valerie-481ec840.mp3",
  "valerie-48d15482": "assets/audio/voices/valerie-48d15482.mp3",
  "valerie-4a4951fb": "assets/audio/voices/valerie-4a4951fb.mp3",
  "valerie-62b84b0a": "assets/audio/voices/valerie-62b84b0a.mp3",
  "valerie-6eaae4c8": "assets/audio/voices/valerie-6eaae4c8.mp3",
  "valerie-731c88f1": "assets/audio/voices/valerie-731c88f1.mp3",
  "valerie-75245ede": "assets/audio/voices/valerie-75245ede.mp3",
  "valerie-94775593": "assets/audio/voices/valerie-94775593.mp3",
  "valerie-9d2f0c64": "assets/audio/voices/valerie-9d2f0c64.mp3",
  "valerie-b09e0559": "assets/audio/voices/valerie-b09e0559.mp3",
  "valerie-bbecacaf": "assets/audio/voices/valerie-bbecacaf.mp3",
  "valerie-ceb19393": "assets/audio/voices/valerie-ceb19393.mp3",
  "valerie-ee71e7d5": "assets/audio/voices/valerie-ee71e7d5.mp3",
  "valerie-f8e1c67c": "assets/audio/voices/valerie-f8e1c67c.mp3",
  "young-jester-12702fa6": "assets/audio/voices/young-jester-12702fa6.mp3",
  // end of list
};
const VOX = { on: true, el: null, done: null, next: null, run: 0, timer: 0, line: null };
try {
  VOX.on = localStorage.getItem("dc-voices") !== "0";
} catch (e) {}

// "Valerie" and "I know." become "valerie-731c88f1"
function voxKey(who, text) {
  let h = 2166136261;
  for (const c of `${who}: ${text}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return `${who.toLowerCase().replace("the ", "").replace(/[^a-z]+/g, "-")}-${h.toString(16).padStart(8, "0")}`;
}
// the spoken lines in a page's text, in order: dialogue, and the song of the minstrel
function voxLines(el) {
  return [...el.querySelectorAll(".say, .song")]
    .map((p) => {
      const all = p.innerHTML.replace(/<br[^>]*>/g, " ").replace(/<[^>]+>/g, ""),
        at = all.indexOf("“"),
        who = p.matches(".song") ? "Minstrel" : all.slice(0, at).replace(/:\s*$/, "");
      return { p, src: VOICES[voxKey(who, all.slice(at + 1, all.lastIndexOf("”")))] };
    })
    .filter((l) => l.src);
}
// one player speaks all lines; done is what follows when a line has ended (or could not be loaded)
function voxEl() {
  if (!VOX.el) {
    VOX.el = new Audio();
    for (const t of ["ended", "error"]) VOX.el.addEventListener(t, () => VOX.done && VOX.done());
  }
  return VOX.el;
}
function voxDuck(on) {
  if (typeof MUS === "undefined" || MUS.duck === on) return;
  MUS.duck = on;
  musFade();
}
function voxMark(p) {
  if (VOX.line) VOX.line.classList.remove("speaks");
  VOX.line = p;
  if (p) p.classList.add("speaks");
}
function voxStop() {
  VOX.run++;
  VOX.done = null;
  clearTimeout(VOX.timer);
  if (VOX.el) VOX.el.pause();
  voxMark(null);
  voxDuck(false);
}
function voxPage(el, wait = 700) {
  voxStop();
  if (!VOX.on || muted) return;
  const lines = voxLines(el),
    run = VOX.run;
  if (!lines.length) return;
  const a = voxEl();
  const speak = (i) => {
    if (run !== VOX.run) return;
    if (i >= lines.length) return voxStop();
    VOX.done = () => {
      VOX.done = null;
      VOX.timer = setTimeout(() => speak(i + 1), 450);
    };
    a.src = lines[i].src;
    // the next line is fetched already while this one is heard
    if (lines[i + 1]) (VOX.next = new Audio()), (VOX.next.preload = "auto"), (VOX.next.src = lines[i + 1].src);
    voxMark(lines[i].p);
    voxDuck(true);
    const p = a.play();
    if (p)
      p.catch((e) => {
        // no click yet, as after coming back from a battle: the first one starts the voices, unless it turns the page
        if (!e || e.name !== "NotAllowedError" || run !== VOX.run) return;
        voxMark(null);
        voxDuck(false);
        const again = () => {
          removeEventListener("pointerup", again);
          removeEventListener("keyup", again);
          VOX.timer = setTimeout(() => speak(i), 60);
        };
        addEventListener("pointerup", again);
        addEventListener("keyup", again);
      });
  };
  VOX.timer = setTimeout(() => speak(0), wait);
}
function voxButton(b, text) {
  const draw = () => {
    b.setAttribute("aria-pressed", String(VOX.on));
    b.title = VOX.on ? "Voices: on" : "Voices: off";
    b.setAttribute("aria-label", VOX.on ? "Turn voices off" : "Turn voices on");
    b.classList.toggle("off", !VOX.on);
  };
  b.onclick = () => {
    VOX.on = !VOX.on;
    try {
      localStorage.setItem("dc-voices", VOX.on ? "1" : "0");
    } catch (e) {}
    draw();
    if (VOX.on) voxPage(text, 100);
    else voxStop();
  };
  draw();
}
// iPhones only let a player speak by itself once it was touched during a click
function voxUnlock() {
  if (!VOX.el) voxEl().load();
}
addEventListener("pointerdown", voxUnlock, { once: true });
addEventListener("keydown", voxUnlock, { once: true });
// nobody talks to an empty room: a hidden tab pauses the line, and it goes on when the book is seen again
document.addEventListener("visibilitychange", () => {
  if (!VOX.line || !VOX.el) return;
  if (document.hidden) VOX.el.pause();
  else VOX.el.play().catch(() => {});
});
