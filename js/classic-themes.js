// Deities Chess · Animated backgrounds for the story themes (The Throne Room is in js/themes.js)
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

  // ---------- Banished Underworld (hades): lava glow, rising embers, wandering souls ----------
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

  // ---------- The Night of Hope (celestial): twinkling stars, nebulae, constellations, shooting stars ----------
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

  // ---------- The Path of Wars (jade): cherry blossoms, rising lanterns, fireworks ----------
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

  // ---------- painted scenes: The Pact and The Forest of Love ----------
  // Both are painted once per window size on a canvas of their own; each frame only copies that
  // picture and moves a few light things over it. While the window is being resized the old
  // picture is stretched, and the new one is painted when the size has settled.
  const seeded = (n) => () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const canvas = (w, h) => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  };
  const painted = (K, paint) => {
    let pic = null,
      timer = 0;
    return () => {
      const W = K.W,
        H = K.H;
      if (!pic) {
        // the page itself comes first; with reduced motion there is only one frame, so paint at once
        if (RM) pic = paint(W, H);
        else if (!timer) timer = setTimeout(() => (pic = { ...paint(K.W, K.H), born: K.T }), 40);
      } else if (pic.W !== W || pic.H !== H) {
        clearTimeout(timer);
        timer = setTimeout(() => (pic = paint(K.W, K.H)), 260);
      }
      return pic;
    };
  };
  // a soft round puff in one colour, used for smoke, mist and clouds
  const puff = (rgb) => {
    const c = canvas(96, 96),
      g = c.getContext("2d"),
      r = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    r.addColorStop(0, `rgba(${rgb},.9)`);
    r.addColorStop(0.5, `rgba(${rgb},.38)`);
    r.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = r;
    g.fillRect(0, 0, 96, 96);
    return c;
  };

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
      flags: flags.map(([x, y, z, c, s = 1]) => ({ ...at(x, y, z), c, s })),
      mills: mills.map(([x, y]) => at(x, y - 0.25, 0.82)),
      fires: FIRES.map(([x, y]) => at(x, y, 0.1)),
      castle: at(KX, KY, 3),
      glints,
    };
  }
  BG.add("story", (K) => {
    const { X, R, PI2, glow, star4 } = K;
    const get = painted(K, paintKingdom);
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
      G = out.getContext("2d"),
      rnd = seeded(21),
      rr = (a, b) => a + rnd() * (b - a),
      S = Math.min(W, H);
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
    for (const [min, cols, sz] of rows)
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
    // the forest floor: ferns, glowing mushrooms and flowers
    g = G.createLinearGradient(0, H * 0.84, 0, H);
    g.addColorStop(0, "rgba(6,28,28,0)");
    g.addColorStop(1, "rgba(5,22,22,.62)");
    G.fillStyle = g;
    G.fillRect(0, H * 0.84, W, H * 0.16);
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
    const lamps = [];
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
      lamps.push({ x, y: y - s, r: s * 6, c: pink ? "#ff9cc6" : "#8cf5d2", o: rnd() * 6.3 });
    }
    return { W, H, pic: out, lamps, moon: { x: mx, y: my } };
  }
  BG.add("forest", (K) => {
    const { X, R, PI2, glow, heart } = K;
    const get = painted(K, paintForest);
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
        for (const l of M.lamps) glow(l.x * fx, l.y * fy, l.r, l.c, 0.1 + 0.08 * Math.sin(T * 1.2 + l.o));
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
