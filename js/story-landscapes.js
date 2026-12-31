// Deities Chess · The landscapes behind the story themes
// Every place looks the way the story tells it (js/campaign-story.js):
//   porphyry   The Throne Room        the great hall of Hadevlnyia, open to the kingdom; morning or candlelight
//   olympus    Mount Olympus          the snowy mountain with the temple of candles, one of them upside down
//   hades      Banished Underworld    Hadevlnyia hanging upside down above black water, and Reficul's throne
//   celestial  The Night of Hope      Valerie and the black horse look down on a kingdom at peace
//   jade       The Path of Wars       the road to burning Placadonis, with lanterns for those who walk it
// Each place is two pictures, painted once per window size: the far one goes on the background canvas, the near
// one on a layer of its own that follows the mouse (BG.front in js/themes.js). A paint function returns
// { W, H, pic, front, lamps } plus whatever its moving parts need; lamps are the lights of the near picture.
(() => {
  const { seeded, canvas, painted, puff } = BG.paint;
  const PI2 = Math.PI * 2;
  // a spark that flies off and falls: the format BG's sparks() draws
  const spark = (R, x, y, sp, up = 0) => {
    const a = R(0, PI2),
      v = R(sp * 0.3, sp);
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, l: R(0.6, 1.4), L: 1.4, w: R(1, 2.2) };
  };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const rgb = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const noise = (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      s = (t) => t * t * (3 - 2 * t),
      u = s(x - i),
      v = s(y - j),
      a = hash(i, j),
      b = hash(i + 1, j),
      c = hash(i, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + hash(i + 1, j + 1)) * u * v;
  };
  // the sharp crests of a mountain
  const crest = (x, y) => 1 - Math.abs(noise(x, y) * 2 - 1);

  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const cloudMix = (a, b) => rgb(mix(hex(a), hex(b), 0.45));
  const tz = (c) => `rgba(${hex(c)},0)`;

  // ---------- the paint box ----------
  // One sheet to paint on, with the shapes all landscapes share. Everything is in window pixels.
  const sheet = (W, H, seed) => {
    const q = Math.min(window.devicePixelRatio || 1, 1.25),
      pic = canvas(W * q, H * q),
      G = pic.getContext("2d"),
      rnd = seeded(seed),
      rr = (a, b) => a + rnd() * (b - a);
    G.scale(q, q);
    const grad = (x0, y0, x1, y1, stops) => {
      const g = G.createLinearGradient(x0, y0, x1, y1);
      stops.forEach(([o, c]) => g.addColorStop(o, c));
      return g;
    };
    const halo = (x, y, r, c, a) => {
      const g = G.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${c},${a})`);
      g.addColorStop(0.4, `rgba(${c},${a * 0.42})`);
      g.addColorStop(1, `rgba(${c},0)`);
      G.fillStyle = g;
      G.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const poly = (pts, c) => {
      G.fillStyle = c;
      G.beginPath();
      pts.forEach((p, i) => (i ? G.lineTo(p[0], p[1]) : G.moveTo(p[0], p[1])));
      G.closePath();
      G.fill();
    };
    const disc = (x, y, r, c, ry = r) => {
      G.fillStyle = c;
      G.beginPath();
      G.ellipse(x, y, Math.max(0, r), Math.max(0, ry), 0, 0, PI2);
      G.fill();
    };
    // shapes written as svg paths, placed at (x, y) and scaled: [colour, path] or [colour, path, line width]
    const art = (x, y, s, list, flip = 1, turn = 0) => {
      G.save();
      G.translate(x, y);
      G.rotate(turn);
      G.scale(s * flip, s);
      for (const [c, d, w] of list) {
        const p = new Path2D(d);
        if (w) {
          G.strokeStyle = c;
          G.lineWidth = w;
          G.lineCap = G.lineJoin = "round";
          G.stroke(p);
        } else {
          G.fillStyle = c;
          G.fill(p);
        }
      }
      G.restore();
    };
    // land seen from the side: everything below the line f(0..1) is filled
    const ground = (f, c, n = 90) => {
      G.fillStyle = c;
      G.beginPath();
      G.moveTo(0, H + 2);
      for (let i = 0; i <= n; i++) G.lineTo((i / n) * W, f(i / n));
      G.lineTo(W, H + 2);
      G.fill();
    };
    const grass = (n, f, h, cols, lean = 0.6) => {
      G.lineCap = "round";
      for (let i = 0; i < n; i++) {
        const u = rnd(),
          x = u * W,
          y = f(u) + rr(0, h * 0.7),
          l = h * rr(0.5, 1.1);
        G.strokeStyle = cols[(rnd() * cols.length) | 0];
        G.lineWidth = Math.max(1.2, h * 0.045);
        G.beginPath();
        G.moveTo(x, y + h * 0.3);
        G.quadraticCurveTo(x, y - l * 0.6, x + rr(-1, 1) * l * lean, y - l);
        G.stroke();
      }
    };
    // a real landscape in small flat facets, lit from one side. The eye is at (0, 0, eye) and looks along y
    const terrain = (o) => {
      const F = o.F,
        P = (x, y, z) => [W / 2 + (x / y) * F, o.hor - ((z - o.eye) / y) * F],
        dy = (o.y1 - o.y0) / o.ny,
        Z = [],
        XX = [];
      for (let j = 0; j <= o.ny; j++) {
        const y = o.y0 + j * dy,
          half = (W / 2 / F) * y * 1.06;
        Z.push([]);
        XX.push([]);
        for (let i = 0; i <= o.nx; i++) {
          const x = -half + (i / o.nx) * half * 2;
          XX[j].push(x);
          Z[j].push(o.h(x, y, x / half));
        }
      }
      G.lineWidth = 0.8;
      for (let j = o.ny - 1; j >= 0; j--)
        for (let i = 0; i < o.nx; i++) {
          const y = o.y0 + j * dy,
            A = [XX[j][i], y, Z[j][i]],
            B = [XX[j][i + 1], y, Z[j][i + 1]],
            C = [XX[j + 1][i + 1], y + dy, Z[j + 1][i + 1]],
            D = [XX[j + 1][i], y + dy, Z[j + 1][i]];
          for (const [a, b, c] of [
            [A, B, C],
            [A, C, D],
          ]) {
            const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
              v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            const l = Math.hypot(...n) || 1;
            n = n.map((k) => k / l);
            if (n[2] < 0) n = n.map((k) => -k);
            const k = Math.max(0, n[0] * o.sun[0] + n[1] * o.sun[1] + n[2] * o.sun[2]),
              z = (a[2] + b[2] + c[2]) / 3;
            if (z < o.floor) continue;
            const col = rgb(o.col(k, z, n[2], y, a[0]));
            G.fillStyle = G.strokeStyle = col;
            G.beginPath();
            for (const p of [a, b, c]) G.lineTo(...P(...p));
            G.closePath();
            G.fill();
            G.stroke();
          }
        }
      return P;
    };
    // clouds seen from above: round heads with light on top
    const clouds = (y, r, light, shade, wob = 0.5) => {
      const n = Math.ceil(W / (r * 0.62)) + 2,
        C = [];
      for (let i = -1; i < n; i++)
        for (let k = 0; k < 2; k++)
          C.push([
            i * r * 0.62 + rr(-0.3, 0.3) * r,
            y + (noise(i * 0.35 + y, 3) - 0.5) * r * 2 * wob + rr(-0.2, 0.2) * r + k * r * 0.5,
            r * rr(0.5, 1),
          ]);
      // three flat tones on top of each other: shade, middle, light
      const mid = cloudMix(light, shade);
      for (const [x, cy, s] of C) disc(x, cy, s, shade);
      G.fillStyle = shade;
      G.fillRect(0, y + r * 0.6, W, r * 1.6);
      for (const [x, cy, s] of C) disc(x - s * 0.08, cy - s * 0.14, s * 0.86, mid);
      for (const [x, cy, s] of C) disc(x - s * 0.18, cy - s * 0.3, s * 0.62, light);
      G.fillStyle = grad(0, y, 0, y + r * 2, [[0, tz(shade)], [1, shade]]);
      G.fillRect(0, y, W, r * 2);
    };
    // a pointed roof, round wall or square one: light on the left, shade on the right
    const tower = (x, y, w, h, roof, c, o = {}) => {
      G.fillStyle = grad(x - w / 2, 0, x + w / 2, 0, [
        [0, c.lit],
        [0.42, c.wall],
        [1, c.dark],
      ]);
      G.fillRect(x - w / 2, y - h, w, h);
      G.fillStyle = c.wall;
      G.fillRect(x - w * 0.6, y - h - w * 0.16, w * 1.2, w * 0.2);
      G.fillStyle = c.dark;
      G.fillRect(x - w * 0.6, y - h + w * 0.04, w * 1.2, w * 0.05);
      if (roof) {
        const t = y - h - w * 0.16;
        poly([[x - w * 0.68, t], [x, t - roof], [x + w * 0.68, t]], c.roof);
        poly([[x - w * 0.68, t], [x, t - roof], [x - w * 0.1, t]], c.roofLit);
      } else
        for (let i = 0; i < 4; i++) {
          G.fillStyle = c.wall;
          G.fillRect(x - w * 0.6 + i * w * 0.333, y - h - w * 0.32, w * 0.2, w * 0.18);
        }
      const s = Math.max(1, w * 0.11);
      for (let k = 0, yy = y - h + w * 0.42; yy < y - w * 0.35 && k < (o.rows || 9); k++, yy += w * 0.62)
        for (const d of w > 14 ? [-0.2, 0.2] : [0]) {
          if (hash((x + k * 7) | 0, (yy + d * 90) | 0) < (o.lit === undefined ? 0.5 : o.lit)) {
            G.fillStyle = c.win;
            if (c.glow) halo(x + d * w, yy + s, s * 5, c.glow, 0.35);
            G.fillStyle = c.win;
          } else G.fillStyle = c.off || c.dark;
          G.beginPath();
          G.arc(x + d * w, yy, s, Math.PI, 0);
          G.rect(x + d * w - s, yy, s * 2, s * 1.9);
          G.fill();
        }
    };
    const wall = (x0, x1, y, h, c) => {
      G.fillStyle = grad(0, y - h, 0, y, [
        [0, c.wall],
        [1, c.dark],
      ]);
      G.fillRect(x0, y - h, x1 - x0, h);
      const t = Math.max(3, h * 0.13);
      G.fillStyle = c.wall;
      for (let x = x0; x < x1 - t * 0.5; x += t * 1.9) G.fillRect(x, y - h - t, t, t + 1);
      G.fillStyle = c.lit;
      G.globalAlpha = 0.5;
      G.fillRect(x0, y - h, x1 - x0, Math.max(1, t * 0.24));
      G.globalAlpha = 1;
    };
    // the castle of a kingdom, standing on y; s is its height. The same towers above and below the earth
    const castle = (x, y, s, c, o = {}) => {
      const T = (d, w, h, r) => tower(x + d * s, y, w * s, h * s, r * s, c, o);
      T(-0.2, 0.105, 0.52, 0.24);
      T(0.19, 0.1, 0.58, 0.25);
      T(0.02, 0.15, 0.68, 0.32);
      wall(x - 0.31 * s, x + 0.31 * s, y, 0.36 * s, c);
      for (let i = 0; i < 7; i++) {
        G.fillStyle = hash(i, 5) < (o.lit === undefined ? 0.5 : o.lit) + 0.2 ? c.win : c.off || c.dark;
        G.beginPath();
        G.arc(x + (i - 3) * 0.078 * s, y - 0.27 * s, 0.013 * s, Math.PI, 0);
        G.rect(x + (i - 3) * 0.078 * s - 0.013 * s, y - 0.27 * s, 0.026 * s, 0.04 * s);
        G.fill();
      }
      T(-0.31, 0.09, 0.36, 0.19);
      T(0.32, 0.09, 0.33, 0.19);
      wall(x - 0.55 * s, x + 0.55 * s, y, 0.17 * s, c);
      T(-0.55, 0.1, 0.27, 0.16);
      T(0.55, 0.1, 0.27, 0.16);
      T(-0.13, 0.085, 0.27, 0.14);
      T(0.13, 0.085, 0.27, 0.14);
      G.fillStyle = c.gate || "#1a0c14";
      G.beginPath();
      G.arc(x, y - 0.085 * s, 0.045 * s, Math.PI, 0);
      G.rect(x - 0.045 * s, y - 0.085 * s, 0.09 * s, 0.085 * s);
      G.fill();
      return [
        [x + 0.02 * s, y - 1.024 * s],
        [x - 0.2 * s, y - 0.777 * s],
        [x + 0.19 * s, y - 0.846 * s],
        [x - 0.55 * s, y - 0.446 * s],
        [x + 0.55 * s, y - 0.446 * s],
      ];
    };
    const house = (x, y, w, h, c, lit) => {
      G.fillStyle = grad(x - w / 2, 0, x + w / 2, 0, [
        [0, c.lit],
        [1, c.dark],
      ]);
      G.fillRect(x - w / 2, y - h, w, h);
      poly([[x - w * 0.62, y - h], [x - w * 0.3, y - h * 1.9], [x + w * 0.3, y - h * 1.9], [x + w * 0.62, y - h]], c.roof);
      poly([[x - w * 0.62, y - h], [x - w * 0.3, y - h * 1.9], [x - w * 0.12, y - h * 1.9], [x - w * 0.3, y - h]], c.roofLit);
      if (lit && c.glow) halo(x, y - h * 0.5, w, c.glow, 0.3);
      G.fillStyle = lit ? c.win : c.off || c.dark;
      G.fillRect(x - w * 0.28, y - h * 0.7, w * 0.18, h * 0.32);
      G.fillRect(x + w * 0.1, y - h * 0.7, w * 0.18, h * 0.32);
    };
    // the temple of the gods, standing on y
    const temple = (x, y, w, c) => {
      const h = w * 0.62;
      for (let i = 0; i < 3; i++) {
        G.fillStyle = i % 2 ? c.dark : c.lit;
        G.fillRect(x - w * (0.6 - i * 0.04), y - w * 0.035 * (i + 1), w * (1.2 - i * 0.08), w * 0.036);
      }
      G.fillStyle = c.deep;
      G.fillRect(x - w * 0.46, y - h * 0.74, w * 0.92, h * 0.58);
      if (c.fire) halo(x, y - h * 0.4, w * 0.8, c.fire, 0.75);
      for (let i = 0; i < 6; i++) {
        const cx = x + (i - 2.5) * w * 0.178;
        G.fillStyle = grad(cx - w * 0.035, 0, cx + w * 0.035, 0, [
          [0, c.lit],
          [1, c.dark],
        ]);
        G.fillRect(cx - w * 0.034, y - h * 0.74, w * 0.068, h * 0.58);
        G.fillStyle = c.lit;
        G.fillRect(cx - w * 0.05, y - h * 0.76, w * 0.1, h * 0.05);
      }
      G.fillStyle = c.lit;
      G.fillRect(x - w * 0.54, y - h * 0.85, w * 1.08, h * 0.1);
      poly([[x - w * 0.6, y - h * 0.84], [x, y - h * 1.24], [x + w * 0.6, y - h * 0.84]], c.lit);
      poly([[x - w * 0.4, y - h * 0.88], [x, y - h * 1.14], [x + w * 0.4, y - h * 0.88]], c.dark);
      disc(x, y - h * 0.96, w * 0.045, c.gold);
    };
    // a tall fluted column between yt and yb
    const column = (x, yt, yb, w, c, broken) => {
      G.save();
      if (broken) {
        G.beginPath();
        G.moveTo(x - w, yb + w);
        G.lineTo(x - w, yt + w * 0.9);
        for (const [a, b] of [[-0.45, 0.35], [-0.25, 0.62], [-0.02, 0.1], [0.2, 0.42], [0.42, -0.05], [1, 0.3]])
          G.lineTo(x + a * w, yt + b * w);
        G.lineTo(x + w, yb + w);
        G.clip();
      }
      G.fillStyle = grad(x - w / 2, 0, x + w / 2, 0, [
        [0, c.dark],
        [0.2, c.lit],
        [0.5, c.wall],
        [1, c.deep],
      ]);
      G.fillRect(x - w / 2, yt, w, yb - yt);
      for (let i = 0; i < 7; i++) {
        const u = Math.sin(((i + 0.5) / 7 - 0.5) * 2.7) / 1.95;
        G.fillStyle = c.deep;
        G.globalAlpha = 0.3;
        G.fillRect(x + u * w - w * 0.018, yt, w * 0.036, yb - yt);
        G.fillStyle = c.lit;
        G.fillRect(x + u * w + w * 0.02, yt, w * 0.022, yb - yt);
      }
      G.globalAlpha = 1;
      G.restore();
      for (const [k, h] of [[1.16, 0.12], [1.36, 0.16], [1.6, 0.22]]) {
        const y = yb - w * ({ 1.16: 0.5, 1.36: 0.38, 1.6: 0.22 }[k]);
        G.fillStyle = grad(x - (w * k) / 2, 0, x + (w * k) / 2, 0, [
          [0, c.dark],
          [0.25, k === 1.36 ? c.gold : c.lit],
          [1, c.deep],
        ]);
        G.beginPath();
        G.rect(x - (w * k) / 2, y, w * k, w * h);
        G.fill();
      }
      if (broken) return;
      // the capital: a gold ring, two scrolls and the slab they carry
      G.fillStyle = c.gold;
      G.fillRect(x - w * 0.56, yt + w * 0.42, w * 1.12, w * 0.09);
      G.fillStyle = c.wall;
      G.fillRect(x - w * 0.62, yt + w * 0.1, w * 1.24, w * 0.26);
      for (const d of [-1, 1]) {
        disc(x + d * w * 0.62, yt + w * 0.28, w * 0.24, d < 0 ? c.lit : c.dark);
        disc(x + d * w * 0.62, yt + w * 0.28, w * 0.15, c.gold);
        disc(x + d * w * 0.62, yt + w * 0.28, w * 0.075, c.deep);
      }
      G.fillStyle = c.lit;
      G.fillRect(x - w * 0.86, yt - w * 0.06, w * 1.72, w * 0.17);
    };
    const flame = (x, y, s, up = 1, light = 0.5) => {
      halo(x, y - s * 0.6 * up, s * 3.4, "255,178,84", light);
      art(x, y, s / 20, [
        ["#ff9a2e", "M0 2C-9 0-10-10-5-18-2-23 0-27 1-32 6-24 11-16 9-7 8 0 4 2 0 2z"],
        ["#ffe59a", "M0 1C-5 0-5-7-2-12 0-15 1-17 1-20 4-15 6-10 5-5 4 0 2 1 0 1z"],
      ], 1, up < 0 ? Math.PI : 0);
    };
    const candle = (x, y, s, wax = "#fff3da", lamps, light) => {
      G.fillStyle = grad(x - s * 0.22, 0, x + s * 0.22, 0, [
        [0, wax],
        [1, "#c9a27a"],
      ]);
      G.fillRect(x - s * 0.22, y - s, s * 0.44, s);
      disc(x, y - s, s * 0.22, "#fffbe9", s * 0.07);
      flame(x, y - s * 1.04, s * 0.62, 1, light);
      if (lamps) lamps.push({ x, y: y - s * 1.35, r: s * 2.6, c: "255,176,84" });
    };
    // a paper lantern hanging on a cord
    const lantern = (x, y0, y, s, lamps, c = ["#ffcf6b", "#e2321f", "#8a1010"]) => {
      G.strokeStyle = "#3a1a14";
      G.lineWidth = Math.max(1.2, s * 0.06);
      G.beginPath();
      G.moveTo(x, y0);
      G.lineTo(x, y);
      G.stroke();
      halo(x, y + s, s * 3, "255,150,60", 0.45);
      const g = G.createRadialGradient(x - s * 0.2, y + s * 0.8, 0, x, y + s, s * 1.05);
      g.addColorStop(0, c[0]);
      g.addColorStop(0.55, c[1]);
      g.addColorStop(1, c[2]);
      disc(x, y + s, s * 0.8, g, s);
      G.strokeStyle = "rgba(90,8,8,.45)";
      G.lineWidth = Math.max(1, s * 0.04);
      for (const k of [0.02, 0.4]) {
        G.beginPath();
        G.ellipse(x, y + s, s * k, s, 0, 0, PI2);
        G.stroke();
      }
      G.fillStyle = "#d9a93a";
      G.fillRect(x - s * 0.38, y - s * 0.08, s * 0.76, s * 0.2);
      G.fillRect(x - s * 0.38, y + s * 1.9, s * 0.76, s * 0.2);
      G.fillRect(x - s * 0.04, y + s * 2.05, s * 0.08, s * 0.7);
      lamps.push({ x, y: y + s, r: s * 3.2, c: "255,150,60" });
    };
    return { G, pic, rnd, rr, grad, halo, poly, disc, art, ground, grass, terrain, clouds, tower, wall, castle, house, temple, column, flame, candle, lantern };
  };

  // the war's fires, smoke and the birds: moving parts several places share
  const smokeUp = (X, spr, f, i, T, a = 0.9) => {
    for (let k = 0; k < 8; k++) {
      const p = (T * 0.045 + k / 8 + i * 0.3) % 1,
        r = f.u * (0.3 + p * 1.5);
      X.globalAlpha = a * Math.min(1, p * 6) * (1 - p);
      X.drawImage(spr, f.x + p * p * f.u * 3 + Math.sin(p * 9 + i) * f.u * 0.14 - r, f.y - p * f.u * 5 - r, r * 2, r * 2);
    }
    X.globalAlpha = 1;
  };
  // draws the far picture and says whether the moving parts may follow (they wait until it has faded in)
  const show = (K, M) => {
    const { X, W, H } = K;
    X.clearRect(0, 0, W, H);
    if (!M) return false;
    const a = M.born === undefined ? 1 : Math.min(1, 0.1 + (K.T - M.born) * 2.5);
    X.globalAlpha = a;
    X.drawImage(M.pic, 0, 0, W, H);
    X.globalAlpha = 1;
    return a === 1;
  };
  const HORSE = [
    // the magical horse of chapter two (caHorse2), standing, with its mane and tail of embers
    ["#e2612a", "M116-196C158-204 176-164 166-120 162-92 172-66 184-46 152-52 134-78 134-108 124-94 118-88 108-82 116-120 118-150 108-172z"],
    ["", "M-86-130L-82-70-88-12H-66L-58-72-52-120zM84-140L100-84 90-12H112L122-86 122-150zM-60-126L-50-70-54-12H-32L-26-72-22-124zM58-130L66-76 58-12H80L94-80 100-138z"],
    ["#ffb347", "M-89-14h24l4 14h-32zM89-14h24l4 14h-32zM-55-14h24l4 14h-32zM57-14h24l4 14h-32z"],
    ["", "M-100-168C-104-214-60-212-20-206 30-200 70-222 112-204 138-190 138-148 116-126 70-104 10-116-30-112-70-108-98-128-100-168z"],
    ["", "M-104-150C-124-200-134-240-150-276-160-268-176-262-196-256-206-262-214-254-212-242-208-230-190-232-176-236-166-236-156-240-150-242L-148-176C-146-146-118-126-84-122L-40-190C-64-206-88-246-104-296-116-310-134-304-150-276z"],
    ["", "M-134-296L-140-326-120-308zM-114-304L-112-332-98-304z"],
    ["#e2612a", "M-122-318C-96-322-80-296-72-270-56-262-46-246-46-232-34-226-24-212-22-196-34-196-46-192-54-184-56-204-66-220-78-228-76-250-90-270-104-284-104-298-110-308-122-318z"],
    ["#ffd08a", "M-108-308C-92-290-84-262-66-242-54-226-44-212-38-202", 4],
    ["#ffd27a", "M-157-262a5 5 0 1 0 10 0a5 5 0 1 0-10 0z"],
  ];

  // the landscapes of the deities (js/deity-landscapes.js) use the same paint box
  Object.assign(BG.paint, { sheet, spark, smokeUp, show, crest, noise, hash });

  // ---------- The Throne Room: the great hall of Hadevlnyia, open to the kingdom ----------
  const isDark = () => {
    try {
      const m = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g);
      if (m && m.length >= 3) return +m[0] * 0.299 + +m[1] * 0.587 + +m[2] * 0.114 < 128;
    } catch (e) {}
    return !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
  };
  function paintHall(W, H, night) {
    const B = sheet(W, H, 11),
      { G, rr, grad, halo, poly, disc, art, ground } = B,
      S = Math.min(W, H),
      mx = W / 2,
      fy = H * 0.67, // where the floor meets the wall
      sill = H * 0.6;
    const c = night
      ? {
          sky: ["#141a44", "#473a78", "#c06a70"], hill: ["#4b4684", "#37356a", "#252650"], wall: "#4a2530", lit: "#7c4540", dark: "#2a121b", deep: "#1a0a11",
          floor: ["#7a4a42", "#3a1a20"], gold: "#e6ac45", snow: "#c9cdf5",
        }
      : {
          sky: ["#8fc3e8", "#d3e6ee", "#ffe6b8"], hill: ["#9fbcc4", "#8fb287", "#6f9a63"], wall: "#e6d6c0", lit: "#fdf5e6", dark: "#bfa48c", deep: "#8a6a58",
          floor: ["#fbf1e0", "#c99a7c"], gold: "#d9a22e", snow: "#ffffff",
        };
    // ---- the kingdom outside ----
    G.fillStyle = grad(0, 0, 0, sill, [[0, c.sky[0]], [0.55, c.sky[1]], [1, c.sky[2]]]);
    G.fillRect(0, 0, W, H);
    if (night) {
      G.fillStyle = "#fff";
      for (let i = 0; i < 160; i++) {
        G.globalAlpha = rr(0.3, 1);
        G.fillRect(rr(0, W), rr(0, sill * 0.7), rr(1, 2.2), rr(1, 2.2));
      }
      G.globalAlpha = 1;
      disc(W * 0.13, H * 0.28, S * 0.045, "#fff4dc");
      halo(W * 0.13, H * 0.28, S * 0.3, "255,226,190", 0.4);
    } else {
      halo(W * 0.13, H * 0.34, S * 0.6, "255,240,190", 0.95);
      disc(W * 0.13, H * 0.34, S * 0.05, "#fffdf0");
    }
    // Mount Olympus far away, with its light
    const ox = W * (W / H > 1.15 ? 0.725 : 0.8),
      oy = H * 0.36;
    for (const [x, y, w] of [[W * 0.9, H * 0.4, S * 0.3], [ox, oy, S * 0.34], [W * 0.3, H * 0.44, S * 0.3], [W * 0.08, H * 0.46, S * 0.26]]) {
      poly([[x - w, sill], [x - w * 0.12, y + w * 0.06], [x, y], [x + w * 0.16, y + w * 0.1], [x + w, sill]], c.hill[0]);
      poly([[x, y], [x + w * 0.16, y + w * 0.1], [x + w, sill], [x + w * 0.1, sill], [x + w * 0.04, y + w * 0.4]], night ? "#38346c" : "#86a3b4");
      poly([[x - w * 0.24, y + w * 0.22], [x - w * 0.12, y + w * 0.06], [x, y], [x + w * 0.16, y + w * 0.1], [x + w * 0.3, y + w * 0.28], [x + w * 0.15, y + w * 0.2], [x + w * 0.06, y + w * 0.32], [x - w * 0.04, y + w * 0.17], [x - w * 0.13, y + w * 0.3]], c.snow);
    }
    B.temple(ox, oy + S * 0.012, S * 0.075, { lit: "#fffaf0", dark: "#cbbfd2", deep: "#6d5f8c", gold: c.gold, fire: "255,214,130" });
    const h1 = (u) => sill - H * (0.1 + 0.03 * Math.sin(u * 9) + 0.012 * Math.sin(u * 23)),
      h2 = (u) => sill - H * (0.045 + 0.02 * Math.sin(u * 7 + 2));
    ground(h1, c.hill[1]);
    const town = night
      ? { lit: "#7a6488", dark: "#2f2850", roof: "#3a2c5c", roofLit: "#5a4478", win: "#ffd27a", off: "#241d42", glow: "255,190,100" }
      : { lit: "#fff4de", dark: "#c9b49c", roof: "#a8452f", roofLit: "#d06a48", win: "#5c4a48", off: "#6d5a55" };
    // the river that runs past the town
    G.strokeStyle = night ? "#8a86c8" : "#bfe2ee";
    G.lineWidth = S * 0.016;
    G.beginPath();
    G.moveTo(W * 0.46, h1(0.46));
    G.bezierCurveTo(W * 0.4, sill - H * 0.06, W * 0.34, sill - H * 0.05, W * 0.28, sill);
    G.stroke();
    for (let i = 0; i < W / (S * 0.03); i++) {
      const u = rr(0, 1);
      if (Math.abs(u - 0.36) < 0.07) continue;
      const s = S * rr(0.018, 0.028),
        y = h1(u) + (sill - h1(u)) * rr(0.15, 0.6);
      if (i % 4 === 0) {
        disc(u * W, y - s * 0.7, s * 0.8, night ? "#2b3a5c" : "#5f8a52");
        disc(u * W - s * 0.25, y - s, s * 0.5, night ? "#3c4c74" : "#82aa66");
      } else B.house(u * W, y, s * 1.4, s, town, i % 3);
    }
    ground(h2, c.hill[2]);
    // ---- the wall, open in tall arches ----
    const n = W / H > 1.15 ? 5 : 3,
      sp = W / n,
      aw = Math.min(sp * 0.33, H * 0.2), // half the width of an arch
      top = H * 0.2,
      arches = Array.from({ length: n }, (_, i) => (i + 0.5) * sp);
    G.fillStyle = grad(0, 0, 0, fy, [[0, c.dark], [0.45, c.wall], [1, night ? c.dark : c.wall]]);
    const arch = (x, w, t, b) => {
      G.moveTo(x - w, b);
      G.lineTo(x - w, t + w * 0.9);
      G.quadraticCurveTo(x - w * 0.86, t + w * 0.18, x, t - w * 0.12);
      G.quadraticCurveTo(x + w * 0.86, t + w * 0.18, x + w, t + w * 0.9);
      G.lineTo(x + w, b);
      G.closePath();
    };
    G.beginPath();
    G.rect(0, 0, W, fy);
    for (const x of arches) arch(x, aw, top, sill);
    G.fill("evenodd");
    // blocks of stone
    G.strokeStyle = c.dark;
    G.lineWidth = 1.2;
    const bh = H * 0.042;
    for (let j = 0; j * bh < fy; j++)
      for (let x = (j % 2) * bh; x < W; x += bh * 2) {
        const cx = x + bh,
          cy = (j + 0.5) * bh;
        if (arches.some((a) => Math.abs(cx - a) < aw + bh * 1.05 && cy > top - bh && cy < sill + bh)) continue;
        G.globalAlpha = 0.35;
        G.strokeRect(x, j * bh, bh * 2, bh);
        if (hash(x | 0, j) > 0.7) {
          G.globalAlpha = 0.16;
          G.fillStyle = c.lit;
          G.fillRect(x, j * bh, bh * 2, bh);
        }
      }
    G.globalAlpha = 1;
    // frames, and the coloured glass of the story in the tops of the arches
    for (const x of arches) {
      for (const [w, col] of [[0.1, c.deep], [0.075, c.lit], [0.03, c.gold]]) {
        G.strokeStyle = col;
        G.lineWidth = aw * w * 2;
        G.beginPath();
        arch(x, aw * 1.02, top, sill);
        G.stroke();
      }
      G.save();
      G.beginPath();
      arch(x, aw, top, top + aw * 1.12);
      G.clip();
      const dw = aw / 2.5;
      for (let j = 0; j < 5; j++)
        for (let i = -3; i <= 3; i++) {
          const gx = x + (i + (j % 2) / 2) * dw,
            gy = top + j * dw * 0.55;
          G.globalAlpha = night ? 0.7 : 0.62;
          poly([[gx, gy - dw * 0.52], [gx + dw * 0.48, gy], [gx, gy + dw * 0.52], [gx - dw * 0.48, gy]], ["#c8324a", "#2f62c8", "#e0a81c", "#2f9e6b"][(i + j * 3 + 12) % 4]);
        }
      G.globalAlpha = 1;
      G.restore();
      G.fillStyle = c.gold;
      G.fillRect(x - aw, top + aw * 1.1, aw * 2, aw * 0.05);
      G.fillStyle = c.deep;
      G.fillRect(x - aw * 0.02, top + aw * 1.1, aw * 0.04, sill - top - aw * 1.1);
      // the balustrade towards the town
      for (let i = -4; i <= 4; i++) {
        disc(x + (i * aw) / 4.6, sill - H * 0.024, aw * 0.05, c.lit, H * 0.022);
      }
      G.fillStyle = c.lit;
      G.fillRect(x - aw * 1.12, sill - H * 0.055, aw * 2.24, H * 0.011);
      G.fillRect(x - aw * 1.16, sill - H * 0.004, aw * 2.32, H * 0.014);
    }
    // half columns between the arches; their banners are drawn live
    const banners = [];
    for (let i = 0; i <= n; i++) {
      const x = i * sp,
        w = Math.min(sp * 0.16, H * 0.07);
      B.column(x, H * 0.115, fy, w, { ...c, wall: night ? "#6a3a3e" : "#f1e4d0" });
      if (i && i < n) banners.push({ x, y: H * 0.2, w: w * 1.15, h: H * 0.24 });
    }
    // the beam, and garlands of gold under it
    G.fillStyle = grad(0, 0, 0, H * 0.12, [[0, c.deep], [1, c.dark]]);
    G.fillRect(0, 0, W, H * 0.105);
    G.fillStyle = c.gold;
    G.fillRect(0, H * 0.1, W, H * 0.008);
    for (let x = 0; x < W; x += H * 0.035) disc(x, H * 0.085, H * 0.006, c.gold);
    G.lineCap = "round";
    for (const x of arches)
      for (const [dy, w, col] of [[0, 0.013, c.deep], [-0.002, 0.009, c.gold], [-0.004, 0.003, "#fff0b8"]]) {
        G.strokeStyle = col;
        G.lineWidth = H * w;
        G.beginPath();
        G.moveTo(x - sp / 2, H * (0.118 + dy));
        G.quadraticCurveTo(x, H * (0.215 + dy), x + sp / 2, H * (0.118 + dy));
        G.stroke();
      }
    // ---- the chequered floor ----
    const vy = H * 0.5,
      rows = 11;
    G.fillStyle = c.floor[1];
    G.fillRect(0, fy, W, H - fy);
    const X0 = (k, y) => mx + ((k * S * 0.13) * (y - vy)) / (H - vy) * 1.5;
    for (let j = 0; j < rows; j++) {
      const f = (t) => fy + (H * 1.02 - fy) * Math.pow(t / rows, 1.9),
        y0 = f(j),
        y1 = f(j + 1);
      const kn = Math.ceil(W / (S * 0.13) / ((y0 - vy) / (H - vy)) / 2) + 1;
      for (let k = -kn; k < kn; k++)
        if ((k + j) & 1) poly([[X0(k, y0), y0], [X0(k + 1, y0), y0], [X0(k + 1, y1), y1], [X0(k, y1), y1]], c.floor[0]);
    }
    G.fillStyle = grad(0, fy, 0, H, [[0, night ? "rgba(26,10,17,.55)" : "rgba(138,106,88,.45)"], [0.35, "rgba(0,0,0,0)"], [1, night ? "rgba(26,10,17,.5)" : "rgba(138,106,88,.12)"]]);
    G.fillRect(0, fy, W, H - fy);
    // light from the arches lies on the floor
    G.globalCompositeOperation = night ? "lighter" : "soft-light";
    for (const x of arches)
      poly([[x - aw, fy + H * 0.02], [x + aw, fy + H * 0.02], [x + aw * 2 + (x - mx) * 0.6, H], [x - aw * 1.6 + (x - mx) * 0.6, H]], night ? "rgba(120,96,190,.11)" : "rgba(255,250,214,.75)");
    G.globalCompositeOperation = "source-over";
    // the red carpet, the steps and the throne
    poly([[mx - S * 0.075, fy], [mx + S * 0.075, fy], [mx + S * 0.25, H], [mx - S * 0.25, H]], night ? "#7a1426" : "#a81e33");
    for (const d of [-1, 1]) poly([[mx + d * S * 0.066, fy], [mx + d * S * 0.071, fy], [mx + d * S * 0.236, H], [mx + d * S * 0.22, H]], c.gold);
    for (let i = 0; i < 3; i++) {
      G.fillStyle = [c.dark, c.wall, c.lit][i];
      G.fillRect(mx - S * (0.24 - i * 0.035), fy + H * (0.035 - i * 0.018), S * (0.48 - i * 0.07), H * 0.02);
    }
    art(mx, fy, S * 0.0011, [
      [c.deep, "M-92 0V-150l-14-8v-16h28V-260Q-78-330 0-352 78-330 78-260v86h28v16l-14 8V0z"],
      [c.gold, "M-84 0V-146h20V-256Q-62-316 0-338 62-316 64-256v110h20V0H66v-60H-66V0z"],
      ["#9c1c30", "M-54-66V-250Q-50-300 0-316 50-300 54-250v184z"],
      ["#c8324a", "M-54-66h108l10 30H-64z"],
      ["#ffe9a8", "M-22-352l-8-34 18 14 12-24 12 24 18-14-8 34z"],
      ["#e8203a", "M0-346l8 9-8 9-8-9z"],
    ]);
    // ---- the near layer: velvet, columns, candles and the treaty ----
    const N = sheet(W, H, 12),
      g = N.G,
      lamps = [],
      cw = Math.min(W * 0.052, H * 0.095);
    const st = night
      ? { lit: "#b06a56", wall: "#7a3f42", dark: "#4d2230", deep: "#220c15", gold: "#f0b548" }
      : { lit: "#fffaf0", wall: "#ecdcc6", dark: "#cdb39a", deep: "#94735f", gold: "#d9a22e" };
    for (const d of [-1, 1]) {
      const X = (u) => (d < 0 ? u : W - u);
      N.column(X(cw * 0.62), -cw * 0.1, H * 1.02, cw, st);
      // a curtain, gathered by a golden cord
      const tw = Math.min(W * 0.25, H * 0.42),
        ty = H * 0.46,
        tx = cw * 0.55,
        F = 13;
      for (let i = F - 1; i >= 0; i--) {
        const a = (i / F) * tw,
          b = ((i + 1) / F) * tw,
          ka = tx - cw * 0.3 + (i / F) * cw * 0.75,
          kb = tx - cw * 0.3 + ((i + 1.3) / F) * cw * 0.75;
        g.fillStyle = [`#5a0f20`, "#8a1a30", "#b02a42", "#74152a"][i % 4];
        g.beginPath();
        g.moveTo(X(a), -5);
        g.quadraticCurveTo(X(a * 1.02), ty * 0.62, X(ka), ty);
        g.quadraticCurveTo(X(ka * 0.6 + a * 0.24), H * 0.7, X(a * 0.42), H * (0.86 + 0.012 * Math.sin(i * 2)));
        g.lineTo(X(b * 0.42), H * (0.86 + 0.012 * Math.sin(i * 2 + 1)));
        g.quadraticCurveTo(X(kb * 0.6 + b * 0.24), H * 0.7, X(kb), ty);
        g.quadraticCurveTo(X(b * 1.02), ty * 0.62, X(b), -5);
        g.fill();
      }
      g.lineCap = "round";
      for (const [w, col] of [[0.16, "#7a4a10"], [0.11, "#f0b548"], [0.03, "#fff0b8"]]) {
        g.strokeStyle = col;
        g.lineWidth = cw * w;
        g.beginPath();
        g.moveTo(X(tx - cw * 0.4), ty - cw * 0.05);
        g.quadraticCurveTo(X(tx + cw * 0.1), ty + cw * 0.2, X(tx + cw * 0.55), ty - cw * 0.02);
        g.stroke();
      }
      N.art(X(tx + cw * 0.5), ty, cw * 0.012, [["#d9992e", "M-5 0h10l2 14h-14zM-9 16h18l5 44h-28z"], ["#8a5a14", "M-5 18l-3 42M2 18v42M7 18l3 42", 2]]);
      // the pelmet above
      for (let i = 0; i < 4; i++) {
        const x0 = X((i * tw) / 3.4 - cw * 0.2),
          x1 = X(((i + 1) * tw) / 3.4);
        g.fillStyle = i % 2 ? "#8a1a30" : "#9c2038";
        g.beginPath();
        g.moveTo(x0, -4);
        g.quadraticCurveTo((x0 + x1) / 2, H * (0.17 - i * 0.02), x1, -4);
        g.fill();
        g.strokeStyle = "#f0b548";
        g.lineWidth = H * 0.006;
        g.stroke();
      }
      // a tall candlestick
      const x = X(cw * 2.15),
        y = H * 0.985,
        hh = H * 0.3,
        gd = (k) => N.grad(x - cw * k, 0, x + cw * k, 0, [[0, "#ffe9a8"], [0.4, "#d99a2e"], [1, "#6e430f"]]);
      g.fillStyle = gd(0.5);
      g.beginPath();
      g.ellipse(x, y, cw * 0.55, cw * 0.14, 0, 0, PI2);
      g.fill();
      g.fillRect(x - cw * 0.06, y - hh, cw * 0.12, hh);
      for (const k of [0.12, 0.45, 0.72]) N.disc(x, y - hh * k, cw * 0.14, gd(0.14));
      g.strokeStyle = "#d99a2e";
      g.lineWidth = cw * 0.1;
      for (const e of [-1, 1]) {
        g.beginPath();
        g.moveTo(x, y - hh * 0.72);
        g.bezierCurveTo(x + e * cw * 0.3, y - hh * 0.62, x + e * cw * 0.75, y - hh * 0.66, x + e * cw * 0.72, y - hh * 0.92);
        g.stroke();
      }
      for (const [e, k] of [[-0.72, 0.92], [0.72, 0.92], [0, 1]]) {
        g.fillStyle = gd(0.25);
        g.fillRect(x + e * cw - cw * 0.2, y - hh * k - cw * 0.06, cw * 0.4, cw * 0.1);
        N.candle(x + e * cw, y - hh * k - cw * 0.05, cw * 0.62, "#fff3da", lamps);
      }
    }
    // the treaty that was never signed waits on its table
    {
      const s = Math.min(W * 0.00068, H * 0.00105) * 1.0,
        x = W > H ? W * 0.215 : W * 0.5,
        y = H * 1.0;
      if (W > H)
        N.art(x, y, s, [
          ["#4d2230", "M-150-86H150V20H-150z"],
          ["#8a1a30", "M-162-100H162V-46l-18 14-18-14-18 14-18-14-18 14-18-14-18 14-18-14-18 14-18-14-18 14-18-14-18 14-18-14-18 14-18-14-18 14-18-14-18 14z"],
          ["#f0b548", "M-162-52l18 14 18-14 18 14 18-14 18 14 18-14 18 14 18-14 18 14 18-14 18 14 18-14 18 14 18-14 18 14 18-14 18 14 18-14", 4],
          ["#b02a42", "M-140-122H140L166-98H-166z"],
          ["#fbf0d6", "M-74-120L58-122 72-102-84-100z"],
          ["#8a6a4a", "M-62-115L46-117M-66-110L38-112M-70-105L10-106", 1.8],
          ["#c8203a", "M44-107a7 5 0 1 0 14 0a7 5 0 1 0-14 0z"],
          ["#241424", "M96-108h30l-4-20h-22z"],
          ["#fff8ea", "M110-126C116-160 134-186 158-200 158-172 140-146 114-126z"],
          ["#b9a48c", "M110-126C122-154 138-176 156-198", 2],
        ]);
    }
    return { W, H, pic: B.pic, front: N.pic, lamps, banners, arches, aw, top, sill, night, fy };
  }
  BG.add("porphyry", (K) => {
    const { X, R, PI2, glow, sparks } = K;
    let night = isDark(),
      leafS;
    const get = painted((W, H) => paintHall(W, H, night), () => night);
    const makeLeaf = () => {
      const c = canvas(48, 40),
        g = c.getContext("2d");
      g.translate(4, 20);
      g.fillStyle = "#e8b23c";
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(5, -13, 26, -12, 40, 0);
      g.bezierCurveTo(26, 12, 5, 13, 0, 0);
      g.fill();
      g.strokeStyle = "#fff2c4";
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(35, 0);
      g.stroke();
      return c;
    };
    const leaf = (any) => ({ x: R(-30, K.W), y: any ? R(0, K.H) : -R(20, 80), s: R(0.35, 0.75), v: R(11, 24), f: R(0.6, 1.3), o: R(0, PI2), r: R(-1, 1), vr: R(-0.4, 0.4) });
    return {
      fps: 30,
      init() {
        leafS = leafS || makeLeaf();
        return {
          chk: 0,
          leaves: Array.from({ length: K.cl(Math.round(K.W / 180), 4, 9) }, () => leaf(true)),
          motes: Array.from({ length: K.count(22000, 26, 70) }, () => ({ x: R(0, K.W), y: R(0, K.H), s: R(0.7, 2), v: R(4, 12), o: R(0, PI2), f: R(0.4, 1.1) })),
          sp: [],
          nova: 0,
        };
      },
      burst(s) {
        s.nova = 1;
        for (let i = 0; i < 70; i++) s.sp.push(spark(R, K.W / 2, K.H * 0.55, 520, 120));
        for (let i = 0; i < 6; i++) s.leaves.push({ ...leaf(false), tmp: 1 });
      },
      draw(s, dt) {
        // the hall follows the light and dark look of the page
        if ((s.chk += dt) > 0.7) {
          s.chk = 0;
          night = isDark();
        }
        const M = get();
        if (!show(K, M)) return;
        const { W, H, T } = K,
          d = M.night;
        X.save();
        X.scale(W / M.W, H / M.H);
        // the blue banners of the kingdom sway a little
        for (const [i, b] of M.banners.entries()) {
          const a = Math.sin(T * 0.8 + i * 1.7) * b.w * 0.1,
            y1 = b.y + b.h;
          X.fillStyle = d ? "#23398c" : "#2f56b8";
          X.beginPath();
          X.moveTo(b.x - b.w / 2, b.y);
          X.lineTo(b.x + b.w / 2, b.y);
          X.quadraticCurveTo(b.x + b.w / 2 + a * 0.3, b.y + b.h * 0.6, b.x + b.w / 2 + a, y1);
          X.lineTo(b.x + a, y1 - b.w * 0.42);
          X.lineTo(b.x - b.w / 2 + a, y1);
          X.quadraticCurveTo(b.x - b.w / 2 + a * 0.3, b.y + b.h * 0.6, b.x - b.w / 2, b.y);
          X.fill();
          X.fillStyle = "#e6b03c";
          X.fillRect(b.x - b.w * 0.62, b.y - b.w * 0.08, b.w * 1.24, b.w * 0.13);
          const cy = b.y + b.h * 0.36,
            u = b.w * 0.26,
            cx = b.x + a * 0.3;
          X.beginPath();
          for (const [px, py] of [[-1, 0.8], [-1.15, -0.6], [-0.45, 0.05], [0, -1], [0.45, 0.05], [1.15, -0.6], [1, 0.8]]) X.lineTo(cx + px * u, cy + py * u);
          X.fill();
          X.fillRect(cx - u, cy + u, u * 2, u * 0.26);
        }
        // light falls through the arches
        X.globalCompositeOperation = d ? "lighter" : "soft-light";
        for (const [i, x] of M.arches.entries()) {
          const k = 0.6 + 0.4 * Math.sin(T * 0.35 + i * 1.9),
            g = X.createLinearGradient(0, M.top, 0, M.H);
          g.addColorStop(0, d ? `rgba(150,130,220,${0.13 * k})` : `rgba(255,246,200,${0.75 * k})`);
          g.addColorStop(1, "rgba(255,240,200,0)");
          X.fillStyle = g;
          X.beginPath();
          X.moveTo(x - M.aw, M.top + M.aw);
          X.lineTo(x + M.aw, M.top + M.aw);
          X.lineTo(x + M.aw * 2.1 + (x - M.W / 2) * 0.55, M.H);
          X.lineTo(x - M.aw * 1.1 + (x - M.W / 2) * 0.55, M.H);
          X.fill();
        }
        X.restore();
        X.globalCompositeOperation = d ? "lighter" : "source-over";
        if (s.nova > 0) {
          s.nova = Math.max(0, s.nova - dt * 0.8);
          glow(W / 2, H * 0.5, Math.max(W, H) * 0.6, "#ffd98a", s.nova * 0.5);
        }
        // gold dust in the light
        X.fillStyle = d ? "#ffdf9a" : "#c08a1c";
        for (const p of s.motes) {
          p.y -= p.v * dt;
          p.x += Math.sin(T * p.f + p.o) * 7 * dt;
          if (p.y < -6) {
            p.y = H + 6;
            p.x = R(0, W);
          }
          X.globalAlpha = 0.2 + 0.6 * Math.abs(Math.sin(T * p.f + p.o));
          X.beginPath();
          X.arc(p.x, p.y, p.s, 0, PI2);
          X.fill();
        }
        X.globalAlpha = 1;
        X.fillStyle = d ? "#ffe9b8" : "#c9971a";
        sparks(s.sp, dt, 160, (k) => (k > 0.5 ? "#ffe9b8" : "#e0a230"));
        X.globalCompositeOperation = "source-over";
        // gilded laurel leaves
        for (let i = s.leaves.length - 1; i >= 0; i--) {
          const p = s.leaves[i];
          p.y += p.v * dt;
          p.x += (Math.sin(T * p.f + p.o) * 26 + 8) * dt;
          p.r += p.vr * dt;
          if (p.y > H + 40) {
            if (p.tmp) {
              s.leaves.splice(i, 1);
              continue;
            }
            Object.assign(p, leaf(false));
          }
          X.save();
          X.translate(p.x, p.y);
          X.rotate(p.r);
          X.scale(p.s, p.s * (0.3 + 0.7 * Math.abs(Math.cos(T * p.f + p.o))));
          X.globalAlpha = 0.9;
          X.drawImage(leafS, -24, -20);
          X.restore();
        }
        X.globalAlpha = 1;
      },
    };
  });

  // ---------- Mount Olympus: the temple of candles above the clouds, at sunrise ----------
  function paintOlympus(W, H) {
    const B = sheet(W, H, 31),
      { G, rr, grad, halo, disc } = B,
      S = Math.min(W, H),
      wide = W / H > 1.15,
      sx = W * (wide ? 0.2 : 0.24),
      sy = H * 0.27,
      hor = H * 0.7,
      F = H * 1.25;
    G.fillStyle = grad(0, 0, 0, hor, [[0, "#6fa3da"], [0.4, "#aacbec"], [0.72, "#fbe6cd"], [1, "#ffd0a6"]]);
    G.fillRect(0, 0, W, H);
    halo(sx, sy, Math.max(W, H) * 0.55, "255,240,190", 0.95);
    disc(sx, sy, S * 0.052, "#fffdf0");
    // thin high clouds
    for (let i = 0; i < 16; i++) {
      const y = H * rr(0.05, 0.4),
        w = W * rr(0.1, 0.3);
      G.globalAlpha = rr(0.25, 0.6);
      disc(rr(0, W), y, w, grad(0, y - 5, 0, y + 6, [[0, "#fff"], [1, "#ffe3cc"]]), H * rr(0.003, 0.008));
    }
    G.globalAlpha = 1;
    // ---- the mountains, placed by where they stand in the window (0 = middle, 1 = right edge) ----
    const px = wide ? 0.52 : 0.38,
      at = (u, y) => ((u * W) / 2 / F) * y,
      peaks = [
        // side, distance, height, width
        [px, 15, 6.7, 5.4],
        [px + (wide ? 0.42 : 0.6), 16.5, 6, 4.6],
        [px - (wide ? 0.36 : 0.62), 17, 4.6, 4.2],
        [-0.62, 19, 5.4, 5.4],
        [-1.02, 17.5, 6.4, 5],
        [-0.2, 24, 5, 6],
        [0.2, 25, 5.8, 6],
        [0.95, 25, 6.4, 7],
        [-0.8, 26, 6.2, 7],
      ].map(([u, y, h, r]) => [at(u, y), y, h, r]);
    const hgt = (x, y) => {
      let h = 0;
      for (const [a, b, t, r] of peaks) {
        const d = Math.hypot(x - a, (y - b) * 1.05) / r;
        if (d < 1) h = Math.max(h, t * (Math.pow(1 - d, 1.25) * (0.86 + 0.34 * crest(x * 0.55 + a, y * 0.55)) + 0.16 * (1 - d) * d * 4 * (crest(x * 1.3, y * 1.3) - 0.4)));
      }
      return h + (noise(x * 3.1, y * 3.1) - 0.5) * 0.22 * Math.min(1, h);
    };
    const P = B.terrain({
      F, hor, eye: 2.1, x0: 0, y0: 9.4, y1: 30, nx: Math.round(K_(W, 70, 130)), ny: 96, h: hgt, floor: 0.02, sun: [-0.78, -0.3, 0.55],
      col: (k, z, up, y) => {
        const snow = up > 0.4 + 0.1 * noise(z * 3, y) || z > 5.4,
          c = snow ? mix([126, 146, 206], [255, 246, 226], Math.min(1, k * 1.25)) : mix([88, 88, 136], [206, 172, 152], Math.min(1, k * 1.2)),
          far = Math.min(0.72, Math.max(0, (y - 14) / 15) + Math.max(0, 1.7 - z) * 0.22);
        return mix(c, [248, 218, 206], far);
      },
    });
    // the temple on its summit; the stairs are lit by hundreds of candles
    const top = P(peaks[0][0], 15, hgt(peaks[0][0], 14.7)),
      tw = S * (wide ? 0.2 : 0.17);
    halo(top[0], top[1] - tw * 0.3, tw * 1.7, "255,226,150", 0.7);
    B.temple(top[0], top[1] + tw * 0.07, tw, { lit: "#fffdf6", dark: "#c3c6e2", deep: "#7278ac", gold: "#e0a92e", fire: "255,190,90" });
    const candles = [];
    for (let i = 0; i < 40; i++) {
      const t = i / 40,
        y = 14.6 - t * 3.6,
        x = peaks[0][0] + Math.sin(t * 9) * (0.12 + t * 0.7),
        p = P(x, y, hgt(x, y));
      if (p[1] > H * 0.64) break;
      for (const d of [-1, 1]) candles.push({ x: p[0] + d * (3 + t * 9), y: p[1], o: rr(0, 6.3) });
    }
    for (const c of candles) {
      G.fillStyle = "#fff6e0";
      G.fillRect(c.x - 1, c.y - 5, 2, 5);
    }
    // the sea of clouds the mountain rises from
    B.clouds(H * 0.68, S * 0.05, "#fff3e2", "#e6c6cc");
    B.clouds(H * 0.76, S * 0.075, "#fffaf0", "#cdbfe0");
    B.clouds(H * 0.87, S * 0.11, "#ffffff", "#b7bfe4", 0.4);
    // ---- the near layer: a ledge of the old temple in the snow ----
    const N = sheet(W, H, 32),
      g = N.G,
      lamps = [],
      m = { lit: "#ffffff", wall: "#eceaf4", dark: "#bcc3e2", deep: "#7f8abf", gold: "#dba72f" },
      w = Math.min(W * 0.07, H * 0.12),
      snow = (u) => H * (0.88 + 0.07 * Math.sin(u * Math.PI)) + H * 0.012 * Math.sin(u * 17) - H * 0.05 * Math.pow(Math.abs(u * 2 - 1), 6);
    N.column(W - w * 0.8, -w * 0.05, H * 0.93, w, m);
    N.column(W - w * 2.35, H * 0.7, H * 0.95, w * 0.8, m, true);
    N.column(w * 0.8, H * 0.36, H * 0.93, w, m, true);
    // the lintel over the standing column
    g.fillStyle = N.grad(0, 0, 0, H * 0.06, [[0, m.dark], [1, m.lit]]);
    N.poly([[W + 2, -2], [W + 2, H * 0.05], [W - w * 3, H * 0.05], [W - w * 2.7, H * 0.025], [W - w * 3.1, H * 0.01], [W - w * 2.8, -2]], g.fillStyle);
    // laurel climbs up the broken one
    const vine = (t) => [w * 0.8 + Math.sin(t * 15) * w * 0.56, H * (0.43 + t * 0.47)];
    for (const pass of [0, 1])
      for (let i = 0; i < 120; i++) {
        const t = i / 120,
          [x, y] = vine(t);
        if (Math.cos(t * 15) < -0.2) continue; // behind the column
        if (!pass) N.disc(x, y, w * 0.03, "#5a7a4a");
        else if (i % 3 === 0) N.art(x, y, w * 0.0085, [["#5f8d50", "M0 0C8-14 26-14 34 0 26 12 8 12 0 0z"], ["#a7c77e", "M0 0C8-14 26-14 34 0z"]], i % 2 ? 1 : -1, N.rr(-0.9, 0.6));
      }
    g.fillStyle = N.grad(0, H * 0.84, 0, H, [[0, "#ffffff"], [0.4, "#e9ecfb"], [1, "#a9b6e2"]]);
    g.beginPath();
    g.moveTo(0, H + 2);
    for (let i = 0; i <= 80; i++) g.lineTo((i / 80) * W, snow(i / 80));
    g.lineTo(W, H + 2);
    g.fill();
    for (let i = 0; i < 14; i++) {
      const u = N.rnd();
      g.globalAlpha = 0.35;
      N.disc(u * W, snow(u) + H * N.rr(0.025, 0.08), W * N.rr(0.02, 0.07), "#8fa0d8", H * 0.004);
    }
    g.globalAlpha = 1;
    // one candle for every life; the Martyr's burns upside down
    for (let i = 0; i < 26; i++) {
      const side = i % 2 ? 1 : -1,
        u = 0.5 + side * N.rr(0.2, 0.44),
        s = S * N.rr(0.022, 0.042);
      if (Math.abs(u * W - w * 0.8) < w * 0.5 || Math.abs(u * W - (W - w * 0.8)) < w * 0.5) continue;
      N.candle(u * W, snow(u) + s * 0.25, s, "#fff6de", null, 0.22);
    }
    {
      const x = W - w * 2.35,
        s = S * 0.058,
        y = H * 0.7 - s * 1.75;
      g.fillStyle = "#d9a72f";
      g.fillRect(x - s * 0.02, H * 0.05, s * 0.04, y - H * 0.05);
      g.fillStyle = N.grad(x - s * 0.22, 0, x + s * 0.22, 0, [[0, "#fff6e4"], [1, "#d9a27a"]]);
      g.fillRect(x - s * 0.22, y, s * 0.44, s);
      N.flame(x, y + s * 1.04, s * 0.7, -1);
      g.fillStyle = "#d9a72f";
      g.fillRect(x - s * 0.4, y - s * 0.12, s * 0.8, s * 0.14);
      lamps.push({ x, y: y + s * 1.4, r: s * 2.6, c: "255,130,80" });
    }
    return { W, H, pic: B.pic, front: N.pic, lamps, candles, sun: { x: sx, y: sy }, top: { x: top[0], y: top[1] - tw * 0.8 } };
  }
  const K_ = (W, a, b) => Math.max(a, Math.min(b, W / 12));
  BG.add("olympus", (K) => {
    const { X, R, PI2, glow } = K;
    const get = painted(paintOlympus);
    let cloudS;
    const makeCloud = () => {
      const c = canvas(520, 200),
        g = c.getContext("2d"),
        w = puff("255,255,255"),
        v = puff("188,190,226");
      for (const [s, dy, n] of [[v, 20, 24], [w, 0, 36]])
        for (let i = 0; i < n; i++) {
          const a = R(0, PI2),
            d = Math.sqrt(Math.random()),
            r = R(34, 66) * (1.1 - d * 0.5);
          g.globalAlpha = 0.75;
          g.drawImage(s, 260 + Math.cos(a) * d * 185 - r, 92 + dy + Math.sin(a) * d * 36 - r, r * 2, r * 2);
        }
      return c;
    };
    const bolt = (x0, y0, len, ang, depth) => {
      const pts = [{ x: x0, y: y0 }],
        kids = [];
      let x = x0,
        y = y0;
      for (let i = 1; i <= 12; i++) {
        x += Math.sin(ang) * (len / 12) + R(-1, 1) * len * 0.07;
        y += Math.cos(ang) * (len / 12);
        pts.push({ x, y });
        if (depth < 2 && Math.random() < 0.18) kids.push(bolt(x, y, len * R(0.3, 0.5), ang + R(-0.9, 0.9), depth + 1));
      }
      return { pts, kids };
    };
    const strike = (s, big) => {
      s.bolts.push({ b: bolt(R(0.1, 0.9) * K.W, -10, K.H * R(0.4, 0.68), R(-0.25, 0.25), 0), t: 0, d: big ? 0.9 : 0.6 });
      s.flash = Math.max(s.flash, big ? 0.6 : 0.3);
    };
    const drawBolt = (b, w) => {
      X.beginPath();
      b.pts.forEach((p, i) => (i ? X.lineTo(p.x, p.y) : X.moveTo(p.x, p.y)));
      X.lineWidth = w;
      X.stroke();
      for (const k of b.kids) drawBolt(k, w * 0.55);
    };
    return {
      fps: 30,
      init() {
        cloudS = cloudS || [makeCloud(), makeCloud()];
        return {
          clouds: Array.from({ length: 7 }, (_, i) => ({ x: R(-0.3, 1.1), y: [0.16, 0.64, 0.72, 0.3, 0.8, 0.68, 0.9][i], s: R(0.6, 1.1) * (i > 3 ? 1.3 : 0.8), v: R(0.003, 0.008), k: i % 2 })),
          snow: Array.from({ length: K.count(24000, 24, 64) }, () => ({ x: R(0, K.W), y: R(0, K.H), v: R(10, 30), s: R(1, 2.6), o: R(0, PI2) })),
          bolts: [],
          flash: 0,
          next: R(7, 13),
        };
      },
      burst(s) {
        for (let i = 0; i < 3; i++) setTimeout(() => strike(s, true), i * 320);
      },
      draw(s, dt) {
        const M = get();
        if (!show(K, M)) return;
        const { W, H, T } = K,
          fx = W / M.W,
          fy = H / M.H;
        // rays of the rising sun
        X.save();
        X.translate(M.sun.x * fx, M.sun.y * fy);
        const L = Math.hypot(W, H);
        const g = X.createRadialGradient(0, 0, 0, 0, 0, L * 0.8);
        g.addColorStop(0, "rgba(255,244,200,.42)");
        g.addColorStop(1, "rgba(255,244,200,0)");
        X.fillStyle = g;
        X.rotate(T * 0.012);
        X.beginPath();
        for (let i = 0; i < 12; i++) {
          const a = (i * PI2) / 12,
            w = 0.06 + 0.025 * Math.sin(T * 0.4 + i * 2);
          const r0 = Math.min(W, H) * 0.054;
          X.moveTo(Math.cos(a - w) * r0, Math.sin(a - w) * r0);
          X.lineTo(Math.cos(a - w) * L, Math.sin(a - w) * L);
          X.lineTo(Math.cos(a + w) * L, Math.sin(a + w) * L);
          X.lineTo(Math.cos(a + w) * r0, Math.sin(a + w) * r0);
        }
        X.fill();
        X.restore();
        // the candles on the stairs, and the light inside the temple
        for (const c of M.candles) {
          X.fillStyle = "#ffb23c";
          X.globalAlpha = 0.65 + 0.35 * Math.sin(T * 6 + c.o);
          X.fillRect(c.x * fx - 1.6, c.y * fy - 9, 3.2, 4.4);
        }
        X.globalAlpha = 1;
        glow(M.top.x * fx, M.top.y * fy, Math.min(W, H) * 0.2, "#ffe6a0", 0.3 + 0.12 * Math.sin(T * 0.8));
        for (const c of s.clouds) {
          c.x += c.v * dt;
          if (c.x > 1.1) c.x = -0.5;
          const w = Math.max(W * 0.34, 260) * c.s;
          X.globalAlpha = 0.8;
          X.drawImage(cloudS[c.k], c.x * W, c.y * H - w * 0.19, w, w * 0.385);
        }
        X.globalAlpha = 1;
        // Zeus is never far away
        s.next -= dt;
        if (s.next <= 0) {
          s.next = R(9, 18);
          strike(s, false);
        }
        X.lineCap = X.lineJoin = "round";
        for (let i = s.bolts.length - 1; i >= 0; i--) {
          const b = s.bolts[i];
          b.t += dt;
          if (b.t > b.d) {
            s.bolts.splice(i, 1);
            continue;
          }
          const f = b.t < 0.12 || (b.t > 0.2 && b.t < 0.3) ? 1 : Math.max(0, 1 - b.t / b.d);
          for (const [c, a, w] of [["#4f8cff", 0.35, 10], ["#e9a91f", 0.6, 4], ["#ffffff", 1, 1.6]]) {
            X.strokeStyle = c;
            X.globalAlpha = a * f;
            drawBolt(b.b, w);
          }
        }
        if (s.flash > 0) {
          X.fillStyle = "#fffbe8";
          X.globalAlpha = s.flash * 0.5;
          X.fillRect(0, 0, W, H);
          s.flash = Math.max(0, s.flash - dt * 2.2);
        }
        // snow that glitters in the sun
        X.fillStyle = "#ffffff";
        for (const f of s.snow) {
          f.y += f.v * dt;
          f.x += (Math.sin(T * 0.7 + f.o) * 12 + 6) * dt;
          if (f.y > H + 4) {
            f.y = -4;
            f.x = R(-20, W);
          }
          X.globalAlpha = 0.5 + 0.5 * Math.sin(T * 2 + f.o);
          X.beginPath();
          X.arc(f.x, f.y, f.s, 0, PI2);
          X.fill();
        }
        X.globalAlpha = 1;
      },
    };
  });

  // ---------- Banished Underworld: Hadevlnyia upside down above black water ----------
  function paintUnderworld(W, H) {
    const B = sheet(W, H, 41),
      { G, pic, rr, grad, halo, poly, disc, art } = B,
      S = Math.min(W, H),
      wide = W / H > 1.15,
      wy = H * 0.66; // the water line
    G.fillStyle = grad(0, 0, 0, wy, [[0, "#1c0b14"], [0.35, "#4a1720"], [0.72, "#a63a1e"], [1, "#ffab52"]]);
    G.fillRect(0, 0, W, H);
    halo(W * 0.5, wy, Math.max(W, H) * 0.5, "255,190,90", 0.6);
    // far walls of the cavern, layer behind layer
    for (const [base, amp, col, f] of [[0.5, 0.2, "#8e3020", 5], [0.56, 0.17, "#64202072", 8], [0.61, 0.14, "#471622", 11]]) {
      G.fillStyle = col.slice(0, 7);
      G.beginPath();
      G.moveTo(0, wy);
      for (let i = 0; i <= 120; i++) {
        const u = i / 120,
          e = Math.pow(Math.abs(u * 2 - 1), 1.3);
        G.lineTo(u * W, H * (base + 0.1 - amp * 1.3 * e) - H * 0.12 * crest(u * f, base * 30) * (0.25 + e));
      }
      G.lineTo(W, wy);
      G.fill();
    }
    // rivers of fire run down the far walls
    for (const u of [0.07, 0.19, 0.79, 0.94]) {
      const x = u * W,
        y0 = H * rr(0.47, 0.52);
      halo(x, wy - H * 0.06, S * 0.12, "255,140,50", 0.5);
      for (const [w, c] of [[0.011, "#ff6a22"], [0.004, "#ffe08a"]]) {
        G.strokeStyle = c;
        G.lineWidth = S * w;
        G.lineCap = "round";
        G.beginPath();
        G.moveTo(x, y0);
        G.bezierCurveTo(x + S * 0.02, y0 + H * 0.06, x - S * 0.03, y0 + H * 0.1, x, wy);
        G.stroke();
      }
    }
    // the roof of rock
    const roof = (u) => H * (0.085 + 0.035 * Math.sin(u * 8 + 1) + 0.05 * crest(u * 13, 4) + 0.05 * Math.pow(Math.abs(u * 2 - 1), 2));
    // the town of Hadevlnyia hangs from it, with those the war has taken at its windows
    const c = { lit: "#8a4a48", wall: "#5a2a34", dark: "#2c121e", roof: "#4a2036", roofLit: "#7c3a48", win: "#ffd88a", off: "#1a0912", glow: "255,180,90", gate: "#ff9a4a" };
    const soul = { ...c, win: "#8effd8", glow: "110,255,210" };
    G.save();
    G.scale(1, -1);
    for (let i = 0; i < W / (S * 0.045); i++) {
      const u = rr(0, 1),
        s = S * rr(0.03, 0.05);
      B.house(u * W, -roof(u) + s * 0.4, s * 1.3, s, i % 3 ? c : soul, i % 4);
    }
    for (const u of wide ? [0.08, 0.17, 0.86, 0.95] : [0.06, 0.94]) B.tower(u * W, -roof(u) + S * 0.02, S * 0.045, S * rr(0.13, 0.2), S * 0.09, u < 0.5 ? c : soul);
    const cs = Math.min(W * 0.56, H * 0.5),
      cx = W * 0.5;
    halo(cx, -H * 0.25, cs * 0.8, "255,130,60", 0.35);
    // the rock the castle stood on, torn out of the earth with it
    poly([[cx - cs * 0.72, -H * 0.04], [cx - cs * 0.6, -H * 0.115], [cx + cs * 0.62, -H * 0.115], [cx + cs * 0.75, -H * 0.04]], "#2a101a");
    B.castle(cx, -H * 0.11, cs, c, { lit: 0.62 });
    G.restore();
    G.fillStyle = grad(0, 0, 0, H * 0.2, [[0, "#0a0408"], [1, "#341420"]]);
    G.beginPath();
    G.moveTo(0, 0);
    for (let i = 0; i <= 160; i++) G.lineTo((i / 160) * W, roof(i / 160));
    G.lineTo(W, 0);
    G.fill();
    // chains
    const chain = (g, x, y0, y1, s, a, b) => {
      for (let y = y0, k = 0; y < y1; y += s * 1.35, k++) {
        g.strokeStyle = k % 2 ? a : b;
        g.lineWidth = s * 0.32;
        g.beginPath();
        g.ellipse(x, y, k % 2 ? s * 0.16 : s * 0.5, s * 0.9, 0, 0, PI2);
        g.stroke();
      }
    };
    for (const [u, l] of [[0.03, 0.42], [0.225, 0.3], [0.775, 0.36], [0.915, 0.26]]) chain(G, u * W, roof(u), H * l, S * 0.009, "#c07a55", "#7a4038");
    // ---- the black water: it shows Hadevlnyia the right way up ----
    const q = pic.width / W,
      depth = H - wy;
    for (let y = 0; y < depth; y += 2) {
      const src = wy - (y + 2) * 1.62,
        off = Math.sin(y * 0.33) * (1 + y * 0.035) + Math.sin(y * 0.12) * y * 0.02;
      if (src > 0) G.drawImage(pic, 0, src * q, W * q, 3 * q, off, wy + y, W, 2.6);
    }
    G.fillStyle = grad(0, wy, 0, H, [[0, "rgba(255,150,70,.25)"], [0.12, "rgba(40,10,18,.38)"], [1, "rgba(8,3,8,.82)"]]);
    G.fillRect(0, wy, W, depth);
    for (let i = 0; i < 120; i++) {
      const t = rr(0, 1) ** 1.6;
      G.globalAlpha = rr(0.12, 0.5);
      disc(rr(0, W), wy + t * depth, S * rr(0.01, 0.05) * (0.6 + t), i % 3 ? "#ff9a4a" : "#ffd08a", 0.7 + t);
    }
    G.globalAlpha = 1;
    // Reficul's throne on its island of steps
    const tx = W * (wide ? 0.83 : 0.74),
      ty = wy + H * 0.075,
      ts = S * 0.00078;
    halo(tx, ty - S * 0.14, S * 0.26, "255,90,40", 0.55);
    for (let i = 0; i < 4; i++) {
      const w = S * (0.23 - i * 0.032),
        y = ty + H * (0.034 - i * 0.016);
      poly([[tx - w, y], [tx + w, y], [tx + w * 1.04, y + H * 0.02], [tx - w * 1.04, y + H * 0.02]], i % 2 ? "#3a1824" : "#200c15");
      G.fillStyle = "#b04a30";
      G.fillRect(tx - w, y, w * 2, 1.5);
    }
    art(tx, ty - H * 0.012, ts, [
      ["#0d060c", "M-104 0V-140l-22-10v-22h34L-84-300-128-392-74-352-58-430-28-366 0-470 28-366 58-430 74-352 128-392 84-300 92-172h34v22l-22 10V0z"],
      ["#6a1424", "M-56-62V-250Q-54-300 0-326 54-300 56-250v188z"],
      ["#a02430", "M-56-62h112l12 30H-68z"],
      ["#e0592c", "M-104-140l-22-10v-22h34L-84-300-128-392-74-352-58-430-28-366 0-470 28-366 58-430 74-352 128-392 84-300 92-172h34", 4],
      ["#ff6a2a", "M0-392l13 22-13 24-13-24z"],
      ["#ffd08a", "M0-382l6 12-6 13-6-13z"],
    ]);
    // ---- the near layer: teeth of rock, chains, a crown nobody wants ----
    const N = sheet(W, H, 42),
      g = N.G,
      lamps = [];
    const rock = (pts, a, b, edge) => {
      N.poly(pts, N.grad(0, 0, 0, H, [[0, a], [1, b]]));
      g.strokeStyle = edge;
      g.lineWidth = Math.max(1.5, S * 0.003);
      g.lineJoin = "round";
      g.beginPath();
      pts.slice(0, -2).forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
      g.stroke();
    };
    // stalactites, long at the sides and short in the middle
    {
      const n = Math.max(12, Math.round(W / (S * 0.075))),
        pts = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          e = Math.pow(Math.abs(u * 2 - 1), 2.2),
          l = H * (0.012 + e * N.rr(0.1, 0.36));
        pts.push([(u - 0.32 / n) * W, H * (0.008 + e * 0.045)], [u * W, l], [(u + 0.3 / n) * W, H * (0.008 + e * 0.045)]);
      }
      rock([...pts, [W + 20, -10], [-20, -10]], "#0a0408", "#3a1420", "#a5452e");
      for (let i = 1; i < pts.length; i += 3) N.poly([pts[i - 1], pts[i], [(pts[i][0] + pts[i - 1][0]) / 2 + S * 0.012, pts[i - 1][1]]], "rgba(224,96,48,.2)");
    }
    for (const [x, l] of [[W * 0.055, 0.6], [W * 0.95, 0.52]]) {
      chain(g, x, 0, H * l, S * 0.022, "#8a4a3a", "#3c1c22");
      // an iron basket with fire
      const y = H * l + S * 0.03,
        s = S * 0.05;
      N.art(x, y, s / 40, [["#1a0a10", "M-40 0H40L26 38H-26z"], ["#a5553a", "M-40 0H40M-34 14H34", 5], ["#1a0a10", "M-18 38L0 62 18 38z"]]);
      N.flame(x - s * 0.3, y, s * 0.9);
      N.flame(x + s * 0.32, y, s * 0.8);
      N.flame(x, y, s * 1.35);
      lamps.push({ x, y: y - s * 0.8, r: s * 5.5, c: "255,120,40" });
    }
    // the shore
    for (const d of [-1, 1]) {
      const pts = [],
        n = 11;
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        pts.push([d < 0 ? t * W * 0.42 : W - t * W * 0.42, H * (0.8 + 0.2 * Math.pow(t, 0.8)) - (i % 2 ? 0 : H * N.rr(0.02, 0.12) * (1 - t))]);
      }
      rock([...pts, [d < 0 ? W * 0.42 : W * 0.58, H + 10], [d < 0 ? -10 : W + 10, H + 10]], "#2a0f1a", "#0a0408", "#c4552e");
      for (let i = 0; i < n - 1; i += 2) N.poly([pts[i], pts[i + 1], [pts[i][0] * 0.6 + pts[i + 1][0] * 0.4, H * 1.0]], "rgba(224,96,48,.16)");
    }
    // cracks with fire in them
    for (let i = 0; i < 12; i++) {
      const d = i % 2 ? 1 : -1;
      let x = d < 0 ? W * N.rr(0.01, 0.24) : W * N.rr(0.76, 0.99),
        y = H * N.rr(0.91, 0.98);
      const p = [[x, y]];
      for (let k = 0; k < 5; k++) p.push([(x += (i % 4 < 2 ? 1 : -1) * N.rr(0.01, 0.035) * S), (y += H * N.rr(-0.004, 0.016))]);
      for (const [w, c2] of [[0.009, "rgba(255,90,30,.4)"], [0.0028, "#ffd08a"]]) {
        g.strokeStyle = c2;
        g.lineWidth = S * w;
        g.beginPath();
        p.forEach((a) => g.lineTo(...a));
        g.stroke();
      }
    }
    // the king's crown and a sword among the stones
    const kx = W * (wide ? 0.2 : 0.22);
    N.halo(kx, H * 0.9, S * 0.12, "255,170,70", 0.4);
    N.art(kx, H * 0.945, S * 0.0011, [["#8a5a1a", "M-46 0L-58-58-28-32 0-74 28-32 58-58 46 0z"], ["#f0b84a", "M-46 0L-56-52-28-24 0-66 28-24 56-52 46 0z"], ["#ffe9a8", "M-44-10H44", 5], ["#e8203a", "M0-34l8 10-8 10-8-10z"]], 1, -0.2);
    N.art(W * (wide ? 0.79 : 0.8), H * 0.97, S * 0.0013, [["#7a6a78", "M-7 0L-5-120H5L7 0z"], ["#d8c8d0", "M-5-120H0V0H-7z"], ["#b07a30", "M-30-126H30v10H-30z"], ["#4a2418", "M-4-126V-160H4v34z"], ["#e0a040", "M-8-166a8 8 0 1 0 16 0a8 8 0 1 0-16 0z"]], 1, 0.22);
    return { W, H, pic, front: N.pic, lamps, wy, throne: { x: tx, y: ty - 370 * ts } };
  }
  BG.add("hades", (K) => {
    const { X, R, PI2, glow, sparks } = K;
    const get = painted(paintUnderworld);
    let mist;
    const ember = (fresh) => ({ x: R(0, K.W), y: fresh ? R(0, K.H) : K.H + 10, v: R(18, 60), s: R(0.8, 2.3), l: R(0.5, 1), dl: R(0.04, 0.1), o: R(0, PI2), f: R(1, 3) });
    const soul = (fresh) => ({ x: R(0.05, 0.95) * K.W, y: K.H * (fresh ? R(0.2, 0.9) : 0.95), t: fresh ? 3 : 0, v: R(12, 26), o: R(0, PI2), f: R(0.4, 0.9), a: R(14, 40), trail: [] });
    return {
      fps: 30,
      init() {
        mist = mist || puff("255,140,80");
        return { em: Array.from({ length: K.count(17000, 34, 90) }, () => ember(true)), souls: Array.from({ length: 5 }, () => soul(true)), sp: [], next: 4, flare: 0 };
      },
      burst(s) {
        s.flare = 1;
        for (let i = 0; i < 4; i++) {
          const x = R(0.12, 0.88) * K.W;
          for (let j = 0; j < 26; j++) s.sp.push(spark(R, x, K.H * 0.7, 340, 420));
        }
        for (let i = 0; i < 6; i++) s.souls.push(soul(false));
      },
      draw(s, dt) {
        const M = get();
        if (!show(K, M)) return;
        const { W, H, T } = K,
          fx = W / M.W,
          fy = H / M.H,
          wy = M.wy * fy;
        X.globalCompositeOperation = "lighter";
        // the fire behind the water breathes
        s.flare = Math.max(0, s.flare - dt * 0.6);
        X.globalAlpha = 0.22 + 0.08 * Math.sin(T * 1.2) + 0.05 * Math.sin(T * 3.7) + s.flare * 0.5;
        X.drawImage(mist, W * 0.05, wy - H * 0.2, W * 0.9, H * 0.36);
        // light runs over the black water
        X.fillStyle = "#ffb060";
        for (let i = 0; i < 26; i++) {
          const t = ((i * 37) % 26) / 26,
            y = wy + 4 + t * t * (H - wy),
            x = ((i * 0.381 + Math.sin(T * 0.12 + i) * 0.03) % 1) * W;
          X.globalAlpha = Math.max(0, 0.42 * Math.sin(T * 0.9 + i * 2.1));
          X.beginPath();
          X.ellipse(x, y, 14 + t * 60, 0.8 + t * 1.6, 0, 0, PI2);
          X.fill();
        }
        X.globalAlpha = 1;
        glow(M.throne.x * fx, M.throne.y * fy, Math.min(W, H) * 0.09, "#ff5a2a", 0.45 + 0.25 * Math.sin(T * 1.7));
        // embers
        for (const e of s.em) {
          e.y -= e.v * dt;
          e.x += Math.sin(T * e.f + e.o) * 14 * dt;
          e.l -= e.dl * dt;
          if (e.y < -10 || e.l <= 0) Object.assign(e, ember(false), { y: R(0.6, 1.02) * H });
          const f = 0.6 + 0.4 * Math.sin(T * e.f * 3 + e.o),
            c = e.l > 0.6 ? "255,200,110" : e.l > 0.3 ? "255,120,40" : "200,50,20";
          X.fillStyle = `rgba(${c},${Math.min(1, e.l * 1.6) * f})`;
          X.beginPath();
          X.arc(e.x, e.y, e.s, 0, PI2);
          X.fill();
        }
        // the banished rise from the water towards their windows
        s.next -= dt;
        if (s.next <= 0 && s.souls.length < 7) {
          s.next = R(3, 7);
          s.souls.push(soul(false));
        }
        for (let i = s.souls.length - 1; i >= 0; i--) {
          const o = s.souls[i];
          o.t += dt;
          o.y -= o.v * dt;
          o.x += Math.cos(T * o.f + o.o) * o.a * dt;
          o.trail.unshift(o.x, o.y);
          if (o.trail.length > 44) o.trail.length = 44;
          const a = Math.min(1, o.t / 2, (o.y - H * 0.14) / 60);
          if (a <= 0 && o.t > 1) {
            s.souls.splice(i, 1);
            continue;
          }
          X.fillStyle = "#6fffd2";
          for (let j = 0; j < o.trail.length; j += 2) {
            const k = 1 - j / 44;
            X.globalAlpha = 0.13 * k * Math.max(0, a);
            X.beginPath();
            X.arc(o.trail[j] + Math.sin(j * 0.25 + T * 3) * 2, o.trail[j + 1], 7 * k + 1, 0, PI2);
            X.fill();
          }
          glow(o.x, o.y, 28, "#5effc8", 0.5 * Math.max(0, a));
          X.globalAlpha = 0.9 * Math.max(0, a);
          X.fillStyle = "#e6fff6";
          X.beginPath();
          X.arc(o.x, o.y, 3, 0, PI2);
          X.fill();
        }
        X.globalAlpha = 1;
        sparks(s.sp, dt, 520, (k) => (k > 0.6 ? "#fff0c0" : k > 0.3 ? "#ff8a2b" : "#d93c0f"));
        X.globalCompositeOperation = "source-over";
      },
    };
  });

  // ---------- The Night of Hope: Valerie and the black horse above a kingdom at peace ----------
  function paintHope(W, H) {
    const B = sheet(W, H, 51),
      { G, pic, rr, grad, halo, poly, disc, ground } = B,
      S = Math.min(W, H),
      wide = W / H > 1.15,
      ly = H * 0.66; // the far shore of the lake
    G.fillStyle = grad(0, 0, 0, ly, [[0, "#0a1038"], [0.45, "#1c2a72"], [0.8, "#4a58a8"], [1, "#a894c8"]]);
    G.fillRect(0, 0, W, H);
    // the milky way
    G.save();
    G.translate(W * 0.55, H * 0.26);
    G.rotate(-0.42);
    G.globalCompositeOperation = "lighter";
    const L = Math.hypot(W, H);
    for (let i = 0; i < 90; i++) {
      const x = rr(-0.55, 0.55) * L,
        y = (rr(-1, 1) + rr(-1, 1)) * H * 0.07;
      halo(x, y, S * rr(0.05, 0.17), ["150,130,230", "110,140,240", "220,150,210"][i % 3], 0.1);
    }
    for (let i = 0; i < 900; i++) {
      G.globalAlpha = rr(0.15, 0.7);
      G.fillStyle = i % 5 ? "#dfe5ff" : "#ffe9c8";
      const s = rr(0.6, 1.7);
      G.fillRect(rr(-0.55, 0.55) * L, (rr(-1, 1) + rr(-1, 1)) * H * 0.085, s, s);
    }
    G.restore();
    G.globalAlpha = 1;
    // a full moon low over the mountains
    const mx = W * (wide ? 0.225 : 0.62),
      my = H * 0.2,
      mr = S * 0.075;
    halo(mx, my, mr * 7, "200,210,255", 0.42);
    disc(mx, my, mr, "#fbf8ee");
    for (const [x, y, r] of [[-0.35, -0.3, 0.22], [0.3, 0.12, 0.3], [-0.15, 0.42, 0.15], [0.42, -0.4, 0.12]]) disc(mx + x * mr, my + y * mr, r * mr, "rgba(150,160,215,.32)");
    // mountains; on the highest burns the light of the temple
    const ridge = (base, amp, f, seed) => (u) => H * (base - amp * (0.35 * crest(u * f + seed, seed) + 0.65 * noise(u * f * 0.6 + seed, 2)));
    ground(ridge(0.62, 0.24, 6, 3), "#5a68b4", 160);
    const ox = W * (wide ? 0.115 : 0.2),
      oy = H * 0.35,
      ow = S * 0.4;
    poly([[ox - ow, ly], [ox - ow * 0.42, oy + ow * 0.3], [ox - ow * 0.1, oy + ow * 0.03], [ox, oy], [ox + ow * 0.12, oy + ow * 0.05], [ox + ow * 0.5, oy + ow * 0.4], [ox + ow, ly]], "#4a58a6");
    poly([[ox, oy], [ox + ow * 0.12, oy + ow * 0.05], [ox + ow * 0.5, oy + ow * 0.4], [ox + ow, ly], [ox + ow * 0.2, ly], [ox + ow * 0.02, oy + ow * 0.36]], "#35418a");
    poly([[ox - ow * 0.3, oy + ow * 0.21], [ox - ow * 0.1, oy + ow * 0.03], [ox, oy], [ox + ow * 0.12, oy + ow * 0.05], [ox + ow * 0.29, oy + ow * 0.21], [ox + ow * 0.17, oy + ow * 0.17], [ox + ow * 0.1, oy + ow * 0.29], [ox, oy + ow * 0.15], [ox - ow * 0.09, oy + ow * 0.31], [ox - ow * 0.17, oy + ow * 0.18]], "#e6ebff");
    B.temple(ox, oy + S * 0.01, S * 0.095, { lit: "#f4f3ff", dark: "#a5aede", deep: "#5a5688", gold: "#ffd98a", fire: "255,216,130" });
    ground(ridge(0.655, 0.12, 9, 8), "#3b4892", 160);
    G.fillStyle = grad(0, ly - H * 0.2, 0, ly, [[0, "rgba(190,170,225,0)"], [1, "rgba(200,176,226,.5)"]]);
    G.fillRect(0, ly - H * 0.2, W, H * 0.2);
    // ---- Hadevlnyia, whole again, every window lit ----
    const cx = W * (wide ? 0.735 : 0.6),
      cs = S * (wide ? 0.44 : 0.52),
      hill = (u) => {
        const d = (u * W - cx) / (S * 0.62);
        return ly - H * 0.012 - H * 0.12 * Math.exp(-d * d * 2.4) - H * 0.012 * Math.sin(u * 14);
      };
    const c = { lit: "#8e9ade", wall: "#5e6ab4", dark: "#343e84", roof: "#2a2f6e", roofLit: "#4a54a4", win: "#ffd98a", off: "#232a62", glow: "255,204,110", gate: "#ffc46a" };
    ground(hill, "#2a3676", 140);
    halo(cx, ly - H * 0.2, cs * 0.75, "255,206,140", 0.32);
    const flags = B.castle(cx, hill(cx / W) + H * 0.012, cs, c, { lit: 0.8 });
    const smokes = [];
    for (let i = 0; i < 70; i++) {
      const d = rr(-1, 1),
        u = (cx + d * S * 0.62) / W,
        s = S * rr(0.016, 0.026);
      if (u < 0 || u > 1) continue;
      const y = hill(u) + (ly - hill(u)) * rr(0.2, 0.95) + H * 0.008;
      if (i % 5 === 0) {
        poly([[u * W - s * 0.6, y], [u * W, y - s * 2.6], [u * W + s * 0.6, y]], "#1d2860");
        poly([[u * W - s * 0.6, y], [u * W, y - s * 2.6], [u * W - s * 0.05, y]], "#364690");
      } else {
        B.house(u * W, y, s * 1.5, s, c, i % 6);
        if (i % 9 === 1) smokes.push({ x: u * W, y: y - s * 1.9, u: s * 0.7 });
      }
    }
    // the lake keeps the whole picture a second time
    const q = pic.width / W,
      depth = H - ly;
    for (let y = 0; y < depth; y += 2) {
      const src = ly - (y + 2) * 1.75;
      if (src > 0) G.drawImage(pic, 0, src * q, W * q, 3.4 * q, Math.sin(y * 0.31) * (0.8 + y * 0.03), ly + y, W, 2.6);
    }
    G.fillStyle = grad(0, ly, 0, H, [[0, "rgba(190,180,240,.22)"], [0.1, "rgba(20,30,90,.25)"], [1, "rgba(8,12,44,.7)"]]);
    G.fillRect(0, ly, W, depth);
    for (let i = 0; i < 110; i++) {
      const t = rr(0, 1) ** 1.5,
        m = i % 3 === 0;
      G.globalAlpha = rr(0.12, 0.45);
      disc(m ? mx + rr(-1, 1) * mr * (0.5 + t * 1.4) : rr(0, W), ly + t * depth, S * rr(0.01, 0.045) * (0.6 + t), m ? "#fff6dc" : "#b8c6ff", 0.7 + t);
    }
    G.globalAlpha = 1;
    // ---- the near layer: the hill, an old oak, Valerie and her horse ----
    const N = sheet(W, H, 52),
      g = N.G,
      lamps = [],
      dark = "#0a1034",
      top = (u) => H * (0.985 - 0.17 * Math.pow(Math.max(0, 1 - u / 0.46), 0.8) - 0.12 * Math.pow(Math.max(0, (u - 0.72) / 0.28), 1.2) + 0.006 * Math.sin(u * 40));
    // the oak at the right edge and its branches over the sky
    const branch = (x, y, a, l, w, d) => {
      const x1 = x + Math.cos(a) * l,
        y1 = y + Math.sin(a) * l;
      g.strokeStyle = dark;
      g.lineCap = "round";
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a - 0.3) * l * 0.5, y + Math.sin(a - 0.3) * l * 0.5, x1, y1);
      g.stroke();
      tips.push([x1, y1, d]);
      if (d > 0) for (let i = 0; i < 3; i++) branch(x1, y1, a + N.rr(-0.75, 0.6), l * N.rr(0.55, 0.8), w * 0.58, d - 1);
    };
    const tips = [],
      tx = W * (wide ? 1.0 : 1.04);
    N.poly([[tx - S * 0.075, top(0.95) + S * 0.03], [tx - S * 0.035, H * 0.5], [tx - S * 0.05, H * 0.1], [tx + S * 0.2, H * 0.1], [tx + S * 0.2, H]], dark);
    branch(tx - S * 0.02, H * 0.3, Math.PI * 1.1, S * 0.085, S * 0.03, 3);
    branch(tx - S * 0.02, H * 0.17, Math.PI * 1.12, S * 0.13, S * 0.034, 3);
    branch(tx - S * 0.02, H * 0.11, Math.PI * 1.06, S * 0.16, S * 0.03, 3);
    for (const [x, y, d] of tips)
      if (d < 3)
        for (let i = 0; i < 26; i++) {
          g.globalAlpha = N.rr(0.75, 1);
          const s = S * N.rr(0.006, 0.0125),
            a = N.rr(0, 6.3),
            r = Math.sqrt(N.rnd()) * S * 0.052;
          N.art(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, s / 10, [[["#0c1440", "#152058", "#22307a", "#0c1440"][i % 4], "M-14 0C-8-9 8-9 14 0 8 9-8 9-14 0z"]], 1, N.rr(0, 3));
        }
    g.globalAlpha = 1;
    // lanterns in the oak, one for everyone who came home
    for (const [u, y, s] of wide ? [[0.915, 0.35, 0.022], [0.865, 0.23, 0.017], [0.96, 0.46, 0.026]] : [[0.88, 0.32, 0.024]])
      N.lantern(u * W, H * (y - 0.13), H * y, S * s, lamps, ["#fff3c4", "#ffb84a", "#c8661e"]);
    N.ground(top, dark, 120);
    g.fillStyle = N.grad(0, H * 0.78, 0, H, [[0, "rgba(70,86,170,.5)"], [1, "rgba(10,16,52,0)"]]);
    g.beginPath();
    g.moveTo(0, H);
    for (let i = 0; i <= 120; i++) g.lineTo((i / 120) * W, top(i / 120));
    g.lineTo(W, H);
    g.fill();
    N.grass(Math.round(W / 4), top, S * 0.04, [dark, dark, "#1c2866", "#33428c"]);
    // night flowers
    for (let i = 0; i < W / 26; i++) {
      const u = N.rnd(),
        x = u * W,
        y = top(u) + N.rr(-0.012, 0.05) * H,
        s = S * N.rr(0.004, 0.008);
      if (y > H) continue;
      N.halo(x, y, s * 4, "200,214,255", 0.3);
      for (let k = 0; k < 5; k++) N.disc(x + Math.cos(k * 1.257) * s, y + Math.sin(k * 1.257) * s, s * 0.75, i % 3 ? "#dfe6ff" : "#ffd0e4");
      N.disc(x, y, s * 0.6, "#ffd98a");
    }
    // a sword left in the ground when the war ended, already overgrown
    N.art(W * (wide ? 0.8 : 0.86), top(wide ? 0.8 : 0.86) + S * 0.02, S * 0.00095, [["#55629f", "M-8 0V-110H8V0z"], ["#c8d2ff", "M-8-110H0V0H-8z"], ["#8a7440", "M-36-120H36v12H-36z"], ["#3a2a40", "M-5-120V-158H5v38z"], ["#d8b45a", "M-9-164a9 9 0 1 0 18 0a9 9 0 1 0-18 0z"], ["#3f6a5c", "M-12-4C8-24-16-40 4-60-12-76 10-88 2-104", 5], ["#6fae8a", "M4-60c12-10 22-6 26 0-8 8-20 8-26 0zM-6-34c-12-8-22-4-24 2 8 6 18 6 24-2zM4-88c10-10 18-6 22-2-6 8-16 8-22 2z"]], 1, 0.1);
    // Valerie in her travelling cloak, and the horse that knows the way
    {
      const hs = S * (wide ? 0.00083 : 0.00074),
        hx = W * (wide ? 0.215 : 0.38),
        vx = hx - S * (wide ? 0.225 : 0.21),
        coat = "#151a40",
        horse = HORSE.map(([k, d, w]) => [k || coat, d, w]);
      N.halo(hx, top(hx / W) - S * 0.13, S * 0.24, "190,204,255", 0.2);
      N.art(hx, top(hx / W) + S * 0.012, hs, [["#7f92e0", HORSE[3][1], 7], ["#7f92e0", HORSE[4][1], 7], ["#7f92e0", HORSE[1][1], 5], ...horse], -1);
      N.art(vx, top(vx / W) + S * 0.012, hs, [
        ["#8b9bd6", "M-26-210C-52-150-66-60-72 0q72 16 144 0C66-60 52-150 26-210zM0-286c-34 0-44 30-40 58 2 20 20 30 40 30s38-10 40-30c4-28-6-58-40-58z", 7],
        ["#26316e", "M-26-210C-52-150-66-60-72 0q72 16 144 0C66-60 52-150 26-210z"],
        ["#161d4a", "M8-206C24-150 34-60 38 8q18-2 34-8C66-60 52-150 26-210z"],
        ["#0e1330", "M-20-190Q-34-90-40 4M0-200V10M20-190Q34-90 40 4", 3],
        ["#e6b22e", "M-70-14q70 16 140 0", 4],
        ["#2e3a80", "M0-286c-34 0-44 30-40 58 2 20 20 30 40 30s38-10 40-30c4-28-6-58-40-58z"],
        ["#8b9bd6", "M-22-262q8-14 22-16M24-250q-2 22-14 34", 3],
      ]);
    }
    return { W, H, pic, front: N.pic, lamps, ly, castle: { x: cx, y: ly - H * 0.2 }, temple: { x: ox, y: oy - S * 0.03 }, flags, smokes, S };
  }
  BG.add("celestial", (K) => {
    const { X, R, PI2, glow, star4 } = K;
    const get = painted(paintHope);
    let warm, haze;
    const light = (fresh, big) => ({ x: R(0.35, 1) * K.W, y: K.H * (fresh ? R(0.05, 0.6) : 0.6), s: R(3, 7) * (big ? 1.5 : 1), v: R(5, 11) * (big ? 3 : 1), o: R(0, PI2), t: fresh ? 9 : 0 });
    const shooter = () => {
      const a = R(0.35, 0.75);
      return { x: R(0.1, 1.1) * K.W, y: R(-0.1, 0.25) * K.H, vx: -Math.cos(a) * R(600, 1000), vy: Math.sin(a) * R(400, 700), t: 0, d: R(0.5, 0.9) };
    };
    return {
      fps: 30,
      init() {
        warm = warm || puff("255,196,110");
        haze = haze || puff("190,196,240");
        return {
          stars: Array.from({ length: K.count(9000, 50, 150) }, () => ({ x: R(0, K.W), y: R(0, 1) ** 1.4 * K.H * 0.55, s: R(0.6, 1.9), o: R(0, PI2), f: R(0.5, 2) })),
          lights: Array.from({ length: K.count(60000, 10, 26) }, () => light(true)),
          extra: [],
          shooters: [],
          next: R(3, 6),
        };
      },
      burst(s) {
        for (let i = 0; i < 30; i++) s.extra.push(light(false, true));
        for (let i = 0; i < 10; i++) setTimeout(() => s.shooters.push(shooter()), i * 140);
      },
      draw(s, dt) {
        const M = get();
        if (!show(K, M)) return;
        const { W, H, T } = K,
          fx = W / M.W,
          fy = H / M.H,
          ly = M.ly * fy;
        for (const t of s.stars) {
          const a = 0.25 + 0.75 * Math.max(0, Math.sin(T * t.f + t.o));
          X.fillStyle = t.s > 1.5 ? "#fff6d8" : "#dfe5ff";
          if (t.s > 1.72) star4(t.x, t.y, t.s * 5 * a, 0.8 * a);
          X.globalAlpha = a;
          X.fillRect(t.x - t.s / 2, t.y - t.s / 2, t.s, t.s);
        }
        X.globalAlpha = 1;
        X.save();
        X.scale(fx, fy);
        for (const [i, f] of M.flags.entries()) {
          const u = M.S * 0.03,
            w = Math.sin(T * 2.4 + i) * u * 0.14;
          X.strokeStyle = "#1d2458";
          X.lineWidth = 1.4;
          X.beginPath();
          X.moveTo(f[0], f[1] + 2);
          X.lineTo(f[0], f[1] - u * 0.9);
          X.stroke();
          X.fillStyle = i % 2 ? "#ffd98a" : "#7f9aff";
          X.beginPath();
          X.moveTo(f[0], f[1] - u * 0.9);
          X.quadraticCurveTo(f[0] + u * 0.6, f[1] - u * 0.95 + w, f[0] + u * 1.1, f[1] - u * 0.62 + w);
          X.quadraticCurveTo(f[0] + u * 0.6, f[1] - u * 0.5 + w, f[0], f[1] - u * 0.35);
          X.fill();
        }
        // smoke from the hearths, not from a war
        for (const [i, f] of M.smokes.entries()) smokeUp(X, haze, f, i, T, 0.3);
        X.restore();
        X.globalCompositeOperation = "lighter";
        glow(M.castle.x * fx, M.castle.y * fy, Math.min(W, H) * 0.36, "#ffcf8a", 0.12 + 0.05 * Math.sin(T * 0.7));
        glow(M.temple.x * fx, M.temple.y * fy, Math.min(W, H) * 0.1, "#ffe0a0", 0.35 + 0.15 * Math.sin(T * 1.1));
        X.fillStyle = "#cfd8ff";
        for (let i = 0; i < 24; i++) {
          const t = ((i * 37) % 24) / 24,
            a = 0.4 * Math.sin(T * 0.8 + i * 2.1);
          if (a <= 0) continue;
          X.globalAlpha = a;
          X.beginPath();
          X.ellipse(((i * 0.381 + Math.sin(T * 0.1 + i) * 0.02) % 1) * W, ly + 4 + t * t * (H - ly), 12 + t * 46, 0.7 + t * 1.4, 0, 0, PI2);
          X.fill();
        }
        // lanterns rise from the town, each carrying a wish, and the lake shows them too
        for (const arr of [s.lights, s.extra])
          for (let i = arr.length - 1; i >= 0; i--) {
            const l = arr[i];
            l.t += dt;
            l.y -= l.v * dt;
            l.x += (Math.sin(T * 0.4 + l.o) * 5 - 2) * dt;
            if (l.y < -20) {
              if (arr === s.extra) {
                arr.splice(i, 1);
                continue;
              }
              Object.assign(l, light(false));
            }
            const a = Math.min(1, l.t / 3) * (0.8 + 0.2 * Math.sin(T * 5 + l.o));
            X.globalAlpha = 0.6 * a;
            X.drawImage(warm, l.x - l.s * 3.4, l.y - l.s * 3.4, l.s * 6.8, l.s * 6.8);
            const my = ly + (ly - l.y) * 0.57;
            if (my < H) {
              X.globalAlpha = 0.28 * a;
              X.drawImage(warm, l.x - l.s * 2.6, my - l.s * 1.1, l.s * 5.2, l.s * 2.2);
            }
            X.globalAlpha = a;
            X.fillStyle = "#ffdf9a";
            X.beginPath();
            X.moveTo(l.x - l.s * 0.6, l.y - l.s * 0.8);
            X.lineTo(l.x + l.s * 0.6, l.y - l.s * 0.8);
            X.lineTo(l.x + l.s * 0.42, l.y + l.s * 0.7);
            X.lineTo(l.x - l.s * 0.42, l.y + l.s * 0.7);
            X.fill();
          }
        X.globalCompositeOperation = "source-over";
        s.next -= dt;
        if (s.next <= 0) {
          s.next = R(4, 9);
          s.shooters.push(shooter());
        }
        X.lineCap = "round";
        X.lineWidth = 2;
        for (let i = s.shooters.length - 1; i >= 0; i--) {
          const m = s.shooters[i];
          if ((m.t += dt) > m.d) {
            s.shooters.splice(i, 1);
            continue;
          }
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          const g = X.createLinearGradient(m.x, m.y, m.x - m.vx * 0.12, m.y - m.vy * 0.12);
          g.addColorStop(0, "rgba(255,255,255,.95)");
          g.addColorStop(1, "rgba(160,180,255,0)");
          X.strokeStyle = g;
          X.globalAlpha = Math.sin((m.t / m.d) * Math.PI);
          X.beginPath();
          X.moveTo(m.x, m.y);
          X.lineTo(m.x - m.vx * 0.12, m.y - m.vy * 0.12);
          X.stroke();
        }
        X.globalAlpha = 1;
      },
    };
  });

  // ---------- The Path of Wars: the road over the burning border to Placadonis ----------
  function paintWar(W, H) {
    const B = sheet(W, H, 61),
      { G, rr, grad, halo, poly, disc, ground, art } = B,
      S = Math.min(W, H),
      wide = W / H > 1.15,
      hy = H * 0.56;
    G.fillStyle = grad(0, 0, 0, hy, [[0, "#b0524a"], [0.35, "#e08658"], [0.72, "#f8c37c"], [1, "#ffe9b6"]]);
    G.fillRect(0, 0, W, H);
    // the sun behind the smoke
    const sx = W * (wide ? 0.2 : 0.25),
      sy = H * 0.31;
    halo(sx, sy, Math.max(W, H) * 0.5, "255,236,170", 0.85);
    disc(sx, sy, S * 0.07, "#fff6d8");
    // long bands of smoke
    for (let i = 0; i < 34; i++) {
      const y = H * rr(0, 0.34);
      G.globalAlpha = rr(0.06, 0.2);
      disc(rr(0, W), y, W * rr(0.12, 0.34), i % 3 ? "#7e2f3a" : "#ffd9a0", H * rr(0.006, 0.026));
    }
    G.globalAlpha = 1;
    const ridge = (base, amp, f, seed) => (u) => H * (base - amp * (0.4 * crest(u * f + seed, seed) + 0.6 * noise(u * f * 0.6 + seed, 2)));
    ground(ridge(0.55, 0.16, 7, 5), "#dc9a72", 160);
    // Mount Olympus in the distance: a light, too small for a star and too still for a fire
    const ox = W * (wide ? 0.09 : 0.1);
    poly([[ox - S * 0.3, hy], [ox - S * 0.05, H * 0.33], [ox, H * 0.31], [ox + S * 0.06, H * 0.345], [ox + S * 0.34, hy]], "#cf8a72");
    poly([[ox - S * 0.09, H * 0.365], [ox - S * 0.05, H * 0.33], [ox, H * 0.31], [ox + S * 0.06, H * 0.345], [ox + S * 0.1, H * 0.38], [ox + S * 0.04, H * 0.37], [ox, H * 0.4], [ox - S * 0.04, H * 0.362]], "#ffeed8");
    B.temple(ox, H * 0.314, S * 0.045, { lit: "#fffaf0", dark: "#e8c8a8", deep: "#b08070", gold: "#ffe08a", fire: "255,250,210" });
    ground(ridge(0.575, 0.1, 9, 12), "#bb6f58", 160);
    // ---- Placadonis on its hill, green roofs, red smoke ----
    const cx = W * (wide ? 0.72 : 0.62),
      cs = S * (wide ? 0.5 : 0.52),
      cy = H * 0.565,
      hill = (u) => {
        const d = (u * W - cx) / (S * 0.75);
        return H * 0.6 - H * 0.055 * Math.exp(-d * d * 3) - H * 0.008 * Math.sin(u * 15);
      };
    ground(hill, "#93503f", 140);
    halo(cx, cy - cs * 0.4, cs * 0.9, "255,120,50", 0.4);
    const c = { lit: "#d08a70", wall: "#9c5550", dark: "#5e2c3a", roof: "#1f5f5c", roofLit: "#3f9a8d", win: "#ffd27a", off: "#46202e", glow: "255,170,80", gate: "#3a1626" };
    // the long wall with its towers
    B.wall(cx - cs * 1.15, Math.min(W, cx + cs * 1.15), cy + H * 0.008, H * 0.06, c);
    for (const d of [-1.15, -0.85, 0.85, 1.15]) B.tower(cx + d * cs, cy + H * 0.012, cs * 0.085, H * 0.095, cs * 0.14, c, { lit: 0.2 });
    const flags = B.castle(cx, cy + H * 0.012, cs, c, { lit: 0.35 });
    // teal banners beside the gate
    for (const d of [-1, 1]) art(cx + d * cs * 0.085, cy - cs * 0.2, cs * 0.0011, [["#1f7a72", "M-20 0H20V104L0 86-20 104z"], ["#e6b03c", "M-24-6H24V4H-24zM-9 34L0 20 9 34 0 48z"]]);
    const fires = [[-0.32, 0.4], [0.19, 0.62], [0.85, 0.14], [-1.0, 0.07], [0.45, 0.2]].map(([a, b], i) => ({ x: cx + a * cs, y: cy - b * cs, u: S * [0.05, 0.06, 0.05, 0.045, 0.036][i] })).filter((f) => f.x < W);
    // ---- the plain: burnt fields, the river and the road between them ----
    const plain = (u) => H * 0.598 + H * 0.004 * Math.sin(u * 20);
    ground(plain, "#a8663f");
    G.fillStyle = grad(0, hy, 0, H, [[0, "#b87a4c"], [0.35, "#9a5a3c"], [1, "#5e2f2c"]]);
    G.fillRect(0, H * 0.6, W, H * 0.4);
    for (let i = 0; i < 60; i++) {
      const t = rr(0, 1) ** 1.7,
        y = H * (0.605 + t * 0.39),
        w = S * rr(0.08, 0.3) * (0.4 + t * 1.6);
      G.globalAlpha = rr(0.18, 0.5);
      disc(rr(0, W), y, w, ["#7a4434", "#c98a54", "#5a2c2c", "#8a8a4a"][i % 4], H * 0.012 * (0.3 + t));
    }
    G.globalAlpha = 1;
    // the river, and the stone bridge nobody was to cross
    const ry = H * 0.655;
    G.fillStyle = grad(0, ry - H * 0.02, 0, ry + H * 0.02, [[0, "#ffdc9a"], [1, "#c4624a"]]);
    G.beginPath();
    G.moveTo(0, ry - H * 0.012);
    for (let i = 0; i <= 60; i++) G.lineTo((i / 60) * W, ry - H * 0.013 + H * 0.007 * Math.sin(i * 0.4));
    for (let i = 60; i >= 0; i--) G.lineTo((i / 60) * W, ry + H * 0.016 + H * 0.007 * Math.sin(i * 0.4 + 0.6));
    G.fill();
    // the road, from our feet to the gate
    const rx = (t) => cx + (W * (wide ? 0.42 : 0.45) - cx) * Math.pow(t, 1.25) + Math.sin(t * 5.2) * W * 0.075 * t,
      yy = (t) => cy + H * 0.014 + (H * 1.02 - cy - H * 0.014) * Math.pow(t, 1.35),
      rw = (t) => S * (0.012 + 0.17 * Math.pow(t, 1.5));
    for (const [k, col] of [[1.25, "#7c4433"], [1, "#e2b07c"], [0.55, "#eec492"]]) {
      G.fillStyle = col;
      G.beginPath();
      for (let i = 0; i <= 50; i++) G.lineTo(rx(i / 50) - rw(i / 50) * k, yy(i / 50));
      for (let i = 50; i >= 0; i--) G.lineTo(rx(i / 50) + rw(i / 50) * k, yy(i / 50));
      G.fill();
    }
    {
      let t = 0;
      while (yy(t) < ry) t += 0.005;
      const bx = rx(t),
        bw = S * 0.12;
      G.fillStyle = "#8a5348";
      G.beginPath();
      G.moveTo(bx - bw, ry + H * 0.024);
      G.quadraticCurveTo(bx, ry - H * 0.04, bx + bw, ry + H * 0.024);
      G.lineTo(bx + bw, ry + H * 0.036);
      G.lineTo(bx - bw, ry + H * 0.036);
      G.fill();
      G.strokeStyle = "#e0a98a";
      G.lineWidth = H * 0.006;
      G.beginPath();
      G.moveTo(bx - bw, ry + H * 0.022);
      G.quadraticCurveTo(bx, ry - H * 0.042, bx + bw, ry + H * 0.022);
      G.stroke();
      for (const d of [-0.5, 0, 0.5]) {
        G.fillStyle = "#4a2230";
        G.beginPath();
        G.arc(bx + d * bw, ry + H * 0.036, bw * 0.17, Math.PI, 0);
        G.fill();
      }
    }
    // two armies: Hadevlnyia in red on the left of the road, Placadonis in green on the right
    const soldier = (x, y, s, a, b, i) => {
      art(x, y, s / 60, [
        ["#3a1a22", "M-9 0V-22H9V0H3V-12H-3V0z"],
        [a, "M-12-20Q-14-46 0-48 14-46 12-20z"],
        ["#e8b890", "M-7-54a7 7 0 1 0 14 0a7 7 0 1 0-14 0z"],
        [b, "M-9-54Q-9-66 0-66 9-66 9-54z"],
        ["#4a2a22", "M15 0V-84", 3],
        ["#f2e6d8", "M11-84h8L15-98z"],
        [a, "M-20-40H-4v12q-2 10-8 13-6-3-8-13z"],
        ["#f0c45a", "M-20-40H-4v12q-2 10-8 13-6-3-8-13z", 2],
      ], i % 2 ? 1 : 1);
    };
    const flagsA = [];
    for (const [x0, x1, a, b] of [[0.02, wide ? 0.43 : 0.3, "#b3202e", "#d9d0d0"], [wide ? 0.68 : 0.72, 1, "#1f7a72", "#d8c890"]])
      for (let row = 0; row < 3; row++) {
        const s = S * (0.045 + row * 0.013),
          y = H * (0.7 + row * 0.034),
          n = Math.round(((x1 - x0) * W) / (s * 0.85));
        for (let i = 0; i < n; i++) {
          const x = (x0 + ((i + rr(0.1, 0.9)) / n) * (x1 - x0)) * W;
          disc(x, y, s * 0.34, "rgba(50,16,24,.35)", s * 0.08);
          soldier(x, y, s, a, b, i);
          if (i % 6 === 2) flagsA.push({ x: x - s * 0.3, y, h: s * 2.1, w: s * 0.95, c: a });
        }
      }
    // ---- the near layer: what the war left beside the road, and lanterns for those who walk it ----
    const N = sheet(W, H, 62),
      g = N.G,
      lamps = [],
      top = (u) => H * (0.93 - 0.075 * Math.pow(Math.abs(u * 2 - 1), 2.2) + 0.008 * Math.sin(u * 21) + 0.02 * Math.exp(-Math.pow((u - 0.44) * 8, 2)));
    // a blossoming tree leans over the road
    const tips = [];
    const limb = (x, y, a, l, w, d) => {
      const x1 = x + Math.cos(a) * l,
        y1 = y + Math.sin(a) * l;
      g.strokeStyle = "#3a1a22";
      g.lineCap = "round";
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a - 0.35) * l * 0.5, y + Math.sin(a - 0.35) * l * 0.5, x1, y1);
      g.stroke();
      tips.push([x1, y1, d]);
      if (d) for (let i = 0; i < 3; i++) limb(x1, y1, a + N.rr(-0.7, 0.55), l * N.rr(0.55, 0.8), w * 0.58, d - 1);
    };
    const tx = W + S * 0.01;
    N.poly([[tx - S * 0.07, top(0.95) + S * 0.04], [tx - S * 0.03, H * 0.6], [tx - S * 0.045, H * 0.15], [tx + S * 0.2, H * 0.1], [tx + S * 0.2, H]], "#3a1a22");
    N.poly([[tx - S * 0.07, top(0.95) + S * 0.04], [tx - S * 0.03, H * 0.6], [tx - S * 0.045, H * 0.15], [tx - S * 0.03, H * 0.15], [tx - S * 0.012, H * 0.6], [tx - S * 0.035, top(0.95) + S * 0.04]], "#8a4a40");
    limb(tx - S * 0.02, H * 0.29, Math.PI * 1.1, S * 0.08, S * 0.03, 3);
    limb(tx - S * 0.02, H * 0.16, Math.PI * 1.12, S * 0.13, S * 0.034, 3);
    limb(tx - S * 0.02, H * 0.1, Math.PI * 1.05, S * 0.16, S * 0.03, 3);
    for (const [x, y, d] of tips)
      if (d < 3)
        for (let i = 0; i < 20; i++) {
          const a = N.rr(0, 6.3),
            r = Math.sqrt(N.rnd()) * S * 0.05,
            s = S * N.rr(0.004, 0.0085);
          N.art(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, s / 10, [[["#f4a6b8", "#ffd1dc", "#d9708c", "#fff0f2"][i % 4], "M0-16C10-18 14-6 6-1 18 0 16 12 5 9 4 20-8 18-6 7-18 10-18-4-8-4-16-14-4-20 0-16z"]], 1, a);
        }
    for (const [u, y, s] of wide ? [[0.915, 0.33, 0.03], [0.845, 0.23, 0.023]] : [[0.86, 0.26, 0.026]]) N.lantern(u * W, H * (y - 0.12), H * y, S * s, lamps);
    // two tattered banners that nobody took home
    const banner = (x, y, h, col, dk, lean, f) => {
      N.art(x, y, h / 300, [
        ["#3a1a16", "M-5 6L-4-300H4L5 6z"],
        ["#e0a83a", "M-9-304a9 9 0 1 0 18 0a9 9 0 1 0-18 0z"],
        ["#3a1a16", "M-6-284H104v7H-6z"],
        [col, "M0-278H100C94-230 108-190 98-150L104-112 84-126 78-88 62-118 46-70 38-110 22-86 18-124 0-104z"],
        [dk, "M70-278H100C94-230 108-190 98-150L104-112 84-126 80-100C70-160 84-220 70-278z"],
        ["#f0c45a", "M26-196L18-236 36-220 50-246 64-220 82-236 74-196zM27-190H73v7H27z"],
        ["#2a1018", "M12-160l14 6-10 10zM60-150l8 14-14-2z"],
      ], f, lean);
    };
    banner(W * (wide ? 0.105 : 0.12), top(0.1) + S * 0.03, H * 0.46, "#c22a38", "#8a1424", -0.09, 1);
    if (wide) banner(W * 0.83, top(0.83) + S * 0.03, H * 0.33, "#23867c", "#14544f", 0.12, -1);
    N.ground(top, "#3a1a20", 120);
    g.fillStyle = N.grad(0, H * 0.86, 0, H, [[0, "rgba(170,90,60,.6)"], [0.6, "rgba(70,28,30,.2)"], [1, "rgba(30,10,16,.4)"]]);
    g.beginPath();
    g.moveTo(0, H);
    for (let i = 0; i <= 120; i++) g.lineTo((i / 120) * W, top(i / 120));
    g.lineTo(W, H);
    g.fill();
    N.grass(Math.round(W / 9), top, S * 0.032, ["#3a1a20", "#5e2f2a", "#a86a3a", "#7a8a4a"]);
    // spears, arrows, a shield, a helmet and a broken wheel
    for (let i = 0; i < (wide ? 16 : 8); i++) {
      const u = i % 2 ? N.rr(0.02, 0.33) : N.rr(0.6, 0.97),
        y = top(u) + S * 0.012,
        a = N.rr(-0.4, 0.4);
      if (i % 3) N.art(u * W, y, S * 0.0009, [["#5a3222", "M0 4V-74", 4], ["#fff4e0", "M0-74l-9-12v-16l9 10 9-10v16z"], ["#c22a38", "M0-62l-7-9v-8l7 8 7-8v8z"]], 1, a);
      else N.art(u * W, y, S * 0.0011, [["#4a2820", "M0 6V-168", 6], ["#c8b8b0", "M0-206l11 32-11 10-11-10z"], ["#fff4ea", "M0-206v42l-11-10z"], [i % 2 ? "#c22a38" : "#23867c", "M2-160c14 4 20-6 34 2-8 8-2 14-12 20-10-6-14 2-22-4z"]], 1, a * 0.7);
    }
    N.art(W * (wide ? 0.2 : 0.3), top(0.2) + S * 0.026, S * 0.00115, [["#3a1418", "M-46-76Q0-94 46-76V-30Q40 14 0 36-40 14-46-30z"], ["#c22a38", "M-39-69Q0-84 39-69V-31Q34 6 0 26-34 6-39-31z"], ["#8a1424", "M0-78Q20-78 39-69V-31Q34 6 0 26z"], ["#f0c45a", "M-22-14L-28-48-12-36 0-54 12-36 28-48 22-14z"], ["#f0c45a", "M-46-76Q0-94 46-76V-30Q40 14 0 36-40 14-46-30z", 5]], 1, -0.3);
    N.art(W * (wide ? 0.275 : 0.16), top(0.275) + S * 0.022, S * 0.001, [["#7a6a70", "M-34 4V-34Q-34-72 0-74 34-72 34-34V4L16 8V-20H-16V8z"], ["#d8ccd0", "M-34 4V-34Q-34-72 0-74V-20H-16V8z"], ["#23867c", "M-4-72C-20-104 20-120 44-98 30-100 14-92 6-72z"], ["#f0c45a", "M-34-34H34", 5]], 1, 0.25);
    {
      const x = W * (wide ? 0.735 : 0.8),
        r = S * 0.075,
        y = top(0.735) - r * 0.55;
      g.save();
      g.translate(x, y);
      g.rotate(0.3);
      for (const [w, col, o] of [[0.2, "#2e1416", 0], [0.13, "#8a5430", 0], [0.03, "#d99a5c", -0.05]]) {
        g.strokeStyle = col;
        g.lineWidth = r * w;
        g.beginPath();
        g.arc(0, 0, r * (1 + o), 0.5, 5.9);
        g.stroke();
      }
      for (let i = 1; i < 8; i++) {
        g.strokeStyle = i % 2 ? "#6e4026" : "#8a5430";
        g.lineWidth = r * 0.1;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(Math.cos(i * 0.785) * r * (i === 6 ? 0.55 : 0.95), Math.sin(i * 0.785) * r * (i === 6 ? 0.55 : 0.95));
        g.stroke();
      }
      N.disc(0, 0, r * 0.2, "#2e1416");
      N.disc(0, 0, r * 0.12, "#d99a5c");
      g.restore();
    }
    // the first red lantern beside the road
    const px = W * (wide ? 0.335 : 0.62),
      py = top(px / W) + S * 0.02,
      ph = H * 0.2;
    if (wide) {
      N.art(px, py, ph / 200, [["#3a1a16", "M-5 0V-200H5V0z"], ["#8a4a30", "M-5 0V-200H-1V0z"], ["#3a1a16", "M-8-196H58v8H-8zM2-160L30-192h8L4-150z"]]);
      N.lantern(px + ph * 0.245, py - ph * 0.94, py - ph * 0.86, S * 0.026, lamps);
    }
    return { W, H, pic: B.pic, front: N.pic, lamps, fires, flags, flagsA, S, sun: { x: sx, y: sy } };
  }
  BG.add("jade", (K) => {
    const { X, R, PI2, glow, sparks } = K;
    const get = painted(paintWar);
    let smoke;
    const petal = (fresh) => ({ x: R(0, K.W), y: fresh ? R(0, K.H) : -12, s: R(3.5, 7), v: R(18, 38), r: R(0, PI2), vr: R(-2, 2), o: R(0, PI2), f: R(0.6, 1.4), sw: R(20, 50), c: Math.random() < 0.7 ? "#f79ab0" : "#ffe0e6" });
    // a burning arrow from one army to the other
    const arrow = (s, big) => {
      const d = Math.random() < 0.5 ? 1 : -1,
        W = K.W,
        x0 = d > 0 ? R(0, 0.3) * W : R(0.7, 1) * W,
        t = R(1.6, 2.4),
        dx = d * R(0.4, 0.62) * W,
        up = K.H * R(0.36, big ? 0.62 : 0.5);
      s.arrows.push({ x: x0, y: K.H * 0.68, vx: dx / t, vy: (-4 * up) / t, g: (8 * up) / (t * t), t: 0, d: t });
    };
    return {
      fps: 30,
      init() {
        smoke = smoke || puff("70,28,38");
        return { petals: Array.from({ length: K.count(34000, 14, 40) }, () => petal(true)), ash: Array.from({ length: K.count(30000, 16, 44) }, () => ({ x: R(0, K.W), y: R(0, K.H), v: R(8, 26), s: R(1, 2.4), o: R(0, PI2) })), arrows: [], sp: [], next: 5 };
      },
      burst(s) {
        for (let i = 0; i < 22; i++) setTimeout(() => arrow(s, true), i * 60);
        for (let i = 0; i < 30; i++) s.petals.push({ ...petal(false), y: R(-K.H * 0.4, -10), tmp: 1 });
      },
      draw(s, dt) {
        const M = get();
        if (!show(K, M)) return;
        const { W, H, T } = K,
          fx = W / M.W,
          fy = H / M.H;
        X.save();
        X.scale(fx, fy);
        const flag = (x, y, u, c, i) => {
          const w = Math.sin(T * 3.4 + i * 1.3) * u * 0.12,
            w2 = Math.sin(T * 3.4 + i * 1.3 + 1.2) * u * 0.16;
          X.fillStyle = c;
          X.beginPath();
          X.moveTo(x, y);
          X.quadraticCurveTo(x + u * 0.5, y - u * 0.06 + w, x + u, y + u * 0.08 + w2);
          X.lineTo(x + u * 0.8, y + u * 0.3 + w2);
          X.lineTo(x + u, y + u * 0.5 + w2);
          X.quadraticCurveTo(x + u * 0.5, y + u * 0.4 + w, x, y + u * 0.5);
          X.fill();
        };
        X.lineWidth = 1.5;
        X.strokeStyle = "#3a1a22";
        for (const [i, f] of M.flags.entries()) {
          const u = M.S * 0.034;
          X.beginPath();
          X.moveTo(f[0], f[1] + 2);
          X.lineTo(f[0], f[1] - u);
          X.stroke();
          flag(f[0], f[1] - u, u, "#23867c", i);
        }
        for (const [i, f] of M.fires.entries()) {
          glow(f.x, f.y, f.u * 2.2, "#ff6a1e", 0.55 + 0.15 * Math.sin(T * 7 + i * 2) + 0.1 * Math.sin(T * 17 + i));
          for (const [k, c] of [[1, "#ff7a22"], [0.6, "#ffd27a"]]) {
            const h = f.u * k * (1.5 + 0.25 * Math.sin(T * 9 + i * 3)),
              l = Math.sin(T * 6 + i) * f.u * 0.14;
            X.fillStyle = c;
            X.beginPath();
            X.moveTo(f.x - f.u * 0.45 * k, f.y);
            X.quadraticCurveTo(f.x - f.u * 0.55 * k, f.y - h * 0.5, f.x + l, f.y - h);
            X.quadraticCurveTo(f.x + f.u * 0.6 * k, f.y - h * 0.45, f.x + f.u * 0.45 * k, f.y);
            X.quadraticCurveTo(f.x, f.y + f.u * 0.24 * k, f.x - f.u * 0.45 * k, f.y);
            X.fill();
          }
          smokeUp(X, smoke, { x: f.x, y: f.y - f.u, u: f.u * 1.1 }, i, T, 0.6);
        }
        for (const [i, f] of M.flagsA.entries()) {
          X.strokeStyle = "#3a1a22";
          X.beginPath();
          X.moveTo(f.x, f.y);
          X.lineTo(f.x, f.y - f.h);
          X.stroke();
          flag(f.x, f.y - f.h, f.w, f.c, i);
        }
        X.restore();
        // arrows with burning tips
        s.next -= dt;
        if (s.next <= 0) {
          s.next = R(3, 7);
          for (let i = 0, n = R(1, 4); i < n; i++) arrow(s, false);
        }
        X.lineCap = "round";
        for (let i = s.arrows.length - 1; i >= 0; i--) {
          const a = s.arrows[i];
          a.t += dt;
          a.vy += a.g * dt;
          a.x += a.vx * dt;
          a.y += a.vy * dt;
          if (a.t > a.d) {
            for (let k = 0; k < 7; k++) s.sp.push(spark(R, a.x, a.y, 90, 60));
            s.arrows.splice(i, 1);
            continue;
          }
          const l = Math.hypot(a.vx, a.vy),
            ux = a.vx / l,
            uy = a.vy / l;
          X.strokeStyle = "#4a1f1c";
          X.lineWidth = 2;
          X.beginPath();
          X.moveTo(a.x, a.y);
          X.lineTo(a.x - ux * 24, a.y - uy * 24);
          X.stroke();
          glow(a.x, a.y, 16, "#ff8a2a", 0.9);
          if (Math.random() < 0.5) s.sp.push({ x: a.x, y: a.y, vx: R(-8, 8), vy: R(-6, 14), l: 0.6, L: 0.8, w: 1.6 });
        }
        sparks(s.sp, dt, 60, (k) => (k > 0.5 ? "#fff0b0" : "#ff8a2a"));
        // ash, and the blossoms that fall all the same
        X.fillStyle = "#5a2a30";
        for (const a of s.ash) {
          a.y += a.v * dt;
          a.x += (Math.sin(T * 0.6 + a.o) * 14 + 8) * dt;
          if (a.y > H) {
            a.y = -4;
            a.x = R(-20, W);
          }
          X.globalAlpha = 0.4;
          X.fillRect(a.x, a.y, a.s, a.s);
        }
        for (let i = s.petals.length - 1; i >= 0; i--) {
          const p = s.petals[i];
          p.y += p.v * dt;
          p.r += p.vr * dt;
          p.x += (Math.sin(T * p.f + p.o) * p.sw - 6) * dt;
          if (p.y > H + 12) {
            if (p.tmp) {
              s.petals.splice(i, 1);
              continue;
            }
            Object.assign(p, petal(false));
          }
          X.save();
          X.translate(p.x, p.y);
          X.rotate(p.r);
          X.scale(1, 0.5 + 0.5 * Math.abs(Math.sin(p.r)));
          X.fillStyle = p.c;
          X.globalAlpha = 0.9;
          X.beginPath();
          X.moveTo(0, -p.s);
          X.quadraticCurveTo(p.s * 0.9, -p.s * 0.2, 0, p.s);
          X.quadraticCurveTo(-p.s * 0.9, -p.s * 0.2, 0, -p.s);
          X.fill();
          X.restore();
        }
        X.globalAlpha = 1;
      },
    };
  });
})();
