// Deities Chess · The landscapes behind the themes of the Minstrel and Reficul
// Built like js/deity-landscapes.js, and like there nobody stands in them:
//   minstrel   The Lullaby        a town asleep by a lake, and a song that runs as five lines of light from a lute to the moon
//   reficul    The Fallen Halo    where the angel fell: rocks like black wings, his broken halo, and lost pieces in black water
(() => {
  const { painted, sheet, spark, show, noise, hash } = BG.paint;
  const PI2 = Math.PI * 2;
  const cl = (v) => Math.max(0, Math.min(1, v));
  const ease = (v) => ((v = cl(v)), v * v * (3 - 2 * v));
  const rim = (B, W, f, c, w, a = 1) => {
    const g = B.G;
    g.save();
    g.globalAlpha = a;
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    for (let i = 0; i <= 140; i++) g.lineTo((i / 140) * W, f(i / 140));
    g.stroke();
    g.restore();
  };

  // ---------- The Lullaby ----------
  const INK = "#0a1630";
  const LUTE = [
    [INK, "M-9-10L-9-122-4-172 16-170 9-122 9-10z", 9],
    [INK, "M0-14C30-14 52 14 52 50 52 90 28 112 0 112S-52 90-52 50C-52 14-30-14 0-14z", 9],
    ["#7a4322", "M-9-10L-9-122-4-172 16-170 9-122 9-10z"],
    ["#a8632f", "M-9-10L-9-122-4-172 4-171-1-122 0-10z"],
    ["#f2d9a0", "M-16-134H-4M-14-148H-3M-12-162H-2M14-136H25M15-150H26M15-163H26", 5],
    ["#b5652a", "M0-14C30-14 52 14 52 50 52 90 28 112 0 112S-52 90-52 50C-52 14-30-14 0-14z"],
    ["#e79a45", "M0-14C18-14 34 10 34 48 34 88 20 112 0 112S-52 90-52 50C-52 14-30-14 0-14z"],
    ["#ffc677", "M-40 30C-34 8-20-4-6-7", 4],
    ["#3a1c1c", "M-16 40a16 16 0 1 0 32 0a16 16 0 1 0-32 0z"],
    ["#ffe0a0", "M-16 40a16 16 0 1 0 32 0a16 16 0 1 0-32 0z", 3.4],
    ["#3a1c1c", "M-20 84H20V91H-20z"],
    ["#fff6dc", "M-5 86V-122M-1.6 86V-122M1.8 86V-122M5.2 86V-122", 1.3],
  ];
  const HAT = [
    [INK, "M-64 10C-60-8-34-8-30-12-28-50-14-64 10-60 34-56 36-30 36-10 60-6 74 2 70 14 40 28-36 28-64 10z", 8],
    ["#6d3f9c", "M-30-8C-28-50-14-64 10-60 34-56 36-30 36-8z"],
    ["#8d5cc0", "M-30-8C-28-50-14-64 4-60-8-46-12-28-12-6z"],
    ["#4e2a78", "M-64 10C-58-8-30-10 2-10S74-4 70 14C40 28-36 28-64 10z"],
    ["#7a4bab", "M-60 8C-52-5-30-8 2-8 24-8 50-6 62 2 34-2-34-4-60 8z"],
    ["#f0b93a", "M-31-10C-14-2 20-2 37-10L36-22C20-14-14-14-30-22z"],
    [INK, "M30-18C40-60 70-92 112-96 110-62 82-26 36-12z", 7],
    ["#dffdf8", "M30-18C40-60 70-92 112-96 110-62 82-26 36-12z"],
    ["#57d3ca", "M36-14C64-34 92-62 112-96 110-62 82-26 36-12z"],
    ["#1d6f7c", "M32-14C54-44 78-70 106-90", 3],
  ];
  const SHEEP = [
    [INK, "M-34 6q-14-6-8-20 4-13 17-11 8-12 23-6 13-8 23 2 15-2 17 13 4 15-11 22z", 7],
    ["#e9fbf7", "M-34 6q-14-6-8-20 4-13 17-11 8-12 23-6 13-8 23 2 15-2 17 13 4 15-11 22z"],
    ["#a9d8dc", "M-36 6q-9-4-8-13 16 9 40 7 24-1 40-9 3 11-9 15z"],
    ["#1b3152", "M28-4a13 10 0 1 0 26 0a13 10 0 1 0-26 0z"],
    ["#e9fbf7", "M36-5q4 4 8 0", 2.2],
  ];
  // one of the five lines (o from -2 to 2) at u, 0 at the lute and 1 at the right edge. t lets it sway
  const line5 = (M, u, o, t) => {
    const open = ease(u / 0.34),
      x = M.lute.x + (M.W * 1.04 - M.lute.x) * u,
      mid = M.H * (M.wide ? 0.395 : 0.33) + M.H * (M.wide ? 0.085 : 0.05) * Math.sin(u * 5.6 - 1.9) + M.S * 0.008 * Math.sin(t * 0.7 + u * 6),
      y = M.lute.y + (mid - M.lute.y) * ease(u / 0.42) + o * open * M.S * (0.021 + 0.006 * Math.sin(u * 9 + 1 + t * 0.4));
    return [x, y];
  };
  function paintLullaby(W, H) {
    const B = sheet(W, H, 171),
      { G, rr, grad, halo, disc, ground, art, poly } = B,
      S = Math.min(W, H),
      wide = W / H > 1.15,
      mx = W * (wide ? 0.69 : 0.62),
      my = H * (wide ? 0.29 : 0.22),
      mr = S * (wide ? 0.15 : 0.17);
    G.fillStyle = grad(0, 0, 0, H * 0.72, [[0, "#070d2c"], [0.4, "#14306c"], [0.75, "#23689a"], [1, "#4fb0b4"]]);
    G.fillRect(0, 0, W, H);
    for (let i = 0; i < W / 5; i++) {
      const y = Math.pow(rr(0, 1), 1.5) * H * 0.6;
      disc(rr(0, W), y, rr(0.5, 1.7), `rgba(232,255,250,${rr(0.25, 0.95)})`);
    }
    // the moon, asleep
    halo(mx, my, mr * 4.2, "150,232,226", 0.42);
    halo(mx, my, mr * 2.1, "255,238,176", 0.6);
    disc(mx, my, mr, grad(0, my - mr, 0, my + mr, [[0, "#fffbe4"], [0.6, "#fdeeb8"], [1, "#efcf86"]]));
    for (const [a, b, k] of [[-0.5, -0.34, 0.15], [0.56, 0.44, 0.19], [0.5, -0.5, 0.09], [-0.42, 0.62, 0.1], [0.1, 0.76, 0.07]]) disc(mx + a * mr, my + b * mr, k * mr, "rgba(222,184,110,.5)");
    art(mx, my, mr / 100, [
      ["#a07a36", "M-46-2q16 16 32 0M14-2q16 16 32 0M-14 34q14 12 28 0", 6],
      ["rgba(255,150,120,.35)", "M-66 22a13 9 0 1 0 26 0a13 9 0 1 0-26 0zM40 22a13 9 0 1 0 26 0a13 9 0 1 0-26 0z"],
      // its nightcap
      [INK, "M-88-52C-70-112-10-150 46-128 96-140 132-96 140-44 112-74 92-84 78-78L72-62C30-96-44-92-88-52z", 8],
      ["#1f8a94", "M-88-52C-70-112-10-150 46-128 96-140 132-96 140-44 112-74 92-84 78-78L72-62C30-96-44-92-88-52z"],
      ["#4fc9c4", "M-80-62C-60-112-6-142 44-124 10-116-44-108-80-62z"],
      ["#e9fbf7", "M-94-44C-52-92 34-98 82-54L72-40C30-78-44-74-82-32z"],
      ["#e9fbf7", "M124-38a16 16 0 1 0 32 0a16 16 0 1 0-32 0z"],
      ["#a9d8dc", "M132-28a16 16 0 0 0 24-10a16 16 0 0 1-24 10z"],
    ]);
    const cloud = (x, y, k, a) => {
      G.save();
      G.globalAlpha = a;
      art(x, y, k, [
        ["#356a9e", "M-130 26q-34-2-30-28t40-22q8-40 54-36 28 4 40 26 36-20 60 6 42-6 46 26t-42 28z"],
        ["#5b9cc4", "M-120 2q-10-22 18-24 12-38 52-32 26 4 36 26 34-20 56 6-34-8-60 10-30-16-58 2-24-6-44 12z"],
        ["#bdf3ec", "M-148-6q4-18 28-18 8-40 54-36 28 4 40 26 36-20 60 6 30-4 42 12", 3.4],
      ]);
      G.restore();
    };
    for (const [u, v, k, a] of [[0.1, 0.16, 1, 0.75], [0.42, 0.13, 0.7, 0.5], [0.95, 0.52, 1.05, 0.8], [0.6, 0.5, 0.62, 0.5], [0.24, 0.5, 0.8, 0.5]]) cloud(u * W, v * H, (k * S) / 900, a);
    // mountains far away, then hills with the town on them
    ground((u) => H * (0.66 - 0.13 * noise(u * 6 + 3, 2) - 0.05 * noise(u * 17, 5)), "#2c6f93", 160);
    ground((u) => H * (0.67 - 0.08 * noise(u * 5 + 9, 7)), "#22597f", 120);
    const far = (u) => H * (0.665 - 0.035 * Math.sin(u * 8 + 0.6) - 0.012 * Math.sin(u * 19));
    ground(far, grad(0, H * 0.6, 0, H * 0.76, [[0, "#1f6a80"], [1, "#15496a"]]), 120);
    rim(B, W, far, "#8fe6e0", 2, 0.65);
    const roofs = [
      ["#274a86", "#8fe6e0"],
      ["#2f3d78", "#a7b8ff"],
      ["#1d5a78", "#8ff5e0"],
    ],
      wins = [];
    const house = (x, y, k, lit, n) => {
      const w = k * rr(0.85, 1.2),
        h = k * rr(0.75, 1.05),
        [c, e] = roofs[n % 3],
        r = k * rr(0.7, 1);
      G.fillStyle = grad(x - w / 2, 0, x + w / 2, 0, [[0, "#3b6f9c"], [1, "#15335c"]]);
      G.fillRect(x - w / 2, y - h, w, h + k * 0.16);
      G.fillStyle = "#122a4c";
      G.fillRect(x + w * 0.16, y - h - r * 0.86, w * 0.15, r * 0.7);
      poly([[x - w * 0.64, y - h], [x, y - h - r], [x + w * 0.64, y - h]], c);
      poly([[x, y - h - r], [x + w * 0.64, y - h], [x + w * 0.1, y - h]], "rgba(6,14,40,.35)");
      G.strokeStyle = e;
      G.lineWidth = Math.max(1.2, k * 0.06);
      G.lineCap = "round";
      G.beginPath();
      G.moveTo(x - w * 0.64, y - h);
      G.lineTo(x, y - h - r);
      G.stroke();
      for (const d of [-0.24, 0.22]) {
        const X = x + d * w,
          Y = y - h * 0.58,
          q = k * 0.11;
        G.fillStyle = "#0c2040";
        G.beginPath();
        G.arc(X, Y, q, Math.PI, 0);
        G.rect(X - q, Y, q * 2, q * 1.7);
        G.fill();
        if (lit) wins.push({ x: X, y: Y + q * 0.4, q });
      }
    };
    const n1 = Math.round(W / (S * 0.085));
    for (let i = 0; i < n1; i++) {
      const u = (i + rr(0.2, 0.8)) / n1;
      if (Math.abs(u - 0.34) > 0.022) house(u * W, far(u) + S * 0.008, S * rr(0.034, 0.046), hash(i, 3) < 0.3, i);
    }
    // the clock tower. It is long past bedtime
    const tx = W * 0.34,
      ty = far(0.34) + S * 0.03,
      tw = S * 0.062;
    G.fillStyle = grad(tx - tw / 2, 0, tx + tw / 2, 0, [[0, "#4a86ad"], [0.5, "#27577f"], [1, "#12305a"]]);
    G.fillRect(tx - tw / 2, ty - S * 0.25, tw, S * 0.26);
    G.fillStyle = "#1b4268";
    G.fillRect(tx - tw * 0.62, ty - S * 0.262, tw * 1.24, S * 0.018);
    poly([[tx - tw * 0.7, ty - S * 0.258], [tx, ty - S * 0.39], [tx + tw * 0.7, ty - S * 0.258]], "#274a86");
    poly([[tx, ty - S * 0.39], [tx + tw * 0.7, ty - S * 0.258], [tx + tw * 0.1, ty - S * 0.258]], "#182f5e");
    B.art(tx, ty - S * 0.2, S / 1000, [["#8fe6e0", "M-43-59L0-189", 4], [INK, "M-22 0a22 22 0 1 0 44 0a22 22 0 1 0-44 0z", 7], ["#fdf0bd", "M-22 0a22 22 0 1 0 44 0a22 22 0 1 0-44 0z"], ["#3a2a10", "M0 0V-15M0 0L9 5", 3.4], ["#0c2040", "M-10 78V60Q0 48 10 60V78zM-10 130V112Q0 100 10 112V130z"]]);
    halo(tx, ty - S * 0.2, S * 0.06, "255,236,170", 0.5);
    // the lake holds the moon
    const ly = H * 0.735,
      shore = (u) => ly + H * 0.006 * Math.sin(u * 23);
    ground(shore, grad(0, ly, 0, H * 0.92, [[0, "#3c93a6"], [0.35, "#1d5480"], [1, "#0c2450"]]), 90);
    rim(B, W, shore, "#c8fff4", 1.6, 0.6);
    for (let i = 0; i < 130; i++) {
      const t = rr(0, 1),
        y = ly + H * 0.012 + H * 0.17 * t,
        near = i < 70;
      G.globalAlpha = near ? rr(0.35, 0.9) * (1 - t * 0.5) : rr(0.12, 0.35);
      disc(near ? mx + rr(-1, 1) * mr * (0.35 + 0.6 * t) : rr(0, W), y, S * rr(0.01, near ? 0.06 : 0.05), near ? (i % 3 ? "#fdeeb8" : "#fffbe4") : "#7fdcd8", H * 0.0016 * (0.7 + t));
    }
    G.globalAlpha = 1;
    // the bank on this side, with the last houses
    const mid = (u) => H * (0.86 - 0.075 * Math.pow(Math.abs(u - 0.52) * 1.9, 1.5) + 0.006 * Math.sin(u * 17));
    ground(mid, grad(0, H * 0.76, 0, H, [[0, "#1a5672"], [1, "#0b2244"]]), 120);
    rim(B, W, mid, "#6fd6d4", 2.2, 0.7);
    for (const [u, k, l] of wide ? [[0.235, 0.075, 1], [0.3, 0.062, 0], [0.37, 0.055, 1], [0.64, 0.055, 0], [0.7, 0.066, 1], [0.765, 0.074, 0]] : [[0.3, 0.07, 1], [0.44, 0.055, 0], [0.62, 0.06, 1], [0.76, 0.07, 0]]) house(u * W, mid(u) + S * 0.006, S * k, l, Math.round(u * 30));
    B.grass(Math.round(W / 9), mid, S * 0.018, ["#12466a", "#1f6f86", "#0e3458"]);
    // ---- the near layer: where the Minstrel left his things ----
    const N = sheet(W, H, 172),
      top = (u) => H * (0.985 - (wide ? 0.13 : 0.1) * Math.pow(Math.abs(u * 2 - 1), 2.1) + 0.005 * Math.sin(u * 21));
    const leaf = (x, y, r) => {
      const P = Array.from({ length: 11 }, (_, i) => [x + Math.cos((i / 11) * PI2) * r * 0.66, y + Math.sin((i / 11) * PI2) * r * 0.5, r * N.rr(0.36, 0.52)]);
      for (const p of P) N.disc(p[0], p[1], p[2] + S * 0.006, INK);
      for (const p of P) N.disc(p[0], p[1], p[2], "#103a58");
      N.disc(x, y, r * 0.72, "#103a58", r * 0.56);
      for (const p of P) if (p[1] < y + r * 0.1) N.disc(p[0] - r * 0.05, p[1] - r * 0.08, p[2] * 0.72, "#1a5a74");
      N.G.strokeStyle = "#7fe0dc";
      N.G.lineWidth = Math.max(1.5, S * 0.0035);
      N.G.lineCap = "round";
      for (const p of P)
        if (p[1] < y - r * 0.12) {
          N.G.beginPath();
          N.G.arc(p[0], p[1], p[2], Math.PI * 1.08, Math.PI * 1.6);
          N.G.stroke();
        }
    };
    // an old tree on the right edge holds a lantern over the sheep
    const trx = W * (wide ? 0.975 : 0.98),
      tr0 = top(0.95) + S * 0.03;
    N.art(trx, tr0, S / 620, [
      [INK, "M-34 10C-14-20-20-120-26-190-50-214-96-226-130-222L-128-234C-88-246-44-238-22-218L-16-330H24C18-220 22-60 46 10z", 8],
      ["#1b3356", "M-34 10C-14-20-20-120-26-190-50-214-96-226-130-222L-128-234C-88-246-44-238-22-218L-16-330H24C18-220 22-60 46 10z"],
      ["#2f5f86", "M-28 6C-8-26-14-120-18-200-12-240-12-290-10-330H-2C-8-220-2-60-8 6z"],
    ]);
    for (const [a, b, r] of [[0.04, -0.62, 0.16], [-0.1, -0.54, 0.12], [0.12, -0.5, 0.13], [0.0, -0.74, 0.12]]) leaf(trx + a * S, tr0 + b * S, r * S);
    const lan = { x: trx - S * 0.2, y: tr0 - S * 0.262 };
    const lantern = (x, y, k) => {
      N.halo(x, y, k * 130, "255,206,120", 0.55);
      N.art(x, y, k, [[INK, "M0-64V-36", 4], [INK, "M-20-24L0-40 20-24V22H-20z", 7], ["#ffd98a", "M-16-22H16V18H-16z"], ["#fff6d4", "M-7 18C-12 4 0-2 0-14 4-2 12 4 7 18z"], ["#21406a", "M-22-22L0-42 22-22zM-20 18H20V26H-20z"], ["#21406a", "M-16-22V18M16-22V18M0-22V-16", 3.4]]);
    };
    lantern(lan.x, lan.y, S / 900);
    N.ground(top, grad(0, H * 0.84, 0, H, [[0, "#12406080"], [0, "#124060"], [1, "#061228"]]), 120);
    rim(N, W, top, "#6fd6d4", 2.4, 0.75);
    N.grass(Math.round(W / 6), top, S * 0.035, ["#0c2c4c", "#1a5a74", "#0a2040", "#2f8a94"]);
    for (const [u, k, f] of wide ? [[0.8, 1, 1], [0.735, 0.78, -1], [0.868, 0.84, 1]] : [[0.66, 0.8, 1], [0.8, 0.95, -1]]) N.art(u * W, top(u) + S * 0.006, (k * S) / 900, SHEEP, f);
    // the lute leans on a stump, and his hat lies beside it
    const kx = W * (wide ? 0.125 : 0.2),
      ky = top(wide ? 0.125 : 0.2) + S * 0.03,
      k = S / (wide ? 740 : 860);
    N.art(kx - 48 * k, ky, k * 1.1, [
      [INK, "M-62 20C-46-4-48-50-44-84H44C48-50 48-4 66 20z", 8],
      ["#24486e", "M-62 20C-46-4-48-50-44-84H44C48-50 48-4 66 20z"],
      ["#3b7096", "M-54 16C-38-8-40-50-36-80H-12C-16-50-14-8-24 16z"],
      [INK, "M-46-84a46 14 0 1 0 92 0a46 14 0 1 0-92 0z", 7],
      ["#6fb4c0", "M-46-84a46 14 0 1 0 92 0a46 14 0 1 0-92 0z"],
      ["#24486e", "M-28-84a28 8 0 1 0 56 0a28 8 0 1 0-56 0zM-12-84a12 3.4 0 1 0 24 0", 3],
    ]);
    N.art(kx - 50 * k, ky - 106 * k, k * 0.86, HAT, -1, -0.08);
    const la = 0.3,
      lx = kx + 46 * k,
      lky = ky - 96 * k;
    N.halo(lx - 12 * k, lky + 40 * k, 190 * k, "95,240,226", 0.4);
    N.art(lx, lky, k, LUTE, 1, la);
    const q = 40 * k;
    return { W, H, S, wide, pic: B.pic, front: N.pic, lamps: [{ x: lan.x, y: lan.y, r: S * 0.12, c: "#ffcf7a" }], lan, wins, moon: { x: mx, y: my, r: mr }, lute: { x: lx - Math.sin(la) * q, y: lky + Math.cos(la) * q }, top: ly };
  }
  const NOTE = [new Path2D("M-9 0a9 6.6 0 1 0 18 0a9 6.6 0 1 0-18 0zM6 0V-46H10V0zM8-46q4 15 17 19-3-10-17-26z"), new Path2D("M-9 0a9 6.6 0 1 0 18 0a9 6.6 0 1 0-18 0zM6 0V-46H10V0zM27-6a9 6.6 0 1 0 18 0a9 6.6 0 1 0-18 0zM42-6V-52H46V-6zM6-48L46-55V-45L6-38z")];
  BG.add("minstrel", (K) => {
    const { X, R, glow, star4, sparks } = K;
    const get = painted(paintLullaby);
    return {
      fps: 30,
      init() {
        return {
          notes: Array.from({ length: 11 }, (_, i) => ({ u: (i + 0.5) / 11, o: [0, -1, 1, -2, 2, 0, 1, -1, 0, 2, -2][i], k: i % 2, v: 0.021, j: 0 })),
          flies: Array.from({ length: K.count(26000, 16, 44) }, () => ({ x: R(0, 1), y: R(0.62, 0.98), p: R(0, PI2), v: R(0.3, 0.9), r: R(1.1, 2.4) })),
          tw: Array.from({ length: 16 }, () => [R(0, 1), R(0.05, 0.42), R(0, PI2), R(2.5, 6)]),
          zs: [], z: 1, off: {}, next: 3, sp: [], pulse: -1, fall: null, fallT: R(6, 11),
        };
      },
      burst(s) {
        s.pulse = 0;
      },
      draw(s, dt) {
        const M = get();
        if (!show(K, M)) return;
        const { W, H, T } = K,
          fx = W / M.W,
          fy = H / M.H,
          U = Math.min(W, H);
        X.fillStyle = "#f2fffb";
        for (const [x, y, p, r] of s.tw) star4(x * W, y * H, r, 0.45 + 0.45 * Math.sin(T * 1.3 + p));
        // a falling star
        s.fallT -= dt;
        if (!s.fall && s.fallT < 0) s.fall = { x: R(0.1, 0.55) * W, y: R(0.06, 0.16) * H, t: 0 };
        if (s.fall) {
          const q = (s.fall.t += dt) / 1.1;
          if (q > 1) (s.fall = null), (s.fallT = R(9, 17));
          else {
            const a = Math.sin(q * Math.PI),
              x = s.fall.x + q * U * 0.5,
              y = s.fall.y + q * U * 0.17,
              g = X.createLinearGradient(x - U * 0.15, y - U * 0.05, x, y);
            g.addColorStop(0, "rgba(200,255,246,0)");
            g.addColorStop(1, "rgba(255,255,255,.95)");
            X.globalAlpha = a;
            X.strokeStyle = g;
            X.lineWidth = 2.4;
            X.beginPath();
            X.moveTo(x - U * 0.15, y - U * 0.05);
            X.lineTo(x, y);
            X.stroke();
            X.globalAlpha = 1;
          }
        }
        // the moon breathes
        glow(M.moon.x * fx, M.moon.y * fy, M.moon.r * 2 * fx, "#fff0b8", 0.13 + 0.09 * Math.sin(T * 0.8));
        // the windows: one light after another goes out, and someone wakes up again
        M.wins.forEach((w, i) => {
          const on = Math.sin(T * 0.11 + hash((i / 2) | 0, 8) * 40) > -0.35 ? 1 : 0,
            v = (s.off[i] = (s.off[i] ?? on) + (on - (s.off[i] ?? on)) * Math.min(1, dt * 1.6));
          if (v < 0.03) return;
          X.globalAlpha = v;
          X.fillStyle = "#ffd98a";
          X.beginPath();
          X.arc(w.x * fx, (w.y - w.q * 0.4) * fy, w.q * 0.86, Math.PI, 0);
          X.rect(w.x * fx - w.q * 0.86, (w.y - w.q * 0.4) * fy, w.q * 1.72, w.q * 1.5);
          X.fill();
          X.globalAlpha = 1;
          glow(w.x * fx, w.y * fy, w.q * 5, "#ffc86a", 0.3 * v);
        });
        // the song: five lines of light from the lute to the edge of the sky
        if (s.pulse >= 0 && (s.pulse += dt * 0.55) > 1.25) s.pulse = -1;
        s.next -= dt;
        if (s.next < 0) (s.next = R(7, 11)), (s.pulse = s.pulse < 0 ? 0 : s.pulse);
        const P = (u, o) => {
          const p = line5(M, u, o, T);
          return [p[0] * fx, p[1] * fy];
        };
        const path = (o) => {
          X.beginPath();
          for (let i = 0; i <= 56; i++) X.lineTo(...P(i / 56, o));
        };
        X.globalCompositeOperation = "lighter";
        X.lineCap = X.lineJoin = "round";
        path(0);
        for (const [w, a] of [[0.15, 0.06], [0.095, 0.08], [0.045, 0.08]]) {
          X.strokeStyle = `rgba(63,232,218,${a})`;
          X.lineWidth = U * w;
          X.stroke();
        }
        X.globalCompositeOperation = "source-over";
        for (let o = -2; o <= 2; o++) {
          path(o);
          X.strokeStyle = "#d2fff8";
          X.globalAlpha = 0.86;
          X.lineWidth = Math.max(1.4, U * 0.0031);
          X.stroke();
        }
        X.globalAlpha = 1;
        if (s.pulse >= 0) {
          const [x, y] = P(Math.min(1, s.pulse), 0);
          glow(x, y, U * 0.13, "#8ffff0", 0.7 * cl((1.15 - s.pulse) * 5));
        }
        for (const n of s.notes) {
          n.u += n.v * dt;
          if (n.u > 1) n.u -= 1;
          const near = s.pulse >= 0 ? cl(1 - Math.abs(n.u - s.pulse) / 0.06) : 0;
          n.j += (near - n.j) * Math.min(1, dt * 9);
          const [x, y] = P(n.u, n.o),
            k = (U / 900) * 1.05 * ease(n.u / 0.2) * (1 + 0.4 * n.j);
          if (k < 0.02) continue;
          if (n.j > 0.05) glow(x, y - 20 * k, 60 * k, "#ffe9a0", 0.6 * n.j);
          X.save();
          X.translate(x, y - n.j * U * 0.018);
          X.scale(k, k);
          X.rotate(-0.12 + 0.07 * Math.sin(T * 1.4 + n.u * 30));
          X.fillStyle = "#0b2448";
          X.globalAlpha = 0.5;
          X.translate(2.4, 2.4);
          X.fill(NOTE[n.k]);
          X.translate(-2.4, -2.4);
          X.globalAlpha = 1;
          X.fillStyle = n.k ? "#f4fffd" : "#ffe08a";
          X.fill(NOTE[n.k]);
          X.restore();
        }
        glow(M.lute.x * fx, M.lute.y * fy, U * 0.09, "#7ff5e8", 0.4 + 0.12 * Math.sin(T * 5));
        // the breath of the moon
        s.z -= dt;
        if (s.z < 0) (s.z = 2.1), s.zs.push({ t: 0, d: R(-0.2, 0.2) });
        X.strokeStyle = "#0b2448";
        s.zs = s.zs.filter((z) => (z.t += dt) < 5);
        for (const z of s.zs) {
          const q = z.t / 5,
            k = M.moon.r * fx * (0.1 + 0.16 * q),
            x = (M.moon.x - M.moon.r * (0.55 + 0.95 * q)) * fx + Math.sin(q * 7 + z.d * 9) * k * 0.5,
            y = (M.moon.y + M.moon.r * (0.1 - 1.25 * q)) * fy;
          X.beginPath();
          X.moveTo(x - k * 0.5, y - k * 0.5);
          X.lineTo(x + k * 0.5, y - k * 0.5);
          X.lineTo(x - k * 0.5, y + k * 0.5);
          X.lineTo(x + k * 0.5, y + k * 0.5);
          for (const [c, w] of [["#0b2448", 0.42], ["#d2fff8", 0.2]]) {
            X.globalAlpha = Math.sin(q * Math.PI) * 0.95;
            X.strokeStyle = c;
            X.lineWidth = k * w;
            X.stroke();
          }
        }
        X.globalAlpha = 1;
        for (const f of s.flies) {
          f.p += dt * f.v;
          const x = (f.x + 0.02 * Math.sin(f.p * 1.3)) * W,
            y = (f.y + 0.02 * Math.sin(f.p)) * H,
            a = cl(0.5 + 0.6 * Math.sin(f.p * 2.7));
          glow(x, y, f.r * 6, "#8ff5e6", 0.5 * a);
          X.globalAlpha = a;
          X.fillStyle = "#f0fffa";
          X.fillRect(x - f.r / 2, y - f.r / 2, f.r, f.r);
        }
        X.globalAlpha = 1;
      },
    };
  });

  // ---------- The Fallen Halo ----------
  // the lost pieces, 100 high, standing on (0, 0)
  const LOST = {
    q: "M-26 0V-9H-19L-9-48H-16V-55H-12L-29-86-15-72-16-94-6-75-3-91A5.5 5.5 0 1 1 3-91L6-75 16-94 15-72 29-86 12-55H16V-48H9L19-9H26V0z",
    r: "M-26 0V-10H-19V-20L-14-62H-22V-88H-12V-79H-5V-88H5V-79H12V-88H22V-62H14L19-20V-10H26V0z",
    b: "M-24 0V-9H-16L-10-38H-15V-44H-9C-22-60-14-78 0-94 14-78 22-60 9-44H15V-38H10L16-9H24V0z",
    n: "M-25 0V-9H-20C-22-34-6-40-8-52-16-46-22-42-29-46L-33-55C-25-67-22-80-8-86L-4-96 4-87C24-80 30-48 20-9H25V0z",
  };
  const FEATHER = [
    ["#8a6fd0", "M0 0C-16-26-22-76 2-130 22-84 20-30 0 0z", 2.8],
    ["#120c1e", "M0 0C-16-26-22-76 2-130 22-84 20-30 0 0z"],
    ["#2e2548", "M0-6C-12-30-16-74 2-124 2-80 2-40 0-6z"],
    ["#8a6fd0", "M0 22C-1-20 0-70 2-118M-1-34L-11-48M0-54L-13-70M1-76L-9-92M0-34L11-50M1-58L13-76", 1],
  ];
  function paintFall(W, H) {
    const B = sheet(W, H, 181),
      { G, rr, grad, halo, disc, art, poly } = B,
      S = Math.min(W, H),
      wide = W / H > 1.15,
      cx = W / 2,
      hy = H * 0.7,
      hx = cx,
      hv = H * (wide ? 0.27 : 0.23),
      hr = S * (wide ? 0.3 : 0.33);
    G.fillStyle = grad(0, 0, 0, hy, [[0, "#0b0618"], [0.35, "#271252"], [0.72, "#6a35a8"], [1, "#e0738c"]]);
    G.fillRect(0, 0, W, hy + 2);
    // heaven is torn open where he was thrown out: rings of cloud around a hole full of light
    halo(hx, hv, S * 1.05, "190,120,255", 0.5);
    for (let i = 0; i < 230; i++) {
      const a = rr(0, PI2),
        d = 0.36 + Math.pow(rr(0, 1), 0.8) * 1.5,
        x = hx + Math.cos(a) * d * S * (wide ? 1.0 : 0.8),
        y = hv + Math.sin(a) * d * S * 0.34,
        w = S * rr(0.09, 0.26) * (0.5 + d * 0.6);
      if (y > hy * 0.96) continue;
      G.save();
      G.translate(x, y);
      G.rotate(Math.cos(a) * Math.sin(a) * -0.5);
      G.globalAlpha = rr(0.3, 0.85);
      disc(0, 0, w, d < 0.62 ? (i % 3 ? "#a774e0" : "#ffd9b0") : d < 1.05 ? (i % 3 ? "#4c2788" : "#7440b4") : i % 4 ? "#150a2c" : "#3a1c6c", w * rr(0.07, 0.15));
      G.restore();
    }
    G.globalAlpha = 1;
    halo(hx, hv, S * 0.42, "255,226,178", 0.9);
    disc(hx, hv, hr * 0.94, "rgba(255,232,190,.6)", hr * 0.21);
    disc(hx, hv, hr * 0.78, "rgba(255,244,218,.75)", hr * 0.15);
    disc(hx, hv, hr * 0.5, "#fffaf0", hr * 0.085);
    // the light he fell through
    poly([[hx - hr * 0.7, hv], [hx + hr * 0.7, hv], [cx + S * 0.25, hy], [cx - S * 0.25, hy]], grad(0, hv, 0, hy, [[0, "rgba(255,236,200,.4)"], [0.6, "rgba(206,150,255,.22)"], [1, "rgba(206,150,255,.1)"]]));
    poly([[hx - hr * 0.28, hv], [hx + hr * 0.28, hv], [cx + S * 0.1, hy], [cx - S * 0.1, hy]], grad(0, hv, 0, hy, [[0, "rgba(255,250,236,.45)"], [1, "rgba(255,220,240,.1)"]]));
    // far mountains
    B.ground((u) => hy - H * (0.05 + 0.17 * Math.abs(u - 0.5) + 0.07 * noise(u * 9, 4) + 0.04 * noise(u * 26, 9)), grad(0, hy - H * 0.2, 0, hy, [[0, "#5a2f92"], [1, "#a8508c"]]), 200);
    // where he struck, the rock rose like a pair of black wings
    // one feather of stone, 22 long, from (0, 0) to the right
    const QUILL = "M0-2.2C7-5.6 16-4.6 22 0.6 16 3 7 4.4 0 3.2z",
      reach = Math.min(W * 0.6, S * (wide ? 1.02 : 0.9));
    for (const [n, k, c, y] of [
      [10, 1, ["#8a5cd6", "#39206c", "#54318f"], 0],
      [9, 0.76, ["#a98bf0", "#1d1036", "#321d5c"], 0.012],
      [7, 0.5, ["#c9b4ff", "#0d0719", "#22133c"], 0.026],
    ])
      for (const d of [-1, 1])
        for (let i = n - 1; i >= 0; i--) {
          const t = i / (n - 1),
            L = reach * k * (1 - 0.42 * t) * (i ? 1 : 0.93);
          G.save();
          G.translate(cx + d * S * (0.13 + 0.03 * (1 - k)), hy - S * (0.035 - y));
          G.scale(d, 1);
          G.rotate(-1.2 + 1.16 * Math.pow(t, 0.9));
          art(0, 0, L / 22, [
            [c[0], QUILL, (S * 0.008 * 22) / L],
            [c[1], QUILL],
            [c[2], "M0-2.2C7-5.6 16-4.6 22 0.6 15-1.6 7-1.6 0 0.4z"],
            [c[0], "M1 0.4C8-1.4 15-1.2 20.6 0.5M9-0.9L12.4 1.8M13.4-0.9L16.4 1.3", 0.13],
          ]);
          G.restore();
        }
    // the broken ground they grow from
    for (const d of [-1, 1])
      for (let i = 0; i < 16; i++) {
        const x = cx + d * (S * 0.1 + (i / 15) * W * 0.5),
          h = S * rr(0.025, 0.075) * (i < 3 ? 1.3 : 1),
          w = S * rr(0.05, 0.09);
        poly([[x - w, hy + 2], [x - w * 0.3, hy - h * 0.8], [x + w * 0.1, hy - h], [x + w, hy + 2]], "#0d0719");
        poly([[x - w, hy + 2], [x - w * 0.3, hy - h * 0.8], [x + w * 0.1, hy - h], [x - w * 0.1, hy + 2]], "#2b194c");
      }
    // black water. It shows everything once more, and it keeps what falls into it
    const q = B.pic.width / W;
    G.save();
    G.beginPath();
    G.rect(0, hy, W, H - hy);
    G.clip();
    G.fillStyle = "#07030f";
    G.fillRect(0, hy, W, H);
    G.translate(0, hy);
    G.scale(1, -0.62);
    G.globalAlpha = 0.6;
    G.drawImage(B.pic, 0, 0, B.pic.width, hy * q, 0, -hy, W, hy);
    G.restore();
    G.fillStyle = grad(0, hy, 0, H, [[0, "rgba(28,10,54,.1)"], [0.5, "rgba(12,5,26,.55)"], [1, "rgba(7,3,15,.92)"]]);
    G.fillRect(0, hy, W, H - hy);
    for (let i = 0; i < 170; i++) {
      const t = Math.pow(rr(0, 1), 1.4),
        y = hy + (H - hy) * t,
        mid = i < 90;
      G.globalAlpha = (mid ? rr(0.25, 0.8) : rr(0.1, 0.35)) * (1 - 0.45 * t);
      disc(mid ? cx + rr(-1, 1) * S * (0.12 + 0.34 * t) : rr(0, W), y, S * rr(0.012, 0.075) * (0.5 + t), mid ? (i % 3 ? "#d9b6ff" : "#ffe6c4") : "#8a5cd6", H * 0.0014 * (0.7 + 1.6 * t));
    }
    G.globalAlpha = 1;
    halo(cx, hy + H * 0.02, S * 0.34, "255,214,190", 0.5);
    G.fillStyle = "rgba(255,226,214,.55)";
    G.fillRect(0, hy - 0.8, W, 1.6);
    // ---- the near layer: torn rock with fire in its cracks, and feathers he lost ----
    const N = sheet(W, H, 182),
      lamps = [],
      top = (u) => H * (0.995 - (wide ? 0.17 : 0.12) * Math.pow(Math.abs(u * 2 - 1), 2.6) - 0.05 * Math.pow(Math.abs(u * 2 - 1), 2) * noise(u * 17, 3));
    const feather = (u, L, a, f = 1) => N.art(u * W, top(u) + S * 0.02, (L * S) / 130, FEATHER, f, a);
    for (const [u, L, a, f] of wide ? [[0.03, 0.62, -0.1, 1], [0.1, 0.42, 0.26, -1], [0.165, 0.26, -0.2, 1], [0.972, 0.66, 0.1, -1], [0.9, 0.44, -0.24, 1], [0.838, 0.25, 0.22, 1]] : [[0.05, 0.5, -0.06, 1], [0.17, 0.3, 0.22, -1], [0.95, 0.52, 0.08, -1], [0.83, 0.3, -0.24, 1]]) feather(u, L, a, f);
    const n = 46,
      pts = Array.from({ length: n + 1 }, (_, i) => [(i / n) * W, top(i / n) + N.rr(-0.012, 0.012) * H]);
    N.poly([[0, H + 4], ...pts, [W, H + 4]], grad(0, H * 0.8, 0, H, [[0, "#1c1030"], [1, "#06030c"]]));
    N.G.strokeStyle = "#8a6fd0";
    N.G.lineWidth = Math.max(1.6, S * 0.003);
    N.G.beginPath();
    pts.forEach((p) => N.G.lineTo(...p));
    N.G.stroke();
    for (let i = 0; i < n; i++) {
      const [x, y] = pts[i],
        m = Math.abs((i / n) * 2 - 1);
      if (m < 0.42) continue;
      N.poly([[x, y], pts[i + 1], [x + W * 0.012, y + H * 0.05 * m]], i % 2 ? "#2f1c4e" : "#150b26");
      if (i % 3) continue;
      const c = [[x + 4, y + H * 0.03]];
      for (let j = 0; j < 4; j++) c.push([c[j][0] + N.rr(-0.02, 0.02) * W, c[j][1] + H * N.rr(0.014, 0.04)]);
      for (const [w, k] of [[S * 0.012, "rgba(255,100,50,.25)"], [S * 0.0044, "#ff7a3d"], [S * 0.0016, "#ffe0b0"]]) {
        N.G.strokeStyle = k;
        N.G.lineWidth = w;
        N.G.beginPath();
        c.forEach((p) => N.G.lineTo(...p));
        N.G.stroke();
      }
    }
    for (const u of wide ? [0.212, 0.25, 0.788, 0.75] : [0.25, 0.75]) {
      const k = S / 620,
        x = u * W,
        y = top(u) + S * 0.012,
        h = 34 + 22 * hash((u * 100) | 0, 2);
      N.art(x, y, k, [["#06030c", `M-9 4V${-h}H9V4z`, 5], ["#3a2b58", `M-9 4V${-h}H9V4z`], ["#6f58a8", `M-9 4V${-h}H-3V4z`], ["#a98bf0", `M-9 ${-h}H9L8 ${-h + 14}Q5 ${-h + 6} 2 ${-h + 9}T-6 ${-h + 12}z`]]);
      lamps.push({ x, y: y - h * k, k });
    }
    const lost = (wide ? [["r", 0.245, 0.8, 0.15], ["n", 0.335, 0.765, 0.11], ["q", 0.755, 0.8, 0.17], ["b", 0.665, 0.765, 0.115]] : [["r", 0.2, 0.83, 0.13], ["q", 0.8, 0.83, 0.15], ["b", 0.36, 0.775, 0.09], ["n", 0.66, 0.775, 0.09]]).map(([t, u, v, k], i) => ({ p: new Path2D(LOST[t]), x: u * W, y: v * H, k: (k * S) / 100, i }));
    return { W, H, S, pic: B.pic, front: N.pic, lamps: [], fires: lamps, halo: { x: hx, y: hv, r: hr }, hy, cx, lost };
  }
  const FL = new Path2D("M0 0C-13-3-15-16-7-26-7-18-2-18-1-26-1-36 3-42 1-52 11-42 15-28 12-17 12-7 8-1 0 0z");
  const FE = FEATHER.slice(1).map(([c, d, w]) => [c, new Path2D(d), w]);
  BG.add("reficul", (K) => {
    const { X, R, glow, sparks, star4 } = K;
    const get = painted(paintFall);
    return {
      fps: 30,
      init() {
        return {
          fe: Array.from({ length: K.count(70000, 9, 20) }, () => ({ x: R(0, 1), y: R(-0.1, 1), v: R(0.022, 0.05), p: R(0, PI2), k: R(0.5, 1.15), w: R(0.5, 1.1) })),
          em: Array.from({ length: K.count(30000, 14, 40) }, () => ({ x: R(0, 1), y: R(0.3, 1), v: R(0.02, 0.06), p: R(0, PI2), r: R(1, 2.4), c: R(0, 1) < 0.45 })),
          sp: [], drip: 1, rip: [0, 0.33, 0.66], up: -1, who: 0, next: 2.5, bolt: 0, boltT: R(6, 12),
        };
      },
      burst(s) {
        s.bolt = 1;
        if (s.up < 0) s.next = 0;
      },
      draw(s, dt) {
        const M = get();
        if (!show(K, M)) return;
        const { W, H, T } = K,
          fx = W / M.W,
          fy = H / M.H,
          U = Math.min(W, H),
          hx = M.halo.x * fx,
          hy = M.halo.y * fy,
          r = M.halo.r * fx,
          cx = M.cx * fx,
          wy = M.hy * fy;
        // thunder without rain, far inside the clouds
        s.boltT -= dt;
        if (s.boltT < 0) (s.bolt = 1), (s.boltT = R(9, 16));
        if (s.bolt > 0) {
          s.bolt = Math.max(0, s.bolt - dt * 1.3);
          const a = s.bolt * (Math.sin(s.bolt * 31) > -0.3 ? 1 : 0.25);
          glow(hx + U * 0.5, hy, U * 0.6, "#c9a0ff", 0.4 * a);
          glow(hx - U * 0.6, hy + U * 0.05, U * 0.5, "#c9a0ff", 0.4 * a);
        }
        // the light breathes, and dust falls through it
        X.globalCompositeOperation = "lighter";
        glow(hx, hy, r * 1.3, "#ffe2b8", 0.22 + 0.1 * Math.sin(T * 0.7));
        glow(cx, wy, U * 0.3, "#ffc8b8", 0.16 + 0.08 * Math.sin(T * 0.7 + 1));
        X.fillStyle = "#fff0dc";
        for (let i = 0; i < 26; i++) {
          const q = (hash(i, 3) + T * (0.03 + 0.03 * hash(i, 4))) % 1,
            x = hx + (hash(i, 5) - 0.5) * (r * 1.1 * (1 - q) + U * 0.34 * q);
          X.globalAlpha = 0.7 * Math.sin(q * Math.PI);
          X.fillRect(x, hy + (wy - hy) * q, 2, 2);
        }
        X.globalAlpha = 1;
        X.globalCompositeOperation = "source-over";
        // rings where it touches the water
        for (let i = 0; i < 3; i++) {
          const q = (s.rip[i] = (s.rip[i] + dt * 0.16) % 1);
          X.globalAlpha = 0.6 * (1 - q);
          X.strokeStyle = "#ffe2d4";
          X.lineWidth = 2;
          X.beginPath();
          X.ellipse(cx, wy + U * 0.035, U * 0.36 * q, U * 0.045 * q, 0, 0, PI2);
          X.stroke();
        }
        X.globalAlpha = 1;
        // his halo, broken in three, turns in the torn sky
        const by = hy + U * 0.012 * Math.sin(T * 0.6),
          rot = T * 0.05,
          tilt = -0.1,
          E = (a, k = 1) => {
            const x = Math.cos(a) * r * k,
              y = Math.sin(a) * r * 0.3 * k;
            return [hx + x * Math.cos(tilt) - y * Math.sin(tilt), by + x * Math.sin(tilt) + y * Math.cos(tilt)];
          };
        const ends = [];
        for (const [i, [p, q]] of [[0.2, 2.05], [2.4, 4.0], [4.4, 6.12]].entries()) {
          const d = 1 + 0.02 * Math.sin(T * 0.9 + i * 2);
          for (const [c, w] of [["#3a1426", 0.15], ["#c9861e", 0.11], ["#ffd85e", 0.07], ["#fff6cf", 0.022]]) {
            X.strokeStyle = c;
            X.lineWidth = r * w;
            X.lineCap = "butt";
            X.beginPath();
            for (let j = 0; j <= 20; j++) X.lineTo(...E(p + rot + ((q - p) * j) / 20, d));
            X.stroke();
          }
          ends.push(E(p + rot, d), E(q + rot, d));
        }
        for (const [i, [x, y]] of ends.entries()) {
          glow(x, y, r * 0.2, "#ff6a2b", 0.65 + 0.2 * Math.sin(T * 6 + i * 2));
          X.fillStyle = "#fff0d0";
          star4(x, y, r * 0.055, 0.9);
        }
        s.drip -= dt;
        if (s.drip < 0) {
          s.drip = R(0.25, 0.8);
          const e = ends[(Math.random() * 6) | 0];
          for (let i = 0; i < 3; i++) s.sp.push(spark(R, e[0], e[1], 34));
        }
        sparks(s.sp, dt, 130, (k) => (k > 0.5 ? "#ffd28a" : "#ff6a2b"));
        // the lost pieces stand in the water. One after another is called up, and sinks again
        s.next -= dt;
        if (s.up < 0 && s.next < 0) (s.up = 0), (s.who = (s.who + 1 + ((Math.random() * 3) | 0)) % M.lost.length);
        if (s.up >= 0 && (s.up += dt) > 6) (s.up = -1), (s.next = R(2, 4));
        for (const L of M.lost) {
          const e = s.up >= 0 && L.i === s.who ? ease(s.up / 1.4) * ease((6 - s.up) / 1.6) : 0,
            x = L.x * fx,
            y = L.y * fy,
            k = L.k * fx,
            sink = 30 - 30 * e + 2.5 * Math.sin(T * 0.8 + L.i * 2);
          if (e > 0) glow(x, y - 40 * k, 120 * k, "#9a6bff", 0.6 * e);
          for (const flip of [1, -1]) {
            X.save();
            X.beginPath();
            flip > 0 ? X.rect(x - 60 * k, y - 130 * k, 120 * k, 130 * k) : X.rect(x - 60 * k, y, 120 * k, 90 * k);
            X.clip();
            X.translate(x, y);
            X.scale(k, k * (flip > 0 ? 1 : -0.7));
            X.translate(0, sink);
            X.globalAlpha = (flip > 0 ? 1 : 0.32) * (0.62 + 0.38 * e);
            X.lineJoin = "round";
            X.strokeStyle = e > 0.5 ? "#efe4ff" : "#b79bff";
            X.lineWidth = 4.5;
            X.stroke(L.p);
            X.fillStyle = e > 0 ? `rgb(${74 + 80 * e},${46 + 70 * e},${134 + 90 * e})` : "#4a2e86";
            X.fill(L.p);
            X.restore();
          }
          X.strokeStyle = "#d9c4ff";
          X.lineWidth = 1.8;
          for (let i = 0; i < 2; i++) {
            const q = (T * 0.22 + i / 2 + L.i * 0.3) % 1;
            X.globalAlpha = (0.35 + 0.5 * e) * (1 - q);
            X.beginPath();
            X.ellipse(x, y, k * (24 + 34 * q), k * (5 + 8 * q), 0, 0, PI2);
            X.stroke();
          }
          X.globalAlpha = 1;
        }
        // violet fire on the candles
        for (const [i, f] of M.fires.entries()) {
          const x = f.x * fx,
            y = (f.y + 7 * f.k) * fy,
            k = f.k * fx * (0.62 + 0.06 * Math.sin(T * 8 + i * 3));
          glow(x, y - 16 * k, 90 * k, "#8f5bff", 0.5 + 0.08 * Math.sin(T * 7 + i));
          for (const [c, z] of [["#7b4fe0", 1], ["#efe4ff", 0.5]]) {
            X.save();
            X.translate(x, y);
            X.rotate(Math.sin(T * 3 + i * 2) * 0.07);
            X.scale(k * z, k * z);
            X.fillStyle = c;
            X.fill(FL);
            X.restore();
          }
        }
        // feathers and embers
        for (const e of s.em) {
          e.y -= e.v * dt;
          e.p += dt;
          if (e.y < 0.1) (e.y = 1.02), (e.x = R(0, 1));
          X.globalAlpha = 0.8 * cl((e.y - 0.1) * 3) * (0.6 + 0.4 * Math.sin(e.p * 3));
          X.fillStyle = e.c ? "#ff8a4a" : "#c9a8ff";
          const x = (e.x + 0.012 * Math.sin(e.p)) * W;
          X.fillRect(x, e.y * H, e.r, e.r);
        }
        for (const f of s.fe) {
          f.y += f.v * dt;
          f.p += dt * f.w;
          if (f.y > 1.08) (f.y = -0.1), (f.x = R(0, 1));
          X.save();
          X.translate((f.x + 0.035 * Math.sin(f.p)) * W, f.y * H);
          X.rotate(1.5 + 0.8 * Math.cos(f.p));
          X.scale((f.k * U) / 2600, (f.k * U) / 2600);
          X.globalAlpha = 0.95;
          for (const [c, p, w] of FE) {
            if (w) {
              X.strokeStyle = c;
              X.lineWidth = w * 1.6;
              X.stroke(p);
            } else {
              X.fillStyle = c;
              X.fill(p);
            }
          }
          X.restore();
        }
        X.globalAlpha = 1;
      },
    };
  });
})();
