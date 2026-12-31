// Deities Chess · The opening shot once the whole story is told: Christmas morning in Hadevlnyia
//
// Princess Valerie and her father look out over the snow: a winter market before the castle, a great tree, snowmen,
// a sleigh with its reindeer waiting below, and another one crossing the sky. menuScene (js/menu-scene.js) shows this
// picture after chapter eight. It is built like the others: still planes painted once, and small pieces that move.
// The falling snow is two still sheets, each drawn twice over so it can slide down without a seam. Styles: css/menu.css.

const XM_SNOW = "#f8fbff",
  XM_SHADE = "#b9cde8",
  XM_LAMPS = ["#ffd65a", "#ff5a5f", "#5ad1ff", "#7ee07a"];
const xmHat = (x, y, s, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${caP("M-13 0h26v-5h-26zM-9-5V-24H9V-5z", "#2b2433", CO, 2.4)}${caP("M-9-9H9", "none", "#c0263a", 4)}</g>`;
const xmSnowman = (x, y, s) =>
  caG(x, y, s,
    caE(0, 0, 40, 7, "#7f98bd", 0.5) + caP("M-24-48L-52-66M-46-62l-10 2M-46-62l-4-10M24-48L52-70M46-65l10-1M46-65l1-10", "none", "#5a3d26", 4) +
    `<circle cy="-24" r="28" fill="${XM_SNOW}" stroke="${CO}" stroke-width="3"/><circle cy="-62" r="20" fill="${XM_SNOW}" stroke="${CO}" stroke-width="3"/><circle cy="-92" r="15" fill="${XM_SNOW}" stroke="${CO}" stroke-width="3"/>` +
    caP("M12-46C26-36 26-12 10-1 30-4 34-34 12-46zM10-78C20-70 20-54 9-46 24-50 24-72 10-78z", XM_SHADE, "", 0, 'opacity=".8"') + caP("M-15-79Q0-70 15-79l2 8Q0-62-17-71zM8-72l12 24-10 3-9-22z", "#c0263a", CO, 2.4) +
    [-62, -52, -30].map((v) => caE(-2, v, 2.4, 2.4, "#241012")).join("") + caE(-7, -95, 2.2, 2.6, "#241012") + caE(5, -95, 2.2, 2.6, "#241012") + caP("M-2-91L-20-87-2-86z", "#ff8a2a", CO, 1.6) + caP("M-6-83q6 4 11 0", "none", "#241012", 2) + xmHat(1, -104, 1, 6));
// a reindeer, facing left; red: the one with the nose
const xmDeer = (x, y, s, red, air) =>
  caG(x, y, s,
    (air ? "" : caE(0, 0, 58, 6, "#7f98bd", 0.5)) + caP("M-32-54l2 28-4 26h9l5-28 2-26zM38-56l6 28-3 28h9l4-30-4-28z", "#6b4426", CO, 2.4) + caP("M-22-54l1 28-3 26h9l5-28 3-26zM24-56l4 28-3 28h9l5-30-2-26z", "#8a5a34", CO, 2.4) +
    caP("M50-82c8-8 16-6 16 2-2 8-10 10-16 8z", "#f6ead6", CO, 2.2) + caP("M-40-80C-20-94 30-92 50-84 62-76 60-52 48-48 20-42-20-42-38-48-52-58-50-72-40-80z", "#a06a3c", CO, 2.8) + caP("M-34-50C-10-44 24-44 44-50 22-56-14-56-34-50z", "#d9b48a") +
    caP("M-56-128C-54-150-64-162-76-168M-59-146l-17-3M-68-160l-1-14M-50-128C-44-150-34-158-24-170M-43-147l17-2M-33-159l0-14", "none", CO, 8) + caP("M-56-128C-54-150-64-162-76-168M-59-146l-17-3M-68-160l-1-14M-50-128C-44-150-34-158-24-170M-43-147l17-2M-33-159l0-14", "none", "#d9b98a", 4.4) +
    caP("M-22-86C-38-98-44-114-46-126-52-134-62-134-68-128-78-120-94-116-98-108-98-100-88-97-78-99L-68-98C-66-80-62-62-44-54z", "#a06a3c", CO, 2.8) + caP("M-68-96C-66-80-60-64-46-56-42-70-50-88-58-98z", "#f6ead6") + caP("M-47-126l18-7-10 16z", "#8a5a34", CO, 2.2) +
    caE(-72, -117, 2.8, 3.4, "#241012") + caE(-97, -108, red ? 6 : 4, red ? 6 : 4, red ? "#ff3040" : "#241012") + (red ? caE(-97, -108, 18, 18, "url(#k-redg)", 0.8) : "") +
    caP("M-67-84Q-50-78-30-90M-12-90Q-20-66-10-44M-46-66Q0-60 52-68", "none", "#c0263a", 6) + [[-58, -81], [-46, -81], [-35, -87]].map(([a, b]) => caE(a, b, 3.4, 3.4, "#ffd65a")).join(""));
const xmGift = (x, y, w, h, c, b) => `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="${c}" stroke="${CO}" stroke-width="2.2"/>` + caP(`M${x + w / 2} ${y}v${-h}M${x} ${y - h / 2}h${w}`, "none", b, 3.4) + caP(`M${x + w / 2} ${y - h}c-12-12-14 2 0 0c12-12 14 2 0 0z`, b, CO, 1.6);
// a sleigh, facing left, full of presents
const xmSleigh = (x, y, s, driver) =>
  caG(x, y, s,
    caP("M-40-22V-4M34-22V-4", "none", CO, 7) + caP("M-88-34C-104-26-98-4-78-4H70", "none", CO, 9) + caP("M-88-34C-104-26-98-4-78-4H70", "none", "#ffd65a", 5) +
    xmGift(-34, -44, 30, 34, "#2f9e5b", "#ffe9a0") + xmGift(-6, -46, 26, 24, "#3a7bd5", "#fff") + xmGift(-22, -76, 26, 20, "#ffd65a", "#c0263a") +
    (driver ? caP("M-30-44C-32-84-10-94 6-86 22-80 24-60 22-44z", "#c0263a", CO, 3) + caP("M-26-72L-58-62-56-54-22-58z", "#c0263a", CO, 2.6) + `<circle cx="-8" cy="-100" r="14" fill="#f4c9ab" stroke="${CO}" stroke-width="2.6"/>` + caP("M-22-100C-24-78-6-74 6-90 2-98-14-96-22-100z", "#fff", CO, 2.2) + caP("M-24-108C-16-130 6-132 24-112L6-106z", "#c0263a", CO, 2.6) + caP("M-25-105L8-108", "none", "#fff", 7) + caE(25, -110, 5, 5, "#fff") : "") +
    caP("M-78-44C-84-66-64-74-54-60-46-44-14-46 8-48 24-74 40-98 68-96 78-66 70-34 54-20H-60C-72-24-76-34-78-44z", "url(#k-robe)", CO, 3.2) + caP("M-76-46C-80-62-64-68-56-56-46-40-14-40 10-43 28-72 42-92 66-91", "none", "#ffd65a", 4.4) + caP("M-46-30Q0-24 50-34", "none", "#ffd65a", 3) + caP("M36-88Q50-106 74-98", "none", "#fff", 8));
// a stall of the winter market, 108 wide
const xmStall = (x, y, s, col, kind) => {
  let aw = "";
  for (let i = 0; i < 6; i++) aw += caP(`M${-44 + i * 14.7}-104h14.7L${-40 + i * 19.4 - 1}-74q-9.7 13-19.4 0z`, i % 2 ? "#fff4e0" : col, CO, 2);
  const g = [-36, -22, -8, 6, 20, 34].map((a, i) => (kind === 1 ? `<circle cx="${a}" cy="-40" r="6" fill="${XM_LAMPS[(i + 1) % 4]}" stroke="${CO}" stroke-width="1.8"/>` : kind === 2 ? caP(`M${a - 5}-34q-2-12 5-14 7 2 5 14z`, i % 2 ? "#a8622c" : "#d98a3a", CO, 1.8) + caP(`M${a - 3}-40h6`, "none", "#fff", 1.8) : caP(`M${a}-34v-13`, "none", CO, 5) + caP(`M${a}-34v-13`, "none", "#fff", 2.4) + caP(`M${a}-47q0-7 5-5`, "none", "#ff4050", 3))).join("");
  return caG(x, y, s,
    caE(0, 2, 66, 9, "#7f98bd", 0.5) + caP("M-48-80H48V-28H-48z", "#6b2f1e", CO, 3) + caE(0, -58, 46, 26, "url(#k-glow)") + g + caP("M-54-34H54V0H-54z", "url(#k-wood)", CO, 3) + caP("M-54-22H54M-54-11H54M-20-34V0M22-34V0", "none", "#5f3a1e", 1.8) +
    caP("M-50-34V-84M50-34V-84", "none", CO, 6) + aw + caP("M-52-102C-46-118-20-116-6-113 14-120 46-118 52-102 40-94 30-103 18-99 4-94-8-104-22-98-34-94-44-96-52-102z", XM_SNOW, CO, 2.4) + caP("M-54-34q8 8 18 2 10 7 20 0 10 6 20 0 12 7 22 0 10 5 28-2v-4H-54z", XM_SNOW, "", 0));
};
// a pine under snow, with lamps on request
const xmPine = (x, y, s, lamps) =>
  caG(x, y, s,
    caP("M-3 0v-14h6V0z", "#4a3220") + caP("M0-96L-22-56h10L-28-30h12L-34-10h68L16-30h12L12-56h10z", "#2f5f4c", "#173328", 2.2) + caP("M0-97L-17-64q6-3 9 1 5-6 9 0 4-5 8 0 3-4 8-1zM-20-41l-8 11q7-3 11 1 6-6 12 0 6-6 12 0 6-5 12-1l9 0-8-11zM-27-20l-7 10q9-4 14 1 8-7 14 0 7-6 13 0 7-6 13 0l14-1-7-10z", XM_SNOW) +
    (lamps ? [[-8, -58], [8, -50], [-14, -34], [3, -30], [17, -26], [-20, -14], [-4, -12], [12, -13]].map(([a, b], i) => caE(a, b, 3, 3, XM_LAMPS[i % 4])).join("") : ""));
// the great tree of the market, 230 high
function xmTree() {
  const tier = (y, w, h) => `M0 ${y - h}C${-w * 0.2} ${y - h * 0.55} ${-w * 0.55} ${y - h * 0.25} ${-w} ${y}Q${-w * 0.8} ${y + 9} ${-w * 0.6} ${y + 2}T${-w * 0.2} ${y + 4}T${w * 0.2} ${y + 4}T${w * 0.6} ${y + 2}T${w} ${y}C${w * 0.55} ${y - h * 0.25} ${w * 0.2} ${y - h * 0.55} 0 ${y - h}z`;
  const T = [[-24, 74, 76], [-64, 62, 70], [-104, 50, 64], [-142, 37, 56], [-176, 25, 46]];
  let h = caE(0, 0, 70, 9, "#7f98bd", 0.5) + caP("M-9 0v-26H9V0z", "#5a3d26", CO, 3);
  for (const [y, w, q] of T)
    h += caP(tier(y, w, q), "#2c6b4c", "#143326", 3) + caP(`M${-w} ${y}Q${-w * 0.8} ${y + 9} ${-w * 0.6} ${y + 2}T${-w * 0.2} ${y + 4}T${w * 0.2} ${y + 4}T${w * 0.6} ${y + 2}T${w} ${y}Q${w * 0.8} ${y - 9} ${w * 0.6} ${y - 5}T${w * 0.2} ${y - 4}T${-w * 0.2} ${y - 4}T${-w * 0.6} ${y - 5}T${-w} ${y}z`, XM_SNOW) + caP(`M${-w * 0.62} ${y - q * 0.25}Q0 ${y + 2} ${w * 0.5} ${y - q * 0.36}`, "none", "#ffd65a", 3);
  return h + [[-40, -34, 0], [6, -32, 1], [44, -36, 2], [-22, -72, 1], [26, -74, 3], [-30, -112, 2], [12, -110, 0], [-10, -148, 3], [16, -150, 1], [0, -184, 2]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="5.4" fill="${["#e0304a", "#ffd65a", "#4aa3ff", "#f2e6ff"][c]}" stroke="${CO}" stroke-width="1.6"/>`).join("") +
    caE(0, -228, 34, 34, "url(#k-glow)") + caP("M0-246l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1z", "#ffe27a", "#8a5a08", 2.2);
}
// the castle with snow on its roofs, a wreath on the gate and lamps along the walls
function xmCastle() {
  const cap = (x, y, w, rh) => {
    const c = x + w / 2,
      q = (w * 0.66 * 0.62),
      b = y - rh * 0.38;
    return caP(`M${c} ${y - rh}L${c - q} ${b}q${q * 0.25} 7 ${q * 0.5} 1t${q * 0.5} 3t${q * 0.5}-1t${q * 0.5}-3z`, XM_SNOW, "#8fa6c8", 1.6);
  };
  const ledge = (x, y, w) => caP(`M${x - 5} ${y - 9}q1-9 12-9h${w - 14}q11 0 12 9q${-w / 12} 7 ${-w / 6} 1t${-w / 6} 1t${-w / 6}-1t${-w / 6} 1t${-w / 6}-1t${-w / 6 - 10}-1z`, XM_SNOW, "#8fa6c8", 1.4);
  const lamps = (x1, x2, y, sag, n) => caP(`M${x1} ${y}Q${(x1 + x2) / 2} ${y + sag * 2} ${x2} ${y}`, "none", "#24402f", 5) + Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n; return caE(x1 + (x2 - x1) * t, y + 4 * sag * t * (1 - t) + 3, 4, 4, XM_LAMPS[i % 4]); }).join("");
  return caCastle(false) + cap(-72, -262, 60, 92) + cap(26, -222, 54, 80) + cap(-32, -330, 72, 112) + cap(-212, -196, 54, 78) + cap(164, -182, 56, 80) + ledge(-168, -150, 96) + ledge(84, -140, 96) + ledge(-78, -112, 160) +
    lamps(-166, -78, -112, 14, 7) + lamps(-74, 82, -96, 10, 11) + lamps(84, 178, -104, 14, 7) +
    `<circle cy="-46" r="15" fill="none" stroke="#143326" stroke-width="12"/><circle cy="-46" r="15" fill="none" stroke="#2f7f52" stroke-width="8"/>` + [[-13, -54], [13, -54], [-14, -40], [14, -40], [0, -61]].map(([x, y]) => caE(x, y, 3, 3, "#ff4050")).join("") + caP("M0-32l-13-7v14zM0-32l13-7v14z", "#c0263a", CO, 2);
}
// one sheet of falling snow, twice the height of the stage; its lower half is a copy of the upper one
function xmSnowfall(n, seed, r0, r1, cls) {
  const r = caRnd(seed);
  let h = "";
  for (let i = 0; i < n; i++) {
    const x = r(0, 1200),
      y = r(8, 667),
      s = r(r0, r1),
      o = r(0.55, 0.95);
    h += caE(x, y, s, s, "#fff", o) + caE(x, y + 675, s, s, "#fff", o);
  }
  return `<svg class="ly xm-snow ${cls}" viewBox="0 0 1200 1350" preserveAspectRatio="none">${h}</svg>`;
}
function menuChristmas() {
  const r = caRnd(31),
    ink = "#7f98bd",
    plane = (d, h) => `<div class="mspl" style="--d:${d}">${h}</div>`,
    defs = `<svg width="0" height="0" style="position:absolute"><defs>${caLin("xm-sky", [[0, "#5f97cf"], [0.34, "#a9cfec"], [0.56, "#ffe0cc"], [0.72, "#ffd0a0"], [1, "#fff4e4"]])}${caLin("xm-far", [[0, "#dbe8f8"], [1, "#a9c0de"]])}${caLin("xm-hill", [[0, "#ffffff"], [0.45, "#e4eefb"], [1, "#b4cae8"]])}${caLin("xm-near", [[0, "#ffffff"], [1, "#a9c1e2"]])}</defs></svg>`;
  /* the morning sky */
  const sky = `<rect width="1200" height="675" fill="url(#k-xm-sky)"/>` + caBrush(r, 70, -60, 0, 1150, 360, ["#ffffff", "#7fb0dc", "#ffe9dc"], 0.09, 360),
    cl = (x, y, s, i) => caBit(x - 100 * s, y - 62 * s, 240 * s, 90 * s, caCloud(x, y, s, "#ffffff", 0.9, "#ffe9d6"), "ms-cloud", `--i:${i}`);
  /* the mountains: Olympus with its temple, Placadonis at peace */
  const far = caP("M-40 420L60 330 130 372 250 214 300 262 330 236 420 352 500 318 590 372 680 330 790 380 900 322 1010 372 1110 316 1240 372V520H-40z", "url(#k-xm-far)", ink, 1.6) +
    caP("M250 214L330 330 360 420 420 440 420 352 330 236 300 262zM900 322L950 372 930 420 1010 430V372zM500 318l40 50-10 60 60-10v-46zM1110 316l50 50-10 60 90 0v-54z", "#8fabd0", "", 0, 'opacity=".45"') +
    caE(250, 206, 80, 60, "url(#k-glow)", 0.8) + caG(250, 216, 0.62, caP("M-34 0h68v-7h-68zM-30-34h60v-6h-60zM-34-40L0-60 34-40z", "#fff0cf", CO, 2) + caP("M-24-7v-27M-8-7v-27M8-7v-27M24-7v-27", "none", "#fff0cf", 7)) +
    caG(1150, 392, 0.62, caP("M-80 0V-46h14v10h14v-10h14v10h12V-120L-8-150 10-120V-36h14v-10h14v10h14v-10h14V0z", "#5f7fa8"));
  // the sleigh in the sky, pulled by three
  const fly = caBit(800, 60, 400, 120, caP("M905 132L1100 128", "none", "#8a2030", 2.4) + xmDeer(878, 160, 0.36, true, true) + xmDeer(948, 156, 0.36, false, true) + xmDeer(1018, 152, 0.36, false, true) + xmSleigh(1120, 152, 0.62, true), "xm-fly");
  /* the white hill with the castle, the pines and the market */
  let mid = caP("M-40 520Q150 440 300 452 440 440 510 414 610 372 710 372 850 374 960 424 1090 466 1240 452V675H-40z", "url(#k-xm-hill)", ink, 2.6) +
    caP("M-40 560Q160 480 400 520 520 540 600 500M860 470Q1000 520 1240 500M300 600Q460 560 580 600", "none", "#a9c1e2", 5, 'opacity=".6"') +
    caP("M684 410C670 450 716 480 706 530S650 620 640 675H800C800 620 768 580 766 530S738 450 728 410z", "#cfdcee", "#a9bfde", 2) + caP("M700 440q6 30 14 60M690 600q-10 40-14 75M752 560q12 60 14 115", "none", "#a9bfde", 3, 'opacity=".8"');
  for (const [x, y, s, l] of [[520, 440, 0.7], [548, 428, 0.85, 1], [584, 416, 0.6], [852, 412, 0.7, 1], [884, 424, 0.95], [1168, 462, 1.1, 1], [450, 462, 0.8], [400, 470, 1, 1]]) mid += xmPine(x, y, s, l);
  mid += caG(706, 412, 0.62, xmCastle());
  mid += caG(470, 520, 0.62, caP("M-40 0v-40L0-74 40-40V0z", "#8a5a3c", CO, 3) + caP("M-14 0v-26h28V0z", "#ffcf6a", CO, 2) + caP("M22-58v-26h12v34z", "#6b4a3c", CO, 3) + caP("M-50-36L0-82 50-36 40-34 0-66-40-34z", XM_SNOW, "#8fa6c8", 2));
  mid += caG(862, 560, 0.9, xmTree()) + xmStall(626, 492, 0.62, "#2f7f52", 1) + xmStall(794, 494, 0.62, "#c0263a", 3) + xmSnowman(676, 492, 0.42) + xmStall(604, 566, 0.92, "#c0263a", 2) + xmStall(800, 574, 0.92, "#2d6fb0", 1);
  const folk = [[716, 474, 0.17, "#3a5a8c", "#c0263a", "#6b3f22"], [744, 500, 0.2, "#6d3a6a", "#e6b22e", "#241a1a", 1], [668, 556, 0.26, "#2f5f4c", "#8a2030", "#b86a2a", 1], [742, 562, 0.27, "#4a3a63", "#2f7f7a", "#3a2618"]].map(([x, y, s, a, b, hair, skirt], i) => caBit(x - 70 * s, y - 250 * s, 140 * s, 262 * s, caG(x, y, s, caGuest(a, b, hair, { skirt }) + caP("M-20-174q20 12 40 0l2 12q-22 12-44 0z", "#fff4e0", CO, 2.4) + caP("M-27-206C-28-246 28-246 27-206z", b, CO, 2.8) + caE(0, -240, 8, 8, "#fff")), "ms-val", `--i:${i}`)).join("");
  // the lamps of the tree and the stalls take turns
  const lit = [[[-52, -28], [28, -26], [-34, -66], [44, -64], [-8, -104], [22, -146], [-14, -178]], [[-14, -26], [58, -28], [4, -68], [-42, -104], [32, -106], [-22, -144], [10, -180]]].map((a, i) => caBit(780, 350, 164, 220, a.map(([x, y]) => caE(862 + x * 0.9, 560 + y * 0.9, 9, 9, "url(#k-glow)") + caE(862 + x * 0.9, 560 + y * 0.9, 2.6, 2.6, "#fff6cf")).join(""), "xm-lamp", `--i:${i}`)).join("");
  /* in front: the bank of snow with the sleigh, and the two of them on their hill */
  const bank = caP("M-40 628C160 600 320 626 470 632S700 630 860 646V720H-40z", "url(#k-xm-near)", ink, 2.6);
  const hill = caP("M800 690C816 640 846 620 880 610 960 592 1060 594 1110 584 1160 576 1200 562 1260 556V720H800z", "url(#k-xm-near)", ink, 3.4) + caP("M860 650Q960 622 1080 626M930 660Q1040 640 1200 616", "none", "#a9c1e2", 5, 'opacity=".7"') + caGrass(r, 14, 1120, 1230, () => 596, "#8f7a5a", 16);
  const team = caP("M560 584L742 622", "none", "#8a2030", 3) + xmDeer(574, 648, 0.66, true) + xmDeer(652, 650, 0.66) + xmSleigh(762, 655, 0.78);
  const val = caE(968, 604, 84, 10, "#7f98bd", 0.6) + caG(968, 606, 0.44, caValBack() + caP("M-192-16Q0 18 192-16L198 12Q0 44-198 12z", "#fff", CO, 4)),
    king = caE(1090, 602, 94, 11, "#7f98bd", 0.6) + caG(1090, 604, 0.47, caKingBack());
  return (
    defs +
    `<div class="msst" data-light="christmas">` +
    plane(0.15, caLayer(sky) + caBit(442, 72, 600, 600, caE(742, 372, 300, 300, "url(#k-sun)"), "ms-glow")) +
    plane(0.3, cl(560, 190, 1.2, 0) + cl(1120, 262, 1.3, 1) + cl(120, 130, 1.3, 2)) +
    plane(0.5, caLayer(far) + fly) +
    plane(0.8, caLayer(mid) + lit + folk + xmSnowfall(110, 5, 1, 2.4, "far")) +
    plane(1.6, caLayer(bank + team + hill + xmSnowman(872, 634, 0.86) + xmGift(904, 634, 20, 18, "#c0263a", "#ffe9a0")) + caBit(990, 268, 200, 346, king, "ms-val", "--i:1") + caBit(876, 296, 184, 322, val, "ms-val")) +
    plane(2, xmSnowfall(46, 11, 2.6, 5, "")) +
    `</div>`
  );
}
