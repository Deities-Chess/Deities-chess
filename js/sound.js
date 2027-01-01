// Deities Chess · Sound effects
/* ---------- sound ---------- */
let ac = null,
  nb = null,
  muted = false,
  acOff = 0;
try {
  muted = localStorage.getItem("dc-muted") === "1";
} catch (e) {}
function actx() {
  try {
    if (!ac) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return null;
      ac = new A();
    }
    if (ac.state === "suspended") ac.resume().catch(() => {});
    // an open sound engine keeps the computer's audio awake even in silence: close it once the sounds have ended
    // (the longest lasts about 3 seconds)
    clearTimeout(acOff);
    acOff = setTimeout(() => ac && ac.state === "running" && ac.suspend().catch(() => {}), 6000);
  } catch (e) {
    ac = null;
  }
  return ac;
}
document.addEventListener("pointerdown", actx, { passive: true });
document.addEventListener("keydown", actx);
function tone(f, t, d, o = {}) {
  const c = ac,
    T = c.currentTime + t,
    os = c.createOscillator(),
    v = c.createGain();
  os.type = o.type || "sine";
  os.frequency.setValueAtTime(f, T);
  if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, T + d);
  v.gain.setValueAtTime(0.0001, T);
  v.gain.linearRampToValueAtTime(o.g || 0.2, T + (o.a || 0.005));
  v.gain.exponentialRampToValueAtTime(0.0001, T + d);
  os.connect(v);
  v.connect(c.destination);
  os.start(T);
  os.stop(T + d + 0.05);
}
function noise(t, d, o = {}) {
  const c = ac,
    T = c.currentTime + t;
  if (!nb) {
    nb = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const x = nb.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
  }
  const s = c.createBufferSource();
  s.buffer = nb;
  s.loop = true;
  const fl = c.createBiquadFilter();
  fl.type = o.type || "bandpass";
  fl.Q.value = o.q || 1;
  fl.frequency.setValueAtTime(o.f || 1000, T);
  if (o.to) fl.frequency.exponentialRampToValueAtTime(o.to, T + d);
  const v = c.createGain();
  v.gain.setValueAtTime(0.0001, T);
  v.gain.linearRampToValueAtTime(o.g || 0.2, T + 0.01);
  v.gain.exponentialRampToValueAtTime(0.0001, T + d);
  s.connect(fl);
  fl.connect(v);
  v.connect(c.destination);
  s.start(T);
  s.stop(T + d + 0.05);
}
const SFX = {
  move() {
    noise(0, 0.09, { g: 0.5, f: 1800, q: 2 });
    tone(190, 0, 0.08, { type: "triangle", g: 0.15 });
  },
  // a heavy piece is set down: hooves or stone
  step() {
    noise(0, 0.08, { g: 0.4, f: 900, q: 1.4 });
    tone(130, 0, 0.16, { type: "sine", g: 0.3, to: 62, a: 0.003 });
    tone(210, 0.05, 0.07, { type: "triangle", g: 0.1 });
  },
  // the blow of an ability: a crack, then a depth that is felt more than heard
  boom() {
    noise(0, 0.05, { g: 0.7, type: "highpass", f: 1800, q: 0.6 });
    noise(0, 0.5, { g: 0.8, f: 260, to: 70, q: 0.5 });
    tone(118, 0, 0.75, { g: 0.6, to: 31, a: 0.002 });
    tone(58, 0.02, 1.1, { type: "triangle", g: 0.3, to: 28 });
    noise(0.08, 1, { g: 0.12, f: 420, to: 120, q: 0.5 });
  },
  // the same for an ordinary capture, short
  thud() {
    tone(120, 0, 0.26, { g: 0.42, to: 42, a: 0.002 });
    noise(0, 0.14, { g: 0.35, f: 240, to: 90, q: 0.6 });
  },
  // a blade is drawn: steel that sings upwards
  draw() {
    noise(0, 0.42, { g: 0.2, f: 2600, to: 7600, q: 3 });
    tone(2100, 0.06, 0.7, { g: 0.03, to: 3150, a: 0.1 });
  },
  // a card that cuts
  cut() {
    noise(0, 0.1, { g: 0.45, f: 2400, to: 6400, q: 1 });
    noise(0.05, 0.05, { g: 0.4, f: 900, q: 1.4 });
    tone(1900, 0.05, 0.16, { type: "triangle", g: 0.05, to: 1500 });
  },
  // the fire of the forge rushes up
  forge() {
    noise(0, 0.75, { g: 0.32, f: 160, to: 1300, q: 0.7 });
    tone(55, 0, 0.8, { type: "sawtooth", g: 0.05, to: 110, a: 0.3 });
  },
  // halberd on halberd
  clang() {
    noise(0, 0.06, { g: 0.5, type: "highpass", f: 2600, q: 0.7 });
    [830, 1370, 2210, 3190].forEach((f, i) => tone(f, 0, 0.9 - i * 0.16, { type: "triangle", g: 0.09 - i * 0.017, to: f * 0.985, a: 0.002 }));
  },
  // iron on stone: a gate or a shield closes
  gate() {
    noise(0, 0.12, { g: 0.4, f: 500, q: 0.8 });
    tone(98, 0, 0.4, { type: "triangle", g: 0.3, to: 60 });
    tone(740, 0.01, 0.6, { type: "triangle", g: 0.06, to: 715 });
  },
  // a bowstring is drawn, creaks and is let go
  bow() {
    for (let i = 0; i < 5; i++) noise(i * 0.045, 0.03, { g: 0.1, f: 500 + i * 90, q: 6 });
    tone(196, 0.24, 0.3, { type: "triangle", g: 0.18, to: 150, a: 0.002 });
    noise(0.24, 0.3, { g: 0.22, f: 1200, to: 4200, q: 0.8 });
  },
  // the string is drawn, without the shot (js/aim.js)
  string() {
    for (let i = 0; i < 4; i++) noise(i * 0.04, 0.03, { g: 0.09, f: 480 + i * 110, q: 6 });
  },
  // the string is let go
  loose() {
    tone(196, 0, 0.3, { type: "triangle", g: 0.2, to: 150, a: 0.002 });
    noise(0, 0.3, { g: 0.26, f: 1200, to: 4200, q: 0.8 });
  },
  // the Horse Smith takes aim: the fire breathes, a gallop, and an iron ring falls into place
  aim() {
    noise(0, 0.6, { g: 0.26, f: 160, to: 1200, q: 0.7 });
    [0.1, 0.17, 0.24, 0.36, 0.43].forEach((d, k) => {
      noise(d, 0.06, { g: 0.26, f: 420 + (k % 3) * 90, q: 1.6 });
      tone(110, d, 0.08, { type: "sine", g: 0.16, to: 60 });
    });
    noise(0.5, 0.08, { g: 0.4, f: 2600 });
    tone(1180, 0.5, 0.9, { type: "triangle", g: 0.13, to: 1140 });
    tone(2480, 0.5, 0.6, { g: 0.05 });
  },
  // the Jester takes aim: cards are riffled and fanned
  riffle() {
    for (let i = 0; i < 14; i++) noise(i * 0.032, 0.05, { g: 0.26, f: 340 + i * 30, q: 1 });
    [523, 659, 988].forEach((f, i) => tone(f, 0.42 + i * 0.07, 0.24, { type: "square", g: 0.05 }));
  },
  poof() {
    noise(0, 0.3, { g: 0.35, f: 1500, to: 260, q: 0.6 });
    [784, 1175].forEach((f, i) => tone(f, 0.05 + i * 0.07, 0.25, { type: "square", g: 0.045 }));
  },
  gallop() {
    for (let i = 0; i < 4; i++)
      [0, 0.07, 0.14].forEach((d, k) => {
        noise(i * 0.24 + d, 0.06, { g: 0.26, f: 420 + k * 90, q: 1.6 });
        tone(110 + k * 14, i * 0.24 + d, 0.08, { type: "sine", g: 0.16, to: 60 });
      });
  },
  capture() {
    // a crisp contact click, woody knock and chesty thud layered into one satisfying "thock"
    noise(0, 0.03, { g: 0.42, type: "highpass", f: 2500, q: 0.8 });
    noise(0, 0.085, { g: 0.32, type: "bandpass", f: 1400, to: 420, q: 1.05 });
    tone(440, 0, 0.075, { type: "triangle", g: 0.2, to: 185, a: 0.002 });
    tone(610, 0.004, 0.06, { type: "sine", g: 0.09, to: 430, a: 0.002 });
    tone(148, 0, 0.24, { type: "sine", g: 0.34, to: 54, a: 0.003 });
  },
  check() {
    tone(880, 0, 0.18, { type: "square", g: 0.06 });
    tone(1175, 0.12, 0.28, { type: "square", g: 0.06 });
  },
  over() {
    [262, 330, 392, 523].forEach((f, i) => tone(f, i * 0.13, 1.5, { type: "triangle", g: 0.12 }));
  },
  chime() {
    tone(660, 0, 0.35, { g: 0.12 });
    tone(990, 0.09, 0.45, { g: 0.1 });
  },
  card() {
    noise(0, 0.11, { g: 0.17, f: 1900, to: 640, q: 0.55 });
    noise(0.014, 0.06, { g: 0.065, type: "highpass", f: 2700, q: 0.6 });
  },
  pick() {
    noise(0, 0.12, { g: 0.45, f: 1100, to: 2400, q: 1.2 });
    tone(520, 0.02, 0.12, { type: "triangle", g: 0.08 });
    tone(780, 0.06, 0.18, { type: "triangle", g: 0.06 });
  },
  mate() {
    tone(880, 0, 0.18, { type: "square", g: 0.05 });
    tone(1175, 0.1, 0.25, { type: "square", g: 0.05 });
    tone(70, 0.5, 1.4, { type: "sine", g: 0.45, to: 38 });
    noise(0.5, 0.6, { g: 0.5, f: 300, to: 80, q: 0.8 });
    [523, 415, 349, 262].forEach((f, i) => tone(f, 1.25 + i * 0.11, 1.3, { type: "triangle", g: 0.1 }));
  },
  cupid() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.07, 0.7, { type: "triangle", g: 0.1 }));
    tone(1568, 0.45, 0.9, { g: 0.06 });
  },
  guard() {
    [784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.4, { type: "triangle", g: 0.1 }));
  },
  assassin() {
    noise(0, 0.35, { g: 0.6, f: 500, to: 6000, q: 0.8 });
    tone(2400, 0.2, 0.7, { g: 0.07, to: 2250 });
    tone(3600, 0.2, 0.5, { g: 0.04 });
  },
  // a blade drawn and swung: a rising whoosh, the ring of steel and a low thud
  slash() {
    noise(0, 0.42, { g: 0.7, f: 380, to: 5200, q: 0.7 });
    noise(0.3, 0.18, { g: 0.5, type: "highpass", f: 3200, q: 0.6 });
    tone(2900, 0.32, 0.9, { g: 0.06, to: 2780 });
    tone(4350, 0.32, 0.6, { g: 0.035 });
    tone(110, 0.34, 0.35, { type: "sine", g: 0.35, to: 45 });
  },
  // a great sword falling: a long whoosh, then the impact
  sword() {
    tone(1320, 0.2, 0.9, { g: 0.03, a: 0.3 });
    noise(1.08, 0.34, { g: 0.5, f: 300, to: 4200, q: 0.6 });
    noise(1.39, 0.3, { g: 0.85, f: 220, q: 0.7 });
    tone(64, 1.39, 0.9, { type: "triangle", g: 0.5, to: 32 });
    tone(1760, 1.41, 1.6, { g: 0.07, to: 1700 });
    tone(2640, 1.41, 1.1, { g: 0.04 });
  },
  // a ghostly glide: airy rising and falling tones
  ghost() {
    noise(0, 1.1, { g: 0.12, f: 900, to: 300, q: 2 });
    [392, 466, 587].forEach((f, i) =>
      tone(f, i * 0.12, 1.2, { type: "sine", g: 0.05, a: 0.3, to: f * 0.94 }),
    );
  },
  martyr() {
    [220, 277, 330, 440].forEach((f, i) => tone(f, 0.05 * i, 2.1, { type: "sawtooth", g: 0.03, a: 0.45 }));
    tone(880, 0, 2.3, { g: 0.08 });
    tone(1320, 0.03, 1.9, { g: 0.04 });
  },
  joker() {
    for (let i = 0; i < 14; i++) noise(i * 0.05, 0.06, { g: 0.35, f: 320, q: 1 });
    [392, 523, 659, 784].forEach((f, i) =>
      tone(f, 0.75 + i * 0.1, i === 3 ? 0.9 : 0.22, { type: "square", g: 0.07 }),
    );
  },
  jokerSmall() {
    [659, 784, 988].forEach((f, i) => tone(f, i * 0.06, 0.22, { type: "square", g: 0.06 }));
  },
  horse() {
    noise(0, 0.08, { g: 0.5, f: 3000 });
    tone(1200, 0, 0.8, { type: "triangle", g: 0.15, to: 1150 });
    tone(2100, 0, 0.55, { g: 0.07 });
  },
  escort() {
    tone(294, 0, 0.35, { type: "sawtooth", g: 0.06 });
    tone(392, 0.25, 0.7, { type: "sawtooth", g: 0.06 });
  },
  hammer() {
    noise(0.3, 0.12, { g: 0.6, f: 400, q: 0.7, to: 2500 });
    tone(70, 0.33, 0.45, { type: "triangle", g: 0.45, to: 40 });
    noise(0.33, 0.25, { g: 0.8, f: 180, q: 0.8 });
    tone(1180, 0.34, 1.2, { type: "triangle", g: 0.16, to: 1130 });
    tone(2480, 0.34, 0.8, { g: 0.07 });
  },
  recharge() {
    tone(980, 0, 0.9, { type: "triangle", g: 0.12 });
    [523, 784, 1047].forEach((f, i) => tone(f, 0.15 + i * 0.09, 0.5, { g: 0.08 }));
  },
  // the Minstrel touches his lute
  lute() {
    [294, 440, 587, 740].forEach((f, i) => (tone(f, i * 0.06, 1.3, { type: "triangle", g: 0.12, a: 0.003 }), tone(f * 2, i * 0.06, 0.5, { g: 0.03, a: 0.002 })));
  },
  // his song, and the sleep that comes with it
  lullaby() {
    [587, 740, 880, 740, 587, 494, 440].forEach((f, i) => (tone(f, i * 0.16, 1, { type: "triangle", g: 0.11, a: 0.003 }), tone(f / 2, i * 0.16, 1.2, { g: 0.05 })));
    [220, 294, 370].forEach((f) => tone(f, 1.15, 2.2, { g: 0.06, a: 0.3 }));
  },
  // somebody wakes
  wake() {
    [440, 587, 880].forEach((f, i) => tone(f, i * 0.07, 0.4, { type: "triangle", g: 0.09 }));
  },
  // something answers from below
  dread() {
    [55, 58.3, 82].forEach((f, i) => tone(f, i * 0.1, 2, { type: "sawtooth", g: 0.06, a: 0.5 }));
    noise(0, 1.8, { g: 0.12, type: "lowpass", f: 200, to: 90, q: 1 });
  },
  // a shadow comes or goes
  shade() {
    noise(0, 0.9, { g: 0.22, f: 1400, to: 180, q: 1.2 });
    tone(330, 0, 0.9, { g: 0.07, to: 110, a: 0.05 });
    tone(349, 0.04, 0.9, { g: 0.05, to: 116, a: 0.05 });
  },
  ascend() {
    [262, 330, 392, 523, 659, 784, 1047].forEach((f, i) =>
      tone(f, i * 0.11, 1.2, { type: "triangle", g: 0.08 }),
    );
    noise(0, 1.6, { g: 0.12, f: 6000, q: 0.5, type: "highpass" });
    tone(1568, 0.8, 1.6, { g: 0.05 });
  },
};
function sfx(k) {
  if (muted || !SFX[k]) return;
  const c = actx();
  if (!c) return;
  try {
    SFX[k]();
  } catch (e) {}
}
