// Deities Chess · The pictures of chapters six, seven and eight
//
// The helpers (caMan, caPiece, caRuleBg, caAwardOf ...) are in js/campaign-scenes-3.js.

const caGlowBit = (x, y, q, g = "url(#k-glow)", cls = "a-flick") => caBit(x - q, y - q, q * 2, q * 2, caE(x, y, q, q, g), cls);
// one mask by itself, whole or broken in two
const caMaskAt = (k, x, y, s, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">${CA_MASK[k](s)}</g>`;
const caShard = (k, x, y, s, rot = 0) => caMaskAt(k, x, y, s, rot) + `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${caP("M-4-46L6-22-8-4 8 14-2 38", "none", "#1a0818", 9)}</g>`;
const caPaperBurnt = (x, y, s, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${caP("M-34-26l8 6 10-8 12 7 10-6 12 8 14-5 2 50-66 2z", "url(#k-paper)", "#2a1410", 4)}${caP("M-34-26l8 6 10-8 12 7 10-6 12 8 14-5", "none", "#1a0a08", 7)}${caP("M-20 14c6-10 10-10 10 0 6 6 8-8 14-2 4 6 10 2 16-4", "none", "#a01f30", 3.4)}</g>`;
const caCrow = (x, y, s) => caG(x, y, s, caP("M-22-4C-20-22-4-28 8-24 10-36 28-36 30-24L42-20 30-16C28 0 8 6-8 4L-30 12z", "#1d1a2a", "#0a0810", 3) + `<circle cx="22" cy="-26" r="2.4" fill="#fff"/>` + caP("M0 4v10M8 3v10", "none", "#c98a2a", 3));
// a tower of the castle that falls, for the end of the underworld
const caRock = (x, y, s) => caG(x, y, s, caP("M-40-20l24-26 38 4 22 30-14 34-44 6-30-20z", "#3a2434", "#08040a", 5) + caP("M-16-46l8 28 30 10", "none", "#6a4a5c", 4));
// Reficul on his throne in the distance
const caRefFar = (x, y, s) => caMan(x, y, s, caRef(), "a-breathe", "--i:2", 330, 580);

Object.assign(CA_SCENES, {
  /* ================= chapter six ================= */
  roadside() {
    const r = caRnd(37);
    let h = `<rect width="1200" height="675" fill="#8fc7ee"/>` + caE(980, 110, 330, 280, "url(#k-sun)") + caE(980, 110, 46, 46, "#fff6d6") + caBrush(r, 60, -40, 0, 1150, 300, ["#fff", "#6aa8dc", "#ffe9c0"], 0.16, 320);
    h += caP("M0 400L140 330 300 380 470 318 660 384 840 322 1010 372 1200 326V500H0z", "#7ea6b8") + caP("M0 440Q300 360 640 400T1200 380V560H0z", "url(#k-hill1)", "#3f6a34", 3) + caP("M0 500Q340 440 700 470T1200 452V675H0z", "url(#k-hill2)", "#3f5a2c", 3) + caBrush(r, 60, 0, 480, 1150, 650, ["#d8ea9a", "#4a7a34"], 0.35, 130);
    h += caP("M560 470C540 520 420 560 360 675H900C880 590 720 540 660 462z", "#e2c58e", "#8a6a3c", 3) + caBrush(r, 24, 430, 540, 820, 660, ["#f6e2b4", "#a5855a"], 0.4, 90);
    for (let i = 0; i < 46; i++) { const x = r(0, 1200), y = r(500, 665); if (Math.abs(x - 620) < 230) continue; h += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r(3, 6))}" fill="${["#ff6f91", "#fff", "#f2c14e", "#8f6ae0"][i % 4]}"/>`; }
    h += caG(150, 470, 1.5, caTree(0, 0, 1)) + caP("M1010 610V400", "none", CO, 17) + caP("M1010 610V400", "none", "#8a5a34", 11) + caP("M960 420h110l20 20-20 20H960z", "#a8743c", CO, 4) + caP("M1060 476h-110l-20 18 20 18h110z", "#c08a4c", CO, 4);
    const ball = (x, y, i) => caBit(x - 17, y - 17, 34, 34, `<circle cx="${x}" cy="${y}" r="13" fill="url(#k-gold)" stroke="${CO}" stroke-width="3"/><circle cx="${x - 4}" cy="${y - 5}" r="3.4" fill="#fff6d6"/>`, "a-juggle", `--i:${i}`);
    return (
      caLayer(h, "p2") + caBit(40, 40, 330, 130, caCloud(200, 110, 1.4, "#fff", 0.95), "a-drift", "--i:0") + caBit(500, 20, 280, 110, caCloud(630, 80, 1, "#fff", 0.9), "a-drift", "--i:2") +
      caLayer(caCrow(972, 402, 1) + caCrow(1040, 418, 0.9)) + caBit(1050, 336, 80, 60, caCrow(1080, 380, 1), "a-hop") +
      caBit(60, 230, 440, 430, caG(300, 640, 1.06, caMirX(caHorse2({ saddle: 1 }))), "a-breathe", "--i:2") + caMan(470, 654, 1.12, caValH({ mood: "joy" }), "a-laugh") +
      caMan(790, 646, 1.24, caJester({ arms: "juggle" }), "a-bob") + [0, 1, 2, 3, 4].map((i) => ball(676, 452, i)).join("") + caVig()
    );
  },
  // beat 1: he looks away
  campfire() {
    const r = caRnd(83);
    let h = `<rect width="1200" height="675" fill="url(#k-night)"/>` + caBrush(r, 90, -60, 0, 1150, 380, ["#4a5890", "#0a1028", "#5a4a86"], 0.14, 360) + caStars(r, 170, 380) + caE(960, 110, 140, 140, "url(#k-moon)") + caE(960, 110, 36, 36, "#eef2ff");
    h += caP("M0 420L160 360 330 400 520 340 700 396 900 336 1200 390V520H0z", "#1c2444");
    for (const [x, y, s] of [[60, 520, 2.6], [170, 500, 2], [1040, 500, 2.1], [1150, 524, 2.8], [280, 484, 1.5], [930, 480, 1.5]]) h += caPine(x, y, s, "#101a30");
    h += caP("M0 500Q400 466 800 484T1200 476V675H0z", "#241c26", "#0c0a14", 3) + caBrush(r, 50, 0, 500, 1150, 660, ["#5a4038", "#100c14"], 0.3, 160) + caE(600, 590, 430, 90, "url(#k-coal)", 0.7);
    const log = (x, w) => caP(`M${x} 566h${w}a16 22 0 0 1 0 44h-${w}a16 22 0 0 1 0-44z`, "#5a3a26", CO, 4) + caE(x + w, 588, 13, 20, "#c49a6a") + caE(x + w, 588, 6, 10, "#8a5a34");
    return (
      caLayer(h, "p2") + caBit(120, 230, 380, 380, caG(290, 560, 0.86, caMirX(caHorse2({ saddle: 1 }))), "a-breathe", "--i:2") + caLayer(log(410, 220)) +
      `<div class="ly x1">` + caMan(470, 640, 1.06, caValH({ mood: "calm" }), "a-breathe") + caMan(590, 628, 1.14, caJester({ arms: "sit" }), "a-breathe", "--i:1") + `</div>` +
      `<div class="ly n1">` + caMan(596, 628, 1.14, caJester({ arms: "sit", face: "sad", tilt: 16 }), "a-breathe", "--i:1") + caBit(370, 270, 270, 390, `<g transform="rotate(9 480 640)">${caG(484, 640, 1.06, caValH({ mood: "love" }))}</g>`, "a-breathe") + `</div>` +
      caGlowBit(810, 550, 170) + caLayer(caP("M750 616l120-26M750 590l120 26", "none", CO, 19) + caP("M750 616l120-26M750 590l120 26", "none", "#6a4630", 12)) + [[776, 598, 0.9, 0], [846, 598, 0.9, 1], [810, 602, 1.5, 2]].map(([x, y, s, i]) => caBit(x - 46 * s, y - 106 * s, 92 * s, 108 * s, caFire(x, y, s), "a-flame", `animation-delay:${-i * 0.17}s`)).join("") + caMotes(16, "#ffb347", 5) + caVig()
    );
  },
  homecoming() {
    const r = caRnd(29);
    let h = `<rect width="1200" height="675" fill="url(#k-dusk)"/>` + `<rect width="1200" height="675" fill="#1a1238" opacity=".55"/>` + caBrush(r, 90, -60, 0, 1150, 420, ["#c25a6a", "#1a1238", "#5a3a72"], 0.18, 360) + caE(700, 440, 560, 200, "url(#k-coal)", 0.8);
    h += caP("M0 470L170 410 330 440 520 400 900 396 1060 430 1200 400V560H0z", "#2a2040");
    // the castle on its hill, dark: the lit windows are painted over
    h += caP("M360 560C450 500 520 456 600 448H880C960 456 1060 510 1200 540V675H300z", "#1f1a30", "#0e0c1a", 4) + `<g transform="translate(740 462) scale(1.5)">${caCastle(true).replace(/#ffd98a|#ffcf6a|#ffe08a|#ffc65a|#ffb347|#ffd27a/gi, "#0c0a18").replace(/url\(#k-glow\)/g, "none")}</g>`;
    h += caP("M0 580Q300 530 620 556T1200 540V675H0z", "#191426", "#0a0812", 3) + caP("M720 462C700 500 640 520 580 556S420 620 380 675H620C640 620 740 580 770 540S770 490 764 462z", "#4a3c50", "#120e1c", 3);
    return caLayer(h, "p2") + caMistRow("url(#k-violet)") + caBit(130, 190, 480, 470, caG(330, 640, 1.06, caMirX(caHorse2({ saddle: 1 }))), "a-breathe", "--i:2") + caMan(520, 662, 1.1, caValH({ mood: "fear" }), "a-breathe") + caLayer(caGrass(r, 100, 0, 1200, () => 674, "#0a0812", 30), "p5") + caVig();
  },
  // beat 1: he claps
  empty() {
    return (
      caLayer(caHall("night"), "p2") + caGlowBit(600, 400, 90, "url(#k-redg)") + caLayer(caPaperBurnt(600, 420, 0.9, -8)) +
      caBit(330, 270, 250, 390, caG(450, 660, 0.6, caValBack()), "x1 a-breathe") +
      caMan(420, 654, 1.14, caValH({ mood: "sad", arms: "fists" }), "n1") + caLayer(caPaperBurnt(478, 520, 0.7, 14), "n1") +
      caBit(720, 190, 380, 480, caE(910, 470, 170, 250, "url(#k-fogR)", 0.8), "n1") + `<div class="ly n1">` + caMan(910, 646, 1.24, caJester({ arms: "clap" }), "a-clap") + `</div>` + caMotes(6, "#8a8ad0", 3) + caVig()
    );
  },
  // beat 1: the mask with the grin
  masks() {
    return (
      caLayer(caMaskHall(), "p2") + caMan(260, 656, 1.1, caValH({ mood: "sad" }), "x1 a-breathe") + caMan(260, 656, 1.1, caValH({ mood: "sad", tear: 1, arms: "plead" }), "n1") +
      `<div class="ly x1">` + caMan(800, 652, 1.36, caJester({ arms: "hold", face: "none" }), "a-breathe") + caBit(570, 300, 130, 130, caMaskAt("minstrel", 618, 360, 1.3, -10), "a-hover") + caBit(920, 300, 130, 130, caMaskAt("smile", 982, 360, 1.3, 12), "a-hover", "animation-delay:-1.3s") + `</div>` +
      `<div class="ly n1">` + caGlowBit(800, 330, 230, "url(#k-redg)") + caMan(800, 652, 1.4, caJester({ arms: "juggle", face: "evil" }), "a-cackle") + `</div>` + caLayer(caShard("minstrel", 540, 560, 1, 70) + caShard("love", 1030, 566, 1.1, -60), "n1") + caVig()
    );
  },
  rule6() {
    const mask = (c, y, cls) => caSq(c, y, caG(RB.x + (c + 0.5) * RB.q, RB.y + (y + 0.56) * RB.q, 0.86, CA_MASK.evil() + caCap()), cls);
    return (
      caRuleBg(["#6a2fb0", "#1a0c18"], "url(#k-violet)") + caRuleFig(caJester({ arms: "juggle", face: "evil" }), 1.2) + caPiece("♚", 4, 0, false) + caPiece("♟", 0, 1, false) + caPiece("♟", 3, 1, false) + caPiece("♟", 1, 2, false, "a-armed") +
      caPiece("♞", 2, 3, true) + caPiece("♝", 3, 3, true) + caPiece("♜", 1, 3, true, "a-rtake") + mask(1, 2, "a-mask1") + mask(3, 1, "a-mask2") + caBoom(1, 2, "a-mboom", "url(#k-violet)", "#d9c2ff") + caLayer(caP("M690 260Q780 130 880 160", "none", "#c9a2ff", 6, 'stroke-dasharray="4 14"'), "a-mask2") + caVig()
    );
  },
  award6: () => caAwardOf("The Jester", caG(600, 486, 1.02, caJester({ arms: "juggle" })), "url(#k-violet)"),
  noface() {
    return (
      caLayer(caMaskHall(), "p2") + caGlowBit(800, 380, 260, "url(#k-violet)") + caMan(270, 656, 1.14, caValH({ mood: "sad", tear: 1 }), "a-breathe") +
      `<div class="ly x1">` + caMan(800, 654, 1.46, caJester({ arms: "down", face: "none" }), "a-breathe") + `</div>` + `<div class="ly n1">` + caMan(800, 654, 1.46, caJester({ arms: "reach", face: "none", tilt: 12 }), "a-sob", "", 150) + caBit(560, 520, 480, 150, caE(800, 610, 230, 60, "url(#k-fogR)") + [[660, 610, 100], [790, 624, 130], [920, 610, 110]].map(([x, y, q]) => caE(x, y, q, q * 0.4, "url(#k-fog)")).join(""), "a-fogd") + `</div>` +
      caLayer(caShard("evil", 540, 560, 1.4, -76)) + caVig()
    );
  },
  vow() {
    return (
      caLayer(caHall("night"), "p2") + caBit(0, 0, 1200, 675, caP("M410 150L330 675H640L490 150z", "#b9cdf6", "", 0, 'opacity=".16"'), "a-beam") + caLayer(caShard("smile", 830, 556, 1.2, 80)) +
      caMan(560, 612, 1.16, caValH({ mood: "brave", arms: "fists", tear: 1 }), "a-breathe") + caLayer(caPaperBurnt(560, 464, 0.62, -8)) + caGlowBit(560, 464, 60, "url(#k-redg)") + caBit(662, 574, 40, 40, caBell(682, 594, 2), "a-rollbell") + caVig()
    );
  },

  /* ================= chapter seven ================= */
  // beat 1: they talk
  summit7() {
    return (
      caLayer(caTemple(), "p2") + caBit(330, 210, 540, 330, caE(600, 380, 260, 160, "url(#k-glow)", 0.8), "a-flick") + caSnowfall(14, 8) + caMan(930, 652, 1.2, caMartyr({ look: 1 }), "a-breathe", "", 130, 400) +
      caBit(130, 120, 620, 500, caG(430, 600, 1, caMirX(caRider())), "x1 a-fromleft") + caBit(60, 230, 440, 430, caG(240, 640, 1.04, caMirX(caHorse2({ saddle: 1 }))), "n1") + caMan(500, 660, 1.14, caValH({ mood: "sad" }), "n1") + caVig()
    );
  },
  // beat 0: the night of the pact in the glass, 1: she steps out, 2: face to face
  mirror() {
    const glass = `<g clip-path="url(#k-mir)">` + caG(600, 430, 0.56, `<g transform="translate(-600 -590)">${caHall("night")}</g>`) + `<rect x="500" y="120" width="200" height="330" fill="#1a0a2a" opacity=".45"/>` + caG(628, 452, 0.78, caValDark()) + caG(556, 442, 0.5, `<g transform="rotate(0)">${caPaperBurnt(0, -60, 1.5, -8)}</g>`) + caE(556, 412, 50, 50, "url(#k-redg)") + `</g>`;
    return (
      `<svg width="0" height="0" style="position:absolute"><defs><clipPath id="k-mir"><path d="M510 438V234C510 168 554 130 600 130S690 168 690 234V438z"/></clipPath></defs></svg>` +
      caLayer(caTemple({ mirror: 1 }), "p2") + caGlowBit(600, 300, 230, "url(#k-violet)") + caLayer(glass, "x1") +
      caBit(210, 260, 250, 400, caG(330, 660, 0.6, caValBack()), "x1 a-breathe") + caMan(270, 660, 1.14, caValH({ mood: "sad" }), "n1") +
      `<div class="ly n1 x2">` + caMan(610, 620, 1.2, caValDark(), "a-stepout") + `</div>` + `<div class="ly n2">` + caGlowBit(800, 470, 220, "url(#k-violet)") + `</div>` + caMan(800, 660, 1.28, caValDark({ mood: "still" }), "n2") + caMistRow("url(#k-violet)") + caVig()
    );
  },
  rule7() {
    const six = ["♛", "♜", "♚", "♝", "♞"];
    let h = caRuleBg(["#5a2a6a", "#14102a"], "url(#k-violet)") + caBit(20, 10, 260, 640, caG(140, 470, 1.04, caValH({ mood: "brave" })), "a-breathe") + caBit(270, 10, 260, 640, caG(384, 470, 1.04, caValDark()), "a-breathe", "--i:1") + caLayer(caP("M262 40V470", "none", "#c9a2ff", 5, 'stroke-dasharray="2 14"'), "a-beam");
    six.forEach((g, c) => (h += caPiece(g, c, 0, false, "a-pair") + caPiece(g, c, 3, true, "a-pair")));
    return h + [1, 3].map((c, i) => caBoom(c, 0, "a-twin", "url(#k-violet)", "#d9c2ff") + caBoom(c, 3, "a-twin", "url(#k-glow)")).join("") + caLayer(caP("M690 370V160M890 370V160", "none", "#c9a2ff", 6, 'stroke-dasharray="4 14"'), "a-beam") + caVig();
  },
  // beat 1: she holds herself
  forgive() {
    return (
      caLayer(caTemple({ mirror: 1 }), "p2") + `<div class="ly x1">` + caBit(560, 330, 330, 330, caG(700, 640, 1.16, caMirX(caDark(caValKneel()))), "a-sob") + caMan(420, 656, 1.14, caValH({ mood: "sad" }), "a-breathe") + `</div>` +
      `<div class="ly n1">` + caGlowBit(600, 430, 330, "url(#k-sun)") + caMan(650, 656, 1.18, caValDark({ free: 1, mood: "sad" }), "a-fadeaway") + caBit(400, 250, 340, 420, `<g transform="rotate(6 560 650)">${caG(560, 656, 1.18, caValH({ mood: "love", arms: "plead", tear: 1 }))}</g>`, "a-breathe") + [[520, 600, 20], [690, 620, -40], [740, 590, 70], [470, 630, -10], [610, 640, 130]].map(([x, y, a], i) => caBit(x - 30, y - 30, 60, 60, `<g transform="translate(${x} ${y}) rotate(${a})">${caP("M-24 0q12-14 24 0t24 0M-8-6l-4-12M10 2l6-12", "none", "#14060f", 7) + caP("M-24 0q12-14 24 0t24 0", "none", "#6a3a5a", 3)}</g>`, "a-thornfall", `--i:${i}`)).join("") + `</div>` + caMotes(16, "#ffe9a0", 6) + caVig()
    );
  },
  // beat 1: the horseshoe on the bridle
  gate7() {
    return (
      caLayer(caTemple({ mirror: 2 }), "p2") + caGlowBit(600, 340, 210, "url(#k-hell)") + caMan(960, 650, 1.14, caMartyr({ arms: "candle", look: 1 }), "a-breathe", "", 130, 400) +
      `<div class="ly x1">` + caMan(580, 660, 1.14, caValH({ mood: "brave" }), "a-breathe") + `</div>` +
      caBit(60, 230, 440, 430, caG(240, 640, 1.04, caMirX(caHorse2({ saddle: 1 }))), "a-breathe", "--i:2") + `<div class="ly n1">` + caMan(540, 660, 1.14, caValH({ mood: "love", arms: "plead" }).replace(caAmulet(), ""), "a-breathe") + caGlowBit(420, 420, 90, "url(#k-coal)") + caBit(380, 390, 80, 80, caG(420, 428, 0.52, caHorseshoe()), "a-flick") + `</div>` + caMotes(12, "#ff8a4a", 12) + caVig()
    );
  },
  descent() {
    const r = caRnd(97);
    let h = `<rect width="1200" height="675" fill="#0a0510"/>` + caE(600, 640, 760, 420, "url(#k-hell)") + caBrush(r, 90, -40, 60, 1150, 660, ["#5a1a34", "#05030a", "#8a2a2a"], 0.16, 260);
    h += caP("M-20-20H560L520 60 460 160 420 300 330 460 190 675H-20z", "url(#k-rockU)", "#050208", 6) + caP("M1220-20H640L680 60 740 160 780 300 870 460 1010 675H1220z", "url(#k-rockU)", "#050208", 6) + caP("M560-20h80l-12 60h-56z", "#8fb4ff") + caE(600, 10, 150, 110, "url(#k-moon)");
    for (let i = 0; i < 15; i++) { const k = i / 14, y = 50 + Math.pow(k, 1.7) * 600, w = 34 + Math.pow(k, 1.5) * 330, t = 5 + k * 34; h += `<rect x="${n1(600 - w)}" y="${n1(y)}" width="${n1(w * 2)}" height="${n1(t)}" fill="${i % 2 ? "#3a2030" : "#46283a"}" stroke="#0a0510" stroke-width="3"/>` + caP(`M${n1(600 - w)} ${n1(y)}h${n1(w * 2)}`, "none", "#ff7a3a", 1.4 + k * 2, `opacity="${n1(0.25 + k * 0.5)}"`); }
    const fires = [[330, 500, 0.8], [872, 500, 0.8], [420, 330, 0.5], [780, 330, 0.5]];
    return caLayer(h, "p2") + fires.map(([x, y, s], i) => caBit(x - 60 * s, y - 110 * s, 120 * s, 120 * s, caFire(x, y, s), "a-flame", `animation-delay:${-i * 0.2}s`)).join("") + caMan(600, 560, 0.8, caValH({ mood: "brave" }).replace(caAmulet(), ""), "a-godown") + caGlowBit(600, 640, 330, "url(#k-hell)") + caMotes(20, "#ff8a4a", 3) + caVig();
  },

  /* ================= chapter eight ================= */
  drowned() {
    const soul = (x, y, s, i) => caBit(x - 26 * s, y - 44 * s, 52 * s, 60 * s, caG(x, y, s, caE(0, -12, 26, 30, "url(#k-cold)", 0.8) + caP("M-10 8C-14-8-10-26 0-28 10-26 14-8 10 8z", "#cfe0ff", "", 0, 'opacity=".85"') + `<circle cx="-3.6" cy="-16" r="1.8" fill="#141a38"/><circle cx="3.6" cy="-16" r="1.8" fill="#141a38"/>`), "a-hover", `animation-delay:${-i * 0.6}s`);
    return (
      caLayer(caUnder(), "p2") + caLayer(caP("M0 560Q300 540 600 556T1200 550V675H0z", "#0a0408") + caP("M380 675C420 610 500 590 560 560S640 520 640 496H700C710 530 660 570 640 610S640 660 660 675z", "#3a2434", "#08040a", 4)) +
      [[476, 196, 0.9], [560, 130, 0.8], [668, 150, 0.9], [738, 206, 0.9], [196, 150, 0.9], [1026, 160, 1], [270, 250, 0.8], [940, 260, 0.8]].map(([x, y, s], i) => soul(x, y, s, i)).join("") +
      caMan(530, 664, 1.08, caValH({ mood: "sad" }).replace(caAmulet(), ""), "a-breathe") + caMotes(20, "#ff8a4a", 13) + caMistRow("url(#k-violet)") + caVig()
    );
  },
  // beat 1: Reficul
  throne8() {
    return (
      caLayer(caUnder({ throne: 1 }), "p2") + caGlowBit(600, 330, 290, "url(#k-hell)") + `<div class="ly n1">` + caMan(620, 620, 0.84, caRef(), "a-loomup", "", 340, 580) + `</div>` +
      caMan(900, 636, 1.16, caKingChain(), "a-breathe", "", 180, 290) + caMan(270, 660, 1.14, caValH({ mood: "sad", arms: "plead", tear: 1 }).replace(caAmulet(), ""), "x1 a-breathe") + caMan(270, 660, 1.14, caValH({ mood: "brave", arms: "fists" }).replace(caAmulet(), ""), "n1") + caMotes(18, "#ff8a4a", 23) + caVig()
    );
  },
  soul() {
    const q = 150;
    let b = `<rect width="1200" height="675" fill="#0c0510"/>` + caE(600, 120, 760, 420, "url(#k-hell)", 0.8) + caP("M160 330H1040L1290 675H-90z", "#5a1622", "#0a0408", 6);
    const X = (c, y) => 600 + c * (118 + ((y - 344) / 331) * 56), Y = [344, 398, 470, 562, 675];
    for (let i = 0; i < 4; i++) for (let c = -3.5; c < 3.5; c++) b += `<path d="M${n1(X(c, Y[i]))} ${Y[i]}L${n1(X(c + 1, Y[i]))} ${Y[i]}L${n1(X(c + 1, Y[i + 1]))} ${Y[i + 1]}L${n1(X(c, Y[i + 1]))} ${Y[i + 1]}z" fill="${(i + c + 3.5) % 2 ? "#9b6450" : "#efe5d7"}"/>`;
    b += `<path d="M-90 675L160 330H1040L1290 675z" fill="#12040c" opacity=".35"/>`;
    const king = caG(600, 566, 2.1, caE(0, 4, 40, 9, "url(#k-shade)") + caP("M-34 4q-2-14 8-18 10-18 4-54h44q-6 36 4 54 10 4 8 18z", "#fff6e0", "#7a4a0c", 4) + caP("M-28-68h56v-10h-56zM-24-78C-46-104-28-124 0-108 28-124 46-104 24-78z", "#fff6e0", "#7a4a0c", 4) + caP("M0-110v-26M-9-126H9", "none", "#7a4a0c", 9) + caP("M0-110v-26M-9-126H9", "none", "#fff6e0", 4) + caP("M-14-58h28M-18-6h36", "none", "#e6b22e", 4));
    const hand = caP("M1240-60L900 40C840 60 800 96 760 140L684 206C670 220 676 240 694 240L742 224 700 262C676 288 640 282 624 262 612 262 606 276 614 292 640 330 700 330 736 300L800 262C860 290 940 250 990 200L1240 130z", "#c9c2d4", "#2a1a34", 7) + caP("M742 224L800 190M736 300C720 300 706 292 700 262", "none", "#6a5a7c", 5) + caP("M1000 10L960 220 1050 240 1240 180V-60z", "#4a3a5e", "#1a0f24", 6);
    return caLayer(b) + caGlowBit(600, 420, 250, "url(#k-sun)") + caBit(420, 180, 360, 420, king, "a-setdown") + caBit(560, -70, 660, 420, hand, "a-handback") + caMotes(20, "#ffe9a0", 7) + caVig();
  },
  // beat 0: her friends, 1: the Jester bows to Reficul, 2: he crosses over
  allies() {
    const F = [["caAss", 90, 610, 0.8, "url(#k-violet)"], ["smith", 212, 606, 0.86], ["esc", 600, 606, 0.86], ["mar", 712, 604, 0.82], ["cup", 300, 440, 0.62]];
    const fig = { smith: () => caSmithF(), esc: () => caEscort(), mar: () => caMartyr(), cup: () => caCupid(), caAss: () => caAss() };
    return (
      caLayer(caUnder({ throne: 1 }), "p2") + caGlowBit(600, 330, 290, "url(#k-hell)") + caRefFar(960, 560, 0.76) +
      [4, 0, 1, 2, 3].map((k, i) => { const [n, x, y, s] = F[k]; return caMan(x, y, s, fig[n](), "a-joinin", `--i:${i}`, n === "cup" ? 250 : 170, 420); }).join("") +
      caMan(360, 664, 1.14, caValH({ mood: "brave", arms: "fists" }).replace(caAmulet(), ""), "a-breathe") +
      `<div class="ly n1 x2">` + caMan(850, 656, 1.02, caMirX(caJester({ arms: "bow", face: "none" })), "a-bowing") + `</div>` + `<div class="ly n2">` + caMan(494, 664, 1.1, caJester({ arms: "down", face: "none" }), "a-crossover") + `</div>` + caMotes(18, "#ff8a4a", 33) + caVig()
    );
  },
  rule8() {
    const N = [["♜", "Assassin"], ["♞", "Smith"], ["♚", "Escort"], ["♝", "Martyr"], ["♛", "Cupid"], ["♟", "Jester"]];
    let h = `<rect width="1200" height="675" fill="url(#k-deep)"/>` + caBrush(caRnd(4), 90, -40, 0, 1150, 660, ["#8a2a2a", "#05030a", "#5a1a34"], 0.16, 300) + caE(600, 130, 500, 300, "url(#k-hell)", 0.6);
    const chip = (x, y, g, n, w, i) => caBit(x - 82, y - 60, 164, 136, `<rect x="${x - 72}" y="${y - 52}" width="144" height="118" rx="12" fill="${w ? "#efe5d7" : "#3a1428"}" stroke="${w ? "#e6b22e" : "#ff5a2a"}" stroke-width="4"/><text x="${x}" y="${y + 20}" text-anchor="middle" font-size="66" fill="${w ? "#fffaf2" : "#1d0f0d"}" stroke="${w ? "#2a1512" : "#f3e2d2"}" stroke-width="2.4" style="font-family:'Segoe UI Symbol','Apple Symbols','DejaVu Sans',sans-serif">${g}\uFE0E</text><text x="${x}" y="${y + 54}" text-anchor="middle" font-size="22" font-weight="700" fill="${w ? "#5a1622" : "#ffd98a"}" style="font-family:Georgia,serif">${n}</text>`, "a-pair", `--i:${i}`);
    return caLayer(h) + caMan(600, 610, 0.96, caRef(), "a-breathe", "", 340, 600) + N.map(([g, n], i) => chip(120 + i * 192, 268, g, n, false, i)).join("") + N.map(([g, n], i) => chip(120 + i * 192, 402, g, n, true, i + 3)).join("") + caVig();
  },
  crownbreak() {
    const piece = (d, x, y, i) => caBit(x - 70, y - 70, 140, 140, `<g transform="translate(${x} ${y})">${caP(d, "#2a1a2c", "#0b0610", 5)}${caP(d, "none", "#ff8a2a", 1.6)}</g>`, "a-shard", `--dx:${[-130, 120, -60, 80, 10][i]}%;--dy:${[-60, -80, 150, 130, -170][i]}%;--r:${[-90, 80, 140, -120, 60][i]}deg`);
    return (
      caLayer(caUnder({ throne: 1 }), "p2") + caRefFar(860, 590, 0.86) + caGlowBit(520, 210, 210, "url(#k-sun)") + caBit(420, 110, 200, 200, caCrownR(520, 220, 1.7), "a-oldheart") +
      piece("M-40 40L-60-30-20-6-26-50 0-14 6 40z", 484, 200, 0) + piece("M40 40L60-30 20-6 26-50 0-14-6 40z", 556, 200, 1) + piece("M-40-10H10L4 20-36 14z", 490, 244, 2) + piece("M-10-10H40L36 14 0 20z", 550, 244, 3) + piece("M-12 30L0-34 12 30z", 520, 180, 4) +
      caMan(480, 636, 1.14, caKingChain({ free: 1 }), "a-breathe", "", 180, 290) + [[430, 520], [520, 540], [580, 560], [480, 560]].map(([x, y], i) => caBit(x - 30, y - 24, 60, 48, caP(`M${x - 20} ${y}q10-16 20 0t20 0`, "none", "#1a1420", 13) + caP(`M${x - 20} ${y}q10-16 20 0t20 0`, "none", "#8b93a3", 6, 'stroke-dasharray="11 6"'), "a-thornfall", `--i:${i}`)).join("") +
      caMan(270, 660, 1.14, caValH({ mood: "joy", arms: "plead", tear: 1 }).replace(caAmulet(), ""), "a-breathe") + caMotes(20, "#ffd98a", 9) + caVig()
    );
  },
  // beat 1: he stays behind
  holdgate() {
    const ln = "#08040a",
      gate = caP("M280 640V250C280 110 420 20 600 20S920 110 920 250V640H820V260C820 170 720 110 600 110S380 170 380 260V640z", "url(#k-rockU)", ln, 7) + caP("M330 640V250C330 140 450 66 600 66S870 140 870 250V640", "none", "#c99a2e", 6),
      sky = `<rect width="1200" height="675" fill="url(#k-deep)"/>` + caE(600, 560, 760, 420, "url(#k-hell)") + caP("M380 640V260C380 170 480 110 600 110S820 170 820 260V640z", "url(#k-summit)", ln, 4) + caE(600, 330, 260, 240, "url(#k-sun)", 0.85) + caBrush(caRnd(8), 60, -40, 0, 1150, 660, ["#5a1a34", "#05030a", "#8a2a2a"], 0.14, 260);
    let stairs = "";
    for (let i = 0; i < 4; i++) stairs += `<rect x="${340 - i * 60}" y="${622 + i * 16}" width="${520 + i * 120}" height="18" fill="${i % 2 ? "#3a2030" : "#46283a"}" stroke="${ln}" stroke-width="3"/>`;
    return (
      `<div class="ly a-quake">` + caLayer(sky) + `<div class="ly n1">` + caBit(380, 100, 440, 190, `<rect x="384" y="104" width="432" height="180" fill="#1a0f1c" stroke="${ln}" stroke-width="6"/>` + caP("M430 104V284M490 104V284M550 104V284M610 104V284M670 104V284M730 104V284M784 104V284", "none", "#6d6476", 7), "a-gatelow") + `</div>` + caLayer(gate + stairs) +
      caMan(600, 640, 1.36, caJester({ arms: "hold", face: "real" }), "a-strain", "", 160) +
      `<div class="ly x1">` + caBit(120, 280, 260, 380, caG(260, 664, 1.06, caValH({ mood: "fear", arms: "plead" }).replace(caAmulet(), "")), "a-breathe") + caBit(20, 300, 220, 380, caG(130, 668, 0.96, caKing({})), "a-breathe", "--i:1") + `</div>` + `</div>` +
      [[180, 120, 1.3], [330, 60, 0.9], [880, 90, 1.1], [1040, 140, 1.5], [1120, 60, 0.9], [90, 60, 1]].map(([x, y, s], i) => caBit(x - 50 * s, y - 60 * s, 100 * s, 110 * s, caRock(x, y, s), "a-rockfall", `--i:${i}`)).join("") + caVig()
    );
  },
  waiting() {
    const r = caRnd(87);
    return (
      caLayer(caTemple({ mirror: 1 }), "p2") + caLayer(`<rect width="1200" height="675" fill="#ffb98a" opacity=".2"/>` + caE(980, 420, 520, 260, "url(#k-sun)", 0.8)) + caSnowfall(20, 9) +
      caLayer(caE(300, 640, 230, 30, "url(#k-coal)", 0.8)) + caBit(90, 200, 460, 460, caG(300, 644, 1.14, caMirX(caHorse2({ saddle: 1 }))), "a-breathe", "--i:2") + caGlowBit(494, 404, 110, "url(#k-coal)") + caBit(450, 366, 90, 90, caG(494, 412, 0.6, caHorseshoe()), "a-flick") +
      caBit(560, 270, 300, 390, caG(700, 650, 0.96, caKing()), "a-comeup") + caMan(840, 656, 1.1, caValH({ mood: "joy", arms: "plead" }).replace(caAmulet(), ""), "a-comeup") + caMotes(12, "#ffe9a0", r(1, 9) | 0) + caVig()
    );
  },
  morning() {
    return (
      caLayer(caHall("dawn"), "p2") + caLayer(caE(450, 240, 420, 320, "url(#k-sun)", 0.8) + caP("M410 140L180 675H700L490 140zM110 150L0 420V675H160L190 150zM710 150L720 675H960L790 150z", "#fff3cf", "", 0, 'opacity=".28"'), "a-beam") + caTorch(300, 330) + caTorch(900, 330) +
      caMan(530, 650, 1.24, caKing({}), "a-breathe", "", 120, 340) + `<div class="ly a-runhug">` + caBit(530, 260, 330, 410, `<g transform="rotate(-7 670 650)">${caG(672, 656, 1.2, caValH({ mood: "joy", arms: "reach", tear: 1 }).replace(caAmulet(), ""))}</g>`, "a-breathe") + caGlowBit(658, 440, 110, "url(#k-rose)") + caBit(620, 400, 76, 76, caG(658, 440, 1.3, caP("M0 15c-16-10-20-18-18-25 2-8 13-8 18 0 5-8 16-8 18 0 2 7-2 15-18 25z", "#ff4d6a", "#fff", 2)), "a-heartb") + `</div>` + caMotes(20, "#fff3cf", 9) + caVig()
    );
  },
  peace() {
    return (
      CA_SCENES.treaty().replace(/<svg class="bit a-breathe"[\s\S]*?<\/svg>/, "").replace(caVig(), "") + caLayer(caGarland(-10, 80, 300, 118, 90, 12, 1) + caGarland(300, 118, 600, 96, 84, 12, 2) + caGarland(600, 96, 900, 118, 84, 12, 3) + caGarland(900, 118, 1210, 80, 90, 12, 4)) +
      caMan(330, 656, 1.1, caValH({ mood: "joy" }), "a-laugh") + caMan(1098, 656, 1.06, caEscort(), "a-breathe") + caPetals(12, 4) + caVig()
    );
  },
  lastbell() {
    return caLayer(caHall("night"), "p2") + caLayer(caP("M410 150L380 675H700L490 150z", "#b9cdf6", "", 0, 'opacity=".22"'), "a-beam") + caLayer(caE(600, 540, 46, 8, "url(#k-shade)")) + caGlowBit(600, 524, 70, "url(#k-glow)") + caBit(570, 494, 60, 60, caBell(600, 524, 2.6), "a-ringlast") + caMotes(8, "#b9cdf6", 5) + caVig();
  },
});
