// Deities Chess · The campaign map: Valerie's road, seen straight from above
//
// The land is one still picture, drawn once. Only a few cloud shadows drift over it, and they come to rest.
// Light falls from the top left, so every roof, tree and ridge throws its shadow to the lower right.

// the eight stops of the road, in order. A place can be visited twice.
const CAMP_STOPS = [
  { x: 262, y: 660, n: "Hadevlnyia", t: "The Fallen Crown", d: "The kingdom of King and Princess, worn thin by war." },
  { x: 560, y: 800, n: "The Fields", d: "Scorched farmland between two kingdoms." },
  { x: 905, y: 812, n: "Placadonis", d: "The neighbouring kingdom, across the river." },
  { x: 1150, y: 470, n: "Mount Olympus", d: "The mountain of the gods." },
  { x: 800, y: 420, n: "The Forest of Love", d: "A forest that is said to know every heart." },
  { x: 330, y: 470, n: "Hadevlnyia", d: "Home again, where the Jester is waiting." },
  { x: 1275, y: 255, n: "Mount Olympus", d: "Back to the summit." },
  { x: 1395, y: 800, n: "The Underworld", d: "The realm of Reficul." },
];
const CAMP_ROADS = [
  "M262 660C330 740 450 700 560 800",
  "M560 800C660 860 780 760 905 812",
  "M905 812C1070 850 1110 720 1085 630S1100 510 1150 470",
  "M1150 470C1060 400 960 520 800 420",
  "M800 420C660 350 520 540 330 470",
  "M330 470C360 250 620 130 850 150S1140 180 1275 255",
  "M1275 255C1440 330 1500 520 1440 640S1400 740 1395 800",
];
function campMapSvg() {
  const r = caRnd(2026);
  const sh = (h, dx = 9, dy = 11, o = 0.28) => `<g transform="translate(${dx} ${dy})" fill="#1b1410" opacity="${o}">${h}</g>`;
  // round tower with a cone roof, from above
  const tower = (x, y, s, a, b, ln) => {
    let h = sh(`<circle cx="${x}" cy="${y}" r="${s * 1.12}"/>`, s * 0.6, s * 0.7) + `<circle cx="${x}" cy="${y}" r="${s * 1.14}" fill="#d9c49c" stroke="${ln}" stroke-width="2"/>`;
    for (let i = 0; i < 10; i++) {
      const t0 = (i / 10) * Math.PI * 2,
        t1 = ((i + 1) / 10) * Math.PI * 2,
        lit = Math.cos((t0 + t1) / 2 - Math.PI * 1.25);
      h += `<path d="M${n1(x)} ${n1(y)}L${n1(x + Math.cos(t0) * s)} ${n1(y + Math.sin(t0) * s)}L${n1(x + Math.cos(t1) * s)} ${n1(y + Math.sin(t1) * s)}z" fill="${lit > 0.3 ? a[0] : lit > -0.4 ? a[1] : a[2]}" stroke="${ln}" stroke-width=".8"/>`;
    }
    return h + `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(s * 0.16)}" fill="#ffd65a" stroke="${ln}" stroke-width="1.2"/>`;
  };
  // a house or hall: a ridged roof with rows of tiles
  const roof = (x, y, w, h, rot, a, ln = "#4d1c1c") => {
    let t = "";
    for (let k = -h / 2 + 5; k < h / 2; k += 5) t += `M${n1(-w / 2)} ${n1(k)}H${n1(w / 2)}`;
    return `<g transform="translate(${n1(x)} ${n1(y)})"><g transform="translate(${n1(h * 0.18)} ${n1(h * 0.24)}) rotate(${rot})" fill="#1b1410" opacity=".3"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}"/></g><g transform="rotate(${rot})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${a[0]}" stroke="${ln}" stroke-width="1.8"/><rect x="${-w / 2}" width="${w}" height="${h / 2}" fill="${a[2]}"/>${caP(t, "none", ln, 0.8, 'opacity=".45"')}${caP(`M${-w / 2} 0H${w / 2}`, "none", ln, 1.8)}</g></g>`;
  };
  const tree = (x, y, s, c) =>
    `<circle cx="${n1(x + s * 0.5)}" cy="${n1(y + s * 0.6)}" r="${n1(s)}" fill="#1b1410" opacity=".28"/><circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(s)}" fill="${c[1]}" stroke="${c[2]}" stroke-width="1.4"/><circle cx="${n1(x - s * 0.24)}" cy="${n1(y - s * 0.26)}" r="${n1(s * 0.62)}" fill="${c[0]}"/><circle cx="${n1(x - s * 0.4)}" cy="${n1(y - s * 0.44)}" r="${n1(s * 0.2)}" fill="#fff" opacity=".3"/>`;
  const RED = ["#d4594a", "#b23c38", "#7f2430"],
    TEAL = ["#5fb0a6", "#3d8a84", "#235a5a"],
    GREEN = ["#86a35a", "#5f7f41", "#38522a"],
    PINK = ["#ff9fc0", "#e8628f", "#97305c"];
  // walls with walkways and battlements between corner towers
  const keep = (x, y, s, c, ln, stone) => {
    const q = [[-78, -62], [0, -76], [80, -58], [88, 30], [54, 78], [-46, 80], [-88, 24]].map(([a, b]) => [x + a * s, y + b * s]);
    const d = "M" + q.map((p) => p.map(n1).join(" ")).join("L") + "z";
    let h = sh(`<path d="${d}" fill="none" stroke="#1b1410" stroke-width="${16 * s}"/>`) + caP(d, "#c9ad7c", ln, 17 * s) + caP(d, "none", stone, 12 * s) + `<path d="${d}" fill="none" stroke="${ln}" stroke-width="${12 * s}" stroke-dasharray="2 ${6 * s}" opacity=".35"/>`;
    for (let i = 0; i < 26; i++) h += `<rect x="${n1(x + r(-60, 56) * s)}" y="${n1(y + r(-44, 60) * s)}" width="${n1(r(5, 11))}" height="4" rx="1.6" fill="${r() < 0.5 ? "#e4cd9f" : "#a98b5d"}" opacity=".7"/>`;
    h += roof(x - 46 * s, y + 40 * s, 38 * s, 24 * s, 10, c, ln) + roof(x + 44 * s, y + 36 * s, 34 * s, 24 * s, -74, c, ln) + roof(x - 48 * s, y - 24 * s, 34 * s, 22 * s, 84, c, ln);
    // the great hall in the middle: a pyramid roof
    const g = 34 * s;
    h += sh(`<rect x="${x - g}" y="${y - g}" width="${2 * g}" height="${2 * g}"/>`, 14 * s, 17 * s) + `<rect x="${n1(x - g - 4)}" y="${n1(y - g - 4)}" width="${n1(2 * g + 8)}" height="${n1(2 * g + 8)}" fill="${stone}" stroke="${ln}" stroke-width="2"/>`;
    h += caP(`M${x - g} ${y - g}H${x + g}L${x} ${y}z`, c[0], ln, 1.6) + caP(`M${x - g} ${y - g}V${y + g}L${x} ${y}z`, c[0], ln, 1.6) + caP(`M${x + g} ${y - g}V${y + g}L${x} ${y}z`, c[1], ln, 1.6) + caP(`M${x - g} ${y + g}H${x + g}L${x} ${y}z`, c[2], ln, 1.6);
    q.forEach((p, i) => (h += tower(p[0], p[1], (i % 2 ? 17 : 20) * s, c, 0, ln)));
    return h + tower(x, y, 15 * s, c, 0, ln);
  };

  /* the land */
  let h = `<rect width="1600" height="1000" fill="#a9b070"/>`;
  h += caBrush(r, 420, -60, 0, 1580, 1000, ["#bcc07c", "#8f9c58", "#c8c48a", "#7d8d4e"], 0.3, 170);
  // the river, from the mountain to the sea, with sunlit ripples
  const river = "M1150 520C1060 600 1000 660 900 660S770 600 700 660 690 790 640 850 560 900 545 950";
  h += caP(river, "none", "#d8c790", 40);
  // the sea in the west and south
  const coast = "M0 0H96C70 60 128 120 92 190S40 300 84 380 26 520 70 610 40 740 118 800 170 900 300 910 430 960 520 936 640 980 760 960 900 1000 960 1000H0z";
  h += caP(coast, "none", "#e9dba6", 34) + caP(coast, "#4f8fa8", "#c9b277", 5) + `<g clip-path="url(#m-sea)">${caBrush(r, 90, -80, 0, 900, 1000, ["#6fb0c4", "#3b7690", "#8cc6d2"], 0.4, 90)}</g>`;
  h += caP(coast, "none", "#d6eef0", 3, 'stroke-dasharray="22 16" transform="translate(-12 10)" opacity=".7"');
  h += caP(river, "none", "#3b7690", 29) + caP(river, "none", "#5fa3ba", 22) + caP(river, "none", "#bfe3ea", 2.4, 'stroke-dasharray="16 26"');
  // patchwork fields, some burnt
  const fc = [["#d9bd62", "#b8963f"], ["#b9a24e", "#94803a"], ["#8d9d4b", "#6d7d38"], ["#7a5b3c", "#573f2a"], ["#5a4334", "#3d2d24"], ["#cfa95a", "#a98541"]];
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 4; j++) {
      const w = 58,
        q = 44,
        x = 400 + i * (w + 3) + j * 12,
        y = 712 + j * (q + 3) - i * 8,
        c = fc[(r() * fc.length) | 0];
      if (x > 590 + (j === 0 ? 40 : 0)) continue;
      let f = "";
      for (let k = 5; k < q; k += 6) f += `M3 ${k}l${w - 6}-7`;
      h += caG(x, y, 1, caP(`M0 2l${w}-8 6 ${q}-${w} 8z`, c[0], "#4d4a2a", 2) + caP(f, "none", c[1], 2.2));
    }
  for (const [x, y, a] of [[470, 700, 10], [506, 694, -20], [640, 740, 60], [420, 862, 15]]) h += roof(x, y, 26, 18, a, ["#c9a064", "#a57d47", "#7d5b32"], "#3f2b18");
  h += [[448, 742], [612, 716], [520, 850]].map(([x, y]) => caE(x, y, 26, 17, "#2b1f1a", 0.45)).join("");
  // Placadonis' farmland
  for (const [x, y, a, k] of [[1010, 880, 8, 0], [1080, 860, 8, 1], [1040, 926, 8, 2], [1112, 906, 8, 5], [820, 900, -6, 2]]) {
    let f = "";
    for (let q = -18; q < 20; q += 6) f += `M-30 ${q}H30`;
    h += caG(x, y, 1, caP("M-33-21H33V21H-33z", fc[k][0], "#4d4a2a", 2) + caP(f, "none", fc[k][1], 2.2), `rotate(${a})`);
  }

  /* Mount Olympus from above: ridges run out from the peak; the north west faces the light */
  const peak = (cx, cy, R, seed, snow) => {
    const q = caRnd(seed),
      N = 22,
      out = [],
      mid = [];
    for (let i = 0; i < N; i++) {
      const t = (i / N) * Math.PI * 2,
        k = i % 2 ? 0.78 : 1.04;
      out.push([cx + Math.cos(t) * R * k * q(0.88, 1.08), cy + Math.sin(t) * R * 0.84 * k * q(0.88, 1.08)]);
      mid.push([cx + Math.cos(t) * R * 0.46 * (i % 2 ? 0.8 : 1.12), cy + Math.sin(t) * R * 0.4 * (i % 2 ? 0.8 : 1.12)]);
    }
    const P = (p) => p.map(n1).join(" ");
    let g = sh(`<path d="M${out.map(P).join("L")}z"/>`, R * 0.12, R * 0.14, 0.32);
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N,
        t = ((i + 0.5) / N) * Math.PI * 2,
        lit = Math.cos(t - Math.PI * 1.25) * 0.7 + (i % 2 ? -0.42 : 0.42);
      const c = lit > 0.55 ? "#cfc5d6" : lit > 0.1 ? "#ab9fb8" : lit > -0.45 ? "#827796" : "#5c5376",
        c2 = lit > 0.3 ? "#ffffff" : lit > -0.3 ? "#dfe4f4" : "#a9b1d2";
      g += `<path d="M${P(mid[i])}L${P(out[i])}L${P(out[j])}L${P(mid[j])}z" fill="${c}" stroke="#3f3858" stroke-width="1.6"/>`;
      g += `<path d="M${cx} ${cy}L${P(mid[i])}L${P(mid[j])}z" fill="${snow ? c2 : c}" stroke="#6d6890" stroke-width="1"/>`;
      for (let k = 0; k < 3; k++) {
        const a = q(0.55, 0.92);
        g += caP(`M${n1(cx + Math.cos(t + q(-0.08, 0.08)) * R * a)} ${n1(cy + Math.sin(t) * R * 0.84 * a)}l${n1(Math.cos(t) * 15)} ${n1(Math.sin(t) * 13)}`, "none", lit > 0 ? "#efe8f2" : "#3f3858", 2, 'opacity=".5"');
      }
    }
    return g;
  };
  h += peak(1390, 400, 104, 5, false) + peak(1050, 330, 84, 8, false) + peak(1380, 175, 92, 9, true) + peak(1215, 350, 205, 3, true);
  // the temple of the gods on the summit
  h += caE(1215, 345, 88, 88, "url(#m-holy)");
  h += `<g transform="translate(1215 345) rotate(-12)">${sh('<rect x="-38" y="-26" width="76" height="52"/>', 8, 10, 0.35)}<rect x="-44" y="-32" width="88" height="64" rx="3" fill="#e9dfc6" stroke="#8a744a" stroke-width="2"/><rect x="-38" y="-26" width="76" height="26" fill="#fff6dc" stroke="#8a744a" stroke-width="1.6"/><rect x="-38" width="76" height="26" fill="#d9c89c" stroke="#8a744a" stroke-width="1.6"/>${caP("M-38 0H38", "none", "#c99a2e", 4)}${[-36, -22, -8, 8, 22, 36].map((x) => `<circle cx="${x}" cy="-30" r="4" fill="#fff" stroke="#8a744a" stroke-width="1.4"/><circle cx="${x}" cy="30" r="4" fill="#fff" stroke="#8a744a" stroke-width="1.4"/>`).join("")}</g>`;

  /* the Forest of Love: blossom trees round a heart-shaped lake */
  const heart = "M800 402C742 360 738 318 762 304 782 294 798 306 800 322 802 306 818 294 838 304 862 318 858 360 800 402z";
  const wood = [];
  for (let i = 0; i < 210; i++) {
    const t = r(0, Math.PI * 2),
      k = Math.sqrt(r(0.08, 1)),
      x = 800 + Math.cos(t) * 178 * k,
      y = 345 + Math.sin(t) * 122 * k;
    if (Math.abs(x - 800) < 74 && Math.abs(y - 348) < 66) continue;
    if (Math.hypot(x - 800, y - 420) < 32) continue;
    wood.push([x, y, r(9, 17), r() < 0.72 ? PINK : ["#ffc6d6", "#f090ae", "#a8486c"]]);
  }
  h += caE(800, 350, 196, 138, "#c98aa0", 0.35) + caP(heart, "#e9cfa0", "#c79f72", 14) + caP(heart, "#6cc3d6", "#3b7690", 3) + caP("M772 322q8-8 18-4M790 380l10 8", "none", "#dff6fa", 3);
  // other woods, sorted so that trees lower on the map lie on top
  const grove = (cx, cy, rx, ry, n, c = GREEN) => {
    for (let i = 0; i < n; i++) {
      const t = r(0, Math.PI * 2),
        k = Math.sqrt(r());
      wood.push([cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k, r(8, 15), c]);
    }
  };
  grove(520, 330, 110, 60, 60);
  grove(560, 560, 84, 46, 40);
  grove(210, 260, 70, 90, 46);
  grove(720, 60, 220, 40, 60);
  grove(1010, 690, 56, 40, 0);
  grove(380, 900, 40, 18, 12);
  grove(1210, 640, 80, 34, 34);
  grove(1180, 40, 140, 26, 30);
  const DEAD = ["#6b5548", "#4a3a34", "#241a1a"];
  grove(1300, 700, 40, 26, 14, DEAD);
  grove(1530, 660, 46, 60, 26, DEAD);
  h += wood.sort((a, b) => a[1] - b[1]).map((t) => tree(...t)).join("");

  /* the underworld: the earth has split open */
  const pit = "M1250 900L1282 806 1330 776 1346 724 1402 744 1452 716 1490 768 1556 782 1538 848 1580 902 1510 926 1486 980 1420 950 1352 986 1322 930z";
  h += caE(1412, 850, 250, 190, "url(#m-ash)") + caP(pit, "#4a2f2c", "#1c1010", 16) + caP(pit, "#2a0f14", "#6b3a30", 4);
  h += `<g transform="translate(1412 852) scale(.76) translate(-1412 -852)">${caP(pit, "url(#k-hell)", "#7a1420", 6)}</g>` + `<g transform="translate(1412 856) scale(.4) translate(-1412 -852)">${caP(pit, "#ffd27a", "#ff5a2a", 10)}</g>`;
  h += caP("M1282 806l-60-30-20-34M1556 782l34-40M1322 930l-50 36-40 6M1346 724l-16-40M1250 900l-60 6", "none", "#1c1010", 8) + caP("M1282 806l-60-30-20-34M1556 782l34-40M1322 930l-50 36-40 6M1346 724l-16-40M1250 900l-60 6", "none", "#ff6a2b", 3);
  for (let i = 0; i < 26; i++) { const t = r(0, 6.28), k = r(0.95, 1.25); h += caP(`M${n1(1412 + Math.cos(t) * 160 * k)} ${n1(852 + Math.sin(t) * 126 * k)}l${n1(r(6, 14))} ${n1(r(-8, 2))} ${n1(r(2, 8))} ${n1(r(6, 12))}-${n1(r(8, 16))} 4z`, "#5a4640", "#1c1010", 1.6); }

  /* the two kingdoms and their villages */
  h += caE(262, 580, 150, 128, "#c9ad7c", 0.35) + keep(250, 572, 0.98, RED, "#3f2b18", "#e2cfa4");
  for (const [x, y, a] of [[382, 560, 12], [398, 600, -18], [370, 640, 70], [148, 640, 80], [140, 520, -10], [156, 480, 24], [372, 690, 4], [330, 716, -30], [190, 706, 16], [420, 520, 60]]) h += roof(x, y, r(26, 34), r(18, 23), a, RED);
  h += caE(905, 740, 130, 96, "#c9ad7c", 0.35) + keep(912, 730, 0.84, TEAL, "#1f3436", "#cfd6d2");
  for (const [x, y, a] of [[1016, 720, 14], [1024, 764, -70], [806, 740, 80], [820, 790, 12], [998, 806, 30], [838, 830, -20], [960, 850, 6]]) h += roof(x, y, r(26, 34), r(18, 23), a, TEAL, "#1f3436");
  // ships, waves and the compass
  for (const [x, y, a] of [[40, 860, 20], [210, 962, 96]]) h += caG(x, y, 0.9, sh('<path d="M0-34q16 14 14 40l-6 24H-8l-6-24q-2-26 14-40z"/>', 6, 8) + caP("M0-34q16 14 14 40l-6 24H-8l-6-24q-2-26 14-40z", "#a8713f", "#3f2b18", 2.4) + caP("M-22-6q22-14 44 0-22 8-44 0zM-16 14q16-10 32 0-16 7-32 0z", "#fbf1d6", "#7a5a2c", 2), `rotate(${a})`);
  h += caG(1512, 90, 1, `<circle r="50" fill="#f3e4bf" opacity=".85" stroke="#7a5a2c" stroke-width="2.4"/><circle r="40" fill="none" stroke="#7a5a2c" stroke-width="1.2"/>` + caP("M0-46L8-8 0 0zM46 0L8 8 0 0zM0 46L-8 8 0 0zM-46 0L-8-8 0 0z", "#7a1430", "#4d1420", 1) + caP("M0-46L-8-8 0 0zM46 0L8-8 0 0zM0 46L8 8 0 0zM-46 0L-8 8 0 0z", "#e6b22e", "#4d1420", 1));

  /* bridges where the road meets the river */
  for (const [x, y, a] of [[655, 816, 8], [1078, 588, -6]]) h += `<g transform="translate(${x} ${y}) rotate(${a})">${sh('<rect x="-32" y="-11" width="64" height="22"/>', 5, 7)}<rect x="-32" y="-11" width="64" height="22" fill="#b98a55" stroke="#3f2b18" stroke-width="2"/>${caP("M-24-11v22M-14-11v22M-4-11v22M6-11v22M16-11v22M26-11v22", "none", "#6b4726", 1.6)}</g>`;
  // the road itself
  h += CAMP_ROADS.map((d) => caP(d, "none", "#5f4526", 15, 'opacity=".55"') + caP(d, "none", "#ead8ab", 10)).join("");
  const defs = `<defs><clipPath id="m-sea"><path d="${coast}"/></clipPath><radialGradient id="m-holy">${caStop([[0, "#fff3c0", 0.95], [0.6, "#ffe08a", 0.4], [1, "#ffe08a", 0]])}</radialGradient><radialGradient id="m-ash">${caStop([[0, "#2a1716", 0.95], [0.7, "#3a2622", 0.65], [1, "#3a2622", 0]])}</radialGradient><radialGradient id="m-vig" cx=".5" cy=".5" r=".72">${caStop([[0.62, "#3a2410", 0], [1, "#3a2410", 0.6]])}</radialGradient></defs>`;
  return `<svg class="mapart" viewBox="0 0 1600 1000" aria-hidden="true">${defs}${h}<rect width="1600" height="1000" fill="url(#m-vig)"/></svg>`;
}
