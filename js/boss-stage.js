// Deities Chess · The boss behind the board (campaign battles on play.html)
//
// In a story battle the boss stands at the far side of the table and looks down on the game. He is a puppet of layers:
// what is behind him, his body, his head (with eyes that follow the pieces), and his two arms, which lie on the table in
// front of the board's far edge. The battle takes place in his own arena, a picture that fills the window.
// He is drawn once when the battle opens and never again: everything after that is css classes (css/boss.css). Between the
// moves he does something of his own every few seconds (BOSS_ACTS), and he answers what happens on the board (bossReact).
// The drawing helpers (caP, caE, ...) are in js/campaign-art.js. y = 0 is the edge of the table, x = 0 the middle of the board.

const BO = "#1c0f12"; // outlines
const BOSS_DEFS = `<svg id="bossdefs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
${caLin("bcl", [[0, "#51435f"], [0.4, "#2f2539"], [1, "#0e0a14"]])}
${caLin("bclb", [[0, "#1d1526"], [1, "#07050b"]])}
${caLin("bskin", [[0, "#d99a6c"], [0.6, "#b87448"], [1, "#7f4427"]])}
${caLin("barm", [[0, "#c98757"], [0.55, "#a7623a"], [1, "#6b3620"]])}
${caLin("bbeard", [[0, "#e0702a"], [0.6, "#b0431b"], [1, "#6d2412"]])}
${caLin("bleather", [[0, "#7d4e30"], [0.6, "#58331f"], [1, "#331c12"]])}
${caLin("blinen", [[0, "#d8c4a0"], [1, "#8e7552"]])}
${caLin("biron", [[0, "#8f96a1"], [0.45, "#5a606b"], [1, "#2c3038"]])}
${caLin("bhorse", [[0, "#3a2a30"], [1, "#150d12"]])}
${caLin("bember", [[0, "#ffe08a"], [0.45, "#ff8a2a"], [1, "#c0301a"]])}
${caRad("coal", [[0, "#ffb347", 0.75], [0.5, "#ff6a2a", 0.3], [1, "#ff6a2a", 0]])}
${caRad("rose", [[0, "#ffc2de", 0.95], [0.45, "#ff7fb4", 0.5], [1, "#c23a86", 0]])}
${caLin("plum", [[0, "#7a4a86"], [0.6, "#553066"], [1, "#331b42"]])}
</defs></svg>`;
// both sides of something symmetrical
const bMir = (h) => h + `<g transform="scale(-1 1)">${h}</g>`;

/* ---------- the Assassin: a hood in the dark, two slits of red light, long fingers of shadow ---------- */
const BOSS_ASSASSIN = {
  back: () =>
    // the cloak spreads out behind the table like torn wings
    bMir(
      caP("M-30-250C-130-262-216-226-292-262-330-280-380-262-452-306-424-250-440-214-476-190-436-188-428-150-448-112-414-120-396-80-420-30-392-40-380 0-386 40H40V-250z", "url(#k-bclb)", "#05030a", 5) +
        caP("M-120-226C-190-190-250-196-330-226M-130-170C-200-130-290-140-384-164M-140-110C-210-70-300-70-380-84", "none", "#3b2d4c", 4, 'opacity=".7"'),
    ) + caE(0, -200, 330, 210, "url(#k-redg)", 0.26),
  body: () =>
    // narrow, sloping shoulders
    caP("M-44-214C-84-192-112-150-140-84-154-50-160-10-160 60H160C160-10 154-50 140-84 112-150 84-192 44-214z", "url(#k-bcl)", "#05030a", 5) +
    caP("M-62-180Q-102-90-108 40M-28-170Q-46-60-42 40M62-180Q102-90 108 40M28-170Q46-60 42 40", "none", "#0a0710", 5, 'opacity=".6"') +
    caP("M-88-172Q-122-120-138-40M88-172Q122-120 138-40", "none", "#7d6b92", 3.4, 'opacity=".55"') +
    // the torn red scarf
    caP("M-62-214Q0-168 62-214L74-176Q0-122-74-176z", "#8c1a2f", "#1a050b", 4.5) + caP("M-56-196Q0-154 56-196", "none", "#d6475a", 3, 'opacity=".6"') +
    caP("M28-164C40-120 28-90 46-44L60-66 70-38C76-90 66-130 60-176z", "#761326", "#1a050b", 4) +
    "",
  head: () =>
    // the hood
    caP("M10-360C-34-336-84-286-88-234-88-196-56-168 0-160 56-168 88-196 88-234 84-292 50-336 10-360z", "url(#k-bcl)", "#05030a", 5.5) +
    caP("M2-304C-38-286-60-256-58-226-52-196-24-180 0-176 24-180 52-196 58-226 60-256 40-286 2-304z", "#030206") +
    caP("M-74-256Q-60-312-4-344M74-250Q64-300 34-328", "none", "#9583ab", 3.6, 'opacity=".6"') +
    caP("M-46-262Q-30-288 0-296M46-262Q32-286 8-296", "none", "#4a1a2c", 3, 'opacity=".8"'),
  eyes: () =>
    caE(-24, -230, 32, 24, "url(#k-redg)") + caE(24, -230, 32, 24, "url(#k-redg)") +
    caP("M-46-246Q-22-240-8-220-32-216-46-246zM46-246Q22-240 8-220 32-216 46-246z", "#ff4343") + caP("M-36-238Q-22-234-15-224-28-224-36-238zM36-238Q22-234 15-224 28-224 36-238z", "#ffd0c4"),
  hands: () =>
    [1, -1].map((d) => `<g transform="scale(${d} 1)">` +
      // a thin sleeve, and fingers that curl over the edge of the table
      caP("M-122-128C-190-116-250-66-290-14L-250 2C-216-40-180-66-126-74z", "url(#k-bcl)", "#05030a", 4.5) +
        caP("M-292-22Q-262-34-236-6L-240 4Q-270-2-300 0z", "#241b2e", "#05030a", 4) +
        caP("M-300-8C-312-4-316 8-318 26L-309 13C-306 6-300 4-294 2zM-286-10C-296-2-298 14-298 34L-288 18C-286 8-282 4-276 2zM-268-10C-276-2-276 14-274 34L-265 18C-264 8-260 4-256 0zM-250-8C-256 0-254 12-248 28L-242 14C-242 6-240 2-238-2z", "#2f2539", "#05030a", 3.4) + "</g>"),
  still: () =>
    // his blades stand in the wood
    `<g transform="translate(-366 -8) rotate(9)">${caP("M-9-150H9L7-14 0 12-7-14z", "url(#k-steel)", "#0b0810", 4)}${caP("M0-144V-6", "none", "#6f7a88", 2.6)}${caP("M-30-158Q0-170 30-158V-146Q0-154-30-146z", "#8c1a2f", "#0b0810", 4)}${caP("M-7-206H7V-164H-7z", "#2a1a2e", "#0b0810", 4)}<circle cy="-212" r="8" fill="url(#k-gold)" stroke="#0b0810" stroke-width="3.4"/></g>` +
    `<g transform="translate(366 -8) rotate(-9)">${caP("M-9-150H9L7-14 0 12-7-14z", "url(#k-steel)", "#0b0810", 4)}${caP("M0-144V-6", "none", "#6f7a88", 2.6)}${caP("M-30-158Q0-170 30-158V-146Q0-154-30-146z", "#8c1a2f", "#0b0810", 4)}${caP("M-7-206H7V-164H-7z", "#2a1a2e", "#0b0810", 4)}<circle cy="-212" r="8" fill="url(#k-gold)" stroke="#0b0810" stroke-width="3.4"/></g>`,
};

/* ---------- the Horse Smith: as broad as a door, with a beard like embers. His horse looks over his shoulder ---------- */
const bHammer = (x, y, rot, s = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${caP("M-8-190H8L11-40H-11z", "url(#k-wood)", BO, 4.4)}${caP("M-9-170H9M-9-158H9M-9-146H9", "none", "#e6b22e", 4)}${caP("M-62-54H50L66-40V-6L50 8H-62z", "url(#k-biron)", BO, 5)}${caP("M-54-46H46M-44-54V8M34-54V8", "none", "#c3cad4", 3.4, 'opacity=".6"')}</g>`;
const BOSS_SMITH = {
  back: () => caE(0, -150, 460, 250, "url(#k-glow)", 0.5),
  // the magical horse; its mane of embers is a layer of its own
  horse: () =>
    `<g transform="translate(330 -150) scale(-1.16 1.16)">` +
    caP("M-150 170C-140 60-100-30-40-92L-52-146-22-118-6-158 10-112C40-98 62-64 92-28 112-6 110 18 92 28 70 38 46 26 26 12 0 40-10 90 0 170z", "url(#k-bhorse)", BO, 5) +
    caP("M24-54q14-10 28 2-14 10-28-2z", "#ffb347", BO, 3.4) + `<circle cx="38" cy="-53" r="4.4" fill="${BO}"/>` + caP("M88-6q8 2 6 11", "none", BO, 4.4) + caP("M58 18q18 6 36-3", "none", BO, 3.6) +
    // the bridle
    caP("M68-56Q72-16 54 24M60-14Q20-30-8-74L-18-112", "none", BO, 11) + caP("M68-56Q72-16 54 24M60-14Q20-30-8-74L-18-112", "none", "#a8713f", 5.4) + `<circle cx="62" cy="-14" r="7.4" fill="url(#k-gold)" stroke="${BO}" stroke-width="3"/>` +
    caP("M8-100C22-92 36-74 46-60 30-64 14-78 4-92z", "#efe0c4", "", 0, 'opacity=".85"') +
    `</g>`,
  mane: () => `<g transform="translate(330 -150) scale(-1.16 1.16)">${caP("M-14-122C-66-132-116-86-132-30L-160-34C-150-10-156 20-172 48L-196 50C-182 74-186 110-206 150L-150 170C-122 120-116 70-96 34L-112 40C-104 8-86-14-74-34L-92-32C-78-54-58-70-40-84L-54-90C-38-102-22-106-6-104z", "url(#k-bember)", "#5a160c", 4.4)}${caP("M-34-110C-84-94-118-40-126 14M-52-86C-90-50-112 20-128 84M-110-20C-130 20-140 70-166 122", "none", "#ffe7a0", 5, 'opacity=".75"')}</g>`,
  body: () =>
    // shoulders, shirt and apron
    caP("M-70-206C-150-206-236-186-262-112-274-70-272-20-268 60H268C272-20 274-70 262-112 236-186 150-206 70-206z", "url(#k-blinen)", BO, 5.5) +
    caP("M-206-168Q-170-130-172 40M206-168Q170-130 172 40", "none", "#6d573a", 4.6, 'opacity=".7"') +
    caP("M-112-202L-126 60H126L112-202 74-206 60-120H-60L-74-206z", "url(#k-bleather)", BO, 5) +
    caP("M-104-190L-116 50M104-190L116 50M-56-108H56", "none", "#c08a54", 3, 'stroke-dasharray="9 8" opacity=".8"') + caP("M-96-40l24 16-8 18M84-66l-18 22 12 14", "none", "#2a160d", 4, 'opacity=".7"') +
    `<circle cx="-92" cy="-176" r="11" fill="url(#k-gold)" stroke="${BO}" stroke-width="4"/><circle cx="92" cy="-176" r="11" fill="url(#k-gold)" stroke="${BO}" stroke-width="4"/>` +
    "",
  head: () =>
    // neck and head
    caP("M-46-214Q0-176 46-214L42-250H-42z", "#8d4f2d", BO, 4.4) +
    caP("M-74-270C-90-280-98-262-92-246-88-232-78-226-68-232zM74-270C90-280 98-262 92-246 88-232 78-226 68-232z", "url(#k-bskin)", BO, 4.4) +
    caP("M-74-286C-78-330-44-354 0-354S78-330 74-286C76-236 54-196 0-192-54-196-76-236-74-286z", "url(#k-bskin)", BO, 5) +
    // the beard, with two braids held by iron rings
    caP("M-78-268C-88-214-78-160-46-132L-52-84-30-104-20-64 0-96 20-64 30-104 52-84 46-132C78-160 88-214 78-268 70-242 58-232 40-230 24-244 12-240 0-232-12-240-24-244-40-230-58-232-70-242-78-268z", "url(#k-bbeard)", BO, 5) +
    caP("M-62-222Q-52-170-28-140M-36-214Q-28-170-10-132M0-206V-120M36-214Q28-170 10-132M62-222Q52-170 28-140", "none", "#ffb35a", 4, 'opacity=".5"') +
    `<g fill="url(#k-biron)" stroke="${BO}" stroke-width="3.4"><rect x="-54" y="-118" width="20" height="12" rx="4"/><rect x="34" y="-118" width="20" height="12" rx="4"/><rect x="-11" y="-108" width="22" height="13" rx="4"/></g>` +
    caP("M-20-204Q0-213 20-204", "none", "#3a120c", 5) + caP("M-52-226C-30-248-12-240 0-230 12-240 30-248 52-226 34-216 14-216 0-222-14-216-34-216-52-226z", "url(#k-bbeard)", BO, 4) +
    caP("M-12-272Q-24-244-14-238 0-230 14-238 24-244 12-272", "url(#k-bskin)", BO, 3.8) +
    // a leather cap with a horseshoe
    caP("M-80-296C-80-344-46-366 0-366S80-344 80-296Q40-318 0-318T-80-296z", "url(#k-bleather)", BO, 5) + caP("M-72-302Q-36-326 0-326T72-302", "none", "#c08a54", 3, 'stroke-dasharray="8 7"') +
    caP("M-14-358C-22-344-20-326-10-322L-7-329C-12-334-12-344-8-352-4-357 4-357 8-352 12-344 12-334 7-329L10-322C20-326 22-344 14-358 6-366-6-366-14-358z", "url(#k-gold)", BO, 2.8) +
    // soot and the glow of the forge
    caE(-50, -250, 13, 7, "#5a2a18", 0.4) + caE(54, -282, 9, 6, "#5a2a18", 0.4),
  eyes: () =>
    `<ellipse cx="-30" cy="-275" rx="15" ry="10" fill="#fff2dc" stroke="${BO}" stroke-width="3.4"/><ellipse cx="30" cy="-275" rx="15" ry="10" fill="#fff2dc" stroke="${BO}" stroke-width="3.4"/>`,
  pupils: () => `<circle cx="-30" cy="-272" r="6.6" fill="#ff8a2a"/><circle cx="30" cy="-272" r="6.6" fill="#ff8a2a"/><circle cx="-30" cy="-272" r="3.6" fill="${BO}"/><circle cx="30" cy="-272" r="3.6" fill="${BO}"/>`,
  lids: () => `<g fill="#b87448" stroke="${BO}" stroke-width="3.4"><ellipse cx="-30" cy="-275" rx="16" ry="11"/><ellipse cx="30" cy="-275" rx="16" ry="11"/></g>` + caP("M-44-272Q-30-264-16-272M16-272Q30-264 44-272", "none", BO, 4),
  brow: () => caP("M-60-298Q-34-306-8-284L-10-274Q-34-290-58-286zM60-298Q34-306 8-284L10-274Q34-290 58-286z", "#a03c18", BO, 3.4),
  hands: () => {
    const arm =
      caP("M-262-140C-306-124-340-74-340-24L-258 2C-244-30-222-50-196-66z", "url(#k-barm)", BO, 5.5) + caP("M-300-104Q-314-70-308-34M-276-92Q-262-70-270-40", "none", "#6b3620", 4, 'opacity=".6"') +
      caP("M-340-58L-254-34-250-10-342-32z", "url(#k-bleather)", BO, 4.6) + caP("M-334-46L-258-24", "none", "#e6b22e", 3.4, 'stroke-dasharray="3 12" stroke-linecap="round"');
    const fist = (x) =>
      caP(`M${x - 48}-20C${x - 52}-46 ${x + 40}-52 ${x + 46}-20L${x + 44} 12H${x - 46}z`, "url(#k-bskin)", BO, 5) +
      [-34, -12, 10, 31].map((d) => `<rect x="${x + d - 11}" y="-12" width="21" height="32" rx="9.5" fill="url(#k-bskin)" stroke="${BO}" stroke-width="4"/>`).join("");
    return [arm + bHammer(-298, -14, -6, 1) + fist(-298), `<g transform="scale(-1 1)">${arm}</g>` + fist(298)];
  },
};

const BOSS_FIG = { assassin: BOSS_ASSASSIN, smith: BOSS_SMITH };

/* ---------- the stage ---------- */
const BOSS_ARENA = { assassin: () => caHall("night"), smith: () => caSmithy() };
// what moves in the arena: torches and mist in the hall, the fire and its smoke at the forge
const bTorch = (x, y) =>
  caBit(x - 110, y - 130, 220, 220, caE(x, y - 20, 108, 108, "url(#k-glow)"), "ar-glow") +
  caBit(x - 20, y - 66, 40, 96, caP(`M${x - 6} ${y - 8}h12l-3 34h-6z`, "url(#k-wood)", "#2a1512", 2.4) + caP(`M${x - 11} ${y - 14}h22v8h-22z`, "url(#k-steel)", "#2a1512", 2.4)) +
  caBit(x - 18, y - 60, 36, 50, caP(`M${x} ${y - 58}c14 16 16 30 8 44h-16c-10-14-4-22 0-30 2 6 4 8 6 8-2-8 0-14 2-22z`, "#ff9a2a") + caP(`M${x} ${y - 38}c8 10 8 16 4 24h-8c-5-8-1-14 4-24z`, "#ffe7a0"), "ar-flame");
const bPuffs = (x, y, n, cls, r) => [...Array(n)].map((_, i) => caBit(x - r, y - r, r * 2, r * 2, caE(x, y, r, r, "url(#k-puff)"), cls, `--i:${i};--n:${n}`)).join("");
const BOSS_ALIVE = {
  assassin: () => bTorch(300, 370) + bTorch(900, 370) + bTorch(4, 370) + bTorch(1196, 370) + [0, 1, 2].map((i) => caBit(-200 + i * 420, 470, 800, 230, caE(200 + i * 420, 585, 400, 110, "url(#k-puff)", 0.5), "ar-mist", `--i:${i}`)).join(""),
  smith: () =>
    caBit(20, 330, 480, 330, caE(260, 495, 238, 163, "url(#k-glow)"), "ar-glow") +
    caBit(180, 440, 164, 104, caP("M186 542q8-44 26-44 4-34 26-26 8-46 30-28 14-26 32-2 24-6 24 34 18 14 16 66z", "#ff8a2a"), "ar-flame") +
    caBit(200, 460, 124, 84, caP("M206 542q10-36 24-30 6-32 24-22 14-34 30-6 20-4 22 24 14 8 12 34z", "#ffe08a"), "ar-flame ar-f2") +
    bPuffs(361, 34, 6, "ar-smoke", 46) + bPuffs(1060, 268, 5, "ar-smoke ar-far", 22),
};
const bossSvg = (cls, h) => `<svg class="bl ${cls}" viewBox="${cls === "bback" ? "-700 -400 1400 400" : "-520 -400 1040 400"}" aria-hidden="true">${h}</svg>`;
let bossKey = null,
  bossT = 0;
// called whenever the board is drawn: puts the boss up, keeps his nameplate and his eyes up to date, or takes him away
function bossStage() {
  const who = S.camp && S.bot && BOSS_FIG[S.bot.who] ? S.bot.who : null,
    key = who && S.gid;
  if (key !== bossKey) {
    bossKey = key;
    document.querySelectorAll("#boss, #bosshands, #arena").forEach((e) => e.remove());
    document.body.classList.toggle("bossfight", !!who);
    if (who) bossUp(who);
  }
  if (!who) return;
  // the theme's moving background stays off: the arena fills the window
  if (bossStage.bg !== who) {
    bossStage.bg = who;
    BG.set(null);
    BG.set = () => {};
  }
  const b = $("#boss"),
    c = S.bot.c;
  $("#bossname").innerHTML = `<b>${BotName()}</b><span>${botElo(S.bot)} Elo</span>${capHTML(c)}`;
  // his eyes rest on the piece you hold, or on the last move
  const at = sel != null ? sel : S.last ? S.last.to : I(4, 3),
    n = flip ? 63 - at : at;
  b.style.setProperty("--ex", ((F(n) - 3.5) / 3.5).toFixed(2));
  b.style.setProperty("--ey", (R(n) / 7).toFixed(2));
  const over = S.phase === "over",
    fell = over && outcome(S) === opp(c);
  for (const e of [b, $("#bosshands")]) {
    e.classList.toggle("think", !over && S.turn === c);
    e.classList.toggle("fell", fell);
    e.classList.toggle("won", over && outcome(S) === c);
  }
}
function bossUp(who) {
  if (!$("#bossdefs")) document.body.insertAdjacentHTML("beforeend", CA_DEFS + CA3_DEFS + CA5_DEFS + BOSS_DEFS);
  const f = BOSS_FIG[who],
    r = caRnd(9),
    lay = (cls, k) => (f[k] ? bossSvg(cls, f[k]()) : ""),
    arms = f.hands();
  document.body.insertAdjacentHTML(
    "afterbegin",
    `<div id="arena" class="ar-${who}" aria-hidden="true"><div class="acover"><svg viewBox="0 0 1200 675">${(BOSS_ARENA[campB().arena] || BOSS_ARENA[who])()}</svg></div><div class="adim"></div><div class="acover">${(BOSS_ALIVE[campB().arena] || BOSS_ALIVE[who])()}</div></div>`,
  );
  let sparks = "",
    burst = "";
  for (let i = 0; i < 14; i++) sparks += `<i class="bspark" style="left:${n1(r(4, 96))}%;--i:${i};--dx:${n1(r(-60, 60))}px"></i>`;
  for (let i = 0; i < 12; i++) burst += `<i style="--dx:${n1(r(-120, 120))}px;--dy:${n1(r(-130, -30))}px"></i>`;
  $(".game").insertAdjacentHTML(
    "afterbegin",
    `<div id="boss" class="bossf b-${who}"><div class="bin">${lay("bback", "back")}` +
      (f.horse ? `<div class="bhorse">${lay("bback", "horse")}${lay("bback bmane", "mane")}<i class="bsteam"></i><i class="bsteam bs2"></i></div>` : "") +
      `<div class="blean"><div class="bsway">${lay("bbody", "body")}<div class="bhead">${lay("bface", "head")}${lay("beyes", "eyes")}${lay("bpup", "pupils")}${lay("blid", "lids")}${lay("bbrow", "brow")}</div></div></div>${sparks}</div></div>` +
      `<div id="bosshands" class="bossf b-${who}"><div class="bledge"></div>${lay("bstill", "still")}<div class="bhands">${bossSvg("barm bal", arms[0])}${bossSvg("barm bar", arms[1])}</div><div class="bburst">${burst}</div><div class="bplate" id="bossname"></div></div>`,
  );
  bossIdle(4200);
}
/* ---------- between the moves ---------- */
// what each boss does by himself while the game goes on, and for how long (css: .act-<name>)
const BOSS_ACTS = {
  assassin: { tilt: 2600, drum: 1700, loom: 2800, fade: 2400, cloak: 2200 },
  smith: { hammer: 1900, knock: 1500, horse: 2200, close: 2700, look: 2600 },
};
let bossI = 0,
  bossLast = "";
const bossEls = () => [$("#boss"), $("#bosshands")].filter(Boolean);
const bossMoods = ["strike", "gloat", "hurt", "slam", "threat"];
function bossClear() {
  for (const e of bossEls()) e.classList.remove(...bossMoods, ...Object.keys(BOSS_ACTS[S.bot.who] || {}).map((k) => "act-" + k));
}
function bossDo(k, ms) {
  clearTimeout(bossT);
  bossClear();
  for (const e of bossEls()) {
    void e.offsetWidth;
    e.classList.add(k);
  }
  bossT = setTimeout(() => S.bot && bossClear(), ms);
}
function bossIdle(ms) {
  clearTimeout(bossI);
  if (RM) return;
  bossI = setTimeout(() => {
    const b = $("#boss");
    if (!b) return;
    const busy = bossMoods.some((k) => b.classList.contains(k));
    if (!busy && S.phase === "play" && !(typeof REST !== "undefined" && REST.on)) {
      const A = BOSS_ACTS[S.bot.who],
        pool = Object.keys(A).filter((k) => k !== bossLast),
        k = (bossLast = pool[(Math.random() * pool.length) | 0]);
      bossDo("act-" + k, A[k]);
    }
    bossIdle(3600 + Math.random() * 3200);
  }, ms);
}
// he answers what happens on the board: f is the effect of the last move (js/animations.js)
function bossReact(f) {
  if (!$("#boss") || !f || S.phase === "over") return;
  const me = S.bot.c;
  let k = null;
  if (["assassin", "horse", "escort", "cupid", "joker"].includes(f.k) && f.c === me) k = "strike";
  else if (f.martyr && f.martyr.vc === me) k = "strike"; // his armed bishop took its killer along
  else if (f.c === me && f.check) k = "threat";
  else if (f.c === me && f.captured) k = "gloat";
  else if (f.c && f.c !== me && f.check) k = "slam";
  else if (f.c && f.c !== me && f.captured) k = "hurt";
  if (!k) return;
  bossDo(k, 1700);
  bossIdle(4600);
  // the table shakes when something heavy lands on it
  if ((k === "strike" || k === "slam") && !RM) {
    document.body.classList.remove("bjolt");
    void document.body.offsetWidth;
    document.body.classList.add("bjolt");
    setTimeout(() => document.body.classList.remove("bjolt"), 1300);
  }
}
