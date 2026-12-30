// Deities Chess · The opening shot behind the main menu
//
// Princess Valerie on a cliff, looking out over Hadevlnyia, while Reficul, the fallen angel, watches from the clouds. The picture follows
// the campaign: before chapter one it is dusk, after it night (the king lives, the pact is signed, and one forge burns in the fields), and
// after chapter two first light (the horse is with her, and smoke rises over Placadonis). Then: ash and no horse (3), a clear night of stars
// with the horse back and the candles burning on Olympus (4), a rose morning over a castle whose windows are dark (5), a red night (6),
// the gate to the underworld (7), and at the end the morning on which she looks out with her father, and nobody watches from the clouds (8).
// It is drawn with the campaign's own figures (js/campaign-art.js, js/campaign-scenes-2.js) on the same 1200 x 675 stage:
// five still planes that shift a little with the mouse, and a few small moving pieces. Only transform and opacity ever
// change, so the planes are painted once. Styles: css/menu.css.

const MS_LIGHT = [
  // sky, brush strokes, clouds, far hills, castle hill, cliff, cliff light, tufts of grass
  { k: "dusk", sky: [[0, "#1b1233"], [0.32, "#4a2a5c"], [0.55, "#a14c62"], [0.72, "#ec8f5c"], [1, "#ffd592"]], br: ["#ffd9a8", "#5a3a68", "#e07f66"], cloud: ["#8d4a66", "#5f3560"], far: ["#7a4766", "#5c3557"], hill: ["#5d5a3c", "#33331f"], cliff: ["#3a2634", "#130b14"], rim: "#f0a066", grass: "#1a0f18", sun: "url(#k-sun)", disc: "#fff6d6" },
  { k: "night", sky: [[0, "#070a1c"], [0.45, "#141c42"], [0.75, "#33406f"], [1, "#6a6a94"]], br: ["#8fa3e0", "#0c1330", "#44528a"], cloud: ["#2b355f", "#1c2448"], far: ["#2c365f", "#1f284b"], hill: ["#2c3a50", "#141c2e"], cliff: ["#1c2238", "#080a14"], rim: "#8fa3e0", grass: "#070912", sun: "url(#k-moon)", disc: "#eef2ff" },
  { k: "dawn", sky: [[0, "#2b3566"], [0.35, "#6f5f92"], [0.6, "#e08f86"], [0.8, "#ffc68a"], [1, "#fff0c4"]], br: ["#fff0cf", "#7a6a9a", "#f2a98c"], cloud: ["#d98f8f", "#a9709a"], far: ["#8d6488", "#6d4c74"], hill: ["#75803f", "#3f4c28"], cliff: ["#4a3040", "#1a0f18"], rim: "#ffd59a", grass: "#221420", sun: "url(#k-sun)", disc: "#fffbe6" },
  { k: "ash", sky: [[0, "#221722"], [0.4, "#553138"], [0.7, "#a5503c"], [1, "#d98a56"]], br: ["#d9a07a", "#2a1a24", "#8a4a44"], cloud: ["#5c3f48", "#3f2c38"], far: ["#5f3f4a", "#46303e"], hill: ["#4f4636", "#2a251d"], cliff: ["#30222a", "#100b11"], rim: "#d98a5a", grass: "#150e13", sun: "url(#k-coal)", disc: "#ffd9a8" },
  { k: "stars", night: 1, sky: [[0, "#050a26"], [0.45, "#12265c"], [0.75, "#2f5590"], [1, "#7fa4d0"]], br: ["#a9c4f5", "#0a1440", "#3f68ae"], cloud: ["#2c4a80", "#1a2f60"], far: ["#3a5590", "#28407a"], hill: ["#2c4760", "#132436"], cliff: ["#1c2c4a", "#08101e"], rim: "#b9d4ff", grass: "#070d18", sun: "url(#k-moon)", disc: "#f4f8ff" },
  { k: "rose", dark: 1, sky: [[0, "#4a2a62"], [0.35, "#a4588e"], [0.6, "#ee93ae"], [0.8, "#ffc6b8"], [1, "#fff0dc"]], br: ["#ffe4ea", "#7a4a86", "#ff9ec0"], cloud: ["#d984ae", "#a45f98"], far: ["#93608f", "#734a7c"], hill: ["#7a7a52", "#40452e"], cliff: ["#4e2c48", "#1c0f1e"], rim: "#ffc2d6", grass: "#241224", sun: "url(#k-rose)", disc: "#fff4f0" },
  { k: "blood", night: 1, dark: 1, sky: [[0, "#10040c"], [0.45, "#3a0c1c"], [0.75, "#7a1c26"], [1, "#b8443a"]], br: ["#d9564a", "#14040c", "#6a1424"], cloud: ["#4a1626", "#2c0c1a"], far: ["#3f1626", "#2c0f1e"], hill: ["#38202a", "#170c14"], cliff: ["#26121c", "#0a0508"], rim: "#e0605a", grass: "#0a0508", sun: "url(#k-redg)", disc: "#ffb0a0" },
  { k: "gate", night: 1, dark: 1, sky: [[0, "#050308"], [0.4, "#160a1c"], [0.7, "#4a1426"], [1, "#ff6a2a"]], br: ["#8a3a4a", "#05030a", "#3a1430"], cloud: ["#24122a", "#140a1a"], far: ["#241424", "#180c1a"], hill: ["#241822", "#0e080e"], cliff: ["#1a0f18", "#050306"], rim: "#ff8a4a", grass: "#060306", sun: "url(#k-violet)", disc: "#d9c2ff" },
  { k: "peace", sky: [[0, "#3f86c8"], [0.35, "#8cc4ea"], [0.62, "#ffe2b0"], [0.82, "#ffd07a"], [1, "#fff4d0"]], br: ["#ffffff", "#5a9ad4", "#ffe9b8"], cloud: ["#ffffff", "#ffe6c4"], far: ["#8aa8c8", "#6f90b4"], hill: ["#86ac4a", "#3f6a2c"], cliff: ["#5a4a3a", "#241c14"], rim: "#fff0b8", grass: "#2a3a18", sun: "url(#k-sun)", disc: "#fffbe6" },
];
// the king from behind, beside his daughter
const caKingBack = () =>
  caP("M-60-330C-110-210-170-80-200 0H200C170-80 110-210 60-330z", "url(#k-robe)", CO, 5) + caP("M-30-320Q-60-150-90 0M30-320Q60-150 90 0", "none", "#6d1222", 5, 'opacity=".6"') + caP("M-196-14H196L204 14Q0 34-204 14z", "#f7efe0", CO, 4) +
  caP("M-96-470Q0-520 96-470L118-330Q0-290-118-330z", "#f7efe0", CO, 5) + [[-70, -400], [-30, -370], [14, -386], [56, -372], [84, -410], [-8, -430]].map(([x, y]) => caP(`M${x} ${y}l8 18h-16z`, "#33191a")).join("") +
  caP("M0-640c-66 0-88 50-82 104 4 46-6 70-14 96 60 26 132 26 192 0-8-26-18-50-14-96 6-54-16-104-82-104z", "#e9e4dc", CO, 5) + caP("M-46-580c-6 50-14 90-20 126M0-590v150M46-580c6 50 14 90 20 126", "none", "#b7aea2", 5) + caCrownK(0, -630, 2.4);
// no light in any window
const msDark = (h) => h.replace(/#ffd98a|#ffcf6a|#ffe08a|#ffc65a|#ffb347|#ffd27a/gi, "#0c0a18").replace(/url\(#k-glow\)/g, "none");
function menuScene(ch) {
  const n = Math.min(ch, 8),
    L = MS_LIGHT[n],
    r = caRnd(31),
    night = n === 1 || !!L.night,
    horseOn = n === 2 || (n > 3 && n < 8),
    war = n > 1 && n < 8,
    plane = (d, h) => `<div class="mspl" style="--d:${d}">${h}</div>`;
  const defs = `<svg width="0" height="0" style="position:absolute"><defs>${caLin("ms-sky", L.sky)}${caLin("ms-far", [[0, L.far[0]], [1, L.far[1]]])}${caLin("ms-hill", [[0, L.hill[0]], [1, L.hill[1]]])}${caLin("ms-cliff", [[0, L.cliff[0]], [1, L.cliff[1]]])}</defs></svg>`;

  /* the sky, and what waits behind it */
  let sky = `<rect width="1200" height="675" fill="url(#k-ms-sky)"/>` + caBrush(r, 80, -60, 0, 1150, 360, L.br, 0.1, 360);
  if (n < 2 || night) for (let i = 0; i < (n === 4 ? 170 : night ? 90 : 34); i++) {
    const x = r(0, 1200),
      y = r(0, night ? 300 : 170),
      s = r(0.6, 1.9),
      o = r(3, 9);
    if ((n === 8 || Math.abs(x - 872) > 240)) sky += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(s)}" fill="#fff" opacity="${n1(o) / 10}"/>`; // none shine through Reficul
  }
  const sx = night ? 1040 : 742,
    sy = night ? 120 : 372;
  const sun = caBit(sx - 300, sy - 300, 600, 600, caE(sx, sy, 300, 300, L.sun), "ms-glow") + (night ? caLayer(caE(sx, sy, 34, 34, L.disc)) : "");
  // Reficul, the fallen angel, watching from the clouds; now and then he loses a feather
  const refi = n === 8 ? "" :
    `<div class="ms-ref">` + caLayer(caG(872, 486, 0.72, caRef())) + `</div>` +
    [[742, 236, 24], [1010, 250, -18], [800, 300, 40]].map(([x, y, a], i) => caBit(x - 20, y - 6, 40, 44, caFeather(x, y, 34, a, 6), "ms-fall", `--i:${i}`)).join("");
  const cl = (x, y, s, i, c = 0) => caBit(x - 100 * s, y - 62 * s, 240 * s, 90 * s, caCloud(x, y, s, L.cloud[c], 0.92, L.rim), "ms-cloud", `--i:${i}`);

  /* far mountains: Olympus with its temple on the left, Placadonis on the right */
  let far = caP("M-40 420L60 330 130 372 250 214 300 262 330 236 420 352 500 318 590 372 680 330 790 380 900 322 1010 372 1110 316 1240 372V520H-40z", "url(#k-ms-far)", L.rim, 1.6, 'stroke-opacity=".45"') +
    caP("M250 214L212 264 228 258 236 278 252 260 264 272 281 244zM1110 316L1078 334 1092 334 1100 346 1114 334 1128 340 1151 334z", night ? "#aeb9e6" : "#ffe3cf", "", 0, 'opacity=".6"') +
    caE(250, 206, n === 4 ? 170 : 80, n === 4 ? 130 : 60, "url(#k-glow)", n === 4 ? 1 : 0.7) + caG(250, 216, 0.62, caP("M-34 0h68v-7h-68zM-30-34h60v-6h-60zM-34-40L0-60 34-40z", "#fff0cf", CO, 2) + caP("M-24-7v-27M-8-7v-27M8-7v-27M24-7v-27", "none", "#fff0cf", 7));
  const smoke = war ? caSmoke(1130, 330, 0.7, 0, 5) : "";
  if (n > 1) far += caG(1130, 392, 0.62, caP("M-80 0V-46h14v10h14v-10h14v10h12V-120L-8-150 10-120V-36h14v-10h14v10h14v-10h14V0z", "#4a2440")) + (war ? caE(1130, 380, 90, 34, "url(#k-coal)", 0.8) : "");

  /* the castle on its hill, the road and the war-worn fields */
  let mid = caP("M-40 520Q150 440 300 452 440 440 510 414 610 372 710 372 850 374 960 424 1090 466 1240 452V675H-40z", "url(#k-ms-hill)", L.cliff[1], 3) + caBrush(r, 50, 0, 460, 1150, 600, [L.rim, L.cliff[1]], 0.12, 150);
  mid += caP("M692 410C650 440 780 456 740 494S550 540 510 675H690C690 590 820 548 810 492S730 440 718 410z", night ? "#4a5278" : "#d3a878", L.cliff[1], 2, 'opacity=".85"');
  mid += caG(706, 412, 0.62, L.dark ? msDark(caCastle(true)) : caCastle(night));
  // the stair to the underworld has opened on the mountain of the gods
  if (n === 7) far += caE(250, 230, 150, 130, "url(#k-hell)") + caG(250, 218, 1, caP("M-22 0V-34C-22-62 22-62 22-34V0z", "#ff7a3a", "#120409", 4) + caP("M-12 0L-6-20H6L12 0z", "#3a0f1a"));
  for (const [x, y, s] of [[546, 432, 0.6], [514, 446, 0.7], [580, 420, 0.5], [858, 420, 0.62], [896, 434, 0.74], [1050, 466, 0.84]]) mid += caPine(x, y, s, night ? "#1c2a3c" : "#4a4a34");
  mid += caRuin(r, 400, 516, 0.7) + caRuin(r, 460, 508, 0.55);
  if (n) mid += caE(300, 500, 90, 60, "url(#k-glow)", night ? 1 : 0.6) + caG(300, 514, 0.6, caP("M-40 0v-40L0-74 40-40V0z", "#2a1a1e", CO, 3) + caP("M-14 0v-26h28V0z", "#ffb347") + caP("M22-58v-26h12v34z", "#2a1a1e", CO, 3));
  const flags = [[708, 126, "#c0263a", 0], [592, 228, "#2d4fb0", 1], [827, 236, "#c0263a", 2]].map(([x, y, c, i]) => caBit(x - 2, y - 4, 40, 30, caP(`M${x} ${y + 26}V${y - 2}`, "none", CO, 2.4) + caFlag(x, y, c, "#e6b22e", 0.62), "ms-flag", `--i:${i}`)).join("");

  /* mist in the valley, then the cliff with Valerie on it */
  const mist = [[380, 560, 420, 60, 0], [860, 540, 460, 54, 1]].map(([x, y, a, b, i]) => caBit(x - a, y - b, a * 2, b * 2, caE(x, y, a, b, "url(#k-mist)"), "ms-mist", `--i:${i}`)).join("");
  let near = caP("M700 675C740 640 772 652 800 622 830 600 850 606 880 596 960 584 1060 590 1100 578 1150 570 1200 556 1260 550V700H700z", "url(#k-ms-cliff)", L.cliff[1], 4) + caP("M806 621C832 602 852 608 882 598 960 587 1060 592 1102 580 1150 572 1196 560 1236 553", "none", L.rim, 3.4, 'opacity=".75"') +
    caP("M880 610l-24 40 14 24M1000 600l18 34-10 40M1120 586l-16 44 20 44", "none", L.cliff[1], 3, 'opacity=".7"') + caGrass(r, 70, 860, 1230, (x) => 602 - Math.max(0, x - 880) * 0.1, L.grass, 20);
  const val =
    caE(932, 600, 90, 12, "url(#k-shade)") +
    caG(932, 602, 0.47, caValBack());
  const horse = n === 8 ? caBit(970, 262, 230, 352, caE(1062, 598, 100, 12, "url(#k-shade)") + caG(1062, 600, 0.5, caKingBack()), "ms-val", "--i:1") : horseOn ? caBit(976, 330, 230, 280, caG(1092, 588, [0.7, 0.7], caHorse2({ saddle: true })), "ms-horse") : "";
  let em = "";
  for (let i = 0; i < 6; i++) {
    const x = r(560, 1160),
      y = r(470, 640),
      s = r(3, 6);
    em += caBit(x - s, y - s, s * 2, s * 2, caE(x, y, s * 0.6, s * 0.6, night ? "#cfe0ff" : "#ffd27a"), "ms-mote", `--i:${i}`);
  }
  return (
    defs +
    `<div class="msst" data-light="${L.k}">` +
    plane(0.15, caLayer(sky) + sun) +
    plane(0.3, refi + cl(520, 200, 1.4, 0, 1) + cl(1130, 262, 1.4, 1) + cl(120, 130, 1.3, 2, 1)) +
    plane(0.5, caLayer(far) + smoke + cl(1000, 330, 0.9, 3)) +
    plane(0.8, caLayer(mid) + flags + mist) +
    plane(1.6, caLayer(near) + horse + caBit(828, 284, 208, 330, val, "ms-val") + em) +
    `</div>`
  );
}
