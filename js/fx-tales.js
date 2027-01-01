// Deities Chess · The scenes of the Minstrel and of Reficul (the stage is js/fx-stage.js, the props are js/fx-scenes.js)
//   story    his lute plays by itself, the song winds around the listener, and the eyes of the whole board fall shut
//   shadow   under the starting square the fallen piece hangs upside down in the black water, and is turned up again
//   mpick    a pawn takes the shape of the Minstrel
//   fade, wake, slept   what the turns bring: a shadow goes, somebody wakes, a side sleeps through its turn
(() => {
  const X = FXS,
    { cl, at, eo, ei, io, back, hump, mix, rn, PI2, xy, piece, glow, shaft, alpha, move, disc, ring, art, star, sparks, words, title, land, freeze, lean, flash, rays, gather, blast, poly } = X,
    { smoke, night, crown, wing, feather, wave, strikeFrame, smear, boom, rift, cue } = PROPS,
    G = () => X.G;
  const TEAL = "#3fd0c9",
    VIO = "#b79bff";

  /* ---------- props ---------- */
  // the lute: the middle of its body is (0, 0), the neck points up, about 110 high
  const BODY = "M0-32C12-26 29-14 29 6 29 24 15 35 0 35S-29 24-29 6C-29-14-12-26 0-32z",
    LUTE = [
      ["#1c0d06", "M-5.5-26L-4.6-82H4.6L5.5-26z", 5],
      ["#1c0d06", "M-6-80H6L17-98 9-104-5-90z", 5],
      ["#1c0d06", BODY, 5.5],
      ["#6b3d1a", "M-5.5-26L-4.6-82H4.6L5.5-26z"],
      ["#9a5c2a", "M-5.5-26L-4.6-82H-.6V-26z"],
      ["#e6c257", "M-5-38H5M-5-48H5M-4.9-58H4.9M-4.8-68H4.8", 1.1],
      ["#6b3d1a", "M-6-80H6L17-98 9-104-5-90z"],
      ["#14868c", "M-6.2-83.5H6.2V-78H-6.2z"],
      ["#e6c257", "M7-84L14-81M10-90L17-87M-3-87L-10-90M1-93L-5-98", 2.6],
      ["#d98a35", BODY],
      ["#f3b562", "M0-32C-12-26-29-14-29 6-29 24-15 35 0 35-12 30-19 20-19 5-19-12-8-24 0-32z"],
      ["#b0661f", "M0-32C12-26 29-14 29 6 29 24 15 35 0 35 14 30 21 20 21 5 21-12 9-24 0-32z"],
      ["#fff0c8", "M-22-4C-25 6-22 17-16 23", 2.2],
      ["#3a1d08", "M0-11a10.5 10.5 0 1 0 .01 0z"],
      ["#f6d48f", "M0-13a12.5 12.5 0 1 0 .01 0z", 1.8],
      ["#5a2f10", "M-12 22H12v4.5H-12z"],
      ["#14868c", "M0-5.5l5 5-5 5-5-5z"],
      ["#c8fff8", "M0-3l2.5 2.5L0 2l-2.5-2.5z"],
    ];
  // k: one unit in squares; hum: how strongly the strings tremble (0..1)
  function lute(x, y, k, rot, t, hum = 0, a = 1) {
    if (k <= 0) return;
    alpha(a, () =>
      move(x, y, rot, 1, () => {
        art(0, 0, k, LUTE);
        const g = G();
        g.lineCap = "round";
        for (let i = 0; i < 4; i++) {
          const q = (i - 1.5) * 2.2;
          g.strokeStyle = i % 2 ? "#fff6dc" : "#c8fff8";
          g.lineWidth = 0.75 * k;
          g.beginPath();
          g.moveTo(q * 1.6 * k, 23 * k);
          g.quadraticCurveTo((q * 1.3 + Math.sin(t / 9 + i * 2) * 3.4 * hum) * k, -12 * k, q * 0.8 * k, -80 * k);
          g.stroke();
        }
      }),
    );
  }
  // a note of the song, h high
  const NOTE = ["M-2 0V-22L16-27V-5", "M-7 4a6 4.5 0 1 0 .01 0zM-2-22L16-27v6L-2-16z", "M-2 0V-22C0-14 9-14 8-5"];
  const note = (x, y, h, n, col, a = 1, rot = 0) => {
    if (a <= 0) return;
    const k = h / 34;
    const two = n % 2 === 0,
      heads = two ? "M-13 0a6.5 4.8 0 1 0 13 0a6.5 4.8 0 1 0-13 0zM4-5a6.5 4.8 0 1 0 13 0a6.5 4.8 0 1 0-13 0z" : "M-13 0a6.5 4.8 0 1 0 13 0a6.5 4.8 0 1 0-13 0z",
      stem = two ? "M-1.5-1V-24L15.5-29V-6" : NOTE[2],
      bar = "M-1.5-24L15.5-29V-23L-1.5-18z";
    art(x, y, k, [["#06343a", heads, 5], ["#06343a", stem, 7], ...(two ? [["#06343a", bar, 5]] : []), [col, heads], [col, stem, 3], ...(two ? [[col, bar]] : [])], { rot, a });
  };
  const ZED = "M-7-8H7L-7 8H7",
    zed = (x, y, h, a = 1, rot = 0, col = "#eafffb") => art(x, y, h / 20, [["#06343a", ZED, 8], [col, ZED, 3.6]], { rot, a });
  // the Zs that rise from a sleeper at (x, y)
  const snore = (x, y, t, k = 1, n = 3) => {
    for (let i = 0; i < n; i++) {
      const u = (t / 1900 + i / n) % 1;
      zed(x + (0.22 + 0.5 * u + 0.06 * Math.sin(u * 9)) * k, y - (0.3 + 0.75 * u) * k, (0.16 + 0.16 * u) * k, Math.sin(Math.PI * u), 0.25 * Math.sin(u * 6));
    }
  };
  // the five lines of his song along a way P(v) → { x, y }, from v0 to v1. wide: the distance between the outer lines
  function song(P, v0, v1, wide, a, t, o = {}) {
    if (v1 - v0 < 0.01 || a <= 0) return;
    const g = G(),
      n = 46,
      pt = (v, d) => {
        const p = P(v),
          q = P(v + 0.01),
          w = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2,
          s = d * wide * (0.55 + 0.45 * Math.sin(v * 7 - t / 300)) * Math.min(1, (v - v0) * 8 + 0.1);
        return [p.x + Math.cos(w) * s, p.y + Math.sin(w) * s];
      };
    g.save();
    g.globalAlpha *= a;
    g.lineCap = "round";
    g.lineJoin = "round";
    const path = (d) => {
      g.beginPath();
      for (let i = 0; i <= n; i++) g[i ? "lineTo" : "moveTo"](...pt(mix(v0, v1, i / n), d));
      g.stroke();
    };
    for (const [c, w, al] of [["#06343a", wide * 1.5, 0.35], [TEAL, wide * 1.15, 0.28]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.globalAlpha = a * al;
      path(0);
    }
    g.globalAlpha = a;
    for (let i = -2; i <= 2; i++) {
      g.strokeStyle = i % 2 ? "#c8fff8" : "#ffffff";
      g.lineWidth = 0.026;
      path(i / 4);
    }
    g.restore();
    const m = o.notes || 7;
    for (let i = 0; i < m; i++) {
      const v = (i / m + t / 2600) % 1;
      if (v < v0 || v > v1) continue;
      const [x, y] = pt(v, ((i * 2) % 5) / 4 - 0.5);
      note(x, y, Math.min(0.42, 0.1 + wide * 0.75) + 0.04 * Math.sin(t / 120 + i), i, i % 3 ? "#f4fffd" : "#ffe08a", a * Math.min(1, (v1 - v) * 9, (v - v0) * 9), Math.sin(t / 200 + i) * 0.15);
    }
  }
  const moon = (x, y, r, a, smile = 1) => {
    if (a <= 0 || r <= 0) return;
    glow(x, y, r * 2.3, "#ffe9a8", 0.6 * a);
    alpha(a, () => {
      disc(x, y, r * 1.03, "#a8823a");
      disc(x, y, r, "#fff3c4");
      for (const [p, q, s] of [[-0.45, -0.4, 0.16], [0.5, 0.36, 0.2], [0.42, -0.5, 0.1], [-0.4, 0.5, 0.11]]) disc(x + p * r, y + q * r, s * r, "#efd58e");
      if (smile) art(x, y, r / 50, [["#8a6526", "M-24-6q9 8 18 0M6-6q9 8 18 0M-9 13q9 7 18 0", 3.4]]);
    });
  };
  // two great eyelids over the whole picture. u: 0 open .. 1 shut
  function lids(u, col = "#061a30") {
    if (u <= 0.001) return;
    const g = G();
    for (const s of [-1, 1]) {
      const edge = 4 + s * mix(5.6, -0.06, u), // where the middle of the lid is
        bend = s * mix(2.6, 0.5, u);
      g.beginPath();
      g.moveTo(-0.2, 4 + s * 4.4);
      g.lineTo(-0.2, edge + bend);
      g.quadraticCurveTo(4, edge - bend, 8.2, edge + bend);
      g.lineTo(8.2, 4 + s * 4.4);
      g.closePath();
      g.fillStyle = col;
      g.fill();
      g.lineWidth = 0.09;
      g.strokeStyle = s < 0 ? TEAL : "#1d6f86";
      g.stroke();
      // lashes of light at the upper lid
      if (s < 0)
        for (let i = 1; i < 12; i++) {
          const v = i / 12,
            x = -0.2 + 8.4 * v,
            y = (1 - v) * (1 - v) * (edge + bend) + 2 * v * (1 - v) * (edge - bend) + v * v * (edge + bend);
          move(x, y, (0.5 - v) * 0.9, 1, () => poly([[-0.05, -0.02], [0.05, -0.02], [0, 0.42]], "#8ff0e8"));
        }
    }
  }
  const REST0 = { rot: -0.19, dy: 0.04 }; // how a sleeper leans (css/new-deities.css)
  const sleeper = (p, x, y, u, t, o = {}) => piece(look(p), p.c, x + Math.sin(t / 620) * 0.01 * u, y + REST0.dy * u, { rot: REST0.rot * u + Math.sin(t / 620) * 0.02 * u, ...o });

  /* ---------- the Minstrel's Story ---------- */
  SCN.story = (f) => {
    const a = xy(f.from),
      b = xy(f.to),
      m = S.board[f.from],
      v = S.board[f.to];
    if (!m || !v) return 0;
    const king = v.t === "k",
      D = king ? 3300 : 2900,
      H = 130,
      hit = 1420,
      // the lute hangs where there is room for it, on the far side of the listener
      side = a.x + b.x > 8 ? -1 : 1,
      lx = cl((a.x + b.x) / 2 + side * 2.7, 1.5, 6.5),
      ly = cl((a.y + b.y) / 2 + ((a.y + b.y) / 2 > 4 ? -1.3 : 1.3), 2.5, 5.9),
      tilt = side * 0.5,
      // from its strings the song winds up and around the listener, closer and closer
      a1 = Math.atan2(ly - b.y, lx - b.x),
      P = (u) => {
        const q = a1 + side * u * 7.6,
          r = mix(Math.hypot(lx - b.x, ly - b.y), 0.62, Math.pow(u, 0.62));
        return { x: b.x + Math.cos(q) * r, y: b.y + Math.sin(q) * r * 0.82 };
      };
    X.add({
      big: true, delay: -X.head, dur: D + H, solid: D + H - 420, hide: [f.from, f.to],
      cues: [cue(Math.max(X.head, 360), "lute"), cue(Math.max(X.head, 560), "lullaby"), boom(hit, 0.14)],
      draw(T) {
        const t = freeze(T, hit, H),
          out = at(t, D - 900, D - 500);
        land("lullaby", t, D, { x: a.x, y: a.y, on: [f.from, f.to], col: TEAL, plate: "#a9dcd8f4", shade: "#031326", veil: "#04122a30", sky: "#0a1238", zoom: lean(t, 760, hit, b.x, b.y, 0.13) }, () => {
          night(t, 0.5 * hump(t, 480, 1100, hit, hit + 260), "#02101f", { x: b.x, y: b.y, r: 1.6 });
          // after the blow the moon stands behind the sleeper
          const mo = back(at(t, hit + 60, hit + 480));
          if (t > hit) moon(b.x, mix(b.y + 1.4, b.y - 0.1, mo), (king ? 1.5 : 1.25) * mo, 1 - out, 0);
          for (let i = 0; i < 16; i++) star(rn(i, 3) * 8, rn(i, 4) * 8, 0.13, "#eafffb", 0.5 + 0.5 * Math.sin(t / 220 + i * 2), t / 900);
          piece(look(m), m.c, a.x, a.y - 0.07 * Math.abs(Math.sin(t / 170)) * (1 - at(t, hit, hit + 300)), { rot: 0.07 * Math.sin(t / 170) });
          const grip = at(t, 560, hit - 60),
            pull = 1 - at(t, hit, hit + 260);
          song(P, 0, eo(grip), 0.62, pull, t, { notes: 11 });
          // the listener sways, and nods
          const nod = at(t, 760, hit),
            dz = Math.sin(t / 150) * 0.1 * nod;
          if (t < hit) sleeper(v, b.x, b.y, 0, t, { rot: dz - 0.16 * Math.pow(nod, 3), k: 1 });
          else {
            const u = back(at(t, hit, hit + 340));
            sleeper(v, b.x, b.y, 1, t, { rot: REST0.rot * u, k: 1 + 0.14 * (1 - at(t, hit, hit + 300)) });
            sleeper(v, b.x, b.y, 1, t, { rot: REST0.rot * u, a: 0.5 * (1 - at(t, hit + 120, hit + 620)), tint: "#8ff0e8", k: 1 + 0.14 * (1 - at(t, hit, hit + 300)) });
            if (king) {
              // his crown slips off and hangs askew
              const s = at(t, hit + 380, hit + 820);
              crown(b.x + 0.36 * back(s), mix(b.y - 0.72, b.y - 0.16, ei(s)), 0.25, { rot: 0.75 * back(s), a: at(t, hit + 200, hit + 320) * (1 - out) });
            }
            alpha(1 - out, () => snore(b.x, b.y, t - hit, king ? 2 : 1.7, 4));
            ring(b.x, b.y, wave(0.3, 3.4, t, hit, hit + 620), 0.07, TEAL, 1 - at(t, hit + 60, hit + 600));
            ring(b.x, b.y, wave(0.3, 2.2, t, hit + 140, hit + 800), 0.045, "#ffe08a", 1 - at(t, hit + 200, hit + 780));
            sparks(b.x, b.y, t - hit, { n: 22, d: 3.4, up: 0.9, fall: 0.5, life: 1300, size: 0.34, cols: ["#f4fffd", "#ffe08a", TEAL], shape: (x, y, r, c, q, i) => note(x, y, r, i, c, 1, Math.sin(q) * 0.5) });
            sparks(b.x, b.y, t - hit, { n: 40, d: 3.2, up: 0.3, fall: 0.8, life: 1300, size: 0.05, cols: ["#fff", TEAL, "#ffe08a"], seed: 5 });
          }
          // the lute plays by itself
          const e = back(at(t, 240, 600)),
            la = 1 - at(t, hit + 260, hit + 620),
            hum = hump(t, 380, 470, hit, hit + 300);
          if (e > 0 && la > 0) {
            const beat = 1 + 0.035 * Math.pow(Math.max(0, Math.sin(t / 82)), 4) * hum;
            glow(lx, ly, 2.4, TEAL, 0.55 * la * cl(e));
            for (let i = 0; i < 3; i++) ring(lx, ly, 0.9 + ((t / 620 + i / 3) % 1) * 1.5, 0.035, "#8ff0e8", hum * (1 - ((t / 620 + i / 3) % 1)) * 0.8);
            lute(lx, ly, 0.031 * e * beat, tilt + 0.05 * Math.sin(t / 165) + (1 - eo(at(t, 240, 620))) * 3 * side, t, hum, la);
            star(lx - 0.5, ly - 0.3, 0.9 * Math.sin(Math.PI * at(t, 560, 860)), "#fff", 1, t / 300, 0.07);
          }
          gather(b.x, b.y, at(t, 960, hit), "#8ff0e8", 2.7, 30);
          // heavier and heavier, and shut
          const lid = t < hit ? 0.3 * Math.sin(Math.PI * at(t, 820, 1080)) + 0.5 * Math.sin(Math.PI * at(t, 1060, 1330)) + Math.pow(at(t, 1300, hit), 2) : 1 - io(at(t, hit + 20, hit + 430));
          lids(cl(lid));
          if (T >= hit && T < hit + H) {
            // the single picture in the dark: the sleeper, pale as the moon
            strikeFrame(T, hit, H, b.x, b.y, "#3fd0c9", () => {
              moon(b.x, b.y, 1.5, 1, 0);
              piece(look(v), v.c, b.x, b.y + 0.05, { k: 1.55, rot: REST0.rot, tint: "#06343a" });
              zed(b.x + 1.15 * (b.x > 5 ? -1 : 1), b.y - 1.15, 0.85, 1, 0.16);
            }, "#031326");
          }
          flash(T, hit + H, "#c8fff8", 260, 0.7);
          title(t, D, "The Minstrel’s Story", TEAL, [a.y, b.y], king ? "THE KING SLEEPS" : `THE ${PN[v.t].toUpperCase()} SLEEPS`);
        });
      },
    });
    return D + H - 420;
  };

  /* ---------- Reficul's Shadow ---------- */
  const SOOT = ["#2b2437", "#171221", "#8a6fd0"];
  const EMBER = ["#ff7a3d", "#ffb08a", VIO];
  // the broken halo of the fallen angel, r wide, seen from above
  function broken(x, y, r, rot, a = 1, flat = 0.34) {
    if (a <= 0) return;
    glow(x, y, r * 1.5, "#ff7a3d", 0.45 * a);
    const g = G();
    alpha(a, () => {
      for (const [c, w] of [["#1a0a10", 0.26], ["#d99a24", 0.17], ["#fff0a8", 0.05]]) {
        g.strokeStyle = c;
        g.lineWidth = r * w;
        g.lineCap = "butt";
        for (const [p, q] of [[0.25, 2.3], [2.75, 4.35], [4.75, 6.25]]) {
          g.beginPath();
          g.ellipse(x, y, r, r * flat, 0, p + rot, q + rot);
          g.stroke();
        }
      }
      for (const q of [0.03, 2.52, 4.55]) star(x + Math.cos(q + rot) * r, y + Math.sin(q + rot) * r * flat, 0.16, "#ff7a3d", 1, rot, 0.25);
    });
  }
  const pinion = (x, y, k, u, a = 1) => {
    for (const s of [-1, 1]) move(x + s * 0.12 * k, y, 0, 1, () => wing(k, u, s, a, SOOT));
  };
  // dark fire that licks around a square
  const blaze = (x, y, r, h, t, a) => {
    if (a <= 0) return;
    for (let i = 0; i < 13; i++) {
      const q = (i / 13) * PI2 + 0.2,
        z = h * (0.6 + 0.4 * Math.sin(t / 90 + i * 2.1)) * (0.7 + 0.3 * rn(i, 8)),
        px = x + Math.cos(q) * r,
        py = y + Math.sin(q) * r * 0.42;
      art(px, py, z / 27, [["#140a22", PROPS.FLAME, 3], [i % 3 ? "#6a3fd0" : "#ff6a2b", PROPS.FLAME]], { rot: Math.sin(t / 110 + i) * 0.12, a });
      art(px, py, (z * 0.5) / 27, [[i % 3 ? "#e0d0ff" : "#ffd28a", PROPS.FLAME]], { rot: Math.sin(t / 100 + i) * 0.14, a });
    }
  };
  SCN.shadow = (f) => {
    const a = xy(f.from),
      b = xy(f.to),
      c = f.c,
      D = 3000,
      H = 130,
      hit = 1460;
    const shade = (x, y, o = {}) => piece(f.t + "~", c, x, y, o);
    X.add({
      big: true, delay: -X.head, dur: D + H, solid: D + H - 420, hide: [f.to],
      cues: [cue(Math.max(X.head, 120), "dread"), cue(hit - 420, "shade"), boom(hit, 0.2)],
      draw(T) {
        const t = freeze(T, hit, H),
          out = at(t, D - 900, D - 480);
        land("hades", t, D, { x: b.x, y: b.y, on: [f.to], col: VIO, plate: "#4a3a70f2", shade: "#050208", veil: "#0c051838", sky: "#12060c", zoom: lean(t, 800, hit, b.x, b.y, 0.13) }, () => {
          night(t, 0.62 * hump(t, 420, 1100, hit, hit + 240), "#05020c", { x: 4, y: 4.3, r: 2.2 });
          // the king calls: a thread of ember runs to the middle of the lake
          const call = eo(at(t, 200, 640)),
            M = { x: 4, y: 4.35 }; // the piece is called up large in the middle, and falls upon its square
          PROPS.beam(a, M, Math.max(0, call - 0.35) * (1 - at(t, 640, 840)), call, 0.05, "#ff6a2b", "#ffe0c0", 1 - at(t, 660, 900));
          // black water opens, and in it the fallen piece hangs upside down
          const well = eo(at(t, 380, 760)),
            turn = io(at(t, 860, 1230)),
            dive = Math.pow(at(t, hit - 130, hit), 2),
            wa = 1 - at(t, hit - 60, hit + 240);
          if (wa > 0 && well > 0)
            alpha(wa, () => {
              glow(M.x, M.y + 0.9, 3.4, "#7b4fe0", 0.75 * well);
              disc(M.x, M.y + 1.05, 2.25 * well, "#8a6fd0", 0.72 * well);
              disc(M.x, M.y + 1.05, 2.13 * well, "#07030f", 0.65 * well);
              for (let i = 0; i < 4; i++) {
                const q = (t / 1000 + i / 4) % 1;
                ring(M.x, M.y + 1.05, 2.1 * well * q, 0.035, VIO, (1 - q) * 0.9, 0.64 * well * q);
              }
            });
          blaze(M.x, M.y + 1.05, 2.2 * well, 0.95 * well, t, wa * at(t, 480, 720));
          // two burnt wings rise behind it and open wide
          const rise = at(t, 620, 900);
          if (rise > 0 && wa > 0) pinion(M.x, M.y + 0.4 - 0.4 * eo(rise), 3.5, mix(0.15, 1.12, back(at(t, 860, 1260))) + 0.05 * Math.sin(t / 120), rise * wa);
          gather(M.x, M.y, at(t, 760, hit - 100), VIO, 3.8, 40);
          if (t < hit && well > 0) {
            // what was taken, mirrored below; it is drawn up and turned over
            const s0 = Math.cos(Math.PI * (1 - turn)),
              y = mix(M.y + 1.75 - 0.25 * at(t, 560, 860), M.y - 0.1, turn),
              k = mix(mix(2.3, 2.9, turn), 1.2, dive);
            alpha(at(t, 480, 800), () =>
                shade(mix(M.x, b.x, dive) + Math.sin(t / 60) * 0.04 * (1 - turn), mix(y, b.y, dive), { sy: Math.abs(s0) < 0.06 ? 0.06 : s0, k }),
            );
            if (dive > 0) PROPS.beam({ x: mix(M.x, b.x, dive * 0.3), y: mix(M.y, b.y, dive * 0.3) }, { x: mix(M.x, b.x, dive), y: mix(M.y, b.y, dive) }, 0, 1, 0.28, "#7b4fe0", "#fff", 0.9);
            // the halo that broke when he fell
            broken(mix(M.x, b.x, dive), mix(M.y - 1.75 + 0.06 * Math.sin(t / 130), b.y - 0.4, dive), mix(1.15, 0.6, dive), t / 420, at(t, 900, 1120));
          }
          if (t >= hit) {
            glow(b.x, b.y, 3.2, "#7b4fe0", 1 - at(t, hit + 240, hit + 1000));
            rift(b, t, hit, D - 420, [["#0a0414", 2.3], ["#7b4fe0", 1.5], ["#ffd0b0", 0.55]], 12, 5.6, 0.05);
            for (let i = 0; i < 3; i++) {
              const q = (i / 3) * PI2 + 0.4,
                u = at(t, hit, hit + 760);
              if (u < 1) move(b.x + Math.cos(q) * 2.6 * eo(u), b.y + Math.sin(q) * 1.9 * eo(u) + 1.3 * u * u, u * 7 + i, 1, () => art(0, 0, 0.05, [["#1a0a10", "M-9 0A12 12 0 0 1 7-7", 7], ["#d99a24", "M-9 0A12 12 0 0 1 7-7", 4.4], ["#fff0a8", "M-9 0A12 12 0 0 1 7-7", 1.2]], { a: 1 - u }));
            }
            smoke(b.x, b.y, t - hit, "#3a2468", 1.7, 1000);
            const k = mix(1.7, 1, back(at(t, hit, hit + 420))),
              z = 0.35 * Math.sin(Math.PI * at(t, hit, hit + 460));
            for (let i = 1; i < 4; i++) shade(b.x + Math.sin(t / 140 + i * 2) * 0.16, b.y - z - i * 0.07, { k, a: 0.22 * (1 - at(t, hit + 500, hit + 1100)), tint: VIO });
            shade(b.x, b.y - z, { k });
            shade(b.x, b.y - z, { k, tint: "#ffffff", a: 1 - at(t, hit, hit + 420) });
            for (let i = 0; i < 16; i++) {
              const q = at(t, hit + i * 22, hit + 1300 + i * 22);
              if (q > 0 && q < 1) feather(b.x + (rn(i, 5) - 0.5) * 6 * eo(q) + Math.sin(q * 8 + i) * 0.25, b.y - 1.4 * eo(at(q, 0, 0.3)) * rn(i, 7) + 3.4 * q * q, 0.15 + 0.07 * rn(i), i % 7 ? "#1c1628" : "#ff7a3d", q * 6 + i);
            }
            blast(b.x, b.y, wave(0.3, 5.4, t, hit, hit + 600), VIO, 1 - at(t, hit + 40, hit + 560));
            sparks(b.x, b.y, t - hit, { n: 46, d: 3.8, up: 1, fall: 0.9, life: 1200, size: 0.055, cols: EMBER, long: true });
            // how long it may stay
            for (let i = 0; i < SHADE; i++) {
              const q = back(at(t, hit + 620 + i * 110, hit + 820 + i * 110));
              if (q > 0) art(b.x + (i - (SHADE - 1) / 2) * 0.3, b.y + 0.66, 0.0105 * q, [["#140a22", "M0-11L11 0 0 11-11 0z", 5], [VIO, "M0-11L11 0 0 11-11 0z"]], { a: 1 - out });
            }
          }
          if (T >= hit && T < hit + H)
            strikeFrame(T, hit, H, b.x, b.y, "#7b4fe0", () => {
              pinion(b.x, cl(b.y, 2, 6), 2.9, 1.1);
              piece(f.t, c, b.x, b.y, { k: 1.6, tint: "#ffffff" });
              ring(b.x, b.y + 0.55, 1.15, 0.1, "#ffd65a", 1, 0.36);
            }, "#070212");
          flash(T, hit + H, "#d9c8ff", 260, 0.75);
          title(t, D, "Reficul’s Shadow", VIO, [b.y], `THE ${PN[f.t].toUpperCase()} RETURNS FOR THREE MOVES`);
        });
      },
    });
    return D + H - 420;
  };

  /* ---------- a shadow goes: it is drawn out into smoke, and black feathers are left ---------- */
  SCN.fade = (list, delay) => {
    for (const x of list) {
      const b = xy(x.sq),
        D = 1350;
      X.add({
        delay, dur: D,
        cues: [cue(0, "shade")],
        draw(t) {
          const g = G(),
            n = 16,
            u = at(t, 60, 900);
          glow(b.x, b.y, 1.1, "#7b4fe0", 0.7 * hump(t, 0, 160, 500, 1000));
          for (let i = 0; i < n; i++) {
            const v = cl(u * 1.7 - (i / n) * 0.7), // from the top downwards
              y0 = -0.62 + (i / n) * 1.24;
            if (v >= 1) continue;
            g.save();
            g.translate(Math.sin(t / 110 + i * 0.6) * 0.5 * v, -0.7 * v * v);
            g.beginPath();
            g.rect(b.x - 1, b.y + y0, 2, 1.24 / n + 0.005);
            g.clip();
            piece(x.t + "~", x.c, b.x, b.y, { a: 1 - v });
            g.restore();
          }
          smoke(b.x, b.y - 0.2, t - 120, "#4a3478", 0.9, 1100);
          for (let i = 0; i < 6; i++) {
            const q = at(t, 200 + i * 60, 1100 + i * 40);
            if (q > 0 && q < 1) alpha(1 - q * q, () => feather(b.x + (rn(i, 5) - 0.5) * 1.3 + Math.sin(q * 7 + i) * 0.15, b.y - 0.3 + 0.9 * q, 0.15, i % 3 ? "#1c1628" : VIO, q * 5 + i));
          }
          sparks(b.x, b.y, t - 100, { n: 16, d: 0.9, up: 1.1, life: 1000, size: 0.04, cols: EMBER });
        },
      });
    }
  };
  /* ---------- somebody wakes: the bubble of his dream bursts, and he stands up straight ---------- */
  SCN.wake = (sqs, delay) => {
    for (const i of sqs) {
      const b = xy(i),
        p = S.board[i];
      if (!p) continue;
      X.add({
        delay, dur: 950, solid: 620, hide: [i],
        cues: [cue(180, "wake")],
        draw(t) {
          if (t < 620) {
            const u = back(at(t, 200, 480));
            piece(look(p), p.c, b.x, b.y + REST0.dy * (1 - u) - 0.16 * Math.sin(Math.PI * at(t, 220, 520)), { rot: REST0.rot * (1 - u) + Math.sin(t / 24) * 0.06 * hump(t, 60, 140, 220, 420), a: mix(0.62, 1, at(t, 160, 300)) });
          }
          const r = 0.3 * back(at(t, 0, 160));
          if (t < 200) {
            ring(b.x + 0.36, b.y - 0.44, r, 0.045, "#06343a");
            ring(b.x + 0.36, b.y - 0.44, r, 0.025, "#8ff0e8");
            zed(b.x + 0.36, b.y - 0.44, r * 0.9);
          } else {
            sparks(b.x + 0.36, b.y - 0.44, t - 200, { n: 12, d: 0.6, life: 420, size: 0.04, cols: ["#eafffb", TEAL], long: true });
            for (let k = 0; k < 8; k++) {
              const w = (k / 8) * PI2,
                q = eo(at(t, 200, 560));
              alpha(1 - at(t, 340, 760), () => PROPS.beam({ x: b.x + Math.cos(w) * 0.55, y: b.y + Math.sin(w) * 0.55 }, { x: b.x + Math.cos(w) * 0.9, y: b.y + Math.sin(w) * 0.9 }, at(q, 0.5, 1), q, 0.03, "#ffd65a", "#fff6cf"));
            }
          }
        },
      });
    }
  };
  /* ---------- a side that can do nothing but sleep: night passes over the board ---------- */
  SCN.slept = (f, delay) => {
    X.add({
      delay, dur: 1500,
      cues: [cue(60, "lute")],
      draw(t) {
        const a = hump(t, 0, 260, 1050, 1500),
          u = at(t, 0, 1500);
        night(t, 0.55 * a, "#03142a");
        moon(mix(-0.6, 8.6, u), 2.6 - 1.7 * Math.sin(u * Math.PI), 0.62, a, 1);
        alpha(a, () => words(`${CN[opp(f.c)]} sleeps on`, 4, 4, 0.62, { on: t - 160, max: 7 }));
        for (let i = 0; i < 4; i++) zed(5.6 + i * 0.5, 3.2 - i * 0.42, 0.24 + i * 0.1, a * at(t, 300 + i * 120, 480 + i * 120), 0.12 * (i % 2 ? 1 : -1));
      },
    });
  };

  /* ---------- a pawn becomes the Minstrel ---------- */
  SCN.mpick = (f) => {
    const b = xy(f.to),
      c = f.c,
      D = 2000,
      hit = 900;
    X.add({
      dur: D, solid: 1560, hide: [f.to],
      cues: [cue(40, "lute"), cue(hit - 40, "lullaby")],
      draw(t) {
        const a = hump(t, 0, 260, 1400, D),
          spin = at(t, 200, hit);
        night(t, 0.6 * a, "#03142a", { x: b.x, y: b.y, r: 1.4 });
        shaft(b.x, b.y + 0.55, 0.95, Math.max(2.6, b.y + 1.4), TEAL, a * 0.9);
        const P = (front) => (v) => {
          const q = v * PI2 * 1.25 + t / 260,
            r = 1.05 - 0.25 * v;
          return { x: b.x + Math.cos(q) * r, y: b.y + 0.62 - 1.35 * v + Math.sin(q) * r * 0.3 };
        };
        song(P(), 0, io(at(t, 120, hit)), 0.34, t < hit ? 1 : 1 - at(t, hit, hit + 300), t, { notes: 8 });
        if (t < 1560) {
          // he turns faster and faster, and it is somebody else who stops
          const s = Math.cos(Math.pow(spin, 2) * Math.PI * 5),
            z = 0.34 * Math.sin(Math.PI * at(t, 300, hit + 160));
          if (t < hit) {
            piece(spin < 0.62 ? "p" : s > 0 ? "m" : "p", c, b.x, b.y - z, { sx: Math.max(0.08, Math.abs(s)) });
            piece("p", c, b.x, b.y - z, { sx: Math.max(0.08, Math.abs(s)), tint: "#c8fff8", a: 0.9 * ei(spin) });
          } else {
            const k = mix(1.55, 1, back(at(t, hit, hit + 380)));
            piece("m", c, b.x, b.y - z, { k });
            piece("m", c, b.x, b.y - z, { k, tint: "#ffffff", a: 1 - at(t, hit, hit + 380) });
          }
        }
        if (t >= hit) {
          const w = t - hit;
          star(b.x, b.y, 2.4 * eo(at(w, 0, 110)), "#fff", 1 - at(w, 30, 340), 0.3, 0.06);
          blast(b.x, b.y, wave(0.3, 2.6, t, hit, hit + 480), TEAL, 1 - at(w, 40, 460));
          sparks(b.x, b.y, w, { n: 18, d: 2.1, up: 0.9, fall: 0.6, life: 1000, size: 0.3, cols: ["#f4fffd", "#ffe08a", TEAL], shape: (x, y, r, col, q, i) => note(x, y, r, i, col, 1, Math.sin(q) * 0.5) });
          const fe = at(w, 120, 900);
          if (fe < 1) feather(b.x - 0.5 + Math.sin(fe * 9) * 0.3, b.y - 1.1 + 1.3 * fe, 0.2 * (1 - 0.3 * fe), "#fff", Math.sin(fe * 9) * 0.8);
          const up = b.y > 1.7 ? -1 : 1;
          alpha(hump(w, 140, 300, 760, 1060), () => words("The Minstrel", cl(b.x, 2, 6), b.y + up * 1.12, 0.42, { on: w - 140, max: 3.8 }));
        }
      },
    });
  };

  /* ---------- their weapons, for a pick in the draft and for the third deity (SCN.ascend) ---------- */
  SCN.arms = {
    minstrel(t, hit) {
      lute(0, -2.35, 0.062, 0.12, t, t > hit ? 1 - at(t, hit, hit + 900) : 0);
    },
    reficul(t, hit) {
      const open = t < hit ? 0.35 : mix(0.35, 1.15, back(at(t, hit, hit + 420)));
      move(0, -2.3, 0, 1, () => pinion(0, 0.3, 3.1, open));
      broken(0, -2.5, 1.5, t / 600, 1, 0.42);
      art(0, 0, 0.03, [["#0a060e", "M-7-92L0 0 7-92 0-112z", 5], ["#4a3a70", "M-7-92L0 0 7-92 0-112z"], ["#b79bff", "M-7-92L0 0V-112z"], ["#ff7a3d", "M0-96l4 6-4 6-4-6z"]]);
    },
  };
  Object.assign(PROPS, { lute, note, zed, snore, song, moon, lids, sleeper, broken, pinion, blaze });
})();
