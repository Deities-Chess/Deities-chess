// Deities Chess · The scenes: moves, captures, check, the end of a game and the deities' abilities
// Each scene is a picture of the time t (in milliseconds) on the stage of js/fx-stage.js; js/animations.js picks the
// scene for a move. A scene never changes the game: the board already shows the position after the move.
//   MOVES  the ordinary moves, one way of moving and one way of striking for every kind of piece
//   SCN    the abilities and the special moments. An ability opens the board onto the landscape of its deity
// With reduced motion none of this plays: still() shows what happened as one calm picture.
const { MOVES, SCN, PROPS } = (() => {
  // look(p): a piece as the board shows it, the Minstrel and the shadows too (js/rules.js)
  const X = FXS,
    { cl, at, eo, ei, io, back, hump, mix, rn, PI2, xy, piece, fig, glow, shaft, alpha, move, disc, ring, poly, art, star, crescent, sparks, dust, shards, CUT, words, title, land, shake, round, freeze, lean, flash, rays, gather, blast, split } = X;
  const G = () => X.G;
  const cue = (ms, k) => [ms, () => sfx(k)];
  // the light that follows a piece: gold for White, violet for Black
  const LIGHT = { w: ["#ffd65a", "#fff3b8", "#f0a92c"], b: ["#a97bff", "#e2d2ff", "#6a3fd0"] };
  const CHIP = { w: ["#fffaf2", "#e9d9bb", "#c9b48a"], b: ["#2a1a17", "#5a4038", "#8a6f5c"] };
  const COL = { assassin: "#ff3350", horse: "#ff9a35", martyr: "#f0b429", escort: "#6f95ff", cupid: "#ff5f9c", joker: "#b277ff", minstrel: "#3fd0c9", reficul: "#b79bff" };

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

  /* ---------- the weapons ---------- */
  // each lies with its point (or its striking end) at (0, 0) and its handle upwards, in the manner of the deity landscapes
  const DAGGER = [
    ["#ff3350", "M-10-131L-7.5-26 0 2 7.5-26 10-131z", 7],
    ["#0a060e", "M-10-131L-7.5-26 0 2 7.5-26 10-131z", 3.4],
    ["#5c4e62", "M-10-131L-7.5-26 0 2 7.5-26 10-131z"],
    ["#e9dfe8", "M-10-131L-7.5-26 0 2V-131z"],
    ["#ffffff", "M-10-131L-7.5-26 0 2-4.6-28-6-131z"],
    ["#1c1220", "M5-131L4.2-27 0 2 7.5-26 10-131z"],
    ["#0a060e", "M-1.5-34V-128H1.5V-34L0-26z"],
    ["#ff5c54", "M0-40V-124", 0.9],
    ["#0a060e", "M-34-135C-26-143-12-140 0-144 12-140 26-143 34-135 31-124 13-131 0-129-13-131-31-124-34-135z"],
    ["#c0192d", "M-31-135C-23-140-12-137 0-141 12-137 23-140 31-135 23-137 12-135 0-138-12-135-23-137-31-135z"],
    ["#0a060e", "M-5.4-142L-4.2-184H4.2L5.4-142z"],
    ["#c0192d", "M-5-149L5-153M-5-158L5-162M-4.6-167L4.6-171M-4.4-176L4.4-180", 1.7],
    ["#0a060e", "M-8.4-191a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0-16.8 0z"],
    ["#ff3350", "M-4-191a4 4 0 1 0 8 0a4 4 0 1 0-8 0z"],
    ["#ffb0a8", "M-7-195A8 8 0 0 1 2-198.6", 1.2],
  ];
  const SWORD2 = [
    ["#fff3b8", "M-6-46L-4.6-8 0 1 4.6-8 6-46z", 3.4],
    ["#6b4a14", "M-6-46L-4.6-8 0 1 4.6-8 6-46z", 1.3],
    ["#cfd8e8", "M-6-46L-4.6-8 0 1 4.6-8 6-46z"],
    ["#ffffff", "M-6-46L-4.6-8 0 1V-46z"],
    ["#93a3bd", "M3.6-46L3-9 0 1 4.6-8 6-46z"],
    ["#f0b429", "M-1.1-46h2.2l-.5 26-.6 3-.6-3z"], ["#fff6cf", "M-.3-44v22", 0.4],
    ["#4a2f08", "M-17-52C-12-49-6-51 0-54 6-51 12-49 17-52 17-46 9-43 0-45-9-43-17-46-17-52z", 1.6],
    ["#f0b429", "M-17-52C-12-49-6-51 0-54 6-51 12-49 17-52 17-46 9-43 0-45-9-43-17-46-17-52z"],
    ["#fff0a8", "M-16-51C-11-48.6-6-50 0-52.6 6-50 11-48.6 16-51 11-47.6 5-49 0-50.6-5-49-11-47.6-16-51z"],
    ["#4a2f08", "M-2-53h4v-12h-4z", 1.4], ["#8a1c30", "M-2-53h4v-12h-4z"], ["#ffd65a", "M-2-55.4l4-1.6M-2-58.6l4-1.6M-2-61.8l4-1.6", 0.7],
    ["#4a2f08", "M0-72.4a4 4 0 1 0 .01 0z", 1.4], ["#ffd65a", "M0-72.4a4 4 0 1 0 .01 0z"], ["#e23350", "M0-70.6a2.1 2.1 0 1 0 .01 0z"],
    ["#e23350", "M0-50.6a2 2 0 1 0 .01 0z"],
  ];
  // the smith's hammer: the head is at (0, 0) and strikes to the right (+x), the handle hangs down
  const MAUL = [
    ["#160a0a", "M-3-6h6l1.6 58h-9.2z", 3], ["#7a4a28", "M-3-6h6l1.6 58h-9.2z"], ["#b8804c", "M-3-6h2.4L-1.6 52h-3z"],
    ["#3a1d10", "M-3.6 34L4 31M-3.8 39L4.2 36M-4 44L4.4 41M-4.2 49L4.6 46", 1.6], ["#e0a83a", "M-3.6 6h7.2v3h-7.2zM-4.6 50h9.2v3.4h-9.2z"],
    ["#160a0a", "M-19-15l3-3H13l6 4V8l-6 4H-16l-3-3z", 3.4], ["#565c69", "M-19-15l3-3H13l6 4V8l-6 4H-16l-3-3z"],
    ["#a9b2c0", "M-19-15l3-3H13l6 4H-14z"], ["#343944", "M-19 6H19V8l-6 4H-16l-3-3z"],
    ["#7a8290", "M13-18l6 4V8l-6 4z"], ["#e8edf5", "M13-18l6 4-6 0z"],
    ["#c98a1a", "M-6-18.6H6V12.6H-6z"], ["#ffd65a", "M-6-18.6H6v3.4H-6z"], ["#8a5a0e", "M-6 8.6H6v4H-6z"],
    ["#5a3405", "M-3.4 3C-5.4-4-3.6-9.6 0-9.6S5.4-4 3.4 3", 2.4], ["#fff0b0", "M-3.4 3C-5.4-4-3.6-9.6 0-9.6S5.4-4 3.4 3", 1.1],
  ];
  const HALBERD = [
    ["#0a1024", "M-4 0V-332L-34-300-36-316-4-326V-330L0-396 5-332C26-354 48-340 52-308 46-280 26-270 4-286V0z", 7],
    ["#4a2a30", "M-4 0V-330H4V0z"], ["#a8745a", "M-4 0V-330H0V0z"], ["#e6c257", "M-7-286H7v6H-7zM-7-274H7v5H-7zM-6-160H6v5H-6zM-6-60H6v5H-6z"],
    ["#eaf1ff", "M-6-330L0-396 6-330z"], ["#8d9fcc", "M0-330V-396L6-330z"],
    ["#eaf1ff", "M4-326C26-352 46-338 50-308 46-282 26-272 4-288z"], ["#8d9fcc", "M50-308C46-282 26-272 4-288 24-288 40-296 50-308z"],
    ["#ffffff", "M10-328C28-346 43-334 48-310", 2], ["#b8c6e8", "M-4-322L-35-312-4-298z"],
    ["#2f5bd0", "M4-268L30-256 6-244z"], ["#c0192d", "M-5-268L-22-250-5-240z"],
  ];
  // the bow without an archer: grip at (0, 0), it shoots to the right. pull: 0 at rest .. 1 drawn
  const bowArt = (pull, a, hum = 0) => {
    const g = G(),
      tx = -0.62 - 0.3 * pull,
      ty = 2.05 - 0.2 * pull,
      nk = tx - 1.05 * pull + hum;
    alpha(a, () => {
      g.lineCap = "round";
      g.lineJoin = "round";
      for (const [c, w] of [["#5a2a10", 0.03], ["#fff6fb", 0.018]]) {
        g.strokeStyle = c;
        g.lineWidth = w * 1.6;
        g.beginPath();
        g.moveTo(tx, -ty);
        g.lineTo(nk, 0);
        g.lineTo(tx, ty);
        g.stroke();
      }
      const limb = (e, off) => {
        g.beginPath();
        g.moveTo(off, 0);
        g.bezierCurveTo(0.42 + off, e * 0.6, 0.12 + off, e * 1.35, tx + 0.12 + off * 0.5, e * (ty - 0.12));
        g.quadraticCurveTo(tx - 0.02, e * (ty + 0.1), tx + 0.2, e * (ty + 0.2));
        g.stroke();
      };
      for (const [c, w, o] of [["#5a2a10", 0.24, 0], ["#e09a1e", 0.17, 0], ["#ffd65a", 0.09, 0.02], ["#fff6cf", 0.03, 0.045]])
        for (const e of [-1, 1]) {
          g.strokeStyle = c;
          g.lineWidth = w;
          limb(e, o);
        }
      // roses climb along it
      for (const e of [-1, 1])
        for (const [q, r] of [[0.55, 0.13], [0.95, 0.1], [1.35, 0.12], [1.7, 0.08]]) {
          const x = 0.24 - Math.pow(q - 0.75, 2) * 0.55 - 0.1 * pull * q;
          art(x - 0.02, e * q, r / 6, [["#3d7a3a", "M-9 2Q-6-4 0 0-5 5-9 2zM9 2Q6-4 0 0 5 5 9 2z"], ["#8a1840", "M0-6a6 6 0 1 0 .01 0z"], ["#ff5f9c", "M0-4.8a4.8 4.8 0 1 0 .01 0z"], ["#ffc4d8", "M-3 0a3 3 0 1 1 4 3", 1.3]]);
        }
      for (const [c, w] of [["#5a2a10", 0.32], ["#c2325f", 0.24]]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(0.02, -0.24);
        g.quadraticCurveTo(0.1, 0, 0.02, 0.24);
        g.stroke();
      }
      heart(0.08, 0.02, 0.13, "#ffd65a", -Math.PI / 2);
    });
    return nk;
  };
  // Cupid's arrow: its point at (0, 0), it flies to the right
  const arrowArt = (k = 1, a = 1) => {
    art(0, 0, 0.05 * k, [["#5a2a10", "M-52 0H-6", 3], ["#ffcf4a", "M-52 0H-6", 1.7], ["#fff6cf", "M-50-.5H-8", 0.5], ["#8a1840", "M-54 0l-8-6h11l6 6-6 6h-11z", 1.6], ["#ff8fb8", "M-54 0l-8-6h11l6 6z"], ["#ffd1e2", "M-54 0l-8 6h11l6-6z"]], { a });
    heart(-0.2 * k, 0, 0.27 * k, "#ff2f70", -Math.PI / 2, a);
  };
  // the same thing a few moments ago, fainter and fainter: what a fast blow leaves in the eye
  const smear = (t, n, dt, a, fn) => {
    for (let i = n; i > 0; i--) alpha(a * (1 - i / (n + 1)), () => fn(t - i * dt));
  };
  const boom = (at0, k, x = 0, y = 1) => [at0, () => (sfx("boom"), X.jolt(k, x, y))];
  // the single picture of the blow itself: black, with nothing left but the light of it
  const strikeFrame = (T, hit, H, x, y, col, inner, bg = "#050205") => {
    if (T < hit || T >= hit + H) return;
    alpha(0.94, () => {
      G().fillStyle = bg;
      G().fillRect(-0.1, -0.1, 8.2, 8.2);
    });
    rays(x, y, 0.7, 9, 26, col, 0.9, 3, 0.055);
    rays(x, y, 1.1, 9, 16, "#fff", 1, 8, 0.03);
    glow(x, y, 2.6, col, 1);
    inner();
  };
  // slabs of the ground are thrown up
  const rubble = (x, y, t, cols, o = {}) =>
    sparks(x, y, t, { n: 22, d: 2.9, up: 1.1, fall: 3, life: 1050, size: 0.2, cols, seed: 21, shape: (px, py, r, c, q, i) => art(px, py, r / 6, [["#0a0608", "M-6-3L1-6 7-1 4 5-5 4z", 1.6], [c, "M-6-3L1-6 7-1 4 5-5 4z"], ["#ffffff3a", "M-6-3L1-6 7-1 1-2z"]], { rot: q * 1.6 }), ...o });
  // the ground breaks open from (x, y) to the edges
  const rift = (b, t, hit, end, cols, n = 11, r = 6, w = 0.06) => {
    for (let i = 0; i < n; i++) {
      const q = ((i + 0.6 * rn(i, 61)) / n) * PI2,
        L = r * (0.45 + 0.55 * rn(i, 62)),
        e = { x: b.x + Math.cos(q) * L, y: b.y + Math.sin(q) * L };
      crack(b, e, eo(at(t, hit, hit + 200 + 60 * rn(i, 63))), w * (0.6 + 0.6 * rn(i, 64)) * (1 - at(t, end - 500, end)), cols, i + 70, 0.55);
    }
  };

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
    piece(look(p), p.c, x, y - z * 0.62, { k: 1 + z * 0.3, rot: lean });
    return { x, y: y - z * 0.62 };
  }
  // the moment after the landing: the piece settles, and the ground answers
  function settleOn(p, b, t) {
    const u = at(t, 0, p.t === "n" || p.t === "r" ? 190 : 130),
      sq = Math.sin(u * Math.PI) * (p.t === "n" ? 0.13 : p.t === "r" ? 0.08 : 0.05);
    alpha(0.32, () => disc(b.x, b.y + 0.36, 0.3, "#000", 0.09));
    piece(look(p), p.c, b.x, b.y + sq * 0.4, { sx: 1 + sq, sy: 1 - sq });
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
      shards(look(v), v.c, c.x, c.y, t, CUT.half(w), { d: 0.35, vx: Math.cos(w) * 0.35, vy: Math.sin(w) * 0.2, spin: 2 });
    },
    n(v, c, w, t) {
      // crushed under the hooves
      const u = at(t, 0, 90);
      if (t < 90) piece(look(v), v.c, c.x, c.y + 0.3 * u, { sx: 1 + 0.6 * u, sy: 1 - 0.75 * u });
      else shards(look(v), v.c, c.x, c.y + 0.12, t - 90, CUT.burst(3, 8), { d: 1, fall: 0.35 });
      dust(c.x, c.y, t - 40, { r: 1.05, n: 14, life: 620 });
      ring(c.x, c.y + 0.28, wave(0.2, 1.15, t, 40, 460), 0.07, "#ffe9c0", 1 - at(t, 80, 460), wave(0.08, 0.5, t, 40, 460));
    },
    b(v, c, w, t) {
      // a blade of light along the diagonal
      const a = w + Math.PI / 2;
      beam({ x: c.x - Math.cos(a) * 1.15, y: c.y - Math.sin(a) * 1.15 }, { x: c.x + Math.cos(a) * 1.15, y: c.y + Math.sin(a) * 1.15 }, eo(at(t, 80, 320)), eo(at(t, -50, 110)), 0.06, "#ffd65a", "#fffbe6", 1 - at(t, 200, 340));
      shards(look(v), v.c, c.x, c.y, t - 30, CUT.half(a), { d: 0.5, spin: 1.2, fall: 0.1, hot: "#ffe9a0", life: 700 });
      sparks(c.x, c.y, t - 60, { n: 14, d: 0.7, up: 0.8, life: 700, size: 0.06, cols: ["#fff3b8", "#ffd65a"], seed: 2 });
    },
    r(v, c, w, t) {
      // rammed: it breaks like a wall and flies on in the same direction
      shards(look(v), v.c, c.x, c.y, t, CUT.burst(5, 9), { d: 0.55, vx: Math.cos(w) * 1.1, vy: Math.sin(w) * 1.1, fall: 0.25, life: 680 });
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
      shards(look(v), v.c, c.x, c.y, t - 20, CUT.three(w + 1.1), { d: 0.65, spin: 2.2, vx: Math.cos(w) * 0.3, vy: Math.sin(w) * 0.3 });
      sparks(c.x, c.y, t - 20, { n: 18, d: 1.3, life: 720, size: 0.09, fall: 0.3, cols: ["#ffd65a", "#fff3b8", "#ff9fc0"], shape: (x, y, r, k, a) => petal(x, y, r, k, a), seed: 7 });
    },
    k(v, c, w, t) {
      // the king's own sword, from above
      const u = ei(at(t, -140, 0));
      art(c.x, c.y - 1.5 * (1 - u) + 0.35, 0.026, SWORD, { a: at(t, -160, -90) * (1 - at(t, 110, 240)) });
      if (t > 0) glow(c.x, c.y, 0.9, "#ffe08a", 0.8 * (1 - at(t, 0, 260)));
      shards(look(v), v.c, c.x, c.y, t, CUT.half(Math.PI / 2), { d: 0.5, spin: 1.6, fall: 0.25 });
    },
  };
  const worth = { p: 0, n: 1, b: 1, r: 2, q: 3, k: 3 };
  // the whole of an ordinary move. returns when it lands (ms), so that whatever follows can wait for it
  function moveScene(f) {
    const cap = f.martyr, // an armed bishop takes the attacker along: he is gone from the board, but he still arrives
      gone = (f.faded || []).find((x) => x.sq === f.to), // a shadow that fades where it arrives
      now = cap || S.board[f.to] || (gone && { ...gone, sh: 1 });
    if (!now) return 0;
    const L = S.log[S.log.length - 1],
      promo = !cap && L && L.mv && L.mv.p ? now.t : "",
      p = promo ? { t: "p", c: now.c, mi: L.mi } : { t: now.t, c: now.c, mi: now.mi, sh: now.sh },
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
      after = V.length ? 760 : 460,
      H = V.length ? 45 + 20 * big : 0, // the blow stands still for a moment, the longer the more the victim was worth
      kx = p.t === "n" || p.t === "k" ? 0 : Math.cos(w),
      ky = p.t === "n" || p.t === "k" ? 1 : Math.sin(w);
    const hide = [f.to];
    V.forEach((v) => v.sq !== f.to && !S.board[v.sq] && hide.push(v.sq));
    // with an armed bishop he strikes, and the scene of the Martyr takes over from there
    X.add({
      dur: ms + H + after,
      solid: ms + H + (promo ? 0 : 190),
      hide,
      cues: [cue(V.length || cap ? Math.max(0, hit - 10) : Math.max(0, ms - 60), V.length || cap ? "capture" : p.t === "r" || p.t === "n" ? "step" : "move"), ...(V.length ? [[hit, () => ((big > 1 || p.t === "r" || p.t === "n") && sfx("thud"), X.jolt(0.045 + 0.03 * big, kx, ky))]] : [])],
      draw(T) {
        const t = H ? freeze(T, hit, H) : T;
        if (big > 1) shake(t, hit, 0.03 * big);
        for (const v of V) {
          const c = xy(v.sq);
          if (t < hit) piece(look(v), v.c, c.x, c.y);
          else if (T < hit + H) {
            // the moment of the blow: a white shape before a burst of light
            glow(c.x, c.y, 0.9 + 0.25 * big, LIGHT[p.c][0], 1);
            rays(c.x, c.y, 0.45, 1.1 + 0.4 * big, 14, "#fff", 0.95, v.sq, 0.07);
            piece(look(v), v.c, c.x + kx * 0.12, c.y + ky * 0.08, { tint: "#ffffff", k: 1.12 });
          }
        }
        if (cap) {
          const m = f.victims.find((v) => v.sq === f.to);
          if (m) piece(look(m), m.c, b.x, b.y, { a: 1 - at(t, hit, ms) });
        }
        if (t < ms) travel(p, a, b, t / ms, lift);
        else if (t < ms + 190 && !promo) settleOn(p, b, t - ms);
        landing(p, b, t - ms);
        for (const v of V) {
          const c = xy(v.sq);
          if (t > hit - 160) {
            if (T >= hit + H && t >= hit) {
              star(c.x, c.y, (0.8 + 0.28 * big) * eo(at(t, hit, hit + 90)), "#fff6d8", 1 - at(t, hit + 40, hit + 210), 0.4, 0.1);
              STRIKE[p.t](v, c, w, t - hit);
              sparks(c.x, c.y, t - hit, { n: 12 + big * 6, d: 1.2 + big * 0.4, fall: 0.7, life: 560, size: 0.06, cols: CHIP[v.c] });
              sparks(c.x, c.y, t - hit, { n: 8 + big * 6, d: 1.3 + big * 0.4, life: 380, size: 0.035, cols: ["#fff", LIGHT[p.c][0], LIGHT[p.c][1]], long: true, seed: 5 });
              blast(c.x, c.y, wave(0.2, 0.9 + 0.55 * big, t, hit, hit + 300 + 70 * big), LIGHT[p.c][0], 0.85 * (1 - at(t, hit + 30, hit + 280 + 70 * big)));
            } else if (p.t === "k" || p.t === "q" || p.t === "b" || p.t === "p") {
              if (p.t === "k") STRIKE.k(v, c, w, t - hit);
            }
          }
        }
      },
    });
    if (promo) crownScene(f, promo, p.c, ms + H);
    return cap ? hit + 120 : ms + H;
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
      cues: [cue(0, "step"), cue(ms - 60, "gate"), [ms, () => X.jolt(0.06)]],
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
      cues: [cue(60, "check"), [300, () => X.jolt(0.05, 1, 0)]],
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
      cues: [cue(0, "mate"), boom(1180, 0.3), [1760, () => X.jolt(0.12)]],
      draw(T) {
        const t = T < 1180 ? T : Math.max(1180, T - 130 * (1 - at(T, 3000, 4000)));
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
          shards("k", lose, b.x, b.y, t - 1180, CUT.burst(11, 10), { d: 2, fall: 1.3, life: 1300, hot: "#fff0c0" });
          blast(b.x, b.y, wave(0.3, 7, t, 1180, 1850), cols[0], 1 - at(t, 1240, 1800));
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
        strikeFrame(T, 1180, 130, b.x, b.y, cols[0], () => piece("k", lose, b.x, b.y, { tint: "#fff", k: 1.2, rot: dir * 0.12 }));
        flash(T, 1310, "#fff6d8", 260, 0.8);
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
    // The Assassin: the rook sinks into its shadow and comes out as a blade. One throw, and the whole picture is cut in two
    assassin(f) {
      const a = xy(f.from),
        b = xy(f.to),
        th = f.through != null ? xy(f.through) : null,
        w = Math.atan2(b.y - a.y, b.x - a.x),
        dx = Math.cos(w),
        dy = Math.sin(w),
        D = 2400,
        H = 120,
        hit = 1150,
        go = 1040,
        V = f.victims || [],
        c0 = V.length ? xy(V[0].sq) : b,
        d0 = Math.hypot(c0.x - a.x, c0.y - a.y),
        thp = th && S.board[f.through],
        ang = w + 0.1,
        K = 0.0185;
      const on = [f.from, f.to, ...V.map((v) => v.sq)];
      if (thp) on.push(f.through);
      // where the point of the blade is, along the way from a
      const tip = (t) => (t < hit ? mix(-1, d0 + 0.5, at(t, go, hit)) : d0 + 0.5 + 13 * eo(at(t, hit, hit + 260)));
      // before that it hangs where it can be seen whole, and draws back a little
      const hx = cl(a.x, 2, 6) + dx * 1.85,
        hy = cl(a.y, 2, 6) + dy * 1.85,
        over = Math.max(0, (hx - a.x) * dx + (hy - a.y) * dy - d0 + 0.75);
      const pt = (t) => {
        const u = at(t, go - 12, go + 50),
          back0 = over + 0.75 * io(at(t, 800, go - 20)),
          p = tip(t);
        return { x: mix(hx - dx * back0, a.x + dx * p, u), y: mix(hy - dy * back0, a.y + dy * p, u) };
      };
      const blade = (t, o) => {
        const u = eo(at(t, 420, 820)),
          p = pt(t);
        art(p.x, p.y, K * mix(0.3, 1, back(at(t, 420, 760))), DAGGER, { rot: w - Math.PI / 2 - (1 - u) * 7, a: at(t, 420, 520), ...o });
      };
      X.add({
        big: true, delay: -X.head, dur: D + H, solid: D + H - 420, hide: on,
        cues: [cue(400, "draw"), cue(hit - 320, "slash"), boom(hit, 0.2, dx, dy)],
        draw(T) {
          const t = freeze(T, hit, H);
          land("assassin", t, D, { x: a.x, y: a.y, on, col: "#ff3350", plate: "#d39a94f0", shade: "#1a0206", veil: "#0a010444", zoom: lean(t, 700, hit, c0.x, c0.y, 0.12) }, () => {
            night(t, 0.55 * hump(t, 420, 900, hit, hit + 200), "#0a0106", { x: c0.x, y: c0.y, r: 1.4 });
            if (thp) {
              const near = 1 - cl(Math.abs(at(t, go, hit) - 0.5) * 2);
              piece(look(thp), thp.c, th.x + Math.sin(T / 9) * 0.07 * near, th.y, { a: 1 - 0.4 * near });
            }
            // the victim feels it coming
            const fear = Math.sin(t / 17) * 0.03 * at(t, 760, hit);
            for (const v of V) if (t < hit + 10) piece(look(v), v.c, xy(v.sq).x + fear, xy(v.sq).y);
            if (t < 620) {
              const u = at(t, 260, 600);
              piece("r", f.c, a.x, a.y + 0.3 * ei(u), { a: 1 - ei(u), sy: 1 - 0.6 * ei(u) });
              piece("r", f.c, a.x, a.y + 0.3 * ei(u), { a: hump(t, 200, 380, 420, 620), sy: 1 - 0.6 * ei(u), tint: "#0a0408" });
            }
            alpha(hump(t, 240, 420, 900, 1100), () => disc(a.x, a.y + 0.2, 0.62 * at(t, 240, 460), "#0a0206", 0.26));
            smoke(a.x, a.y, t - 380, "#1a0a14", 0.9, 700);
            sparks(a.x, a.y, t - 430, { n: 18, d: 1.4, up: 0.4, life: 600, size: 0.04, cols: ["#ff3350", "#ffb0a8"], long: true });
            const { x: px, y: py } = pt(t);
            gather(px - dx * 1.4, py - dy * 1.4, at(t, 640, go), "#ff5a64", 2.6, 22);
            if (t >= go && t < hit + 260) {
              beam({ x: a.x - dx * 2, y: a.y - dy * 2 }, { x: px, y: py }, 0, 1, 0.2, "#ff2a44", "#ffe0d8", 1 - at(t, hit, hit + 240));
              smear(t, 5, 13, 0.6, (q) => blade(q));
            }
            if (t >= 420 && t < hit + 260) blade(t);
            // steel catches the light just before it goes
            star(px - dx * 0.3, py - dy * 0.3, 1.1 * Math.sin(Math.PI * at(t, 860, go)), "#fff", 1, t / 300, 0.07);
            if (t >= hit) {
              for (const v of V) {
                const c = xy(v.sq);
                glow(c.x, c.y, 2, "#ff3350", 0.9 * (1 - at(t, hit, hit + 620)));
                shards(look(v), v.c, c.x, c.y, t - hit - 60, CUT.half(ang), { d: 1.5, spin: 1.4, fall: 0.5, life: 1000, hot: "#ff8a80" });
                sparks(c.x, c.y, t - hit, { n: 34, d: 3.6, dir: w, fan: 1.1, fall: 0.7, life: 800, size: 0.055, cols: ["#ff3350", "#c0192d", "#ffd0c4"], long: true });
                sparks(c.x, c.y, t - hit, { n: 14, d: 1.7, dir: w + Math.PI, fan: 2, fall: 0.7, life: 700, size: 0.045, cols: ["#ff3350", "#fff"], long: true, seed: 6 });
              }
              if (t > hit + 330) {
                const u = at(t, hit + 330, hit + 600);
                smoke(b.x, b.y, t - hit - 320, "#2a0814", 0.8, 700);
                piece("r", f.c, b.x, b.y, { a: u, k: mix(1.5, 1, eo(u)) });
                piece("r", f.c, b.x, b.y, { a: u * (1 - at(t, hit + 480, hit + 860)), k: mix(1.5, 1, eo(u)), tint: "#14040a" });
              }
              blast(c0.x, c0.y, wave(0.2, 4.6, t, hit, hit + 520), "#ff3350", 1 - at(t, hit + 40, hit + 480));
            }
            strikeFrame(T, hit, H, c0.x, c0.y, "#ff2340", () => {
              for (const v of V) piece(look(v), v.c, xy(v.sq).x, xy(v.sq).y, { tint: "#ffffff" });
              beam({ x: c0.x - Math.cos(ang) * 12, y: c0.y - Math.sin(ang) * 12 }, { x: c0.x + Math.cos(ang) * 12, y: c0.y + Math.sin(ang) * 12 }, 0, 1, 0.12, "#ff2340", "#fff");
              blade(hit);
            });
            title(t, D, "The Assassin", "#ff3350", [a.y, b.y]);
          });
          split(c0.x, c0.y, ang, 0.42 * eo(at(t, hit, hit + 110)) * (1 - io(at(t, hit + 260, hit + 640))), "#d3152f");
        },
      });
    },
    // The Horse Smith: a hammer comes out of the fire by itself, and the whole board breaks under it
    horse(f) {
      const a = xy(f.from),
        b = xy(f.to),
        V = f.victims || [],
        hit = 1180,
        H = 130,
        D = 2550,
        on = [...new Set([f.from, f.to, ...V.map((v) => v.sq)])],
        far = V.filter((v) => v.sq !== f.to),
        side = b.x < 4 ? 1 : -1,
        K = 0.082,
        R = 50 * K,
        px = b.x + side * R,
        fy = b.y > 3.2 ? 1 : -1, // near the upper edge the blow comes from below, or the hammer would not be seen
        py = b.y - 1.15 * fy,
        W0 = 0.62,
        sw = (t) => (t < hit ? -W0 * (1 - Math.pow(at(t, 1010, hit), 3)) - 0.24 * io(at(t, 700, 1000)) * (1 - at(t, 1010, hit)) : -0.12 * Math.sin(at(t, hit, hit + 220) * Math.PI) - 0.5 * ei(at(t, hit + 420, hit + 760))),
        // it comes down from close to the eye: large while it is raised, and as heavy as it is at the blow
        maul = (t, o) =>
          move(px, py, 0, 1, () => {
            G().scale(1, fy);
            move(0, 0, -side * sw(t), 1 + 0.14 * cl(-sw(t) / W0), () => art(-side * R, 0, K, MAUL, { rot: (side * -Math.PI) / 2, sx: side, ...o }));
          }),
        head = (t) => ({ x: px - side * R * Math.cos(side * sw(t)), y: py + fy * R * Math.sin(sw(t)) });
      X.add({
        big: true, delay: -X.head, dur: D + H, solid: D + H - 420, hide: on,
        cues: [cue(380, "forge"), cue(hit - 330, "hammer"), boom(hit, 0.3)],
        draw(T) {
          const t = freeze(T, hit, H);
          shake(t, hit, 0.16, 420);
          land("forge", t, D, { x: a.x, y: a.y, on, col: "#ff9a35", plate: "#e2b98cf0", shade: "#1c0c06", veil: "#1c08022e", zoom: lean(t, 760, hit, b.x, b.y, 0.12) }, () => {
            night(t, 0.5 * hump(t, 500, 1000, hit, hit + 160), "#140502", { x: b.x, y: b.y, r: 1.6 });
            // the ground glows through its cracks
            if (t >= hit) {
              glow(b.x, b.y, 3.4, "#ff6a1a", 0.95 * (1 - at(t, hit + 300, D - 500)));
              rift(b, t, hit, D - 420, HOT);
            }
            // a horseshoe is burnt into the square
            const br = at(t, hit, hit + 60);
            if (br > 0) fig("shoe", b.x, b.y, 1.05, { mid: true, a: br * (1 - at(t, D - 900, D - 460)) });
            for (const v of far) crack(b, xy(v.sq), eo(at(t, hit + 10, hit + 170)), 0.1 * (1 - at(t, hit + 700, D - 480)), HOT, v.sq, 0.5);
            for (const v of V) {
              const c = xy(v.sq),
                h = v.sq === f.to ? hit - 60 : hit + 170;
              if (t < h) piece(look(v), v.c, c.x, c.y - (v.sq === f.to ? 0 : 0.5 * Math.sin(at(t, hit, h + 120) * Math.PI)));
              else {
                shards(look(v), v.c, c.x, c.y, t - h, CUT.burst(v.sq + 2, 9), { d: 1.9, fall: 1.4, life: 1050, hot: "#ff9a35" });
                glow(c.x, c.y, 2, "#ffb24a", 1 - at(t, h, h + 420));
                if (v.sq !== f.to) {
                  for (let i = 0; i < 5; i++) flame(c.x - 0.36 + i * 0.18, c.y + 0.44, 1.5 * hump(t, h, h + 90, h + 200, h + 700) * (0.6 + 0.6 * rn(i)), t + i * 90);
                  sparks(c.x, c.y, t - h, { n: 26, d: 2.2, up: 0.9, fall: 1.7, life: 900, size: 0.05, cols: ["#fff2b3", "#ffc24a", "#ff7a1a"], long: true, seed: v.sq });
                  blast(c.x, c.y, wave(0.2, 2, t, h, h + 420), "#ffb24a", 1 - at(t, h + 40, h + 400));
                }
              }
            }
            // the knight leaps in and is forged under the blow
            const ju = at(t, 480, 900);
            if (ju < 1) travel({ t: "n", c: f.c }, a, b, ju, 1.3);
            else {
              const z = t < hit ? 0 : Math.sin(at(t, hit + 60, hit + 480) * Math.PI) * 0.4;
              piece("n", f.c, b.x, b.y - z);
              piece("n", f.c, b.x, b.y - z, { tint: "#fff0c0", a: 0.95 * (t >= hit ? 1 - at(t, hit + 120, hit + 900) : 0) });
            }
            // the hammer
            const ha = hump(t, 440, 640, hit + 460, hit + 760);
            if (ha > 0) {
              const h = head(t);
              sparks(head(440).x, head(440).y, t - 430, { n: 26, d: 1.8, up: 0.8, fall: 0.8, life: 800, size: 0.05, cols: ["#ffe08a", "#ff8a2a"], long: true, seed: 12 });
              gather(h.x, h.y, at(t, 600, 1020), "#ffb24a", 3, 28);
              if (t > 1010 && t < hit + 90) smear(t, 7, 12, 0.7, (q) => maul(q));
              glow(h.x, h.y, 2.3, "#ff7a1a", ha * (0.35 + 0.65 * at(t, 600, 1000)));
              maul(t, { a: ha });
              glow(h.x, h.y + 0.5 * fy, 1.5, "#ff9a35", ha * at(t, 600, 1000) * 0.9);
            }
            if (t >= hit) {
              rubble(b.x, b.y + 0.2, t - hit, ["#7a4a32", "#5a3020", "#a8663c", "#3a2018"]);
              sparks(b.x, b.y, t - hit, { n: 60, d: 4.4, up: 1.1, fall: 2.6, life: 1200, size: 0.06, cols: ["#fff2b3", "#ffc24a", "#ff7a1a", "#fff"], long: true, seed: 5 });
              blast(b.x, b.y, wave(0.3, 6, t, hit, hit + 560), "#ffb24a", 1 - at(t, hit + 40, hit + 520));
              blast(b.x, b.y, wave(0.2, 3.4, t, hit + 90, hit + 700), "#ff7a1a", t > hit + 90 ? 0.8 * (1 - at(t, hit + 150, hit + 680)) : 0);
            }
            strikeFrame(T, hit, H, b.x, b.y, "#ff8a1a", () => {
              maul(hit);
              star(b.x, b.y, 4.2, "#fff", 1, 0.2, 0.06);
              glow(b.x, b.y, 2, "#ffd27a", 1);
            }, "#120402");
            flash(T, hit + H, "#ffcf8a", 200, 0.75);
            title(t, D, "The Horse Smith", "#ff9a35", [a.y, b.y, fy > 0 ? 1.4 : 6.6]);
          });
        },
      });
    },
    // The Martyr: candles are lit around the fallen bishop, and a sword as tall as the sky falls on the one who struck him
    martyr(f, delay) {
      const m = f.martyr,
        b = xy(m.sq),
        D = 2850,
        H = 140,
        hit = 1420,
        bc = m.vc,
        K = 0.068,
        fy = b.y > 3 ? 1 : -1, // near the upper edge the sword rises instead of falling
        up = (t) => b.y + fy * (t < 1300 ? -0.5 - 0.45 * io(at(t, 500, 1100)) - 0.7 * io(at(t, 1080, 1290)) : t < hit ? mix(-1.65, 0.4, Math.pow(at(t, 1300, hit), 2)) : 0.4),
        blade = (t, o) => art(b.x, up(t), K, SWORD2, { sy: fy, ...o });
      X.add({
        big: true, delay, dur: D + H, solid: D + H - 420, hide: [m.sq],
        cues: [cue(30, "sword"), cue(420, "martyr"), boom(hit, 0.3)],
        draw(T) {
          const t = freeze(T, hit, H);
          shake(t, hit, 0.14, 420);
          land("martyr", t, D, { x: b.x, y: b.y, on: [m.sq], col: "#f0a91e", bright: true, plate: "#ecd9b0f4", shade: "#8a6a30", veil: "#fff3d022", sky: "#fff3d8", zoom: lean(t, 900, hit, b.x, b.y, 0.11) }, () => {
            // the light is drawn out of the hall, so that the sword is the only one left
            night(t, 0.72 * hump(t, 520, 1200, hit, hit + 90), "#3a2408", { x: b.x, y: b.y, r: 1.7 });
            shaft(b.x, b.y + 0.5, 1.5, b.y + 0.9, "#ffcf4a", hump(t, 380, 900, hit + 500, D - 500));
            if (t >= hit) rift(b, t, hit, D - 420, [["#8a5a12", 2.2], ["#ffd65a", 1.5], ["#fffbe6", 0.7]], 10, 5, 0.05);
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * PI2 - Math.PI / 2,
                x = b.x + Math.cos(a) * 1.05,
                y = b.y + 0.14 + Math.sin(a) * 0.9,
                on = at(t, 220 + i * 45, 380 + i * 45);
              candle(x, y + 0.16, 0.32, t, t < hit ? on : -1, at(t, 180, 360) * (1 - at(t, D - 760, D - 460)));
            }
            if (t < hit) {
              const w = Math.sin(t / 19) * 0.045 * at(t, 850, hit);
              piece(look(m), m.c, b.x + w, b.y);
              piece(look(m), m.c, b.x + w, b.y, { tint: "#fff3c0", a: 0.8 * at(t, 1000, hit) });
            }
            gather(b.x, up(t) - 1.4 * fy, at(t, 480, 1290), "#ffd65a", 3.4, 34);
            const sa = at(t, 480, 860) * (1 - at(t, D - 900, D - 560));
            if (sa > 0) {
              glow(b.x, up(t) - 2.4 * fy, 3.2, "#ffcf4a", sa * 0.75);
              if (t > 1290 && t < hit + 80) {
                poly([[b.x - 0.5, fy > 0 ? -1 : 9], [b.x + 0.5, fy > 0 ? -1 : 9], [b.x + 0.2, up(t)], [b.x - 0.2, up(t)]], "#fff6cfa0");
                smear(t, 6, 13, 0.55, (q) => blade(q));
              }
              move(b.x, up(t), t > hit ? Math.sin((t - hit) / 16) * 0.035 * (1 - at(t, hit, hit + 460)) : 0, 1, () => art(0, 0, K, SWORD2, { a: sa, sy: fy }));
              star(b.x, up(t) - 0.2 * fy, 1.3 * Math.sin(Math.PI * at(t, 1080, 1300)), "#fff", 1, 0, 0.07);
            }
            if (t >= hit) {
              // a cross of light over the whole board
              const k = 1 - at(t, hit, hit + 620);
              for (const [dx, dy] of [[1, 0], [0, 1]]) beam({ x: b.x - dx * 9, y: b.y - dy * 9 }, { x: b.x + dx * 9, y: b.y + dy * 9 }, 0, 1, 0.22 * k, "#ffcf4a", "#fff", k);
              blast(b.x, b.y, wave(0.2, 6.4, t, hit, hit + 620), "#f0a91e", 1 - at(t, hit + 40, hit + 580));
              blast(b.x, b.y, wave(0.2, 3.6, t, hit + 120, hit + 780), "#fff0b0", t > hit + 120 ? 0.9 * (1 - at(t, hit + 180, hit + 760)) : 0);
              shards(look(m), m.c, b.x, b.y, t - hit, CUT.burst(4, 9), { d: 2, fall: 0.6, spin: 3, life: 1000, hot: "#ffe9a0" });
              sparks(b.x, b.y, t - hit, { n: 46, d: 3.6, up: 0.8, fall: 1.4, life: 1100, size: 0.05, cols: ["#fff", "#ffd65a", "#f0a91e"], long: true, seed: 3 });
              rubble(b.x, b.y + 0.3, t - hit, ["#e8d6b0", "#c9ab70", "#fff6e0", "#a8854a"], { n: 14, d: 2.2 });
              // the bishop rises on white wings
              const u = at(t, hit + 260, D - 460),
                by = b.y - 0.1 - 2 * io(u) * (b.y > 2.6 ? 1 : 0.4),
                al = hump(t, hit + 260, hit + 480, D - 760, D - 460);
              if (al > 0) {
                const fl = 0.75 + 0.25 * Math.sin(t / 110);
                glow(b.x, by, 1.5, "#fff0b8", al, false);
                for (const s of [-1, 1]) move(b.x + s * 0.1, by - 0.05, 0, 1, () => wing(1.15, fl, s, al, ["#ffffff", "#fff3d8", "#c79a3a"]));
                piece("b", bc, b.x, by, { a: al });
                halo(b.x, by - 0.62, 0.27, al);
              }
              sparks(b.x, b.y - 0.3, t - hit, { n: 26, d: 3, up: 0.4, fall: 1.3, life: 1500, size: 0.15, cols: ["#ffffff", "#fff0cf", "#ffe3a0"], shape: (x, y2, r, c, w) => feather(x, y2, r, c, w), seed: 8 });
            }
            strikeFrame(T, hit, H, b.x, b.y, "#ffc83a", () => {
              for (const [dx, dy] of [[1, 0], [0, 1]]) beam({ x: b.x - dx * 9, y: b.y - dy * 9 }, { x: b.x + dx * 9, y: b.y + dy * 9 }, 0, 1, 0.16, "#ffc83a", "#fff");
              piece(look(m), m.c, b.x, b.y, { tint: "#120a02" });
              blade(hit);
            }, "#2a1804");
            flash(T, hit + H, "#fffbe6", 260, 0.8);
            title(t, D, "The Martyr", "#f0a91e", [b.y, fy > 0 ? 1.4 : 6.6]);
          });
        },
      });
      return D + H;
    },
    // The Royal Escort: two halberds bar the way, they part for the king, and close behind him with a crash
    escort(f) {
      const a = xy(f.from),
        b = xy(f.to),
        r = xy(f.rook),
        D = 2450,
        H = 110,
        hit = 1500,
        w = Math.atan2(b.y - a.y, b.x - a.x),
        L = Math.hypot(b.x - a.x, b.y - a.y),
        nx = -Math.sin(w),
        ny = Math.cos(w),
        ur = cl(((r.x - a.x) * Math.cos(w) + (r.y - a.y) * Math.sin(w)) / L, 0, 1.4),
        rk = S.board[f.rook],
        on = [f.from, f.to, f.rook],
        dn = b.y > 3.5 ? 1 : -1, // the halberds stand towards the free side of the board
        mx = cl(b.x, 1.6, 6.4);
      // lean of the halberds: crossed, parted, crossed again
      const tilt = (t) => (t < hit ? 0.6 - 1 * back(at(t, 700, 960)) + 1 * Math.pow(at(t, 1380, hit), 2) - 0.12 * io(at(t, 1200, 1370)) * (1 - at(t, 1380, hit)) : 0.6 + 0.09 * Math.sin(at(t, hit, hit + 260) * PI2) * (1 - at(t, hit, hit + 260))),
        guards = (t, o = {}) => {
          const e = back(at(t, 300, 560));
          for (const s of [-1, 1]) move(mx + s * 1.62, b.y + dn * (0.75 + 5 * (1 - e)), s * -tilt(t) * dn, 1, () => art(0, 0, 0.0136, HALBERD, { sx: s, sy: dn, ...o }));
        },
        cr = { x: mx, y: b.y + dn * (0.75 - 1.62 / Math.tan(0.6)) };
      X.add({
        big: true, delay: -X.head, dur: D + H, solid: D + H - 420, hide: on,
        cues: [cue(120, "escort"), cue(560, "clang"), cue(hit - 40, "clang"), cue(hit, "gate"), boom(hit, 0.2)],
        draw(T) {
          const t = freeze(T, hit, H);
          shake(t, hit, 0.1, 340);
          land("escort", t, D, { x: a.x, y: a.y, on, col: "#ffcf4a", plate: "#a9b9e8f0", shade: "#070d24", veil: "#050a2030", zoom: lean(t, 1100, hit, b.x, b.y, 0.09) }, () => {
            // the carpet
            const u = io(at(t, 380, 820)),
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
              const kn = at(t, 960, 1360);
              for (let i = 0; i <= Math.round(L); i++)
                for (const d of [-0.56, 0.56]) {
                  const v = i / Math.round(L),
                    [x, y] = P(d, v),
                    e = back(at(t, 420 + v * 400, 600 + v * 400)),
                    lit = kn >= v - 0.04 && kn > 0;
                  if (e <= 0) continue;
                  if (lit) glow(x, y - 0.18, 0.65, "#ffc24a", 0.9);
                  art(x, y, 0.016 * e, [["#0a0f24", "M-2 0V-9H2V0zM-6-9H6L5-22H-5zM-7-22L0-29 7-22z", 2.6], ["#5a688f", "M-2 0V-9H2V0zM-7-22L0-29 7-22z"], [lit ? "#ffe08a" : "#26345f", "M-5-10H5L4-21H-4z"]]);
                }
            });
            const hop = Math.sin(at(t, 300, 620) * Math.PI) * 0.18;
            if (rk) piece(look(rk), rk.c, r.x, r.y - hop, { rot: 0.18 * Math.sin(at(t, 620, 900) * Math.PI) });
            // the king charges through
            const v = Math.pow(at(t, 960, 1360), 1.6),
              pass = Math.exp(-Math.pow((v - ur) * L * 1.2, 2)),
              kx = mix(a.x, b.x, v),
              ky = mix(a.y, b.y, v) - 0.6 * pass,
              run = v > 0 && v < 1;
            gather(a.x, a.y, at(t, 640, 960), "#8fb0ff", 1.9, 18);
            if (run) {
              beam(a, { x: kx, y: ky }, Math.max(0, 1 - 2.6 / (L * v + 0.01)), 1, 0.24, "#5f88ff", "#eaf1ff", 0.9);
              for (let i = 1; i < 6; i++) piece("k", f.c, mix(a.x, b.x, Math.max(0, v - i * 0.06)), mix(a.y, b.y, Math.max(0, v - i * 0.06)) - 0.6 * pass, { tint: "#8fb0ff", a: 0.42 - i * 0.07 });
            }
            glow(kx, ky + 0.1, 1.1, "#8fb0ff", hump(t, 640, 900, 1700, 2000));
            piece("k", f.c, kx, ky, { k: 1 + 0.18 * pass, rot: run ? Math.cos(w) * 0.26 : 0 });
            for (let i = 0; i < 20; i++) {
              const q = i / 20,
                k = at(t, 980 + q * 380, 1500 + q * 380);
              if (k > 0 && k < 1) star(mix(a.x, b.x, q) + (rn(i) - 0.5) * 0.6, mix(a.y, b.y, q) - 0.1 - k * 0.5, 0.12, i % 2 ? "#ffd65a" : "#cfe0ff", 1 - k, i);
            }
            const ga = 1 - at(t, D - 720, D - 440);
            if (t > 1380 && t < hit + 60) smear(t, 5, 13, 0.5, (q) => guards(q));
            if (t > 300) guards(t, { a: ga });
            // steel on steel, first when they bar the way and then for good
            for (const [t0, k] of [[560, 0.5], [hit, 1]]) {
              alpha(1 - at(t, t0, t0 + 260), () => t >= t0 && star(cr.x, cr.y, 2.6 * k * eo(at(t, t0, t0 + 70)), "#fff", 1, 0.3, 0.07));
              sparks(cr.x, cr.y, t - t0, { n: 40 * k, d: 3 * k, up: 0.4, fall: 1.7, life: 800, size: 0.05, cols: ["#fff", "#ffe9a0", "#ffb24a"], long: true, seed: 4 + k });
            }
            // the shield of the guard comes down in front of him
            const c = ei(at(t, hit - 110, hit)),
              sh = hump(t, hit - 110, hit - 60, D - 760, D - 440);
            alpha(sh * 0.96, () => {
              const k = 0.04 * mix(2.6, 1, c);
              for (const [p, c1, c2] of [[SHIELD_L, "#3a62d6", "#5f88ff"], [SHIELD_R, "#1f3f9c", "#2d56c8"]]) {
                art(b.x, b.y, k, [["#0a1640", p, 5], ["#ffd65a", p, 2.6], [c1, p]]);
                art(b.x, b.y - 0.02, k * 0.8, [[c2, p]], { a: 0.6 });
              }
              crown(b.x, b.y, 0.5 * mix(2.6, 1, c));
            });
            if (t >= hit) {
              blast(b.x, b.y, wave(0.4, 5.4, t, hit, hit + 560), "#6f95ff", 1 - at(t, hit + 40, hit + 520));
              blast(b.x, b.y, wave(0.4, 3, t, hit + 80, hit + 640), "#ffd65a", t > hit + 80 ? 1 - at(t, hit + 120, hit + 620) : 0);
              rubble(b.x, b.y + 0.4, t - hit, ["#5a688f", "#8d9fcc", "#3a466e"], { n: 12, d: 2.1 });
              sparks(b.x, b.y, t - hit, { n: 26, d: 2.4, life: 900, size: 0.13, cols: ["#ffd65a", "#8fb0ff", "#fff"], shape: (x, y, r2, k, q) => star(x, y, r2, k, 1, q) });
            }
            strikeFrame(T, hit, H, b.x, b.y, "#5f88ff", () => {
              guards(hit);
              star(cr.x, cr.y, 3, "#fff", 1, 0.3, 0.06);
              for (const p of [SHIELD_L, SHIELD_R]) art(b.x, b.y, 0.04, [["#fff", p, 3], ["#2d56c8", p]]);
              crown(b.x, b.y, 0.5);
            }, "#040818");
            flash(T, hit + H, "#cfe0ff", 180, 0.6);
            title(t, D, "The Royal Escort", "#ffcf4a", [a.y, b.y, cr.y]);
          });
        },
      });
    },
    // Cupid: the golden bow draws itself, and the pawn that is hit changes its heart, and with it its colour
    cupid(f) {
      const a = xy(f.from),
        b = xy(f.to),
        o = opp(f.c),
        D = 2600,
        H = 120,
        shot = 1060,
        hit = 1170,
        own = X.head > 0, // the player drew the bow: it is let go where the queen stands
        bx = own ? a.x : b.x >= 4 ? Math.min(2.1, b.x - 2.6) : Math.max(5.9, b.x + 2.6),
        by = own ? a.y : cl(b.y > 4 ? b.y - 2.2 : b.y + 2.2, 2.2, 5.8),
        w = Math.atan2(b.y - by, b.x - bx),
        L = Math.hypot(b.x - bx, b.y - by),
        P = (d) => ({ x: bx + Math.cos(w) * d, y: by + Math.sin(w) * d });
      X.add({
        big: true, delay: -X.head, dur: D + H, solid: D + H - 420, hide: [f.from, f.to],
        cues: [X.head ? cue(0, "loose") : cue(shot - 330, "bow"), cue(hit - 30, "cupid"), boom(hit, 0.17, Math.cos(w), Math.sin(w))],
        draw(T) {
          const t = freeze(T, hit, H);
          land("cupid", t, D, { x: a.x, y: a.y, on: [f.from, f.to], col: "#ff5f9c", bright: true, plate: "#f3cfdcf4", shade: "#a04a70", veil: "#ffe3ee22", sky: "#ffd9e6", zoom: lean(t, 700, hit, b.x, b.y, 0.11) }, () => {
            night(t, 0.5 * hump(t, 520, 1000, shot, hit), "#7a1a48", { x: b.x, y: b.y, r: 1.5 });
            const pull = io(at(t, 520, 960)) * (1 - at(t, shot, shot + 22)),
              s = hump(t, 260, 480, D - 860, D - 520),
              tremble = Math.sin(t / 11) * 0.018 * at(t, 860, shot) * (t < shot ? 1 : 0);
            piece("q", f.c, a.x, a.y - 0.1 * Math.sin(at(t, 420, 800) * Math.PI));
            for (let i = 0; i < 18; i++) {
              const k = (t / (2400 + 900 * rn(i, 2)) + rn(i)) % 1;
              petal(((rn(i, 1) * 9 + k * 2.2) % 9) - 0.5, k * 8.6 - 0.3, 0.09, i % 2 ? "#ff8fb8" : "#ffc4d8", k * 6 + i);
            }
            // the bow
            if (s > 0) {
              glow(bx, by, 3, "#ff5f9c", 0.55 * s, false);
              glow(bx, by, 2, "#fff0b8", s * at(t, 520, 1000) * 0.8, false);
              move(bx - Math.cos(w) * 0.35 * at(t, shot, shot + 60) * (1 - at(t, shot + 60, shot + 420)), by + tremble, w + (1 - eo(at(t, 260, 620))) * 4, back(at(t, 260, 560)) * (own ? 0.66 : 1.08), () => {
                const nk = bowArt(pull, s, t > shot ? Math.sin((t - shot) / 9) * 0.16 * (1 - at(t, shot, shot + 420)) : 0);
                if (t > 480 && t < shot) move(nk + 3.1, 0, 0, 1, () => arrowArt(1, at(t, 480, 620)));
              });
            }
            gather(...Object.values(P(1.9 - 1.05 * pull)), at(t, 600, shot), "#ff3f7c", 2.6, 30);
            star(...Object.values(P(2.2 - 1.05 * pull)), 1.2 * Math.sin(Math.PI * at(t, 900, shot)), "#fff", 1, t / 300, 0.08);
            // the shot: a lance of rose light
            if (t >= shot && t < hit + 300) {
              const v = mix(own ? 0.6 : 1.5, L, at(t, shot, hit)),
                p = P(v);
              beam(P(0.4), p, 0, 1, 0.26 * (1 - at(t, hit, hit + 300)), "#ff3f7c", "#fff", 1);
              if (t <= hit) move(p.x, p.y, w, 1, () => arrowArt(1.15));
            }
            for (let i = 0; i < 12; i++) {
              const p = P(0.6 + ((L - 0.8) * i) / 12),
                k = at(t, shot + i * 9, shot + i * 9 + 900);
              if (k > 0 && k < 1) heart(p.x + Math.sin(k * 5 + i) * 0.25, p.y + (rn(i, 3) - 0.5) * k * 1.4, 0.17 * (1 - k * 0.5), i % 2 ? "#ff8fb8" : "#ff3f7c", Math.sin(k * 4 + i) * 0.4, 1 - k);
            }
            // the change: rose light climbs the pawn, and below it the pawn is already yours
            const wv = io(at(t, hit + 260, hit + 760)),
              beat = 1 + 0.55 * Math.sin(at(t, hit, hit + 200) * Math.PI) + 0.3 * Math.sin(at(t, hit + 280, hit + 460) * Math.PI),
              kick = 0.45 * Math.sin(at(t, hit, hit + 260) * Math.PI),
              qx = b.x + Math.cos(w) * kick + (t < hit ? Math.sin(t / 16) * 0.025 * at(t, 800, hit) : 0),
              qy = b.y + Math.sin(w) * kick,
              g = G(),
              line = mix(qy + 0.5, qy - 0.55, wv),
              part = (y0, h, c) => {
                g.save();
                g.beginPath();
                g.rect(qx - 1.6, y0, 3.2, h);
                g.clip();
                piece("p", c, qx, qy, { k: beat });
                g.restore();
              };
            if (t >= hit) {
              glow(b.x, b.y, 3.2, "#ff3f7c", 1 - at(t, hit, hit + 900), false);
              // hearts burst outwards, one inside the other
              for (let i = 0; i < 4; i++) {
                const k = at(t, hit + i * 90, hit + 620 + i * 90);
                if (k > 0 && k < 1) art(b.x, b.y, 0.05 + 0.5 * eo(k), [[["#fff", "#ff3f7c", "#ff8fb8", "#ffd1e2"][i], HEART, 1.7 * (1 - k)]], { a: 1 - k * k });
              }
            }
            if (wv < 1) part(qy - 1.6, line - qy + 1.6, o);
            if (wv > 0) {
              part(line, qy + 1.6 - line, f.c);
              if (wv < 1) beam({ x: qx - 0.42, y: line }, { x: qx + 0.42, y: line }, 0, 1, 0.05, "#ff5f9c", "#fff");
            }
            if (t >= hit) {
              piece("p", f.c, qx, qy, { k: beat, tint: "#ff3f7c", a: 0.8 * (1 - at(t, hit + 200, hit + 800)) });
              sparks(b.x, b.y, t - hit, { n: 40, d: 3.6, up: 0.9, fall: 0.5, life: 1300, size: 0.2, cols: ["#ff3f7c", "#ff8fb8", "#ffd1e2", "#fff"], shape: (x, y, r, c, q) => heart(x, y, r, c, Math.sin(q) * 0.6) });
              sparks(b.x, b.y, t - hit, { n: 34, d: 3.4, life: 620, size: 0.05, cols: ["#fff", "#ff8fb8", "#ffd65a"], long: true, seed: 9 });
            }
            strikeFrame(T, hit, H, b.x, b.y, "#ff3f7c", () => {
              art(b.x, b.y, 0.2, [["#fff", HEART, 1.6], ["#ff2f70", HEART]]);
              piece("p", o, b.x, b.y, { k: 1.5, tint: "#fff" });
              const p = P(L - 0.1);
              move(p.x, p.y, w, 1, () => arrowArt(1.15));
            }, "#2a0418");
            flash(T, hit + H, "#ffd1e2", 240, 0.85);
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
            if (p) piece(look(p), p.c, x, y);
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
    // The Jester: a hand of giant cards opens, and card after card is thrown like a knife
    jester(f) {
      const a = xy(f.from),
        b = xy(f.to),
        V = f.victims || [],
        D = 2700,
        H = 110,
        hit = 1420,
        on = [...new Set([f.from, f.to, ...V.map((v) => v.sq)])],
        now = S.board[f.to],
        c0 = V.length ? xy(V[0].sq) : b,
        dn = c0.y > 4 ? -1 : 1, // the hand is held at the edge away from the blow
        hx = c0.x > 4 ? 2.9 : 5.1,
        hy = dn > 0 ? 9.4 : -1.4,
        N = 5,
        T0 = (i) => 960 + i * 85, // when card i is thrown; each needs 120 ms
        spot = (i, t) => {
          const u = back(at(t, 260 + i * 40, 600 + i * 40)),
            q = (i - 2) * 0.3 * u,
            r = mix(0, 3.3, u);
          return { x: hx + Math.sin(q) * r, y: hy - dn * Math.cos(q) * r, q: dn > 0 ? q : Math.PI - q };
        };
      X.add({
        big: true, delay: -X.head, dur: D + H, solid: D + H - 420, hide: on,
        cues: [cue(60, "joker"), ...[0, 1, 2, 3].map((i) => [T0(i) + 110, () => (sfx("cut"), X.jolt(0.05 + 0.015 * i, i % 2 ? 1 : -1, 0.4))]), cue(hit, "poof"), boom(hit, 0.24)],
        draw(T) {
          const t = freeze(T, hit, H);
          shake(t, hit, 0.12, 380);
          land("joker", t, D, { x: a.x, y: a.y, on, col: "#c79bff", plate: "#cdb2eef0", shade: "#120620", veil: "#12062030", zoom: lean(t, 880, hit, c0.x, c0.y, 0.12) }, () => {
            night(t, 0.55 * hump(t, 520, 940, hit, hit + 120), "#0c0218", { x: c0.x, y: c0.y, r: 1.6 });
            // the pawn laughs behind a mask and is gone in a whirl
            if (t < 1000) {
              piece("p", f.c, a.x, a.y, { rot: Math.sin(t / 45) * 0.14 * at(t, 500, 900), a: 1 - at(t, 940, 1000) });
              fig("masksmile", a.x, a.y - 0.12, 0.46, { mid: true, a: at(t, 480, 620) * (1 - at(t, 940, 1000)) });
            }
            smoke(a.x, a.y, t - 940, "#b277ff", 0.9, 700);
            // the victim is struck again and again
            for (const v of V) {
              const c = xy(v.sq);
              let k = 0;
              for (let i = 0; i < N - 1; i++) k += Math.sin(at(t, T0(i) + 110, T0(i) + 230) * Math.PI) * (i % 2 ? 1 : -1);
              if (t < hit) {
                piece(look(v), v.c, c.x + 0.2 * k, c.y, { rot: 0.35 * k });
                piece(look(v), v.c, c.x + 0.2 * k, c.y, { rot: 0.35 * k, tint: "#fff", a: Math.abs(k) * 0.8 });
              } else shards(look(v), v.c, c.x, c.y, t - hit, CUT.burst(6, 9), { d: 2.2, fall: 1.2, spin: 4, life: 1000, hot: "#c79bff" });
            }
            // the hand of cards
            glow(hx, hy - dn * 2.4, 3.6, "#b277ff", 0.7 * hump(t, 300, 600, 1300, 1600));
            for (let i = 0; i < N; i++) {
              const s0 = spot(i, t),
                th = at(t, T0(i), i === N - 1 ? hit : T0(i) + 120),
                pre = 0.5 * Math.sin(Math.PI * at(t, T0(i) - 160, T0(i) + 20));
              if (th <= 0) {
                if (t > 260 + i * 40) card(s0.x + Math.sin(s0.q) * pre, s0.y - Math.cos(s0.q) * pre, 2.5, s0.q, 1 - at(t, 560 + i * 50, 760 + i * 50), i);
              } else if (th < 1) {
                const fly = (u) => card(mix(s0.x, c0.x, u), mix(s0.y, c0.y, u), 2.5 * mix(1, 0.62, u), s0.q + u * 9, 0, i);
                const p = { x: mix(s0.x, c0.x, th), y: mix(s0.y, c0.y, th) };
                beam(s0, p, Math.max(0, 1 - 1.6 * th), 1, 0.16, i % 2 ? "#b277ff" : "#ff4f7a", "#fff", 0.9);
                for (let j = 4; j > 0; j--) alpha(0.13 * (5 - j), () => fly(Math.max(0, th - j * 0.08)));
                fly(th);
              }
              // the cut each one leaves
              const h = i === N - 1 ? hit : T0(i) + 110,
                q = -0.9 + i * 1.3,
                L = 1.9 + i * 0.25;
              if (t >= h) {
                beam({ x: c0.x - Math.cos(q) * L, y: c0.y - Math.sin(q) * L }, { x: c0.x + Math.cos(q) * L, y: c0.y + Math.sin(q) * L }, eo(at(t, h + 60, h + 260)), eo(at(t, h, h + 50)), 0.09, ["#ff4f7a", "#b277ff", "#3dd68c", "#ffd65a", "#fff"][i], "#fff", 1 - at(t, h + 120, h + 280));
                sparks(c0.x, c0.y, t - h, { n: 12, d: 1.9, dir: q, fan: 0.8, life: 420, size: 0.05, cols: ["#fff", "#ffd65a", "#c79bff"], long: true, seed: i * 3 });
                star(c0.x, c0.y, 1.4 * eo(at(t, h, h + 50)), "#fff", 1 - at(t, h + 30, h + 150), q, 0.08);
              }
            }
            if (t >= hit) {
              smoke(b.x, b.y, t - hit, "#ffd65a", 1.2, 700);
              // the whole pack flies apart
              sparks(c0.x, c0.y, t - hit, { n: 26, d: 5.4, up: 0.8, fall: 2.2, life: 1300, size: 0.42, cols: ["x"], seed: 14, shape: (x, y, r, k, q, i) => card(x, y, r * 1.5, q * 2, (Math.sin(q * 3) + 1) / 2, i) });
              confetti(c0.x, c0.y, t - hit, { n: 80, d: 5 });
              blast(c0.x, c0.y, wave(0.3, 5.6, t, hit, hit + 560), "#b277ff", 1 - at(t, hit + 40, hit + 520));
              blast(c0.x, c0.y, wave(0.3, 3.2, t, hit + 90, hit + 660), "#ffd65a", t > hit + 90 ? 1 - at(t, hit + 130, hit + 640) : 0);
              const k = back(at(t, hit + 60, hit + 340));
              if (now && k > 0) piece(look(now), now.c, b.x, b.y, { k: Math.max(0.05, k * (1 + 0.5 * (1 - at(t, hit + 200, hit + 500)))), rot: (1 - k) * 3 });
            }
            strikeFrame(T, hit, H, c0.x, c0.y, "#b277ff", () => {
              for (const v of V) piece(look(v), v.c, xy(v.sq).x, xy(v.sq).y, { tint: "#fff", k: 1.15 });
              card(c0.x + 0.15, c0.y - 0.1, 1.7, 0.5, 0, 2);
            }, "#0c0218");
            flash(T, hit + H, "#e6d0ff", 200, 0.7);
            title(t, D, "The Jester", "#ffd65a", [a.y, b.y, dn > 0 ? 7 : 1]);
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
            if (k < 1) piece(look(v), v.c, c.x, c.y, { sx: Math.max(0.02, 1 - k) });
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
            piece(look(now), now.c, b.x, b.y, { k: Math.max(0.05, k), rot: (1 - k) * 2 });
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
    // The Horse Smith wakes: a shoe of fire springs from the square of the fallen knight and gallops to the one that is left
    awaken(h, delay) {
      const a = xy(h.from),
        b = h.to != null ? xy(h.to) : null,
        end = b || { x: a.x > 4 ? -2 : 10, y: a.y - 1 },
        L = Math.hypot(end.x - a.x, end.y - a.y),
        n = Math.max(3, Math.round(L * 1.1)), // strides
        run = cl(420 + L * 70, 520, 900),
        T0 = 460,
        T1 = T0 + run,
        H = 100,
        kn = b && S.board[h.to],
        w = Math.atan2(end.y - a.y, end.x - a.x);
      const P = (v) => ({ x: mix(a.x, end.x, v), y: mix(a.y, end.y, v) - Math.abs(Math.sin(v * Math.PI * n)) * 0.55 });
      X.add({
        delay, dur: T1 + H + 1150, solid: b ? T1 + H + 700 : 0, hide: b ? [h.to] : null,
        cues: [cue(0, "recharge"), cue(T0, "gallop"), ...(b ? [cue(T1, "horse"), boom(T1, 0.2, Math.cos(w), Math.sin(w))] : [])],
        draw(T) {
          const t = b ? freeze(T, T1, H) : T;
          if (b) shake(t, T1, 0.1, 340);
          night(t, 0.62 * hump(t, 0, 260, T1 + 400, T1 + 1000), "#160804");
          const up = hump(t, 0, 160, T0, T0 + 320);
          glow(a.x, a.y, 1.6, "#ff8a2a", up);
          for (let i = 0; i < 7; i++) flame(a.x - 0.42 + i * 0.14, a.y + 0.42, 1.2 * up * (0.6 + 0.6 * rn(i)), t + i * 80, up);
          gather(a.x, a.y, at(t, 60, T0), "#ffb24a", 2, 22);
          const v = Math.pow(at(t, T0, T1), 1.3);
          // every stride breaks the ground and leaves a burning print
          for (let i = 1; i <= n; i++) {
            const q = i / n,
              tq = T0 + Math.pow(q, 1 / 1.3) * run,
              x = mix(a.x, end.x, q),
              y = mix(a.y, end.y, q) + 0.2;
            if (t < tq || (b && i === n)) continue;
            glow(x, y, 0.5, "#ff7a1a", 1 - at(t, tq, tq + 800));
            fig("shoe", x, y, 0.46, { mid: true, rot: w + Math.PI / 2, a: 1 - at(t, tq + 300, tq + 900) });
            for (let j = 0; j < 4; j++) crack({ x, y }, { x: x + Math.cos(j * 1.6 + i) * 0.7, y: y + Math.sin(j * 1.6 + i) * 0.5 }, eo(at(t, tq, tq + 90)), 0.022 * (1 - at(t, tq + 200, tq + 700)), HOT, i * 5 + j);
            sparks(x, y, t - tq, { n: 12, d: 1.1, up: 0.7, fall: 1.4, life: 560, size: 0.045, cols: ["#ffe08a", "#ff8a2a", "#fff"], long: true, seed: i });
            dust(x, y - 0.2, t - tq, { r: 0.7, n: 8, col: "#b0784a" });
          }
          if (t > 200 && v < 1) {
            const p = P(v),
              k = back(at(t, 200, 420));
            for (let i = 1; i < 12; i++) {
              const p2 = P(Math.max(0, v - i * 0.022));
              glow(p2.x, p2.y, 0.75 - i * 0.045, i % 2 ? "#ff7a1a" : "#ffb24a", at(t, 200, 400) * (0.7 - i * 0.055));
            }
            glow(p.x, p.y, 1.7, "#ff8a2a", 0.9 * at(t, 200, 400));
            fig("shoe", p.x, p.y, 1.25 * k, { mid: true, rot: t < T0 ? 0 : (w + Math.PI / 2) * at(t, T0 - 80, T0 + 80), sx: t < T0 ? Math.cos((1 - at(t, 200, T0)) * 7) : 1 });
          }
          if (kn && t < T1 + 700) {
            const z = t < T1 ? 0 : 0.42 * Math.sin(at(t, T1 + 40, T1 + 440) * Math.PI);
            piece(look(kn), kn.c, b.x, b.y - z);
            if (t >= T1) piece("n", kn.c, b.x, b.y - z, { tint: "#ffb24a", a: 0.95 * (1 - at(t, T1 + 120, T1 + 700)) });
          }
          if (b && t >= T1) {
            const u = t - T1;
            alpha(1 - at(u, 0, 300), () => star(b.x, b.y, 3 * eo(at(u, 0, 90)), "#fff3cf", 1, 0.2, 0.08));
            glow(b.x, b.y, 2, "#ff8a2a", 1 - at(u, 100, 1000));
            blast(b.x, b.y, wave(0.3, 3.2, u, 0, 520), "#ffb24a", 1 - at(u, 40, 500));
            for (let i = 0; i < 7; i++) crack(b, { x: b.x + Math.cos(i * 0.9 + 0.3) * 1.7, y: b.y + Math.sin(i * 0.9 + 0.3) * 1.5 }, eo(at(u, 0, 130)), 0.04 * (1 - at(u, 300, 1000)), HOT, i + 11, 0.4);
            rubble(b.x, b.y + 0.3, u, ["#7a5a42", "#5a4030", "#a8805a"], { n: 11, d: 1.7 });
            sparks(b.x, b.y, u, { n: 34, d: 2.4, up: 0.9, fall: 1.7, life: 950, size: 0.05, cols: ["#fff2b3", "#ffc24a", "#ff7a1a"], long: true });
            const s = back(at(u, 100, 380));
            fig("shoe", b.x, b.y - 1 + 0.08 * Math.sin(u / 160), 0.85 * Math.max(0, s), { mid: true, a: 1 - at(u, 780, 1100), sx: Math.cos((1 - at(u, 100, 480)) * 6) });
          }
        },
      });
      return T1 + (b ? H : 0) + 700;
    },
    // Valerie's Sacrifice: over the kingdom at night her horseshoe rises out of roses, and falls as a star on the last knight
    valerie(h, delay) {
      const a = xy(h.from),
        b = h.to != null ? xy(h.to) : null,
        end = b || { x: a.x > 4 ? -2 : 10, y: a.y - 2 },
        D = 3200,
        H = 130,
        T0 = 1180,
        T1 = 1800,
        kn = b && S.board[h.to],
        on = b ? [h.from, h.to] : [h.from],
        ghost = S.board[h.from],
        up = { x: a.x, y: Math.max(1.9, a.y - 1.5) },
        // up into the sky, then down
        ctl = { x: mix(up.x, end.x, 0.55), y: Math.min(up.y, end.y) - 3.2 },
        P = (u) => ({ x: (1 - u) * (1 - u) * up.x + 2 * u * (1 - u) * ctl.x + u * u * end.x, y: (1 - u) * (1 - u) * up.y + 2 * u * (1 - u) * ctl.y + u * u * end.y }),
        run = (t) => Math.pow(at(t, T0, T1), 1.8);
      const rose = (x, y, r, rot, al) => art(x, y, r / 12, [["#5a0a2a", "M9.0 0.0Q12.1 8.8 2.8 8.6Q-4.6 14.3 -7.3 5.3Q-15.0 0.0 -7.3 -5.3Q-4.6 -14.3 2.8 -8.6Q12.1 -8.8 9.0 -0.0z", 1.8], ["#b81c4c", "M9.0 0.0Q12.1 8.8 2.8 8.6Q-4.6 14.3 -7.3 5.3Q-15.0 0.0 -7.3 -5.3Q-4.6 -14.3 2.8 -8.6Q12.1 -8.8 9.0 -0.0z"], ["#e23a6c", "M5.4 3.7Q3.7 10.4 -1.9 6.3Q-8.7 6.7 -6.6 0.2Q-9.1 -6.2 -2.2 -6.2Q3.1 -10.6 5.2 -4.0Q11.0 -0.3 5.4 3.7z"], ["#7a1238", "M5.4 3.7Q3.7 10.4 -1.9 6.3Q-8.7 6.7 -6.6 0.2Q-9.1 -6.2 -2.2 -6.2Q3.1 -10.6 5.2 -4.0Q11.0 -0.3 5.4 3.7z", 0.7], ["#ff7ea4", "M3.9 0.8Q3.9 5.8 -0.8 3.9Q-5.8 3.9 -3.9 -0.8Q-3.9 -5.8 0.8 -3.9Q5.8 -3.9 3.9 0.8z"], ["#8a1840", "M3.9 0.8Q3.9 5.8 -0.8 3.9Q-5.8 3.9 -3.9 -0.8Q-3.9 -5.8 0.8 -3.9Q5.8 -3.9 3.9 0.8z", 0.6], ["#ffc4d8", "M-1.8 .6C-2-2 1.6-2.8 2 0 2 2-.6 2.2-.6.4", 1]], { rot, a: al });
      X.add({
        big: true, delay, dur: D + H, solid: D + H - 420, hide: on,
        cues: [cue(0, "ascend"), cue(T0 - 60, "gallop"), ...(b ? [cue(T1, "horse"), boom(T1, 0.28), cue(T1 + 260, "chime")] : [])],
        draw(T) {
          const t = b ? freeze(T, T1, H) : T;
          if (b) shake(t, T1, 0.13, 420);
          land("celestial", t, D, { x: a.x, y: a.y, on, col: "#ffc9dc", plate: "#b9bfe8f0", shade: "#070a24", veil: "#05081e2a", zoom: b ? lean(t, 1300, T1, b.x, b.y, 0.11) : null }, () => {
            const k = hump(t, 200, 520, 1200, 1600);
            shaft(a.x, a.y + 0.5, 1.3, a.y + 0.7, "#ffc9dc", k);
            if (ghost) piece(look(ghost), ghost.c, a.x, a.y, { a: at(t, D - 1000, D - 600) });
            for (let i = 0; i < 34; i++) {
              const u = (t / (2300 + 1300 * rn(i, 2)) + rn(i)) % 1;
              petal(rn(i, 1) * 8 + Math.sin(u * 5 + i) * 0.35, u * 8.4 - 0.2, 0.08 + 0.07 * rn(i, 4), ["#ff6f96", "#ffc4d8", "#d63a76"][i % 3], u * 8 + i);
            }
            // a wreath of roses opens around the shoe
            const v = run(t),
              p = t < T0 ? { x: up.x, y: mix(a.y, up.y, io(at(t, 340, 900))) } : P(v),
              wr = back(at(t, 480, 900)),
              fly = t >= T0;
            if (t > 300 && (t < T1 || !b)) {
              if (fly) {
                const g = G();
                for (const [c, lw, al] of [["#ff5f9c", 0.7, 0.28], ["#ffc9dc", 0.36, 0.55], ["#fff", 0.12, 1]]) {
                  g.save();
                  g.globalAlpha *= al;
                  g.lineCap = "round";
                  g.lineWidth = lw;
                  g.strokeStyle = c;
                  g.beginPath();
                  for (let i = 0; i <= 14; i++) {
                    const q = P(Math.max(0, v - 0.55 * (1 - i / 14)));
                    g[i ? "lineTo" : "moveTo"](q.x, q.y);
                  }
                  g.stroke();
                  g.restore();
                }
              }
              gather(p.x, p.y, at(t, 620, T0), "#ffc9dc", 3, 30);
              glow(p.x, p.y, 2.4, "#ffb8d2", at(t, 340, 700));
              alpha(at(t, 480, 700), () => {
                for (let i = 0; i < 9; i++) {
                  const q = (i / 9) * PI2 + t / 700 + v * 5,
                    r = 0.98 * wr * (1 - 0.35 * v);
                  rose(p.x + Math.cos(q) * r, p.y + Math.sin(q) * r, i % 2 ? 0.34 : 0.27, q, 1);
                }
              });
              fig("shoe", p.x, p.y, 1.5 * back(at(t, 340, 700)), { mid: true, sx: fly ? 1 : Math.cos((1 - at(t, 340, 1000)) * 9), rot: v * 6.28 });
              star(p.x + 0.4, p.y - 0.5, 1 * Math.sin(Math.PI * at(t, 960, T0)), "#fff", 1, 0, 0.08);
            }
            for (let i = 0; i < 40; i++) {
              const q = i / 40,
                p2 = P(q),
                w = at(t, T0 + Math.pow(q, 1 / 1.8) * (T1 - T0), T0 + Math.pow(q, 1 / 1.8) * (T1 - T0) + 900);
              if (w > 0 && w < 1) star(p2.x + (rn(i) - 0.5) * 0.8, p2.y + (rn(i, 2) - 0.5) * 0.6 + w * 0.5, 0.17, i % 2 ? "#ffe9a0" : "#ffc9dc", 1 - w, i);
            }
            const z = b && t > T1 ? 0.45 * Math.sin(at(t, T1 + 60, T1 + 520) * Math.PI) : 0;
            if (b && t >= T1) {
              glow(b.x, b.y, 3.4, "#ff8fb8", 1 - at(t, T1 + 200, D - 500));
              rift(b, t, T1, D - 420, [["#5a0a2a", 2.2], ["#ff8fb8", 1.5], ["#fff", 0.6]], 10, 5, 0.045);
              fig("shoe", b.x, b.y, 1.05, { mid: true, a: 1 - at(t, D - 900, D - 460) });
            }
            if (kn) piece(look(kn), kn.c, b.x, b.y - z);
            if (b && t >= T1) {
              const w = t - T1;
              piece("n", kn ? kn.c : h.c, b.x, b.y - z, { tint: "#ffe9f2", a: 0.95 * (1 - at(w, 120, 900)) });
              blast(b.x, b.y, wave(0.3, 6, w, 0, 600), "#ff8fb8", 1 - at(w, 40, 560));
              blast(b.x, b.y, wave(0.3, 3.6, w, 120, 760), "#ffd65a", w > 120 ? 1 - at(w, 180, 740) : 0);
              sparks(b.x, b.y, w, { n: 18, d: 3.4, up: 0.9, fall: 1.4, life: 1300, size: 0.26, cols: ["x"], shape: (x, y, r, c, q) => rose(x, y, r, q, 1), seed: 17 });
              sparks(b.x, b.y, w, { n: 44, d: 4, up: 0.6, fall: 1.2, life: 1100, size: 0.055, cols: ["#ffd65a", "#ff8fb8", "#fff"], long: true, seed: 2 });
              sparks(b.x, b.y, w, { n: 40, d: 3.6, up: 0.6, fall: 0.9, life: 1400, size: 0.14, cols: ["#ff6f96", "#ffc4d8", "#d63a76"], shape: (x, y, r, c, q) => petal(x, y, r, c, q), seed: 23 });
              crown(b.x, mix(b.y - 2.4, b.y - 0.78, back(at(w, 420, 760))), 0.3, { a: hump(w, 420, 520, D - T1 - 700, D - T1 - 440) });
              strikeFrame(T, T1, H, b.x, b.y, "#ff5f9c", () => {
                piece("n", kn ? kn.c : h.c, b.x, b.y, { tint: "#fff", k: 1.1 });
                star(b.x, b.y, 4.6, "#fff", 0.9, 0.2, 0.05);
              }, "#0a0420");
              flash(T, T1 + H, "#ffe3ee", 230, 0.75);
            }
            title(t, D, "Valerie's Sacrifice", "#ffc9dc", [a.y, end.y]);
          });
        },
      });
      return D + H;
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
    // a deity answers the king: its weapon falls from the stars before the throne. For the third deity in a game, and,
    // a little faster and without a board, for every choice in the draft (o: { sub, from: the card it opens from, done })
    ascend(f, o) {
      const D = 2900,
        H = 120,
        hit = 1240,
        V = o ? 1.22 : 1, // speed
        k = o ? -1 : kingSq(S.board, f.c),
        a = o ? o.from : xy(k < 0 ? 28 : k),
        col = COL[f.d],
        gy = 6.5, // where it strikes
        arm = (t) => {
          const y = t < hit ? mix(-6, gy, Math.pow(at(t, 1010, hit), 2)) : gy,
            wob = t > hit ? Math.sin((t - hit) / 17) * 0.03 * (1 - at(t, hit, hit + 460)) : 0;
          move(4, y, wob, 1, () => {
            if (f.d === "assassin") art(0, 0, 0.026, DAGGER);
            else if (f.d === "martyr") art(0, 0, 0.072, SWORD2);
            else if (f.d === "horse") art(0, -3.5, 0.072, MAUL), glow(0, -3.6, 1.9, "#ff8a2a", 0.5);
            else if (f.d === "escort") {
              for (const s of [-1, 1]) move(s * 1.6, 0.2, -s * 0.64, 1, () => art(0, 0, 0.0145, HALBERD, { sx: s }));
              for (const [p, c] of [[SHIELD_L, "#3a62d6"], [SHIELD_R, "#1f3f9c"]]) art(0, -1.7, 0.062, [["#0a1640", p, 5], ["#ffd65a", p, 2.6], [c, p]]);
              crown(0, -1.75, 0.75);
            } else if (f.d === "cupid") move(-0.2, -2.3, -Math.PI / 4, 1.15, () => (bowArt(0.25, 1), move(1.9, 0, 0, 1, () => arrowArt(1.1))));
            else if (SCN.arms && SCN.arms[f.d]) SCN.arms[f.d](t, hit);
            else for (let i = 0; i < 5; i++) move(0, 0.6, (i - 2) * 0.32, 1, () => card(0, -3, 2.7, 0, 0, i));
          });
        };
      X.add({
        big: true, dur: (D + H) / V, solid: (D + H - 420) / V, alone: !!o, done: o && o.done,
        cues: [cue(0, "ascend"), cue((hit - 60) / V, "horse"), boom(hit / V, 0.28)],
        draw(ms) {
          const T = ms * V,
            t = freeze(T, hit, H);
          shake(t, hit, o ? 0.2 : 0.12, 400);
          if (o) alpha(1 - at(t, D - 420, D), () => {
            // the frame that the board has in a game
            round(-0.17, -0.17, 8.34, 8.34, 0.16);
            G().fillStyle = "#2a1038";
            G().fill();
            G().lineWidth = 0.05;
            G().strokeStyle = "#e0a83a";
            G().stroke();
          });
          land("ascended", t, D, { x: a.x, y: a.y, bare: !!o, on: [], col: "#ffd65a", shade: "#0a0418", veil: "#0a041830", zoom: lean(t, 800, hit, 4, 5, 0.1) }, () => {
            const s = hump(t, 300, 700, D - 700, D - 380),
              g = G(),
              b = { x: 4, y: gy };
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
            glow(4, 3.8, 3.4, col, s * 0.6);
            gather(4, 3.8, at(t, 420, 1020), col, 4, 34);
            if (t >= hit) {
              glow(4, gy, 3, col, 1 - at(t, hit + 200, D - 500));
              rift(b, t, hit, D - 420, [["#0a0418", 2.2], [col, 1.5], ["#fff", 0.6]], 11, 6, 0.05);
            }
            if (t > 1000) {
              if (t < hit + 80) smear(t, 6, 12, 0.5, arm);
              alpha(1 - at(t, D - 640, D - 400), () => arm(t));
            }
            if (t >= hit) {
              alpha(1 - at(t, hit, hit + 360), () => star(4, gy, 5 * eo(at(t, hit, hit + 110)), "#fff", 1, 0, 0.06));
              blast(4, gy, wave(0.3, 7, t, hit, hit + 640), col, 1 - at(t, hit + 40, hit + 600), 0.55);
              rubble(4, gy, t - hit, ["#4a3a78", "#2a1f4a", "#8a76c8"], { n: 18, d: 3.2 });
              sparks(4, gy - 0.4, t - hit, { n: 50, d: 4.8, up: 1, fall: 1.4, life: 1300, size: 0.14, cols: ["#ffd65a", col, "#fff"], shape: (x, y, r, c, q) => star(x, y, r, c, 1, q) });
            }
            strikeFrame(T, hit, H, 4, gy, col, () => arm(hit), "#07030c");
            flash(T, hit + H, "#fff6d8", 240, 0.8);
            title(t, D, DEI[f.d].n, col, [7], o ? o.sub : f.re ? "RECHARGED" : "THE THIRD DEITY");
          });
        },
      });
      return (D + H) / V;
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
  return { MOVES: { moveScene, castleScene, checkScene, mateScene, endScene, still, COL }, SCN, PROPS: { wave, strikeFrame, smear, boom, rift, cue, heart, flame, petal, card, smoke, beam, crack, HOT, MAUL, bowArt, arrowArt, night, crown, rubble, HEART, FLAME, DAGGER, HALBERD, SWORD2, SHIELD_L, SHIELD_R, candle, halo, wing, feather } };
})();
