// Deities Chess · The campaign: the short film after the last bell, which ends the story
//
// The bell rings over Hadevlnyia by night. Then the camera rises until the whole map can be seen, the road Valerie has
// walked lights up from stop to stop, and it grows light. It is the map itself that moves (VIEW, campaign-map.js); only
// transforms, opacity and the line of the road are animated, each once, so nothing keeps running when it is over.
//   campFilm()   closes the book and plays it. A click or a key jumps to its end; another one goes back to the map

function campFilm() {
  if (document.querySelector(".film")) return;
  closeStory();
  VIEW.show(0, true);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches,
    map = $("#cmap"),
    home = CAMP_STOPS[0],
    pct = (x, y) => `left:${(x / CAMP_W) * 100}%;top:${(y / CAMP_H) * 100}%`,
    runs = [],
    timers = [];
  let over = false,
    leaving = false;

  // on the land: the night, the road and its lights, and the ringing
  const land = document.createElement("div");
  land.className = "filml";
  land.innerHTML =
    `<div class="fnight"></div><svg viewBox="0 0 ${CAMP_W} ${CAMP_H}" aria-hidden="true">${CAMP_ROADS.map((d) => `<g><path pathLength="1" d="${d}"/><path pathLength="1" d="${d}"/></g>`).join("")}</svg>` +
    CAMP_STOPS.slice(0, BONUS).map((s) => `<i class="flamp" style="${pct(s.x, s.y)}"></i>`).join("") +
    [0, 1, 2, 3].map(() => `<i class="fring" style="${pct(home.x, home.y)}"></i>`).join("");
  map.appendChild(land);
  // on the window: two dark bars, the last words and the buttons
  const o = document.createElement("div");
  o.className = "film";
  o.setAttribute("role", "dialog");
  o.setAttribute("aria-modal", "true");
  o.setAttribute("aria-label", "The end of the story. Night over Hadevlnyia: a small bell rings, and the whole road Valerie has walked lights up on the map.");
  o.innerHTML = `<div class="fdark"></div><i class="fbar"></i><i class="fbar"></i><p class="fend">The End</p><button class="btn" type="button">Skip</button>`;
  document.body.appendChild(o);
  document.body.classList.add("filming");
  const btn = o.querySelector("button"),
    dark = o.querySelector(".fdark"),
    end = o.querySelector(".fend");

  // the camera looks at a point of the land; zoom 1 is the usual size of the map
  function cam(px, py, zoom) {
    const { s, W, H } = VIEW.box(),
      w = CAMP_W * s * zoom,
      h = CAMP_H * s * zoom,
      put = (p, size, win) => (size <= win ? (win - size) / 2 : Math.max(win - size, Math.min(0, win / 2 - p * size)));
    return `translate3d(${put(px / CAMP_W, w, W)}px,${put(py / CAMP_H, h, H)}px,0) scale(${zoom})`;
  }
  // from high above: the land fills a wide window; on an upright phone all of its width is shown
  function high() {
    const { s, W, H } = VIEW.box(),
      a = W / (CAMP_W * s);
    return cam(CAMP_W / 2, CAMP_H / 2, W < H ? a : Math.max(a, H / (CAMP_H * s)));
  }
  const run = (el, frames, duration, delay = 0, easing = "ease-in-out") => {
    const a = el.animate(frames, { duration, delay, easing, fill: "both" });
    runs.push(a);
    return a;
  };
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));

  map.style.transformOrigin = "0 0";
  run(dark, [{ opacity: 1 }, { opacity: 0 }], 1500, 100);
  land.querySelectorAll(".fring").forEach((r, i) => run(r, [{ transform: "scale(0.05)", opacity: 0.9 }, { transform: "scale(1)", opacity: 0 }], 2300, [900, 1250, 2700, 3050][i], "cubic-bezier(0.1,0.6,0.4,1)"));
  const up = run(map, [{ transform: cam(home.x, home.y, 1.5) }, { transform: high() }], 8200, 3400, "cubic-bezier(0.45,0,0.2,1)");
  run(land.querySelector(".fnight"), [{ opacity: 1 }, { opacity: 0 }], 6400, 5400);
  const lamps = land.querySelectorAll(".flamp");
  run(lamps[0], [{ opacity: 0.35 }, { opacity: 1 }], 900, 700);
  land.querySelectorAll("g").forEach((g, i) => {
    const at = 4600 + i * 850;
    for (const p of g.children) run(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 850, at, "linear");
    run(lamps[i + 1], [{ opacity: 0 }, { opacity: 1 }], 600, at + 700);
  });
  run(end, [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], 1600, 11200, "ease-out");
  if (!still) {
    later(900, () => sfx("jingle"));
    later(2700, () => sfx("jingle"));
    later(11000, () => sfx("bells"));
    later(12800, rest);
  }

  // the last picture: the whole land by day, and the way back
  function rest() {
    if (over) return;
    over = true;
    timers.forEach(clearTimeout);
    map.style.transform = high();
    runs.forEach((a) => a.finish());
    up.cancel();
    map.style.willChange = "auto"; // drawn once more at this size, so it is sharp
    btn.textContent = "Return to the map";
    btn.classList.add("pri");
    btn.focus({ preventScroll: true });
  }
  // down to Hadevlnyia again
  function leave() {
    if (leaving) return;
    leaving = true;
    o.classList.add("bye");
    map.style.willChange = "";
    const from = map.style.transform;
    VIEW.fit();
    VIEW.show(0, true);
    const { x, y } = VIEW.box(),
      done = () => {
        removeEventListener("resize", sized);
        document.removeEventListener("keydown", key, true);
        map.style.transformOrigin = "";
        land.remove();
        o.remove();
        document.body.classList.remove("filming");
        VIEW.fit();
        VIEW.stir();
        mapNote(campGet().ch === BONUS ? BONUS : 0); // the bonus story has just opened
        const b = document.querySelector('[data-stop="0"]');
        b.focus({ preventScroll: true });
      };
    if (still) return done();
    land.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1300, fill: "both" });
    const a = map.animate([{ transform: from }, { transform: `translate3d(${-x}px,${-y}px,0) scale(1)` }], { duration: 1700, easing: "cubic-bezier(0.5,0,0.2,1)" });
    a.onfinish = done;
  }
  const next = () => (over ? leave() : rest());
  // the map gets a new size with the window: the film goes straight to its last picture
  function sized() {
    if (leaving) return;
    rest();
    map.style.transform = high();
  }
  function key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    e.stopPropagation();
    if (e.key === "Tab") return e.preventDefault(); // there is only one button
    if (["Escape", "Enter", " ", "ArrowRight"].includes(e.key)) e.preventDefault(), e.repeat || next();
  }
  addEventListener("resize", sized);
  document.addEventListener("keydown", key, true);
  // before the end a click anywhere skips; at the end only the button leads on
  o.onclick = (e) => (!over || e.target === btn) && next();
  btn.focus({ preventScroll: true });
  if (still) rest();
}
