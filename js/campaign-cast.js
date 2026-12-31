// Deities Chess · The people and places of chapters three to eight
//
// Drawn like everything else in js/campaign-art.js: simple rounded figures that stand on y = 0, and whole landscapes on
// a 1200 x 675 stage. They are shared by the storybook (js/campaign-scenes-3.js and -4.js) and by the battles
// (js/boss-figures.js), where the landscapes are the arenas.

const CA3_DEFS = `<svg id="ca3defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
${caLin("plate", [[0, "#eef3f8"], [0.45, "#a9b4c2"], [1, "#59657a"]])}
${caLin("plateS", [[0, "#8a95a6"], [0.5, "#c7d0db"], [1, "#667286"]], 1, 0)}
${caLin("tabard", [[0, "#3f8d94"], [0.6, "#246a72"], [1, "#123f48"]])}
${caLin("plume", [[0, "#ff6a5a"], [0.5, "#c9263a"], [1, "#7a1024"]])}
${caLin("alb", [[0, "#fffaf0"], [0.6, "#eadfcd"], [1, "#b5a48e"]])}
${caLin("stole", [[0, "#d8394c"], [1, "#8c1428"]])}
${caLin("beardM", [[0, "#ffffff"], [1, "#c9c2bb"]])}
${caLin("fire", [[0, "#2a1024"], [0.35, "#6e1f2c"], [0.62, "#c9482a"], [0.82, "#ff9a3c"], [1, "#ffd27a"]])}
${caLin("summit", [[0, "#060a22"], [0.5, "#1b2a5c"], [0.8, "#4a5c9a"], [1, "#9aa9d8"]])}
${caLin("snow", [[0, "#f3f7ff"], [0.6, "#c2cfec"], [1, "#7d8dbd"]])}
${caLin("marble", [[0, "#dfe6f6"], [0.5, "#a9b5d6"], [1, "#5f6c98"]], 1, 0)}
${caLin("rosesky", [[0, "#3a1a4e"], [0.4, "#8a3a7a"], [0.75, "#e889b0"], [1, "#ffd6de"]])}
${caLin("leaf", [[0, "#ffc2de"], [0.5, "#f07fb4"], [1, "#b83c80"]])}
${caLin("wingW", [[0, "#ffffff"], [0.6, "#ffe6f0"], [1, "#f2a9c8"]])}
${caLin("curl", [[0, "#ffe9a0"], [0.5, "#f2bd3c"], [1, "#b97a16"]])}
${caLin("sash", [[0, "#ff9ac2"], [1, "#d1457f"]])}
${caLin("motR", [[0, "#e2455a"], [1, "#8c1430"]])}
${caLin("motB", [[0, "#4a6ae0"], [1, "#1f2f86"]])}
${caLin("glass", [[0, "#1a1030"], [0.5, "#0a0616"], [1, "#2a1440"]])}
${caLin("dressD", [[0, "#6a3a7a"], [0.6, "#43204f"], [1, "#1f0d28"]])}
${caLin("hairD", [[0, "#8a3a4a"], [0.6, "#571c2c"], [1, "#2a0c16"]])}
${caLin("skinD", [[0, "#e9dcec"], [1, "#b8a3c2"]])}
${caLin("deep", [[0, "#04060f"], [0.45, "#1a0c22"], [0.75, "#5a1524"], [1, "#c4401f"]])}
${caLin("rockU", [[0, "#3a2434"], [1, "#0f0810"]])}
${caRad("cold", [[0, "#d6e6ff", 0.9], [0.45, "#7fa4ee", 0.35], [1, "#5a7ed0", 0]])}
${caRad("violet", [[0, "#d9a8ff", 0.9], [0.45, "#8a4ad0", 0.4], [1, "#5a1f9a", 0]])}
</defs></svg>`;

/* ================= the people ================= */
const caMirX = (h) => `<g transform="scale(-1 1)">${h}</g>`;
// the horseshoe Valerie wears from chapter two on. cold: the horse is dead
const caAmulet = (cold) =>
  caE(0, -176, 26, 26, cold ? "url(#k-cold)" : "url(#k-glow)", cold ? 0.5 : 1) + caP("M-14-206Q0-186 0-184M14-206Q0-186 0-184", "none", cold ? "#8a93a8" : "#e6b22e", 2.4) +
  caG(0, -172, 0.17, cold ? caHorseshoe().replace(/url\(#k-ember\)/g, "#8b95ab").replace(/#fff3cf/g, "#d9e2f2").replace(/#5a160c/g, "#2d3346") : caHorseshoe());
const caValH = (o = {}) => caVal(o) + caAmulet(o.cold);
// her reflection: the Valerie who signed, with thorns around her heart
const caDark = (h) => h.replace(/url\(#k-dress\)/g, "url(#k-dressD)").replace(/url\(#k-hair\)/g, "url(#k-hairD)").replace(/url\(#k-skin\)/g, "url(#k-skinD)").replace(/#f0bf9f/g, "#c9b4d0").replace(/#1c3486/g, "#160820").replace(/#ff8f8f/g, "#8a5aa0").replace(/#f2a56a/g, "#b0566a").replace(/#5aa8ff/g, "#ff3b4e").replace(/#7a2e14/g, "#3a101c");
const caValDark = (o = {}) =>
  caDark(caVal(o)) +
  (o.free ? "" : caE(0, -176, 34, 34, "url(#k-redg)", 0.9) + caP("M0-160c-16-10-20-18-18-25 2-8 13-8 18 0 5-8 16-8 18 0 2 7-2 15-18 25z", "#3a1026", "#ff5a5a", 2) + caP("M-30-196Q-10-176-22-160T10-152 30-168 8-190M28-196Q14-180 24-166M-26-150Q0-140 26-152", "none", "#0d0613", 4.4) + caP("M-22-178l-8-3M14-152l3 8M22-180l8-5M-10-152l-4 8", "none", "#0d0613", 3));

// the Royal Escort: sworn guard of the king of Placadonis. arms: "guard" (halberd and shield), "bow" (the shield lowered)
const caShield = (x, y, s, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${caP("M-46-62Q0-78 46-62V6Q44 52 0 80-44 52-46 6z", "url(#k-tabard)", CO, 4)}${caP("M-37-53Q0-66 37-53V5Q35 43 0 67-35 43-37 5z", "none", "#e6b22e", 4)}${caP("M-22 22l-5-36 15 12L0-24 12-2l15-12-5 36z", "url(#k-gold)", CO, 2.6)}${caP("M-22 30h44", "none", "#e6b22e", 6)}${caP("M-30-20l12 10M20 36l10-14", "none", "#0e2f36", 3)}</g>`;
const caHalberd = (x, y, len, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})">${caP(`M-4 0V${-len}H4V0z`, "url(#k-wood)", CO, 2.8)}${caP(`M-5 ${-len}L0 ${-len - 54} 5 ${-len}z`, "url(#k-steel)", CO, 2.8)}${caP(`M4 ${-len + 2}C30 ${-len - 22} 44 ${-len - 6} 46 ${-len + 18} 44 ${-len + 40} 28 ${-len + 50} 4 ${-len + 32}z`, "url(#k-steel)", CO, 3)}${caP(`M-4 ${-len + 6}L-32 ${-len + 16}-4 ${-len + 26}z`, "url(#k-steel)", CO, 2.8)}${caP(`M-6 ${-len + 40}h12M-6 ${-len + 48}h12`, "none", "#c9263a", 4)}</g>`;
const caHelm = (o = {}) =>
  // the plume falls behind him
  `<g class="a-plume">${caP("M-4-46C-6-92 40-112 74-92 98-78 92-44 72-20 70-46 58-58 40-62 24-64 12-58 6-42z", "url(#k-plume)", CO, 3.2)}${caP("M8-56C24-84 52-88 72-66M16-60C34-74 52-72 66-50", "none", "#ff9a8a", 2.6, 'opacity=".7"')}</g>` +
  caP("M-36-4C-38-40-20-54 0-54S38-40 36-4L30 26Q0 40-30 26z", "url(#k-plate)", CO, 3.4) + caP("M0-54V-20M-34-16Q0-26 34-16", "none", "#59657a", 2.6) +
  (o.open
    ? `<ellipse cy="2" rx="24" ry="20" fill="#d9a27c" stroke="${CO}" stroke-width="2.8"/><ellipse cx="-9" cy="-1" rx="3.2" ry="4" fill="#241012"/><ellipse cx="9" cy="-1" rx="3.2" ry="4" fill="#241012"/>` + caP("M-16-9l12 2M16-9l-12 2", "none", "#5a4638", 4) + caP("M-14 8q14-7 28 0-4 8-14 8t-14-8z", "#8a7a6c", CO, 2) + caP("M-35-16Q0-34 35-16L32-24Q0-42-32-24z", "url(#k-plateS)", CO, 2.8)
    : caP("M-27-8Q0-16 27-8L25 2Q4-3 4 2V24H-4V2Q-4-3-25 2z", "#120b14", CO, 2.4) + caE(-13, -3, 4.4, 3.2, "#ffd27a") + caE(13, -3, 4.4, 3.2, "#ffd27a")) +
  caP("M-30 26Q0 40 30 26l3 8Q0 50-33 34z", "url(#k-plateS)", CO, 2.8);
const caEscort = (o = {}) =>
  caE(0, 4, 104, 12, "url(#k-shade)") +
  (o.arms === "bow" ? "" : caHalberd(84, 0, 330, 2)) +
  // a short cape
  caP("M-46-226C-76-160-82-90-78-34L78-34C82-90 76-160 46-226z", "#0f3a42", CO, 3.2) +
  // legs in plate
  [-1, 1].map((d) => caP(`M${d * 8}-104L${d * 6}-8H${d * 44}L${d * 40}-104z`, "url(#k-plateS)", CO, 3) + caE(d * 25, -58, 17, 13, "url(#k-plate)") + caP(`M${d * 9}-58a17 13 0 0 1 ${d * 33} 0`, "none", CO, 2.2) + caP(`M${d * 4} 2v-12q${d * 20}-14 ${d * 50} 2v10z`, "url(#k-plate)", CO, 3)).join("") +
  // breastplate and the coat of his king
  caP("M-46-220Q0-240 46-220L42-120Q0-104-42-120z", "url(#k-plate)", CO, 3.4) + caP("M-28-214L-34-62Q0-48 34-62L28-214Q0-204-28-214z", "url(#k-tabard)", CO, 3.2) + caG(0, -166, 0.8, caP("M-22 16l-5-34 15 12L0-24 12-6l15-12-5 34z", "url(#k-gold)", CO, 2.6)) + caP("M-40-122Q0-108 40-122v12Q0-96-40-110z", "#4a2e1c", CO, 2.6) + `<rect x="-9" y="-122" width="18" height="16" rx="3" fill="url(#k-gold)" stroke="${CO}" stroke-width="2.2"/>` + caP("M-30-70Q0-56 30-70", "none", "#e6b22e", 4) +
  // arms
  caP("M42-214c30 8 46 34 48 66l-22 8c-6-22-14-32-28-40z", "url(#k-plateS)", CO, 3) + (o.arms === "bow" ? caP("M68-146l22-6c4 24-14 46-40 58l-12-14c18-10 28-22 30-38z", "url(#k-plate)", CO, 3) + `<circle cx="40" cy="-102" r="12" fill="url(#k-plate)" stroke="${CO}" stroke-width="2.8"/>` : caP("M70-150l22-4 4 20-18 6z", "url(#k-plate)", CO, 3) + `<circle cx="88" cy="-126" r="13" fill="url(#k-plate)" stroke="${CO}" stroke-width="2.8"/>`) +
  caP("M-42-214c-30 8-46 34-48 66l22 8c6-22 14-32 28-40z", "url(#k-plateS)", CO, 3) +
  (o.arms === "bow" ? caShield(-82, -76, 0.98, -8) : caShield(-70, -128, 1.02, 4)) +
  // shoulders
  [-1, 1].map((d) => caP(`M${d * 30}-228C${d * 58}-240 ${d * 78}-218 ${d * 74}-186 ${d * 58}-196 ${d * 44}-200 ${d * 30}-200z`, "url(#k-plate)", CO, 3.2) + caP(`M${d * 40}-218q${d * 18} 0 ${d * 28} 18`, "none", "#fff", 2.4, 'opacity=".6"')).join("") +
  `<g transform="translate(0 ${o.arms === "bow" ? -258 : -266}) rotate(${o.arms === "bow" ? 7 : 0})">${caHelm(o)}</g>`;
// a soldier of either side, seen small. fall: he is lying down
const caSoldier = (col, o = {}) =>
  caP("M-14-60L-18 0H-4L0-34 4 0H18L14-60z", "#4a4450", CO, 3) + caP("M-18-104Q0-112 18-104L20-54Q0-46-20-54z", col, CO, 3) + caP("M18-100C34-94 44-104 52-122l-10-6c-6 12-14 16-26 12z", col, CO, 3) + caP("M-18-100C-34-88-36-70-30-56l12-2c-2-10 2-18 10-26z", col, CO, 3) +
  `<circle cy="-122" r="16" fill="#e3b08c" stroke="${CO}" stroke-width="3"/>` + caP("M-19-122Q-18-144 0-144T19-122z", "url(#k-steel)", CO, 3) + caP("M-24-122h48", "none", CO, 3.4) +
  (o.spear ? caP("M48-40V-190", "none", CO, 6) + caP("M48-40V-190", "none", "#a8713f", 3) + caP("M41-188l7-26 7 26z", "url(#k-steel)", CO, 2.4) : caP("M46-124l26-54 8 4-24 54z", "url(#k-steel)", CO, 2.6)) +
  (o.shield ? caG(-34, -66, 0.42, caP("M-46-62Q0-78 46-62V6Q44 52 0 80-44 52-46 6z", col, CO, 7) + caP("M-46-14H46M0-68V74", "none", "#e6b22e", 8)) : "");
// the horse lying on its side, its fire almost out (faces left)
const caHorseLies = (o = {}) => {
  const mane = o.alive ? "url(#k-ember)" : "#5a4a52";
  return (
    caE(10, 6, 230, 18, "url(#k-shade)") +
    caP("M128-58C170-70 206-52 232-16 206-22 192-14 176-4 160-24 146-30 122-32z", mane, "#1f1418", 3.4) +
    caP("M66-30C110-34 146-22 178-4L172 8C140 2 100 2 60 2zM-60-26C-96-14-130 0-168 2L-170 14C-126 16-80 12-40 0z", "url(#k-coat)", CO, 3.4) + caP("M176-6l20 4-4 14-22-4zM-170 0l-20 4 4 12 20 0z", "#8a8078", CO, 2.6) +
    caP("M-96-56C-60-104 30-108 92-92 140-80 152-40 134-6 80 12-40 14-92 0-112-14-112-38-96-56z", "url(#k-coat)", CO, 3.8) +
    caP("M-70-88C-112-104-150-92-178-62-200-48-232-36-250-18-254-4-240 6-222 4-196 6-176 0-164-10L-88 2C-70-20-62-58-70-88z", "url(#k-coat)", CO, 3.8) + caP("M-164-72L-170-98-146-84z", "url(#k-coat)", CO, 3) +
    caP("M-158-80C-130-112-84-110-56-86-66-80-72-70-74-58-90-74-110-76-128-68-136-78-146-80-158-80z", mane, "#1f1418", 3.4) +
    caP("M-202-26q8 6 16 0", "none", "#d9c9b0", 3.4) + caP("M-240-6q10 4 18-2", "none", "#0c0708", 2.6) + caP("M-196-52C-208-40-222-30-238-20-224-18-206-28-192-42z", "#efe0c4", "", 0, 'opacity=".8"') +
    caP("M-8-100C-2-70 0-40-6 6L52 6C58-30 54-66 44-100z", "url(#k-robe)", CO, 3) + caP("M4-96C10-66 10-40 6 2M36-98C46-60 48-34 44 2", "none", "#e6b22e", 3) +
    (o.arrow === false ? "" : caP("M-50-60L-86-150", "none", CO, 7) + caP("M-50-60L-86-150", "none", "#c39a62", 4) + caP("M-86-150l-14-10-4-18 14 10zM-86-150l0-17 11-14 0 17z", "#f1ece2", CO, 2.2))
  );
};

// the Martyr: keeper of the thousand candles. arms: "candle" (holds one), "open", "bless"
const caMartyr = (o = {}) => {
  const a = o.arms || "candle";
  return (
    caE(0, 4, 100, 12, "url(#k-shade)") +
    caE(0, -300, 120, 120, "url(#k-sun)", 0.75) + `<circle cy="-292" r="62" fill="none" stroke="#e6b22e" stroke-width="7"/><circle cy="-292" r="62" fill="none" stroke="#fff3cf" stroke-width="2.4"/>` + caP("M0-362v-16M62-292h16M-62-292h-16M44-336l11-11M-44-336l-11-11", "none", "#ffd98a", 4) +
    caP("M-42-222C-60-150-74-70-82 0H82C74-70 60-150 42-222z", "url(#k-alb)", CO, 3.4) + caP("M-26-190Q-44-90-48-4M0-150V-4M26-190Q44-90 48-4", "none", "#9c8a74", 2.8, 'opacity=".6"') + caP("M-80-16q80 18 160 0", "none", "#e6b22e", 5) +
    // the red stole, scorched at the ends
    caP("M-30-222L-34-54-20-44-10-54-12-216zM30-222L34-54 20-44 10-54 12-216z", "url(#k-stole)", CO, 2.8) + caP("M-23-96v24M-31-84h16M23-96v24M15-84h16", "none", "#ffd98a", 3.4) +
    (a === "candle"
      ? caP("M-42-218C-70-196-76-158-58-138-38-130-14-140 2-152L-6-170C-20-160-32-158-40-160-40-172-34-184-24-192z", "url(#k-alb)", CO, 3.2) + caP("M42-218C70-196 76-158 58-138 38-130 14-140-2-152L6-170C20-160 32-158 40-160 40-172 34-184 24-192z", "url(#k-alb)", CO, 3.2) + `<rect x="-8" y="-200" width="16" height="44" rx="3" fill="#fff6dc" stroke="${CO}" stroke-width="2.6"/>` + (o.out ? caP("M0-200q-3-8 2-12", "none", "#241012", 2.6) + caP("M2-214q-8-12 0-22t-2-22", "none", "#b9b2c6", 3, 'opacity=".7"') : caE(0, -216, 34, 34, "url(#k-glow)") + caP("M0-234c10 12 10 24 0 32-10-8-10-20 0-32z", "#ffb347", "#a8501a", 1.6) + caP("M0-222c5 7 5 13 0 18-5-5-5-11 0-18z", "#fff3cf")) + caE(-6, -152, 13, 11, "#d9b08c") + caE(8, -154, 13, 11, "#d9b08c") + caP("M-18-148q12 8 24 0", "none", "#8a5a3c", 2)
      : [-1, 1].map((d) => caP(`M${d * 40}-218C${d * 72}-204 ${d * 104}-180 ${d * 126}-${a === "bless" && d > 0 ? 232 : 160}L${d * 106}-${a === "bless" && d > 0 ? 214 : 138}C${d * 84}-154 ${d * 60}-164 ${d * 36}-166z`, "url(#k-alb)", CO, 3.2) + caE(d * 126, a === "bless" && d > 0 ? -234 : -148, 12, 11, "#d9b08c") + `<ellipse cx="${d * 126}" cy="${a === "bless" && d > 0 ? -234 : -148}" rx="12" ry="11" fill="none" stroke="${CO}" stroke-width="2.4"/>`).join("")) +
    // the head: old and calm, eyes closed
    `<ellipse cy="-270" rx="34" ry="37" fill="#e3bb98" stroke="${CO}" stroke-width="3.2"/>` +
    caP("M-35-272C-36-230-22-196 0-184 22-196 36-230 35-272 30-256 20-250 0-252-20-250-30-256-35-272z", "url(#k-beardM)", CO, 3.2) + caP("M-16-238Q-12-212-6-200M16-238Q12-212 6-200M0-240V-198", "none", "#a9a19a", 2.4) +
    caP("M-8-244q8 6 16 0", "none", "#8a4a3a", 2.6) +
    (o.look ? `<ellipse cx="-12" cy="-272" rx="3.6" ry="4.4" fill="#241012"/><ellipse cx="12" cy="-272" rx="3.6" ry="4.4" fill="#241012"/><circle cx="-11" cy="-274" r="1.4" fill="#fff"/><circle cx="13" cy="-274" r="1.4" fill="#fff"/>` : caP("M-19-272q7 6 14 0M5-272q7 6 14 0", "none", "#241012", 3)) + caP("M-24-284q10-7 18-1M6-285q8-6 18 1", "none", "#f3eee8", 5) + caP("M-3-268q3 8 6 0", "none", "#a8714a", 2.6) +
    // the mitre
    caP("M-34-288C-36-324-20-352 0-376 20-352 36-324 34-288Q0-300-34-288z", "url(#k-alb)", CO, 3.4) + caP("M-34-290Q0-302 34-290v9Q0-292-34-280zM-6-296L-5-366M6-296L5-366", "#e6b22e", CO, 2) + caP("M-18-318h8M10-318h8M0-352v28M-9-342H9", "none", "#c9263a", 4)
  );
};

// Cupid: not a child but the first of all lovers, with white wings and a bow as tall as he is. arms: "aim", "rest"
const caWingW = () => {
  let h = "";
  for (let i = 9; i >= 0; i--) {
    const u = i / 9;
    h += caFeather(-26 - u * 150, -214 - Math.sin(u * 2.2) * 96, 118 + 62 * Math.sin(Math.PI * (0.2 + u * 0.7)), 8 + u * 40, 15, "url(#k-wingW)");
  }
  return (h + caP("M-20-216C-60-300-116-340-184-288-196-274-190-258-176-262-126-300-80-262-30-196z", "#fff", "#1a1024", 3)).replace(/#1a1024/g, "#8a4a72");
};
const caBow = (x, y, s, rot, drawn) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${caP(`M0-120${drawn ? "L-46 0" : ""}L0 120`, "none", "#fff6e0", 2.6)}${caP("M0-122C16-100 44-70 40-30 38-12 30-8 30 0 30 8 38 12 40 30 44 70 16 100 0 122", "none", CO, 11)}${caP("M0-122C16-100 44-70 40-30 38-12 30-8 30 0 30 8 38 12 40 30 44 70 16 100 0 122", "none", "#f2bd3c", 6)}${caP(`M${drawn ? -46 : -10} 0H92`, "none", CO, 6)}${caP(`M${drawn ? -46 : -10} 0H92`, "none", "#d9a86a", 3)}${caP("M86 0c0-10 12-16 18-6 6-10 18-4 18 6 0 12-18 20-18 20S86 12 86 0z", "#ff4d86", "#7a1040", 2.6)}</g>`;
const caCupid = (o = {}) =>
  caE(0, 4, 80, 10, "url(#k-shade)") + caE(0, -200, 210, 200, "url(#k-rose)", 0.45) + caWingW() + caMirX(caWingW()) +
  caP("M-14-116L-20-10H-4L0-70 6-10H22L16-116z", "#f2c9a8", CO, 3) + caP("M-24 2q-2-14 8-16h14V2zM2 2v-14h16q10 2 10 14z", "#e6b22e", CO, 2.6) + caP("M-22-40h20M4-40h18M-22-54h20M4-54h18", "none", "#e6b22e", 3.4) +
  // a short tunic and a rose sash
  caP("M-32-206Q0-220 32-206L30-150 46-78Q0-60-46-78L-30-150z", "#fff8f2", CO, 3.2) + caP("M-18-148L-26-76M0-148V-70M18-148L26-76", "none", "#e0bcc8", 2.6) + caP("M-32-206L34-146 30-128-34-182zM-31-150Q0-138 31-150v13Q0-126-32-137z", "url(#k-sash)", CO, 2.8) +
  (o.arms === "aim"
    ? caP("M30-204C58-206 86-206 112-204L112-188C84-184 56-182 32-184z", "#f2c9a8", CO, 3) + caBow(120, -196, 1, 0, true) + `<circle cx="116" cy="-196" r="9" fill="#f2c9a8" stroke="${CO}" stroke-width="2.6"/>` + caP("M-30-204C-56-212-62-226-40-232-8-226 30-206 66-200L64-188C30-190 0-198-24-196z", "#f2c9a8", CO, 3) + `<circle cx="70" cy="-195" r="8.6" fill="#f2c9a8" stroke="${CO}" stroke-width="2.6"/>`
    : caP("M-30-204C-52-190-58-156-52-124L-38-122C-38-146-34-164-22-176z", "#f2c9a8", CO, 3) + caE(-45, -118, 9, 10, "#f2c9a8") + caBow(78, -128, 0.98, 8, false) + caP("M30-204C54-192 72-164 84-136L70-126C58-146 44-160 26-172z", "#f2c9a8", CO, 3) + `<circle cx="80" cy="-128" r="9.6" fill="#f2c9a8" stroke="${CO}" stroke-width="2.6"/>`) +
  caP("M-8-224h16v18q-8 8-16 0z", "#e0ae8c") + `<ellipse cy="-250" rx="29" ry="32" fill="#f8d9bd" stroke="${CO}" stroke-width="3"/>` +
  // golden curls and a wreath of roses
  caP("M-30-240C-44-252-42-276-30-284-28-302-6-308 4-300 22-306 36-294 34-280 44-270 42-250 30-240 30-256 24-268 10-272 0-266-14-266-22-268-28-260-30-250-30-240z", "url(#k-curl)", CO, 3) + caP("M-26-276q6-10 14-6M-4-292q8-6 14 2M20-284q10 2 8 12", "none", "#fff3c4", 2.6) +
  [[-28, -270], [-16, -280], [0, -284], [16, -280], [28, -270]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 5 : 6.4}" fill="${i % 2 ? "#6a9a5a" : "#ff5f94"}" stroke="${CO}" stroke-width="1.8"/>`).join("") +
  `<ellipse cx="-11" cy="-250" rx="3.6" ry="4.8" fill="#4a1a30"/><ellipse cx="11" cy="-250" rx="3.6" ry="4.8" fill="#4a1a30"/><circle cx="-9.8" cy="-252" r="1.5" fill="#fff"/><circle cx="12.2" cy="-252" r="1.5" fill="#fff"/>` + caP("M-18-260q7-4 13-1M5-261q7-3 13 1", "none", "#b97a16", 2.6) + caE(-19, -240, 6, 4, "#ff8fa8", 0.6) + caE(19, -240, 6, 4, "#ff8fa8", 0.6) + caP(o.warm ? "M-9-236q9 9 18 0" : "M-6-234q8 3 13-2", "none", "#a03a52", 2.6);

// the Jester. face: "smile" (the friend's mask), "sad", "evil", "none" (nothing behind the masks) or "real" (at the very end).
// arms: "juggle", "sit", "clap", "bow", "reach", "hold" (pushes with both arms)
const CA_MASK = {
  smile: (s = 1) => caG(0, 0, s, caP("M-29-20C-29-46 29-46 29-20 29 10 14 28 0 34-14 28-29 10-29-20z", "#fdf5e6", CO, 3) + caE(-12, -8, 4, 5.4, "#241012") + caE(12, -8, 4, 5.4, "#241012") + caP("M-14 8Q0 24 14 8", "none", "#c9263a", 3.4) + caE(-19, 4, 6, 4, "#ff8f8f", 0.6) + caE(19, 4, 6, 4, "#ff8f8f", 0.6) + caP("M-20-20q8-6 14-2M20-20q-8-6-14-2", "none", "#7a4a86", 2.6)),
  sad: (s = 1) => caG(0, 0, s, caP("M-29-20C-29-46 29-46 29-20 29 10 14 28 0 34-14 28-29 10-29-20z", "#e6ecfa", CO, 3) + caP("M-19-8q8-6 14 1M19-8q-8-6-14 1", "none", "#241012", 3.4) + caP("M-10 18Q0 8 10 18", "none", "#3a4a86", 3.4) + caP("M-13 0q-6 11 0 14 6-3 0-14z", "#6fa4ee", "#3a62b0", 1.4)),
  evil: (s = 1) => caG(0, 0, s, caP("M-29-20C-29-46 29-46 29-20 29 10 14 28 0 34-14 28-29 10-29-20z", "#fdf5e6", CO, 3) + caP("M-22-14L-5-6-9 2-21-2zM22-14L5-6 9 2 21-2z", "#120a14") + caE(-13, -5, 2.6, 2.6, "#ff4f4f") + caE(13, -5, 2.6, 2.6, "#ff4f4f") + caP("M-18 6Q0 34 18 6 0 15-18 6z", "#c9263a", CO, 2) + caP("M-10 11l3 7M0 13v9M10 11l-3 7", "none", "#fdf5e6", 2.4) + caP("M12-34l5 9-5 9-5-9z", "#c9263a") + caP("M-12-34l5 9-5 9-5-9z", "#2f4fc0")),
  love: (s = 1) => caG(0, 0, s, caP("M-29-20C-29-46 29-46 29-20 29 10 14 28 0 34-14 28-29 10-29-20z", "#ffe3e8", CO, 3) + caP("M-20-8q7-7 14 0M6-8q7-7 14 0", "none", "#241012", 3.2) + caP("M-11 9Q0 18 11 9", "none", "#c9263a", 3.2) + caP("M-18 8c-5-3-6-6-5-8 1-3 4-2 5 0 1-2 4-3 5 0 1 2 0 5-5 8z", "#ff4d6a")),
  minstrel: (s = 1) => caG(0, 0, s, caP("M-29-20C-29-46 29-46 29-20 29 10 14 28 0 34-14 28-29 10-29-20z", "#fbf5ea", CO, 3) + caP("M-20-10q8-9 16 0-8 6-16 0zM4-10q8-9 16 0-8 6-16 0z", "#120a14") + caP("M-12 12Q2 26 16 8", "none", "#a01f30", 3) + caP("M12 0l4 8-4 8-4-8z", "#a01f30")),
};
const CA_FACE = {
  // nothing: only darkness, and stars where the eyes should be
  none: () => caP("M-28-18C-28-44 28-44 28-18 28 10 14 26 0 32-14 26-28 10-28-18z", "#120818", CO, 3) + caE(0, -6, 24, 28, "url(#k-violet)", 0.5) + caP("M-14 8q14-30 28-4-10-6-14 2-6 8-14 2z", "#2a1440", "", 0, 'opacity=".9"') + [[-10, -14], [9, -20], [4, 6], [-6, 16], [14, 0]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#d9c2ff"/>`).join(""),
  real: () => `<ellipse cy="-4" rx="28" ry="33" fill="url(#k-skin)" stroke="${CO}" stroke-width="3"/><ellipse cx="-10" cy="-7" rx="3.6" ry="4.6" fill="#3a5a3a"/><ellipse cx="10" cy="-7" rx="3.6" ry="4.6" fill="#3a5a3a"/><circle cx="-9" cy="-9" r="1.4" fill="#fff"/><circle cx="11" cy="-9" r="1.4" fill="#fff"/>` + caP("M-18-18q8-6 14-2M18-18q-8-6-14-2", "none", "#5a3018", 3) + caP("M-9 9q9 8 18 0", "none", "#8a2f3a", 2.8) + caP("M-27-12q0-26 27-26t27 26q-8-14-27-14t-27 14z", "#8a4b22", CO, 2.6) + [[-15, 2], [-19, 0], [15, 2], [19, 0]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#c98a62"/>`).join("") + caP("M-12-1q-4 8 0 10 4-2 0-10z", "#a9d4ff", "#5a8fd0", 1),
};
const caBell = (x, y, s = 1) => caG(x, y, s, `<circle r="6.4" fill="url(#k-gold)" stroke="${CO}" stroke-width="2.2"/>` + caP("M-3.6 1.4h7.2M0 1.4v4", "none", CO, 1.8));
const caCap = () =>
  caP("M-30-26C-42-62-74-66-92-40-70-46-58-26-46-8z", "url(#k-motR)", CO, 3.2) + caP("M30-26C42-62 74-66 92-40 70-46 58-26 46-8z", "url(#k-motB)", CO, 3.2) + caP("M-24-30C-22-66-10-80 2-94 12-76 24-60 24-30z", "url(#k-gold)", CO, 3.2) +
  caP("M-34-20Q0-42 34-20L36-8Q0-30-36-8z", "url(#k-plum)", CO, 3) + `<g class="a-bells">${caBell(-93, -36)}${caBell(93, -36)}${caBell(2, -96)}</g>`;
const caJester = (o = {}) => {
  const a = o.arms || "juggle",
    f = o.face || "smile",
    R = "url(#k-motR)",
    B = "url(#k-motB)",
    sleeve = (d, c) => caP(d, c, CO, 3),
    hand = (x, y) => `<circle cx="${x}" cy="${y}" r="9.4" fill="#fdf5e6" stroke="${CO}" stroke-width="2.6"/>`;
  const arms = {
    juggle: sleeve("M-30-198C-62-196-86-180-98-154L-82-142C-70-160-52-168-30-168z", R) + sleeve("M30-198C62-196 86-180 98-154L82-142C70-160 52-168 30-168z", B) + hand(-94, -146) + hand(94, -146),
    clap: sleeve("M-30-198C-58-186-64-156-44-140-24-136-8-146 2-158L-8-172C-20-160-32-158-36-162-34-172-28-178-18-184z", R) + sleeve("M30-198C58-186 64-156 44-140 24-136 8-146-2-158L8-172C20-160 32-158 36-162 34-172 28-178 18-184z", B) + hand(-6, -164) + hand(8, -160),
    bow: sleeve("M-30-198C-52-180-46-152-20-150L20-158 16-174-16-168C-22-174-20-182-12-188z", R) + hand(20, -166) + sleeve("M30-198C64-196 92-206 112-226L98-240C82-222 58-216 28-218z", B) + hand(106, -234),
    reach: sleeve("M-30-198C-64-198-96-190-124-176L-118-158C-92-168-62-172-32-168z", R) + hand(-126, -166) + sleeve("M30-198C54-180 58-146 52-114L36-114C38-140 34-158 22-172z", B) + hand(44, -108),
    hold: sleeve("M-30-198C-64-216-98-222-128-220L-128-200C-98-200-62-190-32-170z", R) + hand(-134, -210) + sleeve("M30-198C64-216 98-222 128-220L128-200C98-200 62-190 32-170z", B) + hand(134, -210),
    down: sleeve("M-30-198C-52-184-58-146-54-112L-38-112C-38-138-34-158-20-172z", R) + hand(-46, -104) + sleeve("M30-198C52-184 58-146 54-112L38-112C38-138 34-158 20-172z", B) + hand(46, -104),
  }[a === "sit" ? "down" : a];
  const legs =
    a === "sit"
      ? caP("M-30-92C-60-96-96-78-104-34L-84-8-62-10-72-36C-68-54-40-58-14-52z", R, CO, 3) + caP("M30-92C60-96 96-78 104-34L84-8 62-10 72-36C68-54 40-58 14-52z", B, CO, 3) + caP("M-62 2q-4-16-24-16-26 0-34-14 0 30 20 30zM62 2q4-16 24-16 26 0 34-14 0 30-20 30z", "#e6b22e", CO, 2.8) + caBell(-120, -14, 0.8) + caBell(120, -14, 0.8)
      : caP("M-28-104L-26-10H-6L0-80z", R, CO, 3) + caP("M28-104L26-10H6L0-80z", B, CO, 3) + caP("M-4 2v-12h-24q-10-2-26-12 0 24 18 24zM4 2v-12h24q10-2 26-12 0 24-18 24z", "#e6b22e", CO, 2.8) + caBell(-54, -24, 0.8) + caBell(54, -24, 0.8);
  return (
    caE(0, 4, 84, 10, "url(#k-shade)") + legs +
    caP("M-34-204Q-16-214 0-214V-84L-14-100-26-84-40-98z", R, CO, 3) + caP("M34-204Q16-214 0-214V-84L14-100 26-84 40-98z", B, CO, 3) + caP("M0-206l8 14-8 14-8-14zM0-172l8 14-8 14-8-14zM0-138l8 14-8 14-8-14z", "#e6b22e", CO, 1.8) +
    arms + caP("M-46-206l14 24 14-14 18 20 18-20 14 14 14-24Q0-230-46-206z", "#fff6e4", CO, 2.8) + [[-32, -180], [0, -174], [32, -180]].map(([x, y]) => caBell(x, y, 0.72)).join("") +
    `<g transform="translate(0 -242) rotate(${a === "bow" ? 12 : o.tilt || 0})">${CA_FACE[f] ? CA_FACE[f]() : CA_MASK[f]()}${caCap()}</g>`
  );
};

// the king of Hadevlnyia on his knees, in chains (facing left). He carries a crown of black iron on a cushion
const caCrownR = (x, y, s, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${caP("M-40 16l-10-52 22 20-4-40 20 28L0-74l12 46 20-28-4 40 22-20-10 52z", "#2a1a2c", "#0b0610", 4)}${caP("M-40 16Q0 28 40 16v13Q0 42-40 29z", "#3d2640", "#0b0610", 3.4)}<circle cy="6" r="7" fill="#ff5a2a" stroke="#0b0610" stroke-width="2.4"/>${caE(0, 6, 22, 22, "url(#k-redg)", 0.6)}</g>`;
const caKingChain = (o = {}) =>
  caE(0, 4, 130, 12, "url(#k-shade)") +
  caP("M-50-138C-66-90-72-40-70 0H104C112-30 96-62 62-76 56-104 46-126 36-140z", "url(#k-robe)", CO, 3.4) + caP("M-62-30Q0-18 98-22M-20-120Q-30-60-26-4", "none", "#6d1222", 3, 'opacity=".6"') + caP("M-56-148Q-10-168 40-148l8 30Q-6-98-62-118z", "#d8d0c6", CO, 3.2) + [[-36, -132], [-10, -128], [18, -134]].map(([x, y]) => caP(`M${x} ${y}l4 9h-8z`, "#33191a")).join("") +
  (o.free ? "" : caP("M-40-118C-70-108-96-94-112-80L-100-62C-80-74-56-82-30-86z", "url(#k-robe)", CO, 3) + caP("M-150-74h92l-10 24h-72z", "#5a1a34", CO, 3) + caP("M-150-74h92", "none", "#e6b22e", 3.4) + caCrownR(-104, -96, 0.62) + caE(-96, -56, 11, 9, "url(#k-skin)")) +
  `<g transform="translate(-14 -192) rotate(${o.free ? 0 : -8})">${caP("M-38-6C-38 46-20 72 2 78 26 70 42 42 40-6 32 14 20 20 0 18-20 20-32 14-38-6z", "#d8d3cc", CO, 3.2)}<ellipse cy="-6" rx="37" ry="38" fill="${o.free ? "url(#k-skin)" : "#cfc3cc"}" stroke="${CO}" stroke-width="3.2"/>${caP("M-38-8C-36 40-20 68 0 74 20 68 40 40 38-8 30 10 18 16 0 14-18 16-30 10-38-8z", "#e0dbd4", CO, 3)}${caP("M-20 12q10-10 20-2 10-8 20 2-10 9-20 4-10 5-20-4z", "#f2eee8", CO, 2.2)}${o.free ? `<ellipse cx="-13" cy="-10" rx="4" ry="5" fill="#241012"/><ellipse cx="13" cy="-10" rx="4" ry="5" fill="#241012"/><circle cx="-12" cy="-12" r="1.5" fill="#fff"/><circle cx="14" cy="-12" r="1.5" fill="#fff"/>` : `<ellipse cx="-13" cy="-9" rx="5" ry="5.6" fill="#fff"/><ellipse cx="13" cy="-9" rx="5" ry="5.6" fill="#fff"/>` + caP("M-19-12h12M7-12h12", "none", "#241012", 2.6)}${caP("M-38-10q-2-38 38-40 40 2 38 40-12-22-38-22t-38 22z", "#e0dbd4", CO, 3)}${caP("M-22-22q9-5 16 0M6-22q8-5 16 0", "none", "#b7aea2", 4.4)}</g>` +
  (o.free ? "" : caP("M-62-128Q-10-108 48-124", "none", "#1a1420", 13) + caP("M-62-128Q-10-108 48-124", "none", "#8b93a3", 6, 'stroke-dasharray="11 6"') + caP("M44-122C90-110 130-60 150 2M-6-114C-10-70 0-30-6 2", "none", "#1a1420", 11) + caP("M44-122C90-110 130-60 150 2M-6-114C-10-70 0-30-6 2", "none", "#8b93a3", 5, 'stroke-dasharray="11 6"'));

/* ================= the places ================= */
const caStars = (r, n, y1, big = 2.2) => { let h = ""; for (let i = 0; i < n; i++) h += `<circle cx="${n1(r(0, 1200))}" cy="${n1(r(0, y1))}" r="${n1(r(0.6, big))}" fill="#fff" opacity="${n1(r(3, 10)) / 10}"/>`; return h; };
const caFire = (x, y, s) => caG(x, y, s, caE(0, -34, 70, 70, "url(#k-glow)") + caP("M-26 0C-40-28-22-40-26-66-12-56-8-46-6-34-4-58 6-74 16-92 18-66 38-50 30-22 34-26 36-32 36-38 46-20 40-6 32 0z", "#ff7a2a", "#7a1f16", 2.6) + caP("M-14 0c-8-18 2-26 4-40 8 8 10 16 10 24 4-8 8-14 10-22 8 14 12 26 4 38z", "#ffd27a"));
// Placadonis: a walled town by a river, with a gate at the end of a stone bridge. The war has come back
function caPlaca(o = {}) {
  const r = caRnd(83),
    ln = "#1c0c16";
  let h = `<rect width="1200" height="675" fill="url(#k-fire)"/>` + caBrush(r, 110, -60, 0, 1150, 400, ["#ffb35a", "#2a0e1e", "#8a2a2a", "#e0663a"], 0.15, 380);
  for (const [x, y, s, c] of [[180, 90, 2, "#3a1622"], [470, 50, 1.7, "#4a1c26"], [820, 80, 2.2, "#331320"], [1090, 130, 1.7, "#4a1c26"]]) h += caCloud(x, y, s, c, 0.75, "#e0663a");
  h += caP("M0 372L110 316 240 356 380 292 520 348 690 300 850 352 1010 302 1200 350V470H0z", "#5a1f2c", "", 0, 'opacity=".9"');
  // towers behind the wall, some without a roof
  const T = (x, y, w, q, roof, col = "#4a2838") => {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${q}" fill="${col}" stroke="${ln}" stroke-width="4"/>`;
    for (let i = 0; i < (w * q) / 620; i++) s += `<rect x="${n1(x + r(4, w - 18))}" y="${n1(y + 8 + Math.floor(r(0, (q - 18) / 9)) * 9)}" width="${n1(r(8, 15))}" height="6" rx="2" fill="${r() < 0.5 ? "#7a4650" : "#331a28"}" opacity=".7"/>`;
    s += `<rect x="${n1(x + w * 0.68)}" y="${y}" width="${n1(w * 0.32)}" height="${q}" fill="#14060e" opacity=".3"/>`;
    if (roof) s += caP(`M${x - w * 0.16} ${y + 4}L${x + w / 2} ${y - roof}L${x + w * 1.16} ${y + 4}z`, "#1f5a62", ln, 4) + caP(`M${x + w / 2} ${y - roof}L${x + w * 1.16} ${y + 4}H${x + w * 0.6}z`, "#0c2a32", "", 0, 'opacity=".5"');
    else { const c = Math.max(3, Math.round(w / 20)), cw = w / (c * 2 - 1); for (let i = 0; i < c; i++) s += `<rect x="${n1(x + i * 2 * cw)}" y="${y - 14}" width="${n1(cw)}" height="16" fill="${col}" stroke="${ln}" stroke-width="3"/>`; }
    return s + [0.2, 0.5].map((q2) => caE(x + w / 2, y + q * q2, 20, 22, "url(#k-glow)", 0.8) + caP(`M${x + w / 2 - 6} ${n1(y + q * q2 + 10)}v-14a6 7 0 0 1 12 0v14z`, "#ffc76a", ln, 2)).join("");
  };
  h += T(270, 214, 66, 220, 92) + T(392, 168, 58, 270, 0) + T(760, 150, 62, 280, 96) + T(872, 226, 70, 210, 0) + T(980, 196, 56, 240, 84) + T(168, 262, 60, 180, 0);
  h += caFire(421, 170, 1) + caFire(906, 230, 1.15) + caFire(196, 262, 0.9);
  // the wall and the great gate
  h += `<rect x="-10" y="330" width="1220" height="150" fill="#5a3340" stroke="${ln}" stroke-width="4"/>`;
  for (let i = 0; i < 200; i++) h += `<rect x="${n1(r(0, 1190))}" y="${336 + Math.floor(r(0, 13)) * 11}" width="${n1(r(14, 28))}" height="8" rx="2.4" fill="${["#7a4650", "#8a5550", "#3d2030"][(r() * 3) | 0]}" opacity=".65"/>`;
  for (let x = -6; x < 1200; x += 46) h += `<rect x="${x}" y="312" width="27" height="22" fill="#5a3340" stroke="${ln}" stroke-width="3.4"/>`;
  h += T(470, 236, 74, 246, 0, "#66404a") + T(656, 236, 74, 246, 0, "#66404a") + `<rect x="540" y="276" width="120" height="206" fill="#66404a" stroke="${ln}" stroke-width="4"/>` + caP("M536 276h128v-14h-16v-14h-18v14h-21v-14h-18v14h-21v-14h-18v14h-16z", "#66404a", ln, 3.4);
  h += caP("M554 482V366a46 52 0 0 1 92 0V482z", o.open ? "#ffb35a" : "#2a1620", ln, 5) + (o.open ? caP("M566 482V370a34 40 0 0 1 68 0V482z", "#ffe0a0", "", 0) : caP("M554 390H646M554 420H646M554 450H646M576 326V482M600 316V482M624 326V482", "none", "#8a6a5a", 5));
  for (const [x, i] of [[492, 0], [680, 1]]) h += caP(`M${x} 300h30v96l-15-14-15 14z`, "#1f5a62", ln, 3) + caG(x + 15, 334, 0.42, caP("M-22 16l-5-34 15 12L0-24 12-6l15-12-5 34z", "url(#k-gold)", ln, 3));
  // the river, on fire with the sky, and the bridge
  h += `<rect y="478" width="1200" height="200" fill="#3a1626"/>` + caBrush(r, 110, -40, 484, 1150, 668, ["#ff9a3c", "#6e1f2c", "#1c0a16", "#c9482a"], 0.3, 170);
  h += caP("M536 480H664L860 675H340z", "#7a5a56", ln, 5);
  for (let q = 0; q < 8; q++) { const y = 486 + q * q * 3.1, k = (y - 480) / 195, a = 536 - 196 * k, b = 664 + 196 * k; h += caP(`M${n1(a)} ${n1(y)}H${n1(b)}`, "none", "#4a2f36", 3); const y2 = 486 + (q + 1) ** 2 * 3.1; for (let j = 1; j < 6; j++) { const t = (j + (q % 2) * 0.5) / 6; if (t < 1) h += caP(`M${n1(a + (b - a) * t)} ${n1(y)}L${n1(600 + (a + (b - a) * t - 600) * (1 + (y2 - y) / 200))} ${n1(Math.min(675, y2))}`, "none", "#4a2f36", 2.4); } }
  h += caP("M536 480L340 675H300L520 470zM664 480L860 675H900L680 470z", "#66404a", ln, 5);
  for (let q = 0; q < 5; q++) { const k = q / 5, s = 0.5 + k * 0.9; for (const d of [-1, 1]) h += caG(600 + d * (74 + 196 * k * k * 1.15), 486 + 190 * k * k, s, `<rect x="-11" y="-34" width="22" height="38" rx="3" fill="#7a4c52" stroke="${ln}" stroke-width="4"/>`); }
  return h;
}
// the summit of Olympus: a temple open to the stars, with a thousand candles. mirror: 0 none, 1 the black mirror, 2 the gate it becomes
function caCandle(x, y, s, o = {}) {
  return caG(x, y, o.flip ? [s, -s] : s, (o.out ? "" : caE(0, -40, 26, 26, "url(#k-glow)", 0.8)) + caP("M-7 0v-26q7-5 14 0V0z", "#fff3d6", "#5a4630", 2.4) + caP("M-7-22q2 9 5 2 4 12 9-2", "none", "#d9c08a", 2.2) + (o.out ? caP("M0-28v-6", "none", "#1a1420", 2.4) : caP("M0-52c8 9 8 18 0 24-8-6-8-15 0-24z", o.blue ? "#9fc4ff" : "#ffb347") + caP("M0-42c4 6 4 10 0 14-4-4-4-8 0-14z", "#fffbe6")));
}
function caTemple(o = {}) {
  const r = caRnd(57),
    ln = "#141a38";
  let h = `<rect width="1200" height="675" fill="url(#k-summit)"/>` + caBrush(r, 80, -60, 0, 1150, 380, ["#6a7cc4", "#070b24", "#3a3f8a"], 0.14, 380) + caStars(r, 170, 380);
  h += caP("M-40 200C200 60 420 180 640 90S1040 40 1240 150V200C1040 100 860 150 660 150S240 150-40 260z", "#8fb4ff", "", 0, 'opacity=".13"') + caE(980, 110, 130, 130, "url(#k-moon)") + caE(980, 110, 34, 34, "#f2f5ff");
  // peaks far below
  h += caP("M-20 470L90 380 170 430 290 330 400 420 500 380 640 440 760 370 880 430 1000 340 1120 420 1220 370V540H-20z", "#33437e", "#1d2856", 3) + caP("M290 330l-44 46 26-8 18 22 24-20 26 14zM1000 340l-42 40 24-6 18 20 22-20 30 14zM90 380l-34 32 24-4 14 14 18-14z", "#dfe8ff", "", 0, 'opacity=".75"');
  h += caP("M0 496Q300 470 600 480T1200 492V675H0z", "url(#k-snow)", "#5a6a9e", 3) + caBrush(r, 40, 0, 490, 1150, 520, ["#fff", "#8fa0d0"], 0.35, 170);
  // the floor of the temple: marble squares that run to the middle
  h += caP("M210 486H990L1260 675H-60z", "#8391bf", ln, 4);
  const ys = [486, 500, 522, 556, 606, 675];
  for (let q = 0; q < 5; q++) for (let c = -7; c < 7; c++) { if ((q + c) & 1) continue; const at = (cc, y) => 600 + cc * 58 * (1 + ((y - 486) / 189) * 0.72); h += `<path d="M${n1(at(c, ys[q]))} ${ys[q]}L${n1(at(c + 1, ys[q]))} ${ys[q]}L${n1(at(c + 1, ys[q + 1]))} ${ys[q + 1]}L${n1(at(c, ys[q + 1]))} ${ys[q + 1]}z" fill="#dfe6f8" opacity=".75"/>`; }
  // steps with candles in the middle of the temple
  if (!o.mirror) {
    h += caE(600, 400, 330, 230, "url(#k-glow)", 0.5);
    for (let k = 0; k < 6; k++) {
      const w = 214 - k * 30, y = 486 - k * 30;
      h += `<rect x="${600 - w}" y="${y - 30}" width="${w * 2}" height="32" fill="url(#k-marble)" stroke="${ln}" stroke-width="3.4"/>`;
    }
    for (let k = 5; k >= 0; k--) {
      const w = 214 - k * 30, y = 486 - k * 30 - 29, n = Math.floor(w / 13);
      for (let i = 0; i < n; i++) { const x = 600 - w + 12 + ((w * 2 - 24) * i) / (n - 1), odd = !o.noflip && k === 2 && i === n - 3; h += odd ? caCandle(x, y - 34, 0.62, { flip: true, blue: true }) : caCandle(x, y + r(-1, 2), r(0.5, 0.74)); }
    }
  } else {
    h += caE(600, 330, 300, 260, o.mirror === 2 ? "url(#k-hell)" : "url(#k-violet)", 0.7) + `<rect x="430" y="462" width="340" height="28" fill="url(#k-marble)" stroke="${ln}" stroke-width="4"/><rect x="462" y="438" width="276" height="26" fill="url(#k-marble)" stroke="${ln}" stroke-width="4"/>`;
    h += caP("M486 440V230C486 150 540 104 600 104S714 150 714 230V440z", "url(#k-gold)", ln, 5) + caP("M506 440V234C506 166 552 126 600 126S694 166 694 234V440z", o.mirror === 2 ? "url(#k-deep)" : "url(#k-glass)", ln, 4);
    if (o.mirror === 2) { h += caE(600, 400, 80, 90, "url(#k-hell)", 0.9) + caP("M506 440L560 350H640L694 440z", "#1c0c16", "", 0, 'opacity=".85"'); for (let i = 0; i < 5; i++) h += caP(`M${512 + i * 11} ${432 - i * 18}H${688 - i * 11}`, "none", "#ff8a3a", 2.6 - i * 0.3); }
    else h += caP("M530 400L640 160M556 420L676 196", "none", "#b9a8e8", 7, 'opacity=".22"');
    // thorns of gold around the frame
    h += caP("M486 420C466 380 500 340 480 300S498 220 490 190M714 420C734 380 700 340 720 300S702 220 710 190", "none", ln, 9) + caP("M486 420C466 380 500 340 480 300S498 220 490 190M714 420C734 380 700 340 720 300S702 220 710 190", "none", "#c99a2e", 4.4) + caP("M600 104l-16-26 16-22 16 22z", o.mirror === 2 ? "#ff5a2a" : "#8a4ad0", ln, 4);
    for (const [x, s] of [[440, 1], [410, 0.8], [760, 1], [792, 0.8], [464, 0.7], [736, 0.7]]) h += caCandle(x, 464 + (s === 1 ? 24 : 14), s, { blue: true });
  }
  // columns and the edge of the roof
  h += caP("M-20 0H1220V58L1120 70H80L-20 58z", "#5f6c98", ln, 5) + caP("M-20 58H1220V78H-20z", "url(#k-marble)", ln, 4);
  for (let x = 20; x < 1200; x += 60) h += caP(`M${x} 28h22v22h-22z`, "#8391bf", ln, 2.4);
  for (const [x, w, b] of [[70, 44, 640], [262, 32, 524], [938, 32, 524], [1130, 44, 640]]) {
    h += `<rect x="${x - w}" y="76" width="${w * 2}" height="22" rx="4" fill="url(#k-marble)" stroke="${ln}" stroke-width="4"/><rect x="${x - w * 0.76}" y="98" width="${w * 1.52}" height="${b - 118}" fill="url(#k-marble)" stroke="${ln}" stroke-width="4"/>` + caP([-0.42, -0.1, 0.22, 0.52].map((q) => `M${n1(x + w * q)} 106V${b - 30}`).join(""), "none", "#4a5688", 3, 'opacity=".7"') + `<rect x="${x - w}" y="${b - 22}" width="${w * 2}" height="24" rx="4" fill="url(#k-marble)" stroke="${ln}" stroke-width="4"/>`;
    for (let i = -2; i < 3; i++) h += caCandle(x + i * w * 0.62, b + 20 + (i % 2 ? 8 : 0), w / 44, { blue: !!o.mirror });
  }
  return h;
}
// the Forest of Love: pink crowns, lanterns, and names carved into the bark
const caLove = (x, y, s, o = {}) =>
  caG(x, y, s,
    caP("M-26 0C-16-60-22-120-60-176L-44-186C-22-152-10-140-4-120-4-160-10-196 2-232L18-230C12-190 12-160 14-126 26-150 44-168 66-182L76-168C42-136 24-80 34 0 44 6 56 6 66 10H-56C-44 6-34 6-26 0z", "#4a2440", "#2a1024", 4) + caP("M-8-10C-6-50-8-90-14-120M12-14C10-50 10-80 16-104", "none", "#7a4266", 4, 'opacity=".7"') +
      caP("M-80-160C-150-160-160-240-100-262-104-330-10-356 26-312 84-340 150-290 128-236 172-200 136-140 82-152 50-130 10-140-4-156-30-136-60-140-80-160z", o.c || "url(#k-leaf)", "#7a2a5e", 4.4) + caP("M-100-190Q-116-222-88-238M-60-286Q-30-320 4-298M50-296Q92-304 104-268M20-180Q60-160 96-184M-50-200Q-20-180 10-206", "none", "#ffe3ef", 5, 'opacity=".75"') +
      (o.name ? caP("M-8-62c-8-5-10-9-9-13 1-4 7-4 9 0 2-4 8-4 9 0 1 4-1 8-9 13zM-14-44h22M-12-34h16", "none", "#ffc2de", 2.6) : ""));
const caLantern = (x, y0, y, s = 1) => caP(`M${x} ${y0}V${y - 20 * s}`, "none", "#3a1a30", 2.4) + caE(x, y, 52 * s, 52 * s, "url(#k-glow)", 0.85) + caG(x, y, s, caP("M-10-14H10L14 10Q0 20-14 10z", "#ffcf7a", "#5a2a30", 2.6) + caP("M-12-14q12-12 24 0z", "#d1457f", "#5a2a30", 2.4) + caP("M0-12V14M-7-12L-8 12M7-12L8 12", "none", "#e08a3a", 1.8));
function caForest() {
  const r = caRnd(29);
  let h = `<rect width="1200" height="675" fill="url(#k-rosesky)"/>` + caBrush(r, 90, -60, 0, 1150, 420, ["#ffc2de", "#4a1f5a", "#c25a94"], 0.14, 340) + caStars(r, 60, 200, 1.8) + caE(600, 330, 460, 330, "url(#k-rose)") + caE(600, 380, 260, 200, "url(#k-sun)", 0.8);
  // rows of trees, pale in the distance
  for (const [x, y, s] of [[380, 432, 0.6], [470, 424, 0.52], [720, 424, 0.54], [810, 434, 0.62], [560, 418, 0.44], [644, 418, 0.44]]) h += `<g opacity=".75">${caLove(x, y, s, { c: "#f6b2d0" })}</g>`;
  h += caP("M0 440Q300 412 600 420T1200 440V675H0z", "#8a4a78", "#4a2048", 3) + caBrush(r, 60, 0, 440, 1150, 520, ["#e08ab8", "#5a2a5a"], 0.3, 150);
  for (const [x, y, s] of [[260, 486, 0.98], [946, 486, 1], [110, 470, 0.8], [1090, 470, 0.82]]) h += caLove(x, y, s, { name: 1 });
  h += caP("M0 510Q300 486 600 500T1200 512V675H0z", "#6e3866", "#3a1838", 3);
  // a path of petals and a round clearing
  h += caP("M560 424C590 450 520 480 470 520S360 620 340 675H860C840 620 780 560 730 520S610 450 640 424z", "#f2b8cf", "#8a4a78", 3) + caE(600, 590, 330, 66, "#ffdbe6", 0.6) + caBrush(r, 40, 420, 470, 760, 660, ["#fff0f5", "#d987ae"], 0.4, 60);
  for (let i = 0; i < 90; i++) h += caE(r(0, 1200), r(460, 670), r(2.6, 6), r(1.6, 3.4), ["#ffd1e6", "#ff8fbe", "#fff"][(r() * 3) | 0]);
  for (const [x, y0, y, s] of [[200, 200, 290, 1], [330, 230, 330, 0.8], [880, 220, 320, 0.8], [1010, 200, 296, 1], [470, 270, 330, 0.55], [740, 270, 334, 0.55]]) h += caLantern(x, y0, y, s);
  // two old trees frame the picture
  h += caLove(-10, 690, 2.1, { name: 1 }) + caLove(1214, 694, 2.16);
  h += caGrass(r, 90, 0, 1200, () => 674, "#4a1f48", 30);
  return h;
}
// the underworld: Hadevlnyia upside down, drowned in black water. bare: before Reficul took it, or after it fell. throne: the hall of Reficul in the middle
function caUnder(o = {}) {
  const r = caRnd(91),
    ln = "#08040a";
  let h = `<rect width="1200" height="675" fill="url(#k-deep)"/>` + caBrush(r, 100, -60, 0, 1150, 460, ["#5a1a34", "#05030a", "#8a2a2a", "#2a1440"], 0.16, 340) + caE(600, 470, 620, 280, "url(#k-hell)", 0.55);
  // the roof of the world, from which the drowned kingdom hangs
  h += caP("M-20-10H1220V86L1160 120 1120 84 1040 150 980 92 900 120 850 86H350L300 118 230 90 170 156 110 86 60 128-20 90z", "url(#k-rockU)", ln, 5);
  if (!o.bare) h += `<g transform="translate(600 40) scale(${o.throne ? 0.86 : 1.02} ${o.throne ? -0.6 : -0.92})">${caCastle(true)}</g>`;
  if (!o.bare) for (const [x, s] of [[190, 0.9], [270, 0.7], [930, 0.8], [1030, 1]]) h += `<g transform="translate(${x} 96) scale(${s} ${-s})">${caRuin(r, 0, 0, 1)}</g>`;
  for (const [x, q, w] of [[60, 180, 26], [360, 110, 16], [840, 120, 16], [1140, 200, 28], [120, 90, 14], [1090, 100, 14]]) h += caP(`M${x - w} 76L${x} ${76 + q} ${x + w} 76z`, "url(#k-rockU)", ln, 4);
  // chains
  for (const [x, q] of [[320, 300], [880, 300], [40, 360], [1166, 360]]) h += caP(`M${x} 60V${q}`, "none", ln, 10) + caP(`M${x} 60V${q}`, "none", "#6d6476", 4.6, 'stroke-dasharray="13 7"');
  // rocks, then black water with the red light on it
  h += caP("M-20 470L60 380 120 420 190 340 260 430 340 440 400 480H800L860 440 940 430 1010 336 1080 420 1140 376 1220 470V540H-20z", "url(#k-rockU)", ln, 5) + `<rect y="490" width="1200" height="185" fill="#12060e"/>` + caBrush(r, 120, -40, 496, 1150, 668, ["#ff7a3a", "#5a1524", "#2a0c1c", "#a83a2a"], 0.3, 180);
  if (o.throne) {
    h += caE(600, 380, 300, 260, "url(#k-hell)", 0.55);
    // an island of black stone with steps, and the throne
    h += caP("M250 560L330 500H870L950 560 1080 675H120z", "#241420", ln, 5) + caP("M330 500H870L846 480H354zM380 480H820L796 460H404z", "#3a2434", ln, 4) + caP("M540 460H660L760 675H440z", "#5a1024", ln, 4) + caP("M552 464L462 675M648 464l90 211", "none", "#ff8a3a", 4, 'opacity=".7"');
    h += caP("M520 460V240L496 160 540 196 556 110 600 60 644 110 660 196 704 160 680 240V460z", "#1a0f1c", ln, 6) + caP("M546 440V256q54-50 108 0v184z", "#4a0f24", ln, 4) + caP("M600 96l-14 30 14 26 14-26z", "#ff5a2a", ln, 4) + caE(600, 124, 40, 40, "url(#k-redg)", 0.8) + `<rect x="500" y="368" width="34" height="96" rx="6" fill="#2a1a2c" stroke="${ln}" stroke-width="5"/><rect x="666" y="368" width="34" height="96" rx="6" fill="#2a1a2c" stroke="${ln}" stroke-width="5"/>`;
    // feathers, white once, lie on the steps
    for (const [x, y, a] of [[430, 540, 70], [760, 556, -60], [380, 600, 100], [820, 620, -100], [690, 520, 40]]) h += caFeather(x, y, 40, a, 7);
  }
  for (const [x, y, s] of [[160, 500, 0.8], [1040, 500, 0.8], [230, 560, 0.7], [972, 560, 0.7]]) h += caFire(x, y, s);
  return h;
}
// the throne room of Hadevlnyia with nobody in it. The Jester has hung his masks from the ceiling
function caMaskHall() {
  let h = caHall("red") + `<rect width="1200" height="675" fill="#1a0818" opacity=".25"/>`;
  [[110, 170, "sad", 1.5], [214, 120, "love", 1.1], [396, 150, "smile", 1.2], [500, 96, "evil", 0.9], [704, 100, "sad", 0.9], [806, 156, "minstrel", 1.25], [990, 126, "smile", 1.1], [1096, 176, "evil", 1.5]].forEach(([x, y, k, s], i) => {
    h += caP(`M${x} -10V${y - 44 * s}`, "none", "#0c0408", 3) + `<g transform="translate(${x} ${y}) rotate(${[-8, 6, -4, 10, -10, 5, -6, 8][i]})">${CA_MASK[k](s)}</g>`;
  });
  return h;
}
