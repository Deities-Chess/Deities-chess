// Deities Chess · The campaign: the journey to the next chapter
//
// When a chapter is finished for the first time, the book closes and Valerie sets out. The camera rises a little and goes
// with her, every step leaves a red mark on the map, the haze over the next land opens, and its seal is pressed on the paper.
//   campTravel(n)   n: how many chapters are finished now (1 to 7). She goes from stop n - 1 to stop n.
// Only transforms and opacity change. A click or a key goes straight to the end; with reduced motion nobody travels.

// where Valerie stands beside a stop, and where her horse does
const CAMP_STAND = { val: [-70, 24], horse: [-138, 24] };
// has she the horse with her after so many chapters?
const CAMP_HORSE = [0, 0, 1, 0, 1, 1, 1, 0, 1];

function campTravel(n) {
  if (document.querySelector(".trav")) return;
  const map = $("#cmap"),
    mover = $("#mover"),
    horse = CAMP_HORSE[n],
    from = CAMP_STOPS[n - 1],
    to = CAMP_STOPS[n];
  // the road, measured in units of the map
  const P = CAMP_ROADS[n - 1].match(/-?\d+/g).map(Number),
    pts = [];
  let len = 0;
  for (let i = 0; i < P.length; i += 2) {
    if (i) len += Math.hypot(P[i] - P[i - 2], P[i + 1] - P[i - 1]);
    pts.push([len, P[i], P[i + 1]]);
  }
  let k = 0;
  const on = (d) => {
    while (k < pts.length - 2 && pts[k + 1][0] < d) k++;
    while (k && pts[k][0] > d) k--;
    const a = pts[k],
      b = pts[k + 1],
      u = Math.max(0, Math.min(1, (d - a[0]) / (b[0] - a[0] || 1)));
    return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, Math.atan2(b[2] - a[2], b[1] - a[1])];
  };
  const WALK = Math.max(3600, Math.min(6800, len * (horse ? 2.5 : 3))),
    START = 900,
    END = START + WALK;

  // what she leaves behind on the paper
  const marks = [];
  let h = "";
  for (let d = 24; d < len - 20; d += 36) {
    const [x, y, a] = on(d);
    if (campBehind(x, y) > 0.5) continue;
    marks.push(d / len);
    h += `<i class="mstep" style="${campAt(x, y)};rotate:${((a * 180) / Math.PI).toFixed(1)}deg"></i>`;
  }
  const land = document.createElement("div");
  land.className = "travl";
  land.innerHTML = h + campHaze(n - 1) + `<i class="tring" style="${campAt(to.x, to.y)}"></i>`;
  mover.insertBefore(land, mover.querySelector(".mval")); // below Valerie
  const steps = land.querySelectorAll(".mstep"),
    val = mover.querySelector(".mval:not(.mhorse)"),
    hor = mover.querySelector(".mhorse"),
    seal = mover.querySelector(`[data-stop="${n}"]`),
    road = mover.querySelector(`.mapnow path:nth-of-type(${n})`);
  // the road of this journey is not drawn in yet, and the later haze is already in the map below
  road.style.visibility = "hidden";
  land.querySelectorAll(".mhaze").forEach((z) => +z.dataset.haze !== n && z.remove());
  const haze = land.querySelector(".mhaze");

  const o = document.createElement("div");
  o.className = "trav";
  o.setAttribute("role", "dialog");
  o.setAttribute("aria-modal", "true");
  o.setAttribute("aria-label", `Valerie travels from ${from.n} to ${to.n}.`);
  o.innerHTML = `<div class="tname"><b>${to.n}</b><i></i><span>${chName(n)}: ${CHAPTERS[n].t}</span></div><button class="btn" type="button">Skip</button>`;
  document.body.appendChild(o);
  document.body.classList.add("travelling");
  VIEW.stop();
  const name = o.querySelector(".tname"),
    btn = o.querySelector("button");
  btn.focus({ preventScroll: true });

  let raf = 0,
    t0 = 0,
    shown = 0,
    beat = 0,
    over = false;
  const anims = [],
    timers = [],
    run = (el, f, duration, delay = 0, easing = "ease-out") => {
      const a = el.animate(f, { duration, delay, easing, fill: "both" });
      anims.push(a);
      return a;
    };
  const ease = (u) => (u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2),
    put = (el, x, y, [dx, dy], flip, hop, seen) => (el.style.cssText = `${campAt(x + dx, y + dy)};opacity:${seen};transform:translateY(${hop}%) scaleX(${flip})`);
  run(seal, [{ opacity: 0 }, { opacity: 0 }], 1);
  function frame(t) {
    if (over) return;
    t0 = t0 || t;
    const ms = t - t0,
      u = Math.max(0, Math.min(1, (ms - START) / WALK)),
      e = ease(u),
      [x, y, a] = on(e * len),
      walking = u > 0 && u < 1,
      left = Math.cos(a) < -0.25;
    // on the way the figures go on the road itself; at both ends they stand beside the seal
    const off = Math.min(1, (e * len) / 60, (1 - e) * 9),
      seen = 1 - campBehind(x, y),
      hop = walking ? -Math.abs(Math.sin(ms / (horse ? 95 : 130))) * 7 : 0,
      near = ([dx, dy], way) => [dx * (1 - off) + way * off, dy * (1 - off) + 8 * off];
    put(val, x, y, near(CAMP_STAND.val, 0), 1, hop, seen);
    if (hor) put(hor, x, y, near(CAMP_STAND.horse, left ? 64 : -64), !left && off > 0.5 ? -1 : 1, walking ? -Math.abs(Math.sin(ms / 95 + 0.9)) * 6 : 0, seen);
    while (shown < marks.length && marks[shown] <= e) steps[shown++].classList.add("on");
    // the camera rises on the way and comes down again at the end
    const a0 = Math.max(0, 1 - e * 3) ** 2,
      a1 = Math.max(0, e * 3 - 2) ** 2;
    map.style.transform = VIEW.cam(x + (from.look[0] - from.x) * a0 + (to.look[0] - to.x) * a1, y + (from.look[1] - from.y) * a0 + (to.look[1] - to.y) * a1, 1 - 0.24 * Math.sin(Math.PI * Math.min(1, Math.max(0, (ms - 300) / (END + 300)))) ** 0.8);
    if (walking && ms > beat) (beat = ms + (horse ? 2500 : 1650)), sfx(horse ? "gallop" : "steps");
    if (ms < END + 320) raf = requestAnimationFrame(frame);
  }
  if (haze) run(haze, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(1.35)" }], 2600, END - 1900, "ease-in-out");
  run(seal, [{ opacity: 0, transform: "scale(2.6) rotate(-14deg)" }, { opacity: 1, transform: "scale(0.94) rotate(2deg)", offset: 0.7 }, { opacity: 1, transform: "none" }], 420, END + 250, "cubic-bezier(0.5,0,0.9,0.5)");
  run(land.querySelector(".tring"), [{ opacity: 0.9, transform: "scale(0.2)" }, { opacity: 0, transform: "scale(1)" }], 1100, END + 540).effect.updateTiming({ fill: "forwards" });
  run(name, [{ opacity: 0, letterSpacing: "0.02em" }, { opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.8 }, { opacity: 0, letterSpacing: "0.1em" }], 3300, END + 500, "linear");
  timers.push(
    setTimeout(() => sfx("thud"), END + 530),
    setTimeout(() => sfx(n === 7 ? "dread" : "bells"), END + 750),
    setTimeout(done, END + 3900),
  );
  raf = requestAnimationFrame(frame);

  function done() {
    if (over) return;
    over = true;
    cancelAnimationFrame(raf);
    timers.forEach(clearTimeout);
    anims.forEach((a) => a.cancel());
    o.remove();
    document.body.classList.remove("travelling");
    removeEventListener("resize", done);
    document.removeEventListener("keydown", key, true);
    map.style.transform = "";
    drawMap();
    VIEW.fit();
    VIEW.show(n, true);
    VIEW.stir();
    mapNote(n);
    document.querySelector(`[data-stop="${n}"]`).focus({ preventScroll: true });
  }
  function key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    e.stopPropagation();
    if (e.key === "Tab") return e.preventDefault(); // there is only one button
    if (["Escape", "Enter", " ", "ArrowRight"].includes(e.key)) e.preventDefault(), e.repeat || done();
  }
  addEventListener("resize", done);
  document.addEventListener("keydown", key, true);
  o.onclick = done;
}
