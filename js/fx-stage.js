// Deities Chess · The stage for moves and abilities
// Every animation on the board is painted on one canvas that lies over the board, only while something happens: it is
// put up for the first picture and taken away after the last one, so a board at rest costs nothing.
//   FXS.add({ dur, draw(t), ... })   plays one act. draw(t) paints the picture at t milliseconds from nothing but t
//   FXS.busy()                       true while a big ability scene is on (the computer opponent waits for it)
//   FXS.skip()                       ends the big scenes at once; a press on the board does this
// All measures are in squares: (0, 0) is the top left corner of the board as it is seen, (8, 8) the bottom right one.
// An act belongs to one move (S.fx.n). When the next move comes early, whatever still holds pieces is dropped.
const G0 = G;
const FXS = (() => {
  const PI2 = Math.PI * 2;
  // drawn by tools/fx-art from the story's props and the deity landscapes
  const ART = {
    shoe: "assets/img/fx/shoe.png",
    masksmile: "assets/img/fx/masksmile.png",
    maskevil: "assets/img/fx/maskevil.png",
    "land-assassin": "assets/img/fx/land-assassin.jpg",
    "land-forge": "assets/img/fx/land-forge.jpg",
    "land-martyr": "assets/img/fx/land-martyr.jpg",
    "land-escort": "assets/img/fx/land-escort.jpg",
    "land-cupid": "assets/img/fx/land-cupid.jpg",
    "land-joker": "assets/img/fx/land-joker.jpg",
    "land-ascended": "assets/img/fx/land-ascended.jpg",
    "land-celestial": "assets/img/fx/land-celestial.jpg",
    "land-lullaby": "assets/img/fx/land-lullaby.jpg",
    "land-hades": "assets/img/fx/land-hades.jpg",
  };
  // what each deity needs, fetched as soon as it is in the game
  const NEEDS = {
    assassin: ["land-assassin"],
    horse: ["shoe", "land-forge", "land-celestial"],
    martyr: ["land-martyr"],
    escort: ["land-escort"],
    cupid: ["land-cupid"],
    joker: ["masksmile", "maskevil", "land-joker"],
    minstrel: ["land-lullaby"],
    reficul: ["land-hades"],
    third: ["land-ascended"],
  };
  const pics = {};
  const load = (k) => {
    if (pics[k]) return;
    const im = (pics[k] = new Image());
    im.src = ART[k];
    if (im.decode) im.decode().then(() => (im.ok = true), () => {});
    else im.onload = () => (im.ok = true);
  };
  const need = (ds) => ds.forEach((d) => (NEEDS[d] || []).forEach(load));

  let cv = null,
    G = null,
    raf = 0,
    acts = [],
    s = 60, // one square in css pixels
    q = 1, // canvas pixels per css pixel
    view = { x: 0, y: 0, w: 8, h: 8 }, // the canvas in squares
    held = new Set();

  /* ---------- small helpers for time ---------- */
  const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const at = (t, a, b) => cl((t - a) / (b - a)); // 0 before a, 1 after b
  const eo = (u) => 1 - Math.pow(1 - u, 3);
  const ei = (u) => u * u * u;
  const io = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const back = (u) => 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2);
  const hump = (t, a, b, c, d) => at(t, a, b) * (1 - at(t, c, d)); // rises a..b, stays, falls c..d
  const mix = (a, b, u) => a + (b - a) * u;
  // the same "random" number for the same spark in every picture
  const rn = (i, k = 0) => {
    const v = Math.sin(i * 127.1 + k * 311.7 + 74.7) * 43758.5453;
    return v - Math.floor(v);
  };

  /* ---------- where things are ---------- */
  const xy = (i) => ({ x: (flip ? 7 - F(i) : F(i)) + 0.5, y: (flip ? 7 - R(i) : R(i)) + 0.5 });
  const sqEl = (i) => document.querySelector(`#board [data-i="${i}"]`);
  // a scene with alone: true needs no board. It is shown in the middle of the window, and the page behind it goes dark
  let dim = null;
  function middle() {
    const W = document.documentElement.clientWidth,
      H = innerHeight,
      k = Math.min(W * 0.92, H * 0.8, 640),
      x = (W - k) / 2,
      y = (H - k) / 2;
    return { left: x, top: y, right: x + k, bottom: y + k };
  }
  function curtain(on) {
    const fx = document.getElementById("fx");
    if (on && !dim) {
      dim = document.createElement("div");
      dim.className = "fxdim";
      fx.prepend(dim);
      fx.classList.add("alone");
    } else if (!on && dim) {
      // it stays for a moment, so that the tap that ends a scene does not also choose a card
      const d = dim;
      dim = null;
      d.classList.add("out");
      setTimeout(() => {
        d.remove();
        if (!dim) fx.classList.remove("alone");
      }, 380);
    }
  }
  function place() {
    const fx = document.getElementById("fx"),
      solo = acts.some((o) => o.alone),
      a = solo ? null : sqEl(flip ? 63 : 0);
    if (!fx || (!solo && !a)) return false;
    curtain(solo);
    const r = solo ? middle() : a.getBoundingClientRect(),
      z = solo ? r : sqEl(flip ? 0 : 63).getBoundingClientRect();
    s = (z.right - r.left) / 8;
    if (!(s > 4)) return false;
    // the canvas reaches a little over the edge of the board, but never past the page (no scroll bars)
    const m = s * 1.1,
      L = Math.max(0, r.left - m),
      T = r.top - m,
      W = Math.min(document.documentElement.clientWidth, z.right + m) - L,
      H = z.bottom + m - T;
    q = Math.min(window.devicePixelRatio || 1, W > 760 ? 1.6 : 2);
    const w = Math.round(W * q),
      h = Math.round(H * q);
    if (!cv) {
      cv = document.createElement("canvas");
      cv.className = "fxcv";
      cv.setAttribute("aria-hidden", "true");
      G = cv.getContext("2d");
    }
    if (cv.parentNode !== fx) fx.appendChild(cv);
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
      cv.style.width = W + "px";
      cv.style.height = H + "px";
    }
    const tr = `translate(${L + scrollX}px,${T + scrollY}px)`;
    if (cv.style.transform !== tr) cv.style.transform = tr;
    view = { x: (L - r.left) / s, y: (T - r.top) / s, w: W / s, h: H / s };
    G.setTransform(1, 0, 0, 1, 0, 0);
    G.clearRect(0, 0, w, h);
    G.setTransform(q * s, 0, 0, q * s, (r.left - L) * q, (r.top - T) * q);
    G.globalAlpha = 1;
    G.globalCompositeOperation = "source-over";
    return true;
  }
  // the real pieces on these squares are out of sight while the stage shows them
  function hold(set) {
    held.forEach((i) => {
      if (!set.has(i)) {
        const e = sqEl(i);
        if (e) e.classList.remove("fxhide");
      }
    });
    set.forEach((i) => {
      const e = sqEl(i);
      if (e) e.classList.add("fxhide");
    });
    held = set;
  }

  /* ---------- the loop ---------- */
  function frame() {
    raf = 0;
    const now = performance.now(),
      cur = S && S.fx ? S.fx.n : null;
    acts = acts.filter((a) => {
      const t = now - a.t0;
      if (t >= a.dur && a.done && a.n === cur) setTimeout(a.done, 0);
      return t < a.dur && (a.n === cur || t >= (a.solid || 0));
    });
    if (!acts.length || !place()) return stop();
    const set = new Set();
    for (const a of acts) if (a.hide && now >= a.t0 && now - a.t0 < a.solid) a.hide.forEach((i) => set.add(i));
    hold(set);
    for (const a of acts.slice()) {
      const t = now - a.t0;
      if (t < 0) continue;
      while (a.cues && a.cues.length && t >= a.cues[0][0]) a.cues.shift()[1]();
      G.save();
      try {
        a.draw(t);
      } catch (e) {
        console.error(e);
        a.dur = 0;
      }
      G.restore();
    }
    last = now;
    next();
  }
  // a picture that only waits for the player (calm) needs half the pictures, and none while the game rests
  let last = 0,
    nap = 0;
  function next() {
    if (!acts.every((a) => a.calm && a.calm())) raf = requestAnimationFrame(frame);
    else if (typeof REST !== "undefined" && REST.on) nap = setTimeout(next, 300);
    else
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (performance.now() - last < 28) next();
        else frame();
      });
  }
  function stop() {
    acts = [];
    clearTimeout(nap);
    hold(new Set());
    curtain(false);
    if (cv) {
      cv.remove();
      cv.width = cv.height = 1; // gives its memory back
      if (copy) copy.width = copy.height = 1;
    }
  }
  /* dur: length · solid: until when it holds pieces (hide) or covers the board · delay · cues: [[ms, function], ...]
     big: a scene that covers the board · alone: it is shown without a board · done: called when it has ended or was skipped */
  function add(a) {
    a.n = S && S.fx ? S.fx.n : null;
    a.born = performance.now();
    a.t0 = a.born + (a.delay || 0);
    if (a.solid == null) a.solid = a.hide || a.big ? a.dur : 0;
    acts.push(a);
    if (raf) cancelAnimationFrame(raf);
    clearTimeout(nap);
    frame();
    return a;
  }
  const bigs = () => acts.filter((a) => a.big);
  const busy = () => bigs().length > 0;
  function skip() {
    for (const a of bigs()) a.dur = 0;
  }
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (busy() && performance.now() - Math.max(...bigs().map((a) => Math.max(a.t0, a.born))) > 250 && e.target.closest && e.target.closest("#board, .fxdim")) skip();
    },
    { capture: true, passive: true },
  );
  // resolves when no big scene is on (or after 4 seconds, whatever happens)
  const free = () =>
    new Promise((ok) => {
      const T = performance.now() + 4000,
        look = () => (busy() && performance.now() < T ? setTimeout(look, 120) : ok());
      look();
    });

  /* ---------- the paint box ---------- */
  const sprites = new Map();
  const keep = (k, make) => {
    let v = sprites.get(k);
    if (!v) {
      if (sprites.size > 220) sprites.clear();
      sprites.set(k, (v = make()));
    }
    return v;
  };
  const sheet = (w, h) => {
    const c = document.createElement("canvas");
    c.width = Math.ceil(w);
    c.height = Math.ceil(h);
    return c;
  };
  // a piece exactly as the board shows it in the current theme, on a sheet of 2 x 2 squares. tint: a flat silhouette
  function pieceSheet(t, c, tint) {
    const root = document.documentElement;
    return keep(`p${t}${c}${tint || ""}|${Math.round(s * q)}|${root.dataset.skin}|${root.dataset.theme}`, () => {
      const board = document.getElementById("board"),
        e = document.createElement("span");
      e.className = "pc " + c + (t[1] ? " shd" : "");
      e.style.cssText = "position:absolute;visibility:hidden";
      board.appendChild(e);
      const st = getComputedStyle(e),
        size = parseFloat(st.fontSize) * q,
        font = `${st.fontWeight} ${size}px ${st.fontFamily}`,
        col = st.color,
        shadows = st.textShadow === "none" ? [] : st.textShadow.split(/,(?![^(]*\))/);
      e.remove();
      const u = s * q,
        cc = sheet(u * 2, u * 2),
        g = cc.getContext("2d");
      g.font = font;
      g.textAlign = "center";
      const m = g.measureText(G_(t)),
        y = u + ((m.fontBoundingBoxAscent || size * 0.9) - (m.fontBoundingBoxDescent || size * 0.25)) / 2;
      g.fillStyle = col;
      // the outline and the shadow of the style sheet: each is drawn by a glyph that itself lies outside the sheet
      for (const sh of shadows.reverse()) {
        const c2 = sh.match(/rgba?\([^)]*\)|color\([^)]*\)|#\w+/),
          n = (sh.replace(c2 ? c2[0] : "", "").match(/-?[\d.]+px/g) || []).map(parseFloat);
        g.shadowColor = c2 ? c2[0] : "#000";
        g.shadowBlur = (n[2] || 0) * q;
        g.shadowOffsetX = u * 4 + (n[0] || 0) * q;
        g.shadowOffsetY = (n[1] || 0) * q;
        g.fillText(G_(t), u - u * 4, y);
      }
      g.shadowColor = "transparent";
      g.fillText(G_(t), u, y);
      if (tint) {
        g.globalCompositeOperation = "source-in";
        g.fillStyle = tint;
        g.fillRect(0, 0, u * 2, u * 2);
      }
      return cc;
    });
  }
  const G_ = (t) => G0(t[0]);
  function piece(t, c, x, y, o = {}) {
    if (o.a === 0) return;
    G.save();
    G.translate(x, y);
    if (o.rot) G.rotate(o.rot);
    G.scale((o.k || 1) * (o.sx || 1), (o.k || 1) * (o.sy || 1));
    if (o.a != null) G.globalAlpha *= o.a;
    G.drawImage(pieceSheet(t, c, o.tint), -1, -1, 2, 2);
    G.restore();
  }
  // one of the painted props: its feet (or, with mid, its middle) at (x, y), h squares high. false while it is loading
  function fig(k, x, y, h, o = {}) {
    const im = pics[k];
    if (!im || !im.ok) return load(k), false;
    const w = (h * im.width) / im.height;
    G.save();
    G.translate(x, y);
    if (o.rot) G.rotate(o.rot);
    G.scale((o.face || 1) * (o.sx || 1), o.sy || 1);
    if (o.a != null) G.globalAlpha *= cl(o.a);
    G.drawImage(im, -w / 2 + (o.dx || 0) * w, o.mid ? -h / 2 : -h, w, h);
    G.restore();
    return true;
  }
  // a soft round light
  function glow(x, y, r, col, a = 1, add = true) {
    if (a <= 0 || r <= 0) return;
    const c = keep("g" + col, () => {
      const c = sheet(128, 128),
        g = c.getContext("2d"),
        w = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      w.addColorStop(0, col);
      w.addColorStop(0.35, col + "99");
      w.addColorStop(0.7, col + "2a");
      w.addColorStop(1, col + "00");
      g.fillStyle = w;
      g.fillRect(0, 0, 128, 128);
      return c;
    });
    G.save();
    G.globalAlpha *= cl(a);
    if (add) G.globalCompositeOperation = "lighter";
    G.drawImage(c, x - r, y - r, r * 2, r * 2);
    G.restore();
  }
  // a shaft of light that falls from above onto (x, y); w: its half width at the ground. It fades towards the top
  function shaft(x, y, w, h, col, a) {
    if (a <= 0 || w <= 0) return;
    const c = keep("s" + col, () => {
      const c = sheet(128, 256),
        g = c.getContext("2d"),
        im = g.createImageData(128, 256),
        [R1, G1, B1] = [1, 3, 5].map((i) => parseInt(col.slice(i, i + 2), 16));
      for (let j = 0; j < 256; j++)
        for (let i = 0; i < 128; i++) {
          const v = j / 255,
            half = 0.62 + 0.38 * v,
            u = Math.abs(i / 63.5 - 1) / half,
            k = u >= 1 ? 0 : Math.pow(1 - u * u, 1.4) * Math.min(1, v * 1.8) * (v > 0.94 ? (1 - v) / 0.06 : 1),
            n = (j * 128 + i) * 4,
            m = Math.pow(1 - Math.min(1, u), 2) * 0.7;
          im.data[n] = R1 + (255 - R1) * m;
          im.data[n + 1] = G1 + (255 - G1) * m;
          im.data[n + 2] = B1 + (255 - B1) * m;
          im.data[n + 3] = 235 * k;
        }
      g.putImageData(im, 0, 0);
      return c;
    });
    G.save();
    G.globalAlpha *= cl(a);
    G.drawImage(c, x - w, y - h, w * 2, h);
    G.restore();
  }
  const alpha = (a, fn) => {
    if (a <= 0) return;
    G.save();
    G.globalAlpha *= cl(a);
    fn();
    G.restore();
  };
  const move = (x, y, rot, k, fn) => {
    G.save();
    G.translate(x, y);
    if (rot) G.rotate(rot);
    if (k !== 1) G.scale(k, k);
    fn();
    G.restore();
  };
  const disc = (x, y, r, col, ry = r) => {
    G.fillStyle = col;
    G.beginPath();
    G.ellipse(x, y, Math.max(0, r), Math.max(0, ry), 0, 0, PI2);
    G.fill();
  };
  const ring = (x, y, r, w, col, a = 1, ry = r) =>
    alpha(r > 0 ? a : 0, () => {
      G.strokeStyle = col;
      G.lineWidth = Math.max(0.001, w);
      G.beginPath();
      G.ellipse(x, y, Math.max(0, r), Math.max(0, ry), 0, 0, PI2);
      G.stroke();
    });
  const poly = (pts, col, line, w) => {
    G.beginPath();
    pts.forEach((p, i) => (i ? G.lineTo(p[0], p[1]) : G.moveTo(p[0], p[1])));
    G.closePath();
    if (col) {
      G.fillStyle = col;
      G.fill();
    }
    if (line) {
      G.strokeStyle = line;
      G.lineWidth = w;
      G.lineJoin = "round";
      G.stroke();
    }
  };
  // shapes written as svg paths: [colour, path] or [colour, path, line width]. k = size of one path unit in squares
  const paths = new Map();
  const art = (x, y, k, list, o = {}) => {
    G.save();
    G.translate(x, y);
    if (o.rot) G.rotate(o.rot);
    G.scale(k * (o.sx || 1), k * (o.sy || 1));
    if (o.a != null) G.globalAlpha *= cl(o.a);
    for (const [c, d, w] of list) {
      let p = paths.get(d);
      if (!p) paths.set(d, (p = new Path2D(d)));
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
  const star = (x, y, r, col, a = 1, rot = 0, thin = 0.14) =>
    alpha(a, () => {
      const p = [];
      for (let i = 0; i < 8; i++) {
        const w = rot + (i * Math.PI) / 4,
          d = i % 2 ? r * thin : r;
        p.push([x + Math.cos(w) * d, y + Math.sin(w) * d]);
      }
      poly(p, col);
    });
  // a crescent: the trace of a blade. p: how far the swing has come, tail: how much of it has faded behind it
  function crescent(x, y, r, a0, a1, w, col, p, tail = 0) {
    if (p <= tail) return;
    const n = 18,
      out = [],
      inn = [];
    for (let i = 0; i <= n; i++) {
      const u = mix(tail, p, i / n),
        a = mix(a0, a1, u),
        k = Math.sin((i / n) * Math.PI * 0.92 + 0.08) * w;
      out.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
      inn.unshift([x + Math.cos(a) * (r - k), y + Math.sin(a) * (r - k)]);
    }
    poly(out.concat(inn), col);
  }
  // sparks that fly off from (x, y) from time 0 on: cols, n, d how far, up, fall, size, life (ms), long: drawn as streaks
  function sparks(x, y, t, o) {
    const life = o.life || 700;
    if (t < 0 || t > life * 1.3) return;
    const n = o.n || 14,
      sd = o.seed || 0;
    for (let i = 0; i < n; i++) {
      const L = life * (0.6 + 0.6 * rn(i, sd)),
        u = t / L;
      if (u >= 1) continue;
      const a = o.dir != null ? o.dir + (rn(i, sd + 1) - 0.5) * (o.fan || 1.2) : rn(i, sd + 1) * PI2,
        d = (o.d || 1.2) * (0.3 + 0.7 * rn(i, sd + 2)),
        e = eo(u),
        px = x + Math.cos(a) * d * e,
        py = y + Math.sin(a) * d * e - (o.up || 0) * u + (o.fall || 0) * u * u,
        r = (o.size || 0.05) * (0.5 + 0.9 * rn(i, sd + 3)) * (1 - u * 0.6),
        c = o.cols[i % o.cols.length];
      G.globalAlpha = (1 - u * u) * (o.a || 1);
      if (o.shape) o.shape(px, py, r, c, rn(i, sd + 4) * PI2 + u * 7 * (rn(i, sd + 5) - 0.5), i);
      else if (o.long) {
        const b = eo(Math.max(0, u - 0.12));
        G.strokeStyle = c;
        G.lineWidth = r;
        G.lineCap = "round";
        G.beginPath();
        G.moveTo(x + Math.cos(a) * d * b, y + Math.sin(a) * d * b - (o.up || 0) * u + (o.fall || 0) * u * u);
        G.lineTo(px, py);
        G.stroke();
      } else disc(px, py, r, c);
    }
    G.globalAlpha = 1;
  }
  // dust that rolls away over the board from a landing
  function dust(x, y, t, o = {}) {
    const L = o.life || 520,
      u = t / L;
    if (u < 0 || u >= 1) return;
    const n = o.n || 9;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI2 + rn(i, 3) * 0.6,
        d = (o.r || 0.62) * (0.45 + 0.55 * eo(u)) * (0.8 + 0.4 * rn(i, 5));
      glow(x + Math.cos(a) * d, y + 0.28 + Math.sin(a) * d * 0.5, (0.16 + 0.2 * u) * (0.8 + 0.6 * rn(i, 6)) * (o.k || 1), o.col || "#b8a488", (1 - u) * (o.a || 0.75), false);
    }
  }
  // the pieces of a broken piece. cuts: a list of polygons around (0, 0), see CUT
  function shards(t, c, x, y, ms, polys, o = {}) {
    const L = o.life || 620,
      u = ms / L;
    if (u >= 1) return;
    const e = eo(cl(u));
    for (let i = 0; i < polys.length; i++) {
      const P = polys[i];
      let mx = 0,
        my = 0;
      P.forEach((p) => ((mx += p[0] / P.length), (my += p[1] / P.length)));
      const d = Math.hypot(mx, my) || 1,
        sp = (o.d || 0.7) * (0.7 + 0.6 * rn(i, 9)),
        vx = (mx / d) * sp + (o.vx || 0),
        vy = (my / d) * sp + (o.vy || 0);
      G.save();
      G.globalAlpha *= 1 - ei(cl(u));
      G.translate(x + mx + vx * e, y + my + vy * e + (o.fall == null ? 0.5 : o.fall) * u * u);
      G.rotate((rn(i, 8) - 0.5) * (o.spin == null ? 3 : o.spin) * e);
      G.scale(1 - 0.3 * u, 1 - 0.3 * u);
      G.beginPath();
      P.forEach((p, k) => (k ? G.lineTo(p[0] - mx, p[1] - my) : G.moveTo(p[0] - mx, p[1] - my)));
      G.closePath();
      G.clip();
      G.drawImage(pieceSheet(t, c, o.tint), -1 - mx, -1 - my, 2, 2);
      if (o.hot) {
        // glowing hot, cooling down
        G.globalAlpha *= 0.75 * (1 - u);
        G.drawImage(pieceSheet(t, c, o.hot), -1 - mx, -1 - my, 2, 2);
      }
      G.restore();
    }
  }
  const CUT = {
    // one clean cut at angle a: two halves
    half: (a) => {
      const c = Math.cos(a),
        n = Math.sin(a),
        P = (u, v) => [u * c - v * n, u * n + v * c];
      return [
        [P(-1, 0), P(1, 0), P(1, -1), P(-1, -1)],
        [P(-1, 0), P(1, 0), P(1, 1), P(-1, 1)],
      ];
    },
    three: (a) => {
      const c = Math.cos(a),
        n = Math.sin(a),
        P = (u, v) => [u * c - v * n, u * n + v * c];
      return [
        [P(-1, -0.13), P(1, -0.13), P(1, -1), P(-1, -1)],
        [P(-1, -0.13), P(1, -0.13), P(1, 0.15), P(-1, 0.15)],
        [P(-1, 0.15), P(1, 0.15), P(1, 1), P(-1, 1)],
      ];
    },
    // burst into splinters
    burst: (seed = 1, n = 7) => {
      const out = [],
        A = (i) => ((i + (rn(i % n, seed) - 0.5) * 0.7) / n) * PI2,
        P = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
      for (let i = 0; i < n; i++) {
        const a = A(i),
          b = i === n - 1 ? A(0) + PI2 : A(i + 1),
          ra = 0.2 + 0.1 * rn(i, seed + 1),
          rb = 0.2 + 0.1 * rn((i + 1) % n, seed + 1);
        out.push([[0, 0], P(a, ra), P(b, rb)], [P(a, ra), P(a, 0.85), P(b, 0.85), P(b, rb)]);
      }
      return out;
    },
  };
  // words, letter by letter. size in squares; on: ms since the first letter
  let tf = "",
    tfOf;
  function words(txt, x, y, size, o = {}) {
    const skin = document.documentElement.dataset.skin;
    if (!tf || tfOf !== skin) {
      tfOf = skin;
      tf = getComputedStyle(document.documentElement).getPropertyValue("--tf") || "Georgia,serif";
    }
    const k = 0.01;
    G.save();
    G.translate(x, y);
    G.scale(k, k);
    G.font = `${o.weight || 800} ${size / k}px ${tf}`;
    G.textBaseline = "middle";
    G.textAlign = "left";
    const gap = ((o.gap == null ? 0.05 : o.gap) * size) / k,
      L = [...txt],
      W = L.map((c) => G.measureText(c).width + gap),
      w = W.reduce((a, b) => a + b, -gap),
      fit = Math.min(1, ((o.max || 7.4) / k) / w);
    G.scale(fit, fit);
    let px = -w / 2;
    const base = G.globalAlpha;
    L.forEach((c, i) => {
      const u = o.on == null ? 1 : at(o.on, i * (o.step || 28), i * (o.step || 28) + (o.each || 260));
      if (u > 0) {
        G.save();
        G.translate(px + W[i] / 2, 0);
        const z = o.slam ? mix(2.6, 1, eo(u)) : 1;
        G.scale(z, z);
        G.translate(0, o.slam ? 0 : (1 - eo(u)) * size * 30);
        G.globalAlpha = base * u;
        G.lineJoin = "round";
        G.lineWidth = (size / k) * 0.16;
        G.strokeStyle = o.edge || "#1a0a10";
        G.strokeText(c, -W[i] / 2, 0);
        const g = keepGrad(o.col || "gold", size / k);
        G.fillStyle = g;
        G.fillText(c, -W[i] / 2, 0);
        G.restore();
      }
      px += W[i];
    });
    G.restore();
    return w * k * fit;
  }
  const keepGrad = (col, h) => {
    const S = { gold: ["#fff3b8", "#ffd65a", "#c98a17"], white: ["#ffffff", "#ffffff", "#e6dcd0"] }[col] || [col, col, col],
      g = G.createLinearGradient(0, -h * 0.4, 0, h * 0.4);
    g.addColorStop(0, S[0]);
    g.addColorStop(0.5, S[1]);
    g.addColorStop(1, S[2]);
    return g;
  };
  // the name of the ability on a dark band, away from the squares that matter (ys)
  function title(t, D, name, col, ys = [], sub = "", mid) {
    const a = hump(t, 260, 480, D - 460, D - 200),
      room = (y) => Math.min(9, ...ys.map((v) => Math.abs(v - y))),
      edge = room(7.2) > room(0.8) ? 7.2 : 0.8,
      // mid: no room at either edge, so it may stand between the pieces
      y = mid && room(edge) < 0.9 ? [2, 3, 4, 5, 6].reduce((p, v) => (room(v) > room(p) ? v : p), edge) : edge;
    alpha(a, () => {
      const g = G.createLinearGradient(0, 0, 8, 0);
      g.addColorStop(0, "#0a050c00");
      g.addColorStop(0.2, "#0a050cd8");
      g.addColorStop(0.8, "#0a050cd8");
      g.addColorStop(1, "#0a050c00");
      G.fillStyle = g;
      G.fillRect(0, y - 0.5, 8, 1);
      const w = words(name, 4, y - (sub ? 0.1 : 0), 0.56, { on: t - 300, max: 6 }) / 2,
        l = eo(at(t, 380, 900));
      if (sub) words(sub, 4, y + 0.32, 0.2, { col: "white", weight: 600, gap: 0.12, on: t - 520, step: 14 });
      G.fillStyle = col;
      for (const d of [-1, 1]) {
        G.fillRect(4, y + d * 0.5 - 0.015, 3.2 * l, 0.03);
        G.fillRect(4 - 3.2 * l, y + d * 0.5 - 0.015, 3.2 * l, 0.03);
        star(4 + d * (w + 0.35), y - (sub ? 0.1 : 0), 0.16, col, l, 0, 0.4);
      }
    });
  }
  const round = (x, y, w, h, r) => {
    G.beginPath();
    G.moveTo(x + r, y);
    G.arcTo(x + w, y, x + w, y + h, r);
    G.arcTo(x + w, y + h, x, y + h, r);
    G.arcTo(x, y + h, x, y, r);
    G.arcTo(x, y, x + w, y, r);
    G.closePath();
  };
  // The board opens onto the landscape of a deity: an iris grows from (x, y), and at the end the picture fades away.
  // The other pieces stay as shadows; the squares in the scene (on) lie on lit plates. behind()
  // draws what stands in the landscape, inner() what happens on the squares.
  function land(k, t, D, o, inner) {
    const im = pics["land-" + k],
      a = 1 - at(t, D - 420, D),
      open = eo(at(t, 0, 420)) * 12;
    if (!im || !im.ok) load("land-" + k);
    alpha(a, () => {
      G.save();
      round(-0.06, -0.06, 8.12, 8.12, 0.06);
      G.clip();
      if (open < 12) {
        G.beginPath();
        G.arc(o.x, o.y, open, 0, PI2);
        G.clip();
      }
      if (o.zoom) {
        G.translate(o.zoom.x, o.zoom.y);
        G.scale(o.zoom.k, o.zoom.k);
        G.translate(-o.zoom.x, -o.zoom.y);
      }
      G.fillStyle = o.sky || "#1a0c18";
      G.fillRect(-0.1, -0.1, 8.2, 8.2);
      if (im && im.ok) {
        const z = 8.2 * (1.02 + 0.07 * (t / D)),
          m = (z - 8.2) / 2;
        G.drawImage(im, -0.1 - m, -0.1 - m, z, z);
      }
      G.fillStyle = o.veil || "#0a050c33";
      G.fillRect(-0.1, -0.1, 8.2, 8.2);
      S.board.forEach((p, i) => {
        if (!p || o.bare || o.on.includes(i)) return;
        const c = xy(i);
        piece(look(p), p.c, c.x, c.y, { tint: o.shade || "#0a050c", a: 0.16 });
      });
      if (o.behind) o.behind();
      for (const i of o.on) {
        const c = xy(i),
          e = back(at(t, 200, 520));
        if (e <= 0) continue;
        move(c.x, c.y, 0, e, () => {
          glow(0, 0, 0.95, o.col, o.bright ? 0.5 : 0.28, !o.bright);
          round(-0.48, -0.48, 0.96, 0.96, 0.1);
          G.fillStyle = o.plate || "#e9dcc4e8";
          G.fill();
          G.lineWidth = 0.045;
          G.strokeStyle = o.col;
          G.stroke();
        });
      }
      inner();
      G.restore();
      if (open < 11 && t > 0) ring(o.x, o.y, open, 0.1, o.col, 1 - at(t, 200, 420));
    });
  }
  const shake = (t, at0, k = 0.09, L = 320) => {
    const u = (t - at0) / L;
    if (u < 0 || u > 1) return;
    const d = k * (1 - u) * (1 - u);
    G.translate(Math.sin(u * 34) * d, Math.cos(u * 27) * d * 0.7);
  };

  /* ---------- what makes a blow land ---------- */
  // the clock of a scene stands still for L ms at the moment of the blow
  const freeze = (t, hit, L) => (t < hit ? t : t < hit + L ? hit : t - L);
  // the whole board is knocked, k in squares; x, y: the way of the blow
  function jolt(k = 0.1, x = 0, y = 1) {
    const b = document.getElementById("board");
    if (!b || !b.animate) return;
    const f = (u) => ({ transform: `translate(${(x * u * k * s).toFixed(1)}px,${(y * u * k * s).toFixed(1)}px)` });
    b.animate([f(0), f(1), f(-0.62), f(0.4), f(-0.24), f(0.12), f(0)], { duration: 220 + 900 * Math.min(0.3, k), easing: "linear" });
  }
  // the picture leans in on (x, y) before the blow and is thrown back by it. For the zoom of land()
  const lean = (t, a, hit, x, y, k = 0.1) => ({ x, y, k: 1 + k * 0.6 * io(at(t, a, hit)) * (1 - at(t, hit, hit + 60)) + k * 1.5 * (t >= hit ? Math.pow(1 - at(t, hit, hit + 420), 3) : 0) });
  const flash = (t, hit, col = "#fff", L = 220, a = 0.9) => {
    if (t < hit || t > hit + L) return;
    alpha(a * Math.pow(1 - at(t, hit, hit + L), 2), () => {
      G.fillStyle = col;
      G.fillRect(-0.1, -0.1, 8.2, 8.2);
    });
  };
  // wedges of light around (x, y), from r0 outwards. u: 0 long .. 1 gone
  const rays = (x, y, r0, r1, n, col, a, seed = 1, w = 0.05) =>
    alpha(a, () => {
      G.fillStyle = col;
      G.beginPath();
      for (let i = 0; i < n; i++) {
        const q = ((i + 0.7 * rn(i, seed)) / n) * PI2,
          b = w * (0.4 + rn(i, seed + 1)),
          r = mix(r0, r1, 0.35 * rn(i, seed + 2)),
          R = r1 * (0.75 + 0.5 * rn(i, seed + 3));
        G.moveTo(x + Math.cos(q) * r, y + Math.sin(q) * r);
        G.lineTo(x + Math.cos(q - b) * R, y + Math.sin(q - b) * R);
        G.lineTo(x + Math.cos(q + b) * R, y + Math.sin(q + b) * R);
      }
      G.fill();
    });
  // light is drawn in towards (x, y) while a blow is gathered. u: 0..1
  function gather(x, y, u, col, r = 3, n = 26) {
    if (u <= 0 || u >= 1) return;
    G.save();
    G.lineCap = "round";
    G.strokeStyle = col;
    for (let i = 0; i < n; i++) {
      const v = (u * 1.9 + rn(i, 31)) % 1,
        q = rn(i, 32) * PI2,
        d = r * (1 - v * v),
        e = d + 0.7 * v;
      G.globalAlpha = Math.sin(v * Math.PI) * Math.min(1, u * 4) * 0.9;
      G.lineWidth = 0.02 + 0.035 * rn(i, 33);
      G.beginPath();
      G.moveTo(x + Math.cos(q) * d, y + Math.sin(q) * d);
      G.lineTo(x + Math.cos(q) * e, y + Math.sin(q) * e);
      G.stroke();
    }
    G.restore();
  }
  // a wall of air: a ring that is thick at the front and thin behind
  const blast = (x, y, r, col, a, flat = 1) => {
    if (r <= 0) return;
    for (const [k, w, o] of [[1, 0.2, 0.28], [1, 0.09, 0.8], [0.985, 0.03, 1]]) ring(x, y, r * k, w * Math.min(1, r), o === 1 ? "#ffffff" : col, a * o, r * k * flat);
  };
  // everything painted so far is cut along a line through (x, y) at the angle w, and the halves slip apart by d
  let copy;
  function split(x, y, w, d, col) {
    if (d < 0.003 || !cv) return;
    copy = copy || sheet(1, 1);
    if (copy.width !== cv.width || copy.height !== cv.height) {
      copy.width = cv.width;
      copy.height = cv.height;
    }
    const g = copy.getContext("2d");
    g.globalCompositeOperation = "copy";
    g.drawImage(cv, 0, 0);
    const c = Math.cos(w),
      n = Math.sin(w);
    G.save();
    round(-0.06, -0.06, 8.12, 8.12, 0.06);
    G.clip();
    G.fillStyle = col;
    G.fillRect(-0.1, -0.1, 8.2, 8.2);
    for (const e of [-1, 1]) {
      const mx = (c * 0.55 - n * 0.5) * d * e,
        my = (n * 0.55 + c * 0.5) * d * e,
        P = (u, v) => [x + mx + c * u - n * v, y + my + n * u + c * v];
      G.save();
      G.beginPath();
      [P(-14, 0), P(14, 0), P(14, 14 * e), P(-14, 14 * e)].forEach((p, i) => (i ? G.lineTo(...p) : G.moveTo(...p)));
      G.clip();
      G.drawImage(copy, view.x + mx, view.y + my, view.w, view.h);
      G.restore();
      G.strokeStyle = "#fff";
      G.lineWidth = 0.035;
      G.beginPath();
      G.moveTo(...P(-14, 0));
      G.lineTo(...P(14, 0));
      G.stroke();
    }
    G.restore();
  }

  return {
    freeze, jolt, lean, flash, rays, gather, blast, split,
    // the power was aimed by hand (js/aim-scenes.js): its scene begins at this time, where the aiming left off
    head: 0,
    aimed: null,
    has: (a) => acts.includes(a),
    get pics() { return pics; },
    add, busy, skip, free, need, stop, xy, load, middle,
    get G() { return G; },
    get view() { return view; },
    cl, at, eo, ei, io, back, hump, mix, rn, PI2,
    piece, fig, glow, shaft, alpha, move, disc, ring, poly, art, star, crescent, sparks, dust, shards, CUT, words, title, land, shake, round,
  };
})();
