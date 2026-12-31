// Deities Chess · The people and places of the bonus story, Reficul's side
//
// Reficul before his fall, the gods who sleep, and the hall of heaven (also the arena of its battle).
// The helpers are in js/campaign-art.js and js/campaign-cast.js.

// Reficul before his fall: the same drawing as caRef, with whole white wings, a whole halo and no crack over his heart.
// face: "proud", "sad" or "shut"; halo: false or "cracked"; crown: a golden crown; burn: his wings are on fire
const CA5_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
${caLin("fthW", [[0, "#ffffff"], [0.5, "#eef0fa"], [1, "#b9c4e6"]])}
${caLin("fthWL", [[0, "#ffffff"], [0.6, "#fbf4e2"], [1, "#e2d3b4"]])}
${caLin("robeW", [[0, "#ffffff"], [0.55, "#f1ecf6"], [1, "#b7b9dc"]])}
${caLin("robeWA", [[0, "#ffffff"], [1, "#cfcde6"]])}
${caLin("hairW", [[0, "#fffdf4"], [0.55, "#efe3c4"], [1, "#c2a878"]])}
${caLin("fthB", [[0, "#fff6e0"], [0.3, "#ffc65a"], [0.62, "#ff6a2a"], [1, "#5a1220"]])}
${caLin("heaven", [[0, "#5f8fd8"], [0.4, "#a9c6ee"], [0.7, "#ffe6b8"], [1, "#ffcf8a"]])}
${caLin("mirW", [[0, "#eaf4ff"], [0.5, "#a9c4ec"], [1, "#f7ecd0"]], 1, 1)}
${caLin("robeG", [[0, "#f6e3a8"], [0.6, "#d8a94a"], [1, "#94651c"]])}
${caLin("robeS", [[0, "#dfe6f8"], [0.6, "#9fb0dc"], [1, "#5a6a9e"]])}
${caLin("skinW", [[0, "#fff0e4"], [1, "#f0cdb6"]])}
</defs></svg>`;
function caRefW(o = {}) {
  const wing = caWing();
  let h = caRef();
  h = caE(0, -330, 320, 300, "url(#k-sun)", 0.55) + wing + caMirX(wing) + h.slice(h.indexOf('<path d="M-32-506'));
  // no crack over the heart: from its glow to his first arm
  const at = h.lastIndexOf("<ellipse", h.indexOf("M14-388l-9 15"));
  h = h.slice(0, at) + h.slice(h.indexOf('<path d="M-38-402C-68-396'));
  // open eyes instead of the half-closed ones
  const eyes = h.indexOf(caE(-13, 2, 11, 8, "url(#k-emb)", 0.9)),
    brows = h.indexOf('<path d="M-24-9q8-6 17-8');
  const lids = o.face === "shut" ? caP("M-20 1q7 6 14 0M6 1q7 6 14 0", "none", "#4a3414", 3) : "";
  h = h.slice(0, eyes) + (lids || [-13, 13].map((x) => caE(x, 2, 4.6, 5.8, "#4a3414") + `<circle cx="${x + 1.5}" cy="0" r="1.8" fill="#fff"/>`).join("")) + caE(-20, 13, 6, 4, "#ff8f8f", 0.4) + caE(20, 13, 6, 4, "#ff8f8f", 0.4) + h.slice(brows);
  // a hem that has not burnt
  h = h.replace(/M-44-398C-46-300-62-150-92-22[^"]*/, "M-44-398C-46-300-62-150-92-6Q-46 14 0 10T92-6C62-150 46-300 44-398 20-412-20-412-44-398z");
  h = h.replace('d="M-7 26q7-4 14 0"', 'd="M-9 22q9 9 18 0"').replace('d="M-24-9q8-6 17-8M24-9q-8-6-17-8"', 'd="M-24-13q8-6 17-2M24-13q-8-6-17-2"');
  if (o.face === "sad") h = h.replace('d="M-9 22q9 9 18 0"', 'd="M-7 27q7-8 14 0"').replace('d="M-24-13q8-6 17-2M24-13q-8-6-17-2"', 'd="M-24-9q8-6 17-8M24-9q-8-6-17-8"');
  if (o.face === "proud") h = h.replace('d="M-9 22q9 9 18 0"', 'd="M-8 24q10 4 17-5"').replace('d="M-24-13q8-6 17-2M24-13q-8-6-17-2"', 'd="M-24-13l17 5M24-15l-17 7"');
  h = h.slice(0, h.indexOf(caE(4, -540, 74, 30, "url(#k-emb)", 0.8)));
  const lift = o.crown ? -40 : 0,
    ring = (d, x = "") => [["#8a5a10", 12], ["#f2c14e", 7], ["#fffbe0", 2.6]].map(([c, w]) => caP(d, "none", c, w, x)).join("");
  if (o.crown) h += caCrownS(0, -512, 1.7);
  if (o.halo === "cracked") h += caE(0, -544 + lift, 120, 60, "url(#k-redg)", 0.8) + ring(`M-10 ${-529 + lift}C-34 ${-529 + lift}-54 ${-536 + lift}-54 ${-545 + lift}-54 ${-554 + lift}-30 ${-559 + lift} 0 ${-559 + lift} 22 ${-559 + lift} 40 ${-556 + lift} 48 ${-551 + lift}M54 ${-542 + lift}C52 ${-534 + lift} 34 ${-529 + lift} 8 ${-529 + lift}`);
  else if (o.halo !== false) h += caE(0, -544 + lift, 120, 60, "url(#k-glow)", 0.9) + ring(`M-54 ${-544 + lift}a54 15 0 1 0 108 0a54 15 0 1 0-108 0`);
  for (const [a, b] of [["fth", o.burn ? "fthB" : "fthW"], ["fthL", o.burn ? "fthB" : "fthWL"], ["robeR", "robeW"], ["robeA", "robeWA"], ["hairR", "hairW"], ["skinR", "skinW"]]) h = h.split(`url(#k-${a})`).join(`url(#k-${b})`);
  return h.replace(/#1a1024|#241a30/g, "#4a3a5c");
}

// an angel of the sky, seen small. bow: the head is bowed
const caAngel = (o = {}) =>
  caE(0, 4, 60, 8, "url(#k-shade)") + (caWingW() + caMirX(caWingW())).replace(/k-wingW/g, "k-fthW").replace(/#8a4a72/g, "#4a3a5c") +
  caP("M-26-206C-34-130-46-60-54 0H54C46-60 34-130 26-206z", o.col || "url(#k-robeW)", "#4a3a5c", 3) + caP("M-27-150q27 10 54 0l1 9q-28 10-56 0z", "url(#k-gold)", "#4a3a5c", 2) +
  caP("M-24-202C-44-186-44-156-30-146-14-140 0-150 6-158L-4-172zM24-202C44-186 44-156 30-146 14-140 0-150-6-158L4-172z", o.col || "url(#k-robeWA)", "#4a3a5c", 2.8) +
  `<g transform="translate(0 ${o.bow ? -226 : -236}) rotate(${o.bow || 0})"><ellipse rx="27" ry="30" fill="url(#k-skinW)" stroke="#4a3a5c" stroke-width="3"/>${caP("M-29 6C-34-34-16-42 0-42S34-34 29 6C24-14 12-22 0-22S-24-14-29 6z", o.hair || "#8a5a34", "#4a3a5c", 3)}${caP("M-16 1q5 4 10 0M6 1q5 4 10 0", "none", "#241012", 2.6)}${caP("M-5 14q5 4 10 0", "none", "#8a4a3a", 2.4)}<ellipse cy="-54" rx="26" ry="7" fill="none" stroke="#e6b22e" stroke-width="5"/></g>`;
// two of the gods, asleep on their thrones
const caGodHe = () => caKing({ shut: 1 }).replace(/url\(#k-robe\)/g, "url(#k-robeG)").replace(/#a01f30|#d6304a/g, "#fff3cf");
const caGodShe = () =>
  caVal({ mood: "still" }).replace(/url\(#k-dress\)/g, "url(#k-robeS)").replace(/url\(#k-hair\)/g, "url(#k-hairW)").replace(/#1c3486/g, "#5a6a9e").replace(/#7a2e14|#f2a56a/g, "#a08a5c")
    .replace(/<ellipse cx="-?12" cy="-253"[^>]*>/g, "").replace(/<circle cx="(-10.6|13.4)" cy="-255"[^>]*>/g, "") + caP("M-19-254q7 6 14 0M5-254q7 6 14 0", "none", "#241012", 3);
const caCloudBank = (y, s, col, o = 1) => [...Array(9)].map((_, i) => caCloud(-20 + i * 155, y + (i % 2) * 16, s * (1 + (i % 3) * 0.12), col, o, "#fff")).join("");
// a throne of white stone. high: the highest one, in the middle
const caThroneW = (x, y, s, high) =>
  caG(x, y, s,
    caP("M-84 0V-250C-84-310-40-330 0-360 40-330 84-310 84-250V0z", "url(#k-marble)", "#4a5688", 5) + caP("M-62-20V-244C-62-290-30-306 0-326 30-306 62-290 62-244V-20z", high ? "url(#k-robeG)" : "#c9d6f2", "#4a5688", 4) +
      caP("M-104 0V-104h34V0zM70 0V-104h34V0z", "url(#k-marble)", "#4a5688", 4) + caP("M-110-104h46v-14h-46zM64-104h46v-14H64zM-84-46H84V0H-84z", "url(#k-gold)", "#7a5a1c", 3.4) + (high ? caE(0, -372, 60, 60, "url(#k-glow)") + caP("M0-420l10 34 34 12-34 12-10 34-10-34-34-12 34-12z", "url(#k-gold)", "#7a5a1c", 3.4) : ""),
  );
// the hall of heaven: open to the sky, above the clouds. gods: false leaves the two sleepers away; mirror: the golden mirror instead of the thrones
const caMirFrame = (glass) =>
  caP("M486 470V230C486 150 540 104 600 104S714 150 714 230V470z", "url(#k-gold)", "#5a3a10", 5) + caP("M506 452V234C506 166 552 126 600 126S694 166 694 234V452z", glass, "#5a3a10", 4) +
  caP("M486 450C466 380 500 340 480 300S498 220 490 190M714 450C734 380 700 340 720 300S702 220 710 190", "none", "#5a3a10", 9) + caP("M486 450C466 380 500 340 480 300S498 220 490 190M714 450C734 380 700 340 720 300S702 220 710 190", "none", "#f2c14e", 4.4) + caP("M600 104l-16-26 16-22 16 22z", "#9fd0ff", "#5a3a10", 4);
function caHeaven(o = {}) {
  const r = caRnd(77),
    ln = "#4a5688";
  let h = `<rect width="1200" height="675" fill="url(#k-heaven)"/>` + caE(600, 300, 620, 380, "url(#k-sun)", 0.9) + caBrush(r, 70, -60, 0, 1150, 360, ["#fff", "#ffe9b0", "#7fa4e0"], 0.16, 360);
  let rays = "";
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; rays += `M600 260L${n1(600 + Math.cos(a) * 1000)} ${n1(260 + Math.sin(a) * 1000)}L${n1(600 + Math.cos(a + 0.14) * 1000)} ${n1(260 + Math.sin(a + 0.14) * 1000)}z`; }
  h += caP(rays, "#fff", "", 0, 'opacity=".16"') + caCloudBank(400, 1.5, "#e6ecfa", 0.9) + caCloudBank(446, 1.7, "#fdf6ea");
  // the floor of the hall and its steps
  h += caP("M190 486H1010L1260 675H-60z", "#c3cdea", ln, 4);
  const ys = [486, 500, 522, 556, 606, 675];
  for (let q = 0; q < 5; q++) for (let c = -7; c < 7; c++) { if ((q + c) & 1) continue; const at = (cc, y) => 600 + cc * 60 * (1 + ((y - 486) / 189) * 0.72); h += `<path d="M${n1(at(c, ys[q]))} ${ys[q]}L${n1(at(c + 1, ys[q]))} ${ys[q]}L${n1(at(c + 1, ys[q + 1]))} ${ys[q + 1]}L${n1(at(c, ys[q + 1]))} ${ys[q + 1]}z" fill="#fffaf0" opacity=".85"/>`; }
  if (o.mirror) h += `<rect x="430" y="478" width="340" height="24" fill="url(#k-marble)" stroke="${ln}" stroke-width="4"/>` + caMirFrame(o.mirror === "dark" ? "url(#k-glass)" : "url(#k-mirW)") + (o.mirror === "dark" ? "" : caP("M530 410L640 170M556 430L676 206", "none", "#fff", 8, 'opacity=".5"'));
  else {
    h += caP("M400 500H800L784 474H416zM436 474H764L748 450H452zM466 450H734L722 428H478z", "url(#k-marble)", ln, 4);
    h += caThroneW(600, 430, 0.84, true) + caThroneW(280, 496, 0.72) + caThroneW(920, 496, 0.72);
    if (o.gods !== false) h += caG(280, 500, 0.78, `<g transform="rotate(5)">${caGodHe()}</g>`) + caG(920, 500, 0.8, `<g transform="rotate(-5)">${caGodShe()}</g>`);
  }
  // columns with a golden band; the roof is the sky
  for (const [x, w, b] of [[62, 42, 650], [1138, 42, 650]]) {
    h += `<rect x="${n1(x - w * 0.76)}" y="-10" width="${n1(w * 1.52)}" height="${b}" fill="url(#k-marble)" stroke="${ln}" stroke-width="4"/>` + caP([-0.42, -0.1, 0.22, 0.52].map((q) => `M${n1(x + w * q)} 0V${b - 30}`).join(""), "none", ln, 3, 'opacity=".5"') + `<rect x="${x - w}" y="${b - 24}" width="${w * 2}" height="26" rx="4" fill="url(#k-gold)" stroke="${ln}" stroke-width="4"/><rect x="${n1(x - w * 0.86)}" y="120" width="${n1(w * 1.72)}" height="16" fill="url(#k-gold)" stroke="${ln}" stroke-width="3"/>`;
  }
  return h;
}
