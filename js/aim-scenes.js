// Deities Chess · The scenes while a power is aimed by hand (js/aim.js)
// They are painted on the stage of js/fx-stage.js with the props of js/fx-scenes.js and last until the player decides.
//   chosen   the piece is selected: fire, masks or hearts show what it can reach
//   aimed    the board opens onto the landscape of the deity, and the blow hangs in the air
//   threat   a warning is clicked: the same picture, seen from the other side
//   bow      the queen is dragged and pulls the string
// When the power is used, its scene takes over from the same picture (FXS.head). With reduced motion aim.js draws
// a still picture instead, and nothing here runs.
const AIMFX = (() => {
  const X = FXS,
    { cl, at, eo, io, back, mix, rn, PI2, xy, piece, fig, glow, shaft, alpha, move, disc, ring, poly, art, star, sparks, gather, blast, round, title } = X,
    { heart, flame, petal, card, smoke, beam, crack, MAUL, bowArt, arrowArt, night, crown, HEART, FLAME, DAGGER, HALBERD, SWORD2, SHIELD_L, SHIELD_R, candle, halo, wing, feather } = PROPS,
    G = () => X.G;
  let act = null, // the scene that is on
    key = "",
    near = -1, // the same, also while no piece is chosen
    nearT = 0,
    over = -1; // the square under the pointer

  /* ---------- the ground: the landscape with the whole position on it, so that one can still think ---------- */
  function ground(st, t, k, o, inner) {
    const im = X.pics["land-" + k],
      open = eo(at(t, 0, 460)) * 12,
      g = G();
    if (!im || !im.ok) X.load("land-" + k);
    g.save();
    round(-0.06, -0.06, 8.12, 8.12, 0.06);
    g.clip();
    if (open < 12) {
      g.beginPath();
      g.arc(o.x, o.y, open, 0, PI2);
      g.clip();
    }
    if (o.k) {
      g.translate(o.zx, o.zy);
      g.scale(1 + o.k, 1 + o.k);
      g.translate(-o.zx, -o.zy);
    }
    g.fillStyle = o.sky;
    g.fillRect(-0.2, -0.2, 8.4, 8.4);
    const z = 8.5 + 0.12 * Math.sin(t / 2600);
    if (im && im.ok) g.drawImage(im, 4 - z / 2, 4 - z / 2, z, z);
    g.fillStyle = o.veil;
    g.fillRect(-0.2, -0.2, 8.4, 8.4);
    for (let i = 0; i < 64; i++)
      if ((R(i) + F(i)) % 2) {
        const c = xy(i);
        g.fillStyle = o.dark;
        g.fillRect(c.x - 0.5, c.y - 0.5, 1, 1);
      }
    st.board.forEach((p, i) => {
      if (!p || o.on.includes(i) || (o.skip && o.skip.includes(i))) return;
      const c = xy(i);
      // a dark piece gets a pale edge, or it would be lost in a dark hall
      if (!o.bright && p.c === "b") for (const d of [-0.025, 0.025]) piece(look(p), p.c, c.x + d, c.y - 0.015, { a: 0.5, tint: o.edge });
      piece(look(p), p.c, c.x, c.y, { a: 0.88 });
    });
    night(t, o.night, o.ink, { x: o.zx, y: o.zy, r: 1.7 });
    for (const i of o.on) plate(i, back(at(t, 160 + (o.late && o.late.includes(i) ? 340 : 0), 480 + (o.late && o.late.includes(i) ? 340 : 0))), o, t);
    inner();
    g.restore();
    if (open < 11) ring(o.x, o.y, open, 0.12, o.col, 1 - at(t, 240, 460));
  }
  function plate(i, e, o, t, flat) {
    if (e <= 0) return;
    const c = xy(i),
      g = G();
    move(c.x, c.y, 0, e, () => {
      if (!flat) glow(0, 0, 1 + 0.08 * Math.sin(t / 260 + i), o.col, o.bright ? 0.6 : 0.4, !o.bright);
      round(-0.48, -0.48, 0.96, 0.96, 0.1);
      g.fillStyle = o.plate;
      g.fill();
      g.lineWidth = 0.05;
      g.strokeStyle = o.col;
      g.stroke();
    });
  }
  const put = (st, i, o = {}) => {
    const p = st.board[i],
      c = xy(i);
    if (p) piece(look(p), p.c, c.x + (o.dx || 0), c.y + (o.dy || 0), o);
  };

  /* ---------- the Horse Smith ---------- */
  const embers = (x, y, t, n, h, cols = ["#ffd27a", "#ff8a2a", "#fff2b3"]) => {
    for (let i = 0; i < n; i++) {
      const u = (t / (900 + 700 * rn(i, 4)) + rn(i, 5)) % 1;
      alpha(Math.sin(u * Math.PI), () => disc(x + (rn(i, 6) - 0.5) * 0.9 + Math.sin(u * 7 + i) * 0.08, y + 0.4 - u * h, 0.035 * (1.3 - u), cols[i % cols.length]));
    }
  };
  // a horseshoe in flat colours, h high
  const SHOE = "M-10 13C-20-3-13-16 0-16S20-3 10 13",
    shoe = (x, y, h, col, o = {}) =>
      art(x, y, h / 40, [["#3a1206", SHOE, 10.5], ["#3a1206", "M-16 13H-5M5 13H16", 7], [col, SHOE, 6.6], [col, "M-15 13H-6M6 13H15", 3.6], ["#3a1206", "M-14.2 3v.1M-13.4-5.5v.1M-7.5-12.6v.1M7.5-12.6v.1M13.4-5.5v.1M14.2 3v.1", 2.1]], o),
    FIRE = "#ff8a2a",
    fire = (x, y, h, t, a = 1) => {
      const rot = Math.sin(t / 90 + x * 9) * 0.1,
        k = h / 27;
      if (k <= 0) return;
      art(x, y, k, [["#3a1206", FLAME, 2.6], ["#ff6a1a", FLAME]], { rot, a, sy: 1 + Math.sin(t / 60 + x * 5) * 0.08 });
      art(x, y, k * 0.55, [["#ffd25a", FLAME]], { rot: rot * 1.3, a });
    },
    // the way torn into the ground: one dark edge, one flat colour
    WAY = [["#3a1206", 2.5], [FIRE, 1.35]];
  function horseChosen(st, t) {
    const k = xy(st.sel);
    put(st, st.sel);
    embers(k.x, k.y, t, 12, 1.25);
    st.to.forEach((i, n) => {
      const c = xy(i),
        u = at(t, 120 + n * 90, 400 + n * 90),
        hot = over === i;
      if (u <= 0) return;
      // a glowing shoe is burnt into the square
      shoe(c.x, c.y + 0.02, (hot ? 1.14 : 1.06 + 0.03 * Math.sin(t / 300 + n)) * mix(2.2, 1, eo(u)), hot ? "#ffb02e" : FIRE, { a: u });
      put(st, i);
      for (const d of [-1, 1]) fire(c.x + d * 0.37, c.y + 0.47, (over === i ? 0.42 : 0.28) * u * (0.9 + 0.2 * Math.sin(t / 130 + d)), t + d * 200 + n * 90);
      sparks(c.x, c.y, t - 300 - n * 90, { n: 14, d: 1, up: 0.3, fall: 0.6, life: 500, size: 0.04, cols: ["#fff2b3", "#ffc24a", "#ff7a1a"], long: true, seed: i });
    });
  }
  // where a knight turns on his way from a to b: two squares first, then one
  const corner = (a, b) => (Math.abs(b.y - a.y) > Math.abs(b.x - a.x) ? { x: a.x, y: b.y } : { x: b.x, y: a.y });
  const along = (a, c, b, u) => (u < 2 / 3 ? { x: mix(a.x, c.x, u * 1.5), y: mix(a.y, c.y, u * 1.5), w: Math.atan2(c.y - a.y, c.x - a.x) } : { x: mix(c.x, b.x, u * 3 - 2), y: mix(c.y, b.y, u * 3 - 2), w: Math.atan2(b.y - c.y, b.x - c.x) });
  // the way is torn open in the ground, glowing, and a shoe is stamped into it at every step
  function forgeWay(a, b, t, t0, k, seed) {
    const c = corner(a, b),
      u = at(t, t0, t0 + 360),
      w = 0.11 * k * (1 + 0.15 * Math.sin(t / 170 + seed));
    if (u <= 0) return;
    for (const [p, q, v] of [[a, c, cl(u * 1.5)], [c, b, cl(u * 3 - 2)]]) {
      if (v <= 0) continue;
      crack(p, q, v, w, WAY, seed, 0.13);
    }
    for (let i = 0; i < 3; i++) {
      const v = 0.24 + i * 0.25,
        p = along(a, c, b, v),
        s = at(t, t0 + v * 360, t0 + v * 360 + 130);
      if (s <= 0) continue;
      shoe(p.x, p.y, 0.34 * mix(2.4, 1, eo(s)), "#ffb02e", { rot: p.w + Math.PI / 2, a: s });
      sparks(p.x, p.y, t - t0 - v * 360 - 90, { n: 10, d: 0.7, up: 0.3, fall: 0.5, life: 420, size: 0.035, cols: ["#fff2b3", "#ffc24a"], long: true, seed: seed + i });
    }
  }
  function sight(x, y, t, col) {
    const u = eo(at(t, 420, 680));
    if (u <= 0) return;
    const g = G(),
      z = mix(4, 1, u) * (1 + 0.018 * Math.sin(t / 210));
    alpha(u * 0.75, () => {
      g.lineWidth = 0.022;
      g.strokeStyle = col;
      g.beginPath();
      for (const [p, q, v, w] of [[-9, 0, -0.68, 0], [0.68, 0, 9, 0], [0, -9, 0, -0.68], [0, 0.68, 0, 9]]) (g.moveTo(x + p, y + q), g.lineTo(x + v, y + w));
      g.stroke();
    });
    alpha(u, () =>
      move(x, y, 0, z, () => {
        ring(0, 0, 0.66, 0.15, "#2a0d06");
        ring(0, 0, 0.66, 0.1, "#c98a1a");
        ring(0, 0, 0.685, 0.03, "#fff0b0");
        ring(0, 0, 0.58, 0.02, "#ffd65a");
        move(0, 0, t / 2600, 1, () => {
          g.strokeStyle = "#2a0d06";
          g.lineWidth = 0.028;
          g.beginPath();
          for (let i = 0; i < 28; i++) {
            const q = (i / 28) * PI2;
            g.moveTo(Math.cos(q) * 0.62, Math.sin(q) * 0.62);
            g.lineTo(Math.cos(q) * (i % 7 ? 0.67 : 0.71), Math.sin(q) * (i % 7 ? 0.67 : 0.71));
          }
          g.stroke();
        });
        // four iron points turn the other way and close in
        move(0, 0, -t / 1500, 1, () => {
          for (let i = 0; i < 4; i++) move(0, 0, (i * Math.PI) / 2, 1, () => art(0, -0.5 + 0.035 * Math.sin(t / 200), 0.018, [["#2a0d06", "M0 11L-7-8H7z", 3], ["#ffd65a", "M0 11L-7-8H7z"], ["#fff6cf", "M0 8L-5-7H-1z"]]));
        });
      }),
    );
    star(x - 0.47, y - 0.47, 0.5 * Math.sin(Math.PI * at(t, 640, 900)), "#fff", 1, t / 300, 0.08);
  }
  function horseAimed(st, t) {
    const a = xy(st.sel),
      b = xy(st.at),
      hot = st.to.includes(over) ? over : st.to[Math.floor(Math.max(0, t - 900) / 1500) % st.to.length],
      sure = st.to.includes(over);
    ground(st, t, "forge", { x: a.x, y: a.y, zx: b.x, zy: b.y, k: 0.045 * io(at(t, 380, 700)), on: [st.sel, st.at, ...st.to], late: st.to, col: "#ff9a35", plate: "#e2b98cf2", sky: "#1a0c08", edge: "#e0a070", veil: "#1c080230", dark: "#12060240", ink: "#140502", night: 0.25 * at(t, 300, 700) }, () => {
      glow(xy(hot).x, xy(hot).y, 1.25, "#ff7a1a", at(t, 1040, 1250) * (sure ? 0.6 : 0.35));
      plate(hot, 1, { col: "#ff9a35", plate: sure ? "#ffd08a" : "#f2c48e" }, t, true);
      st.to.forEach((i, n) => forgeWay(b, xy(i), t, 720 + n * 110, i === hot ? 1.15 : 0.7, i));
      forgeWay(a, b, t, 130, 1.25, 7);
      // the ghost of the knight gallops ahead, again and again
      const run = ((Math.max(0, t - 900) % 2000) / 800) * 1.0;
      if (t > 900 && run < 1)
        for (let j = 3; j >= 0; j--) {
          const v = cl(run - j * 0.05),
            p = along(a, corner(a, b), b, v);
          piece("n", st.board[st.sel].c, p.x, p.y - 0.3 * Math.abs(Math.sin(v * Math.PI * 3)), { tint: "#ffe0a0", a: (0.55 - j * 0.13) * Math.sin(Math.PI * cl(run * 0.9 + 0.08)) });
        }
      put(st, st.sel);
      embers(a.x, a.y, t, 14, 1.5);
      const fear = 0.022 * at(t, 650, 900);
      put(st, st.at, { dx: Math.sin(t / 19) * fear });
      sight(b.x, b.y, t, "#ffd27a");
      blast(b.x, b.y, 2.6 * eo(at(t, 660, 1060)), "#ffb24a", at(t, 650, 670) * (1 - at(t, 700, 1060)) * 0.8);
      for (const i of st.to) {
        const c = xy(i),
          u = at(t, 1040, 1250),
          on = i === hot;
        put(st, i, { dx: on ? Math.sin(t / 17 + i) * 0.025 * u : 0 });
        for (let q = 0; q < 4; q++) fire(c.x - 0.39 + q * 0.26, c.y + 0.5, u * (on ? 0.5 : 0.24) * (0.7 + 0.5 * rn(q, i)), t + q * 130 + i * 70);
      }
    });
    // the hammer hangs over the piece that would be struck next
    const h = xy(hot),
      fy = h.y > 1.2 ? 1 : -1,
      side = h.x < 4 ? 1 : -1,
      e = 1 - Math.pow(0.86, st.dt / 16);
    if (!st.h) st.h = { x: b.x, y: b.y - 1.3, s: side };
    st.h.x += (h.x - st.h.x) * e;
    st.h.y += (h.y - 1.22 * fy - st.h.y) * e;
    st.h.s += (side - st.h.s) * e;
    const ha = at(t, 1000, 1250),
      lift = sure ? 0.3 + 0.05 * Math.sin(t / 30) : 0.1 + 0.08 * Math.sin(t / 420),
      K = 0.032,
      s = st.h.s < 0 ? -1 : 1;
    if (ha > 0) {
      glow(st.h.x, st.h.y, 1.2, "#ff7a1a", ha * (sure ? 0.9 : 0.5));
      if (sure) gather(st.h.x, st.h.y, ((t / 900) % 1) * 0.98 + 0.01, "#ffb24a", 1.5, 14);
      move(st.h.x, st.h.y - 0.25 * (1 - ha), 0, 1, () => {
        G().scale(s * Math.max(0.2, Math.abs(st.h.s)), fy);
        move(0, 0, -lift, 1, () => art(0, 0, K, MAUL, { rot: -Math.PI / 2, a: ha }));
      });
      embers(st.h.x, st.h.y + 0.3, t, 7, 0.6);
    }
  }

  /* ---------- the Jester ---------- */
  // a card with a number, for what to click first and what second
  function numCard(x, y, h, rot, n, a = 1) {
    if (a <= 0) return;
    const g = G();
    g.save();
    g.globalAlpha *= a;
    g.translate(x, y);
    g.rotate(rot);
    g.scale(h / 28, h / 28);
    round(-10, -14, 20, 28, 2.6);
    g.fillStyle = "#fff8ee";
    g.strokeStyle = "#1a0a24";
    g.lineWidth = 2;
    g.fill();
    g.stroke();
    round(-7.8, -11.8, 15.6, 23.6, 1.6);
    g.strokeStyle = "#b277ff";
    g.lineWidth = 1;
    g.stroke();
    g.fillStyle = "#5a2aa8";
    g.font = "800 19px Georgia,serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(n, 0, 1);
    g.restore();
  }
  // cards fly in a ring around a square. front: the half that passes before the piece
  const whirl = (c, t, n, r, h, a, front, speed = 1) => {
    for (let i = 0; i < n; i++) {
      const w = (t / 620) * speed + (i / n) * PI2,
        z = Math.sin(w);
      if (z > 0 === front) card(c.x + Math.cos(w) * r, c.y + 0.08 + z * r * 0.34, h * (1 + 0.22 * z), Math.cos(w) * 0.5, (Math.sin(w * 1.5 + i) + 1) / 2, i, a);
    }
  };
  // a leap from a to b in little stars that run along it
  function leap(a, b, t, u, bow, cols, n = 7) {
    const g = (v) => ({ x: mix(a.x, b.x, v) + bow * Math.sin(v * Math.PI), y: mix(a.y, b.y, v) - 0.12 * Math.sin(v * Math.PI) });
    for (let i = 0; i < n; i++) {
      const v = (i / n + t / 1500) % 1;
      if (v > u) continue;
      const p = g(v);
      glow(p.x, p.y, 0.16, cols[1], 0.8 * Math.sin(v * Math.PI));
      star(p.x, p.y, 0.12, cols[i % cols.length], Math.sin(v * Math.PI), t / 300 + i, 0.35);
    }
  }
  function jesterChosen(st, t) {
    const a = xy(st.sel),
      hits = st.hits.map((m) => ({ c: xy(m.cap), b: xy(m.to), m })),
      u = at(t, 0, 260);
    glow(a.x, a.y, 1, "#b277ff", 0.5 * u);
    put(st, st.sel, { rot: Math.sin(t / 260) * 0.1 });
    smoke(a.x, a.y, t, "#b277ff", 0.7, 560);
    confetti0(a.x, a.y, t);
    for (const i of st.steps) {
      const b = xy(i),
        e = back(at(t, 120, 420));
      leap(a, b, t, at(t, 80, 400), 0, ["#ffd65a", "#c79bff", "#ffffff"], 5);
      if (e <= 0) continue;
      // his mask waits where he can step
      glow(b.x, b.y, 0.7, "#ffd65a", 0.45 * cl(e) * (over === i ? 1.8 : 1));
      fig("masksmile", b.x, b.y - 0.02 + 0.04 * Math.sin(t / 300 + i), (over === i ? 0.78 : 0.6) * e, { mid: true, rot: Math.sin(t / 420 + i) * 0.14 });
    }
    for (const { c, b, m } of hits) {
      const v = at(t, 200, 520),
        on = over === m.cap;
      glow(c.x, c.y, 1, "#b277ff", v * (on ? 0.9 : 0.5));
      whirl(c, t, 4, 0.54 * eo(v), 0.28, v, false, on ? 2 : 1);
      put(st, m.cap);
      whirl(c, t, 4, 0.54 * eo(v), 0.28, v, true, on ? 2 : 1);
      const d = Math.sign(c.x - a.x) || 1;
      numCard(c.x + d * 0.36, c.y + 0.3, 0.46 * back(v), d * 0.16 + Math.sin(t / 330) * 0.05, 1);
      numCard(b.x + d * 0.34, b.y - 0.24, 0.4 * back(at(t, 360, 640)), d * 0.2 + Math.sin(t / 330 + 2) * 0.05, 2);
      leap({ x: c.x + d * 0.3, y: c.y - Math.sign(c.y - b.y) * 0.4 }, { x: b.x + d * 0.3, y: b.y }, t, at(t, 380, 640), d * 0.16, ["#c79bff", "#ffffff"], 4);
    }
  }
  const confetti0 = (x, y, t) => sparks(x, y, t, { n: 16, d: 1.3, up: 0.5, fall: 1, life: 800, size: 0.08, cols: ["#ff3f6c", "#ffd65a", "#3dd68c", "#4f7dff", "#b277ff"], shape: (px, py, r, c, q) => art(px, py, r / 5, [[c, "M0-5L4 0 0 5-4 0z"]], { rot: q }) });
  function jesterAimed(st, t) {
    const a = xy(st.sel),
      c = xy(st.at),
      b = xy(st.to[0]),
      on = over === st.to[0],
      dn = c.y > 4 ? -1 : 1, // the same hand of cards as in the scene of the strike
      hx = c.x > 4 ? 2.9 : 5.1,
      up = (st.up = mix(st.up == null ? 0.9 : st.up, on ? 0 : 0.9, 1 - Math.pow(0.85, st.dt / 16))),
      hy = dn > 0 ? 9.4 + up : -1.4 - up;
    ground(st, t, "joker", { x: c.x, y: c.y, zx: c.x, zy: c.y, k: 0.045 * io(at(t, 300, 640)), on: [st.sel, st.at, st.to[0]], col: "#c79bff", plate: "#cdb2eef2", sky: "#120620", edge: "#c9a6ff", veil: "#12062038", dark: "#0a021440", ink: "#0c0218", night: 0.25 * at(t, 260, 640) }, () => {
      // a spotlight falls on the square behind the victim
      shaft(b.x, b.y + 0.5, 0.75, b.y + 1.2, "#ffd65a", 0.85 * at(t, 420, 700) * (on ? 1 : 0.7 + 0.15 * Math.sin(t / 240)));
      put(st, st.sel, { rot: Math.sin(t / 120) * 0.13 });
      fig(on ? "maskevil" : "masksmile", a.x, a.y - 0.14 + 0.03 * Math.sin(t / 200), 0.5 * back(at(t, 240, 480)), { mid: true, rot: Math.sin(t / 190) * 0.12 });
      glow(c.x, c.y, 1.5, "#b277ff", 0.6);
      const r = mix(1.6, 0.74, eo(at(t, 120, 520))) * (on ? 0.9 : 1);
      whirl(c, t, 7, r, 0.38, at(t, 120, 300), false, on ? 2.6 : 1.5);
      put(st, st.at, { dx: Math.sin(t / 21) * 0.025, rot: Math.sin(t / 90) * (on ? 0.08 : 0.03) });
      whirl(c, t, 7, r, 0.38, at(t, 120, 300), true, on ? 2.6 : 1.5);
      const d = Math.sign(c.x - a.x) || 1;
      leap(a, b, t, at(t, 420, 720), -d * 0.1, ["#ffd65a", "#c79bff", "#ffffff"], 8);
      // where he will stand, laughing already
      const e = back(at(t, 480, 760));
      if (e > 0) {
        glow(b.x, b.y, 1, "#ffd65a", 0.5 + (on ? 0.5 : 0));
        piece("p", st.board[st.sel].c, b.x, b.y, { a: on ? 0.75 : 0.35 + 0.12 * Math.sin(t / 260), tint: "#7b3fc4" });
        fig("maskevil", b.x, b.y - 0.1, (on ? 0.66 : 0.54) * e, { mid: true, rot: Math.sin(t / 260) * 0.12, a: 0.92 });
      }
      glow(hx, hy - dn * 2.4, 3.2, "#b277ff", 0.5 * at(t, 300, 600));
      for (let i = 0; i < 5; i++) {
        const u = back(at(t, 200 + i * 50, 560 + i * 50)),
          q = (i - 2) * 0.3 * u + Math.sin(t / 700 + i) * 0.012,
          rr = mix(0, 3.3, u) * (on ? 1.05 : 1);
        if (u > 0) alpha(0.92, () => card(hx + Math.sin(q) * rr, hy - dn * Math.cos(q) * rr, 2.5, dn > 0 ? q : Math.PI - q, 1 - at(t, 520 + i * 60, 720 + i * 60), i));
      }
    });
  }

  /* ---------- Cupid ---------- */
  const drift = (t, n) => {
    for (let i = 0; i < n; i++) {
      const k = (t / (3600 + 1500 * rn(i, 2)) + rn(i)) % 1;
      petal(((rn(i, 1) * 9 + k * 2.2) % 9) - 0.5, k * 8.6 - 0.3, 0.09, i % 2 ? "#ff8fb8" : "#ffc4d8", k * 6 + i);
    }
  };
  // her pawn in sight, with a heart that beats behind it
  function loved(st, i, t, k, lit) {
    const c = xy(i),
      b = 1 + 0.16 * Math.pow(Math.max(0, Math.sin(t / (lit ? 110 : 260) + i)), 6);
    glow(c.x, c.y, 1.1, "#ff3f7c", k * (lit ? 1 : 0.45));
    heart(c.x, c.y + 0.03, 0.47 * b * k, lit ? "#ff2f70" : "#ff8fb8", 0, 0.95);
    put(st, i, { dx: lit ? Math.sin(t / 16) * 0.025 : 0 });
  }
  const way = (a, b, t, k, lit) => {
    const L = Math.hypot(b.x - a.x, b.y - a.y),
      w = Math.atan2(b.y - a.y, b.x - a.x),
      n = Math.round(L * 2.2);
    if (lit) beam({ x: mix(a.x, b.x, 0.9 / L), y: mix(a.y, b.y, 0.9 / L) }, b, 0, Math.max(0, 1 - 0.5 / L), 0.07 + 0.02 * Math.sin(t / 60), "#ff3f7c", "#fff", 0.85);
    for (let i = 0; i < n; i++) {
      const v = 0.55 + ((i / n + t / (lit ? 700 : 2200)) % 1) * (L - 1);
      heart(a.x + Math.cos(w) * v, a.y + Math.sin(w) * v, lit ? 0.13 : 0.085, lit ? "#fff" : "#ff5f9c", 0, k * Math.sin(Math.PI * cl((v - 0.5) / (L - 0.9))));
    }
  };
  const BOW = 0.66; // the same size as in the scene of the shot (fx-scenes.js, own)
  // the bow at (x, y), shooting along w. d: how far its string is pulled, in squares
  function bow(x, y, w, d, k, a, t) {
    const pull = cl((d / k - 0.62) / 1.35),
      tx = -0.62 - 0.3 * pull,
      nk = Math.min(tx, -d / k);
    move(x, y, w, k, () => {
      bowArt(pull, a, nk - (tx - 1.05 * pull) + Math.sin(t / 11) * 0.012 * pull);
      const s = (0.95 - nk) / 3.1;
      move(0.95, 0, 0, 1, () => arrowArt(Math.min(1.3, s), a));
      if (s > 1.3) move(0, 0, 0, 1, () => beam({ x: nk, y: 0 }, { x: -2, y: 0 }, 0, 1, 0.03, "#ffcf4a", "#fff6cf", a));
    });
  }
  // nobody has to guess: the queen shows again and again how it is done
  function cupidChosen(st, t) {
    const a = xy(st.sel),
      i = st.show,
      b = xy(i),
      w = Math.atan2(b.y - a.y, b.x - a.x),
      L = Math.hypot(b.x - a.x, b.y - a.y),
      k = back(at(t, 60, 360)),
      T = Math.max(0, t - 350) % 2300,
      pull = 1.3 * io(at(T, 100, 1050)),
      shot = T > 1250,
      d = shot ? 0.4 : Math.max(0.4, pull),
      fly = at(T, 1250, 1250 + 50 * L + 60);
    drift(t, 8);
    st.to.forEach((q) => (loved(st, q, t, at(t, 80, 380), q === i && shot && T < 1900), way(a, xy(q), t, at(t, 200, 500))));
    glow(a.x, a.y, 1, "#ff5f9c", 0.55 * cl(k));
    put(st, st.sel);
    if (k > 0) bow(a.x, a.y, w, d, 0.5 * k, shot ? 0.9 - 0.9 * at(T, 1300, 1700) : Math.min(0.95, cl(k)) * at(T, 0, 120), t);
    if (!shot) {
      const g = at(T, 60, 300);
      piece("q", S.turn, a.x - Math.cos(w) * pull, a.y - Math.sin(w) * pull, { a: 0.75 * g, k: 1.05 });
      piece("q", S.turn, a.x - Math.cos(w) * pull, a.y - Math.sin(w) * pull, { a: 0.35 * g, k: 1.05, tint: "#ff5f9c" });
    } else if (fly < 1) move(mix(a.x + Math.cos(w) * 0.5, b.x, fly), mix(a.y + Math.sin(w) * 0.5, b.y, fly), w, 1, () => arrowArt(0.5));
    else sparks(b.x, b.y, T - 1310 - 50 * L, { n: 12, d: 1.1, up: 0.4, life: 700, size: 0.13, cols: ["#ff3f7c", "#ff8fb8", "#ffd1e2"], shape: (x, y, r, c, q) => heart(x, y, r, c, Math.sin(q) * 0.6) });
  }
  function cupidBow(st, t) {
    const a = xy(st.sel),
      B = st.bow,
      e = 1 - Math.pow(0.8, st.dt / 16);
    st.lock = (st.lock || 0) + ((B.hit != null ? 1 : 0) - (st.lock || 0)) * e;
    if (B.hit != null) {
      if (st.was !== B.hit) st.t1 = t;
      st.mark = B.hit;
    }
    st.was = B.hit;
    const lk = st.lock,
      b = st.mark != null ? xy(st.mark) : a,
      want = B.hit != null ? B.w : B.way;
    st.w = st.w == null ? want : st.w + Math.atan2(Math.sin(want - st.w), Math.cos(want - st.w)) * (1 - Math.pow(0.6, st.dt / 16));
    // the garden opens only while the arrow points at a pawn, for the queen may just be on her way to another square
    if (lk > 0.02)
      alpha(lk, () =>
        ground(st, 9999, "cupid", { x: a.x, y: a.y, zx: b.x, zy: b.y, k: 0.07 * lk, on: [st.sel, st.mark], skip: st.to, col: "#ff5f9c", bright: true, plate: "#f3cfdcf4", sky: "#ffd9e6", veil: "#ffe3ee30", dark: "#a8487430", ink: "#7a1a48", night: 0.45 }, () => {}),
      );
    drift(t, 8 + Math.round(10 * lk));
    if (B.far > BOW_MAX) return;
    const on = cl(1 - (B.far - BOW_MAX + 0.35) / 0.35);
    for (const q of st.to) if (q !== st.mark || lk < 0.5) loved(st, q, t, 0.9 * (1 - 0.6 * lk), false);
    if (st.mark != null && lk > 0.3) {
      way(a, b, t, lk, true);
      loved(st, st.mark, t, 1 + 0.35 * lk, true);
      const x = a.x + Math.cos(st.w) * 0.75,
        y = a.y + Math.sin(st.w) * 0.75;
      gather(x, y, ((t / 700) % 1) * 0.98 + 0.01, "#ff3f7c", 1.7, 20);
      glow(a.x, a.y, 1.9, "#ffd65a", 0.5 * lk, false);
      const s = t - st.t1;
      star(x, y, 1.1 * Math.sin(Math.PI * at(s, 0, 320)), "#fff", 1, s / 260, 0.08);
      ring(b.x, b.y, mix(2, 0.6, eo(at(s, 0, 260))), 0.06, "#fff", lk);
      ring(b.x, b.y, 0.6 + 0.9 * ((s / 700) % 1), 0.05, "#ff3f7c", lk * (1 - ((s / 700) % 1)));
    } else for (const q of st.to) way(a, xy(q), t, 0.7);
    glow(a.x, a.y, 1.3, "#ff5f9c", 0.4 * on, false);
    bow(a.x, a.y, st.w, Math.max(0.41, B.far), BOW, on * mix(0.8, 1, lk), t);
  }

  /* ---------- the others: one click is enough, and the landscape opens while the pointer is over the square ---------- */
  // fn(square, time) paints the full picture over the small one
  function hovered(st, t, list, fn) {
    const on = list.includes(over);
    if (!on) st.since = null;
    else if (st.since == null) st.since = t;
    const go = on && t - st.since > 110;
    if (go && st.hot !== over) {
      st.hot = over;
      if (!(st.lk > 0.05)) st.h0 = t;
    }
    st.lk = (st.lk || 0) + ((go ? 1 : 0) - (st.lk || 0)) * (1 - Math.pow(0.84, st.dt / 16));
    if (st.lk > 0.02 && st.hot != null) alpha(st.lk, () => fn(st.hot, t - st.h0 + 200));
  }
  const dir = (a, b) => {
    const L = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: (b.x - a.x) / L, y: (b.y - a.y) / L, L, w: Math.atan2(b.y - a.y, b.x - a.x) };
  };

  /* the Assassin */
  const wound = (c, t, k = 1) => {
    const u = 0.55 + 0.45 * Math.sin(t / 230);
    for (const [col, w] of [["#14040a", 0.13], ["#ff3350", 0.07]]) beam2(c.x - 0.4, c.y + 0.3, c.x + 0.4, c.y - 0.3, w * k, col, 0.55 + 0.45 * u);
  };
  const beam2 = (x, y, u, v, w, col, a = 1) =>
    alpha(a, () => {
      const g = G();
      g.strokeStyle = col;
      g.lineWidth = w;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(u, v);
      g.stroke();
    });
  function assassinChosen(st, t) {
    const a = xy(st.sel),
      u = at(t, 60, 320);
    smoke(a.x, a.y, t, "#1a0a14", 0.9, 650);
    disc(a.x, a.y + 0.3, 0.46 * u, "#14040acc", 0.17);
    put(st, st.sel);
    embers(a.x, a.y, t, 8, 1, ["#ff3350", "#ffb0a8"]);
    for (const i of st.walls) {
      const c = xy(i),
        d = dir(a, c),
        end = xy(st.moves.filter((m) => m.through === i).sort((p, q) => dir(a, xy(q.to)).L - dir(a, xy(p.to)).L)[0].to),
        e = dir(a, end);
      // his way runs straight through the piece
      for (let k = 0; k < e.L * 3; k++) {
        const v = 0.5 + ((k / (e.L * 3) + t / 2600) % 1) * (e.L - 0.9);
        if (v < (e.L - 0.4) * u) art(a.x + d.x * v, a.y + d.y * v, 0.013, [["#14040a", "M9 0L-6-7-2 0-6 7z", 3], ["#ff3350", "M9 0L-6-7-2 0-6 7z"]], { rot: d.w, a: 0.9 * Math.sin(Math.PI * cl(v / e.L)) });
      }
      wound(c, t + i * 90);
    }
    st.moves.forEach((m, n) => {
      const c = xy(m.to),
        d = dir(a, c),
        e = back(at(t, 160 + n * 30, 420 + n * 30)),
        foe = st.board[m.to],
        bob = 0.05 * Math.sin(t / 260 + n);
      if (e <= 0) return;
      if (foe) {
        ring(c.x, c.y, 0.46, 0.09, "#14040a", cl(e));
        ring(c.x, c.y, 0.46, 0.05, "#ff3350", cl(e));
        put(st, m.to, { dx: Math.sin(t / 30) * 0.012 });
        // the dagger already points at him
        art(c.x - d.x * (0.2 + bob), c.y - d.y * (0.2 + bob), 0.0052 * e, DAGGER, { rot: d.w - Math.PI / 2 });
      } else art(c.x + d.x * 0.3, c.y + d.y * 0.3, 0.0031 * e, DAGGER, { rot: d.w - Math.PI / 2, a: 0.95 });
    });
    hovered(st, t, st.moves.map((m) => m.to), (i, q) => assassinAimed({ ...st, th: st.moves.find((m) => m.to === i).through, at: i }, q));
  }
  function assassinAimed(st, t) {
    const a = xy(st.sel),
      b = xy(st.at),
      h = xy(st.th),
      d = dir(a, b),
      c = st.board[st.sel].c,
      foe = !!st.board[st.at];
    ground(st, t, "assassin", { x: a.x, y: a.y, zx: b.x, zy: b.y, k: 0.045 * io(at(t, 300, 640)), on: [st.sel, st.th, st.at], col: "#ff3350", plate: "#d39a94f4", sky: "#12040a", edge: "#ff9aa4", veil: "#0a010438", dark: "#08010538", ink: "#0a0106", night: 0.3 * at(t, 260, 640) }, () => {
      const u = eo(at(t, 260, 560));
      beam(a, { x: a.x + d.x * (d.L + 9 * (foe ? 0 : 0)), y: a.y + d.y * d.L }, 0, u, 0.07 + 0.015 * Math.sin(t / 70), "#ff2a44", "#ffe0d8", 0.85);
      // whoever stands in the way is nothing but a shadow to him
      const s = 0.07 + 0.03 * Math.sin(t / 160);
      put(st, st.th, { dx: s, a: 0.5 });
      put(st, st.th, { dx: -s, a: 0.5 });
      disc(a.x, a.y + 0.3, 0.46, "#14040a", 0.17);
      const sink = 0.5 + 0.5 * Math.sin(t / 420);
      put(st, st.sel, { a: 1 - 0.35 * sink });
      put(st, st.sel, { a: 0.75 * sink, tint: "#14040a" });
      const run = (t % 1300) / 800;
      if (run < 1) for (let j = 4; j >= 0; j--) piece("r", c, mix(a.x, b.x, cl(run - j * 0.05)), mix(a.y, b.y, cl(run - j * 0.05)), { tint: "#ff3350", a: (0.5 - j * 0.1) * Math.sin(Math.PI * run) });
      put(st, st.at, { dx: Math.sin(t / 17) * 0.03 });
      const z = mix(3.4, 1, eo(at(t, 320, 560)));
      alpha(at(t, 320, 440), () => {
        for (const [w, k] of [[0.12, "#14040a"], [0.065, "#ff3350"]]) ring(b.x, b.y, 0.6 * z, w, k);
        for (let i = 0; i < 4; i++) move(b.x, b.y, t / 1400 + (i * Math.PI) / 2, z, () => art(0, -0.44, 0.0028, DAGGER));
      });
      // the blade hangs behind the rook, drawn back to be thrown
      const p = 0.5 - 0.35 * Math.abs(Math.sin(t / 600)) * 0.5,
        e = back(at(t, 220, 480));
      glow(a.x, a.y, 1.6, "#ff3350", 0.35);
      if (e > 0) art(a.x + d.x * (0.45 - p * 0.4) + Math.sin(t / 15) * 0.012, a.y + d.y * (0.45 - p * 0.4), 0.0125 * e, DAGGER, { rot: d.w - Math.PI / 2 });
      star(a.x + d.x * 0.3, a.y + d.y * 0.3, 0.9 * Math.pow(Math.max(0, Math.sin(t / 420)), 8), "#fff", 1, t / 300, 0.07);
    });
  }

  /* the Royal Escort, and the Ghost Escort of the king */
  function carpet(a, b, u, k = 1) {
    if (u <= 0) return;
    const d = dir(a, b),
      P = (q, v) => [a.x + d.x * v * d.L - d.y * q * k, a.y + d.y * v * d.L + d.x * q * k];
    poly([P(-0.3, 0), P(-0.3, u), P(0.3, u), P(0.3, 0)], "#1d3fa8", "#0a1640", 0.05);
    for (const q of [-0.22, 0.22]) beam2(...P(q, 0), ...P(q, u), 0.045 * k, "#ffd65a");
    const n = Math.max(1, Math.round(d.L * 1.6));
    for (let i = 1; i < n; i++) if (i / n < u) star(...P(0, i / n), 0.12 * k, "#ffd65a", 0.9, d.w, 0.35);
  }
  const halberds = (x, y, k, lean, a = 1) => {
    for (const s of [-1, 1]) move(x + s * 0.5 * k, y, s * lean, k, () => art(0, 0, 0.0029, HALBERD, { sx: s, a }));
  };
  function kingChosen(st, t) {
    const a = xy(st.sel);
    if (st.ghosts.length) {
      // where nothing but his spirit can go: a pale light on every square
      for (const i of st.ghosts) {
        const c = xy(i),
          on = over === i;
        if (on) {
          smoke(c.x, c.y, (t * 0.5) % 700, "#dfe9ff", 0.7, 700);
          for (let j = 0; j < 6; j++) piece("k", S.turn, mix(a.x, c.x, j / 6), mix(a.y, c.y, j / 6) - 0.1 * Math.sin(t / 200 + j), { tint: "#cfe0ff", a: 0.08 + j * 0.05 });
          piece("k", S.turn, c.x, c.y - 0.06 + 0.05 * Math.sin(t / 260), { tint: "#eaf1ff", a: 0.85 });
        } else art(c.x, c.y + 0.03 * Math.sin(t / 400 + i * 2), 0.011, [["#26345f", "M0-13C8-13 9-5 9 2V12L5 8 0 12-5 8-9 12V2C-9-5-8-13 0-13z", 3], ["#eaf1ff", "M0-13C8-13 9-5 9 2V12L5 8 0 12-5 8-9 12V2C-9-5-8-13 0-13z"], ["#26345f", "M-3.5-4v2M3.5-4v2", 3]], { a: 0.8 * at(t, 100 + R(i) * 30, 350 + R(i) * 30) });
      }
      for (let j = 0; j < 3; j++) piece("k", S.turn, a.x + Math.cos(t / 500 + j * 2.1) * 0.16, a.y + Math.sin(t / 500 + j * 2.1) * 0.08, { tint: "#cfe0ff", a: 0.35 });
    }
    const rooks = [...new Set(st.moves.map((m) => m.rook))];
    for (const r of rooks) {
      const c = xy(r),
        end = st.moves.filter((m) => m.rook === r).sort((p, q) => dir(a, xy(q.to)).L - dir(a, xy(p.to)).L)[0].to,
        far = dir(a, c).L > dir(a, xy(end)).L ? c : xy(end);
      carpet(a, far, io(at(t, 60, 460)), 0.62);
    }
    put(st, st.sel);
    // other pieces on the way keep standing on the carpet
    st.board.forEach((p, i) => p && i !== st.sel && !rooks.includes(i) && rooks.some((r) => onWay(a, xy(r), xy(i))) && put(st, i));
    for (const r of rooks) {
      const c = xy(r);
      halberds(c.x, c.y + 0.52, back(at(t, 220, 480)), 0.42 + 0.05 * Math.sin(t / 500));
      put(st, r);
    }
    st.moves.forEach((m, n) => {
      const c = xy(m.to),
        e = back(at(t, 300 + n * 40, 540 + n * 40));
      if (e > 0) crown(c.x, c.y - 0.03 + 0.04 * Math.sin(t / 300 + n), 0.3 * e);
    });
    if (st.moves.length) hovered(st, t, st.moves.map((m) => m.to), (i, q) => escortAimed({ ...st, rook: st.moves.find((m) => m.to === i).rook, at: i }, q));
  }
  const onWay = (a, b, c) => Math.abs(dir(a, c).w - dir(a, b).w) < 0.01 && dir(a, c).L < dir(a, b).L;
  function escortAimed(st, t) {
    const a = xy(st.sel),
      b = xy(st.at),
      r = xy(st.rook),
      c = st.board[st.sel].c,
      mx = cl(b.x, 2.4, 5.6);
    ground(st, t, "escort", { x: a.x, y: a.y, zx: b.x, zy: b.y, k: 0.04 * io(at(t, 300, 640)), on: [st.sel, st.at, st.rook], col: "#ffcf4a", plate: "#a9b9e8f4", sky: "#050a20", edge: "#a9c0ff", veil: "#050a2030", dark: "#02061638", ink: "#040818", night: 0.25 }, () => {
      carpet(a, b, io(at(t, 240, 640)));
      shaft(b.x, b.y + 0.5, 0.8, b.y + 1, "#ffcf4a", 0.6 * at(t, 400, 700));
      put(st, st.rook, { dy: -0.04 * Math.abs(Math.sin(t / 260)) });
      const v = (t % 1700) / 1000;
      if (v < 1) for (let j = 3; j >= 0; j--) piece("k", c, mix(a.x, b.x, cl(v - j * 0.06)), mix(a.y, b.y, cl(v - j * 0.06)) - 0.12 * Math.abs(Math.sin(v * 12)), { tint: "#cfe0ff", a: (0.6 - j * 0.14) * Math.sin(Math.PI * v) });
      put(st, st.sel);
      const e = back(at(t, 420, 700));
      for (const [p, k] of [[SHIELD_L, "#3a62d6"], [SHIELD_R, "#1f3f9c"]]) art(b.x, b.y, 0.021 * e, [["#0a1640", p, 5], ["#ffd65a", p, 2.8], [k, p]]);
      crown(b.x, b.y - 0.02 + 0.03 * Math.sin(t / 260), 0.36 * e);
      // the guard has parted for him
      const g = back(at(t, 220, 500));
      for (const s of [-1, 1]) move(mx + s * 1.62, b.y + 0.9 + 6 * (1 - g), s * (0.14 + 0.05 * Math.sin(t / 520)), 1, () => art(0, 0, 0.0105, HALBERD, { sx: s }));
      for (let i = 0; i < 9; i++) star(b.x + Math.cos(t / 900 + i * 0.7) * 0.85, b.y + Math.sin(t / 900 + i * 0.7) * 0.75, 0.1, i % 2 ? "#ffd65a" : "#cfe0ff", at(t, 600, 800) * (0.5 + 0.5 * Math.sin(t / 150 + i)), t / 300);
    });
  }

  /* the Martyr */
  const circle = (c, t, n, lit, k = 1, r = 0.5) => {
    for (let i = 0; i < n; i++) {
      const w = (i / n) * PI2 - Math.PI / 2;
      candle(c.x + Math.cos(w) * r, c.y + 0.22 + Math.sin(w) * r * 0.62, 0.17 * k, t + i * 70, typeof lit === "function" ? lit(i) : lit);
    }
  };
  function martyrChosen(st, t) {
    const a = xy(st.sel),
      out = st.armed && st.quiet.includes(over), // a quiet move would put the candles out
      will = !st.armed && st.caps.includes(over),
      lit = st.armed ? !out : will;
    st.lk2 = (st.lk2 || 0) + ((lit ? 1 : 0) - (st.lk2 || 0)) * (1 - Math.pow(0.86, st.dt / 16));
    const u = st.lk2;
    circle(a, t, 8, (i) => (u > 0.1 ? u * at(t, 60 + i * 40, 220 + i * 40) : out ? -1 : 0));
    put(st, st.sel);
    if (u > 0.05) {
      halo(a.x, a.y - 0.47, 0.2, u);
      const fy = a.y > 1.6 ? 1 : -1;
      art(a.x, a.y - fy * (0.62 + 0.05 * Math.sin(t / 420)), 0.0155, SWORD2, { a: u, sy: fy });
    }
    for (const i of st.caps) {
      const c = xy(i);
      for (const d of [-1, 1]) candle(c.x + d * 0.38, c.y + 0.44, 0.24 * back(at(t, 140, 400)), t + i * 50, over === i || st.armed ? 1 : 0.6);
    }
  }
  function martyrAimed(st, t) {
    const b = xy(st.sel),
      fy = b.y > 3 ? 1 : -1;
    ground(st, t, "martyr", { x: b.x, y: b.y, zx: b.x, zy: b.y, k: 0.05 * io(at(t, 300, 700)), bright: true, on: [st.sel], col: "#f0a91e", plate: "#ecd9b0f4", sky: "#fff3d8", veil: "#fff3d02a", dark: "#8a6a3026", ink: "#3a2408", night: 0.5 }, () => {
      shaft(b.x, b.y + 0.5, 1.3, b.y + 0.9, "#ffcf4a", 0.9 * at(t, 300, 700));
      circle(b, t, 12, (i) => at(t, 220 + i * 45, 380 + i * 45), 1.8, 1.02);
      put(st, st.sel);
      halo(b.x, b.y - 0.55, 0.26, at(t, 500, 800));
      const e = eo(at(t, 380, 760));
      glow(b.x, b.y - 2.4 * fy, 2.6, "#ffcf4a", 0.5 * e);
      art(b.x, b.y - fy * (0.72 + 0.08 * Math.sin(t / 420) + 2 * (1 - e)), 0.05, SWORD2, { sy: fy, a: e });
      gather(b.x, b.y - 1.6 * fy, ((t / 1100) % 1) * 0.98 + 0.01, "#ffd65a", 2.4, 20);
    });
  }

  /* Cupid's guard */
  function winged(st, a, t, k = 1) {
    for (const s of [-1, 1]) move(a.x + s * 0.08, a.y, 0, 1, () => wing(0.62 * k * eo(at(t, 0, 300)), 0.6 + 0.4 * Math.sin(t / 170), s, 1));
    put(st, st.sel, { dy: -0.05 * Math.abs(Math.sin(t / 340)) });
  }
  const loveShield = (b, t, k) => art(b.x, b.y, 0.036 * k * (1 + 0.04 * Math.sin(t / 200)), [["#7a1240", HEART, 3.4], ["#ffd1e2", HEART, 1.6], ["#ff5f9c", HEART]]);
  function guardChosen(st, t) {
    const a = xy(st.sel);
    st.to.forEach((i, n) => {
      const b = xy(i);
      for (let j = 0; j < 4; j++) {
        const v = (j / 4 + t / 1900) % 1;
        feather(mix(a.x, b.x, v), mix(a.y, b.y, v) - 0.3 * Math.sin(v * Math.PI), 0.11, "#fff", v * 5 + j);
      }
      loveShield(b, t + n * 80, back(at(t, 120, 420)) * (over === i ? 1.25 : 0.9));
    });
    winged(st, a, t, 1);
  }
  function guardAimed(st, t) {
    const a = xy(st.sel),
      b = xy(st.at);
    ground(st, t, "cupid", { x: a.x, y: a.y, zx: b.x, zy: b.y, k: 0.04, on: [st.sel, st.at, st.queen], col: "#ff5f9c", bright: true, plate: "#f3cfdcf4", sky: "#ffd9e6", veil: "#ffe3ee30", dark: "#a8487430", ink: "#7a1a48", night: 0.4 }, () => {
      drift(t, 14);
      put(st, st.queen);
      const v = (t % 1800) / 1100;
      loveShield(b, t, 1.1 * back(at(t, 300, 600)));
      if (v < 1) piece("p", st.board[st.sel].c, mix(a.x, b.x, io(v)), mix(a.y, b.y, io(v)) - 0.7 * Math.sin(v * Math.PI), { tint: "#fff", a: 0.6 * Math.sin(v * Math.PI) });
      winged(st, a, t, 1.5);
    });
  }

  /* the Minstrel */
  const TEAL = "#3fd0c9";
  // the lines of his song from a to b, in a bow
  const tune = (a, b, t, u, al, n, wide = 0.26) => {
    const d = dir(a, b),
      h = 0.3 * (d.x >= 0 ? -1 : 1);
    PROPS.song((v) => ({ x: a.x + d.x * d.L * v - d.y * h * Math.sin(v * Math.PI), y: a.y + d.y * d.L * v + d.x * h * Math.sin(v * Math.PI) }), 0, u, wide, al, t, { notes: n });
  };
  function minstrelChosen(st, t) {
    const a = xy(st.sel),
      e = back(at(t, 60, 320));
    glow(a.x, a.y, 1.2, TEAL, 0.5 * cl(e));
    for (let i = 0; i < 2; i++) ring(a.x, a.y, 0.5 + 0.9 * ((t / 1500 + i / 2) % 1), 0.03, "#8ff0e8", 0.7 * (1 - ((t / 1500 + i / 2) % 1)));
    st.to.forEach((i, n) => {
      const c = xy(i),
        on = over === i,
        u = at(t, 100 + n * 70, 420 + n * 70);
      glow(c.x, c.y, 1, TEAL, u * (on ? 0.9 : 0.5));
      alpha(0.9 * u, () => disc(c.x, c.y, 0.46 * u, "#0d4a5c"));
      ring(c.x, c.y, 0.46 * u, on ? 0.075 : 0.05, "#8ff0e8", u);
      // the piece already nods, and sinks when the pointer is over it
      put(st, i, { rot: on ? -0.19 : -0.07 * (1 + Math.sin(t / 420 + n)), dy: on ? 0.03 : 0 });
      PROPS.snore(c.x, c.y + 0.05, t + n * 400, on ? 0.95 : 0.7, on ? 3 : 2);
      tune(a, c, t, u, on ? 1 : 0.8, 2, on ? 0.24 : 0.15);
    });
    put(st, st.sel, { rot: 0.06 * Math.sin(t / 230) });
    PROPS.lute(a.x + 0.3, a.y + 0.3, 0.0062 * e, 0.6 + 0.06 * Math.sin(t / 200), t, 1);
  }
  function storyAimed(st, t) {
    const a = xy(st.sel),
      b = xy(st.at),
      side = a.x + b.x > 8 ? -1 : 1,
      x = cl((a.x + b.x) / 2 + side * 2.7, 1.5, 6.5),
      y = cl((a.y + b.y) / 2 + ((a.y + b.y) / 2 > 4 ? -1.3 : 1.3), 2.5, 5.9),
      on = over === st.sel || !!st.d,
      e = back(at(t, 200, 540));
    ground(st, t, "lullaby", { x: a.x, y: a.y, zx: b.x, zy: b.y, k: 0.045 * io(at(t, 300, 640)), on: [st.sel, st.at], col: TEAL, plate: "#a9dcd8f4", sky: "#0a1238", edge: "#9fe6e2", veil: "#04122a38", dark: "#02122638", ink: "#02101f", night: 0.35 }, () => {
      PROPS.moon(b.x, b.y - 0.1, 1.05 * back(at(t, 380, 760)), 0.9, 0);
      put(st, st.at, { rot: on ? -0.19 + 0.02 * Math.sin(t / 600) : 0.09 * Math.sin(t / 260) - 0.07 });
      put(st, st.sel, { rot: 0.07 * Math.sin(t / 190), dy: -0.05 * Math.abs(Math.sin(t / 190)) });
      ring(a.x, a.y, 0.62 + 0.05 * Math.sin(t / 180), 0.05, on ? "#ffe08a" : "#8ff0e8", at(t, 400, 600));
      tune({ x, y }, b, t, eo(at(t, 420, 900)), 1, 8, on ? 0.6 : 0.42);
      PROPS.snore(b.x, b.y, t, on ? 1.7 : 1.2, 4);
      if (e > 0) {
        glow(x, y, 2, TEAL, 0.45);
        PROPS.lute(x, y, 0.026 * e, side * 0.5 + 0.05 * Math.sin(t / 200), t, on ? 1 : 0.55);
      }
    });
  }

  /* Reficul: where a fallen piece can come back, it waits below the square, upside down in black water */
  function shadowCall(st, t) {
    const g = at(t, 0, 320);
    night(t, 0.36 * g, "#08040f");
    st.list.forEach((m, n) => {
      const b = xy(m.to),
        on = over === m.to,
        u = at(t, 80 + n * 60, 420 + n * 60),
        rise = ((st.up = st.up || {})[m.to] = mix(st.up[m.to] || 0, on ? 1 : 0, 1 - Math.pow(0.84, st.dt / 16))),
        s = Math.cos(Math.PI * (1 - rise));
      if (u <= 0) return;
      glow(b.x, b.y, 1.2, on ? "#a77bff" : "#7b4fe0", u * (on ? 0.95 : 0.6));
      disc(b.x, b.y + 0.3, 0.5 * eo(u), "#8a6fd0", 0.23 * eo(u));
      disc(b.x, b.y + 0.3, 0.46 * eo(u), "#07030f", 0.2 * eo(u));
      ring(b.x, b.y + 0.3, 0.46 * ((t / 1300 + n / 5) % 1), 0.02, "#b79bff", 1 - ((t / 1300 + n / 5) % 1), 0.2 * ((t / 1300 + n / 5) % 1));
      PROPS.blaze(b.x, b.y + 0.3, 0.48, (on ? 0.42 : 0.24) * u, t + n * 300, u);
      if (on) PROPS.pinion(b.x, b.y, 1.15 * rise, 0.9 + 0.1 * Math.sin(t / 200), 0.9 * rise);
      piece(m.t + "~", S.turn, b.x + Math.sin(t / 300 + n) * 0.02, b.y + 0.06 * (1 - rise), { sy: Math.abs(s) < 0.06 ? 0.06 : s, a: u * mix(0.75, 1, rise), k: 1 + 0.12 * rise });
      if (on) PROPS.broken(b.x, b.y - 0.62, 0.3 * rise, t / 500, rise);
    });
  }

  /* ---------- a warning that was clicked: what the other side could do ---------- */
  const WARN = {
    horse: horseAimed,
    assassin: assassinAimed,
    joker: jesterAimed,
    escort: escortAimed,
    martyr: martyrAimed,
    intercept: guardAimed,
    story: storyAimed,
    cupid(st, t) {
      const a = xy(st.sel),
        d = dir(a, xy(st.bow.hit)),
        far = 1.35 * io(at(t, 150, 700));
      st.bow.w = st.bow.way = d.w;
      st.bow.far = Math.max(0.42, far);
      cupidBow(st, t);
      piece("q", st.board[st.sel].c, a.x - d.x * far, a.y - d.y * far, { k: 1.12 });
    },
  };
  const SUB = { martyr: "IS ARMED", escort: "THE KING CAN ESCAPE", intercept: "CAN SHIELD THE QUEEN", story: "CAN SEND YOU TO SLEEP" };
  function threat(st, t) {
    WARN[st.k](st, t);
    // the squares in danger
    const b = 0.5 + 0.5 * Math.sin(t / 170);
    for (const i of st.danger) {
      const c = xy(i),
        r = 0.72 + 0.08 * b;
      for (const [w, k] of [[0.14, "#2a0208"], [0.08, "#ff2340"]])
        for (let q = 0; q < 4; q++) {
          const g = G();
          g.strokeStyle = k;
          g.lineWidth = w;
          g.lineCap = "round";
          g.beginPath();
          g.arc(c.x, c.y, r, t / 900 + (q * Math.PI) / 2, t / 900 + (q * Math.PI) / 2 + 0.95);
          g.stroke();
        }
    }
    title(t, 1e9, DEI[st.d].n, AIM_COL[st.d], [st.sel, ...st.danger, ...[st.at, st.th, st.rook].filter((i) => i != null)].map((i) => xy(i).y), SUB[st.k] || "THREATENS YOU", true);
  }
  const AIM_COL = { assassin: "#ff3350", horse: "#ff9a35", martyr: "#f0b429", escort: "#ffcf4a", cupid: "#ff5f9c", joker: "#c79bff", minstrel: TEAL, reficul: "#b79bff" };
  // the scene for a warning of threatsOf() in js/state.js
  function threatOf(w) {
    const c = S.board[w.from].c,
      ms = legal(S, c).filter((m) => m.from === w.from && TYPE2D[m.type] === w.d),
      m = ms.find((x) => (w.d === "horse" ? x.to === w.tg[0] && x.extra === w.tg[1] : w.d === "joker" ? x.cap === w.tg[0] : w.tg.length ? x.to === w.tg[0] : true)),
      st = { d: w.d, k: m ? (m.type === "jstep" ? "joker" : m.type) : w.d, sel: w.from, danger: w.tg };
    if (w.d === "martyr") return { ...st, k: "martyr" };
    if (!m) return null;
    if (m.type === "horse") return { ...st, at: m.to, to: [m.extra] };
    if (m.type === "story") return { ...st, at: m.to };
    if (m.type === "joker") return { ...st, at: m.cap, to: [m.to] };
    if (m.type === "assassin") return { ...st, th: m.through, at: m.to };
    if (m.type === "escort") return { ...st, rook: m.rook, at: m.to };
    if (m.type === "intercept") return { ...st, at: m.to, queen: S.board.findIndex((p) => p && p.c === c && p.t === "q") };
    return { ...st, to: w.tg, bow: { hit: w.tg[0] } };
  }

  /* ---------- what is on ---------- */
  const SCENE = { threat, minstrel0: minstrelChosen, minstrel1: storyAimed, shadow0: shadowCall, assassin0: assassinChosen, king0: kingChosen, martyr0: martyrChosen, guard0: guardChosen, horse0: horseChosen, horse1: horseAimed, joker0: jesterChosen, joker1: jesterAimed, cupid0: cupidChosen, bow: cupidBow };
  function begin(k, st) {
    st.board = S.board;
    if (st.sel == null) st.sel = sel;
    let last = performance.now();
    const a0 = {
      dur: Infinity,
      calm: () => !drag && !a0.out,
      draw(t) {
        const now = performance.now();
        st.dt = Math.min(80, now - last);
        last = now;
        // a power that is used keeps its picture until its own scene covers it
        if (a0.out && X.busy()) return (a0.dur = 0);
        const o = a0.out ? 1 - at(now, a0.out + (a0.wait || 0), a0.out + (a0.wait || 0) + 190) : 1;
        if (o <= 0) return (a0.dur = 0);
        alpha(o, () => SCENE[k](st, t));
      },
      st,
    };
    return X.add(a0);
  }
  function end(wait) {
    key = "";
    if (act) {
      act.out = performance.now();
      act.wait = wait || 0;
    }
    act = null;
  }
  return {
    // called after every render: the scene that belongs to the selected piece
    sync() {
      if (RM) return;
      const ms = sel == null || S.phase !== "play" || scr !== "game" ? [] : movesOf(sel),
        A = aimNow(),
        of = (k) => ms.filter((m) => m.type === k),
        uni = (l) => [...new Set(l)];
      let k = "",
        st;
      if (A && A.k === "horse") ((k = "horse1"), (st = { at: A.at, to: uni(of("horse").filter((m) => m.to === A.at).map((m) => m.extra)) }));
      else if (A && A.k === "story") ((k = "minstrel1"), (st = { at: A.at }));
      else if (A) ((k = "joker1"), (st = { at: A.at, to: of("joker").filter((m) => m.cap === A.at).map((m) => m.to) }));
      else if (of("story").length) ((k = "minstrel0"), (st = { to: of("story").map((m) => m.to) }));
      else if (of("horse").length) ((k = "horse0"), (st = { to: uni(of("horse").map((m) => m.to)) }));
      else if (of("joker").length || of("jstep").length) ((k = "joker0"), (st = { steps: of("jstep").map((m) => m.to), hits: of("joker") }));
      else if (of("cupid").length) ((k = "cupid0"), (st = { to: of("cupid").map((m) => m.to), show: bestPull() }));
      else if (of("assassin").length) ((k = "assassin0"), (st = { moves: of("assassin"), walls: uni(of("assassin").map((m) => m.through)) }));
      else if (of("escort").length || of("ghost").length) ((k = "king0"), (st = { moves: of("escort"), ghosts: of("ghost").map((m) => m.to) }));
      else if (of("intercept").length) ((k = "guard0"), (st = { to: of("intercept").map((m) => m.to) }));
      else if (martyrOn(sel) && (S.board[sel].caps > 0 || ms.some((m) => S.board[m.to]))) ((k = "martyr0"), (st = { armed: S.board[sel].caps > 0, caps: ms.filter((m) => S.board[m.to]).map((m) => m.to), quiet: ms.filter((m) => !S.board[m.to]).map((m) => m.to) }));
      // the mouse rests on a shadow that waits for its call: it rises
      const wait = sel == null && !warned && near >= 0 ? shadows().filter((m) => m.to === near) : [];
      document.querySelectorAll("#board .sq.risen").forEach((q) => q.classList.remove("risen"));
      if (wait.length) {
        ((k = "shadow0"), (st = { list: wait, sel: near }));
        document.querySelector(`#board .sq[data-i="${near}"]`).classList.add("risen");
      }
      if (warned && S.phase === "play" && scr === "game") {
        st = threatOf(warned);
        k = st ? "threat" : "";
      }
      const id = warned ? `w|${S.log.length}|${warned.from}|${warned.d}|${warned.tg}` : k && `${k}|${S.gid}|${S.log.length}|${sel}|${A ? A.at : ""}|${wait.length ? near : ""}`;
      if (act && id === key && X.has(act)) return;
      end(st ? 0 : 120);
      if (!k) return;
      if (!A) over = wait.length ? near : -1;
      act = begin(k, st);
      key = id;
    },
    // the queen is being dragged. b: { far, way, hit, w }
    bow(b, to) {
      if (!act || !act.st.bow) {
        end();
        act = begin("bow", { to, bow: b });
        key = "bow";
      } else act.st.bow = b;
    },
    bowOff() {
      if (!act || !act.st.bow) return;
      end(120);
      setTimeout(AIMFX.sync, 0); // not shot: back to the picture of the chosen queen
    },
    hover(i) {
      over = i;
      if (RM || i === near) return;
      const was = near;
      near = i;
      clearTimeout(nearT);
      const q = document.querySelector(`#board .sq[data-i="${i}"]`);
      // a moment of rest first, so that a mouse passing by wakes nobody
      if (sel == null && q && q.classList.contains("call")) nearT = setTimeout(AIMFX.sync, 110);
      else if (was >= 0 && document.querySelector("#board .sq.risen")) AIMFX.sync();
    },
    // the shadow on square i has risen under the mouse: its scene goes on from there
    risen: (i) => !!act && !!act.st.up && act.st.up[i] > 0.6,
    // whether the landscape stands open over square i: then the scene of the power goes on from it
    open: (i) => !!act && act.st.lk > 0.5 && act.st.hot === i,
  };
})();
const aimSync = () => AIMFX.sync();
document.addEventListener("pointerleave", () => AIMFX.hover(-1));
document.addEventListener(
  "pointermove",
  (e) => {
    if (e.pointerType === "touch" || S.phase !== "play") return;
    const q = e.target.closest && e.target.closest("#board .sq");
    AIMFX.hover(q ? +q.dataset.i : -1);
  },
  { passive: true },
);
