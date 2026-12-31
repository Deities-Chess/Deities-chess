// Deities Chess · The landscapes behind the deity themes
// Nobody stands in them: each place shows the mood and the signs of its deity, and the board stays the main thing.
//   assassin   Night of Knives     a valley of giant daggers under a blood moon that opens like an eye
//   forge      The Forge           the great hearth with its anvil and channels of molten bronze
//   martyr     Holy Sacrifice      a temple of candles above the clouds: one for every life given for another
//   escort     The King's Guard    the bridge and the lit gate of Placadonis at night
//   cupid      Love's Arrow        two blossoming trees that grow into a heart, by the lake
//   joker      The Masquerade      a castle of cards on harlequin hills, seen through the curtain
//   ascended   Ascended            the empty throne among the stars, with the stones of the six deities around it
// They are built like the story landscapes (js/story-landscapes.js): a far picture on the background canvas and a near
// one that follows the mouse, each painted once per window size, and a few light things that move.
(() => {
  const { painted, puff, sheet, spark, smokeUp, show, crest, noise, hash } = BG.paint;
  const PI2 = Math.PI * 2;
  const cl = (v) => Math.max(0, Math.min(1, v));
  // a figure in flat colours with a line of light around it: the shapes in rim are drawn first, as an outline
  const figure = (B, x, y, s, rim, w, list, flip = 1, turn = 0) =>
    B.art(x, y, s, [...list.filter((l) => l[2] === undefined).map((l) => [rim, l[1], w]), ...list], flip, turn);
  // the land from f(0..1) down to the edge of the window, with light on its upper edge
  const shaded = (B, W, H, f, c, light, y0) => {
    B.ground(f, c, 120);
    const g = B.G;
    g.fillStyle = B.grad(0, y0, 0, H, [[0, light], [1, "rgba(0,0,0,0)"]]);
    g.beginPath();
    g.moveTo(0, H);
    for (let i = 0; i <= 120; i++) g.lineTo((i / 120) * W, f(i / 120));
    g.lineTo(W, H);
    g.fill();
  };
  const line = (g, pts, w, c) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = g.lineJoin = "round";
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.stroke();
  };

  // ---------- Night of Knives: a valley of blades under a blood moon, and Hadevlnyia at the end of it ----------
  // a dagger as tall as a tower, driven into the ground at (x, y). far: 0 close by, 1 lost in the red haze
  const dagger = (B, x, y, L, lean, far, side = 1) => {
    const m = (a, b) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * far)).join()})`,
      haze = [122, 24, 36],
      c = { lit: m([196, 178, 192], haze), mid: m([92, 78, 98], haze), dark: m([28, 18, 32], [84, 14, 26]), black: m([10, 6, 14], [70, 12, 24]), red: m([176, 26, 44], [140, 26, 40]), glow: m([255, 92, 84], [190, 44, 50]) };
    B.art(x, y, L / 200, [
      [c.dark, "M-5 6L-9-132H9L5 6z"],
      [c.mid, "M-5 6L-9-132H0V6z"],
      [c.lit, "M-5 6L-9-132H-5.5L-3 6z"],
      [c.black, "M-1.4 0V-124H1.4V0z"],
      [c.glow, "M5 4L9-130", 0.9],
      [c.black, "M-30-131C-24-139-12-136 0-140 12-136 24-139 30-131 26-124 12-129 0-128-12-129-26-124-30-131z"],
      [c.red, "M-28-132C-22-137-12-134 0-138 12-134 22-137 28-132 22-134 12-132 0-134-12-132-22-134-28-132z"],
      [c.black, "M-4.5-138L-3.5-178H3.5L4.5-138z"],
      [c.red, "M-4-146L4-150M-4-155L4-159M-4-164L4-168M-4-173L4-177", 1.3],
      [c.black, "M-7-185a7 7 0 1 0 14 0a7 7 0 1 0-14 0z"],
      [c.red, "M-3.5-185a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0z"],
      [c.glow, "M-6-188A7 7 0 0 1 2-191.5", 1],
    ], side, lean);
  };
  function paintKnives(W, H) {
    const B = sheet(W, H, 71),
      { G, rr, grad, halo, disc, ground } = B,
      S = Math.min(W, H),
      wide = W / H > 1.15,
      hy = H * 0.68,
      mx = W * 0.5,
      my = H * 0.4,
      mr = S * (wide ? 0.31 : 0.34);
    G.fillStyle = grad(0, 0, 0, hy, [[0, "#060409"], [0.4, "#1a0813"], [0.78, "#5a101e"], [1, "#a8262c"]]);
    G.fillRect(0, 0, W, H);
    // the blood moon fills the end of the valley
    halo(mx, my, mr * 3.2, "214,40,44", 0.75);
    disc(mx, my, mr, grad(0, my - mr, 0, my + mr, [[0, "#ff8a64"], [0.45, "#e2402f"], [1, "#8a1424"]]));
    for (let i = 0; i < 26; i++) {
      const a = rr(0, PI2),
        r = Math.sqrt(rr(0, 1)) * 0.86,
        k = rr(0.03, 0.15) * (1.1 - r * 0.7);
      disc(mx + Math.cos(a) * r * mr, my + Math.sin(a) * r * mr, k * mr, `rgba(120,16,28,${rr(0.14, 0.34)})`);
    }
    // smoke and cloud in long bands across it
    for (let i = 0; i < 60; i++) {
      const y = H * rr(0.02, 0.62),
        k = Math.abs(y - my) / H;
      G.globalAlpha = rr(0.25, 0.75);
      disc(rr(0, W), y, W * rr(0.05, 0.24), y < H * 0.2 ? "#08050c" : i % 4 ? "#1d0813" : "#7a1a26", H * rr(0.003, 0.013) * (1 + k * 2));
    }
    G.globalAlpha = 1;
    G.fillStyle = grad(0, 0, 0, H * 0.24, [[0, "rgba(6,4,9,.95)"], [1, "rgba(6,4,9,0)"]]);
    G.fillRect(0, 0, W, H * 0.24);
    // mountains, and the castle he is coming for
    const ridge = (base, amp, f, seed) => (u) => H * (base - amp * (0.5 * crest(u * f + seed, seed) + 0.5 * noise(u * f * 0.6 + seed, 2)) * (0.35 + 1.3 * Math.abs(u - 0.5)));
    ground(ridge(0.68, 0.34, 7, 4), "#5a111e", 200);
    ground(ridge(0.7, 0.2, 10, 9), "#380b17", 200);
    const cs = S * (wide ? 0.36 : 0.34),
      cy = H * 0.675,
      hill = (u) => H * 0.7 - H * 0.032 * Math.exp(-Math.pow((u * W - mx) / (S * 0.34), 2)) + H * 0.003 * Math.sin(u * 31);
    const c = { lit: "#5a1422", wall: "#240a14", dark: "#0f060c", roof: "#12070f", roofLit: "#54121f", win: "#ffb060", off: "#090409", glow: "255,150,70", gate: "#050206" };
    ground(hill, "#1c0810", 140);
    B.castle(mx, cy, cs, c, { lit: -0.2 });
    const wx = mx + cs * 0.02,
      wy = cy - cs * 0.55;
    halo(wx, wy, cs * 0.2, "255,190,90", 0.9);
    B.art(wx, wy, cs * 0.0012, [["#12070f", "M-30 34V-10Q-28-38 0-48 28-38 30-10V34z"], ["#ffd88a", "M-20 28V-8Q-18-28 0-36 18-28 20-8V28z"]]);
    const mist = (y, h, a) => {
      G.fillStyle = grad(0, y - h, 0, y + h, [[0, "rgba(176,34,44,0)"], [0.6, `rgba(176,34,44,${a})`], [1, "rgba(80,14,26,0)"]]);
      G.fillRect(0, y - h, W, h * 2);
    };
    mist(H * 0.7, H * 0.06, 0.6);
    // the road runs to the gate between two armies of blades, row behind row
    const glints = [],
      rowsN = 7;
    for (let j = 0; j < rowsN; j++) {
      const t = j / (rowsN - 1),
        y = H * (0.715 + 0.2 * Math.pow(t, 1.4)),
        far = Math.pow(1 - t, 1.3) * 0.85,
        L = S * (0.13 + 0.44 * Math.pow(t, 1.25)),
        gap = W * (0.075 + 0.15 * t),
        dark = `rgb(${Math.round(10 + 34 * far)},${Math.round(5 + 6 * far)},${Math.round(10 + 10 * far)})`;
      ground((u) => y + H * 0.012 * Math.sin(u * 9 + j * 2.1) - H * 0.03 * Math.pow(Math.abs(u - 0.5) * 2, 1.6), dark, 90);
      for (const d of [-1, 1])
        for (let x = gap, i = 0; x < W * 0.56; x += L * rr(0.32, 0.62), i++) {
          const X = mx + d * (x + rr(-0.05, 0.05) * L),
            u = X / W,
            l = L * rr(0.72, 1.12) * (0.9 + 0.35 * Math.min(1, (x - gap) / (W * 0.4)));
          const a = d * rr(-0.02, 0.2) + rr(-0.05, 0.05),
            yy = y - H * 0.03 * Math.pow(Math.abs(u - 0.5) * 2, 1.6) + H * 0.014;
          dagger(B, X, yy, l, a, far, d);
          if (j > 1 && i < 3) glints.push({ x: X, y: yy, l, a, d });
        }
      mist(y + H * 0.025, H * 0.045, 0.34 * (1 - t) + 0.08);
    }
    ground((u) => H * (0.93 + 0.006 * Math.sin(u * 14)), "#0a050a", 60);
    // the wet road shines
    for (let i = 0; i < 90; i++) {
      const t = rr(0, 1) ** 1.3,
        y = H * (0.705 + 0.3 * t),
        w = W * (0.012 + 0.17 * t);
      G.globalAlpha = rr(0.15, 0.55) * (1 - t * 0.35);
      disc(mx + rr(-1, 1) * w, y, S * rr(0.012, 0.07) * (0.3 + t), i % 4 ? "#c02c34" : "#ff8468", H * 0.0018 * (0.5 + t));
    }
    G.globalAlpha = 1;
    // ---- the near layer: two blades close enough to touch, torn silk, black grass ----
    const N = sheet(W, H, 72),
      top = (u) => H * (0.975 - 0.11 * Math.pow(Math.abs(u * 2 - 1), 2.4) + 0.006 * Math.sin(u * 23));
    const silk = (x, y, s, f) =>
      N.art(x, y, s, [
        ["#5a0c1a", "M-6-6C30-16 46 14 84 0 120-14 140 10 176-6 150 26 160 34 196 40 150 60 130 40 96 56 60 70 40 40 4 44 30 30 20 10-6 6z"],
        ["#a81c30", "M-6-6C30-16 46 14 84 0 120-14 140 10 176-6 140 16 120 20 92 24 56 30 34 10-6 6z"],
        ["#e2404c", "M-4-5C30-14 46 16 84 2 120-12 140 10 174-5", 2],
        ["#5a0c1a", "M-4 0C14 30-6 60 14 96 0 90-14 100-22 116-18 70-24 40-8 0z"],
        ["#a81c30", "M-4 0C4 30-12 60-10 90-16 60-16 30-8 0z"],
      ], f);
    const bl = wide ? [[0.055, 1.02, -0.1, 1], [0.175, 0.62, 0.13, 1], [0.948, 1.1, 0.09, -1], [0.835, 0.56, -0.15, -1]] : [[0.07, 0.8, -0.08, 1], [0.94, 0.9, 0.08, -1]];
    for (const [u, l, a, d] of [...bl].sort((p, q) => p[1] - q[1])) {
      const x = u * W,
        y = top(u) + S * 0.02,
        L = l * H * 0.86;
      dagger(N, x, y, L, a, 0, d);
      // silk from his scarf, caught on the guard
      if (l > 0.6) silk(x + Math.sin(a) * L * 0.71, y - Math.cos(a) * L * 0.71, L * 0.0011, d);
    }
    shaded(N, W, H, top, "#070409", "rgba(150,26,40,.5)", H * 0.86);
    N.grass(Math.round(W / 6), top, S * 0.045, ["#070409", "#070409", "#2a0a14", "#7a1626"]);
    // smaller knives, thrown and forgotten
    for (let i = 0; i < (wide ? 13 : 7); i++) {
      const u = i % 2 ? N.rr(0.02, 0.36) : N.rr(0.64, 0.98);
      dagger(N, u * W, top(u) + S * 0.012, S * N.rr(0.1, 0.17), N.rr(-0.5, 0.5), 0.05, i % 3 ? 1 : -1);
    }
    return { W, H, pic: B.pic, front: N.pic, lamps: [], S, glints, moon: { x: mx, y: my, r: mr }, castle: { x: mx, y: cy, s: cs }, win: { x: wx, y: wy } };
  }
  BG.add("assassin", (K) => {
    const { X, R, PI2, glow, sparks, star4 } = K;
    const get = painted(paintKnives);
    let dark, fog;
    const slash = () => {
      const a = R(-0.9, -0.35) + (R(0, 1) < 0.5 ? 0 : Math.PI),
        L = Math.max(K.W, K.H) * R(0.3, 0.5),
        x = R(0.2, 0.8) * K.W,
        y = R(0.2, 0.7) * K.H;
      return { x: x - (Math.cos(a) * L) / 2, y: y - (Math.sin(a) * L) / 2, dx: Math.cos(a) * L, dy: Math.sin(a) * L, t: 0 };
    };
    return {
      fps: 30,
      init() {
        dark = dark || puff("10,5,14");
        fog = fog || puff("190,50,60");
        return {
          ash: Array.from({ length: K.count(14000, 30, 90) }, () => ({ x: R(0, K.W), y: R(0, K.H), s: R(0.8, 2.2), v: R(6, 22), w: R(0, PI2) })),
          smoke: Array.from({ length: 9 }, (_, i) => ({ x: R(-0.1, 1.1) * K.W, y: R(0.35, 1) * K.H, r: R(0.22, 0.42), v: R(-14, 14), k: i % 3 })),
          cuts: [], sp: [], next: 4, eye: R(8, 12), look: 0, eyes: null, eyeT: R(4, 7), glint: 0, gi: 0,
        };
      },
      burst(s) {
        for (let i = 0; i < 3; i++) setTimeout(() => s.cuts.push(slash()), i * 240);
      },
      draw(s, dt) {
        const M = get();
        if (!show(K, M)) return;
        const { W, H, T } = K,
          fx = W / M.W,
          fy = H / M.H,
          U = Math.min(W, H);
        // the moon is an eye, and now and then it opens
        s.eye -= dt;
        if (s.eye < 0) {
          s.look += dt;
          const p = s.look,
            open = cl(p / 0.5) * cl((4 - p) / 0.4) * (p > 1.9 && p < 2.06 ? 0.08 : 1),
            r = M.moon.r * fx,
            x = M.moon.x * fx + Math.sin(p * 1.5) * r * 0.32,
            y = M.moon.y * fy;
          glow(M.moon.x * fx, y, r * 2.2, "#ff5a3a", 0.5 * open);
          X.fillStyle = "#14040a";
          X.beginPath();
          X.moveTo(x, y - r * 0.82);
          X.quadraticCurveTo(x + r * 0.3 * open, y, x, y + r * 0.82);
          X.quadraticCurveTo(x - r * 0.3 * open, y, x, y - r * 0.82);
          X.globalAlpha = cl(open * 3);
          X.fill();
          X.globalAlpha = 1;
          if (p > 4) (s.eye = R(14, 24)), (s.look = 0);
        }
        // light runs down one blade after another
        s.glint += dt * 1.1;
        if (s.glint > 2.2) (s.glint = 0), (s.gi = (Math.random() * M.glints.length) | 0);
        const G = M.glints[s.gi];
        if (G && s.glint < 1) {
          const p = s.glint,
            d = G.l * (0.05 + 0.6 * (1 - p)),
            x = (G.x + Math.sin(G.a) * d) * fx,
            y = (G.y - Math.cos(G.a) * d) * fy;
          X.globalCompositeOperation = "lighter";
          glow(x, y, G.l * 0.13, "#ff8a7a", 0.8 * Math.sin(p * Math.PI));
          X.fillStyle = "#fff0ea";
          star4(x, y, G.l * 0.09, Math.sin(p * Math.PI));
          X.globalCompositeOperation = "source-over";
        }
        glow(M.win.x * fx, M.win.y * fy, U * 0.1, "#ffc26a", 0.35 + 0.15 * Math.sin(T * 7) * Math.sin(T * 2.3));
        // the shadow that slips from tower to tower
        const at = (t) => [(M.castle.x + Math.sin(t) * M.castle.s * 0.42 + Math.sin(t * 2.7) * M.castle.s * 0.07) * fx, (M.castle.y - M.castle.s * (0.45 + 0.3 * Math.sin(t * 1.63 + 1))) * fy];
        for (let i = 26; i >= 0; i--) {
          const [x, y] = at(T * 0.42 - i * 0.045),
            r = U * (0.042 - i * 0.0011);
          X.globalAlpha = 0.85 - i * 0.028;
          X.drawImage(dark, x - r, y - r, r * 2, r * 2);
        }
        const [ex, ey] = at(T * 0.42);
        for (const d of [-1, 1]) {
          glow(ex + d * U * 0.0075, ey, U * 0.014, "#ff2a3a", 0.9);
          X.fillStyle = "#ffb0a8";
          X.fillRect(ex + d * U * 0.0075 - 1.2, ey - 0.8, 2.4, 1.6);
        }
        // smoke drifts through the valley
        for (const m of s.smoke) {
          const r = m.r * U;
          m.x += m.v * dt;
          if (m.x < -r * 2) m.x = W + r * 2;
          if (m.x > W + r * 2) m.x = -r * 2;
          X.globalAlpha = m.k ? 0.3 : 0.16;
          X.drawImage(m.k ? dark : fog, m.x - r * 1.8, m.y - r * 0.6, r * 3.6, r * 1.2);
        }
        X.globalAlpha = 1;
        // eyes that watch from between the blades
        s.eyeT -= dt;
        if (!s.eyes && s.eyeT <= 0) s.eyes = { x: (R(0, 1) < 0.5 ? R(0.05, 0.3) : R(0.7, 0.95)) * W, y: R(0.55, 0.82) * H, t: 0, d: R(3.5, 5.5), z: R(0.9, 1.5) * U * 0.0125 };
        if (s.eyes) {
          const e = s.eyes,
            a = cl((e.t += dt) / 0.8) * cl((e.d - e.t) / 0.8),
            shut = e.t % 2.1 < 0.12 ? 0.12 : 1;
          if (e.t > e.d) (s.eyes = null), (s.eyeT = R(5, 11));
          else {
            X.globalAlpha = a * 0.8;
            X.drawImage(dark, e.x - e.z * 7, e.y - e.z * 5, e.z * 14, e.z * 10);
            for (const d of [-1, 1]) {
              glow(e.x + d * e.z * 1.3, e.y, e.z * 1.7, "#ff2a46", a * 0.7);
              X.fillStyle = "#ff8a8a";
              X.globalAlpha = a;
              X.beginPath();
              X.ellipse(e.x + d * e.z * 1.3, e.y, e.z * 0.72, e.z * 0.27 * shut, d * 0.34, 0, PI2);
              X.fill();
            }
            X.globalAlpha = 1;
          }
        }
        // ash
        X.fillStyle = "#c8a8b0";
        X.globalAlpha = 0.4;
        for (const a of s.ash) {
          a.y += a.v * dt;
          a.w += dt;
          a.x += Math.sin(a.w) * 8 * dt;
          if (a.y > H + 4) (a.y = -4), (a.x = R(0, W));
          X.fillRect(a.x, a.y, a.s, a.s);
        }
        X.globalAlpha = 1;
        // a blade in the dark
        s.next -= dt;
        if (s.next <= 0) {
          s.next = R(7, 12);
          s.cuts.push(slash());
        }
        X.lineCap = "round";
        for (let i = s.cuts.length - 1; i >= 0; i--) {
          const c = s.cuts[i];
          c.t += dt;
          const p = cl(c.t / 0.2),
            f = c.t < 0.2 ? 1 : 1 - (c.t - 0.2) / 0.8;
          if (f <= 0) {
            s.cuts.splice(i, 1);
            continue;
          }
          for (const [w, col, o] of [[14, "#ff2a46", 0.3], [2.4, "#fff0f2", 1]]) {
            X.globalAlpha = f * o;
            X.strokeStyle = col;
            X.lineWidth = w;
            X.beginPath();
            X.moveTo(c.x, c.y);
            X.lineTo(c.x + c.dx * p, c.y + c.dy * p);
            X.stroke();
          }
          if (c.t > 0.2 && !c.cut) {
            c.cut = 1;
            for (let k = 0; k < 12; k++) {
              const q = R(0, 1);
              s.sp.push(spark(R, c.x + c.dx * q, c.y + c.dy * q, 60));
            }
          }
        }
        X.globalAlpha = 1;
        sparks(s.sp, dt, 260, (k) => (k > 0.5 ? "#ff4d63" : "#7a0e1d"));
      },
    };
  });

  // tongues of fire on a line from x - w to x + w, drawn anew for every frame
  const blaze = (X, x, y, w, h, T, a = 1) => {
    for (const [k, c, o] of [[1, "#e8481a", 0.85], [0.78, "#ff8a2a", 0.95], [0.54, "#ffc65a", 0.95], [0.3, "#fff2c0", 0.95]]) {
      X.globalAlpha = o * a;
      X.fillStyle = c;
      X.beginPath();
      X.moveTo(x - w * (0.35 + k * 0.65), y);
      const n = 5;
      for (let i = 0; i < n; i++) {
        const l = (i / n) * 2 - 1,
          m = ((i + 0.5) / n) * 2 - 1,
          r = ((i + 1) / n) * 2 - 1,
          s = 0.35 + k * 0.65,
          t = h * k * (1.05 - Math.abs(m) * 0.6) * (0.72 + 0.2 * Math.sin(T * (5 + i) + i * 2.3) + 0.12 * Math.sin(T * 11 + i * 4 + k * 5)),
          b = y - h * k * 0.16,
          tip = x + m * w * s + Math.sin(T * 4 + i * 1.7) * w * 0.07;
        X.bezierCurveTo(x + l * w * s, b - t * 0.4, tip - w * 0.03, b - t * 0.55, tip, y - t);
        X.bezierCurveTo(tip + w * 0.07, b - t * 0.5, x + r * w * s, b - t * 0.35, x + r * w * s, i === n - 1 ? y : b);
      }
      X.fill();
    }
    X.globalAlpha = 1;
  };

  // ---------- The Forge: the one fire still burning in the scorched fields ----------
  const SHOE = "M-22 26L-26 4C-30-24-16-38 0-38S30-24 26 4L22 26H10L15 2C18-16 10-25 0-25S-18-16-15 2L-10 26z";
  function paintForge(W, H) {
    const B = sheet(W, H, 81),
      { G, rr, grad, halo, poly, disc, art, ground } = B,
      S = Math.min(W, H),
      wide = W / H > 1.15,
      hy = H * 0.62;
    // ---- the scorched fields at night ----
    G.fillStyle = grad(0, 0, 0, hy, [[0, "#0a1024"], [0.45, "#232448"], [0.78, "#6a3450"], [1, "#e2793e"]]);
    G.fillRect(0, 0, W, H);
    for (let i = 0; i < 170; i++) {
      G.globalAlpha = rr(0.2, 0.95);
      const s = rr(0.8, 2.2);
      G.fillStyle = i % 5 ? "#dfe0ff" : "#ffd9a8";
      G.fillRect(rr(0, W), rr(0, H * 0.42), s, s);
    }
    G.globalAlpha = 1;
    const mx = W * 0.85,
      my = H * 0.24,
      mr = S * 0.05;
    halo(mx, my, mr * 7, "255,220,180", 0.3);
    art(mx, my, mr / 50, [["#fff0d6", "M10-48A50 50 0 1 0 48 14A40 40 0 1 1 10-48z"]]);
    for (let i = 0; i < 16; i++) {
      G.globalAlpha = rr(0.12, 0.32);
      disc(rr(0, W), H * rr(0.34, 0.52), W * rr(0.06, 0.2), i % 2 ? "#2a1a34" : "#ffa060", H * rr(0.003, 0.01));
    }
    G.globalAlpha = 1;
    const ridge = (base, amp, f, seed) => (u) => H * (base - amp * (0.4 * crest(u * f + seed, seed) + 0.6 * noise(u * f * 0.6 + seed, 2)));
    ground(ridge(0.61, 0.16, 6, 6), "#7a3c4c", 160);
    ground(ridge(0.625, 0.08, 8, 11), "#552a3e", 160);
    // home, already far behind
    const cx = W * (wide ? 0.155 : 0.1),
      cs = S * 0.22,
      hill = (u) => hy - H * 0.03 * Math.exp(-Math.pow(((u * W - cx) / (S * 0.3)), 2)) + H * 0.004 * Math.sin(u * 17);
    halo(cx, hy - cs * 0.4, cs, "255,170,90", 0.35);
    ground(hill, "#3a1c2c", 120);
    const flags = B.castle(cx, hill(cx / W) + H * 0.006, cs, { lit: "#7a4454", wall: "#4e2a40", dark: "#2c1728", roof: "#2a1530", roofLit: "#7a3c50", win: "#ffd08a", off: "#1c0f1e", glow: "255,180,90", gate: "#1c0f1e" }, { lit: 0.35 });
    G.fillStyle = grad(0, hy, 0, H, [[0, "#6a3428"], [0.3, "#43211e"], [1, "#1a0c0c"]]);
    G.fillRect(0, hy + H * 0.004, W, H);
    // furrows run towards the horizon, black, with embers still in them
    const vx = W * 0.5;
    for (let i = -40; i < 40; i++) {
      const x = vx + i * S * 0.2;
      poly([[vx + i * S * 0.018, hy + H * 0.012], [vx + (i + 0.45) * S * 0.018, hy + H * 0.012], [x + S * 0.1, H], [x, H]], i % 3 ? "rgba(18,8,10,.42)" : "rgba(150,70,40,.2)");
    }
    for (let i = 0; i < 90; i++) {
      const t = rr(0, 1) ** 2,
        y = hy + H * 0.02 + t * H * 0.36,
        x = rr(0, W);
      if (i % 3 === 0) halo(x, y, S * 0.02 * (0.4 + t), "255,120,40", 0.6);
      G.globalAlpha = rr(0.4, 1);
      disc(x, y, S * rr(0.001, 0.0035) * (0.5 + t * 1.6), "#ff9a4a");
    }
    G.globalAlpha = 1;
    // what is left of the orchard and the fences
    for (const [u, y, s, f] of [[0.035, 0.7, 0.16, 1], [0.245, 0.665, 0.09, -1], [0.78, 0.66, 0.08, 1], [0.955, 0.71, 0.2, -1], [0.88, 0.67, 0.11, 1], [0.835, 0.64, 0.05, -1]])
      art(W * u, H * y, (S * s) / 100, [["#1c0c12", "M-9 4L-4-46-20-70-16-74-3-58-4-92 2-92 3-52 18-78 22-76 6-40 10 4z"], ["#c4603a", "M-9 4L-4-46-20-70M-3-58L-4-92", 1.6]], f);
    for (let i = 0; i < 9; i++) {
      const x = W * (0.735 + i * 0.034);
      art(x, H * (0.735 + 0.004 * (i % 3)), S * 0.00055, [["#1a0c10", `M-6 6L-5-${84 + (i % 3) * 16}H5L6 6z`]], 1, (hash(i, 3) - 0.5) * 0.4);
      if (i % 4 !== 2) line(G, [[x, H * 0.7], [x + W * 0.034, H * (0.703 + 0.006 * (i % 2))]], S * 0.005, "#1a0c10");
    }
    // the path she came along
    for (const [k, c] of [[1.2, "#2c1513"], [1, "#a0603c"], [0.5, "#c07a4a"]]) {
      G.fillStyle = c;
      G.beginPath();
      const px = (t) => cx + (W * (wide ? 0.36 : 0.3) - cx) * Math.pow(t, 0.9) + Math.sin(t * 6) * W * 0.045 * (0.2 + t),
        pw = (t) => S * (0.004 + 0.13 * Math.pow(t, 1.6)) * k;
      for (let i = 0; i <= 40; i++) G.lineTo(px(i / 40) - pw(i / 40), hy + (H - hy) * Math.pow(i / 40, 1.3));
      for (let i = 40; i >= 0; i--) G.lineTo(px(i / 40) + pw(i / 40), hy + (H - hy) * Math.pow(i / 40, 1.3));
      G.fill();
    }
    // ---- the smithy: a wall of planks, and the hearth ----
    const hx = W * 0.5,
      hw = S * 0.24,
      x0 = hx - S * (wide ? 0.42 : 0.4),
      x1 = W - x0,
      fy = H * 0.83;
    G.fillStyle = grad(x0, 0, x1, 0, [[0, "#26130f"], [0.5, "#6a341e"], [1, "#26130f"]]);
    G.fillRect(x0, 0, x1 - x0, fy);
    const pw = (x1 - x0) / 14;
    for (let x = x0, i = 0; x < x1 - 1; x += pw, i++) {
      G.fillStyle = `rgba(${i % 2 ? "255,150,80,.05" : "10,4,4,.2"})`;
      G.fillRect(x, 0, pw, fy);
      G.fillStyle = "#160a08";
      G.fillRect(x, 0, S * 0.004, fy);
      for (const y of [0.31, 0.74]) disc(x + pw / 2, H * y, S * 0.003, "#120806");
      for (let k = 0; k < 4; k++) line(G, [[x + pw * rr(0.2, 0.8), H * rr(0.1, 0.4)], [x + pw * rr(0.2, 0.8), H * rr(0.45, 0.8)]], 1, "rgba(20,8,6,.45)");
    }
    const top = H * 0.42,
      sill = H * 0.705;
    halo(hx, sill - H * 0.05, S * 0.75, "255,140,50", 0.62);
    // stones, set one by one
    const stones = (pts, bh, seed) => {
      const ys = pts.map((p) => p[1]),
        xs = pts.map((p) => p[0]);
      G.save();
      G.beginPath();
      pts.forEach((p) => G.lineTo(...p));
      G.closePath();
      G.fillStyle = "#1c0e0e";
      G.fill();
      G.clip();
      for (let y = Math.min(...ys), j = 0; y < Math.max(...ys); y += bh, j++)
        for (let x = Math.min(...xs) - bh * hash(j, seed); x < Math.max(...xs); ) {
          const w = bh * (1.1 + hash(x | 0, j) * 1.2),
            k = 1 - Math.min(1, Math.hypot(x + w / 2 - hx, (y - sill) * 0.8) / (S * 0.55)),
            v = hash(j, x | 0) * 16;
          G.fillStyle = `rgb(${56 + k * 130 + v},${36 + k * 58 + v * 0.7},${34 + k * 22 + v * 0.6})`;
          G.beginPath();
          if (G.roundRect) G.roundRect(x + 1.5, y + 1.5, w - 3, bh - 3, bh * 0.22);
          else G.rect(x + 1.5, y + 1.5, w - 3, bh - 3);
          G.fill();
          G.fillStyle = `rgba(255,190,120,${0.1 + k * 0.2})`;
          G.fillRect(x + bh * 0.25, y + 3, w - bh * 0.5, Math.max(1, bh * 0.07));
          x += w;
        }
      G.restore();
    };
    const bh = S * 0.043;
    stones([[hx - hw * 0.5, -5], [hx + hw * 0.5, -5], [hx + hw * 0.56, H * 0.17], [hx + hw * 1.12, top - H * 0.03], [hx - hw * 1.12, top - H * 0.03], [hx - hw * 0.56, H * 0.17]], bh, 1);
    stones([[hx - hw * 1.12, sill], [hx + hw * 1.12, sill], [hx + hw * 1.16, fy + 4], [hx - hw * 1.16, fy + 4]], bh * 1.1, 2);
    for (const d of [-1, 1]) stones([[hx + d * hw * 1.08, top], [hx + d * hw * 0.78, top], [hx + d * hw * 0.78, sill], [hx + d * hw * 1.08, sill]], bh, 3 + d);
    // the mouth of the hearth: the fire itself is drawn live
    G.fillStyle = grad(0, top, 0, sill, [[0, "#2a0d08"], [0.5, "#7a2410"], [1, "#ff8a2a"]]);
    G.fillRect(hx - hw * 0.8, top - 1, hw * 1.6, sill - top + 1);
    for (const [y, h, w, c] of [[top - H * 0.032, H * 0.036, 1.22, "#3a1c12"], [top - H * 0.032, H * 0.008, 1.22, "#d9793a"], [sill - H * 0.012, H * 0.026, 1.22, "#4a2a22"], [sill - H * 0.012, H * 0.006, 1.22, "#ffb060"]]) {
      G.fillStyle = c;
      G.fillRect(hx - hw * w, y, hw * w * 2, h);
    }
    for (let i = 0; i < 46; i++) disc(hx + rr(-0.74, 0.74) * hw, sill - H * 0.012 - rr(0, 1) * H * 0.02, S * rr(0.006, 0.014), ["#ff7a22", "#ffb347", "#7a2410", "#3a120c", "#ffe08a"][i % 5]);
    // horseshoes over the fire: the biggest one for luck
    art(hx, H * 0.27, S * 0.0017, [["#1a0c0a", SHOE, 10], ["#c98a4a", SHOE], ["#ffd08a", "M-24 4C-28-22-15-36 0-36", 3]]);
    // tools on the wall
    const rail = H * 0.36;
    for (const [a, b] of [[x0 + S * 0.03, hx - hw * 1.2], [hx + hw * 1.2, x1 - S * 0.03]]) {
      if (b - a < S * 0.06) continue;
      line(G, [[a, rail], [b, rail]], S * 0.009, "#160a08");
      line(G, [[a, rail - S * 0.003], [b, rail - S * 0.003]], S * 0.003, "#c87840");
      for (let x = a + S * 0.03, i = 0; x < b - S * 0.02; x += S * 0.065, i++)
        art(x, rail, S * 0.0009, [
          [["#120806", "M-4-6H4V96H-4z"], ["#a8a0a4", "M-26 90H26V124H-26z"], ["#e8d8d0", "M-26 90H26v8H-26z"]],
          [["#8d8488", "M-3-6C-22 40-14 70-4 86L-14 150M3-6C22 40 14 70 4 86L14 150", 6], ["#e8b080", "M-4-4C-22 40-15 68-6 84", 2]],
          [["#c98a4a", "M-22 60L-26 38C-30 10-16-4 0-4S30 10 26 38L22 60H10L15 36C18 18 10 9 0 9S-18 18-15 36L-10 60z"]],
          [["#120806", "M-4-6H4V70H-4z"], ["#b8aeb0", "M-9 66H9L5 150-5 150z"], ["#f0e0d4", "M-9 66H-2L-2 150-5 150z"]],
        ][i % 4]);
    }
    // the floor of beaten earth, with the light of the fire on it
    poly([[x0 - S * 0.05, fy], [x1 + S * 0.05, fy], [x1 + S * 0.35, H], [x0 - S * 0.35, H]], grad(0, fy, 0, H, [[0, "#7a3a1e"], [1, "#2a120c"]]));
    G.globalCompositeOperation = "lighter";
    halo(hx, fy + H * 0.02, S * 0.5, "255,130,50", 0.4);
    G.globalCompositeOperation = "source-over";
    // molten bronze runs from the hearth to the moulds
    for (const [w, c] of [[1.5, "#2a100a"], [1, "#ff7a1e"], [0.6, "#ffb84a"], [0.22, "#fff0b8"]]) {
      poly([[hx - S * 0.02 * w, sill + H * 0.012], [hx + S * 0.02 * w, sill + H * 0.012], [hx + S * 0.024 * w, fy], [hx + S * 0.09 * w, H], [hx - S * 0.09 * w, H], [hx - S * 0.024 * w, fy]], c);
      for (const d of [-1, 1]) {
        const q = S * 0.011 * w;
        poly([[hx, fy + H * 0.055 - q], [hx + d * S * 0.4, fy + H * 0.055 - q], [hx + d * S * 0.62, H], [hx + d * S * (0.62 - 0.07 * w), H], [hx + d * S * 0.37, fy + H * 0.055 + q], [hx, fy + H * 0.055 + q]], c);
      }
    }
    G.globalCompositeOperation = "lighter";
    halo(hx, H * 0.93, S * 0.45, "255,120,40", 0.5);
    G.globalCompositeOperation = "source-over";
    // the corner posts and the braces of the roof
    for (const [x, d] of [[x0, -1], [x1, 1]]) {
      poly([[x + d * S * 0.01, H * 0.3], [x + d * S * 0.2, H * 0.09], [x + d * S * 0.155, H * 0.09], [x - d * S * 0.005, H * 0.26]], "#4a2416");
      G.fillStyle = grad(x + d * S * 0.032, 0, x - d * S * 0.032, 0, [[0, "#2a1410"], [0.7, "#7a3c20"], [1, "#c06a34"]]);
      G.fillRect(x - S * 0.032, 0, S * 0.064, fy + H * 0.012);
      G.fillStyle = "#160a08";
      for (const y of [0.12, 0.7]) G.fillRect(x - S * 0.036, H * y, S * 0.072, H * 0.016);
    }
    // ---- the near layer: his anvil and his tools, as if he had just stepped out ----
    const N = sheet(W, H, 82),
      g = N.G,
      lamps = [];
    // the beam, and everything that hangs from it
    const by = H * 0.052;
    N.poly([[-60, -10], [W + 60, -10], [W + 60, by], [-60, by]], N.grad(0, 0, 0, by, [[0, "#180b09"], [1, "#4a2416"]]));
    g.fillStyle = "#e08a48";
    g.fillRect(-60, by - S * 0.004, W + 120, S * 0.004);
    for (let i = 0; i < 18; i++) line(g, [[N.rr(0, W), by * N.rr(0.2, 0.8)], [N.rr(0, W), by * N.rr(0.2, 0.8)]].map((p, k, a) => [k ? a[0][0] + S * 0.2 : p[0], a[0][1]]), 1.5, "rgba(12,5,5,.5)");
    const hang = wide ? [0.035, 0.09, 0.205, 0.255, 0.745, 0.795, 0.905, 0.965] : [0.08, 0.2, 0.8, 0.92];
    hang.forEach((u, i) => {
      const y = by + H * (0.035 + 0.05 * hash(i, 8)),
        s = S * (0.0011 + 0.0004 * hash(i, 9));
      line(g, [[u * W, by - 4], [u * W, y]], S * 0.003, "#120807");
      N.art(u * W, y + 40 * s, s, [["#e08a48", SHOE, 5], ["#2a1512", SHOE], ["#8a4a2a", "M-20 2C-24-20-13-32 0-32", 3], ["#e08a48", "M-19-8h3M-11-24h3M9-24h3M17-8h3M-17 10h3M15 10h3", 3]], 1, (hash(i, 4) - 0.5) * 0.3);
    });
    if (wide) {
      const y = H * 0.12;
      for (const u of [0.148, 0.852]) N.lantern(W * u, by, y, S * 0.026, lamps, ["#fff0c0", "#ffa53a", "#a8441a"]);
    }
    // the ground in front
    const gy = (u) => H * (0.945 - 0.03 * Math.pow(Math.abs(u * 2 - 1), 1.6) + 0.004 * Math.sin(u * 30));
    shaded(N, W, H, gy, "#1c0c0a", "rgba(200,96,44,.55)", H * 0.9);
    N.grass(Math.round(W / 14), (u) => gy(u) + (Math.abs(u - 0.5) < 0.27 ? H : 0), S * 0.03, ["#1c0c0a", "#5a2a18", "#9a5226"]);
    // a grindstone, a barrel with iron bars, and a wheel that waits for its cart
    {
      const s = S * (wide ? 0.0013 : 0.001),
        y = gy(0.08) + S * 0.02,
        wheel = (x, r) => {
          for (const [k, c] of [[0.17, "#1c0c0a"], [0.12, "#7a3e20"], [0.025, "#e08a48"]]) {
            g.strokeStyle = c;
            g.lineWidth = r * k;
            g.beginPath();
            g.arc(x, y - r, r * 0.93, 0, PI2);
            g.stroke();
          }
          for (let i = 0; i < 10; i++) line(g, [[x, y - r], [x + Math.cos(i * 0.628 + 0.2) * r * 0.86, y - r + Math.sin(i * 0.628 + 0.2) * r * 0.86]], r * 0.07, i % 2 ? "#5a2c18" : "#7a3e20");
          N.disc(x, y - r, r * 0.17, "#1c0c0a");
          N.disc(x, y - r, r * 0.1, "#e08a48");
        };
      wheel(W * (wide ? 0.052 : 0.05), S * 0.15);
      figure(N, W * (wide ? 0.2 : 0.32), y + S * 0.012, s, "#d9793a", 5, [
        ["#c8b8b4", "M-30-90L-52-214-44-216-18-90z"], ["#8a7a7c", "M-8-90L-6-236 2-236 6-90z"], ["#c8b8b4", "M14-90L40-204 48-202 28-90z"],
        ["#ff8a2a", "M-52-214L-44-216-39-184-47-182zM40-204L48-202 42-176 34-178z"],
        ["#4a2416", "M-48-104Q-60-50-46 0H46Q60-50 48-104z"], ["#7a3e20", "M-48-104Q-60-50-46 0H-18Q-28-50-20-104z"],
        ["#160908", "M-54-84H54v11H-54zM-53-30H53v11H-53z"], ["#1c0c0a", "M-48-106a48 9 0 1 0 96 0a48 9 0 1 0-96 0z"],
      ]);
    }
    // the anvil on its stump, and the shoe that will hang around Valerie's neck
    {
      const s = S * (wide ? 0.0014 : 0.0011),
        x = W * 0.5,
        y = H * 0.985;
      N.halo(x, y - 130 * s, S * 0.2, "255,150,60", 0.55);
      figure(N, x, y, s, "#d9793a", 5, [
        ["#3a1d12", "M-58 0L-50-62H50L58 0z"],
        ["#5e311c", "M-58 0L-50-62H-14L-18 0z"],
        ["#8d6a5a", "M-55-44H55v9H-55z"],
        ["#241a20", "M-46-62L-30-84-26-100C-60-100-96-108-126-128V-136H76V-104C52-104 34-98 30-84L46-62z"],
        ["#6a5a62", "M-126-136H76v9H-120z"],
      ]);
      N.art(x - 14 * s, y - 141 * s, s * 0.95, [["#ff7a22", "M-40 4C-44-8-20-13 0-13S44-8 40 4H26C28-4 12-5 0-5S-28-4-26 4z"], ["#ffe9a8", "M-36 1C-36-8-18-10 0-10S34-8 36 1", 3]]);
      lamps.push({ x: x - 14 * s, y: y - 144 * s, r: S * 0.13, c: "255,140,50" });
      // his hammer rests on the block, still warm
      N.art(x + S * 0.3, y - 2, s * 1.12, [["#160908", "M-8 0L-4-196H9L11 0z"], ["#8a4a26", "M-5 0L-2-196H5L6 0z"], ["#241a20", "M-50-232H52V-184H-50z"], ["#8d7a80", "M-50-232H52V-220H-50z"], ["#e08a48", "M-50-233H52", 3]], 1, 0.2);
      // coal, some of it still glowing
      for (let i = 0; i < 90; i++) {
        const u = N.rr(-1, 1),
          h = (1 - u * u) * S * 0.1 * N.rnd(),
          r = S * N.rr(0.008, 0.02),
          X = W * (wide ? 0.95 : 0.97) + u * S * 0.17,
          Y = H * 0.985 - h,
          hot = i % 11 === 0;
        if (hot) N.halo(X, Y, r * 4, "255,120,40", 0.6);
        N.poly([[X - r, Y], [X - r * 0.4, Y - r * 0.9], [X + r * 0.7, Y - r * 0.7], [X + r, Y + r * 0.3], [X, Y + r * 0.8]], hot ? "#ff9a3a" : ["#1a0e10", "#2a181a", "#120a0c"][i % 3]);
        line(g, [[X - r, Y], [X - r * 0.4, Y - r * 0.9], [X + r * 0.7, Y - r * 0.7]], 1.2, hot ? "#ffe9a8" : "rgba(224,138,72,.55)");
      }
      return { W, H, pic: B.pic, front: N.pic, lamps, S, flags, fire: { x: hx, y: sill - H * 0.014, w: hw * 0.68, h: (sill - top) * 0.95 }, anvil: { x: x - 14 * s, y: y - 146 * s } };
    }
  }
  BG.add("forge", (K) => {
    const { X, R, PI2, glow, sparks } = K;
    const get = painted(paintForge);
    let grey;
    const ember = (M, any) => ({ x: M.fire.x + R(-1, 1) * M.fire.w, y: M.fire.y - (any ? R(0, 0.7) * M.H : R(0, 20)), v: R(26, 80), s: R(0.8, 2.4), f: R(0.5, 1.6), o: R(0, PI2), l: R(0.5, 1), d: R(0.08, 0.2), vx: R(-26, 6) });
    const strike = (s, M, n) => {
      s.hit = 1;
      for (let i = 0; i < n; i++) {
        const a = R(-Math.PI * 0.96, -Math.PI * 0.04),
          v = R(160, 560);
        s.sp.push({ x: M.anvil.x * (K.W / M.W), y: M.anvil.y * (K.H / M.H), vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: R(0.5, 1.3), L: 1.3, w: R(1, 2.4) });
      }
    };
    return {
      fps: 30,
      init() {
        grey = grey || puff("120,84,84");
        return { em: null, sp: [], next: 1.5, beat: 0, hit: 0, flare: 0 };
      },
      burst(s) {
        s.flare = 1;
        s.fire = 3;
      },
      draw(s, dt) {
        const M = get();
        if (!show(K, M)) return;
        const { W, H, T } = K,
          fx = W / M.W,
          fy = H / M.H,
          U = Math.min(W, H);
        s.em = s.em || Array.from({ length: K.count(16000, 34, 80) }, () => ember(M, true));
        X.save();
        X.scale(fx, fy);
        // home, and its flags
        for (const [i, f] of M.flags.slice(0, 3).entries()) {
          const u = M.S * 0.016,
            w = Math.sin(T * 2.4 + i) * u * 0.14;
          X.fillStyle = "#c8323e";
          X.beginPath();
          X.moveTo(f[0], f[1] - u);
          X.quadraticCurveTo(f[0] + u * 0.6, f[1] - u + w, f[0] + u * 1.2, f[1] - u * 0.62 + w);
          X.lineTo(f[0], f[1] - u * 0.3);
          X.fill();
        }
        smokeUp(X, grey, { x: M.W * 0.045, y: M.H * 0.7, u: M.S * 0.04 }, 0, T, 0.35);
        smokeUp(X, grey, { x: M.W * 0.885, y: M.H * 0.6, u: M.S * 0.03 }, 1, T, 0.3);
        s.flare = Math.max(0, s.flare - dt * 0.5);
        blaze(X, M.fire.x, M.fire.y, M.fire.w * (1 + s.flare * 0.12), M.fire.h * (0.82 + s.flare * 0.35), T);
        X.restore();
        X.globalCompositeOperation = "lighter";
        glow(M.fire.x * fx, (M.fire.y - M.fire.h * 0.4) * fy, U * 0.55, "#ff7a1e", 0.16 + 0.05 * Math.sin(T * 6.1) + 0.04 * Math.sin(T * 2.3) + s.flare * 0.3);
        for (const e of s.em) {
          e.y -= e.v * dt;
          e.x += (e.vx + Math.sin(T * e.f + e.o) * 16) * dt;
          e.l -= e.d * dt;
          if (e.l <= 0 || e.y < -10) Object.assign(e, ember(M, false));
          const f = 0.6 + 0.4 * Math.sin(T * e.f * 3 + e.o),
            c = e.l > 0.6 ? "255,214,120" : e.l > 0.3 ? "255,140,40" : "210,60,20";
          X.fillStyle = `rgba(${c},${Math.min(1, e.l * 1.6) * f})`;
          X.beginPath();
          X.arc(e.x * fx, e.y * fy, e.s, 0, PI2);
          X.fill();
        }
        // three blows, and a rest
        s.next -= dt;
        if (s.fire) {
          strike(s, M, 60);
          s.fire--;
        }
        if (s.next <= 0) {
          strike(s, M, 26);
          s.beat = (s.beat + 1) % 3;
          s.next = s.beat ? 0.75 : R(3.5, 6);
        }
        s.hit = Math.max(0, s.hit - dt * 2.4);
        glow(M.anvil.x * fx, M.anvil.y * fy, U * 0.24, "#ffd28a", s.hit * 0.7);
        sparks(s.sp, dt, 520, (k) => (k > 0.6 ? "#fff2c4" : k > 0.3 ? "#ffb14a" : "#ff5a1a"));
        X.globalCompositeOperation = "source-over";
      },
    };
  });

  // ---------- Holy Sacrifice: the temple of candles, one for every life that was given for another ----------
  function paintTemple(W, H) {
    const B = sheet(W, H, 91),
      { G, grad, halo, poly, disc, art } = B,
      S = Math.min(W, H),
      wide = W / H > 1.15,
      cx = W * 0.5,
      fy = H * 0.7,
      st = { lit: "#ffffff", wall: "#f8efdc", dark: "#e0cda4", deep: "#c0a474", gold: "#d9a92e" };
    // ---- the morning outside: sky, clouds, the peaks of Olympus ----
    G.fillStyle = grad(0, 0, 0, fy, [[0, "#a9cdec"], [0.4, "#dfe9ee"], [0.75, "#ffedc4"], [1, "#ffd99a"]]);
    G.fillRect(0, 0, W, H);
    const sy = H * 0.34;
    halo(cx, sy, Math.max(W, H) * 0.62, "255,246,206", 1);
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * PI2 + 0.06,
        w = 0.028 + 0.03 * hash(i, 2),
        L = Math.hypot(W, H);
      G.fillStyle = `rgba(255,255,240,${0.13 + 0.14 * hash(i, 3)})`;
      G.beginPath();
      G.moveTo(cx, sy);
      G.lineTo(cx + Math.cos(a - w) * L, sy + Math.sin(a - w) * L);
      G.lineTo(cx + Math.cos(a + w) * L, sy + Math.sin(a + w) * L);
      G.fill();
    }
    for (const [u, y, w] of [[0.07, 0.38, 0.36], [0.27, 0.46, 0.24], [0.74, 0.44, 0.26], [0.95, 0.36, 0.38]]) {
      const x = u * W,
        t = y * H,
        k = w * S;
      poly([[x - k, fy], [x - k * 0.4, t + k * 0.36], [x, t], [x + k * 0.3, t + k * 0.24], [x + k, fy]], "#c9c0d6");
      poly([[x, t], [x + k * 0.3, t + k * 0.24], [x + k, fy], [x + k * 0.12, fy], [x + k * 0.03, t + k * 0.4]], "#aca4c8");
      poly([[x - k * 0.3, t + k * 0.27], [x, t], [x + k * 0.3, t + k * 0.24], [x + k * 0.16, t + k * 0.23], [x + k * 0.07, t + k * 0.38], [x - k * 0.04, t + k * 0.2], [x - k * 0.14, t + k * 0.36]], "#ffffff");
    }
    B.clouds(H * 0.63, S * 0.06, "#fffdf6", "#f2cfa8", 0.6);
    B.clouds(H * 0.685, S * 0.065, "#ffffff", "#f6dcb6", 0.5);
    // ---- the temple: a round of columns, open to the light ----
    // the floor of marble
    const vy = H * 0.52,
      sz = S * 0.15;
    G.fillStyle = "#fffaf0";
    G.fillRect(0, fy, W, H);
    const X0 = (k, y) => cx + (k * sz * (y - vy)) / (H - vy) * 1.5;
    for (let j = 0; j < 10; j++) {
      const f = (t) => fy + (H * 1.02 - fy) * Math.pow(t / 10, 1.8),
        y0 = f(j),
        y1 = f(j + 1),
        kn = Math.ceil(W / sz / ((y0 - vy) / (H - vy)) / 2) + 1;
      for (let k = -kn; k < kn; k++) if ((k + j) & 1) poly([[X0(k, y0), y0], [X0(k + 1, y0), y0], [X0(k + 1, y1), y1], [X0(k, y1), y1]], "#ecd9b0");
    }
    G.fillStyle = grad(0, fy, 0, H, [[0, "rgba(214,170,100,.55)"], [0.3, "rgba(255,240,210,0)"], [1, "rgba(214,176,110,.25)"]]);
    G.fillRect(0, fy, W, H);
    // the light of the candles lies on the marble
    halo(cx, fy + H * 0.06, S * 0.6, "255,226,150", 0.6);
    // columns in two ranks, and the ring of the roof above them
    const ranks = wide ? [[0.335, 0.034, 0.7], [0.235, 0.045, 0.725], [0.115, 0.058, 0.755]] : [[0.3, 0.032, 0.7], [0.14, 0.045, 0.73]];
    const roof = (h, dy) => {
      G.beginPath();
      G.moveTo(-10, -10);
      G.lineTo(-10, H * (0.02 + dy));
      G.quadraticCurveTo(cx, H * (0.26 + dy), W + 10, H * (0.02 + dy));
      G.lineTo(W + 10, -10);
    };
    for (const [u, w, y] of ranks)
      for (const d of [-1, 1]) B.column(cx + d * (0.5 - u) * W, H * (0.075 + 0.075 * u * 2.2), H * y, S * w * 1.25, st);
    for (const [dy, c] of [[0.045, "#c0a474"], [0.036, "#fff7e6"], [0.012, "#d9a92e"], [0.004, "#f6e9ce"], [-0.05, "#fffaf0"]]) {
      roof(0, dy);
      G.fillStyle = c;
      G.fill();
    }
    for (let i = 0; i <= 40; i++) {
      const u = i / 40,
        y = H * (0.02 + 0.48 * u * (1 - u));
      disc(u * W, y - H * 0.018, S * 0.008, "#d9a92e");
      disc(u * W, y - H * 0.019, S * 0.0045, "#fff3c4");
    }
    // ---- the steps with the thousand candles ----
    const pw = S * (wide ? 0.44 : 0.42),
      rows = 6,
      sh = H * 0.043,
      flames = [];
    halo(cx, fy - sh * 3, S * 0.55, "255,214,120", 0.85);
    for (let j = 0; j < rows; j++) {
      const w = pw * (1 - j * 0.145),
        y = fy + H * 0.035 - j * sh;
      G.fillStyle = grad(cx - w, 0, cx + w, 0, [[0, "#ffffff"], [0.5, "#fff3d8"], [1, "#e0cda4"]]);
      G.fillRect(cx - w, y - sh, w * 2, sh);
      G.fillStyle = "#ffffff";
      G.fillRect(cx - w, y - sh, w * 2, sh * 0.16);
      G.fillStyle = "rgba(190,150,80,.5)";
      G.fillRect(cx - w, y - sh * 0.1, w * 2, sh * 0.1);
    }
    for (let j = rows - 1; j >= 0; j--) {
      const w = pw * (1 - j * 0.145),
        y = fy + H * 0.035 - (j + 1) * sh,
        in_ = j === rows - 1 ? 0 : w - pw * 0.145,
        n = Math.round((w * 2) / (S * 0.03));
      for (let i = 0; i <= n; i++) {
        const x = cx - w * 0.96 + (i / n) * w * 1.92,
          s = S * (0.017 + 0.013 * hash(i, j + 5));
        if (j < rows - 1 && Math.abs(x - cx) < in_ * 0.0) continue;
        const yy = y + sh * 0.1;
        G.fillStyle = grad(x - s * 0.24, 0, x + s * 0.24, 0, [[0, "#fffdf4"], [1, "#e2bf8a"]]);
        G.fillRect(x - s * 0.24, yy - s, s * 0.48, s);
        flames.push({ x, y: yy - s, s: s * 0.62 });
      }
    }
    // the great flame on top, and the halo behind it
    const gy = fy + H * 0.035 - rows * sh;
    art(cx, gy, S * 0.0011, [["#a87416", "M-46 0Q-40-26-12-30V-40H12V-30Q40-26 46 0z"], ["#fff0b8", "M-46 0Q-40-26-12-30V-40H-2V-30Q-26-24-30 0z"], ["#a87b1a", "M-60-44H60Q50-66 0-66T-60-44z"], ["#f0c850", "M-60-44H60V-52H-60z"]]);
    // ---- the near layer: two great columns, their candles, and one that knows better ----
    const N = sheet(W, H, 92),
      g = N.G,
      lamps = [],
      cw = Math.min(W * 0.062, H * 0.105);
    for (const d of [-1, 1]) {
      const X = (u) => (d < 0 ? u : W - u);
      N.column(X(cw * 0.5), -cw * 0.1, H * 0.985, cw, st);
      // a garland of olive winds around it
      for (let i = 0; i < 30; i++) {
        const t = i / 30,
          y = H * (0.02 + t * 0.62),
          a = t * 15 + (d > 0 ? 1.4 : 0),
          x = X(cw * 0.5 + Math.sin(a) * cw * 0.58);
        if (Math.cos(a) < -0.25) continue;
        for (let k = 0; k < 3; k++) N.art(x + N.rr(-0.1, 0.1) * cw, y + N.rr(-0.1, 0.1) * cw, cw * 0.0085, [[["#7f9a5a", "#a9bd78", "#5f7d48"][k], "M0 0C6-14 20-18 32-14 26-2 12 6 0 0z"]], k % 2 ? 1 : -1, a + k);
        if (i % 5 === 2) N.disc(x, y + cw * 0.1, cw * 0.06, "#d9a92e");
      }
      // white cloth, gathered at the top
      const tw = S * 0.3;
      for (let i = 6; i >= 0; i--) {
        const k = i / 6;
        g.fillStyle = ["#ffffff", "#f6ead0", "#fffaf0", "#ead9b4"][i % 4];
        g.beginPath();
        g.moveTo(X(-10), -10);
        g.lineTo(X(cw + tw * (0.35 + k * 0.65)), -10);
        g.quadraticCurveTo(X(cw * 0.8 + tw * 0.4 * k), H * (0.06 + 0.13 * k), X(-10), H * (0.09 + 0.2 * k));
        g.fill();
      }
      line(g, Array.from({ length: 16 }, (_, i) => [X(-10 + ((cw + tw + 10) * i) / 15), H * (0.29 - 0.3 * Math.sqrt(i / 15))]), S * 0.004, "#d9a92e");
    }
    const gy2 = (u) => H * (0.985 - 0.05 * Math.pow(Math.abs(u * 2 - 1), 1.7));
    // drifts of snow on the threshold
    N.ground((u) => gy2(u) - H * 0.006 * Math.sin(u * 19), "#e6e4f0", 120);
    N.ground((u) => gy2(u) + H * 0.01 + H * 0.008 * Math.sin(u * 13 + 1), "#ffffff", 120);
    const cand = [];
    for (let i = 0; i < (wide ? 24 : 11); i++) {
      const u = i % 2 ? 1 - N.rr(0.0, wide ? 0.25 : 0.2) : N.rr(0.05, wide ? 0.32 : 0.35);
      cand.push([u, N.rr(0.028, 0.06)]);
    }
    cand.sort((a, b) => a[1] - b[1]);
    for (const [u, s] of cand) N.candle(u * W, gy2(u) + S * 0.02, S * s, "#fffaf0", null, 0.32);
    // the one that burns upside down, as if it were making fun of the rest
    {
      const x = W * (wide ? 0.905 : 0.86),
        y = H * 0.5,
        s = S * 0.062;
      line(g, [[x, H * 0.02], [x, y]], S * 0.0028, "#b98a3a");
      N.art(x, y, s / 60, [["#d9a92e", "M-26 0H26L18 12H-18z"], ["#fff0b8", "M-26 0H-4L-6 12H-18z"]]);
      g.fillStyle = N.grad(x - s * 0.22, 0, x + s * 0.22, 0, [[0, "#fffdf4"], [1, "#e2bf8a"]]);
      g.fillRect(x - s * 0.22, y + s * 0.18, s * 0.44, s);
      N.flame(x, y + s * 1.22, s * 0.7, -1, 0.7);
      lamps.push({ x, y: y + s * 1.5, r: s * 2.4, c: "255,206,120" });
    }
    return { W, H, pic: B.pic, front: N.pic, lamps, S, flames, great: { x: cx, y: gy - S * 0.045 }, sun: { x: cx, y: sy } };
  }
  BG.add("martyr", (K) => {
    const { X, R, PI2, glow } = K;
    const get = painted(paintTemple);
    let tip, plume;
    const feather = (any, extra) => ({ x: R(0, 1) * K.W, y: any ? R(-0.1, 1) * K.H : R(-0.3, -0.05) * K.H, s: R(14, 28), v: R(14, 32), f: R(0.8, 1.5), o: R(0, PI2), a: R(18, 40), r: R(-0.6, 0.6), t: 0, extra });
    // a feather and a flame are painted once and only copied after that
    const sprites = () => {
      plume = BG.paint.canvas(64, 128);
      let g = plume.getContext("2d");
      g.translate(32, 60);
      for (const [c, d, w] of [["#e6d3a2", "M0-54C28-32 24 22 0 44-24 22-28-32 0-54z"], ["#ffffff", "M0-50C24-30 20 20 0 40-20 20-24-30 0-50z"], ["#cdb680", "M0-50V60", 2], ["#ecdfbe", "M0-30l14-8M0-30l-14-8M0-14l17-9M0-14l-17-9M0 2l16-9M0 2l-16-9M0 18l12-8M0 18l-12-8", 1.6]]) {
        g.fillStyle = g.strokeStyle = c;
        g.lineWidth = w || 1;
        w ? g.stroke(new Path2D(d)) : g.fill(new Path2D(d));
      }
      tip = BG.paint.canvas(40, 60);
      g = tip.getContext("2d");
      g.translate(20, 54);
      for (const [c, d] of [["#ff9a2e", "M0 2C-13 0-15-14-7-26-3-34 0-40 1-48 8-36 16-24 13-10 11 0 6 2 0 2z"], ["#fff0b0", "M0 1C-7 0-7-10-3-17 0-22 1-25 1-29 6-22 9-15 7-7 6 0 3 1 0 1z"]]) {
        g.fillStyle = c;
        g.fill(new Path2D(d));
      }
    };
    return {
      fps: 30,
      init() {
        if (!tip) sprites();
        return {
          fe: Array.from({ length: Math.round(Math.max(5, Math.min(12, K.W / 150))) }, () => feather(true)),
          mo: Array.from({ length: K.count(15000, 30, 80) }, () => ({ x: R(0, K.W), y: R(0, K.H), s: R(0.6, 2), v: R(3, 10), o: R(0, PI2) })),
          flash: 0,
        };
      },
      burst(s) {
        s.flash = 1;
        for (let i = 0; i < 9; i++) s.fe.push(feather(false, true));
      },
      draw(s, dt) {
        const M = get();
        if (!show(K, M)) return;
        const { W, H, T } = K,
          fx = W / M.W,
          fy = H / M.H,
          U = Math.min(W, H);
        // beams that turn slowly around the sun
        X.save();
        X.translate(M.sun.x * fx, M.sun.y * fy);
        X.rotate(T * 0.02);
        const L = Math.hypot(W, H) * 0.7;
        X.fillStyle = "#fffbe4";
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * PI2,
            w = 0.05 + 0.02 * Math.sin(T * 0.5 + i * 1.7);
          X.globalAlpha = 0.1 + 0.07 * Math.sin(T * 0.4 + i * 2.3);
          X.beginPath();
          X.moveTo(0, 0);
          X.lineTo(Math.cos(a - w) * L, Math.sin(a - w) * L);
          X.lineTo(Math.cos(a + w) * L, Math.sin(a + w) * L);
          X.fill();
        }
        X.restore();
        X.globalAlpha = 1;
        // every candle has a flame of its own
        for (const [i, f] of M.flames.entries()) {
          const h = f.s * (1.75 + 0.3 * Math.sin(T * 7 + i * 1.9) + 0.15 * Math.sin(T * 13 + i)) * fy,
            w = f.s * 1.15 * fx;
          X.drawImage(tip, f.x * fx - w / 2 + Math.sin(T * 3 + i) * f.s * 0.08, f.y * fy - h * 0.92, w, h);
        }
        const gh = U * (0.12 + 0.008 * Math.sin(T * 6) + 0.006 * Math.sin(T * 9.7));
        glow(M.great.x * fx, M.great.y * fy - gh * 0.4, U * 0.24, "#ffe08a", 0.3 + 0.1 * Math.sin(T * 1.3));
        X.drawImage(tip, M.great.x * fx - gh * 0.33, M.great.y * fy - gh * 0.88, gh * 0.66, gh);
        // the halo of all of them
        X.strokeStyle = "#e6b22e";
        X.lineWidth = 3;
        for (const k of [1, 1.13]) {
          X.globalAlpha = (k > 1 ? 0.25 : 0.55) + 0.12 * Math.sin(T * 1.3 + k * 4);
          X.beginPath();
          X.arc(M.great.x * fx, M.great.y * fy - gh * 0.42, U * 0.105 * k, 0, PI2);
          X.stroke();
        }
        X.fillStyle = "#c9962a";
        for (const m of s.mo) {
          m.y -= m.v * dt;
          m.x += Math.sin(T * 0.6 + m.o) * 4 * dt;
          if (m.y < -4) (m.y = H + 4), (m.x = R(0, W));
          X.globalAlpha = 0.2 + 0.45 * Math.abs(Math.sin(T * 1.5 + m.o));
          X.beginPath();
          X.arc(m.x, m.y, m.s, 0, PI2);
          X.fill();
        }
        X.globalAlpha = 0.95;
        for (let i = s.fe.length - 1; i >= 0; i--) {
          const f = s.fe[i],
            sw = Math.sin((f.t += dt) * f.f + f.o);
          f.y += f.v * dt;
          f.x += sw * f.a * dt;
          if (f.y > H + 60) {
            if (f.extra) {
              s.fe.splice(i, 1);
              continue;
            }
            Object.assign(f, feather(false));
          }
          X.save();
          X.translate(f.x, f.y);
          X.rotate(sw * 0.7 + f.r);
          X.scale(0.35 + 0.65 * Math.abs(Math.cos(f.t * f.f * 0.5 + f.o)), 1);
          X.drawImage(plume, -f.s * 0.6, -f.s * 1.1, f.s * 1.2, f.s * 2.4);
          X.restore();
        }
        if (s.flash > 0) {
          s.flash = Math.max(0, s.flash - dt * 0.8);
          X.globalAlpha = s.flash * 0.8;
          X.fillStyle = "#fff8dc";
          X.fillRect(0, 0, W, H);
        }
        X.globalAlpha = 1;
      },
    };
  });

  // ---------- The King's Guard: the bridge of Placadonis, which nobody has passed in thirty years ----------
  const CROWN = "M-22 16l-5-34 15 12L0-26 12-6l15-12-5 34z";
  const crownShape = new Path2D(CROWN + "M-22 21H22v6H-22z");
  const HALBERD = [
    ["#3a2230", "M-3 0V-330H3V0z"],
    ["#9a6a4a", "M-3 0V-330H0V0z"],
    ["#c9a74a", "M-6-286H6v5H-6zM-6-276H6v4H-6z"],
    ["#dbe5fa", "M-5-330L0-392 5-330z"],
    ["#8d9fcc", "M0-330V-392L5-330z"],
    ["#dbe5fa", "M4-326C26-350 44-336 48-308 44-284 26-276 4-290z"],
    ["#8d9fcc", "M48-308C44-284 26-276 4-290 24-290 38-298 48-308z"],
    ["#b8c6e8", "M-4-320L-32-310-4-298z"],
  ];
  const guardShield = (B, x, y, s, turn = 0) =>
    B.art(x, y, s, [
      ["#071028", "M-50-68Q0-86 50-68V8Q48 58 0 88-48 58-50 8z"],
      ["#c9a74a", "M-46-63Q0-80 46-63V6Q44 53 0 81-44 53-46 6z"],
      ["#2f5bd0", "M-39-56Q0-70 39-56V5Q37 45 0 70-37 45-39 5z"],
      ["#1a3685", "M0-66Q22-64 39-56V5Q37 45 0 70z"],
      ["#f0cf63", CROWN + "M-22 21H22v6H-22z"],
      ["#e6eeff", "M-38-54Q-20-62 0-64V-58Q-20-56-33-49V4Q-32 26-22 40-37 26-38 5z"],
    ], 1, turn);
  function paintBridge(W, H) {
    const B = sheet(W, H, 101),
      { G, pic, rr, grad, halo, poly, disc, art, ground } = B,
      S = Math.min(W, H),
      wide = W / H > 1.15,
      cx = W / 2,
      wy = H * 0.63; // the water of the moat
    G.fillStyle = grad(0, 0, 0, wy, [[0, "#050a20"], [0.4, "#0f2050"], [0.75, "#2b4a96"], [1, "#86a0dc"]]);
    G.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) {
      G.globalAlpha = rr(0.15, 0.95) * (0.4 + 0.6 * hash(i, 1));
      const s = rr(0.7, 2.2);
      G.fillStyle = i % 6 ? "#dfe8ff" : "#ffe6a8";
      G.fillRect(rr(0, W), rr(0, 1) ** 1.3 * H * 0.5, s, s);
    }
    G.globalAlpha = 1;
    // a crown of stars stands over the city
    const kx = W * (wide ? 0.2 : 0.24),
      ky = H * 0.2,
      kk = S * 0.0034,
      K = [[-24, 18], [-28, -18], [-13, -3], [0, -27], [13, -3], [28, -18], [24, 18]].map(([x, y]) => [kx + (x * 0.97 - y * 0.2) * kk, ky + (y * 0.97 + x * 0.2) * kk]);
    halo(kx, ky, S * 0.24, "240,207,120", 0.16);
    line(G, [...K, K[0]], Math.max(1, S * 0.0014), "rgba(255,232,170,.4)");
    for (const [x, y] of K) {
      halo(x, y, S * 0.022, "255,226,150", 0.8);
      disc(x, y, S * 0.0034, "#fffbe8");
    }
    // the moon, high on the other side
    const mx = W * (wide ? 0.82 : 0.8),
      my = H * 0.17,
      mr = S * 0.062;
    halo(mx, my, mr * 7, "180,204,255", 0.42);
    disc(mx, my, mr, "#f4f6ff");
    for (const [x, y, r] of [[-0.35, -0.3, 0.22], [0.3, 0.12, 0.3], [-0.15, 0.42, 0.15]]) disc(mx + x * mr, my + y * mr, r * mr, "rgba(130,150,215,.35)");
    for (let i = 0; i < 30; i++) {
      const y = H * rr(0.26, 0.52);
      G.globalAlpha = rr(0.08, 0.3);
      disc(rr(0, W), y, W * rr(0.06, 0.24), i % 3 ? "#14265c" : "#a9bdf0", H * rr(0.003, 0.011));
    }
    G.globalAlpha = 1;
    const ridge = (base, amp, f, seed) => (u) => H * (base - amp * (0.4 * crest(u * f + seed, seed) + 0.6 * noise(u * f * 0.6 + seed, 2)));
    ground(ridge(0.61, 0.24, 6, 3), "#3a569c", 160);
    ground(ridge(0.62, 0.15, 8, 7), "#26407f", 160);
    // ---- the city behind its wall ----
    const c = { lit: "#7f97d4", wall: "#4a62a8", dark: "#22346e", roof: "#143f63", roofLit: "#2f86a0", win: "#ffd67a", off: "#182656", glow: "255,204,110", gate: "#0a1433" },
      cs = S * (wide ? 0.53 : 0.52),
      by = H * 0.56;
    halo(cx, H * 0.36, S * 0.6, "150,180,255", 0.35);
    const flags = B.castle(cx, by, cs, c, { lit: 0.42 });
    for (const [u, h, w] of [[0.05, 0.2, 0.05], [0.13, 0.27, 0.06], [0.22, 0.19, 0.045], [0.29, 0.25, 0.05]])
      for (const d of [-1, 1]) {
        const x = cx + d * (0.5 - u) * W,
          k = S * h * (0.86 + 0.28 * hash(u * 100, d + 3));
        B.tower(x, by + H * 0.02, S * w, k, S * w * 1.9, c, { lit: 0.4 });
        flags.push([x, by + H * 0.02 - k - S * w * 2.06]);
      }
    // the great wall
    const w1 = { lit: "#6d86c6", wall: "#3c5398", dark: "#182656" };
    B.wall(-10, W + 10, wy, H * 0.145, w1);
    for (let j = 0; j < 7; j++)
      for (let x = (j % 2) * S * 0.022; x < W; x += S * 0.044) {
        const h = hash((x / 3) | 0, j);
        if (h < 0.42) continue;
        G.fillStyle = h > 0.75 ? "rgba(150,176,240,.16)" : "rgba(8,16,44,.2)";
        G.fillRect(x, wy - H * 0.137 + j * H * 0.0195, S * 0.04, H * 0.017);
      }
    const banners = [];
    for (const u of wide ? [0.045, 0.145, 0.245] : [0.06, 0.2])
      for (const d of [-1, 1]) banners.push({ x: cx + d * (0.5 - u) * W, y: wy - H * 0.13, w: S * 0.058, h: H * 0.105 });
    // the gatehouse
    const gw = S * 0.105; // half the width of the gate
    for (const d of [-1, 1]) {
      const x = cx + d * gw * 1.95,
        w = gw * 1.35,
        h = H * 0.27;
      B.tower(x, wy + H * 0.004, w, h, 0, { ...c, lit: "#93abe4", wall: "#566fb6", dark: "#22346e" }, { lit: 0.6, rows: 3 });
      banners.push({ x, y: wy - h * 0.62, w: gw * 0.85, h: H * 0.135 });
    }
    G.fillStyle = grad(0, wy - H * 0.215, 0, wy, [[0, "#6a83c8"], [1, "#2a3e80"]]);
    G.fillRect(cx - gw * 1.3, wy - H * 0.215, gw * 2.6, H * 0.215);
    for (let i = 0; i < 5; i++) G.fillRect(cx - gw * 1.3 + i * gw * 0.56, wy - H * 0.238, gw * 0.36, H * 0.03);
    const arch = (k, t) => {
      G.beginPath();
      G.moveTo(cx - gw * k, wy + 2);
      G.lineTo(cx - gw * k, wy - t * 0.55);
      G.quadraticCurveTo(cx - gw * k * 0.9, wy - t * 0.94, cx, wy - t);
      G.quadraticCurveTo(cx + gw * k * 0.9, wy - t * 0.94, cx + gw * k, wy - t * 0.55);
      G.lineTo(cx + gw * k, wy + 2);
    };
    const gt = H * 0.165;
    for (const [k, t, col] of [[1.12, gt * 1.09, "#0f1c46"], [1.05, gt * 1.05, "#c9a74a"], [0.97, gt * 1.01, "#0f1c46"]]) {
      arch(k, t);
      G.fillStyle = col;
      G.fill();
    }
    arch(0.92, gt * 0.97);
    G.save();
    G.clip();
    // light and a street behind the bars
    G.fillStyle = grad(0, wy - gt, 0, wy, [[0, "#7a4a2a"], [0.4, "#ffb84e"], [1, "#fff0b8"]]);
    G.fillRect(cx - gw, wy - gt, gw * 2, gt + 4);
    for (const [x, s] of [[-0.75, 0.5], [0.72, 0.55], [-0.42, 0.36], [0.4, 0.34]]) B.house(cx + x * gw, wy - gt * 0.04, gw * s, gw * s * 1.05, { lit: "#a86a34", dark: "#7a4424", roof: "#5a2c20", roofLit: "#8a4a28", win: "#fff3c4", off: "#5a2c20" }, true);
    // the portcullis, half raised
    for (let i = -5; i <= 5; i++) {
      G.fillStyle = "#0b1536";
      const x = cx + (i * gw) / 5.4,
        y = wy - gt * 0.42;
      G.fillRect(x - gw * 0.028, wy - gt, gw * 0.056, y - wy + gt);
      poly([[x - gw * 0.05, y], [x + gw * 0.05, y], [x, y + gw * 0.13]], "#0b1536");
    }
    for (const y of [0.88, 0.72, 0.54]) G.fillRect(cx - gw, wy - gt * y, gw * 2, gw * 0.05);
    G.restore();
    art(cx, wy - H * 0.193, S * 0.0011, [["#0f1c46", CROWN, 8], ["#f0cf63", CROWN + "M-22 21H22v6H-22z"]]);
    // ---- the moat holds the whole city a second time ----
    const q = pic.width / W,
      depth = H - wy;
    for (let y = 0; y < depth; y += 2) {
      const src = wy - (y + 2) * 1.5;
      if (src > 0) G.drawImage(pic, 0, src * q, W * q, 3 * q, Math.sin(y * 0.31) * (0.8 + y * 0.03) + Math.sin(y * 0.11) * y * 0.015, wy + y, W, 2.6);
    }
    G.fillStyle = grad(0, wy, 0, H, [[0, "rgba(140,170,240,.2)"], [0.12, "rgba(12,26,72,.35)"], [1, "rgba(4,9,30,.8)"]]);
    G.fillRect(0, wy, W, depth);
    for (let i = 0; i < 150; i++) {
      const t = rr(0, 1) ** 1.5,
        m = i % 3 === 0;
      G.globalAlpha = rr(0.12, 0.5);
      disc(m ? mx + rr(-1, 1) * mr * (0.6 + t * 1.6) : rr(0, W), wy + t * depth, S * rr(0.01, 0.045) * (0.6 + t), i % 5 ? "#a9c0ff" : "#ffd67a", 0.7 + t);
    }
    G.globalAlpha = 1;
    // ---- the bridge ----
    const E = (t) => gw * 0.98 + (W * (wide ? 0.3 : 0.42) - gw) * Math.pow(t, 1.25), // half its width, t from the gate to our feet
      Y = (t) => wy + (H * 1.02 - wy) * Math.pow(t, 1.1);
    const strip = (a, b, col) => {
      G.fillStyle = col;
      G.beginPath();
      for (let i = 0; i <= 30; i++) G.lineTo(cx + a(i / 30), Y(i / 30));
      for (let i = 30; i >= 0; i--) G.lineTo(cx + b(i / 30), Y(i / 30));
      G.fill();
    };
    strip((t) => -E(t), E, grad(0, wy, 0, H, [[0, "#c9b088"], [0.22, "#6f82bc"], [1, "#2c3f7c"]]));
    for (let j = 0; j < 13; j++) {
      const t0 = Math.pow(j / 13, 1.35),
        t1 = Math.pow((j + 1) / 13, 1.35);
      for (let i = 0; i < 8; i++) {
        const o = (j % 2) * 0.5,
          p = (k, t) => [cx + (((k + o) / 8) * 2 - 1) * E(t), Y(t)],
          h = hash(i, j);
        if (i + o + 1 > 8) continue;
        poly([p(i + 0.04, t0), p(i + 0.96, t0), p(i + 0.96, t1 - 0.006), p(i + 0.04, t1 - 0.006)], h > 0.55 ? "rgba(170,192,248,.17)" : h > 0.25 ? "rgba(8,16,48,.16)" : "rgba(8,16,48,.3)");
      }
    }
    // the light of the gate falls towards us
    G.globalCompositeOperation = "lighter";
    G.fillStyle = grad(0, wy, 0, H * 0.97, [[0, "rgba(255,196,96,.42)"], [0.5, "rgba(255,170,70,.16)"], [1, "rgba(255,170,70,0)"]]);
    G.beginPath();
    G.moveTo(cx - gw * 0.85, wy);
    G.lineTo(cx + gw * 0.85, wy);
    G.lineTo(cx + E(1) * 0.55, H);
    G.lineTo(cx - E(1) * 0.55, H);
    G.fill();
    halo(cx, wy - gt * 0.3, S * 0.26, "255,200,100", 0.3);
    G.globalCompositeOperation = "source-over";
    // its walls, and a lantern on every pier
    const lights = [];
    for (const d of [-1, 1]) {
      strip((t) => d * E(t), (t) => d * E(t) * (1.09 + 0.02 * t), "#13214f");
      G.fillStyle = grad(0, wy, 0, H, [[0, "#8ea6e2"], [1, "#4a62a8"]]);
      G.beginPath();
      for (let i = 0; i <= 30; i++) G.lineTo(cx + d * E(i / 30), Y(i / 30) - S * (0.012 + 0.07 * (i / 30)));
      for (let i = 30; i >= 0; i--) G.lineTo(cx + d * E(i / 30) * 1.09, Y(i / 30) - S * (0.012 + 0.07 * (i / 30)));
      G.fill();
      G.fillStyle = grad(0, wy, 0, H, [[0, "#4a62a8"], [1, "#22346e"]]);
      G.beginPath();
      for (let i = 0; i <= 30; i++) G.lineTo(cx + d * E(i / 30), Y(i / 30) - S * (0.011 + 0.07 * (i / 30)));
      for (let i = 30; i >= 0; i--) G.lineTo(cx + d * E(i / 30), Y(i / 30));
      G.fill();
      for (const t of [0.06, 0.17, 0.32, 0.52, 0.78]) {
        const x = cx + d * E(t) * 1.05,
          y = Y(t),
          s = S * (0.05 + 0.2 * t);
        G.fillStyle = grad(x - s * 0.22, 0, x + s * 0.22, 0, [[0, "#8ea6e2"], [0.4, "#5a72b8"], [1, "#22346e"]]);
        G.fillRect(x - s * 0.2, y - s * 0.62, s * 0.4, s * 0.72);
        G.fillStyle = "#a9bdf0";
        G.fillRect(x - s * 0.26, y - s * 0.68, s * 0.52, s * 0.09);
        // an iron lantern
        halo(x, y - s * 0.95, s * 1.1, "255,196,96", 0.4);
        art(x, y - s * 0.68, s / 100, [["#071028", "M-16 0H16L12-7H-12zM-13-42H13L0-60z"], ["#ffcf6a", "M-11-7H11V-40H-11z"], ["#fff6d0", "M-5-9H5V-34H-5z"], ["#071028", "M-12-7V-41M12-7V-41M0-7V-41", 2.4]]);
        lights.push({ x, y: y - s * 0.93, r: s });
      }
    }
    // ---- the near layer: halberds, shields, and the banners of the guard ----
    const N = sheet(W, H, 102),
      g = N.G,
      lamps = [];
    const cloth = (x, y, w, h, d) => {
      // hangs in seven folds, lighter where the moon reaches it
      const n = 7;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * w,
          b = ((i + 1) / n) * w,
          low = (u) => h * (1 - 0.13 * Math.abs(Math.abs(u / w - 0.5) * 2 - 1)) + Math.sin(u * 0.07) * h * 0.008;
        g.fillStyle = N.grad(0, y, 0, y + h, [[0, ["#1b3a92", "#2b54c0", "#3f6fe0", "#244aa8"][i % 4]], [1, ["#10245e", "#1b3a8c", "#2a50b0", "#163076"][i % 4]]]);
        g.beginPath();
        g.moveTo(x + d * a, y);
        g.lineTo(x + d * b, y);
        g.bezierCurveTo(x + d * (b + w * 0.03), y + h * 0.35, x + d * (b - w * 0.03), y + h * 0.65, x + d * b, y + low(b));
        g.lineTo(x + d * a, y + low(a));
        g.bezierCurveTo(x + d * (a - w * 0.03), y + h * 0.65, x + d * (a + w * 0.03), y + h * 0.35, x + d * a, y);
        g.fill();
      }
      line(g, Array.from({ length: 15 }, (_, i) => [x + (d * i * w) / 14, y + h * (1 - 0.13 * Math.abs(Math.abs(i / 14 - 0.5) * 2 - 1)) - h * 0.02]), h * 0.016, "#e8c55a");
      for (const u of [0.06, 0.94]) line(g, [[x + d * w * u, y], [x + d * w * u, y + h * 0.95]], w * 0.02, "#e8c55a");
      N.art(x + (d * w) / 2, y + h * 0.42, w / 82, [["#0b1a48", CROWN, 6], ["#f0cf63", CROWN + "M-22 21H22v6H-22z"], ["#fff3c0", "M-22 16l-5-34 15 12L0-26V-14L-11 4z"], ["#c8324a", "M0-2l6 7-6 7-6-7z"]]);
      N.art(x + (d * w) / 2, y + h * 0.7, w / 82, [["#f0cf63", "M0-12L4-3 13 0 4 3 0 12-4 3-13 0-4-3z"]]);
    };
    for (const d of [-1, 1]) {
      const X = (u) => (d < 0 ? u : W - u),
        bw = wide ? S * 0.17 : S * 0.13,
        x0 = wide ? W * 0.03 : -W * 0.03;
      N.poly([[X(-60), H * 0.022], [X(x0 + bw + S * 0.035), H * 0.022], [X(x0 + bw + S * 0.035), H * 0.04], [X(-60), H * 0.04]], N.grad(0, H * 0.02, 0, H * 0.04, [[0, "#fff0b8"], [0.5, "#c9a74a"], [1, "#6a4a1a"]]));
      N.disc(X(x0 + bw + S * 0.042), H * 0.031, S * 0.015, "#e8c55a");
      cloth(X(x0), H * 0.036, bw, H * (wide ? 0.44 : 0.3), -d);
      // a low wall with a shield, and two halberds crossed behind it
      const wx = wide ? S * 0.42 : S * 0.22,
        wt = H * 0.885,
        hs = S * (wide ? 0.00118 : 0.00085);
      if (wide) N.art(X(S * 0.04), H * 1.0, hs, HALBERD, -d, -d * 0.03);
      N.art(X(wide ? S * 0.315 : S * 0.19), H * 1.0, hs * 0.94, HALBERD, -d, -d * 0.05);
      g.fillStyle = N.grad(0, wt, 0, H, [[0, "#4f68b0"], [1, "#101c46"]]);
      g.fillRect(Math.min(X(-60), X(wx)), wt, wx + 60, H);
      g.fillStyle = "#a9bdf0";
      g.fillRect(Math.min(X(-60), X(wx + S * 0.012)), wt - H * 0.014, wx + 60 + S * 0.012, H * 0.018);
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 8; i++) {
          const x = (i - (j % 2) / 2) * S * 0.07;
          g.strokeStyle = "rgba(6,12,36,.7)";
          g.lineWidth = 2;
          if (x < wx - S * 0.03) g.strokeRect(Math.min(X(x), X(Math.min(wx, x + S * 0.07))), wt + H * 0.006 + j * H * 0.034, Math.min(S * 0.07, wx - x), H * 0.034);
        }
      N.halo(X(wide ? S * 0.18 : S * 0.1), wt - S * 0.03, S * 0.2, "150,180,255", 0.25);
      guardShield(N, X(wide ? S * 0.18 : S * 0.1), wt - S * 0.02, S * (wide ? 0.00145 : 0.001));
      // a brazier at the end of the wall
      const fx = X(wx - S * 0.03);
      N.art(fx, wt - H * 0.012, S * 0.0009, [["#071028", "M-34-40H34L20 0H-20z"], ["#c9a74a", "M-36-44H36v7H-36z"], ["#5a72b8", "M-30-34H-10L-8-4H-18z"]]);
      N.flame(fx - S * 0.012, wt - H * 0.012 - S * 0.036, S * 0.032);
      N.flame(fx + S * 0.014, wt - H * 0.012 - S * 0.036, S * 0.036);
      N.flame(fx, wt - H * 0.012 - S * 0.034, S * 0.055);
      lamps.push({ x: fx, y: wt - H * 0.012 - S * 0.07, r: S * 0.15, c: "255,170,70" });
    }
    return { W, H, pic, front: N.pic, lamps, S, wy, flags: flags.filter((f) => f[1] > H * 0.02), banners, lights, crown: K, gate: { x: cx, y: wy - gt * 0.4, w: gw }, moon: { x: mx, r: mr } };
  }
  BG.add("escort", (K) => {
    const { X, R, PI2, glow, star4 } = K;
    const get = painted(paintBridge);
    return {
      fps: 30,
      init: () => ({ gl: [], next: 0.5, mist: puff("150,180,250"), shine: 0 }),
      burst(s) {
        s.shine = 1;
        for (let i = 0; i < 26; i++) s.gl.push({ x: R(0, K.W), y: R(0, 0.9) * K.H, t: -R(0, 1), d: R(0.7, 1.3), r: R(8, 20) });
      },
      draw(s, dt) {
        const M = get();
        if (!show(K, M)) return;
        const { W, H, T } = K,
          U = Math.min(W, H);
        X.save();
        X.scale(W / M.W, H / M.H);
        // flags on every tower
        for (const [i, f] of M.flags.entries()) {
          const u = M.S * 0.026,
            w = Math.sin(T * 2.4 + i) * u * 0.14;
          X.strokeStyle = "#0b1536";
          X.lineWidth = 1.4;
          X.beginPath();
          X.moveTo(f[0], f[1] + 2);
          X.lineTo(f[0], f[1] - u * 0.95);
          X.stroke();
          X.fillStyle = i % 2 ? "#f0cf63" : "#3f6fe0";
          X.beginPath();
          X.moveTo(f[0], f[1] - u * 0.95);
          X.quadraticCurveTo(f[0] + u * 0.6, f[1] - u + w, f[0] + u * 1.15, f[1] - u * 0.66 + w);
          X.quadraticCurveTo(f[0] + u * 0.6, f[1] - u * 0.52 + w, f[0], f[1] - u * 0.35);
          X.fill();
        }
        // the banners of the king wave on the wall
        for (const [i, b] of M.banners.entries()) {
          const n = 9,
            at = (k) => ((Math.sin(T * 1.6 + i * 1.3 - k * 0.55) * k) / n) * b.w * 0.13;
          X.fillStyle = "#c9a74a";
          X.fillRect(b.x - b.w * 0.6, b.y - b.w * 0.07, b.w * 1.2, b.w * 0.09);
          for (const [k0, k1, c] of [[-0.5, 0.5, "#c9a74a"], [-0.43, 0.43, "#2b54c0"], [0.05, 0.43, "#1f418f"]]) {
            X.fillStyle = c;
            X.beginPath();
            for (let k = 0; k <= n; k++) X.lineTo(b.x + k0 * b.w + at(k), b.y + (k / n) * b.h);
            X.lineTo(b.x + ((k0 + k1) / 2) * b.w + at(n), b.y + b.h * (k0 < 0 ? 0.86 : 0.93));
            for (let k = n; k >= 0; k--) X.lineTo(b.x + k1 * b.w + at(k), b.y + (k / n) * b.h);
            X.fill();
          }
          X.save();
          X.translate(b.x + at(4), b.y + b.h * 0.42);
          X.scale(b.w / 86, b.w / 86);
          X.fillStyle = "#f0cf63";
          X.fill(crownShape);
          X.restore();
        }
        X.restore();
        const fx = W / M.W,
          fy = H / M.H,
          wy = M.wy * fy;
        X.globalCompositeOperation = "lighter";
        for (const [i, l] of M.lights.entries()) glow(l.x * fx, l.y * fy, l.r * 0.5, "#ffc46a", 0.2 + 0.1 * Math.sin(T * 5 + i * 2.1) * Math.sin(T * 1.9 + i));
        glow(M.gate.x * fx, M.gate.y * fy, U * 0.24, "#ffcf7a", 0.1 + 0.04 * Math.sin(T * 1.2) + s.shine * 0.5);
        s.shine = Math.max(0, s.shine - dt * 0.6);
        // light runs over the moat
        X.fillStyle = "#cfdcff";
        for (let i = 0; i < 30; i++) {
          const t = ((i * 37) % 30) / 30,
            a = 0.45 * Math.sin(T * 0.8 + i * 2.1),
            x = (i * 0.381 + Math.sin(T * 0.1 + i) * 0.02) % 1;
          if (a <= 0 || Math.abs(x - 0.5) < 0.09 + t * 0.24) continue;
          X.globalAlpha = a;
          X.beginPath();
          X.ellipse(x * W, wy + 4 + t * t * (H - wy), 12 + t * 46, 0.7 + t * 1.4, 0, 0, PI2);
          X.fill();
        }
        X.globalAlpha = 1;
        // the crown of stars, one light after the other
        X.fillStyle = "#fff6d6";
        for (const [i, k] of M.crown.entries()) star4(k[0] * fx, k[1] * fy, U * (0.012 + 0.008 * Math.max(0, Math.sin(T * 1.4 - i * 0.6))), 0.5 + 0.5 * Math.max(0, Math.sin(T * 1.4 - i * 0.6)));
        // the glint of polished armour
        s.next -= dt;
        if (s.next <= 0) {
          s.next = R(0.25, 0.8);
          const near = R(0, 1) < 0.5;
          s.gl.push({ x: near ? (R(0, 1) < 0.5 ? R(0, 0.24) : R(0.76, 1)) * W : R(0, W), y: near ? R(0.6, 0.86) * H : R(0.05, 0.6) * H, t: 0, d: R(0.8, 1.4), r: near ? R(9, 18) : R(4, 9) });
        }
        for (let i = s.gl.length - 1; i >= 0; i--) {
          const p = s.gl[i];
          p.t += dt;
          if (p.t > p.d) {
            s.gl.splice(i, 1);
            continue;
          }
          if (p.t < 0) continue;
          const a = Math.sin((p.t / p.d) * Math.PI);
          glow(p.x, p.y, p.r * 2, "#f0cf63", a * 0.35);
          X.fillStyle = "#fff6d6";
          star4(p.x, p.y, p.r * a, a);
        }
        X.globalCompositeOperation = "source-over";
        // mist over the water
        for (let i = 0; i < 6; i++) {
          const r = U * (0.26 + 0.05 * (i % 3)),
            x = (((i * 0.19 + T * 0.004 * (1 + (i % 3))) % 1.4) - 0.2) * W;
          X.globalAlpha = 0.13;
          X.drawImage(s.mist, x - r * 1.8, wy + H * 0.03 * (i % 3) - r * 0.25, r * 3.6, r * 0.5);
        }
        X.globalAlpha = 1;
      },
    };
  });

  // ---------- Love's Arrow: two trees in the Forest of Love have grown into one heart ----------
  function paintClearing(W, H) {
    const B = sheet(W, H, 111),
      { G, pic, rr, grad, halo, poly, disc, art, ground } = B,
      S = Math.min(W, H),
      wide = W / H > 1.15,
      cx = W / 2,
      ly = H * 0.6; // the far shore of the lake
    G.fillStyle = grad(0, 0, 0, ly, [[0, "#ffc4d8"], [0.4, "#ffdbe4"], [0.75, "#fff0dc"], [1, "#fff6e2"]]);
    G.fillRect(0, 0, W, H);
    const sy = H * 0.45,
      sr = S * 0.085;
    halo(cx, sy, Math.max(W, H) * 0.55, "255,246,214", 1);
    for (let i = 0; i < 22; i++) {
      const a = -Math.PI * (0.02 + (0.96 * i) / 21),
        w = 0.018 + 0.026 * hash(i, 2),
        L = Math.hypot(W, H);
      G.fillStyle = `rgba(255,255,244,${0.16 + 0.18 * hash(i, 3)})`;
      G.beginPath();
      G.moveTo(cx, sy);
      G.lineTo(cx + Math.cos(a - w) * L, sy + Math.sin(a - w) * L);
      G.lineTo(cx + Math.cos(a + w) * L, sy + Math.sin(a + w) * L);
      G.fill();
    }
    disc(cx, sy, sr, "#fffdf2");
    // clouds like petals
    for (const [u, y, s] of [[0.36, 0.2, 0.09], [0.66, 0.26, 0.07], [0.44, 0.33, 0.05], [0.6, 0.37, 0.045]])
      for (const [col, o] of [["#ffc9d8", 0.25], ["#fff4f4", 0]]) for (let i = 0; i < 7; i++) disc(u * W + (i - 3) * s * S * 0.55, y * H + s * S * (o + 0.12 * Math.abs(i - 3)), s * S * (0.75 - 0.13 * Math.abs(i - 3)), col, s * S * (0.55 - 0.1 * Math.abs(i - 3)));
    // hills of trees in blossom, one behind the other
    const ridge = (base, amp, f, seed) => (u) => H * (base - amp * (0.3 * crest(u * f + seed, seed) + 0.7 * noise(u * f * 0.6 + seed, 2)) * (0.35 + 1.5 * Math.abs(u - 0.5)));
    ground(ridge(0.61, 0.24, 5, 3), "#efc3da", 160);
    const pinks = [["#f3b1cb", "#fbd0de"], ["#ec95b7", "#f8bcd0"], ["#e07aa4", "#f4a5c1"]];
    [[0.6, 0.14, 0.022, 8], [0.612, 0.1, 0.03, 14], [0.622, 0.055, 0.04, 21]].forEach(([b, a, s, seed], k) => {
      const f = ridge(b, a, 7, seed);
      ground(f, pinks[k][0], 160);
      for (let i = 0; i < W / (S * s * 0.62); i++) {
        const u = rr(-0.01, 1.01),
          y = f(u) + rr(-0.2, 1.2) * S * s,
          r = S * s * rr(0.55, 1);
        disc(u * W, y, r, pinks[k][0], r * 0.92);
        disc(u * W - r * 0.18, y - r * 0.25, r * 0.7, pinks[k][1], r * 0.6);
      }
    });
    G.fillStyle = grad(0, ly - H * 0.14, 0, ly, [[0, "rgba(255,244,226,0)"], [1, "rgba(255,244,226,.75)"]]);
    G.fillRect(0, ly - H * 0.14, W, H * 0.14);
    // the lake
    const q = pic.width / W,
      depth = H * 0.24;
    for (let y = 0; y < depth; y += 2) {
      const src = ly - (y + 2) * 1.6;
      if (src > 0) G.drawImage(pic, 0, src * q, W * q, 3.2 * q, Math.sin(y * 0.33) * (0.8 + y * 0.03), ly + y, W, 2.6);
    }
    G.fillStyle = grad(0, ly, 0, ly + depth, [[0, "rgba(255,255,255,.35)"], [1, "rgba(240,130,170,.4)"]]);
    G.fillRect(0, ly, W, depth);
    for (let i = 0; i < 120; i++) {
      const t = rr(0, 1) ** 1.3,
        m = i % 2;
      G.globalAlpha = rr(0.3, 0.9);
      disc(m ? cx + rr(-1, 1) * sr * (0.8 + t * 1.6) : rr(0, W), ly + t * depth, S * rr(0.008, 0.035) * (0.6 + t), m ? "#fffdf0" : "#ffe3ec", 0.7 + t);
    }
    G.globalAlpha = 1;
    // the meadow on our side: it leaves the water free in the shape of a heart's tip
    const mead = (u) => H * (0.735 - 0.1 * Math.pow(Math.abs(u * 2 - 1), 1.3) + 0.006 * Math.sin(u * 17));
    ground(mead, "#c2dc9c", 140);
    G.fillStyle = grad(0, H * 0.63, 0, H, [[0, "rgba(255,236,196,.75)"], [0.35, "rgba(255,220,206,.3)"], [1, "rgba(250,140,170,.42)"]]);
    G.beginPath();
    G.moveTo(0, H);
    for (let i = 0; i <= 140; i++) G.lineTo((i / 140) * W, mead(i / 140));
    G.lineTo(W, H);
    G.fill();
    // a path of petals down to the shore
    for (const [k, col] of [[1.2, "#e88fae"], [1, "#ffd3df"], [0.55, "#ffeaf0"]]) {
      G.fillStyle = col;
      G.beginPath();
      const px = (t) => cx + Math.sin(t * 3.6) * W * 0.05 * t,
        pw = (t) => S * (0.03 + 0.17 * Math.pow(t, 1.4)) * k,
        py = (t) => H * (0.733 + 0.29 * Math.pow(t, 1.2));
      for (let i = 0; i <= 40; i++) G.lineTo(px(i / 40) - pw(i / 40), py(i / 40));
      for (let i = 40; i >= 0; i--) G.lineTo(px(i / 40) + pw(i / 40), py(i / 40));
      G.fill();
    }
    B.grass(Math.round(W / 3.2), (u) => mead(u) + (H - mead(u)) * hash((u * 9999) | 0, 4) * (Math.abs(u - 0.5) < 0.12 ? 0.02 : 1), S * 0.022, ["#8fb070", "#a9c47e", "#d98aa4", "#c9d494"]);
    const flower = (g2, x, y, s, a, b) => {
      for (let k = 0; k < 5; k++) g2.disc(x + Math.cos(k * 1.257) * s, y + Math.sin(k * 1.257) * s * 0.8, s * 0.72, a);
      g2.disc(x, y, s * 0.55, b);
    };
    for (let i = 0; i < W / 7; i++) {
      const u = rr(0, 1),
        t = rr(0, 1);
      flower(B, u * W, mead(u) + (H - mead(u)) * t, S * rr(0.0022, 0.0042) * (0.6 + t), ["#ff8fb2", "#ffffff", "#ff5f94", "#ffd6e2"][i % 4], "#ffd87a");
    }
    // ---- the two trees ----
    const un = wide ? S * 0.25 : Math.min(S * 0.33, H * 0.25),
      hw = un * (wide ? 1.34 : 1.24),
      hc = H * 0.385,
      inside = (x, y) => {
        // below 1 inside the heart
        const u = ((x - cx) / hw) * 1.14,
          v = (hc - y) / un,
          a = u * u + v * v - 1,
          k = a * a * a - u * u * v * v * v;
        return k < 0 ? 0 : 1 + Math.cbrt(k);
      };
    const trunks = [];
    for (const d of [-1, 1]) {
      const bx = cx + d * hw * 1.3,
        base = mead(bx / W) + H * 0.07,
        P = [[bx, base], [bx + d * S * 0.004, H * 0.62], [cx + d * hw * 1.16, H * 0.44], [cx + d * hw * 1.28, H * 0.24], [cx + d * hw * 0.95, H * 0.09]],
        w = [0.05, 0.034, 0.03, 0.022, 0.008];
      const at = (t) => {
        const f = t * (P.length - 1),
          i = Math.min(P.length - 2, f | 0),
          k = f - i,
          p = (j) => P[Math.max(0, Math.min(P.length - 1, j))],
          c = (a, b, e, g2) => 0.5 * (2 * b + (e - a) * k + (2 * a - 5 * b + 4 * e - g2) * k * k + (3 * b - a - 3 * e + g2) * k * k * k);
        return [c(p(i - 1)[0], p(i)[0], p(i + 1)[0], p(i + 2)[0]), c(p(i - 1)[1], p(i)[1], p(i + 1)[1], p(i + 2)[1]), (w[i] + (w[i + 1] - w[i]) * k) * S];
      };
      for (const [k, o, col] of [[1, 0, "#7a3c56"], [0.55, -0.32, "#a85a72"], [0.16, -0.72, "#ffc9b8"]]) {
        G.fillStyle = col;
        G.beginPath();
        for (let i = 0; i <= 40; i++) {
          const [x, y, ww] = at(i / 40);
          G.lineTo(x - d * (o + k) * ww, y);
        }
        for (let i = 40; i >= 0; i--) {
          const [x, y, ww] = at(i / 40);
          G.lineTo(x - d * (o - k) * ww, y);
        }
        G.fill();
      }
      for (const [a, l] of [[2.6, 0.12], [0.5, 0.1], [1.9, 0.07]]) poly([[bx - S * 0.04, base - S * 0.03], [bx + Math.cos(a) * S * l, base + S * 0.02], [bx + S * 0.04, base - S * 0.03]], "#7a3c56");
      // two names under a heart
      const [tx, ty] = at(0.2);
      art(tx - d * S * 0.004, ty, S * 0.00085, [["#ffd3df", "M0 10C-20-4-18-22-8-22-3-22 0-17 0-14 0-17 3-22 8-22 18-22 20-4 0 10zM-12 24H12M-8 36H9", 4]], 1, d * 0.05);
      trunks.push([bx, base]);
    }
    // their blossom: from deep to light, and always outside the heart
    const crown = [["#c2527f", 1, 0.05], ["#dd6f98", 0.9, 0.036], ["#f191b1", 0.8, 0.022], ["#ffb7cc", 0.7, 0.01], ["#ffdce6", 0.4, 0]];
    const spots = [];
    for (let i = 0; i < 15000 && spots.length < 2500; i++) {
      const x = cx + rr(-1.9, 1.9) * hw,
        y = rr(-0.05, 0.72) * H,
        k = inside(x, y);
      if (k < 1.16) continue;
      // a full crown above, two thin garlands that meet at the tip of the heart
      const low = cl((y - hc) / (un * 1.02)),
        edge = k + 0.5 * noise(x / (S * 0.08), y / (S * 0.08));
      if (edge > 3 - 1.45 * Math.pow(low, 0.55) || y > hc + un * 1.1) continue;
      spots.push([x, y, rr(0.6, 1.15)]);
    }
    for (const [col, r, dy] of crown)
      for (const [i, [x, y, k]] of spots.entries()) {
        if (r < 0.9 && hash(i, (r * 10) | 0) > r * 0.72) continue;
        const s = S * 0.0155 * k * (0.5 + r * 0.6);
        if (inside(x, y + s) < 1.1) continue;
        art(x - S * 0.004 * (1 - r), y + S * dy * 0.4 - S * 0.008, s / 10, [[col, "M0-14C9-16 13-6 7-1 17 0 15 11 5 8 4 18-8 16-6 6-17 9-17-3-8-3-15-12-4-18 0-14z"]], 1, i);
      }
    // lanterns for those who are still looking
    const lights = [];
    for (const d of [-1, 1])
      for (const [u, y, s] of [[1.02, 0.55, 0.017], [1.5, 0.47, 0.022]]) {
        const x = cx + d * hw * u;
        B.lantern(x, H * (y - 0.1), H * y, S * s, lights, ["#fffbe0", "#ffb45a", "#e0557b"]);
      }
    // ---- the near layer: roses, and the golden arrow he never shot ----
    const N = sheet(W, H, 112),
      g = N.G,
      lamps = [],
      top = (u) => H * (1.0 - 0.13 * Math.pow(Math.abs(u * 2 - 1), 2) + 0.006 * Math.sin(u * 25));
    const rose = (x, y, s, t) => {
      const c = [["#8a1440", "#c22a5c", "#e8477a", "#ff8fb0"], ["#b8406e", "#e87a9e", "#ffa9c2", "#ffdbe6"], ["#c98a94", "#ffdfe4", "#fff6f4", "#ffffff"]][t];
      N.disc(x, y, s, c[0]);
      for (let k = 0; k < 6; k++) {
        const a = k * 1.047 + s;
        N.disc(x + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.5, s * 0.56, k % 2 ? c[1] : c[2]);
      }
      N.disc(x, y, s * 0.6, c[1]);
      N.disc(x - s * 0.08, y - s * 0.1, s * 0.46, c[2]);
      for (const [r, a, w] of [[0.42, 0.4, 0.09], [0.26, 2.6, 0.08], [0.11, 4.6, 0.07]]) {
        g.strokeStyle = r > 0.3 ? c[3] : c[0];
        g.lineWidth = s * w;
        g.beginPath();
        g.arc(x, y, s * r, a, a + 3.6);
        g.stroke();
      }
    };
    const leaf = (x, y, s, a, c) => N.art(x, y, s / 30, [[c, "M0 0C6-16 24-20 40-12 30 4 12 10 0 0z"], ["rgba(255,255,255,.35)", "M2-1Q18-8 34-11", 1.6]], 1, a);
    // a bank of roses at both sides, and roses that climb in from the corners above
    const bank = [];
    for (const d of [-1, 1]) {
      const X = (u) => (d < 0 ? u * W : W - u * W);
      for (let i = 0; i < 150; i++) {
        const u = N.rnd() ** 1.3 * (wide ? 0.3 : 0.36),
          h = Math.pow(1 - u / (wide ? 0.3 : 0.36), 1.3) * H * 0.26;
        bank.push([X(u), H * 1.01 - N.rnd() * h, i]);
      }
      const vine = (t) => [X(-0.02 + 0.27 * t), H * (0.005 + 0.1 * Math.sin(t * 5.5) * (1 - t * 0.4) + 0.05 * (1 - t))];
      line(g, Array.from({ length: 30 }, (_, i) => vine(i / 29)), S * 0.009, "#5a7a48");
      const vine2 = (t) => [X(0.012 + 0.03 * Math.sin(t * 9) * (1 - t * 0.3)), H * (0.0 + 0.5 * t)];
      line(g, Array.from({ length: 30 }, (_, i) => vine2(i / 29)), S * 0.008, "#5a7a48");
      for (const v of [vine, vine2]) {
        for (let i = 0; i < 46; i++) {
          const [x, y] = v(N.rnd());
          leaf(x, y, S * N.rr(0.022, 0.04), N.rr(0, 6.3), ["#6f9458", "#8fb070", "#547a48"][i % 3]);
        }
        for (let i = 0; i < 13; i++) {
          const t = N.rnd(),
            [x, y] = v(t);
          rose(x + N.rr(-0.015, 0.015) * S, y + N.rr(-0.012, 0.02) * S, S * N.rr(0.014, 0.029) * (1.15 - t * 0.5), i % 3);
        }
      }
    }
    N.ground(top, "#5f8450", 100);
    bank.sort((a, b) => a[1] - b[1]);
    for (const [x, y, i] of bank) {
      for (let k = 0; k < 3; k++) leaf(x, y, S * N.rr(0.026, 0.05), N.rr(0, 6.3), ["#4d7244", "#6f9458", "#8fb070"][k]);
      if (i % 3 === 0) rose(x, y, S * N.rr(0.018, 0.036), (i / 3) % 3 | 0);
    }
    N.grass(Math.round(W / 12), top, S * 0.034, ["#6f9458", "#8fb070", "#4d7244"]);
    // the arrow stands in the grass with a ribbon around it
    {
      const x = W * (wide ? 0.715 : 0.74),
        y = H * 1.0,
        s = S * 0.0016;
      N.halo(x + 30 * s, y - 130 * s, S * 0.22, "255,240,190", 0.7);
      N.art(x, y, s, [
        ["#a8701a", "M-3.5 10V-200H3.500V10z"],
        ["#f5c84e", "M-3.5 10V-200H0V10z"],
        ["#ffffff", "M0-140L-15-154V-206L0-190z"],
        ["#ffc9d8", "M0-140L15-154V-206L0-190z"],
        ["#e88fae", "M-14-164L0-150 14-164M-14-178L0-164 14-178M-14-192L0-178 14-192", 1.6],
        ["#e0457b", "M-5-108C-34-134-46-108-5-100-46-90-34-76-4-98 26-74 40-92 5-100 42-112 30-134 5-108z"],
        ["#b0285a", "M-4-98C-16-70-8-54-22-34L-12-40-6-28C4-52-4-72 2-96zM4-98C18-76 14-58 30-44L18-44 16-30C2-50 6-74 0-96z"],
        ["#ff8fb2", "M-7-104h14v9H-7z"],
      ], 1, 0.24);
    }
    return { W, H, pic, front: N.pic, lamps, S, ly, lights, sun: { x: cx, y: sy, r: sr }, depth };
  }
  BG.add("cupid", (K) => {
    const { X, R, PI2, glow, heart } = K;
    const get = painted(paintClearing);
    const hrt = (any) => ({ x: R(0.05, 0.95) * K.W, y: any ? R(0.1, 1) * K.H : K.H + R(10, 60), s: R(8, 22), v: R(18, 46), f: R(0.6, 1.4), o: R(0, PI2), w: R(10, 30), a: R(0.45, 0.85), c: ["#ff5f95", "#ff8fb2", "#e0457b", "#ffb3cb", "#ff3d7f"][(Math.random() * 5) | 0] });
    const petal = (any) => ({ x: R(-0.1, 1) * K.W, y: any ? R(0, K.H) : -20, s: R(4, 9), v: R(22, 50), r: R(0, PI2), q: R(-1.5, 1.5), o: R(0, PI2), c: ["#ffc2d4", "#ffe0e9", "#ff9fbd"][(Math.random() * 3) | 0] });
    return {
      fps: 30,
      init: () => ({ h: Array.from({ length: K.count(30000, 12, 32) }, () => hrt(true)), p: Array.from({ length: K.count(24000, 14, 40) }, () => petal(true)), sp: [] }),
      burst(s) {
        for (let i = 0; i < 44; i++) {
          const a = R(0, PI2),
            v = R(80, 340);
          s.sp.push({ x: K.W / 2, y: K.H * 0.45, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: R(1, 2.2), s: R(7, 16) });
        }
      },
      draw(s, dt) {
        const M = get();
        if (!show(K, M)) return;
        const { W, H, T } = K,
          fx = W / M.W,
          fy = H / M.H,
          U = Math.min(W, H);
        glow(M.sun.x * fx, M.sun.y * fy, U * 0.3, "#fffbe8", 0.45 + 0.12 * Math.sin(T * 0.9));
        for (const [i, l] of M.lights.entries()) glow(l.x * fx, l.y * fy, l.r * 0.7, "#ffd08a", 0.4 + 0.2 * Math.sin(T * 1.7 + i * 2));
        // the sun plays on the lake
        X.fillStyle = "#ffffff";
        for (let i = 0; i < 26; i++) {
          const t = ((i * 37) % 26) / 26,
            a = 0.8 * Math.sin(T * 1.1 + i * 2.1);
          if (a <= 0) continue;
          X.globalAlpha = a;
          X.beginPath();
          X.ellipse((M.sun.x + Math.sin(i * 7.3 + T * 0.1) * M.sun.r * (1 + t * 2.4)) * fx, (M.ly + 3 + t * M.depth * 0.5) * fy, 6 + t * 22, 0.8 + t, 0, 0, PI2);
          X.fill();
        }
        for (const p of s.p) {
          p.y += p.v * dt;
          p.x += (Math.sin(T * 0.8 + p.o) * 18 + 9) * dt;
          p.r += p.q * dt;
          if (p.y > H + 20 || p.x > W + 20) Object.assign(p, petal(false));
          X.save();
          X.translate(p.x, p.y);
          X.rotate(p.r);
          X.scale(Math.cos(T * 1.6 + p.o), 1);
          X.fillStyle = p.c;
          X.globalAlpha = 0.9;
          X.beginPath();
          X.ellipse(0, 0, p.s, p.s * 0.6, 0, 0, PI2);
          X.fill();
          X.restore();
        }
        for (const h of s.h) {
          h.y -= h.v * dt;
          h.x += Math.sin(T * h.f + h.o) * h.w * dt;
          if (h.y < -30) Object.assign(h, hrt(false));
          X.save();
          X.translate(h.x, h.y);
          X.rotate(Math.sin(T * h.f + h.o) * 0.25);
          X.fillStyle = h.c;
          X.globalAlpha = h.a * cl(h.y / (H * 0.25));
          heart(0, -h.s / 2, h.s);
          X.fill();
          X.restore();
        }
        X.fillStyle = "#ff5f95";
        for (let i = s.sp.length - 1; i >= 0; i--) {
          const p = s.sp[i];
          p.l -= dt;
          if (p.l <= 0) {
            s.sp.splice(i, 1);
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 1 - 1.5 * dt;
          p.vy *= 1 - 1.5 * dt;
          X.globalAlpha = Math.min(1, p.l);
          heart(p.x, p.y - p.s / 2, p.s);
          X.fill();
        }
        X.globalAlpha = 1;
      },
    };
  });

  // ---------- The Masquerade: a country of harlequin hills, with a castle built of cards ----------
  const SUIT = {
    h: "M0 26C-34 2-32-24-14-24-5-24 0-17 0-11 0-17 5-24 14-24 32-24 34 2 0 26z",
    d: "M0-28L20 0 0 28-20 0z",
    s: "M0-28C-8-14-28-4-28 9-28 20-13 23-4 14-4 21-7 26-12 28H12C7 26 4 21 4 14 13 23 28 20 28 9 28-4 8-14 0-28z",
    c: "M0-28a12 12 0 0 1 9 20A12 12 0 1 1 4 13C4 21 7 26 12 28H-12C-7 26-4 21-4 13A12 12 0 1 1-9-8 12 12 0 0 1 0-28z",
  };
  const SUITCOL = { h: "#ff4f8f", d: "#ff4f8f", s: "#2a1250", c: "#2a1250" };
  // one playing card, 100 wide and 150 high, standing on (x, y)
  const playCard = (B, x, y, w, k, o = {}) =>
    B.art(x, y, w / 100, [
      ["#12071f", "M-44-154H44Q54-154 54-144V-6Q54 4 44 4H-44Q-54 4-54-6V-144Q-54-154-44-154z"],
      [o.back ? "#4a1f86" : o.face || "#fffaf0", "M-42-150H42Q50-150 50-142V-8Q50 0 42 0H-42Q-50 0-50-8V-142Q-50-150-42-150z"],
      ...(o.back
        ? [["#7dffb0", "M-40-140H40V-10H-40z", 2.5], ["#7a45c8", "M0-134L34-75 0-16-34-75z"], ["#ffd36b", "M0-104L6-82 28-75 6-68 0-46-6-68-28-75-6-82z"]]
        : [
            [o.shade || "#e2d2ee", "M14-150H42Q50-150 50-142V-8Q50 0 42 0H14z"],
          ]),
    ], o.flip || 1, o.turn || 0);
  const suitAt = (B, x, y, s, k, c, turn = 0) => B.art(x, y, s, [[c || SUITCOL[k], SUIT[k]]], 1, turn);
  function paintMasque(W, H) {
    const B = sheet(W, H, 121),
      { G, rr, grad, halo, poly, disc, art, ground } = B,
      S = Math.min(W, H),
      wide = W / H > 1.15,
      cx = W / 2;
    G.fillStyle = grad(0, 0, 0, H * 0.7, [[0, "#0d0620"], [0.38, "#2a1056"], [0.72, "#6a2f9e"], [1, "#d86ab0"]]);
    G.fillRect(0, 0, W, H);
    for (let i = 0; i < 230; i++) {
      G.globalAlpha = rr(0.2, 1);
      const s = rr(0.8, 2.3);
      G.fillStyle = ["#ffffff", "#e9dcff", "#7dffb0", "#ffd36b"][i % 9 > 2 ? 0 : (i % 9) + 1];
      G.fillRect(rr(0, W), rr(0, 1) ** 1.2 * H * 0.5, s, s);
    }
    G.globalAlpha = 1;
    // swirls in the sky, as if somebody had stirred it
    G.lineCap = "round";
    for (const [u, y, s, d] of [[0.17, 0.4, 0.08, 1], [0.83, 0.17, 0.11, -1], [0.62, 0.14, 0.045, 1], [0.7, 0.4, 0.06, 1], [0.05, 0.47, 0.07, -1], [0.97, 0.45, 0.07, 1]])
      for (const [w, c, o] of [[0.024, "#8a4fd0", 0.32], [0.009, "#d9a8ff", 0.5]]) {
        G.strokeStyle = c;
        G.globalAlpha = o;
        G.lineWidth = S * w * (0.5 + s * 5);
        G.beginPath();
        for (let i = 0; i <= 60; i++) {
          const a = (i / 60) * 11,
            r = s * S * (i / 60);
          G.lineTo(u * W + d * Math.cos(a) * r * 1.35, y * H + Math.sin(a) * r * 0.8);
        }
        G.bezierCurveTo(u * W + d * s * S * 1.7, y * H + s * S * 0.2, u * W + d * s * S * 2.4, y * H + s * S * 1.0, u * W + d * s * S * 3.4, y * H + s * S * 0.5);
        G.stroke();
      }
    G.globalAlpha = 1;
    // a moon that wears a mask
    const mx = W * (wide ? 0.29 : 0.22),
      my = H * (wide ? 0.26 : 0.24),
      mr = S * 0.105;
    halo(mx, my, mr * 3.4, "214,150,255", 0.6);
    disc(mx, my, mr, grad(mx - mr, my, mx + mr, my, [[0, "#fff8e6"], [0.5, "#fff8e6"], [0.5, "#d9c2ff"], [1, "#b896f0"]]));
    art(mx, my - mr * 0.12, mr / 100, [
      ["#12071f", "M0-22C24-48 70-50 104-34 98 8 74 34 44 34 22 34 12 16 0 12-12 16-22 34-44 34-74 34-98 8-104-34-70-50-24-48 0-22z"],
      ["#7a1fb0", "M0-16C22-40 66-43 96-29 90 5 70 27 44 27 24 27 14 10 0 6z"],
      ["#1fae78", "M0-16C-22-40-66-43-96-29-90 5-70 27-44 27-24 27-14 10 0 6z"],
      ["#ffd36b", "M0-22C24-48 70-50 104-34 98 8 74 34 44 34 22 34 12 16 0 12-12 16-22 34-44 34-74 34-98 8-104-34-70-50-24-48 0-22z", 4],
      ["#12071f", "M20-8C34-24 58-24 72-12 62 6 38 10 20-8zM-20-8C-34-24-58-24-72-12-62 6-38 10-20-8z"],
      ["#ffd36b", "M0-34L8-18 0-2-8-18z"],
      ["#8a4fd0", "M-34 56Q4 84 40 48", 7],
    ]);
    // ---- the castle of cards ----
    const ridge = (base, amp, f, seed) => (u) => H * (base - amp * (0.5 + 0.5 * Math.sin(u * f + seed)) - amp * 0.25 * Math.sin(u * f * 2.3 + seed * 2));
    ground(ridge(0.62, 0.1, 9, 2), "#8a45b4", 120);
    // diamonds painted over a hill, smaller towards its far edge
    const harlequin = (f, y1, a, b, line1, n, seed) => {
      G.save();
      G.beginPath();
      G.moveTo(-5, H + 5);
      for (let i = 0; i <= 120; i++) G.lineTo((i / 120) * W, f(i / 120));
      G.lineTo(W + 5, H + 5);
      G.closePath();
      G.fillStyle = a;
      G.fill();
      G.clip();
      const rowsN = 7,
        Yr = (u, r) => f(u) + (y1 - f(0.5)) * Math.pow(Math.max(0, r) / rowsN, 1.45);
      for (let r = 0; r < rowsN * 2; r++)
        for (let i = -1; i <= n; i++) {
          const u = (i + (r % 2) / 2) / n,
            k = 0.5 / n,
            P = [[u * W, Yr(u, r / 2 - 0.5)], [(u + k) * W, Yr(u + k, r / 2)], [u * W, Yr(u, r / 2 + 0.5)], [(u - k) * W, Yr(u - k, r / 2)]];
          if (r % 2 === 0) poly(P, b);
          else if (hash(i + 40, r + seed) > 0.86) poly(P, "rgba(255,211,107,.55)");
          line(G, [...P, P[0]], 1.2, line1);
        }
      G.restore();
      // light along the crest
      line(G, Array.from({ length: 121 }, (_, i) => [(i / 120) * W, f(i / 120)]), S * 0.004, "rgba(255,214,255,.65)");
    };
    const h1 = (u) => H * (0.61 - 0.05 * Math.sin(u * 7.5 + 0.4) - 0.045 * Math.exp(-Math.pow((u - 0.5) * 5, 2)));
    harlequin(h1, H * 0.78, "#5a2596", "#7a3fc0", "rgba(20,6,40,.35)", Math.round(W / (S * 0.085)), 1);
    const cw = S * 0.054,
      baseY = h1(0.5) + H * 0.016,
      flags = [];
    halo(cx, baseY - S * 0.16, S * 0.42, "255,190,240", 0.45);
    // each storey: pairs of cards that lean on each other, with one lying across
    const suits = ["h", "s", "d", "c"];
    const storey = (x0, y, n, w) => {
      const h = w * 1.42;
      for (let i = 0; i < n; i++) {
        const x = x0 + (i - (n - 1) / 2) * w * 1.12;
        for (const d of [1, -1]) {
          const k = suits[(i * 2 + (d > 0 ? 0 : 1) + n) % 4],
            bx = x + d * w * 0.5,
            tx = x + d * w * 0.045,
            t = w * 0.17;
          // a card seen from the side: a narrow quadrilateral with its face
          poly([[bx - t, y], [bx + t, y], [tx + t, y - h], [tx - t, y - h]], "#12071f");
          poly([[bx - t * 0.82, y - 1.5], [bx + t * 0.82, y - 1.5], [tx + t * 0.82, y - h + 1.5], [tx - t * 0.82, y - h + 1.5]], (i + n) % 3 === 1 ? (d > 0 ? "#3a1a74" : "#5a2ea0") : d > 0 ? "#d9c6ec" : "#fffaf0");
          suitAt(B, (bx + tx) / 2, y - h / 2, w * 0.0062, k, (i + n) % 3 === 1 ? "#7dffb0" : undefined, d * -0.28);
        }
      }
      poly([[x0 - (n * w * 1.12) / 2 - w * 0.12, y - h - w * 0.07], [x0 + (n * w * 1.12) / 2 + w * 0.12, y - h - w * 0.07], [x0 + (n * w * 1.12) / 2 + w * 0.12, y - h + w * 0.02], [x0 - (n * w * 1.12) / 2 - w * 0.12, y - h + w * 0.02]], "#12071f");
      poly([[x0 - (n * w * 1.12) / 2 - w * 0.1, y - h - w * 0.055], [x0 + (n * w * 1.12) / 2 + w * 0.1, y - h - w * 0.055], [x0 + (n * w * 1.12) / 2 + w * 0.1, y - h - w * 0.005], [x0 - (n * w * 1.12) / 2 - w * 0.1, y - h - w * 0.005]], "#fffaf0");
      return y - h - w * 0.07;
    };
    const spire = (x, y, w, h, a, b) => {
      // a jester's hat for a roof, with a bell
      art(x, y, w / 100, [["#12071f", `M-56 4C-46-40-14-60-10-${h} 20-${h * 0.7} 44-46 56 4z`], [a, `M-49 0C-40-38-10-56-8-${h - 10} -4-60-4-20 0 0z`], [b, `M0 0C-4-20-4-60-8-${h - 10} 18-${h * 0.66} 38-44 49 0z`], ["#ffd36b", "M-56 0H56V10H-56z"]]);
      flags.push({ x: x - 0.1 * w, y: y - (h * w) / 100 });
    };
    let y = baseY;
    const plan = wide ? [7, 6, 5, 3, 2, 1] : [6, 5, 4, 3, 2, 1];
    for (const [i, n] of plan.entries()) {
      const y0 = y;
      y = storey(cx, y0, n, cw);
      const next = plan[i + 1] || 0,
        free = ((n - next) * cw * 1.12) / 2;
      if (free > cw * 0.5 && next) for (const d of [-1, 1]) spire(cx + d * ((n * cw * 1.12) / 2 - Math.min(free, cw) * 0.5), y, cw * 0.72, 150, d > 0 ? "#1fae78" : "#c02f7a", d > 0 ? "#0f6a4c" : "#7a1a54");
    }
    spire(cx, y, cw * 0.95, 175, "#ffd36b", "#c08a2a");
    // striped tents of the carnival
    const tent = (x, y, w, a, b) => {
      const h = w * 0.55,
        r = w * 0.52,
        n = 8;
      halo(x, y - h * 0.4, w * 0.9, "255,200,240", 0.25);
      for (let i = 0; i < n; i++) {
        const u0 = -Math.cos((i / n) * Math.PI),
          u1 = -Math.cos(((i + 1) / n) * Math.PI);
        poly([[x + u0 * w * 0.5, y - h], [x + u1 * w * 0.5, y - h], [x + u1 * w * 0.46, y + Math.sin(((i + 1) / n) * Math.PI) * w * 0.05], [x + u0 * w * 0.46, y + Math.sin((i / n) * Math.PI) * w * 0.05]], i % 2 ? a : b);
        poly([[x + u0 * w * 0.56, y - h], [x + u1 * w * 0.56, y - h], [x, y - h - r]], i % 2 ? b : a);
        disc(x + ((u0 + u1) / 2) * w * 0.55, y - h, Math.abs(u1 - u0) * w * 0.28, i % 2 ? b : a, w * 0.05);
      }
      poly([[x - w * 0.08, y + w * 0.05], [x, y - h * 0.78], [x + w * 0.08, y + w * 0.05]], "#ffcf7a");
      G.fillStyle = grad(x - w / 2, 0, x + w / 2, 0, [[0, "rgba(255,255,255,.12)"], [0.4, "rgba(20,6,40,0)"], [1, "rgba(20,6,40,.5)"]]);
      G.beginPath();
      G.moveTo(x - w * 0.56, y - h);
      G.lineTo(x, y - h - r);
      G.lineTo(x + w * 0.56, y - h);
      G.lineTo(x + w * 0.46, y + w * 0.02);
      G.lineTo(x - w * 0.46, y + w * 0.02);
      G.fill();
      flags.push({ x, y: y - h - r, f: 1 });
    };
    const tents = wide ? [[0.09, 0.2, 0], [0.215, 0.13, 1], [0.79, 0.13, 0], [0.915, 0.2, 1]] : [[0.1, 0.16, 0], [0.9, 0.16, 1]];
    for (const [u, s, k] of tents) tent(u * W, h1(u) + H * 0.035, s * S, k ? "#fffaf0" : "#fff0fa", k ? "#1fae78" : "#c02f7a");
    // strings of lamps from tent to tent, and over the castle
    const bulbs = [];
    const string = (x0, y0, x1, y1, sag, n) => {
      const at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag];
      line(G, Array.from({ length: 31 }, (_, i) => at(i / 30)), Math.max(1, S * 0.0018), "#1a0a30");
      for (let i = 1; i < n; i++) bulbs.push([...at(i / n), i % 4]);
    };
    const tips = tents.map(([u, s]) => [u * W, h1(u) + H * 0.035 - s * S * 1.07]);
    const last = tips.length - 1,
      m1 = last >> 1;
    for (let i = 0; i < m1; i++) string(...tips[i], ...tips[i + 1], H * 0.05, 9);
    for (let i = m1 + 1; i < last; i++) string(...tips[i], ...tips[i + 1], H * 0.05, 9);
    string(-10, H * 0.42, ...tips[0], H * 0.03, 6);
    string(...tips[last], W + 10, H * 0.42, H * 0.03, 6);
    for (const [x, yy, k] of bulbs) {
      const c = [["255,211,107", "#ffe9a8"], ["125,255,176", "#c8ffde"], ["255,120,190", "#ffd0e6"], ["185,140,255", "#ead9ff"]][k];
      halo(x, yy + S * 0.006, S * 0.026, c[0], 0.75);
      disc(x, yy + S * 0.006, S * 0.0055, c[1]);
    }
    // the hills roll towards us
    const h2 = (u) => H * (0.715 + 0.035 * Math.sin(u * 6.3 + 2.2) - 0.05 * Math.pow(Math.abs(u - 0.5) * 2, 2));
    harlequin(h2, H * 0.98, "#3a1570", "#5a2596", "rgba(12,4,28,.4)", Math.round(W / (S * 0.14)), 2);
    // the road is a row of cards, laid out one after the other
    for (let i = 0; i < 9; i++) {
      const t0 = i / 9,
        t1 = (i + 0.86) / 9,
        p = (t) => [cx + Math.sin(t * 5 + 0.3) * W * 0.05 * (1 - t * 0.2) - Math.sin(0.3) * W * 0.05 * (1 - t), H * (0.603 + 0.42 * Math.pow(t, 1.35)), S * (0.014 + 0.12 * Math.pow(t, 1.3))],
        [xa, ya, wa] = p(t0),
        [xb, yb, wb] = p(t1),
        back = i % 3 === 1;
      if (ya < h1(0.5) - 2) continue;
      poly([[xa - wa * 1.05, ya], [xa + wa * 1.05, ya], [xb + wb * 1.05, yb + S * 0.004], [xb - wb * 1.05, yb + S * 0.004]], "#12071f");
      poly([[xa - wa, ya + 1], [xa + wa, ya + 1], [xb + wb, yb], [xb - wb, yb]], back ? "#7a3fc0" : "#fff3fa");
      G.save();
      G.translate((xa + xb) / 2, (ya + yb) / 2);
      G.scale(1, 0.62);
      G.fillStyle = back ? "#7dffb0" : i % 2 ? "#2a1250" : "#ff4f8f";
      G.scale(((wa + wb) / 2) * 0.018, ((wa + wb) / 2) * 0.018);
      G.fill(new Path2D(SUIT[back ? "d" : suits[i % 4]]));
      G.restore();
    }
    G.fillStyle = grad(0, H * 0.7, 0, H, [[0, "rgba(12,4,28,0)"], [1, "rgba(12,4,28,.6)"]]);
    G.fillRect(0, H * 0.7, W, H * 0.3);
    // ---- the near layer: the curtain of his stage, cards, and masks on ribbons ----
    const N = sheet(W, H, 122),
      g = N.G,
      lamps = [];
    for (const d of [-1, 1]) {
      const X = (u) => (d < 0 ? u : W - u),
        tw = wide ? S * 0.33 : S * 0.24,
        ty = H * 0.5,
        tx = S * 0.05,
        F = 10;
      // the curtain has two colours, like his coat
      for (let i = F - 1; i >= 0; i--) {
        const a = (i / F) * tw,
          b = ((i + 1) / F) * tw,
          ka = -S * 0.02 + (i / F) * tx * 1.7,
          kb = -S * 0.02 + ((i + 1.4) / F) * tx * 1.7;
        g.fillStyle = (d < 0 ? ["#4a1686", "#6a28b0", "#8a45d4", "#5a1f9c"] : ["#0f5a44", "#15805c", "#1fae78", "#12694e"])[i % 4];
        g.beginPath();
        g.moveTo(X(a), -5);
        g.quadraticCurveTo(X(a * 1.02), ty * 0.62, X(ka), ty);
        g.quadraticCurveTo(X(ka * 0.6 + a * 0.24), H * 0.74, X(a * 0.46), H * 1.01);
        g.lineTo(X(b * 0.46), H * 1.01);
        g.quadraticCurveTo(X(kb * 0.6 + b * 0.24), H * 0.74, X(kb), ty);
        g.quadraticCurveTo(X(b * 1.02), ty * 0.62, X(b), -5);
        g.fill();
      }
      // a row of golden diamonds follows its hem
      for (let i = 0; i < 9; i++) {
        const t = (i + 0.3) / 9,
          q = 1 - t,
          x = q * q * tw * 0.93 + 2 * q * t * tw * 0.95 + t * t * tx * 1.35,
          yy = 2 * q * t * ty * 0.62 + t * t * ty;
        N.art(X(x), yy, S * 0.00042, [["#ffd36b", SUIT.d]], 1, d * 0.4 * t);
      }
      line(g, [[X(-S * 0.02), ty - S * 0.004], [X(tx * 0.8), ty + S * 0.012], [X(tx * 1.75), ty - S * 0.006]], S * 0.013, "#a8741e");
      line(g, [[X(-S * 0.02), ty - S * 0.006], [X(tx * 0.8), ty + S * 0.01], [X(tx * 1.75), ty - S * 0.008]], S * 0.007, "#ffd36b");
      // a bell at the end of the cord
      N.art(X(tx * 1.75), ty + S * 0.026, S * 0.001, [["#8a5a14", "M-22 0a22 22 0 1 0 44 0a22 22 0 1 0-44 0z"], ["#ffd36b", "M-19-1a19 19 0 1 0 38 0a19 19 0 1 0-38 0z"], ["#fff3c4", "M-12-8a6 6 0 1 0 12 0a6 6 0 1 0-12 0z"], ["#5a3408", "M-12 5H12M0 5V18", 4]]);
    }
    // the pelmet: points like the collar of a jester, each with a bell
    {
      const n = Math.max(7, Math.round(W / (S * 0.17))) | 1,
        w = W / n;
      for (let i = -1; i <= n; i++) {
        const x = i * w,
          a = i % 2 ? "#6a28b0" : "#15805c",
          b = i % 2 ? "#4a1686" : "#0f5a44",
          l = H * (0.075 + 0.05 * Math.pow(Math.abs((i + 0.5) / n - 0.5) * 2, 2));
        N.poly([[x, -8], [x + w, -8], [x + w / 2, l]], "#12071f");
        N.poly([[x + w * 0.03, -8], [x + w / 2, -8], [x + w / 2, l - S * 0.006]], a);
        N.poly([[x + w / 2, -8], [x + w * 0.97, -8], [x + w / 2, l - S * 0.006]], b);
        N.disc(x + w / 2, l + S * 0.004, S * 0.011, "#8a5a14");
        N.disc(x + w / 2, l + S * 0.003, S * 0.009, "#ffd36b");
        N.disc(x + w / 2 - S * 0.003, l, S * 0.003, "#fff3c4");
      }
      g.fillStyle = "#ffd36b";
      g.fillRect(-60, -30, W + 120, 30 + S * 0.007);
    }
    // a near hill, and the cards he has dropped
    const top = (u) => H * (1.0 - 0.105 * Math.pow(Math.abs(u * 2 - 1), 2.3) + 0.006 * Math.sin(u * 17));
    shaded(N, W, H, top, "#12071f", "rgba(110,60,170,.65)", H * 0.88);
    N.grass(Math.round(W / 11), top, S * 0.034, ["#12071f", "#2a1250", "#4a1f86", "#1a6a50"]);
    const face = (x, y, w, k, turn, back) => {
      playCard(N, x, y, w, k, { turn, back });
      if (back) return;
      const s = w / 100,
        at = (u, v) => [x + (u * Math.cos(turn) - v * Math.sin(turn)) * s, y + (u * Math.sin(turn) + v * Math.cos(turn)) * s];
      suitAt(N, ...at(0, -75), s * 1.15, k, null, turn);
      suitAt(N, ...at(-34, -130), s * 0.36, k, null, turn);
      suitAt(N, ...at(34, -20), s * 0.36, k, null, turn + Math.PI);
    };
    const cards = wide
      ? [[0.17, 0.12, "s", -0.42, 1], [0.205, 0.125, "h", -0.12], [0.25, 0.115, "c", 0.26], [0.74, 0.115, "d", -0.3], [0.785, 0.13, "s", 0.05], [0.835, 0.12, "h", 0.42, 1]]
      : [[0.2, 0.12, "h", -0.2], [0.32, 0.11, "s", 0.2], [0.75, 0.12, "d", 0.1]];
    for (const [u, w, k, a, back] of cards) face(u * W, top(u) + S * 0.03, w * S, k, a, back);
    // masks for the guests, on ribbons
    const MASK = "M0-14C18-36 58-38 84-24 82 10 60 30 36 29 18 28 10 13 0 10-10 13-18 28-36 29-60 30-82 10-84-24-58-38-18-36 0-14z",
      EYES = "M16-5C27-18 46-18 58-9 50 5 30 9 16-5zM-16-5C-27-18-46-18-58-9-50 5-30 9-16-5z";
    for (const [u, v, s, a, c1, c2] of wide ? [[0.1, 0.66, 1.05, -0.2, "#ffd36b", "#c08a2a"], [0.905, 0.63, 1.1, 0.18, "#fffaf0", "#d9c2ff"]] : [[0.13, 0.66, 0.8, -0.2, "#ffd36b", "#c08a2a"], [0.88, 0.62, 0.8, 0.2, "#fffaf0", "#d9c2ff"]]) {
      const x = u * W,
        yy = v * H,
        k = s * S * 0.0011;
      N.halo(x, yy, S * 0.14, "185,140,255", 0.3);
      for (const e of [-1, 1]) line(g, Array.from({ length: 24 }, (_, i) => [x + e * k * 80 + Math.sin(i * 0.5 + e) * S * 0.012 + e * i * S * 0.001, yy - k * 20 + (i / 23) * S * 0.2]), S * 0.006, e < 0 ? "#ff4f8f" : "#7dffb0");
      N.art(x, yy, k, [["#12071f", MASK, 9], [c1, MASK], [c2, "M0-14C18-36 58-38 84-24 82 10 60 30 36 29 18 28 10 13 0 10z"], ["#ff4f8f", "M34-31l8 9-8 9-8-9z"], ["#1fae78", "M-34-31l8 9-8 9-8-9z"], ["#12071f", EYES], ["#c02f7a", "M60-32C70-70 104-92 132-88 116-74 108-52 84-24z"], ["#15805c", "M52-34C52-72 70-104 96-116 88-92 90-62 72-30z"], ["#ffd36b", "M62-34C74-60 94-78 120-84M58-36C62-66 74-90 90-106", 3]], 1, a);
    }
    return { W, H, pic: B.pic, front: N.pic, lamps, S, flags, bulbs, moon: { x: mx, y: my, r: mr }, castle: { x: cx, y: baseY - S * 0.2 } };
  }
  BG.add("joker", (K) => {
    const { X, R, PI2, glow, star4 } = K;
    const get = painted(paintMasque);
    const P = Object.fromEntries(Object.entries(SUIT).map(([k, d]) => [k, new Path2D(d)]));
    const suit = (any) => {
      const k = "hdsc"[(Math.random() * 4) | 0],
        red = k === "h" || k === "d";
      return { x: R(0, K.W), y: any ? R(0, K.H) : -40, s: R(0.22, 0.5), v: R(16, 40), r: R(0, PI2), q: R(-0.8, 0.8), f: R(0.6, 1.6), o: R(0, PI2), k, c: red ? (R(0, 1) < 0.5 ? "#ff5f95" : "#7dffb0") : R(0, 1) < 0.5 ? "#b277ff" : "#e9dcff" };
    };
    const conf = (any) => ({ x: R(0, K.W), y: any ? R(0, K.H) : -10, w: R(4, 8), h: R(7, 12), v: R(30, 70), r: R(0, PI2), q: R(-3, 3), f: R(1, 3), o: R(0, PI2), c: ["#7dffb0", "#b277ff", "#ffd36b", "#ff5f95", "#6ef0ff"][(Math.random() * 5) | 0] });
    return {
      fps: 30,
      init: () => ({ su: Array.from({ length: K.count(42000, 8, 22) }, () => suit(true)), cf: Array.from({ length: K.count(20000, 18, 54) }, () => conf(true)), boom: [], wink: 0, next: R(4, 7) }),
      burst(s) {
        for (let i = 0; i < 120; i++) {
          const a = R(-Math.PI * 0.95, -Math.PI * 0.05),
            v = R(250, 700);
          s.boom.push({ ...conf(false), x: K.W / 2, y: K.H, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: R(2, 3.5) });
        }
        s.next = 0;
      },
      draw(s, dt) {
        const M = get();
        if (!show(K, M)) return;
        const { W, H, T } = K,
          fx = W / M.W,
          fy = H / M.H,
          U = Math.min(W, H);
        // the moon looks at you, and winks
        s.next -= dt;
        if (s.next < 0) (s.wink = 0.5), (s.next = R(6, 12));
        s.wink = Math.max(0, s.wink - dt);
        const mr = M.moon.r * fx,
          sway = Math.sin(T * 0.5) * mr * 0.06;
        for (const d of [-1, 1]) {
          const ex = M.moon.x * fx + d * mr * 0.45 + sway,
            ey = M.moon.y * fy - mr * 0.23,
            shut = d > 0 && s.wink > 0 ? 0.12 : 1;
          glow(ex, ey, mr * 0.2, "#7dffb0", 0.55 * shut);
          X.fillStyle = "#c8ffde";
          X.beginPath();
          X.ellipse(ex, ey, mr * 0.075, mr * 0.075 * shut, 0, 0, PI2);
          X.fill();
        }
        X.globalCompositeOperation = "lighter";
        const col = ["#ffd36b", "#7dffb0", "#ff78be", "#b98cff"];
        // the lamps of the carnival run around, colour after colour
        for (const [i, b] of M.bulbs.entries()) {
          const a = Math.max(0, Math.sin(T * 2.2 - i * 0.7));
          if (a > 0.05) glow(b[0] * fx, b[1] * fy + U * 0.006, U * 0.028, col[b[2]], a * 0.8);
        }
        glow(M.castle.x * fx, M.castle.y * fy, U * 0.3, "#ff9ade", 0.12 + 0.05 * Math.sin(T * 0.8));
        // bells at the tips of the roofs
        X.fillStyle = "#fff3c4";
        for (const [i, f] of M.flags.entries()) star4(f.x * fx, f.y * fy, U * (0.007 + 0.009 * Math.max(0, Math.sin(T * 1.7 + i * 1.9))), 0.9);
        X.globalCompositeOperation = "source-over";
        for (const c of s.cf) {
          c.y += c.v * dt;
          c.x += Math.sin(T * c.f + c.o) * 20 * dt;
          c.r += c.q * dt;
          if (c.y > H + 12) Object.assign(c, conf(false));
        }
        for (let i = s.boom.length - 1; i >= 0; i--) {
          const c = s.boom[i];
          c.vy += 420 * dt;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.r += c.q * dt;
          if ((c.l -= dt) < 0) s.boom.splice(i, 1);
        }
        for (const arr of [s.cf, s.boom])
          for (const c of arr) {
            X.save();
            X.translate(c.x, c.y);
            X.rotate(c.r);
            X.scale(1, Math.cos(T * c.f * 2 + c.o));
            X.globalAlpha = c.l === undefined ? 0.75 : Math.min(1, c.l);
            X.fillStyle = c.c;
            X.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
            X.restore();
          }
        for (const q of s.su) {
          q.y += q.v * dt;
          q.r += q.q * dt;
          q.x += Math.sin(T * q.f + q.o) * 14 * dt;
          if (q.y > H + 40) Object.assign(q, suit(false));
          X.save();
          X.translate(q.x, q.y);
          X.rotate(q.r);
          X.scale(q.s * Math.cos(T * q.f + q.o), q.s);
          X.globalAlpha = 0.6;
          X.fillStyle = q.c;
          X.fill(P[q.k]);
          X.restore();
        }
        X.globalAlpha = 1;
      },
    };
  });

  // ---------- Ascended: Reficul's throne among the stars, with the six deities around it ----------
  // the six deities, each with a colour and a sign: [colour, light, sign]
  const SIX = [
    ["200,30,52", "#ff8a96", "M0 34L-7 24V-8H-18V-15H-5V-32H5V-15H18V-8H7V24z"],
    ["235,130,30", "#ffc88a", "M-20 26L-24 2C-26-24-13-34 0-34S26-24 24 2L20 26H9L13 0C15-15 9-22 0-22S-15-15-13 0L-9 26z"],
    ["224,176,40", "#ffeaa0", "M0-36C18-16 24-4 20 12 17 26 8 32 0 32S-17 26-20 12C-22 0-14-6-10-16-4-10-2-20 0-36z"],
    ["60,110,235", "#b4ccff", "M-24-26Q0-38 24-26V6Q22 26 0 36-22 26-24 6z"],
    ["232,70,132", "#ffc0d8", "M0 32C-38 4-36-28-16-28-6-28 0-20 0-13 0-20 6-28 16-28 36-28 38 4 0 32z"],
    ["140,80,220", "#dcc0ff", "M0-34L22 0 0 34-22 0z"],
  ];
  function paintCosmos(W, H) {
    const B = sheet(W, H, 131),
      { G, pic, rr, grad, halo, poly, disc, art } = B,
      S = Math.min(W, H),
      wide = W / H > 1.15,
      cx = W / 2,
      hy = H * 0.665,
      ry = H * 0.36,
      R0 = Math.min(S * 0.33, W * 0.4);
    G.fillStyle = grad(0, 0, 0, hy, [[0, "#04030b"], [0.5, "#120a30"], [0.85, "#2c1a66"], [1, "#5a3aa0"]]);
    G.fillRect(0, 0, W, H);
    // clouds of light: they follow the arms of a galaxy that turns around the throne
    G.globalCompositeOperation = "lighter";
    for (let i = 0; i < 420; i++) {
      const arm = i % 2,
        t = rr(0.08, 1),
        a = t * 5.2 + arm * Math.PI + rr(-0.32, 0.32),
        r = t * Math.max(W * 0.62, S * 0.7),
        x = cx + Math.cos(a) * r,
        y = ry + Math.sin(a) * r * 0.52;
      halo(x, y, S * rr(0.05, 0.17) * (0.5 + t), ["130,70,240", "40,130,190", "220,90,190", "240,180,90"][Math.min(3, (t * 3.2 + rr(0, 0.9)) | 0)], rr(0.05, 0.12));
    }
    G.globalCompositeOperation = "source-over";
    for (let i = 0; i < W * 1.1; i++) {
      const z = rr(0, 1) ** 3;
      G.globalAlpha = rr(0.15, 0.95);
      G.fillStyle = i % 7 === 0 ? "#ffe0a0" : i % 11 === 0 ? "#a8e0ff" : "#f2ecff";
      const s = 0.6 + z * 2.2;
      G.fillRect(rr(0, W), rr(0, hy), s, s);
    }
    G.globalAlpha = 1;
    // two worlds hang in the sky: one of light, and one with a ring
    const world = (x, y, r, a, b, c, ring) => {
      halo(x, y, r * 2.4, c, 0.35);
      const arc = (from, to) => {
        for (const [k, w, col] of [[1.75, 0.16, "rgba(255,226,170,.75)"], [2.05, 0.08, "rgba(210,180,255,.6)"]]) {
          G.strokeStyle = col;
          G.lineWidth = r * w;
          G.beginPath();
          G.ellipse(x, y, r * k, r * k * 0.27, -0.32, from, to);
          G.stroke();
        }
      };
      if (ring) arc(Math.PI, PI2);
      disc(x, y, r, a);
      G.save();
      G.beginPath();
      G.arc(x, y, r, 0, PI2);
      G.clip();
      for (let i = 0; i < 9; i++) {
        G.globalAlpha = 0.22 + 0.2 * hash(i, r | 0);
        disc(x + rr(-0.6, 0.6) * r, y + (i / 4.5 - 1) * r, r * rr(0.7, 1.4), i % 2 ? b : "#ffffff", r * rr(0.05, 0.13));
      }
      G.globalAlpha = 1;
      const g = G.createRadialGradient(x - r * 0.5, y - r * 0.5, r * 0.3, x - r * 0.3, y - r * 0.3, r * 1.55);
      g.addColorStop(0, "rgba(255,255,255,.18)");
      g.addColorStop(0.45, "rgba(10,4,30,0)");
      g.addColorStop(1, "rgba(6,3,20,.92)");
      G.fillStyle = g;
      G.fillRect(x - r, y - r, r * 2, r * 2);
      G.restore();
      if (ring) arc(0, Math.PI);
    };
    world(W * (wide ? 0.13 : 0.14), H * 0.25, S * 0.085, "#c86a9a", "#7a2f7a", "255,140,190", true);
    world(W * (wide ? 0.885 : 0.88), H * 0.2, S * 0.055, "#4aa6c8", "#1d5a8a", "120,210,255", false);
    // ---- the great halo behind the throne ----
    halo(cx, ry, R0 * 1.7, "255,206,110", 0.4);
    const ring = (r, w, c, a = 1) => {
      G.globalAlpha = a;
      G.strokeStyle = c;
      G.lineWidth = w;
      G.beginPath();
      G.arc(cx, ry, r, 0, PI2);
      G.stroke();
      G.globalAlpha = 1;
    };
    ring(R0, S * 0.022, "#7a5312");
    ring(R0, S * 0.015, "#e8b040");
    ring(R0 * 1.012, S * 0.004, "#fff3c4");
    ring(R0 * 0.93, S * 0.0022, "#ffd36b", 0.7);
    ring(R0 * 0.72, S * 0.0022, "#ffd36b", 0.5);
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * PI2,
        l = i % 12 === 0 ? 0.16 : i % 6 === 0 ? 0.11 : 0.05;
      line(G, [[cx + Math.cos(a) * R0 * 1.05, ry + Math.sin(a) * R0 * 1.05], [cx + Math.cos(a) * R0 * (1.05 + l), ry + Math.sin(a) * R0 * (1.05 + l)]], S * (i % 6 ? 0.0018 : 0.0036), "#ffd98a");
    }
    // two triangles in the circle, for the three deities of light and the three of shadow
    for (let k = 0; k < 2; k++)
      line(G, [0, 1, 2, 3].map((i) => [cx + Math.sin(i * 2.0944 + k * Math.PI) * R0 * 0.93, ry - Math.cos(i * 2.0944 + k * Math.PI) * R0 * 0.93]), S * 0.0028, "rgba(255,216,130,.6)");
    // the halo is broken, like his own: two cracks run through it
    for (const [a, b] of [[-0.62, 1], [-2.72, -1]]) {
      const x = cx + Math.cos(a) * R0,
        y = ry + Math.sin(a) * R0;
      art(x, y, S * 0.0011, [["#150c38", "M-12-26L4-8-6 2 12 24 2 30-16 8-6-4-22-20z"], ["#ff9a4a", "M-10-22L4-7-7 2 9 24", 2.4]], b, a + Math.PI / 2);
    }
    // ---- a sea of clouds far below, and castles of both worlds on their islands ----
    B.clouds(H * 0.6, S * 0.05, "#7a58c8", "#33207a", 0.5);
    const isle = (x, y, w, castleCol, up = 1) => {
      G.save();
      G.translate(x, y);
      G.scale(1, up);
      poly([[-w, 0], [-w * 0.72, w * 0.22], [-w * 0.5, w * 0.2], [-w * 0.24, w * 0.6], [0, w * 0.46], [w * 0.2, w * 0.78], [w * 0.42, w * 0.3], [w * 0.7, w * 0.26], [w, 0]], "#1a1044");
      poly([[-w, 0], [-w * 0.72, w * 0.22], [-w * 0.5, w * 0.2], [-w * 0.24, w * 0.6], [-w * 0.1, 0]], "#33207a");
      disc(0, 0, w, "#4a34a0", w * 0.09);
      B.castle(0, w * 0.03, w * 1.35, castleCol, { lit: 0.6 });
      G.restore();
    };
    const light = { lit: "#e6dcff", wall: "#a08ce0", dark: "#4a3a98", roof: "#7a2f8a", roofLit: "#c860b0", win: "#ffe08a", off: "#3a2a80", glow: "255,214,120", gate: "#2a1a60" },
      dark = { lit: "#7a4a9a", wall: "#3a2260", dark: "#1a0e38", roof: "#2a1450", roofLit: "#8a3a7a", win: "#ff9a5a", off: "#12082a", glow: "255,120,70", gate: "#ff8a4a" };
    if (wide) {
      isle(W * 0.225, H * 0.52, S * 0.1, light);
      // below stands above here: the kingdom he fell from, and the one he fell to
      isle(W * 0.775, H * 0.36, S * 0.1, dark, -1);
    } else isle(W * 0.17, H * 0.53, S * 0.1, light);
    B.clouds(H * 0.655, S * 0.05, "#a07ae0", "#4a2f9a", 0.4);
    // ---- the floor: black glass that keeps the stars a second time ----
    const q = pic.width / W,
      depth = H - hy;
    for (let y = 0; y < depth; y += 2) {
      const src = hy - (y + 2) * 1.75;
      if (src > 0) G.drawImage(pic, 0, src * q, W * q, 3.4 * q, Math.sin(y * 0.3) * (0.5 + y * 0.012), hy + y, W, 2.6);
    }
    G.fillStyle = grad(0, hy, 0, H, [[0, "rgba(150,110,240,.45)"], [0.12, "rgba(16,8,50,.42)"], [1, "rgba(4,3,12,.84)"]]);
    G.fillRect(0, hy, W, depth);
    // squares of a board that has no end
    const X0 = (k, y) => cx + (k * S * 0.17 * (y - H * 0.6)) / (H * 0.4) * 1.5;
    for (let j = 0; j < 9; j++) {
      const f = (t) => hy + H * 0.012 + (H * 1.02 - hy) * Math.pow(t / 9, 1.8),
        y0 = f(j),
        y1 = f(j + 1),
        kn = Math.min(60, Math.ceil(W / (S * 0.17) / ((y0 - H * 0.6) / (H * 0.4)) / 2) + 1);
      for (let k = -kn; k < kn; k++) if ((k + j) & 1) poly([[X0(k, y0), y0], [X0(k + 1, y0), y0], [X0(k + 1, y1), y1], [X0(k, y1), y1]], "rgba(190,160,255,.1)");
      line(G, [[0, y0], [W, y0]], 1, "rgba(220,196,255,.12)");
    }
    // ---- the throne nobody dares to sit on ----
    const ts = S * 0.00105,
      ty = hy + H * 0.02;
    halo(cx, ty - 250 * ts, S * 0.3, "255,206,120", 0.55);
    for (let i = 0; i < 5; i++) {
      const w = S * (0.32 - i * 0.042),
        y = ty + H * (0.062 - i * 0.02);
      poly([[cx - w, y], [cx + w, y], [cx + w * 1.03, y + H * 0.024], [cx - w * 1.03, y + H * 0.024]], i % 2 ? "#2a1a60" : "#160d3a");
      G.fillStyle = "#ffd36b";
      G.fillRect(cx - w, y, w * 2, Math.max(1.5, S * 0.002));
    }
    art(cx, ty - H * 0.018, ts, [
      // wings of gold and shadow carry the seat
      ["#0c0724", "M-60-180C-150-190-240-260-290-400-250-370-236-372-214-366-250-410-262-450-262-490-220-430-190-420-166-414-184-450-190-480-186-510-150-440-110-400-70-370zM60-180C150-190 240-260 290-400 250-370 236-372 214-366 250-410 262-450 262-490 220-430 190-420 166-414 184-450 190-480 186-510 150-440 110-400 70-370z"],
      ["#ffd36b", "M-70-200C-150-206-230-270-278-376M-78-240C-150-250-214-330-252-462M-80-290C-130-320-164-400-180-486M70-200C150-206 230-270 278-376M78-240C150-250 214-330 252-462M80-290C130-320 164-400 180-486", 4],
      ["#0c0724", "M-104 0V-140l-22-10v-22h34L-84-330Q-60-400 0-440 60-400 84-330L92-172h34v22l-22 10V0z"],
      ["#2a1a60", "M-96-4V-136h26V-320Q-50-384 0-418V-4z"],
      ["#8a5ae0", "M-56-62V-280Q-52-342 0-372 52-342 56-280V-62z"],
      ["#5a34b0", "M0-372Q52-342 56-280V-62H0z"],
      ["#c8a8ff", "M-56-62H56l12 30H-68z"],
      ["#ffd36b", "M-104 0V-140l-22-10v-22h34L-84-330Q-60-400 0-440 60-400 84-330L92-172h34v22l-22 10V0", 5],
      ["#ffd36b", "M-40-452L-48-500-22-478 0-520 22-478 48-500 40-452z"],
      ["#fff3c4", "M-40-452L-48-500-22-478 0-520V-452z"],
      ["#fff3d0", "M0-330l14 26-14 26-14-26z"],
    ]);
    // the six stones of the deities: they stand on both sides of the way to him
    const stones = [];
    const ps = wide ? [[0.335, 0.15], [0.225, 0.24], [0.098, 0.37]] : [[0.27, 0.13], [0.13, 0.2], [0.0, 0.3]];
    ps.forEach(([u, h], j) => {
      for (const d of [-1, 1]) {
        const k = j * 2 + (d > 0 ? 1 : 0),
          [c, lit, sign] = SIX[k],
          x = cx + d * (0.5 - u) * W,
          y = H * (0.735 + 0.085 * j),
          l = S * h,
          w = l * 0.36;
        // its light on the glass
        G.globalCompositeOperation = "lighter";
        G.save();
        G.translate(x, y + l * 0.1);
        G.scale(1, 0.28);
        halo(0, 0, l * 0.85, c, 0.75);
        G.restore();
        halo(x, y - l * 0.55, l * 0.95, c, 0.4);
        G.globalCompositeOperation = "source-over";
        poly([[x - w / 2, y - l * 0.06], [x - w * 0.42, y - l], [x, y - l * 1.16], [x + w * 0.42, y - l], [x + w / 2, y - l * 0.06], [x, y + l * 0.05]], "#0c0724");
        poly([[x - w * 0.45, y - l * 0.07], [x - w * 0.37, y - l * 0.98], [x, y - l * 1.12], [x, y + l * 0.02]], "#3a2a7c");
        poly([[x + w * 0.45, y - l * 0.07], [x + w * 0.37, y - l * 0.98], [x, y - l * 1.12], [x, y + l * 0.02]], "#20144e");
        line(G, [[x - w * 0.42, y - l], [x, y - l * 1.16], [x + w * 0.42, y - l]], l * 0.014, "#ffd98a");
        line(G, [[x - w / 2, y - l * 0.06], [x - w * 0.42, y - l]], l * 0.009, `rgb(${c})`);
        line(G, [[x + w / 2, y - l * 0.06], [x + w * 0.42, y - l]], l * 0.009, `rgb(${c})`);
        art(x, y - l * 0.62, l * 0.0042, [[`rgba(${c},.55)`, sign, 12], [lit, sign]]);
        for (let i = 0; i < 4; i++) line(G, [[x - w * (0.24 - 0.05 * (i % 2)), y - l * (0.34 - i * 0.055)], [x + w * (0.24 - 0.05 * (i % 3)), y - l * (0.34 - i * 0.055)]], l * 0.008, `rgba(${c},.7)`);
        stones.push({ x, y: y - l * 0.62, r: l * 0.42, c: `rgb(${c})` });
      }
    });
    // ---- the near layer: what fell with him ----
    const N = sheet(W, H, 132),
      g = N.G,
      lamps = [];
    const st = { lit: "#cbb8ff", wall: "#6f58b8", dark: "#33237a", deep: "#160d3a", gold: "#ffd36b" };
    // a broken column on the left, and the piece of it that never came down on the right
    const colw = Math.min(W * 0.042, H * 0.08);
    N.column(colw * 0.62, H * 0.34, H * 1.01, colw, st, true);
    N.column(W - colw * 0.62, H * 0.52, H * 1.01, colw, st, true);
    g.save();
    g.translate(W - colw * 0.7, H * 0.2);
    g.rotate(0.24);
    N.column(0, -H * 0.13, H * 0.12, colw * 0.92, st);
    g.restore();
    // rocks that float, with gold in their veins
    const rock = (x, y, r, turn) => {
      const n = 9,
        p = Array.from({ length: n }, (_, i) => {
          const a = (i / n) * PI2 + turn,
            k = r * (0.72 + 0.4 * hash(i, (x + y) | 0));
          return [x + Math.cos(a) * k, y + Math.sin(a) * k * 0.72];
        });
      N.poly(p, "#160d3a");
      for (let i = 0; i < n; i++) {
        const a = p[i],
          b = p[(i + 1) % n],
          m = (a[1] + b[1]) / 2 - y + ((a[0] + b[0]) / 2 - x) * 0.5;
        N.poly([a, b, [x + r * 0.1, y - r * 0.08]], m < -r * 0.15 ? "#6a50b8" : m < r * 0.2 ? "#3a2880" : "#1e1250");
      }
      line(g, [p[1], [x + r * 0.2, y + r * 0.1], [x - r * 0.12, y - r * 0.05], p[5]], Math.max(1.4, r * 0.035), "#ffd36b");
    };
    for (const [u, v, r, a] of wide ? [[0.175, 0.13, 0.036, 0.4], [0.245, 0.075, 0.016, 2], [0.115, 0.055, 0.02, 1], [0.83, 0.08, 0.03, 1.4], [0.78, 0.15, 0.014, 0.2], [0.17, 0.9, 0.045, 2.2], [0.87, 0.92, 0.036, 0.9]] : [[0.12, 0.1, 0.035, 0.4], [0.3, 0.05, 0.018, 1], [0.76, 0.07, 0.026, 1.4]]) rock(u * W, v * H, r * S, a);
    // the edge of the glass, and his burnt feathers on it
    const top = (u) => H * (1.0 - 0.075 * Math.pow(Math.abs(u * 2 - 1), 2.6) + 0.004 * Math.sin(u * 40));
    shaded(N, W, H, top, "#0a0620", "rgba(120,88,210,.6)", H * 0.91);
    line(g, Array.from({ length: 121 }, (_, i) => [(i / 120) * W, top(i / 120)]), S * 0.003, "rgba(255,211,107,.75)");
    for (let i = 0; i < (wide ? 15 : 8); i++) {
      const u = i % 2 ? N.rr(0.0, 0.3) : N.rr(0.7, 1),
        y = top(u) + S * 0.014;
      N.art(u * W, y, S * N.rr(0.0009, 0.0015), [["#0a0620", "M0 0C-16-14-20-50-2-84 18-54 16-18 0 0z"], [i % 3 ? "#4a3a90" : "#e6dcff", "M0-4C-12-18-15-48-2-78 13-52 12-20 0-4z"], ["#0a0620", "M-1-74Q3-40 0 10M0-26l-9-10M1-38l9-9M0-50l-8-9", 2.2], ["#ff9a4a", "M-8-66L-2-82 6-66", 2]], i % 2 ? 1 : -1, N.rr(-0.9, 0.9));
    }
    return { W, H, pic, front: N.pic, lamps, S, hy, stones, ring: { x: cx, y: ry, r: R0 }, throne: { x: cx, y: ty - 300 * ts - H * 0.018 } };
  }
  BG.add("ascended", (K) => {
    const { X, R, PI2, glow, star4 } = K;
    const get = painted(paintCosmos);
    return {
      fps: 30,
      init: () => ({ st: Array.from({ length: K.count(9000, 50, 150) }, () => ({ x: R(0, K.W), y: R(0, 0.64) * K.H, z: R(0.2, 1), o: R(0, PI2) })), sh: [], next: R(2, 4), nova: 0, up: Array.from({ length: K.count(30000, 14, 40) }, () => ({ x: R(0, K.W), y: R(0.3, 1) * K.H, v: R(8, 24), s: R(0.8, 2.2), o: R(0, PI2) })) }),
      burst(s) {
        s.nova = 1;
      },
      draw(s, dt) {
        const M = get();
        if (!show(K, M)) return;
        const { W, H, T } = K,
          fx = W / M.W,
          fy = H / M.H,
          U = Math.min(W, H),
          cx = M.ring.x * fx,
          cy = M.ring.y * fy,
          r0 = M.ring.r * fy;
        X.globalCompositeOperation = "lighter";
        for (const p of s.st) {
          const a = (0.2 + 0.8 * Math.abs(Math.sin(T * (0.5 + p.z) + p.o))) * p.z;
          X.fillStyle = p.z > 0.8 ? "#fff3d0" : "#dfe4ff";
          if (p.z > 0.93) star4(p.x, p.y, 9 * a, a);
          X.globalAlpha = a;
          X.fillRect(p.x, p.y, p.z * 2, p.z * 2);
        }
        X.globalAlpha = 1;
        // the halo breathes, and thin circles turn inside it
        glow(cx, cy, r0 * 1.25, "#ffd36b", 0.13 + 0.06 * Math.sin(T * 0.8));
        X.strokeStyle = "#ffe9b0";
        X.save();
        X.translate(cx, cy);
        for (const [k, sp, d, w] of [[1.24, 0.05, [4, 12], 1.6], [0.83, -0.08, [r0 * 0.3, r0 * 0.12], 2], [0.6, 0.11, [2, 9], 1.6]]) {
          X.save();
          X.rotate(T * sp);
          X.globalAlpha = 0.5;
          X.lineWidth = w;
          X.setLineDash(d);
          X.beginPath();
          X.arc(0, 0, r0 * k, 0, PI2);
          X.stroke();
          X.restore();
        }
        X.restore();
        glow(M.throne.x * fx, M.throne.y * fy, U * 0.1, "#fff0c0", 0.4 + 0.15 * Math.sin(T * 1.1));
        // the six deities are lights that circle around the throne, each bound to a stone
        for (const [i, [c, lit]] of SIX.entries()) {
          const a = T * 0.12 + (i * PI2) / 6;
          for (let k = 7; k >= 0; k--) {
            const b = a - k * 0.045;
            glow(cx + Math.cos(b) * r0, cy + Math.sin(b) * r0, U * (0.036 - k * 0.003), `rgb(${c})`, k ? 0.42 - k * 0.05 : 1);
          }
          X.fillStyle = lit;
          star4(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, U * 0.017, 1);
          const q = M.stones[i];
          glow(q.x * fx, q.y * fy, q.r * fy, q.c, 0.28 + 0.24 * Math.sin(T * 1.2 - i * 1.05));
        }
        // dust rises from the glass
        X.fillStyle = "#ffe0a0";
        for (const p of s.up) {
          p.y -= p.v * dt;
          p.x += Math.sin(T * 0.6 + p.o) * 5 * dt;
          if (p.y < H * 0.3) (p.y = H), (p.x = R(0, W));
          X.globalAlpha = cl((p.y / H - 0.3) * 4) * (0.35 + 0.35 * Math.sin(T * 1.6 + p.o));
          X.beginPath();
          X.arc(p.x, p.y, p.s, 0, PI2);
          X.fill();
        }
        // falling stars: he was one of them
        s.next -= dt;
        if (s.next <= 0) {
          const a = R(0.3, 0.7),
            v = R(600, 900);
          s.next = R(3, 7);
          s.sh.push({ x: R(0.2, 1.1) * W, y: R(-0.05, 0.3) * H, vx: -Math.cos(a) * v, vy: Math.sin(a) * v, l: 0.7 });
        }
        X.lineCap = "round";
        X.lineWidth = 2;
        for (let i = s.sh.length - 1; i >= 0; i--) {
          const p = s.sh[i];
          p.l -= dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.l <= 0 || p.y > M.hy * fy) {
            s.sh.splice(i, 1);
            continue;
          }
          const g = X.createLinearGradient(p.x, p.y, p.x - p.vx * 0.15, p.y - p.vy * 0.15);
          g.addColorStop(0, "rgba(255,246,220,1)");
          g.addColorStop(1, "rgba(255,246,220,0)");
          X.strokeStyle = g;
          X.globalAlpha = p.l / 0.7;
          X.beginPath();
          X.moveTo(p.x, p.y);
          X.lineTo(p.x - p.vx * 0.15, p.y - p.vy * 0.15);
          X.stroke();
        }
        if (s.nova > 0) {
          s.nova = Math.max(0, s.nova - dt * 0.45);
          const p = 1 - s.nova,
            big = Math.max(W, H);
          X.lineWidth = 4;
          for (const [i, [c]] of SIX.entries()) {
            X.strokeStyle = `rgb(${c})`;
            X.globalAlpha = s.nova;
            X.beginPath();
            X.arc(cx, cy, p * big * (0.5 + i * 0.08), 0, PI2);
            X.stroke();
          }
          glow(cx, cy, big * 0.5 * p + 40, "#fff3d0", s.nova * 0.6);
        }
        X.globalAlpha = 1;
        X.globalCompositeOperation = "source-over";
      },
    };
  });
})();
