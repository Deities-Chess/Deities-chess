// Deities Chess · Ambient music
// A slow, majestic medieval tune played live with Web Audio (no sound files): an organ drone in D, a soft string
// pad, a lute picking the chords, a recorder playing the melody and a frame drum on the first beat, in 3/4 time.
// It starts after the first click or key press (browsers forbid sound before that), fades out when the game's
// sound is muted, the tab is hidden or the music button is turned off, and goes quieter while someone speaks.

const MUS = { on: true, playing: false, bus: null, rev: null, nodes: [], timer: 0, bar: 0, next: 0, duck: 1 };
try {
  MUS.on = localStorage.getItem("dc-music") !== "0";
} catch (e) {}

const MBPM = 66,
  MBEAT = 60 / MBPM;
const mhz = (m) => 440 * Math.pow(2, (m - 69) / 12);
// 16 bars of chords in D Dorian: the root and the triad (MIDI numbers)
const MCH = [
  [50, [62, 65, 69]], // Dm
  [48, [60, 64, 67]], // C
  [50, [62, 65, 69]], // Dm
  [45, [57, 60, 64]], // Am
  [41, [57, 60, 65]], // F
  [48, [60, 64, 67]], // C
  [43, [59, 62, 67]], // G
  [45, [57, 61, 64]], // A (major, leading home)
  [50, [62, 65, 69]], // Dm
  [46, [58, 62, 65]], // Bb
  [48, [60, 64, 67]], // C
  [45, [57, 60, 64]], // Am
  [46, [58, 62, 65]], // Bb
  [48, [60, 64, 67]], // C
  [45, [57, 61, 64]], // A
  [50, [62, 65, 69]], // Dm
];
// the recorder melody: per bar, notes as [beat offset, length in beats, MIDI note]; 0 notes = rest
const MMEL = [
  [
    [0, 2, 74],
    [2, 1, 72],
  ],
  [
    [0, 1, 72],
    [1, 1, 71],
    [2, 1, 69],
  ],
  [[0, 3, 69]],
  [
    [0, 1.5, 67],
    [1.5, 0.5, 69],
    [2, 1, 72],
  ],
  [
    [0, 2, 69],
    [2, 1, 72],
  ],
  [
    [0, 1, 76],
    [1, 1, 74],
    [2, 1, 72],
  ],
  [
    [0, 1, 71],
    [1, 1, 72],
    [2, 1, 74],
  ],
  [[0, 3, 73]],
  [
    [0, 2, 74],
    [2, 1, 77],
  ],
  [
    [0, 1.5, 77],
    [1.5, 0.5, 76],
    [2, 1, 74],
  ],
  [
    [0, 2, 76],
    [2, 1, 72],
  ],
  [[0, 3, 72]],
  [
    [0, 1, 74],
    [1, 1, 72],
    [2, 1, 70],
  ],
  [
    [0, 1, 69],
    [1, 1, 67],
    [2, 1, 69],
  ],
  [
    [0, 1.5, 69],
    [1.5, 1.5, 73],
  ],
  [[0, 3, 74]],
];
function musImpulse(c) {
  const len = Math.floor(c.sampleRate * 3),
    b = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
  }
  return b;
}
function musBuild(c) {
  const bus = c.createGain();
  bus.gain.value = 0;
  bus.connect(c.destination);
  const dry = c.createGain();
  dry.gain.value = 0.75;
  dry.connect(bus);
  const rev = c.createConvolver();
  rev.buffer = musImpulse(c);
  const wet = c.createGain();
  wet.gain.value = 0.55;
  rev.connect(wet).connect(bus);
  MUS.bus = bus;
  MUS.dry = dry;
  MUS.rev = rev;
  // the organ drone: an open fifth D and A, softly breathing
  const dl = c.createBiquadFilter();
  dl.type = "lowpass";
  dl.frequency.value = 520;
  const dg = c.createGain();
  dg.gain.value = 0.05;
  dl.connect(dg);
  dg.connect(dry);
  dg.connect(rev);
  for (const [m, det] of [
    [38, 0],
    [45, 4],
    [50, -5],
  ]) {
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = mhz(m);
    o.detune.value = det;
    o.connect(dl);
    o.start();
    MUS.nodes.push(o);
  }
  const lfo = c.createOscillator(),
    lg = c.createGain();
  lfo.frequency.value = 0.07;
  lg.gain.value = 0.018;
  lfo.connect(lg).connect(dg.gain);
  lfo.start();
  MUS.nodes.push(lfo);
}
// one note: kind is "pad", "lute", "rec" or "drum"
function musNote(c, kind, m, t, dur) {
  const out = c.createGain(),
    send = (n) => {
      n.connect(MUS.dry);
      n.connect(MUS.rev);
    };
  if (kind === "drum") {
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.3);
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.22, t + 0.01);
    out.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    o.connect(out);
    send(out);
    o.start(t);
    o.stop(t + 0.7);
    return;
  }
  const f = mhz(m);
  if (kind === "pad") {
    for (const det of [-6, 6]) {
      const o = c.createOscillator();
      o.type = "triangle";
      o.frequency.value = f;
      o.detune.value = det;
      o.connect(out);
      o.start(t);
      o.stop(t + dur + 1.6);
    }
    out.gain.setValueAtTime(0.0001, t);
    out.gain.linearRampToValueAtTime(0.022, t + 0.9);
    out.gain.setValueAtTime(0.022, t + dur);
    out.gain.linearRampToValueAtTime(0.0001, t + dur + 1.5);
    send(out);
    return;
  }
  if (kind === "lute") {
    const o = c.createOscillator(),
      lp = c.createBiquadFilter();
    o.type = "sawtooth";
    o.frequency.value = f;
    lp.type = "lowpass";
    lp.Q.value = 2;
    lp.frequency.setValueAtTime(3200, t);
    lp.frequency.exponentialRampToValueAtTime(420, t + 0.5);
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.05, t + 0.006);
    out.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    o.connect(lp).connect(out);
    send(out);
    o.start(t);
    o.stop(t + 1.5);
    return;
  }
  // the recorder: a breathy sine with a little vibrato
  const o = c.createOscillator(),
    o2 = c.createOscillator(),
    g2 = c.createGain(),
    vib = c.createOscillator(),
    vg = c.createGain();
  o.type = "sine";
  o2.type = "triangle";
  o.frequency.value = o2.frequency.value = f;
  g2.gain.value = 0.25;
  vib.frequency.value = 5.2;
  vg.gain.value = f * 0.006;
  vib.connect(vg);
  vg.connect(o.frequency);
  vg.connect(o2.frequency);
  o.connect(out);
  o2.connect(g2).connect(out);
  const L = dur * MBEAT;
  out.gain.setValueAtTime(0.0001, t);
  out.gain.linearRampToValueAtTime(0.045, t + 0.08);
  out.gain.setValueAtTime(0.04, t + Math.max(0.1, L - 0.12));
  out.gain.linearRampToValueAtTime(0.0001, t + L + 0.15);
  send(out);
  for (const x of [o, o2, vib]) {
    x.start(t);
    x.stop(t + L + 0.25);
  }
}
function musBar(c, i, t) {
  const [root, tri] = MCH[i % 16],
    second = Math.floor(i / 16) % 2 === 1; // every other round the recorder joins
  musNote(c, "drum", 0, t);
  if (i % 4 === 3) musNote(c, "drum", 0, t + 2 * MBEAT);
  for (const m of tri) musNote(c, "pad", m - 12, t, 3 * MBEAT);
  // the lute picks root, fifth and the chord on each half beat
  const pat = [root, tri[0], tri[1], tri[2], tri[1], tri[0]];
  pat.forEach((m, k) => musNote(c, "lute", m, t + k * MBEAT * 0.5));
  if (second || i % 16 >= 8) for (const [b, d, m] of MMEL[i % 16]) musNote(c, "rec", m, t + b * MBEAT, d);
}
function musTick() {
  const c = ac;
  if (!c || !MUS.playing) return;
  // quieter while Valerie or the Deity speaks
  let speaking = false;
  try {
    speaking = "speechSynthesis" in window && speechSynthesis.speaking;
  } catch (e) {}
  const want = (speaking ? 0.35 : 1) * 0.55;
  if (Math.abs(want - MUS.duck) > 0.01) {
    MUS.duck = want;
    MUS.bus.gain.cancelScheduledValues(c.currentTime);
    MUS.bus.gain.setTargetAtTime(want, c.currentTime, 0.4);
  }
  if (MUS.next < c.currentTime) MUS.next = c.currentTime + 0.1;
  while (MUS.next < c.currentTime + 1.2) {
    musBar(c, MUS.bar++, MUS.next);
    MUS.next += 3 * MBEAT;
  }
}
const musWanted = () => MUS.on && !muted && !document.hidden && !window.NO_MUSIC;
function musStart() {
  const c = actx();
  if (!c || MUS.playing || !musWanted() || c.state !== "running") return;
  if (!MUS.bus) musBuild(c);
  MUS.playing = true;
  MUS.duck = 0;
  MUS.next = c.currentTime + 0.15;
  musTick();
  MUS.timer = setInterval(musTick, 250);
}
function musStop() {
  if (!MUS.playing) return;
  MUS.playing = false;
  clearInterval(MUS.timer);
  const c = ac;
  if (c && MUS.bus) {
    MUS.bus.gain.cancelScheduledValues(c.currentTime);
    MUS.bus.gain.setTargetAtTime(0, c.currentTime, 0.5);
  }
}
// keep the music in step with the mute button, the music button and the tab being visible
function musSync() {
  if (musWanted()) musStart();
  else musStop();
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
  actx();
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
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", musButton);
else musButton();
