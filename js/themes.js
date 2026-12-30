// Deities Chess · Themes and animated backgrounds
// ---- Resting: nothing decorative moves while nobody is looking ----
// The game rests when its window is not the active one, or after a minute without a touch, click or key.
// The background glides to a stop and endless decorative animations pause; moves, sounds, the clock, the
// computer opponent and online play carry on. Any input wakes it. (The desktop app never reports its window
// as hidden, so losing the focus is what tells a minimised window apart.)
const REST = (() => {
  const IDLE = 60000;
  const held = new Set();
  let seen = performance.now(),
    timer = 0,
    away = false;
  const R = { on: false, wake: null, stir };
  // Rate 0 rather than pause(): a paused CSS animation would stop following animation-play-state in the styles
  function hold(a) {
    const t = a.effect && a.effect.getTiming();
    if (!t || t.iterations !== Infinity || held.has(a)) return;
    held.add(a);
    a.updatePlaybackRate(0);
  }
  function rest() {
    if (R.on) return;
    R.on = true;
    if (document.getAnimations) document.getAnimations().forEach(hold);
  }
  function wake() {
    if (!R.on) return;
    R.on = false;
    held.forEach((a) => a.updatePlaybackRate(1));
    held.clear();
    if (R.wake) R.wake();
  }
  function check() {
    const left = IDLE - (performance.now() - seen);
    if (left <= 0) {
      timer = 0;
      rest();
    } else timer = setTimeout(check, left);
  }
  function stir() {
    if (away) return;
    seen = performance.now();
    if (!timer) timer = setTimeout(check, IDLE);
    wake();
  }
  for (const e of ["pointerdown", "pointermove", "wheel", "keydown", "touchstart"])
    addEventListener(
      e,
      () => {
        away = false;
        stir();
      },
      { passive: true, capture: true },
    );
  addEventListener("blur", () => {
    away = true;
    rest();
  });
  addEventListener("focus", () => {
    away = false;
    stir();
  });
  // decorations that appear while the game rests (the board is drawn anew after a move) start at rest
  document.addEventListener("animationstart", (e) => {
    if (R.on && e.target.getAnimations) e.target.getAnimations({ subtree: true }).forEach(hold);
  });
  stir();
  return R;
})();
// ---- Animated theme backgrounds ----
const BG = (() => {
  const cv = document.createElement("canvas");
  cv.id = "bgfx";
  cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const X = cv.getContext("2d");
  let W = 1,
    H = 1,
    th = null,
    st = null,
    raf = 0,
    last = 0,
    nextDraw = 0,
    T = 0,
    wait = 0,
    ease = 1;
  const R = (a, b) => a + Math.random() * (b - a),
    PI2 = Math.PI * 2,
    cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const count = (per, lo, hi) => Math.round(cl((W * H) / per, lo, hi));
  function size() {
    const d = Math.min(window.devicePixelRatio || 1, 1.25);
    W = innerWidth;
    H = innerHeight;
    cv.width = Math.max(1, (W * d) | 0);
    cv.height = Math.max(1, (H * d) | 0);
    X.setTransform(d, 0, 0, d, 0, 0);
    if (th) st = TH[th].init();
  }
  function heart(x, y, s) {
    X.beginPath();
    X.moveTo(x, y + s * 0.3);
    X.bezierCurveTo(x, y, x - s * 0.5, y - s * 0.05, x - s * 0.5, y + s * 0.28);
    X.bezierCurveTo(x - s * 0.5, y + s * 0.58, x - s * 0.1, y + s * 0.72, x, y + s * 0.95);
    X.bezierCurveTo(x + s * 0.1, y + s * 0.72, x + s * 0.5, y + s * 0.58, x + s * 0.5, y + s * 0.28);
    X.bezierCurveTo(x + s * 0.5, y - s * 0.05, x, y, x, y + s * 0.3);
    X.closePath();
  }
  function star4(x, y, r, a) {
    X.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4,
        rr = i % 2 ? r * 0.18 : r;
      X.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr);
    }
    X.closePath();
    X.globalAlpha = a;
    X.fill();
    X.globalAlpha = 1;
  }
  const tz = (c) =>
    c[0] === "#"
      ? `rgba(${parseInt(c.slice(1, 3), 16)},${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},0)`
      : c.startsWith("rgba(")
        ? c.replace(/,[^,]*\)$/, ",0)")
        : c.startsWith("hsl(")
          ? c.replace("hsl(", "hsla(").replace(/\)$/, ",0)")
          : "transparent";
  function glow(x, y, r, c, a) {
    const g = X.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, c);
    g.addColorStop(1, tz(c));
    X.globalAlpha = a;
    X.fillStyle = g;
    X.fillRect(x - r, y - r, r * 2, r * 2);
    X.globalAlpha = 1;
  }
  // sparks with gravity, drawn as streaks
  function sparks(arr, dt, g, cols) {
    for (let i = arr.length - 1; i >= 0; i--) {
      const p = arr[i];
      p.l -= dt;
      if (p.l <= 0) {
        arr.splice(i, 1);
        continue;
      }
      const px = p.x,
        py = p.y;
      p.vy += g * dt;
      p.vx *= 1 - 0.6 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const k = p.l / p.L;
      X.strokeStyle = cols(k);
      X.globalAlpha = Math.min(1, k * 1.6);
      X.lineWidth = p.w;
      X.beginPath();
      X.moveTo(px - p.vx * 0.03, py - p.vy * 0.03);
      X.lineTo(p.x, p.y);
      X.stroke();
    }
    X.globalAlpha = 1;
  }
  // ---- Porphyry Throne: living imperial court ----
  function leafShape(G, l, w) {
    G.beginPath();
    G.moveTo(0, 0);
    G.bezierCurveTo(l * 0.12, -w, l * 0.66, -w * 0.92, l, 0);
    G.bezierCurveTo(l * 0.66, w * 0.92, l * 0.12, w, 0, 0);
    G.closePath();
  }
  function laurelWreath(G, cx, cy, R0, rot, col, alpha, berries) {
    G.save();
    G.translate(cx, cy);
    G.rotate(rot);
    G.strokeStyle = col;
    G.fillStyle = col;
    G.lineCap = "round";
    const a0 = Math.PI / 2,
      a1 = -Math.PI * 0.36,
      N = 14;
    G.globalAlpha = alpha * 0.85;
    G.lineWidth = Math.max(1.2, R0 * 0.012);
    for (const m of [1, -1]) {
      G.beginPath();
      if (m > 0) G.arc(0, 0, R0, a0, a1, true);
      else G.arc(0, 0, R0, Math.PI - a0, Math.PI - a1, false);
      G.stroke();
    }
    G.globalAlpha = alpha;
    for (let i = 0; i <= N; i++) {
      const t = i / N,
        a = a0 + (a1 - a0) * t;
      for (const m of [1, -1]) {
        const an = m > 0 ? a : Math.PI - a,
          px = Math.cos(an) * R0,
          py = Math.sin(an) * R0,
          tan = m > 0 ? an - Math.PI / 2 : an + Math.PI / 2;
        const len = R0 * (0.15 + 0.085 * Math.sin(t * Math.PI)),
          wid = len * 0.31;
        for (const s of [-1, 1]) {
          G.save();
          G.translate(px, py);
          G.rotate(tan + s * (0.5 + 0.1 * Math.sin(i * 1.7 + m)));
          G.translate(R0 * 0.012 * s, 0);
          leafShape(G, len, wid);
          G.fill();
          G.restore();
        }
        if (berries && i % 3 === 1) {
          G.beginPath();
          G.arc(px + Math.cos(an) * R0 * 0.07, py + Math.sin(an) * R0 * 0.07, R0 * 0.02, 0, PI2);
          G.fill();
        }
      }
    }
    G.globalAlpha = alpha * 0.75;
    G.lineWidth = Math.max(1.4, R0 * 0.016);
    for (const s of [-1, 1]) {
      G.beginPath();
      G.moveTo(s * R0 * 0.05, R0 * 0.99);
      G.quadraticCurveTo(s * R0 * 0.22, R0 * 1.1, s * R0 * 0.27, R0 * 1.25);
      G.stroke();
    }
    G.beginPath();
    G.arc(0, R0 * 1.005, R0 * 0.045, 0, PI2);
    G.fill();
    G.restore();
  }
  // pre-rendered once per resize: the wreath and gilded leaf are bitmaps each frame, not dozens of paths and gradients
  function wreathSprite(col, R0, berries) {
    const s = Math.ceil(R0 * 3.05),
      q = Math.min(window.devicePixelRatio || 1, 1.25),
      c = document.createElement("canvas");
    c.width = c.height = Math.ceil(s * q);
    c.css = s;
    const g = c.getContext("2d");
    g.scale(q, q);
    laurelWreath(g, s / 2, s / 2, R0, 0, col, 1, berries);
    return c;
  }
  function leafSprite(dark) {
    const c = document.createElement("canvas");
    c.width = 96;
    c.height = 80;
    const g = c.getContext("2d");
    const lg = g.createLinearGradient(8, 0, 88, 0);
    lg.addColorStop(0, dark ? "#ffe7a8" : "#d8a93a");
    lg.addColorStop(1, dark ? "#d99a22" : "#a9771a");
    g.fillStyle = lg;
    g.translate(8, 40);
    leafShape(g, 80, 80 * 0.39);
    g.fill();
    g.strokeStyle = dark ? "rgba(255,247,220,.65)" : "rgba(255,246,220,.8)";
    g.lineWidth = 2.8;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(80 * 0.86, 0);
    g.stroke();
    return c;
  }
  function glowDot(hex) {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const x = c.getContext("2d"),
      r = parseInt(hex.slice(1, 3), 16),
      g = parseInt(hex.slice(3, 5), 16),
      b = parseInt(hex.slice(5, 7), 16);
    const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, `rgba(${r},${g},${b},1)`);
    gr.addColorStop(0.32, `rgba(${r},${g},${b},.55)`);
    gr.addColorStop(0.68, `rgba(${r},${g},${b},.16)`);
    gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = gr;
    x.fillRect(0, 0, 256, 256);
    return c;
  }
  function rayBurst(col, R0) {
    const s = Math.ceil(R0 * 4.8),
      c = document.createElement("canvas");
    c.width = c.height = s;
    const x = c.getContext("2d");
    x.translate(s / 2, s / 2);
    x.fillStyle = col;
    for (let i = 0; i < 48; i++) {
      const a = (i * PI2) / 48,
        w = i % 2 ? 0.021 : 0.038;
      x.beginPath();
      x.moveTo(Math.cos(a - w) * R0 * 0.55, Math.sin(a - w) * R0 * 0.55);
      x.lineTo(Math.cos(a - w * 0.3) * R0 * 2.4, Math.sin(a - w * 0.3) * R0 * 2.4);
      x.lineTo(Math.cos(a + w * 0.3) * R0 * 2.4, Math.sin(a + w * 0.3) * R0 * 2.4);
      x.lineTo(Math.cos(a + w) * R0 * 0.55, Math.sin(a + w) * R0 * 0.55);
      x.closePath();
      x.fill();
    }
    x.globalCompositeOperation = "destination-in";
    const g = x.createRadialGradient(0, 0, R0 * 0.5, 0, 0, R0 * 2.4);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.1, "rgba(0,0,0,1)");
    g.addColorStop(0.42, "rgba(0,0,0,.5)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g;
    x.fillRect(-s / 2, -s / 2, s, s);
    return c;
  }
  function porphyryDark() {
    try {
      const m = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g);
      if (m && m.length >= 3) return +m[0] * 0.299 + +m[1] * 0.587 + +m[2] * 0.114 < 128;
    } catch (e) {}
    return !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
  }
  function porMote(dark, any) {
    const z = Math.random();
    return {
      x: R(0, W),
      y: any ? R(0, H) : H + R(8, 40),
      z,
      s: (dark ? R(0.7, 2.2) : R(0.6, 1.9)) * (0.6 + z * 0.6),
      v: R(5, z > 0.7 ? 22 : 13),
      f: R(0.35, 1.1),
      o: R(0, PI2),
      sw: R(5, 20),
      a: R(0.35, 0.9),
      c: Math.random(),
    };
  }
  function porLeaf(any) {
    return {
      x: R(-30, W + 30),
      y: any ? R(0, H) : -R(30, 90),
      s: R(15, 32),
      v: R(11, 26),
      f: R(0.6, 1.35),
      o: R(0, PI2),
      amp: R(18, 46),
      r: R(-0.8, 0.8),
      vr: R(-0.35, 0.35),
      t: R(0, 6),
    };
  }
  function porGlint() {
    const d = R(1.1, 1.9);
    return { x: R(0, W), y: R(0, H), r: R(6, 15), t: R(0, d), d };
  }
  // the drawing tools handed to themes defined in other files
  const K = {
    X,
    R,
    PI2,
    cl,
    count: (...a) => count(...a),
    glow: (...a) => glow(...a),
    sparks: (...a) => sparks(...a),
    star4: (...a) => star4(...a),
    heart: (...a) => heart(...a),
    get W() {
      return W;
    },
    get H() {
      return H;
    },
    get T() {
      return T;
    },
  };
  const TH = {
    porphyry: {
      fps: 30,
      init() {
        const dark = porphyryDark(),
          M = Math.max(W, H),
          R0 = cl(Math.min(W, H) * 0.29, 108, 272);
        const blobs = dark
          ? [
              {
                c: "#7a2030",
                a: 0.62,
                r: 0.64,
                x: 0.05,
                y: 0.03,
                ax: 0.035,
                ay: 0.03,
                f: 0.11,
                o: 0,
                ba: 0.22,
              },
              {
                c: "#5c1622",
                a: 0.56,
                r: 0.6,
                x: 0.96,
                y: 0.96,
                ax: 0.03,
                ay: 0.035,
                f: 0.09,
                o: 2.1,
                ba: 0.22,
              },
              {
                c: "#c98a1e",
                a: 0.17,
                r: 0.44,
                x: 0.9,
                y: 0.05,
                ax: 0.035,
                ay: 0.03,
                f: 0.13,
                o: 1.2,
                ba: 0.3,
              },
              {
                c: "#e0a81c",
                a: 0.14,
                r: 0.42,
                x: 0.08,
                y: 0.94,
                ax: 0.03,
                ay: 0.03,
                f: 0.1,
                o: 3.7,
                ba: 0.3,
              },
              {
                c: "#8a2a3a",
                a: 0.36,
                r: 0.48,
                x: 0.54,
                y: 0.44,
                ax: 0.05,
                ay: 0.04,
                f: 0.08,
                o: 4.6,
                ba: 0.3,
              },
            ]
          : [
              {
                c: "#7a2030",
                a: 0.14,
                r: 0.64,
                x: 0.05,
                y: 0.02,
                ax: 0.035,
                ay: 0.03,
                f: 0.11,
                o: 0,
                ba: 0.22,
              },
              {
                c: "#8a2a3a",
                a: 0.1,
                r: 0.58,
                x: 0.96,
                y: 0.96,
                ax: 0.03,
                ay: 0.035,
                f: 0.09,
                o: 2.1,
                ba: 0.22,
              },
              {
                c: "#e0a81c",
                a: 0.22,
                r: 0.46,
                x: 0.9,
                y: 0.05,
                ax: 0.035,
                ay: 0.03,
                f: 0.13,
                o: 1.2,
                ba: 0.3,
              },
              {
                c: "#c9a227",
                a: 0.16,
                r: 0.44,
                x: 0.08,
                y: 0.94,
                ax: 0.03,
                ay: 0.03,
                f: 0.1,
                o: 3.7,
                ba: 0.3,
              },
              {
                c: "#e0a81c",
                a: 0.11,
                r: 0.42,
                x: 0.54,
                y: 0.44,
                ax: 0.05,
                ay: 0.04,
                f: 0.08,
                o: 4.6,
                ba: 0.35,
              },
            ];
        blobs.forEach((b) => (b.spr = glowDot(b.c)));
        const glints = Array.from({ length: Math.round(cl(W / 230, 3, 6)) }, () => porGlint());
        const bw = dark ? 170 : 230,
          base = X.createLinearGradient(0, 0, W, H),
          sg = X.createLinearGradient(-bw / 2, 0, bw / 2, 0);
        if (dark) {
          base.addColorStop(0, "#241017");
          base.addColorStop(0.5, "#170a0d");
          base.addColorStop(1, "#0b0406");
          sg.addColorStop(0, "rgba(255,214,140,0)");
          sg.addColorStop(0.5, "rgba(255,214,140,.085)");
          sg.addColorStop(1, "rgba(255,214,140,0)");
        } else {
          base.addColorStop(0, "#faf6f0");
          base.addColorStop(0.48, "#f5efe7");
          base.addColorStop(1, "#efe3d7");
          sg.addColorStop(0, "rgba(255,252,244,0)");
          sg.addColorStop(0.5, "rgba(255,253,248,.8)");
          sg.addColorStop(1, "rgba(255,252,244,0)");
        }
        return {
          dark,
          M,
          R: R0,
          cx: W * 0.5,
          cy: H * 0.44,
          blobs,
          rays: rayBurst(dark ? "#ffcf70" : "#c99a2a", R0),
          raysA: dark ? 0.085 : 0.16,
          wcol: dark ? "#ffd98a" : "#a9771a",
          wA: dark ? 0.25 : 0.28,
          wreath: wreathSprite(dark ? "#ffd98a" : "#a9771a", R0, dark),
          leafSpr: leafSprite(dark),
          mGlow: glowDot("#ffcf70"),
          gGlow: glowDot(dark ? "#ffe8b4" : "#b8860b"),
          base,
          sheenGrad: sg,
          bw,
          motes: Array.from({ length: count(17000, 36, 120) }, () => porMote(dark, true)),
          leaves: Array.from({ length: cl(Math.round(W / 160), 4, 9) }, () => porLeaf(true)),
          glints,
          baseG: glints.length,
          sp: [],
          rings: [],
          nova: 0,
          nextG: R(0.8, 2.4),
          chk: 0,
          slow: null,
          slowT: 0,
        };
      },
      burst(s) {
        s.nova = 1;
        for (let i = 0; i < 2; i++) s.rings.push({ t: -i * 0.16, d: 1.3 + i * 0.35 });
        const n = Math.round(cl(W / 14, 46, 86));
        for (let i = 0; i < n; i++) {
          const a = R(0, PI2),
            v = R(140, 600);
          s.sp.push({
            x: s.cx,
            y: s.cy,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            l: R(0.7, 1.8),
            L: 1.8,
            w: R(1.2, 2.8),
          });
        }
        for (let i = 0; i < 5; i++)
          s.glints.push({
            x: R(W * 0.15, W * 0.85),
            y: R(H * 0.15, H * 0.72),
            r: R(10, 24),
            t: -R(0, 0.5),
            d: R(1.4, 2.4),
          });
        for (let i = 0; i < 4; i++) s.leaves.push(porLeaf(false));
      },
      draw(s, dt) {
        s.chk += dt;
        if (s.chk > 0.7) {
          s.chk = 0;
          if (porphyryDark() !== s.dark) Object.assign(s, TH.porphyry.init());
        }
        const d = s.dark,
          M = s.M,
          cx = s.cx,
          cy = s.cy,
          rays = s.rays.width;
        // The velvet glows and the sunburst are soft and creep along, but cover the screen several times over:
        // they are painted small, 10 times a second, and that picture is reused for the frames in between.
        s.slowT -= dt;
        if (!s.slow || s.slowT <= 0) {
          s.slowT = 0.1;
          if (!s.slow) {
            s.slow = document.createElement("canvas");
            s.slow.width = Math.ceil(W / 2);
            s.slow.height = Math.ceil(H / 2);
          }
          const G = s.slow.getContext("2d");
          G.setTransform(s.slow.width / W, 0, 0, s.slow.height / H, 0, 0);
          G.fillStyle = s.base;
          G.fillRect(0, 0, W, H);
          // velvet glows of porphyry and candle gold, drifting like silk
          G.globalCompositeOperation = d ? "lighter" : "source-over";
          for (const b of s.blobs) {
            const x =
              W * (b.x + Math.sin(T * b.f + b.o) * b.ax + Math.sin(T * b.f * 0.6 + b.o * 1.7) * b.ax * 0.4);
            const y =
              H * (b.y + Math.cos(T * b.f * 0.83 + b.o) * b.ay + Math.cos(T * b.f * 0.5 + b.o) * b.ay * 0.4);
            const r = M * b.r * (1 + 0.05 * Math.sin(T * b.f * 0.7 + b.o));
            G.globalAlpha = cl(b.a * (1 + b.ba * Math.sin(T * b.f * 1.25 + b.o * 2)), 0, 1);
            G.drawImage(b.spr, x - r, y - r, r * 2, r * 2);
          }
          G.globalAlpha = 1;
          // slowly turning sunburst
          G.save();
          G.translate(cx, cy);
          G.rotate(T * 0.012);
          G.globalAlpha = s.raysA * (0.82 + 0.18 * Math.sin(T * 0.42 + 1));
          G.drawImage(s.rays, -rays / 2, -rays / 2, rays, rays);
          G.restore();
          G.globalAlpha = 1;
          G.globalCompositeOperation = "source-over";
        }
        X.globalCompositeOperation = "source-over";
        X.drawImage(s.slow, 0, 0, W, H);
        X.globalCompositeOperation = d ? "lighter" : "source-over";
        // coronation glow on theme switch, game end or unlock
        if (s.nova > 0) {
          s.nova = Math.max(0, s.nova - dt * 0.9);
          glow(cx, cy, M * 0.4, "#ffd98a", s.nova * (d ? 0.36 : 0.28));
        }
        // laurel wreath emblem, pre-rendered and turned as one sprite
        X.globalCompositeOperation = "source-over";
        X.save();
        X.translate(cx, cy);
        X.rotate(-T * 0.017);
        X.globalAlpha = s.wA * (0.86 + 0.14 * Math.sin(T * 0.5));
        X.drawImage(s.wreath, -s.wreath.css / 2, -s.wreath.css / 2, s.wreath.css, s.wreath.css);
        X.restore();
        X.globalAlpha = 1;
        X.globalCompositeOperation = d ? "lighter" : "source-over";
        // expanding gold rings from a burst
        for (let i = s.rings.length - 1; i >= 0; i--) {
          const q = s.rings[i];
          q.t += dt;
          if (q.t < 0) continue;
          if (q.t > q.d) {
            s.rings.splice(i, 1);
            continue;
          }
          const p = q.t / q.d;
          X.strokeStyle = d ? "#ffe2a6" : "#b8860b";
          X.globalAlpha = (1 - p) * (1 - p) * (d ? 0.75 : 0.5);
          X.lineWidth = (d ? 3.2 : 2.4) * (1 - p * 0.6);
          X.beginPath();
          X.arc(cx, cy, p * M * 0.64, 0, PI2);
          X.stroke();
        }
        X.globalAlpha = 1;
        // polished sheen sweeping across the marble
        const ph = (T * 0.055) % 1,
          bx = -W * 0.65 + ph * (W * 2.3);
        X.save();
        X.translate(bx, H * 0.5);
        X.rotate(0.52);
        X.fillStyle = s.sheenGrad;
        X.fillRect(-s.bw / 2, -H * 1.6, s.bw, H * 3.2);
        X.restore();
        X.globalCompositeOperation = "source-over";
        // gilded laurel leaves drifting down through the court
        for (const p of s.leaves) {
          p.t += dt;
          p.y += p.v * dt;
          p.x += (Math.sin(T * p.f + p.o) * p.amp + 10) * dt;
          p.r += p.vr * dt;
          if (p.y > H + 70 || p.x > W + 90) Object.assign(p, porLeaf(false));
          const fl = Math.cos(p.t * p.f * 1.5 + p.o),
            sc = 0.25 + 0.75 * Math.abs(fl),
            ls = p.s / 80;
          X.save();
          X.translate(p.x, p.y);
          X.rotate(p.r + Math.sin(p.t * p.f + p.o) * 0.5);
          X.scale(1, sc);
          X.globalAlpha = d ? 0.82 : 0.72;
          X.drawImage(s.leafSpr, -20 * ls, -40 * ls, 96 * ls, 80 * ls);
          X.restore();
        }
        X.globalAlpha = 1;
        // gold dust rising through the light
        X.globalCompositeOperation = d ? "lighter" : "source-over";
        const mc = d
          ? ["255,226,170", "255,196,96", "255,242,210", "232,168,40"]
          : ["168,116,18", "196,144,30", "214,170,60", "142,82,16"];
        for (const p of s.motes) {
          p.y -= p.v * dt;
          p.x += Math.sin(T * p.f + p.o) * p.sw * dt;
          if (p.y < -8) {
            p.y = H + R(4, 26);
            p.x = R(0, W);
          }
          if (p.x < -8) p.x = W + 8;
          else if (p.x > W + 8) p.x = -8;
          const tw = 0.35 + 0.65 * Math.abs(Math.sin(T * (0.5 + p.f) + p.o)),
            al = p.a * tw * (d ? 0.95 : 0.72),
            c = mc[(p.c * (mc.length - 0.001)) | 0];
          if (d && p.z > 0.86) {
            const gr = p.s * 6.5;
            X.globalAlpha = al * 0.35;
            X.drawImage(s.mGlow, p.x - gr, p.y - gr, gr * 2, gr * 2);
            X.globalAlpha = 1;
          }
          X.fillStyle = `rgba(${c},${al})`;
          X.beginPath();
          X.arc(p.x, p.y, p.s, 0, PI2);
          X.fill();
        }
        X.globalAlpha = 1;
        // twinkling glints
        s.nextG -= dt;
        if (s.nextG <= 0) {
          s.nextG = R(1, 3);
          if (s.glints.length < s.baseG + 6) s.glints.push(porGlint());
        }
        for (let i = s.glints.length - 1; i >= 0; i--) {
          const q = s.glints[i];
          q.t += dt;
          if (q.t > q.d) {
            if (s.glints.length > s.baseG) {
              s.glints.splice(i, 1);
              continue;
            }
            q.t = -R(0.2, 2.8);
            q.x = R(0, W);
            q.y = R(0, H);
            q.r = R(6, 15);
            q.d = R(1.1, 1.9);
            continue;
          }
          if (q.t < 0) continue;
          const k = q.t / q.d,
            a = Math.sin(k * Math.PI),
            gr = q.r * 3.2;
          X.globalAlpha = (d ? 0.34 : 0.2) * a;
          X.drawImage(s.gGlow, q.x - gr, q.y - gr, gr * 2, gr * 2);
          X.globalAlpha = 1;
          X.fillStyle = d ? "#fff0c8" : "#a9771a";
          star4(q.x, q.y, q.r * (0.55 + 0.45 * a), a * (d ? 0.95 : 0.85));
        }
        // sparks thrown out by a burst
        if (s.sp.length) {
          if (d) X.globalCompositeOperation = "lighter";
          sparks(s.sp, dt, -55, (k) =>
            d
              ? k > 0.55
                ? "#ffe9b8"
                : k > 0.25
                  ? "#ffc861"
                  : "#e09a2a"
              : k > 0.55
                ? "#c9971a"
                : k > 0.3
                  ? "#b07d12"
                  : "#8e5f08",
          );
        }
        X.globalCompositeOperation = "source-over";
        X.globalAlpha = 1;
      },
    },
    assassin: {
      init() {
        return {
          smoke: Array.from({ length: 7 }, () => ({
            x: R(0, W),
            y: R(0, H),
            r: R(160, 380),
            vx: R(-8, 8),
            vy: R(-5, 5),
            c: Math.random() < 0.5 ? "#5a0d1a" : "#2a2732",
          })),
          ash: Array.from({ length: count(14000, 30, 90) }, () => ({
            x: R(0, W),
            y: R(0, H),
            s: R(0.6, 1.8),
            v: R(6, 20),
            w: R(0, PI2),
          })),
          slash: null,
          next: R(1.5, 4),
          eyes: null,
          eyeT: R(6, 12),
          drops: [],
        };
      },
      burst(s) {
        for (let i = 0; i < 3; i++)
          setTimeout(() => {
            s.slash = mkSlash();
            s.next = R(4, 8);
          }, i * 260);
      },
      draw(s, dt) {
        X.fillStyle = "#09090c";
        X.fillRect(0, 0, W, H);
        X.globalCompositeOperation = "lighter";
        for (const m of s.smoke) {
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.x < -m.r) m.x = W + m.r;
          if (m.x > W + m.r) m.x = -m.r;
          if (m.y < -m.r) m.y = H + m.r;
          if (m.y > H + m.r) m.y = -m.r;
          glow(m.x, m.y, m.r, m.c, 0.55);
        }
        X.globalCompositeOperation = "source-over";
        X.fillStyle = "#b7aab0";
        for (const a of s.ash) {
          a.y += a.v * dt;
          a.w += dt;
          a.x += Math.sin(a.w) * 8 * dt;
          if (a.y > H + 4) {
            a.y = -4;
            a.x = R(0, W);
          }
          X.globalAlpha = 0.25;
          X.fillRect(a.x, a.y, a.s, a.s);
        }
        X.globalAlpha = 1;
        // glowing eyes in the dark
        s.eyeT -= dt;
        if (!s.eyes && s.eyeT <= 0) {
          const side = Math.random() < 0.5;
          s.eyes = {
            x: side ? R(W * 0.04, W * 0.2) : R(W * 0.8, W * 0.96),
            y: R(H * 0.25, H * 0.85),
            t: 0,
            d: R(3.5, 5.5),
            sz: R(0.8, 1.3),
          };
        }
        if (s.eyes) {
          const e = s.eyes;
          e.t += dt;
          const p = e.t / e.d;
          if (p >= 1) {
            s.eyes = null;
            s.eyeT = R(10, 18);
          } else {
            let a = p < 0.2 ? p / 0.2 : p > 0.8 ? (1 - p) / 0.2 : 1;
            const bl = e.t % 2.1 < 0.12;
            const sp = 13 * e.sz;
            for (const dx of [-sp, sp]) {
              glow(e.x + dx, e.y, 16 * e.sz, "#ff2a46", a * 0.6);
              X.fillStyle = "#ff6b7d";
              X.globalAlpha = a;
              X.beginPath();
              X.ellipse(e.x + dx, e.y, 5 * e.sz, bl ? 0.4 : 2.2 * e.sz, dx < 0 ? 0.18 : -0.18, 0, PI2);
              X.fill();
            }
            X.globalAlpha = 1;
          }
        }
        // blade slash
        s.next -= dt;
        if (!s.slash && s.next <= 0) {
          s.slash = mkSlash();
          s.next = R(5, 9);
        }
        if (s.slash) {
          const k = s.slash;
          k.t += dt;
          const p = cl(k.t / 0.22, 0, 1),
            f = k.t < 0.22 ? 1 : Math.max(0, 1 - (k.t - 0.22) / 0.9);
          const ex = k.x1 + (k.x2 - k.x1) * p,
            ey = k.y1 + (k.y2 - k.y1) * p;
          X.lineCap = "round";
          X.strokeStyle = "#ff2a46";
          X.globalAlpha = f * 0.35;
          X.lineWidth = 14;
          X.beginPath();
          X.moveTo(k.x1, k.y1);
          X.lineTo(ex, ey);
          X.stroke();
          X.strokeStyle = "#ffe3e8";
          X.globalAlpha = f;
          X.lineWidth = 2.2;
          X.beginPath();
          X.moveTo(k.x1, k.y1);
          X.lineTo(ex, ey);
          X.stroke();
          X.globalAlpha = 1;
          if (k.t > 0.22 && !k.dropped) {
            k.dropped = 1;
            for (let i = 0; i < 14; i++) {
              const q = Math.random();
              s.drops.push({
                x: k.x1 + (k.x2 - k.x1) * q,
                y: k.y1 + (k.y2 - k.y1) * q,
                vx: R(-20, 20),
                vy: R(-10, 30),
                l: R(0.8, 1.6),
                L: 1.6,
                w: R(1, 2.4),
              });
            }
          }
          if (k.t > 1.2) s.slash = null;
        }
        sparks(s.drops, dt, 260, (k) => (k > 0.5 ? "#ff4d63" : "#7a0e1d"));
      },
    },
    forge: {
      init() {
        return {
          em: Array.from({ length: count(16000, 30, 80) }, () => emb(true)),
          sp: [],
          next: R(1, 3),
          flash: null,
        };
      },
      burst(s) {
        for (let i = 0; i < 3; i++) strike(s, R(W * 0.2, W * 0.8), H * R(0.8, 0.95), 70);
      },
      draw(s, dt) {
        X.fillStyle = "#110c09";
        X.fillRect(0, 0, W, H);
        const pulse = 0.55 + 0.2 * Math.sin(T * 1.7) + 0.08 * Math.sin(T * 5.3);
        let g = X.createLinearGradient(0, H, 0, H * 0.35);
        g.addColorStop(0, `rgba(255,110,30,${0.32 * pulse})`);
        g.addColorStop(0.5, `rgba(160,40,10,${0.12 * pulse})`);
        g.addColorStop(1, "transparent");
        X.fillStyle = g;
        X.fillRect(0, 0, W, H);
        glow(W * 0.5, H * 1.05, Math.max(W, H) * 0.55, "#ff7a1e", 0.35 * pulse);
        X.globalCompositeOperation = "lighter";
        for (const e of s.em) {
          e.y -= e.v * dt;
          e.x += Math.sin(T * e.f + e.o) * e.sw * dt;
          e.l -= dt * e.dl;
          if (e.y < -10 || e.l <= 0) Object.assign(e, emb(false));
          const fl = 0.6 + 0.4 * Math.sin(T * e.f * 3 + e.o);
          const c = e.l > 0.6 ? "255,214,120" : e.l > 0.3 ? "255,140,40" : "210,60,20";
          X.fillStyle = `rgba(${c},${Math.min(1, e.l * 1.5) * fl})`;
          X.beginPath();
          X.arc(e.x, e.y, e.s, 0, PI2);
          X.fill();
          glow(e.x, e.y, e.s * 5, `rgba(${c},1)`, 0.12 * fl);
        }
        s.next -= dt;
        if (s.next <= 0) {
          s.next = R(2.5, 5.5);
          strike(s, R(W * 0.15, W * 0.85), H * R(0.82, 0.97), 28);
        }
        if (s.flash) {
          s.flash.t += dt;
          const a = Math.max(0, 1 - s.flash.t / 0.5);
          glow(s.flash.x, s.flash.y, 150, "#ffd28a", a * 0.7);
          if (a <= 0) s.flash = null;
        }
        sparks(s.sp, dt, 520, (k) => (k > 0.6 ? "#fff2c4" : k > 0.3 ? "#ffb14a" : "#ff5a1a"));
        X.globalCompositeOperation = "source-over";
      },
    },
    martyr: {
      init() {
        return {
          fe: Array.from({ length: Math.round(cl(W / 140, 5, 12)) }, () => feather(true)),
          mo: Array.from({ length: count(15000, 30, 80) }, () => ({
            x: R(0, W),
            y: R(0, H),
            s: R(0.6, 2),
            v: R(3, 10),
            o: R(0, PI2),
          })),
          flash: 0,
        };
      },
      burst(s) {
        s.flash = 1;
        for (let i = 0; i < 6; i++) s.fe.push(feather(false, true));
      },
      draw(s, dt) {
        let g = X.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, "#fffaf0");
        g.addColorStop(1, "#f6eedb");
        X.fillStyle = g;
        X.fillRect(0, 0, W, H);
        const cx = W * 0.5,
          cy = -H * 0.12,
          L = Math.hypot(W, H) * 1.1;
        X.save();
        X.translate(cx, cy);
        X.rotate(Math.sin(T * 0.07) * 0.12);
        for (let i = 0; i < 11; i++) {
          const a = Math.PI * 0.18 + i * ((Math.PI * 0.64) / 10),
            w = 0.045 + 0.02 * Math.sin(T * 0.5 + i * 1.7),
            al = 0.07 + 0.05 * Math.sin(T * 0.4 + i * 2.3);
          g = X.createLinearGradient(0, 0, Math.cos(a) * L, Math.sin(a) * L);
          g.addColorStop(0, `rgba(255,226,140,${al + 0.08})`);
          g.addColorStop(1, "rgba(255,226,140,0)");
          X.fillStyle = g;
          X.beginPath();
          X.moveTo(0, 0);
          X.lineTo(Math.cos(a - w) * L, Math.sin(a - w) * L);
          X.lineTo(Math.cos(a + w) * L, Math.sin(a + w) * L);
          X.closePath();
          X.fill();
        }
        X.restore();
        // halo
        const hr = Math.min(W, H) * 0.16,
          hy = H * 0.05;
        X.strokeStyle = "#e9c45a";
        X.lineWidth = 3;
        X.globalAlpha = 0.22 + 0.08 * Math.sin(T * 1.3);
        X.beginPath();
        X.ellipse(cx, hy, hr, hr * 0.28, 0, 0, PI2);
        X.stroke();
        X.globalAlpha = 1;
        glow(cx, hy, hr * 1.4, "#fff1c0", 0.5);
        X.fillStyle = "#d8b24a";
        for (const m of s.mo) {
          m.y -= m.v * dt;
          m.x += Math.sin(T * 0.6 + m.o) * 4 * dt;
          if (m.y < -4) {
            m.y = H + 4;
            m.x = R(0, W);
          }
          X.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(T * 1.5 + m.o));
          X.beginPath();
          X.arc(m.x, m.y, m.s, 0, PI2);
          X.fill();
        }
        X.globalAlpha = 1;
        for (let i = s.fe.length - 1; i >= 0; i--) {
          const f = s.fe[i];
          f.t += dt;
          f.y += f.v * dt;
          const sw = Math.sin(f.t * f.f + f.o);
          f.x += sw * f.amp * dt;
          if (f.y > H + 60) {
            if (f.extra) {
              s.fe.splice(i, 1);
              continue;
            }
            Object.assign(f, feather(false));
          }
          drawFeather(f.x, f.y, f.s, sw * 0.7 + f.r, Math.cos(f.t * f.f * 0.5 + f.o));
        }
        if (s.flash > 0) {
          s.flash = Math.max(0, s.flash - dt * 0.8);
          X.fillStyle = `rgba(255,248,220,${s.flash * 0.8})`;
          X.fillRect(0, 0, W, H);
        }
      },
    },
    escort: {
      init() {
        return { gl: [], next: 0.5, crest: crestPat(), bw: cl(W * 0.065, 44, 92), beam: R(0, 1) };
      },
      burst(s) {
        for (let i = 0; i < 26; i++)
          s.gl.push({ x: R(0, W), y: R(0, H), t: -R(0, 1), d: R(0.7, 1.3), r: R(6, 16) });
      },
      draw(s, dt) {
        let g = X.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, "#0b1634");
        g.addColorStop(1, "#060c1d");
        X.fillStyle = g;
        X.fillRect(0, 0, W, H);
        if (s.crest) {
          X.globalAlpha = 0.06;
          X.fillStyle = X.createPattern(s.crest, "repeat");
          X.save();
          X.translate(0, (T * 4) % 60);
          X.fillRect(0, -60, W, H + 60);
          X.restore();
          X.globalAlpha = 1;
        }
        // sweeping light beam
        s.beam = (s.beam + dt * 0.035) % 1;
        const bx = -W * 0.4 + s.beam * W * 1.8;
        X.save();
        X.translate(bx, 0);
        X.rotate(0.35);
        g = X.createLinearGradient(-120, 0, 120, 0);
        g.addColorStop(0, "rgba(120,160,255,0)");
        g.addColorStop(0.5, "rgba(150,185,255,.09)");
        g.addColorStop(1, "rgba(120,160,255,0)");
        X.fillStyle = g;
        X.fillRect(-120, -H, 240, H * 3);
        X.restore();
        if (W >= 640 && document.body.dataset.screen !== "game") {
          banner(W * 0.045, s.bw, 0);
          banner(W * 0.955 - s.bw, s.bw, 1.3);
        }
        s.next -= dt;
        if (s.next <= 0) {
          s.next = R(0.25, 0.8);
          s.gl.push({ x: R(0, W), y: R(0, H), t: 0, d: R(0.8, 1.4), r: R(5, 12) });
        }
        X.fillStyle = "#fff6d6";
        for (let i = s.gl.length - 1; i >= 0; i--) {
          const q = s.gl[i];
          q.t += dt;
          if (q.t > q.d) {
            s.gl.splice(i, 1);
            continue;
          }
          if (q.t < 0) continue;
          const p = q.t / q.d,
            a = Math.sin(p * Math.PI);
          glow(q.x, q.y, q.r * 2.2, "#f0cf63", a * 0.35);
          X.fillStyle = "#fff6d6";
          star4(q.x, q.y, q.r * a, a);
        }
      },
    },
    cupid: {
      init() {
        return {
          h: Array.from({ length: count(22000, 14, 40) }, () => hrt(true)),
          pe: Array.from({ length: count(26000, 10, 30) }, () => petal(true)),
          bo: Array.from({ length: 8 }, () => ({ x: R(0, W), y: R(0, H), r: R(50, 140), o: R(0, PI2) })),
          ar: null,
          next: R(3, 6),
          tr: [],
        };
      },
      burst(s) {
        for (let i = 0; i < 40; i++) {
          const a = R(0, PI2),
            v = R(80, 320);
          s.tr.push({
            x: W / 2,
            y: H / 2,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            l: R(1, 2),
            L: 2,
            s: R(6, 14),
            h: 1,
          });
        }
      },
      draw(s, dt) {
        let g = X.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, "#fff6f9");
        g.addColorStop(1, "#ffe6ee");
        X.fillStyle = g;
        X.fillRect(0, 0, W, H);
        for (const b of s.bo) {
          glow(b.x + Math.sin(T * 0.2 + b.o) * 30, b.y + Math.cos(T * 0.17 + b.o) * 24, b.r, "#ffb3cb", 0.35);
        }
        for (const p of s.pe) {
          p.y += p.v * dt;
          p.x += Math.sin(T * 0.8 + p.o) * 18 * dt;
          p.r += p.vr * dt;
          if (p.y > H + 20) Object.assign(p, petal(false));
          X.save();
          X.translate(p.x, p.y);
          X.rotate(p.r);
          X.scale(Math.cos(T * 1.6 + p.o), 1);
          X.fillStyle = p.c;
          X.globalAlpha = 0.75;
          X.beginPath();
          X.ellipse(0, 0, p.s, p.s * 0.6, 0, 0, PI2);
          X.fill();
          X.restore();
        }
        X.globalAlpha = 1;
        for (const h of s.h) {
          h.y -= h.v * dt;
          h.x += Math.sin(T * h.f + h.o) * h.sw * dt;
          if (h.y < -30) Object.assign(h, hrt(false));
          const fade = cl(h.y / (H * 0.25), 0, 1);
          X.save();
          X.translate(h.x, h.y);
          X.rotate(Math.sin(T * h.f + h.o) * 0.25);
          X.fillStyle = h.c;
          X.globalAlpha = h.a * fade;
          heart(0, -h.s / 2, h.s);
          X.fill();
          X.restore();
        }
        X.globalAlpha = 1;
        s.next -= dt;
        if (!s.ar && s.next <= 0) {
          const lr = Math.random() < 0.5;
          s.ar = {
            x: lr ? -80 : W + 80,
            y: R(H * 0.2, H * 0.7),
            vx: (lr ? 1 : -1) * R(520, 720),
            vy: R(-60, -20),
            g: 60,
          };
          s.next = R(6, 11);
        }
        if (s.ar) {
          const a = s.ar;
          a.vy += a.g * dt;
          a.x += a.vx * dt;
          a.y += a.vy * dt;
          s.tr.push({
            x: a.x,
            y: a.y,
            vx: R(-15, 15),
            vy: R(-15, 15),
            l: 0.9,
            L: 0.9,
            s: R(3, 6),
            h: Math.random() < 0.3,
          });
          const ang = Math.atan2(a.vy, a.vx);
          X.save();
          X.translate(a.x, a.y);
          X.rotate(ang);
          X.strokeStyle = "#a0522d";
          X.lineWidth = 2.5;
          X.beginPath();
          X.moveTo(-70, 0);
          X.lineTo(0, 0);
          X.stroke();
          X.fillStyle = "#e0457b";
          X.save();
          X.translate(16, 0);
          X.rotate(-Math.PI / 2);
          heart(0, -14, 15);
          X.fill();
          X.restore();
          X.fillStyle = "#ffd3e1";
          for (const sgn of [-1, 1]) {
            X.beginPath();
            X.moveTo(-70, 0);
            X.lineTo(-58, 0);
            X.lineTo(-66, sgn * 9);
            X.lineTo(-78, sgn * 9);
            X.closePath();
            X.fill();
          }
          X.restore();
          if (a.x < -120 || a.x > W + 120) s.ar = null;
        }
        for (let i = s.tr.length - 1; i >= 0; i--) {
          const p = s.tr[i];
          p.l -= dt;
          if (p.l <= 0) {
            s.tr.splice(i, 1);
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 1 - 1.5 * dt;
          p.vy *= 1 - 1.5 * dt;
          const k = p.l / p.L;
          X.globalAlpha = k;
          if (p.h) {
            X.fillStyle = "#ff5f95";
            heart(p.x, p.y - p.s / 2, p.s);
          } else {
            X.fillStyle = "#fff";
            X.beginPath();
            X.arc(p.x, p.y, p.s * 0.35, 0, PI2);
          }
          X.fill();
        }
        X.globalAlpha = 1;
      },
    },
    joker: {
      init() {
        return {
          pat: harle(),
          su: Array.from({ length: count(26000, 12, 34) }, () => suit(true)),
          cf: Array.from({ length: count(18000, 20, 60) }, () => conf(true)),
          card: null,
          next: R(3, 6),
        };
      },
      burst(s) {
        for (let i = 0; i < 120; i++) {
          const a = R(-Math.PI * 0.95, -Math.PI * 0.05),
            v = R(250, 700),
            c = conf(false);
          c.x = W / 2;
          c.y = H;
          c.vx = Math.cos(a) * v;
          c.vy = Math.sin(a) * v;
          c.boom = 1;
          s.cf.push(c);
        }
      },
      draw(s, dt) {
        let g = X.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, "#1d0c33");
        g.addColorStop(1, "#0c0616");
        X.fillStyle = g;
        X.fillRect(0, 0, W, H);
        if (s.pat) {
          X.globalAlpha = 0.08;
          X.fillStyle = X.createPattern(s.pat, "repeat");
          X.save();
          X.translate((T * 6) % 64, (T * 6) % 64);
          X.fillRect(-64, -64, W + 64, H + 64);
          X.restore();
          X.globalAlpha = 1;
        }
        glow(W * 0.85, H * 0.1, Math.max(W, H) * 0.4, "#5ce0a0", 0.12 + 0.05 * Math.sin(T * 0.8));
        glow(W * 0.1, H * 0.9, Math.max(W, H) * 0.45, "#9b5cff", 0.18 + 0.05 * Math.sin(T * 0.6 + 2));
        X.textAlign = "center";
        X.textBaseline = "middle";
        for (const u of s.su) {
          u.y += u.v * dt;
          u.r += u.vr * dt;
          if (u.y > H + 40) Object.assign(u, suit(false));
          X.save();
          X.translate(u.x, u.y);
          X.rotate(u.r);
          X.scale(Math.cos(T * u.f + u.o), 1);
          X.globalAlpha = 0.5;
          X.fillStyle = u.c;
          X.font = `${u.s}px "Segoe UI Symbol","DejaVu Sans",serif`;
          X.fillText(u.g, 0, 0);
          X.restore();
        }
        X.globalAlpha = 1;
        for (let i = s.cf.length - 1; i >= 0; i--) {
          const c = s.cf[i];
          if (c.boom) {
            c.vy += 500 * dt;
            c.vx *= 1 - 0.9 * dt;
            c.l -= dt;
            if (c.l <= 0) {
              s.cf.splice(i, 1);
              continue;
            }
          } else {
            c.vy = c.v;
          }
          c.x += (c.vx || Math.sin(T * c.f + c.o) * 20) * dt;
          c.y += c.vy * dt;
          c.r += c.vr * dt;
          if (!c.boom && c.y > H + 10) Object.assign(c, conf(false));
          X.save();
          X.translate(c.x, c.y);
          X.rotate(c.r);
          X.scale(1, Math.cos(T * c.f * 2 + c.o));
          X.fillStyle = c.c;
          X.globalAlpha = 0.85;
          X.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
          X.restore();
        }
        X.globalAlpha = 1;
        s.next -= dt;
        if (!s.card && s.next <= 0) {
          const lr = Math.random() < 0.5;
          s.card = {
            x: lr ? -60 : W + 60,
            y: R(H * 0.25, H * 0.75),
            vx: (lr ? 1 : -1) * R(140, 220),
            r: R(-0.3, 0.3),
            t: 0,
          };
          s.next = R(7, 12);
        }
        if (s.card) {
          const c = s.card;
          c.t += dt;
          c.x += c.vx * dt;
          const fl = Math.cos(c.t * 2.2);
          X.save();
          X.translate(c.x, c.y + Math.sin(c.t * 2) * 18);
          X.rotate(c.r + Math.sin(c.t) * 0.2);
          X.scale(fl, 1);
          const w = 64,
            h = 92;
          X.globalAlpha = 0.9;
          X.fillStyle = fl > 0 ? "#fffaf0" : "#5a26a8";
          rr(-w / 2, -h / 2, w, h, 8);
          X.fill();
          X.lineWidth = 2;
          X.strokeStyle = "#7dffb0";
          X.stroke();
          if (fl > 0) {
            X.fillStyle = "#7b3fc4";
            X.font = 'bold 34px "Cinzel Decorative",Georgia,serif';
            X.fillText("J", 0, 2);
            X.font = '14px "Segoe UI Symbol","DejaVu Sans",serif';
            X.fillStyle = "#c0192d";
            X.fillText("♥", -w / 2 + 11, -h / 2 + 13);
            X.fillStyle = "#150a25";
            X.fillText("♠", w / 2 - 11, h / 2 - 13);
          } else {
            X.strokeStyle = "#7dffb066";
            for (let k = -3; k <= 3; k++) {
              X.beginPath();
              X.moveTo(-w / 2, k * 14);
              X.lineTo(0, k * 14 - 24);
              X.lineTo(w / 2, k * 14);
              X.stroke();
            }
          }
          X.restore();
          X.globalAlpha = 1;
          if (c.x < -120 || c.x > W + 120) s.card = null;
        }
      },
    },
    story: {
      init() {
        return {
          stars: Array.from({ length: count(9000, 40, 140) }, () => ({
            x: R(0, W),
            y: R(0, H * 0.5),
            r: R(0.4, 1.4),
            p: R(0, PI2),
          })),
          clouds: Array.from({ length: 5 }, (_, i) => ({
            x: R(0, W),
            y: H * (0.12 + i * 0.07),
            w: R(W * 0.2, W * 0.45),
            v: R(4, 12),
          })),
          embers: Array.from({ length: count(16000, 30, 90) }, () => ({
            x: R(0, W),
            y: R(H * 0.6, H),
            v: R(16, 46),
            w: R(0, PI2),
            s: R(0.8, 2.4),
          })),
          smoke: Array.from({ length: 4 }, (_, i) => ({ x: W * (0.12 + i * 0.26), p: R(0, PI2) })),
        };
      },
      burst(s) {
        for (let i = 0; i < 60; i++)
          s.embers.push({
            x: R(W * 0.2, W * 0.8),
            y: H + 6,
            v: R(60, 160),
            w: R(0, PI2),
            s: R(1, 3),
            tmp: 1,
          });
      },
      draw(s, dt) {
        const sk = X.createLinearGradient(0, 0, 0, H);
        sk.addColorStop(0, "#1c0e3e");
        sk.addColorStop(0.35, "#6a2266");
        sk.addColorStop(0.58, "#d8563a");
        sk.addColorStop(0.74, "#ffb05a");
        sk.addColorStop(1, "#2a0e14");
        X.fillStyle = sk;
        X.fillRect(0, 0, W, H);
        for (const t of s.stars) {
          X.globalAlpha = 0.35 + 0.35 * Math.sin(T * 1.3 + t.p);
          X.fillStyle = "#fff";
          X.fillRect(t.x, t.y, t.r, t.r);
        }
        X.globalAlpha = 1;
        // the low sun
        glow(W * 0.5, H * 0.66, Math.max(W, H) * 0.42, "#ffe08a", 0.55 + 0.05 * Math.sin(T * 0.7));
        // clouds
        X.fillStyle = "rgba(255,200,220,.18)";
        for (const c of s.clouds) {
          c.x += c.v * dt;
          if (c.x - c.w > W) c.x = -c.w;
          X.beginPath();
          X.ellipse(c.x, c.y, c.w / 2, 14, 0, 0, PI2);
          X.fill();
        }
        // Olympus on the right, far hills, the castle on the left
        X.fillStyle = "#4a3466";
        X.beginPath();
        X.moveTo(W * 0.6, H * 0.72);
        X.lineTo(W * 0.8, H * 0.28);
        X.lineTo(W * 0.85, H * 0.34);
        X.lineTo(W * 0.9, H * 0.22);
        X.lineTo(W * 1.05, H * 0.6);
        X.lineTo(W, H * 0.72);
        X.fill();
        X.fillStyle = "#efe6ff";
        X.beginPath();
        X.moveTo(W * 0.8, H * 0.28);
        X.lineTo(W * 0.83, H * 0.34);
        X.lineTo(W * 0.85, H * 0.33);
        X.lineTo(W * 0.88, H * 0.27);
        X.lineTo(W * 0.9, H * 0.22);
        X.lineTo(W * 0.93, H * 0.3);
        X.lineTo(W * 0.85, H * 0.34);
        X.lineTo(W * 0.82, H * 0.31);
        X.fill();
        glow(W * 0.9, H * 0.19, 60, "#ffe9a8", 0.3 + 0.1 * Math.sin(T));
        X.fillStyle = "#3a1e3c";
        X.beginPath();
        X.moveTo(0, H * 0.78);
        for (let x = 0; x <= W; x += W / 8) X.lineTo(x, H * (0.73 + 0.03 * Math.sin((x / W) * 7 + 1)));
        X.lineTo(W, H);
        X.lineTo(0, H);
        X.fill();
        const cx = W * 0.18,
          cy = H * 0.74,
          u = Math.min(W, H) * 0.007;
        X.fillStyle = "#1e0e1c";
        X.fillRect(cx - 12 * u, cy - 10 * u, 24 * u, 10 * u);
        X.fillRect(cx - 14 * u, cy - 16 * u, 5 * u, 16 * u);
        X.fillRect(cx + 9 * u, cy - 16 * u, 5 * u, 16 * u);
        X.fillRect(cx - 3 * u, cy - 22 * u, 6 * u, 22 * u);
        for (let i = -1; i <= 1; i += 2) {
          X.fillStyle = i < 0 ? "#c0192d" : "#2d56c8";
          const fx = cx + i * 11.5 * u,
            wv = Math.sin(T * 3 + i) * u;
          X.beginPath();
          X.moveTo(fx, cy - 22 * u);
          X.lineTo(fx + 6 * u, cy - 21 * u + wv);
          X.lineTo(fx, cy - 19 * u);
          X.fill();
          X.fillStyle = "#1e0e1c";
          X.fillRect(fx - 0.3 * u, cy - 22 * u, 0.6 * u, 6 * u);
        }
        // smoke of war
        for (const m of s.smoke) {
          for (let k = 0; k < 4; k++) {
            const q = (T * 0.08 + k / 4 + m.p) % 1;
            X.globalAlpha = 0.22 * (1 - q);
            X.fillStyle = "#2a1824";
            X.beginPath();
            X.arc(m.x + Math.sin(q * 6 + m.p) * 20, H * 0.76 - q * H * 0.4, 20 + q * 60, 0, PI2);
            X.fill();
          }
        }
        X.globalAlpha = 1;
        // the ground and the glowing cracks of the underworld
        X.fillStyle = "#140810";
        X.beginPath();
        X.moveTo(0, H * 0.86);
        X.quadraticCurveTo(W * 0.5, H * 0.8, W, H * 0.86);
        X.lineTo(W, H);
        X.lineTo(0, H);
        X.fill();
        const hp = 0.6 + 0.4 * Math.sin(T * 1.7);
        glow(W * 0.5, H * 1.02, Math.max(W, H) * 0.3, "#ff4a1a", 0.45 * hp);
        X.strokeStyle = `rgba(255,120,40,${0.5 + 0.4 * hp})`;
        X.lineWidth = 2;
        X.beginPath();
        X.moveTo(W * 0.3, H);
        X.lineTo(W * 0.38, H * 0.93);
        X.lineTo(W * 0.44, H * 0.95);
        X.lineTo(W * 0.5, H * 0.9);
        X.lineTo(W * 0.56, H * 0.94);
        X.lineTo(W * 0.63, H * 0.91);
        X.lineTo(W * 0.7, H);
        X.stroke();
        X.globalCompositeOperation = "lighter";
        for (let i = s.embers.length - 1; i >= 0; i--) {
          const e = s.embers[i];
          e.y -= e.v * dt;
          e.w += dt * 2;
          e.x += Math.sin(e.w) * 10 * dt;
          if (e.y < H * 0.35) {
            if (e.tmp) {
              s.embers.splice(i, 1);
              continue;
            }
            e.y = H + 4;
            e.x = R(0, W);
          }
          X.globalAlpha = Math.min(1, (e.y - H * 0.35) / (H * 0.3));
          X.fillStyle = "#ffb04a";
          X.fillRect(e.x, e.y, e.s, e.s);
        }
        X.globalAlpha = 1;
        X.globalCompositeOperation = "source-over";
      },
    },
    ascended: {
      init() {
        const n = count(5000, 90, 260);
        return {
          st: Array.from({ length: n }, () => ({ x: R(0, W), y: R(0, H), z: R(0.2, 1), o: R(0, PI2) })),
          sh: [],
          next: R(2, 4),
          nova: 0,
        };
      },
      burst(s) {
        s.nova = 1;
      },
      draw(s, dt) {
        X.fillStyle = "#05040c";
        X.fillRect(0, 0, W, H);
        X.globalCompositeOperation = "lighter";
        const M = Math.max(W, H);
        const hues = [
          [260, 0.3],
          [190, 0.22],
          [45, 0.16],
        ];
        hues.forEach(([h, a], i) => {
          const x = W * (0.5 + 0.38 * Math.sin(T * 0.05 + i * 2.1)),
            y = H * (0.5 + 0.32 * Math.cos(T * 0.04 + i * 1.7));
          glow(x, y, M * 0.55, `hsl(${h + 20 * Math.sin(T * 0.1 + i)},90%,55%)`, a);
        });
        for (const p of s.st) {
          p.x -= p.z * 6 * dt;
          if (p.x < 0) p.x += W;
          const tw = 0.45 + 0.55 * Math.abs(Math.sin(T * (0.6 + p.z) + p.o));
          X.fillStyle = p.z > 0.8 ? "#fff3d0" : "#dfe4ff";
          X.globalAlpha = tw * p.z;
          X.fillRect(p.x, p.y, p.z * 1.8, p.z * 1.8);
        }
        X.globalAlpha = 1;
        // sacred geometry with the six deities in orbit
        const cx = W / 2,
          cy = H * 0.46,
          R0 = Math.min(W, H) * 0.36;
        X.strokeStyle = "#ffd36b";
        X.lineWidth = 1.2;
        X.save();
        X.translate(cx, cy);
        X.rotate(T * 0.04);
        X.globalAlpha = 0.16;
        for (const k of [1, 0.82, 0.5]) {
          X.beginPath();
          X.arc(0, 0, R0 * k, 0, PI2);
          X.stroke();
        }
        X.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * PI2) / 6;
          X.moveTo(Math.cos(a) * R0 * 0.82, Math.sin(a) * R0 * 0.82);
          X.lineTo(Math.cos(a + PI2 / 3) * R0 * 0.82, Math.sin(a + PI2 / 3) * R0 * 0.82);
        }
        X.stroke();
        X.restore();
        X.save();
        X.translate(cx, cy);
        X.rotate(-T * 0.07);
        X.globalAlpha = 0.12;
        X.setLineDash([4, 10]);
        X.beginPath();
        X.arc(0, 0, R0 * 1.12, 0, PI2);
        X.stroke();
        X.setLineDash([]);
        X.restore();
        const cols = ["#c0192d", "#e07a12", "#b8860b", "#2d56c8", "#d63a76", "#7b3fc4"];
        cols.forEach((c, i) => {
          const a = T * 0.12 + (i * PI2) / 6,
            x = cx + Math.cos(a) * R0,
            y = cy + Math.sin(a) * R0;
          glow(x, y, 26, c, 0.9);
          X.globalAlpha = 0.9;
          X.fillStyle = "#fff";
          X.beginPath();
          X.arc(x, y, 2.4, 0, PI2);
          X.fill();
          X.globalAlpha = 1;
        });
        glow(cx, cy, R0 * 0.45, "#ffd36b", 0.18 + 0.06 * Math.sin(T * 1.1));
        s.next -= dt;
        if (s.next <= 0) {
          s.next = R(3, 7);
          const a = R(0.3, 0.7);
          s.sh.push({
            x: R(W * 0.2, W * 1.1),
            y: R(-20, H * 0.4),
            vx: -Math.cos(a) * R(600, 900),
            vy: Math.sin(a) * R(600, 900),
            l: 0.9,
          });
        }
        X.lineCap = "round";
        for (let i = s.sh.length - 1; i >= 0; i--) {
          const q = s.sh[i];
          q.l -= dt;
          if (q.l <= 0) {
            s.sh.splice(i, 1);
            continue;
          }
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          const g = X.createLinearGradient(q.x, q.y, q.x - q.vx * 0.15, q.y - q.vy * 0.15);
          g.addColorStop(0, `rgba(255,246,220,${q.l})`);
          g.addColorStop(1, "rgba(255,246,220,0)");
          X.strokeStyle = g;
          X.lineWidth = 2;
          X.beginPath();
          X.moveTo(q.x, q.y);
          X.lineTo(q.x - q.vx * 0.15, q.y - q.vy * 0.15);
          X.stroke();
        }
        if (s.nova > 0) {
          s.nova = Math.max(0, s.nova - dt * 0.45);
          const p = 1 - s.nova;
          cols.forEach((c, i) => {
            X.strokeStyle = c;
            X.globalAlpha = s.nova;
            X.lineWidth = 3;
            X.beginPath();
            X.arc(cx, cy, p * M * (0.5 + i * 0.08), 0, PI2);
            X.stroke();
          });
          X.globalAlpha = 1;
          glow(cx, cy, M * 0.5 * p + 40, "#fff3d0", s.nova * 0.6);
        }
        X.globalCompositeOperation = "source-over";
      },
    },
  };
  function mkSlash() {
    const a = R(-0.9, -0.35) + (Math.random() < 0.5 ? 0 : Math.PI),
      cx = R(W * 0.2, W * 0.8),
      cy = R(H * 0.2, H * 0.8),
      L = Math.max(W, H) * R(0.35, 0.6);
    return {
      x1: cx - (Math.cos(a) * L) / 2,
      y1: cy - (Math.sin(a) * L) / 2,
      x2: cx + (Math.cos(a) * L) / 2,
      y2: cy + (Math.sin(a) * L) / 2,
      t: 0,
    };
  }
  function emb(any) {
    return {
      x: R(0, W),
      y: any ? R(0, H) : H + R(0, 40),
      s: R(0.7, 2.3),
      v: R(20, 70),
      f: R(0.5, 1.6),
      o: R(0, PI2),
      sw: R(8, 26),
      l: R(0.6, 1),
      dl: R(0.05, 0.2),
    };
  }
  function strike(s, x, y, n) {
    s.flash = { x, y, t: 0 };
    for (let i = 0; i < n; i++) {
      const a = R(-Math.PI * 0.92, -Math.PI * 0.08),
        v = R(160, 520);
      s.sp.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: R(0.5, 1.3), L: 1.3, w: R(1, 2.2) });
    }
  }
  function feather(any, extra) {
    return {
      x: R(0, W),
      y: any ? R(-60, H) : extra ? R(-200, -40) : -60,
      s: R(18, 34),
      v: R(14, 32),
      f: R(0.8, 1.5),
      o: R(0, PI2),
      amp: R(18, 40),
      r: R(-0.6, 0.6),
      t: 0,
      extra: !!extra,
    };
  }
  function drawFeather(x, y, s, rot, flip) {
    X.save();
    X.translate(x, y);
    X.rotate(rot);
    X.scale(0.35 + 0.65 * Math.abs(flip), 1);
    const g = X.createLinearGradient(0, -s, 0, s);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(1, "#f1e6cc");
    X.fillStyle = g;
    X.globalAlpha = 0.92;
    X.beginPath();
    X.moveTo(0, -s);
    X.bezierCurveTo(s * 0.5, -s * 0.6, s * 0.42, s * 0.4, 0, s * 0.8);
    X.bezierCurveTo(-s * 0.42, s * 0.4, -s * 0.5, -s * 0.6, 0, -s);
    X.fill();
    X.strokeStyle = "#cdb680";
    X.lineWidth = 1;
    X.beginPath();
    X.moveTo(0, -s * 0.95);
    X.lineTo(0, s * 1.1);
    X.stroke();
    X.strokeStyle = "#e5d6ae";
    X.globalAlpha = 0.6;
    for (let k = -3; k <= 3; k++) {
      X.beginPath();
      X.moveTo(0, k * s * 0.22);
      X.lineTo(s * 0.32, k * s * 0.22 - s * 0.18);
      X.moveTo(0, k * s * 0.22);
      X.lineTo(-s * 0.32, k * s * 0.22 - s * 0.18);
      X.stroke();
    }
    X.restore();
    X.globalAlpha = 1;
  }
  function crestPat() {
    try {
      const c = document.createElement("canvas");
      c.width = c.height = 60;
      const x = c.getContext("2d");
      x.fillStyle = "#f0cf63";
      // little crown
      x.beginPath();
      x.moveTo(18, 36);
      x.lineTo(16, 24);
      x.lineTo(23, 30);
      x.lineTo(30, 20);
      x.lineTo(37, 30);
      x.lineTo(44, 24);
      x.lineTo(42, 36);
      x.closePath();
      x.fill();
      x.fillRect(18, 38, 24, 3);
      return c;
    } catch (e) {
      return null;
    }
  }
  function banner(x, w, ph) {
    const h = Math.min(H * 0.42, w * 4.2),
      segs = 24;
    X.save();
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const y = (i / segs) * h,
        off = ((Math.sin(T * 1.6 + ph + i * 0.32) * i) / segs) * w * 0.16;
      pts.push([x + off, y]);
    }
    const g = X.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, "#1c3a8f");
    g.addColorStop(0.5, "#2d56c8");
    g.addColorStop(1, "#1a3175");
    X.fillStyle = g;
    X.globalAlpha = 0.85;
    X.beginPath();
    X.moveTo(pts[0][0], 0);
    for (const p of pts) X.lineTo(p[0], p[1]);
    const last = pts[segs];
    X.lineTo(last[0] + w / 2, last[1] - w * 0.35);
    X.lineTo(last[0] + w, last[1]);
    for (let i = segs; i >= 0; i--) X.lineTo(pts[i][0] + w, pts[i][1]);
    X.closePath();
    X.fill();
    X.globalAlpha = 1;
    X.strokeStyle = "#e8c55a";
    X.lineWidth = 2;
    X.stroke();
    const m = pts[Math.round(segs * 0.42)];
    X.fillStyle = "#f0cf63";
    const cx = m[0] + w / 2,
      cy = m[1],
      k = w / 60;
    X.beginPath();
    X.moveTo(cx - 14 * k, cy + 8 * k);
    X.lineTo(cx - 16 * k, cy - 6 * k);
    X.lineTo(cx - 8 * k, cy);
    X.lineTo(cx, cy - 12 * k);
    X.lineTo(cx + 8 * k, cy);
    X.lineTo(cx + 16 * k, cy - 6 * k);
    X.lineTo(cx + 14 * k, cy + 8 * k);
    X.closePath();
    X.fill();
    X.fillRect(cx - 14 * k, cy + 10 * k, 28 * k, 3 * k);
    X.fillStyle = "#c9a74a";
    X.fillRect(x - 6, 0, w + 12, 5);
    X.restore();
  }
  function hrt(any) {
    const c = ["#ff5f95", "#ff8fb2", "#e0457b", "#ffb3cb", "#ff3d7f"][(Math.random() * 5) | 0];
    return {
      x: R(0, W),
      y: any ? R(0, H) : H + R(10, 60),
      s: R(8, 22),
      v: R(18, 46),
      f: R(0.6, 1.4),
      o: R(0, PI2),
      sw: R(10, 30),
      c,
      a: R(0.35, 0.8),
    };
  }
  function petal(any) {
    return {
      x: R(0, W),
      y: any ? R(0, H) : -20,
      s: R(5, 10),
      v: R(22, 50),
      r: R(0, PI2),
      vr: R(-1.5, 1.5),
      o: R(0, PI2),
      c: ["#ffc2d4", "#ffd6e2", "#ff9fbd"][(Math.random() * 3) | 0],
    };
  }
  function harle() {
    try {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const x = c.getContext("2d");
      x.fillStyle = "#ffffff";
      x.beginPath();
      x.moveTo(32, 0);
      x.lineTo(64, 32);
      x.lineTo(32, 64);
      x.lineTo(0, 32);
      x.closePath();
      x.fill();
      return c;
    } catch (e) {
      return null;
    }
  }
  function suit(any) {
    const g = "♠♥♦♣"[(Math.random() * 4) | 0];
    return {
      x: R(0, W),
      y: any ? R(0, H) : -40,
      s: R(14, 30),
      v: R(16, 40),
      r: R(0, PI2),
      vr: R(-0.8, 0.8),
      f: R(0.6, 1.6),
      o: R(0, PI2),
      g,
      c:
        g === "♥" || g === "♦"
          ? Math.random() < 0.5
            ? "#ff5f95"
            : "#7dffb0"
          : Math.random() < 0.5
            ? "#b277ff"
            : "#e9dcff",
    };
  }
  function conf(any) {
    return {
      x: R(0, W),
      y: any ? R(0, H) : -10,
      w: R(4, 8),
      h: R(7, 12),
      v: R(30, 70),
      r: R(0, PI2),
      vr: R(-3, 3),
      f: R(1, 3),
      o: R(0, PI2),
      c: ["#7dffb0", "#b277ff", "#ffd36b", "#ff5f95", "#6ef0ff"][(Math.random() * 5) | 0],
      l: R(2, 3.5),
    };
  }
  function rr(x, y, w, h, r) {
    X.beginPath();
    X.moveTo(x + r, y);
    X.arcTo(x + w, y, x + w, y + h, r);
    X.arcTo(x + w, y + h, x, y + h, r);
    X.arcTo(x, y + h, x, y, r);
    X.arcTo(x, y, x + w, y, r);
    X.closePath();
  }
  // ---- The cinematic pass, drawn over every deity theme ----
  // Slow light shafts, a moving lens glow, a vignette, letterbox shading and, every 12 to 20 seconds,
  // a "moment" for that deity: the Assassin's eye opens in the dark, the forge throws a fountain of sparks,
  // a beam of holy light falls, the guard's beacon sweeps, Cupid's arrow crosses the sky, a giant card turns.
  const CINE = {
    assassin: { c: "#b3172b", c2: "#ff4d63", dark: 0.62 },
    forge: { c: "#ff9a3c", c2: "#ffd27a", dark: 0.5 },
    martyr: { c: "#fff2c4", c2: "#ffffff", dark: 0.18 },
    escort: { c: "#f0cf63", c2: "#c5d0e5", dark: 0.45 },
    cupid: { c: "#ff8fb2", c2: "#fff1f5", dark: 0.25 },
    joker: { c: "#b98cff", c2: "#7dffb0", dark: 0.5 },
    story: { c: "#ffb04a", c2: "#ff4a1a", dark: 0.55 },
  };
  const cs = { k: null, t: 0, next: 6, m: null, sp: [] };
  const shade = { k: null, w: 0, h: 0, c: null };
  function cinema(k, dt) {
    const C = CINE[k];
    if (!C) return;
    if (cs.k !== k) Object.assign(cs, { k, t: 0, next: R(3, 6), m: null, sp: [] });
    cs.t += dt;
    const t = T,
      big = Math.max(W, H);
    // light shafts from above, swaying slowly
    X.save();
    X.globalCompositeOperation = "lighter";
    for (let i = 0; i < 4; i++) {
      const x0 = W * (0.15 + 0.24 * i) + Math.sin(t * 0.13 + i * 1.7) * W * 0.08,
        w = W * (0.06 + 0.03 * Math.sin(t * 0.21 + i)),
        a = 0.035 + 0.025 * Math.sin(t * 0.3 + i * 2.1);
      const g = X.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, C.c);
      g.addColorStop(1, tz(C.c));
      X.globalAlpha = Math.max(0, a);
      X.fillStyle = g;
      X.beginPath();
      X.moveTo(x0 - w * 0.3, -10);
      X.lineTo(x0 + w * 0.3, -10);
      X.lineTo(x0 + w * 1.6 + W * 0.1, H + 10);
      X.lineTo(x0 - w * 0.2 + W * 0.1, H + 10);
      X.closePath();
      X.fill();
    }
    X.globalAlpha = 1;
    // a soft lens glow drifting across the top
    glow(
      W * (0.5 + 0.38 * Math.sin(t * 0.05)),
      H * (0.16 + 0.05 * Math.sin(t * 0.09)),
      big * 0.3,
      C.c2,
      0.08,
    );
    X.globalCompositeOperation = "source-over";
    // the moment
    cs.next -= dt;
    if (!cs.m && cs.next <= 0) {
      cs.m = { t: 0, x: R(W * 0.25, W * 0.75), y: R(H * 0.25, H * 0.6), dir: Math.random() < 0.5 ? 1 : -1 };
      cs.next = R(12, 20);
      if (k === "forge" || k === "story")
        for (let i = 0; i < 90; i++)
          cs.sp.push({
            x: cs.m.x,
            y: H + 4,
            vx: R(-160, 160),
            vy: R(-H * 0.95, -H * 0.45),
            l: R(1.2, 2.6),
            L: 2.6,
          });
    }
    if (cs.m) {
      const m = cs.m;
      m.t += dt;
      const p = m.t;
      if (k === "assassin" || k === "story") {
        // an eye opens in the dark, looks, blinks and is gone
        const D = 3.2;
        if (p < D) {
          const open = Math.min(1, p / 0.5) * Math.min(1, (D - p) / 0.4) * (p > 1.6 && p < 1.78 ? 0.1 : 1);
          const ew = Math.min(W, H) * 0.22,
            eh = ew * 0.42 * open;
          X.globalAlpha = 0.45 * Math.min(1, p / 0.3) * Math.min(1, (D - p) / 0.4);
          X.fillStyle = "#000";
          X.fillRect(0, 0, W, H);
          X.globalAlpha = 1;
          glow(m.x, m.y, ew * 1.6, C.c, 0.35 * open);
          X.save();
          X.beginPath();
          X.moveTo(m.x - ew, m.y);
          X.quadraticCurveTo(m.x, m.y - eh * 1.6, m.x + ew, m.y);
          X.quadraticCurveTo(m.x, m.y + eh * 1.6, m.x - ew, m.y);
          X.closePath();
          X.fillStyle = "#1a0408";
          X.fill();
          X.clip();
          const lx = m.x + Math.sin(p * 1.4) * ew * 0.25;
          glow(lx, m.y, eh * 1.4 + 1, C.c2, 0.95);
          X.fillStyle = "#050103";
          X.beginPath();
          X.ellipse(lx, m.y, Math.max(1, eh * 0.22), Math.max(1, eh * 0.85), 0, 0, PI2);
          X.fill();
          X.restore();
        } else cs.m = null;
      } else if (k === "forge") {
        glow(m.x, H, big * 0.5, C.c, 0.4 * Math.max(0, 1 - p / 1.2));
        if (p > 2.8) cs.m = null;
      } else if (k === "martyr") {
        // a beam of holy light falls and fades
        const D = 4,
          a = Math.min(1, p / 0.8) * Math.min(1, (D - p) / 1.2);
        if (p < D) {
          X.globalCompositeOperation = "lighter";
          const g = X.createLinearGradient(m.x - W * 0.08, 0, m.x + W * 0.08, 0);
          g.addColorStop(0, "rgba(255,240,200,0)");
          g.addColorStop(0.5, "rgba(255,246,220,.55)");
          g.addColorStop(1, "rgba(255,240,200,0)");
          X.globalAlpha = a * 0.6;
          X.fillStyle = g;
          X.fillRect(m.x - W * 0.08, 0, W * 0.16, H);
          X.globalAlpha = 1;
          glow(m.x, H * 0.82, big * 0.22, "#ffffff", 0.5 * a);
          X.globalCompositeOperation = "source-over";
        } else cs.m = null;
      } else if (k === "escort") {
        // the beacon of the castle sweeps across the sky
        const D = 4.5;
        if (p < D) {
          const ang = -Math.PI / 2 + m.dir * (-1.1 + (2.2 * p) / D),
            ox = W / 2,
            oy = H * 1.05,
            a = Math.min(1, p / 0.5) * Math.min(1, (D - p) / 0.6);
          X.globalCompositeOperation = "lighter";
          X.globalAlpha = 0.22 * a;
          const g = X.createRadialGradient(ox, oy, 0, ox, oy, big * 1.2);
          g.addColorStop(0, C.c);
          g.addColorStop(1, tz(C.c));
          X.fillStyle = g;
          X.beginPath();
          X.moveTo(ox, oy);
          X.arc(ox, oy, big * 1.2, ang - 0.09, ang + 0.09);
          X.closePath();
          X.fill();
          X.globalAlpha = 1;
          X.globalCompositeOperation = "source-over";
        } else cs.m = null;
      } else if (k === "cupid") {
        // an arrow streaks across the sky and leaves a ribbon of light
        const D = 1.6,
          x = m.dir > 0 ? -80 + (W + 160) * (p / D) : W + 80 - (W + 160) * (p / D),
          y = m.y - Math.sin((p / D) * Math.PI) * H * 0.12;
        if (p < D + 1) {
          X.globalCompositeOperation = "lighter";
          for (let i = 0; i < 14; i++) {
            const q = Math.max(0, p - i * 0.05);
            if (q > D) continue;
            const xx = m.dir > 0 ? -80 + (W + 160) * (q / D) : W + 80 - (W + 160) * (q / D),
              yy = m.y - Math.sin((q / D) * Math.PI) * H * 0.12;
            glow(xx, yy, 26 - i, C.c, 0.5 * (1 - i / 14) * Math.max(0, 1 - (p - D) / 1));
          }
          X.globalCompositeOperation = "source-over";
          if (p < D) {
            X.save();
            X.translate(x, y);
            X.scale(m.dir, 1);
            X.strokeStyle = "#fff";
            X.lineWidth = 3;
            X.beginPath();
            X.moveTo(-46, 0);
            X.lineTo(10, 0);
            X.stroke();
            X.fillStyle = "#ffd3e1";
            X.beginPath();
            X.moveTo(18, 0);
            X.lineTo(6, -7);
            X.lineTo(6, 7);
            X.fill();
            X.restore();
          }
        } else cs.m = null;
      } else if (k === "joker") {
        // a giant card turns in the air
        const D = 3,
          sc = Math.min(W, H) * 0.3;
        if (p < D) {
          const a = Math.min(1, p / 0.4) * Math.min(1, (D - p) / 0.5),
            fx = Math.cos(p * Math.PI * 1.2);
          X.save();
          X.translate(m.x, m.y);
          X.rotate(Math.sin(p) * 0.2);
          X.scale(fx, 1);
          X.globalAlpha = 0.28 * a;
          X.fillStyle = fx > 0 ? "#fffaf0" : "#3a1468";
          X.strokeStyle = C.c2;
          X.lineWidth = 4;
          X.beginPath();
          X.roundRect
            ? X.roundRect(-sc * 0.36, -sc / 2, sc * 0.72, sc, 18)
            : X.rect(-sc * 0.36, -sc / 2, sc * 0.72, sc);
          X.fill();
          X.stroke();
          X.fillStyle = fx > 0 ? "#d63a76" : C.c2;
          X.font = `700 ${sc * 0.4}px Georgia,serif`;
          X.textAlign = "center";
          X.textBaseline = "middle";
          X.fillText(fx > 0 ? "♦" : "★", 0, 0);
          X.restore();
          X.globalAlpha = 1;
        } else cs.m = null;
      } else cs.m = null;
    }
    // sparks from the moment
    if (cs.sp.length) {
      X.globalCompositeOperation = "lighter";
      for (let i = cs.sp.length - 1; i >= 0; i--) {
        const q = cs.sp[i];
        q.l -= dt;
        if (q.l <= 0) {
          cs.sp.splice(i, 1);
          continue;
        }
        q.vy += H * 0.55 * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        X.globalAlpha = Math.min(1, q.l / 0.8);
        X.fillStyle = q.l > 1.4 ? "#fff3c4" : C.c;
        X.fillRect(q.x, q.y, 2.2, 2.2);
      }
      X.globalAlpha = 1;
      X.globalCompositeOperation = "source-over";
    }
    // vignette and letterbox shading: the screen feels like a film
    // (it never changes, so it is painted once per theme and window size)
    if (shade.k !== k || shade.w !== cv.width || shade.h !== cv.height) {
      Object.assign(shade, { k, w: cv.width, h: cv.height, c: document.createElement("canvas") });
      shade.c.width = cv.width;
      shade.c.height = cv.height;
      const G = shade.c.getContext("2d");
      G.scale(cv.width / W, cv.height / H);
      const v = G.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, big * 0.75);
      v.addColorStop(0, "rgba(0,0,0,0)");
      v.addColorStop(1, `rgba(0,0,0,${C.dark})`);
      G.fillStyle = v;
      G.fillRect(0, 0, W, H);
      const lb = G.createLinearGradient(0, 0, 0, H);
      lb.addColorStop(0, `rgba(0,0,0,${C.dark * 0.6})`);
      lb.addColorStop(0.09, "rgba(0,0,0,0)");
      lb.addColorStop(0.91, "rgba(0,0,0,0)");
      lb.addColorStop(1, `rgba(0,0,0,${C.dark * 0.6})`);
      G.fillStyle = lb;
      G.fillRect(0, 0, W, H);
    }
    X.drawImage(shade.c, 0, 0, W, H);
    X.restore();
  }
  // Drawing a full screen is the most expensive thing the game does, so it happens 30 times a second at most
  // (a theme can set its own fps), the browser is not woken in between, and it stops while the game rests.
  function frame(now) {
    raf = 0;
    if (!th || document.hidden) return;
    const gap = 1000 / (TH[th].fps || 30);
    if (now >= nextDraw - 4) {
      nextDraw = Math.max(nextDraw + gap, now + gap / 2);
      const real = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      // slow down to a standstill, and back up to speed, instead of stopping dead
      ease = cl(ease + (REST.on ? -real : real * 2), 0, 1);
      const dt = real * ease;
      T += dt;
      try {
        TH[th].draw(st, dt);
        cinema(th, dt);
      } catch (e) {}
      if (REST.on && !ease) return;
    }
    next();
  }
  function next() {
    wait = setTimeout(
      () => {
        wait = 0;
        raf = requestAnimationFrame(frame);
      },
      Math.max(0, nextDraw - performance.now() - 6),
    );
  }
  function halt() {
    if (raf) cancelAnimationFrame(raf);
    clearTimeout(wait);
    raf = wait = 0;
  }
  function go() {
    if (!th) return;
    if (RM) {
      T = 7;
      try {
        TH[th].draw(st, 0);
        cinema(th, 0);
      } catch (e) {}
      return;
    }
    if (!raf && !wait) {
      last = performance.now();
      nextDraw = 0;
      raf = requestAnimationFrame(frame);
    }
  }
  REST.wake = go;
  addEventListener("resize", () => {
    if (th) {
      size();
      go(); // resizing clears the canvas: draw it again even while the game rests
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) go();
  });
  return {
    set(k) {
      th = TH[k] ? k : null;
      if (th) {
        document.documentElement.dataset.fx = k;
        size();
        go();
      } else {
        delete document.documentElement.dataset.fx;
        halt();
      }
    },
    burst() {
      REST.stir();
      if (th && st && !RM && !REST.on)
        try {
          TH[th].burst(st);
        } catch (e) {}
    },
    has: (k) => !!TH[k],
    // Other files add animated backgrounds here (js/classic-themes.js). make(K) gets the drawing
    // tools and returns { init(), draw(state, dt), burst(state) } like the deity themes above.
    add(k, make) {
      TH[k] = make(K);
      if (skin === k) setSkin(k);
    },
    get on() {
      return th;
    },
  };
})();

const DSKINS = [
  {
    k: "assassin",
    d: "assassin",
    n: "Night of Knives",
    t: "The Assassin: drifting smoke, blades in the dark and eyes that watch.",
    band: "linear-gradient(112deg,#121016 0 56%,#5e0b19 56.4% 57.6%,#121016 58%)",
    on: "#f4e9ec",
    lt: "#4a4753",
    dk: "#24222a",
    pw: "#efe9ee",
    pwo: "#09090c",
    pb: "#0e0d11",
    pbo: "#ff4d63",
    trim: "#b3172b",
    f: "Cormorant SC",
  },
  {
    k: "forge",
    d: "horse",
    n: "The Forge",
    t: "The Horse Smith: molten bronze, rising embers and ringing anvils.",
    band: "radial-gradient(ellipse at 50% 170%,#ffb35c,#c4470f 34%,#2b1c13 68%)",
    on: "#ffe8cf",
    lt: "#b9946a",
    dk: "#5d4535",
    pw: "#fff4e4",
    pwo: "#3b1f0e",
    pb: "#191109",
    pbo: "#ffa64d",
    trim: "#d9822b",
    f: "Cinzel",
  },
  {
    k: "martyr",
    d: "martyr",
    n: "Holy Sacrifice",
    t: "The Martyr: heavenly rays, a glowing halo and falling feathers.",
    band: "radial-gradient(ellipse at 50% -50%,#fff,#fdf3d6 45%,#e6d2a0)",
    on: "#4a3810",
    lt: "#fffcf4",
    dk: "#e3d1a6",
    pw: "#fffefa",
    pwo: "#9a7b1c",
    pb: "#3a3124",
    pbo: "#f7e7b4",
    trim: "#d4af37",
    f: "Cinzel Decorative",
  },
  {
    k: "escort",
    d: "escort",
    n: "The King’s Guard",
    t: "The Royal Escort: waving banners, crowns and the glint of polished armour.",
    band: "linear-gradient(180deg,#1c3a8f,#0a1634)",
    on: "#fff3cc",
    lt: "#c5d0e5",
    dk: "#3a5387",
    pw: "#ffffff",
    pwo: "#13234a",
    pb: "#0a1330",
    pbo: "#f0cf63",
    trim: "#c9a74a",
    f: "Marcellus SC",
  },
  {
    k: "cupid",
    d: "cupid",
    n: "Love’s Arrow",
    t: "Cupid: rising hearts, rose petals and arrows that leave a trail of love.",
    band: "linear-gradient(135deg,#ff8fb2,#d93a72)",
    on: "#fff",
    lt: "#fff1f5",
    dk: "#f2adc4",
    pw: "#ffffff",
    pwo: "#b0305e",
    pb: "#5a1530",
    pbo: "#ffd3e1",
    trim: "#e0457b",
    f: "Cormorant SC",
  },
  {
    k: "joker",
    d: "joker",
    n: "The Masquerade",
    t: "The Jester: harlequin diamonds, tumbling suits, confetti and a wild card.",
    band: "conic-gradient(from 45deg at 50% 50%,#ffffff14 0 25%,#0000 0 50%,#ffffff14 0 75%,#0000 0) 0 0/28px 28px,linear-gradient(135deg,#3a1468,#1b0b33)",
    on: "#f4ecff",
    lt: "#ddcdf5",
    dk: "#6c40b2",
    pw: "#fffaf0",
    pwo: "#3a1a63",
    pb: "#150a25",
    pbo: "#7dffb0",
    trim: "#7dffb0",
    f: "Cinzel Decorative",
  },
];
const ASKIN = {
  k: "ascended",
  n: "Ascended",
  t: "The Ultimate Deity: a cosmic throne with all six deities in orbit.",
  band: "linear-gradient(90deg,#3a227e,#0d0a24,#0b4a5a,#5a3d0a,#3a227e)",
  on: "#fff6dc",
  lt: "#e7e1ff",
  dk: "#4a3e98",
  pw: "#fffaf0",
  pwo: "#3b2a00",
  pb: "#0b0820",
  pbo: "#ffd36b",
  trim: "#ffd36b",
  f: "Cinzel Decorative",
};
const STORY = {
  k: "story",
  n: "The Pact",
  t: "Valerie's kingdom at dusk: war smoke, the peaks of Olympus and the glow of the underworld below.",
  band: "linear-gradient(180deg,#2a1456,#a1307a 45%,#ff7a45 80%,#2a0e14)",
  on: "#fff0dc",
  lt: "#e9cfb6",
  dk: "#7a3a54",
  pw: "#fff8ee",
  pwo: "#3a1408",
  pb: "#1a0a14",
  pbo: "#ffb04a",
  trim: "#ffb04a",
  f: "Cinzel",
};
const storyOK2 = () => {
  try {
    return localStorage.getItem("dc-story") === "1";
  } catch (e) {
    return false;
  }
};
const ascOK = () => {
  try {
    return localStorage.getItem("dc-asc") === "1";
  } catch (e) {
    return false;
  }
};
const ALLSKINS = () => [...SKINS, ...DSKINS, STORY, ASKIN];
const allOK = () => {
  try {
    return localStorage.getItem("dc-allth") === "1";
  } catch (e) {
    return false;
  }
};
function skinOK(k) {
  if (k === "ascended") return ascOK();
  if (k === "story") return storyOK2() || allOK();
  const x = DSKINS.find((s) => s.k === k);
  return !x || allOK() || gLevels()[x.d] >= 5;
}
let skin = "porphyry";
try {
  const v = localStorage.getItem("dc-skin");
  if (ALLSKINS().some((x) => x.k === v) && skinOK(v)) skin = v;
} catch (e) {}
function setSkin(k) {
  if (!skinOK(k)) return;
  skin = k;
  if (k === "porphyry") delete document.documentElement.dataset.skin;
  else document.documentElement.dataset.skin = k;
  try {
    localStorage.setItem("dc-skin", k);
  } catch (e) {}
  BG.set(k);
  const tc = document.querySelector("meta[name=theme-color]"),
    x = ALLSKINS().find((s) => s.k === k);
  if (tc && x) tc.content = /^#/.test(x.band) ? x.band : (x.band.match(/#[0-9a-f]{6}/i) || ["#5a1220"])[0];
}
setSkin(skin);
// The theme picker: a large preview of the theme in focus, then the themes in groups.
// Choosing an unlocked theme puts it on at once; a locked one shows what unlocks it.
let thTab = null;
function thLockText(x) {
  if (x.k === "ascended") return "Beat the Ultimate Deity at 3500 Elo to unlock.";
  if (x.k === "story")
    return "Read the prologue of the campaign (in the lobby, two slides to the left) to unlock.";
  if (x.d)
    return `Reach level 5 in ${SHORT[x.d]} random puzzles to unlock (you are on level ${gLevels()[x.d]}).`;
  return "";
}
function thFig(x) {
  return x.d
    ? figSvg(x.d)
    : x.k === "ascended"
      ? UDSVG
      : x.k === "story"
        ? '<span class="thbk" aria-hidden="true"></span>'
        : `<span class="thk" style="color:${x.pw};text-shadow:0 0 1px ${x.pwo},0 0 1px ${x.pwo},0 2px 6px #0008">${G("k")}</span>`;
}
function openThemes(focus) {
  $("#mt").textContent = "Themes";
  $(".mo").classList.add("wide", "thmo");
  $("#mc").textContent = "Done";
  const mb = $("#mb");
  const ol = (c, o) =>
    `text-shadow:0 0 1px ${o},0 0 1px ${o},1px 0 0 ${o},-1px 0 0 ${o},0 1px 0 ${o},0 -1px 0 ${o};color:${c}`;
  const row = "rnbqkbnr".split("");
  const groups = [
    ["dei", "Deities", DSKINS],
    ["tale", "Story & secret", [STORY, ASKIN]],
    ["classic", "Classic", SKINS],
  ];
  const grpOf = (k) => (groups.find((g) => g[2].some((x) => x.k === k)) || groups[0])[0];
  let fk = focus || skin;
  if (!thTab) thTab = grpOf(fk);
  const hero = (x) => {
    const ok = skinOK(x.k),
      on = x.k === skin;
    return `<div class="thhero${ok ? "" : " lock"}" style="--band:${x.band};--on:${x.on};--trim:${x.trim}">
      <div class="thhb" style="background:${x.band}"><span class="thhf">${thFig(x)}</span>
        <div class="thht" style="color:${x.on};font-family:'${x.f}',Cinzel,Georgia,serif"><small>${x.d ? "Deity theme" : x.k === "story" ? "Story theme" : x.k === "ascended" ? "Secret theme" : "Classic theme"} · animated</small><b>${x.n}</b><span>${x.t}</span></div></div>
      <div class="thhm" style="border-color:${x.trim}">${row.map((t, i) => `<span style="background:${i % 2 ? x.dk : x.lt}"><span style="${i < 4 ? ol(x.pw, x.pwo) : ol(x.pb, x.pbo)}">${G(t)}</span></span>`).join("")}</div>
      <div class="thhs">${ok ? (on ? '<span class="thon">✓ In use</span>' : `<button class="btn pri" data-use="${x.k}">Use ${x.n}</button>`) : `<span class="thlk">🔒 ${thLockText(x)}</span>`}</div></div>`;
  };
  const tile = (x) => {
    const ok = skinOK(x.k);
    return `<button class="thtile${ok ? "" : " lock"}${x.k === fk ? " foc" : ""}" data-k="${x.k}" aria-pressed="${x.k === skin}" title="${x.n}">
      <span class="thsw" style="background:${x.band};border-color:${x.trim}">${thFig(x)}${ok ? "" : '<i class="thl">🔒</i>'}${x.k === skin ? '<i class="thc">✓</i>' : ""}</span><b>${x.n}</b></button>`;
  };
  const draw = () => {
    const x = ALLSKINS().find((y) => y.k === fk) || ALLSKINS()[0];
    const g = groups.find((q) => q[0] === thTab);
    const n = (arr) => arr.filter((y) => skinOK(y.k)).length;
    mb.innerHTML = `<div class="thp">${hero(x)}
      <div class="thtabs" role="tablist">${groups.map((q) => `<button role="tab" data-tab="${q[0]}" aria-selected="${q[0] === thTab}">${q[1]} <small>${n(q[2])}/${q[2].length}</small></button>`).join("")}</div>
      <div class="thgrid">${g[2].map(tile).join("")}</div></div>`;
    mb.querySelectorAll("[data-tab]").forEach(
      (b) =>
        (b.onclick = () => {
          thTab = b.dataset.tab;
          sfx("card");
          draw();
        }),
    );
    mb.querySelectorAll(".thtile").forEach(
      (b) =>
        (b.onclick = () => {
          fk = b.dataset.k;
          if (skinOK(fk)) {
            setSkin(fk);
            BG.burst();
            sfx("chime");
          } else sfx("card");
          draw();
          const t = mb.querySelector(`.thtile[data-k="${fk}"]`);
          if (t) t.focus();
        }),
    );
    const u = mb.querySelector("[data-use]");
    if (u)
      u.onclick = () => {
        setSkin(u.dataset.use);
        BG.burst();
        sfx("chime");
        draw();
      };
  };
  draw();
  $("#ov").hidden = false;
  (mb.querySelector(".thtile.foc") || mb.querySelector(".thtile")).focus();
}
// The moment a theme is won: a seal breaks open in the theme's colours and the theme is offered at once
function themeUnlockFx(k) {
  const x = ALLSKINS().find((y) => y.k === k);
  if (!x) return;
  let o = document.getElementById("thunl");
  if (o) o.remove();
  o = document.createElement("div");
  o.id = "thunl";
  o.className = "thunl" + (RM ? " rm" : "");
  o.setAttribute("role", "dialog");
  o.setAttribute("aria-modal", "true");
  o.setAttribute("aria-label", "Theme unlocked");
  o.style.setProperty("--band", x.band);
  o.style.setProperty("--trim", x.trim);
  o.innerHTML = `<div class="thurays"></div><div class="thuin">
    <div class="thuseal"><i class="h l"></i><i class="h r"></i><span class="thuf" style="background:${x.band}">${thFig(x)}</span></div>
    <small>Theme unlocked</small><h2 style="font-family:'${x.f}',Cinzel,Georgia,serif">${x.n}</h2><p>${x.t}</p>
    <div class="btns"><button class="btn pri" id="thu-use">Use it now</button><button class="btn" id="thu-no">Later</button></div></div>`;
  document.body.appendChild(o);
  sfx("ascend");
  setTimeout(() => sfx("chime"), 900);
  const close = () => {
    o.classList.add("out");
    setTimeout(() => o.remove(), 400);
  };
  o.querySelector("#thu-use").onclick = () => {
    close();
    setSkin(k);
    setTimeout(() => BG.burst(), 80);
  };
  o.querySelector("#thu-no").onclick = close;
  setTimeout(() => o.querySelector("#thu-use").focus(), 50);
}
function ascUnlock(why) {
  try {
    localStorage.setItem("dc-asc", "1");
    if (why === "names") localStorage.setItem("dc-allth", "1");
  } catch (e) {}
  let o = document.getElementById("ascov");
  if (!o) {
    o = document.createElement("div");
    o.id = "ascov";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    document.body.appendChild(o);
  }
  const cols = ["#c0192d", "#e07a12", "#b8860b", "#2d56c8", "#d63a76", "#7b3fc4"];
  o.innerHTML = `<div><div class="ring"><i></i><i></i><i></i>${UDSVG}${cols.map((c, i) => `<b class="orb" style="color:${c};--a:${i * 60}deg"></b>`).join("")}</div>
    <h2>You have ascended</h2><p>${why === "bot" ? "You defeated the Ultimate Deity at its full 3500 Elo. Its own throne is yours: the Ascended theme is unlocked." : "The makers’ secret, found. Every theme is unlocked, including Ascended, the reward for beating the Ultimate Deity at 3500 Elo."}</p>
    <div class="btns"><button class="btn pri" id="asc-use">Use the Ascended theme</button><button class="btn" id="asc-no">Later</button></div></div>`;
  o.hidden = false;
  sfx("chime");
  const close = () => {
    o.hidden = true;
  };
  o.querySelector("#asc-use").onclick = () => {
    close();
    setSkin("ascended");
    setTimeout(() => BG.burst(), 60);
    if (!$("#ov").hidden && $("#mt").textContent === "Themes") openThemes();
  };
  o.querySelector("#asc-no").onclick = close;
  o.querySelector("#asc-use").focus();
}
{
  let n = 0,
    tt = 0;
  const el = document.getElementById("names");
  if (el)
    el.onclick = () => {
      clearTimeout(tt);
      n++;
      el.classList.add("tap");
      setTimeout(() => el.classList.remove("tap"), 120);
      el.style.textShadow = n > 2 ? `0 0 ${n * 1.6}px var(--gold)` : "";
      el.style.color = n > 5 ? "var(--gold)" : "";
      try {
        sfx(n >= 10 ? "chime" : "move");
      } catch (e) {}
      if (n >= 10) {
        n = 0;
        el.style.textShadow = "";
        el.style.color = "";
        ascUnlock("names");
        return;
      }
      tt = setTimeout(() => {
        n = 0;
        el.style.textShadow = "";
        el.style.color = "";
      }, 2500);
    };
}
