// Deities Chess · The bosses of chapters three to eight, behind the board
//
// Puppets of layers, like the Assassin and the Horse Smith in js/boss-stage.js (which explains how they work). Their heads
// are the ones from the storybook (js/campaign-cast.js), larger; shoulders and arms are drawn for the table. How they move: css/boss.css.

// the picture of a storybook figure from one shape on, or between two; for the heads
const bCut = (h, a, b) => { const i = h.indexOf(a), j = b ? h.indexOf(b, i) : h.length; return i < 0 ? "" : h.slice(i, j < 0 ? h.length : j); };
const bUp = (s, t, h) => `<g><g transform="translate(0 ${t}) scale(${s})">${h}</g></g>`;
// one arm (his right, the left of the picture) from the shoulder at x, y down to the table, where the hand lies at -290
const bArm = (x, y, fill, trim, w = 1) =>
  caP(`M${x} ${y - 24 * w}C${x - 70} ${y - 22 * w} -304 -112 -${320 * 1} -26L-${262} 0C-244 -40 ${x - 40} ${y + 62 * w} ${x + 22} ${y + 50 * w}z`, fill, BO, 5) + caP("M-322-40L-256-16-260 6-324-14z", trim, BO, 4);
const bHand = (x, skin) =>
  caP(`M${x - 38}-16C${x - 42}-38 ${x + 32}-42 ${x + 38}-16L${x + 36} 10H${x - 36}z`, skin, BO, 4.4) + [-27, -9, 9, 26].map((d) => `<rect x="${x + d - 9}" y="-10" width="17" height="28" rx="8" fill="${skin}" stroke="${BO}" stroke-width="3.6"/>`).join("");
const bPair = (arm, hand, left = "", right = "") => [arm + left + hand, `<g transform="scale(-1 1)">${arm}</g>` + right + `<g transform="scale(-1 1)">${hand}</g>`];
// closed eyes: a lid over each, for the blink
const bLids = (x, y, rx, ry, skin, ln = "#241012") => [-1, 1].map((d) => `<ellipse cx="${d * x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${skin}"/>` + caP(`M${d * x - rx} ${y}q${rx} ${ry} ${rx * 2} 0`, "none", ln, 4)).join("");

/* ---------- the Royal Escort: a wall of steel with a red plume ---------- */
const bHelm = caHelm(),
  bHelmEye = [caE(-13, -3, 4.4, 3.2, "#ffd27a"), caE(13, -3, 4.4, 3.2, "#ffd27a")];
Object.assign(BOSS_FIG, {
  escort: {
    back: () => caE(0, -170, 430, 230, "url(#k-coal)", 0.4) + bMir(caP("M-60-196C-190-190-270-120-300 60H0V-196z", "#0f3a42", BO, 5) + caP("M-150-160Q-220-80-230 40", "none", "#2a6a72", 4, 'opacity=".6"')),
    body: () =>
      caP("M-120-168Q0-216 120-168C150-110 154-40 150 60H-150C-154-40-150-110-120-168z", "url(#k-plate)", BO, 5.5) +
      caP("M-74-180Q0-150 74-180L92 60H-92z", "url(#k-tabard)", BO, 5) + caP("M-82 60L-66-172M82 60L66-172", "none", "#e6b22e", 4) + caG(0, -66, 2.2, caP("M-22 16l-5-34 15 12L0-24 12-6l15-12-5 34z", "url(#k-gold)", CO, 2.4)) +
      bMir(caP("M-84-196C-150-222-222-184-226-108-190-134-150-140-104-134z", "url(#k-plate)", BO, 5) + caP("M-220-116C-190-142-150-150-104-146M-200-160C-176-184-140-196-108-190", "none", "#fff", 4, 'opacity=".5"') + caP("M-212-104C-190-124-160-130-130-128L-140-92C-170-96-196-88-214-74z", "url(#k-plateS)", BO, 4.6) + `<circle cx="-112" cy="-168" r="8" fill="url(#k-gold)" stroke="${BO}" stroke-width="3.4"/>`),
    head: () => bUp(1.72, -262, bHelmEye.reduce((h, e) => h.replace(e, ""), bHelm)),
    eyes: () => bUp(1.72, -262, bHelmEye.join("") + caE(-13, -3, 11, 8, "url(#k-emb)", 0.7) + caE(13, -3, 11, 8, "url(#k-emb)", 0.7)),
    hands: () => bPair(bArm(-160, -120, "url(#k-plateS)", "url(#k-plate)"), bHand(-292, "url(#k-plate)"), caHalberd(-300, 40, 330, -4)),
    still: () => `<g transform="translate(392 -72) rotate(7) scale(1.25)">${caShield(0, 0, 1)}</g>`,
  },

  /* ---------- the Martyr: very old, very calm, with a candle for everyone ---------- */
  martyr: {
    back: () => caE(0, -250, 260, 220, "url(#k-sun)", 0.9) + `<circle cy="-268" r="112" fill="none" stroke="#e6b22e" stroke-width="10"/><circle cy="-268" r="112" fill="none" stroke="#fff3cf" stroke-width="3.4"/>` + caP([...Array(16)].map((_, i) => { const a = (i / 16) * 6.283, q = i % 2 ? 150 : 170; return `M${n1(Math.cos(a) * 126)} ${n1(-268 + Math.sin(a) * 126)}L${n1(Math.cos(a) * q)} ${n1(-268 + Math.sin(a) * q)}`; }).join(""), "none", "#ffd98a", 6),
    body: () =>
      caP("M-70-176C-140-166-190-120-204 60H204C190-120 140-166 70-176z", "url(#k-alb)", BO, 5.5) + caP("M-130-140Q-150-50-150 50M130-140Q150-50 150 50M0-90V60", "none", "#9c8a74", 4, 'opacity=".6"') +
      caP("M-74-176C-90-100-96-20-98 60H-34C-32-40-34-110-26-160zM74-176C90-100 96-20 98 60H34C32-40 34-110 26-160z", "url(#k-stole)", BO, 4.6) + caP("M-66-92v44M-84-74h36M66-92v44M48-74h36", "none", "#ffd98a", 6),
    head: () => bUp(1.62, 200, bCut(caMartyr({ arms: "x", look: 1 }), '<ellipse cy="-270" rx="34"').replace(/<ellipse cx="-?12" cy="-272"[^>]*>|<circle cx="-?1[13]" cy="-274"[^>]*>/g, "")),
    pupils: () => bUp(1.62, 200, bCut(caMartyr({ arms: "x", look: 1 }), '<ellipse cx="-12" cy="-272"', "<path")),
    lids: () => bUp(1.62, 200, bLids(12, -272, 7, 5, "#e3bb98")),
    hands: () => bPair(bArm(-130, -110, "url(#k-alb)", "url(#k-gold)"), bHand(-292, "#e3bb98"), caG(-292, -8, 1.5, `<rect x="-9" y="-62" width="18" height="62" rx="3" fill="#fff6dc" stroke="${CO}" stroke-width="2.6"/>` + caE(0, -80, 40, 40, "url(#k-glow)") + caP("M0-98c10 12 10 24 0 32-10-8-10-20 0-32z", "#ffb347", "#a8501a", 1.6) + caP("M0-86c5 7 5 13 0 18-5-5-5-11 0-18z", "#fff3cf"))),
    still: () => [[-420, 1.5], [-378, 1.1], [384, 1.2], [424, 1.6], [462, 1]].map(([x, s]) => caCandle(x, 4, s)).join(""),
  },

  /* ---------- Cupid: he smiles, and he never misses ---------- */
  cupid: {
    back: () => caE(0, -190, 380, 240, "url(#k-rose)", 0.7) + `<g transform="translate(0 232) scale(1.86)">${caWingW()}${caMirX(caWingW())}</g>`,
    body: () =>
      caP("M-62-172Q0-196 62-172C96-150 108-80 104 60H-104C-108-80-96-150-62-172z", "#fff8f2", BO, 5) + caP("M-40-120L-62 50M0-110V56M40-120L62 50", "none", "#e0bcc8", 4) + caP("M-62-172L106-30 100 6-84-146z", "url(#k-sash)", BO, 4.6) +
      `<circle cx="-54" cy="-152" r="10" fill="url(#k-gold)" stroke="${BO}" stroke-width="3.6"/>`,
    head: () => bUp(1.86, 214, caP("M-9-226h18v22q-9 8-18 0z", "#e0ae8c", CO, 2) + bCut(caCupid(), '<ellipse cy="-250" rx="29"').replace(/<ellipse cx="-?11" cy="-250"[^>]*>|<circle cx="-?\d+\.\d" cy="-252"[^>]*>/g, "")),
    pupils: () => bUp(1.86, 214, `<ellipse cx="-11" cy="-250" rx="3.6" ry="4.8" fill="#4a1a30"/><ellipse cx="11" cy="-250" rx="3.6" ry="4.8" fill="#4a1a30"/><circle cx="-9.8" cy="-252" r="1.5" fill="#fff"/><circle cx="12.2" cy="-252" r="1.5" fill="#fff"/>`),
    lids: () => bUp(1.86, 214, bLids(11, -250, 6, 6, "#f8d9bd", "#4a1a30")),
    hands: () => bPair(bArm(-84, -140, "#f2c9a8", "url(#k-gold)", 0.72), bHand(-292, "#f2c9a8"), caBow(-306, -96, 1.36, -8, false)),
  },

  /* ---------- the Jester: a different mask whenever you look away ---------- */
  mask: {
    back: () => caE(0, -180, 420, 230, "url(#k-violet)", 0.6),
    body: () =>
      caP("M0-176C-70-180-130-160-150-110-160-60-150 0-150 60H0z", "url(#k-motR)", BO, 5) + caP("M0-176C70-180 130-160 150-110 160-60 150 0 150 60H0z", "url(#k-motB)", BO, 5) + [-96, -40, 16].map((y) => caP(`M0 ${y - 26}l17 26-17 26-17-26z`, "#e6b22e", BO, 3.4)).join("") +
      caP("M-118-176L-92-108-52-152-26-92 0-146 26-92 52-152 92-108 118-176Q0-216-118-176z", "#fff6e4", BO, 4.8) + [[-92, -104], [-26, -88], [26, -88], [92, -104]].map(([x, y]) => caBell(x, y, 1.7)).join(""),
    head: () => bUp(1.78, -232, CA_FACE.none() + CA_MASK.evil()),
    // the other two masks wait, unseen, until he changes (act-mask, act-weep)
    eyes: () => bUp(1.78, -232, CA_MASK.smile()),
    pupils: () => bUp(1.78, -232, CA_MASK.sad()),
    brow: () => bUp(1.78, -232, caCap()),
    hands: () => bPair(bArm(-120, -112, "url(#k-motR)", "url(#k-gold)"), bHand(-292, "#fdf5e6")).map((h, i) => (i ? h.replace("url(#k-motR)", "url(#k-motB)") : h)),
    still: () => `<g transform="translate(-404 -36) rotate(-24)">${CA_MASK.minstrel(1.15)}</g><g transform="translate(404 -36) rotate(20)">${CA_MASK.love(1.15)}</g>`,
  },

  /* ---------- the Reflection: Valerie as she was on the night of the pact ---------- */
  mirror: {
    back: () => caE(0, -210, 380, 250, "url(#k-violet)", 0.8) + caP("M-72-276C-120-190-160-90-150 60H150C160-90 120-190 72-276z", "url(#k-hairD)", BO, 5) + caP("M-86-200Q-124-80-116 40M86-200Q124-80 116 40", "none", "#b0566a", 4, 'opacity=".4"'),
    body: () =>
      caP("M-66-168Q0-196 66-168C104-150 112-70 108 60H-108C-112-70-104-150-66-168z", "url(#k-dressD)", BO, 5) + caP("M-32-176Q0-140 32-176L24-146Q0-128-24-146z", "#e6d8ec", BO, 3.6) +
      caE(0, -70, 100, 90, "url(#k-redg)", 0.9) + caG(0, -72, 1, caP("M0 46C-52 14-64-12-58-34-50-60-14-58 0-32 14-58 50-60 58-34 64-12 52 14 0 46z", "#3a1026", "#ff5a5a", 5)) + caP("M-90-130Q-30-70-68-20T34 6 92-46 26-116M86-132Q44-84 72-40M-80 10Q0 44 78 4", "none", "#0d0613", 11) + caP("M-90-130Q-30-70-68-20T34 6 92-46 26-116M86-132Q44-84 72-40", "none", "#4a2a4e", 3.4) + caP("M-66-78l-24-8M42-2l8 24M66-88l24-14M-30-8l-12 22", "none", "#0d0613", 7),
    head: () => bUp(1.92, 238, caP("M-9-224h18v24q-9 8-18 0z", "#c9b4d0", CO, 2) + bCut(caValDark({ mood: "brave", free: 1 }), '<ellipse cy="-252" rx="31"').replace(/<ellipse cx="-?12" cy="-253"[^>]*>|<circle cx="-?1[03]\.[46]" cy="-255"[^>]*>/g, "")),
    pupils: () => bUp(1.92, 238, `<ellipse cx="-12" cy="-253" rx="4.4" ry="5.4" fill="#ff3b4e"/><ellipse cx="12" cy="-253" rx="4.4" ry="5.4" fill="#ff3b4e"/><ellipse cx="-12" cy="-253" rx="2.4" ry="3.6" fill="#1a0612"/><ellipse cx="12" cy="-253" rx="2.4" ry="3.6" fill="#1a0612"/>`),
    lids: () => bUp(1.92, 238, bLids(12, -253, 6.4, 6.6, "#d3c1da")),
    hands: () => bPair(bArm(-82, -136, "url(#k-dressD)", "url(#k-gold)", 0.8), bHand(-292, "url(#k-skinD)")),
    still: () => `<g transform="translate(388 -46) rotate(-9) scale(1.4)">${caP("M-40-30q40-8 80 0l6 62q-46 10-92 0z", "url(#k-paper)", "#5a4020", 3) + caP("M-28-16h52M-30-4h60M-30 8h44", "none", "#8a6a3c", 2.6) + caP("M-10 24c6-8 10-8 10 0 6 4 8-8 14-2 4 4 8 2 14-4", "none", "#c9263a", 3.4)}</g>`,
  },

  /* ---------- Reficul: the fallen angel, whose wings are as wide as the board ---------- */
  reficul: {
    back: () => { const R = caRef(); return caE(0, -170, 460, 260, "url(#k-hell)", 0.55) + `<g transform="translate(0 362) scale(1.34)">${R.slice(0, R.indexOf('<path d="M-32-506'))}</g>`; },
    body: () => { const R = caRef(); return `<g transform="translate(0 362) scale(1.34)">${bCut(R, '<path d="M-32-506', '<path d="M-38-402C-68-396')}${bCut(R, '<path d="M-10-436h20', "<g transform=")}</g>`; },
    head: () => { const R = caRef(); return `<g transform="translate(0 362) scale(1.34)">${R.slice(R.indexOf('<g transform="translate(0 -466)'))}</g>`; },
    eyes: () => `<g><g transform="translate(0 362) scale(1.34) translate(0 -466) rotate(-4)">${caE(-13, 2, 17, 12, "url(#k-emb)") + caE(13, 2, 17, 12, "url(#k-emb)")}</g></g>`,
    lids: () => `<g transform="translate(0 362) scale(1.34) translate(0 -466) rotate(-4)">${bLids(13, 1, 9, 6, "#d8c9da", "#2a1830")}</g>`,
    hands: () => bPair(bArm(-54, -138, "url(#k-robeA)", "url(#k-gold)", 0.8), caP("M-322-16Q-292-34-262-14L-262 6H-322z", "url(#k-skinR)", BO, 4) + [-314, -299, -284, -270].map((x, i) => caP(`M${x - 7}-6C${x - 9} 14 ${x - 6} 28 ${x - 2} ${36 - Math.abs(i - 1.5) * 5} ${x + 5} 24 ${x + 8} 10 ${x + 7}-6z`, "url(#k-skinR)", BO, 3.4)).join("")),
    still: () => `<g transform="translate(396 -34)">${caCrownR(0, 0, 1.15, 6)}</g>` + caFeather(-402, -20, 70, 74, 12),
  },
});

/* ---------- where they are fought ---------- */
const bFireAt = (x, y, s) => caBit(x - 90 * s, y - 130 * s, 180 * s, 180 * s, caE(x, y - 40 * s, 88 * s, 88 * s, "url(#k-glow)"), "ar-glow") + caBit(x - 40 * s, y - 100 * s, 80 * s, 104 * s, caFire(x, y, s).replace(/<ellipse[^>]*>/, ""), "ar-flame", `animation-delay:${-(x % 7) * 0.13}s`);
const bDrift = (n, cls, f) => { const r = caRnd(41); return [...Array(n)].map((_, i) => { const x = r(30, 1170), y = r(80, 640), s = r(0.7, 1.4); return caBit(x - 12 * s, y - 12 * s, 24 * s, 24 * s, f(x, y, s, i), cls, `--i:${i}`); }).join(""); };
const bPetal = (x, y, s, i) => caP(`M${n1(x - 9 * s)} ${n1(y)}q${n1(9 * s)}-${n1(9 * s)} ${n1(18 * s)} 0-${n1(9 * s)} ${n1(8 * s)}-${n1(18 * s)} 0z`, i % 3 ? "#ffd1e6" : "#ff8fbe", "#b04a7c", 1);
Object.assign(BOSS_ARENA, { escort: () => caPlaca(), martyr: () => caTemple(), cupid: () => caForest(), mask: () => caMaskHall(), mirror: () => caTemple({ mirror: 1 }), reficul: () => caUnder({ throne: 1 }), heaven: () => caHeaven() });
Object.assign(BOSS_ALIVE, {
  escort: () => bFireAt(424, 172, 1) + bFireAt(912, 236, 1.1) + bFireAt(196, 268, 0.8) + bPuffs(424, 90, 5, "ar-smoke", 50) + bPuffs(912, 150, 5, "ar-smoke", 56),
  martyr: () => caBit(300, 180, 600, 380, caE(600, 370, 290, 180, "url(#k-glow)", 0.8), "ar-glow") + bDrift(16, "ar-snow", (x, y, s) => caE(x, y, 5 * s, 5 * s, "#fff")),
  cupid: () => [[256, 320], [470, 322], [740, 322], [900, 312]].map(([x, y], i) => caBit(x - 70, y - 70, 140, 140, caE(x, y, 66, 66, "url(#k-glow)"), "ar-glow", `animation-delay:${-i * 0.6}s`)).join("") + bDrift(18, "ar-petal", bPetal),
  mask: () => bTorch(300, 370) + bTorch(900, 370) + [["sad", 60, 330, 1.5, 0], ["evil", 1120, 340, 1.6, 1], ["smile", 1010, 260, 1.1, 2], ["love", 180, 250, 1, 3]].map(([k, x, y, s, i]) => caBit(x - 60 * s, y - 60 * s, 120 * s, 120 * s, CA_MASK[k](s).replace("translate(0 0)", `translate(${x} ${y})`), "ar-mask", `--i:${i}`)).join(""),
  heaven: () => caBit(300, 0, 600, 520, caE(600, 260, 290, 250, "url(#k-sun)", 0.7), "ar-glow") + bDrift(14, "ar-snow", (x, y, s) => caE(x, y, 4 * s, 4 * s, "#fff6d6")),
  mirror: () => caBit(380, 80, 440, 440, caE(600, 300, 215, 215, "url(#k-violet)"), "ar-glow") + bDrift(12, "ar-snow", (x, y, s) => caE(x, y, 4 * s, 4 * s, "#d9c2ff")) + [0, 1].map((i) => caBit(-100 + i * 500, 500, 800, 180, caE(300 + i * 500, 590, 400, 86, "url(#k-puff)", 0.5), "ar-mist", `--i:${i}`)).join(""),
  reficul: () => [[160, 500, 1], [1040, 500, 1], [230, 560, 0.9], [972, 560, 0.9], [60, 610, 1.4], [1150, 610, 1.4]].map(([x, y, s]) => bFireAt(x, y, s)).join("") + bDrift(18, "ar-ember", (x, y, s) => caE(x, y, 4 * s, 4 * s, "#ff8a4a")),
});
Object.assign(BOSS_ACTS, {
  escort: { stamp: 1800, salute: 2400, close: 2700, look: 2600, drum: 1700 },
  martyr: { bless: 2800, bow: 2800, look: 2600, halo: 2600 },
  cupid: { flap: 2000, wink: 1700, lift: 2600, tilt: 2400, salute: 2200 },
  mask: { mask: 3000, weep: 3000, duck: 2400, wiggle: 1900, tilt: 2400, drum: 1700 },
  mirror: { tilt: 2600, fade: 2400, close: 2700, drum: 1700, look: 2600 },
  reficul: { flap: 2400, bow: 2800, close: 2700, wings: 3000, look: 2600 },
});
