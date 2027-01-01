// Deities Chess · Using a deity's power on the board itself, without a menu
//   Horse Smith   click an enemy: the knight takes aim. A second lit enemy strikes both, the same one again takes only it
//   Jester        a diagonal square is a step. The enemy beside him and then the square behind it is a strike
//   Cupid         pull the queen back like a bowstring, away from a pawn in her sight, and let go
//   Minstrel      an enemy next to him hears his story at once. If he could also take it, the first click only asks:
//                 then the Minstrel himself is the story, and the same piece again is the capture
//   Reficul       "Call a shadow" (or his figure beside the board), then the square where the fallen piece returns
// What each of them can do is painted over the board when the piece is chosen (js/aim-scenes.js; a still picture,
// aimHTML, with reduced motion), with one line of help (aimTip).
// The keyboard can't pull a bow, so a square pressed with Enter still opens the old list of choices (clickSq).
/* ---------- what a click means ---------- */
let aim = null; // the first of two clicks: { from, at, k: "horse" | "joker" | "story" }
let calling = false; // Reficul is asked for a shadow
const aimNow = () => (aim && aim.from === sel ? aim : null);
const movesOf = (from) => cur.filter((m) => m.from === from && m.type !== "shadow");
// { play: moves } a move, { aim } the first click of two, { back: 1 } the aim is dropped, { nudge: 1 } the help line is shown again
function aimAct(from, i) {
  const ms = movesOf(from),
    A = aimNow(),
    p = S.board[i],
    foe = !!p && p.c !== S.turn;
  if (A && A.k === "horse") {
    const two = ms.filter((m) => m.type === "horse" && m.to === A.at && m.extra === i);
    if (two.length) return { play: two };
    if (i === A.at) {
      const one = ms.filter((m) => m.type !== "horse" && m.to === i);
      return one.length ? { play: one } : { nudge: 1 };
    }
  }
  if (A && A.k === "joker") {
    const hit = ms.filter((m) => m.type === "joker" && m.cap === A.at && m.to === i);
    if (hit.length) return { play: hit };
    if (i === A.at) return { back: 1 };
  }
  if (A && A.k === "story") {
    if (i === from) return { play: ms.filter((m) => m.type === "story" && m.to === A.at) };
    if (i === A.at) return { play: ms.filter((m) => m.type === "normal" && m.to === i) };
  }
  if (foe) {
    const tale = ms.filter((m) => m.type === "story" && m.to === i);
    if (tale.length) return ms.some((m) => m.type === "normal" && m.to === i) ? { aim: { from, at: i, k: "story" } } : { play: tale };
    if (ms.some((m) => m.type === "horse" && m.to === i)) return { aim: { from, at: i, k: "horse" } };
    if (ms.some((m) => m.type === "joker" && m.cap === i)) return { aim: { from, at: i, k: "joker" } };
  }
  if (A && !foe) return p ? null : { back: 1 };
  const to = ms.filter((m) => m.to === i),
    plain = to.filter((m) => m.type !== "cupid" && m.type !== "joker");
  if (plain.length) return { play: plain };
  if (to.length) return { nudge: 1 };
  return A ? { back: 1 } : null;
}
// the scene of the power goes on from the picture of the aiming (playFx in js/animations.js)
const aimed = (m) => {
  if (["horse", "joker", "cupid", "story", "shadow"].includes(m.type) || (!RM && ["assassin", "escort"].includes(m.type) && AIMFX.open(m.to))) FXS.aimed = { k: m.type, to: m.to, at: performance.now() };
};
// true when the click has been dealt with
function aimClick(i) {
  const a = aimAct(sel, i);
  if (!a) return false;
  if (a.play) {
    aimed(a.play[0]);
    sel = aim = null;
    pick(a.play);
  } else if (a.nudge) aimNudge();
  else {
    aim = a.aim || null;
    if (aim) sfx(aim.k === "horse" ? "aim" : aim.k === "story" ? "lute" : "riffle");
    render();
  }
  return true;
}
function aimNudge() {
  const t = document.querySelector(".aimtip");
  sfx("card");
  if (t && t.animate)
    t.animate(RM ? [{ opacity: 0.3 }, { opacity: 1 }] : [0, -7, 6, -4, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })), 380);
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && calling) callShadow(false);
  else if (e.key === "Escape" && (aimNow() || warned) && !drag) {
    aim = warned = null;
    render();
  }
});

/* ---------- Reficul's Shadow: first he is called, then the square is chosen ---------- */
const shadows = () => (S.phase === "play" && !S.pending && !S.drawOffer && canAct() && S.turn === actor() && !(S.lesson && S.lesson.state !== "play") ? cur.filter((m) => m.type === "shadow") : []);
function callShadow(on) {
  if (on && !shadows().length) return;
  calling = on;
  sel = aim = warned = null;
  sfx(on ? "dread" : "card");
  render();
}
document.addEventListener("click", (e) => {
  const f = e.target.closest && e.target.closest('.rail .fig[data-k="reficul"]');
  if (f && f.dataset.c === S.turn && (calling || shadows().length)) callShadow(!calling);
});

/* ---------- warnings: click one, and the board shows what the other side could do ---------- */
let warned = null; // one of the threats of js/state.js
const WARNSFX = { horse: "aim", joker: "riffle", cupid: "string", assassin: "draw", escort: "clang", martyr: "chime", minstrel: "lute" };
const martyrOn = (i) => S.board[i] && S.board[i].t === "b" && !S.board[i].sh && !S.board[i].sl && has(S, S.board[i].c, "martyr") && !S.pw[S.board[i].c].martyr;
function warnShow(w) {
  const same = warned && w && warned.from === w.from && warned.d === w.d && "" + warned.tg === "" + w.tg;
  warned = same ? null : w;
  sel = aim = null;
  if (warned) sfx(WARNSFX[warned.d]);
  render();
}
// the small mark on a piece in danger, or the piece that threatens, was clicked
const warnAt = (i) => (showWarn() && S.phase === "play" && !S.pending && S.board[i] ? thr[opp(S.board[i].c)].find((t) => t.tg.includes(i)) : null);
const warnFrom = (i) => (showWarn() && S.phase === "play" && !S.pending && S.board[i] ? thr[S.board[i].c].find((t) => t.from === i && !t.quiet) : null);
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest(".wl");
  if (!b) return;
  const me = viewer() || S.turn,
    w = thr[opp(me)].filter((t) => !t.quiet)[+b.dataset.w];
  if (w) warnShow(w);
});

/* ---------- the picture over the board (one unit is one square) ---------- */
const aimXY = (i) => [(flip ? 7 - F(i) : F(i)) + 0.5, (flip ? 7 - R(i) : R(i)) + 0.5];
const AIM = { horse: "#ffb04a", joker: "#c79bff", cupid: "#ff6fa8", minstrel: "#3fd0c9", reficul: "#b79bff" };
const HEART = "M0 .3C-.5-.02-.32-.34-.12-.3-.04-.28 0-.2 0-.16 0-.2.04-.28.12-.3.32-.34.5-.02 0 .3z";
const aimAt = (x, y, h, more = "") => `<g transform="translate(${x} ${y})"${more}>${h}</g>`;
// four corners around a piece that can be chosen
const CORNERS = "M-.43-.25V-.43H-.25M.25-.43H.43V-.25M.43 .25V.43H.25M-.25 .43H-.43V.25";
const corners = (i, more) => aimAt(...aimXY(i), `<g class="aimk"><path class="aimo" d="${CORNERS}"/><path d="${CORNERS}"/></g>`, more);
const badge = (i, n) =>
  aimAt(aimXY(i)[0] + 0.33, aimXY(i)[1] + 0.33, `<circle r=".15" class="aimb"/><text y=".075" text-anchor="middle" font-size=".21">${n}</text>`);
// the sight that closes on the piece aimed at
const scope = (i) =>
  aimAt(
    ...aimXY(i),
    '<g class="aimz"><g class="aimr"><circle r=".41" class="aimo"/><circle r=".41" class="aimc"/><path class="aimc" d="M0-.5V-.31M0 .5V.31M-.5 0H-.31M.5 0H.31"/></g></g>',
  );
// the way of a knight, two squares and then one, with the prints of his shoes
function hoofway(a, b, more) {
  const [x, y] = aimXY(a),
    [u, v] = aimXY(b),
    tall = Math.abs(v - y) > Math.abs(u - x),
    cx = tall ? x : u,
    cy = tall ? v : y,
    ex = tall ? u - Math.sign(u - x) * 0.44 : u,
    ey = tall ? v : v - Math.sign(v - y) * 0.44,
    sx = tall ? x : x + Math.sign(u - x) * 0.42,
    sy = tall ? y + Math.sign(v - y) * 0.42 : y,
    d = `M${sx} ${sy}L${cx} ${cy}L${ex} ${ey}`,
    turn = tall ? (v > y ? 180 : 0) : u > x ? 90 : -90;
  const shoes = [0.25, 0.62].map((q, n) =>
    aimAt(sx + (cx - sx) * q, sy + (cy - sy) * q, `<path class="aimu" style="--n:${n}" transform="rotate(${turn})" d="M-.09 .1C-.16-.03-.09-.13 0-.13S.16-.03 .09 .1"/>`),
  );
  return `<g${more || ""}><path class="aimw" pathLength="1" d="${d}"/><path class="aiml" pathLength="1" d="${d}"/>${shoes.join("")}</g>`;
}
// a dashed arrow from one square to another
function aimArrow(a, b, cls = "", gap = 0.24) {
  const [x, y] = aimXY(a),
    [u, v] = aimXY(b),
    l = Math.hypot(u - x, v - y),
    c = (u - x) / l,
    s = (v - y) / l,
    g = `${x + c * 0.36} ${y + s * 0.36}L${u - c * (gap + 0.06)} ${v - s * (gap + 0.06)}`;
  return `<g class="aimv ${cls}"><path class="aimo" d="M${g}"/><path class="aimd" d="M${g}"/>${aimAt(u - c * gap, v - s * gap, `<path class="aimh" transform="rotate(${(Math.atan2(s, c) * 180) / Math.PI})" d="M.1 0-.1-.12V.12z"/>`)}</g>`;
}
// everything goes dark but these squares
const shade = (on) =>
  `<path class="aims" fill-rule="evenodd" d="M0 0H8V8H0z${on.map((i) => `M${aimXY(i)[0] - 0.5} ${aimXY(i)[1] - 0.5}h1v1h-1z`).join("")}"/>`;
let aimKey = "";
function aimHTML() {
  if (RM && warned) {
    const f = warned.from;
    aimKey = "";
    return `<svg class="aimg still" viewBox="0 0 8 8" style="--c:${DCOL[warned.d]}" aria-hidden="true">${shade([f, ...warned.tg])}${corners(f)}${warned.tg.map((i) => aimArrow(f, i) + scope(i)).join("")}</svg>`;
  }
  if (RM && calling) {
    aimKey = "";
    const to = shadows();
    return `<svg class="aimg still" viewBox="0 0 8 8" style="--c:${AIM.reficul}" aria-hidden="true">${shade(to.map((m) => m.to))}${to.map((m) => corners(m.to)).join("")}</svg>`;
  }
  if (!RM || sel == null || S.phase !== "play") {
    aimKey = "";
    return "";
  }
  const ms = movesOf(sel),
    A = aimNow(),
    of = (k) => ms.filter((m) => m.type === k),
    each = (k, f) => [...new Set(of(k).map(f))];
  let d = "",
    h = "";
  if (A && A.k === "horse") {
    d = "horse";
    const two = of("horse").filter((m) => m.to === A.at);
    h =
      shade([sel, A.at, ...two.map((m) => m.extra)]) +
      hoofway(sel, A.at, ' class="aim1"') +
      two.map((m) => `<g class="aim2" data-b="${m.extra}">${hoofway(A.at, m.extra)}${corners(m.extra)}</g>`).join("") +
      scope(A.at);
  } else if (A && A.k === "story") {
    d = "minstrel";
    h = shade([sel, A.at]) + aimArrow(sel, A.at) + corners(sel) + scope(A.at);
  } else if (A) {
    d = "joker";
    const j = of("joker").find((m) => m.cap === A.at);
    if (j) h = shade([sel, A.at, j.to]) + aimArrow(A.at, j.to) + corners(j.to) + scope(A.at) + badge(j.to, 2);
  } else if (of("story").length) {
    d = "minstrel";
    h = of("story").map((m) => corners(m.to) + aimAt(aimXY(m.to)[0] + 0.33, aimXY(m.to)[1] + 0.33, '<circle r=".15" class="aimb"/><text y=".07" text-anchor="middle" font-size=".2">z</text>')).join("");
  } else if (of("horse").length) {
    d = "horse";
    h = each("horse", (m) => m.to).map((i) => corners(i)).join("");
  } else if (of("joker").length || of("jstep").length) {
    d = "joker";
    h =
      of("jstep").map((m) => aimArrow(sel, m.to, "soft", 0.36) + aimAt(...aimXY(m.to), '<path class="aimh" d="M0-.17 .17 0 0 .17-.17 0z"/>')).join("") +
      of("joker").map((m) => aimArrow(m.cap, m.to, "", 0.36) + corners(m.cap) + badge(m.cap, 1) + badge(m.to, 2)).join("");
  } else if (of("cupid").length) {
    d = "cupid";
    const [x, y] = aimXY(sel),
      [u, v] = aimXY(bestPull());
    h =
      of("cupid").map((m) => cupidSight(sel, m.to)).join("") +
      aimAt(x, y, `<g transform="rotate(${(Math.atan2(v - y, u - x) * 180) / Math.PI})">${bowSvg(-0.1, 0)}<g class="aimp"><path class="aimh" d="M-.98 0-.74-.15V.15z"/><path class="aimd" d="M-.72 0H-.48"/></g></g>`);
  }
  if (!h) {
    aimKey = "";
    return "";
  }
  // drawn again for another reason (a message, the clock): the picture stands still instead of coming in anew
  const k = `${S.log.length}|${sel}|${A ? A.at : ""}`,
    still = k === aimKey || RM;
  aimKey = k;
  return `<svg class="aimg${still ? " still" : ""}" viewBox="0 0 8 8" style="--c:${AIM[d]}" aria-hidden="true">${h}</svg>`;
}
// the way to pull is shown for the pawn that leaves the most room behind the queen
function bestPull() {
  const [x, y] = aimXY(sel),
    room = (p, q) => (q > 0 ? p : q < 0 ? 8 - p : 9),
    far = (i) => {
      const [u, v] = aimXY(i);
      return Math.min(room(x, u - x), room(y, v - y));
    };
  return movesOf(sel)
    .filter((m) => m.type === "cupid")
    .map((m) => m.to)
    .sort((a, b) => far(b) - far(a))[0];
}
const cupidSight = (a, b, lit) => {
  const [x, y] = aimXY(a),
    [u, v] = aimXY(b),
    l = Math.hypot(u - x, v - y),
    g = `M${x + ((u - x) / l) * 0.55} ${y + ((v - y) / l) * 0.55}L${u - ((u - x) / l) * 0.4} ${v - ((v - y) / l) * 0.4}`;
  return `<g class="aimv${lit ? " lit" : ""}">${l > 1.2 ? `<path class="aimd dots" d="${g}"/>` : ""}${corners(b)}${aimAt(u + 0.33, v - 0.33, `<path class="aimq" transform="scale(.55)" d="${HEART}"/>`)}</g>`;
};
function aimTip() {
  if (warned) return aimTipBox(warned.d, `${warned.txt}. <b>${matchMedia("(pointer: coarse)").matches ? "Tap" : "Click"} the board to close.</b>`);
  if (calling) {
    const k = shadows().length;
    return aimTipBox("reficul", `${matchMedia("(pointer: coarse)").matches ? "Tap" : "Click"} ${k > 1 ? "one of the shadows" : "the shadow"} to call it back. It stays for ${SHADE} of your moves. Anywhere else: not now.`);
  }
  if (sel == null || S.phase !== "play") return "";
  const ms = movesOf(sel),
    A = aimNow(),
    any = (k) => ms.some((m) => m.type === k),
    Tap = matchMedia("(pointer: coarse)").matches ? "Tap" : "Click",
    pn = (i) => PN[S.board[i].t].toLowerCase();
  let d, t;
  if (A && A.k === "horse") {
    d = "horse";
    t =
      `${Tap} a second lit piece to strike both.` +
      (ms.some((m) => m.to === A.at && m.type !== "horse") ? ` The ${pn(A.at)} again: take only that one.` : "");
  } else if (A && A.k === "story") {
    d = "minstrel";
    t = `${Tap} the Minstrel to put the ${pn(A.at)} to sleep. The ${pn(A.at)} again: take it.`;
  } else if (A) {
    d = "joker";
    t = `Now ${Tap.toLowerCase()} the square behind the ${pn(A.at)} to take it.`;
  } else if (any("story")) {
    d = "minstrel";
    t = `${Tap} a glowing piece to tell it a story: it sleeps for ${SLEEP} moves.`;
  } else if (any("horse")) {
    d = "horse";
    t = `${Tap} a glowing piece to take aim at it.`;
  } else if (any("joker") || any("jstep")) {
    d = "joker";
    t = [
      any("jstep") ? `<b>Step:</b> ${Tap.toLowerCase()} a diagonal square.` : "",
      any("joker") ? `<b>Strike:</b> ${Tap.toLowerCase()} the enemy beside you (1), then the square behind it (2).` : "",
    ].join(" ");
  } else if (any("cupid")) {
    d = "cupid";
    t = `Pull the queen back, away from a pawn with a heart, and let go to shoot.`;
  } else if (any("assassin")) {
    d = "assassin";
    t = `${Tap} a dagger: the rook goes straight through the piece in its way.`;
  } else if (any("escort")) {
    d = "escort";
    t = `${Tap} a crown: the king rides there with his rook.${any("ghost") ? " A ghost: he glides there." : ""}`;
  } else if (any("ghost")) {
    d = "escort";
    t = `${Tap} a ghost: the king glides to that square.`;
  } else if (any("intercept")) {
    d = "cupid";
    t = `${Tap} a heart: the pawn flies there to shield the queen.`;
  } else if (martyrOn(sel) && S.board[sel].caps > 0) {
    d = "martyr";
    t = "Armed: whoever takes this bishop falls with him. A move without a capture puts the candles out.";
  } else if (martyrOn(sel) && ms.some((m) => S.board[m.to])) {
    d = "martyr";
    t = "Capture with this bishop to light his candles and arm the Martyr.";
  } else return "";
  return aimTipBox(d, t);
}
const aimTipBox = (d, t) => `<div class="aimtip" style="--c:${DCOL[d]}" role="status">${svg(d)}<span>${t}</span></div>`;
// the pointer over the second piece shows which blow it would be
document.addEventListener("pointerover", (e) => {
  if (!aimNow()) return;
  const q = e.target.closest && e.target.closest("#board .sq");
  document.querySelectorAll("#board .aim2").forEach((g) => g.classList.toggle("hot", !!q && g.dataset.b === q.dataset.i));
});

/* ---------- Cupid's bow: the queen that is dragged is the hand on the string ---------- */
const BOW_MIN = 0.55, // how far she must be pulled before the arrow flies, in squares
  BOW_MAX = 2.8, // farther away the string slips, and she is carried like any other piece
  BOW_OFF = (16 * Math.PI) / 180; // how far beside the pawn one may aim
// nx, ny: where the string is held, seen from the middle of the bow, which looks to the right
function bowSvg(nx, ny) {
  const bend = Math.min(1, Math.max(0, -nx - 0.1) / 1.4),
    tx = 0.02 - 0.2 * bend,
    ty = 0.98 - 0.1 * bend,
    limb = `M${tx} ${-ty}C${0.1 + tx} ${-ty * 0.75} .5-.45 .44 0 .5 .45 ${0.1 + tx} ${ty * 0.75} ${tx} ${ty}`;
  return `<g class="bow"><path d="M${tx} ${-ty}L${nx} ${ny}L${tx} ${ty}" stroke="#5a2a10" stroke-width=".05"/><path d="M${tx} ${-ty}L${nx} ${ny}L${tx} ${ty}" stroke="#fff6fb" stroke-width=".028"/>
  <path d="${limb}" stroke="#5a2a10" stroke-width=".15"/><path d="${limb}" stroke="#e09a1e" stroke-width=".105"/><path d="${limb}" stroke="#ffe08a" stroke-width=".04"/>
  <path d="M.45-.13V.13" stroke="#5a2a10" stroke-width=".19"/><path d="M.45-.13V.13" stroke="#c2325f" stroke-width=".14"/></g>`;
}
function bowArrow(nx, ny) {
  const tip = 0.95,
    a = Math.atan2(-ny, tip - nx),
    l = Math.hypot(tip - nx, ny);
  return `<g transform="translate(${nx} ${ny}) rotate(${(a * 180) / Math.PI})"><path d="M0 0H${l - 0.15}" stroke="#5a2a10" stroke-width=".08"/><path d="M0 0H${l - 0.15}" stroke="#fff1d6" stroke-width=".045"/><path d="M.02 0l-.08-.1h.2l.08 .1-.08 .1h-.2z" fill="#ff8fbb" stroke="#8a1840" stroke-width=".02"/><path transform="translate(${l - 0.08} 0) rotate(-90) scale(.5)" d="${HEART}" fill="#ff3f86" stroke="#8a1840" stroke-width=".05"/></g>`;
}
// called while a piece is dragged. True when the arrow points at a pawn: letting go then shoots
function bowDrag(e, over) {
  const shots = drag.pre ? [] : movesOf(drag.from).filter((m) => m.type === "cupid");
  if (!shots.length) return false;
  const [x, y] = aimXY(drag.from),
    k = drag.rect.width,
    px = (e.clientX - drag.sx) / k,
    py = (e.clientY - drag.sy) / k,
    far = Math.hypot(px, py),
    way = Math.atan2(-py, -px);
  let hit = null;
  // a piece under the pointer that she can take is meant to be taken
  if (far >= BOW_MIN && far <= BOW_MAX && !(over >= 0 && S.board[over] && dragTargetOK(over))) {
    for (const m of shots) {
      const [u, v] = aimXY(m.to),
        w = Math.atan2(v - y, u - x),
        o = Math.abs(Math.atan2(Math.sin(w - way), Math.cos(w - way)));
      if (o <= BOW_OFF && (!hit || o < hit.o)) hit = { m, w, o };
    }
  }
  const b = document.getElementById("board");
  if (!RM) AIMFX.bow({ far, way, hit: hit ? hit.m.to : null, w: hit && hit.w }, shots.map((m) => m.to));
  let g = b.querySelector(".bowg");
  if (!g) {
    b.insertAdjacentHTML("beforeend", '<svg class="aimg bowg still" viewBox="0 0 8 8" aria-hidden="true"></svg>');
    g = b.querySelector(".bowg");
    g.style.setProperty("--c", AIM.cupid);
  }
  b.classList.add("bowing");
  const w = hit ? hit.w : way,
    c = Math.cos(-w),
    s = Math.sin(-w),
    nx = Math.min(-0.1, px * c - py * s),
    ny = px * s + py * c;
  g.innerHTML =
    !RM || far > BOW_MAX
      ? ""
      : shots.map((m) => cupidSight(drag.from, m.to, hit && hit.m === m)).join("") +
        aimAt(x, y, `<g transform="rotate(${(w * 180) / Math.PI})">${bowSvg(nx, ny)}${bowArrow(nx, ny)}</g>`, ` opacity="${hit ? 1 : 0.6}"`);
  const was = drag.bow;
  drag.bow = hit ? hit.m.to : null;
  if (hit && was !== drag.bow) sfx("string");
  const t = document.querySelector(".aimtip span");
  if (t) {
    const say = hit ? "<b>Let go to shoot!</b>" : far > BOW_MAX ? "Let go on a square to move the queen there." : "Aim: pull straight away from a pawn with a heart.";
    if (t.innerHTML !== say) t.innerHTML = say;
  }
  return !!hit;
}
function bowEnd() {
  const b = document.getElementById("board");
  if (!b || !b.classList.contains("bowing")) return;
  b.classList.remove("bowing");
  AIMFX.bowOff();
  const g = b.querySelector(".bowg"),
    t = document.querySelector(".aimtip");
  if (g) g.remove();
  if (t) t.outerHTML = aimTip();
}
function bowShoot(d) {
  const m = dragEligible(d.from) && movesOf(d.from).find((x) => x.type === "cupid" && x.to === d.bow);
  if (!m) return;
  aimed(m);
  sel = aim = null;
  play(m);
}
