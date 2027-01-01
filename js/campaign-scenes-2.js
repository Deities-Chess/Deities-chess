// Deities Chess · The pictures of chapter two, The Borrowed Horse
//
// Built like chapter one's (js/campaign-scenes.js): layers on a 1200 x 675 stage, moved by css/campaign.css.
// First the new characters, then the scenes. The forge itself (caSmithy) is in js/campaign-art.js, because the battle uses it too.

const CA2_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
${caLin("coat", [[0, "#4a363c"], [0.55, "#2f2128"], [1, "#170e13"]])}
${caLin("ember", [[0, "#ffe9a0"], [0.45, "#ff8a2a"], [1, "#b92a18"]])}
${caLin("tan", [[0, "#d99a6c"], [0.6, "#b87448"], [1, "#8a4b2b"]])}
${caLin("rust", [[0, "#e0702a"], [0.6, "#b0431b"], [1, "#6d2412"]])}
${caLin("hide", [[0, "#7d4e30"], [0.6, "#58331f"], [1, "#331c12"]])}
${caLin("linen", [[0, "#dccaa6"], [1, "#947b57"]])}
${caLin("plum", [[0, "#7a4a86"], [0.6, "#553066"], [1, "#331b42"]])}
${caLin("teal", [[0, "#3f9a8d"], [0.6, "#2a6f6b"], [1, "#174644"]])}
${caLin("cape", [[0, "#3c4a80"], [0.6, "#28335e"], [1, "#151b38"]])}
${caRad("rose", [[0, "#ffc2de", 0.95], [0.45, "#ff7fb4", 0.5], [1, "#c23a86", 0]])}
${caRad("coal", [[0, "#ffb347", 0.75], [0.5, "#ff6a2a", 0.3], [1, "#ff6a2a", 0]])}
</defs></svg>`;

/* ---------- the characters. Each stands on y = 0 ---------- */
// the Horse Smith. arms: "work" (hammer raised), "cross" or "give" (an open hand held out to the left)
const caSmithF = (o = {}) => {
  const hammer = (x, y, rot) =>
    `<g transform="translate(${x} ${y}) rotate(${rot})">${caP("M-6 8H6L7-104H-7z", "url(#k-wood)", CO, 3)}${caP("M-38-132H34l10 9v20l-10 8H-38z", "url(#k-steel)", CO, 3.4)}${caP("M-32-126H32", "none", "#fff", 2.4, 'opacity=".5"')}</g>`;
  const sleeve = "url(#k-linen)",
    arms = {
      work:
        caP("M66-226C104-226 128-250 132-286L104-298C98-272 84-262 58-262z", "url(#k-tan)", CO, 3.4) + caP("M44-236q22-22 48-16l-8 34-32 14z", sleeve, CO, 3.4) + hammer(118, -286, 16) + `<circle cx="118" cy="-292" r="15" fill="url(#k-tan)" stroke="${CO}" stroke-width="3.2"/>` +
        caP("M-68-222c-36 14-56 50-60 82l28 10c8-26 24-44 44-52z", "url(#k-tan)", CO, 3.4) + caP("M-52-238c-24 4-42 18-50 38l34 20 26-18z", sleeve, CO, 3.4) + `<circle cx="-114" cy="-130" r="15" fill="url(#k-tan)" stroke="${CO}" stroke-width="3.2"/>`,
      cross:
        caP("M-54-238c-34 10-48 44-46 74 40 26 96 26 150 4l-6-26c-34 10-62 10-84 0 2-14 8-24 18-32z", "url(#k-tan)", CO, 3.4) + caP("M54-238c34 10 48 44 46 74-40 26-96 26-150 4l6-26c34 10 62 10 84 0-2-14-8-24-18-32z", "url(#k-tan)", CO, 3.4) + caP("M-52-240c-28 6-42 22-48 42l38 16 24-26z", sleeve, CO, 3.4) + caP("M52-240c28 6 42 22 48 42l-38 16-24-26z", sleeve, CO, 3.4) +
        caP("M-52-170q14-10 24 2M52-170q-14-10-24 2", "none", CO, 2.6),
      give:
        caP("M-58-226c-40 6-74 26-98 50l16 24c22-16 48-26 78-28z", "url(#k-tan)", CO, 3.4) + caP("M-50-240c-26 2-44 14-54 30l30 28 34-14z", sleeve, CO, 3.4) + caP("M-150-182c-16-4-34 2-42 12 10 14 32 20 52 12z", "url(#k-tan)", CO, 3) +
        caP("M58-226c30 20 40 60 38 98l-28 2c-2-30-10-48-24-60z", "url(#k-tan)", CO, 3.4) + caP("M50-240c26 4 42 20 48 42l-36 18-24-22z", sleeve, CO, 3.4) + `<circle cx="82" cy="-122" r="15" fill="url(#k-tan)" stroke="${CO}" stroke-width="3.2"/>`,
    }[o.arms || "cross"];
  return (
    caE(0, 4, 112, 13, "url(#k-shade)") +
    caP("M-50-100L-58-6H-8L0-76 8-6H58L50-100z", "#4a3a34", CO, 3.4) + caP("M-66 2q-2-22 18-22h40V2zM66 2q2-22-18-22H8V2z", "#2a1a16", CO, 3.4) +
    caP("M-40-244C-78-240-86-196-78-150L-62-84H62L78-150C86-196 78-240 40-244z", sleeve, CO, 3.4) +
    caP("M-40-240L-56-46q56 22 112 0L40-240 24-242 20-196H-20L-24-242z", "url(#k-hide)", CO, 3.4) + caP("M-34-190L-46-56M34-190L46-56M-18-186H18", "none", "#c08a54", 2.2, 'stroke-dasharray="6 6" opacity=".8"') + caP("M-60-108q60 20 120 0v12q-60 20-120 0z", "#2a1a16", CO, 2.6) + `<rect x="-11" y="-104" width="22" height="18" rx="3" fill="url(#k-gold)" stroke="${CO}" stroke-width="2.4"/>` +
    `<circle cx="-32" cy="-228" r="5" fill="url(#k-gold)" stroke="${CO}" stroke-width="2"/><circle cx="32" cy="-228" r="5" fill="url(#k-gold)" stroke="${CO}" stroke-width="2"/>` +
    arms +
    `<ellipse cy="-284" rx="37" ry="40" fill="url(#k-tan)" stroke="${CO}" stroke-width="3.4"/>` + caE(-38, -280, 7, 10, "url(#k-tan)") + caE(38, -280, 7, 10, "url(#k-tan)") +
    caP("M-39-282C-46-250-36-218-20-206l6-12 6 26 8-18 8 18 6-26 6 12C36-218 46-250 39-282c-4 16-12 22-22 22-6-8-12-8-17-3-5-5-11-5-17 3-10 0-18-6-22-22z", "url(#k-rust)", CO, 3.4) + caP("M-26-250q6 24 14 34M0-246v40M26-250q-6 24-14 34", "none", "#ffb35a", 2.6, 'opacity=".55"') +
    caP(o.warm ? "M-10-254q10 9 20 0" : "M-10-250q10-5 20 0", "none", "#3a120c", 3) + caP("M-26-262C-14-272-6-268 0-262 6-268 14-272 26-262 16-255 6-256 0-259-6-256-16-255-26-262z", "url(#k-rust)", CO, 2.6) +
    caP("M-6-284Q-12-270-6-267 0-263 6-267 12-270 6-284", "url(#k-tan)", CO, 2.4) +
    caP("M-41-296C-42-322-24-334 0-334S42-322 41-296Q20-308 0-308T-41-296z", "url(#k-hide)", CO, 3.4) + caP("M-7-328c-5 8-3 15 1 17M7-328c5 8 3 15-1 17M-7-328q7-7 14 0", "none", "#e6b22e", 3.4) +
    `<ellipse cx="-14" cy="-289" rx="3.8" ry="4.6" fill="#241012"/><ellipse cx="14" cy="-289" rx="3.8" ry="4.6" fill="#241012"/><circle cx="-12.8" cy="-291" r="1.5" fill="#ffd27a"/><circle cx="15.2" cy="-291" r="1.5" fill="#ffd27a"/>` +
    caP(o.warm ? "M-24-299q9-7 18-3M24-299q-9-7-18-3" : "M-24-302l18 5M24-302l-18 5", "none", "#a03c18", 5)
  );
};
// the magical horse from the side, facing left: a coat like coal, a mane and tail of embers. run: galloping
const caHorse2 = (o = {}) => {
  const leg = (x, y, d) => caP(d, "url(#k-coat)", CO, 3.4, `transform="translate(${x} ${y})"`),
    hoof = (x, y, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})">${caP("M-13-14H11l4 14H-16z", "#ffb347", CO, 2.8)}</g>`;
  const legs = o.run
    ? leg(0, 0, "M-84-150C-110-130-150-116-176-122L-196-104-186-92C-150-88-104-96-62-118z") + hoof(-196, -92, 50) + leg(0, 0, "M-60-140C-92-104-116-84-150-72L-162-50-150-42C-116-56-70-86-36-120z") + hoof(-160, -38, 40) +
      leg(0, 0, "M98-150C132-126 150-96 184-86L206-62 194-52C160-64 120-84 74-122z") + hoof(206, -46, -44) + leg(0, 0, "M84-140C112-110 128-74 158-56L172-30 158-24C126-44 92-74 58-116z") + hoof(172, -14, -40)
    : leg(0, 0, "M-86-130L-82-70-88-12H-66L-58-72-52-120z") + leg(0, 0, "M84-140L100-84 90-12H112L122-86 122-150z") + leg(0, 0, "M-60-126L-50-70-54-12H-32L-26-72-22-124z") + leg(0, 0, "M58-130L66-76 58-12H80L94-80 100-138z") + [[-76, 0], [102, 0], [-42, 0], [70, 0]].map(([x, y]) => hoof(x, y)).join("");
  return (
    (o.run ? caE(0, 4, 190, 12, "url(#k-shade)") : caE(0, 4, 140, 13, "url(#k-shade)") + caE(0, 0, 170, 40, "url(#k-coal)", 0.5)) +
    // the tail
    caP(o.run ? "M112-196C170-226 214-210 262-226 240-196 226-188 200-184 226-176 240-164 262-160 214-146 160-150 116-172z" : "M116-196C158-204 176-164 166-120 162-92 172-66 184-46 152-52 134-78 134-108 124-94 118-88 108-82 116-120 118-150 108-172z", "url(#k-ember)", "#5a160c", 3.4) + caP(o.run ? "M130-186C170-206 200-196 236-206M134-176C170-178 196-170 226-168" : "M128-184C152-166 150-120 150-88M124-168C136-146 134-124 128-102", "none", "#ffe9a0", 3, 'opacity=".8"') +
    legs +
    // body, neck and head
    caP("M-100-168C-104-214-60-212-20-206 30-200 70-222 112-204 138-190 138-148 116-126 70-104 10-116-30-112-70-108-98-128-100-168z", "url(#k-coat)", CO, 3.6) +
    caP("M-104-150C-124-200-134-240-150-276-160-268-176-262-196-256-206-262-214-254-212-242-208-230-190-232-176-236-166-236-156-240-150-242L-148-176C-146-146-118-126-84-122L-40-190C-64-206-88-246-104-296-116-310-134-304-150-276z", "url(#k-coat)", CO, 3.6) +
    caP("M-134-296L-140-326-120-308zM-114-304L-112-332-98-304z", "url(#k-coat)", CO, 3) +
    caP("M-146-282C-160-272-174-266-190-258-176-252-160-258-148-268z", "#efe0c4", "", 0, 'opacity=".85"') +
    `<g class="a-mane">${caP("M-122-318C-96-322-80-296-72-270-56-262-46-246-46-232-34-226-24-212-22-196-34-196-46-192-54-184-56-204-66-220-78-228-76-250-90-270-104-284-104-298-110-308-122-318z", "url(#k-ember)", "#5a160c", 3.4)}${caP("M-108-308C-92-290-84-262-66-242-54-226-44-212-38-202", "none", "#ffe9a0", 3.4, 'opacity=".85"')}</g>` +
    `<ellipse cx="-152" cy="-262" rx="5" ry="5.6" fill="#ffd27a" stroke="${CO}" stroke-width="2"/><circle cx="-153" cy="-262" r="2.4" fill="#241012"/><circle cx="-204" cy="-250" r="2" fill="#0c0708"/>` + caP("M-208-240q12 2 22-4", "none", "#0c0708", 2.4) +
    caP("M-176-264L-170-238M-172-252L-128-286M-150-244L-128-286", "none", "#a8713f", 4) + `<circle cx="-171" cy="-251" r="4" fill="url(#k-gold)" stroke="${CO}" stroke-width="1.6"/>` +
    caP("M-86-186Q-20-160 90-196M-60-128Q10-130 70-122", "none", "#8a6a70", 2.6, 'opacity=".4"') +
    (o.saddle || o.run ? caP("M-34-212C-30-196 10-190 36-208L50-150Q8-136-32-150z", "url(#k-robe)", CO, 3) + caP("M-32-156Q8-142 48-156", "none", "#e6b22e", 3.4) + caP("M-40-214Q0-190 44-216 30-196-26-196z", "url(#k-hide)", CO, 3) : "")
  );
};
// the masked minstrel: a white mask, a wide hat, small bells on his sleeves and a lute
const caMinstrel = () => {
  const bell = (x, y) => `<circle cx="${x}" cy="${y}" r="5.4" fill="url(#k-gold)" stroke="${CO}" stroke-width="2"/>` + caP(`M${x - 3} ${y + 1}h6`, "none", CO, 1.6);
  return (
    caE(0, 3, 78, 10, "url(#k-shade)") +
    caP("M-26-104L-30-8H-8L0-84 8-8H30L26-104z", "#e9dcc2", CO, 3) + caP("M0-96L6-8H30L26-104z", "url(#k-teal)", CO, 3) + caP("M-32 0q-18-16-34-10 4-12 34-12h26V0zM32 0q18-16 34-10-4-12-34-12H6V0z", "#4a2a52", CO, 3) +
    // a cape, and a coat in two colours
    caP("M-34-206C-66-170-78-90-74-36L-34-60V-190zM34-206C66-170 78-90 74-36L34-60V-190z", "#2c1838", CO, 3) +
    caP("M-34-208q34-16 68 0l10 118-14-10-12 16-18-14-18 14-12-16-14 10z", "url(#k-plum)", CO, 3) + caP("M0-214q18 0 34 6l10 118-14-10-12 16L0-98z", "url(#k-teal)", CO, 3) + [[-6, -190], [-6, -168], [-6, -146]].map(([x, y]) => `<circle cx="${x + 6}" cy="${y}" r="3.6" fill="url(#k-gold)" stroke="${CO}" stroke-width="1.4"/>`).join("") +
    // the lute
    `<g transform="translate(-4 -132) rotate(-28)">${caP("M20-7H112V7H20z", "url(#k-wood)", CO, 3)}${caP("M108-10l30-8 4 10-30 12zM108 10l24 12 6-10-26-8z", "url(#k-wood)", CO, 3)}${caP("M-54 0C-54-32-22-38 26-9V9C-22 38-54 32-54 0z", "#c98a4c", CO, 3.2)}<circle cx="-16" cy="0" r="10" fill="#2a1410" stroke="#e6b22e" stroke-width="2.6"/>${caP("M-44-4H112M-44 0H112M-44 4H112", "none", "#fbf1d6", 1.2)}</g>` +
    // the arms, with bells on wide sleeves
    caP("M-34-204c-26 14-36 44-26 72l34 14 14-20-22-14 14-28z", "url(#k-teal)", CO, 3) + `<g class="a-strum">${caE(-18, -124, 9, 9, "url(#k-skin)")}</g>` + caP("M34-204c24 2 44 20 54 6l12 18-16 20c-24 2-44-8-52-20z", "url(#k-plum)", CO, 3) + caE(84, -180, 9, 9, "url(#k-skin)") +
    bell(-62, -132) + bell(-48, -120) + bell(-32, -112) + bell(104, -176) + bell(94, -160) + bell(80, -154) +
    caP("M-36-206l14 18 10-14 12 18 12-18 10 14 14-18q-36-18-72 0z", "#f3e6cc", CO, 2.6) +
    // the mask: half a smile, and nothing behind the eyes
    caP("M-28-250C-28-282 28-282 28-250 28-226 12-210 0-206-12-210-28-226-28-250z", "#fbf5ea", CO, 3.2) + caP("M-20-252q8-9 16 0-8 6-16 0zM4-252q8-9 16 0-8 6-16 0z", "#120a14") + caP("M-12-230Q2-216 16-234", "none", "#a01f30", 3) + caP("M12-242l4 8-4 8-4-8z", "#a01f30", "", 0, 'opacity=".85"') + caP("M-20-264q8-6 15-2M20-264q-8-6-15-2", "none", "#7a4a86", 2.4) +
    // the hat and its feather
    caP("M-62-262Q0-292 62-262 40-250 0-256-40-250-62-262z", "url(#k-plum)", CO, 3.2) + caP("M-32-268C-32-306 32-306 32-268Q0-280-32-268z", "url(#k-plum)", CO, 3.2) + caP("M-32-270Q0-282 32-270", "none", "#e6b22e", 4) + caP("M24-278C40-320 76-326 96-308 74-306 58-292 38-268z", "url(#k-teal)", CO, 2.8)
  );
};
// guests at the feast: simple people in bright clothes, arms in the air
const caGuest = (a, b, hair, o = {}) =>
  caE(0, 2, 56, 8, "url(#k-shade)") +
  caP(o.skirt ? "M-20-130C-26-80-44-36-56 0H56C44-36 26-80 20-130z" : "M-24-130L-30 0H-6L0-70 6 0H30L24-130z", a, CO, 3) + (o.skirt ? caP("M-52-12q52 14 104 0", "none", "#f2d58a", 4) : "") +
  caP("M-26-172q26-14 52 0l-4 52q-22 8-44 0z", b, CO, 3) +
  caP("M-26-170c-20-10-32-30-36-52l14-4c6 18 16 28 32 34zM26-170c20-10 32-30 36-52l-14-4c-6 18-16 28-32 34z", b, CO, 3) + caE(-56, -230, 7.5, 7.5, o.skin || "#f0bf9f") + caE(56, -230, 7.5, 7.5, o.skin || "#f0bf9f") +
  `<ellipse cy="-200" rx="24" ry="26" fill="${o.skin || "#f4c9ab"}" stroke="${CO}" stroke-width="2.8"/>` + caP("M-26-198c-4-30 12-36 26-36s30 6 26 36c-6-14-14-20-26-20s-20 6-26 20z", hair, CO, 2.8) +
  caP("M-13-200q4-5 8 0M5-200q4-5 8 0", "none", "#241012", 2.6) + caP("M-9-188q9 10 18 0z", "#8a2f3a", CO, 1.6);
// Princess Valerie in a hooded travelling cloak, from behind, walking away
const caValCloak = () =>
  caE(0, 2, 70, 9, "url(#k-shade)") +
  caP("M-26-210C-52-150-66-60-72 0q72 16 144 0C66-60 52-150 26-210z", "url(#k-cape)", CO, 3.4) + caP("M-20-190Q-34-90-40 4M0-200V10M20-190Q34-90 40 4", "none", "#0e1330", 3, 'opacity=".6"') + caP("M-70-14q70 16 140 0", "none", "#e6b22e", 3.4, 'opacity=".85"') +
  caP("M0-286c-34 0-44 30-40 58 2 20 20 30 40 30s38-10 40-30c4-28-6-58-40-58z", "url(#k-cape)", CO, 3.4) + caP("M-22-262q8-14 22-16M24-250q-2 22-14 34", "none", "#8b9bd6", 3, 'opacity=".6"');
// Valerie on the galloping horse (both face left)
const caRider = () =>
  caHorse2({ run: true }) +
  caP("M20-282C70-300 120-276 176-290 150-262 140-250 112-240 140-236 150-222 160-206 110-196 60-206 24-218z", "url(#k-cape)", CO, 3.4) + caP("M40-268C80-276 110-262 146-272M44-236C80-232 110-226 134-218", "none", "#8b9bd6", 3, 'opacity=".5"') +
  caP("M-14-216C-34-190-44-160-36-132L-54-120-40-112-14-126C-4-156 8-180 34-196z", "url(#k-dress)", CO, 3.2) + caP("M-20-284q22-12 42 0l14 76q-28 18-56 4z", "url(#k-dress)", CO, 3.2) + caP("M-16-222q26 8 48-4", "none", "#e6b22e", 5) +
  caP("M-14-272c-26 12-46 30-68 40l6 14c26-6 52-18 76-34z", "url(#k-dress)", CO, 3) + caE(-82, -226, 8, 8, "url(#k-skin)") + caP("M-86-226Q-130-216-168-250", "none", "#6b3f22", 3) +
  // hair in the wind
  caP("M6-346C46-350 60-322 96-326 84-308 74-302 60-300 78-294 88-284 92-272 62-274 34-282 14-296z", "url(#k-hair)", CO, 3.2) + caP("M22-330C44-326 54-312 72-314M24-308C44-304 58-294 70-288", "none", "#f2a56a", 2.6) +
  `<g transform="translate(-4 -314)"><ellipse rx="27" ry="30" fill="url(#k-skin)" stroke="${CO}" stroke-width="3"/>${caP("M-22-14C-14-40 28-40 28 4 18-4 14-16 10-22 0-14-12-14-22-14z", "url(#k-hair)", CO, 3)}${caCrownS(2, -34, 0.95)}<ellipse cx="-16" cy="-2" rx="3.4" ry="4.8" fill="#241012"/><ellipse cx="0" cy="-2" rx="3.4" ry="4.8" fill="#241012"/>${caP("M-22-12l9 3M5-12l-9 3", "none", "#7a2e14", 2.6)}${caP("M-15 13q6 2 11 0", "none", "#8a2f3a", 2.4)}</g>`;

/* ---------- the scenes ---------- */
// a garland of little flags between two points
const caGarland = (x1, y1, x2, y2, sag, n, seed) => {
  const r = caRnd(seed),
    cols = ["#d6304a", "#e6b22e", "#3a7bd5", "#2f9e5b", "#f2e6cc"],
    at = (t) => [(1 - t) ** 2 * x1 + 2 * t * (1 - t) * ((x1 + x2) / 2) + t * t * x2, (1 - t) ** 2 * y1 + 2 * t * (1 - t) * ((y1 + y2) / 2 + sag) + t * t * y2];
  let h = caP(`M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}`, "none", "#4d3020", 3);
  for (let i = 1; i < n; i++) {
    const [x, y] = at(i / n);
    h += caP(`M${n1(x - 11)} ${n1(y)}h22l-11 26z`, cols[(i + ((r() * 2) | 0)) % 5], "#2a1512", 2);
  }
  return h;
};
const caNote = (x, y, s, i, col = "#ffe9a0") =>
  caBit(x - 20 * s, y - 40 * s, 44 * s, 56 * s, caG(x, y, s, caP("M-4 6V-30L16-36V0", "none", col, 4) + caE(-9, 7, 7, 5.4, col) + caE(11, 1, 7, 5.4, col)), "a-note", `--i:${i}`);
// the dark mark of the pact over her heart
const caMark = (x, y, s = 1) => caG(x, y, s, caE(0, 0, 30, 30, "url(#k-redg)") + caP("M0 15c-16-10-20-18-18-25 2-8 13-8 18 0 5-8 16-8 18 0 2 7-2 15-18 25z", "#3a1026", "#ff5a5a", 2) + caP("M-13-4q8-6 13 3t13 3", "none", "#140510", 3));
const caHorseshoe = (h = "") =>
  caP("M-46 60C-92 6-74-70 0-70S92 6 46 60L20 46C46 6 40-34 0-34S-46 6-20 46z", "url(#k-ember)", "#5a160c", 5) + caP("M-52 34C-74-10-52-58 0-58S74-10 52 34", "none", "#fff3cf", 4, 'opacity=".75"') + [[-50, 26], [-57, -8], [-38, -40], [38, -40], [57, -8], [50, 26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#5a160c"/>`).join("") + h;

Object.assign(CA_SCENES, {
  /* 1. the feast for the king who came back. beat 1: he smiles at her, and she feels nothing */
  feast() {
    const candles = [[330, 1], [600, 0.9], [870, 1]].map(([x, s], i) => caG(x, 96, s, caP("M0-96V-20M-70 0Q0 34 70 0", "none", "#5f3a1e", 6) + caP("M-70 0Q0 34 70 0", "none", "url(#k-gold)", 3) + [-70, -35, 0, 35, 70].map((q) => { const y = 17 - (q * q) / 290; return `<rect x="${q - 5}" y="${n1(y - 24)}" width="10" height="24" rx="2" fill="#fbf1d6" stroke="#33191a" stroke-width="2"/>` + caE(q, y - 36, 20, 20, "url(#k-glow)", 0.8) + caP(`M${q} ${n1(y - 46)}q8 12 0 20-8-8 0-20z`, "#ffb347"); }).join(""))).join("");
    const g = (x, y, s, i, h) => caBit(x - 80 * s, y - 250 * s, 160 * s, 262 * s, caG(x, y, s, h), "a-dance", `--i:${i}`);
    return (
      caLayer(caHall("day"), "p2") + caLayer(caGarland(-10, 80, 300, 118, 90, 12, 1) + caGarland(300, 118, 600, 96, 84, 12, 2) + caGarland(600, 96, 900, 118, 84, 12, 3) + caGarland(900, 118, 1210, 80, 90, 12, 4)) +
      caLayer(candles) + caTorch(300, 330) + caTorch(900, 330) +
      // the king on his throne
      caBit(440, 150, 320, 320, caE(600, 300, 155, 150, "url(#k-sun)", 0.9), "n1") + caBit(500, 214, 200, 260, caG(600, 470, 0.72, caKing()), "a-breathe") +
      caLayer(caE(600, 596, 380, 60, "url(#k-glow)", 0.4)) +
      g(300, 520, 0.86, 0, caGuest("url(#k-envoy)", "#f0d9a0", "#6b3f22", { skirt: 1 })) + g(402, 512, 0.86, 1, caGuest("#3f4a7c", "url(#k-robe)", "#241a16")) + g(1010, 506, 0.8, 2, caGuest("#6a4a2c", "#c98a4c", "#8a4b22", { skin: "#c98a62" })) + g(902, 520, 0.86, 3, caGuest("url(#k-dress)", "#f3e6cc", "#d9a04a", { skirt: 1 })) +
      g(120, 604, 1.16, 1, caGuest("#5a3a22", "url(#k-teal)", "#3a2a22", { skin: "#d9a27c" })) + g(250, 624, 1.16, 2, caGuest("url(#k-robe)", "#fbf1d6", "#a8642c", { skirt: 1 })) + g(1090, 606, 1.16, 0, caGuest("url(#k-plum)", "#f2c14e", "#241a16", { skirt: 1, skin: "#c98a62" })) + g(962, 626, 1.16, 3, caGuest("#2f4a3c", "#a01f30", "#6b3f22")) +
      // Valerie, the only one who stands still
      caLayer(caE(752, 640, 150, 34, "url(#k-shade)")) + caBit(632, 300, 240, 366, caG(752, 656, 1.08, caVal({ mood: "still" })), "x1") + caBit(632, 300, 240, 366, caG(752, 656, 1.08, caVal({ mood: "sad" })), "n1") + caBit(712, 420, 80, 80, caMark(752, 462, 0.9), "n1 a-mark2") +
      [[80, 160], [190, 240], [420, 190], [700, 220], [1000, 180], [1130, 250]].map(([x, y], i) => caBit(x - 8, y - 8, 16, 16, `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" fill="${["#d6304a", "#e6b22e", "#3a7bd5"][i % 3]}" transform="rotate(30 ${x} ${y})"/>`, "a-confetti", `--i:${i}`)).join("") + caVig()
    );
  },

  /* 2. the masked minstrel. beat 1: his song shows a forest, beat 2: the song gathers into a light, his gift to her */
  minstrel() {
    const r = caRnd(23);
    const tree = (x, y, s, a, b) => caG(x, y, s, caP("M-14 0C-10-60-16-100-40-140M14 0C10-60 18-104 44-146M-4-60L4-150", "none", "#4a2440", 15) + caP("M-60-120C-116-130-116-206-64-214-60-270 30-284 52-238 108-250 128-180 92-150 84-106 20-112 0-124-20-106-44-108-60-120z", a, "#7a2a5e", 4) + caP("M-70-190Q-50-226-14-222M20-200Q50-214 74-186", "none", b, 5, 'opacity=".8"'));
    let forest = caE(790, 250, 480, 260, "url(#k-rose)") + caE(790, 250, 330, 200, "url(#k-rose)", 0.8) + tree(560, 390, 1.05, "#e86aa4", "#ffd1e6") + tree(1050, 392, 1.1, "#d9548f", "#ffc2de") + tree(690, 366, 0.74, "#f08bb8", "#ffe0ee") + tree(912, 366, 0.74, "#f08bb8", "#ffe0ee");
    // Cupid, far away between the trees
    forest += caG(800, 330, 1.2, caE(0, -50, 70, 70, "url(#k-sun)", 0.9) + caP("M-10-62C-56-104-74-60-54-40-42-28-22-34-10-44zM10-62C56-104 74-60 54-40 42-28 22-34 10-44z", "#fff", "#e08bb0", 2.6) + caP("M-14-60h28l8 50h-44z", "#fff3f8", "#b04a7c", 2.6) + `<circle cy="-76" r="16" fill="#ffe0cc" stroke="#b04a7c" stroke-width="2.6"/>` + caP("M-16-80q4-16 16-16t16 16q-16-8-32 0z", "#e6b22e", "#b04a7c", 2) + caP("M22-74Q52-46 22-14M22-74V-14M4-44H46l-8-6M46-44l-8 6", "none", "#a8700f", 3));
    for (let i = 0; i < 26; i++) forest += caE(r(480, 1110), r(110, 410), r(2, 4.6), r(2, 4), r() < 0.5 ? "#fff" : "#ffd1e6");
    return (
      caLayer(caHall("night"), "p2") + caLayer(`<rect width="1200" height="675" fill="#2a1024" opacity=".4"/>`) + caTorch(300, 330) + caTorch(900, 330) + caLayer(caE(420, 610, 420, 90, "url(#k-glow)", 0.55)) +
      caLayer(forest, "n1 a-dream") +
      caBit(210, 176, 400, 480, caG(390, 640, 1.36, caMinstrel()), "a-sway") +
      caBit(850, 290, 240, 366, `<g transform="translate(970 648) scale(1.06)">${caVal({ mood: "still" })}</g>`, "a-breathe") +
      caNote(520, 330, 1.1, 0) + caNote(600, 280, 0.9, 2) + caNote(300, 250, 0.9, 1) + caNote(660, 380, 1, 3) + caNote(480, 210, 0.8, 4) +
      // five lines of music from the lute to the light, and the notes that travel along them
      caLayer([-16, -8, 0, 8, 16].map((d) => caP(`M452 ${470 + d * 0.4}C560 ${400 + d} 640 ${560 + d} 740 ${480 + d}S830 ${420 + d * 0.4} 862 440`, "none", "#a8f2ea", 2.4, 'opacity=".75"')).join(""), "n2") +
      [0, 1, 2, 3].map((i) => caBit(440, 424, 48, 62, caG(464, 462, 0.95, caP("M-4 6V-30L16-36V0", "none", i % 2 ? "#ffe9a0" : "#eafffb", 4) + caE(-9, 7, 7, 5.4, i % 2 ? "#ffe9a0" : "#eafffb") + caE(11, 1, 7, 5.4, i % 2 ? "#ffe9a0" : "#eafffb")), "n2 a-giftnote", `--i:${i}`)).join("") +
      caBit(752, 330, 220, 220, caE(862, 440, 104, 104, "url(#k-glow)", 0.9) + `<circle cx="862" cy="440" r="33" fill="#1f7f86" stroke="${CO}" stroke-width="3.4"/><circle cx="862" cy="440" r="26" fill="#8fe6e0"/>` + caP("M846 424q6-10 18-10", "none", "#fff", 4) + caG(861, 449, 0.92, caP("M-5 4V-22L13-27V-1", "none", "#123a4a", 4.4) + caE(-10, 5, 7, 5.4, "#123a4a") + caE(8, 0, 7, 5.4, "#123a4a")), "n2 a-gift") +
      caMotes(8, "#ffe9b0", 6) + caVig()
    );
  },

  /* 3. night in the scorched fields: one light is still burning */
  fields() {
    const r = caRnd(37);
    let h = `<rect width="1200" height="675" fill="url(#k-night)"/>` + caBrush(r, 90, -60, 0, 1150, 380, ["#4a5890", "#0a1028", "#5a4a86"], 0.14, 360);
    for (let i = 0; i < 130; i++) h += `<circle cx="${n1(r(0, 1200))}" cy="${n1(r(0, 330))}" r="${n1(r(0.7, 2.3))}" fill="#fff" opacity="${n1(r(3, 10)) / 10}"/>`;
    h += caE(260, 130, 190, 190, "url(#k-moon)") + caE(260, 130, 52, 52, "#eef2ff") + caE(244, 116, 10, 8, "#cdd6f2") + caE(276, 144, 8, 7, "#cdd6f2");
    h += caP("M0 380L120 332 260 368 420 310 560 356 720 300 880 350 1040 312 1200 344V480H0z", "#232c50") + caP("M0 430Q300 372 620 404T1200 388V540H0z", "#1b2138") + caBrush(r, 40, 0, 400, 1150, 480, ["#34406a", "#121728"], 0.25, 160);
    let f = caP("M0 470Q340 420 700 440T1200 430V675H0z", "#2d2024", "#1a1016", 3);
    for (let i = -20; i < 34; i++) f += caP(`M${780 + i * 12} 440L${780 + (i - 6) * 92} 676`, "none", i % 2 ? "#1c1318" : "#4a342e", 4, 'opacity=".5"');
    f += caP("M790 440C760 480 700 500 660 540S520 620 470 676H640C660 620 760 570 780 530S830 470 806 440z", "#6a5040", "#2a1a18", 3) + caBrush(r, 24, 540, 470, 760, 660, ["#8a6a52", "#4a342c"], 0.35, 50);
    for (const [x, y, s] of [[170, 486, 0.9], [284, 474, 0.66], [1010, 470, 0.7]]) f += caRuin(r, x, y, s);
    for (const [x, y, s] of [[90, 560, 2.1], [960, 500, 1.2], [1130, 590, 2.6], [410, 478, 0.9]]) f += caG(x, y, s, caP("M0 0C-4-30 4-50-2-84M-1-46L-24-70M0-60L20-88M-1-30L18-48", "none", "#120a10", 7));
    // the forge on the horizon
    const forge = caP("M770 442v-30l-14 2 16-30h52l16 30-14-2v30z", "#1a1016") + caP("M788 442v-18a10 10 0 0 1 20 0v18z", "#ffb347") + `<rect x="806" y="366" width="10" height="22" fill="#1a1016"/>`;
    return (
      caLayer(h, "p1") + caBit(620, 260, 360, 300, caE(798, 420, 170, 140, "url(#k-glow)"), "a-flick") + caLayer(f, "p3") + caLayer(caE(798, 446, 150, 22, "url(#k-glow)", 0.7) + forge, "p3") + caSmoke(811, 350, 0.34, 0, 6) +
      caBit(520, 330, 200, 300, caG(610, 610, 0.86, caValCloak()), "a-walk") +
      caLayer(caP("M0 650Q200 616 420 640T860 646 1200 624V675H0z", "#120a10") + caGrass(r, 120, 0, 1200, () => 652, "#120a10", 34), "p5") + caMotes(9, "#ffb347", 8) + caVig()
    );
  },

  /* 4. the forge. beat 0: he works, beat 1: Valerie asks, beat 2: he turns to her */
  forge() {
    return (
      caLayer(caSmithy(), "p2") + caBit(90, 300, 350, 300, caE(262, 460, 170, 140, "url(#k-coal)"), "a-flick") + caSmoke(361, 40, 0.6, 0, 6) +
      caBit(800, 240, 480, 390, caG(1050, 620, 1.02, caHorse2()), "a-breathe", "--i:2") + caMotes(7, "#ffb347", 31) +
      // the anvil
      caLayer(caE(420, 616, 90, 12, "url(#k-shade)") + caP("M380 612l10-46h60l10 46z", "url(#k-wood)", "#1a1016", 4) + caP("M344 532h132v16q-26 6-34 22h-44q-6-18-54-22z", "url(#k-steel)", "#1a1016", 4) + caP("M392 530h60", "none", "#ff8a2a", 8) + caP("M400 529h40", "none", "#ffe9a0", 4)) +
      caBit(380, 120, 360, 520, caG(530, 622, 1.1, caSmithF({ arms: "work" })), "x2 a-work") + caLayer([[380, 500], [402, 484], [430, 478], [452, 490], [470, 506], [360, 516]].map(([x, y]) => caP(`M${x} ${y}l${(x - 420) / 5}-14`, "none", "#ffd27a", 4)).join(""), "x2 a-spark") +
      caBit(380, 220, 330, 420, caG(530, 622, 1.1, caSmithF({ arms: "cross" })), "n2 a-breathe") +
      caBit(626, 300, 230, 344, caG(746, 634, 1, caVal({ mood: "brave" })), "n1 a-step") + caVig()
    );
  },

  /* the rule of the second battle: one knight falls, the other strikes twice */
  hammer() {
    const r = caRnd(4),
      X = 500,
      Y = 128,
      q = 104;
    let bg = `<rect width="1200" height="675" fill="url(#k-wallR)"/>` + caBrush(r, 90, -40, 0, 1150, 660, ["#7a4a2c", "#1a0c10"], 0.16, 300) + caE(230, 330, 330, 340, "url(#k-coal)", 0.8);
    bg += `<rect x="${X - 18}" y="${Y - 18}" width="${q * 5 + 36}" height="${q * 4 + 36}" rx="6" fill="#5a1622" stroke="#1a0a10" stroke-width="5"/><rect x="${X - 9}" y="${Y - 9}" width="${q * 5 + 18}" height="${q * 4 + 18}" fill="none" stroke="#e6b22e" stroke-width="3"/>`;
    for (let i = 0; i < 20; i++) bg += `<rect x="${X + (i % 5) * q}" y="${Y + ((i / 5) | 0) * q}" width="${q}" height="${q}" fill="${((i % 5) + ((i / 5) | 0)) % 2 ? "#9b6450" : "#efe5d7"}"/>`;
    const pc = (g, c, y, w) => `<text x="${X + c * q + q / 2}" y="${Y + y * q + q * 0.82}" text-anchor="middle" font-size="90" fill="${w ? "#fffaf2" : "#1d0f0d"}" stroke="${w ? "#2a1512" : "#f3e2d2"}" stroke-width="2.4" style="font-family:'Segoe UI Symbol','Apple Symbols','DejaVu Sans',sans-serif">${g}\uFE0E</text>`,
      sq = (c, y, h, cls) => caBit(X + c * q, Y + y * q, q, q, h, cls);
    const boom = (c, y, cls) => caBit(X + (c - 0.5) * q, Y + (y - 0.5) * q, q * 2, q * 2, caE(X + (c + 0.5) * q, Y + (y + 0.5) * q, q * 0.95, q * 0.95, "url(#k-glow)") + caP(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.283, x = X + (c + 0.5) * q, z = Y + (y + 0.5) * q; return `M${n1(x + Math.cos(a) * 34)} ${n1(z + Math.sin(a) * 34)}L${n1(x + Math.cos(a) * 72)} ${n1(z + Math.sin(a) * 72)}`; }).join(""), "none", "#ffe9a0", 6), cls);
    return (
      caLayer(bg) + caBit(50, 100, 400, 530, caG(240, 610, 1.34, caSmithF({ arms: "cross" })), "a-menace") +
      sq(2, 1, pc("♝", 2, 1, true), "a-hit1") + sq(4, 2, pc("♜", 4, 2, true), "a-hit2") + sq(3, 3, pc("♟", 3, 3, true)) + sq(1, 3, pc("♞", 1, 3, false), "a-knight") +
      boom(2, 1, "a-boom1") + boom(4, 2, "a-boom2") + caVig()
    );
  },

  /* 5. the loan: a glowing horseshoe around her neck */
  horseshoe() {
    const r = caRnd(52);
    return (
      caLayer(`<rect width="1200" height="675" fill="#1c1018"/>` + caE(240, 380, 520, 420, "url(#k-coal)", 0.8) + caBrush(r, 90, -40, 0, 1150, 660, ["#6a3a2a", "#0c060a", "#8a4a2a"], 0.13, 300)) + caMotes(12, "#ffb347", 12) +
      // Valerie, close by
      caLayer(caG(640, 1064, 3, caVal({ mood: "still" })), "a-close") +
      caBit(430, 260, 420, 420, caE(640, 570, 190, 170, "url(#k-glow)"), "a-flick") +
      caBit(500, 380, 280, 260, caP("M590 452Q604 500 626 520M690 452Q676 500 654 520", "none", "#7a4a0c", 9) + caP("M590 452Q604 500 626 520M690 452Q676 500 654 520", "none", "#ffd65a", 5) + caG(640, 580, 0.92, caHorseshoe()), "a-hang") +
      // his hand lets it go
      caBit(780, 420, 430, 260, caP("M1210 520C1100 500 1010 520 940 540L900 510C870 490 830 500 812 524 804 540 820 548 836 542L866 548C840 560 830 578 850 592 880 612 930 620 980 612 1060 620 1140 640 1210 650z", "url(#k-tan)", CO, 6) + caP("M940 540Q920 556 890 552M860 590Q890 594 914 584", "none", "#7a3f22", 5) + caP("M1210 500C1160 494 1110 500 1070 508L1062 628C1110 640 1160 650 1210 660z", "url(#k-hide)", CO, 6) + caP("M1084 520L1078 620", "none", "#e6b22e", 5, 'stroke-dasharray="4 14"'), "a-letgo") + caVig()
    );
  },
  // beat 1: his answer, face to face
  parting() {
    return (
      caLayer(caSmithy(), "p2") + caBit(90, 300, 350, 300, caE(262, 460, 170, 140, "url(#k-coal)"), "a-flick") + caMotes(7, "#ffb347", 31) +
      caBit(560, 240, 420, 390, caG(760, 622, 1.04, `<g transform="scale(-1 1)">${caHorse2({ saddle: 1 })}</g>`), "a-breathe", "--i:2") +
      caBit(930, 300, 230, 344, caG(1050, 634, 1, caVal({ mood: "still" }) + caE(0, -176, 26, 26, "url(#k-glow)") + caP("M-14-206Q0-186 0-184M14-206Q0-186 0-184", "none", "#e6b22e", 2.4) + caG(0, -172, 0.17, caHorseshoe())), "a-breathe") +
      caBit(320, 230, 320, 410, caG(480, 622, 1.1, `<g transform="scale(-1 1)">${caSmithF({ arms: "give", warm: 1 })}</g>`), "a-breathe", "--i:1") + caVig()
    );
  },

  /* 6. the ride at first light. Behind the hills, Placadonis is burning */
  ride() {
    const r = caRnd(71);
    let sky = `<rect width="1200" height="675" fill="url(#k-dusk)"/>` + caBrush(r, 90, -60, 0, 1150, 340, ["#ffe2b8", "#6b4a70", "#e8997a", "#fff0cf"], 0.13, 340) + caE(330, 370, 330, 300, "url(#k-sun)") + caE(330, 372, 50, 50, "#fff6d6");
    const far = caP("M0 400L90 340 200 372 330 320 470 374 620 330 780 380 930 326 1070 372 1200 330V480H0z", "#8a5a72", "", 0, 'opacity=".9"') +
      // the walls and towers of Placadonis, black against the light
      caG(150, 392, 0.9, caP("M-120 0V-46h14v10h14v-10h14v10h12V-96h-8L-58-128l22 32h-8v60h16v-10h14v10h14v-10h12V-140h-8L30-176l24 36h-8v104h14v-10h14v10h14v-10h12V-84h-8l20-28 20 28h-8V0z", "#4a2440") + [[-60, -84], [30, -120], [108, -70]].map(([x, y]) => `<rect x="${x - 3}" y="${y}" width="6" height="10" fill="#ffb347"/>`).join("")) + caE(150, 380, 190, 60, "url(#k-coal)", 0.7) +
      // the hill the town stands on: its crest hides the foot of the walls, its slope runs down into the fields
      caP("M-80 452C-40 420-20 392 40 386 110 378 200 378 262 388 330 398 380 430 470 442 540 450 600 452 660 454V560H-80z", "#5b3448", "#3f2036", 3) + caP("M-40 428C0 400 30 394 60 391M250 393C320 404 360 430 440 444", "none", "#c07a5e", 3, 'opacity=".55"') +
      caP("M150 388C142 404 176 414 168 430S214 452 236 470L286 470C262 448 214 440 204 424S176 402 172 388z", "#8d5f55", "", 0) +
      [[62, 400, 0.9], [96, 412, 1.1], [34, 418, 1], [236, 404, 0.9], [274, 418, 1.1], [320, 430, 1]].map(([x, y, q]) => caG(x, y, q, caP("M-11 0V-10L0-19 11-10V0z", "#43213a") + `<rect x="-3" y="-9" width="5" height="6" fill="#ffb347"/>`)).join("");
    let near = caP("M0 450Q300 400 640 434T1200 416V675H0z", "url(#k-mud)", "#33241a", 3) + caBrush(r, 70, 0, 450, 1150, 650, ["#a8845a", "#4c3626", "#c39a62"], 0.3, 170) + caP("M0 520Q400 486 800 520T1200 516V600Q900 612 560 596T0 610z", "#c9a672", "#7a5a38", 3) + caBrush(r, 40, 0, 524, 1100, 596, ["#e6cc9c", "#a5855a"], 0.35, 120);
    let speed = "";
    for (let i = 0; i < 12; i++) { const x = r(780, 1120), y = r(330, 590); speed += caP(`M${n1(x)} ${n1(y)}h${n1(r(50, 130))}`, "none", "#fff3cf", 3, 'opacity=".6"'); }
    let sp = "";
    for (let i = 0; i < 10; i++) { const x = 850 + i * 26, y = r(380, 560), s = r(4, 9); sp += caBit(x - s, y - s, s * 2, s * 2, caE(x, y, s, s, "#ff8a2a"), "a-trail", `--i:${i}`); }
    return (
      // drawn towards the left and mirrored: on the map the road leads to the right
      `<div class="ly" style="transform:scaleX(-1)">` +
      caLayer(sky, "p1") + caBit(620, 40, 300, 110, caCloud(770, 110, 1.3, "#f0b79a", 0.8), "a-drift", "--i:0") + caLayer(far, "p2") + caSmoke(110, 250, 0.8, 0, 8) + caSmoke(236, 262, 0.7, 1.7, 7) +
      caLayer(near, "p4") + caLayer(speed, "a-speed") + sp + caBit(330, 176, 560, 420, caG(600, 580, 1.08, caRider()), "a-gallop") +
      caLayer(caP("M0 636Q240 604 520 626T1200 614V675H0z", "#2f2419") + caGrass(r, 130, 0, 1200, () => 636, "#2f2419", 32), "p5") + caVig() + "</div>"
    );
  },
});
