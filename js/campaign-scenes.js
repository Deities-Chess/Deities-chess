// Deities Chess · The pictures of chapter one, put together from js/campaign-art.js
//
// Each scene gives the layers of one picture, back to front. js/campaign.js shows them in the book.
// A page can move a picture on to its next moment ("beat"): the css then changes the same picture instead of drawing a new one.

const caSmoke = (x, y, s, d = 0, n = 5) => {
  // one column of smoke: puffs that rise and fade one after another
  let h = "";
  for (let i = 0; i < n; i++)
    h += caBit(x - 60 * s, y - 60 * s, 120 * s, 120 * s, caE(x, y, 58 * s, 58 * s, "url(#k-puff)"), "a-smoke", `--i:${i};--n:${n};--d:${d}s`);
  return h;
};
const caRain = () => {
  // a tile twice the height of the stage, sliding down
  const r = caRnd(99);
  let d = "";
  for (let i = 0; i < 90; i++) {
    const x = r(-60, 1240),
      y = r(0, 640),
      l = r(18, 40);
    for (const k of [0, 675]) d += `M${n1(x)} ${n1(y + k)}l${n1(-l * 0.22)} ${n1(l)}`;
  }
  return `<svg class="ly rain a-rain" viewBox="0 0 1200 1350" preserveAspectRatio="none">${caP(d, "none", "#c8d6ff", 1.6, 'opacity=".5"')}</svg>`;
};
const caVig = () => caLayer(`<rect width="1200" height="675" fill="url(#k-vig)"/>`, "vig");
const caMotes = (n, col, seed) => {
  const r = caRnd(seed);
  let h = "";
  for (let i = 0; i < n; i++) {
    const x = r(80, 1100),
      y = r(200, 620),
      s = r(4, 9);
    h += caBit(x - s, y - s, s * 2, s * 2, caE(x, y, s * 0.6, s * 0.6, col), "a-mote", `--i:${i};--dx:${n1(r(-40, 40))}%`);
  }
  return h;
};
const caBanner = (x, y, col, s = 1, i = 0) =>
  caLayer(caP(`M${x} ${y}V${y + 132 * s}`, "none", "#3a2618", 5 * s) + `<circle cx="${x}" cy="${y}" r="${5 * s}" fill="url(#k-gold)" stroke="#3a2618" stroke-width="2"/>`) +
  caBit(x, y, 64 * s, 60 * s, caP(`M${x} ${y + 6 * s}c${20 * s}-${10 * s} ${36 * s} ${10 * s} ${60 * s} 0l-${12 * s} ${15 * s} ${8 * s} ${11 * s}-${14 * s} ${5 * s} ${4 * s} ${13 * s}c-${16 * s} ${8 * s}-${30 * s}-${6 * s}-${46 * s} ${2 * s}z`, col, "#2a1512", 2.4) + caG(x + 24 * s, y + 26 * s, 0.42 * s, caP("M-20 14l-4-28 14 10L0-22l10 18 14-10-4 28z", "#e6b22e")), "a-wave", `--i:${i}`);

const CA_SCENES = {
  /* 1. the war-torn kingdom at dusk */
  kingdom() {
    const r = caRnd(12);
    const sky = `<rect width="1200" height="675" fill="url(#k-dusk)"/>` + caBrush(r, 90, -60, 0, 1150, 330, ["#ffe2b8", "#6b4a70", "#e8997a", "#fff0cf"], 0.13, 340) + caE(330, 300, 300, 300, "url(#k-sun)") + caE(330, 300, 44, 44, "#fff6d6") + caP("M150 300L20 0h60zM330 250L250 0h70zM380 260L520 0h90zM470 300L900 30v90z", "#fff3cf", "", 0, 'opacity=".1"');
    const far =
      caP("M0 372L70 318 130 346 220 276 290 330 380 292 470 344 560 300 650 346 760 270 850 330 930 296 1020 340 1110 284 1200 330V460H0z", "#9a6b80", "", 0, 'opacity=".85"') +
      caP("M220 276l24 30-14 4 26 20-36-14-20 14zM760 270l26 34-16 2 24 22-34-16-22 14zM1110 284l20 24-14 4 20 14-30-10-14 10z", "#f3cdb4", "", 0, 'opacity=".55"') +
      caP("M0 420Q200 340 420 392T820 372 1200 400V520H0z", "#8a7a5c") + caBrush(r, 40, 0, 390, 1150, 470, ["#a5956a", "#5f5f42"], 0.3, 160);
    let mid = caP("M520 470Q640 330 840 326T1200 420V675H440z", "url(#k-hill1)", "#33421f", 3);
    // the road that winds up to the gate
    mid += caP("M838 392C790 430 930 448 870 490S640 540 560 675H760C780 590 960 556 960 490S880 430 866 392z", "#cfae7c", "#8a6c44", 3) + caBrush(r, 30, 640, 420, 900, 640, ["#e6cc9c", "#a5855a"], 0.4, 40);
    mid += caG(852, 394, 0.72, caCastle(false));
    for (const [x, y, s] of [[560, 470, 0.7], [604, 452, 0.62], [650, 436, 0.6], [1050, 430, 0.8], [1096, 446, 0.92], [1150, 456, 1], [1010, 418, 0.62]]) mid += r() < 0.5 ? caPine(x, y, s) : caTree(x, y, s);
    // scorched fields in strips, with furrows
    let near = caP("M0 470Q260 410 520 500T1200 560V675H0z", "url(#k-mud)", "#33241a", 3);
    for (let i = 0; i < 26; i++) near += caP(`M${-60 + i * 34} ${676}Q${40 + i * 26} ${560} ${130 + i * 17} ${466 + Math.abs(i - 8) * 1.6}`, "none", i % 2 ? "#5a3f29" : "#a8845a", 3, 'opacity=".5"');
    near += caE(250, 520, 190, 34, "#2a1a14", 0.4);
    near += caRuin(r, 150, 520, 1.25) + caRuin(r, 292, 506, 1) + caRuin(r, 398, 524, 0.8);
    // a broken trebuchet
    near += caG(1010, 590, 1.15, caP("M-60 0L-20-90 20 0M-46-30H8M40 0L4-92", "none", "#4a2f1a", 9) + caP("M-60 0L-20-90 20 0M-46-30H8M40 0L4-92", "none", "#8a5c34", 4.4) + caP("M-92-66L60-128", "none", "#4a2f1a", 10) + caP("M-92-66L60-128", "none", "#a87343", 5) + caP("M60-128l20-20M60-128l8 14", "none", "#4a2f1a", 5) + `<rect x="-112" y="-70" width="34" height="32" rx="3" fill="#6d747e" stroke="#2f343c" stroke-width="3"/>` + caP("M-70 4h130", "none", "#4a2f1a", 9) + `<circle cx="-50" cy="2" r="18" fill="#8a5c34" stroke="#4a2f1a" stroke-width="5"/><circle cx="46" cy="2" r="18" fill="#8a5c34" stroke="#4a2f1a" stroke-width="5"/>` + caP("M-50-14V18M-66 2h32M46-14V18M30 2h32", "none", "#4a2f1a", 3));
    // what the battle left behind
    let fg = caP("M0 640Q200 590 420 628T860 636 1200 610V675H0z", "#2f2419", "#1d140e", 3);
    for (const [x, a] of [[90, -16], [118, 8], [470, 20], [500, -10], [730, 14], [1120, -14], [1150, 10]]) fg += `<g transform="translate(${x} 640) rotate(${a})">${caP("M0 0V-70", "none", "#33191a", 6)}${caP("M0 0V-70", "none", "#c39a62", 3)}${caP("M0-50l-8-9v-19l8 9zM0-50l8-9v-19l-8 9z", "#f1ece2", "#33191a", 2)}</g>`;
    fg += caG(610, 640, 1, caP("M-30-10Q-34-50 0-58 34-50 30-10 18 16 0 22-18 16-30-10z", "#a01f30", "#2a1512", 4) + caP("M0-58V22M-32-22H32", "none", "#e6b22e", 5) + caP("M14-44l-10 20 12 6-10 22", "none", "#2a1512", 3)) + caG(230, 648, 1, caP("M-26 0a26 26 0 0 1 52 0z", "url(#k-steel)", "#2a2f38", 3.4) + caP("M-32 0h64M0-26V0", "none", "#2a2f38", 4));
    fg += caGrass(r, 110, 0, 1200, (x) => 640 - Math.sin(x / 190) * 14, "#5d5a2c", 30) + caGrass(r, 60, 0, 1200, () => 672, "#1d140e", 34);
    return (
      caLayer(sky, "p1") +
      caBit(560, 20, 300, 110, caCloud(710, 90, 1.3, "#f0b79a", 0.8), "a-drift", "--i:0") +
      caBit(60, 60, 230, 90, caCloud(175, 116, 0.95, "#c98a8c", 0.8), "a-drift", "--i:1") +
      caLayer(far, "p2") + caLayer(mid, "p3") +
      caLayer(caP("M835 80V40", "none", "#33191a", 3.4)) + caBit(834, 36, 60, 40, caFlag(836, 44, "#a01f30"), "a-wave", "--i:0") +
      caLayer(near, "p4") + caSmoke(168, 430, 1.1, 0, 9) + caSmoke(312, 440, 0.8, 1.7, 8) + caSmoke(1000, 440, 0.55, 0.9, 7) +
      caBit(118, 462, 60, 60, caP("M148 520c-20-14-14-30-4-42 0 10 6 12 8 12-2-12 6-18 10-28 14 22 16 42 0 58z", "#ff9a2a") + caP("M150 520c-9-8-6-18 1-26 8 9 10 18 5 26z", "#ffe7a0"), "a-flame") +
      caLayer(fg, "p5") + caBanner(420, 520, "#a01f30", 0.95, 1) + caBanner(884, 540, "#2f7f7a", 0.8, 3) +
      caBit(420, 150, 220, 90, [[440, 180], [480, 164], [520, 190], [566, 172], [600, 200]].map(([x, y]) => caP(`M${x - 13} ${y}q7-9 13 0 6-9 13 0`, "none", "#33191a", 3.4)).join(""), "a-birds") + caVig()
    );
  },

  /* 2. the treaty: the king, the envoy of Placadonis and Valerie */
  treaty() {
    const table = caP("M300 560h600l26 26v14H274v-14z", "url(#k-wood)", "#33191a", 4) + caP("M300 566h600M330 580h540", "none", "#5f3a1e", 2.4, 'opacity=".6"') + caP("M296 600h608v75H296z", "#8f1c2c", "#33191a", 4) + caP("M296 600q38 34 76 0 38 34 76 0 38 34 76 0 38 34 76 0 38 34 76 0 38 34 76 0 38 34 76 0 38 34 76 0", "#e6b22e", "#33191a", 2.6) + caP("M340 640v35M430 640v35M520 640v35M610 640v35M700 640v35M790 640v35M868 640v35", "none", "#5a0e18", 4, 'opacity=".6"');
    const things = caG(596, 572, 1, caP("M-92 8L-74-20H80L98 8z", "url(#k-paper)", "#7a5a2c", 2.6) + caP("M-62-12h70M-66-5h98M-70 2h84M44 2h30", "none", "#7a5a2c", 2.2) + `<circle cx="66" cy="-10" r="8" fill="#c9343f" stroke="#5a0e18" stroke-width="2"/>` + caP("M60-4l-4 14 8-4 6 6 2-14z", "#a01f30")) + caG(752, 572, 1, caP("M-16 6v-18q16-10 32 0V6z", "#2d3350", "#33191a", 3) + `<rect x="-8" y="-24" width="16" height="10" fill="#1a1420" stroke="#33191a" stroke-width="2.4"/>`) + caG(424, 574, 1, caP("M-14 4h28l-4-10h-20z", "url(#k-gold)", "#33191a", 2.6) + `<rect x="-6" y="-46" width="12" height="42" rx="3" fill="#fbf1d6" stroke="#33191a" stroke-width="2.4"/>`);
    return (
      caLayer(caHall("day"), "p2") + caLayer(caP("M110 150L20 675H240L190 150zM410 150L330 675H560L490 150zM1010 150L960 675h220L1090 150z", "#ffe9b8", "", 0, 'opacity=".13"'), "a-beam") +
      caTorch(300, 330) + caTorch(900, 330) +
      caBit(120, 288, 220, 330, caG(220, 612, 1, caVal({ mood: "calm" })), "a-breathe") +
      caBit(890, 300, 200, 326, caG(980, 616, 1.18, caEnvoy()), "a-breathe", "--i:1") +
      caLayer(caP("M1090 250V620", "none", "#33191a", 7) + caP("M1090 250V620", "none", "#c9d2dc", 3)) + caBit(1090, 250, 76, 120, caP("M1090 258c24-10 44 10 70 0v84c-26 10-46-10-70 0z", "#2f7f7a", "#33191a", 3) + caP("M1125 282l20 18-20 22-20-22z", "#dfe8ea", "#33191a", 2.4), "a-wave", "--i:2") +
      caBit(470, 216, 260, 390, caG(600, 604, 1.05, caKing()), "a-breathe", "--i:2") + caLayer(table) + caLayer(things) +
      caBit(570, 356, 180, 220, caG(612, 604, 1.05, caKingArm()), "a-write") +
      caBit(406, 500, 36, 40, caP("M424 508c10 12 8 22 0 28-8-6-10-16 0-28z", "#ffb347") + caP("M424 520c5 7 4 12 0 15-4-3-5-8 0-15z", "#fff3cf"), "a-flame") + caMotes(8, "#ffe9b0", 3) + caVig()
    );
  },

  /* 3. the storm: the shadow winds through the towers */
  storm() {
    const r = caRnd(5);
    const sky = `<rect width="1200" height="675" fill="url(#k-storm)"/>` + caBrush(r, 80, -60, 0, 1150, 420, ["#6f7cab", "#0b1024", "#38436e"], 0.16, 360);
    const cl = (x, y, s, i) => caBit(x - 260 * s, y - 130 * s, 520 * s, 230 * s, caCloud(x - 90 * s, y - 10 * s, 1.5 * s, "#46507c", 1, "#aab6e8") + caCloud(x + 90 * s, y + 4 * s, 1.6 * s, "#333c64", 1, "#8a96cc") + caCloud(x - 20 * s, y + 38 * s, 1.9 * s, "#1f2646", 1, "#5e6aa0"), "a-roll", `--i:${i}`);
    // the shadow: many thin strands of black smoke, each a little behind the other
    const strands = (d, seed) => {
      const q = caRnd(seed);
      let h = "";
      for (let i = 0; i < 9; i++) h += `<g transform="translate(${n1(q(-12, 12))} ${n1(q(-13, 13))})">${caP(d, "none", i % 4 === 3 ? "#5a2a5e" : "#08050e", n1(q(5, 17)), `pathLength="1" style="animation-duration:${n1(q(2.6, 3.4))}s" opacity="${n1(q(5, 9)) / 10}"`)}</g>`;
      return h;
    };
    let hill = caP("M0 560Q300 470 600 474T1200 560V675H0z", "url(#k-hillN)", "#0b1022", 3) + caBrush(r, 40, 0, 520, 1150, 670, ["#4a5880", "#10162b"], 0.25, 160);
    for (const [x, y, s] of [[90, 556, 1], [150, 540, 0.85], [210, 548, 1.1], [980, 520, 0.9], [1040, 540, 1.1], [1110, 556, 1.3]]) hill += caPine(x, y, s, "#1b2744");
    return (
      caLayer(sky, "p1") + caLayer(caE(250, 130, 130, 130, "url(#k-moon)") + caE(250, 130, 34, 34, "#eef2ff"), "p1") +
      caLayer(caP("M930 0l-46 120 40 6-70 130 34 4-46 96", "none", "#eaf0ff", 6) + caP("M930 0l-46 120 40 6-70 130 34 4-46 96M884 120l-60 40M854 256l50 40", "none", "#9fb6ff", 2.4), "a-bolt") +
      cl(960, 90, 1, 0) + cl(1120, 190, 0.8, 1) + cl(560, 40, 0.9, 2) +
      // the shadow passes behind the towers, then in front of them
      caLayer(strands("M1240 260C1100 200 960 330 830 300S640 200 560 250", 4), "a-swirl s1") +
      caLayer(hill, "p3") + caLayer(caG(600, 500, 1.02, caCastle(true)), "p3") +
      caLayer(strands("M560 250C480 300 500 380 610 372S790 330 760 262 640 214 604 206", 6), "a-swirl s2") +
      caBit(566, 160, 80, 70, caE(605, 198, 36, 32, "url(#k-fog)") + caE(605, 198, 22, 22, "url(#k-fog)") + caE(600, 197, 3.6, 2.6, "#ff4f4f") + caE(610, 197, 3.6, 2.6, "#ff4f4f"), "a-eyes") +
      cl(300, 30, 1, 3) + caRain() + caLayer(`<rect width="1200" height="675" fill="#dfe8ff"/>`, "a-sheet") + caVig()
    );
  },

  /* 4. the strike: a flash of steel, and then the fallen crown */
  strike() {
    const r = caRnd(8);
    let fl = `<rect width="1200" height="675" fill="#1d1426"/>`;
    const at = (c, y) => 640 + c * 210 * ((y + 160) / 835);
    const ys = [0, 60, 135, 230, 350, 500, 675];
    for (let q = 0; q < 6; q++) for (let c = -9; c < 9; c++) { if ((q + c) & 1) continue; fl += `<path d="M${n1(at(c, ys[q]))} ${ys[q]}L${n1(at(c + 1, ys[q]))} ${ys[q]}L${n1(at(c + 1, ys[q + 1]))} ${ys[q + 1]}L${n1(at(c, ys[q + 1]))} ${ys[q + 1]}z" fill="#6a5a74" stroke="#120b18" stroke-width="2"/>`; }
    fl += caBrush(r, 60, 0, 0, 1150, 660, ["#8d7a98", "#0d0812"], 0.2, 180) + caP("M0 0H1200L820 675H380z", "#c0192d", "", 0, 'opacity=".12"');
    // the torn treaty, the spilled ink, the quill
    fl += caP("M700 470c60-30 150-20 190 10 50 0 100 30 80 64-30 40-110 24-150 40-60 16-130 6-150-26-40-20-20-70 30-88z", "#0a0710", "#2d2440", 3) + caP("M760 480q50-14 90 6", "none", "#4a4266", 6) + caG(700, 420, 1.2, caP("M-16 26v-34q16-12 32 0v34z", "#2d3350", "#0c0812", 3.4) + `<rect x="-9" y="-24" width="18" height="12" fill="#1a1420" stroke="#0c0812" stroke-width="3"/>`, "rotate(96)");
    fl += caG(300, 470, 1, caP("M-150 20L-120-60 6-70-12-30 20-14 0 30-20 44z", "url(#k-paper)", "#5a4020", 4) + caP("M-116-44l96-6M-122-26l88-6M-128-8l110-8M-134 8l70-4", "none", "#7a5a2c", 4) + caP("M44-76L170-60 150 30 30 40 50 0 24-20z", "url(#k-paper)", "#5a4020", 4) + caP("M66-52l84 8M62-30l84 6M70 14l66-6", "none", "#7a5a2c", 4) + `<circle cx="126" cy="4" r="17" fill="#c9343f" stroke="#5a0e18" stroke-width="3"/>`);
    fl += caG(520, 590, 1.5, caP("M-70 10C-40-14 10-26 60-24 30 0-20 12-70 10z", "#fbf7ee", "#2a1512", 2.4) + caP("M-90 16L50-20", "none", "#2a1512", 2.4));
    const shadow = caP("M900 0c-40 40-120 60-150 150-30 90-60 250-110 330 60-20 90 10 130-20 40 10 60-20 110-10 60-100 60-240 60-330C980 60 960 20 960 0z", "#07040b", "", 0, 'opacity=".55"');
    return (
      caLayer(fl, "p2") + caLayer(shadow, "a-loom") +
      caBit(480, 180, 260, 230, caE(610, 372, 120, 22, "url(#k-shade)") + caCrownK(610, 300, 3, 0), "a-crown") +
      caLayer(`<rect width="1200" height="675" fill="#0b0610"/>` + caP("M0 675L520 0H760L240 675z", "#c0192d", "", 0, 'opacity=".55"') + caP("M300 675L820 0h60L360 675z", "#c0192d", "", 0, 'opacity=".3"'), "a-curtain") +
      caBit(50, 0, 1190, 600, caG(680, 560, 1.7, caLunge()), "a-lunge") +
      caLayer(caP("M1180 60Q620 260 40 640 660 330 1180 60z", "#fff") + caP("M1180 60Q620 290 40 640", "none", "#ff3355", 5), "a-cut") +
      caLayer(`<rect width="1200" height="675" fill="#fff4ea"/>`, "a-hit") + caVig()
    );
  },

  /* 5. face to face: from low behind Valerie, the Assassin on the steps */
  face() {
    const r = caRnd(77),
      ln = "#0d1024";
    let h = `<rect width="1200" height="675" fill="url(#k-wallN)"/>` + caBrush(r, 60, 0, 0, 1150, 480, ["#6a74a8", "#0c1024"], 0.12, 260);
    // columns lean together towards the vault: we look up from the floor
    h += caP("M0 0H1200V40Q900 130 690 26 480 130 0 40z", "#0c1022", "", 0, 'opacity=".5"');
    h += caP("M470 520L556 70a130 96 0 0 1 248 0L890 520z", "#1a2040", ln, 5) + caP("M500 520L580 84a104 80 0 0 1 200 0L860 520z", "url(#k-night)", ln, 4);
    h += caP("M680 6V520M640 14L610 520M720 14L750 520M562 180H798M548 260H812M532 350H828M516 440H844", "none", ln, 4) + caP("M680 180l59 80-59 90-59-90z", "#5a2a5e", ln, 4, 'opacity=".9"') + caP("M680 210l36 50-36 56-36-56z", "#c0192d", "", 0, 'opacity=".4"');
    for (const [a, b, c, d] of [[-60, 70, 110, 190], [250, 340, 330, 392], [1020, 1110, 966, 1028], [1290, 1440, 1168, 1250]]) h += caP(`M${a} 560H${b}L${d} 0H${c}z`, "url(#k-colN)", ln, 5) + caP(`M${(a * 2 + b) / 3} 560L${(c * 2 + d) / 3} 0M${(a + b * 2) / 3} 560L${(c + d * 2) / 3} 0`, "none", ln, 3, 'opacity=".5"');
    let fl = `<rect y="520" width="1200" height="155" fill="#171b34"/>`;
    const ys = [520, 530, 546, 572, 612, 675];
    for (let q = 0; q < 5; q++) for (let c = -16; c < 16; c++) { if ((q + c) & 1) continue; const at = (cc, y) => 680 + cc * 210 * ((y - 505) / 170); fl += `<path d="M${n1(at(c, ys[q]))} ${ys[q]}L${n1(at(c + 1, ys[q]))} ${ys[q]}L${n1(at(c + 1, ys[q + 1]))} ${ys[q + 1]}L${n1(at(c, ys[q + 1]))} ${ys[q + 1]}z" fill="#59618e"/>`; }
    fl += caP("M470 500h420l30 24H440z", "url(#k-colN)", ln, 4) + caP("M500 480h360l30 22H470z", "url(#k-colN)", ln, 4) + caP("M590 480h180l160 195H430z", "#5a1c34", ln, 4) + caP("M604 484L460 675M756 484l146 191", "none", "#c99a2e", 4, 'opacity=".7"');
    return (
      caLayer(h, "p2") + caLayer(caP("M640 0l-24 90 34 6-52 110 30 4-34 90", "none", "#eaf0ff", 5), "a-bolt") + caLayer(fl, "p3") +
      caBit(500, 380, 360, 130, caE(680, 450, 180, 60, "url(#k-redg)"), "a-flick") +
      caBit(520, 116, 320, 390, caG(680, 490, 1.08, caAss()), "a-menace") +
      caTorch(330, 300, true) + caTorch(1010, 300, true) +
      caBit(80, 30, 460, 660, caG(300, 740, 1.04, caValBack()), "a-brace") +
      caLayer(`<rect width="1200" height="675" fill="#dfe8ff"/>`, "a-sheet") + caVig()
    );
  },

  /* 6. grief: Valerie kneels by the king. beat 1 the shadows gather, beat 2 and on: Reficul is there */
  grief() {
    return (
      caLayer(caHall("night"), "p2") + caLayer(caP("M410 150L250 675H640L490 150z", "#cfdcff", "", 0, 'opacity=".2"'), "a-beam") +
      caTorch(300, 330, true) + caTorch(900, 330, true) +
      // what rises with Reficul: a red dusk, cracks in the floor, and the shadow itself
      caLayer(`<rect width="1200" height="675" fill="#1a0614" opacity=".62"/>` + caE(850, 520, 460, 230, "url(#k-hell)", 0.5) + caP("M850 520l-90 30-40 40-90 10M850 520l70 44 90 10 60 50M850 520l-20 60 40 50-20 45M850 520l110-10 80-30", "none", "#ff5a2a", 5) + caP("M850 520l-90 30-40 40-90 10M850 520l70 44 90 10 60 50M850 520l-20 60 40 50-20 45M850 520l110-10 80-30", "none", "#ffd27a", 2), "b2 a-dread") +
      caBit(560, 0, 640, 640, caG(870, 600, 0.88, caRef()), "b2 a-reficul") + `<div class="ly b2 a-steam">${caSmoke(690, 430, 1.1, 0, 7)}${caSmoke(1040, 430, 1.1, 1.1, 7)}${caSmoke(850, 330, 0.9, 2.3, 6)}</div>` +
      caBit(440, 470, 760, 220, [[640, 600, 110], [760, 620, 130], [900, 616, 150], [1040, 604, 120], [1130, 620, 90], [840, 580, 90]].map(([x, y, q]) => caE(x, y, q, q * 0.5, "url(#k-mist)")).join("") + caE(880, 620, 300, 66, "url(#k-fogR)"), "b2 a-fog") +
      caBit(120, 486, 420, 130, caG(320, 604, 1, caKingLies())) +
      caLayer(caG(470, 590, 0.62, caE(0, 12, 60, 10, "url(#k-shade)") + caCrownK(0, -6, 1.5, 74))) +
      caBit(250, 370, 270, 250, caG(390, 606, 1.06, `<g transform="scale(-1 1)">${caValKneel()}</g>`), "bk a-sob") +
      caBit(330, 270, 230, 350, caG(440, 612, 1.06, caVal({ mood: "plead", arms: "plead", tear: 1 })), "b3 a-plead") +
      caRain().replace("rain", "rain faint") + caVig()
    );
  },

  /* 7. the pact: the signature and the thorns around her heart */
  pact() {
    const r = caRnd(31);
    let bg = `<rect width="1200" height="675" fill="#1b0b1c"/>` + caE(600, 300, 620, 420, "url(#k-hell)", 0.35) + caBrush(r, 90, -40, 0, 1150, 660, ["#5a1a34", "#0a0410", "#8a2a3a"], 0.14, 300);
    const heart = "M600 400C480 330 440 270 452 212 466 150 556 144 600 208 644 144 734 150 748 212 760 270 720 330 600 400z";
    const thorn = (d, seed) => {
      const q = caRnd(seed);
      return caP(d, "none", "#0d0613", 15, 'pathLength="1"') + caP(d, "none", "#4a2a3e", 7, 'pathLength="1"');
    };
    const paper = caP("M330 440q-24 10-14 30l-30 190h628l-30-190q10-20-14-30z", "url(#k-paper)", "#5a4020", 4) + caP("M330 440q270 24 540 0", "none", "#b58a4c", 5) + caP("M390 486h420M384 510h360M380 534h430M376 558h300", "none", "#8a6a3c", 4, 'opacity=".75"') + caP("M640 632h200", "none", "#5a4020", 3) + caP("M418 598l10 16 18 2-13 13 3 18-18-9-16 9 3-18-13-13 18-2z", "#a01f30", "#5a0e18", 3);
    return (
      caLayer(bg, "p2") + caBit(330, 60, 540, 440, caE(600, 270, 260, 210, "url(#k-redg)"), "a-flick") +
      caBit(430, 140, 340, 280, caP(heart, "#e0465e", "#3a0a18", 7) + caP("M488 190q18-20 46-10", "none", "#ffc0c8", 10) + "", "a-heart") +
      caBit(430, 140, 340, 280, caP(heart, "#5a2a4e", "#1a0614", 7) + caP("M600 214l-16 34 26 24-22 40 20 26", "none", "#ff5a2a", 4), "a-chill") +
      caLayer(thorn("M420 330C500 250 640 330 780 210", 1) + thorn("M430 190C520 290 680 210 770 320", 2) + thorn("M500 420C540 340 660 330 700 420", 3), "a-thorns") +
      caLayer([[470, 296, -40], [540, 282, 30], [620, 282, -30], [700, 262, 20], [500, 240, 200], [576, 262, 150], [660, 252, 190], [726, 284, 160], [550, 366, -30], [650, 366, 20]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">${caP("M-7 3L0-19 7 3z", "#4a2a3e", "#0d0613", 3)}</g>`).join(""), "a-spikes") +
      caLayer(paper) + caLayer(caP("M656 622c6-30 16-34 16-10 0 14 4 12 10-2 4 16 10 14 14 0 4 14 10 14 14 0 0-20 6-34 10-30 2 14-6 24-6 30 8 4 12-4 16-10 2 12 8 12 14 2 6 10 14 10 20-2 8 10 20 8 40 0", "none", "#a01f30", 5, 'pathLength="1"'), "a-sign") +
      caBit(640, 400, 230, 250, caG(664, 624, 1, caP("M0 0C-6-60 20-130 74-180 78-110 50-40 0 0z", "#fbf7ee", "#2a1512", 3) + caP("M-6 12L56-140", "none", "#2a1512", 3) + caP("M16-34c10-14 34-20 46-6 40-6 100 0 140 30v60C150 30 90 24 60 4 40 10 14 0 16-34z", "url(#k-skin)", CO, 4) + caP("M22-22q16-4 26 6M26-8q12-2 22 8", "none", "#b5795c", 3) + caP("M118-34c40 4 70 20 90 40v60c-40-10-76-24-100-44z", "url(#k-dress)", CO, 4)), "a-quill") +
      caMotes(10, "#ff8a4a", 17) + caVig()
    );
  },

  /* 8. dawn: the king wakes. beat 1: Valerie holds him */
  dawn() {
    const sit =
      caP("M-86-6c-10-60 4-120 50-140 50 0 74 40 80 90 60 6 116 24 130 56H-84z", "url(#k-robe)", CO, 3.4) + caP("M44-56q70 8 128 50", "none", "#6d1222", 3, 'opacity=".6"') + caP("M176-34q24-4 24 34h-30z", "#5a3a22", CO, 3) +
      caP("M-62-150q44-20 84 4l4 30q-44 16-90-4z", "#f7efe0", CO, 3) + caP("M-40-132l4 8h-8zM-12-124l4 8h-8zM12-134l4 8h-8z", "#33191a") + caG(-20, 42, 1, caKing({}).match(/<ellipse cy="-246"[\s\S]*$/)[0]);
    const armK = caP("M20-118c40 0 74 12 100 34l-12 24c-30-16-62-22-96-20z", "url(#k-robe)", CO, 3.4) + caE(116, -70, 13, 12, "url(#k-skin)");
    return (
      caLayer(caHall("dawn"), "p2") + caLayer(caE(450, 240, 420, 320, "url(#k-sun)", 0.8) + caP("M410 140L180 675H700L490 140zM110 150L0 420V675H160L190 150zM710 150L720 675H960L790 150z", "#fff3cf", "", 0, 'opacity=".28"'), "a-beam") +
      caTorch(900, 330) +
      caBit(330, 240, 330, 390, caG(440, 610, 1.12, sit), "a-wake") +
      caBit(690, 280, 230, 340, caG(800, 612, 1.06, caVal({ mood: "fear", arms: "plead", tear: 1 })), "hug0 a-breathe") +
      caBit(420, 330, 270, 290, caG(556, 614, 1.14, `<g transform="scale(-1 1)">${caValKneel()}</g>`), "hug1") +
      caBit(420, 440, 220, 110, caG(452, 616, 1.12, armK), "hug1") +
      // the mark of the pact: a small dark glow over her heart
      caBit(536, 432, 60, 60, caG(-64, -18, 1, caE(630, 480, 28, 28, "url(#k-redg)") + caP("M630 494c-16-10-20-18-18-25 2-8 13-8 18 0 5-8 16-8 18 0 2 7-2 15-18 25z", "#3a1026", "#ff5a5a", 2)), "hug1 a-mark") +
      caMotes(14, "#fff3cf", 9) + caVig()
    );
  },

  /* the rule of the first battle: a rook slips through a pawn */
  duel() {
    const r = caRnd(4),
      sq = (i) => 396 + i * 124;
    let bg = `<rect width="1200" height="675" fill="url(#k-wallN)"/>` + caBrush(r, 90, -40, 0, 1150, 660, ["#5a618c", "#12162c"], 0.14, 300) + caE(210, 330, 320, 330, "url(#k-redg)", 0.35);
    bg += caP("M368 236H1044V404H368z", "#5a1622", "#1a0a10", 5) + caP("M378 246H1034V394H378z", "none", "#e6b22e", 3);
    for (let i = 0; i < 5; i++) bg += `<rect x="${sq(i) - 4}" y="258" width="124" height="124" fill="${i % 2 ? "#9b6450" : "#efe5d7"}"/>`;
    const pc = (g, x, w, o) => `<text x="${x}" y="358" text-anchor="middle" font-size="106" fill="${w ? "#fffaf2" : "#1d0f0d"}" stroke="${w ? "#2a1512" : "#f3e2d2"}" stroke-width="2.4" style="font-family:'Segoe UI Symbol','Apple Symbols','DejaVu Sans',sans-serif">${g}\uFE0E</text>`;
    return (
      caLayer(bg) + caBit(40, 90, 340, 540, caG(206, 596, 1.45, caAss()), "a-menace") +
      caLayer(caP("M470 432Q640 500 832 432", "none", "#ff5a5a", 6, 'stroke-dasharray="4 14"') + caP("M832 432l-26-2 14 22z", "#ff5a5a"), "a-beam") +
      caBit(sq(1) - 4, 258, 124, 124, pc("♟", sq(1) + 58, false)) + caBit(sq(3) - 4, 258, 124, 124, pc("♞", sq(3) + 58, true), "a-taken") +
      caBit(sq(0) - 4, 258, 124, 124, pc("♜", sq(0) + 58, false), "a-pierce") + caVig()
    );
  },

  /* the reward: the Assassin's art */
  award() {
    const r = caRnd(14);
    let rays = "";
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      rays += `M600 330L${n1(600 + Math.cos(a) * 900)} ${n1(330 + Math.sin(a) * 900)}L${n1(600 + Math.cos(a + 0.16) * 900)} ${n1(330 + Math.sin(a + 0.16) * 900)}z`;
    }
    return (
      caLayer(`<rect width="1200" height="675" fill="#1c0f22"/>` + caBrush(r, 80, -40, 0, 1150, 660, ["#4a2040", "#0a0510"], 0.16, 300) + caP(rays, "#e6b22e", "", 0, 'opacity=".12"')) +
      caSmoke(300, 640, 1.6, 0, 7) + caSmoke(900, 640, 1.6, 1.4, 7) +
      caBit(240, 0, 720, 660, caE(600, 330, 350, 320, "url(#k-glow)", 0.6), "a-flick") +
      caBit(420, 74, 360, 520, `<rect x="434" y="88" width="332" height="486" rx="22" fill="url(#k-paper)" stroke="#33191a" stroke-width="5"/><rect x="450" y="104" width="300" height="454" rx="12" fill="#2a1626" stroke="url(#k-gold)" stroke-width="5"/>` + caE(600, 330, 150, 180, "url(#k-redg)", 0.7) + `<svg x="470" y="140" width="260" height="325" viewBox="0 0 80 100">${FIG.assassin}</svg>` + `<text x="600" y="526" text-anchor="middle" font-size="31" font-weight="700" fill="#ffd98a" style="font-family:Cinzel,Georgia,serif">The Assassin</text>` + [[462, 116], [738, 116], [462, 546], [738, 546]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="url(#k-gold)"/>`).join(""), "a-card") + caMotes(14, "#ffd98a", 21) + caVig()
    );
  },
};
