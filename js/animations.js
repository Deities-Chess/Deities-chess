// Deities Chess · Animations
/* ---------- animations ---------- */
const RM = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
const C = "translate(-50%,-50%)";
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
  if (typeof FXS !== "undefined") FXS.stop();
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
function burst(p, n, cols, o = {}) {
  if (RM) return;
  for (let i = 0; i < n; i++) {
    const sz = p.s * (o.size || 0.14) * rnd(0.6, 1.2),
      col = cols[i % cols.length];
    const el = spawn(p.x, p.y, "", {
      width: sz + "px",
      height: (o.rect ? sz * 0.5 : sz) + "px",
      background: col,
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
/* What happened on the board: one scene for every kind of move (js/fx-scenes.js, painted on the stage of js/fx-stage.js) */
const FXNAME = {
  cupid: "Cupid",
  intercept: "Cupid’s guard",
  assassin: "The Assassin",
  joker: "Jester strike",
  jstep: "Jester step",
  horse: "The Horse Smith",
  escort: "Royal Escort",
  ghost: "Ghost Escort",
  story: "The Minstrel’s Story",
  shadow: "Reficul’s Shadow",
  mpick: "The Minstrel",
};
function playFx(f) {
  try {
    FXS.need([...S.dei.w, ...S.dei.b, ...(Object.values(S.third).includes("avail") ? ["third"] : [])]);
    let land = 0, // when the move itself is done and what follows from it may begin (ms)
      d = TYPE2D[f.k];
    const aimed = FXS.aimed && FXS.aimed.k === f.k && FXS.aimed.to === f.to && performance.now() - FXS.aimed.at < 500;
    FXS.head = aimed ? { horse: 440, cupid: 1015, joker: f.reveal ? 640 : 0, assassin: 560, escort: 420, story: 430, shadow: 430 }[f.k] || 0 : 0;
    FXS.aimed = null;
    if (d) pulseFig(f.c, d);
    if (RM) land = calmFx(f);
    else
      switch (f.k) {
        case "normal":
        case "ep":
          land = MOVES.moveScene(f);
          break;
        case "castle":
          MOVES.castleScene(f);
          land = 600;
          break;
        case "cupid":
          SCN.cupid(f);
          land = 2300;
          break;
        case "intercept":
          SCN.guard(f);
          land = 700;
          break;
        case "assassin":
          SCN.assassin(f);
          land = 2150;
          break;
        case "horse":
          SCN.horse(f);
          land = 2300;
          break;
        case "escort":
          SCN.escort(f);
          land = 2150;
          break;
        case "ghost":
          SCN.ghost(f);
          land = 1300;
          break;
        case "joker":
        case "jstep":
          if (f.reveal) SCN.jester(f);
          else SCN.trick(f);
          land = f.reveal ? 2500 : 750;
          break;
        case "story":
          land = SCN.story(f);
          break;
        case "shadow":
          land = SCN.shadow(f);
          break;
        case "mpick":
          pulseFig(f.c, "minstrel");
          SCN.mpick(f);
          break;
        case "jpick":
          pulseFig(f.c, "joker");
          SCN.pick(f.c);
          break;
        case "claim":
          setTimeout(() => pulseFig(f.c, f.d), SCN.ascend(f) - 300);
          break;
      }
    land = Math.max(0, land - FXS.head);
    switch (f.k) {
      case "draft":
        sfx("pick");
        if (!RM) chosenFx(f, dealAgain);
        break;
      case "start":
        if (f.d && !RM) {
          sfx("pick");
          chosenFx(f, () => {
            if (!net) clkT0 = performance.now(); // White's clock does not run during the scene
            startFx("");
          });
          break;
        }
        startFx(S.rush ? `Boss ${S.rush.at} of 8: ${BotName()}` : S.camp === 9 ? `Reficul's Side: ${campB().t}` : S.camp ? `Chapter ${["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"][S.camp - 1]}: ${campB().t}` : "");
        break;
      case "trapgo":
        startFx("Jester's Trap");
        for (const c of ["w", "b"]) setTimeout(() => pulseFig(c, "joker"), 3000);
        break;
      case "chaos":
        startFx("Chaos mode");
        for (const c of ["w", "b"]) S.dei[c].forEach((d, i) => setTimeout(() => pulseFig(c, d), 3000 + i * 120));
        break;
      case "offer":
        sfx("chime");
        break;
      case "end":
        if (RM) sfx("over");
        else MOVES.endScene(0);
        break;
    }
    if (RM) return;
    // what the move set off, one after the other
    if (f.martyr) {
      pulseFig(f.martyr.vc, "martyr");
      land += SCN.martyr(f, land) - 350;
    }
    if (f.hsact) {
      pulseFig(f.hsact.c, "horse");
      if (f.vsac) {
        land += SCN.valerie(f.hsact, land + 150) - 100;
      } else {
        land += SCN.awaken(f.hsact, land + 100) - 200;
      }
    }
    if (f.recharged) {
      pulseFig(f.c, "horse");
      SCN.recharge(f, land);
      land += 300;
    }
    if (f.jtrap) SCN.trap(f.jtrap, land);
    if (f.armed) {
      pulseFig(f.armed.c, "martyr");
      SCN.armed(f.armed, land + 80);
      land += 300;
    }
    if (f.disarmed) SCN.disarmed(f.disarmed, land);
    if (f.faded) SCN.fade(f.faded, land);
    if (f.woke) SCN.wake(f.woke, land + (f.slept ? 500 : 60));
    if (f.slept && !f.over) SCN.slept(f, land + 100);
    if (f.over && /^Checkmate/.test(S.result || "")) MOVES.mateScene(land + 60);
    else if (f.over) MOVES.endScene(land + 150);
    else if (f.check) MOVES.checkScene(land + 20);
  } catch (e) {
    console.error(e);
  }
}
// a deity is chosen in the draft: its weapon falls, out of the card that was picked
function chosenFx(f, done) {
  const m = FXS.middle(),
    e = document.querySelector(`.dcc[data-d="${f.d}"]`),
    r = e && e.getBoundingClientRect(),
    k = (m.right - m.left) / 8,
    lim = (v) => Math.max(0, Math.min(8, v));
  SCN.ascend(f, {
    from: r ? { x: lim((r.left + r.width / 2 - m.left) / k), y: lim((r.top + r.height / 2 - m.top) / k) } : { x: 4, y: 6 },
    sub: `${CN[f.c]}'s ${S.dei[f.c].length > 1 ? "second" : "first"} deity`.toUpperCase(),
    done,
  });
}
// the cards are dealt for the next choice when the scene is over
function dealAgain() {
  if (S.phase !== "draft") return;
  dealKey = null;
  render();
}
/* reduced motion: a sound, light on the squares and the name of the ability */
function calmFx(f) {
  if (["draft", "start", "trapgo", "chaos", "offer", "end", "jpick", "mpick"].includes(f.k)) {
    if (f.k === "jpick") sfx("jokerSmall");
    if (f.k === "mpick") sfx("lute");
    return 0;
  }
  const mate = f.over && /^Checkmate/.test(S.result || ""),
    d = f.martyr ? "martyr" : f.k === "claim" ? f.d : TYPE2D[f.k],
    say = mate
      ? "Checkmate"
      : f.martyr
        ? "The Martyr"
        : f.k === "claim"
          ? DEI[f.d].n
          : f.vsac
            ? "Valerie's Sacrifice"
            : f.hsact
              ? "The Horse Smith awakens"
              : f.jtrap
                ? "Jester's Trap"
                : f.recharged
                  ? "Horse Smith recharged"
                  : f.armed
                    ? "The Martyr is armed"
                    : FXNAME[f.k] || (f.check ? "Check" : "");
  sfx(mate ? "mate" : f.over ? "over" : f.check ? "check" : say ? "chime" : f.captured ? "capture" : "move");
  if (say) MOVES.still(mate || f.check ? [kingSq(S.board, S.turn)] : [f.from, f.to].filter((i) => i != null), mate || f.check ? "#ff3350" : MOVES.COL[d] || "#ffd65a", say, mate ? 2600 : 1500);
  return 0;
}
const rid = () => Math.random().toString(36).slice(2, 10);
const DCOL = {
  cupid: "#d63a76",
  assassin: "#c0192d",
  horse: "#e07a12",
  escort: "#2d56c8",
  joker: "#7b3fc4",
  martyr: "#b8860b",
  minstrel: "#12858c",
  reficul: "#6d5a8c",
};
const TYPE2D = {
  cupid: "cupid",
  intercept: "cupid",
  assassin: "assassin",
  horse: "horse",
  escort: "escort",
  joker: "joker",
  jstep: "joker",
  story: "minstrel",
  shadow: "reficul",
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
