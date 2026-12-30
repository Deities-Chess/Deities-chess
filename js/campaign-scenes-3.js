// Deities Chess · The pictures of chapters three, four and five
//
// Built like the earlier ones: layers on a 1200 x 675 stage, moved by css/campaign.css. The people and the landscapes come
// from js/campaign-cast.js, the words from js/campaign-story.js. n1, n2: appears at that moment of the page; x1, x2: gone from then on.

/* ---------- helpers ---------- */
// a figure standing at x, y as a moving piece; hw: half its width, ht: its height (before scaling)
const caMan = (x, y, s, h, cls = "a-breathe", css = "", hw = 130, ht = 380) => caBit(x - hw * s, y - ht * s, hw * 2 * s, (ht + 20) * s, caG(x, y, s, h), cls, css);
const caMirror = (h) => `<div class="ly" style="transform:scaleX(-1)">${h}</div>`;
const caShadeAll = (col, o) => caLayer(`<rect width="1200" height="675" fill="${col}" opacity="${o}"/>`);
// arrows in flight, tip to the left and down
const caArrow = (x, y, rot, s = 1, col = "#c39a62") => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${rot}) scale(${s})">${caP("M0 0H96", "none", CO, 6)}${caP("M0 0H96", "none", col, 3)}${caP("M0 0l18-8-5 8 5 8z", "url(#k-steel)", CO, 2.4)}${caP("M84 0l10-9h16l-10 9 10 9H94z", "#f1ece2", CO, 2.2)}</g>`;
// the explaining pictures before a battle: the boss on the left, a piece of the board on the right
const RB = { x: 540, y: 42, q: 100 };
const caPc = (g, c, y, w) => `<text x="${RB.x + c * RB.q + RB.q / 2}" y="${RB.y + y * RB.q + RB.q * 0.82}" text-anchor="middle" font-size="86" fill="${w ? "#fffaf2" : "#1d0f0d"}" stroke="${w ? "#2a1512" : "#f3e2d2"}" stroke-width="2.4" style="font-family:'Segoe UI Symbol','Apple Symbols','DejaVu Sans',sans-serif">${g}\uFE0E</text>`;
const caSq = (c, y, h, cls = "") => caBit(RB.x + c * RB.q, RB.y + y * RB.q, RB.q, RB.q, h, cls);
const caPiece = (g, c, y, w, cls = "") => caSq(c, y, caPc(g, c, y, w), cls);
const caBoom = (c, y, cls, glow = "url(#k-glow)", ray = "#ffe9a0") => {
  const { x, q } = RB,
    X = x + (c + 0.5) * q,
    Y = RB.y + (y + 0.5) * q;
  return caBit(X - q, Y - q, q * 2, q * 2, caE(X, Y, q * 0.95, q * 0.95, glow) + caP(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.283; return `M${n1(X + Math.cos(a) * 34)} ${n1(Y + Math.sin(a) * 34)}L${n1(X + Math.cos(a) * 72)} ${n1(Y + Math.sin(a) * 72)}`; }).join(""), "none", ray, 6), cls);
};
const caRuleBg = (cols, glow) => {
  const { x: X, y: Y, q } = RB;
  let bg = `<rect width="1200" height="675" fill="url(#k-wallR)"/>` + caBrush(caRnd(4), 90, -40, 0, 1150, 660, cols, 0.16, 300) + caE(230, 330, 330, 340, glow, 0.8);
  bg += `<rect x="${X - 18}" y="${Y - 18}" width="${q * 5 + 36}" height="${q * 4 + 36}" rx="6" fill="#5a1622" stroke="#1a0a10" stroke-width="5"/><rect x="${X - 9}" y="${Y - 9}" width="${q * 5 + 18}" height="${q * 4 + 18}" fill="none" stroke="#e6b22e" stroke-width="3"/>`;
  for (let i = 0; i < 20; i++) bg += `<rect x="${X + (i % 5) * q}" y="${Y + ((i / 5) | 0) * q}" width="${q}" height="${q}" fill="${((i % 5) + ((i / 5) | 0)) % 2 ? "#9b6450" : "#efe5d7"}"/>`;
  return caLayer(bg);
};
const caRuleFig = (h, s = 1.1) => caBit(20, 10, 480, 640, caG(260, 470, s * 0.86, h), "a-menace");
// the golden card of a deity she has won
const caAwardOf = (name, fig, glow, smoke) => {
  const r = caRnd(14);
  let rays = "";
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    rays += `M600 330L${n1(600 + Math.cos(a) * 900)} ${n1(330 + Math.sin(a) * 900)}L${n1(600 + Math.cos(a + 0.16) * 900)} ${n1(330 + Math.sin(a + 0.16) * 900)}z`;
  }
  return (
    caLayer(`<rect width="1200" height="675" fill="#1c0f22"/>` + caBrush(r, 80, -40, 0, 1150, 660, ["#4a2040", "#0a0510"], 0.16, 300) + caP(rays, "#e6b22e", "", 0, 'opacity=".12"')) +
    (smoke ? caSmoke(300, 640, 1.6, 0, 7) + caSmoke(900, 640, 1.6, 1.4, 7) : "") + caBit(240, 0, 720, 660, caE(600, 330, 350, 320, "url(#k-glow)", 0.6), "a-flick") +
    caBit(420, 74, 360, 520, `<rect x="434" y="88" width="332" height="486" rx="22" fill="url(#k-paper)" stroke="#33191a" stroke-width="5"/><rect x="450" y="104" width="300" height="454" rx="12" fill="#2a1626" stroke="url(#k-gold)" stroke-width="5"/>` + caE(600, 330, 150, 180, glow, 0.7) + fig + `<rect x="452" y="492" width="296" height="64" fill="#2a1626"/>` + `<text x="600" y="534" text-anchor="middle" font-size="31" font-weight="700" fill="#ffd98a" style="font-family:Cinzel,Georgia,serif">${name}</text>` + [[462, 116], [738, 116], [462, 546], [738, 546]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="url(#k-gold)"/>`).join(""), "a-card") + caMotes(14, "#ffd98a", 21) + caVig()
  );
};
const caSnowfall = (n, seed) => { const r = caRnd(seed); let h = ""; for (let i = 0; i < n; i++) { const x = r(20, 1180), y = r(40, 640), s = r(3, 7); h += caBit(x - s, y - s, s * 2, s * 2, caE(x, y, s * 0.7, s * 0.7, "#fff"), "a-snow", `--i:${i}`); } return h; };
const caPetals = (n, seed) => { const r = caRnd(seed); let h = ""; for (let i = 0; i < n; i++) { const x = r(20, 1180), y = r(40, 600); h += caBit(x - 10, y - 8, 20, 16, caP(`M${n1(x - 8)} ${n1(y)}q8-9 16 0-8 7-16 0z`, i % 3 ? "#ffd1e6" : "#ff8fbe", "#b04a7c", 1), "a-petal", `--i:${i}`); } return h; };

Object.assign(CA_SCENES, {
  /* ================= chapter three ================= */
  border() {
    const r = caRnd(17);
    let g = caP("M0 508Q240 470 520 500T1200 486V675H0z", "#4a2a26", "#1c0c10", 4) + caBrush(r, 70, 0, 510, 1150, 660, ["#7a4632", "#1f1014", "#a35a3a"], 0.3, 160);
    for (const [x, y, s] of [[80, 540, 0.9], [1120, 530, 1]]) g += caRuin(r, x, y, s);
    for (const [x, y, s, c, o, f] of [[250, 548, 0.72, "#246a72", { shield: 1 }, 1], [320, 536, 0.68, "#246a72", { spear: 1 }, 1], [390, 556, 0.76, "#246a72", { shield: 1 }, 1], [196, 566, 0.78, "#246a72", { spear: 1 }, 1], [830, 548, 0.72, "#a01f30", {}, -1], [900, 536, 0.68, "#a01f30", { spear: 1 }, -1], [980, 558, 0.76, "#a01f30", { shield: 1 }, -1], [766, 560, 0.76, "#a01f30", { shield: 1 }, -1]]) g += caG(x, y, [s * f, s], caSoldier(c, o));
    // what lies between them
    let m = caG(604, 590, 1.1, caP("M-60 10L-46-34 20-42 8-16 30-6 14 24z", "url(#k-paper)", "#5a4020", 4) + caP("M-36-22l44-6M-42-10l40-4M-46 2l50-2", "none", "#7a5a2c", 3.4)) + caG(700, 604, 1, caP("M-26 0a26 26 0 0 1 52 0z", "url(#k-steel)", "#2a2f38", 3.4) + caP("M-32 0h64", "none", "#2a2f38", 4));
    for (const [x, a] of [[480, -14], [520, 9], [660, 16], [742, -10], [440, 6]]) m += `<g transform="translate(${x} ${600 + (x % 3) * 8}) rotate(${a})">${caP("M0 0V-60", "none", "#33191a", 6)}${caP("M0 0V-60", "none", "#c39a62", 3)}${caP("M0-44l-8-9v-17l8 9zM0-44l8-9v-17l-8 9z", "#f1ece2", "#33191a", 2)}</g>`;
    return (
      caLayer(`<g transform="translate(0 -36)">${caPlaca()}</g>`, "p1") + caBit(340, 60, 180, 160, caE(424, 130, 80, 70, "url(#k-glow)"), "a-flick") + caBit(830, 110, 180, 170, caE(912, 190, 90, 80, "url(#k-glow)"), "a-flick", "animation-delay:-.7s") +
      caSmoke(430, 90, 1, 0, 8) + caSmoke(910, 150, 1.1, 1.6, 8) + caSmoke(196, 200, 0.8, 0.8, 7) +
      caLayer(g, "p4") + caLayer(m, "p5") + caBanner(140, 500, "#246a72", 1.1, 1) + caBanner(1040, 496, "#a01f30", 1.1, 2) +
      [0, 1, 2, 3, 4].map((i) => caBit(300 + i * 130, 180 + (i % 2) * 60, 130, 60, caArrow(310 + i * 130, 215 + (i % 2) * 60, i % 2 ? -12 : 168, 0.8), i % 2 ? "a-shotL" : "a-shotR", `--i:${i}`)).join("") + caMotes(10, "#ffb347", 8) + caVig()
    );
  },
  charge() {
    const r = caRnd(19);
    let sky = `<rect width="1200" height="675" fill="url(#k-fire)"/>` + caBrush(r, 110, -60, 0, 1150, 420, ["#ffb35a", "#2a0e1e", "#8a2a2a", "#e0663a"], 0.17, 380);
    const tower = (x, y, h, w, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">${caTower(caRnd(x), -w / 2, -h, w, h, { night: true, roof: rot ? 0 : 80, win: [[0.5, 0.2], [0.5, 0.5]] })}</g>`;
    const far = caP("M0 420L160 380 380 410 620 366 860 404 1200 372V520H0z", "#5a1f2c") + tower(140, 440, 250, 74) + tower(1090, 436, 220, 66) + caFire(140, 176, 1);
    let near = caP("M0 474Q300 440 640 462T1200 450V675H0z", "#4a2a26", "#1c0c10", 4) + caBrush(r, 80, 0, 470, 1150, 650, ["#7a4632", "#1f1014", "#a35a3a"], 0.3, 180) + caP("M0 540Q400 510 800 540T1200 536V612Q900 624 560 610T0 622z", "#7a5444", "#33191a", 3);
    for (const [x, y, s] of [[470, 490, 0.9], [1010, 500, 1.1]]) near += caFire(x, y, s);
    let speed = "";
    for (let i = 0; i < 14; i++) speed += caP(`M${n1(r(760, 1120))} ${n1(r(300, 600))}h${n1(r(60, 150))}`, "none", "#ffd9a0", 3, 'opacity=".6"');
    let sp = "";
    for (let i = 0; i < 10; i++) { const x = 850 + i * 26, y = r(380, 560), s = r(4, 9); sp += caBit(x - s, y - s, s * 2, s * 2, caE(x, y, s, s, "#ff8a2a"), "a-trail", `--i:${i}`); }
    return caMirror(
      caLayer(sky, "p1") + caLayer(far, "p2") + caBit(600, 60, 330, 420, tower(760, 470, 330, 92, 7) + [[690, 120], [820, 150], [860, 220]].map(([x, y]) => caP(`M${x} ${y}l24-10 14 20-20 16z`, "#5b6184", "#1d2138", 3)).join(""), "a-topple") + caSmoke(790, 420, 1.3, 0, 7) + caSmoke(180, 200, 1, 1, 7) +
      caLayer(near, "p4") + caLayer(speed, "a-speed") + sp + caBit(330, 176, 560, 420, caG(600, 580, 1.08, caRider()), "a-gallop") +
      [[180, 90], [330, 40], [500, 110], [660, 30], [820, 90], [980, 50], [1080, 150]].map(([x, y], i) => caBit(x, y, 130, 100, caArrow(x + 10, y + 84, -38, 1), "a-volley", `--i:${i}`)).join("") +
      caLayer(caP("M0 640Q240 610 520 630T1200 620V675H0z", "#1c0c10") + caGrass(r, 90, 0, 1200, () => 640, "#1c0c10", 30), "p5") + caVig(),
    );
  },
  // beat 0: the gate falls, 1: he steps out, 2: face to face
  bridge() {
    const bars = caP("M556 330V482M578 326V482M600 324V482M622 326V482M644 330V482M554 352H646M554 384H646M554 416H646M554 448H646", "none", "#1c0c16", 9) + caP("M556 330V482M578 326V482M600 324V482M622 326V482M644 330V482M554 352H646M554 384H646M554 416H646M554 448H646", "none", "#8a7a72", 4);
    return (
      caLayer(caPlaca({ open: 1 }), "p2") + caBit(552, 322, 96, 162, caP("M554 482V366a46 52 0 0 1 92 0V482z", "#2a1620") + bars, "a-gate") +
      caBit(340, 60, 180, 160, caE(424, 130, 80, 70, "url(#k-glow)"), "a-flick") + caSmoke(424, 110, 1, 0, 8) + caSmoke(910, 170, 1.1, 1.6, 8) +
      caBit(420, 200, 380, 400, caE(600, 480, 190, 60, "url(#k-shade)") + caG(610, 590, 1.12, caEscort()), "n1 a-comeup") +
      caBit(60, 210, 340, 460, caG(250, 656, 1.06, caMirX(caHorse2({ saddle: 1 }))), "a-breathe", "--i:2") +
      caBit(270, 250, 260, 420, caG(396, 664, 1.12, caValH({ mood: "still" })), "x2 a-breathe") + caBit(270, 250, 260, 420, caG(396, 664, 1.12, caValH({ mood: "brave", arms: "fists" })), "n2") +
      caMotes(10, "#ffb347", 28) + caVig()
    );
  },
  rule3() {
    return (
      caRuleBg(["#1f5a62", "#1a0c10"], "url(#k-coal)") + caRuleFig(caEscort(), 1.26) +
      caLayer(caP("M590 352V450", "none", "#ff5a5a", 7, 'stroke-dasharray="2 15"'), "a-beam") + caPiece("♜", 0, 3, true) + caPiece("♜", 3, 1, false) + caPiece("♟", 1, 2, false) + caPiece("♟", 2, 3, true) +
      caSq(0, 1, caE(590, 192, 50, 50, "url(#k-redg)"), "a-kchk") + caLayer(caP("M620 130Q790 60 1000 126", "none", "#e6b22e", 6, 'stroke-dasharray="4 14"') + caP("M1010 132l-26-2 14-20z", "#e6b22e"), "a-beam") + caPiece("♚", 0, 1, false, "a-kride") + caVig()
    );
  },
  award3: () => caAwardOf("The Royal Escort", caG(600, 500, 1.02, caEscort()), "url(#k-moon)"),
  // he lets her pass; beat 1: the last arrow
  letpass() {
    return (
      caLayer(caPlaca({ open: 1 }), "p2") + caSmoke(424, 110, 1, 0, 8) + caSmoke(910, 170, 1.1, 1.6, 8) + caBit(500, 330, 200, 200, caE(600, 430, 96, 96, "url(#k-glow)"), "a-flick") +
      caMan(880, 640, 1.12, caEscort({ arms: "bow" })) +
      caBit(120, 230, 460, 430, caG(360, 650, 1.06, caMirX(caHorse2({ saddle: 1 }))), "x1 a-breathe", "--i:2") + caMan(650, 660, 1.12, caValH({ mood: "still" }), "a-breathe") +
      // the horse leaps between her and the arrow
      caBit(280, 180, 560, 440, caG(560, 600, 1.1, caHorse2({ run: true })), "n1 a-leaph") + caBit(150, 330, 160, 70, caG(170, 366, 1, `<g transform="rotate(180 60 0)">${caArrow(6, 0, 0, 1.2)}</g>`), "n1 a-arrowin") + caBit(270, 280, 200, 200, caE(370, 380, 90, 90, "url(#k-redg)"), "n1 a-hitglow") +
      caMotes(10, "#ffb347", 44) + caVig()
    );
  },
  // beat 1: the playing card
  fallen() {
    const r = caRnd(61);
    let h = `<rect width="1200" height="675" fill="url(#k-fire)"/>` + caBrush(r, 100, -60, 0, 1150, 380, ["#2a0e1e", "#5a1f2c", "#c9482a"], 0.2, 380) + `<rect width="1200" height="675" fill="#1a0c1c" opacity=".45"/>` + caP("M0 400L200 352 420 390 640 340 900 386 1200 346V500H0z", "#331522") + caG(230, 400, 0.7, caP("M-120 0V-46h14v10h14v-10h14v10h12V-96h-8L-58-128l22 32h-8v60h16v-10h14v10h14v-10h12V-140h-8L30-176l24 36h-8v104h14v-10h14v10h14v-10h12V-84h-8l20-28 20 28h-8V0z", "#1c0c16"));
    h += caP("M0 440Q300 408 640 430T1200 420V675H0z", "#3d2424", "#1c0c10", 4) + caBrush(r, 90, 0, 440, 1150, 660, ["#6a4034", "#1f1014", "#8a5440"], 0.3, 170) + caE(560, 606, 480, 50, "#1f1014", 0.5);
    for (const [x, a] of [[150, -16], [184, 8], [1040, 12], [1080, -9], [960, 20]]) h += `<g transform="translate(${x} ${540 + (x % 4) * 9}) rotate(${a})">${caP("M0 0V-70", "none", "#120a10", 7)}${caP("M0 0V-70", "none", "#8a6a4a", 3)}${caP("M0-50l-8-9v-19l8 9zM0-50l8-9v-19l-8 9z", "#c9bfae", "#120a10", 2)}</g>`;
    const card = `<g transform="translate(930 520) rotate(-16) scale(1.5)"><rect x="-34" y="-48" width="68" height="94" rx="7" fill="#fbf5ea" stroke="${CO}" stroke-width="3"/><rect x="-28" y="-42" width="56" height="82" rx="4" fill="none" stroke="#a01f30" stroke-width="2"/>${caG(0, 8, 0.6, CA_MASK.evil() + caCap())}<text x="-21" y="-28" font-size="15" font-weight="700" fill="#a01f30" style="font-family:Georgia,serif">J</text></g>`;
    return (
      caLayer(h, "p2") + caSmoke(230, 260, 0.9, 0, 7) + caSmoke(1010, 330, 0.7, 1.4, 6) + caBit(200, 330, 640, 250, caG(560, 556, 1.16, caHorseLies()), "") +
      caBit(360, 322, 330, 260, caG(450, 578, 1.12, caValKneel()), "a-sob") + caLayer(card, "p5") + caBit(820, 410, 220, 180, caE(930, 510, 110, 90, "url(#k-violet)"), "n1 a-flick") + caMan(1080, 560, 0.86, caEscort({ arms: "bow" }), "n1") + caRain().replace("rain", "rain faint") + caVig()
    );
  },
  horizon() {
    const r = caRnd(67);
    let h = `<rect width="1200" height="675" fill="url(#k-summit)"/>` + caBrush(r, 90, -60, 0, 1150, 420, ["#6a7cc4", "#070b24", "#3a3f8a"], 0.14, 380) + caStars(r, 120, 330) + caE(840, 130, 210, 190, "url(#k-sun)", 0.9);
    h += caP("M0 440L140 396 300 420 460 372 560 330 640 262 700 206 760 160 830 118 890 158 950 196 1010 268 1080 330 1200 384V520H0z", "#3a4680", "#1d2856", 4) + caP("M830 118L742 172 716 214 760 200 776 240 812 206 838 250 866 208 900 236 914 196 962 206 930 180z", "#eef3ff", "", 0, 'opacity=".9"') + caP("M460 372L640 262 676 300 620 330 660 372zM1010 268l70 62-60 14z", "#8fa0d8", "", 0, 'opacity=".4"') + caG(830, 122, 0.5, caP("M-34 0h68v-7h-68zM-30-34h60v-6h-60zM-34-40L0-60 34-40z", "#fff0cf", CO, 2) + caP("M-24-7v-27M-8-7v-27M8-7v-27M24-7v-27", "none", "#fff0cf", 7));
    h += caP("M0 470Q300 430 640 452T1200 436V675H0z", "#2d2838", "#14101e", 3) + caBrush(r, 60, 0, 460, 1150, 650, ["#5a5070", "#120e1c"], 0.25, 170) + caP("M700 448C650 480 760 500 700 540S480 610 440 675H700C730 620 860 570 850 520S740 480 740 448z", "#6d6480", "#1a1526", 3);
    return caLayer(h, "p2") + caBit(740, 40, 180, 170, caE(830, 112, 70, 70, "url(#k-glow)"), "a-flick") + caSmoke(80, 420, 1.1, 0, 7) + caMan(540, 654, 1.12, caValCloak(), "a-breathe") + caBit(430, 480, 60, 60, caE(462, 508, 26, 26, "url(#k-cold)"), "a-flick") + caLayer(caGrass(r, 110, 0, 1200, () => 672, "#0c0914", 36), "p5") + caVig();
  },

  /* ================= chapter four ================= */
  climb() {
    const r = caRnd(73);
    let h = `<rect width="1200" height="675" fill="url(#k-summit)"/>` + caBrush(r, 90, -60, 0, 1150, 460, ["#6a7cc4", "#070b24", "#3a3f8a"], 0.16, 380) + caStars(r, 120, 380);
    h += caP("M0 520L140 430 260 470 420 330 500 356 640 210 700 230 780 120 860 96 930 130 1000 190 1080 290 1200 380V675H0z", "url(#k-snow)", "#5a6a9e", 4) + caP("M780 120L700 230 640 210 500 356 560 372 520 440 640 400 700 470 760 360 800 420 830 250 880 300 860 190zM1000 190l-50 90 80 30 20 90 80-40z", "#6a7ab2", "", 0, 'opacity=".45"') + caBrush(r, 60, 100, 300, 1100, 640, ["#fff", "#8fa0d0"], 0.3, 150);
    h += caE(860, 60, 150, 100, "url(#k-sun)") + caG(860, 100, 1, caP("M-60 0h120v-10h-120zM-54-56h108v-9h-108zM-60-65L0-98 60-65z", "#fff0cf", "#5a4a50", 3) + caP("M-44-10v-46M-22-10v-46M0-10v-46M22-10v-46M44-10v-46", "none", "#fff0cf", 9));
    h += caP("M0 560Q260 500 520 560T1200 530V675H0z", "#e6edff", "#7d8dbd", 4) + caBrush(r, 50, 0, 560, 1150, 665, ["#fff", "#a9b8e2"], 0.4, 160);
    // her steps in the snow
    for (let i = 0; i < 9; i++) h += caE(80 + i * 48, 640 - i * 7 + (i % 2) * 12, 11, 5, "#8fa0d0", 0.9);
    return caLayer(h, "p2") + caBit(740, 0, 240, 170, caE(860, 70, 110, 80, "url(#k-glow)"), "a-flick") + caMan(560, 600, 0.94, caValCloak(), "a-trudge") + caSnowfall(26, 3) + caMistRow("url(#k-cold)") + caVig();
  },
  // beat 1: the Martyr, beat 2: the horseshoe
  candles() {
    return (
      caLayer(caTemple(), "p2") + caBit(330, 210, 540, 330, caE(600, 380, 260, 160, "url(#k-glow)", 0.8), "a-flick") + caSnowfall(12, 5) +
      caMan(330, 660, 1.14, caValH({ mood: "still", cold: 1 }), "x2 a-breathe") + caMan(330, 660, 1.14, caValH({ mood: "sad", arms: "plead", cold: 1 }), "n2") +
      caMan(880, 656, 1.24, caMartyr({ arms: "candle", out: 1 }), "n1 a-comeup", "", 130, 400) + caMotes(12, "#ffe9b0", 14) + caVig()
    );
  },
  rule4() {
    return (
      caRuleBg(["#4a5c9a", "#0c0a1c"], "url(#k-sun)") + caRuleFig(caMartyr(), 1.3, 616) + caPiece("♟", 0, 2, true) + caPiece("♚", 4, 0, false) + caPiece("♟", 3, 1, false) +
      caSq(3, 2, caE(890, 292, 56, 56, "url(#k-glow)") + caPc("♝", 3, 2, false), "a-armed") + caPiece("♛", 1, 2, true, "a-qtake") + caBoom(3, 2, "a-mboom") + caVig()
    );
  },
  rekindle() {
    const r = caRnd(52);
    return (
      caLayer(caTemple(), "p1") + caShadeAll("#0a1030", 0.5) + caBit(560, 60, 620, 600, caE(840, 330, 300, 280, "url(#k-glow)", 0.8), "a-kindle") +
      caLayer(caG(860, 800, 2, caMartyr({ arms: "candle" })), "a-close") + caLayer(caG(330, 980, 2.5, caVal({ mood: "still" }))) +
      caBit(210, 470, 240, 200, caE(330, 560, 110, 96, "url(#k-glow)"), "a-kindle") + caLayer(caP("M298 462Q312 494 322 506M362 462Q350 494 338 506", "none", "#7a4a0c", 8) + caP("M298 462Q312 494 322 506M362 462Q350 494 338 506", "none", "#ffd65a", 4.4) + caG(330, 552, 0.66, caHorseshoe())) + caMotes(16, "#ffb347", 41) + caVig()
    );
  },
  hooves() {
    return (
      caLayer(caTemple(), "p2") + caBit(330, 210, 540, 330, caE(600, 380, 260, 160, "url(#k-glow)", 0.8), "a-flick") + caMan(1010, 620, 1.02, caMartyr({ arms: "candle", look: 1 }), "a-breathe", "--i:1", 130, 400) +
      caBit(480, 210, 460, 440, caE(660, 560, 220, 90, "url(#k-coal)") + caG(720, 646, 1.14, caHorse2({ saddle: 1 })), "a-fromright") + caMan(420, 660, 1.14, caValH({ mood: "sad", arms: "plead" }), "a-breathe") + caMotes(18, "#ff9a3c", 47) + caVig()
    );
  },
  choice() {
    const r = caRnd(14);
    const card = (x, name, h, glow, i) => caBit(x - 170, 60, 340, 540, `<rect x="${x - 156}" y="74" width="312" height="500" rx="20" fill="url(#k-paper)" stroke="#33191a" stroke-width="5"/><rect x="${x - 141}" y="89" width="282" height="470" rx="11" fill="#2a1626" stroke="url(#k-gold)" stroke-width="5"/>` + caE(x, 320, 138, 180, glow, 0.8) + h + `<rect x="${x - 138}" y="494" width="276" height="62" fill="#2a1626"/><text x="${x}" y="534" text-anchor="middle" font-size="28" font-weight="700" fill="#ffd98a" style="font-family:Cinzel,Georgia,serif">${name}</text>`, "a-card", `animation-delay:${i * 0.35}s`);
    return caLayer(caTemple(), "p1") + caShadeAll("#0a0a24", 0.62) + caBit(200, 20, 800, 640, caE(600, 340, 400, 310, "url(#k-glow)", 0.45), "a-flick") + card(385, "The Horse Smith", caG(385, 498, 1, caSmithF()), "url(#k-coal)", 0) + card(815, "The Martyr", caG(815, 500, 1, caMartyr()), "url(#k-sun)", 1) + caMotes(16, "#ffd98a", r(1, 9) | 0) + caVig();
  },
  starride() {
    const r = caRnd(81);
    let h = `<rect width="1200" height="675" fill="url(#k-summit)"/>` + caBrush(r, 90, -60, 0, 1150, 420, ["#6a7cc4", "#070b24", "#3a3f8a"], 0.14, 380) + caStars(r, 180, 400) + caE(230, 440, 360, 210, "url(#k-rose)") + caP("M-20 470L90 400 170 440 230 462 300 432 420 380 560 420 700 360 860 400 1220 330V560H-20z", "#2c3870", "#1a2450", 3);
    for (const [x, y, s] of [[180, 466, 0.2], [214, 470, 0.24], [252, 470, 0.22], [286, 464, 0.2]]) h += caLove(x, y, s);
    h += caP("M0 560C260 520 520 540 760 480 940 436 1080 400 1200 360V675H0z", "url(#k-snow)", "#5a6a9e", 4) + caBrush(r, 60, 100, 520, 1150, 660, ["#fff", "#8fa0d0"], 0.35, 160);
    let sp = "";
    for (let i = 0; i < 10; i++) { const x = 850 + i * 26, y = r(330, 520), s = r(4, 9); sp += caBit(x - s, y - s, s * 2, s * 2, caE(x, y, s, s, "#ff8a2a"), "a-trail", `--i:${i}`); }
    return caLayer(h, "p2") + caBit(40, 330, 400, 230, caE(236, 446, 190, 100, "url(#k-rose)"), "a-flick") + sp + caBit(330, 130, 560, 440, `<g transform="rotate(-9 600 540)">${caG(610, 540, 1.04, caRider())}</g>`, "a-gallop") + caSnowfall(14, 7) + caVig();
  },

  /* ================= chapter five ================= */
  mist() {
    const r = caRnd(23);
    let h = `<rect width="1200" height="675" fill="#2c3358"/>` + caBrush(r, 90, -60, 0, 1150, 420, ["#6a78a8", "#1a2044", "#8a7aa8"], 0.18, 380) + caE(760, 340, 420, 320, "url(#k-rose)", 0.45);
    for (const [x, y, s] of [[60, 520, 3.2], [190, 480, 2.6], [320, 470, 2.2], [980, 480, 2.4], [1100, 510, 3], [1190, 540, 3.4], [430, 460, 1.8], [900, 464, 1.9]]) h += caPine(x, y, s, "#20304a");
    h += caP("M0 500Q300 470 620 484T1200 478V675H0z", "#2a3448", "#141a2c", 3) + caBrush(r, 60, 0, 490, 1150, 660, ["#56688a", "#141a2c"], 0.25, 160) + caP("M560 484C600 520 520 560 470 600T400 675H760C760 620 720 560 710 520S720 494 700 482z", "#5d6c8e", "#1f2a44", 3);
    const fog = (x, y, a, b, i, o = 1) => caBit(x - a, y - b, a * 2, b * 2, caE(x, y, a, b, "url(#k-veil)", o), "a-fogd", `--i:${i}`);
    return `<svg width="0" height="0" style="position:absolute"><defs>${caRad("veil", [[0, "#f3eefa", 0.95], [0.55, "#e2d8f0", 0.6], [1, "#d6c8ea", 0]])}</defs></svg>` + caLayer(h, "p2") + fog(660, 330, 380, 250, 0) + fog(840, 400, 380, 200, 1) + fog(480, 420, 300, 150, 2) +
      caBit(420, 220, 460, 400, caG(640, 600, 0.98, caMirX(caHorse2({ saddle: 1 }))), "a-into") + caMan(400, 650, 1.06, caValCloak(), "a-breathe") + fog(720, 590, 420, 90, 3, 0.8) + fog(260, 640, 380, 80, 1, 0.6) + caVig();
  },
  // beat 1: the tree with the scratched name
  forest() {
    const tree = `<rect width="1200" height="675" fill="url(#k-rosesky)"/>` + caE(300, 300, 500, 400, "url(#k-rose)", 0.7) + caLove(1000, 520, 1, { name: 1 }) + caLove(150, 500, 0.9, { name: 1 }) + caP("M0 600Q400 570 1200 590V675H0z", "#6e3866", "#3a1838", 3) +
      caP("M300 675C350 520 330 300 280 60L230-20H980L900 90C860 260 850 480 900 675z", "#5a2c4c", "#2a1024", 8) + caP("M370 675C410 480 390 260 350 40M480 675C500 500 470 300 480 90M740 675C720 520 760 300 760 80M830 675C800 480 820 260 850 60", "none", "#3a1830", 9, 'opacity=".7"') + caP("M420 640C440 500 430 420 424 330M700 640C690 540 710 440 706 300", "none", "#8a5272", 6, 'opacity=".7"') +
      caE(600, 330, 190, 110, "#f2d3bd") + caP("M410 330C412 262 500 216 604 220 712 224 792 268 790 332 786 398 700 442 598 440 494 438 408 396 410 330z", "none", "#33121f", 8) +
      `<text x="600" y="354" text-anchor="middle" font-size="74" font-weight="700" fill="#6a3a34" style="font-family:'Cormorant SC',Georgia,serif" opacity=".55">J    n</text>` + caP("M458 300L742 372M452 344L736 296M470 372L720 330M500 280L700 390M480 326L748 340M520 390L690 282", "none", "#4a1c1c", 9) + caP("M470 392q-6 40 0 60M690 392q8 30 0 52M560 404q-4 44 2 74", "none", "#a02a3a", 6) +
      caP("M600 60V120", "none", "#2a1024", 5);
    return (
      `<div class="ly x1">` + caLayer(caForest(), "p2") + [[200, 290], [330, 330], [880, 320], [1010, 296]].map(([x, y], i) => caBit(x - 60, y - 60, 120, 120, caE(x, y, 54, 54, "url(#k-glow)"), "a-flick", `animation-delay:${-i * 0.5}s`)).join("") + caBit(380, 260, 440, 400, caG(560, 640, 0.98, caMirX(caHorse2({ saddle: 1 }))), "a-breathe", "--i:2") + caMan(740, 650, 1, caValH({ mood: "calm" })) + `</div>` +
      `<div class="ly n1">` + caLayer(tree) + caBit(540, 110, 120, 130, caG(600, 160, 6, caBell(0, 0)), "a-ring") + `</div>` + caPetals(16, 5) + caVig()
    );
  },
  cupid() {
    return (
      caLayer(caForest(), "p2") + caBit(340, 60, 640, 600, caE(700, 360, 300, 280, "url(#k-sun)", 0.7), "a-flick") + caMan(720, 622, 1.24, caCupid(), "a-hover", "", 260, 400) +
      caMan(290, 660, 1.14, caValH({ mood: "still" }), "x1 a-breathe") + caMan(290, 660, 1.14, caValH({ mood: "brave", arms: "fists" }), "n1") + caBit(240, 400, 100, 100, caMark(292, 446, 1), "n1 a-mark2") + caPetals(18, 9) + caVig()
    );
  },
  rule5() {
    return (
      caRuleBg(["#b04a7c", "#1a0c18"], "url(#k-rose)") + caMan(260, 470, 0.98, caCupid(), "a-hover", "", 260, 400) + caPiece("♚", 4, 0, false) + caPiece("♛", 0, 0, false) + caPiece("♟", 1, 3, true) + caPiece("♟", 2, 3, true) +
      caLayer(caP("M640 142L780 282", "none", "#ff7fb4", 7, 'stroke-dasharray="3 15"'), "a-beam") + caSq(2, 2, caPc("♟", 2, 2, true), "a-loved") + caSq(2, 2, caPc("♟", 2, 2, false), "a-loved2") + caBoom(2, 2, "a-lboom", "url(#k-rose)", "#ffd1e6") +
      caBit(600, 100, 70, 70, caG(634, 134, 1, caP("M0 14C-18 2-22-8-18-16-14-24-4-22 0-14 4-22 14-24 18-16 22-8 18 2 0 14z", "#ff4d86", "#7a1040", 3)), "a-lfly") + caVig()
    );
  },
  award5: () => caAwardOf("Cupid", caG(592, 480, 0.6, caCupid()), "url(#k-rose)"),
  heartshot() {
    const r = caRnd(31),
      heart = "M600 400C480 330 440 270 452 212 466 150 556 144 600 208 644 144 734 150 748 212 760 270 720 330 600 400z",
      th = (d) => caP(d, "none", "#0d0613", 16) + caP(d, "none", "#5a3a4e", 8);
    let rays = "";
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; rays += `M600 290L${n1(600 + Math.cos(a) * 900)} ${n1(290 + Math.sin(a) * 900)}L${n1(600 + Math.cos(a + 0.2) * 900)} ${n1(290 + Math.sin(a + 0.2) * 900)}z`; }
    const shard = (x, y, dx, dy, rot, d, i) => caBit(x - 90, y - 90, 180, 180, `<g transform="translate(${x} ${y})">${th(d)}</g>`, "a-shard", `--dx:${dx}%;--dy:${dy}%;--r:${rot}deg;--i:${i}`);
    return (
      caLayer(`<rect width="1200" height="675" fill="#2a0f2a"/>` + caE(600, 300, 700, 440, "url(#k-rose)", 0.5) + caBrush(r, 90, -40, 0, 1150, 660, ["#8a3a6a", "#14060f", "#c25a94"], 0.14, 300)) + caLayer(caP(rays, "#ffd1e6", "", 0, 'opacity=".22"'), "a-burstin") +
      caBit(300, 20, 600, 540, caE(600, 290, 290, 260, "url(#k-sun)"), "a-burstin") + caBit(400, 110, 400, 340, `<g transform="translate(-60 -28) scale(1.1)">${caP(heart, "#5a2a4e", "#1a0614", 7)}</g>`, "a-oldheart") + caBit(400, 110, 400, 340, `<g transform="translate(-60 -28) scale(1.1)">${caP(heart, "#ff4d6a", "#5a0a24", 7)}${caP("M488 190q18-20 46-10", "none", "#ffd6dc", 11)}</g>`, "a-newheart") +
      shard(470, 240, -190, -120, -160, "M-60 60C-40-10 10 0 40-60M-10 0l-26-14", 0) + shard(560, 340, -120, 170, 140, "M-60-20C-20 30 20-20 66 30M0 4l-8 24", 1) + shard(650, 230, 60, -200, 200, "M-66 20C-20-40 20 30 60-30M8-2l10-24", 2) + shard(730, 320, 210, 60, -170, "M-50-50C0-30-10 20 50 56M0 0l24-8", 3) + shard(600, 420, 20, 210, 120, "M-70 0C-30-30 30 30 70-6M-6 0l-4 24", 4) +
      caBit(720, 80, 420, 260, `<g transform="translate(640 292) rotate(-24)">${caP("M0 0H380", "none", CO, 15) + caP("M0 0H380", "none", "url(#k-gold)", 8) + caP("M0 0H380", "none", "#f2bd3c", 7) + caP("M0 0l44-20-12 20 12 20z", "#ffe9a0", CO, 5) + caP("M330 0l22-22h40l-22 22 22 22h-40z", "#ffd1e6", CO, 4)}</g>`, "a-heartarrow") + caPetals(12, 12) + caVig()
    );
  },
  tears() {
    return (
      caLayer(caForest(), "p2") + caBit(150, 40, 900, 620, caE(600, 350, 420, 300, "url(#k-sun)", 0.8), "a-flick") + caBit(120, 200, 480, 450, caG(340, 640, 1.14, caMirX(caHorse2({ saddle: 1 }))), "a-breathe", "--i:2") +
      caBit(480, 180, 330, 480, caG(650, 664, 1.4, caValH({ mood: "joy", arms: "plead", tear: 1 })), "a-sob") + caBit(600, 360, 100, 100, caE(650, 418, 46, 46, "url(#k-rose)") + caG(650, 414, 1.1, caP("M0 15c-16-10-20-18-18-25 2-8 13-8 18 0 5-8 16-8 18 0 2 7-2 15-18 25z", "#ff4d6a", "#fff", 2)), "a-heartb") + caMan(960, 590, 0.96, caCupid({ warm: 1 }), "a-hover", "", 260, 400) + caPetals(24, 15) + caVig()
    );
  },
  // beat 1: Reficul
  contract() {
    const r = caRnd(33);
    const paper = caP("M430 170q-24 10-14 30l-20 330q180 30 408 0l-20-330q10-20-14-30z", "url(#k-paper)", "#5a4020", 5) + caP("M430 170q170 22 340 0", "none", "#b58a4c", 5) + caP("M470 236h260M466 268h230M462 300h270M460 332h200M456 364h270M454 396h180", "none", "#8a6a3c", 5, 'opacity=".7"') + caP("M640 486c6-30 16-34 16-10 0 14 4 12 10-2 4 16 10 14 14 0 4 14 10 14 14 0 0-20 6-34 10-30 2 14-6 24-6 30 8 4 12-4 16-10 2 12 8 12 14 2 6 10 14 10 20-2", "none", "#a01f30", 5) + caP("M448 460l10 16 18 2-13 13 3 18-18-9-16 9 3-18-13-13 18-2z", "#a01f30", "#5a0e18", 3);
    const fl = [[440, 540, 1.1], [510, 552, 1.4], [600, 556, 1.7], [690, 552, 1.4], [764, 538, 1.1]];
    return (
      caLayer(caUnder(), "p1") + caShadeAll("#0a0410", 0.45) + caBit(280, 60, 640, 600, caE(600, 380, 310, 290, "url(#k-hell)"), "a-flick") +
      caMan(880, 640, 0.98, caRef(), "n1 a-comeup", "", 360, 600) + `<div class="ly a-moveleft">` + caLayer(paper) + caBit(380, 420, 440, 160, caP("M392 540Q420 470 470 500 500 440 560 480 610 420 660 476 720 440 740 500 790 480 808 540 700 580 600 580T392 540z", "#241012") + caP("M396 520Q424 470 470 500 500 440 560 480 610 420 660 476 720 440 740 500 780 484 804 520", "none", "#ff8a2a", 7), "a-char") +
      fl.map(([x, y, s], i) => caBit(x - 50 * s, y - 110 * s, 100 * s, 116 * s, caFire(x, y, s), "a-flame", `animation-delay:${-i * 0.13}s`)).join("") + `</div>` + caMotes(18, "#ff8a4a", 17) + caVig()
    );
  },
  taken() {
    const hand = (x, y, s, i, rot = 0) => caBit(x - 60 * s, y - 230 * s, 120 * s, 260 * s, `<g transform="translate(${x} ${y}) scale(${s}) rotate(${rot})">${caP("M-20 20C-26-60-10-100-14-140-30-160-38-186-34-200-24-196-18-180-12-166-16-190-16-212-8-222 0-210-2-190 0-172 4-194 12-212 20-214 24-200 14-184 12-164 20-176 30-182 36-176 34-160 20-150 14-134 12-100 26-60 22 20z", "#0a0510", "#5a2a5e", 3)}</g>`, "a-shadowhand", `--i:${i}`);
    return (
      caLayer(caHall("night"), "p2") + caTorch(300, 330, true) + caTorch(900, 330, true) + caLayer(caE(600, 520, 420, 130, "url(#k-fogR)") + caE(600, 516, 210, 44, "#050208") + caE(600, 516, 160, 30, "#2a0818")) +
      caBit(480, 200, 240, 316, caG(600, 490, 0.78, caKing({ shut: 1 })), "a-sink") + caBit(560, 400, 90, 60, `<g transform="translate(604 430) rotate(-12)">${caP("M-30-18H30V18H-30z", "url(#k-paper)", "#5a4020", 3) + caP("M-22-8h40M-22 0h34M-22 8h24", "none", "#7a5a2c", 2.4)}</g>`, "a-letter") +
      hand(500, 540, 1.05, 0, -14) + hand(700, 540, 1.05, 1, 14) + hand(560, 560, 0.9, 2, -5) + hand(646, 562, 0.95, 3, 7) + hand(440, 580, 0.8, 4, -22) + hand(766, 580, 0.8, 5, 22) +
      caBit(250, 470, 700, 200, [[380, 600, 130], [560, 610, 160], [740, 606, 150], [860, 596, 110]].map(([x, y, q]) => caE(x, y, q, q * 0.44, "url(#k-fog)")).join(""), "a-fogd") + caRain().replace("rain", "rain faint") + caVig()
    );
  },
});
function caMistRow(col) {
  return [[260, 600, 420, 70, 0], [900, 560, 460, 80, 1]].map(([x, y, a, b, i]) => caBit(x - a, y - b, a * 2, b * 2, caE(x, y, a, b, col, 0.7), "a-fogd", `--i:${i}`)).join("");
}
