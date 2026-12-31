// Deities Chess · The pictures of the bonus story, Reficul's side
//
// The people and places are in js/campaign-heaven.js, the helpers (caMan, caMotes ...) in the files before it.

const caBigRef = (x, y, s, h, cls = "a-breathe", css = "") => caMan(x, y, s, h, cls, css, 400, 610);
// a star he has just lit
const caLit = (x, y, s, i) => caBit(x - 40 * s, y - 40 * s, 80 * s, 80 * s, caE(x, y, 38 * s, 38 * s, "url(#k-moon)") + caP(`M${x} ${n1(y - 22 * s)}l${n1(5 * s)} ${n1(17 * s)} ${n1(17 * s)} ${n1(5 * s)}-${n1(17 * s)} ${n1(5 * s)}-${n1(5 * s)} ${n1(17 * s)}-${n1(5 * s)}-${n1(17 * s)}-${n1(17 * s)}-${n1(5 * s)} ${n1(17 * s)}-${n1(5 * s)}z`, "#fffbe6"), "a-starlit", `--i:${i}`);
// a slab of black stone with a chessboard on it, seen from the front
const caStoneBoard = (x, y, s) => {
  let b = caP("M-230 0L-190-54H190L230 0V26H-230z", "url(#k-rockU)", "#08040a", 5) + caP("M-120 26L-90 130H90L120 26z", "url(#k-rockU)", "#08040a", 5);
  const X = (c, t) => c * (38 + t * 9);
  for (let q = 0; q < 4; q++) for (let c = -4; c < 4; c++) { const t0 = q / 4, t1 = (q + 1) / 4, a = -50 + t0 * 46, z = -50 + t1 * 46; b += `<path d="M${n1(X(c, t0))} ${n1(a)}L${n1(X(c + 1, t0))} ${n1(a)}L${n1(X(c + 1, t1))} ${n1(z)}L${n1(X(c, t1))} ${n1(z)}z" fill="${(q + c) % 2 ? "#5a2430" : "#cbb7a6"}"/>`; }
  return caG(x, y, s, b);
};
const caPawn = (x, y, s, f, k) => caG(x, y, s, caP("M-14 0q0-8 6-10 2-18-2-26h20q-4 8-2 26 6 2 6 10z", f, k, 3) + `<circle cy="-44" r="11" fill="${f}" stroke="${k}" stroke-width="3"/>`);
const caKingP = (x, y, s, f, k) => caG(x, y, s, caP("M-17 0q0-9 7-11 3-30-3-44H13q-6 14-3 44 7 2 7 11zM-15-55C-24-72 0-76 0-66 0-76 24-72 15-55z", f, k, 3) + caP("M0-70v-20M-8-82H8", "none", k, 5));

Object.assign(CA_SCENES, {
  starlight() {
    const r = caRnd(12);
    let h = `<rect width="1200" height="675" fill="url(#k-summit)"/>` + caBrush(r, 90, -60, 0, 1150, 520, ["#6a7cc4", "#070b24", "#3a3f8a"], 0.14, 380) + caStars(r, 60, 420, 1.5) + caCloudBank(600, 1.7, "#4a5a94", 0.9) + caCloudBank(650, 2, "#7f90c8");
    return (
      caLayer(h, "p2") + [[110, 130, 1], [230, 250, 0.7], [330, 90, 0.8], [180, 400, 0.9], [420, 210, 1.1], [60, 300, 0.6], [350, 340, 0.7], [470, 420, 1.2]].map(([x, y, s], i) => caLit(x, y, s, i)).join("") +
      caBit(400, -20, 780, 690, `<g transform="translate(850 640) rotate(-13)">${caG(0, 0, 0.98, caRefW())}</g>`, "a-hover") + caMotes(14, "#ffe9a0", 4) + caVig()
    );
  },
  // the child who prays to his star
  prayer() {
    const r = caRnd(45),
      child = caValKneel().replace(caCrownS(0, -40, 1), "").replace(/url\(#k-dress\)/g, "#8a6a4a").replace(/url\(#k-gold\)/g, "#5f4630").replace(/#1c3486/g, "#4a3424").replace(/url\(#k-hair\)/g, "#5a3a26").replace(/#f2a56a/g, "#8a6040");
    let h = `<rect width="1200" height="675" fill="url(#k-night)"/>` + caBrush(r, 80, -60, 0, 1150, 400, ["#4a5890", "#0a1028", "#5a4a86"], 0.14, 360) + caStars(r, 70, 340, 1.5) + caP("M0 440L180 360 360 420 560 340 760 410 980 330 1200 400V560H0z", "#1c2444") + caP("M0 520Q340 440 700 500T1200 480V675H0z", "#2a2636", "#0c0a14", 3) + caBrush(r, 40, 0, 510, 1150, 660, ["#4a4058", "#100c14"], 0.3, 160);
    h += caP("M800 60L330 640H640z", "#dfe8ff", "", 0, 'opacity=".13"') + caRuin(r, 990, 560, 1.9) + caRuin(r, 1130, 520, 1.1) + caRuin(r, 130, 520, 1.1);
    return caLayer(h, "p2") + caSmoke(1010, 420, 1.1, 0, 5) + caSmoke(130, 440, 0.7, 1, 5) + caBit(680, -60, 240, 240, caE(800, 60, 118, 118, "url(#k-moon)"), "a-flick") + caLit(800, 60, 2.2, 0) + caLayer(caE(480, 636, 210, 26, "url(#k-moon)", 0.6)) + caBit(350, 370, 260, 290, caG(470, 640, 1.1, child), "a-breathe") + caVig();
  },
  // two old friends on Olympus. beat 1: a candle goes out
  keeper() {
    return (
      caLayer(caTemple({ noflip: 1 }), "p2") + caBit(330, 210, 540, 330, caE(600, 380, 260, 160, "url(#k-glow)", 0.8), "a-flick") + `<div class="ly x1">` + caBigRef(400, 655, 0.94, caRefW()) + `</div><div class="ly n1">` + caBigRef(400, 655, 0.94, caRefW({ face: "sad" })) + `</div>` + caMan(870, 652, 1.24, caMartyr({ look: 1 }), "a-breathe", "--i:1", 130, 400) + caMotes(16, "#ffe9a0", 6) +
      caShadeAll("#060a22", 0.5).replace('class="ly', 'class="ly n1') + `<div class="ly n1">` + caGlowBit(640, 560, 150, "url(#k-cold)") + caBit(570, 380, 140, 280, caCandle(640, 650, 3.4, { out: true })) + caBit(600, 470, 80, 90, caP("M640 550q-22-22 0-40t0-36", "none", "#cfd6ea", 5, 'opacity=".7"'), "a-hover") + `</div>` + caVig()
    );
  },
  // beat 1: the crown
  vanity() {
    const glass = (o) => `<g clip-path="url(#k-mir5)">${caE(600, 240, 150, 150, "url(#k-sun)", 0.9)}${caG(600, 540, 0.6, caRefW(o))}</g>`;
    return (
      `<svg width="0" height="0" style="position:absolute"><defs><clipPath id="k-mir5"><path d="M510 450V234C510 168 554 130 600 130S690 168 690 234V450z"/></clipPath></defs></svg>` +
      caLayer(caHeaven({ mirror: 1 }), "p2") + caLayer(glass({}), "x1") + caLayer(glass({ face: "proud", crown: 1 }), "n1") +
      `<div class="ly x1">` + caBigRef(225, 690, 0.84, caRefW()) + `</div><div class="ly n1">` + caBigRef(225, 690, 0.84, caRefW({ face: "proud", crown: 1 })) + `</div>` + caMotes(16, "#fff6d6", 8) + caVig()
    );
  },
  // beat 1: the angels bow
  usurper() {
    return (
      caLayer(caHeaven(), "p2") + caGlowBit(600, 240, 260, "url(#k-sun)") + caBigRef(600, 520, 0.72, caRefW({ face: "proud", crown: 1 })) +
      [[150, 690, 0.86, -8, "#8a5a34"], [390, 706, 0.94, -6, "#d9a24a"], [810, 706, 0.94, 6, "#4a3226"], [1050, 690, 0.86, 8, "#b04f22"]].map(([x, y, s, bow, hair], i) => `<div class="ly n1">` + caMan(x, y, s, caAngel({ bow, hair }), "a-comeup", `animation-delay:${0.2 + i * 0.25}s`, 230, 330) + `</div>`).join("") + caMotes(14, "#fff6d6", 18) + caVig()
    );
  },
  warning() {
    return caLayer(caHeaven({ gods: false }), "p2") + caBigRef(770, 640, 0.98, caRefW({ face: "proud", crown: 1 })) + caMan(290, 654, 1.28, caMartyr({ look: 1 }), "a-breathe", "--i:1", 130, 400) + caMotes(12, "#fff6d6", 28) + caVig();
  },
  rule9() {
    return (
      caRuleBg(["#d8a94a", "#5a1622"], "url(#k-sun)") + caRuleFig(caMartyr({ look: 1 }), 1.3) + caPiece("♟", 0, 2, true) + caPiece("♚", 4, 0, false) + caPiece("♟", 3, 1, false) +
      caSq(3, 2, caE(890, 292, 56, 56, "url(#k-glow)") + caPc("♝", 3, 2, false), "a-armed") + caPiece("♛", 1, 2, true, "a-qtake") + caBoom(3, 2, "a-mboom") + caVig()
    );
  },
  // beat 1: the halo cracks
  victory9() {
    const bolt = (x, y, i) => caBit(x - 30, y - 30, 60, 60, `<g transform="translate(${x} ${y})">${caP("M-18-8q18-14 36 0", "none", "#8a5a10", 11) + caP("M-18-8q18-14 36 0", "none", "#f2c14e", 6)}</g>`, "a-shard", `--dx:${[-160, 180, 40][i]}%;--dy:${[60, 40, -150][i]}%;--r:${[-120, 140, 60][i]}deg`);
    return (
      caLayer(caHeaven({ gods: false }), "p2") + caShadeAll("#3a0c1c", 0.45).replace('class="ly', 'class="ly n1') + caMan(250, 654, 1.16, caMartyr({ arms: "open", look: 1 }), "a-breathe", "", 150, 400) +
      `<div class="ly x1">` + caBigRef(720, 640, 0.98, caRefW({ face: "proud", crown: 1 })) + `</div>` + `<div class="ly n1">` + caGlowBit(720, 120, 200, "url(#k-redg)") + caBigRef(720, 640, 0.98, caRefW({ halo: "cracked", face: "sad" }), "a-sob") + [[680, 104, 0], [770, 104, 1], [724, 90, 2]].map(([x, y, i]) => bolt(x, y, i)).join("") + `</div>` + caMotes(12, "#ffd98a", 38) + caVig()
    );
  },
  // beat 1: only darkness is left in the glass
  shatter() {
    const r = caRnd(66);
    let cracks = "";
    for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2 + r(-0.1, 0.1), q = r(150, 330); cracks += `M600 300L${n1(600 + Math.cos(a) * q * 0.5 + r(-10, 10))} ${n1(300 + Math.sin(a) * q * 0.5)}L${n1(600 + Math.cos(a) * q)} ${n1(300 + Math.sin(a) * q)}`; }
    const shard = (i) => { const a = (i / 12) * Math.PI * 2, x = 600 + Math.cos(a) * 70, y = 300 + Math.sin(a) * 110; return caBit(x - 50, y - 50, 100, 100, `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${i * 47})">${caP("M-30-26L22-34 34 10-8 36z", "url(#k-mirW)", "#fff", 3)}</g>`, "a-shard", `animation-delay:.7s;--dx:${n1(Math.cos(a) * 420)}%;--dy:${n1(Math.sin(a) * 330)}%;--r:${i * 61 - 300}deg`); };
    return (
      caLayer(caHeaven({ mirror: "dark" }), "p2") + caShadeAll("#2a0c2c", 0.35) + caGlowBit(600, 300, 240, "url(#k-hell)") + caLayer(caP(cracks, "none", "#fff", 5, 'opacity=".9"') + caP(cracks, "none", "#8fb4ff", 2)) +
      caBit(250, -60, 700, 700, `<g transform="translate(600 330) rotate(24) scale(.8)">${caG(0, 300, 1, caRefW({ halo: false, burn: 1, face: "sad" }))}</g>`, "a-suckin") + [...Array(12)].map((_, i) => shard(i)).join("") +
      caMan(170, 660, 1.1, caMartyr({ arms: "open", look: 1 }), "a-breathe", "", 150, 400) + caVig()
    );
  },
  plunge() {
    const r = caRnd(23);
    let h = `<rect width="1200" height="675" fill="url(#k-deep)"/>` + caE(600, -40, 460, 260, "url(#k-sun)", 0.9) + caE(600, 700, 760, 260, "url(#k-hell)", 0.8);
    for (let i = 0; i < 60; i++) { const x = r(0, 1200), y = r(-40, 560), l = r(60, 220); h += caP(`M${n1(x)} ${n1(y)}v${n1(l)}`, "none", r() < 0.4 ? "#ffb070" : "#8a5a9a", r(1.5, 4), `opacity="${n1(r(1, 4)) / 10}"`); }
    h += caP("M-20-20H150L110 160 170 330 90 520 130 700H-20zM1220-20H1050L1100 180 1030 350 1110 520 1070 700H1220z", "url(#k-rockU)", "#08040a", 5);
    const ember = [...Array(12)].map((_, i) => { const x = r(330, 870), y = r(40, 420); return caBit(x - 20, y - 24, 40, 60, caFeather(x, y - 14, 44, r(-60, 60), 8, "url(#k-fthB)"), "a-upfly", `--i:${i}`); }).join("");
    return (
      caLayer(h, "p2") + ember + caGlowBit(600, 330, 330, "url(#k-hell)") + `<div class="ly a-tumble">` + caBit(210, -30, 780, 740, `<g transform="translate(600 330) rotate(157) scale(.92)">${caG(0, 300, 1, caRefW({ halo: false, burn: 1, face: "shut" }).replace('d="M-9 22q9 9 18 0"', 'd="M-7 26q7-6 14 0"'))}</g>`) + `</div>` +
      [[380, 120, 20], [800, 170, -50], [500, 60, 100]].map(([x, y, a], i) => caBit(x - 36, y - 30, 72, 60, `<g transform="translate(${x} ${y}) rotate(${a})">${caP("M-24 6q24-22 48 0", "none", "#8a5a10", 11) + caP("M-24 6q24-22 48 0", "none", "#ffd65a", 6)}</g>`, "a-hover", `animation-delay:${-i}s`)).join("") + caMotes(22, "#ff8a4a", 12) + caVig()
    );
  },
  // back on Olympus, before the broken mirror. beat 1: his candles go out, and Reficul stands in the glass
  vigil() {
    const out = [[470, 632, 1.5], [560, 650, 1.8], [660, 636, 1.5], [880, 640, 1.6], [980, 652, 1.8], [1080, 634, 1.4]];
    return (
      `<svg width="0" height="0" style="position:absolute"><defs><clipPath id="k-mir6"><path d="M510 438V234C510 168 554 130 600 130S690 168 690 234V438z"/></clipPath></defs></svg>` +
      caLayer(caTemple({ mirror: 1 }), "p2") + caLayer(`<g clip-path="url(#k-mir6)">${caE(600, 300, 130, 190, "url(#k-hell)")}${caG(600, 520, 0.56, caRef())}</g>`, "n1") + caShadeAll("#0a1030", 0.35) + caSnowfall(14, 5) + caMan(270, 656, 1.24, caMartyr({ arms: "open", look: 1 }), "a-breathe", "", 150, 400) +
      caGlowBit(790, 420, 190, "url(#k-cold)") + caBit(710, 300, 160, 250, caCandle(790, 356, 2.6, { flip: true, blue: true }), "a-hover") + caLayer(out.map(([x, y, q]) => caCandle(x, y, q)).join(""), "x1") + caLayer(out.map(([x, y, q], i) => caCandle(x, y, q, { out: i !== 3 })).join(""), "n1") + caVig()
    );
  },
  // the Martyr comes to take him home. beat 1: Reficul blows out his candle
  offer() {
    return (
      caLayer(caUnder({ throne: 1, bare: 1 }), "p2") + caLayer(caP("M800-20H1130L1190 675H700z", "#cfe0ff", "", 0, 'opacity=".2"'), "a-beam x1") + caBigRef(330, 650, 0.98, caRef()) +
      `<div class="ly x1">` + caGlowBit(900, 420, 230, "url(#k-glow)") + `</div>` + caMan(930, 654, 1.24, caMartyr({ look: 1 }), "a-breathe", "--i:1", 130, 400) + `<div class="ly n1">` + caGlowBit(338, 290, 210, "url(#k-redg)") + caGlowBit(600, 330, 260, "url(#k-hell)") + `</div>` +
      caBit(690, 420, 100, 190, caCandle(740, 590, 2.8), "x1") + caBit(690, 420, 100, 190, caCandle(740, 590, 2.8, { out: true }), "n1") + caMotes(18, "#ff8a4a", 73) + caVig()
    );
  },
  // beat 1: the crown slips away
  arrival() {
    return (
      caLayer(caUnder({ throne: 1, bare: 1 }), "p2") + caGlowBit(600, 330, 290, "url(#k-hell)") + caMan(330, 650, 0.98, caRef(), "a-breathe", "--i:2", 340, 580) +
      `<div class="ly x1">` + caBit(500, 330, 200, 180, caCrownR(600, 430, 1.3), "a-hover") + `</div>` + `<div class="ly n1">` + caGlowBit(600, 400, 160, "url(#k-redg)") + caBit(500, 300, 200, 200, caCrownR(600, 410, 1.3), "a-dissolve") + [0, 1, 2].map((i) => caBit(520 + i * 40, 360, 100, 100, caE(570 + i * 40, 410, 48, 48, "url(#k-puff)"), "a-smoke", `--i:${i};--n:3;--d:0s`)).join("") + `</div>` + caMotes(18, "#ff8a4a", 43) + caVig()
    );
  },
  // beat 1: his face is in Reficul's hand
  bargain() {
    const fool = (f) => caMan(830, 654, 1.3, caJester({ arms: "reach", face: f }), "a-breathe", "", 160);
    return (
      caLayer(caUnder({ bare: 1 }), "p2") + caGlowBit(600, 360, 260, "url(#k-violet)") + caBigRef(390, 650, 1, caRef()) + `<div class="ly x1">` + fool("real") + `</div><div class="ly n1">` + fool("none") + caGlowBit(258, 372, 90, "url(#k-glow)") + caBit(200, 310, 120, 130, caG(258, 372, 0.9, CA_FACE.real()), "a-hover") + `</div>` +
      [["smile", 560, 190, 1.1], ["sad", 660, 120, 0.9], ["love", 1010, 170, 1.1], ["evil", 1110, 300, 1.2]].map(([k, x, y, s], i) => `<div class="ly n1">` + caBit(x - 60, y - 60, 120, 120, caMaskAt(k, x, y, s, i * 9 - 14), "a-hover", `animation-delay:${-i * 0.7}s`) + `</div>`).join("") + caVig()
    );
  },
  // beat 1: the shadow is sent
  scheme() {
    const pool = `<g clip-path="url(#k-pool)"><rect x="300" y="300" width="600" height="340" fill="url(#k-dusk)"/>` + caG(600, 676, 0.62, `<g transform="translate(-600 -590)">${caHall("day")}</g>`) + caG(545, 632, 0.68, caKing({})) + caG(690, 632, 0.7, caVal({ mood: "joy" })) + `<rect x="300" y="300" width="600" height="340" fill="#7a2038" opacity=".22"/></g>` + `<ellipse cx="600" cy="506" rx="272" ry="136" fill="none" stroke="#08040a" stroke-width="16"/><ellipse cx="600" cy="506" rx="272" ry="136" fill="none" stroke="#ff8a3a" stroke-width="4"/>`;
    return (
      `<svg width="0" height="0" style="position:absolute"><defs><clipPath id="k-pool"><ellipse cx="600" cy="506" rx="272" ry="136"/></clipPath></defs></svg>` +
      caLayer(caUnder({ bare: 1 }), "p2") + caGlowBit(600, 480, 330, "url(#k-hell)") + caLayer(pool) + caMan(230, 640, 0.94, caRef(), "a-breathe", "--i:2", 340, 580) + `<div class="ly n1">` + caGlowBit(1010, 420, 190, "url(#k-redg)") + caMan(1010, 660, 1.5, caAss(), "a-comeup") + `</div>` + caMotes(16, "#ff8a4a", 53) + caVig()
    );
  },
  // beat 1: he sets up the board, 2: someone sits down on the other side
  ruins() {
    const own = (x) => caPawn(x, 520, 0.9, "#efe5d7", "#5a3a34");
    return (
      caLayer(caUnder({ bare: 1 }), "p2") + caLayer(caRock(180, 610, 2.1) + caRock(1050, 620, 2.3) + caRock(330, 560, 1.2) + `<g transform="translate(880 560) rotate(24)">${caP("M-70 40V-170L-94-240-50-206-34-290 0-330 34-290 50-206 94-240 70-170V40z", "#1a0f1c", "#08040a", 6) + caP("M-44 20V-160q44-40 88 0V20z", "#4a0f24", "#08040a", 4)}</g>`) +
      caGlowBit(600, 330, 270, "url(#k-hell)") + caBigRef(600, 650, 0.98, caRef()) + `<div class="ly n2">` + caMan(880, 668, 1.24, caJester({ arms: "sit", face: "real" }), "a-comeup", "", 170) + `</div>` + caLayer(caStoneBoard(600, 570, 1.1)) +
      caLayer([450, 500, 700, 750].map(own).join("") + own(552) + own(650) + [440, 496, 552, 648, 704, 760].map((x) => caPawn(x, 566, 1.05, "#2a1a2c", "#e08a4a")).join(""), "n1") + caBit(560, 400, 80, 130, caKingP(600, 520, 1.15, "#fffaf0", "#7a4a0c"), "n1") + caMotes(20, "#ff8a4a", 63) + caVig()
    );
  },
});
