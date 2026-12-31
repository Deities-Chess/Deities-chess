// Deities Chess · The campaign map: Valerie's road, seen straight from above
//
// The land is 3200 x 2000 and one still picture, drawn once; about half of it fits on the screen at a time.
// What moves on it (campMapLife) is a handful of small pieces, and they come to rest when nobody moves the map.
// Light falls from the top left, so every roof, tree and ridge throws its shadow to the lower right.

const CAMP_W = 3200,
  CAMP_H = 2000;
// the eight stops of the road, in order, and the bonus story. A place can be visited twice.
const CAMP_STOPS = [
  { x: 524, y: 1392, n: "Hadevlnyia", t: "The Fallen Crown", d: "The kingdom of King and Princess, worn thin by war." },
  { x: 1120, y: 1600, n: "The Fields", d: "Scorched farmland between two kingdoms." },
  { x: 1810, y: 1690, n: "Placadonis", d: "The neighbouring kingdom, across the river." },
  { x: 2215, y: 1010, n: "Mount Olympus", d: "The mountain of the gods." },
  { x: 1600, y: 850, n: "The Forest of Love", d: "A forest that is said to know every heart." },
  { x: 790, y: 850, n: "Hadevlnyia", d: "Home again, where the Jester is waiting." },
  { x: 2460, y: 712, n: "Mount Olympus", d: "Back to the summit." },
  { x: 2790, y: 1444, n: "The Underworld", d: "The realm of Reficul." },
  // the bonus story; it is not on the map until chapter eight is finished
  { x: 2890, y: 560, n: "Reficul's Side", d: "How the brightest angel fell." },
];
const CAMP_ROADS = [
  "M524 1392C660 1520 900 1400 1120 1600",
  "M1120 1600C1320 1740 1560 1600 1810 1690",
  "M1810 1690C2140 1760 2260 1500 2190 1300S2130 1120 2215 1010",
  "M2215 1010C2080 860 1880 1040 1600 850",
  "M1600 850C1340 720 1100 1040 790 850",
  "M790 850C800 480 1240 240 1700 280S2230 330 2280 520 2300 730 2460 712",
  "M2460 712C2700 860 3040 960 2960 1240S2800 1360 2790 1490",
];
const CAMP_COAST =
  "M-300 -300H215C215 -200 230 -80 192 10S256 240 184 380S80 600 168 760 52 1040 140 1220 80 1480 236 1600 340 1800 600 1820 860 1920 1040 1872 1280 1960 1520 1920 1840 2080 1960 2300H-300z";
const CAMP_RIVER = "M2300 990C2120 1200 2000 1300 1800 1270S1540 1160 1400 1300 1390 1580 1290 1700 1120 1800 1090 1930";
const CAMP_STREAM = "M1190 560C1020 640 860 540 660 610S380 540 130 640";

const CAMP_FARMS = [[330, 300], [1500, 1120], [640, 420], [1440, 180], [1900, 420], [2560, 1130], [980, 980], [1790, 1100], [300, 800], [700, 1740]];

// points along a path made of M, C and S
function campPts(d, step = 24) {
  const out = [],
    t = d.match(/[A-Z]|-?\d*\.?\d+/g);
  let i = 0,
    c = "",
    x = 0,
    y = 0,
    px = 0,
    py = 0;
  const n = () => +t[i++];
  while (i < t.length) {
    if (/[A-Z]/.test(t[i])) c = t[i++];
    if (c === "M") (x = px = n()), (y = py = n()), out.push([x, y]);
    else if (c === "H") (x = px = n()), (py = y), out.push([x, y]);
    else if (c === "C" || c === "S") {
      const a = c === "C" ? [n(), n()] : [2 * x - px, 2 * y - py],
        b = [n(), n()],
        e = [n(), n()];
      for (let k = 1; k <= step; k++) {
        const u = k / step,
          v = 1 - u;
        out.push([0, 1].map((q) => v * v * v * [x, y][q] + 3 * v * v * u * a[q] + 3 * v * u * u * b[q] + u * u * u * e[q]));
      }
      [px, py] = b;
      [x, y] = e;
    } else i++;
  }
  return out;
}
const campNear = (P, x, y, d) => P.some((p) => Math.abs(p[0] - x) < d && Math.abs(p[1] - y) < d && Math.hypot(p[0] - x, p[1] - y) < d);

// smooth noise, for mountains and meadows
function campNoise(seed) {
  const r = caRnd(seed),
    T = Array.from({ length: 4096 }, () => r());
  const at = (x, y) => T[(((x * 73) ^ (y * 179)) + x * 7 + y * 13) & 4095];
  return (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y);
    let u = x - i,
      v = y - j;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
  };
}
/* Mount Olympus: a height map, lit from the top left and painted in a few flat tones */
const CAMP_PEAKS = [
  [2460, 600, 420, 1],
  [2800, 360, 250, 0.72],
  [2830, 800, 230, 0.62],
  [2130, 640, 190, 0.5],
  [2560, 210, 200, 0.6],
  [3060, 560, 240, 0.66],
  [2280, 330, 150, 0.4],
  [2620, 930, 170, 0.42],
  [2900, 600, 190, 0.45],
];
function campMountains() {
  const X = 1900,
    Y = 0,
    W = 650,
    H = 580,
    K = 2,
    N = campNoise(11),
    hs = new Float32Array(W * H);
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const x = X + i * K,
        y = Y + j * K,
        wx = x + (N(x / 70, y / 70) - 0.5) * 44,
        wy = y + (N(x / 70 + 40, y / 70 + 9) - 0.5) * 44;
      let b = -1;
      for (const [a, c, R, h] of CAMP_PEAKS) {
        const dx = wx - a,
          dy = (wy - c) * 1.12,
          D = Math.hypot(dx, dy) / R;
        if (D > 1.3) continue;
        // ridges run down from every peak and split on the way
        const t = Math.atan2(dy, dx),
          n = N(D * 5 + a, c) * 1.6,
          e = 1 - Math.abs(Math.sin(t * 3.5 + a + n)),
          f = 1 - Math.abs(Math.sin(t * 8 + c + n));
        b = Math.max(b, h * (1 - D * (1.12 - 0.26 * e - 0.1 * f)));
      }
      hs[j * W + i] = b < -0.1 ? -1 : b + (N(wx / 46, wy / 46) - 0.5) * 0.13 + (0.5 - Math.abs(N(wx / 24, wy / 24) - 0.5) * 2) * 0.035;
    }
  const ROCK = ["#443d62", "#5f567f", "#83789b", "#ab9fb8", "#d6cbd6"],
    SNOW = ["#8390c2", "#adb9e0", "#d6def4", "#f2f5ff", "#ffffff"],
    FOOT = ["#5d6a3c", "#74834a", "#8f9c5b", "#a9b26c", "#bfc47f"],
    pal = [FOOT, ROCK, SNOW].map((p) => p.map((c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16))));
  const cv = document.createElement("canvas");
  cv.width = W * K;
  cv.height = H * K;
  const cx = cv.getContext("2d"),
    im = cx.createImageData(W * K, H * K),
    D = im.data;
  const sl = new Float32Array(W * H); // how steeply the ground falls away from the light
  for (let k = W; k < W * (H - 1); k++) sl[k] = hs[k + 1] - hs[k - 1] + hs[k + W] - hs[k - W];
  // painted at full size from the smooth height map, so the edges of the tones are clean
  for (let y = K; y < (H - 2) * K; y++)
    for (let x = K; x < (W - 2) * K; x++) {
      const i = (x / K) | 0,
        j = (y / K) | 0,
        u = x / K - i,
        v = y / K - j,
        k = j * W + i,
        a = hs[k],
        b = hs[k + 1],
        c = hs[k + W],
        d = hs[k + W + 1];
      if (a < -0.05 || b < -0.05 || c < -0.05 || d < -0.05) continue;
      const h = (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
      if (h < 0) continue;
      const g = (sl[k] * (1 - u) + sl[k + 1] * u) * (1 - v) + (sl[k + W] * (1 - u) + sl[k + W + 1] * u) * v,
        s = Math.max(0, Math.min(4, Math.round(2.1 + g * 60))),
        snow = 0.46 - g * 2.5,
        kind = h > snow ? 2 : h > 0.075 ? 1 : 0,
        q = pal[kind][s],
        e = kind && h < 0.087 ? 0.5 : 1,
        o = (y * W * K + x) * 4;
      D[o] = q[0] * e;
      D[o + 1] = q[1] * e;
      D[o + 2] = q[2] * e;
      D[o + 3] = kind ? 255 : Math.min(255, h * 3600);
    }
  cx.putImageData(im, 0, 0);
  return `<image href="${cv.toDataURL()}" x="${X}" y="${Y}" width="${W * K}" height="${H * K}"/>`;
}

function campMapSvg() {
  const r = caRnd(2026);
  const INK = "#3f2b18";
  const sh = (h, dx = 9, dy = 11, o = 0.28) => `<g transform="translate(${n1(dx)} ${n1(dy)})" fill="#1b1410" opacity="${o}">${h}</g>`;
  const pick = (a) => a[(r() * a.length) | 0];
  const C = (x, y, q, f, more = "") => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(q)}" fill="${f}" ${more}/>`;
  const ln = (d, c, w, more = "") => caP(d, "none", c, w, more);

  /* ----- what stands on the land ----- */
  const RED = ["#d4594a", "#b23c38", "#7f2430"],
    TEAL = ["#5fb0a6", "#3d8a84", "#235a5a"],
    THATCH = ["#d3aa68", "#ab8149", "#7d5b32"],
    SLATE = ["#8d93a8", "#6b7188", "#474c63"];
  const LEAF = [
      ["#8fae5c", "#66883f", "#3a552a"],
      ["#7a9c55", "#557a3c", "#304c28"],
      ["#a3b45c", "#7b8f3f", "#4a5c2a"],
      ["#c9a24c", "#9d7a34", "#5f4a22"],
    ],
    PINK = [
      ["#ffb0ca", "#ee6f99", "#97305c"],
      ["#ffcfdc", "#f39ab6", "#a8486c"],
      ["#ff94b8", "#d94f82", "#7f2450"],
    ],
    PINE = ["#5f8a5c", "#3d6647", "#213f30"],
    DEAD = ["#6b5548", "#4a3a34", "#241a1a"];
  // round tower with a cone roof
  const tower = (x, y, s, a, line = INK) => {
    let h = sh(C(x, y, s * 1.12, "#1b1410"), s * 0.6, s * 0.7) + C(x, y, s * 1.24, "#d9c49c", `stroke="${line}" stroke-width="2"`) + C(x, y, s * 1.12, "none", `stroke="${line}" stroke-width="${n1(s * 0.14)}" stroke-dasharray="${n1(s * 0.2)} ${n1(s * 0.24)}" opacity=".5"`);
    for (let i = 0; i < 12; i++) {
      const t0 = (i / 12) * Math.PI * 2,
        t1 = ((i + 1) / 12) * Math.PI * 2,
        lit = Math.cos((t0 + t1) / 2 - Math.PI * 1.25);
      h += `<path d="M${n1(x)} ${n1(y)}L${n1(x + Math.cos(t0) * s)} ${n1(y + Math.sin(t0) * s)}L${n1(x + Math.cos(t1) * s)} ${n1(y + Math.sin(t1) * s)}z" fill="${lit > 0.3 ? a[0] : lit > -0.4 ? a[1] : a[2]}" stroke="${line}" stroke-width=".9"/>`;
    }
    return h + C(x, y, s * 0.64, "none", `stroke="${line}" stroke-width=".9" opacity=".4"`) + C(x, y, s * 0.15, "#ffd65a", `stroke="${line}" stroke-width="1.2"`);
  };
  // a house: a ridged roof with rows of tiles and a chimney
  const roof = (x, y, w, h, rot, a, line = "#4d1c1c", chim = true) => {
    let t = "";
    for (let k = -h / 2 + 5; k < h / 2; k += 5) t += `M${n1(-w / 2)} ${n1(k)}H${n1(w / 2)}`;
    for (let k = -w / 2 + 6; k < w / 2; k += 9) t += `M${n1(k)} ${n1(-h / 2)}v4M${n1(k + 4)} ${n1(h / 2 - 6)}v4`;
    return `<g transform="translate(${n1(x)} ${n1(y)})"><g transform="translate(${n1(h * 0.2)} ${n1(h * 0.26)}) rotate(${n1(rot)})" fill="#1b1410" opacity=".32"><rect x="${n1(-w / 2)}" y="${n1(-h / 2)}" width="${n1(w)}" height="${n1(h)}"/></g><g transform="rotate(${n1(rot)})"><rect x="${n1(-w / 2)}" y="${n1(-h / 2)}" width="${n1(w)}" height="${n1(h)}" fill="${a[0]}" stroke="${line}" stroke-width="1.8"/><rect x="${n1(-w / 2)}" width="${n1(w)}" height="${n1(h / 2)}" fill="${a[2]}"/>${ln(t, line, 0.9, 'opacity=".45"')}${ln(`M${n1(-w / 2)} 0H${n1(w / 2)}`, line, 2)}${chim ? `<rect x="${n1(w * 0.2)}" y="${n1(-h * 0.36)}" width="7" height="7" fill="#c9b08a" stroke="${line}" stroke-width="1.4"/><rect x="${n1(w * 0.2 + 2)}" y="${n1(-h * 0.36 + 2)}" width="3" height="3" fill="#2a1a16"/>` : ""}</g></g>`;
  };
  // the crown of a tree, as a ring of soft lobes
  const crown = (x, y, s, n, t0, k = 1.34) => {
    let d = "";
    for (let i = 0; i <= n; i++) {
      const t = t0 + (i / n) * Math.PI * 2,
        m = t - Math.PI / n;
      d += i ? `Q${n1(x + Math.cos(m) * s * k)} ${n1(y + Math.sin(m) * s * k)} ${n1(x + Math.cos(t) * s * 0.9)} ${n1(y + Math.sin(t) * s * 0.9)}` : `M${n1(x + Math.cos(t) * s * 0.9)} ${n1(y + Math.sin(t) * s * 0.9)}`;
    }
    return d + "z";
  };
  const star = (x, y, s, n, t0, k) => {
    let d = "";
    for (let i = 0; i < n * 2; i++) {
      const t = t0 + (i / n) * Math.PI,
        q = i % 2 ? s * k : s;
      d += (i ? "L" : "M") + n1(x + Math.cos(t) * q) + " " + n1(y + Math.sin(t) * q);
    }
    return d + "z";
  };
  const tree = (x, y, s, c) => {
    const t = r(0, 6);
    if (c === PINE)
      return `<path d="${star(x + s * 0.45, y + s * 0.55, s, 9, t, 0.72)}" fill="#1b1410" opacity=".3"/><path d="${star(x, y, s, 9, t, 0.7)}" fill="${c[1]}" stroke="${c[2]}" stroke-width="1.5"/><path d="${star(x - s * 0.08, y - s * 0.1, s * 0.62, 8, t + 0.3, 0.66)}" fill="${c[0]}"/>${C(x - s * 0.1, y - s * 0.12, s * 0.16, "#b7d3a0")}`;
    if (c === DEAD) {
      let d = "";
      for (let i = 0; i < 6; i++) {
        const a = t + i * 1.05;
        d += `M${n1(x)} ${n1(y)}l${n1(Math.cos(a) * s * 0.6)} ${n1(Math.sin(a) * s * 0.6)}l${n1(Math.cos(a + 0.5) * s * 0.5)} ${n1(Math.sin(a + 0.5) * s * 0.5)}m${n1(-Math.cos(a + 0.5) * s * 0.5)} ${n1(-Math.sin(a + 0.5) * s * 0.5)}l${n1(Math.cos(a - 0.4) * s * 0.4)} ${n1(Math.sin(a - 0.4) * s * 0.4)}`;
      }
      return `<g transform="translate(${n1(s * 0.5)} ${n1(s * 0.6)})" opacity=".3">${ln(d, "#1b1410", 3)}</g>` + ln(d, c[2], 4) + ln(d, c[0], 1.6);
    }
    const n = 6 + ((r() * 3) | 0);
    return `<path d="${crown(x + s * 0.45, y + s * 0.55, s, n, t)}" fill="#1b1410" opacity=".28"/><path d="${crown(x, y, s, n, t)}" fill="${c[1]}" stroke="${c[2]}" stroke-width="1.6"/><path d="${crown(x - s * 0.2, y - s * 0.22, s * 0.62, n - 1, t + 1)}" fill="${c[0]}"/>${ln(`M${n1(x + s * 0.2)} ${n1(y + s * 0.5)}q${n1(s * 0.3)} 0 ${n1(s * 0.4)}-${n1(s * 0.3)}M${n1(x - s * 0.5)} ${n1(y - s * 0.4)}q${n1(s * 0.1)}-${n1(s * 0.2)} ${n1(s * 0.3)}-${n1(s * 0.25)}`, "#fff", 1.6, 'opacity=".28"')}`;
  };
  const rock = (x, y, s, c = ["#cfc6b4", "#978d80", "#4d443c"]) =>
    `<path d="M${n1(x - s + s * 0.4)} ${n1(y + s * 0.5)}l${n1(s * 0.4)}-${n1(s)} ${n1(s)}-${n1(s * 0.2)} ${n1(s * 0.6)} ${n1(s * 0.8)}-${n1(s * 0.8)} ${n1(s * 0.7)}z" fill="#1b1410" opacity=".28"/><path d="M${n1(x - s)} ${n1(y)}l${n1(s * 0.4)}-${n1(s)} ${n1(s)}-${n1(s * 0.2)} ${n1(s * 0.6)} ${n1(s * 0.8)}-${n1(s * 0.8)} ${n1(s * 0.7)}z" fill="${c[1]}" stroke="${c[2]}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${n1(x - s * 0.6)} ${n1(y - s)}l${n1(s)}-${n1(s * 0.2)}-${n1(s * 0.4)} ${n1(s * 0.8)}-${n1(s * 0.8)} ${n1(s * 0.2)}z" fill="${c[0]}"/>`;
  // somebody, from above: shoulders and a head
  const soul = (x, y, c, head = "#7a4a26") => C(x + 2, y + 3, 5, "#1b1410", 'opacity=".3"') + caE(x, y, 6, 4.2, c) + C(x, y, 2.9, head);
  const sheep = (x, y) => C(x + 2, y + 3, 6, "#1b1410", 'opacity=".25"') + caE(x, y, 7, 5, "#fbf4e4") + C(x + 6.5, y - 1, 2.6, "#4a3a34");
  const tent = (x, y, s, a, b) => {
    let h = sh(`<path d="${star(x, y, s, 8, 0.2, 0.92)}"/>`, s * 0.35, s * 0.42);
    for (let i = 0; i < 16; i++) {
      const t0 = 0.2 + (i / 16) * Math.PI * 2,
        t1 = 0.2 + ((i + 1) / 16) * Math.PI * 2;
      h += `<path d="M${n1(x)} ${n1(y)}L${n1(x + Math.cos(t0) * s)} ${n1(y + Math.sin(t0) * s)}Q${n1(x + Math.cos((t0 + t1) / 2) * s * 1.14)} ${n1(y + Math.sin((t0 + t1) / 2) * s * 1.14)} ${n1(x + Math.cos(t1) * s)} ${n1(y + Math.sin(t1) * s)}z" fill="${i % 2 ? a : b}" stroke="#4d1420" stroke-width="1.4"/>`;
    }
    return h + `<path d="M${n1(x)} ${n1(y)}L${n1(x + s)} ${n1(y + s * 0.3)}A${s} ${s} 0 0 1 ${n1(x - s * 0.3)} ${n1(y + s)}z" fill="#1b1410" opacity=".2"/>` + C(x, y, s * 0.11, "#ffd65a", 'stroke="#4d1420" stroke-width="1.6"');
  };
  const field = (x, y, w, h, rot, c, kind = 0) => {
    let f = "";
    for (let k = -h / 2 + 6; k < h / 2 - 2; k += kind === 2 ? 14 : 7) f += `M${n1(-w / 2 + 4)} ${n1(k)}Q0 ${n1(k + 3)} ${n1(w / 2 - 4)} ${n1(k)}`;
    let g = caP(`M${n1(-w / 2)} ${n1(-h / 2)}Q0 ${n1(-h / 2 - 5)} ${n1(w / 2)} ${n1(-h / 2)}Q${n1(w / 2 + 4)} 0 ${n1(w / 2)} ${n1(h / 2)}H${n1(-w / 2)}z`, c[0], "#4d4a2a", 2.4) + ln(f, c[1], kind === 2 ? 6 : 2.6, kind === 2 ? 'stroke-dasharray="1 10"' : "");
    if (kind === 1) for (let k = 0; k < 5; k++) { const a = r(-w * 0.38, w * 0.38), b = r(-h * 0.34, h * 0.34); g += C(a + 3, b + 4, 7, "#1b1410", 'opacity=".28"') + C(a, b, 7, "#e6c469", 'stroke="#7d5b22" stroke-width="1.6"') + ln(`M${n1(a - 4)} ${n1(b)}a4 4 0 1 1 4 4`, "#a8792c", 1.4); }
    return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${rot})">${g}</g>`;
  };
  const boat = (x, y, a, s = 1) => caG(x, y, s, sh('<path d="M0-34q16 14 14 40l-6 24H-8l-6-24q-2-26 14-40z"/>', 6, 8) + ln("M-10 36q-14 26-30 40M10 36q14 26 30 40M0 40v34", "#e6f6f7", 3, 'opacity=".55"') + caP("M0-34q16 14 14 40l-6 24H-8l-6-24q-2-26 14-40z", "#a8713f", INK, 2.4) + ln("M-9 2H9M-8 14H8M-7-12H7", "#6b4726", 2) + caP("M-24-6q24-16 48 0-24 9-48 0zM-17 14q17-11 34 0-17 8-34 0z", "#fbf1d6", "#7a5a2c", 2), `rotate(${a})`);

  /* ----- where things may grow ----- */
  const coast = campPts(CAMP_COAST, 14),
    river = campPts(CAMP_RIVER),
    stream = campPts(CAMP_STREAM),
    roads = CAMP_ROADS.map((d) => campPts(d, 40)),
    road = roads.flat();
  const inSea = (x, y) => {
    let c = false;
    for (let i = 0, j = coast.length - 1; i < coast.length; j = i++) {
      const a = coast[i],
        b = coast[j];
      if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  };
  const LAKES = [[1240, 530, 74, 48], [880, 1190, 56, 34], [2480, 1300, 66, 40]];
  const PLACES = [
    [524, 1140, 330, 290],
    [1824, 1470, 270, 230],
    [1600, 680, 380, 280],
    [2820, 1690, 390, 310],
    [820, 740, 150, 170],
    [1120, 1560, 340, 270],
    ...CAMP_FARMS.map(([x, y]) => [x + 40, y + 20, 150, 90]),
    [2070, 1780, 200, 120],
    [1330, 1010, 120, 90],
    [1140, 330, 100, 80],
    ...LAKES.map(([x, y, a, b]) => [x, y, a + 26, b + 24]),
  ];
  const onHill = (x, y, k = 1) => CAMP_PEAKS.some(([a, b, R]) => Math.hypot(x - a, (y - b) * 1.12) < R * k);
  const free = (x, y, d = 26) =>
    !campNear(road, x, y, d) && !campNear(river, x, y, d + 22) && !campNear(stream, x, y, d + 6) && !inSea(x, y) && !campNear(coast, x, y, 44) && !PLACES.some(([a, b, p, q]) => ((x - a) / p) ** 2 + ((y - b) / q) ** 2 < 1);

  /* ----- the land ----- */
  let h = `<rect width="${CAMP_W}" height="${CAMP_H}" fill="#a9b070"/>`;
  for (let i = 0; i < 60; i++) h += caE(r(100, 3200), r(0, 2000), r(120, 330), r(60, 170), pick(["#b9bf79", "#98a45f", "#c5c287", "#8c9b57", "#b0a767"]), 0.32);
  h += caBrush(r, 950, -60, 0, 3200, 2000, ["#bcc07c", "#8f9c58", "#c8c48a", "#7d8d4e"], 0.3, 190);
  // the sea: deep water, shallows, foam
  h += ln(CAMP_COAST, "#d9cf94", 96, 'opacity=".5"') + ln(CAMP_COAST, "#ecdfae", 58);
  // still and running water; the sea is painted over the mouths
  const water = (d, wd) => ln(d, "#d8c790", wd + 22) + ln(d, "#2f6680", wd + 4) + ln(d, "#4f93ad", wd - 4) + ln(d, "#79b8c9", wd * 0.45, 'opacity=".7"') + ln(d, "#d9f0f3", 2.6, 'stroke-dasharray="22 34 10 40"') + ln(d, "#d9f0f3", 1.8, `stroke-dasharray="14 52" transform="translate(${n1(wd * 0.24)} 3)" opacity=".8"`);
  h += water(CAMP_STREAM, 24) + water("M2300 990C2320 900 2280 860 2330 800", 20) + water(CAMP_RIVER, 50);
  h += caP(CAMP_COAST, "#336d8b", "#c9b277", 7);
  h += `<g clip-path="url(#m-sea)">${[[230, "#3d7c98", 0.6], [150, "#4f94ab", 0.7], [86, "#6db4c0", 0.75], [40, "#9ad3d3", 0.8]].map(([w, c, o]) => ln(CAMP_COAST, c, w, `opacity="${o}"`)).join("")}${caBrush(r, 240, -80, 0, 1900, 2000, ["#6fb0c4", "#2c5f7b", "#8cc6d2"], 0.34, 110)}`;
  let w = "";
  for (let i = 0; i < 90; i++) {
    const x = r(-20, 1800),
      y = r(0, 2000);
    if (inSea(x, y)) w += `M${n1(x)} ${n1(y)}q8-8 16 0t16 0`;
  }
  h += ln(w, "#dff1f2", 2.4, 'opacity=".6"') + `</g>` + ln(CAMP_COAST, "#e9f8f7", 5, 'stroke-dasharray="46 20 18 26" transform="translate(-16 6)" opacity=".75"');
  // sand: pebbles and shells
  for (let i = 0; i < coast.length; i += 2) {
    const [x, y] = coast[i];
    if (x > 60 && y > 10 && y < 1990 && x < 1900) h += C(x + r(12, 24), y - r(4, 20), r(1.6, 4), pick(["#b99c68", "#f7efd2", "#a98b5d"]));
  }

  // hills: a few soft contour lines, lit from the left
  for (const [x, y, s] of [[1010, 760, 1.2], [420, 420, 1.3], [1960, 1010, 1], [1500, 1430, 0.8], [2440, 1470, 1.1], [1780, 130, 1.1], [860, 180, 1.2], [2380, 1760, 1.2], [700, 1640, 1], [1010, 1130, 1]])
    h += caG(x, y, s, caE(8, 12, 120, 62, "#4e5d2f", 0.35) + caE(0, 0, 112, 56, "#9fab64") + caE(-12, -10, 82, 38, "#b5bd78") + caE(-22, -17, 46, 19, "#cbcf90") + ln("M60 34q30-10 44-28M30 46q20-2 34-8M-60-34q24-14 60-14", "#5d6a3c", 2.4, 'opacity=".6"'));

  for (const [x, y, a, b] of LAKES) h += caE(x, y, a + 14, b + 12, "#d8c790") + caE(x, y, a, b, "#2f6680") + caE(x - 2, y - 2, a - 8, b - 7, "#4f93ad") + caE(x - 14, y - 8, a * 0.5, b * 0.42, "#79b8c9", 0.7) + ln(`M${x - 30} ${y - 6}q8-6 16 0t16 0M${x + 4} ${y + 14}q8-6 16 0t16 0`, "#d9f0f3", 2.2) + [[-0.5, 0.4], [0.5, -0.3], [0.3, 0.5]].map(([p, q]) => C(x + a * p, y + b * q, 5, "#7da455", 'stroke="#38522a" stroke-width="1.2"')).join("");
  // reeds and stones on the banks
  for (const [P, off] of [[river, 38], [stream, 24]])
    for (let i = 3; i < P.length - 6; i++) {
      const s = r() < 0.5 ? -1 : 1,
        [x, y] = P[i],
        dx = P[i + 1][0] - x,
        dy = P[i + 1][1] - y,
        l = Math.hypot(dx, dy) || 1,
        a = x + ((-dy / l) * off + r(-4, 4)) * s,
        b = y + ((dx / l) * off + r(-4, 4)) * s;
      if (campNear(road, a, b, 34) || inSea(a, b)) continue;
      h += r() < 0.4 ? rock(a, b, r(5, 9)) : ln(`M${n1(a)} ${n1(b)}l-5-12M${n1(a)} ${n1(b)}l1-15M${n1(a)} ${n1(b)}l6-11`, pick(["#4f6a35", "#6d8440"]), 2.4);
    }

  // tufts of grass, flowers and stray stones over the open country
  let g1 = "",
    g2 = "";
  for (let i = 0; i < 1500; i++) {
    const x = r(100, 3190),
      y = r(10, 1990);
    if (inSea(x, y) || campNear(road, x, y, 16) || campNear(river, x, y, 40) || onHill(x, y, 0.95)) continue;
    const k = r();
    if (k < 0.5) g1 += `M${n1(x)} ${n1(y)}l-4-8M${n1(x)} ${n1(y)}l1-10M${n1(x)} ${n1(y)}l5-7`;
    else if (k < 0.78) g2 += `M${n1(x)} ${n1(y)}l-3-6M${n1(x)} ${n1(y)}l3-6`;
    else if (k < 0.96) { const c = pick(["#fff4d8", "#f2c14e", "#d8607a", "#9f8fd6"]); h += C(x, y, 2.4, c) + C(x + 7, y + 4, 2, c) + C(x - 4, y + 7, 2, c); }
    else h += rock(x, y, r(5, 10));
  }
  h += ln(g1, "#6f7f45", 2, 'opacity=".75"') + ln(g2, "#d6d79c", 2, 'opacity=".8"');

  h += campMountains();
  // pink moss under the Forest of Love, burnt earth round the Underworld
  h += caE(1600, 650, 410, 298, "#d79ab0", 0.4) + caE(1600, 650, 330, 230, "#eab6c4", 0.35) + caE(2820, 1690, 480, 390, "url(#m-ash)");

  /* ----- farmland ----- */
  const fc = [["#d9bd62", "#b8963f"], ["#c3ab56", "#94803a"], ["#8d9d4b", "#6d7d38"], ["#7a5b3c", "#573f2a"], ["#5a4334", "#3d2d24"], ["#cfa95a", "#a98541"], ["#a9ad58", "#7f8a3c"]];
  // the Fields: half of them burnt
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 5; j++) {
      const x = 880 + i * 92 + j * 12,
        y = 1420 + j * 74 - i * 12;
      if (campNear(roads[0], x, y, 44) || campNear(roads[1], x, y, 44) || campNear(river, x, y, 78)) continue;
      const burnt = r() < 0.3;
      h += field(x, y, 84, 66, -7, burnt ? fc[4] : pick([fc[0], fc[1], fc[2], fc[6], fc[5], fc[0], fc[3]]), burnt ? 0 : pick([0, 0, 1, 2]));
      if (burnt) h += caE(x, y, r(20, 34), r(12, 22), "#1f1512", 0.55) + ln(`M${x - 14} ${y + 6}l10-14 6 12 12-16`, "#d0622a", 2, 'opacity=".7"');
    }
  h += ln("M836 1392l520-70M860 1772l330 6", "#5f4526", 3, 'stroke-dasharray="2 10"');
  // what the war left: craters, a broken trebuchet, a camp
  for (const [x, y, s] of [[860, 1530, 1], [1490, 1500, 0.8], [1240, 1510, 0.9]]) h += caG(x, y, s, caE(0, 0, 30, 22, "#6d5236") + caE(3, 3, 22, 15, "#2b1f1a") + ln("M-34-14l-12-8M30-16l14-8M-28 18l-12 10M26 20l12 8", "#4c3626", 4));
  h += caG(1250, 1296, 1, sh('<rect x="-34" y="-14" width="68" height="28"/>', 7, 9) + ln("M-34-14H34M-34 14H34M-20-20V20M16-20V20", "#7a5430", 7) + ln("M-20 0L62-26M40-30l24 4", "#5f3a1e", 7) + [[-28, -20], [-28, 20], [26, -20], [26, 20]].map(([x, y]) => caE(x, y, 11, 4.5, INK)).join(""), "rotate(18)");
  h += [[1130, 1300, 0], [1172, 1322, 40], [1092, 1326, 80]].map(([x, y, a]) => roof(x, y, 34, 26, a, ["#efe3c4", "#d8c79c", "#a99568"], "#5a4a34", false)).join("") + C(1132, 1344, 7, "#2b1f1a") + C(1132, 1344, 4, "#ff8a3a");
  for (const [x, y, a] of [[880, 1346, 10], [928, 1332, -20], [1450, 1590, 60], [842, 1690, 15], [890, 1712, -30], [1040, 1716, 4]]) h += roof(x, y, r(38, 48), r(26, 32), a, THATCH, INK);
  h += [[1000, 1660], [1160, 1452], [930, 1600]].map(([x, y]) => soul(x, y, "#8a6a45", "#d9bd62")).join("");
  // the windmill's tower (its sails turn above it)
  h += tower(1200, 1384, 24, THATCH);
  // Placadonis' farms, vineyards and orchards
  for (const [x, y, a, k, t] of [[2010, 1770, 8, 0, 1], [2120, 1750, 8, 1, 0], [2030, 1860, 8, 2, 2], [2140, 1846, 8, 5, 0], [1650, 1800, -6, 2, 2], [1760, 1812, -6, 0, 1], [2240, 1830, 10, 6, 2], [1560, 1740, -8, 6, 0]]) h += field(x, y, 98, 78, a, fc[k], t);
  for (const [x, y, a] of [[1930, 1790, 10], [1944, 1850, 80], [2220, 1756, -14]]) h += roof(x, y, 46, 32, a, THATCH, INK);
  // farms scattered over the land, each with a yard and sheep
  for (const [x, y] of CAMP_FARMS) {
    h += caE(x, y + 8, 74, 50, "#c9ad7c", 0.55) + field(x + 104, y + 6, 86, 70, 6, pick(fc.slice(0, 3)), pick([0, 1, 2])) + roof(x - 26, y - 14, 46, 30, -12, THATCH, INK) + roof(x + 26, y + 18, 34, 24, 76, pick([THATCH, RED]), INK) + ln(`M${x - 66} ${y + 34}q50 34 110 16M${x - 70} ${y + 28}v-40`, "#6b4726", 3, 'stroke-dasharray="9 5"');
    for (let k = 0; k < 6; k++) h += sheep(x - 50 + r(0, 70), y + 56 + r(0, 34));
    h += soul(x + 4, y + 36, "#4a6ab0");
  }

  /* ----- roads: small ones first, then the road itself ----- */
  const paths = ["M524 1392C420 1500 420 1600 700 1740", "M790 850C600 700 500 640 330 330", "M1240 600C1300 680 1360 720 1420 780", "M1810 1690C1840 1740 1880 1780 1940 1810", "M1330 1010C1400 1060 1440 1090 1500 1130", "M1140 330C1180 380 1230 420 1240 480", "M2190 1300C2320 1260 2440 1220 2560 1150"];
  h += paths.map((d) => ln(d, "#6b5230", 11, 'opacity=".4"') + ln(d, "#d8c394", 7)).join("");
  const paint = CAMP_ROADS.map((d) => ln(d, "#4c3620", 32, 'opacity=".3" transform="translate(3 5)"') + ln(d, "#6b5230", 28) + ln(d, "#e2cd9b", 22) + ln(d, "#f1e2b8", 12, 'opacity=".7"')).join("");
  h += paint;
  let ruts = "";
  for (const p of road) if (r() < 0.5) ruts += `M${n1(p[0] + r(-8, 8))} ${n1(p[1] + r(-8, 8))}l${n1(r(2, 6))} ${n1(r(-2, 2))}`;
  h += ln(ruts, "#a98b5d", 3.4);
  // stone bridges wherever a road meets water
  const bridge = (R, W, wd) => {
    let best = null,
      bd = 30;
    for (let i = 1; i < R.length - 1; i++)
      for (const q of W) {
        const d = Math.hypot(R[i][0] - q[0], R[i][1] - q[1]);
        if (d < bd) (bd = d), (best = [R[i], Math.atan2(R[i + 1][1] - R[i - 1][1], R[i + 1][0] - R[i - 1][0])]);
      }
    if (!best) return "";
    const L = wd / 2 + 16;
    let s = "";
    for (let k = -L + 7; k < L; k += 8) s += `M${n1(k)}-15V15`;
    return `<g transform="translate(${n1(best[0][0])} ${n1(best[0][1])}) rotate(${n1((best[1] * 180) / Math.PI)})">${sh(`<rect x="${-L}" y="-19" width="${2 * L}" height="38"/>`, 6, 10, 0.4)}<rect x="${-L}" y="-19" width="${2 * L}" height="38" rx="3" fill="#a8977c" stroke="${INK}" stroke-width="2.4"/><rect x="${-L}" y="-13" width="${2 * L}" height="26" fill="#dcc9a2" stroke="${INK}" stroke-width="1.4"/>${ln(s, "#9c8560", 1.6)}${[[-L, -16], [L, -16], [-L, 16], [L, 16]].map(([x, y]) => C(x, y, 7, "#cfbf9e", `stroke="${INK}" stroke-width="2"`)).join("")}</g>`;
  };
  // milestones and lanterns beside the road
  for (const R of roads.slice(0, 5)) for (let i = 8; i < R.length - 6; i += 13) h += rock(R[i][0] + 22, R[i][1] - 20, 6, ["#f1e7d0", "#c4b799", "#4d443c"]);

  /* ----- woods ----- */
  const wood = [];
  const grove = (cx, cy, rx, ry, n, cs) => {
    for (let i = 0; i < n; i++) {
      const t = r(0, Math.PI * 2),
        k = Math.sqrt(r()),
        x = cx + Math.cos(t) * rx * k,
        y = cy + Math.sin(t) * ry * k,
        s = r(15, 27);
      if (free(x, y, s + 14) && !onHill(x, y, 0.72)) wood.push([x, y, s, cs === PINE ? PINE : pick(cs)]);
    }
  };
  const G = LEAF.slice(0, 3);
  for (const [x, y, a, b, n] of [[1040, 640, 200, 100, 80], [1130, 1200, 170, 90, 70], [420, 560, 130, 150, 60], [1440, 110, 420, 80, 110], [780, 330, 150, 100, 50], [2420, 1220, 150, 70, 40], [2360, 90, 300, 50, 50], [770, 1800, 90, 30, 14], [1990, 1130, 110, 80, 34], [1230, 860, 130, 70, 40], [560, 150, 260, 90, 66], [1680, 1090, 100, 60, 26], [2420, 1900, 200, 80, 60], [2360, 1560, 100, 120, 44], [1520, 1840, 100, 50, 24], [320, 1720, 60, 40, 10], [1980, 230, 120, 110, 44]]) grove(x, y, a, b, n, G);
  grove(1040, 640, 160, 80, 14, [LEAF[3]]);
  grove(2360, 1560, 100, 120, 10, [LEAF[3]]);
  for (const [x, y, a, b, n] of [[2060, 830, 130, 110, 60], [2330, 1060, 190, 50, 40], [2960, 1010, 210, 80, 70], [2700, 1090, 180, 60, 44], [3120, 250, 90, 180, 50], [2130, 430, 110, 110, 44], [2980, 120, 200, 90, 60]]) grove(x, y, a, b, n, PINE);
  // lone trees and hedges
  for (let i = 0; i < 260; i++) {
    const x = r(150, 3180),
      y = r(20, 1980);
    if (free(x, y, 40) && !onHill(x, y, 0.9)) wood.push([x, y, r(12, 22), pick(G)]);
  }
  /* the Forest of Love: blossom trees round a heart-shaped lake, all alight */
  const FX = 1600,
    FY = 650;
  for (let i = 0; i < 300; i++) {
    const t = r(0, Math.PI * 2),
      k = Math.sqrt(r(0.1, 1)),
      x = FX + Math.cos(t) * 370 * k,
      y = FY + Math.sin(t) * 262 * k;
    if ((Math.abs(x - FX) < 160 && Math.abs(y - FY + 14) < 142) || campNear(road, x, y, 44) || campNear(stream, x, y, 30) || (Math.abs(x - 1810) < 60 && Math.abs(y - 600) < 52) || (Math.abs(x - FX) < 30 && y > FY + 90)) continue;
    wood.push([x, y, r(17, 30), pick(PINK)]);
  }
  const petal = [];
  for (let i = 0; i < 260; i++) {
    const t = r(0, 6.28),
      k = Math.sqrt(r()) * 1.08;
    petal.push(C(FX + Math.cos(t) * 420 * k, FY + Math.sin(t) * 300 * k, r(1.8, 3.6), pick(["#ffd6e2", "#ff9fc0", "#fff0f4"])));
  }
  h += petal.join("") + ln(`M${FX} 770V850`, "#e9cfa0", 18);
  const heart = "M0 116C-116 32-124-52-76-80-36-100-4-76 0-44 4-76 36-100 76-80 124-52 116 32 0 116z";
  h += `<g transform="translate(${FX} ${FY - 10})">${caP(heart, "#e9cfa0", "#c79f72", 30) + caP(heart, "#3f8fae", "#2f6680", 4) + `<g transform="scale(.84)">${caP(heart, "#6cc3d6")}</g><g transform="translate(-12 -10) scale(.5)">${caP(heart, "#a5e2e8", "", 0, 'opacity=".7"')}</g>` + ln("M-60-50q10-12 26-8M20 40q8-8 16 0t16 0M-40 14q8-8 16 0t16 0", "#effcfd", 3)}`;
  for (let i = 0; i < 26; i++) { const t = (i / 26) * 6.283, k = 16 * Math.sin(t) ** 3 * 8.2, q = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 7.4; h += i % 2 ? C(k, q - 2, 5, pick(["#ff5f8f", "#fff", "#ffd65a"]), 'stroke="#97305c" stroke-width="1.2"') : rock(k, q - 2, 6); }
  for (const [x, y, k] of [[-26, -22, 1], [20, -26, -1]]) h += caG(x, y, [k, 1], caE(0, 2, 13, 8, "#1d4a5c", 0.3) + caE(0, 0, 13, 7, "#fff") + ln("M10-2q12-2 8-12", "#fff", 4) + C(19, -14, 2.6, "#f08a2a"));
  h += `</g>`;
  // a ring of standing stones with a small shrine, and benches
  for (let i = 0; i < 9; i++) { const t = (i / 9) * 6.283; h += rock(1810 + Math.cos(t) * 42, 600 + Math.sin(t) * 34, 9, ["#f7e6ea", "#c9a9b6", "#6b3a50"]); }
  h += C(1810, 600, 17, "#fff2f5", 'stroke="#97305c" stroke-width="2.4"') + `<g transform="translate(1810 600) scale(.09)">${caP(heart, "#e8386d")}</g>`;
  // dead trees and pines round the underworld
  for (let i = 0; i < 90; i++) {
    const t = r(0, 6.28),
      k = r(1.02, 1.42),
      x = 2820 + Math.cos(t) * 340 * k,
      y = 1690 + Math.sin(t) * 270 * k;
    if (x < 3190 && y < 1990 && !campNear(road, x, y, 40)) wood.push([x, y, r(18, 32), DEAD]);
  }
  h += wood.sort((a, b) => a[1] - b[1]).map((t) => tree(...t)).join("");
  // toadstools, stumps and deer at the edge of the woods
  for (const [x, y] of [[1130, 770], [1300, 1190], [560, 330], [1960, 1220], [2300, 1240]]) h += rock(x, y, 7) + C(x + 26, y + 10, 8, "#b98a55", `stroke="${INK}" stroke-width="2"`) + C(x + 26, y + 10, 4, "none", `stroke="${INK}" stroke-width="1"`) + caE(x + 60, y - 14, 11, 5, "#a86a3a") + C(x + 73, y - 16, 4, "#8a5028") + ln(`M${x + 74} ${y - 19}l4-8m-4 8l9-4`, "#5f3a1e", 1.6);

  /* ----- the bridges, now that the banks are dressed ----- */
  h += [[1, river, 50], [2, river, 50], [5, stream, 24]].map(([i, W, k]) => bridge(roads[i], W, k)).join("") + bridge(campPts(paths[1], 40), stream, 24);

  /* ----- Mount Olympus: the temple of the gods ----- */
  h += caE(2460, 590, 190, 170, "url(#m-holy)");
  const temple = (x, y, s, a) => {
    let c = "";
    for (let i = 0; i < 9; i++) for (const q of [-46, 46]) c += C(-64 + i * 16, q, 5, "#fff", 'stroke="#8a744a" stroke-width="1.6"');
    for (let i = 1; i < 6; i++) for (const q of [-64, 64]) c += C(q, -46 + i * 15.4, 5, "#fff", 'stroke="#8a744a" stroke-width="1.6"');
    let t = "";
    for (let k = -52; k <= 52; k += 8) t += `M${k}-34V34`;
    return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${sh('<rect x="-78" y="-60" width="156" height="120"/>', 14, 18, 0.34)}${[0, 6, 12].map((k) => `<rect x="${-84 + k}" y="${-66 + k}" width="${168 - 2 * k}" height="${132 - 2 * k}" rx="3" fill="${["#cfc2a2", "#e0d4b6", "#f1e7cc"][k / 6]}" stroke="#8a744a" stroke-width="1.6"/>`).join("")}${c}<rect x="-56" y="-36" width="112" height="36" fill="#fff8e2" stroke="#8a744a" stroke-width="2"/><rect x="-56" width="112" height="36" fill="#d9c89c" stroke="#8a744a" stroke-width="2"/>${ln(t, "#b59f6d", 1.2, 'opacity=".6"')}${ln("M-56 0H56", "#e0a81c", 5)}${C(-56, 0, 6, "#ffd65a", 'stroke="#8a744a" stroke-width="1.6"')}${C(56, 0, 6, "#ffd65a", 'stroke="#8a744a" stroke-width="1.6"')}</g>`;
  };
  h += caE(2460, 604, 150, 108, "#e6e0ee", 0.9) + ln("M2314 604a146 104 0 0 0 292 0a146 104 0 0 0-292 0", "#a79fc0", 5, 'stroke-dasharray="16 7"') + temple(2460, 580, 0.92, -8);
  for (const [x, y] of [[2352, 640], [2568, 640], [2340, 570], [2580, 566]]) h += sh(C(x, y, 11, "#1b1410"), 6, 8) + C(x, y, 12, "#efe6cf", 'stroke="#8a744a" stroke-width="2"') + C(x, y, 6, "#ffd65a", 'stroke="#a8700f" stroke-width="1.4"');
  h += temple(2170, 560, 0.34, 20) + temple(2690, 640, 0.36, -30) + temple(2640, 380, 0.3, 12);
  h += ln("M2460 712C2700 860 2840 880 2920 1010", "#fff6dc", 12, 'stroke-dasharray="4 7"');
  // the spring that feeds the river
  h += caE(2302, 970, 24, 12, "#eef9fb", 0.8);

  /* ----- castles ----- */
  // walls with walkways and battlements between towers; the great hall in the middle
  const keep = (x, y, s, c, line, stone) => {
    const q = [[-78, -62], [0, -76], [80, -58], [88, 30], [54, 78], [-46, 80], [-88, 24]].map(([a, b]) => [x + a * s, y + b * s]);
    const d = "M" + q.map((p) => p.map(n1).join(" ")).join("L") + "z";
    let k = ln(d, "#2f6680", 40 * s) + ln(d, "#4f93ad", 34 * s) + ln(d, "#8cc6d2", 2, `stroke-dasharray="18 26" transform="translate(${n1(x * -0.13)} ${n1(y * -0.13)}) scale(1.13)" opacity=".8"`);
    k += sh(`<path d="${d}" fill="none" stroke="#1b1410" stroke-width="${n1(16 * s)}"/>`, 12, 15) + caP(d, "#c9ad7c", line, 17 * s) + ln(d, stone, 13 * s) + ln(d, line, 13 * s, `stroke-dasharray="2 ${n1(5 * s)}" opacity=".3"`) + ln(d, "#fff6dc", 3, 'opacity=".6"');
    for (let i = 0; i < 150; i++) k += `<rect x="${n1(x + r(-64, 62) * s)}" y="${n1(y + r(-50, 62) * s)}" width="${n1(r(6, 13))}" height="5" rx="2" fill="${r() < 0.5 ? "#e4cd9f" : "#a98b5d"}" opacity=".7"/>`;
    // the gate and its drawbridge
    k += `<rect x="${n1(x - 6 * s)}" y="${n1(y + 72 * s)}" width="${n1(20 * s)}" height="${n1(34 * s)}" fill="#a8713f" stroke="${line}" stroke-width="2.4"/>` + ln([0, 1, 2, 3, 4, 5].map((i) => `M${n1(x - 6 * s)} ${n1(y + (76 + i * 5) * s)}h${n1(20 * s)}`).join(""), "#6b4726", 2);
    for (const [a, b, w0, h0, t] of [[-50, 42, 40, 22, 10], [46, 40, 34, 22, -74], [-54, -22, 34, 20, 84], [-30, -50, 30, 18, -8], [42, -42, 36, 20, 12], [60, -4, 30, 18, 86], [-60, 14, 22, 16, 80], [16, 56, 26, 16, 4]]) k += roof(x + a * s, y + b * s, w0 * s, h0 * s, t, c, line);
    // a garden, a well, training yard
    k += `<rect x="${n1(x - 40 * s)}" y="${n1(y - 38 * s)}" width="${n1(18 * s)}" height="${n1(14 * s)}" rx="4" fill="#7f9a4c" stroke="${line}" stroke-width="1.6"/>` + tree(x - 34 * s, y - 31 * s, 12, LEAF[0]) + C(x + 26 * s, y + 52 * s, 11, "#cfbf9e", `stroke="${line}" stroke-width="2"`) + C(x + 26 * s, y + 52 * s, 6, "#2f6680");
    const g = 32 * s;
    k += sh(`<rect x="${n1(x - g)}" y="${n1(y - g)}" width="${n1(2 * g)}" height="${n1(2 * g)}"/>`, 14 * s, 17 * s) + `<rect x="${n1(x - g - 8)}" y="${n1(y - g - 8)}" width="${n1(2 * g + 16)}" height="${n1(2 * g + 16)}" fill="${stone}" stroke="${line}" stroke-width="2.4"/><rect x="${n1(x - g - 4)}" y="${n1(y - g - 4)}" width="${n1(2 * g + 8)}" height="${n1(2 * g + 8)}" fill="none" stroke="${line}" stroke-width="5" stroke-dasharray="7 7" opacity=".45"/>`;
    k += caP(`M${x - g} ${y - g}H${x + g}L${x} ${y}z`, c[0], line, 2) + caP(`M${x - g} ${y - g}V${y + g}L${x} ${y}z`, c[0], line, 2) + caP(`M${x + g} ${y - g}V${y + g}L${x} ${y}z`, c[1], line, 2) + caP(`M${x - g} ${y + g}H${x + g}L${x} ${y}z`, c[2], line, 2);
    let tl = "";
    for (let i = 1; i < 7; i++) { const e = n1(g * (i / 7)); tl += `M${n1(x - e)} ${n1(y - e)}h${2 * e}v${2 * e}h${-2 * e}z`; }
    k += ln(tl, line, 1.2, 'opacity=".4"');
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k += tower(x + a * g, y + b * g, 9 * s, c, line);
    q.forEach((p, i) => (k += tower(p[0], p[1], (i % 2 ? 14 : 17) * s, c, line)));
    k += tower(x - 9 * s, y + 80 * s, 8 * s, c, line) + tower(x + 17 * s, y + 79 * s, 8 * s, c, line);
    return k + tower(x, y, 14 * s, c, line);
  };
  // a town: rows of houses round the castle, with yards, stalls and people
  const town = (cx, cy, rings, c, line, seed) => {
    const q = caRnd(seed),
      out = [];
    for (const [rx, ry, n] of rings)
      for (let i = 0; i < n; i++) {
        const t = ((i + q(-0.2, 0.2)) / n) * Math.PI * 2,
          x = cx + Math.cos(t) * rx,
          y = cy + Math.sin(t) * ry,
          w0 = q(38, 52),
          h0 = q(26, 34);
        if (inSea(x, y) || campNear(coast, x, y, 40) || campNear(road, x, y, 40) || campNear(river, x, y, 64) || campNear(stream, x, y, 40) || out.some((o) => Math.hypot(o[0] - x, o[1] - y) < 46)) continue;
        out.push([x, y, w0, h0, (t * 180) / Math.PI + 90 + q(-10, 10), q() < 0.16 ? THATCH : c]);
      }
    return out.sort((a, b) => a[1] - b[1]).map((o) => roof(...o, line)).join("");
  };
  const stall = (x, y, a, b) => sh(`<rect x="${x - 13}" y="${y - 9}" width="26" height="18"/>`, 4, 5) + [0, 1, 2, 3].map((i) => `<rect x="${n1(x - 13 + i * 6.5)}" y="${y - 9}" width="6.5" height="18" fill="${i % 2 ? a : b}"/>`).join("") + `<rect x="${x - 13}" y="${y - 9}" width="26" height="18" fill="none" stroke="${INK}" stroke-width="1.6"/>`;

  h += caE(524, 1160, 330, 280, "#c9ad7c", 0.5) + caE(524, 1160, 290, 240, "#d8c08e", 0.45) + ln("M778 1150A254 244 0 1 1 778 1149", "#e2cd9b", 14, 'opacity=".8"') + ln("M544 1330V1392M300 1180Q240 1160 196 1160M700 1010Q740 930 790 850", "#e2cd9b", 18) + town(524, 1150, [[226, 226, 26], [282, 262, 32]], RED, "#4d1c1c", 4) + keep(516, 1146, 1.62, RED, INK, "#e2cfa4");
  // the market before the gate, the harbour, the guards
  h += [[450, 1346, "#d8a02a", "#fff4d8"], [484, 1364, "#3a62d6", "#fff4d8"], [612, 1348, "#c9343f", "#fff4d8"], [646, 1330, "#4f8a4a", "#fff4d8"]].map((a) => stall(...a)).join("");
  h += [[466, 1380], [500, 1340], [598, 1376], [630, 1362], [560, 1352], [420, 1360]].map(([x, y]) => soul(x, y, pick(["#3a62d6", "#a01f30", "#7a5a2c", "#4f8a4a"]), pick(["#7a4a26", "#2a1a16", "#d9a84a"]))).join("");
  h += [[532, 1318], [572, 1318]].map(([x, y]) => soul(x, y, "#8a93a6", "#dfe5ee") + ln(`M${x + 7} ${y - 10}v22`, "#5f3a1e", 2)).join("");
  h += ln("M196 1160H60M150 1160V1220M100 1160V1100", INK, 20) + ln("M196 1160H60M150 1160V1220M100 1160V1100", "#b98a55", 15) + ln("M196 1160H60M150 1160V1220M100 1160V1100", "#6b4726", 15, 'stroke-dasharray="2 9"');
  h += boat(68, 1104, 6, 0.8) + boat(122, 1236, 170, 0.7) + [[176, 1146], [170, 1174], [120, 1168]].map(([x, y]) => `<rect x="${x}" y="${y}" width="12" height="12" fill="#c98f52" stroke="${INK}" stroke-width="1.6"/>`).join("");

  h += caE(1824, 1470, 262, 214, "#c4b593", 0.55) + ln("M2053 1466A229 196 0 1 1 2053 1465", "#e2d6b4", 12, 'opacity=".8"') + ln("M1838 1590V1690", "#e2d6b4", 18) + town(1824, 1466, [[206, 178, 24], [252, 214, 28]], TEAL, "#1f3436", 9) + keep(1824, 1456, 1.38, TEAL, "#1f3436", "#cfd6d2");
  // Placadonis' square with a fountain
  h += C(1950, 1640, 38, "#d9d3c0", 'stroke="#6d7a76" stroke-width="2.4"') + C(1950, 1640, 28, "none", 'stroke="#8f9a94" stroke-width="7" stroke-dasharray="8 5"') + C(1950, 1640, 16, "#3d7c98", 'stroke="#1f3436" stroke-width="2.4"') + C(1950, 1640, 5, "#eef9fb") + [[1916, 1660], [1976, 1610], [1984, 1662]].map(([x, y]) => soul(x, y, pick(["#2f7f7a", "#8a6a45"]))).join("");
  h += stall(1720, 1668, "#2f7f7a", "#fff4d8") + stall(1756, 1684, "#d8a02a", "#fff4d8");

  /* ----- the Jester's fair, outside Hadevlnyia's north gate ----- */
  h += caE(850, 740, 150, 112, "#cdb27c", 0.65);
  h += ln("M740 680Q820 640 880 690T990 740M744 800Q800 760 850 800", "#4d1420", 2) + Array.from({ length: 16 }, (_, i) => { const p = campPts("M740 680C800 640 840 650 880 690S960 750 990 740", 16)[i + 1]; return caP(`M${n1(p[0] - 5)} ${n1(p[1])}h10l-5 11z`, ["#e0394b", "#f2c14e", "#3a62d6", "#5fa85a"][i % 4], "#4d1420", 1); }).join("");
  h += tent(880, 742, 62, "#c9343f", "#fbf1d6") + tent(770, 716, 34, "#6a3fa0", "#f2c14e") + tent(944, 668, 28, "#2f7f7a", "#fbf1d6");
  // a small stage laid out like a chessboard
  h += `<g transform="translate(958 806) rotate(-8)">${sh('<rect x="-34" y="-34" width="68" height="68"/>', 6, 8)}<rect x="-36" y="-36" width="72" height="72" fill="#7a4a26" stroke="${INK}" stroke-width="2"/>${Array.from({ length: 64 }, (_, i) => `<rect x="${-32 + (i % 8) * 8}" y="${-32 + (i >> 3) * 8}" width="8" height="8" fill="${((i % 8) + (i >> 3)) % 2 ? "#6b3a30" : "#f3e4bf"}"/>`).join("")}${soul(4, -4, "#6a3fa0", "#f2c14e")}</g>`;
  h += [[812, 772, "#e0394b"], [826, 784, "#f2c14e"], [838, 768, "#3a62d6"], [800, 788, "#5fa85a"]].map(([x, y, c]) => C(x, y, 5, c, 'stroke="#4d1420" stroke-width="1.4"')).join("") + [[900, 822], [920, 834], [742, 760], [986, 700]].map(([x, y]) => soul(x, y, pick(["#3a62d6", "#a01f30", "#4f8a4a"]))).join("");

  /* ----- old places along the way ----- */
  // giant chess pieces on a broken board
  h += `<g transform="translate(1330 1010) rotate(9)">${sh('<rect x="-76" y="-60" width="152" height="120"/>', 4, 6, 0.2)}${Array.from({ length: 48 }, (_, i) => { const x = i % 8, y = (i / 8) | 0; return r() < 0.16 ? "" : `<rect x="${-76 + x * 19 + n1(r(-1, 1))}" y="${-57 + y * 19 + n1(r(-1, 1))}" width="18" height="18" fill="${(x + y) % 2 ? "#6f6a5a" : "#e0d6bc"}" stroke="#4d443c" stroke-width="1"/>`; }).join("")}${[[-48, -30, "#f3ead2"], [28, 8, "#3b3440"], [-10, 26, "#f3ead2"], [48, -28, "#3b3440"]].map(([x, y, c]) => sh(C(x, y, 11, "#1b1410"), 8, 10, 0.4) + C(x, y, 12, c, 'stroke="#241a1a" stroke-width="2"') + C(x, y, 7, c, 'stroke="#241a1a" stroke-width="1.4"') + C(x - 3, y - 3, 2.6, "#fff", 'opacity=".6"')).join("")}</g>`;
  // a ruined watch tower
  h += sh(C(1140, 330, 40, "#1b1410"), 12, 14) + C(1140, 330, 42, "#b8ab92", `stroke="${INK}" stroke-width="2.6"`) + C(1140, 330, 35, "none", `stroke="${INK}" stroke-width="13" stroke-dasharray="3 9" opacity=".35"`) + C(1140, 330, 26, "#5c5344", `stroke="${INK}" stroke-width="2"`) + caP("M1140 330l44-34 14 40z", "#a9b070") + [[1192, 316], [1204, 340], [1178, 352], [1212, 300], [1086, 372]].map(([x, y]) => rock(x, y, r(7, 12))).join("");
  // islands, a lighthouse, ships and something in the deep
  const isle = (x, y, s) => caG(x, y, s, caE(0, 0, 92, 62, "#6db4c0", 0.8) + caE(0, 0, 74, 48, "#e9dba6") + caE(-4, -4, 56, 34, "#94a45a") + caE(-14, -10, 34, 18, "#adb86f"));
  h += isle(56, 470, 0.7) + tree(40, 460, 16, LEAF[0]) + tree(70, 474, 13, LEAF[1]);
  h += isle(210, 1870, 1) + tree(180, 1850, 20, LEAF[0]) + tree(206, 1840, 16, LEAF[2]) + rock(168, 1884, 12) + tower(244, 1878, 20, ["#fff6dc", "#e0394b", "#a01f30"]);
  h += boat(70, 1690, 22, 1.2) + boat(430, 1920, 98, 1.3) + boat(70, 230, -12, 1) + boat(700, 1960, 80, 0.8);
  h += ln("M36 1392q10-26 28-6M66 1418q12-28 30-6M96 1444q8-18 22-4", "#1d4a5c", 13) + ln("M36 1392q10-26 28-6M66 1418q12-28 30-6M96 1444q8-18 22-4", "#5fa88f", 8);

  /* ----- the Underworld: the earth has split open, terrace below terrace ----- */
  const PX = 2820,
    PY = 1700,
    pr = caRnd(66),
    wob = Array.from({ length: 34 }, (_, i) => (i % 2 ? pr(0.84, 0.97) : pr(0.96, 1.12)));
  const pit = (k, dx = 0, dy = 0) => "M" + wob.map((v, i) => { const t = (i / wob.length) * Math.PI * 2, q = k * (1 + (v - 1) * (0.75 + k * 0.4)); return `${n1(PX + dx + Math.cos(t) * 296 * q)} ${n1(PY + dy + Math.sin(t) * 226 * q)}`; }).join("L") + "z";
  let cr = "";
  for (let i = 0; i < 34; i += 2) {
    const t = (i / 34) * Math.PI * 2,
      a = Math.cos(t),
      b = Math.sin(t);
    let x = PX + a * 300 * wob[i],
      y = PY + b * 230 * wob[i];
    cr += `M${n1(x)} ${n1(y)}`;
    for (let k = 0; k < 4; k++) { const e = pr(-0.7, 0.7), l = pr(18, 38); cr += `l${n1(Math.cos(t + e) * l)} ${n1(Math.sin(t + e) * l)}`; }
  }
  h += ln(cr, "#1c1010", 11) + ln(cr, "#a3301c", 5) + ln(cr, "#ff9a4a", 2);
  h += caP(pit(1.06), "#5a3a34", "#1c1010", 6);
  [[1, "#4a2f2c"], [0.86, "#3a2024"], [0.73, "#4d1a20"], [0.6, "#6d1a1c"], [0.47, "#a3301c"], [0.36, "#e0602a"], [0.25, "#ffab4a"]].forEach(([k, c]) => (h += caP(pit(k, 6 * k, 8 * k), "#120808") + caP(pit(k), c, "#1c1010", 3) + ln(pit(k * 0.975, 3, 4), "#ffb27a", 1.6, `opacity="${n1(0.7 - k * 0.45)}"`)));
  h += `<g transform="translate(${PX} ${PY})">` + caE(0, 0, 60, 40, "#ffe08a") + caE(-6, -4, 32, 20, "#fff6c8") + `</g>`;
  // stairs that go down, chains across, horns of black rock on the rim
  let st = "";
  for (let i = 0; i < 26; i++) st += `<rect x="${n1(2773 + i * 0.7)}" y="${n1(1488 + i * 6)}" width="${n1(34 - i * 0.8)}" height="7" fill="${["#c9b7a6", "#a08c80", "#8a6a60"][Math.min(2, (i / 9) | 0)]}" stroke="#1c1010" stroke-width="1.2"/>`;
  h += st;
  for (const d of ["M2600 1610Q2720 1760 2900 1890", "M3040 1580Q2990 1720 3060 1800"]) h += ln(d, "#120808", 9) + ln(d, "#8a7f86", 6, 'stroke-dasharray="9 5"');
  wob.forEach((v, i) => {
    if (i % 3 || (i > 23 && i < 28)) return;
    const t = (i / 34) * Math.PI * 2,
      x = PX + Math.cos(t) * 322 * v,
      y = PY + Math.sin(t) * 246 * v,
      s = pr(16, 28);
    h += `<path d="${star(x + 8, y + 12, s, 5, i, 0.5)}" fill="#120808" opacity=".5"/><path d="${star(x, y, s, 5, i, 0.52)}" fill="#3a2a34" stroke="#120808" stroke-width="2.4" stroke-linejoin="round"/><path d="${star(x - 3, y - 4, s * 0.5, 5, i, 0.5)}" fill="#6b5266"/>`;
  });
  // bones of something enormous
  h += `<g transform="translate(2480 1640) rotate(24)">${ln("M0-70Q8 0 0 74", INK, 11) + ln("M0-70Q8 0 0 74", "#efe4cc", 7)}${[-46, -24, -2, 20, 42].map((y) => ln(`M3 ${y}q-34-6-40 20M3 ${y}q34-6 40 20`, INK, 8) + ln(`M3 ${y}q-34-6-40 20M3 ${y}q34-6 40 20`, "#efe4cc", 4.6)).join("")}${caP("M-18-104q18-18 36 0l4 26-12 14H-10l-12-14z", "#efe4cc", INK, 3)}${C(-8, -86, 5, INK)}${C(8, -86, 5, INK)}</g>`;

  // the compass
  h += caG(100, 880, 0.9, C(0, 0, 50, "#f3e4bf", 'opacity=".9" stroke="#7a5a2c" stroke-width="2.4"') + C(0, 0, 40, "none", 'stroke="#7a5a2c" stroke-width="1.2"') + caP("M0-46L8-8 0 0zM46 0L8 8 0 0zM0 46L-8 8 0 0zM-46 0L-8-8 0 0z", "#7a1430", "#4d1420", 1) + caP("M0-46L-8-8 0 0zM46 0L8-8 0 0zM0 46L8 8 0 0zM-46 0L-8 8 0 0z", "#e6b22e", "#4d1420", 1));

  const defs = `<defs><clipPath id="m-sea"><path d="${CAMP_COAST}"/></clipPath><radialGradient id="m-holy">${caStop([[0, "#fff3c0", 0.95], [0.6, "#ffe08a", 0.4], [1, "#ffe08a", 0]])}</radialGradient><radialGradient id="m-ash">${caStop([[0, "#2a1716", 0.95], [0.72, "#3a2622", 0.72], [1, "#3a2622", 0]])}</radialGradient></defs>`;
  return `<svg class="mapart" viewBox="0 0 ${CAMP_W} ${CAMP_H}" aria-hidden="true">${defs}${h}</svg>`;
}

/* what moves on the map: small finished pieces that only slide, turn or fade */
function campMapLife() {
  const at = (x, y, w, h, inner, cls, css = "", vb = `${-w / 2} ${-h / 2} ${w} ${h}`) =>
    `<svg class="ml ${cls}" style="left:${n1(((x - w / 2) / CAMP_W) * 1000) / 10}%;top:${n1(((y - h / 2) / CAMP_H) * 1000) / 10}%;width:${n1((w / CAMP_W) * 1000) / 10}%;height:${n1((h / CAMP_H) * 1000) / 10}%;${css}" viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
  const sail = `<g>${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a})">${caP("M-3 0V-58H3V0z", "#6b4726", "#3f2b18", 1.4)}${caP("M3-16h15v-42H3z", "#fbf1d6", "#7a5a2c", 1.8)}${caP("M3-30h15M3-44h15M10-16v-42", "none", "#b99c68", 1.2)}</g>`).join("")}<circle r="6" fill="#e6b22e" stroke="#3f2b18" stroke-width="2"/></g>`;
  const puff = (c) => `<circle r="20" fill="${c}"/>`;
  const cloud = `<g fill="#fff">${[[-70, 8, 34], [-32, -10, 44], [16, -16, 50], [62, 2, 38], [20, 16, 40], [-30, 18, 34]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}"/>`).join("")}</g><g fill="#dfe6f6">${[[-24, 26, 24], [30, 30, 28], [66, 16, 20]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}"/>`).join("")}</g>`;
  const smoke = (x, y, c, n = 3) => Array.from({ length: n }, (_, i) => at(x, y, 44, 44, puff(c), "ml-smoke", `--i:${i}`)).join("");
  return (
    at(1200, 1384, 130, 130, sail, "ml-turn") +
    smoke(516, 1096, "#efe6d8") + smoke(1824, 1412, "#efe6d8") + smoke(1132, 1338, "#6b5a58") + smoke(2820, 1680, "#4a2f3a", 4) +
    at(2820, 1700, 420, 320, `<ellipse rx="200" ry="150" fill="url(#k-hell)"/>`, "ml-glow") +
    at(2460, 590, 420, 380, `<ellipse rx="205" ry="185" fill="url(#k-sun)"/>`, "ml-glow", "opacity:.5") +
    at(2200, 520, 230, 130, cloud, "ml-cloud", "--i:0") +
    at(2700, 740, 280, 150, cloud, "ml-cloud", "--i:1") +
    at(2920, 220, 260, 140, cloud, "ml-cloud", "--i:2") +
    at(300, 1980, 90, 90, `<g transform="rotate(70)">${caP("M0-34q16 14 14 40l-6 24H-8l-6-24q-2-26 14-40z", "#a8713f", "#3f2b18", 2.4)}${caP("M-26-6q26-18 52 0-26 10-52 0zM-18 14q18-12 36 0-18 9-36 0z", "#fbf1d6", "#a01f30", 2.4)}</g>`, "ml-sail") +
    Array.from({ length: 9 }, (_, i) => at(1390 + ((i * 97) % 430), 480 + ((i * 131) % 330), 16, 16, `<ellipse rx="7" ry="4.4" fill="#ffc3d6" stroke="#e8628f" stroke-width="1"/>`, "ml-petal", `--i:${i}`)).join("") +
    [0, 1].map((k) => at([960, 2000][k], [480, 1330][k], 90, 50, [[-26, 8], [0, -8], [26, 8]].map(([x, y]) => caP(`M${x - 13} ${y - 5}q8-3 13 5 5-8 13-5-8 2-13 10-5-8-13-10z`, "#f7f3ea", "#4a3a34", 1.4)).join(""), "ml-birds", `--i:${k}`)).join("")
  );
}
