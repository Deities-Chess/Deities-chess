// Deities Chess · The campaign's pictures
//
// Every picture of the story is drawn here with code: no image files. A picture is a stack of layers on a
// 1200 x 675 stage. Still parts are whole-stage layers; parts that move are small pieces of their own ("bits"),
// so the browser only has to slide finished pictures around. That keeps the animations smooth and easy on the battery.
// The movements are in css/campaign.css (classes a-...), and they all come to rest after a while.

/* ---------- drawing helpers ---------- */
const caRnd = (seed) => {
  let a = seed >>> 0;
  return (lo = 0, hi = 1) => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return lo + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (hi - lo);
  };
};
const n1 = (v) => Math.round(v * 10) / 10;
// p(path, fill, outline, outline width, more attributes)
const caP = (d, f = "none", s = "", w = 3, x = "") =>
  `<path d="${d}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ""} ${x}/>`;
const caG = (x, y, s, h, more = "") =>
  `<g transform="translate(${n1(x)} ${n1(y)}) scale(${Array.isArray(s) ? s.join(" ") : s})${more ? " " + more : ""}">${h}</g>`;
const caE = (x, y, rx, ry, f, o = 1) =>
  `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${f}"${o < 1 ? ` opacity="${n1(o * 10) / 10}"` : ""}/>`;
// a still layer over the whole stage, and a small moving piece at x, y (its top left corner) of size w x h
const caLayer = (h, cls = "", css = "") =>
  `<svg class="ly ${cls}"${css ? ` style="${css}"` : ""} viewBox="0 0 1200 675" preserveAspectRatio="none">${h}</svg>`;
const caBit = (x, y, w, h, inner, cls = "", css = "") =>
  `<svg class="bit ${cls}" style="left:${n1((x / 1200) * 1000) / 10}%;top:${n1((y / 675) * 1000) / 10}%;width:${n1((w / 1200) * 1000) / 10}%;height:${n1((h / 675) * 1000) / 10}%;${css}" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="none">${inner}</svg>`;

// colours and shadings used by all pictures; put into the page once
const caStop = (a) => a.map(([o, c, p]) => `<stop offset="${o}" stop-color="${c}"${p != null ? ` stop-opacity="${p}"` : ""}/>`).join("");
const caLin = (id, a, x2 = 0, y2 = 1) =>
  `<linearGradient id="k-${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${caStop(a)}</linearGradient>`;
const caRad = (id, a, cx = 0.5, cy = 0.5, r = 0.5) =>
  `<radialGradient id="k-${id}" cx="${cx}" cy="${cy}" r="${r}">${caStop(a)}</radialGradient>`;
const CA_DEFS = `<svg id="cadefs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
${caLin("dusk", [[0, "#4a3a63"], [0.3, "#8a5a78"], [0.55, "#d98a6a"], [0.75, "#f4bf7e"], [1, "#f8dda6"]])}
${caLin("storm", [[0, "#0d1226"], [0.45, "#232c4d"], [0.8, "#4a5478"], [1, "#6d7393"]])}
${caLin("dawn", [[0, "#7fb2d9"], [0.5, "#f6d9b0"], [1, "#ffc98a"]])}
${caLin("night", [[0, "#0c1330"], [1, "#2c3a6b"]])}
${caLin("stone", [[0, "#efdfc0"], [0.55, "#d4bd96"], [1, "#9c8264"]], 1, 0)}
${caLin("stoneN", [[0, "#7f86a6"], [0.55, "#5b6184"], [1, "#363b59"]], 1, 0)}
${caLin("roof", [[0, "#c4473f"], [0.5, "#a02f33"], [1, "#6b1c28"]], 1, 0)}
${caLin("roofN", [[0, "#5c3a5e"], [0.5, "#432a4b"], [1, "#271a33"]], 1, 0)}
${caLin("hill1", [[0, "#8d9a56"], [1, "#4f6236"]])}
${caLin("hill2", [[0, "#6f7f45"], [1, "#35472b"]])}
${caLin("mud", [[0, "#8a6a45"], [1, "#4c3626"]])}
${caLin("hillN", [[0, "#36425c"], [1, "#181f33"]])}
${caLin("wallW", [[0, "#8d6f5c"], [0.6, "#b39272"], [1, "#9a7a5e"]])}
${caLin("wallN", [[0, "#1f2340"], [0.6, "#3a3f63"], [1, "#2b2f4e"]])}
${caLin("wallD", [[0, "#a98a72"], [0.6, "#e3c39a"], [1, "#cba67e"]])}
${caLin("wallR", [[0, "#170d1e"], [0.6, "#3b1c33"], [1, "#2a1224"]])}
${caLin("colW", [[0, "#e8d3ae"], [0.5, "#cdb38a"], [1, "#8c7052"]], 1, 0)}
${caLin("colN", [[0, "#6d7399"], [0.5, "#4b5077"], [1, "#2a2e4c"]], 1, 0)}
${caLin("colR", [[0, "#5e3850"], [0.5, "#42233a"], [1, "#220f20"]], 1, 0)}
${caLin("gold", [[0, "#ffe9a0"], [0.5, "#e6b22e"], [1, "#a8700f"]])}
${caLin("steel", [[0, "#f4f7fb"], [0.5, "#b7c0cc"], [1, "#6c7685"]])}
${caLin("dress", [[0, "#5a83ee"], [0.6, "#3a62d6"], [1, "#233f9c"]])}
${caLin("hair", [[0, "#d9743a"], [0.6, "#b04f22"], [1, "#7a2e14"]])}
${caLin("robe", [[0, "#c9343f"], [0.6, "#a01f30"], [1, "#6d1222"]])}
${caLin("cloak", [[0, "#3d3349"], [0.55, "#2a2233"], [1, "#130e1a"]])}
${caLin("envoy", [[0, "#4fa39a"], [0.6, "#2f7f7a"], [1, "#1d5552"]])}
${caLin("skin", [[0, "#ffe6d2"], [1, "#f4c9ab"]])}
${caLin("wood", [[0, "#a8713f"], [1, "#5f3a1e"]])}
${caLin("paper", [[0, "#fbf1d6"], [1, "#e7d1a0"]])}
${caRad("sun", [[0, "#fffbe6"], [0.25, "#ffe9b0"], [0.6, "#ffc77a", 0.45], [1, "#ffb060", 0]])}
${caLin("fth", [[0, "#b9adc6"], [0.35, "#75648c"], [0.72, "#352646"], [1, "#140b1c"]])}
${caLin("fthL", [[0, "#e6dcea"], [0.5, "#a798b8"], [1, "#54446a"]])}
${caLin("hairR", [[0, "#f3eef6"], [0.55, "#c3b7d0"], [1, "#6f6086"]])}
${caLin("robeR", [[0, "#ded3e0"], [0.3, "#a292b0"], [0.68, "#4a3860"], [1, "#160c20"]])}
${caLin("robeA", [[0, "#ded3e0"], [1, "#8b7a9e"]])}
${caLin("skinR", [[0, "#f3e6ea"], [1, "#cdb9cb"]])}
${caRad("emb", [[0, "#ffe2a0", 0.75], [0.45, "#e89a5a", 0.28], [1, "#e89a5a", 0]])}
${caRad("glow", [[0, "#ffe7a0", 0.95], [0.4, "#ffb347", 0.45], [1, "#ff8a2a", 0]])}
${caRad("moon", [[0, "#e6eeff", 0.9], [0.4, "#a9bbf0", 0.35], [1, "#8fa3e0", 0]])}
${caRad("hell", [[0, "#ffd27a", 0.95], [0.35, "#ff5a2a", 0.6], [1, "#a3101c", 0]])}
${caRad("redg", [[0, "#ff5a5a", 0.9], [0.4, "#e01e37", 0.4], [1, "#c0192d", 0]])}
${caRad("puff", [[0, "#5a4a4e", 0.75], [0.6, "#5a4a4e", 0.42], [1, "#5a4a4e", 0]])}
${caRad("fog", [[0, "#1a0f22", 0.85], [0.55, "#1a0f22", 0.5], [1, "#1a0f22", 0]])}
${caRad("mist", [[0, "#8d7396", 0.5], [0.6, "#6a5078", 0.28], [1, "#6a5078", 0]])}
${caRad("fogR", [[0, "#7a2038", 0.55], [1, "#7a2038", 0]])}
${caRad("cloudN", [[0, "#1b2240", 1], [0.65, "#1b2240", 0.8], [1, "#1b2240", 0]])}
${caRad("vig", [[0.55, "#1a0a10", 0], [1, "#1a0a10", 0.62]], 0.5, 0.48, 0.75)}
${caRad("shade", [[0, "#000", 0.42], [1, "#000", 0]])}
</defs></svg>`;

/* ---------- nature and buildings ---------- */
// broad, dry brush strokes: the painted paper look of skies and walls
function caBrush(r, n, x0, y0, x1, y1, cols, o = 0.12, len = 260) {
  let h = "";
  for (let i = 0; i < n; i++) {
    const x = r(x0, x1),
      y = r(y0, y1),
      l = r(len * 0.4, len),
      k = r(2, 9);
    h += `<path d="M${n1(x)} ${n1(y)}q${n1(l / 2)} ${n1(r(-10, 10))} ${n1(l)} ${n1(r(-5, 5))}" stroke="${cols[(r() * cols.length) | 0]}" stroke-width="${n1(k)}" opacity="${n1(r(o * 4, o * 12)) / 10}" fill="none" stroke-linecap="round"/>`;
  }
  return h;
}
function caCloud(x, y, s, f, o = 1, hi = "#fff") {
  return caG(
    x,
    y,
    s,
    `<g opacity="${o}">${caP("M-90 20c-26 0-30-34-4-38 2-30 44-40 60-16 14-26 58-24 66 6 24-12 52 6 44 28 16 4 14 20-2 20z", f)}${caP("M-70 8c10-14 26-14 36-4M-4-2c10-14 30-14 40 0", "none", hi, 4, 'opacity=".35"')}</g>`,
  );
}
function caGrass(r, n, x0, x1, y, col, h = 26) {
  let d = "";
  for (let i = 0; i < n; i++) {
    const x = r(x0, x1),
      t = r(h * 0.4, h),
      b = r(-8, 8);
    d += `M${n1(x)} ${n1(y(x) + 3)}q${n1(b * 0.2)} ${n1(-t * 0.6)} ${n1(b)} ${n1(-t)}`;
  }
  return caP(d, "none", col, 2.4);
}
const caTree = (x, y, s, a = "#5f7a3c", b = "#3f5a2c") =>
  caG(
    x,
    y,
    s,
    caP("M-4 0l2-30h6l3 30z", "#5a3d26") +
      caP("M0-92c22 0 30 18 24 30 12 6 8 32-12 32h-26c-20 0-24-24-10-32-8-14 2-30 24-30z", a, "#2c3d20", 2.4) +
      caP("M2-88c18 2 24 16 18 28 12 8 8 28-10 28H0c16-12 12-36 2-56z", b, "", 0, 'opacity=".7"') +
      caP("M-14-70q6-10 14-8M-22-48q6-8 14-6", "none", "#a9bd6a", 2.6),
  );
const caPine = (x, y, s, a = "#3f5a3c") =>
  caG(x, y, s, caP("M-3 0v-14h6V0z", "#4a3220") + caP("M0-96L-22-56h10L-28-30h12L-34-10h68L16-30h12L12-56h10z", a, "#1e2c1e", 2.2) + caP("M0-96l22 40H12l16 26H16l18 20H6z", "#000", "", 0, 'opacity=".16"'));

// one tower or wall with its own scattered stones, windows and roof
function caTower(r, x, y, w, h, o = {}) {
  const N = o.night,
    st = N ? "url(#k-stoneN)" : "url(#k-stone)",
    ln = N ? "#1d2138" : "#5c4630",
    a = N ? "#8f97ba" : "#f8ecd2",
    b = N ? "#3c4263" : "#b0966e";
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${st}" stroke="${ln}" stroke-width="2.6"/>`;
  const m = Math.round((w * h) / 520);
  for (let i = 0; i < m; i++) {
    const bw = r(7, 13);
    s += `<rect x="${n1(x + 3 + r(0, Math.max(1, w - bw - 6)))}" y="${n1(y + 6 + Math.floor(r(0, (h - 14) / 7)) * 7)}" width="${n1(bw)}" height="5" rx="1.6" fill="${r() < 0.5 ? a : b}" opacity=".55"/>`;
  }
  s += `<rect x="${n1(x + w * 0.7)}" y="${y}" width="${n1(w * 0.3)}" height="${h}" fill="#1a1020" opacity=".16"/>`;
  for (const [wx, wy, ws = 1] of o.win || [])
    s += caG(x + wx * w, y + wy * h, ws, caE(0, 0, 22, 25, "url(#k-glow)", 0.6) + caP("M-5 8V-3a5 6 0 0 1 10 0V8z", o.dark ? "#2a2338" : "#ffd98a", ln, 2) + caP("M0-8V8M-5 1H5", "none", ln, 1.2));
  if (o.roof) {
    const rh = o.roof,
      ov = w * 0.16,
      cx = x + w / 2;
    s += caP(`M${x - ov} ${y + 3}L${cx} ${y - rh}L${x + w + ov} ${y + 3}Q${cx} ${y + 12} ${x - ov} ${y + 3}z`, N ? "url(#k-roofN)" : "url(#k-roof)", N ? "#140d1c" : "#4d1420", 2.6);
    // rows of roof tiles
    let t = "";
    for (let k = 1; k * 9 < rh - 6; k++) {
      const yy = y + 3 - k * 9,
        half = (w / 2 + ov) * (1 - (k * 9) / rh);
      for (let q = -half + 5; q < half - 11; q += 8) t += `M${n1(cx + q)} ${n1(yy)}q4 5 8 0`;
    }
    s += caP(t, "none", N ? "#171022" : "#5e1822", 1.3, 'opacity=".6"');
    s += `<circle cx="${cx}" cy="${y - rh}" r="3.4" fill="url(#k-gold)"/>`;
  } else {
    const c = Math.max(3, Math.round(w / 15)),
      cw = w / (c * 2 - 1);
    s += `<rect x="${x - 4}" y="${y - 2}" width="${w + 8}" height="8" fill="${st}" stroke="${ln}" stroke-width="2.2"/>`;
    for (let i = 0; i < c; i++)
      s += `<rect x="${n1(x + i * 2 * cw)}" y="${n1(y - 13)}" width="${n1(cw)}" height="12" fill="${st}" stroke="${ln}" stroke-width="2"/>`;
  }
  return s;
}
// the castle of Hadevlnyia, about 460 wide and 430 high, standing on y = 0
function caCastle(night, seed = 7) {
  const r = caRnd(seed),
    o = night ? { night: true } : {};
  const ln = night ? "#1d2138" : "#5c4630";
  return (
    caTower(r, -72, -262, 60, 262, { ...o, roof: 92, win: [[0.5, 0.12, 1.1], [0.5, 0.36]] }) +
    caTower(r, 26, -222, 54, 222, { ...o, roof: 80, win: [[0.5, 0.16], [0.5, 0.42]] }) +
    caTower(r, -32, -330, 72, 330, { ...o, roof: 112, win: [[0.5, 0.1, 1.4], [0.28, 0.27], [0.72, 0.27], [0.5, 0.42]] }) +
    caTower(r, -168, -150, 96, 150, { ...o, win: [[0.3, 0.4], [0.7, 0.4]] }) +
    caTower(r, 84, -140, 96, 140, { ...o, win: [[0.3, 0.42], [0.7, 0.42]] }) +
    caTower(r, -212, -196, 54, 196, { ...o, roof: 78, win: [[0.5, 0.18], [0.5, 0.5]] }) +
    caTower(r, 164, -182, 56, 182, { ...o, roof: 80, win: [[0.5, 0.18], [0.5, 0.5]] }) +
    caTower(r, -78, -112, 160, 112, { ...o, win: [[0.12, 0.35], [0.88, 0.35]] }) +
    // the great gate
    caP("M-32 0v-48a32 34 0 0 1 64 0V0z", night ? "#120f1e" : "#3a2618", ln, 4) +
    caP("M-32-20H32M-32-40H32M-20 0v-76M-8 0v-82M8 0v-82M20 0v-76", "none", night ? "#3a3f5e" : "#8a6a44", 3) +
    // war scars: a breach, cracks and scorch marks
    caP("M150-140l10 12 6-6 8 16 8-8v-20z", night ? "#141a30" : "#c99a72", ln, 2) +
    caP("M-140-120l10 22-8 12 12 24M110-96l-8 20 10 14-6 22M-60-210l8 16-6 12 10 18", "none", ln, 2.4, 'opacity=".75"') +
    caE(-110, -30, 34, 22, "#2a1a18", 0.3) +
    caE(120, -110, 26, 18, "#2a1a18", 0.3)
  );
}
const caFlag = (x, y, col, em = "#e6b22e", s = 1) =>
  caG(x, y, s, caP("M0 0c16-8 28 8 46 0l-9 13 9 13c-18 8-30-8-46 0z", col, "#2a1512", 2.2) + caP("M14 7l3 6 6 1-5 4 1 6-5-3-5 3 1-6-4-4 6-1z", em));
// a burnt-out cottage
function caRuin(r, x, y, s) {
  return caG(
    x,
    y,
    s,
    caP("M-44 0v-46l14-8 10 6 14-20 16 24 12-6 20 14V0z", "#b79a74", "#3a2618", 3) +
      caP("M-44-46L-4-92 8-78M42-36L20-62", "none", "#3a2618", 7) +
      caP("M-30-62l30 16M-16-76l26 22", "none", "#3a2618", 4) +
      caP("M-14 0v-26h20V0z", "#2a1a14") +
      caP("M20-28h12v12H20z", "#2a1a14") +
      caP("M-40-30h12M-36-18h14M12-8h16M-8-36h12", "none", "#8a6a48", 2.4) +
      caP("M-44-46q8 14 0 24M6-60q10 20 2 34", "none", "#2a1a14", 6, 'opacity=".4"'),
  );
}

/* ---------- the throne room; mood: "day", "night", "red" or "dawn" ---------- */
const CA_WIN = { day: "url(#k-dusk)", night: "url(#k-night)", red: "url(#k-wallR)", dawn: "url(#k-dawn)" };
function caHall(mood) {
  const r = caRnd(41),
    wall = { day: "url(#k-wallW)", night: "url(#k-wallN)", red: "url(#k-wallR)", dawn: "url(#k-wallD)" }[mood],
    col = mood === "night" ? "url(#k-colN)" : mood === "red" ? "url(#k-colR)" : "url(#k-colW)",
    ln = mood === "night" ? "#171a30" : mood === "red" ? "#12070f" : "#4c3524",
    tA = { day: "#e2c79c", night: "#5a618c", red: "#54283f", dawn: "#f3d9ac" }[mood],
    tB = { day: "#7c4a3c", night: "#262b4a", red: "#1f0d1c", dawn: "#94604a" }[mood];
  let h = `<rect width="1200" height="675" fill="${wall}"/>`;
  // wall stones
  for (let y = 0, k = 0; y < 430; y += 34, k++)
    for (let x = (k % 2) * -40; x < 1200; x += 80)
      h += `<rect x="${n1(x + 2)}" y="${y + 2}" width="76" height="30" rx="5" fill="${r() < 0.5 ? "#fff" : "#000"}" opacity="${n1(r(0.2, 0.9)) / 10}"/>`;
  h += caBrush(r, 46, -40, 0, 1100, 420, ["#fff", "#000"], 0.05, 220);
  // vaulted ceiling
  h += caP("M0 0H1200V56Q1050 6 900 92 750 6 600 92 450 6 300 92 150 6 0 56z", "#000", "", 0, 'opacity=".28"');
  h += caP("M0 60Q150 10 300 96 450 10 600 96 750 10 900 96 1050 10 1200 60", "none", ln, 9) + caP("M0 60Q150 10 300 96 450 10 600 96 750 10 900 96 1050 10 1200 60", "none", tA, 3.4);
  // tall windows with leaded glass
  for (const x of [150, 450, 750, 1050]) {
    h += caP(`M${x - 58} 366V196a58 74 0 0 1 116 0V366z`, col, ln, 4);
    h += caP(`M${x - 44} 356V198a44 60 0 0 1 88 0V356z`, CA_WIN[mood], ln, 3);
    if (mood === "red") h += caP(`M${x - 44} 356V198a44 60 0 0 1 88 0V356z`, "#c0192d", "", 0, 'opacity=".22"');
    h += caP(`M${x} 138V356M${x - 44} 200H${x + 44}M${x - 44} 252H${x + 44}M${x - 44} 304H${x + 44}`, "none", ln, 3);
    h += caP(`M${x - 44} 252l44-52 44 52-44 52z`, "none", ln, 2.4);
    const g = [["#d6304a", -22, 226], ["#3a7bd5", 22, 226], ["#e6b22e", -22, 278], ["#2f9e5b", 22, 278]];
    for (const [c, a, b] of g) h += caP(`M${x + a} ${b - 14}l12 14-12 14-12-14z`, c, "", 0, `opacity="${mood === "day" || mood === "dawn" ? 0.75 : 0.3}"`);
    h += `<rect x="${x - 66}" y="362" width="132" height="12" rx="3" fill="${col}" stroke="${ln}" stroke-width="3"/>`;
  }
  // the chequered floor, running to a vanishing point behind the throne
  h += `<rect y="430" width="1200" height="245" fill="${tB}"/>`;
  const ys = [430, 446, 468, 498, 538, 592, 675],
    vx = 600,
    vy = 330;
  for (let q = 0; q < 6; q++)
    for (let c = -14; c < 14; c++) {
      if ((q + c) & 1) continue;
      const at = (cc, y) => vx + cc * 118 * ((y - vy) / (675 - vy));
      h += `<path d="M${n1(at(c, ys[q]))} ${ys[q]}L${n1(at(c + 1, ys[q]))} ${ys[q]}L${n1(at(c + 1, ys[q + 1]))} ${ys[q + 1]}L${n1(at(c, ys[q + 1]))} ${ys[q + 1]}z" fill="${tA}" opacity="${n1(8 - r(0, 1.6)) / 10}"/>`;
    }
  h += `<rect y="426" width="1200" height="9" fill="${ln}"/>`;
  // the dais, the carpet and the throne
  h += caP("M400 446h400l24 22H376z", col, ln, 3) + caP("M370 468h460l30 26H340z", col, ln, 3);
  h += caP("M548 440h104l108 235H440z", mood === "night" ? "#4a1c3e" : mood === "red" ? "#5a1024" : "#a01f30", ln, 3) + caP("M560 440L466 675M640 440l94 235", "none", "#e6b22e", 4, 'opacity=".8"');
  h += caP("M540 442V214q60-64 120 0v228z", "url(#k-wood)", ln, 4) + caP("M554 400V230q46-46 92 0v170z", "url(#k-robe)", ln, 3);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) h += `<circle cx="${578 + j * 44}" cy="${254 + i * 38}" r="4" fill="url(#k-gold)"/>`;
  h += caP("M530 214q8-26 26-10 4-34 44-44 40 10 44 44 18-16 26 10-70-44-140 0z", "url(#k-gold)", ln, 3) + `<circle cx="600" cy="184" r="8" fill="#d6304a" stroke="${ln}" stroke-width="2.4"/>`;
  h += `<rect x="520" y="352" width="28" height="92" rx="6" fill="url(#k-wood)" stroke="${ln}" stroke-width="3"/><rect x="652" y="352" width="28" height="92" rx="6" fill="url(#k-wood)" stroke="${ln}" stroke-width="3"/><circle cx="534" cy="350" r="12" fill="url(#k-gold)" stroke="${ln}" stroke-width="3"/><circle cx="666" cy="350" r="12" fill="url(#k-gold)" stroke="${ln}" stroke-width="3"/>`;
  // columns and long banners between the windows
  for (const x of [0, 300, 900, 1200]) {
    h += `<rect x="${x - 30}" y="96" width="60" height="334" fill="${col}" stroke="${ln}" stroke-width="3.4"/>`;
    h += caP(`M${x - 14} 116V410M${x + 2} 116V410M${x + 16} 116V410`, "none", ln, 2, 'opacity=".45"');
    h += `<rect x="${x - 42}" y="82" width="84" height="22" rx="5" fill="${col}" stroke="${ln}" stroke-width="3.4"/><rect x="${x - 42}" y="416" width="84" height="22" rx="5" fill="${col}" stroke="${ln}" stroke-width="3.4"/>`;
  }
  for (const x of [300, 900]) {
    h += caP(`M${x - 24} 128h48v176l-24-22-24 22z`, mood === "night" ? "#3c2a62" : mood === "red" ? "#4a0f24" : "#2d4fb0", ln, 3) + caP(`M${x - 18} 134h36`, "none", "#e6b22e", 3);
    h += caG(x, 196, 0.8, caP("M-20 14l-4-28 14 10L0-22l10 18 14-10-4 28z", "url(#k-gold)", ln, 2.4) + caP("M-20 22h40", "none", "#e6b22e", 5));
  }
  return h;
}
// a wall torch: the flame is a moving bit
const caTorch = (x, y, blue) =>
  caBit(x - 70, y - 110, 140, 150, caE(x, y - 34, 68, 68, blue ? "url(#k-moon)" : "url(#k-glow)"), "a-flick") +
  caBit(x - 20, y - 66, 40, 96, caP(`M${x - 6} ${y - 8}h12l-3 34h-6z`, "url(#k-wood)", "#2a1512", 2.4) + caP(`M${x - 11} ${y - 14}h22v8h-22z`, "url(#k-steel)", "#2a1512", 2.4)) +
  caBit(
    x - 18,
    y - 60,
    36,
    50,
    caP(`M${x} ${y - 58}c14 16 16 30 8 44h-16c-10-14-4-22 0-30 2 6 4 8 6 8-2-8 0-14 2-22z`, blue ? "#8fb4ff" : "#ff9a2a") + caP(`M${x} ${y - 38}c8 10 8 16 4 24h-8c-5-8-1-14 4-24z`, blue ? "#e9f1ff" : "#ffe7a0"),
    "a-flame",
  );

/* ---------- the characters: simple, rounded shapes with a dark outline. Each stands on y = 0 ---------- */
const CO = "#33191a";
const caCrownS = (x, y, s, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${caP("M-18 8l-4-22 11 9L0-20l11 15 11-9-4 22z", "url(#k-gold)", CO, 2.4)}<circle cx="0" cy="-2" r="3.2" fill="#5aa8ff" stroke="${CO}" stroke-width="1.4"/></g>`;
const caCrownK = (x, y, s, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${caP("M-26-4Q0-46 26-4z", "#a01f30", CO, 2.6)}${caP("M-30 14l-6-32 16 12L0-30l20 24 16-12-6 32z", "url(#k-gold)", CO, 3)}${caP("M-30 14Q0 22 30 14v9Q0 31-30 23z", "url(#k-gold)", CO, 2.6)}<circle cy="4" r="4.6" fill="#d6304a" stroke="${CO}" stroke-width="1.6"/><circle cx="-16" cy="6" r="3.2" fill="#3a7bd5"/><circle cx="16" cy="6" r="3.2" fill="#2f9e5b"/><circle cy="-33" r="4" fill="url(#k-gold)" stroke="${CO}" stroke-width="1.6"/></g>`;
// Princess Valerie from the front. mood: calm, still (she feels nothing), fear, brave, plead, sad, joy, love. arms: down, plead, fists, reach (one hand held out to the left)
function caVal(o = {}) {
  const m = o.mood || "calm";
  const brow = { calm: "M-19-268q7-4 13 0M6-268q7-4 13 0", fear: "M-20-268q7-6 13-7M7-275q7 1 13 7", brave: "M-20-273l14 5M6-268l14-5", plead: "M-20-267q7-6 13-8M7-275q7 2 13 8", sad: "M-20-266q7-5 13-7M7-273q7 2 13 7", still: "M-19-267h13M6-267h13", joy: "M-19-270q7-6 13-1M6-271q7-5 13 1", love: "M-19-269q7-5 13-1M6-270q7-4 13 1" }[m];
  const mouth = { calm: "M-7-236q7 6 14 0", fear: "M-5-233a5 6 0 1 1 10 0a5 6 0 1 1-10 0", brave: "M-6-234h12", plead: "M-6-232q6-6 12 0", sad: "M-7-231q7-6 14 0", still: "M-6-233h12", joy: "M-10-238q10 16 20 0z", love: "M-8-236q8 8 16 0" }[m];
  const arms = {
    down: caP("M-30-198c-20 16-28 56-24 92l14 2c0-30 6-52 20-66z", "url(#k-dress)", CO, 3) + caP("M30-198c20 16 28 56 24 92l-14 2c0-30-6-52-20-66z", "url(#k-dress)", CO, 3) + caE(-47, -98, 8, 10, "url(#k-skin)") + caE(47, -98, 8, 10, "url(#k-skin)"),
    plead: caP("M-30-198c-22 14-24 44-14 58 14 10 32 0 42-14l-6-12c-10 8-18 10-22 6 0-8 6-16 14-22z", "url(#k-dress)", CO, 3) + caP("M30-198c22 14 24 44 14 58-14 10-32 0-42-14l6-12c10 8 18 10 22 6 0-8-6-16-14-22z", "url(#k-dress)", CO, 3) + caP("M-9-172q9-14 18 0l-2 22H-7z", "url(#k-skin)", CO, 2.6) + caP("M0-178v26", "none", CO, 1.8),
    fists: caP("M-30-198c-26 12-38 44-32 74l15 0c-2-24 6-42 24-52z", "url(#k-dress)", CO, 3) + caP("M30-198c26 12 38 44 32 74l-15 0c2-24-6-42-24-52z", "url(#k-dress)", CO, 3) + `<circle cx="-54" cy="-118" r="10" fill="url(#k-skin)" stroke="${CO}" stroke-width="2.6"/><circle cx="54" cy="-118" r="10" fill="url(#k-skin)" stroke="${CO}" stroke-width="2.6"/>`,
    reach: caP("M-30-198c-30 2-58 14-80 32l10 16c20-14 42-20 66-20z", "url(#k-dress)", CO, 3) + caE(-112, -156, 9, 8, "url(#k-skin)") + caP("M30-198c20 16 28 56 24 92l-14 2c0-30-6-52-20-66z", "url(#k-dress)", CO, 3) + caE(47, -98, 8, 10, "url(#k-skin)"),
  }[o.arms || "down"];
  return (
    caE(0, 2, 92, 11, "url(#k-shade)") +
    caP("M-36-262c-12 40-24 78-14 118 34 14 66 14 100 0 10-40-2-78-14-118z", "url(#k-hair)", CO, 3) +
    caP("M-24-150C-34-90-62-40-74 0q74 18 148 0C62-40 34-90 24-150z", "url(#k-dress)", CO, 3) +
    caP("M-10-140Q-24-60-30 6M10-140q14 80 20 146M0-138V8", "none", "#1c3486", 2.6, 'opacity=".55"') +
    caP("M-72-14q72 18 144 0l3 13q-75 20-150 0z", "url(#k-gold)", CO, 2.4) +
    caP("M-32-202q32-16 64 0l-8 58q-24 9-48 0z", "url(#k-dress)", CO, 3) +
    caP("M-14-206q14 16 28 0l-4 16q-10 7-20 0z", "#fff6e4", CO, 2) +
    caP("M-25-147q25 9 50 0l1 9q-26 9-52 0z", "url(#k-gold)", CO, 2) +
    arms +
    caP("M-8-220h16v18q-8 8-16 0z", "#f0bf9f") +
    `<ellipse cy="-252" rx="31" ry="34" fill="url(#k-skin)" stroke="${CO}" stroke-width="3"/>` +
    caP("M-33-244c-6-34 10-50 33-50s39 16 33 50c-6-20-16-30-34-30s-26 10-32 30z", "url(#k-hair)", CO, 3) +
    caP("M-20-284q10-6 18-4M8-286q10 2 14 8", "none", "#f2a56a", 2.6) +
    caCrownS(0, -292, 1.05) +
    `<ellipse cx="-12" cy="-253" rx="${m === "fear" ? 5 : 4}" ry="${m === "fear" ? 6.4 : 5}" fill="#241012"/><ellipse cx="12" cy="-253" rx="${m === "fear" ? 5 : 4}" ry="${m === "fear" ? 6.4 : 5}" fill="#241012"/><circle cx="-10.6" cy="-255" r="1.6" fill="#fff"/><circle cx="13.4" cy="-255" r="1.6" fill="#fff"/>` +
    caE(-20, -242, 6, 4, "#ff8f8f", 0.5) + caE(20, -242, 6, 4, "#ff8f8f", 0.5) +
    caP(brow, "none", "#7a2e14", 3) +
    caP(mouth, m === "fear" || m === "joy" ? "#8a2f3a" : "none", "#8a2f3a", 2.6) +
    (o.tear ? caP("M-13-246q-5 9 0 12 5-3 0-12zM14-244q-5 9 0 12 5-3 0-12z", "#a9d4ff", "#5a8fd0", 1) : "")
  );
}
// Valerie from behind, seen from low down (large, in the foreground)
const caValBack = () =>
  caP("M-60-330C-90-200-150-80-190 0H190C150-80 90-200 60-330z", "url(#k-dress)", CO, 5) +
  caP("M-34-320Q-70-150-100 0M34-320q36 170 66 320M0-320V0", "none", "#1c3486", 5, 'opacity=".5"') +
  caP("M-66-452q66-30 132 0l-10 128q-56 20-112 0z", "url(#k-dress)", CO, 5) +
  caP("M-60-334q60 20 120 0l3 18q-63 22-126 0z", "url(#k-gold)", CO, 4) +
  caP("M-62-446c-44 16-74 80-78 140l28 8c8-44 26-74 54-94z", "url(#k-dress)", CO, 5) + caP("M62-446c44 16 74 80 78 140l-28 8c-8-44-26-74-54-94z", "url(#k-dress)", CO, 5) +
  `<circle cx="-127" cy="-288" r="20" fill="url(#k-skin)" stroke="${CO}" stroke-width="4.6"/><circle cx="127" cy="-288" r="20" fill="url(#k-skin)" stroke="${CO}" stroke-width="4.6"/>` +
  caP("M-134-280v9M-126-277v9M-118-280v8M134-280v9M126-277v9M118-280v8", "none", "#b5795c", 3) +
  caP("M0-634c-62 0-84 50-78 110 4 50-22 90-12 146 20 26 44 14 58 22 20 10 44 10 64 0 14-8 38 4 58-22 10-56-16-96-12-146 6-60-16-110-78-110z", "url(#k-hair)", CO, 5) +
  caP("M-50-560c-10 60-24 110-18 170M-22-600c-10 80-16 160-10 236M10-606c8 90 10 160 4 244M42-580c16 70 18 130 26 186M-60-480q-14 50-14 80", "none", "#7a2e14", 5, 'opacity=".6"') +
  caP("M-36-590q-16 30-16 70M24-604q26 24 30 70", "none", "#f2a56a", 5, 'opacity=".8"') +
  caCrownS(0, -628, 2.5);
// Valerie kneeling, from the side, facing right (she leans over; for the scene with her father)
const caValKneel = () =>
  caE(10, 4, 120, 12, "url(#k-shade)") +
  caP("M-96 0c-10-34 14-78 54-92 40 0 66 30 76 60 6 16 10 24 6 32z", "url(#k-dress)", CO, 3) +
  caP("M-60-14q20-40 40-66M-24-8q12-30 20-56", "none", "#1c3486", 2.6, 'opacity=".55"') +
  caP("M-96 0q-4-10-2-18 70 14 142 6 2 6-4 12z", "url(#k-gold)", CO, 2.4) +
  caP("M-48-88c-6-30 6-60 30-66 24 0 34 22 28 40l-22 40z", "url(#k-dress)", CO, 3) +
  caP("M-26-196c-34 6-52 40-46 84 2 16 10 26 20 26 12-6 26-34 36-60z", "url(#k-hair)", CO, 3) +
  caP("M-8-138c22 10 44 34 66 52l-9 13c-26-8-50-26-68-44z", "url(#k-dress)", CO, 3) + caP("M56-88q14 4 18 14-10 8-24 0z", "url(#k-skin)", CO, 2.4) +
  `<g transform="translate(6 -176) rotate(16)"><ellipse rx="29" ry="31" fill="url(#k-skin)" stroke="${CO}" stroke-width="3"/>${caP("M-32 10c-10-34 6-50 28-50 20 0 30 10 31 26-20-6-34 0-40 28z", "url(#k-hair)", CO, 3)}${caP("M-20-28q12-8 26-4", "none", "#f2a56a", 2.6)}${caCrownS(0, -40, 1)}${caP("M8 0q6 5 12 1", "none", "#241012", 2.8)}${caP("M8-10q6-5 13-1", "none", "#7a2e14", 2.6)}${caP("M8 16q6-5 11-1", "none", "#8a2f3a", 2.4)}${caE(4, 9, 6, 4, "#ff8f8f", 0.5)}${caP("M15 5q-5 9 0 12 5-3 0-12z", "#a9d4ff", "#5a8fd0", 1)}</g>`;
// the king from the front, standing behind his table; the right arm (with the quill) is drawn separately
const caKing = (o = {}) =>
  caP("M-62-190C-84-120-96-50-100 0H100C96-50 84-120 62-190z", "url(#k-robe)", CO, 3.4) +
  caP("M-20-180L-30 0H30L20-180z", "#f7efe0", CO, 3) +
  [[-10, -150], [10, -128], [-8, -100], [12, -74], [-12, -46], [10, -20]].map(([x, y]) => caP(`M${x} ${y}l4 9h-8z`, "#33191a")).join("") +
  caP("M-66-196q66-34 132 0l6 40q-72 26-144 0z", "#f7efe0", CO, 3.4) +
  [[-50, -178], [-28, -168], [0, -164], [28, -168], [50, -178]].map(([x, y]) => caP(`M${x} ${y}l4 9h-8z`, "#33191a")).join("") +
  (o.armL !== false ? caP("M-62-176c-26 20-38 60-34 92l26 6c0-30 8-54 24-70z", "url(#k-robe)", CO, 3.4) + caE(-83, -74, 13, 12, "url(#k-skin)") : "") +
  `<ellipse cy="-246" rx="42" ry="44" fill="url(#k-skin)" stroke="${CO}" stroke-width="3.4"/>` +
  caP("M-44-250c-4 60 14 92 44 98 30-6 48-38 44-98-8 22-20 28-44 26-24 2-36-4-44-26z", "#e9e4dc", CO, 3.2) +
  caP("M-24-206q6 22 14 36M0-204v42M24-206q-6 22-14 36", "none", "#b7aea2", 3) +
  caP("M-22-226q12-12 22-2 10-10 22 2-12 12-22 5-10 7-22-5z", "#fffaf2", CO, 2.4) +
  (o.shut ? caP("M-22-250q7 5 13 0M9-250q7 5 13 0", "none", "#241012", 3) : `<ellipse cx="-15" cy="-251" rx="4.4" ry="5.4" fill="#241012"/><ellipse cx="15" cy="-251" rx="4.4" ry="5.4" fill="#241012"/><circle cx="-13.6" cy="-253" r="1.7" fill="#fff"/><circle cx="16.4" cy="-253" r="1.7" fill="#fff"/>`) +
  caP("M-26-264q10-7 19-1M7-265q9-6 19 1", "none", "#cfc7bb", 5) +
  caP("M-4-244q4 8 8 0", "none", "#d79a7a", 3) +
  (o.crown === false ? caP("M-42-252q-2-40 42-42 44 2 42 42-14-24-42-24t-42 24z", "#e9e4dc", CO, 3) : caCrownK(0, -299, 1.2));
const caKingArm = () => caP("M60-178c30 14 44 40 34 62-14 22-44 24-66 22l-2-20c20 0 36-4 40-14z", "url(#k-robe)", CO, 3.4) + caP("M30-116c-14-2-24 6-20 16 6 8 18 8 24 0z", "url(#k-skin)", CO, 2.6) + caP("M14-100C2-140-4-176-22-204c30 14 38 60 34 100z", "#fbf7ee", CO, 2.4) + caP("M14-100L22-84M10-116Q0-160-14-190", "none", CO, 2);
// the king lying on his back, head to the left. up: eyes open
const caKingLies = () =>
  caE(10, 6, 190, 14, "url(#k-shade)") +
  caP("M-96-50c50-26 180-22 264 6 16 8 18 34 6 46H-104z", "url(#k-robe)", CO, 3.4) +
  caP("M-96-50q90 20 268 6M-60-6q100-14 226 0", "none", "#6d1222", 3, 'opacity=".6"') +
  caP("M-104 2q-6-44 18-58 22 0 26 24T-66 2z", "#f7efe0", CO, 3) + caP("M-84-34l5 8h-9zM-74-14l5 8h-9zM-94-16l5 8h-9z", "#33191a") +
  caP("M-20-38c30-10 60-6 82 6l-6 14c-24-8-46-8-74 0z", "url(#k-robe)", CO, 3) + caE(66, -24, 13, 9, "url(#k-skin)") +
  caP("M168-46q24-6 26 14 0 22-20 34z", "#5a3a22", CO, 3) +
  `<g transform="translate(-136 -40) rotate(-78)"><ellipse rx="36" ry="38" fill="url(#k-skin)" stroke="${CO}" stroke-width="3.2"/>${caP("M-37-2c-4 50 12 78 37 84 25-6 41-34 37-84-7 18-17 24-37 22-20 2-30-4-37-22z", "#e9e4dc", CO, 3)}${caP("M-18 16q9-9 18-1 9-8 18 1-9 9-18 4-9 5-18-4z", "#fffaf2", CO, 2.2)}${caP("M-36-4q-4-36 36-38 40 2 36 38-12-22-36-22t-36 22z", "#e9e4dc", CO, 3)}${caP("M-19-3q6 5 12 0M7-3q6 5 12 0", "none", "#241012", 2.8)}</g>`;
// the Assassin: not a man but a thin shadow. A narrow, pointed hood with two slits of red light, a body that
// tapers into smoke and never touches the floor, and two blades that hang in the air beside him
const caBlade = (x, y, rot, s = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${caP("M-4 0h8l-1 96-3 18-3-18z", "url(#k-steel)", "#1a1420", 2.2)}${caP("M0 6v92", "none", "#7c8691", 1.4)}${caP("M-13-5q13-6 26 0v5q-13-4-26 0z", "#7a1526", "#1a1420", 2.2)}${caP("M-3-28h6v23h-6z", "#2a1a2e", "#1a1420", 2.2)}</g>`;
const CA_INK = "#0c0812";
const caAss = () =>
  caE(0, 4, 54, 8, "url(#k-shade)") + caE(0, -20, 74, 34, "url(#k-fog)", 0.7) +
  // ragged ends of the cloak trail off like smoke
  caP("M-22-232C-46-190-40-150-46-108-50-70-72-52-66-22-54-44-44-50-38-64-38-40-46-26-32-2-28-24-22-34-18-52-14-30-14-18 0 8 10-16 10-32 14-52 22-34 24-22 36-4 42-28 36-42 36-62 46-48 58-46 66-26 72-54 48-72 44-108 40-150 46-190 22-232z", "url(#k-cloak)", CA_INK, 3.4) +
  caP("M-14-214Q-28-140-26-66M0-210V-30M14-214q14 74 10 146", "none", CA_INK, 2.6, 'opacity=".7"') +
  caP("M-30-176q-10 40-10 74M30-176q10 40 10 74", "none", "#5a4a6a", 2.6, 'opacity=".6"') +
  // sharp, narrow shoulders and a torn red scarf
  caP("M-20-240C-38-232-50-214-54-186-40-200-28-204-16-204H16C28-204 40-200 54-186 50-214 38-232 20-240z", "url(#k-cloak)", CA_INK, 3.4) +
  caP("M-20-236q20 12 40 0l4 12q-24 14-48 0z", "#7a1526", CA_INK, 2.6) + caP("M16-228c20 4 34 22 54 18-10 10-20 12-30 10 6 8 14 12 24 12-24 8-44-10-54-32z", "#7a1526", CA_INK, 2.6) +
  // the hood
  caP("M4-352C-14-336-34-304-34-268-32-244-14-230 0-228 14-230 32-244 34-268 34-304 20-330 4-352z", "url(#k-cloak)", CA_INK, 3.6) +
  caP("M0-316C-16-302-23-284-22-264-18-248-8-240 0-238 8-240 18-248 22-264 23-284 16-302 0-316z", "#050308") +
  caP("M-26-290q8-26 24-42", "none", "#6a5b7a", 3) +
  caE(-9, -274, 11, 9, "url(#k-redg)") + caE(9, -274, 11, 9, "url(#k-redg)") +
  caP("M-18-284q8 4 14 14-10-2-14-14zM18-284q-8 4-14 14 10-2 14-14z", "#ff4f4f") +
  caBlade(-82, -182, 10, 1.1) + caBlade(82, -182, -10, 1.1);
// the Assassin lunging to the left: a streak of shadow behind a long blade
const caLunge = () =>
  caP("M-70-226C-20-236 60-214 110-196 180-172 240-186 310-206 260-168 220-158 180-156 230-142 262-144 300-128 230-112 170-126 120-140 160-116 180-100 220-82 140-80 80-112 30-136-10-154-50-172-70-190z", "url(#k-cloak)", CA_INK, 4) +
  caP("M-40-206C40-204 100-170 170-168M-20-186C40-172 90-146 150-134", "none", "#5a4a6a", 3, 'opacity=".6"') +
  caP("M-50-222c50-24 90-16 130-34-14 24-40 32-66 34 20 4 36 2 52-4-30 28-70 26-116 20z", "#7a1526", CA_INK, 3) +
  `<g transform="translate(-150 -160) rotate(74) scale(1.9)">${caP("M-4 0h8l-1 86-3 16-3-16z", "url(#k-steel)", "#1a1420", 2.2)}${caP("M-13-5q13-6 26 0v5q-13-4-26 0z", "#7a1526", "#1a1420", 2.2)}${caP("M-3-26h6v21h-6z", "#2a1a2e", "#1a1420", 2.2)}</g>` +
  caP("M-20-318C-62-312-104-282-112-244-110-216-84-202-58-204-34-212-26-236-28-262-28-284-26-302-20-318z", "url(#k-cloak)", CA_INK, 4) +
  caP("M-50-286C-76-276-98-256-100-238-96-222-80-214-64-216-48-224-44-242-46-260z", "#050308") +
  caE(-78, -246, 20, 12, "url(#k-redg)") + caP("M-94-254q12 0 22 10-14 2-22-10zM-64-254q8 0 12 8-9 2-12-8z", "#ff4f4f");
const caEnvoy = () =>
  caE(0, 2, 74, 10, "url(#k-shade)") +
  caP("M-40-176C-52-110-60-50-64 0H64C60-50 52-110 40-176z", "url(#k-envoy)", CO, 3) + caP("M-10-170L-16 0H16L10-170z", "#dfe8ea", CO, 2.6) +
  caP("M-40-180c-18 20-26 50-22 80l16 2c0-26 6-46 18-58zM40-180c18 20 26 50 22 80l-16 2c0-26-6-46-18-58z", "url(#k-envoy)", CO, 3) + caE(-54, -92, 9, 10, "url(#k-skin)") + caE(54, -92, 9, 10, "url(#k-skin)") +
  caP("M-42-182q42-20 84 0l-6 16q-36 12-72 0z", "url(#k-steel)", CO, 2.6) +
  `<ellipse cy="-222" rx="30" ry="33" fill="#d9a27c" stroke="${CO}" stroke-width="3"/>` +
  caP("M-32-222q-4-38 32-38t32 38q-8-18-32-18t-32 18z", "#3a2a22", CO, 3) + caP("M-32-246q32-26 64 0l4 8q-36-16-72 0z", "url(#k-envoy)", CO, 2.6) + caP("M20-252q22-28 34-14-10 20-30 20z", "#f4f7fb", CO, 2.2) +
  `<ellipse cx="-11" cy="-224" rx="3.6" ry="4.6" fill="#241012"/><ellipse cx="11" cy="-224" rx="3.6" ry="4.6" fill="#241012"/>` + caP("M-8-206q8 5 16 0", "none", "#6a2f22", 2.6) + caP("M-10-196q10 14 20 0", "#3a2a22");
// Reficul: a fallen angel, not a devil. Tall and slender, with silver hair and a tired, gentle face. His halo is broken,
// his wings were white once and have burnt to black from the tips, and embers glow in the crack over his heart.
// Stands on y = 0, about 560 high; the wings are about 600 wide
const caFeather = (x, y, len, a, w, f = "url(#k-fth)") =>
  `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(a)})">${caP(`M0 0C${n1(-w)} ${n1(len * 0.2)} ${n1(-w * 1.05)} ${n1(len * 0.72)} ${n1(-w * 0.1)} ${n1(len)} ${n1(w * 0.8)} ${n1(len * 0.8)} ${n1(w)} ${n1(len * 0.25)} 0 0z`, f, "#1a1024", 2.6)}${caP(`M0 ${n1(len * 0.12)}L0 ${n1(len * 0.84)}`, "none", "#1a1024", 1.5, 'opacity=".45"')}</g>`;
// one wing, drawn for his right side (the left of the picture). lost: feathers that are missing; those in torn are short stumps
function caWing(lost = [], torn = []) {
  let h = "";
  const at = (u) => {
    // along the arm of the wing: shoulder, wrist, tip
    const v = 1 - u;
    return [v * v * v * -26 + 3 * v * v * u * -90 + 3 * v * u * u * -150 + u * u * u * -232, v * v * v * -384 + 3 * v * v * u * -500 + 3 * v * u * u * -590 + u * u * u * -500];
  };
  for (let i = 12; i >= 0; i--) {
    if (lost.includes(i)) continue;
    const u = i / 12,
      [x, y] = at(0.1 + 0.9 * u),
      len = (150 + 190 * Math.sin(Math.PI * (0.16 + 0.62 * u))) * (torn.includes(i) ? 0.5 : 1);
    h += caFeather(x, y, len, 4 + u * u * 30, 17);
  }
  // the short, pale feathers along the arm
  for (let i = 10; i >= 0; i--) {
    const u = i / 10,
      [x, y] = at(0.06 + 0.92 * u);
    h += caFeather(x, y - 2, 72 + 34 * Math.sin(Math.PI * u), 8 + u * 30, 14, "url(#k-fthL)");
  }
  return h + caP("M-22-396C-84-506-136-598-236-504-246-494-240-482-226-486-146-556-98-470-30-368z", "url(#k-fthL)", "#1a1024", 3);
}
const caRef = () =>
  caE(0, -300, 250, 250, "url(#k-emb)", 0.5) +
  caWing([], [9]) + `<g transform="scale(-1 1) translate(0 14) rotate(-7 -30 -384)">${caWing([4, 7, 8], [3, 10])}</g>` +
  // long silver hair behind him
  caP("M-32-506C-66-470-44-430-60-392-66-372-80-362-92-358-76-350-64-350-56-354-60-332-70-318-82-308-56-306-40-322-32-344H32C40-322 58-312 80-312 68-322 60-336 58-354 70-350 82-354 92-364 74-368 64-380 58-396 46-430 66-470 32-506z", "url(#k-hairR)", "#241a30", 3.2) +
  // the robe: white at the shoulders, burnt black at the hem, where it frays into smoke
  caP("M-44-398C-46-300-62-150-92-22-76-34-68-30-62-6-48-28-36-26-26 2-16-22-4-24 6 0 18-24 30-24 38-2 46-28 60-32 72-10 74-26 82-30 92-22 62-150 46-300 44-398 20-412-20-412-44-398z", "url(#k-robeR)", "#1a1024", 3.4) +
  caP("M-18-330Q-40-170-52-40M0-296Q-4-150-8-34M18-330Q36-170 46-44", "none", "#1a1024", 2.8, 'opacity=".4"') +
  caP("M-31-318Q0-304 31-318l2 13Q0-290-33-305z", "url(#k-gold)", "#1a1024", 2.6) + caP("M-6-300L-14-196-4-206 4-186 8-300z", "url(#k-gold)", "#1a1024", 2.4) +
  // the crack over his heart
  caE(8, -362, 34, 34, "url(#k-hell)", 0.8) + caP("M14-388l-9 15 10 9-12 14 8 14", "none", "#ff8a3a", 4) + caP("M14-388l-9 15 10 9-12 14 8 14", "none", "#fff0c0", 1.6) +
  // the arms: one hand held out, the other hangs open; a broken cuff on each wrist
  caP("M-38-402C-68-396-76-350-84-306-90-286-98-272-108-262L-88-244C-70-262-62-280-54-300-46-322-40-334-30-346z", "url(#k-robeA)", "#1a1024", 3.2) + caP("M-108-264c-14 4-28 6-36 14 10 0 14 2 18 4-8 2-12 6-14 12 20 0 40-2 52-14z", "url(#k-skinR)", "#1a1024", 2.6) + caP("M-112-268l22 24-7 7-22-25z", "url(#k-gold)", "#1a1024", 2.2) +
  caP("M38-402C68-396 74-350 72-306 74-280 74-262 72-240L48-242C50-268 46-290 42-306 38-326 36-336 30-346z", "url(#k-robeA)", "#1a1024", 3.2) + caP("M49-240c-2 16 0 30 8 42 2-6 3-10 4-14 3 6 7 10 10 12 4-14 4-26 1-40z", "url(#k-skinR)", "#1a1024", 2.6) + caP("M46-249h28v10H46z", "url(#k-gold)", "#1a1024", 2.2) +
  // neck and head, bowed a little
  caP("M-10-436h20v30q-10 12-20 0z", "#c9b8cc", "#1a1024", 2.4) + caP("M-46-398q18-16 36-16 10 14 20 0 18 0 36 16-14 6-26 4-10 14-20 18-10-4-20-18-12 2-26-4z", "url(#k-fthL)", "#1a1024", 2.8) +
  `<g transform="translate(0 -466) rotate(-4)">` +
  caP("M-34-6C-34-42 34-42 34-6 34 12 28 26 14 38 6 43-6 43-14 38-28 26-34 12-34-6z", "url(#k-skinR)", "#1a1024", 3.2) +
  caP("M4-34C-10-26-28-20-31 4-33 28-44 40-40 66-46 84-56 92-64 96-62 74-60 60-56 44-52 20-52-10-42-32-30-54-12-58 4-54 22-60 40-46 46-28 54-6 52 20 58 46 60 62 64 72 72 84 56 82 46 72 42 56 42 34 36 20 32 0 26-20 14-28 4-34z", "url(#k-hairR)", "#241a30", 3.2) + caP("M-34-28q10-16 28-18M16-46q16 4 22 20M-46 6q0 24-5 42M46 4q0 22 6 40M4-52q-2 8 0 16", "none", "#fff", 2.4, 'opacity=".65"') +
  // half-closed eyes of pale gold under sad brows
  caE(-13, 2, 11, 8, "url(#k-emb)", 0.9) + caE(13, 2, 11, 8, "url(#k-emb)", 0.9) + caP("M-21 1q8-5 16 1-7 8-16-1zM21 1q-8-5-16 1 7 8 16-1z", "#ffe2a0", "#3a2438", 1.8) + caP("M-22-1q9-5 18 2M22-1q-9-5-18 2", "none", "#2a1830", 3) +
  caP("M-24-9q8-6 17-8M24-9q-8-6-17-8", "none", "#8d7f9c", 3) + caP("M-1 4l-3 12 5 2", "none", "#a08aa6", 2.2) + caP("M-7 26q7-4 14 0", "none", "#7a5468", 2.6) +
  `</g>` +
  // the halo: broken, tilted, one piece hanging loose
  caE(4, -540, 74, 30, "url(#k-emb)", 0.8) +
  `<g transform="translate(4 -540) rotate(-9)">${["#1a1024|11", "#e6b22e|6", "#fff0c0|2"].map((q) => { const [c, w] = q.split("|"); return caP("M-14 13C-40 11-54 5-54-2-54-10-30-16 0-16 14-16 26-15 35-12M46-7C56 0 46 9 20 12", "none", c, w) + caP("M58 14l9 13", "none", c, w); }).join("")}</g>`;

/* ---------- the forge in the scorched fields, at night (chapter two, and the arena of its battle) ---------- */
function caSmithy() {
  const r = caRnd(64),
    ln = "#1a1016";
  let h = `<rect width="1200" height="675" fill="url(#k-night)"/>` + caBrush(r, 80, -60, 0, 1150, 360, ["#4a5890", "#0a1028", "#5a4a86"], 0.13, 340);
  for (let i = 0; i < 90; i++) h += `<circle cx="${n1(r(0, 1200))}" cy="${n1(r(0, 300))}" r="${n1(r(0.7, 2.1))}" fill="#fff" opacity="${n1(r(3, 9)) / 10}"/>`;
  h += caE(960, 118, 150, 150, "url(#k-moon)") + caE(960, 118, 40, 40, "#eef2ff") + caE(948, 108, 8, 7, "#cdd6f2") + caE(972, 128, 6, 5, "#cdd6f2");
  h += caP("M0 372L80 330 170 352 290 296 410 346 560 306 700 350 840 300 960 340 1080 296 1200 330V470H0z", "#232c50", "", 0);
  h += caP("M900 420Q960 352 1060 350T1200 372V440H900z", "#1f2746") + caG(1060, 356, 0.32, caCastle(true)) +
    // the crest of its hill, in front of the foot of the walls
    caP("M860 424C920 396 950 362 1000 352 1040 346 1090 346 1124 353 1160 362 1180 384 1200 392V448H860z", "#2c355e", "#151a33", 2.4) + caP("M916 396C950 374 976 360 1006 356M1112 356C1140 360 1158 372 1176 384", "none", "#5b6796", 2.4, 'opacity=".6"') + caP("M1054 350C1048 364 1072 374 1062 388S1090 408 1106 424L1132 424C1114 404 1088 398 1084 386S1074 362 1068 350z", "#56608a", "", 0, 'opacity=".75"') + caP("M0 420Q240 366 520 398T1200 376V520H0z", "#1b2138") + caBrush(r, 40, 0, 390, 1150, 460, ["#34406a", "#121728"], 0.25, 160);
  // the scorched fields run to the horizon
  h += caP("M0 446Q400 410 760 424T1200 414V675H0z", "#2d2024", ln, 3);
  for (let i = -16; i < 34; i++) h += caP(`M${n1(640 + i * 12)} 424L${n1(640 + (i - 7) * 96)} 676`, "none", i % 2 ? "#1c1318" : "#4a342e", 4, 'opacity=".55"');
  h += caBrush(r, 50, 0, 440, 1150, 660, ["#5a3c30", "#120b10"], 0.25, 150);
  for (const [x, y, s] of [[760, 440, 0.5], [820, 446, 0.62], [900, 436, 0.42]]) h += caRuin(r, x, y, s);
  for (const [x, y, s] of [[700, 452, 0.8], [1150, 470, 1.2]]) h += caG(x, y, s, caP("M0 0C-4-30 4-50-2-84M-1-46L-24-70M0-60L20-88M-1-30L18-48", "none", "#120a10", 7));
  // the light of the forge on the ground
  h += caE(300, 560, 520, 150, "url(#k-glow)", 0.55);
  // the smithy: a stone wall, a hearth, posts and a roof of old thatch
  h += `<rect x="60" y="236" width="400" height="306" fill="#4a3a3c" stroke="${ln}" stroke-width="5"/>`;
  for (let y = 0; y < 11; y++)
    for (let x = 0; x < 7; x++) h += `<rect x="${n1(64 + x * 58 - (y % 2) * 26 + r(-2, 2))}" y="${n1(240 + y * 27.5)}" width="${n1(r(48, 55))}" height="24" rx="6" fill="${["#5d484a", "#6e5550", "#4f3d44", "#7a5e52"][(r() * 4) | 0]}"/>`;
  h += `<rect x="36" y="236" width="24" height="306" fill="#1a1016"/>`;
  h += caE(262, 430, 300, 220, "url(#k-glow)", 0.8);
  h += caP("M150 542V400a112 100 0 0 1 224 0V542z", "#8a6a58", ln, 5) + caP("M176 542V406a86 78 0 0 1 172 0V542z", "#1c0c0c", ln, 4);
  for (let i = 0; i < 9; i++) { const a = Math.PI * (1 - i / 8); h += caP(`M${n1(262 + Math.cos(a) * 88)} ${n1(404 - Math.sin(a) * 80)}L${n1(262 + Math.cos(a) * 111)} ${n1(400 - Math.sin(a) * 99)}`, "none", ln, 3); }
  h += caE(262, 500, 90, 74, "url(#k-hell)") + caP("M186 542q8-34 26-30 4-34 26-26 8-40 30-22 14-26 32-2 24-6 24 26 18 14 16 54z", "#ff8a2a") + caP("M206 542q10-26 24-20 6-28 24-18 14-28 30-4 20-4 22 18 14 8 12 24z", "#ffe08a");
  for (let i = 0; i < 14; i++) h += caE(r(186, 340), r(532, 544), r(8, 14), r(5, 8), r() < 0.4 ? "#ff6a2a" : "#2a1416");
  // a beam with horseshoes and tongs
  h += `<rect x="40" y="272" width="440" height="20" fill="url(#k-wood)" stroke="${ln}" stroke-width="4"/>`;
  for (const [x, s] of [[96, 1], [136, 0.9], [398, 1], [436, 0.85]]) h += caG(x, 320, s, caP("M0-28V-18", "none", ln, 3) + caP("M-13 14C-22-4-16-20 0-20S22-4 13 14", "none", ln, 10) + caP("M-13 14C-22-4-16-20 0-20S22-4 13 14", "none", "#a2a8b1", 5));
  for (const x of [52, 462]) h += `<rect x="${x - 13}" y="230" width="26" height="322" fill="url(#k-wood)" stroke="${ln}" stroke-width="4"/>`;
  h += caP("M-10 246L110 116Q260 92 420 116L536 246Q260 214-10 246z", "#5b4230", ln, 5);
  for (let i = 0; i < 70; i++) { const t = r(), x = 0 + t * 520, top = 120 + Math.abs(t - 0.5) * 60; h += caP(`M${n1(x)} ${n1(r(top + 30, 214))}l${n1((t - 0.5) * 26)} ${n1(r(14, 26))}`, "none", r() < 0.5 ? "#7d5c3c" : "#38281f", 3.4); }
  h += `<rect x="330" y="50" width="62" height="78" fill="#5d484a" stroke="${ln}" stroke-width="4"/><rect x="322" y="42" width="78" height="16" rx="3" fill="#6e5550" stroke="${ln}" stroke-width="4"/>`;
  return h;
}
