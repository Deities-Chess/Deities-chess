// Deities Chess · The Pact and The Forest of Love, the two landscapes that existed first
// The other story themes are in js/story-landscapes.js, the background engine is in js/themes.js.
// BG.add(name, K => ({ init, draw, burst })): init() builds the moving parts, draw(state, dt)
// moves and paints them every frame (dt in seconds), burst(state) is a short show when the
// theme is chosen or a game ends.
(() => {
  const { seeded, canvas, painted, puff } = BG.paint;

  // ---------- The Pact: Valerie's kingdom at dusk, seen from the sky ----------
  // A flat painting with real perspective: every wall, roof and tree is placed on a map
  // (x to the right, y into the distance, z up) and projected as a bird high above would see it.
  function paintKingdom(W, H) {
    const q = Math.min(window.devicePixelRatio || 1, 1.25),
      out = canvas(W * q, H * q),
      G = out.getContext("2d"),
      rnd = seeded(7),
      rr = (a, b) => a + rnd() * (b - a);
    G.scale(q, q);
    const PITCH = 0.74,
      CY = Math.cos(PITCH),
      SY = Math.sin(PITCH),
      UP = 15.5,
      Y0 = -5.2, // how far behind the map the bird is
      F = Math.max(H * 1.36, W * 0.64),
      // on narrow screens the bird flies closer to the castle
      CX = W / H > 1.25 ? 0 : -5.4 * Math.min(1, (1.25 - W / H) / 0.55),
      MX = W / 2,
      MY = H / 2;
    const P = (x, y, z = 0) => {
      const v = y - Y0,
        d = Math.max(0.5, v * CY - (z - UP) * SY);
      return [MX + ((x - CX) / d) * F, MY - ((v * SY + (z - UP) * CY) / d) * F, d];
    };
    // ---- colours: a low sun on the left, violet shade, haze in the distance ----
    const LX = -0.74,
      LY = -0.32,
      LZ = 0.59,
      HAZE = [214, 122, 118];
    const lit = (c, k, d) => {
      k = Math.max(0, k);
      const f = Math.min(0.62, Math.max(0, (d - 20) / 40)),
        r = Math.min(255, c[0] * (0.36 + 0.86 * k)),
        g = Math.min(255, c[1] * (0.31 + 0.72 * k)),
        b = Math.min(255, c[2] * (0.5 + 0.42 * k));
      return `rgb(${(r + (HAZE[0] - r) * f) | 0},${(g + (HAZE[1] - g) * f) | 0},${(b + (HAZE[2] - b) * f) | 0})`;
    };
    const fill = (pts, col) => {
      G.fillStyle = col;
      G.strokeStyle = col;
      G.lineWidth = 0.6;
      G.beginPath();
      pts.forEach((p, i) => (i ? G.lineTo(p[0], p[1]) : G.moveTo(p[0], p[1])));
      G.closePath();
      G.fill();
      G.stroke();
    };
    // ---- noise ----
    const hash = (x, y) => {
      let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    const noise = (x, y) => {
      const i = Math.floor(x),
        j = Math.floor(y);
      let u = x - i,
        v = y - j;
      u = u * u * (3 - 2 * u);
      v = v * v * (3 - 2 * v);
      const a = hash(i, j),
        b = hash(i + 1, j),
        c = hash(i, j + 1),
        e = hash(i + 1, j + 1);
      return a + (b - a) * u + (c - a) * v + (a - b - c + e) * u * v;
    };
    // ---- the map ----
    const KX = -6.2,
      KY = 12.4,
      river = (y) => 2.4 + 0.2 * (y - 3) + 1.5 * Math.sin(y * 0.4 + 0.3),
      rivW = (y) => 0.5 + 0.1 * Math.sin(y * 1.3),
      BY = 9.6,
      BX = river(BY);
    const road = [
      [KX + 0.6, KY - 5.6],
      [-3.6, 6.9],
      [-0.6, 8.6],
      [BX - 1, BY],
      [BX + 1.2, BY],
      [7.6, 10.6],
      [10.8, 13.4],
      [14.5, 17.5],
    ];
    const roadDist = (x, y) => {
      let m = 9;
      for (let i = 1; i < road.length; i++) {
        const [ax, ay] = road[i - 1],
          [bx, by] = road[i],
          dx = bx - ax,
          dy = by - ay,
          t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
        m = Math.min(m, Math.hypot(x - ax - dx * t, y - ay - dy * t));
      }
      return m;
    };
    const FIRES = [
      [10.6, 18.4],
      [-14.5, 19.5],
      [15.8, 11.4],
    ];
    const wood = (x, y) => {
      const n = noise(x * 0.23 + 40, y * 0.23 + 9);
      return n - (Math.hypot(x - KX, y - KY) < 7 ? 1 : 0) - (Math.abs(x - river(y)) < 1 ? 1 : 0);
    };
    const isField = (x, y) =>
      noise(x * 0.23 + 40, y * 0.23 + 9) < 0.52 &&
      y < 22 &&
      noise(x * 0.16 + 3, y * 0.16 + 70) > 0.36 &&
      Math.hypot(x - KX, y - KY) > 6.3;
    const CROPS = [
      [226, 178, 84],
      [120, 138, 62],
      [150, 100, 70],
      [205, 190, 120],
      [92, 122, 66],
      [186, 128, 72],
    ];
    // ---- the land, painted dot by dot at a lower resolution ----
    {
      const gw = Math.max(2, Math.round(W * 0.52)),
        gh = Math.max(2, Math.round(H * 0.52)),
        c = canvas(gw, gh),
        g = c.getContext("2d"),
        im = g.createImageData(gw, gh),
        D = im.data;
      for (let j = 0; j < gh; j++) {
        const v = (MY - ((j + 0.5) / gh) * H) / F,
          den = SY - v * CY; // the ground under this row of dots
        const far = (UP * (CY + v * SY)) / den,
          y = far + Y0,
          d = far * CY + UP * SY,
          f = Math.min(0.62, Math.max(0, (d - 20) / 40)),
          rx = river(y),
          rw = rivW(y);
        for (let i = 0; i < gw; i++) {
          const x = CX + ((((i + 0.5) / gw) * W - MX) / F) * d;
          let r, gg, b;
          const n1 = noise(x * 0.5, y * 0.5),
            n2 = noise(x * 2.3 + 5, y * 2.3),
            n3 = noise(x * 9, y * 9);
          const hill = noise(x * 0.5 + 0.35, y * 0.5 + 0.12) - n1; // slopes toward the sun are brighter
          r = 118 + n1 * 46 + n2 * 22;
          gg = 124 + n1 * 26 + n2 * 20;
          b = 62 + n1 * 14;
          const rd = Math.abs(x - rx + (n2 - 0.5) * 0.22);
          if (rd < rw) {
            const e = rd / rw,
              w = noise(x * 3, y * 9);
            r = 236 - e * 90 + w * 24;
            gg = 142 - e * 40 + w * 26;
            b = 140 + e * 10 + w * 12;
          } else {
            if (isField(x, y)) {
              const a = 0.32,
                u = x * Math.cos(a) + y * Math.sin(a),
                w = -x * Math.sin(a) + y * Math.cos(a),
                row = Math.floor(w / 1.15),
                uo = u + hash(row, 5) * 1.7,
                col = Math.floor(uo / 1.75),
                fu = uo / 1.75 - col,
                fw = w / 1.15 - row,
                k = hash(col * 7 + 1, row * 13 + 3),
                C = CROPS[(k * CROPS.length) | 0],
                s = Math.sin((k > 0.5 ? u : w) * 46) * 0.5 + 0.5,
                edge = Math.min(fu * 1.75, (1 - fu) * 1.75, fw * 1.15, (1 - fw) * 1.15);
              const m = 0.84 + 0.16 * s * Math.max(0, 1 - f * 2);
              r = C[0] * m + n2 * 16;
              gg = C[1] * m + n2 * 14;
              b = C[2] * m;
              if (edge < 0.055) {
                r = 70;
                gg = 80;
                b = 48;
              }
            }
            if (rd < rw + 0.22) {
              const e = 1 - (rd - rw) / 0.22;
              r += (206 - r) * e * 0.7;
              gg += (170 - gg) * e * 0.7;
              b += (122 - b) * e * 0.7;
            }
            const rod = roadDist(x, y);
            if (rod < 0.17) {
              r = 216;
              gg = 180;
              b = 136;
            }
            const sun = 0.86 + hill * 1.5 + (n3 - 0.5) * 0.12;
            r *= sun;
            gg *= sun;
            b *= sun;
          }
          for (const [ax, ay] of FIRES) {
            const e = 1 - Math.hypot(x - ax, y - ay) / (2.1 + n2);
            if (e > 0) {
              const m = Math.min(0.82, e * 1.6);
              r += (52 - r) * m;
              gg += (32 - gg) * m;
              b += (36 - b) * m;
            }
          }
          const o = (j * gw + i) * 4;
          r *= 0.98;
          gg *= 0.82;
          b *= 0.94;
          D[o] = r + (HAZE[0] - r) * f;
          D[o + 1] = gg + (HAZE[1] - gg) * f;
          D[o + 2] = b + (HAZE[2] - b) * f;
          D[o + 3] = 255;
        }
      }
      g.putImageData(im, 0, 0);
      G.imageSmoothingQuality = "high";
      G.drawImage(c, 0, 0, W, H);
    }
    // ---- solid shapes ----
    // a piece of land with height, drawn as small facets from the back to the front
    const land = (x0, x1, y0, y1, nx, ny, hgt, colour) => {
      const dx = (x1 - x0) / nx,
        dy = (y1 - y0) / ny,
        z = [];
      for (let j = 0; j <= ny; j++) {
        z.push([]);
        for (let i = 0; i <= nx; i++) z[j].push(hgt(x0 + i * dx, y0 + j * dy));
      }
      for (let j = ny - 1; j >= 0; j--)
        for (let i = 0; i < nx; i++) {
          const a = z[j][i],
            b = z[j][i + 1],
            c = z[j + 1][i + 1],
            e = z[j + 1][i];
          if (a < 0.02 && b < 0.02 && c < 0.02 && e < 0.02) continue;
          const x = x0 + i * dx,
            y = y0 + j * dy;
          for (const T of [
            [[x, y, a], [x + dx, y, b], [x + dx, y + dy, c], (b - a) / dx, (c - b) / dy],
            [[x, y, a], [x + dx, y + dy, c], [x, y + dy, e], (c - e) / dx, (e - a) / dy],
          ]) {
            const l = Math.hypot(T[3], T[4], 1),
              k = (-T[3] * LX - T[4] * LY + LZ) / l,
              pts = [P(...T[0]), P(...T[1]), P(...T[2])],
              mz = (T[0][2] + T[1][2] + T[2][2]) / 3;
            fill(pts, lit(colour(mz, 1 / l, T[0][0], T[0][1]), k * 1.15, pts[0][2]));
          }
        }
    };
    // upright walls around a footprint (counter-clockwise), with a flat top
    const prism = (pts, z0, h, col, top) => {
      const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length,
        my = pts.reduce((a, p) => a + p[1], 0) / pts.length;
      pts.forEach((p, i) => {
        const n = pts[(i + 1) % pts.length];
        let nx = n[1] - p[1],
          ny = p[0] - n[0];
        const l = Math.hypot(nx, ny) || 1;
        nx /= l;
        ny /= l;
        if ((p[0] - mx) * nx + (p[1] - my) * ny < 0) {
          nx = -nx;
          ny = -ny;
        }
        if ((p[0] - CX) * nx + (p[1] - Y0) * ny >= 0) return; // faces away from the bird
        const a = P(p[0], p[1], z0),
          b = P(n[0], n[1], z0);
        fill(
          [a, b, P(n[0], n[1], z0 + h), P(p[0], p[1], z0 + h)],
          lit(col, (nx * LX + ny * LY) * 0.95 + 0.12, a[2]),
        );
      });
      if (top) {
        const t = pts.map((p) => P(p[0], p[1], z0 + h));
        fill(t, lit(top, LZ + 0.12, t[0][2]));
      }
    };
    const ring = (x, y, r, n, a0 = 0) =>
      Array.from({ length: n }, (_, i) => [
        x + Math.cos(a0 + (i / n) * Math.PI * 2) * r,
        y + Math.sin(a0 + (i / n) * Math.PI * 2) * r,
      ]);
    const spire = (x, y, r, z, h, col) => {
      const R = ring(x, y, r, 14),
        t = P(x, y, z + h);
      R.map((p, i) => [p, R[(i + 1) % 14]])
        .sort((a, b) => b[0][1] + b[1][1] - a[0][1] - a[1][1])
        .forEach(([p, n]) => {
          const nx = (p[0] + n[0]) / 2 - x,
            ny = (p[1] + n[1]) / 2 - y,
            l = Math.hypot(nx, ny, (r * r) / h);
          fill(
            [P(p[0], p[1], z), P(n[0], n[1], z), t],
            lit(col, (nx * LX + ny * LY + ((r * r) / h) * LZ) / l + 0.1, t[2]),
          );
        });
    };
    const shadow = (pts, h) => {
      // the footprint and its copy where the shadow of the top falls
      const s = pts.map((p) => [p[0] + h * 1.05, p[1] + h * 0.42]),
        all = [...pts, ...s].map((p) => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const half = (a) => {
        const o = [];
        for (const p of a) {
          while (
            o.length > 1 &&
            (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) -
              (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <=
              0
          )
            o.pop();
          o.push(p);
        }
        o.pop();
        return o;
      };
      const hull = [...half(all), ...half([...all].reverse())].map((p) => P(p[0], p[1], 0));
      G.fillStyle = "rgba(38,12,48,.36)";
      G.beginPath();
      hull.forEach((p, i) => (i ? G.lineTo(p[0], p[1]) : G.moveTo(p[0], p[1])));
      G.fill();
    };
    const STONE = [226, 206, 186],
      SLATE = [96, 84, 142],
      TILE = [198, 84, 58],
      GOLD = [255, 206, 104];
    const rect = (x, y, w, d, a) =>
      [
        [-w / 2, -d / 2],
        [w / 2, -d / 2],
        [w / 2, d / 2],
        [-w / 2, d / 2],
      ].map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]);
    const window3 = (x, y, z, s) => {
      const p = P(x, y, z),
        u = (F / p[2]) * s;
      G.fillStyle = "#ffdc7a";
      G.fillRect(p[0] - u * 0.35, p[1] - u, u * 0.7, u * 1.3);
    };
    const house = (x, y, w, d, h, a, z, roof, light) => {
      const b = rect(x, y, w, d, a),
        z1 = z + h,
        rh = d * 0.62,
        r0 = [(b[0][0] + b[3][0]) / 2, (b[0][1] + b[3][1]) / 2],
        r1 = [(b[1][0] + b[2][0]) / 2, (b[1][1] + b[2][1]) / 2];
      prism(b, z, h, [232, 206, 170]);
      const side = (p, n) => {
        let nx = (p[0] + n[0]) / 2 - x,
          ny = (p[1] + n[1]) / 2 - y;
        const l = Math.hypot(nx, ny) || 1;
        nx = (nx / l) * 0.78;
        ny = (ny / l) * 0.78;
        return [nx, ny, nx * LX + ny * LY + 0.62 * LZ];
      };
      // gable ends, then the two slopes, the far one first
      for (const [p, n, t] of [
        [b[3], b[0], r0],
        [b[1], b[2], r1],
      ]) {
        const [nx, ny, k] = side(p, n);
        if ((p[0] - CX) * nx + (p[1] - Y0) * ny < 0)
          fill(
            [P(p[0], p[1], z1), P(n[0], n[1], z1), P(t[0], t[1], z1 + rh)],
            lit([232, 206, 170], k - 0.3, P(...t)[2]),
          );
      }
      [
        [b[0], b[1], r1, r0],
        [b[2], b[3], r0, r1],
      ]
        .sort((p, n) => n[0][1] + n[1][1] - p[0][1] - p[1][1])
        .forEach(([p, n, s, t]) => {
          const m = P(p[0], p[1], z1 - 0.03);
          fill(
            [m, P(n[0], n[1], z1 - 0.03), P(s[0], s[1], z1 + rh), P(t[0], t[1], z1 + rh)],
            lit(roof, side(p, n)[2] + 0.12, m[2]),
          );
        });
      if (light) window3(x, y - d * 0.5, z + h * 0.5, 0.075);
    };
    const tower = (x, y, r, z, h, roof, rh) => {
      prism(ring(x, y, r, 14), z, h, STONE);
      prism(ring(x, y, r * 1.2, 14), z + h, r * 0.42, STONE, [170, 140, 140]);
      if (roof) spire(x, y, r * 1.16, z + h + r * 0.42, rh, roof);
      else
        for (const p of ring(x, y, r * 1.08, 8))
          prism(rect(p[0], p[1], r * 0.3, r * 0.3, 0), z + h + r * 0.42, r * 0.3, STONE, STONE);
    };
    const wall = (a, b, z, h, t) => {
      const an = Math.atan2(b[1] - a[1], b[0] - a[0]),
        L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      prism(rect((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L, t, an), z, h, STONE, [196, 168, 156]);
      const n = Math.round(L / 0.2);
      for (let i = 0; i < n; i += 1) {
        const f = (i + 0.5) / n,
          s = P(
            a[0] + (b[0] - a[0]) * f + Math.sin(an) * t * 0.4,
            a[1] + (b[1] - a[1]) * f - Math.cos(an) * t * 0.4,
            z + h,
          ),
          u = F / s[2];
        G.fillStyle = lit(STONE, 0.55, s[2]);
        G.fillRect(s[0] - 0.05 * u, s[1] - 0.075 * u, 0.1 * u, 0.09 * u);
      }
    };
    // ---- mountains of Olympus at the back ----
    const peaks = [
      [12.6, 27.6, 5.6, 6],
      [17.6, 28, 4.4, 5],
      [8.2, 29, 3.2, 4.2],
      [22.5, 27, 4, 5],
      [28, 28, 4.6, 6],
      [1, 31, 2.8, 5],
      [-5, 31, 3.4, 5.4],
      [-11, 29, 3.6, 5],
      [-16.5, 28, 4.6, 5.6],
      [-23, 27.6, 4.6, 6],
      [-30, 28, 5, 6],
      [34, 28, 5, 6],
    ];
    const mountain = (x, y) => {
      let h = 0;
      for (const [a, b, t, r] of peaks) {
        const e = 1 - Math.hypot(x - a, (y - b) * 1.15) / r;
        if (e > 0) h = Math.max(h, t * Math.pow(e, 1.25));
      }
      return h < 0.05
        ? 0
        : h * 0.66 * (0.72 + 0.5 * noise(x * 0.9, y * 0.9)) +
            (noise(x * 2.4, y * 2.4) - 0.5) * Math.min(0.9, h);
    };
    land(-34, 38, 21, 34, 170, 34, mountain, (z, up, x, y) =>
      z > 1.35 + noise(x * 1.7, y) * 0.8 && up > 0.3
        ? [255, 244, 250]
        : z > 0.5
          ? [150, 118, 146]
          : [112, 112, 84],
    );
    // the temple of the gods on the highest peak
    {
      const z = mountain(12.6, 26.6) + 0.1;
      prism(rect(12.6, 26.6, 2, 1, 0), z, 0.14, [255, 246, 226], [255, 246, 226]);
      for (let i = 0; i < 6; i++)
        prism(rect(11.8 + i * 0.32, 26.2, 0.12, 0.12, 0), z + 0.14, 0.6, [255, 246, 226]);
      house(12.6, 26.6, 2, 1, 0.02, 0, z + 0.74, [255, 226, 160]);
    }
    // ---- everything that stands on the land, sorted from far to near ----
    const things = [],
      put = (y, fn) => things.push([y, fn]);
    const hillH = (x, y) => {
      const d = Math.hypot(x - KX, (y - KY) * 1.08);
      return d > 3.7
        ? 0
        : 1.45 * Math.min(1, Math.pow((3.7 - d) / 1.15, 0.8)) +
            (d > 2.75 ? (noise(x * 3, y * 3) - 0.5) * 0.3 * Math.min(1, 3.7 - d) : 0);
    };
    // trees: a few painted sprites, reused
    const sprites = Array.from({ length: 8 }, (_, i) => {
      const c = canvas(48, 56),
        g = c.getContext("2d"),
        pine = i > 4,
        base = [
          [86, 104, 54],
          [104, 116, 52],
          [150, 106, 50],
          [74, 96, 58],
          [172, 92, 52],
          [54, 84, 62],
          [62, 92, 60],
          [48, 76, 64],
        ][i];
      const col = (k) =>
        `rgb(${(base[0] * k * 1.08) | 0},${(base[1] * k * 0.92) | 0},${(base[2] * (0.62 + k * 0.38)) | 0})`;
      if (pine)
        for (let l = 0; l < 4; l++) {
          const y = 50 - l * 11,
            w = 17 - l * 3.6;
          g.fillStyle = col(0.62);
          g.beginPath();
          g.moveTo(24 - w, y);
          g.lineTo(24, y - 21);
          g.lineTo(24 + w, y);
          g.fill();
          g.fillStyle = col(1.35);
          g.beginPath();
          g.moveTo(24 - w, y);
          g.lineTo(24, y - 21);
          g.lineTo(24 - w * 0.1, y - 2);
          g.fill();
        }
      else {
        for (let k = 0; k < 26; k++) {
          const a = rnd() * 6.3,
            d = Math.sqrt(rnd()) * 14,
            x = 24 + Math.cos(a) * d,
            y = 30 + Math.sin(a) * d;
          g.fillStyle = col(1.02 - (x - 24) * 0.026 - (y - 30) * 0.024 + (k / 26) * 0.12);
          g.beginPath();
          g.arc(x, y, 7, 0, 6.3);
          g.fill();
        }
      }
      return c;
    });
    const tree = (x, y, s, i, z = 0) => {
      const p = P(x, y, z),
        u = (F / p[2]) * s;
      if (p[0] < -u || p[0] > W + u || p[1] < -u || p[1] > H + u * 2) return;
      G.fillStyle = "rgba(34,12,44,.4)";
      G.beginPath();
      G.ellipse(p[0] + u * 0.42, p[1] - u * 0.1, u * 0.62, u * 0.24, -0.2, 0, 6.3);
      G.fill();
      G.globalAlpha = 1 - Math.min(0.55, Math.max(0, (p[2] - 25) / 40));
      G.drawImage(sprites[i], p[0] - u * 0.5, p[1] - u, u, u * 1.16);
      G.globalAlpha = 1;
    };
    for (let y = 0; y < 23; y += 0.42)
      for (let x = -30; x < 30; x += 0.46) {
        const tx = x + rr(-0.2, 0.2),
          ty = y + rr(-0.2, 0.2),
          k = rnd(),
          s = rr(0.5, 0.82),
          half = (W / 2 / F) * ((ty - Y0) * CY + UP * SY) * 1.06;
        if (Math.abs(tx - CX) > half) continue;
        const w = wood(tx, ty),
          near = FIRES.some(([a, b]) => Math.hypot(tx - a, ty - b) < 2);
        if (near || roadDist(tx, ty) < 0.4) continue;
        if (w > 0.6 || (w > 0.52 && k < 0.4) || (w > 0 && !isField(tx, ty) && k < 0.035))
          put(ty, () => tree(tx, ty, s, ty > 18 || k > 0.7 ? 5 + (((k * 97) % 3) | 0) : ((k * 131) % 5) | 0));
      }
    // the city inside its ring wall
    const gate = -Math.PI / 2 + 0.12,
      N = 14,
      cw = ring(KX, KY, 5.7, N, gate + Math.PI / N);
    shadow(ring(KX, KY, 5.75, 20), 0.5);
    cw.forEach((p, i) => {
      const n = cw[(i + 1) % N];
      const isGate = i === N - 1;
      put((p[1] + n[1]) / 2, () => {
        wall(p, n, 0, 0.42, 0.16);
        if (isGate) {
          const gx = (p[0] + n[0]) / 2,
            gy = (p[1] + n[1]) / 2;
          prism(rect(gx, gy, 0.9, 0.4, 0.1), 0, 0.72, STONE, [190, 160, 150]);
          const a = P(gx, gy - 0.22, 0),
            u = F / a[2];
          G.fillStyle = "#2c1220";
          G.beginPath();
          G.arc(a[0], a[1] - 0.24 * u, 0.15 * u, Math.PI, 0);
          G.lineTo(a[0] + 0.15 * u, a[1]);
          G.lineTo(a[0] - 0.15 * u, a[1]);
          G.fill();
        }
      });
      put(p[1] - 0.05, () => tower(p[0], p[1], 0.24, 0, 0.62, i % 2 ? SLATE : null, 0.55));
    });
    for (let r = 4.05; r < 5.4; r += 0.48) {
      const n = Math.floor((r * 6.28) / 0.66);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + r * 3,
          hx = KX + Math.cos(a) * r,
          hy = KY + Math.sin(a) * r,
          k = rnd(),
          w = rr(0.36, 0.52),
          h = rr(0.2, 0.36);
        if (Math.abs(((a - gate + 9.4248) % 6.2832) - 3.1416) < 0.1 || k < 0.05) continue;
        const roof = k < 0.62 ? TILE : k < 0.82 ? [170, 104, 70] : SLATE;
        put(hy, () => {
          shadow(rect(hx, hy, w, 0.3, a + 1.57), h + 0.12);
          house(hx, hy, w, 0.32, h, a + 1.57, 0, roof, k > 0.35);
        });
      }
    }
    // the castle on its rock
    const flags = [];
    put(KY, () => {
      shadow(ring(KX, KY, 3.2, 18), 1.6);
      land(KX - 3.8, KX + 3.8, KY - 3.6, KY + 3.6, 46, 44, hillH, (z, up, x, y) =>
        up > 0.8 || noise(x * 1.1 + 8, y * 1.1) > 0.56 ? [128, 134, 72] : [168, 140, 126],
      );
      const z = 1.42,
        T = [],
        add = (y, f) => T.push([y, f]),
        in6 = ring(KX, KY, 2.45, 8, gate + Math.PI / 8);
      in6.forEach((p, i) => {
        const n = in6[(i + 1) % 8];
        add((p[1] + n[1]) / 2, () => wall(p, n, z, 0.62, 0.2));
        add(p[1] - 0.06, () => tower(p[0], p[1], 0.33, z, 1.02, SLATE, 0.95));
        if (i % 2) flags.push([p[0], p[1], z + 1.02 + 0.14 + 0.95, i % 4 === 1]);
      });
      // the gatehouse
      const gx = (in6[7][0] + in6[0][0]) / 2,
        gy = (in6[7][1] + in6[0][1]) / 2;
      add(gy - 0.05, () => {
        prism(rect(gx, gy, 1, 0.5, 0.1), z, 0.95, STONE, [196, 168, 156]);
        const a = P(gx, gy - 0.27, z),
          u = F / a[2];
        G.fillStyle = "#2a1020";
        G.beginPath();
        G.arc(a[0], a[1] - 0.34 * u, 0.2 * u, Math.PI, 0);
        G.lineTo(a[0] + 0.2 * u, a[1]);
        G.lineTo(a[0] - 0.2 * u, a[1]);
        G.fill();
      });
      add(gy - 0.12, () => {
        tower(gx - 0.56, gy - 0.05, 0.23, z, 1.15, SLATE, 0.7);
        tower(gx + 0.56, gy - 0.05, 0.23, z, 1.15, SLATE, 0.7);
      });
      // the great hall, the chapel and the keep with its high towers
      add(KY + 1, () => tower(KX - 0.95, KY + 1, 0.36, z, 2.5, SLATE, 1.25));
      add(KY + 1.01, () => tower(KX + 1, KY + 1, 0.34, z, 2.1, SLATE, 1.1));
      add(KY + 0.45, () => {
        prism(rect(KX, KY + 0.5, 1.9, 1.15, 0), z, 1.75, STONE, [196, 168, 156]);
        for (let i = 0; i < 5; i++)
          for (let k = 0; k < 2; k++) window3(KX - 0.68 + i * 0.34, KY - 0.08, z + 0.62 + k * 0.6, 0.12);
        for (let i = 0; i < 9; i++)
          prism(rect(KX - 0.88 + i * 0.22, KY - 0.03, 0.12, 0.1, 0), z + 1.75, 0.13, STONE, STONE);
      });
      add(KY + 0.4, () => tower(KX + 0.05, KY + 0.55, 0.42, z + 1.7, 1.5, SLATE, 1.5));
      add(KY - 0.45, () => {
        house(KX - 1.05, KY - 0.45, 1.25, 0.72, 0.72, 0.12, z, TILE, false);
        for (let i = 0; i < 3; i++) window3(KX - 1.4 + i * 0.34, KY - 0.83, z + 0.4, 0.12);
      });
      add(KY - 0.4, () => {
        house(KX + 1.1, KY - 0.4, 0.95, 0.6, 0.6, -0.2, z, TILE, true);
        tower(KX + 0.72, KY - 0.58, 0.17, z, 1.15, [214, 150, 60], 0.6);
      });
      T.sort((a, b) => b[0] - a[0]).forEach((t) => t[1]());
      flags.push([KX + 0.05, KY + 0.55, z + 1.7 + 1.5 + 0.18 + 1.5, false, 1.5]);
      flags.push([KX - 0.95, KY + 1, z + 2.5 + 0.15 + 1.25, true, 1.2]);
    });
    // villages, a windmill, boats, the stone bridge
    for (const [vx, vy, n] of [
      [8, 11.6, 13],
      [11.6, 15.6, 12],
      [-13.6, 15.4, 11],
      [6.2, 5.2, 9],
      [-15, 8, 9],
      [4.4, 18.4, 10],
    ]) {
      for (let i = 0; i < n; i++) {
        const a = i * 2.4,
          r = 0.42 * Math.sqrt(i + 0.6) + 0.2,
          x = vx + Math.cos(a) * r * 1.35,
          y = vy + Math.sin(a) * r,
          t = rr(-0.4, 0.4),
          k = rnd();
        if (roadDist(x, y) < 0.3 || Math.abs(x - river(y)) < 0.9) continue;
        put(y, () => {
          shadow(rect(x, y, 0.46, 0.32, t), 0.36);
          house(x, y, 0.48, 0.34, 0.24, t, 0, k < 0.7 ? [186, 112, 66] : TILE, k > 0.4);
        });
      }
      put(vy + 0.2, () => {
        shadow(rect(vx + 0.1, vy + 0.2, 0.3, 0.3, 0), 1);
        house(vx + 0.42, vy + 0.2, 0.7, 0.36, 0.36, 0, 0, SLATE, true);
        prism(rect(vx, vy + 0.2, 0.26, 0.26, 0), 0, 0.72, STONE);
        spire(vx, vy + 0.2, 0.2, 0.72, 0.5, SLATE);
      });
    }
    const mills = [
      [9.8, 8.3],
      [-11.6, 6.4],
      [5.9, 14.6],
    ];
    for (const [x, y] of mills)
      put(y, () => {
        shadow(ring(x, y, 0.2, 10), 1.1);
        prism(ring(x, y, 0.23, 12), 0, 0.8, [240, 220, 196]);
        spire(x, y, 0.27, 0.8, 0.34, [150, 78, 58]);
      });
    for (const [y, o] of [
      [6.6, 0.1],
      [13, -0.12],
      [16.2, 0.05],
    ])
      put(y, () => {
        const x = river(y) + o,
          p = P(x, y, 0),
          u = F / p[2];
        G.fillStyle = "#4a2430";
        G.beginPath();
        G.ellipse(p[0], p[1], 0.2 * u, 0.06 * u, -0.2, 0, 6.3);
        G.fill();
        fill([P(x, y, 0.02), P(x, y, 0.55), P(x + 0.26, y, 0.12)], "#fff0dc");
      });
    put(BY, () => {
      const L = rivW(BY) + 0.42;
      prism(rect(BX, BY, L * 2, 0.36, 0), 0.02, 0.24, STONE, [222, 188, 152]);
      for (let i = -1; i <= 1; i++) {
        const a = P(BX + i * 0.42, BY - 0.19, 0.02),
          u = F / a[2];
        G.fillStyle = "#5a2c40";
        G.beginPath();
        G.arc(a[0], a[1], 0.14 * u, Math.PI, 0);
        G.fill();
      }
    });
    // what the war has left: burnt houses and black posts
    for (const [x, y] of FIRES)
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          r = 0.4 * Math.sqrt(i + 0.5),
          hx = x + Math.cos(a) * r * 1.4,
          hy = y + Math.sin(a) * r;
        put(hy, () => prism(rect(hx, hy, 0.4, 0.3, a), 0, 0.1 + (i % 3) * 0.1, [84, 56, 58], [40, 22, 26]));
      }
    things.sort((a, b) => b[0] - a[0]).forEach((t) => t[1]());
    // ---- dusk over everything: gold from the left, violet at the right and below ----
    G.globalCompositeOperation = "soft-light";
    let g = G.createLinearGradient(0, H * 0.1, W, H * 0.9);
    g.addColorStop(0, "rgba(255,196,96,.75)");
    g.addColorStop(0.45, "rgba(255,120,90,.25)");
    g.addColorStop(1, "rgba(60,16,110,.8)");
    G.fillStyle = g;
    G.fillRect(0, 0, W, H);
    G.globalCompositeOperation = "source-over";
    g = G.createLinearGradient(0, 0, 0, H * 0.3);
    g.addColorStop(0, "rgba(255,176,120,.28)");
    g.addColorStop(1, "rgba(255,150,120,0)");
    G.fillStyle = g;
    G.fillRect(0, 0, W, H * 0.3);
    // places the moving parts need
    const at = (x, y, z = 0) => {
      const p = P(x, y, z);
      return { x: p[0], y: p[1], u: F / p[2] };
    };
    const glints = [];
    for (let i = 0; i < 46; i++) {
      const y = 1 + Math.pow(i / 46, 1.3) * 20,
        p = at(river(y) + (hash(i, 3) - 0.5) * rivW(y) * 1.3, y);
      if (p.x > 0 && p.x < W && p.y > 0 && p.y < H) glints.push({ ...p, o: hash(i, 9) * 6.3 });
    }
    return {
      W,
      H,
      pic: out,
      front: paintLedge(W, H),
      flags: flags.map(([x, y, z, c, s = 1]) => ({ ...at(x, y, z), c, s })),
      mills: mills.map(([x, y]) => at(x, y - 0.25, 0.82)),
      fires: FIRES.map(([x, y]) => at(x, y, 0.1)),
      castle: at(KX, KY, 3),
      glints,
    };
  }
  // The near layer of The Pact: a ledge high above the land, where the fallen angel looks at the kingdom he wants
  function paintLedge(W, H) {
    const q = Math.min(window.devicePixelRatio || 1, 1.25),
      out = canvas(W * q, H * q),
      G = out.getContext("2d"),
      rnd = seeded(77),
      rr = (a, b) => a + rnd() * (b - a),
      S = Math.min(W, H),
      wide = W / H > 1.15;
    G.scale(q, q);
    const shape = (list) => {
      for (const [c, d, w] of list) {
        const p = new Path2D(d);
        G.lineWidth = w || 0;
        G.lineCap = G.lineJoin = "round";
        G[w ? "strokeStyle" : "fillStyle"] = c;
        w ? G.stroke(p) : G.fill(p);
      }
    };
    const poly = (pts, c) => {
      G.fillStyle = c;
      G.beginPath();
      pts.forEach((p) => G.lineTo(p[0], p[1]));
      G.fill();
    };
    // rock in broken facets: lit from the left like the land below
    const rock = (x0, x1, top) => {
      const n = 9,
        P = [];
      for (let j = 0; j <= 4; j++) {
        P.push([]);
        for (let i = 0; i <= n; i++) {
          const u = i / n,
            t = top(u);
          P[j].push([x0 + (u + (j ? rr(-0.04, 0.04) : 0)) * (x1 - x0), t + ((H * 1.02 - t) * j) / 4 + (j && j < 4 ? rr(-0.012, 0.012) * H : 0)]);
        }
      }
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < n; i++) {
          const a = P[j][i],
            b = P[j][i + 1],
            c = P[j + 1][i + 1],
            d = P[j + 1][i],
            k = rr(0, 1);
          for (const [t, m] of [[[a, b, d], k], [[b, c, d], k * 0.55]]) {
            const f = (0.35 + m * 0.65) * (1 - j * 0.17);
            const col = `rgb(${(40 + 96 * f) | 0},${(20 + 48 * f) | 0},${(46 + 46 * f) | 0})`;
            poly(t, col);
            G.strokeStyle = col;
            G.lineWidth = 1;
            G.stroke();
          }
        }
      // evening light on the edge
      G.strokeStyle = "#ffb27a";
      G.lineWidth = Math.max(1.5, S * 0.003);
      G.beginPath();
      P[0].forEach((p) => G.lineTo(p[0], p[1]));
      G.stroke();
    };
    const pine = (x, y, h) => {
      for (let l = 0; l < 6; l++) {
        const b = y - (l * h) / 7.4,
          w = h * (0.24 - l * 0.033);
        poly([[x - w, b], [x, b - h * 0.27], [x + w, b]], "#1d1a30");
        poly([[x - w, b], [x, b - h * 0.27], [x - w * 0.2, b - h * 0.02]], "#5a3448");
      }
    };
    const L = wide ? 0.27 : 0.3,
      left = (u) => H * (0.86 + 0.16 * u * u + 0.012 * Math.sin(u * 19)),
      R0 = wide ? 0.7 : 0.5,
      right = (u) => H * (1 - 0.17 * Math.min(1, Math.pow(u * 1.6, 0.8)) + 0.01 * Math.sin(u * 23));
    for (const [u, h] of [[0.02, 0.36], [0.1, 0.27], [0.17, 0.3], [0.24, 0.17]]) if (u < L) pine(u * W, left(u / L) + H * 0.05, h * S);
    rock(-W * 0.02, W * L, left);
    for (const [u, h] of [[0.03, 0.2], [0.13, 0.13]]) pine(u * W, H * 1.03, h * S);
    for (const [u, h] of [[0.985, 0.4], [0.94, 0.25]]) pine(u * W, right((u - R0) / (1.02 - R0)) + H * 0.02, h * S);
    rock(W * R0, W * 1.02, right);
    // Reficul from behind: silver hair, a broken halo, wings burnt from white to black
    {
      const fx = W * (wide ? 0.855 : 0.76),
        k = (S * (wide ? 0.38 : 0.34)) / 560;
      G.save();
      G.translate(fx, right((fx / W - R0) / (1.02 - R0)) + S * 0.022);
      G.scale(k, k);
      const feather = (x, y, a, l, w, c) => {
        G.save();
        G.translate(x, y);
        G.rotate(a);
        shape([
          [c[0], `M0 0C${-w} ${l * 0.3} ${-w} ${l * 0.75} 0 ${l}C${w * 0.8} ${l * 0.75} ${w} ${l * 0.3} 0 0z`],
          [c[1], `M0 0C${-w} ${l * 0.3} ${-w} ${l * 0.75} 0 ${l}z`],
          ["#120a18", `M0 0V${l * 0.9}`, 2],
        ]);
        G.restore();
      };
      const burnt = [["#1c1222", "#33202f"], ["#2c1c30", "#55303c"], ["#5c4658", "#96707a"], ["#b8a6b6", "#efdcd8"]];
      for (const d of [-1, 1]) {
        G.save();
        G.scale(d, 1);
        // long feathers first, then the two shorter rows that cover them
        for (const [n, l0, l1, w, at, tone] of [[8, 330, 210, 21, 0, 0], [7, 210, 140, 20, 8, 1], [6, 120, 80, 17, 14, 2]])
          for (let i = 0; i < n; i++) {
            const t = i / (n - 1);
            if (d > 0 && tone === 0 && (i === 2 || i === 5)) continue; // feathers he has lost
            feather(150 - t * 126, -452 + t * 62 + at, -0.42 + t * 0.4, l0 + (l1 - l0) * t, w, burnt[Math.min(3, tone + (t > 0.55 ? 1 : 0))]);
          }
        shape([["#8a7080", "M14-396C40-440 92-486 152-480 176-476 172-446 148-442 98-440 56-404 24-366z"], ["#f3dfd6", "M14-396C40-440 92-486 152-480 100-474 54-430 24-384z"]]);
        G.restore();
      }
      shape([
        ["#1b1022", "M-46-392C-60-280-78-130-104 0-70-10-52 8-26-4-8 10 14-6 34 4 58-10 78 8 104-2 78-130 60-280 46-392z"],
        ["#3a2036", "M-46-392C-60-280-78-130-104 0-88-6-76-4-62 0-46-130-34-260-26-392z"],
        ["#ff9a5a", "M-46-392C-60-280-78-130-104 0", 4],
        ["#0f0814", "M-10-360Q-20-180-24-10M20-360Q34-180 50-6", 3],
        ["#b9aac6", "M-40-452C-44-520 44-520 42-452 48-400 56-352 44-300 34-318 26-300 16-282 6-304-6-290-14-276-24-300-32-292-42-304-56-352-46-400-40-452z"],
        ["#f4ecf6", "M-40-452C-44-506 0-514 8-502-16-480-16-400-24-300-32-292-42-304-56-352-46-400-40-452z"],
        ["#7d6d92", "M12-480Q26-400 20-300M-4-470Q-2-380-2-300", 3],
        ["#5a3208", "M-50-540C-40-560 46-560 54-534 50-518 20-512 4-512M-20-516C-36-518-50-526-50-534", 11],
        ["#ffcf5a", "M-50-540C-40-560 46-560 54-534 50-518 20-512 4-512M-20-516C-36-518-50-526-50-534", 6],
      ]);
      G.restore();
    }
    return out;
  }
  BG.add("story", (K) => {
    const { X, R, PI2, glow, star4 } = K;
    const get = painted(paintKingdom);
    let smoke, cloudS;
    const makeCloud = () => {
      const c = canvas(520, 230),
        g = c.getContext("2d"),
        w = puff("255,226,214"),
        v = puff("172,112,150");
      for (const [s, dy, n] of [
        [v, 16, 26],
        [w, 0, 34],
      ])
        for (let i = 0; i < n; i++) {
          const a = R(0, PI2),
            d = Math.sqrt(Math.random()),
            r = R(44, 84) * (1.1 - d * 0.55);
          g.globalAlpha = 0.72;
          g.drawImage(s, 260 + Math.cos(a) * d * 180 - r, 108 + dy + Math.sin(a) * d * 52 - r, r * 2, r * 2);
        }
      return c;
    };
    const bird = (x, y, v) => ({ x, y, v, a: R(-0.5, 0.2), o: R(0, PI2), s: R(4, 8) });
    return {
      fps: 30,
      init() {
        smoke = smoke || puff("52,30,48");
        cloudS = cloudS || [makeCloud(), makeCloud()];
        return {
          clouds: Array.from({ length: 5 }, (_, i) => ({
            x: R(-0.2, 1.1),
            y: [0.12, 0.9, 0.35, 0.66, 0.02][i] + R(-0.05, 0.05),
            s: R(0.75, 1.35),
            v: R(0.004, 0.009),
            k: i % 2,
          })),
          birds: Array.from({ length: 7 }, (_, i) =>
            bird(R(0, 0.4) * K.W, K.H * (0.3 + i * 0.03), R(16, 24)),
          ),
          flock: [],
          dawn: 0,
        };
      },
      burst(s) {
        // a flock leaves the castle and gold light runs over the land
        const M = get();
        if (!M) return;
        const c = M.castle;
        s.dawn = 1;
        for (let i = 0; i < 34; i++)
          s.flock.push({ ...bird(c.x + R(-40, 40), c.y + R(-20, 30), R(90, 190)), a: R(-1.5, 0.4) });
      },
      draw(s, dt) {
        const W = K.W,
          H = K.H,
          T = K.T,
          M = get();
        X.clearRect(0, 0, W, H);
        if (!M) return;
        const fx = W / M.W,
          fy = H / M.H,
          show = M.born === undefined ? 1 : Math.min(1, 0.1 + (T - M.born) * 2.5);
        X.globalAlpha = show;
        X.drawImage(M.pic, 0, 0, W, H);
        X.globalAlpha = 1;
        if (show < 1) return;
        X.save();
        X.scale(fx, fy);
        // light on the river
        X.fillStyle = "#fff2c8";
        for (const g of M.glints) {
          const a = Math.sin(T * 1.1 + g.o);
          if (a > 0.2) star4(g.x + Math.sin(T * 0.3 + g.o) * 3, g.y, g.u * 0.13, (a - 0.2) * 0.9);
        }
        // flags on the towers
        for (const f of M.flags) {
          const u = f.u * f.s,
            w = Math.sin(T * 4 + f.x) * 0.05 * u,
            w2 = Math.sin(T * 4 + f.x + 1.4) * 0.05 * u;
          X.strokeStyle = "#3a1c28";
          X.lineWidth = Math.max(1, u * 0.025);
          X.beginPath();
          X.moveTo(f.x, f.y);
          X.lineTo(f.x, f.y - 0.42 * u);
          X.stroke();
          X.fillStyle = f.c ? "#f0b43c" : "#d4213a";
          X.beginPath();
          X.moveTo(f.x, f.y - 0.42 * u);
          X.quadraticCurveTo(f.x + 0.2 * u, f.y - 0.42 * u + w, f.x + 0.46 * u, f.y - 0.36 * u + w2);
          X.lineTo(f.x + 0.38 * u, f.y - 0.27 * u + w2);
          X.lineTo(f.x + 0.44 * u, f.y - 0.18 * u + w2);
          X.quadraticCurveTo(f.x + 0.2 * u, f.y - 0.2 * u + w, f.x, f.y - 0.18 * u);
          X.fill();
        }
        // windmills
        for (const m of M.mills) {
          X.save();
          X.translate(m.x, m.y);
          X.rotate(T * 0.7 + m.x);
          X.fillStyle = "#fff0dc";
          for (let i = 0; i < 4; i++) {
            X.rotate(Math.PI / 2);
            X.fillRect(0, 0, 0.075 * m.u, 0.44 * m.u);
            X.fillRect(-0.015 * m.u, 0, 0.03 * m.u, 0.46 * m.u);
          }
          X.restore();
        }
        // the fires of the war and their smoke
        M.fires.forEach((f, i) => {
          glow(
            f.x,
            f.y,
            f.u * 1.3,
            "#ff7a2a",
            0.5 + 0.16 * Math.sin(T * 7 + i * 2) + 0.1 * Math.sin(T * 17 + i),
          );
          for (let k = 0; k < 9; k++) {
            const p = (T * 0.055 + k / 9 + i * 0.3) % 1,
              r = f.u * (0.4 + p * 1.9);
            X.globalAlpha = 0.95 * Math.min(1, p * 6) * (1 - p);
            X.drawImage(
              smoke,
              f.x + p * p * f.u * 3.4 + Math.sin(p * 9 + i) * f.u * 0.16 - r,
              f.y - p * f.u * 4.6 - r,
              r * 2,
              r * 2,
            );
          }
          X.globalAlpha = 1;
        });
        X.restore();
        // birds below us
        const fly = (b) => {
          b.x += Math.cos(b.a) * b.v * dt;
          b.y += Math.sin(b.a) * b.v * dt * 0.5;
          const f = Math.sin(T * 7 + b.o) * b.s * 0.5;
          X.moveTo(b.x - b.s, b.y - f);
          X.quadraticCurveTo(b.x - b.s * 0.4, b.y - f * 0.4 - 1, b.x, b.y);
          X.quadraticCurveTo(b.x + b.s * 0.4, b.y - f * 0.4 - 1, b.x + b.s, b.y - f);
        };
        X.strokeStyle = "#fff4e6";
        X.lineWidth = 1.6;
        X.beginPath();
        for (const b of s.birds) {
          b.a = -0.12;
          fly(b);
          if (b.x > W + 30) {
            b.x = -30 - R(0, 80);
            b.y = H * R(0.3, 0.55);
          }
        }
        for (let i = s.flock.length - 1; i >= 0; i--) {
          fly(s.flock[i]);
          if (s.flock[i].x > W + 40 || s.flock[i].x < -40 || s.flock[i].y < -40) s.flock.splice(i, 1);
        }
        X.stroke();
        // clouds between us and the kingdom, each with its shadow on the land
        for (const pass of [0, 1])
          for (const c of s.clouds) {
            if (!pass) {
              c.x += c.v * dt;
              if (c.x > 1.25) c.x = -0.45;
            }
            const w = Math.max(W * 0.34, 260) * c.s,
              h = w * 0.44,
              x = c.x * W,
              y = c.y * H - h / 2;
            if (pass) {
              X.globalAlpha = 0.72;
              X.drawImage(cloudS[c.k], x, y, w, h);
            } else {
              X.globalAlpha = 0.3;
              X.drawImage(smoke, x + w * 0.18, y + h * 1.05, w * 0.8, h * 0.6);
            }
          }
        X.globalAlpha = 1;
        if (s.dawn > 0) {
          s.dawn = Math.max(0, s.dawn - dt * 0.6);
          glow(
            M.castle.x * fx,
            M.castle.y * fy,
            Math.max(W, H) * (1.1 - s.dawn * 0.7),
            "#ffd98a",
            s.dawn * 0.6,
          );
        }
      },
    };
  });

  // ---------- The Forest of Love: a heart-shaped clearing, fireflies, blossoms and lost hearts ----------
  function paintForest(W, H) {
    const q = Math.min(window.devicePixelRatio || 1, 1.25),
      out = canvas(W * q, H * q),
      rnd = seeded(21),
      rr = (a, b) => a + rnd() * (b - a),
      S = Math.min(W, H);
    let G = out.getContext("2d");
    G.scale(q, q);
    let g = G.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0d3440");
    g.addColorStop(0.5, "#2b6f68");
    g.addColorStop(1, "#0a2624");
    G.fillStyle = g;
    G.fillRect(0, 0, W, H);
    const halo = (x, y, r, c, a) => {
      const k = G.createRadialGradient(x, y, 0, x, y, r);
      k.addColorStop(0, `rgba(${c},${a})`);
      k.addColorStop(1, `rgba(${c},0)`);
      G.fillStyle = k;
      G.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const mx = W * 0.5,
      my = H * 0.4;
    halo(mx, my, Math.max(W, H) * 0.62, "255,150,196", 0.6);
    halo(mx, my, S * 0.42, "255,232,214", 0.55);
    // the moon behind the trees
    G.fillStyle = "#fff6e2";
    G.beginPath();
    G.arc(mx, my - S * 0.06, S * 0.08, 0, 6.3);
    G.fill();
    G.fillStyle = "rgba(226,170,190,.35)";
    for (const [x, y, r] of [
      [-0.03, -0.025, 0.018],
      [0.022, 0.012, 0.024],
      [-0.012, 0.034, 0.012],
      [0.034, -0.032, 0.01],
    ]) {
      G.beginPath();
      G.arc(mx + x * S, my - S * 0.06 + y * S, r * S, 0, 6.3);
      G.fill();
    }
    // inside(x, y) is below 1 within a heart that fills most of the window
    const hw = Math.max(W * 0.4, S * 0.44),
      hh = H * 0.47,
      inside = (x, y) => {
        const u = ((x - mx) / hw) * 1.18,
          v = -((y - H * 0.47) / hh) * 1.3 + 0.2,
          a = u * u + v * v - 1,
          k = a * a * a - u * u * v * v * v;
        return k < 0 ? 0 : 1 + Math.min(4, Math.cbrt(k));
      };
    const trunk = (x, base, top, w, lean, col, edge) => {
      const tx = x + lean;
      G.fillStyle = col;
      G.beginPath();
      G.moveTo(x - w * 1.5, base);
      G.quadraticCurveTo(x - w * 0.55, base - w * 1.6, x - w * 0.5, base - (base - top) * 0.4);
      G.quadraticCurveTo(x - w * 0.45, base - (base - top) * 0.7, tx - w * 0.28, top);
      G.lineTo(tx + w * 0.28, top);
      G.quadraticCurveTo(x + w * 0.45, base - (base - top) * 0.7, x + w * 0.5, base - (base - top) * 0.4);
      G.quadraticCurveTo(x + w * 0.55, base - w * 1.6, x + w * 1.5, base);
      G.fill();
      // moonlight along the side that faces the clearing
      const d = x < mx ? 1 : -1;
      G.strokeStyle = edge;
      G.lineWidth = Math.max(1, w * 0.09);
      G.beginPath();
      G.moveTo(x + d * w * 0.8, base - w * 0.7);
      G.quadraticCurveTo(x + d * w * 0.46, base - (base - top) * 0.45, tx + d * w * 0.24, top);
      G.stroke();
    };
    // misty rows of trees, each nearer and darker
    [
      ["#4d8f86", "rgba(255,226,236,.25)", 0.7, 26, 0.012],
      ["#2f6f69", "rgba(255,214,230,.3)", 0.76, 18, 0.019],
      ["#1b4f4c", "rgba(255,200,222,.36)", 0.83, 12, 0.03],
    ].forEach(([col, edge, base, n, w]) => {
      for (let i = 0; i < n; i++) {
        const x = ((i + rr(0.15, 0.85)) / n) * W,
          away = Math.abs(x - mx) / (W / 2);
        if (away < 0.2 + w * 3) continue;
        trunk(
          x,
          H * (base + rr(-0.01, 0.02)),
          H * rr(-0.05, 0.06),
          Math.max(W, H) * w * rr(0.7, 1.2),
          rr(-0.03, 0.03) * W,
          col,
          edge,
        );
      }
      g = G.createLinearGradient(0, H * (base - 0.2), 0, H * (base + 0.05));
      g.addColorStop(0, "rgba(255,190,214,0)");
      g.addColorStop(1, "rgba(255,190,214,.2)");
      G.fillStyle = g;
      G.fillRect(0, H * (base - 0.2), W, H * 0.25);
      G.fillStyle = col;
      G.beginPath();
      G.moveTo(0, H);
      for (let k = 0; k <= 40; k++)
        G.lineTo(
          (k / 40) * W,
          H * (base + 0.02 * Math.sin(k * 0.7 + base * 40) + 0.03 * Math.cos((k / 40) * 6.3)),
        );
      G.lineTo(W, H);
      G.fill();
    });
    // the path of moonlight to the clearing
    g = G.createLinearGradient(0, H * 0.74, 0, H);
    g.addColorStop(0, "rgba(255,226,214,.85)");
    g.addColorStop(1, "rgba(240,139,184,.25)");
    G.fillStyle = g;
    G.beginPath();
    G.moveTo(mx - W * 0.012, H * 0.745);
    G.bezierCurveTo(mx + W * 0.07, H * 0.82, mx - W * 0.17, H * 0.87, mx - W * 0.1, H);
    G.lineTo(mx + W * 0.12, H);
    G.bezierCurveTo(mx - W * 0.03, H * 0.88, mx + W * 0.13, H * 0.82, mx + W * 0.012, H * 0.745);
    G.fill();
    // names and hearts carved into the bark, one for everyone who has loved here
    for (const [u, v] of [[0.187, 0.6], [0.292, 0.56], [0.713, 0.55], [0.8, 0.61]]) {
      const x = u * W,
        y = v * H,
        s = Math.max(W, H) * 0.0095;
      G.strokeStyle = "rgba(255,190,214,.75)";
      G.lineWidth = Math.max(1.2, s * 0.16);
      G.lineCap = "round";
      G.beginPath();
      G.moveTo(x, y + s);
      G.bezierCurveTo(x - s * 1.5, y, x - s * 0.8, y - s, x, y - s * 0.3);
      G.bezierCurveTo(x + s * 0.8, y - s, x + s * 1.5, y, x, y + s);
      G.moveTo(x - s * 0.7, y + s * 1.7);
      G.lineTo(x + s * 0.5, y + s * 1.6);
      G.moveTo(x - s * 0.4, y + s * 2.3);
      G.lineTo(x + s * 0.7, y + s * 2.25);
      G.stroke();
    }
    // the forest floor is dark; ferns, glowing mushrooms and flowers come later, in the near layer
    const shadeFloor = () => {
      G.globalAlpha = 1;
      g = G.createLinearGradient(0, H * 0.84, 0, H);
      g.addColorStop(0, "rgba(6,28,28,0)");
      g.addColorStop(1, "rgba(5,22,22,.62)");
      G.fillStyle = g;
      G.fillRect(0, H * 0.84, W, H * 0.16);
    };
    // leaves and blossoms all around the heart, from the pale far ones to the dark near ones
    const leaf = (x, y, r, a) => {
      G.beginPath();
      G.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
      G.quadraticCurveTo(
        x + Math.sin(a) * r * 0.7,
        y - Math.cos(a) * r * 0.7,
        x + Math.cos(a) * r,
        y + Math.sin(a) * r,
      );
      G.quadraticCurveTo(
        x - Math.sin(a) * r * 0.7,
        y + Math.cos(a) * r * 0.7,
        x - Math.cos(a) * r,
        y - Math.sin(a) * r,
      );
      G.fill();
    };
    const rows = [
      [0.98, ["#c9688f", "#e58fb1", "#8c5f7c"], 0.011],
      [1.12, ["#3d7d6b", "#5a9a76", "#a85480"], 0.013],
      [1.3, ["#1f5a50", "#2f7060", "#7a3c62"], 0.016],
      [1.52, ["#0f3a38", "#174a44", "#3e2f4c"], 0.02],
    ];
    const dens = Math.round(Math.min(5200, (W * H) / 260));
    const near = canvas(W * q, H * q);
    for (const [k, [min, cols, sz]] of rows.entries()) {
      // the nearest leaves, the flowers on the ground and the lanterns are the near layer
      if (k === 2) {
        shadeFloor();
        G = near.getContext("2d");
        G.scale(q, q);
      }
      for (let i = 0; i < dens; i++) {
        const x = rr(-0.02, 1.02) * W,
          y = rr(-0.02, 0.9) * H,
          k = inside(x, y) + rr(-0.05, 0.05);
        // the lower part stays open: there the trunks and the ground show
        if (k < min || (y > H * 0.62 && k < min + (y / H - 0.62) * 5)) continue;
        G.fillStyle = cols[(rnd() * cols.length) | 0];
        G.globalAlpha = rr(0.75, 1);
        leaf(x, y, Math.max(W, H) * sz * rr(0.5, 1), rr(0, 6.3));
      }
      G.globalAlpha = 1;
    }
    // lanterns between the leaves; they burn brighter when a heart finds its way back
    const lamps = [];
    for (const [u, v, s] of W > H
      ? [[0.155, 0.3, 0.03], [0.225, 0.2, 0.022], [0.795, 0.22, 0.024], [0.865, 0.36, 0.031]]
      : [[0.17, 0.2, 0.028], [0.84, 0.25, 0.03]]) {
      const x = u * W,
        y = v * H,
        r = s * S;
      G.strokeStyle = "#2a1c30";
      G.lineWidth = Math.max(1.2, r * 0.08);
      G.beginPath();
      G.moveTo(x, y - H * 0.14);
      G.lineTo(x, y);
      G.stroke();
      halo(x, y + r, r * 4, "255,196,120", 0.5);
      G.fillStyle = "#6b3a3e";
      G.beginPath();
      G.moveTo(x - r * 0.75, y);
      G.lineTo(x, y - r * 0.6);
      G.lineTo(x + r * 0.75, y);
      G.fill();
      g = G.createLinearGradient(0, y, 0, y + r * 1.8);
      g.addColorStop(0, "#ffb45c");
      g.addColorStop(0.5, "#fff2c0");
      g.addColorStop(1, "#ff9a6c");
      G.fillStyle = g;
      G.fillRect(x - r * 0.55, y, r * 1.1, r * 1.8);
      G.fillStyle = "#6b3a3e";
      for (const d of [-0.6, -0.05, 0.5]) G.fillRect(x + d * r, y, r * 0.1, r * 1.8);
      G.fillRect(x - r * 0.7, y + r * 1.75, r * 1.4, r * 0.24);
      lamps.push({ x, y: y + r, r: r * 5, c: "255,190,110" });
    }
    for (let i = 0; i < W / 9; i++) {
      const x = rr(0, W),
        y = H * rr(0.93, 1.03),
        h = S * rr(0.04, 0.11);
      if (Math.abs(x - mx) < W * 0.1) continue;
      G.strokeStyle = rnd() < 0.3 ? "#2c6e5b" : "#0d3431";
      G.lineWidth = 2;
      G.beginPath();
      G.moveTo(x, y);
      G.quadraticCurveTo(x, y - h * 0.7, x + rr(-1, 1) * h * 0.7, y - h);
      G.stroke();
    }
    for (let i = 0; i < 16; i++) {
      const side = i % 2 ? 1 : -1,
        x = mx + side * W * rr(0.13, 0.49),
        y = H * rr(0.86, 0.98),
        s = S * rr(0.012, 0.026),
        pink = i % 3 === 0;
      halo(x, y - s, s * 5, pink ? "255,140,190" : "130,255,214", 0.3);
      G.fillStyle = "#f4ead8";
      G.fillRect(x - s * 0.2, y - s, s * 0.4, s * 1.5);
      G.fillStyle = pink ? "#ff9cc6" : "#8cf5d2";
      G.beginPath();
      G.ellipse(x, y - s, s, s * 0.75, 0, Math.PI, 0);
      G.fill();
      G.fillStyle = "#ffffffcc";
      for (const d of [-0.5, 0.05, 0.5]) {
        G.beginPath();
        G.arc(x + d * s, y - s * (1.25 + 0.2 * (1 - Math.abs(d))), s * 0.12, 0, 6.3);
        G.fill();
      }
      lamps.push({ x, y: y - s, r: s * 6, c: pink ? "255,156,198" : "140,245,210" });
    }
    return { W, H, pic: out, front: near, lamps, moon: { x: mx, y: my } };
  }
  BG.add("forest", (K) => {
    const { X, R, PI2, glow, heart } = K;
    const get = painted(paintForest);
    let fly, mist;
    const petal = (fresh) => ({
      x: R(0, K.W),
      y: fresh ? R(0, K.H) : -12,
      s: R(3.5, 7),
      v: R(12, 28),
      r: R(0, PI2),
      vr: R(-1.4, 1.4),
      o: R(0, PI2),
      f: R(0.5, 1.2),
      c: Math.random() < 0.7 ? "#ffb3cf" : "#ffe3ec",
    });
    const love = (fresh) => ({
      x: R(0.04, 0.96) * K.W,
      y: fresh ? R(0.2, 1) * K.H : K.H + 20,
      s: R(9, 20),
      v: R(9, 20),
      o: R(0, PI2),
      f: R(0.4, 0.9),
    });
    return {
      fps: 30,
      init() {
        fly = fly || puff("255,236,150");
        mist = mist || puff("255,205,224");
        return {
          flies: Array.from({ length: K.count(24000, 22, 64) }, () => ({
            x: R(0, K.W),
            y: R(0.15, 1) * K.H,
            a: R(0, PI2),
            v: R(8, 24),
            o: R(0, PI2),
            f: R(0.5, 1.4),
            s: R(6, 13),
          })),
          petals: Array.from({ length: K.count(46000, 10, 30) }, () => petal(true)),
          hearts: Array.from({ length: K.count(170000, 4, 9) }, () => love(true)),
          extra: [],
          pulse: 0,
        };
      },
      burst(s) {
        s.pulse = 1;
        for (let i = 0; i < 26; i++) s.extra.push({ ...love(false), y: K.H + R(0, 160), v: R(90, 210) });
      },
      draw(s, dt) {
        const W = K.W,
          H = K.H,
          T = K.T,
          M = get();
        X.clearRect(0, 0, W, H);
        if (!M) return;
        const fx = W / M.W,
          fy = H / M.H,
          show = M.born === undefined ? 1 : Math.min(1, 0.1 + (T - M.born) * 2.5);
        X.globalAlpha = show;
        X.drawImage(M.pic, 0, 0, W, H);
        X.globalAlpha = 1;
        if (show < 1) return;
        X.globalCompositeOperation = "lighter";
        // the clearing breathes like a slow heartbeat
        glow(
          M.moon.x * fx,
          M.moon.y * fy,
          Math.min(W, H) * 0.6,
          "#ff9cc6",
          0.08 + 0.05 * Math.sin(T * 0.9) + s.pulse * 0.5,
        );
        s.pulse = Math.max(0, s.pulse - dt * 0.7);
        // mist over the ground
        for (let i = 0; i < 5; i++) {
          const w = W * 0.55;
          X.globalAlpha = 0.13;
          X.drawImage(
            mist,
            ((i * 0.31 + T * 0.006 * (1 + i * 0.2)) % 1.6) * W - w,
            H * (0.62 + 0.05 * (i % 3)),
            w,
            H * 0.26,
          );
        }
        // fireflies wander and blink
        for (const f of s.flies) {
          f.a += Math.sin(T * f.f + f.o) * 1.6 * dt;
          f.x += Math.cos(f.a) * f.v * dt;
          f.y += Math.sin(f.a) * f.v * dt * 0.7;
          if (f.x < -10) f.x = W + 10;
          else if (f.x > W + 10) f.x = -10;
          if (f.y < H * 0.08) f.a = Math.PI / 2;
          else if (f.y > H + 10) f.a = -Math.PI / 2;
          X.globalAlpha = Math.max(0.05, Math.sin(T * f.f * 1.7 + f.o));
          X.drawImage(fly, f.x - f.s, f.y - f.s, f.s * 2, f.s * 2);
        }
        X.globalAlpha = 1;
        X.globalCompositeOperation = "source-over";
        // lost hearts rise from the ground like little lanterns
        for (const arr of [s.hearts, s.extra])
          for (let i = arr.length - 1; i >= 0; i--) {
            const h = arr[i];
            h.y -= h.v * dt;
            h.x += Math.sin(T * h.f + h.o) * 9 * dt;
            if (h.y < -30) {
              if (arr === s.extra) {
                arr.splice(i, 1);
                continue;
              }
              Object.assign(h, love(false));
            }
            const a = Math.min(1, h.y / (H * 0.3), (H + 20 - h.y) / 60);
            if (a <= 0) continue;
            glow(h.x, h.y + h.s * 0.45, h.s * 2.2, "#ff7fb0", 0.42 * a);
            X.globalAlpha = 0.85 * a;
            X.fillStyle = "#ffc4da";
            heart(h.x, h.y, h.s * (1 + 0.06 * Math.sin(T * 3 + h.o)));
            X.fill();
          }
        // blossom petals
        for (const p of s.petals) {
          p.y += p.v * dt;
          p.r += p.vr * dt;
          p.x += Math.sin(T * p.f + p.o) * 24 * dt;
          if (p.y > H + 12) Object.assign(p, petal(false));
          X.save();
          X.translate(p.x, p.y);
          X.rotate(p.r);
          X.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(p.r * 1.3)));
          X.globalAlpha = 0.85;
          X.fillStyle = p.c;
          X.beginPath();
          X.moveTo(0, -p.s);
          X.quadraticCurveTo(p.s * 0.95, -p.s * 0.2, 0, p.s);
          X.quadraticCurveTo(-p.s * 0.95, -p.s * 0.2, 0, -p.s);
          X.fill();
          X.restore();
        }
        X.globalAlpha = 1;
      },
    };
  });
})();
