// Deities Chess · The scenes: moves, captures, check, the end of a game and the deities' abilities
// Each scene is a picture of the time t (in milliseconds) on the stage of js/fx-stage.js; js/animations.js picks the
// scene for a move. A scene never changes the game: the board already shows the position after the move.
//   MOVES  the ordinary moves, one way of moving and one way of striking for every kind of piece
//   SCN    the abilities and the special moments. An ability opens the board onto the landscape of its deity
// With reduced motion none of this plays: still() shows what happened as one calm picture.
const { MOVES, SCN } = (() => {
  const X = FXS,
    { cl, at, eo, ei, io, back, hump, mix, rn, PI2, xy, piece, fig, glow, shaft, alpha, move, disc, ring, poly, art, star, crescent, sparks, dust, shards, CUT, words, title, land, shake, round } = X;
  const G = () => X.G;
  const cue = (ms, k) => [ms, () => sfx(k)];
  // the light that follows a piece: gold for White, violet for Black
  const LIGHT = { w: ["#ffd65a", "#fff3b8", "#f0a92c"], b: ["#a97bff", "#e2d2ff", "#6a3fd0"] };
  const CHIP = { w: ["#fffaf2", "#e9d9bb", "#c9b48a"], b: ["#2a1a17", "#5a4038", "#8a6f5c"] };
  const COL = { assassin: "#ff3350", horse: "#ff9a35", martyr: "#f0b429", escort: "#6f95ff", cupid: "#ff5f9c", joker: "#b277ff" };

  // the radius of a ring that spreads from a blow between the times a and b; 0 (nothing to see) before it
  const wave = (r0, r1, t, a, b) => (t <= a ? 0 : mix(r0, r1, eo(at(t, a, b))));

  /* ---------- painted things ---------- */
  const HEART = "M0 9C-3 6-11 1-11-5-11-10-4-12 0-6 4-12 11-10 11-5 11 1 3 6 0 9z";
  const heart = (x, y, r, col, rot = 0, a) => art(x, y, r / 11, [["#7a1240", HEART, 3], [col, HEART], ["#ffffffaa", "M-7-5q1-3 3-3", 1.6]], { rot, a });
  const FLAME = "M0 0C-7-1-9-8-5-14-4-10-2-10-1-12-3-18 1-23 3-27 4-20 10-15 8-7 7-2 4 0 0 0z";
  // a flame standing on (x, y), h high; sway makes it live
  const flame = (x, y, h, t, a = 1, hot = ["#ff7a1a", "#ffd25a", "#fff6cf"]) => {
    const w = Math.sin(t / 90 + x * 9) * 0.1,
      k = h / 27;
    glow(x, y - h * 0.5, h * 1.1, hot[0], 0.5 * a);
    art(x, y, k, [[hot[0], FLAME]], { rot: w, a, sy: 1 + Math.sin(t / 60 + x * 5) * 0.08 });
    art(x, y, k * 0.66, [[hot[1], FLAME]], { rot: w * 1.3, a });
    art(x, y, k * 0.34, [[hot[2], FLAME]], { rot: w * 1.5, a });
  };
  const candle = (x, y, h, t, lit, a = 1) => {
    alpha(a, () => {
      art(x, y, h / 20, [["#5a3a22", "M-4 1V-17H4V1z", 2.4], ["#fff6e2", "M-4 1V-17H4V1z"], ["#e6cfa2", "M1.5 1V-17H4V1z"], ["#fff", "M-4-17q4 3 8 0"], ["#3a2418", "M0-17v-3", 1.2]]);
      if (lit > 0) flame(x, y - h * 0.95, h * 0.95 * lit, t);
    });
    if (lit < 0) for (let i = 0; i < 3; i++) glow(x + Math.sin(t / 200 + i) * 0.05, y - h - ((t / 900 + i / 3) % 1) * 0.6, 0.12, "#cfc6bb", a * 0.4, false);
  };
  const halo = (x, y, r, a = 1, tilt = 0.32) => {
    glow(x, y, r * 1.6, "#ffd65a", 0.55 * a);
    ring(x, y, r, r * 0.2, "#8a5a0a", a, r * tilt);
    ring(x, y, r, r * 0.13, "#ffd65a", a, r * tilt);
    ring(x, y, r, r * 0.05, "#fff6cf", a, r * tilt);
  };
  // a wing seen from the front, growing from (0, 0) to the right; u: 0 folded .. 1 spread
  const wing = (k, u, side, a = 1, col = ["#ffffff", "#ffe2ee", "#c77a9c"]) => {
    const g = G();
    g.save();
    g.globalAlpha *= a;
    g.scale(side * k, k);
    for (let i = 6; i >= 0; i--) {
      g.save();
      g.rotate(mix(1.1, -0.75 + i * 0.27, u));
      const L = 1 - i * 0.09;
      art(0, 0, 0.05 * L, [[col[2], "M0-2C8-5 17-3 21 1 15 3 7 4 0 3z", 0.9], [i % 2 ? col[1] : col[0], "M0-2C8-5 17-3 21 1 15 3 7 4 0 3z"]]);
      g.restore();
    }
    g.restore();
  };
  const feather = (x, y, r, col, rot) => art(x, y, r / 5, [[col, "M-6 0C-3-4 3-4 7-1 3 2-3 3-6 0z"], ["#00000022", "M-7 0L6-1", 0.5]], { rot });
  const petal = (x, y, r, col, rot) => art(x, y, r / 4, [[col, "M-4 0C-3-4 2-4 4 0 2 3-2 4-4 0z"]], { rot });
  const SWORD = [
    ["#3a2408", "M-9-41h18v5H3l1 28-4 8-4-8 1-28h-6z", 2.6],
    ["#dfe5ee", "M-4-36h8l-1 28-3 8-3-8z"], ["#ffffff", "M-4-36h4V0l-3-8z"], ["#9aa6b8", "M-.5-34h1v26h-1z"],
    ["#f0b429", "M-9-41Q0-45 9-41v4Q0-40-9-37z"], ["#7a1526", "M-1.8-53h3.6v12h-3.6z"], ["#ffd65a", "M0-58a3.2 3.2 0 1 0 .01 0z"], ["#d6304a", "M0-56.4a1.4 1.4 0 1 0 .01 0z"],
  ];
  const HAMMER = [
    ["#1c0f12", "M-2.4-4h4.8l.8 50h-6.4z", 2.6], ["#8a5a32", "M-2.4-4h4.8l.8 50h-6.4z"], ["#b47c4a", "M-1.6-4h1.4v50h-1.6z"],
    ["#1c0f12", "M-15-16H11l5 5V1l-4 4h-27z", 3], ["#5b616c", "M-15-16H11l5 5V1l-4 4h-27z"], ["#a4abb6", "M-15-16H11l5 5h-31z"], ["#3a3f48", "M-15 0H16l-4 5h-27z"], ["#e6b22e", "M-3.4-16h6.8V5h-6.8z"], ["#fff0b0", "M-3.4-16h6.8v3h-6.8z"],
  ];
  const SHIELD_L = "M0-26C-8-20-17-20-22-21V-2C-22 14-10 23 0 28z",
    SHIELD_R = "M0-26C8-20 17-20 22-21V-2C22 14 10 23 0 28z";
  const CROWN = "M-14 7L-17-9-8-2 0-13 8-2 17-9 14 7z";
  const crown = (x, y, r, o = {}) => art(x, y, r / 17, [["#5a3405", CROWN, 4], ["#ffcf3f", CROWN], ["#fff0a8", "M-14 7l-.6-3h29.2L14 7z"], ["#d6304a", "M0 0a2.4 2.4 0 1 0 .01 0z"], ["#fff", "M-10-1l1 4M10-1l-1 4", 1]], o);
  const CARDCOL = ["#d6304a", "#2a1f3a", "#d6304a", "#2a1f3a"];
  const PIP = [HEART, "M0-11C4-5 11-1 11 5 11 9 5 10 2 6L4 12H-4L-2 6C-5 10-11 9-11 5-11-1-4-5 0-11z", "M0-12L9 0 0 12-9 0z", "M0-11a5 5 0 0 1 4 8 5 5 0 1 1-2 8L4 12H-4L-2 5a5 5 0 1 1-2-8 5 5 0 0 1 4-8z"];
  // a playing card; turn: 0 face .. 1 back (it is seen edge-on in between)
  const card = (x, y, h, rot, turn, suit, a = 1) => {
    const f = Math.cos(cl(turn) * Math.PI),
      g = G();
    if (Math.abs(f) < 0.03 || a <= 0) return;
    g.save();
    g.globalAlpha *= a;
    g.translate(x, y);
    g.rotate(rot);
    g.scale((h / 28) * Math.abs(f), h / 28);
    round(-10, -14, 20, 28, 2.4);
    g.fillStyle = f > 0 ? "#fff8ee" : "#5a2aa8";
    g.strokeStyle = "#1a0a24";
    g.lineWidth = 1.6;
    g.fill();
    g.stroke();
    if (f > 0) {
      art(0, 0, 0.55, [[CARDCOL[suit % 4], PIP[suit % 4]]]);
      art(-6.6, -10, 0.17, [[CARDCOL[suit % 4], PIP[suit % 4]]]);
      art(6.6, 10, 0.17, [[CARDCOL[suit % 4], PIP[suit % 4]]], { rot: Math.PI });
    } else {
      g.strokeStyle = "#ffd65a";
      g.lineWidth = 0.9;
      round(-7.6, -11.6, 15.2, 23.2, 1.4);
      g.stroke();
      star(0, 0, 6.5, "#ffd65a", 1, 0, 0.3);
    }
    g.restore();
  };
  const smoke = (x, y, t, col = "#c9b8e8", r = 0.75, L = 700, add = false) => {
    const u = t / L;
    if (u < 0 || u >= 1) return;
    for (let i = 0; i < 11; i++) {
      const a = rn(i, 1) * PI2,
        d = r * eo(u) * (0.3 + 0.7 * rn(i, 2));
      glow(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8 - u * 0.25, r * (0.35 + 0.35 * u) * (0.7 + 0.6 * rn(i, 3)), col, (1 - u) * 0.8, add);
    }
  };
  const confetti = (x, y, t, o = {}) =>
    sparks(x, y, t, { n: 34, d: 2.4, up: 0.6, fall: 1.7, life: 1300, size: 0.1, cols: ["#ff3f6c", "#ffd65a", "#3dd68c", "#4f7dff", "#b277ff", "#fff"], shape: (px, py, r, c, rot) => art(px, py, r / 5, [[c, "M0-5L4 0 0 5-4 0z"]], { rot, sx: Math.cos(rot * 2) }), ...o });
  // a line that is drawn from a to b, with a glow under it
  const beam = (a, b, u0, u1, w, col, core = "#fff", al = 1) => {
    if (u1 <= u0 || al <= 0) return;
    const g = G(),
      P = (u) => [mix(a.x, b.x, u), mix(a.y, b.y, u)];
    g.save();
    g.lineCap = "round";
    for (const [c, k, o] of [[col, 3.2, 0.25], [col, 1.6, 0.6], [core, 0.6, 1]]) {
      g.strokeStyle = c;
      g.lineWidth = w * k;
      g.globalAlpha = al * o;
      g.beginPath();
      g.moveTo(...P(u0));
      g.lineTo(...P(u1));
      g.stroke();
    }
    g.restore();
  };
  // a jagged crack from a to b, up to u of its length
  const crack = (a, b, u, w, cols, seed = 1, wild = 0.22) => {
    if (u <= 0 || w < 0.002) return;
    const n = Math.max(4, Math.round(Math.hypot(b.x - a.x, b.y - a.y) * 4)),
      L = Math.hypot(b.x - a.x, b.y - a.y) || 1,
      nx = -(b.y - a.y) / L,
      ny = (b.x - a.x) / L,
      g = G();
    g.save();
    g.lineJoin = "round";
    g.lineCap = "round";
    for (const [c, k] of cols) {
      g.strokeStyle = c;
      g.lineWidth = w * k;
      g.beginPath();
      g.moveTo(a.x, a.y);
      for (let i = 1; i <= n * u; i++) {
        const v = i / n,
          d = i === n ? 0 : (rn(i, seed) - 0.5) * wild;
        g.lineTo(mix(a.x, b.x, v) + nx * d, mix(a.y, b.y, v) + ny * d);
      }
      g.stroke();
    }
    g.restore();
  };
  const HOT = [["#2a0d06", 2.4], ["#ff6a1a", 1.5], ["#ffe08a", 0.6]];

  /* ---------- the ordinary moves ---------- */
  // how each piece travels: ms per move, how high it is lifted, and what it does when it lands
  const GAIT = {
    p: (d) => [240 + 30 * d, 0.12],
    n: () => [430, 0.95],
    b: (d) => [Math.min(440, 230 + 38 * d), 0.1],
    r: (d) => [Math.min(470, 250 + 38 * d), 0.03],
    q: (d) => [Math.min(480, 260 + 36 * d), 0.16],
    k: () => [360, 0.1],
  };
  // a piece on its way, at the part u (0..1) of the way
  function travel(p, a, b, u, lift, ms = 0) {
    const e = p.t === "r" ? io(u) : p.t === "n" ? mix(u, io(u), 0.5) : 1 - Math.pow(1 - u, 2.4),
      z = Math.sin(Math.PI * cl(e)) * lift,
      x = mix(a.x, b.x, e),
      y = mix(a.y, b.y, e),
      dx = b.x - a.x,
      dy = b.y - a.y,
      L = Math.hypot(dx, dy) || 1,
      col = LIGHT[p.c];
    // the trace of light behind it
    if (u > 0 && u < 1 && p.t !== "n") {
      const back0 = Math.max(0, e - (p.t === "q" ? 0.75 : 0.5)),
        w = { p: 0.13, b: 0.16, r: 0.34, q: 0.3, k: 0.22 }[p.t],
        g = G(),
        x0 = mix(a.x, b.x, back0),
        y0 = mix(a.y, b.y, back0),
        nx = (-dy / L) * w,
        ny = (dx / L) * w,
        gr = g.createLinearGradient(x0, y0, x, y);
      gr.addColorStop(0, col[0] + "00");
      gr.addColorStop(1, (p.t === "r" ? "#cbb48e" : col[0]) + "b0");
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(x0, y0 + 0.12);
      g.lineTo(x + nx, y + ny + 0.12);
      g.lineTo(x - nx, y - ny + 0.12);
      g.fill();
      if (p.t === "b" || p.t === "q") {
        // a ribbon that swings around the way
        g.lineWidth = 0.035;
        for (const s of p.t === "q" ? [1, -1] : [1]) {
          g.strokeStyle = s > 0 ? col[2] : col[1];
          g.beginPath();
          for (let i = 0; i <= 16; i++) {
            const v = mix(back0, e, i / 16),
              o = Math.sin(v * L * 2.6 + s) * 0.24 * s * Math.sin((i / 16) * Math.PI);
            g[i ? "lineTo" : "moveTo"](mix(a.x, b.x, v) + (-dy / L) * o, mix(a.y, b.y, v) + (dx / L) * o + 0.1);
          }
          g.stroke();
        }
      }
      if (p.t === "r") for (const s of [-1, 1]) for (let i = 0; i < 4; i++) glow(mix(x, x0, i / 5) + nx * s * 1.2, mix(y, y0, i / 5) + ny * s * 1.2 + 0.25, 0.14 + i * 0.04, "#b8a488", 0.5 - i * 0.1, false);
    }
    // its shadow stays on the ground
    alpha(0.32 * (1 - z * 0.35), () => disc(x, y + 0.36, 0.3 * (1 - z * 0.25), "#000", 0.09));
    const lean = p.t === "n" ? Math.sin(Math.PI * 2 * u) * -0.16 * Math.sign(dx || 1) : p.t === "p" ? 0 : (dx / L) * 0.12 * Math.sin(Math.PI * u);
    piece(p.t, p.c, x, y - z * 0.62, { k: 1 + z * 0.3, rot: lean });
    return { x, y: y - z * 0.62 };
  }
  // the moment after the landing: the piece settles, and the ground answers
  function settleOn(p, b, t) {
    const u = at(t, 0, p.t === "n" || p.t === "r" ? 190 : 130),
      sq = Math.sin(u * Math.PI) * (p.t === "n" ? 0.13 : p.t === "r" ? 0.08 : 0.05);
    alpha(0.32, () => disc(b.x, b.y + 0.36, 0.3, "#000", 0.09));
    piece(p.t, p.c, b.x, b.y + sq * 0.4, { sx: 1 + sq, sy: 1 - sq });
  }
  function landing(p, b, t) {
    const col = LIGHT[p.c];
    if (p.t === "n") {
      dust(b.x, b.y, t, { r: 0.85, n: 12 });
      ring(b.x, b.y + 0.3, wave(0.2, 0.85, t, 0, 380), 0.05, "#d9c7a4", 0.8 * (1 - at(t, 60, 380)), wave(0.08, 0.36, t, 0, 380));
    } else if (p.t === "r") {
      dust(b.x, b.y, t, { r: 0.7, n: 10 });
      for (let i = 0; i < 5; i++) {
        const a = 0.2 + (i / 4) * (Math.PI - 0.4);
        crack({ x: b.x + Math.cos(a) * 0.3, y: b.y + 0.3 }, { x: b.x + Math.cos(a) * 0.75, y: b.y + 0.3 + Math.sin(a) * 0.2 }, eo(at(t, 0, 140)), 0.02 * (1 - at(t, 160, 420)), [["#5a4a38", 1.4]], i);
      }
    } else if (p.t === "q") {
      ring(b.x, b.y, wave(0.25, 0.75, t, 0, 420), 0.05, col[0], 1 - at(t, 60, 420));
      sparks(b.x, b.y, t, { n: 10, d: 0.8, life: 480, size: 0.1, cols: [col[0], col[1], col[2]], shape: (x, y, r, c, w) => star(x, y, r, c, 1, w) });
    } else if (p.t === "k") {
      alpha(1 - at(t, 160, 460), () => ring(b.x, b.y + 0.3, wave(0.2, 0.6, t, 0, 420), 0.05, col[0], 1, wave(0.08, 0.24, t, 0, 420)));
      crown(b.x, b.y - 0.5 - 0.1 * eo(at(t, 0, 300)), 0.2, { a: hump(t, 0, 90, 240, 460) });
    } else if (p.t === "b") {
      star(b.x, b.y - 0.3, 0.3 * eo(at(t, 0, 120)), col[1], 1 - at(t, 80, 340));
      star(b.x, b.y - 0.3, 0.4 * eo(at(t, 0, 120)), col[0], 0.6 * (1 - at(t, 80, 340)));
    } else dust(b.x, b.y, t, { r: 0.42, n: 6, life: 340, k: 0.75 });
  }
  /* what each piece does to the one it takes. t counts from the blow; v = the victim, w = the way the attacker came */
  const STRIKE = {
    p(v, c, w, t) {
      // a short thrust of the spear
      beam({ x: c.x - Math.cos(w) * 0.7, y: c.y - Math.sin(w) * 0.7 }, { x: c.x + Math.cos(w) * 0.75, y: c.y + Math.sin(w) * 0.75 }, eo(at(t, 60, 260)), eo(at(t, -60, 90)), 0.045, "#ffe3a0", "#fff", 1 - at(t, 160, 280));
      shards(v.t, v.c, c.x, c.y, t, CUT.half(w), { d: 0.35, vx: Math.cos(w) * 0.35, vy: Math.sin(w) * 0.2, spin: 2 });
    },
    n(v, c, w, t) {
      // crushed under the hooves
      const u = at(t, 0, 90);
      if (t < 90) piece(v.t, v.c, c.x, c.y + 0.3 * u, { sx: 1 + 0.6 * u, sy: 1 - 0.75 * u });
      else shards(v.t, v.c, c.x, c.y + 0.12, t - 90, CUT.burst(3, 8), { d: 1, fall: 0.35 });
      dust(c.x, c.y, t - 40, { r: 1.05, n: 14, life: 620 });
      ring(c.x, c.y + 0.28, wave(0.2, 1.15, t, 40, 460), 0.07, "#ffe9c0", 1 - at(t, 80, 460), wave(0.08, 0.5, t, 40, 460));
    },
    b(v, c, w, t) {
      // a blade of light along the diagonal
      const a = w + Math.PI / 2;
      beam({ x: c.x - Math.cos(a) * 1.15, y: c.y - Math.sin(a) * 1.15 }, { x: c.x + Math.cos(a) * 1.15, y: c.y + Math.sin(a) * 1.15 }, eo(at(t, 80, 320)), eo(at(t, -50, 110)), 0.06, "#ffd65a", "#fffbe6", 1 - at(t, 200, 340));
      shards(v.t, v.c, c.x, c.y, t - 30, CUT.half(a), { d: 0.5, spin: 1.2, fall: 0.1, hot: "#ffe9a0", life: 700 });
      sparks(c.x, c.y, t - 60, { n: 14, d: 0.7, up: 0.8, life: 700, size: 0.06, cols: ["#fff3b8", "#ffd65a"], seed: 2 });
    },
    r(v, c, w, t) {
      // rammed: it breaks like a wall and flies on in the same direction
      shards(v.t, v.c, c.x, c.y, t, CUT.burst(5, 9), { d: 0.55, vx: Math.cos(w) * 1.1, vy: Math.sin(w) * 1.1, fall: 0.25, life: 680 });
      for (let i = 0; i < 3; i++) crescent(c.x - Math.cos(w) * (0.5 - i * 0.12), c.y - Math.sin(w) * (0.5 - i * 0.12), 0.75 + 0.5 * eo(at(t, 0, 300)) + i * 0.13, w - 0.8 + i * 0.1, w + 0.8 - i * 0.1, 0.07, `rgba(255,236,200,${(0.8 - i * 0.2) * (1 - at(t, 80, 320))})`, 1);
      dust(c.x + Math.cos(w) * 0.4, c.y + Math.sin(w) * 0.4, t, { r: 1, n: 12, life: 640 });
      sparks(c.x, c.y, t, { n: 12, d: 1.5, dir: w, fan: 1.3, fall: 0.4, life: 560, size: 0.07, cols: CHIP[v.c], seed: 4 });
    },
    q(v, c, w, t) {
      // two sweeping cuts, one after the other
      const col = "#ffe08a";
      alpha(1 - at(t, 230, 420), () => {
        crescent(c.x - Math.cos(w) * 0.25, c.y - Math.sin(w) * 0.25, 1, w - 1.7, w + 1.5, 0.2, col, eo(at(t, -70, 130)), eo(at(t, 60, 330)) * 0.9);
        crescent(c.x + 0.1, c.y, 0.92, w + 2.1, w - 1.2, 0.17, "#fffbe6", eo(at(t, 40, 230)), eo(at(t, 170, 400)) * 0.9);
      });
      shards(v.t, v.c, c.x, c.y, t - 20, CUT.three(w + 1.1), { d: 0.65, spin: 2.2, vx: Math.cos(w) * 0.3, vy: Math.sin(w) * 0.3 });
      sparks(c.x, c.y, t - 20, { n: 18, d: 1.3, life: 720, size: 0.09, fall: 0.3, cols: ["#ffd65a", "#fff3b8", "#ff9fc0"], shape: (x, y, r, k, a) => petal(x, y, r, k, a), seed: 7 });
    },
    k(v, c, w, t) {
      // the king's own sword, from above
      const u = ei(at(t, -140, 0));
      art(c.x, c.y - 1.5 * (1 - u) + 0.35, 0.026, SWORD, { a: at(t, -160, -90) * (1 - at(t, 110, 240)) });
      if (t > 0) glow(c.x, c.y, 0.9, "#ffe08a", 0.8 * (1 - at(t, 0, 260)));
      shards(v.t, v.c, c.x, c.y, t, CUT.half(Math.PI / 2), { d: 0.5, spin: 1.6, fall: 0.25 });
    },
  };
  const worth = { p: 0, n: 1, b: 1, r: 2, q: 3, k: 3 };
  // the whole of an ordinary move. returns when it lands (ms), so that whatever follows can wait for it
  function moveScene(f) {
    const cap = f.martyr, // an armed bishop takes the attacker along: he is gone from the board, but he still arrives
      now = cap ? { t: cap.t, c: cap.c } : S.board[f.to];
    if (!now) return 0;
    const L = S.log[S.log.length - 1],
      promo = !cap && L && L.mv && L.mv.p ? now.t : "",
      p = { t: promo ? "p" : now.t, c: now.c },
      b = xy(f.to),
      drop = X.dropped && X.dropped.to === f.to && performance.now() - X.dropped.at < 400 ? X.dropped : null;
    X.dropped = null;
    const a = drop && drop.v ? drop.v : xy(f.from),
      d = Math.hypot(a.x - b.x, a.y - b.y),
      [ms0, lift0] = GAIT[p.t](d),
      ms = drop ? 90 : ms0, // a piece that was carried by hand only has to be set down
      lift = drop ? 0.12 : lift0,
      way = xy(f.from),
      w = Math.atan2(b.y - way.y, b.x - way.x),
      V = cap ? [] : f.victims || [],
      hit = p.t === "n" ? ms - 40 : Math.round(ms * 0.62),
      big = V.reduce((m, v) => Math.max(m, worth[v.t]), 0),
      after = V.length ? 760 : 460;
    const hide = [f.to];
    V.forEach((v) => v.sq !== f.to && !S.board[v.sq] && hide.push(v.sq));
    // with an armed bishop he strikes, and the scene of the Martyr takes over from there
    X.add({
      dur: ms + after,
      solid: promo ? ms : ms + 190,
      hide,
      cues: [cue(V.length || cap ? Math.max(0, hit - 10) : Math.max(0, ms - 60), V.length || cap ? "capture" : p.t === "r" || p.t === "n" ? "step" : "move")],
      draw(t) {
        if (big > 1) shake(t, hit, 0.03 * big);
        for (const v of V) {
          const c = xy(v.sq);
          if (t < hit) piece(v.t, v.c, c.x, c.y);
        }
        if (cap) {
          const m = f.victims.find((v) => v.sq === f.to);
          if (m) piece(m.t, m.c, b.x, b.y, { a: 1 - at(t, hit, ms) });
        }
        if (t < ms) travel(p, a, b, t / ms, lift);
        else if (t < ms + 190 && !promo) settleOn(p, b, t - ms);
        landing(p, b, t - ms);
        for (const v of V) {
          const c = xy(v.sq);
          if (t > hit - 160) {
            if (t >= hit) {
              star(c.x, c.y, (0.55 + 0.18 * big) * eo(at(t, hit, hit + 90)), "#fff6d8", 1 - at(t, hit + 40, hit + 210), 0.4, 0.1);
              STRIKE[p.t](v, c, w, t - hit);
              sparks(c.x, c.y, t - hit, { n: 8 + big * 4, d: 0.9 + big * 0.2, fall: 0.5, life: 520, size: 0.055, cols: CHIP[v.c] });
              if (big > 2) ring(c.x, c.y, wave(0.3, 1.7, t, hit, hit + 520), 0.07, LIGHT[p.c][0], 1 - at(t, hit + 80, hit + 520));
            } else if (p.t === "k" || p.t === "q" || p.t === "b" || p.t === "p") {
              if (p.t === "k") STRIKE.k({ t: v.t, c: v.c }, c, w, t - hit);
            }
          }
        }
      },
    });
    if (promo) crownScene(f, promo, p.c, ms);
    return cap ? hit + 120 : ms;
  }
  // a pawn becomes something greater: a shaft of light, a falling crown and a wreath of laurel
  function crownScene(f, t2, c, delay) {
    const b = xy(f.to),
      col = LIGHT[c];
    X.add({
      delay,
      dur: 1700,
      solid: 900,
      hide: [f.to],
      cues: [cue(0, "ascend"), cue(560, "chime")],
      draw(t) {
        const k = hump(t, 0, 220, 900, 1500),
          w = 0.62 * eo(at(t, 0, 300));
        shaft(b.x, b.y + 0.5, w * 1.35, Math.max(2.2, b.y + 1.5), col[0], k);
        ring(b.x, b.y + 0.38, w, 0.05, "#fff6cf", k, w * 0.26);
        for (let i = 0; i < 16; i++) {
          const u = (t / 900 + rn(i)) % 1;
          star(b.x + (rn(i, 2) - 0.5) * 0.9, b.y + 0.4 - u * 2.2, 0.09 * rn(i, 3) + 0.03, i % 2 ? "#fff6cf" : col[0], k * (1 - u));
        }
        const m = at(t, 260, 560);
        if (t < 900) {
          const y = b.y - 0.22 * Math.sin(Math.PI * at(t, 80, 860));
          if (m < 1) piece("p", c, b.x, y, { a: 1 - m, k: 1 + 0.2 * m });
          if (m < 1) piece("p", c, b.x, y, { a: Math.sin(m * Math.PI), k: 1 + 0.2 * m, tint: "#fffbe6" });
          if (m > 0) piece(t2, c, b.x, y, { a: m, k: mix(0.7, 1, back(m)) });
          if (m > 0) piece(t2, c, b.x, y, { a: 1 - at(t, 520, 860), k: mix(0.7, 1, back(m)), tint: "#fffbe6" });
        }
        // the wreath
        const W = eo(at(t, 420, 900)),
          wa = hump(t, 420, 520, 1250, 1650);
        for (const s of [-1, 1])
          for (let i = 0; i < 7; i++)
            if (i / 7 < W) {
              const a = Math.PI / 2 + s * (0.3 + i * 0.36);
              art(b.x + Math.cos(a) * 0.72, b.y + Math.sin(a) * 0.72, 0.03, [["#5a3a08", "M-5 0Q0-5 6 0 0 4-5 0z", 1.6], [i % 2 ? "#ffd65a" : "#f0b429", "M-5 0Q0-5 6 0 0 4-5 0z"]], { rot: a + s * 0.9 + (s < 0 ? Math.PI : 0), a: wa });
            }
        crown(b.x, mix(b.y - 2, b.y - 0.66, back(at(t, 500, 800))), 0.27, { a: hump(t, 500, 580, 1250, 1650) });
        ring(b.x, b.y, wave(0.3, 1.8, t, 560, 1150), 0.08, col[0], 1 - at(t, 640, 1150));
        sparks(b.x, b.y, t - 560, { n: 24, d: 1.6, life: 900, size: 0.11, cols: [col[0], col[1], "#fff"], shape: (x, y, r, k2, a) => star(x, y, r, k2, 1, a) });
      },
    });
  }
  // king and rook change places, and for a moment the castle stands behind them
  const TOWER = "M-7 0V-26H-9V-34H-5V-31H-2V-34H2V-31H5V-34H9V-26H7V0z";
  function castleScene(f) {
    const c = f.c,
      a = xy(f.from),
      b = xy(f.to),
      ra = xy(f.rf),
      rb = xy(f.rt),
      ms = 520,
      mx = (b.x + rb.x) / 2,
      y0 = b.y + 0.46;
    X.add({
      dur: 1300,
      solid: 1300,
      hide: [f.to, f.rt],
      cues: [cue(0, "step"), cue(ms - 60, "gate")],
      draw(t) {
        const u = back(at(t, 180, 560)),
          k = hump(t, 180, 300, 900, 1300),
          st = c === "w" ? ["#5a4636", "#efdfc0", "#c9b088", "#2d56c8"] : ["#120c1c", "#5a5278", "#3a3354", "#8a1c3a"];
        alpha(k * 0.92, () => {
          for (const d of [-1, 1]) {
            art(mx + d * 0.98, y0, 0.036, [[st[0], TOWER, 2.4], [st[1], TOWER], [st[2], "M2 0V-34H9V-26H7V0z"], ["#2a1a10", "M-1.6-14v-5q1.6-3 3.2 0v5z"]], { sy: u });
            art(mx + d * 0.98, y0 - 1.24 * u, 0.03, [[st[0], "M0 0V-14", 1.8], [st[3], `M0-14Q${6 * -d}-${17 + Math.sin(t / 90) * 2} ${12 * -d}-12T0-7z`]]);
          }
          art(mx, y0, 0.036, [[st[0], "M-20 0V-17H-15V-14H-10V-17H-5V-14H0V-17H5V-14H10V-17H15V-14H20V0z", 2.4], [st[1], "M-20 0V-17H-15V-14H-10V-17H-5V-14H0V-17H5V-14H10V-17H15V-14H20V0z"], [st[2], "M-20-9H20M-12-9V-4M2-9V-4M-4-4V0M10-4V0M-20-4H20", 0.7]], { sy: u });
        });
        const w = t / ms;
        if (w < 1) {
          travel({ t: "r", c }, ra, rb, w, 0.03);
          travel({ t: "k", c }, a, b, w, 0.35);
        } else {
          settleOn({ t: "r", c }, rb, t - ms);
          settleOn({ t: "k", c }, b, t - ms);
        }
        landing({ t: "r", c }, rb, t - ms);
        landing({ t: "k", c }, b, t - ms);
        const s = at(t, ms, ms + 160);
        if (s > 0) beam({ x: mix(mx, b.x, 1), y: y0 }, { x: rb.x, y: y0 }, 0, 1, 0.04, LIGHT[c][0], "#fff", 1 - at(t, ms + 60, ms + 420));
      },
    });
  }
  // check: light runs from every attacker to the king, and claws of red close around his square
  function checkScene(delay) {
    const k = kingSq(S.board, S.turn),
      by = opp(S.turn);
    if (k < 0) return;
    const c = S.turn,
      b = xy(k),
      from = [];
    S.board.forEach((p, i) => {
      if (p && p.c === by && attacked(S.board.map((o, j) => (j === i || !o || o.c !== by ? o : { t: "x", c: by })), k, by)) from.push(xy(i));
    });
    X.add({
      delay,
      dur: 1150,
      solid: 620,
      hide: [k],
      cues: [cue(60, "check")],
      draw(t) {
        for (const a of from) beam(a, b, ei(at(t, 60, 420)), eo(at(t, 0, 200)), 0.05, "#ff2a44", "#ffd0c4", 1 - at(t, 260, 440));
        const u = back(at(t, 150, 330)),
          al = hump(t, 150, 210, 850, 1150);
        glow(b.x, b.y, 1.1, "#ff2a44", al * (0.55 + 0.25 * Math.sin(t / 70)), false);
        const d = Math.sin(t / 22) * 0.035 * hump(t, 190, 220, 380, 600);
        if (t < 620) {
          piece("k", c, b.x + d, b.y);
          piece("k", c, b.x + d, b.y, { tint: "#ff2a44", a: 0.5 * hump(t, 170, 230, 330, 600) });
        }
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * PI2 + Math.PI / 8,
            r = mix(1.25, 0.5, u) + 0.03 * Math.sin(t / 60);
          move(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, a, 1, () =>
            alpha(al, () => poly([[-0.03, 0], [0.13, -0.075], [0.3, 0], [0.13, 0.075]], i % 2 ? "#ff5a64" : "#c0192d", "#3a0510", 0.025)));
        }
        ring(b.x, b.y, wave(0.5, 1.35, t, 300, 760), 0.05, "#ff5a64", 1 - at(t, 340, 760));
        // the ribbon with the word
        const up = b.y > 1.4 ? -1 : 1,
          y = b.y + up * 0.98,
          x = cl(b.x, 1, 7),
          w = 0.95 * eo(at(t, 220, 420));
        alpha(al, () => {
          const g = G();
          for (const s of [-1, 1]) poly([[x + s * w * 0.72, y - 0.1], [x + s * (w + 0.2), y - 0.1], [x + s * (w + 0.08), y + 0.08], [x + s * (w + 0.2), y + 0.26], [x + s * w * 0.72, y + 0.26]], "#7a0f20", "#2a050c", 0.03);
          g.fillStyle = "#c0192d";
          g.strokeStyle = "#2a050c";
          g.lineWidth = 0.035;
          g.beginPath();
          g.rect(x - w, y - 0.2, w * 2, 0.4);
          g.fill();
          g.stroke();
          g.strokeStyle = "#ffd65a";
          g.lineWidth = 0.015;
          g.beginPath();
          g.moveTo(x - w * 0.94, y - 0.15);
          g.lineTo(x + w * 0.94, y - 0.15);
          g.moveTo(x - w * 0.94, y + 0.15);
          g.lineTo(x + w * 0.94, y + 0.15);
          g.stroke();
          words("Check", x, y + 0.01, 0.3, { col: "white", on: t - 260, step: 30, gap: 0.08, max: 1.6 });
        });
      },
    });
  }
  const night = (t, a, col = "#07030c", hole) => {
    if (a <= 0) return;
    const g = G();
    g.save();
    g.globalAlpha *= a;
    if (hole) {
      const r = g.createRadialGradient(hole.x, hole.y, hole.r * 0.35, hole.x, hole.y, hole.r * 3.2);
      r.addColorStop(0, col + "00");
      r.addColorStop(0.3, col + "88");
      r.addColorStop(1, col);
      g.fillStyle = r;
    } else g.fillStyle = col;
    round(-0.06, -0.06, 8.12, 8.12, 0.06);
    g.fill();
    g.restore();
  };
  // a banner with the sign of a deity, hanging from the top edge of the board
  const banner1 = (x, y, w, h, d, u, t) => {
    if (u <= 0) return;
    const g = G(),
      sw = Math.sin(t / 420 + x) * 0.05;
    g.save();
    g.translate(x, y);
    g.transform(1, 0, sw, 1, 0, 0);
    g.scale(1, back(u));
    poly([[-w, 0], [w, 0], [w, h], [0, h - w * 0.7], [-w, h]], DCOL[d] || "#8a1c3a", "#1a0a10", 0.05);
    poly([[w * 0.35, 0], [w, 0], [w, h], [w * 0.35, h - w * 0.45]], "#00000030");
    poly([[-w * 0.84, 0], [w * 0.84, 0], [w * 0.84, h - w * 0.28], [0, h - w * 0.86], [-w * 0.84, h - w * 0.28]], null, "#ffd65a", 0.03);
    if (DEI[d]) art(-w * 0.55, h * 0.4 - w * 0.55, (w * 1.1) / 24, [["#ffe9a8", (SIG[d].match(/ d="[^"]+"/g) || []).map((x) => x.slice(4, -1)).join(""), 1.9]]);
    else crown(0, h * 0.4, w * 0.6);
    disc(0, 0, w * 1.12, "#c98a17", 0.05);
    g.restore();
  };
  // checkmate: the light goes out around the king, his crown falls, he breaks, and the banners of the winner come down
  function mateScene(delay) {
    const lose = S.turn,
      win = opp(lose),
      k = kingSq(S.board, lose);
    if (k < 0) return;
    const b = xy(k),
      ds = S.dei[win].length ? S.dei[win].slice(0, 4) : ["crown", "crown"],
      cols = ds.map((d) => DCOL[d] || "#ffd65a"),
      dir = b.x < 4 ? 1 : -1;
    X.add({
      delay,
      dur: 4300,
      solid: 3900,
      hide: [k],
      cues: [cue(0, "mate"), [1180, () => sfx("capture")]],
      draw(t) {
        const out = 1 - at(t, 3700, 4300);
        night(t, 0.93 * at(t, 0, 380) * out, "#07030c", { x: b.x, y: b.y, r: 1.25 });
        // a shaft of light on the king
        shaft(b.x, b.y + 0.45, 0.95, Math.max(2.4, b.y + 1.5), "#ffe9b0", hump(t, 150, 500, 1250, 1900) * 0.55);
        shake(t, 1180, 0.12, 460);
        // ash falls through all of it
        for (let i = 0; i < 26; i++) {
          const u = (t / (2600 + 1800 * rn(i, 1)) + rn(i)) % 1;
          alpha(0.55 * at(t, 300, 900) * out * Math.sin(u * Math.PI), () => disc(rn(i, 2) * 8 + Math.sin(u * 7 + i) * 0.2, u * 8, 0.02 + 0.025 * rn(i, 3), i % 4 ? "#b9aeb0" : "#ff9a5a"));
        }
        if (t < 1180) {
          // cracks of light run through the king, and his crown slips
          const w = Math.sin(t / 26) * 0.02 * at(t, 500, 1100);
          piece("k", lose, b.x + w, b.y, { rot: dir * 0.12 * ei(at(t, 700, 1180)) });
          for (let i = 0; i < 7; i++) {
            const a = (i / 7) * PI2 + 0.4;
            crack({ x: b.x, y: b.y }, { x: b.x + Math.cos(a) * 0.62, y: b.y + Math.sin(a) * 0.62 }, eo(at(t, 420 + i * 40, 1000 + i * 25)), 0.022, [["#3a0a10", 2.2], [cols[0], 1.4], ["#fff", 0.6]], i + 3, 0.2);
          }
        } else {
          shards("k", lose, b.x, b.y, t - 1180, CUT.burst(11, 10), { d: 1.1, fall: 0.9, life: 1300, hot: "#fff0c0" });
          alpha(1 - at(t, 1180, 1500), () => star(b.x, b.y, 2.6 * eo(at(t, 1180, 1300)), "#fff6d8", 1, 0.3, 0.08));
          cols.forEach((c, i) => ring(b.x, b.y, wave(0.3, 9, t, 1180 + i * 110, 2300 + i * 110), 0.12, c, 1 - at(t, 1300 + i * 110, 2200 + i * 110)));
          sparks(b.x, b.y, t - 1180, { n: 34, d: 2.6, fall: 1.2, life: 1300, size: 0.07, cols: [...cols, "#ffd65a", "#fff"], long: true });
        }
        const cu = at(t, 860, 1650),
          roll = eo(at(t, 1650, 2300));
        crown(b.x + dir * (0.75 * cu + 0.35 * roll), b.y - 0.62 - 0.55 * Math.sin(Math.PI * cl(cu * 0.9)) * (cu < 1 ? 1 : 0) + 0.98 * ei(cu), 0.26, { rot: dir * (cu * 5.2 + roll * 1.1), a: at(t, 820, 880) * out });
        // the banners
        alpha(out, () => {
          const n = ds.length * 2,
            w = Math.min(0.62, 2.7 / n);
          for (let i = 0; i < n; i++) {
            const side = i % 2 ? 1 : -1,
              j = i >> 1;
            banner1(4 + side * (4 - w * 1.25 - j * w * 2.35), -0.05, w, 2.5 - j * 0.3, ds[j], at(t, 1500 + j * 130, 2050 + j * 130), t);
          }
          const g = G(),
            u = eo(at(t, 1450, 1800));
          if (u > 0) {
            const gr = g.createLinearGradient(0, 0, 8, 0);
            gr.addColorStop(0, "#07030c00");
            gr.addColorStop(0.16, "#07030ce8");
            gr.addColorStop(0.84, "#07030ce8");
            gr.addColorStop(1, "#07030c00");
            g.fillStyle = gr;
            g.fillRect(0, 4 - 0.98 * u, 8, 1.96 * u);
            g.fillStyle = "#ffd65a";
            for (const d of [-1, 1]) g.fillRect(4 - 3.4 * u, 4 + d * 0.98 * u - 0.015, 6.8 * u, 0.03);
          }
          words("CHECKMATE", 4, 3.8, 1.05, { on: t - 1550, step: 60, each: 320, slam: true, max: 7 });
          words(`${CN[win]} wins`, 4, 4.62, 0.38, { col: "white", weight: 700, on: t - 2250 });
        });
      },
    });
  }
  // a game that ends in any other way: the loser lays down the crown, or both kings share a ring of gold
  function endScene(delay) {
    const o = outcome(S),
      ks = { w: kingSq(S.board, "w"), b: kingSq(S.board, "b") };
    if (ks.w < 0 || ks.b < 0) return sfx("over");
    const lose = o === "d" ? null : opp(o),
      A = xy(ks.w),
      B = xy(ks.b);
    X.add({
      delay,
      dur: 2900,
      solid: 2500,
      hide: [ks.w, ks.b],
      cues: [cue(100, "over")],
      draw(t) {
        const out = 1 - at(t, 2400, 2900);
        night(t, 0.72 * at(t, 0, 400) * out);
        for (const c of ["w", "b"]) {
          const p = c === "w" ? A : B,
            wins = c === o;
          glow(p.x, p.y, 1.3, lose ? (wins ? "#ffd65a" : "#8a93b8") : "#ffd65a", 0.75 * at(t, 100, 500) * out, false);
          if (c === lose) {
            const u = io(at(t, 500, 1200));
            piece("k", c, p.x - 0.12 * u, p.y + 0.2 * u, { rot: -1.45 * u });
            crown(p.x + 0.42 * u, p.y - 0.55 + 0.9 * u, 0.22, { a: hump(t, 300, 450, 2300, 2700), rot: 0.5 * u });
          } else {
            piece("k", c, p.x, p.y - 0.06 * Math.sin(Math.PI * at(t, 600, 1100)));
            if (wins) {
              crown(p.x, p.y - 0.72, 0.26, { a: hump(t, 700, 900, 2300, 2700) });
              sparks(p.x, p.y, t - 800, { n: 22, d: 1.4, life: 1100, size: 0.1, cols: ["#ffd65a", "#fff3b8"], shape: (x, y, r, k, a) => star(x, y, r, k, 1, a) });
            } else {
              const u = eo(at(t, 500, 1100)),
                g = G();
              g.save();
              g.globalAlpha *= out;
              g.strokeStyle = "#ffd65a";
              g.lineWidth = 0.06;
              g.beginPath();
              g.arc(p.x, p.y, 0.7, -Math.PI / 2 - Math.PI * u, -Math.PI / 2 + Math.PI * u);
              g.stroke();
              g.restore();
            }
          }
        }
        if (!lose) beam(A, B, 0.5 - 0.5 * eo(at(t, 900, 1400)), 0.5 + 0.5 * eo(at(t, 900, 1400)), 0.03, "#ffd65a", "#fff6cf", out * at(t, 900, 1000) * 0.8);
        const mid = Math.abs((A.y + B.y) / 2 - 4) < 1.2 && Math.min(Math.abs(A.y - 4), Math.abs(B.y - 4)) > 1 ? [1] : [A.y, B.y];
        endTitle(t, lose ? `${CN[o]} wins` : "A draw", mid[0] === 1 ? 4 : (A.y + B.y) / 2 < 4 ? 6.6 : 1.4);
      },
    });
  }
  const endTitle = (t, txt, y) =>
    alpha(hump(t, 700, 900, 2400, 2850), () => {
      const g = G(),
        gr = g.createLinearGradient(0, 0, 8, 0);
      gr.addColorStop(0, "#07030c00");
      gr.addColorStop(0.2, "#07030ce0");
      gr.addColorStop(0.8, "#07030ce0");
      gr.addColorStop(1, "#07030c00");
      g.fillStyle = gr;
      g.fillRect(0, y - 0.62, 8, 1.24);
      g.fillStyle = "#ffd65a";
      const l = 3 * eo(at(t, 750, 1300));
      for (const d of [-1, 1]) g.fillRect(4 - l, y + d * 0.62 - 0.015, l * 2, 0.03);
      words(txt, 4, y, 0.72, { on: t - 780, step: 36 });
    });

  /* ---------- the abilities ---------- */
  const SCN = {
    // The Assassin steps out of the blood moon, becomes a shadow with the rook, and the dark is cut in two
    assassin(f) {
      const a = xy(f.from),
        b = xy(f.to),
        th = f.through != null ? xy(f.through) : null,
        w = Math.atan2(b.y - a.y, b.x - a.x),
        D = 2500,
        V = f.victims || [],
        thp = th && S.board[f.through],
        pt = (u) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u) });
      const on = [f.from, f.to, ...V.map((v) => v.sq)];
      if (thp) on.push(f.through);
      X.add({
        big: true, dur: D, solid: D - 420, hide: on,
        cues: [cue(860, "slash")],
        draw(t) {
          const cut = 1210;
          shake(t, cut, 0.12, 380);
          land("assassin", t, D, { x: a.x, y: a.y, on, col: "#ff3350", plate: "#d39a94f0", shade: "#1a0206", veil: "#0a010444", behind() {
            const s = hump(t, 180, 460, 760, 900);
            glow(4, 3.3, 2.6, "#ff3350", 0.35 * s);
            fig("assassin", 4, 5.6 + 0.3 * (1 - eo(at(t, 180, 600))), 4.7, { a: s, sx: 1 + at(t, 760, 900) * 0.25 });
            smoke(4, 3.6, t - 780, "#1a0a14", 1.7, 700);
            } }, () => {
            // he stands before the moon, and is gone
            if (thp) {
              const near = 1 - cl(Math.abs(at(t, 900, cut) - 0.5) * 3);
              piece(thp.t, thp.c, th.x + Math.sin(t / 18) * 0.04 * near, th.y, { a: 1 - 0.45 * near });
            }
            for (const v of V) if (t < cut + 90) piece(v.t, v.c, xy(v.sq).x, xy(v.sq).y);
            // the rook darkens, runs as a shadow and forms again
            const run = io(at(t, 900, cut)),
              me = pt(run);
            if (t < 900) {
              piece("r", f.c, a.x, a.y, { a: 1 - at(t, 560, 860) });
              piece("r", f.c, a.x, a.y, { a: at(t, 480, 760), tint: "#0a0408", k: 1 + 0.08 * Math.sin(t / 60) });
              glow(a.x - 0.09, a.y - 0.2, 0.12, "#ff3350", at(t, 600, 760));
              glow(a.x + 0.09, a.y - 0.2, 0.12, "#ff3350", at(t, 600, 760));
            } else if (t < cut + 60) {
              beam(a, me, Math.max(0, run - 0.7), run, 0.16, "#ff3350", "#14040a", 0.95);
              const left = Math.cos(w) < 0;
              fig("lunge", me.x, me.y, 1.6, { mid: true, rot: left ? w - Math.PI : w, face: left ? 1 : -1, dx: 0.12 });
            }
            smoke(a.x, a.y, t - 880, "#1a0a14", 0.7, 600);
            // the cut: everything black but one line of steel
            const k = hump(t, cut - 30, cut, cut + 70, cut + 260);
            alpha(k * 0.92, () => {
              G().fillStyle = "#060205";
              G().fillRect(-0.1, -0.1, 8.2, 8.2);
            });
            const ang = Math.abs(Math.cos(w)) > 0.5 ? -0.24 : -1.2,
              cx = V.length ? xy(V[0].sq) : b,
              q = (d) => ({ x: cx.x + Math.cos(ang) * d, y: cx.y + Math.sin(ang) * d });
            beam(q(-9), q(9), eo(at(t, cut + 40, cut + 330)), eo(at(t, cut - 40, cut + 60)), 0.07, "#ff2a44", "#fff", 1 - at(t, cut + 180, cut + 360));
            for (const v of V) {
              const c = xy(v.sq);
              sparks(c.x, c.y, t - cut - 60, { n: 26, d: 1.7, dir: ang, fan: 1.5, fall: 0.9, life: 800, size: 0.05, cols: ["#ff3350", "#c0192d", "#ffd0c4"], long: true });
            }
            smoke(b.x, b.y, t - cut - 40, "#3a0a18", 0.9, 760);
            if (t > cut + 240) {
              const u = at(t, cut + 240, cut + 520);
              piece("r", f.c, b.x, b.y, { a: u, k: mix(1.35, 1, eo(u)) });
              piece("r", f.c, b.x, b.y, { a: u * (1 - at(t, cut + 380, cut + 760)), k: mix(1.35, 1, eo(u)), tint: "#14040a" });
            }
            // the victim comes apart along the cut
            for (const v of V) {
              const c = xy(v.sq);
              if (t >= cut + 90) {
                glow(c.x, c.y, 1.2, "#ff5a64", 0.8 * (1 - at(t, cut + 120, cut + 620)));
                shards(v.t, v.c, c.x, c.y, t - cut - 90, CUT.half(ang), { d: 0.95, spin: 1.1, fall: 0.45, life: 900, hot: "#ffc9c4" });
              }
            }
            ring(b.x, b.y, wave(0.3, 1.5, t, cut + 120, cut + 640), 0.06, "#ff3350", 1 - at(t, cut + 200, cut + 640));
            title(t, D, "The Assassin", "#ff3350", [a.y, b.y]);
          });
        },
      });
    },
    // The Horse Smith brings his hammer down where the knight lands; fire runs through the board to the second victim
    horse(f) {
      const a = xy(f.from),
        b = xy(f.to),
        V = f.victims || [],
        hit = 1160,
        D = 2550,
        on = [...new Set([f.from, f.to, ...V.map((v) => v.sq)])],
        far = V.filter((v) => v.sq !== f.to),
        side = b.x < 4 ? 1 : -1;
      X.add({
        big: true, dur: D, solid: D - 420, hide: on,
        cues: [cue(520, "step"), cue(hit - 330, "hammer")],
        draw(t) {
          shake(t, hit, 0.2, 460);
          land("forge", t, D, { x: a.x, y: a.y, on, col: "#ff9a35", plate: "#e2b98cf0", shade: "#1c0c06", veil: "#1c08022e", behind() {
            const fx = 4 + side * 2.3,
              s = hump(t, 160, 460, D - 700, D - 420);
            fig("smith", fx, 7.1, 5.6, { a: s, face: -side, rot: -side * (0.05 * Math.sin(at(t, 500, hit - 120) * Math.PI) - 0.13 * eo(at(t, hit - 120, hit)) * (1 - at(t, hit + 200, hit + 700))) });
            } }, () => {
            // the brand of a horseshoe, burnt into the square
            const br = at(t, hit, hit + 80);
            if (br > 0) {
              glow(b.x, b.y, 1.5, "#ff7a1a", (1 - at(t, hit + 500, D - 500)) * 0.9);
              fig("shoe", b.x, b.y, 0.92, { mid: true, a: br * (1 - at(t, D - 1000, D - 500)) });
            }
            for (const v of far) crack(b, xy(v.sq), eo(at(t, hit + 30, hit + 230)), 0.055 * (1 - at(t, hit + 700, D - 480)), HOT, v.sq, 0.4);
            for (let i = 0; i < 6; i++) {
              const w = (i / 6) * PI2 + 0.4;
              crack(b, { x: b.x + Math.cos(w) * 1.1, y: b.y + Math.sin(w) * 1.1 }, eo(at(t, hit, hit + 160)), 0.03 * (1 - at(t, hit + 400, hit + 1000)), HOT, i + 40, 0.3);
            }
            for (const v of V) {
              const c = xy(v.sq),
                h = v.sq === f.to ? hit - 160 : hit + 220;
              if (t < h) piece(v.t, v.c, c.x, c.y);
              else {
                shards(v.t, v.c, c.x, c.y, t - h, CUT.burst(v.sq + 2, 8), { d: 1.15, fall: 0.8, life: 950, hot: "#ff9a35" });
                sparks(c.x, c.y, t - h, { n: 26, d: 1.7, up: 0.3, fall: 1.3, life: 850, size: 0.045, cols: ["#fff2b3", "#ffc24a", "#ff7a1a"], long: true, seed: v.sq });
                glow(c.x, c.y, 1.4, "#ffb24a", 1 - at(t, h, h + 360));
              }
            }
            // the knight leaps in, rears under the blow and stands in the glow
            const ju = at(t, 520, 1000);
            if (ju < 1) travel({ t: "n", c: f.c }, a, b, ju, 1.3);
            else {
              const z = Math.sin(at(t, hit, hit + 320) * Math.PI) * 0.22;
              piece("n", f.c, b.x, b.y - z);
              piece("n", f.c, b.x, b.y - z, { tint: "#ffd27a", a: 0.75 * hump(t, hit, hit + 40, hit + 260, hit + 900) });
            }
            // the great hammer
            const ha = hump(t, 640, 800, hit + 260, hit + 420),
              sw = t < hit ? mix(-1.9, -0.0, ei(at(t, 860, hit))) : -0.16 * Math.sin(at(t, hit, hit + 240) * Math.PI);
            if (ha > 0) {
              const px = b.x + side * 2.55,
                py = b.y - 0.42;
              move(px, py, -side * sw, 1, () => {
                if (t > 860 && t < hit) {
                  alpha(0.5, () => crescent(0, 0, 2.95, side > 0 ? Math.PI : 0, (side > 0 ? Math.PI : 0) + side * 0.9, 0.75, "#ffb24a", 1));
                }
                art(-side * 2.55, 0, 0.062, HAMMER, { rot: (side * -Math.PI) / 2, a: ha, sx: side });
              });
            }
            alpha(1 - at(t, hit, hit + 240), () => t >= hit && star(b.x, b.y, 2.2 * eo(at(t, hit, hit + 90)), "#fff6d8", 1, 0.2, 0.09));
            sparks(b.x, b.y, t - hit, { n: 40, d: 2.6, up: 0.7, fall: 1.9, life: 1000, size: 0.05, cols: ["#fff2b3", "#ffc24a", "#ff7a1a", "#fff"], long: true, seed: 5 });
            ring(b.x, b.y, wave(0.3, 2.6, t, hit, hit + 520), 0.1, "#ffb24a", 1 - at(t, hit + 60, hit + 520));
            title(t, D, "The Horse Smith", "#ff9a35", [a.y, b.y]);
          });
        },
      });
    },
    // The Martyr: candles are lit around the fallen bishop, and a sword of light takes the one who struck him
    martyr(f, delay) {
      const m = f.martyr,
        b = xy(m.sq),
        D = 3000,
        hit = 1420,
        bc = m.vc,
        side = b.x < 4 ? 1 : -1;
      X.add({
        big: true, delay, dur: D, solid: D - 420, hide: [m.sq],
        cues: [cue(30, "sword"), cue(700, "martyr")],
        draw(t) {
          shake(t, hit, 0.14, 420);
          land("martyr", t, D, { x: b.x, y: b.y, on: [m.sq], col: "#f0a91e", bright: true, plate: "#ecd9b0f4", shade: "#8a6a30", veil: "#fff3d022", sky: "#fff3d8", behind() {
            fig("martyr", 4 + side * 2.1, 6.9, 5.3, { a: hump(t, 200, 520, D - 760, D - 420), face: -side });
            } }, () => {
            // candles, lit one after the other, and blown out by the blow
            for (let i = 0; i < 10; i++) {
              const a = (i / 10) * PI2 - Math.PI / 2,
                x = b.x + Math.cos(a) * 0.98,
                y = b.y + 0.12 + Math.sin(a) * 0.86,
                on = at(t, 240 + i * 55, 420 + i * 55);
              if (Math.sin(a) < 0.2) candle(x, y + 0.16, 0.3, t, t < hit ? on : -1, at(t, 180, 360) * (1 - at(t, D - 760, D - 460)));
            }
            if (t < hit) {
              const w = Math.sin(t / 24) * 0.03 * at(t, 900, hit);
              piece(m.t, m.c, b.x + w, b.y);
              piece(m.t, m.c, b.x + w, b.y, { tint: "#fff3c0", a: 0.8 * at(t, 1000, hit) });
            }
            // the light the bishop left behind gathers above and becomes the sword
            const fall = ei(at(t, 1180, hit)),
              ready = eo(at(t, 420, 1000)),
              y = mix(b.y - 1.35, b.y + 0.32, fall);
            shaft(b.x, b.y + 0.5, 1.15, b.y + 0.7, "#ffcf4a", hump(t, 380, 800, hit + 300, D - 600) * 0.85);
            for (let i = 0; i < 14; i++) {
              const u = at(t, 380 + i * 30, 900 + i * 20),
                w = i * 2.4 + u * 4,
                d = (1 - u) * 1.5;
              if (u > 0 && u < 1) glow(b.x + Math.cos(w) * d, mix(b.y, b.y - 2.4, eo(u)) + Math.sin(w) * d * 0.4, 0.16, "#ffcf4a", 1);
            }
            if (ready > 0 && t < hit + 760) {
              alpha(ready * (1 - at(t, hit + 420, hit + 760)), () => {
                glow(b.x, y - 1.3, 1.5, "#ffd65a", 0.6);
                if (fall > 0 && fall < 1) poly([[b.x - 0.22, y - 4], [b.x + 0.22, y - 4], [b.x + 0.1, y], [b.x - 0.1, y]], "#fff6cf90");
                art(b.x, y, mix(0.03, 0.062, back(ready)), SWORD);
              });
            }
            if (t >= hit) {
              alpha(1 - at(t, hit, hit + 340), () => star(b.x, b.y, 3.4 * eo(at(t, hit, hit + 110)), "#ffffff", 1, 0, 0.1));
              for (const [d, w] of [[0, 0.12], [120, 0.06]]) ring(b.x, b.y + 0.1, wave(0.2, 3, t, hit + d, hit + 700 + d), w, "#f0a91e", 1 - at(t, hit + 100 + d, hit + 700 + d));
              shards(m.t, m.c, b.x, b.y, t - hit, CUT.burst(4, 8), { d: 0.9, fall: -0.9, spin: 1.6, life: 1100, hot: "#ffe9a0" });
              // the bishop rises on white wings
              const u = at(t, hit + 120, D - 500),
                by = b.y - 0.1 - 2.3 * io(u) * (b.y > 2.6 ? 1 : 0.4),
                al = hump(t, hit + 120, hit + 340, D - 820, D - 480);
              if (al > 0) {
                const fl = 0.75 + 0.25 * Math.sin(t / 110);
                glow(b.x, by, 1.3, "#fff0b8", al, false);
                for (const s of [-1, 1]) move(b.x + s * 0.1, by - 0.05, 0, 1, () => wing(0.95, fl, s, al, ["#ffffff", "#fff3d8", "#c79a3a"]));
                piece("b", bc, b.x, by, { a: al });
                halo(b.x, by - 0.62, 0.27, al);
              }
              sparks(b.x, b.y - 0.3, t - hit, { n: 22, d: 2.2, up: 0.4, fall: 1.1, life: 1500, size: 0.13, cols: ["#ffffff", "#fff0cf", "#ffe3a0"], shape: (x, y2, r, c, w) => feather(x, y2, r, c, w), seed: 8 });
            }
            title(t, D, "The Martyr", "#f0a91e", [b.y]);
          });
        },
      });
      return D;
    },
    // The Royal Escort: the bridge of the castle rolls out before the king, and the shield closes around him
    escort(f) {
      const a = xy(f.from),
        b = xy(f.to),
        r = xy(f.rook),
        D = 2500,
        w = Math.atan2(b.y - a.y, b.x - a.x),
        L = Math.hypot(b.x - a.x, b.y - a.y),
        nx = -Math.sin(w),
        ny = Math.cos(w),
        ur = cl(((r.x - a.x) * Math.cos(w) + (r.y - a.y) * Math.sin(w)) / L, 0, 1.4),
        rk = S.board[f.rook],
        on = [f.from, f.to, f.rook],
        side = (a.x + b.x) / 2 < 4 ? 1 : -1;
      X.add({
        big: true, dur: D, solid: D - 420, hide: on,
        cues: [cue(120, "escort"), cue(1520, "gate")],
        draw(t) {
          shake(t, 1580, 0.08, 300);
          land("escort", t, D, { x: a.x, y: a.y, on, col: "#ffcf4a", plate: "#a9b9e8f0", shade: "#070d24", veil: "#050a2030", behind() {
            const s = hump(t, 180, 480, D - 760, D - 420);
            fig("escort", 4 + side * 2.4, 6.9 - 0.12 * Math.sin(at(t, 500, 760) * Math.PI), 5.2, { a: s, face: side });
            } }, () => {
            // the carpet
            const u = io(at(t, 380, 900)),
              g = G();
            alpha(1 - at(t, D - 700, D - 420), () => {
              const P = (d, v) => [a.x + Math.cos(w) * v * L + nx * d, a.y + Math.sin(w) * v * L + ny * d];
              if (u > 0) {
                poly([P(-0.3, 0), P(-0.3, u), P(0.3, u), P(0.3, 0)], "#1d3fa8", "#0a1640", 0.04);
                for (const d of [-0.23, 0.23]) {
                  g.strokeStyle = "#ffd65a";
                  g.lineWidth = 0.045;
                  g.beginPath();
                  g.moveTo(...P(d, 0));
                  g.lineTo(...P(d, u));
                  g.stroke();
                }
                const n = Math.max(1, Math.round(L * 1.6));
                for (let i = 1; i < n; i++) if (i / n < u) star(...P(0, i / n), 0.12, "#ffd65a", 0.8, w, 0.35);
                if (u < 1) move(...P(0, u), w, 1, () => (disc(0, 0, 0.12, "#3a62d6", 0.36), ring(0, 0, 0.07, 0.03, "#ffd65a", 1, 0.2)));
              }
              // lanterns on both sides are lit as the king comes by
              const kn = io(at(t, 860, 1500));
              for (let i = 0; i <= Math.round(L); i++)
                for (const d of [-0.56, 0.56]) {
                  const v = i / Math.round(L),
                    [x, y] = P(d, v),
                    e = back(at(t, 420 + v * 480, 620 + v * 480)),
                    lit = kn >= v - 0.04;
                  if (e <= 0) continue;
                  if (lit) glow(x, y - 0.18, 0.55, "#ffc24a", 0.8);
                  art(x, y, 0.016 * e, [["#0a0f24", "M-2 0V-9H2V0zM-6-9H6L5-22H-5zM-7-22L0-29 7-22z", 2.6], ["#5a688f", "M-2 0V-9H2V0zM-7-22L0-29 7-22z"], [lit ? "#ffe08a" : "#26345f", "M-5-10H5L4-21H-4z"]]);
                }
            });
            // the rook answers with a bow, then the king rides past it
            const hop = Math.sin(at(t, 300, 620) * Math.PI) * 0.18;
            if (rk) piece(rk.t, rk.c, r.x, r.y - hop, { rot: 0.18 * Math.sin(at(t, 620, 900) * Math.PI) });
            const v = io(at(t, 860, 1500)),
              pass = Math.exp(-Math.pow((v - ur) * L * 1.2, 2)),
              kx = mix(a.x, b.x, v),
              ky = mix(a.y, b.y, v) - 0.55 * pass;
            glow(kx, ky + 0.1, 0.9, "#8fb0ff", hump(t, 700, 860, 1700, 2000));
            alpha(0.4, () => disc(kx, mix(a.y, b.y, v) + 0.36, 0.3, "#000", 0.09));
            piece("k", f.c, kx, ky, { k: 1 + 0.18 * pass + 0.08 * Math.sin(at(t, 700, 900) * Math.PI), rot: Math.cos(w) * 0.1 * Math.sin(v * Math.PI) });
            for (let i = 0; i < 16; i++) {
              const q = i / 16,
                k = at(t, 860 + q * 640, 1400 + q * 640);
              if (k > 0 && k < 1) star(mix(a.x, b.x, io(q)) + (rn(i) - 0.5) * 0.5, mix(a.y, b.y, io(q)) - 0.1 - k * 0.5, 0.1, i % 2 ? "#ffd65a" : "#cfe0ff", 1 - k, i);
            }
            // two halves of a shield close around him
            const c = ei(at(t, 1420, 1580)),
              sh = hump(t, 1380, 1460, 1900, D - 380),
              op = mix(1.5, 0, c);
            alpha(sh * 0.93, () => {
              const k = 0.036;
              for (const [d, p, c1, c2] of [[-1, SHIELD_L, "#3a62d6", "#5f88ff"], [1, SHIELD_R, "#1f3f9c", "#2d56c8"]]) {
                art(b.x + d * op, b.y, k, [["#0a1640", p, 5], ["#ffd65a", p, 2.6], [c1, p]]);
                art(b.x + d * op, b.y - 0.02, k * 0.8, [[c2, p]], { a: 0.6 });
              }
              if (c >= 1) crown(b.x, b.y, 0.45);
            });
            if (t > 1580) {
              alpha(1 - at(t, 1580, 1860), () => star(b.x, b.y, 2 * eo(at(t, 1580, 1690)), "#fff", 1, 0, 0.09));
              ring(b.x, b.y, wave(0.6, 2.3, t, 1580, 2100), 0.09, "#ffd65a", 1 - at(t, 1640, 2100));
              sparks(b.x, b.y, t - 1580, { n: 26, d: 1.8, life: 800, size: 0.11, cols: ["#ffd65a", "#8fb0ff", "#fff"], shape: (x, y, r2, k, q) => star(x, y, r2, k, 1, q) });
            }
            title(t, D, "The Royal Escort", "#ffcf4a", [a.y, b.y]);
          });
        },
      });
    },
    // Cupid draws his bow for the queen; the pawn that is hit changes its heart, and with it its colour
    cupid(f) {
      const a = xy(f.from),
        b = xy(f.to),
        o = opp(f.c),
        D = 2650,
        shot = 940,
        hit = 1260,
        side = b.x >= a.x ? 1 : -1,
        cx = side > 0 ? 2.3 : 5.7,
        cy = b.y > 4 ? 2.9 : 6.6,
        bow = { x: cx + side * 1.25, y: cy - 1.42 };
      const ctl = { x: (bow.x + b.x) / 2, y: Math.min(bow.y, b.y) - 1.1 },
        at2 = (u) => ({ x: (1 - u) * (1 - u) * bow.x + 2 * u * (1 - u) * ctl.x + u * u * b.x, y: (1 - u) * (1 - u) * bow.y + 2 * u * (1 - u) * ctl.y + u * u * b.y });
      X.add({
        big: true, dur: D, solid: D - 420, hide: [f.from, f.to],
        cues: [cue(700, "bow"), cue(hit - 60, "cupid")],
        draw(t) {
          land("cupid", t, D, { x: a.x, y: a.y, on: [f.from, f.to], col: "#ff5f9c", bright: true, plate: "#f3cfdcf4", shade: "#a04a70", veil: "#ffe3ee22", sky: "#ffd9e6" }, () => {
            const u = eo(at(t, 160, 620)),
              s = hump(t, 160, 460, D - 760, D - 420),
              bob = Math.sin(t / 260) * 0.08,
              pull = io(at(t, 560, shot)) * (1 - eo(at(t, shot, shot + 90)));
            fig("cupid", cx - side * (0.12 * pull) - side * (1 - u) * 1.6, cy + bob, 2.75, { a: s, face: side, rot: -side * 0.05 * pull });
            piece("q", f.c, a.x, a.y - 0.1 * Math.sin(at(t, 420, 800) * Math.PI));
            if (t > 420) heart(a.x, a.y - 0.65 - 0.1 * at(t, 420, 900), 0.17 * back(at(t, 420, 620)), "#ff5f9c", 0, 1 - at(t, 1000, 1300));
            // petals drift over the meadow all the while
            for (let i = 0; i < 18; i++) {
              const k = (t / (2400 + 900 * rn(i, 2)) + rn(i)) % 1;
              petal(((rn(i, 1) * 9 + k * 2.2) % 9) - 0.5, k * 8.6 - 0.3, 0.09, i % 2 ? "#ff8fb8" : "#ffc4d8", k * 6 + i);
            }
            // the arrow and its trail of hearts
            const v = at(t, shot, hit);
            if (t >= shot && t < hit) {
              const p = at2(ei(v) * 0.35 + v * 0.65),
                p2 = at2(Math.min(1, ei(v) * 0.35 + v * 0.65 + 0.03)),
                g = G();
              g.lineWidth = 0.07;
              g.strokeStyle = "#ff8fb8c0";
              g.beginPath();
              for (let i = 0; i <= 12; i++) {
                const q = at2(Math.max(0, v - 0.45 + (i / 12) * 0.45));
                g[i ? "lineTo" : "moveTo"](q.x, q.y);
              }
              g.stroke();
              art(p.x, p.y, 0.05, [["#5a2a10", "M-22 0H4", 2.6], ["#ffcf4a", "M-22 0H4", 1.3], ["#a8325f", "M-22 0l-5-4h5l4 4-4 4h-5z", 1.4], ["#fff", "M-22 0l-5-4h5l4 4-4 4h-5z"]], { rot: Math.atan2(p2.y - p.y, p2.x - p.x) });
              heart(p.x, p.y, 0.24, "#ff3f7c", Math.atan2(p2.y - p.y, p2.x - p.x) - Math.PI / 2);
            }
            for (let i = 0; i < 9; i++) {
              const q = at2((i + 0.5) / 9),
                k = at(t, shot + i * 32, shot + i * 32 + 700);
              if (k > 0 && k < 1) heart(q.x + Math.sin(k * 5 + i) * 0.1, q.y + k * 0.35, 0.12 * (1 - k * 0.5), i % 2 ? "#ff8fb8" : "#ff5f9c", Math.sin(k * 4 + i) * 0.4, 1 - k);
            }
            // the change: a wave of rose light climbs the pawn, and below it the pawn is already yours
            const wv = io(at(t, hit + 120, hit + 720)),
              beat = 1 + 0.16 * Math.sin(at(t, hit, hit + 160) * Math.PI) + 0.12 * Math.sin(at(t, hit + 240, hit + 420) * Math.PI),
              g = G(),
              line = mix(b.y + 0.5, b.y - 0.55, wv);
            if (wv < 1) {
              g.save();
              g.beginPath();
              g.rect(b.x - 1, b.y - 1.2, 2, line - b.y + 1.2);
              g.clip();
              piece("p", o, b.x, b.y, { k: beat });
              g.restore();
            }
            if (wv > 0) {
              g.save();
              g.beginPath();
              g.rect(b.x - 1, line, 2, b.y + 1.2 - line);
              g.clip();
              piece("p", f.c, b.x, b.y, { k: beat });
              g.restore();
              if (wv < 1) beam({ x: b.x - 0.42, y: line }, { x: b.x + 0.42, y: line }, 0, 1, 0.05, "#ff5f9c", "#fff");
            }
            piece("p", f.c, b.x, b.y, { k: beat, tint: "#ff8fb8", a: 0.65 * hump(t, hit, hit + 40, hit + 200, hit + 900) });
            if (t >= hit) {
              glow(b.x, b.y, 1.7, "#ff5f9c", 0.9 * (1 - at(t, hit, hit + 900)), false);
              const k = back(at(t, hit, hit + 260));
              alpha(1 - at(t, hit + 260, hit + 640), () => {
                art(b.x, b.y, 0.075 * k * (1 + 0.5 * at(t, hit + 200, hit + 640)), [["#ffffff", HEART, 2.4], ["#ff3f7c", HEART, 1.2]]);
              });
              sparks(b.x, b.y, t - hit, { n: 24, d: 2, up: 0.7, life: 1200, size: 0.17, cols: ["#ff3f7c", "#ff8fb8", "#ffd1e2", "#e0304f"], shape: (x, y, r, c, w) => heart(x, y, r, c, Math.sin(w) * 0.6), seed: 3 });
              // a ribbon ties the pawn to the queen
              const tie = eo(at(t, hit + 420, hit + 900)),
                fade = 1 - at(t, D - 800, D - 460);
              if (tie > 0) {
                g.save();
                g.globalAlpha *= fade;
                for (const [c, lw] of [["#a8325f", 0.085], ["#ff8fb8", 0.05]]) {
                  g.strokeStyle = c;
                  g.lineWidth = lw;
                  g.beginPath();
                  for (let i = 0; i <= 24 * tie; i++) {
                    const q = i / 24;
                    g[i ? "lineTo" : "moveTo"](mix(b.x, a.x, q), mix(b.y, a.y, q) + 0.36 + Math.sin(q * 9 + t / 200) * 0.09 * Math.sin(q * Math.PI));
                  }
                  g.stroke();
                }
                art(b.x, b.y + 0.36, 0.03, [["#a8325f", "M0 0C-4-6-12-7-12 0S-4 6 0 0C4-6 12-7 12 0S4 6 0 0zM0 0L-6 10M0 0L6 10", 3.4], ["#ff8fb8", "M0 0C-4-6-12-7-12 0S-4 6 0 0C4-6 12-7 12 0S4 6 0 0z"]], { a: tie });
                g.restore();
              }
            }
            title(t, D, "Cupid", "#ff5f9c", [a.y, b.y]);
          });
        },
      });
    },
    // Cupid's guard: the seduced pawn flies in on white wings and a shield of hearts opens before the queen
    guard(f) {
      const a = xy(f.from),
        b = xy(f.to),
        p = S.board[f.to],
        D = 1500,
        ms = 560;
      X.add({
        dur: D, solid: 1100, hide: [f.to],
        cues: [cue(40, "guard"), cue(ms, "cupid")],
        draw(t) {
          const u = io(at(t, 0, ms)),
            z = Math.sin(u * Math.PI) * 0.8,
            x = mix(a.x, b.x, u),
            y = mix(a.y, b.y, u) - z,
            k = 1 - at(t, 800, 1100);
          for (let i = 0; i < 9; i++) {
            const q = i / 9,
              v = at(t, q * ms, q * ms + 600);
            if (v > 0 && v < 1) feather(mix(a.x, b.x, io(q)), mix(a.y, b.y, io(q)) - Math.sin(io(q) * Math.PI) * 0.8 + v * 0.6, 0.12, "#fff", v * 4 + i);
          }
          if (t < 1100) {
            for (const s of [-1, 1]) move(x + s * 0.08, y, 0, 1, () => wing(0.85 * eo(at(t, 0, 160)), 0.6 + 0.4 * Math.sin(t / 55), s, k));
            if (p) piece(p.t, p.c, x, y);
          }
          const h = back(at(t, ms, ms + 260)),
            al = hump(t, ms, ms + 60, 1050, D);
          if (al > 0) {
            glow(b.x, b.y, 1.4, "#ff5f9c", al * 0.8, false);
            art(b.x, b.y, 0.085 * h, [["#7a1240", HEART, 2.2], ["#ffd1e2", HEART, 1.1], ["#ff5f9c55", HEART]], { a: al });
            ring(b.x, b.y, wave(0.4, 1.7, t, ms, ms + 520), 0.06, "#ff8fb8", 1 - at(t, ms + 60, ms + 520));
            sparks(b.x, b.y, t - ms, { n: 14, d: 1.4, up: 0.5, life: 900, size: 0.14, cols: ["#ff3f7c", "#ff8fb8", "#ffd1e2"], shape: (x2, y2, r, c, w) => heart(x2, y2, r, c, Math.sin(w) * 0.6) });
          }
        },
      });
    },
    // The Jester shows himself for the first time: the masquerade opens, he juggles his masks, and the trick is done
    jester(f) {
      const a = xy(f.from),
        b = xy(f.to),
        V = f.victims || [],
        D = 2850,
        clap = 1340,
        on = [...new Set([f.from, f.to, ...V.map((v) => v.sq)])],
        now = S.board[f.to],
        side = (a.x + b.x) / 2 < 4 ? 1 : -1,
        jx = 4 + side * 1.7;
      X.add({
        big: true, dur: D, solid: D - 420, hide: on,
        cues: [cue(80, "joker"), cue(clap - 40, "poof")],
        draw(t) {
          land("joker", t, D, { x: a.x, y: a.y, on, col: "#c79bff", plate: "#cdb2eef0", shade: "#120620", veil: "#12062030", behind() {
            const u = back(at(t, 260, 640)),
              s = hump(t, 260, 380, D - 760, D - 420),
              squash = Math.sin(at(t, clap - 120, clap + 160) * Math.PI);
            glow(jx, 4.4, 3, "#b277ff", 0.45 * s);
            fig("jester", jx, 7.1, 5.2 * u, { a: s, rot: Math.sin(t / 210) * 0.05, sx: 1 + squash * 0.06, sy: 1 - squash * 0.07, face: -side });
            // the masks fly in a ring over his hands
            ["masksmile", "maskevil", "masksad", "masksmile", "maskevil"].forEach((m, i) => {
              const w = t / 330 + (i / 5) * PI2,
                q = at(t, 520 + i * 60, 760 + i * 60) * (1 - at(t, D - 900, D - 560));
              fig(m, jx + Math.cos(w) * 1.55, 3.1 + Math.sin(w) * 0.95, 0.72, { mid: true, a: q, rot: Math.sin(w * 2) * 0.4, sx: 0.55 + 0.45 * Math.abs(Math.cos(t / 260 + i)) });
            });
            } }, () => {
            // the victim turns into a card, the card is torn
            for (const v of V) {
              const c = xy(v.sq),
                k = at(t, 820, 1080);
              if (k < 1) piece(v.t, v.c, c.x, c.y, { sx: Math.max(0.02, 1 - k) });
              if (k > 0 && t < clap) card(c.x, c.y - 0.05, 0.86, Math.sin(t / 60) * 0.05, 1 - at(t, 1000, 1220), 2);
              if (t >= clap)
                for (const d of [-1, 1]) {
                  const e = at(t, clap, clap + 800),
                    g = G();
                  g.save();
                  g.globalAlpha *= 1 - e;
                  g.translate(c.x + d * 0.7 * eo(e), c.y + 1.1 * e * e);
                  g.rotate(d * 1.6 * e);
                  g.beginPath();
                  g.rect(d < 0 ? -1 : 0, -1, 1, 2);
                  g.clip();
                  card(0, -0.05, 0.86, 0, 0, 2);
                  g.restore();
                }
            }
            // the pawn throws off its disguise and steps through a whirl of cards
            const go = at(t, 1000, clap);
            if (t < 1000) {
              piece("p", f.c, a.x, a.y, { rot: Math.sin(t / 45) * 0.12 * at(t, 700, 1000) });
              fig("masksmile", a.x, a.y - 0.12, 0.42, { mid: true, a: at(t, 640, 800) });
            }
            smoke(a.x, a.y, t - 980, "#b277ff", 0.8, 700);
            for (let i = 0; i < 8; i++) {
              const w = t / 120 + (i / 8) * PI2,
                r = 0.62 * Math.sin(Math.PI * at(t, 980, clap + 260)),
                m = io(go);
              if (r > 0.02) card(mix(a.x, b.x, m) + Math.cos(w) * r, mix(a.y, b.y, m) + Math.sin(w) * r * 0.7, 0.42, w, (Math.sin(w) + 1) / 2, i);
            }
            if (t >= clap && now) {
              const k = back(at(t, clap, clap + 280));
              smoke(b.x, b.y, t - clap, "#ffd65a", 0.9, 700);
              piece(now.t, now.c, b.x, b.y, { k: Math.max(0.05, k), rot: (1 - k) * 2 });
              confetti(b.x, b.y, t - clap, { n: 60, d: 3.4 });
              ring(b.x, b.y, wave(0.3, 2, t, clap, clap + 520), 0.08, "#ffd65a", 1 - at(t, clap + 60, clap + 520));
            }
            title(t, D, "The Jester", "#ffd65a", [a.y, b.y]);
          });
        },
      });
    },
    // His later tricks are quick: a whirl of cards, and he stands behind the piece he took
    trick(f) {
      const a = xy(f.from),
        b = xy(f.to),
        V = f.victims || [],
        now = S.board[f.to],
        ms = 480;
      X.add({
        dur: 1500, solid: ms + 280, hide: [f.to],
        cues: [cue(0, "jokerSmall"), cue(ms - 40, V.length ? "poof" : "card")],
        draw(t) {
          smoke(a.x, a.y, t - 120, "#b277ff", 0.7, 560);
          if (t < 200) piece("p", f.c, a.x, a.y, { rot: t / 40, k: 1 - 0.8 * at(t, 60, 200) });
          for (const v of V) {
            const c = xy(v.sq),
              k = at(t, 80, 300);
            if (k < 1) piece(v.t, v.c, c.x, c.y, { sx: Math.max(0.02, 1 - k) });
            if (k > 0) {
              const e = at(t, ms, ms + 700);
              card(c.x + (c.x - a.x || 1) * 1.3 * e, c.y - 0.05 - 0.9 * Math.sin(e * 2.4) + 1.2 * e * e, 0.84 * (1 - 0.4 * e), e * 7, 1 - at(t, 220, 400), v.sq, 1 - ei(e));
            }
          }
          const m = io(at(t, 140, ms));
          for (let i = 0; i < 7; i++) {
            const w = t / 90 + (i / 7) * PI2,
              r = 0.5 * Math.sin(Math.PI * at(t, 90, ms + 260));
            if (r > 0.02) card(mix(a.x, b.x, m) + Math.cos(w) * r, mix(a.y, b.y, m) + Math.sin(w) * r * 0.7, 0.38, w, (Math.sin(w) + 1) / 2, i);
          }
          if (t >= ms && t < ms + 280 && now) {
            const k = back(at(t, ms, ms + 260));
            piece(now.t, now.c, b.x, b.y, { k: Math.max(0.05, k), rot: (1 - k) * 2 });
          }
          smoke(b.x, b.y, t - ms, "#ffd65a", 0.7, 520);
          confetti(b.x, b.y, t - ms, { n: 26, d: 1.7, life: 950 });
          fig("masksmile", b.x, b.y - 0.75 - 0.3 * eo(at(t, ms, ms + 500)), 0.6, { mid: true, a: hump(t, ms + 40, ms + 160, ms + 560, ms + 900), rot: Math.sin(t / 120) * 0.2 });
        },
      });
    },
    // A Jester hides: a card comes down on every pawn of that colour, they change places, and nobody knows which one it was
    pick(c, delay = 0, quiet = false) {
      const ps = [];
      S.board.forEach((p, i) => p && p.c === c && p.t === "p" && !p.conv && ps.push(xy(i)));
      if (!ps.length) return;
      ps.sort((x, y) => x.x - y.x);
      const n = ps.length;
      X.add({
        delay, dur: 2100,
        cues: quiet ? [] : [cue(60, "jokerSmall"), cue(1500, "poof")],
        draw(t) {
          const mixUp = at(t, 520, 1420);
          ps.forEach((p, i) => {
            const e = back(at(t, i * 45, 300 + i * 45)),
              q = ps[(i + Math.round(rn(i, 5) * (n - 1))) % n],
              u = io(at(mixUp, 0, 0.5)),
              v = io(at(mixUp, 0.5, 1)),
              x = mix(mix(p.x, q.x, u), p.x, v),
              y = mix(mix(p.y, q.y, u), p.y, v) - Math.sin(mixUp * PI2) * (i % 2 ? 0.45 : -0.45) * Math.sin(mixUp * Math.PI),
              gone = at(t, 1500 + i * 25, 1720 + i * 25);
            if (e > 0) card(x, y - 0.1 - 0.7 * (1 - cl(e)) - gone * 0.5, 0.82 * (1 - gone * 0.6), Math.sin(mixUp * 9 + i) * 0.2, 1, 0, cl(e) * (1 - gone));
            smoke(p.x, p.y, t - 1540 - i * 25, "#b277ff", 0.5, 420);
          });
          sparks(4, ps[0].y, t - 1560, { n: 30, d: 4, up: 0.5, fall: 0.9, life: 500, size: 0.1, cols: ["#ffd65a", "#c79bff", "#fff"], shape: (x, y, r, k, w) => star(x, y, r, k, 1, w) });
        },
      });
    },
    // Jester's Trap: the mask of the one who was taken laughs, breaks, and he is hidden again
    trap(j, delay) {
      const a = xy(j.from);
      X.add({
        delay, dur: 1150,
        cues: [cue(0, "joker")],
        draw(t) {
          smoke(a.x, a.y, t, "#b277ff", 0.8, 700);
          const u = back(at(t, 0, 260)),
            sp = eo(at(t, 620, 1100));
          for (const d of [-1, 1]) {
            const g = G();
            g.save();
            g.translate(a.x + d * sp * 0.7, a.y - 0.5 - 0.35 * at(t, 0, 500) + sp * sp * 0.8);
            g.rotate(d * sp * 1.1 + Math.sin(t / 40) * 0.08 * (1 - sp));
            g.globalAlpha *= 1 - at(t, 800, 1150);
            g.beginPath();
            g.rect(d < 0 ? -2 : 0, -2, 2, 4);
            g.clip();
            fig("maskevil", 0, 0, 1.25 * u, { mid: true });
            g.restore();
          }
          confetti(a.x, a.y - 0.6, t - 620, { n: 34, d: 2 });
        },
      });
      SCN.pick(j.c, delay + 750, true);
    },
    // The Horse Smith wakes: from the square of the fallen knight a horse of embers gallops to the one that is left
    awaken(h, delay) {
      const a = xy(h.from),
        b = h.to != null ? xy(h.to) : null,
        end = b || { x: a.x > 4 ? -2 : 10, y: a.y - 1 },
        L = Math.hypot(end.x - a.x, end.y - a.y),
        run = cl(500 + L * 90, 600, 1050),
        T1 = 420 + run,
        kn = b && S.board[h.to],
        face = end.x >= a.x ? -1 : 1;
      X.add({
        delay, dur: T1 + 1150, solid: b ? T1 + 700 : 0, hide: b ? [h.to] : null,
        cues: [cue(0, "recharge"), cue(420, "gallop"), cue(T1, "horse")],
        draw(t) {
          night(t, 0.5 * hump(t, 0, 260, T1 + 500, T1 + 1100), "#160804");
          // the fallen knight burns up
          const up = hump(t, 0, 160, 480, 800);
          glow(a.x, a.y, 1.2, "#ff8a2a", up);
          for (let i = 0; i < 5; i++) flame(a.x - 0.32 + i * 0.16, a.y + 0.4, 0.75 * up * (0.7 + 0.5 * rn(i)), t + i * 80, up);
          if (kn && t < T1 + 700) piece(kn.t, kn.c, b.x, b.y - 0.16 * Math.sin(at(t, T1, T1 + 260) * Math.PI));
          const at3 = (v) => ({ x: mix(a.x, end.x, v), y: mix(a.y, end.y, v) - Math.abs(Math.sin(v * Math.PI * Math.max(2, Math.round(L / 1.6)))) * 0.42 - Math.sin(v * Math.PI) * 0.2 });
          const v = at(t, 420, T1);
          // hoofprints glow and fade
          for (let i = 1; i < L * 2; i++) {
            const q = i / (L * 2);
            if (v > q) glow(mix(a.x, end.x, q) + (i % 2 ? 0.12 : -0.12), mix(a.y, end.y, q) + 0.36, 0.17, "#ff8a2a", 1 - at(t, 420 + q * run, 420 + q * run + 700));
          }
          if (t > 260 && v < 1) {
            const p = at3(v),
              al = at(t, 260, 440) * (1 - at(v, 0.9, 1));
            for (let i = 1; i < 9; i++) {
              const p2 = at3(Math.max(0, v - i * 0.028));
              glow(p2.x - 0, p2.y - 0.1, 0.55 - i * 0.03, i % 2 ? "#ff7a1a" : "#ffb24a", al * (0.55 - i * 0.05));
            }
            glow(p.x, p.y, 1.3, "#ff8a2a", al * 0.7);
            const p1 = at3(Math.min(1, v + 0.02));
            fig("horse", p.x, p.y + 0.6, 1.5, { a: al, face, rot: cl((p1.y - p.y) * 2.2, -0.35, 0.35) * -face });
            sparks(p.x, p.y + 0.5, (t * 1.3) % 420, { n: 8, d: 0.7, up: 0.2, fall: 0.5, life: 420, size: 0.04, cols: ["#ffe08a", "#ff8a2a"], seed: Math.floor((t * 1.3) / 420) });
          }
          if (b && t > T1 - 60) {
            const w = t - T1;
            alpha(1 - at(w, 0, 300), () => star(b.x, b.y, 1.7 * eo(at(w, -60, 90)), "#fff3cf", 1, 0.2, 0.1));
            piece("n", kn ? kn.c : h.c, b.x, b.y - 0.16 * Math.sin(at(t, T1, T1 + 260) * Math.PI), { tint: "#ff9a35", a: 0.85 * (1 - at(w, 60, 700)) });
            glow(b.x, b.y, 1.3, "#ff8a2a", 0.9 * (1 - at(w, 100, 1000)));
            ring(b.x, b.y, wave(0.3, 1.9, w, 0, 520), 0.08, "#ffb24a", 1 - at(w, 60, 520));
            sparks(b.x, b.y, w, { n: 26, d: 1.6, up: 0.6, fall: 1.2, life: 900, size: 0.045, cols: ["#fff2b3", "#ffc24a", "#ff7a1a"], long: true });
            const s = back(at(w, 60, 380));
            fig("shoe", b.x, b.y - 0.95 + 0.12 * Math.sin(w / 160), 0.72 * Math.max(0, s), { mid: true, a: 1 - at(w, 780, 1100), sx: Math.cos((1 - at(w, 60, 480)) * 6) });
          }
        },
      });
    },
    // Valerie's Sacrifice: over the kingdom at night the princess rides once more, from the fallen knight to the last one
    valerie(h, delay) {
      const a = xy(h.from),
        b = h.to != null ? xy(h.to) : null,
        end = b || { x: a.x > 4 ? -2 : 10, y: a.y - 2 },
        D = 3300,
        T0 = 1150,
        T1 = 2150,
        kn = b && S.board[h.to],
        face = end.x >= a.x ? -1 : 1,
        on = b ? [h.from, h.to] : [h.from],
        ghost = S.board[h.from];
      X.add({
        big: true, delay, dur: D, solid: D - 420, hide: on,
        cues: [cue(0, "ascend"), cue(T0, "gallop"), cue(T1, "horse"), cue(T1 + 200, "chime")],
        draw(t) {
          land("celestial", t, D, { x: a.x, y: a.y, on, col: "#ffc9dc", plate: "#b9bfe8f0", shade: "#070a24", veil: "#05081e2a" }, () => {
            const k = hump(t, 200, 520, 1300, 1800);
            shaft(a.x, a.y + 0.5, 1.2, a.y + 0.7, "#ffc9dc", k);
            glow(a.x, a.y, 1.5, "#ffc9dc", 0.7 * k);
            if (ghost) piece(ghost.t, ghost.c, a.x, a.y, { a: at(t, D - 1000, D - 600) });
            // she stands where the knight fell
            const st = hump(t, 420, 800, T0 - 120, T0 + 120),
              vy = Math.min(a.y + 0.42, 7.6);
            alpha(st, () => glow(a.x, vy - 1.2, 1.7, "#fff0f6", 0.6));
            fig("valerie", a.x, vy, 2.7, { a: st });
            // roses fall over the kingdom
            for (let i = 0; i < 30; i++) {
              const u = (t / (2300 + 1300 * rn(i, 2)) + rn(i)) % 1;
              petal(rn(i, 1) * 8 + Math.sin(u * 5 + i) * 0.35, u * 8.4 - 0.2, 0.08 + 0.06 * rn(i, 4), ["#ff6f96", "#ffc4d8", "#d63a76"][i % 3], u * 8 + i);
            }
            if (kn) piece(kn.t, kn.c, b.x, b.y - 0.2 * Math.sin(at(t, T1, T1 + 300) * Math.PI));
            const v = io(at(t, T0, T1)) * 0.6 + at(t, T0, T1) * 0.4,
              hop = Math.max(2, Math.round(Math.hypot(end.x - a.x, end.y - a.y) / 2)),
              P = (u) => ({ x: mix(a.x, end.x, u), y: mix(a.y, end.y, u) - Math.sin(u * Math.PI) * 0.8 - Math.abs(Math.sin(u * Math.PI * hop)) * 0.25 }),
              al = at(t, T0 - 80, T0 + 160) * (1 - at(t, T1 - 90, T1 + 30));
            for (let i = 0; i < 26; i++) {
              const q = i / 26,
                p = P(q),
                w = at(t, T0 + q * (T1 - T0), T0 + q * (T1 - T0) + 900);
              if (w > 0 && w < 1) star(p.x + (rn(i) - 0.5) * 0.6, p.y + (rn(i, 2) - 0.5) * 0.5 + w * 0.3, 0.13, i % 2 ? "#ffe9a0" : "#ffc9dc", 1 - w, i);
            }
            if (al > 0) {
              const p = P(v);
              glow(p.x, p.y, 2, "#ffd6e6", al * 0.55);
              fig("rider", p.x, p.y + 1, 2.7, { a: al, face, rot: Math.sin(v * Math.PI * hop * 2) * 0.08 });
            }
            if (b && t > T1 - 40) {
              const w = t - T1;
              alpha(1 - at(w, 0, 360), () => star(b.x, b.y, 2.4 * eo(at(w, -40, 110)), "#fff", 1, 0.2, 0.09));
              piece("n", kn ? kn.c : h.c, b.x, b.y - 0.2 * Math.sin(at(t, T1, T1 + 300) * Math.PI), { tint: "#ffc24a", a: 0.8 * (1 - at(w, 60, 700)) });
              ring(b.x, b.y, wave(0.3, 2.2, w, 0, 600), 0.09, "#ffd65a", 1 - at(w, 60, 600));
              ring(b.x, b.y, wave(0.3, 1.7, w, 120, 700), 0.06, "#ff8fb8", 1 - at(w, 180, 700));
              sparks(b.x, b.y, w, { n: 26, d: 1.9, up: 0.5, fall: 0.8, life: 900, size: 0.13, cols: ["#ffd65a", "#ff8fb8", "#fff"], shape: (x, y, r, c, q) => star(x, y, r, c, 1, q) });
              const s = back(at(w, 60, 380));
              fig("shoe", b.x, b.y - 0.98, 0.72 * Math.max(0, s), { mid: true, a: 1 - at(t, D - 700, D - 430), sx: Math.cos((1 - at(w, 60, 480)) * 6) });
            }
            title(t, D, "Valerie's Sacrifice", "#ffc9dc", [a.y, end.y]);
          });
        },
      });
    },
    // the knight is back in its stable: a new shoe, still glowing
    recharge(f, delay) {
      const b = xy(f.to);
      X.add({
        delay, dur: 1350,
        cues: [cue(300, "horse"), cue(420, "recharge")],
        draw(t) {
          const u = ei(at(t, 0, 340)),
            k = 1 - at(t, 900, 1300);
          glow(b.x, b.y, 1.2, "#ff8a2a", at(t, 280, 360) * k * 0.9);
          fig("shoe", b.x, mix(b.y - 2.1, b.y - 0.62, u) + 0.14 * Math.sin(at(t, 340, 560) * Math.PI) * -1, 0.75, { mid: true, a: at(t, 0, 120) * k });
          alpha(1 - at(t, 340, 560), () => t > 340 && star(b.x, b.y - 0.6, 1.2 * eo(at(t, 340, 440)), "#fff3cf", 1, 0.2, 0.1));
          ring(b.x, b.y, wave(0.3, 1.5, t, 340, 820), 0.07, "#ffb24a", t > 340 ? 1 - at(t, 400, 820) : 0);
          sparks(b.x, b.y - 0.5, t - 340, { n: 24, d: 1.5, up: 0.4, fall: 1.4, life: 850, size: 0.045, cols: ["#fff2b3", "#ffc24a", "#ff7a1a"], long: true });
        },
      });
    },
    // a bishop's first capture arms the Martyr: a halo comes down to him and three candles are lit
    armed(e, delay) {
      const b = xy(e.sq);
      X.add({
        delay, dur: 1650,
        cues: [cue(0, "martyr"), cue(620, "chime")],
        draw(t) {
          const al = hump(t, 0, 260, 1150, 1650);
          shaft(b.x, b.y + 0.5, 0.8, Math.max(2.4, Math.min(4, b.y + 1.4)), "#ffcf4a", al * 0.85);
          for (let i = 0; i < 5; i++) {
            const x = b.x - 0.5 + i * 0.25;
            candle(x, b.y + 0.5 + (i % 2 ? 0.05 : 0), 0.2, t, at(t, 180 + i * 90, 330 + i * 90), al);
          }
          halo(b.x, mix(b.y - 2, b.y - 0.6, eo(at(t, 80, 620))), 0.3, al);
          ring(b.x, b.y, wave(0.3, 1.4, t, 620, 1100), 0.06, "#f0b429", t > 620 ? 1 - at(t, 660, 1100) : 0);
          sparks(b.x, b.y - 0.5, t - 620, { n: 16, d: 1, up: 0.4, life: 800, size: 0.1, cols: ["#ffd65a", "#fff3b8"], shape: (x, y, r, c, w) => star(x, y, r, c, 1, w) });
        },
      });
    },
    // he moved on without a capture: the halo goes dark and the flame is only smoke
    disarmed(e, delay) {
      const b = xy(e.sq);
      X.add({
        delay, dur: 950,
        cues: [cue(0, "card")],
        draw(t) {
          const u = at(t, 0, 520);
          halo(b.x, b.y - 0.6 + 0.12 * ei(u), 0.3, 1 - u);
          ring(b.x, b.y - 0.6 + 0.5 * ei(at(t, 200, 900)), 0.3, 0.045, "#8d8577", hump(t, 160, 420, 600, 900), 0.1);
          smoke(b.x, b.y - 0.65, t - 300, "#a9a096", 0.4, 640);
        },
      });
    },
    // Ghost Escort: the king becomes mist, drifts over the board by the light of a lantern and takes shape again
    ghost(f) {
      const a = xy(f.from),
        b = xy(f.to),
        D = 1650,
        P = (u) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u) - Math.sin(u * Math.PI) * 0.55 });
      X.add({
        dur: D, solid: 1330, hide: [f.to],
        cues: [cue(0, "ghost")],
        draw(t) {
          night(t, 0.5 * hump(t, 0, 260, 1050, D), "#0a1230");
          for (let i = 0; i < 9; i++) glow(((i * 1.13 + t / 1500 + rn(i)) % 9) - 0.5, rn(i, 2) * 8, 1.1, "#7f95d8", 0.22 * hump(t, 100, 400, 1000, D), false);
          const u = io(at(t, 260, 1050)),
            p = P(u),
            g = G(),
            mist = hump(t, 60, 320, 980, 1320);
          for (let i = 1; i < 14; i++) {
            const q = P(Math.max(0, u - i * 0.035));
            glow(q.x + Math.sin(t / 130 + i) * 0.12, q.y + 0.1 + i * 0.015, 0.42 - i * 0.015, "#b9caff", mist * (0.5 - i * 0.032), false);
          }
          // the king in strips that wave like cloth in water
          if (t < 1330) {
            const n = 14;
            for (let i = 0; i < n; i++) {
              const y0 = -0.62 + (i / n) * 1.24,
                dx = Math.sin(t / 95 + i * 0.7) * 0.16 * mist * (0.3 + i / n);
              g.save();
              g.beginPath();
              g.rect(p.x - 1.2, p.y + y0, 2.4, 1.24 / n + 0.004);
              g.clip();
              piece("k", f.c, p.x + dx, p.y, { a: 1 - 0.55 * mist });
              piece("k", f.c, p.x + dx, p.y, { a: 0.5 * mist, tint: "#cfdcff" });
              g.restore();
            }
          }
          glow(p.x, p.y, 1.1, "#9db4ff", mist * 0.55);
          for (let i = 0; i < 3; i++) {
            const w = t / 260 + (i / 3) * PI2;
            glow(p.x + Math.cos(w) * 0.75, p.y + Math.sin(w) * 0.32, 0.14, "#e8eeff", mist);
          }
          ring(b.x, b.y, wave(0.2, 1.3, t, 1020, D), 0.05, "#c8d6ff", t > 1020 ? 1 - at(t, 1080, D) : 0);
        },
      });
    },
    // the third deity answers the king: a throne among the stars, and the deity rises before it
    ascend(f) {
      const D = 3000,
        F1 = { assassin: "assassin", horse: "smith", martyr: "martyr", escort: "escort", cupid: "cupid", joker: "jester" }[f.d],
        k = kingSq(S.board, f.c),
        a = xy(k < 0 ? 28 : k),
        col = COL[f.d];
      X.add({
        big: true, dur: D, solid: D - 420,
        cues: [cue(0, "ascend"), cue(1250, "horse")],
        draw(t) {
          shake(t, 1280, 0.08, 360);
          land("ascended", t, D, { x: a.x, y: a.y, on: [], col: "#ffd65a", shade: "#0a0418", veil: "#0a041830" }, () => {
            const s = hump(t, 300, 700, D - 700, D - 380),
              g = G();
            g.save();
            g.translate(4, 3.6);
            g.rotate(t / 2600);
            for (let i = 0; i < 16; i++) {
              g.rotate(PI2 / 16);
              alpha(s * 0.32, () => poly([[0, 0], [-0.5, -8], [0.5, -8]], i % 2 ? "#ffe9a0" : col));
            }
            g.restore();
            for (const [r, w, d] of [[2.5, 0.06, 1], [2.9, 0.03, -1]]) {
              ring(4, 3.6, r * eo(at(t, 300, 900)), w, "#ffd65a", s);
              for (let i = 0; i < 12; i++) {
                const q = (i / 12) * PI2 + (d * t) / 1400;
                star(4 + Math.cos(q) * r, 3.6 + Math.sin(q) * r, i % 3 ? 0.09 : 0.2, i % 3 ? "#fff3b8" : col, s);
              }
            }
            glow(4, 3.8, 3.2, col, s * 0.6);
            const u = back(at(t, 420, 1000)),
              h = f.d === "cupid" ? 4 : 5;
            fig(F1, 4, mix(9.4, 6.35, u) + Math.sin(t / 300) * 0.05, h, { a: at(t, 420, 700) * (1 - at(t, D - 600, D - 380)) });
            alpha(1 - at(t, 1250, 1600), () => t > 1250 && star(4, 3.6, 5 * eo(at(t, 1250, 1400)), "#fff", 1, 0, 0.07));
            sparks(4, 3.8, t - 1250, { n: 44, d: 4.4, fall: 0.6, life: 1300, size: 0.13, cols: ["#ffd65a", col, "#fff"], shape: (x, y, r, c, q) => star(x, y, r, c, 1, q) });
            title(t, D, DEI[f.d].n, col, [3], f.re ? "RECHARGED" : "THE THIRD DEITY");
          });
        },
      });
      return D;
    },
  };
  // reduced motion: the squares light up and the name is shown, nothing moves
  function still(sqs, col, name, D = 1500) {
    X.add({
      dur: D,
      draw(t) {
        const a = hump(t, 0, 200, D - 300, D);
        for (const i of sqs) {
          const c = xy(i);
          glow(c.x, c.y, 0.8, col, a * 0.8, false);
          ring(c.x, c.y, 0.46, 0.05, col, a);
        }
        if (!name) return;
        const y = sqs.length && xy(sqs[0]).y < 4 ? 7.2 : 0.8;
        alpha(a, () => {
          G().fillStyle = "#0a050cd8";
          G().fillRect(0, y - 0.5, 8, 1);
          words(name, 4, y, 0.56, { max: 7 });
        });
      },
    });
  }
  return { MOVES: { moveScene, castleScene, checkScene, mateScene, endScene, still, COL }, SCN };
})();
