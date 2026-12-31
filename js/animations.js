// Deities Chess · Animations
/* ---------- animations ---------- */
const RM = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
const C = "translate(-50%,-50%)";
const HEART = (c) =>
  `<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 21s-8-5.2-8-11.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8C20 15.8 12 21 12 21z" fill="${c}"/></svg>`;
function box(i) {
  const e = document.querySelector(`#board [data-i="${i}"]`);
  if (!e) return null;
  const r = e.getBoundingClientRect();
  return { x: r.left + scrollX + r.width / 2, y: r.top + scrollY + r.height / 2, s: r.width };
}
function bbox() {
  const b = document.getElementById("board");
  if (!b) return null;
  const r = b.getBoundingClientRect();
  return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
}
function clearFx() {
  const f = document.getElementById("fx");
  if (f) f.innerHTML = "";
}
function spawn(x, y, html, css) {
  const d = document.createElement("div");
  d.className = "fxe";
  d.style.left = x + "px";
  d.style.top = y + "px";
  Object.assign(d.style, css || {});
  if (html) d.innerHTML = html;
  document.getElementById("fx").appendChild(d);
  return d;
}
function run(el, kf, o) {
  if (!el.animate) {
    el.remove();
    return;
  }
  const a = el.animate(kf, Object.assign({ fill: "both", easing: "cubic-bezier(.2,.7,.3,1)" }, o));
  a.onfinish = () => el.remove();
  a.oncancel = () => el.remove();
  return a;
}
const rnd = (a, b) => a + Math.random() * (b - a);
function banner(text, bg, delay) {
  const b = bbox();
  if (!b) return;
  const el = spawn(b.x + b.w / 2, b.y + b.h * 0.1, "", {
    font: `800 ${Math.max(17, b.w * 0.055)}px/1 var(--tf)`,
    color: "#fff",
    background: bg,
    padding: ".4em .9em",
    borderRadius: "999px",
    whiteSpace: "nowrap",
    boxShadow: "0 8px 24px #0007",
  });
  el.textContent = text;
  run(
    el,
    [
      { transform: C + " translateY(-14px) scale(.9)", opacity: 0 },
      { transform: C + " scale(1)", opacity: 1, offset: 0.15 },
      { transform: C + " scale(1)", opacity: 1, offset: 0.8 },
      { transform: C + " translateY(-8px)", opacity: 0 },
    ],
    { duration: RM ? 1400 : 1700, delay: delay || 0 },
  );
}
function ring(p, col, o = {}) {
  const s = p.s * (o.size || 1);
  const el = spawn(p.x, p.y, "", {
    width: s + "px",
    height: s + "px",
    borderRadius: "50%",
    border: `${o.w || 4}px solid ${col}`,
    boxShadow: `0 0 14px ${col}`,
  });
  run(
    el,
    [
      { transform: C + " scale(.25)", opacity: 1 },
      { transform: C + ` scale(${o.to || 2.4})`, opacity: 0 },
    ],
    { duration: o.dur || 800, delay: o.delay || 0 },
  );
}
function burst(p, n, cols, o = {}) {
  if (RM) return;
  for (let i = 0; i < n; i++) {
    const sz = p.s * (o.size || 0.14) * rnd(0.6, 1.2),
      col = cols[i % cols.length];
    const el = spawn(p.x, p.y, o.heart ? HEART(col) : "", {
      width: sz + "px",
      height: (o.rect ? sz * 0.5 : sz) + "px",
      background: o.heart ? "none" : col,
      borderRadius: o.rect ? "2px" : "50%",
    });
    const a = o.up ? rnd(-2.4, -0.7) : rnd(0, Math.PI * 2),
      d = p.s * rnd(0.5, o.dist || 1.3),
      dx = Math.cos(a) * d,
      dy = Math.sin(a) * d - (o.rise || 0) * p.s;
    run(
      el,
      [
        { transform: `${C} scale(.3) rotate(0deg)`, opacity: 1 },
        {
          transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy + (o.fall || 0) * p.s}px)) scale(1) rotate(${o.spin ? rnd(-540, 540) : rnd(-30, 30)}deg)`,
          opacity: 0,
        },
      ],
      {
        duration: rnd(800, 1400) * (o.slow || 1),
        delay: (o.delay || 0) + i * (o.stagger || 0),
        easing: "cubic-bezier(.15,.6,.3,1)",
      },
    );
  }
}
function glow(p, bg, dur, delay) {
  const el = spawn(p.x, p.y, "", { width: p.s + "px", height: p.s + "px", background: bg });
  run(
    el,
    [
      { transform: C + " scale(.6)", opacity: 0 },
      { transform: C + " scale(1)", opacity: 1, offset: 0.25 },
      { transform: C + " scale(1.5)", opacity: 0 },
    ],
    { duration: dur || 900, delay: delay || 0 },
  );
}
function pulseFig(c, k) {
  const el = document.querySelector(`.fig[data-c="${c}"][data-k="${k}"]`);
  if (el && el.animate && !RM)
    el.animate(
      [
        { transform: "scale(1)", boxShadow: "0 0 0 0 #e0a81c00" },
        { transform: "scale(1.14)", boxShadow: "0 0 0 6px #e0a81cbb", offset: 0.3 },
        { transform: "scale(1)", boxShadow: "0 0 0 14px #e0a81c00" },
      ],
      { duration: 1100 },
    );
}
function shake(delay) {
  const b = document.getElementById("board");
  if (b && b.animate && !RM)
    b.animate(
      [
        { transform: "translate(0,0)" },
        { transform: "translate(-6px,2px)" },
        { transform: "translate(6px,-2px)" },
        { transform: "translate(-3px,1px)" },
        { transform: "translate(0,0)" },
      ],
      { duration: 300, delay: delay || 0 },
    );
}

function cupidFx(f) {
  const a = box(f.from),
    b = box(f.to);
  sfx("cupid");
  banner("Cupid", "#d63a76");
  pulseFig(f.c, "cupid");
  if (!a || !b) return;
  const dx = b.x - a.x,
    dy = b.y - a.y,
    ang = (Math.atan2(dy, dx) * 180) / Math.PI,
    s = a.s;
  if (!RM) {
    const ar = spawn(
      a.x,
      a.y,
      `<svg viewBox="0 0 64 14" width="${s * 0.95}" height="${s * 0.21}"><path d="M3 7h50" stroke="#8a4b1c" stroke-width="2.6"/><path d="M2 2l7 5-7 5M7 2l7 5-7 5" fill="none" stroke="#fff" stroke-width="2"/><path d="M50 7c0-3.4 4-5 6-2 2-3 6-1.4 6 2 0 3.6-6 6.4-6 6.4S50 10.6 50 7z" fill="#d63a76"/></svg>`,
    );
    run(
      ar,
      [
        { transform: `${C} rotate(${ang}deg)`, opacity: 0 },
        { transform: `${C} rotate(${ang}deg)`, opacity: 1, offset: 0.12 },
        { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) rotate(${ang}deg)`, opacity: 1 },
      ],
      { duration: 480, easing: "ease-in" },
    );
  }
  const t = RM ? 0 : 460;
  glow(b, "radial-gradient(circle,#ff7eb3ee,#ff7eb300 70%)", 1100, t);
  ring(b, "#ff4f9a", { delay: t, dur: 900 });
  ring(b, "#ffb3d1", { delay: t + 180, dur: 900, w: 3 });
  burst(b, 14, ["#ff4f9a", "#d63a76", "#ff9fc4", "#c0192d"], {
    heart: true,
    size: 0.34,
    up: true,
    rise: 0.9,
    dist: 1.1,
    delay: t,
    stagger: 35,
    slow: 1.3,
  });
}
function guardFx(f) {
  const b = box(f.to);
  sfx("guard");
  banner("Cupid’s guard", "#d63a76");
  pulseFig(f.c, "cupid");
  if (!b) return;
  ring(b, "#ff4f9a");
  burst(b, 8, ["#ff4f9a", "#ff9fc4"], { heart: true, size: 0.28, up: true, rise: 0.6 });
}
function mateFx() {
  const loser = S.turn,
    win = opp(loser),
    k = kingSq(S.board, loser),
    p = box(k),
    B = bbox();
  if (!p || !B) return;
  const cols = (S.dei[win] || []).map((d) => DCOL[d]);
  if (!cols.length) cols.push("#e0a81c");
  const gold = "#ffd36b";
  sfx("mate");
  // darken the board around the fallen king
  const vg = spawn(B.x + B.w / 2, B.y + B.h / 2, "", {
    width: B.w + "px",
    height: B.h + "px",
    borderRadius: "14px",
    background: `radial-gradient(circle at ${((p.x - B.x) / B.w) * 100}% ${((p.y - B.y) / B.h) * 100}%,transparent 0,transparent ${p.s * 0.7}px,#000a ${p.s * 2.6}px)`,
  });
  run(
    vg,
    [
      { transform: C, opacity: 0 },
      { transform: C, opacity: 1, offset: 0.15 },
      { transform: C, opacity: 1, offset: 0.75 },
      { transform: C, opacity: 0 },
    ],
    { duration: RM ? 1800 : 3600 },
  );
  if (RM) {
    banner("Checkmate", cols[0]);
    return;
  }
  [0, 180, 360].forEach((d) => ring(p, "#ff3b3b", { size: 1, to: 2.2, dur: 700, delay: d, w: 3 }));
  // cracks spreading from the king's square
  const cr = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 + Math.random() * 0.5;
    let x = 50,
      y = 50,
      d = "M50 50";
    for (let j = 0; j < 4; j++) {
      const r = 9 + Math.random() * 7;
      x += Math.cos(a + (Math.random() - 0.5) * 0.9) * r;
      y += Math.sin(a + (Math.random() - 0.5) * 0.9) * r;
      d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    return `<path d="${d}" pathLength="1"/>`;
  }).join("");
  const cs = spawn(
    p.x,
    p.y,
    `<svg viewBox="0 0 100 100" width="100%" height="100%" style="overflow:visible"><g fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 2px #000) drop-shadow(0 0 4px ${cols[0]})">${cr}</g></svg>`,
    { width: p.s * 1.9 + "px", height: p.s * 1.9 + "px" },
  );
  cs.querySelectorAll("path").forEach((e, i) => {
    e.style.strokeDasharray = "1";
    e.animate &&
      e.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
        duration: 420,
        delay: 520 + i * 35,
        fill: "both",
        easing: "ease-out",
      });
  });
  run(
    cs,
    [
      { transform: C, opacity: 1 },
      { transform: C, opacity: 1, offset: 0.8 },
      { transform: C, opacity: 0 },
    ],
    { duration: 3400 },
  );
  // the king topples
  const kp = document.querySelector(`#board [data-i="${k}"] .pc`);
  if (kp && kp.animate) {
    const dir = Math.random() < 0.5 ? -1 : 1;
    kp.animate(
      [
        { transform: "rotate(0) translateY(0)", offset: 0 },
        { transform: `rotate(${dir * -8}deg)`, offset: 0.25 },
        { transform: `rotate(${dir * 12}deg)`, offset: 0.45 },
        { transform: `rotate(${dir * 84}deg) translate(${dir * 6}%,18%)`, offset: 0.8 },
        { transform: `rotate(${dir * 78}deg) translate(${dir * 6}%,16%)` },
      ],
      { duration: 1100, delay: 500, fill: "forwards", easing: "cubic-bezier(.5,0,.6,1)" },
    );
  }
  setTimeout(() => {
    sfx("capture");
    shake(0);
    burst(p, 16, [...cols, gold, "#fff"], { size: 0.13, dist: 1.6 });
  }, 1150);
  // shockwave in the winner's deity colours
  cols.forEach((c, i) =>
    ring(p, c, { size: 1, to: (B.w / p.s) * 1.6, dur: 1300, delay: 1150 + i * 120, w: 5 }),
  );
  // CHECKMATE title slams in letter by letter
  const fs = Math.max(26, Math.min(B.w * 0.12, 78)),
    letters = [..."CHECKMATE"]
      .map((l, i) => `<span class="mlt" style="animation-delay:${1250 + i * 55}ms">${l}</span>`)
      .join("");
  const rb = spawn(B.x + B.w / 2, B.y + B.h / 2, "", {
    width: B.w + "px",
    height: fs * 2.3 + "px",
    background: "linear-gradient(90deg,transparent,#000c 18%,#000d 50%,#000c 82%,transparent)",
  });
  run(
    rb,
    [
      { transform: C + " scaleY(0)", opacity: 0 },
      { transform: C + " scaleY(0)", opacity: 0, offset: 0.27 },
      { transform: C + " scaleY(1)", opacity: 1, offset: 0.35 },
      { transform: C, opacity: 1, offset: 0.85 },
      { transform: C, opacity: 0 },
    ],
    { duration: 4300 },
  );
  const tt = spawn(
    B.x + B.w / 2,
    B.y + B.h / 2,
    `<div class="mttl" style="font-size:${fs}px;--glow:${cols[0]}">${letters}</div>
    <div style="margin-top:.5em;font:700 ${Math.max(14, fs * 0.28)}px/1.2 var(--ui);color:#fff;text-shadow:0 2px 8px #000;animation:mateS .6s ease ${1250 + 9 * 55 + 150}ms both"><span class="sw ${win}" style="vertical-align:-2px;margin-right:6px"></span>${CN[win]} wins</div>`,
    { textAlign: "center", whiteSpace: "nowrap", pointerEvents: "none" },
  );
  run(
    tt,
    [
      { transform: C, opacity: 1 },
      { transform: C, opacity: 1, offset: 0.85 },
      { transform: C + " scale(1.04)", opacity: 0 },
    ],
    { duration: 4300 },
  );
}
const ASSASSIN_EYE = `<svg viewBox="0 0 200 100" aria-hidden="true"><defs><radialGradient id="aeI" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffb0b8"/><stop offset=".35" stop-color="#ff2a44"/><stop offset="1" stop-color="#5a0010"/></radialGradient></defs><path class="aelid" d="M6 50Q100-14 194 50Q100 114 6 50z" fill="#120a10" stroke="#ff2a44" stroke-width="3"/><g class="aeball"><circle cx="100" cy="50" r="27" fill="url(#aeI)"/><ellipse cx="100" cy="50" rx="6" ry="22" fill="#050205"/><circle cx="90" cy="40" r="5" fill="#fff" opacity=".8"/></g></svg>`;
/* the Assassin: a huge black swoosh sweeps over the whole screen, a red eye opens and blinks in the dark,
   steel rings out, the darkness tears away, and the move has already been made */
function assassinFx(f) {
  sfx("slash");
  pulseFig(f.c, "assassin");
  const o = document.createElement("div");
  o.className = "asfx" + (RM ? " rm" : "");
  o.setAttribute("aria-hidden", "true");
  o.innerHTML = `<i class="assw a1"></i><i class="assw a2"></i><div class="aseye">${ASSASSIN_EYE}</div><b class="ascut"></b><span class="astag">The Assassin</span>`;
  document.body.appendChild(o);
  const b = box(f.to),
    a0 = box(f.from);
  // until the darkness covers the board the rook still seems to stand where it was
  const pc = document.querySelector(`#board [data-i="${f.to}"] .pc`);
  if (pc && a0 && !RM) {
    pc.style.visibility = "hidden";
    const gh = spawn(
      a0.x,
      a0.y,
      `<span class="pc ${f.c}" style="font-size:${a0.s * 0.82}px">${G("r")}</span>`,
    );
    const vg = (f.victims || [])
      .map((v) => {
        const p = box(v.sq);
        return (
          p && spawn(p.x, p.y, `<span class="pc ${v.c}" style="font-size:${p.s * 0.82}px">${G(v.t)}</span>`)
        );
      })
      .filter(Boolean);
    setTimeout(() => {
      gh.remove();
      vg.forEach((x) => x.remove());
      pc.style.visibility = "";
    }, 470);
  }
  setTimeout(
    () => {
      if (b) {
        burst(b, 12, ["#c0192d", "#ff3355", "#1a0a10"], { size: 0.1, dist: 1.1 });
        ring(b, "#ff3355", { dur: 700, w: 3, to: 2.4 });
      }
      shake(0);
    },
    RM ? 500 : 1250,
  );
  setTimeout(() => o.remove(), RM ? 900 : 1700);
}
const MARTYR_SWORD = `<svg viewBox="0 0 60 300" aria-hidden="true"><defs><linearGradient id="msB" x1="0" x2="1"><stop offset="0" stop-color="#9aa3ad"/><stop offset=".45" stop-color="#ffffff"/><stop offset=".55" stop-color="#dfe5ea"/><stop offset="1" stop-color="#7c8691"/></linearGradient><linearGradient id="msG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#e0a81c"/><stop offset="1" stop-color="#8a5a0a"/></linearGradient></defs><circle cx="30" cy="12" r="10" fill="url(#msG)" stroke="#6b4508" stroke-width="2"/><circle cx="30" cy="12" r="4" fill="#d6304a"/><rect x="24" y="20" width="12" height="42" rx="4" fill="#5a1220" stroke="#2a0810" stroke-width="2"/><path d="M26 26h8M26 34h8M26 42h8M26 50h8" stroke="#e0a81c" stroke-width="2"/><path d="M2 66q28-10 56 0v8q-28-8-56 0z" fill="url(#msG)" stroke="#6b4508" stroke-width="2"/><circle cx="30" cy="70" r="5" fill="#3a7bd5" stroke="#6b4508" stroke-width="1.5"/><path d="M19 78h22l-3 192-8 28-8-28z" fill="url(#msB)" stroke="#4a525c" stroke-width="2" stroke-linejoin="round"/><path d="M30 82v200" stroke="#8c96a1" stroke-width="2"/><path d="M30 86l4 6-4 6-4-6z" fill="#ffd65a"/></svg>`;
// a great sword: it appears above square b, hangs there glowing, and plunges down into it
function swordFx(b, o = {}) {
  if (!b) return;
  const B = bbox() || { y: b.y - b.s * 4, h: b.s * 8 };
  const H = Math.min(B.h * 1.05, b.s * 6.5),
    W = H / 4.6;
  const sw = spawn(b.x, b.y, MARTYR_SWORD, {
    width: W + "px",
    height: H + "px",
    filter: "drop-shadow(0 0 18px #ffd65aaa) drop-shadow(0 10px 18px #000a)",
    zIndex: 3,
  });
  const T = o.delay || 0;
  if (RM) {
    run(
      sw,
      [
        { transform: `translate(-50%,-92%)`, opacity: 0 },
        { transform: `translate(-50%,-92%)`, opacity: 1, offset: 0.3 },
        { transform: `translate(-50%,-92%)`, opacity: 0 },
      ],
      { duration: 1000, delay: T },
    );
    return;
  }
  run(
    sw,
    [
      { transform: `translate(-50%,-150%) scale(.6) rotate(-8deg)`, opacity: 0 },
      { transform: `translate(-50%,-128%) scale(1) rotate(0deg)`, opacity: 1, offset: 0.35 },
      { transform: `translate(-50%,-132%) scale(1)`, opacity: 1, offset: 0.55 },
      { transform: `translate(-50%,-92%) scale(1)`, opacity: 1, offset: 0.66 },
      { transform: `translate(-50%,-92%) scale(1)`, opacity: 1, offset: 0.86 },
      { transform: `translate(-50%,-92%) scale(1.04)`, opacity: 0 },
    ],
    { duration: 2100, delay: T, easing: "cubic-bezier(.3,.1,.4,1)" },
  );
  // light gathering on the blade before it falls
  const sh = spawn(b.x, b.y - H * 0.78, "", {
    width: W * 2.6 + "px",
    height: W * 2.6 + "px",
    borderRadius: "50%",
    background: "radial-gradient(circle,#fffbe6,#ffd65a88 40%,#ffd65a00 70%)",
  });
  run(
    sh,
    [
      { transform: `${C} scale(.2)`, opacity: 0 },
      { transform: `${C} scale(1.3)`, opacity: 1, offset: 0.5 },
      { transform: `${C} scale(.4)`, opacity: 0 },
    ],
    { duration: 900, delay: T + 150 },
  );
  // the impact
  const hit = T + 1390;
  glow(b, "radial-gradient(circle,#ffffff,#ffe08add 35%,#e0a81c00 70%)", 700, hit);
  ring(b, "#ffd65a", { delay: hit, dur: 800, w: 5, to: 3.2 });
  ring(b, "#fff", { delay: hit + 80, dur: 700, w: 2, to: 2.2 });
  burst(b, 22, ["#fff2b3", "#ffd65a", "#ffb030", "#fff"], { size: 0.1, dist: 1.3, delay: hit });
  setTimeout(() => shake(0), hit);
  // a crack of light across the board
  const cr = spawn(b.x, b.y, "", {
    width: b.s * 4 + "px",
    height: Math.max(3, b.s * 0.06) + "px",
    borderRadius: "99px",
    background: "linear-gradient(90deg,#fff0,#fff,#fff0)",
    boxShadow: "0 0 16px #ffd65a",
  });
  run(
    cr,
    [
      { transform: `${C} scaleX(0)`, opacity: 1 },
      { transform: `${C} scaleX(1)`, opacity: 1, offset: 0.4 },
      { transform: `${C} scaleX(1.2)`, opacity: 0 },
    ],
    { duration: 600, delay: hit },
  );
}
function martyrFx(f) {
  const m = f.martyr,
    b = box(m.sq),
    B = bbox();
  sfx("sword");
  setTimeout(() => sfx("martyr"), 600);
  banner("The Martyr", "#a87a00");
  pulseFig(m.vc, "martyr");
  if (!b || !B) return;
  swordFx(b);
  const col = spawn(b.x, B.y, "", {
    width: b.s * 1.2 + "px",
    height: b.y - B.y + b.s * 0.5 + "px",
    background: "linear-gradient(180deg,#fff6d000,#ffe08acc 70%,#fff6d0)",
    transformOrigin: "50% 0",
    borderRadius: "0 0 40% 40%",
  });
  run(
    col,
    [
      { transform: "translateX(-50%) scaleY(0)", opacity: 0 },
      { transform: "translateX(-50%) scaleY(1)", opacity: 1, offset: 0.3 },
      { transform: "translateX(-50%) scaleY(1)", opacity: 0.9, offset: 0.7 },
      { transform: "translateX(-50%) scaleY(1)", opacity: 0 },
    ],
    { duration: RM ? 900 : 1800 },
  );
  ring(b, "#e0a81c", { delay: 250, dur: 1100, to: 2.8 });
  ring(b, "#fff2b3", { delay: 500, dur: 1100, w: 3, to: 2.2 });
  const gh = spawn(b.x, b.y, `<span class="pc ${m.c}" style="font-size:${b.s * 0.8}px">${G(m.t)}</span>`);
  run(
    gh,
    [
      { transform: C, opacity: 1 },
      { transform: `${C} translateY(-${b.s * 0.25}px) scale(1.06)`, opacity: 1, offset: 0.3 },
      { transform: `${C} translateY(-${b.s * 1.7}px) scale(.45) rotate(-14deg)`, opacity: 0 },
    ],
    { duration: 1600, delay: 200 },
  );
  burst(b, 18, ["#ffb030", "#ff7a1a", "#ffe08a"], {
    size: 0.16,
    up: true,
    rise: 1.2,
    dist: 0.8,
    delay: 200,
    stagger: 25,
    slow: 1.2,
  });
}
function jokerFx(f) {
  const b = box(f.to),
    B = bbox();
  sfx(f.reveal ? "joker" : "jokerSmall");
  pulseFig(f.c, "joker");
  if (!b || !B) return;
  const conf = ["#d63a76", "#2d56c8", "#e0a81c", "#ffffff", "#c0192d"];
  if (!f.reveal) {
    banner(f.k === "jstep" ? "Jester step" : "Jester strike", "#2d56c8");
    burst(b, 22, conf, { rect: true, spin: true, size: 0.16, dist: 1.4, fall: 0.6 });
    return;
  }
  const D = RM ? 1500 : 2700;
  const sh = spawn(B.x, B.y, "", {
    width: B.w + "px",
    height: B.h + "px",
    borderRadius: "6px",
    background: `radial-gradient(circle at ${b.x - B.x}px ${b.y - B.y}px,#0000 ${b.s * 0.6}px,#0b0410e0 ${b.s * 1.4}px)`,
  });
  run(sh, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.82 }, { opacity: 0 }], {
    duration: D,
    easing: "linear",
  });
  const fw = B.w * 0.42,
    fg = spawn(B.x + B.w / 2, B.y + B.h * 0.42, figSvg("joker", fw));
  run(
    fg,
    RM
      ? [
          { transform: C, opacity: 0 },
          { transform: C, opacity: 1, offset: 0.2 },
          { transform: C, opacity: 1, offset: 0.8 },
          { transform: C, opacity: 0 },
        ]
      : [
          { transform: `${C} scale(.1) rotate(-30deg)`, opacity: 0 },
          { transform: `${C} scale(1.18) rotate(8deg)`, opacity: 1, offset: 0.3 },
          { transform: `${C} scale(1) rotate(0deg)`, opacity: 1, offset: 0.42 },
          { transform: `${C} scale(1.02) rotate(-2deg)`, opacity: 1, offset: 0.8 },
          { transform: `${C} scale(1.5) rotate(0deg)`, opacity: 0 },
        ],
    { duration: D, easing: "ease-out" },
  );
  const tx = spawn(B.x + B.w / 2, B.y + B.h * 0.8, "", {
    font: `800 ${B.w * 0.085}px/1 var(--tf)`,
    color: "#ffd65a",
    textShadow: "0 3px 0 #5c1622,0 0 26px #d63a76",
    whiteSpace: "nowrap",
    letterSpacing: ".05em",
  });
  tx.textContent = "The Jester!";
  run(
    tx,
    [
      { transform: `${C} scale(.4)`, opacity: 0 },
      { transform: `${C} scale(1.12)`, opacity: 1, offset: 0.38 },
      { transform: `${C} scale(1)`, opacity: 1, offset: 0.5 },
      { transform: `${C} scale(1)`, opacity: 1, offset: 0.82 },
      { transform: `${C} scale(1.2)`, opacity: 0 },
    ],
    { duration: D, delay: 150 },
  );
  const ctr = { x: B.x + B.w / 2, y: B.y + B.h * 0.45, s: b.s };
  burst(ctr, 56, conf, { rect: true, spin: true, size: 0.2, dist: 4, fall: 1.2, delay: 800, slow: 1.5 });
  burst(b, 24, conf, { rect: true, spin: true, size: 0.16, dist: 1.4, fall: 0.6, delay: 1200 });
}
function shatter(v, delay) {
  const p = box(v.sq);
  if (!p || RM) return;
  const col = v.c === "w" ? "#fffaf2" : "#1d0f0d";
  const gh = spawn(p.x, p.y, `<span class="pc ${v.c}" style="font-size:${p.s * 0.8}px">${G(v.t)}</span>`);
  run(
    gh,
    [
      { transform: C, opacity: 1 },
      { transform: `${C} scale(1.1)`, opacity: 1, offset: 0.25 },
      { transform: `${C} scale(.6)`, opacity: 0 },
    ],
    { duration: 400, delay },
  );
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + rnd(-0.3, 0.3),
      d = p.s * rnd(0.7, 1.4),
      sz = p.s * rnd(0.12, 0.22);
    const el = spawn(p.x, p.y, "", {
      width: sz + "px",
      height: sz + "px",
      background: col,
      border: "1px solid #8886",
      clipPath: "polygon(50% 0,100% 100%,0 80%)",
    });
    run(
      el,
      [
        { transform: `${C} rotate(0deg)`, opacity: 1 },
        {
          transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d + p.s * 0.5}px)) rotate(${rnd(-400, 400)}deg)`,
          opacity: 0,
        },
      ],
      { duration: rnd(700, 1100), delay: delay + 80, easing: "cubic-bezier(.2,.6,.4,1)" },
    );
  }
}
const HAMMER =
  '<svg viewBox="0 0 60 120" width="100%" height="100%"><rect x="26" y="30" width="8" height="88" rx="3" fill="#8a5a32"/><rect x="27" y="30" width="2.5" height="88" fill="#a8744a"/><rect x="4" y="6" width="52" height="28" rx="4" fill="#5d626b"/><rect x="4" y="6" width="52" height="8" rx="4" fill="#a2a8b1"/><rect x="4" y="28" width="52" height="6" fill="#43474e"/></svg>';

/* smooth piece movement and capture */
function slideOne(from, to, dur) {
  const a = box(from),
    b = box(to),
    el = document.querySelector(`#board [data-i="${to}"] .pc`);
  if (!a || !b || !el || !el.animate) return;
  const dx = a.x - b.x,
    dy = a.y - b.y,
    lift = el.closest(".sq") && S.board[to] && S.board[to].t === "n" ? 1.16 : 1.07;
  el.style.position = "relative";
  el.style.zIndex = "6";
  const an = el.animate(
    [
      { transform: `translate(${dx}px,${dy}px) scale(1)` },
      { transform: `translate(${dx * 0.45}px,${dy * 0.45}px) scale(${lift})`, offset: 0.45 },
      { transform: "translate(0,0) scale(1)" },
    ],
    { duration: dur, easing: "cubic-bezier(.3,.7,.25,1)" },
  );
  an.onfinish = an.oncancel = () => {
    el.style.zIndex = "";
    el.style.position = "";
  };
}
function slideFx(f) {
  if (
    RM ||
    f.from == null ||
    f.to == null ||
    f.from === f.to ||
    f.k === "cupid" ||
    f.k === "draft" ||
    f.k === "claim" ||
    f.k === "chaos" ||
    f.k === "offer" ||
    f.k === "end"
  )
    return;
  const a = box(f.from);
  if (!a) return;
  const b = box(f.to);
  if (!b) return;
  const dist = Math.hypot(a.x - b.x, a.y - b.y) / a.s,
    dur = Math.round(Math.min(420, 190 + dist * 45));
  if (f.k === "escort") return; // escortFx carries the king past its rook itself
  if (f.k === "assassin") return; // the swoosh hides the board, and when it lifts the move is done
  if (f.k === "ghost") return; // the king fades out and in again
  slideOne(f.from, f.to, dur);
  if (f.rf != null && f.rt != null) slideOne(f.rf, f.rt, dur);
  if (f.k === "horse") return; // the hammer animation shatters its victims
  const ux = (b.x - a.x) / (Math.hypot(b.x - a.x, b.y - a.y) || 1),
    uy = (b.y - a.y) / (Math.hypot(b.x - a.x, b.y - a.y) || 1);
  for (const v of f.victims || []) {
    const p = box(v.sq);
    if (!p) continue;
    const hit = dur * 0.62,
      rot = rnd(-35, 35);
    const gh = spawn(p.x, p.y, `<span class="pc ${v.c}" style="font-size:${p.s * 0.82}px">${G(v.t)}</span>`);
    run(
      gh,
      [
        { transform: `${C} scale(1)`, opacity: 1 },
        { transform: `${C} scale(1)`, opacity: 1, offset: 0.55 },
        { transform: `${C} scale(1.12)`, opacity: 1, offset: 0.66 },
        {
          transform: `translate(calc(-50% + ${ux * p.s * 0.55}px),calc(-50% + ${uy * p.s * 0.55 + p.s * 0.15}px)) scale(.45) rotate(${rot}deg)`,
          opacity: 0,
        },
      ],
      { duration: hit / 0.62 + 260, easing: "cubic-bezier(.4,.1,.6,1)" },
    );
    burst(p, 7, [v.c === "w" ? "#fffaf2" : "#2a1a17", "#c9b48a", "#8886"], {
      size: 0.07,
      dist: 0.9,
      delay: hit,
    });
  }
}
/* a bishop's first capture arms the Martyr: a halo comes down and settles on it */
function disarmFx(a) {
  sfx("move");
  const b = box(a.sq);
  if (!b) return;
  glow(b, "radial-gradient(circle,#c9c3b066,#80786000 70%)", 700, 0);
  if (!RM) {
    const h = spawn(b.x, b.y, "", {
      width: b.s * 0.62 + "px",
      height: b.s * 0.2 + "px",
      borderRadius: "50%",
      border: `${Math.max(2, b.s * 0.05)}px solid #ffd65a`,
      boxShadow: "0 0 10px #ffd65a",
    });
    run(
      h,
      [
        { transform: `${C} translateY(-${b.s * 0.44}px) scale(1)`, opacity: 1, filter: "grayscale(0)" },
        {
          transform: `${C} translateY(-${b.s * 0.2}px) scale(.9)`,
          opacity: 0.8,
          filter: "grayscale(1)",
          offset: 0.5,
        },
        { transform: `${C} translateY(${b.s * 0.3}px) scale(.5)`, opacity: 0, filter: "grayscale(1)" },
      ],
      { duration: 900, easing: "ease-in" },
    );
  }
}
function armedFx(a) {
  sfx("sword");
  setTimeout(() => sfx("chime"), 700);
  banner("The Martyr is armed", "#a87a00");
  pulseFig(a.c, "martyr");
  const b = box(a.sq);
  if (!b) return;
  swordFx(b);
  glow(b, "radial-gradient(circle,#fff3c0dd,#e0a81c55 45%,#e0a81c00 70%)", 1300, 200);
  if (!RM) {
    const h = spawn(b.x, b.y, "", {
      width: b.s * 0.62 + "px",
      height: b.s * 0.2 + "px",
      borderRadius: "50%",
      border: `${Math.max(2, b.s * 0.05)}px solid #ffd65a`,
      boxShadow: "0 0 12px #ffd65a,inset 0 0 8px #fff3c0",
    });
    run(
      h,
      [
        { transform: `${C} translateY(-${b.s * 1.6}px) scale(1.6)`, opacity: 0 },
        { transform: `${C} translateY(-${b.s * 0.5}px) scale(1)`, opacity: 1, offset: 0.45 },
        { transform: `${C} translateY(-${b.s * 0.42}px) scale(1)`, opacity: 1, offset: 0.6 },
        { transform: `${C} translateY(-${b.s * 0.44}px) scale(1)`, opacity: 1, offset: 0.85 },
        { transform: `${C} translateY(-${b.s * 0.44}px) scale(1.2)`, opacity: 0 },
      ],
      { duration: 1700, easing: "ease-out" },
    );
    const col = spawn(b.x, b.y, "", {
      width: b.s * 0.9 + "px",
      height: b.s * 2.2 + "px",
      background: "linear-gradient(180deg,#fff6d000,#ffe08a88 60%,#fff6d000)",
      transformOrigin: "50% 100%",
    });
    run(
      col,
      [
        { transform: "translate(-50%,-100%) scaleY(0)", opacity: 0 },
        { transform: "translate(-50%,-100%) scaleY(1)", opacity: 1, offset: 0.35 },
        { transform: "translate(-50%,-100%) scaleY(1)", opacity: 0 },
      ],
      { duration: 1200 },
    );
  }
  ring(b, "#e0a81c", { delay: 600, dur: 900, to: 2.2 });
  burst(b, 14, ["#ffe08a", "#ffb030", "#fff"], { size: 0.08, up: true, rise: 0.8, delay: 650 });
}
/* a Jester is picked in secret: a card flits over every pawn of that colour, so nobody can tell which */
function jpickFx(f) {
  if (!f.quiet) {
    sfx("jokerSmall");
    banner(`${CN[f.c]} hides a Jester`, "#7b3fc4");
  }
  pulseFig(f.c, "joker");
  const ps = [];
  S.board.forEach((p, i) => {
    if (p && p.c === f.c && p.t === "p" && !p.conv) ps.push(i);
  });
  if (!ps.length) return;
  ps.sort((a, b) => F(a) - F(b));
  const bs = ps.map(box).filter(Boolean);
  if (!bs.length || RM) {
    bs.forEach((b) => glow(b, "radial-gradient(circle,#c79bffaa,#7b3fc400 70%)", 900));
    return;
  }
  const s = bs[0].s,
    card = spawn(bs[0].x, bs[0].y, figSvg("joker", s * 0.7), {
      background: "linear-gradient(160deg,#fff,#f1e6ff)",
      border: "2px solid #7b3fc4",
      borderRadius: "8px",
      padding: "2px",
      boxShadow: "0 6px 18px #0006",
    });
  const kf = [{ transform: `${C} translateY(-${s * 0.9}px) scale(.4) rotate(-20deg)`, opacity: 0 }];
  const L = bs.length * 2;
  bs.concat(bs.slice().reverse()).forEach((b, k) =>
    kf.push({
      transform: `translate(calc(-50% + ${b.x - bs[0].x}px),calc(-50% + ${b.y - bs[0].y - s * 0.55}px)) rotate(${k % 2 ? 8 : -8}deg) scale(.85)`,
      opacity: 1,
      offset: 0.08 + (0.8 * k) / L,
    }),
  );
  kf.push({ transform: `${C} translateY(-${s * 1.4}px) scale(.3) rotate(30deg)`, opacity: 0 });
  run(card, kf, { duration: 2000 + bs.length * 120, easing: "ease-in-out" });
  bs.forEach((b, k) => {
    glow(b, "radial-gradient(circle,#c79bffaa,#7b3fc400 70%)", 800, 160 + k * 140);
    glow(b, "radial-gradient(circle,#c79bffaa,#7b3fc400 70%)", 800, 160 + (2 * bs.length - 1 - k) * 140);
  });
  const B = bbox();
  if (B)
    burst({ x: B.x + B.w / 2, y: bs[0].y, s }, 18, ["#d63a76", "#2d56c8", "#e0a81c", "#c79bff"], {
      rect: true,
      spin: true,
      size: 0.14,
      dist: 3,
      fall: 0.6,
      delay: 1800,
    });
}
/* the Horse Smith wakes when one of your knights falls */
function awakenFx(h) {
  sfx("recharge");
  setTimeout(() => sfx("chime"), 380);
  banner("The Horse Smith awakens", "#c4560f");
  pulseFig(h.c, "horse");
  const a = box(h.from),
    b = h.to != null ? box(h.to) : null;
  if (a) {
    glow(a, "radial-gradient(circle,#ffd27acc,#ff8a2a55 45%,#ff8a2a00 70%)", 700);
    burst(a, 10, ["#ffc24a", "#ff8a2a", "#fff2b3"], { size: 0.07, up: true, rise: 0.6 });
  }
  if (!b) return;
  if (a && !RM) {
    const orb = spawn(a.x, a.y, "", {
      width: a.s * 0.34 + "px",
      height: a.s * 0.34 + "px",
      borderRadius: "50%",
      background: "radial-gradient(circle,#fffbe6,#ffc24a 45%,#ff8a2a00 72%)",
      boxShadow: "0 0 18px #ff9a3a",
    });
    const dx = b.x - a.x,
      dy = b.y - a.y,
      arc = -Math.max(a.s * 0.9, Math.hypot(dx, dy) * 0.35);
    run(
      orb,
      [
        { transform: `${C} scale(.4)`, opacity: 0 },
        { transform: `${C} scale(1.1)`, opacity: 1, offset: 0.12 },
        {
          transform: `translate(calc(-50% + ${dx * 0.5}px),calc(-50% + ${dy * 0.5 + arc}px)) scale(1)`,
          opacity: 1,
          offset: 0.55,
        },
        {
          transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.7)`,
          opacity: 1,
          offset: 0.92,
        },
        { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1.6)`, opacity: 0 },
      ],
      { duration: 900, delay: 200, easing: "cubic-bezier(.45,.05,.4,1)" },
    );
    for (let i = 0; i < 6; i++) {
      const t = spawn(a.x, a.y, "", {
        width: a.s * 0.1 + "px",
        height: a.s * 0.1 + "px",
        borderRadius: "50%",
        background: "#ffc24a",
      });
      const k = 0.15 + i * 0.13;
      run(
        t,
        [
          { transform: `${C}`, opacity: 0 },
          {
            transform: `translate(calc(-50% + ${dx * k}px),calc(-50% + ${dy * k + arc * 4 * k * (1 - k)}px))`,
            opacity: 0.9,
            offset: 0.5,
          },
          {
            transform: `translate(calc(-50% + ${dx * k}px),calc(-50% + ${dy * k + arc * 4 * k * (1 - k) + a.s * 0.2}px))`,
            opacity: 0,
          },
        ],
        { duration: 700, delay: 260 + i * 70 },
      );
    }
  }
  const t0 = RM ? 0 : 1050;
  glow(b, "radial-gradient(circle,#fffbe6,#ffd27aaa 40%,#ff8a2a00 70%)", 900, t0);
  ring(b, "#ff8a2a", { dur: 900, to: 3, delay: t0 });
  ring(b, "#ffe08a", { dur: 900, w: 3, to: 2.2, delay: t0 + 150 });
  burst(b, 18, ["#ffc24a", "#ff8a2a", "#fff2b3"], { size: 0.08, up: true, rise: 0.9, delay: t0, stagger: 6 });
  if (!RM) {
    const an = spawn(b.x, b.y, figSvg("horse", b.s * 0.95));
    run(
      an,
      [
        { transform: `${C} translateY(0) scale(.3)`, opacity: 0 },
        { transform: `${C} translateY(-${b.s * 0.95}px) scale(1.12)`, opacity: 1, offset: 0.35 },
        { transform: `${C} translateY(-${b.s * 0.85}px) scale(1)`, opacity: 1, offset: 0.75 },
        { transform: `${C} translateY(-${b.s * 1.2}px) scale(.9)`, opacity: 0 },
      ],
      { duration: 1500, delay: t0 },
    );
  }
  const pc = document.querySelector(`#board [data-i="${h.to}"] .pc`);
  if (pc && pc.animate && !RM)
    pc.animate(
      [
        { filter: "drop-shadow(0 0 0 #ff8a2a)" },
        { filter: "drop-shadow(0 0 10px #ff8a2a) brightness(1.15)", offset: 0.4 },
        { filter: "drop-shadow(0 0 0 #ff8a2a)" },
      ],
      { duration: 1400, delay: t0 },
    );
}
function hammerFx(f) {
  sfx("hammer");
  banner("The Horse Smith", "#4b4f57");
  pulseFig(f.c, "horse");
  const b = box(f.to);
  if (!b) return;
  if (!RM) {
    const h = spawn(b.x, b.y, HAMMER, {
      width: b.s * 1.1 + "px",
      height: b.s * 2.2 + "px",
      transformOrigin: "50% 100%",
    });
    run(
      h,
      [
        {
          transform: `translate(-50%,-100%) translate(${b.s * 0.9}px,${b.s * 0.2}px) rotate(70deg)`,
          opacity: 0,
        },
        {
          transform: `translate(-50%,-100%) translate(${b.s * 0.9}px,${b.s * 0.2}px) rotate(80deg)`,
          opacity: 1,
          offset: 0.25,
        },
        {
          transform: `translate(-50%,-100%) translate(${b.s * 0.55}px,${b.s * 0.15}px) rotate(-8deg)`,
          opacity: 1,
          offset: 0.5,
        },
        {
          transform: `translate(-50%,-100%) translate(${b.s * 0.55}px,${b.s * 0.15}px) rotate(-4deg)`,
          opacity: 1,
          offset: 0.8,
        },
        {
          transform: `translate(-50%,-100%) translate(${b.s * 0.55}px,${b.s * 0.15}px) rotate(-4deg)`,
          opacity: 0,
        },
      ],
      { duration: 700, easing: "cubic-bezier(.6,0,.9,.6)" },
    );
  }
  const t = RM ? 0 : 340;
  glow(b, "radial-gradient(circle,#fffbe6,#ffd27a99 40%,#ff8a2a00 70%)", 500, t);
  ring(b, "#ff8a2a", { delay: t, dur: 700, to: 3 });
  ring(b, "#ffe08a", { delay: t + 120, dur: 700, w: 3, to: 2.2 });
  burst(b, 22, ["#ffc24a", "#ff8a2a", "#fff2b3"], { size: 0.08, dist: 1.8, delay: t, stagger: 4 });
  for (const v of f.victims || []) shatter(v, t);
  const e = f.extra != null && box(f.extra);
  if (e) {
    glow(e, "radial-gradient(circle,#ffd27acc,#ff8a2a00 70%)", 600, t + 150);
    burst(e, 12, ["#ffc24a", "#ff8a2a"], { size: 0.08, dist: 1.2, delay: t + 150 });
  }
  shake(t);
}
function rechargeFx(f) {
  sfx("recharge");
  banner("Horse Smith recharged", "#4b4f57");
  pulseFig(f.c, "horse");
  const b = box(f.to);
  if (!b) return;
  if (!RM) {
    const a = spawn(b.x, b.y, figSvg("horse", b.s * 0.9));
    run(
      a,
      [
        { transform: `${C} translateY(0) scale(.3)`, opacity: 0 },
        { transform: `${C} translateY(-${b.s * 0.9}px) scale(1.1)`, opacity: 1, offset: 0.35 },
        { transform: `${C} translateY(-${b.s * 0.8}px) scale(1)`, opacity: 1, offset: 0.75 },
        { transform: `${C} translateY(-${b.s * 1.1}px) scale(.8)`, opacity: 0 },
      ],
      { duration: 1500 },
    );
  }
  ring(b, "#ff8a2a", { dur: 900, to: 2.6, delay: 250 });
  ring(b, "#ffe08a", { dur: 900, w: 3, delay: 450 });
  burst(b, 16, ["#ffc24a", "#ff8a2a", "#fff2b3"], { size: 0.08, up: true, rise: 0.8, delay: 300 });
}
function ascendFx(f) {
  sfx("ascend");
  const B = bbox();
  const d = f.d;
  const target = () => {
    const el = document.querySelector(`.fig[data-c="${f.c}"][data-k="${d}"]`);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + scrollX + r.width / 2, y: r.top + scrollY + r.height / 2 };
  };
  if (!B) {
    pulseFig(f.c, d);
    return;
  }
  const D = RM ? 1600 : 2900,
    cx = B.x + B.w / 2,
    cy = B.y + B.h * 0.42;
  const sh = spawn(B.x, B.y, "", {
    width: B.w + "px",
    height: B.h + "px",
    borderRadius: "6px",
    background: "radial-gradient(circle at 50% 42%,#fff4c8e0 0,#e0a81c66 30%,#1a0a10e6 70%)",
  });
  run(sh, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], {
    duration: D,
    easing: "linear",
  });
  sh.style.overflow = "hidden";
  if (!RM) {
    const rays = document.createElement("div");
    Object.assign(rays.style, {
      position: "absolute",
      left: "50%",
      top: "42%",
      width: B.w * 1.3 + "px",
      height: B.w * 1.3 + "px",
      borderRadius: "50%",
      background: "repeating-conic-gradient(#fff3c000 0deg 9deg,#fff3c055 9deg 18deg)",
    });
    sh.appendChild(rays);
    run(
      rays,
      [
        { transform: `${C} rotate(0deg) scale(.4)`, opacity: 0 },
        { transform: `${C} rotate(40deg) scale(1)`, opacity: 1, offset: 0.2 },
        { transform: `${C} rotate(120deg) scale(1.05)`, opacity: 1, offset: 0.7 },
        { transform: `${C} rotate(160deg) scale(1.1)`, opacity: 0 },
      ],
      { duration: D, easing: "linear" },
    );
  }
  const fw = B.w * 0.36,
    fg = spawn(cx, cy, figSvg(d, fw));
  const tg = target(),
    dx = tg ? tg.x - cx : 0,
    dy = tg ? tg.y - cy : 0;
  run(
    fg,
    RM
      ? [
          { transform: C, opacity: 0 },
          { transform: C, opacity: 1, offset: 0.2 },
          { transform: C, opacity: 1, offset: 0.8 },
          { transform: C, opacity: 0 },
        ]
      : [
          { transform: `${C} translateY(-${B.h * 0.5}px) scale(.5)`, opacity: 0 },
          { transform: `${C} translateY(0) scale(1.08)`, opacity: 1, offset: 0.25 },
          { transform: `${C} translateY(-6px) scale(1)`, opacity: 1, offset: 0.4 },
          { transform: `${C} translateY(4px) scale(1)`, opacity: 1, offset: 0.68 },
          {
            transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.22)`,
            opacity: tg ? 1 : 0,
            offset: 0.92,
          },
          { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.22)`, opacity: 0 },
        ],
    { duration: D, easing: "ease-in-out" },
  );
  const t1 = spawn(cx, B.y + B.h * 0.76, "", {
    font: `600 ${Math.max(14, B.w * 0.035)}px/1 var(--tf)`,
    color: "#fff3c0",
    whiteSpace: "nowrap",
    textShadow: "0 2px 8px #000",
  });
  t1.textContent = f.re ? "Recharged" : "Third deity";
  const t2 = spawn(cx, B.y + B.h * 0.85, "", {
    font: `800 ${B.w * 0.07}px/1 var(--tf)`,
    color: "#ffd65a",
    whiteSpace: "nowrap",
    textShadow: "0 3px 0 #5c1622,0 0 24px #e0a81c",
  });
  t2.textContent = DEI[d].n;
  for (const [el, dl] of [
    [t1, 200],
    [t2, 320],
  ])
    run(
      el,
      [
        { transform: `${C} translateY(12px)`, opacity: 0 },
        { transform: C, opacity: 1, offset: 0.2 },
        { transform: C, opacity: 1, offset: 0.75 },
        { transform: C, opacity: 0 },
      ],
      { duration: D - 500, delay: dl },
    );
  burst({ x: cx, y: cy, s: B.w / 8 }, 30, ["#ffe08a", "#fff", "#e0a81c"], {
    size: 0.18,
    dist: 3,
    delay: 500,
    slow: 1.4,
  });
  setTimeout(() => pulseFig(f.c, d), D * 0.92);
}
/* the Royal Escort: the rook bows and raises its banner, the king rides past it on a trail of blue and gold */
const ESCORT_SHIELD = `<svg viewBox="0 0 64 76" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="esg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f6ae0"/><stop offset="1" stop-color="#1b3a96"/></linearGradient></defs><path d="M6 8h52v26c0 20-14 32-26 38C20 66 6 54 6 34z" fill="url(#esg)" stroke="#e0a81c" stroke-width="4"/><path d="M14 14h36v20c0 14-10 24-18 28-8-4-18-14-18-28z" fill="none" stroke="#ffe08a" stroke-width="1.5" opacity=".6"/><path d="M19 42V28l6.5 6.5L32 22l6.5 12.5L45 28v14z" fill="#ffd65a" stroke="#8a5a0a" stroke-width="1.2" stroke-linejoin="round"/><circle cx="32" cy="20" r="2.6" fill="#ffd65a"/><circle cx="19" cy="26" r="2.2" fill="#ffd65a"/><circle cx="45" cy="26" r="2.2" fill="#ffd65a"/><path d="M19 46h26" stroke="#ffd65a" stroke-width="3"/></svg>`;
function escortFx(f) {
  sfx("escort");
  banner("Royal Escort", "linear-gradient(90deg,#1b3a96,#2d56c8,#1b3a96)");
  pulseFig(f.c, "escort");
  const a = box(f.from),
    b = box(f.to),
    r = box(f.rook);
  if (!a || !b) return;
  const king = document.querySelector(`#board [data-i="${f.to}"] .pc`);
  if (RM || !r || !king || !king.animate) {
    if (r) glow(r, "radial-gradient(circle,#86a3ffcc,#86a3ff00 70%)", 1000);
    ring(a, "#86a3ff", { dur: 700 });
    ring(b, "#2d56c8", { delay: 200, dur: 1000, w: 5 });
    return;
  }
  const D = 1150, // the ride
    T0 = 420; // the rook answers first
  // 1. a beam of blue light from the king to its rook
  const len = Math.hypot(r.x - a.x, r.y - a.y),
    ang = (Math.atan2(r.y - a.y, r.x - a.x) * 180) / Math.PI;
  const beam = spawn((a.x + r.x) / 2, (a.y + r.y) / 2, "", {
    width: len + "px",
    height: a.s * 0.16 + "px",
    borderRadius: "999px",
    background: "linear-gradient(90deg,#86a3ff00,#86a3ffcc 30%,#fff6 50%,#86a3ffcc 70%,#86a3ff00)",
    boxShadow: "0 0 18px #4f7dff",
  });
  run(
    beam,
    [
      { transform: `${C} rotate(${ang}deg) scaleX(0)`, opacity: 0 },
      { transform: `${C} rotate(${ang}deg) scaleX(1)`, opacity: 1, offset: 0.45 },
      { transform: `${C} rotate(${ang}deg) scaleX(1)`, opacity: 0 },
    ],
    { duration: T0 + 300 },
  );
  // 2. the rook bows and its heraldic shield rises above it
  const rook = document.querySelector(`#board [data-i="${f.rook}"] .pc`);
  if (rook && rook.animate)
    rook.animate(
      [
        { transform: "scale(1) rotate(0)" },
        { transform: "scale(1.12) rotate(-8deg)", offset: 0.3 },
        { transform: "scale(.94) rotate(4deg)", offset: 0.6 },
        { transform: "scale(1) rotate(0)" },
      ],
      { duration: 900, delay: 120 },
    );
  glow(r, "radial-gradient(circle,#b7c8ffee,#4f7dff55 45%,#4f7dff00 70%)", 1100, 80);
  const sh = spawn(r.x, r.y, ESCORT_SHIELD, {
    width: r.s * 0.7 + "px",
    height: r.s * 0.83 + "px",
    filter: "drop-shadow(0 4px 10px #0008)",
  });
  run(
    sh,
    [
      { transform: `${C} translateY(0) scale(.2)`, opacity: 0 },
      { transform: `${C} translateY(-${r.s * 0.75}px) scale(1.1)`, opacity: 1, offset: 0.3 },
      { transform: `${C} translateY(-${r.s * 0.7}px) scale(1)`, opacity: 1, offset: 0.7 },
      { transform: `${C} translateY(-${r.s * 0.95}px) scale(.9)`, opacity: 0 },
    ],
    { duration: T0 + D, delay: 100 },
  );
  // 3. the king rides: lifted, past the rook, landing on its square
  const ox = a.x - b.x,
    oy = a.y - b.y,
    mx = r.x - b.x,
    my = r.y - b.y;
  king.style.position = "relative";
  king.style.zIndex = "7";
  const an = king.animate(
    [
      { transform: `translate(${ox}px,${oy}px) scale(1)`, filter: "drop-shadow(0 0 0 #4f7dff00)" },
      {
        transform: `translate(${ox}px,${oy - a.s * 0.18}px) scale(1.18)`,
        filter: "drop-shadow(0 0 10px #4f7dff)",
        offset: 0.22,
      },
      {
        transform: `translate(${mx}px,${my - a.s * 0.42}px) scale(1.26)`,
        filter: "drop-shadow(0 0 16px #86a3ff)",
        offset: 0.6,
      },
      {
        transform: `translate(0,${-a.s * 0.12}px) scale(1.1)`,
        filter: "drop-shadow(0 0 12px #ffd65a)",
        offset: 0.88,
      },
      { transform: "translate(0,0) scale(1)", filter: "drop-shadow(0 0 0 #ffd65a00)" },
    ],
    { duration: D, delay: T0, fill: "backwards", easing: "cubic-bezier(.45,.05,.4,1)" },
  );
  an.onfinish = an.oncancel = () => {
    king.style.zIndex = "";
    king.style.position = "";
  };
  // a trail of blue and gold sparks along the ride
  const pt = (t) => {
    const k = t < 0.5 ? t / 0.5 : (t - 0.5) / 0.5;
    return t < 0.5
      ? { x: a.x + (r.x - a.x) * k, y: a.y + (r.y - a.y) * k - a.s * 0.4 * Math.sin(k * Math.PI * 0.5) }
      : { x: r.x + (b.x - r.x) * k, y: r.y + (b.y - r.y) * k - a.s * 0.4 * Math.cos(k * Math.PI * 0.5) };
  };
  for (let i = 0; i < 14; i++) {
    const t = 0.12 + (i / 13) * 0.8,
      p = pt(t),
      col = i % 3 === 2 ? "#ffd65a" : i % 2 ? "#86a3ff" : "#dfe7ff";
    const d = spawn(p.x + rnd(-4, 4), p.y + rnd(-4, 4), "", {
      width: a.s * 0.12 + "px",
      height: a.s * 0.12 + "px",
      borderRadius: "50%",
      background: col,
      boxShadow: `0 0 10px ${col}`,
    });
    run(
      d,
      [
        { transform: `${C} scale(1)`, opacity: 0.95 },
        { transform: `translate(-50%,calc(-50% + ${a.s * 0.25}px)) scale(.2)`, opacity: 0 },
      ],
      { duration: 650, delay: T0 + D * t },
    );
  }
  // 4. landing: a crown of light and gold
  const L = T0 + D * 0.9;
  glow(b, "radial-gradient(circle,#fff8dc,#ffd65a99 35%,#2d56c800 70%)", 700, L);
  ring(b, "#ffd65a", { delay: L, dur: 800, w: 4, to: 2.6 });
  ring(b, "#2d56c8", { delay: L + 120, dur: 900, w: 5, to: 3.2 });
  burst(b, 20, ["#ffd65a", "#86a3ff", "#ffffff", "#2d56c8"], {
    size: 0.08,
    dist: 1.6,
    delay: L,
    stagger: 6,
    up: true,
    rise: 0.4,
  });
  const crown = spawn(b.x, b.y, "♔", {
    font: `${b.s * 0.55}px/1 serif`,
    color: "#ffd65a",
    textShadow: "0 0 12px #ffd65a, 0 2px 0 #8a5a0a",
  });
  run(
    crown,
    [
      { transform: `${C} translateY(-${b.s * 0.2}px) scale(.4)`, opacity: 0 },
      { transform: `${C} translateY(-${b.s * 0.7}px) scale(1.05)`, opacity: 1, offset: 0.35 },
      { transform: `${C} translateY(-${b.s * 0.95}px) scale(1)`, opacity: 0 },
    ],
    { duration: 1000, delay: L },
  );
}
/* Valerie's Sacrifice: a knight given up on purpose wakes the Horse Smith. Princess Valerie's spirit rises from
   the fallen knight in a pillar of light, rose petals fall, and her light flies to the knight that is left. */
function valerieSacFx(h) {
  sfx("recharge");
  setTimeout(() => sfx("ascend"), 250);
  banner("Valerie's Sacrifice", "linear-gradient(90deg,#8a1c4a,#d63a76,#e0a81c)");
  pulseFig(h.c, "horse");
  const a = box(h.from),
    b = h.to != null ? box(h.to) : null;
  if (!a) return awakenFx(h);
  if (RM) {
    glow(a, "radial-gradient(circle,#ffd6e6cc,#d63a7655 45%,#d63a7600 70%)", 900);
    if (b) ring(b, "#e0a81c", { delay: 300, dur: 900 });
    return;
  }
  const BB = bbox();
  // pillar of light over the knight's square
  const pil = spawn(a.x, a.y - a.s * 1.4, "", {
    width: a.s * 0.9 + "px",
    height: a.s * 3.2 + "px",
    borderRadius: "999px",
    background: "linear-gradient(0deg,#ffe8f200,#ffd6e6cc 35%,#fff8e7ee 60%,#ffe8f200)",
    filter: "blur(2px)",
  });
  run(
    pil,
    [
      { transform: `${C} scaleY(.1)`, opacity: 0 },
      { transform: `${C} scaleY(1)`, opacity: 1, offset: 0.25 },
      { transform: `${C} scaleY(1)`, opacity: 0.9, offset: 0.7 },
      { transform: `${C} scaleY(1.1) scaleX(.4)`, opacity: 0 },
    ],
    { duration: 2300, easing: "ease-out" },
  );
  glow(a, "radial-gradient(circle,#fff,#ffd6e6 30%,#d63a7600 70%)", 1100, 100);
  // Valerie's spirit rises
  const vs = Math.max(72, a.s * 1.8),
    v = spawn(a.x, a.y, VALERIE_SVG("ghost"), {
      width: vs + "px",
      height: vs * 1.17 + "px",
      filter: "drop-shadow(0 0 14px #ffd6e6) drop-shadow(0 0 4px #fff)",
    });
  run(
    v,
    [
      { transform: `${C} translateY(0) scale(.3)`, opacity: 0 },
      { transform: `${C} translateY(-${a.s * 0.9}px) scale(1)`, opacity: 1, offset: 0.3 },
      { transform: `${C} translateY(-${a.s * 1.1}px) scale(1)`, opacity: 1, offset: 0.65 },
      { transform: `${C} translateY(-${a.s * 1.8}px) scale(.85)`, opacity: 0 },
    ],
    { duration: 2600, easing: "ease-in-out" },
  );
  // her name under the spirit
  const nm = spawn(a.x, a.y + a.s * 0.15, "", {
    font: `700 ${Math.max(12, a.s * 0.2)}px/1 var(--tf)`,
    color: "#fff",
    whiteSpace: "nowrap",
    textShadow: "0 0 8px #d63a76, 0 2px 4px #000",
  });
  nm.textContent = "Princess Valerie";
  run(
    nm,
    [
      { transform: `${C} translateY(6px)`, opacity: 0 },
      { transform: C, opacity: 1, offset: 0.25 },
      { transform: C, opacity: 1, offset: 0.75 },
      { transform: `${C} translateY(-6px)`, opacity: 0 },
    ],
    { duration: 2200, delay: 300 },
  );
  // rose petals drifting down across the board
  const P = BB || { x: a.x - a.s * 3, y: a.y - a.s * 3, w: a.s * 6, h: a.s * 6 };
  for (let i = 0; i < 26; i++) {
    const x = rnd(P.x, P.x + P.w),
      y0 = P.y + rnd(-a.s * 0.3, P.h * 0.4),
      sz = a.s * rnd(0.12, 0.22),
      col = ["#d63a76", "#f4a6b8", "#ff6f96", "#ffd1dc"][i % 4];
    const pe = spawn(x, y0, "", {
      width: sz + "px",
      height: sz * 0.7 + "px",
      background: col,
      borderRadius: "70% 0 70% 0",
      opacity: 0.9,
    });
    run(
      pe,
      [
        { transform: `${C} translate(0,0) rotate(0deg)`, opacity: 0 },
        {
          transform: `${C} translate(${rnd(-20, 20)}px,${a.s * 0.6}px) rotate(${rnd(-160, 160)}deg)`,
          opacity: 0.95,
          offset: 0.2,
        },
        {
          transform: `${C} translate(${rnd(-50, 50)}px,${a.s * rnd(1.6, 2.6)}px) rotate(${rnd(-420, 420)}deg)`,
          opacity: 0,
        },
      ],
      { duration: rnd(1800, 2600), delay: 300 + i * 45, easing: "ease-in" },
    );
  }
  // her light flies to the knight that is left, which wakes
  if (b) {
    for (let i = 0; i < 10; i++) {
      const d = spawn(a.x, a.y - a.s * 0.9, "", {
        width: a.s * 0.13 + "px",
        height: a.s * 0.13 + "px",
        borderRadius: "50%",
        background: i % 2 ? "#ffd65a" : "#ffd6e6",
        boxShadow: "0 0 12px #ffd65a",
      });
      run(
        d,
        [
          { transform: `${C} translate(0,0) scale(1)`, opacity: 0 },
          {
            transform: `${C} translate(${rnd(-14, 14)}px,${rnd(-14, 14)}px) scale(1.2)`,
            opacity: 1,
            offset: 0.2,
          },
          { transform: `${C} translate(${b.x - a.x}px,${b.y - a.y + a.s * 0.9}px) scale(.4)`, opacity: 0.9 },
        ],
        { duration: 800, delay: 1500 + i * 60, easing: "cubic-bezier(.5,0,.6,1)" },
      );
    }
    const t = 2250;
    glow(b, "radial-gradient(circle,#fffbe6,#ffd27a99 40%,#ff8a2a00 70%)", 800, t);
    ring(b, "#e0a81c", { delay: t, dur: 900, w: 4, to: 2.8 });
    ring(b, "#d63a76", { delay: t + 150, dur: 900, w: 3, to: 2.2 });
    burst(b, 18, ["#ffc24a", "#ff8a2a", "#fff2b3", "#ffd6e6"], { size: 0.08, up: true, rise: 0.8, delay: t });
    setTimeout(() => sfx("chime"), t);
  }
}
/* Ghost Escort: the king turns to mist, drifts as a pale spirit and forms again where it lands */
function ghostFx(f) {
  sfx("ghost");
  banner("Ghost Escort", "linear-gradient(90deg,#2b3550,#6f7fa8,#2b3550)");
  const a = box(f.from),
    b = box(f.to);
  if (!a || !b) return;
  const k = `<span class="pc ${f.c}" style="font-size:${a.s * 0.82}px">${G("k")}</span>`;
  const pc = document.querySelector(`#board [data-i="${f.to}"] .pc`);
  glow(a, "radial-gradient(circle,#dfe8ffcc,#8fa3d855 45%,#8fa3d800 70%)", 700);
  if (RM || !pc) {
    glow(b, "radial-gradient(circle,#dfe8ffcc,#8fa3d855 45%,#8fa3d800 70%)", 700, 200);
    return;
  }
  pc.animate(
    [
      { opacity: 0, filter: "blur(6px)" },
      { opacity: 0, filter: "blur(6px)", offset: 0.6 },
      { opacity: 1, filter: "blur(0)" },
    ],
    { duration: 1300, easing: "ease-out" },
  );
  const sp = spawn(a.x, a.y, k, { filter: "drop-shadow(0 0 10px #c8d6ff) grayscale(.4)", opacity: 0.85 });
  run(
    sp,
    [
      { transform: `${C} scale(1)`, opacity: 0.95, filter: "blur(0) drop-shadow(0 0 10px #c8d6ff)" },
      {
        transform: `${C} translateY(-${a.s * 0.35}px) scale(1.15)`,
        opacity: 0.6,
        filter: "blur(2px) drop-shadow(0 0 16px #c8d6ff)",
        offset: 0.25,
      },
      {
        transform: `translate(calc(-50% + ${b.x - a.x}px),calc(-50% + ${b.y - a.y - a.s * 0.35}px)) scale(1.15)`,
        opacity: 0.6,
        filter: "blur(2px) drop-shadow(0 0 16px #c8d6ff)",
        offset: 0.75,
      },
      {
        transform: `translate(calc(-50% + ${b.x - a.x}px),calc(-50% + ${b.y - a.y}px)) scale(1)`,
        opacity: 0,
        filter: "blur(4px)",
      },
    ],
    { duration: 1300, easing: "ease-in-out" },
  );
  for (let i = 0; i < 12; i++) {
    const t = i / 11,
      x = a.x + (b.x - a.x) * t,
      y = a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * a.s * 0.4;
    const w = spawn(x, y, "", {
      width: a.s * 0.5 + "px",
      height: a.s * 0.5 + "px",
      borderRadius: "50%",
      background: "radial-gradient(circle,#e8eeffaa,#8fa3d800 70%)",
      filter: "blur(3px)",
    });
    run(
      w,
      [
        { transform: `${C} scale(.3)`, opacity: 0 },
        { transform: `${C} scale(1)`, opacity: 0.8, offset: 0.3 },
        { transform: `${C} translateY(-${a.s * 0.3}px) scale(1.6)`, opacity: 0 },
      ],
      { duration: 1100, delay: 200 + i * 55 },
    );
  }
  ring(b, "#c8d6ff", { delay: 950, dur: 800, w: 2, to: 2.2 });
}
/* Jester's Trap: the Jester that was taken bursts into confetti and a card flits over its side's pawns,
   so nobody can tell which one it slipped into */
function jtrapFx(j) {
  sfx("jokerSmall");
  banner("Jester's Trap", "linear-gradient(90deg,#4a1f86,#7b3fc4,#d63a76)");
  const a = box(j.from);
  if (a) {
    burst(a, 22, ["#7b3fc4", "#ffd65a", "#d63a76", "#3aa0ff", "#fff"], {
      size: 0.09,
      dist: 1.4,
      up: true,
      rise: 0.6,
    });
    ring(a, "#b98cff", { dur: 700, w: 3, to: 2.4 });
    if (!RM) {
      const hat = spawn(a.x, a.y, figSvg("joker"), { width: a.s * 0.9 + "px", height: a.s * 1.1 + "px" });
      run(
        hat,
        [
          { transform: `${C} scale(.6) rotate(0)`, opacity: 1 },
          { transform: `${C} translateY(-${a.s * 0.8}px) scale(1) rotate(-12deg)`, opacity: 1, offset: 0.4 },
          { transform: `${C} translateY(-${a.s * 1.4}px) scale(.3) rotate(200deg)`, opacity: 0 },
        ],
        { duration: 1100 },
      );
    }
  }
  setTimeout(() => jpickFx({ c: j.c, quiet: true }), 650);
}
function playFx(f) {
  try {
    slideFx(f);
    if (f.hsact)
      setTimeout(
        () => (f.vsac ? valerieSacFx(f.hsact) : awakenFx(f.hsact)),
        f.martyr ? 1700 : f.k === "normal" || f.k === "ep" ? 450 : 1100,
      );
    switch (f.k) {
      case "draft":
        sfx("pick");
        pulseFig(f.c, f.d);
        break;
      case "start":
        startFx(S.rush ? `Boss ${S.rush.at} of 8: ${BotName()}` : S.camp ? `Chapter ${["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"][S.camp - 1]}: ${campB().t}` : "");
        break;
      case "claim":
        ascendFx(f);
        break;
      case "trapgo":
        startFx("Jester's Trap");
        for (const c of ["w", "b"]) setTimeout(() => pulseFig(c, "joker"), 3000);
        break;
      case "chaos":
        startFx("Chaos mode");
        for (const c of ["w", "b"]) KEYS.forEach((d, i) => setTimeout(() => pulseFig(c, d), 3000 + i * 120));
        break;
      case "offer":
        sfx("chime");
        break;
      case "end":
        sfx("over");
        break;
      case "cupid":
        cupidFx(f);
        break;
      case "intercept":
        guardFx(f);
        break;
      case "assassin":
        assassinFx(f);
        break;
      case "joker":
      case "jstep":
        jokerFx(f);
        break;
      case "jpick":
        jpickFx(f);
        break;
      case "horse":
        hammerFx(f);
        break;
      case "escort":
        escortFx(f);
        break;
      case "ghost":
        ghostFx(f);
        break;
      default:
        sfx(f.captured ? "capture" : "move");
    }
    if (f.recharged) setTimeout(() => rechargeFx(f), 250);
    if (f.jtrap) setTimeout(() => jtrapFx(f.jtrap), f.martyr ? 1500 : 420);
    if (f.armed) setTimeout(() => armedFx(f.armed), f.k === "normal" ? 480 : 1100);
    if (f.disarmed) setTimeout(() => disarmFx(f.disarmed), f.k === "normal" ? 420 : 1000);
    if (f.martyr) setTimeout(() => martyrFx(f), f.k === "normal" || f.k === "ep" ? 260 : 800);
    if (f.over && /^Checkmate/.test(S.result || "")) setTimeout(mateFx, f.martyr ? 1300 : 620);
    else if (f.over) setTimeout(() => sfx("over"), f.martyr ? 1200 : 650);
    else if (f.check) setTimeout(() => sfx("check"), f.martyr ? 1000 : 320);
  } catch (e) {}
}
const rid = () => Math.random().toString(36).slice(2, 10);
const DCOL = {
  cupid: "#d63a76",
  assassin: "#c0192d",
  horse: "#e07a12",
  escort: "#2d56c8",
  joker: "#7b3fc4",
  martyr: "#b8860b",
};
const TYPE2D = {
  cupid: "cupid",
  intercept: "cupid",
  assassin: "assassin",
  horse: "horse",
  escort: "escort",
  joker: "joker",
  jstep: "joker",
};
let thr = { w: [], b: [] },
  warnOn = true;
// in puzzles the threat markers would give the answer away
const showWarn = () => warnOn && !(S.lesson && (S.lesson.kind === "gen" || S.lesson.kind === "puz"));
try {
  warnOn = localStorage.getItem("dc-warn") !== "0";
} catch (e) {}
let lastFx = null;

/* Reficul awakens */
function udFx(cb) {
  sfx("ascend");
  setTimeout(() => sfx("joker"), 900);
  const o = document.createElement("div");
  const J = botCfg.who === "jester";
  o.className = "udfx" + (J ? " jfx" : "") + (RM ? " rm" : "");
  o.setAttribute("aria-hidden", "true");
  o.innerHTML = `<div class="udrays"></div><div class="udeye">${J ? figSvg("joker") : UDSVG}</div><div class="udt"><small>You challenge</small><b>${J ? "The Jester" : "Reficul"}</b><span>${botCfg.elo} Elo · ${ELN(botCfg.elo)}${J ? " · Jester's Trap" : ""}</span></div>`;
  document.body.appendChild(o);
  const D = RM ? 1300 : 2700;
  setTimeout(() => {
    try {
      cb();
    } catch (e) {
      console.error(e);
    }
  }, D * 0.5);
  setTimeout(() => o.remove(), D);
}
/* a match begins */
function startFx(tag) {
  if (document.querySelector(".msfx")) return;
  sfx("ascend");
  const side = (c) =>
    `<div class="mss ${c}"><span class="sw ${c}"></span><b>${CN[c]}${S.bot ? (S.bot.c === c ? " · " + botName() : " · you") : net ? (net.me === c ? " · you" : "") : ""}</b><div class="msf">${S.dei[c].map((d) => `<span style="color:${DCOL[d]}">${figSvg(d)}<i>${SHORT[d]}</i></span>`).join("")}</div></div>`;
  const o = document.createElement("div");
  o.className = "msfx" + (RM ? " rm" : "");
  o.setAttribute("aria-hidden", "true");
  o.innerHTML = `${tag ? `<div class="mstag">${tag}</div>` : ""}<div class="msin">${side("w")}<div class="msvs">vs</div>${side("b")}</div><div class="mst">Let the battle begin</div>`;
  document.body.appendChild(o);
  setTimeout(() => o.remove(), RM ? 1600 : 2900);
}
