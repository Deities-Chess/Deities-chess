// Deities Chess · The campaign (campaign.html): the map of Valerie's road and the storybook
//   campaign.html           the map
//   campaign.html?after=1   opens chapter one where its battle ended (after=2: chapter two)

/* ---------- the story itself is in js/campaign-story.js ---------- */
for (const c of CHAPTERS) {
  c.fight = c.pages.findIndex((p) => p.battle);
  c.after = c.pages.findIndex((p) => p.after);
}
// chapters that can be opened: those finished, and the next one if it is written
const openCh = (i) => i < CHAPTERS.length && i <= campGet().ch;

// sounds that only the story uses
Object.assign(SFX, {
  thunder() {
    noise(0, 0.12, { g: 0.5, f: 900, to: 200, q: 0.5 });
    noise(0.08, 2.4, { g: 0.6, type: "lowpass", f: 240, to: 50, q: 0.6 });
    noise(0.7, 1.9, { g: 0.35, type: "lowpass", f: 160, to: 45, q: 0.6 });
  },
  wind() {
    noise(0, 2.6, { g: 0.12, f: 300, to: 900, q: 3 });
    noise(1.4, 2.4, { g: 0.1, f: 820, to: 240, q: 3 });
  },
  clang() {
    tone(1480, 0, 0.7, { type: "triangle", g: 0.12, to: 1440 });
    tone(2650, 0, 0.45, { g: 0.05 });
    noise(0, 0.05, { g: 0.25, f: 3000 });
  },
  dread() {
    [55, 58.3, 82].forEach((f, i) => tone(f, i * 0.12, 2.8, { type: "sawtooth", g: 0.07, a: 0.7 }));
    noise(0, 2.4, { g: 0.12, type: "lowpass", f: 200, to: 90, q: 1 });
  },
  bells() {
    [523, 659, 784, 659, 1047].forEach((f, i) => tone(f, i * 0.26, 1.5, { type: "triangle", g: 0.09 }));
  },
  jingle() {
    for (let i = 0; i < 7; i++) tone(2500 + ((i * 733) % 900), i * 0.09, 0.32, { g: 0.05 });
  },
  lute() {
    [220, 330, 440, 523, 440, 330, 247, 370, 494, 587, 494, 370].forEach((f, i) => tone(f, i * 0.24, 0.9, { type: "triangle", g: 0.1 }));
  },
  anvil() {
    tone(1980, 0, 0.8, { type: "triangle", g: 0.09, to: 1960 });
    tone(3170, 0, 0.5, { g: 0.04 });
    noise(0, 0.04, { g: 0.22, f: 3600 });
  },
  neigh() {
    tone(760, 0, 0.9, { type: "sawtooth", g: 0.05, to: 1150 });
    tone(1100, 0.32, 0.9, { type: "sawtooth", g: 0.05, to: 420 });
    noise(0.9, 0.4, { g: 0.1, f: 900, to: 400 });
  },
  gallop() {
    for (let i = 0; i < 6; i++) for (const d of [0, 0.1, 0.2]) noise(i * 0.42 + d, 0.07, { g: 0.24, type: "lowpass", f: 320, to: 90 });
  },
  arrow() {
    noise(0, 0.5, { g: 0.2, f: 2600, to: 700, q: 3 });
  },
  arrows() {
    for (let i = 0; i < 6; i++) noise(i * 0.17, 0.4, { g: 0.12, f: 2400 - i * 120, to: 700, q: 3 });
  },
  thud() {
    noise(0, 0.35, { g: 0.5, type: "lowpass", f: 260, to: 60, q: 0.7 });
    tone(90, 0, 0.4, { g: 0.16, to: 48 });
  },
  gate() {
    for (let i = 0; i < 6; i++) noise(i * 0.11, 0.09, { g: 0.16, f: 700, q: 2 });
    noise(0.7, 0.8, { g: 0.6, type: "lowpass", f: 200, to: 50, q: 0.6 });
    tone(130, 0.7, 0.9, { type: "triangle", g: 0.12, to: 118 });
  },
  steps() {
    for (let i = 0; i < 4; i++) {
      noise(i * 0.42, 0.09, { g: 0.26, type: "lowpass", f: 420, to: 120 });
      tone(1900 + (i % 2) * 240, i * 0.42, 0.18, { type: "triangle", g: 0.025 });
    }
  },
  clap() {
    noise(0, 0.07, { g: 0.4, f: 1500, q: 0.9 });
    noise(0.05, 0.5, { g: 0.07, f: 900, q: 0.8 });
  },
  scratch() {
    for (let i = 0; i < 9; i++) noise(i * 0.2, 0.13, { g: 0.13, f: 2600 + (i % 3) * 700, q: 2.4 });
  },
});

/* ---------- the map ---------- */
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "✦"],
  LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>';
const NUM = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];
const BONUS = 8, // the bonus story is the ninth in the list, and hidden until the campaign is finished
  chName = (i) => (i === BONUS ? "Bonus story" : `Chapter ${NUM[i]}`),
  stops = () => CAMP_STOPS.slice(0, campGet().ch >= BONUS ? BONUS + 1 : BONUS);
function mapNote(i) {
  const s = CAMP_STOPS[i],
    C = CHAPTERS[i],
    c = campGet(),
    open = openCh(i);
  $("#mnote").innerHTML = open
    ? `<div><b>${chName(i)} · ${C.t}</b><p>${c.ch > i ? "Finished. Open the book again whenever you like." : i === BONUS ? "The story is over, but one of them has not told his side yet." : i ? `The road leads on: ${s.n}. Open the book to continue.` : "Hadevlnyia is waiting. Open the book to begin."}</p></div><button class="btn pri" type="button" id="mopen">Open the book</button>`
    : `<div><b>Chapter ${NUM[i]} · ${s.n}</b><p>${i === c.ch ? "The road leads on, but this chapter is still being written." : s.d + (C ? " Finish the chapter before it first." : " This chapter is still locked.")}</p></div>`;
  if (open) $("#mopen").onclick = () => openStory(i, 0);
  document.querySelectorAll("#mlist button").forEach((b, k) => b.setAttribute("aria-current", k === i));
}
function pickStop(i) {
  mapNote(i);
  if (openCh(i)) return openStory(i, 0);
  sfx("card");
}
// the chapter the road has reached
const nextCh = () => Math.min(campGet().ch, stops().length - 1);
function drawMap() {
  const c = campGet(),
    // she waits where the next chapter begins; after the last one she is home again
    here = CAMP_STOPS[c.ch < BONUS ? c.ch : 0],
    figure = (cls, [dx, dy], box, art) => `<svg class="mval ${cls}" style="${campAt(here.x + dx, here.y + dy)}" viewBox="${box}" aria-hidden="true">${art}</svg>`;
  // the land itself is put in only once
  if (!$("#mover"))
    $("#cmap").innerHTML = campMapArt() + campMapLife() + `<i class="mshade" style="top:4%"></i><i class="mshade" style="top:56%;animation-delay:-24s"></i><div id="mover"></div>`;
  $("#mover").innerHTML =
    campHaze(c.ch) +
    `<svg class="mapnow" viewBox="0 0 ${CAMP_W} ${CAMP_H}" aria-hidden="true">${CAMP_ROADS.map((d, i) => caP(d, "none", i < c.ch ? "#8e1f2a" : "#4a2f1a", i < c.ch ? 8 : 4, `stroke-dasharray="${i < c.ch ? "20 16" : "3 17"}"${i < c.ch ? "" : ' opacity=".7"'}`)).join("")}</svg>` +
    (CAMP_HORSE[Math.min(c.ch, 8)] ? figure("mhorse", CAMP_STAND.horse, "-220 -335 420 345", caHorse2({ saddle: 1 })) : "") +
    figure("", CAMP_STAND.val, "-80 -325 160 335", caVal()) +
    stops().map((s, i) => {
      const o = openCh(i);
      return `<button class="mstop ${o ? "open" : "lock"}${o && i === c.ch ? " next" : ""}${i < c.ch ? " done" : ""}" data-stop="${i}" type="button" style="${campAt(s.x, s.y)}" aria-label="${chName(i)}: ${s.n}${o ? "" : ", locked"}"><i>${o ? ROMAN[i] : LOCK}</i><b>${o ? CHAPTERS[i].t : s.n}</b></button>`;
    }).join("");
  $("#mlist").innerHTML = stops().map(
    (s, i) => `<li><button type="button" class="${openCh(i) ? "" : "lock"}" title="${s.n}" aria-label="Show on the map: ${chName(i)}, ${s.n}">${ROMAN[i]}</button></li>`,
  ).join("");
  document.querySelectorAll("[data-stop]").forEach((b) => (b.onclick = () => pickStop(+b.dataset.stop)));
  // the numbers below the map take you to a place
  document.querySelectorAll("#mlist button").forEach(
    (b, i) =>
      (b.onclick = () => {
        mapNote(i);
        VIEW.show(i);
        sfx("card");
      }),
  );
  const own = campOwn();
  $("#cmpd").innerHTML = own.length
    ? `<span>Valerie's deities</span>${own.map((d) => `<span title="${DEI[d].n}">${figSvg(d)}</span>`).join("")}`
    : "<span>Valerie has no deities yet</span>";
}

/* ---------- looking around ----------
   The map is about three times as wide and high as the window. With a mouse it moves when the pointer nears an edge;
   it can also be dragged (that is how phones do it), scrolled, or moved with the arrow keys.
   The loop below only runs while something is really moving. */
const VIEW = (() => {
  const EDGE = 0.24, // how much of the window, from each side, moves the map
    FAST = 1100; // pixels a second at the very edge
  let x = 0,
    y = 0,
    s = 1,
    W = 0,
    H = 0,
    vx = 0,
    vy = 0,
    tx = 0,
    ty = 0,
    goal = null,
    drag = null,
    raf = 0,
    last = 0,
    idle = 0;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  function put(a, b) {
    x = cl(a, 0, Math.max(0, CAMP_W * s - W));
    y = cl(b, 0, Math.max(0, CAMP_H * s - H));
    $("#cmap").style.transform = `translate3d(${-x}px,${-y}px,0)`;
  }
  function fit() {
    const v = $("#cmapv"),
      cx = (x + W / 2) / s,
      cy = (y + H / 2) / s;
    if (!v.clientWidth) return;
    W = v.clientWidth;
    H = v.clientHeight;
    s = Math.max(W / 1600, H / (W < H ? 1200 : 1000));
    $("#cmap").style.width = `${CAMP_W * s}px`;
    $("#cmap").style.height = `${CAMP_H * s}px`;
    put(cx * s - W / 2, cy * s - H / 2);
  }
  function tick(t) {
    raf = 0;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    if (goal) {
      const k = 1 - Math.exp(-dt * 5);
      put(x + (goal[0] - x) * k, y + (goal[1] - y) * k);
      if (Math.hypot(goal[0] - x, goal[1] - y) < 0.6) goal = null;
    } else if (!drag) {
      const k = 1 - Math.exp(-dt * 7),
        ox = x,
        oy = y;
      vx += (tx - vx) * k;
      vy += (ty - vy) * k;
      put(x + vx * dt, y + vy * dt);
      if (Math.abs(x - ox) + Math.abs(y - oy) < 0.02 && Math.hypot(tx - vx, ty - vy) < 40) return void (vx = vy = 0); // at the border, or standing still
    }
    if (goal || (!drag && Math.hypot(vx, vy, tx, ty) > 4)) go();
  }
  function go() {
    if (raf) return;
    if (!last || performance.now() - last > 100) last = performance.now();
    raf = requestAnimationFrame(tick);
  }
  function stop() {
    tx = ty = vx = vy = 0;
  }
  // the small moving pieces rest when nobody has touched the map for a while
  function stir() {
    $("#cmapv").classList.remove("rest");
    clearTimeout(idle);
    idle = setTimeout(() => $("#cmapv").classList.add("rest"), 20000);
  }
  function to(a, b, now) {
    stop();
    a = cl(a, 0, Math.max(0, CAMP_W * s - W));
    b = cl(b, 0, Math.max(0, CAMP_H * s - H));
    if (now || still()) return put(a, b);
    goal = [a, b];
    go();
  }
  const show = (i, now) => to(CAMP_STOPS[i].look[0] * s - W / 2, CAMP_STOPS[i].look[1] * s - H / 2, now);
  function boot() {
    const v = $("#cmapv"),
      push = (p, size) => {
        const e = Math.min(280, size * EDGE),
          d = p < e ? p / e - 1 : p > size - e ? 1 - (size - p) / e : 0;
        return Math.sign(d) * Math.abs(d) ** 1.5 * FAST;
      };
    document.querySelector(".cmp").addEventListener("pointermove", (e) => {
      stir();
      if (drag) {
        const dx = e.clientX - drag.x,
          dy = e.clientY - drag.y;
        if (!drag.on && Math.hypot(dx, dy) < 7) return;
        if (!drag.on) (drag.on = true), v.setPointerCapture(e.pointerId), v.classList.add("drag");
        const t = performance.now(),
          k = Math.max(8, t - drag.t);
        vx = (-(e.clientX - drag.lx) / k) * 1000;
        vy = (-(e.clientY - drag.ly) / k) * 1000;
        Object.assign(drag, { lx: e.clientX, ly: e.clientY, t });
        return put(drag.a - dx, drag.b - dy);
      }
      if (e.pointerType !== "mouse") return;
      // over a button or a place the map holds still, so it can be clicked
      const hold = e.target.closest("button, a, .mnote");
      tx = hold ? 0 : push(e.clientX, innerWidth);
      ty = hold ? 0 : push(e.clientY, innerHeight);
      if (tx || ty) (goal = null), $("#mhint").classList.add("gone");
      if (tx || ty || vx || vy) go();
    });
    v.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      goal = null;
      stop();
      drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, a: x, b: y, t: performance.now(), on: false };
    });
    const up = () => {
      if (!drag) return;
      const was = drag;
      drag = null;
      v.classList.remove("drag");
      if (!was.on || performance.now() - was.t > 80) vx = vy = 0;
      if (was.on) {
        $("#mhint").classList.add("gone");
        // letting go over a place is not a click on it
        const no = (e) => (e.stopPropagation(), e.preventDefault());
        v.addEventListener("click", no, { capture: true, once: true });
        setTimeout(() => v.removeEventListener("click", no, true), 60);
        go();
      }
    };
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    v.addEventListener(
      "wheel",
      (e) => {
        if (e.ctrlKey) return;
        e.preventDefault();
        goal = null;
        const k = e.deltaMode ? 30 : 1;
        put(x + (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * k, y + (e.shiftKey && !e.deltaX ? 0 : e.deltaY) * k);
        stir();
      },
      { passive: false },
    );
    document.documentElement.addEventListener("mouseleave", () => (tx = ty = 0));
    addEventListener("blur", () => {
      stop();
      goal = null;
    });
    addEventListener("keydown", (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d || stAt >= 0 || !$("#ov").hidden) return;
      e.preventDefault();
      stir();
      const g = goal || [x, y];
      to(g[0] + d[0] * 220, g[1] + d[1] * 220);
    });
    // a place reached with the Tab key comes into view
    v.addEventListener("focusin", (e) => e.target.matches(".mstop:focus-visible") && show(+e.target.dataset.stop));
    addEventListener("resize", fit);
    if (matchMedia("(hover: none)").matches) $("#mhint").textContent = "Drag the map to look around";
    setTimeout(() => $("#mhint").classList.add("gone"), 12000);
    fit();
    show(nextCh(), true);
    stir();
  }
  // the camera looks at a point of the land from higher up or closer by; zoom 1 is the usual size (js/campaign-travel.js)
  function cam(px, py, zoom) {
    const go = (p, size, win) => (size <= win ? (win - size) / 2 : Math.max(win - size, Math.min(0, win / 2 - p * size)));
    return `translate3d(${go(px / CAMP_W, CAMP_W * s * zoom, W)}px,${go(py / CAMP_H, CAMP_H * s * zoom, H)}px,0) scale(${zoom})`;
  }
  return { boot, fit, show, stop, stir, cam, box: () => ({ x, y, s, W, H }) };
})();
// the real full screen, without the browser's own bars
function fullBoot() {
  const d = document,
    on = () => d.fullscreenElement || d.webkitFullscreenElement,
    can = d.fullscreenEnabled || d.webkitFullscreenEnabled;
  d.querySelectorAll("[data-full]").forEach((b) => {
    b.hidden = !can;
    b.onclick = () => {
      if (on()) return void (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      const e = d.documentElement,
        p = (e.requestFullscreen || e.webkitRequestFullscreen).call(e);
      if (p && p.catch) p.catch(() => {});
    };
  });
  const mark = () => d.querySelectorAll("[data-full]").forEach((b) => ((b.title = on() ? "Leave full screen" : "Full screen"), b.setAttribute("aria-label", b.title)));
  d.addEventListener("fullscreenchange", mark);
  d.addEventListener("webkitfullscreenchange", mark);
}

/* ---------- the storybook ---------- */
let stCh = 0,
  stAt = -1,
  stNew = 0, // the number of finished chapters, if the open book has just added one
  stTimers = [];
const stLater = (ms, fn) => stTimers.push(setTimeout(fn, ms));
function stClear() {
  stTimers.forEach(clearTimeout);
  stTimers = [];
}
function openStory(ch, i) {
  stCh = ch;
  $("#sb").hidden = false;
  $("#sb").setAttribute("aria-label", `${chName(ch)}: ${CHAPTERS[ch].t}`);
  document.body.style.overflow = "hidden";
  VIEW.stop();
  document.querySelector(".cmp").setAttribute("inert", "");
  stAt = -1;
  showPage(i);
}
function closeStory() {
  stClear();
  bookMood("");
  stAt = -1;
  $("#sb").hidden = true;
  $("#sbpic").innerHTML = "";
  $("#sbpic").dataset.scene = "";
  document.body.style.overflow = "";
  document.querySelector(".cmp").removeAttribute("inert");
  drawMap();
  VIEW.fit();
  // a chapter finished for the first time: she sets out for the next one (after the last there is the film instead)
  const n = stNew;
  stNew = 0;
  if (n && n < BONUS && CHAPTERS[n] && !matchMedia("(prefers-reduced-motion: reduce)").matches) return void (VIEW.stir(), campTravel(n));
  // a finished chapter shows where the road leads next
  const at = campGet().ch > stCh ? Math.min(stCh + 1, nextCh()) : stCh;
  VIEW.show(at, true);
  VIEW.stir();
  mapNote(at);
  document.querySelector(`[data-stop="${at}"]`).focus({ preventScroll: true });
}
// the dark pages have their own music (musMood in js/music.js); it only changes when the mood does
const DARK_PAGES = new Set("storm strike face grief pact contract taken empty masks rule6 noface vow mirror rule7 gate7 descent drowned throne8 soul allies rule8 crownbreak holdgate victory9 shatter plunge offer vigil arrival bargain scheme ruins".split(" "));
let stMood = "";
function bookMood(m) {
  if (m === stMood || typeof musMood !== "function") return;
  stMood = m;
  musMood(m);
}
function showPage(i) {
  const C = CHAPTERS[stCh],
    P = C.pages[i],
    pic = $("#sbpic"),
    was = stAt,
    c = campGet();
  if (!P) return closeStory();
  // the second half of the chapter is only open once its boss is beaten
  if (i >= C.after && c.won <= stCh) return showPage(C.fight);
  stAt = i;
  // what somebody gives her on the way is hers from that page on, also if the page was skipped
  if (!c.song && C.pages.some((p, k) => p.gift === "minstrel" && k <= i)) campSet({ song: true });
  stClear();
  bookMood(DARK_PAGES.has(P.s) ? "dark" : "");
  // the same picture moves on to its next moment; any other page brings a new picture
  const same = pic.dataset.scene === P.s && i === was + 1;
  pic.className = `pic s-${P.s}`;
  pic.dataset.beat = P.b || 0;
  pic.setAttribute("aria-label", P.a);
  if (!same) {
    pic.dataset.scene = P.s;
    pic.innerHTML = `<div class="cam">${CA_SCENES[P.s]()}</div><canvas class="grain ly" width="480" height="270"></canvas>`;
    grain(pic.querySelector(".grain"));
  }
  const t = $("#sbt");
  t.innerHTML = P.t;
  t.classList.remove("in");
  void t.offsetWidth;
  t.classList.add("in");
  if (P.choose) stChoose(P);
  if (P.battle) stTeam(stCh + 1);
  $("#sbn").textContent = `${i + 1} / ${C.pages.length}`;
  $("#sbprev").disabled = i === 0;
  const r = $("#sbr");
  if (P.battle) {
    const n = stCh + 1,
      won = c.won >= n,
      g = S && S.camp === n && !S.rush && S.phase === "play" && S.log.length;
    r.innerHTML =
      (won ? '<button class="btn" type="button" id="sbskip">Continue the story</button>' : skipOn() ? '<button class="btn" type="button" id="sbskip">Win without a fight</button>' : "") +
      (g ? `<a class="btn" href="play.html?battle=${n}">Start again</a><a class="btn pri" href="play.html" id="sbnext">Return to the battle</a>` : `<a class="btn pri" href="play.html?battle=${n}" id="sbnext">${P.battle}</a>`);
    if (won) $("#sbskip").onclick = () => showPage(C.after);
    else if (skipOn())
      $("#sbskip").onclick = () => {
        campWin(n);
        showPage(C.after);
      };
  } else {
    r.innerHTML =
      (i < C.fight - 1 ? '<button class="btn" type="button" id="sbskip">Skip to the battle</button>' : "") +
      `<button class="btn pri" type="button" id="sbnext">${P.end && !P.film ? "Return to the map" : "Turn the page →"}</button>`;
    if (i < C.fight - 1) $("#sbskip").onclick = () => showPage(C.fight);
    // a page with a choice can only be turned once she has chosen
    if (P.choose && !P.choose.some((d) => c.dei.includes(d))) $("#sbnext").disabled = true;
    $("#sbnext").onclick = () => (P.film ? campFilm() : P.end ? closeStory() : (sfx("card"), showPage(i + 1)));
  }
  $("#sbnext").focus({ preventScroll: true });
  if (P.end && c.ch <= stCh) {
    campSet({ ch: (stNew = stCh + 1) });
    stLater(2600, deityNews);
  }
  for (const [ms, k] of P.fx || []) stLater(ms, () => sfx(k));
  // once everything has happened the picture rests, so an open book costs no battery
  stLater(15000, () => pic.classList.add("rest"));
}
// two golden cards, of which she takes one. Reading the chapter again lets her choose anew
function stChoose(P) {
  const t = $("#sbt"),
    own = () => campGet().dei;
  t.insertAdjacentHTML(
    "beforeend",
    `<div class="pickc" role="group" aria-label="Choose one">${P.choose.map((d) => `<button type="button" data-d="${d}" aria-pressed="${own().includes(d)}">${figSvg(d)}<span><b>${DEI[d].n}</b><small>${CHOICE_TXT[d]}</small></span></button>`).join("")}</div>`,
  );
  t.querySelectorAll("[data-d]").forEach(
    (b) =>
      (b.onclick = () => {
        campSet({ dei: [...own().filter((x) => !P.choose.includes(x)), b.dataset.d] });
        t.querySelectorAll("[data-d]").forEach((x) => x.setAttribute("aria-pressed", x === b));
        $("#sbnext").disabled = false;
        sfx("recharge");
      }),
  );
}
const CHOICE_TXT = {
  horse: "When one of your knights has fallen, the other strikes two pieces at once.",
  martyr: "Your bishop is armed once it has captured. Whatever takes it falls with it.",
};
// before a battle: the two deities she takes along. The Royal Escort does not serve beside the Assassin or Cupid
function stTeam(n) {
  if (!campPicks(n)) return;
  const t = $("#sbt"),
    all = campOwn();
  t.insertAdjacentHTML("beforeend", `<div class="team" role="group" aria-label="The deities you take along"><p id="teamt"></p>${all.map((d) => `<button type="button" data-d="${d}" title="${DEI[d].t}">${figSvg(d)}<span>${SHORT[d]}</span></button>`).join("")}</div>`);
  const draw = (note) => {
    const team = campTeam(n);
    t.querySelectorAll(".team [data-d]").forEach((b) => b.setAttribute("aria-pressed", team.includes(b.dataset.d)));
    $("#teamt").textContent = note || "Choose up to two deities to take along:";
  };
  t.querySelectorAll(".team [data-d]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = b.dataset.d,
          team = campTeam(n);
        let next, note;
        if (team.includes(d)) next = team.filter((x) => x !== d);
        else {
          const fit = team.filter((x) => campFit(x, d));
          if (fit.length < team.length) note = `The ${SHORT.escort === SHORT[d] ? "Escort" : SHORT[d]} and the ${team.filter((x) => !fit.includes(x)).map((x) => SHORT[x]).join(" and the ")} do not fight side by side.`.replace(/([Tt])he Cupid/g, "Cupid");
          next = [...fit.slice(-1), d];
        }
        campSet({ team: { ...campGet().team, [n]: next } });
        sfx("card");
        draw(note);
      }),
  );
  draw();
}
// a fine paper grain over the picture
function grain(cv) {
  const x = cv.getContext("2d"),
    d = x.createImageData(cv.width, cv.height),
    r = caRnd(3);
  for (let i = 0; i < d.data.length; i += 4) {
    d.data[i] = d.data[i + 1] = d.data[i + 2] = r() < 0.5 ? 0 : 255;
    d.data[i + 3] = r(0, 90);
  }
  x.putImageData(d, 0, 0);
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden && stAt >= 0) $("#sbpic").classList.add("rest");
  else if (stAt >= 0) $("#sbpic").classList.remove("rest"), stLater(15000, () => $("#sbpic").classList.add("rest"));
});
document.addEventListener("keydown", (e) => {
  if (stAt < 0 || !$("#ov").hidden) return;
  if (e.key === "Escape") closeStory();
  if (e.key === "ArrowLeft" && stAt > 0) showPage(stAt - 1);
  if (e.key === "ArrowRight" && !CHAPTERS[stCh].pages[stAt].battle) $("#sbnext").click();
});

function pageBoot() {
  // the map has its own look: the theme's moving background stays off here
  BG.set(null);
  BG.set = () => {};
  document.body.insertAdjacentHTML("beforeend", CA_DEFS + CA2_DEFS + CA3_DEFS + CA5_DEFS);
  drawMap();
  mapNote(nextCh());
  VIEW.boot();
  fullBoot();
  $("#sbx").onclick = closeStory;
  $("#sbprev").onclick = () => {
    sfx("card");
    showPage(stAt - 1);
  };
  const after = +new URLSearchParams(location.search).get("after");
  if (after && openCh(after - 1)) {
    try {
      history.replaceState(null, "", PAGES.camp);
    } catch (e) {}
    openStory(after - 1, CHAPTERS[after - 1].after);
  } else setTimeout(() => stAt < 0 && deityNews(), 1500); // for those who had read that far before the two existed
}
function pageRender() {}
