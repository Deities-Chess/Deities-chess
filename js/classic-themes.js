// Deities Chess · Animated backgrounds for six classic themes (Porphyry Throne is in js/themes.js)
// Each theme draws on the background canvas from js/themes.js. The page colour shows through
// (the canvas is cleared, not painted), so the light and dark versions of a theme both work.
// BG.add(name, K => ({ init, draw, burst })): init() builds the moving parts, draw(state, dt)
// moves and paints them every frame (dt in seconds), burst(state) is a short show when the
// theme is chosen or a game ends.
(() => {
  // a spark that flies off and falls: the format BG's sparks() draws
  const spark = (R, x, y, sp, up = 0) => {
    const a = R(0, Math.PI * 2),
      v = R(sp * 0.3, sp);
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, l: R(0.6, 1.4), L: 1.4, w: R(1, 2.2) };
  };
  // fade in over the first 15% of a life and out over the last 25%
  const fade = (p) => (p < 0.15 ? p / 0.15 : p > 0.75 ? (1 - p) / 0.25 : 1);

  // ---------- Mount Olympus: sun rays, drifting clouds, Zeus's lightning ----------
  BG.add("olympus", (K) => {
    const { X, R, PI2, glow } = K;
    const cloud = (fresh) => {
      const s = R(0.7, 1.5);
      return {
        x: fresh ? R(-0.1, 1.1) * K.W : -260 * s,
        y: R(0.04, 0.75) * K.H,
        s,
        v: R(6, 16),
        puffs: Array.from({ length: 6 }, (_, i) => ({
          dx: (i - 2.5) * 44 + R(-12, 12),
          dy: R(-22, 10),
          r: R(40, 72),
        })),
      };
    };
    const bolt = (x0, y0, len, ang, depth) => {
      const pts = [{ x: x0, y: y0 }],
        kids = [];
      let x = x0,
        y = y0;
      const n = 12;
      for (let i = 1; i <= n; i++) {
        x += Math.sin(ang) * (len / n) + R(-1, 1) * len * 0.07;
        y += Math.cos(ang) * (len / n);
        pts.push({ x, y });
        if (depth < 2 && Math.random() < 0.18)
          kids.push(bolt(x, y, len * R(0.3, 0.5), ang + R(-0.9, 0.9), depth + 1));
      }
      return { pts, kids };
    };
    const strike = (s, big) => {
      const W = K.W,
        H = K.H,
        x = R(0.1, 0.9) * W;
      s.bolts.push({ b: bolt(x, -10, H * R(0.45, 0.8), R(-0.25, 0.25), 0), t: 0, d: big ? 0.9 : 0.6 });
      s.flash = Math.max(s.flash, big ? 0.75 : 0.45);
    };
    const drawBolt = (b, w) => {
      X.beginPath();
      b.pts.forEach((p, i) => (i ? X.lineTo(p.x, p.y) : X.moveTo(p.x, p.y)));
      X.lineWidth = w;
      X.stroke();
      for (const k of b.kids) drawBolt(k, w * 0.55);
    };
    return {
      init: () => ({
        clouds: Array.from({ length: Math.round(K.cl(K.W / 220, 4, 9)) }, () => cloud(true)),
        motes: Array.from({ length: K.count(16000, 20, 70) }, () => ({
          x: R(0, K.W),
          y: R(0, K.H),
          v: R(5, 14),
          o: R(0, PI2),
        })),
        bolts: [],
        flash: 0,
        next: R(4, 8),
      }),
      burst(s) {
        for (let i = 0; i < 3; i++) setTimeout(() => strike(s, true), i * 320);
      },
      draw(s, dt) {
        const W = K.W,
          H = K.H,
          T = K.T;
        X.clearRect(0, 0, W, H);
        // the sun's rays fanning down from the summit
        const cx = W * 0.5,
          cy = -H * 0.08,
          L = Math.hypot(W, H) * 1.1;
        X.save();
        X.translate(cx, cy);
        X.rotate(Math.sin(T * 0.05) * 0.12);
        for (let i = 0; i < 14; i++) {
          const a = Math.PI / 2 + (i - 6.5) * 0.17,
            w = 0.045 + 0.02 * Math.sin(T * 0.4 + i);
          const g = X.createLinearGradient(0, 0, Math.cos(a) * L, Math.sin(a) * L);
          g.addColorStop(0, "rgba(232,198,106,0.32)");
          g.addColorStop(1, "rgba(232,198,106,0)");
          X.fillStyle = g;
          X.beginPath();
          X.moveTo(0, 0);
          X.lineTo(Math.cos(a - w) * L, Math.sin(a - w) * L);
          X.lineTo(Math.cos(a + w) * L, Math.sin(a + w) * L);
          X.closePath();
          X.fill();
        }
        X.restore();
        glow(cx, cy + H * 0.04, Math.min(W, H) * 0.45, "#fff3c4", 0.8);
        // clouds: a blue shadow underneath and bright white on top
        for (const c of s.clouds) {
          c.x += c.v * dt;
          if (c.x - 200 * c.s > W) Object.assign(c, cloud(false));
          for (const p of c.puffs)
            glow(c.x + p.dx * c.s, c.y + (p.dy + 14) * c.s, p.r * c.s * 1.2, "#7f9cc9", 0.22);
          for (const p of c.puffs) glow(c.x + p.dx * c.s, c.y + p.dy * c.s, p.r * c.s, "#ffffff", 0.95);
        }
        // glitter of gold drifting down
        X.fillStyle = "#c9a227";
        for (const m of s.motes) {
          m.y += m.v * dt;
          m.x += Math.sin(T * 0.8 + m.o) * 6 * dt;
          if (m.y > H + 4) {
            m.y = -4;
            m.x = R(0, W);
          }
          X.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(T * 1.6 + m.o));
          X.fillRect(m.x, m.y, 1.8, 1.8);
        }
        X.globalAlpha = 1;
        // lightning
        s.next -= dt;
        if (s.next <= 0) {
          s.next = R(6, 12);
          strike(s, false);
        }
        for (let i = s.bolts.length - 1; i >= 0; i--) {
          const b = s.bolts[i];
          b.t += dt;
          if (b.t > b.d) {
            s.bolts.splice(i, 1);
            continue;
          }
          const flick = b.t < 0.12 || (b.t > 0.2 && b.t < 0.3) ? 1 : Math.max(0, 1 - b.t / b.d);
          X.lineCap = "round";
          X.lineJoin = "round";
          X.strokeStyle = "#4f8cff";
          X.globalAlpha = 0.35 * flick;
          drawBolt(b.b, 10);
          X.strokeStyle = "#e9a91f";
          X.globalAlpha = 0.6 * flick;
          drawBolt(b.b, 4);
          X.strokeStyle = "#ffffff";
          X.globalAlpha = flick;
          drawBolt(b.b, 1.6);
        }
        X.globalAlpha = 1;
        if (s.flash > 0) {
          X.fillStyle = "#fffbe8";
          X.globalAlpha = s.flash * 0.5;
          X.fillRect(0, 0, W, H);
          X.globalAlpha = 1;
          s.flash = Math.max(0, s.flash - dt * 2.2);
        }
      },
    };
  });

  // ---------- Imperial Purple: silk ribbons, falling golden laurel leaves ----------
  BG.add("imperial", (K) => {
    const { X, R, PI2, glow, star4 } = K;
    const leaf = (fresh) => ({
      x: R(0, K.W),
      y: fresh ? R(0, K.H) : -20,
      s: R(6, 13),
      v: R(14, 32),
      r: R(0, PI2),
      vr: R(-1.2, 1.2),
      sw: R(14, 40),
      o: R(0, PI2),
      f: R(0.5, 1.2),
    });
    const drawLeaf = (l, a) => {
      X.save();
      X.translate(l.x, l.y);
      X.rotate(l.r);
      X.scale(1, 0.45 + 0.55 * Math.abs(Math.sin(l.r * 1.3)));
      X.globalAlpha = a;
      const g = X.createLinearGradient(-l.s, 0, l.s, 0);
      g.addColorStop(0, "#8a6410");
      g.addColorStop(0.5, "#ffe08a");
      g.addColorStop(1, "#b8860b");
      X.fillStyle = g;
      X.beginPath();
      X.moveTo(-l.s, 0);
      X.quadraticCurveTo(0, -l.s * 0.55, l.s, 0);
      X.quadraticCurveTo(0, l.s * 0.55, -l.s, 0);
      X.fill();
      X.strokeStyle = "#5a3a06";
      X.lineWidth = 0.7;
      X.beginPath();
      X.moveTo(-l.s * 0.9, 0);
      X.lineTo(l.s * 0.9, 0);
      X.stroke();
      X.restore();
    };
    return {
      init: () => ({
        leaves: Array.from({ length: Math.round(K.cl((K.W * K.H) / 40000, 10, 34)) }, () => leaf(true)),
        stars: Array.from({ length: K.count(9000, 40, 140) }, () => ({
          x: R(0, K.W),
          y: R(0, K.H),
          s: R(0.4, 1.4),
          o: R(0, PI2),
          f: R(0.5, 2),
        })),
        extra: [],
        glints: [],
      }),
      burst(s) {
        for (let i = 0; i < 60; i++) s.extra.push({ ...leaf(false), y: R(-K.H * 0.4, -10), v: R(60, 140) });
        for (let i = 0; i < 24; i++)
          s.glints.push({ x: R(0, K.W), y: R(0, K.H), t: -R(0, 1), d: R(0.8, 1.4) });
      },
      draw(s, dt) {
        const W = K.W,
          H = K.H,
          T = K.T;
        X.clearRect(0, 0, W, H);
        // royal light from above
        X.globalCompositeOperation = "lighter";
        glow(W * 0.5, -H * 0.1, Math.max(W, H) * 0.7, "#8c46bd", 0.35);
        glow(W * (0.5 + 0.3 * Math.sin(T * 0.07)), H * 1.1, Math.max(W, H) * 0.6, "#5a1f7a", 0.3);
        // silk ribbons rippling across the screen
        for (let r = 0; r < 3; r++) {
          const base = H * (0.25 + r * 0.27),
            A = H * 0.05,
            k = (PI2 / W) * (0.8 + r * 0.25),
            w = 0.35 + r * 0.12,
            th = 26 + r * 10;
          const y = (x, off) =>
            base +
            A * Math.sin(x * k + T * w + r * 2) +
            off * (0.7 + 0.3 * Math.sin(x * k * 0.5 + T * 0.6 + r));
          const g = X.createLinearGradient(0, base - A - th, 0, base + A + th);
          g.addColorStop(0, "rgba(212,169,55,0)");
          g.addColorStop(0.5, r === 1 ? "rgba(212,169,55,0.16)" : "rgba(160,90,220,0.16)");
          g.addColorStop(1, "rgba(212,169,55,0)");
          X.fillStyle = g;
          X.beginPath();
          for (let x = -20; x <= W + 20; x += 20) X.lineTo(x, y(x, -th));
          for (let x = W + 20; x >= -20; x -= 20) X.lineTo(x, y(x, th));
          X.closePath();
          X.fill();
          // a thin gold thread along the edge
          X.strokeStyle = "rgba(255,214,110,0.22)";
          X.lineWidth = 1;
          X.beginPath();
          for (let x = -20; x <= W + 20; x += 20) X.lineTo(x, y(x, -th * 0.6));
          X.stroke();
        }
        X.globalCompositeOperation = "source-over";
        // twinkling gold stars
        X.fillStyle = "#ffe6a3";
        for (const t of s.stars) {
          X.globalAlpha = 0.15 + 0.5 * Math.max(0, Math.sin(T * t.f + t.o));
          X.fillRect(t.x, t.y, t.s, t.s);
        }
        X.globalAlpha = 1;
        // laurel leaves
        for (const arr of [s.leaves, s.extra])
          for (let i = arr.length - 1; i >= 0; i--) {
            const l = arr[i];
            l.y += l.v * dt;
            l.r += l.vr * dt;
            l.x += Math.sin(T * l.f + l.o) * l.sw * dt;
            if (l.y > H + 20) {
              if (arr === s.extra) {
                arr.splice(i, 1);
                continue;
              }
              Object.assign(l, leaf(false));
            }
            drawLeaf(l, arr === s.extra ? 0.95 : 0.75);
          }
        X.globalAlpha = 1;
        X.fillStyle = "#fff3cf";
        for (let i = s.glints.length - 1; i >= 0; i--) {
          const g = s.glints[i];
          g.t += dt;
          if (g.t < 0) continue;
          if (g.t > g.d) {
            s.glints.splice(i, 1);
            continue;
          }
          const a = Math.sin((g.t / g.d) * Math.PI);
          star4(g.x, g.y, 12 * a, a);
        }
      },
    };
  });

  // ---------- Pharaoh's Gold: the sun disk, blowing sand, glowing hieroglyphs ----------
  BG.add("pharaoh", (K) => {
    const { X, R, PI2, glow } = K;
    // simple hieroglyphs: ankh, eye of Horus, feather of Maat, scarab, was-sceptre, water
    const GLYPHS = [
      (s) => {
        X.beginPath();
        X.ellipse(0, -s * 0.55, s * 0.28, s * 0.36, 0, 0, PI2);
        X.moveTo(0, -s * 0.2);
        X.lineTo(0, s);
        X.moveTo(-s * 0.45, -s * 0.08);
        X.lineTo(s * 0.45, -s * 0.08);
        X.stroke();
      },
      (s) => {
        X.beginPath();
        X.moveTo(-s * 0.8, 0);
        X.quadraticCurveTo(0, -s * 0.6, s * 0.8, 0);
        X.quadraticCurveTo(0, s * 0.45, -s * 0.8, 0);
        X.moveTo(s * 0.15, 0);
        X.arc(0, 0, s * 0.15, 0, PI2);
        X.moveTo(-s * 0.1, s * 0.25);
        X.lineTo(-s * 0.2, s * 0.8);
        X.moveTo(s * 0.1, s * 0.25);
        X.quadraticCurveTo(s * 0.5, s * 0.55, s * 0.35, s * 0.85);
        X.moveTo(-s * 0.8, -s * 0.45);
        X.quadraticCurveTo(0, -s * 0.85, s * 0.8, -s * 0.4);
        X.stroke();
      },
      (s) => {
        X.beginPath();
        X.moveTo(0, s);
        X.quadraticCurveTo(s * 0.1, 0, 0, -s);
        X.moveTo(0, -s);
        X.quadraticCurveTo(s * 0.55, -s * 0.3, s * 0.12, s * 0.55);
        X.moveTo(0, -s * 0.5);
        X.lineTo(s * 0.3, -s * 0.35);
        X.moveTo(0, -s * 0.1);
        X.lineTo(s * 0.32, s * 0.05);
        X.stroke();
      },
      (s) => {
        X.beginPath();
        X.ellipse(0, s * 0.15, s * 0.45, s * 0.6, 0, 0, PI2);
        X.moveTo(0, -s * 0.45);
        X.lineTo(0, s * 0.75);
        X.moveTo(-s * 0.45, -s * 0.1);
        X.lineTo(-s * 0.85, -s * 0.4);
        X.moveTo(s * 0.45, -s * 0.1);
        X.lineTo(s * 0.85, -s * 0.4);
        X.moveTo(-s * 0.4, s * 0.4);
        X.lineTo(-s * 0.8, s * 0.7);
        X.moveTo(s * 0.4, s * 0.4);
        X.lineTo(s * 0.8, s * 0.7);
        X.moveTo(s * 0.25, -s * 0.6);
        X.arc(0, -s * 0.6, s * 0.25, 0, PI2);
        X.stroke();
      },
      (s) => {
        X.beginPath();
        X.moveTo(-s * 0.3, s);
        X.lineTo(-s * 0.15, s * 0.8);
        X.lineTo(s * 0.15, s * 0.8);
        X.lineTo(s * 0.3, s);
        X.moveTo(0, s * 0.8);
        X.lineTo(0, -s * 0.7);
        X.lineTo(s * 0.35, -s);
        X.moveTo(0, -s * 0.7);
        X.lineTo(-s * 0.2, -s * 0.9);
        X.stroke();
      },
      (s) => {
        X.beginPath();
        for (let r = -1; r <= 1; r++) {
          X.moveTo(-s, r * s * 0.4);
          for (let i = 0; i <= 8; i++)
            X.lineTo(-s + (i * s) / 4, r * s * 0.4 + (i % 2 ? -s * 0.15 : s * 0.15));
        }
        X.stroke();
      },
    ];
    const grain = (fresh) => ({
      x: fresh ? R(0, K.W) : R(-60, -5),
      y: R(0, K.H),
      v: R(30, 90),
      s: R(0.8, 2.2),
      o: R(0, PI2),
    });
    const glyph = () => {
      const W = K.W,
        H = K.H,
        side = Math.random() < 0.5;
      return {
        g: Math.floor(R(0, GLYPHS.length)),
        x: W > 900 ? (side ? R(0.03, 0.17) : R(0.83, 0.97)) * W : R(0.08, 0.92) * W,
        y: R(0.18, 0.92) * H,
        s: R(14, 26),
        t: 0,
        d: R(5, 9),
      };
    };
    return {
      init: () => ({
        sand: Array.from({ length: K.count(9000, 50, 170) }, () => grain(true)),
        glyphs: Array.from({ length: 5 }, () => ({ ...glyph(), t: R(0, 4) })),
        gust: 0,
        flare: 0,
      }),
      burst(s) {
        s.gust = 1;
        s.flare = 1;
        for (let i = 0; i < 120; i++)
          s.sand.push({ ...grain(false), x: R(-K.W * 0.6, 0), v: R(260, 520), tmp: 1 });
      },
      draw(s, dt) {
        const W = K.W,
          H = K.H,
          T = K.T;
        X.clearRect(0, 0, W, H);
        // the sun disk (Aten) with long rays
        const sx = W * 0.82,
          sy = H * 0.14,
          sr = Math.min(W, H) * 0.07;
        glow(sx, sy, sr * 7, "#f6c94a", 0.35 + 0.25 * s.flare);
        X.save();
        X.translate(sx, sy);
        X.rotate(T * 0.04);
        X.strokeStyle = "#d4a017";
        X.lineCap = "round";
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * PI2,
            l = sr * (2.2 + 0.6 * Math.sin(T * 0.8 + i * 1.7));
          X.globalAlpha = 0.28;
          X.lineWidth = i % 2 ? 1.2 : 2.4;
          X.beginPath();
          X.moveTo(Math.cos(a) * sr * 1.25, Math.sin(a) * sr * 1.25);
          X.lineTo(Math.cos(a) * l, Math.sin(a) * l);
          X.stroke();
        }
        X.restore();
        X.globalAlpha = 0.9;
        const g = X.createRadialGradient(sx - sr * 0.3, sy - sr * 0.3, sr * 0.1, sx, sy, sr);
        g.addColorStop(0, "#fff4c2");
        g.addColorStop(0.6, "#f2c13a");
        g.addColorStop(1, "#c98a10");
        X.fillStyle = g;
        X.beginPath();
        X.arc(sx, sy, sr, 0, PI2);
        X.fill();
        X.globalAlpha = 1;
        s.flare = Math.max(0, s.flare - dt * 0.6);
        // hieroglyphs that glow up in lapis blue and fade away
        X.lineCap = "round";
        X.lineJoin = "round";
        for (let i = 0; i < s.glyphs.length; i++) {
          const q = s.glyphs[i];
          q.t += dt;
          const p = q.t / q.d;
          if (p >= 1) {
            s.glyphs[i] = glyph();
            continue;
          }
          const a = fade(p);
          X.save();
          X.translate(q.x, q.y);
          X.strokeStyle = "#f6d77a";
          X.globalAlpha = a * 0.5;
          X.lineWidth = 5;
          GLYPHS[q.g](q.s);
          X.strokeStyle = "#1a3a8a";
          X.globalAlpha = a * 0.55;
          X.lineWidth = 2;
          GLYPHS[q.g](q.s);
          X.restore();
        }
        X.globalAlpha = 1;
        // sand blowing across, in waves
        s.gust = Math.max(0, s.gust - dt * 0.5);
        const wind = 1 + 0.5 * Math.sin(T * 0.25) + 3 * s.gust;
        X.fillStyle = "#b98a3e";
        for (let i = s.sand.length - 1; i >= 0; i--) {
          const p = s.sand[i];
          p.x += p.v * wind * dt;
          p.y += Math.sin(T * 1.3 + p.o + p.x * 0.01) * 14 * dt;
          if (p.x > W + 10) {
            if (p.tmp) {
              s.sand.splice(i, 1);
              continue;
            }
            Object.assign(p, grain(false));
          }
          X.globalAlpha = 0.35;
          X.fillRect(p.x, p.y, p.s * (1 + wind * 0.6), p.s * 0.7);
        }
        X.globalAlpha = 1;
      },
    };
  });

  // ---------- Hades' Underworld: lava glow, rising embers, wandering souls ----------
  BG.add("hades", (K) => {
    const { X, R, PI2, glow, sparks } = K;
    const ember = (fresh) => ({
      x: R(0, K.W),
      y: fresh ? R(0, K.H) : K.H + 10,
      v: R(25, 80),
      s: R(0.8, 2.4),
      l: R(0.5, 1),
      dl: R(0.04, 0.12),
      o: R(0, PI2),
      f: R(1, 3),
    });
    const soul = () => ({
      x: R(0.05, 0.95) * K.W,
      y: K.H + 30,
      v: R(18, 40),
      o: R(0, PI2),
      f: R(0.5, 1.1),
      a: R(20, 60),
      trail: [],
    });
    const crack = () => {
      const W = K.W,
        H = K.H;
      let x = R(0, W),
        y = H - R(0, H * 0.08);
      const pts = [{ x, y }];
      for (let i = 0; i < 9; i++) {
        x += R(-40, 40);
        y -= R(6, 22);
        pts.push({ x, y });
      }
      return { pts, t: 0, d: R(1.2, 2) };
    };
    return {
      init: () => ({
        em: Array.from({ length: K.count(13000, 40, 120) }, () => ember(true)),
        souls: Array.from({ length: 4 }, () => ({ ...soul(), y: R(0.2, 1) * K.H })),
        sp: [],
        cracks: [],
        next: R(2, 5),
        nextSoul: R(2, 5),
      }),
      burst(s) {
        const W = K.W,
          H = K.H;
        for (let i = 0; i < 4; i++) {
          const x = R(0.15, 0.85) * W;
          for (let j = 0; j < 30; j++) s.sp.push({ ...spark(R, x, H, 380, 520) });
        }
        for (let i = 0; i < 5; i++) s.souls.push(soul());
        for (let i = 0; i < 3; i++) s.cracks.push(crack());
      },
      draw(s, dt) {
        const W = K.W,
          H = K.H,
          T = K.T;
        X.clearRect(0, 0, W, H);
        // the fires below, breathing
        const pulse = 0.6 + 0.2 * Math.sin(T * 1.3) + 0.1 * Math.sin(T * 4.1);
        const g = X.createLinearGradient(0, H, 0, H * 0.45);
        g.addColorStop(0, `rgba(217,72,15,${0.45 * pulse})`);
        g.addColorStop(0.45, `rgba(122,29,10,${0.18 * pulse})`);
        g.addColorStop(1, "rgba(122,29,10,0)");
        X.fillStyle = g;
        X.fillRect(0, 0, W, H);
        X.globalCompositeOperation = "lighter";
        for (let i = 0; i < 3; i++)
          glow(
            W * (0.2 + i * 0.3) + Math.sin(T * 0.3 + i) * 60,
            H * 1.05,
            Math.max(W, H) * 0.35,
            "#ff5a1a",
            0.3 * pulse,
          );
        // cracks of lava that open and close
        s.next -= dt;
        if (s.next <= 0) {
          s.next = R(2.5, 6);
          s.cracks.push(crack());
        }
        X.lineCap = "round";
        X.lineJoin = "round";
        for (let i = s.cracks.length - 1; i >= 0; i--) {
          const c = s.cracks[i];
          c.t += dt;
          const p = c.t / c.d;
          if (p >= 1) {
            s.cracks.splice(i, 1);
            continue;
          }
          const a = Math.sin(p * Math.PI),
            n = Math.ceil(c.pts.length * Math.min(1, p * 3));
          for (const [w, col, al] of [
            [9, "#ff3d0a", 0.35],
            [2.5, "#ffd27a", 0.9],
          ]) {
            X.strokeStyle = col;
            X.globalAlpha = a * al;
            X.lineWidth = w;
            X.beginPath();
            for (let j = 0; j < n; j++)
              j ? X.lineTo(c.pts[j].x, c.pts[j].y) : X.moveTo(c.pts[j].x, c.pts[j].y);
            X.stroke();
          }
        }
        X.globalAlpha = 1;
        // embers
        for (const e of s.em) {
          e.y -= e.v * dt;
          e.x += Math.sin(T * e.f + e.o) * 18 * dt;
          e.l -= e.dl * dt;
          if (e.y < -10 || e.l <= 0) Object.assign(e, ember(false));
          const fl = 0.6 + 0.4 * Math.sin(T * e.f * 3 + e.o),
            c = e.l > 0.6 ? "255,200,110" : e.l > 0.3 ? "255,120,40" : "200,50,20";
          X.fillStyle = `rgba(${c},${Math.min(1, e.l * 1.6) * fl})`;
          X.beginPath();
          X.arc(e.x, e.y, e.s, 0, PI2);
          X.fill();
        }
        // souls of the dead drifting up, with ghostly trails
        s.nextSoul -= dt;
        if (s.nextSoul <= 0 && s.souls.length < 7) {
          s.nextSoul = R(3, 7);
          s.souls.push(soul());
        }
        for (let i = s.souls.length - 1; i >= 0; i--) {
          const o = s.souls[i];
          o.y -= o.v * dt;
          o.x += Math.cos(T * o.f + o.o) * o.a * dt;
          o.trail.unshift({ x: o.x, y: o.y });
          if (o.trail.length > 26) o.trail.pop();
          if (o.y < -60) {
            s.souls.splice(i, 1);
            continue;
          }
          const life = Math.min(1, (H + 30 - o.y) / 120);
          o.trail.forEach((p, j) => {
            const k = 1 - j / o.trail.length;
            X.fillStyle = "#6fffd2";
            X.globalAlpha = 0.12 * k * life;
            X.beginPath();
            X.arc(p.x + Math.sin(j * 0.5 + T * 3) * 2, p.y, 7 * k + 1, 0, PI2);
            X.fill();
          });
          glow(o.x, o.y, 26, "#5effc8", 0.5 * life);
          X.globalAlpha = 0.9 * life;
          X.fillStyle = "#e6fff6";
          X.beginPath();
          X.arc(o.x, o.y, 3.2, 0, PI2);
          X.fill();
          X.globalAlpha = 1;
        }
        sparks(s.sp, dt, 520, (k) => (k > 0.6 ? "#fff0c0" : k > 0.3 ? "#ff8a2b" : "#d93c0f"));
        X.globalCompositeOperation = "source-over";
        // ash falling through it all
        X.fillStyle = "#9e918b";
        for (let i = 0; i < 40; i++) {
          const x = (i * 97.3 + T * (8 + (i % 5) * 3)) % (W + 20),
            y = (i * 211.7 + T * (14 + (i % 7) * 4)) % (H + 20);
          X.globalAlpha = 0.25;
          X.fillRect(x, y, 1.6, 1.6);
        }
        X.globalAlpha = 1;
      },
    };
  });

  // ---------- Celestial Heavens: twinkling stars, nebulae, constellations, shooting stars ----------
  BG.add("celestial", (K) => {
    const { X, R, PI2, glow, star4 } = K;
    // the crescent moon, drawn once on a small canvas of its own
    let moonC = null;
    const moon = (r) => {
      const n = Math.max(8, Math.round(r * 2));
      if (moonC && moonC.width === n) return moonC;
      moonC = document.createElement("canvas");
      moonC.width = moonC.height = n;
      const m = moonC.getContext("2d"),
        h = n / 2;
      const g = m.createRadialGradient(h * 0.7, h * 0.8, 0, h, h, h);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(1, "#d9def5");
      m.fillStyle = g;
      m.beginPath();
      m.arc(h, h, h, 0, PI2);
      m.fill();
      m.globalCompositeOperation = "destination-out";
      m.beginPath();
      m.arc(h * 1.45, h * 0.82, h * 0.88, 0, PI2);
      m.fill();
      return moonC;
    };
    const shooter = () => {
      const W = K.W,
        H = K.H,
        a = R(0.35, 0.75);
      return {
        x: R(0.1, 1.1) * W,
        y: R(-0.1, 0.4) * H,
        vx: -Math.cos(a) * R(600, 1000),
        vy: Math.sin(a) * R(600, 1000),
        t: 0,
        d: R(0.6, 1.1),
      };
    };
    const constellation = () => {
      const W = K.W,
        H = K.H,
        cx = R(0.1, 0.9) * W,
        cy = R(0.1, 0.8) * H,
        n = Math.floor(R(5, 8)),
        pts = [];
      let x = cx,
        y = cy;
      for (let i = 0; i < n; i++) {
        pts.push({ x, y });
        x += R(-90, 90);
        y += R(-70, 70);
      }
      return { pts, t: 0, d: R(7, 11) };
    };
    return {
      init: () => {
        const W = K.W,
          H = K.H;
        return {
          layers: [0.25, 0.6, 1].map((depth) => ({
            depth,
            stars: Array.from({ length: K.count(6000 / depth, 20, 200) }, () => ({
              x: R(0, W),
              y: R(0, H),
              s: R(0.4, 1.3) * (0.6 + depth),
              o: R(0, PI2),
              f: R(0.6, 2.4),
            })),
          })),
          nebula: [
            { x: 0.2, y: 0.3, r: 0.55, c: "#5a3fb0" },
            { x: 0.8, y: 0.65, r: 0.5, c: "#2d56c8" },
            { x: 0.55, y: 0.9, r: 0.45, c: "#a0408a" },
          ],
          shooters: [],
          con: constellation(),
          next: R(2, 5),
        };
      },
      burst(s) {
        for (let i = 0; i < 14; i++) setTimeout(() => s.shooters.push(shooter()), i * 120);
      },
      draw(s, dt) {
        const W = K.W,
          H = K.H,
          T = K.T;
        X.clearRect(0, 0, W, H);
        X.globalCompositeOperation = "lighter";
        for (const n of s.nebula)
          glow(
            (n.x + 0.04 * Math.sin(T * 0.05 + n.r * 9)) * W,
            (n.y + 0.03 * Math.cos(T * 0.04 + n.r * 7)) * H,
            n.r * Math.max(W, H),
            n.c,
            0.3,
          );
        // the moon
        const mx = W * 0.86,
          my = H * 0.16,
          mr = Math.min(W, H) * 0.05;
        glow(mx, my, mr * 6, "#c8d0f0", 0.35);
        X.globalCompositeOperation = "source-over";
        X.globalAlpha = 0.95;
        X.drawImage(moon(mr), mx - mr, my - mr, mr * 2, mr * 2);
        X.globalAlpha = 1;
        // three layers of stars drifting at different speeds
        for (const L of s.layers)
          for (const t of L.stars) {
            t.x -= 3 * L.depth * dt;
            if (t.x < -2) t.x = W + 2;
            const tw = 0.35 + 0.65 * Math.max(0, Math.sin(T * t.f + t.o));
            X.fillStyle = L.depth === 1 && t.s > 1.6 ? "#fff6d8" : "#dfe5ff";
            X.globalAlpha = tw * (0.4 + 0.6 * L.depth);
            X.beginPath();
            X.arc(t.x, t.y, t.s, 0, PI2);
            X.fill();
            if (L.depth === 1 && t.s > 1.75) star4(t.x, t.y, t.s * 5 * tw, 0.5 * tw);
          }
        X.globalAlpha = 1;
        // a constellation draws itself, glows, and fades
        const c = s.con;
        c.t += dt;
        const p = c.t / c.d;
        if (p >= 1) s.con = constellation();
        else {
          const a = fade(p),
            n = Math.min(c.pts.length, 1 + p * 3 * c.pts.length);
          X.strokeStyle = "#c8d0e8";
          X.lineWidth = 1;
          X.globalAlpha = 0.35 * a;
          X.beginPath();
          for (let i = 0; i < n; i++) {
            const q = c.pts[Math.floor(i)];
            i ? X.lineTo(q.x, q.y) : X.moveTo(q.x, q.y);
          }
          X.stroke();
          X.fillStyle = "#ffffff";
          for (const q of c.pts) star4(q.x, q.y, 7, 0.8 * a);
          X.globalAlpha = 1;
        }
        // shooting stars
        s.next -= dt;
        if (s.next <= 0) {
          s.next = R(3, 7);
          s.shooters.push(shooter());
        }
        X.lineCap = "round";
        for (let i = s.shooters.length - 1; i >= 0; i--) {
          const m = s.shooters[i];
          m.t += dt;
          if (m.t > m.d) {
            s.shooters.splice(i, 1);
            continue;
          }
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          const a = Math.sin((m.t / m.d) * Math.PI),
            tl = 0.12;
          const g = X.createLinearGradient(m.x, m.y, m.x - m.vx * tl, m.y - m.vy * tl);
          g.addColorStop(0, "rgba(255,255,255,0.95)");
          g.addColorStop(1, "rgba(160,180,255,0)");
          X.strokeStyle = g;
          X.globalAlpha = a;
          X.lineWidth = 2;
          X.beginPath();
          X.moveTo(m.x, m.y);
          X.lineTo(m.x - m.vx * tl, m.y - m.vy * tl);
          X.stroke();
          glow(m.x, m.y, 10, "#ffffff", a * 0.8);
        }
        X.globalAlpha = 1;
      },
    };
  });

  // ---------- Jade Emperor: cherry blossoms, rising lanterns, fireworks ----------
  BG.add("jade", (K) => {
    const { X, R, PI2, glow, sparks } = K;
    const petal = (fresh) => ({
      x: R(0, K.W),
      y: fresh ? R(0, K.H) : -12,
      s: R(4, 8),
      v: R(18, 40),
      r: R(0, PI2),
      vr: R(-2, 2),
      o: R(0, PI2),
      f: R(0.6, 1.4),
      sw: R(20, 50),
      c: Math.random() < 0.7 ? "#f4a6b8" : "#ffd1dc",
    });
    const lantern = (fresh) => ({
      x: R(0.04, 0.96) * K.W,
      y: fresh ? R(0.2, 1.1) * K.H : K.H + 50,
      s: R(0.6, 1.15),
      v: R(10, 22),
      o: R(0, PI2),
      f: R(0.3, 0.7),
    });
    const drawLantern = (l, T) => {
      const s = l.s,
        fl = 0.85 + 0.15 * Math.sin(T * 6 + l.o);
      glow(l.x, l.y, 60 * s, "#ff9a3c", 0.35 * fl);
      X.save();
      X.translate(l.x, l.y);
      X.rotate(Math.sin(T * l.f + l.o) * 0.08);
      const g = X.createRadialGradient(-6 * s, -6 * s, 2, 0, 0, 22 * s);
      g.addColorStop(0, "#ffcf6b");
      g.addColorStop(0.45, "#e2321f");
      g.addColorStop(1, "#8a1010");
      X.fillStyle = g;
      X.beginPath();
      X.ellipse(0, 0, 17 * s, 21 * s, 0, 0, PI2);
      X.fill();
      X.strokeStyle = "rgba(120,10,10,0.6)";
      X.lineWidth = 1;
      for (const k of [-0.5, 0, 0.5]) {
        X.beginPath();
        X.ellipse(0, 0, 17 * s * Math.abs(k || 0.02), 21 * s, 0, 0, PI2);
        X.stroke();
      }
      X.fillStyle = "#c9a227";
      X.fillRect(-8 * s, -24 * s, 16 * s, 5 * s);
      X.fillRect(-8 * s, 19 * s, 16 * s, 5 * s);
      X.strokeStyle = "#c9a227";
      X.lineWidth = 1.4;
      X.beginPath();
      X.moveTo(0, 24 * s);
      X.lineTo(0, 36 * s);
      X.stroke();
      X.restore();
    };
    const firework = (s) => {
      const W = K.W,
        H = K.H,
        x = R(0.15, 0.85) * W,
        y = R(0.12, 0.45) * H,
        cols = ["#c9a227", "#e2321f", "#3f7d63"],
        c = cols[Math.floor(R(0, 3))];
      for (let i = 0; i < 46; i++) {
        const a = (i / 46) * PI2,
          v = R(140, 230);
        s.sp.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          l: R(0.9, 1.5),
          L: 1.5,
          w: R(1.2, 2.4),
          c,
        });
      }
      s.flashes.push({ x, y, t: 0, c });
    };
    return {
      init: () => ({
        petals: Array.from({ length: Math.round(K.cl((K.W * K.H) / 26000, 14, 50)) }, () => petal(true)),
        lanterns: Array.from({ length: Math.round(K.cl(K.W / 260, 3, 7)) }, () => lantern(true)),
        sp: [],
        flashes: [],
        extra: [],
      }),
      burst(s) {
        for (let i = 0; i < 4; i++) setTimeout(() => firework(s), i * 350);
        for (let i = 0; i < 6; i++) s.extra.push({ ...lantern(false), v: R(40, 70) });
        for (let i = 0; i < 40; i++) s.petals.push({ ...petal(false), y: R(-K.H * 0.4, -10), tmp: 1 });
      },
      draw(s, dt) {
        const W = K.W,
          H = K.H,
          T = K.T;
        X.clearRect(0, 0, W, H);
        // soft jade light
        glow(W * (0.25 + 0.05 * Math.sin(T * 0.1)), H * 0.85, Math.max(W, H) * 0.55, "#3f7d63", 0.16);
        glow(W * 0.85, H * 0.1, Math.max(W, H) * 0.45, "#e2321f", 0.08);
        // golden lucky clouds sliding slowly along the top and bottom
        X.strokeStyle = "#c9a227";
        X.lineWidth = 2;
        X.globalAlpha = 0.25;
        for (let i = 0; i < 6; i++) {
          const x = ((i * 0.23 + T * 0.006 * (i % 2 ? 1 : -1)) % 1.2) * W - W * 0.1,
            y = i % 2 ? H * 0.93 : H * 0.07,
            r = 16 + (i % 3) * 5;
          X.beginPath();
          X.arc(x, y, r, Math.PI, PI2 * 0.98);
          X.arc(x + r * 1.6, y, r * 0.75, Math.PI, PI2 * 0.98);
          X.arc(x + r * 2.9, y, r * 0.55, Math.PI, PI2 * 0.98);
          X.stroke();
          X.beginPath();
          X.arc(x + r * 0.35, y + 2, r * 0.45, 0, Math.PI * 1.5);
          X.stroke();
        }
        X.globalAlpha = 1;
        // lanterns rising
        for (const arr of [s.lanterns, s.extra])
          for (let i = arr.length - 1; i >= 0; i--) {
            const l = arr[i];
            l.y -= l.v * dt;
            l.x += Math.sin(T * l.f + l.o) * 8 * dt;
            if (l.y < -60) {
              if (arr === s.extra) {
                arr.splice(i, 1);
                continue;
              }
              Object.assign(l, lantern(false));
            }
            drawLantern(l, T);
          }
        // fireworks
        for (let i = s.flashes.length - 1; i >= 0; i--) {
          const f = s.flashes[i];
          f.t += dt;
          if (f.t > 0.5) {
            s.flashes.splice(i, 1);
            continue;
          }
          glow(f.x, f.y, 90, f.c, (1 - f.t / 0.5) * 0.6);
        }
        sparks(s.sp, dt, 90, (k) => (k > 0.7 ? "#fff3c4" : "#c9a227"));
        // cherry blossom petals
        for (let i = s.petals.length - 1; i >= 0; i--) {
          const p = s.petals[i];
          p.y += p.v * dt;
          p.r += p.vr * dt;
          p.x += Math.sin(T * p.f + p.o) * p.sw * dt;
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
          X.globalAlpha = 0.85;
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
