// Deities Chess · Main menu (index.html): the lobby, see js/lobby.js
let msTimer = 0;
// The scene hides the theme's moving background, so that one rests while Story is in front (it is needed again
// as soon as Story slides aside). quiet: no slide, the page opens like this
function menuCover(on, quiet) {
  document.body.classList.toggle("mfrontp", on);
  clearTimeout(msTimer);
  if (on) msTimer = setTimeout(() => BG.cover(true), quiet || RM ? 0 : 800);
  else BG.cover(false);
}
// The scene shifts a little with the mouse. Every plane gets its transform directly: a css variable on the scene would
// reach each of its thousands of parts and have the whole picture painted again with every move of the mouse.
function menuParallax(el) {
  if (RM || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const planes = [...el.querySelectorAll(".mspl")].map((e) => [e, +e.style.getPropertyValue("--d") || 0]),
    at = { x: 0, y: 0, tx: 0, ty: 0, t: 0, raf: 0 };
  const glide = (now) => {
    const k = 1 - Math.exp(-Math.min(50, now - at.t) / 170);
    at.t = now;
    at.x += (at.tx - at.x) * k;
    at.y += (at.ty - at.y) * k;
    for (const [e, d] of planes) e.style.transform = `translate3d(${(at.x * d * -9).toFixed(2)}px,${(at.y * d * -4).toFixed(2)}px,0)`;
    at.raf = lobbyAt === "story" && Math.abs(at.tx - at.x) + Math.abs(at.ty - at.y) > 0.004 ? requestAnimationFrame(glide) : 0;
  };
  addEventListener(
    "pointermove",
    (e) => {
      at.tx = (e.clientX / innerWidth) * 2 - 1;
      at.ty = (e.clientY / innerHeight) * 2 - 1;
      if (at.raf || lobbyAt !== "story") return;
      at.t = performance.now();
      at.raf = requestAnimationFrame(glide);
    },
    { passive: true },
  );
}
// The small movements in the scene run like a film, at 24 pictures a second: every change makes the browser put the whole
// screen together again, so this takes about a quarter less work than the usual 60 would. The film stops when Story slides
// aside, when the game rests, and after 20 seconds without input; the next input starts it again.
function menuFilm(el) {
  if (RM) return;
  const reel = el.getAnimations({ subtree: true }).filter((a) => a.effect.getTiming().iterations === Infinity);
  reel.forEach((a) => a.pause());
  let timer = 0,
    last = 0,
    seen = 0;
  const step = () => {
    const now = performance.now();
    if (now - seen > 20000 || REST.on || document.hidden || lobbyAt !== "story") {
      clearInterval(timer);
      timer = 0;
      return;
    }
    const dt = Math.min(now - last, 100);
    last = now;
    for (const a of reel) a.currentTime += dt;
  };
  const stir = () => {
    seen = performance.now();
    if (timer) return;
    last = seen;
    timer = setInterval(step, 1000 / 24);
  };
  for (const e of ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "focus"]) addEventListener(e, stir, { passive: true });
  stir();
}
function pageBoot() {
  $("#crown").innerHTML = openKeys().map((d, i, a) => `<span style="--i:${i};--step:${80 / (a.length - 1)}deg">${figSvg(d)}</span>`).join("");
  $("#m-jfig").innerHTML = figSvg("joker");
  $("#m-trapfig").innerHTML = figSvg("joker");
  const sc = $("#mscene");
  sc.innerHTML = CA_DEFS + CA2_DEFS + CA3_DEFS + menuScene(campGet().ch);
  menuParallax(sc);
  // the opening (a slow approach, and the title appears) plays once per visit, not each time you come back
  try {
    if (!RM && !sessionStorage.getItem("dc-opened")) document.body.classList.add("mopen");
    sessionStorage.setItem("dc-opened", "1");
  } catch (e) {}
  lobbyBoot();
  newsBoot();
  menuFilm(sc);
  // for those who had read that far before the two new deities existed
  setTimeout(deityNews, document.body.classList.contains("mopen") ? 5000 : 1200);
}
function pageRender() {
  const c = $("#m-cont");
  c.hidden = !resumable();
  if (!c.hidden)
    $("#m-cont-d").textContent =
      `${S.rush ? "Boss Rush, " : ""}${S.bot ? `against ${botName()}` : "on this device"} · move ${S.moveNo}`;
  $("#m-battle").hidden = !(resumable() && S.camp && !S.rush);
  const dy = dailyStats();
  $("#m-day").classList.toggle("lit", dy.streak > 0);
  $("#m-day-i").innerHTML = FLAME;
  $("#m-day-d").textContent = dy.today
    ? `Solved today · ${days(dy.streak)} in a row`
    : dy.streak
      ? `Keep your streak of ${days(dy.streak)}`
      : "A new one every day";
  const rush = rushGet();
  $("#m-rush2").hidden = !rushOpen();
  $("#m-rush-d").textContent = !rushOpen()
    ? "Eight bosses in a row. Finish the story to open it"
    : rush.run
      ? `Your run waits: boss ${rush.run.at} of 8, ${rushFoe(rush.run.at)}`
      : `Eight bosses in a row, each one stronger${rush.best ? ` · your record: ${rush.best} of 8` : ""}`;
  // the campaign button names the chapter that comes next, and shows how far the road has been walked
  const done = campGet().ch,
    b = BATTLES[done + 1],
    num = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];
  const bonus = done >= 8 && b; // Reficul's side is open, the main story is told
  $("#m-camp-k").textContent = b && !bonus ? `The campaign · Chapter ${num[done]}` : "The campaign · All eight chapters";
  $("#m-camp-t").textContent = b && !bonus ? b.t : "So this is Christmas";
  $("#m-camp-go").textContent = !b ? "Read it again" : bonus ? "Read Reficul's side" : done ? "Continue the story" : "Begin the story";
  $("#m-camp-r").innerHTML = num
    .map((x, i) => `<i class="${i < done ? "done" : i === done && b ? "next" : ""}"></i>`)
    .join("");
  const top = udBeaten().pop();
  if (top) $("#m-ai-d").textContent = `Highest Elo beaten: ${top}`;
  lobbyRender();
}
