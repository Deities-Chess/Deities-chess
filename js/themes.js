// Deities Chess · Themes and animated backgrounds
// ---- Resting: nothing decorative moves while nobody is looking ----
// The game rests when its window is not the active one, or after a minute without a touch, click or key.
// The background glides to a stop and endless decorative animations pause; moves, sounds, the clock, the
// computer opponent and online play carry on. Any input wakes it. (The desktop app never reports its window
// as hidden, so losing the focus is what tells a minimised window apart.)
const REST = (() => {
  // a move in a boss fight can take a while, and the boss should not freeze in the middle of it
  const IDLE = () => (document.body.classList.contains("bossfight") ? 240000 : 60000);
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
    const left = IDLE() - (performance.now() - seen);
    if (left <= 0) {
      timer = 0;
      rest();
    } else timer = setTimeout(check, left);
  }
  function stir() {
    if (away) return;
    seen = performance.now();
    if (!timer) timer = setTimeout(check, IDLE());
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
    ease = 1,
    covered = false; // something opaque is in front (the lobby's Story scene): nothing is drawn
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
  // ---- landscapes: a far and a near picture ----
  // The far picture is drawn on the background canvas. The near one is an element of its own in front of it, so
  // moving it costs no drawing at all: both only get a new css transform while the mouse moves.
  const front = document.createElement("div");
  front.id = "bgfront";
  front.setAttribute("aria-hidden", "true");
  cv.after(front);
  let near = null; // the painted landscape whose near picture is up
  function setFront(pic) {
    if (near === pic) return;
    near = pic;
    front.replaceChildren();
    cv.classList.toggle("deep", !!pic);
    if (!pic) {
      cv.style.transform = "";
      return;
    }
    front.append(pic.front);
    // the lights of the near picture flicker by themselves (css, so they rest with everything else)
    for (const [i, l] of (pic.lamps || []).entries()) {
      const e = document.createElement("i");
      e.style.cssText = `left:${(l.x / pic.W) * 100}%;top:${(l.y / pic.H) * 100}%;--r:${l.r.toFixed(1)}px;--c:${l.c};animation-delay:${(-i * 0.73).toFixed(2)}s`;
      front.append(e);
    }
    slide();
    follow(); // the mouse may have moved while the picture was being painted
  }
  const look = { x: 0, y: 0, tx: 0, ty: 0, raf: 0, t: 0 };
  function slide() {
    // the near picture goes with the mouse, the far one a little against it
    const { x, y } = look;
    front.style.transform = `translate3d(${(x * Math.min(W * 0.024, 44)).toFixed(2)}px,${(y * H * 0.02).toFixed(2)}px,0) scale(1.06)`;
    cv.style.transform = near ? `translate3d(${(-x * W * 0.008).toFixed(2)}px,${(-y * H * 0.007).toFixed(2)}px,0) scale(1.022)` : "";
  }
  function glide(now) {
    const k = 1 - Math.exp(-Math.min(50, now - look.t) / 140);
    look.t = now;
    look.x += (look.tx - look.x) * k;
    look.y += (look.ty - look.y) * k;
    const more = Math.abs(look.tx - look.x) + Math.abs(look.ty - look.y) > 0.002;
    slide();
    look.raf = more && near && !covered ? requestAnimationFrame(glide) : 0;
  }
  function follow() {
    if (look.raf || !near || covered) return;
    look.t = performance.now();
    look.raf = requestAnimationFrame(glide);
  }
  if (!RM)
    addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        look.tx = cl((e.clientX / W) * 2 - 1, -1, 1);
        look.ty = cl((e.clientY / H) * 2 - 1, -1, 1);
        follow();
      },
      { passive: true },
    );
  // A landscape is painted once per window size; each frame only copies the far picture and moves a few light
  // things over it. While the window is being resized the old pictures are stretched, and new ones are painted
  // when the size has settled. Only the landscape in use is kept in memory.
  const canvas = (w, h) => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  };
  const seeded = (n) => () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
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
  let drop = null; // forgets the pictures of the landscape in use
  // version() names the version to paint (the Throne Room has one for day and one for night)
  const painted = (paint, version = () => 0) => {
    let pic = null,
      want = "", // the window size a new picture is waiting for
      timer = 0;
    const forget = () => {
      clearTimeout(timer);
      timer = 0;
      pic = null;
    };
    const make = (extra) => {
      const v = version();
      pic = { ...paint(W, H), v, ...extra };
      setFront(pic);
      want = "";
      if (REST.on) go(); // nothing else would put it on the screen while the game rests
    };
    return () => {
      if (drop !== forget) {
        if (drop) drop();
        drop = forget;
      }
      if (!pic) {
        // the page itself comes first; with reduced motion there is only one frame, so paint at once
        if (RM) make();
        else if (!timer) timer = setTimeout(() => make(REST.on ? {} : { born: T }), 40);
      } else if (pic.v !== version()) make();
      else if (pic.W !== W || pic.H !== H) {
        if (want !== W + "x" + H) {
          want = W + "x" + H;
          clearTimeout(timer);
          timer = setTimeout(make, 260);
        }
      } else if (near !== pic) setFront(pic);
      return pic;
    };
  };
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
  const TH = {}; // the themes themselves: see BG.add
  // ---- The cinematic pass, drawn over every deity theme but the secret one ----
  // Slow light shafts, a moving lens glow, a vignette, letterbox shading and, every 12 to 20 seconds,
  // a "moment" for that deity: the forge throws a fountain of sparks,
  // a beam of holy light falls, the guard's beacon sweeps, Cupid's arrow crosses the sky, a giant card turns.
  const CINE = {
    assassin: { c: "#b3172b", c2: "#ff4d63", dark: 0.62 },
    forge: { c: "#ff9a3c", c2: "#ffd27a", dark: 0.5 },
    martyr: { c: "#fff2c4", c2: "#ffffff", dark: 0.05 },
    escort: { c: "#f0cf63", c2: "#c5d0e5", dark: 0.45 },
    cupid: { c: "#ff8fb2", c2: "#fff1f5", dark: 0.06 },
    joker: { c: "#b98cff", c2: "#7dffb0", dark: 0.5 },
    minstrel: { c: "#8fe6e0", c2: "#fff0b8", dark: 0.4 },
    reficul: { c: "#a77bff", c2: "#ffd9a8", dark: 0.45 },
    story: { c: "#ffb04a", c2: "#ffd9a0", dark: 0.4 },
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
      if (k === "forge")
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
      if (k === "story") {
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
    if (!th || covered || document.hidden) return;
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
    if (!th || covered) return;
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
      if (k !== th) {
        if (drop) drop();
        drop = null;
        setFront(null);
      }
      th = TH[k] ? k : null;
      if (th) {
        document.documentElement.dataset.fx = k;
        document.documentElement.toggleAttribute("data-land", !!TH[k].land);
        size();
        go();
      } else {
        delete document.documentElement.dataset.fx;
        document.documentElement.removeAttribute("data-land");
        halt();
      }
    },
    cover(on) {
      covered = on;
      cv.style.visibility = front.style.visibility = on ? "hidden" : "";
      if (on) halt();
      else go();
    },
    burst() {
      REST.stir();
      if (th && !covered && st && !RM && !REST.on)
        try {
          TH[th].burst(st);
        } catch (e) {}
    },
    has: (k) => !!TH[k],
    paint: { canvas, seeded, puff, painted },
    // Other files add animated backgrounds here (js/classic-themes.js, js/story-landscapes.js). make(K) gets the drawing
    // tools and returns { init(), draw(state, dt), burst(state) } like the deity themes above.
    add(k, make) {
      TH[k] = { ...make(K), land: true };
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
    t: "The Assassin: a valley of giant daggers under a blood moon that opens like an eye.",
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
    t: "The Horse Smith: a roaring hearth, rising embers and rivers of molten bronze.",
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
    t: "The Martyr: a temple of candles above the clouds, a glowing halo and falling feathers.",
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
    t: "The Royal Escort: the bridge to the lit gate at night, waving banners and a crown of stars.",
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
    t: "Cupid: two blossoming trees that grow into a heart, rose petals and a golden arrow.",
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
    t: "The Jester: a castle of cards on harlequin hills, masks, confetti and a winking moon.",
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
  {
    k: "minstrel",
    d: "minstrel",
    n: "The Lullaby",
    t: "The Minstrel: a town asleep by the lake, and a song of light from his lute to the sleeping moon.",
    band: "radial-gradient(circle at 84% 30%,#fdeeb8 0 9%,#8fe6e055 10%,#0000 34%),linear-gradient(160deg,#0a1438,#1c5a86 62%,#3fa8ac)",
    on: "#effffb",
    lt: "#d3eeec",
    dk: "#2f7488",
    pw: "#fffdf0",
    pwo: "#0e3350",
    pb: "#0a1a38",
    pbo: "#8ff5e6",
    trim: "#58d3ca",
    f: "Marcellus SC",
  },
  {
    k: "reficul",
    d: "reficul",
    n: "The Fallen Halo",
    t: "Reficul: torn heaven, rocks like black wings and a broken halo, and lost pieces rising from dark water.",
    band: "radial-gradient(ellipse at 50% -30%,#ffe2b8,#9a5bd6 34%,#2a1454 66%,#0b0618)",
    on: "#f6eeff",
    lt: "#cdbfe6",
    dk: "#54388c",
    pw: "#fffaf2",
    pwo: "#2a1450",
    pb: "#0d0718",
    pbo: "#ff9a62",
    trim: "#a98bf0",
    f: "Cormorant SC",
  },
];
const ASKIN = {
  k: "ascended",
  n: "Ascended",
  t: "Reficul: an empty throne among the stars, with the stones of all six deities around it.",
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
  t: "Valerie's kingdom at dusk, seen from the sky: the castle, the river, the fields and the smoke of war.",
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
  if (x.k === "ascended") return "Beat Reficul at 3500 Elo to unlock.";
  if (x.k === "story")
    return "Read the prologue of the campaign (in the main menu, under Story) to unlock.";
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
    ["story", "Story", [...SKINS, STORY]],
    ["secret", "Secret", [ASKIN]],
  ];
  const grpOf = (k) => (groups.find((g) => g[2].some((x) => x.k === k)) || groups[0])[0];
  let fk = focus || skin;
  if (!thTab) thTab = grpOf(fk);
  const hero = (x) => {
    const ok = skinOK(x.k),
      on = x.k === skin;
    return `<div class="thhero${ok ? "" : " lock"}" style="--band:${x.band};--on:${x.on};--trim:${x.trim}">
      <div class="thhb" style="background:${x.band}"><span class="thhf">${thFig(x)}</span>
        <div class="thht" style="color:${x.on};font-family:'${x.f}',Cinzel,Georgia,serif"><small>${x.d ? "Deity theme" : x.k === "ascended" ? "Secret theme" : "Story theme"} · animated</small><b>${x.n}</b><span>${x.t}</span></div></div>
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
    <h2>You have ascended</h2><p>${why === "bot" ? "You defeated Reficul at his full 3500 Elo. His own throne is yours: the Ascended theme is unlocked." : "The makers’ secret, found. Every theme is unlocked, including Ascended, the reward for beating Reficul at 3500 Elo."}</p>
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
