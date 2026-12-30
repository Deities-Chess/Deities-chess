// Deities Chess · The campaign (campaign.html): the map of Valerie's road and the storybook
//   campaign.html           the map
//   campaign.html?after=1   opens chapter one where the battle ended

/* ---------- the story: one entry for each page of the book ----------
   s: the picture (js/campaign-scenes.js), b: its moment, a: what it shows (read out by screen readers), t: the text,
   fx: [milliseconds, sound] pairs. The text is the makers' own; it lives here so they can rewrite it. */
const say = (who, text, cls = "") => `<p class="say ${cls}"><b>${who}:</b> “${text}”</p>`;
const CH1 = [
  {
    s: "kingdom",
    a: "A castle on a green hill at dusk. Before it lie burnt cottages, scorched fields and a broken trebuchet.",
    t: "<h3>Chapter One · The Fallen Crown</h3><p>The kingdom of Hadevlnyia stands on a knife's edge. Years of war have scorched its fields and emptied its villages, and its peace hangs by a single thread.</p>",
  },
  {
    s: "treaty",
    a: "The king sits at a long table with a quill in his hand. Princess Valerie and an envoy in green stand beside him.",
    t: "<p>In the throne room the king, who has fought all his life for his people, is about to sign a treaty of peace with the neighbouring kingdom of Placadonis.</p><p>One stroke of the quill, and the war is over.</p>",
  },
  {
    s: "storm",
    a: "Night. A thunderstorm rolls towards the castle, and a black shadow winds between its towers.",
    t: "<p>But a storm is gathering over the castle, and something is moving inside it. A shadow slips from tower to tower, closer and closer to the king.</p>",
    fx: [[1700, "thunder"], [2300, "wind"], [9700, "thunder"]],
  },
  {
    s: "strike",
    a: "A hooded figure strikes. Then the king's crown lies on the chequered floor beside the torn treaty.",
    t: "<p>A flash of steel. The quill falls.</p><p><b>The king is murdered.</b></p>",
    fx: [[120, "slash"], [620, "thunder"], [1850, "clang"], [2550, "clang"]],
  },
  {
    s: "face",
    a: "Seen from low behind Princess Valerie: across the hall stands the Assassin, a blade in each hand.",
    t: "<p>Princess Valerie, heir to the throne, stood at her father's side. It was over before she could move.</p><p>Now she raises her head and stares the Assassin in the eye. She could run. She chooses to fight.</p>",
    fx: [[1700, "thunder"]],
  },
  {
    s: "duel",
    a: "The Assassin beside a row of squares. His rook slips through his own pawn and captures a white knight behind it.",
    t: "<h3>Your first battle</h3><ul class='goal'><li>You are Princess Valerie and play White. <b>Checkmate the Assassin's king.</b></li><li>You have no deities yet. This battle is won with chess alone.</li><li>His rooks can pass through one piece and strike what stands behind it, <b>as often as he likes</b>. They can never take your king that way.</li></ul>",
    battle: true,
  },
  {
    s: "award",
    a: "A golden card with the figure of the Assassin.",
    t: "<h3>The Assassin is yours</h3><p>Checkmate. The Assassin sinks to his knees and scatters like smoke, and his art passes to the one who bested him.</p><p>Once in a battle, one of your rooks may pass through a piece and strike behind it.</p>",
    fx: [[200, "recharge"]],
    after: true,
  },
  {
    s: "grief",
    b: 0,
    a: "Valerie kneels in the dark throne room beside her father, who lies still.",
    t: "<p>Valerie runs to her father, but he is long gone.</p><p>Without him the treaty is only paper, and the kingdom will fall. Bringing him back is the only way to save it.</p>",
  },
  {
    s: "grief",
    b: 1,
    a: "A towering shadow with horns and burning eyes rises from the fog behind Valerie.",
    t: "<p>In her despair she calls on the one power that death obeys: Reficul, the mighty heir of the underworld.</p><p>The torches gutter. The fog rises, and it has eyes.</p>",
    fx: [[100, "wind"], [900, "dread"]],
  },
  {
    s: "grief",
    b: 2,
    a: "Valerie stands before Reficul in tears, her hands folded.",
    t: say("Valerie", "Please, bring him back. I will do anything, for the sake of my kingdom."),
  },
  {
    s: "grief",
    b: 3,
    a: "Reficul looks down at Valerie.",
    t:
      say("Reficul", "Anything? Then hear my price, princess. Your father shall live, but you will never be able to love again.", "ref") +
      say("Reficul", "Sign, and it is done.", "ref"),
    fx: [[100, "dread"]],
  },
  {
    s: "pact",
    a: "A hand signs a glowing contract. Above it a red heart turns cold as thorns close around it.",
    t: "<p>With no other choice, Valerie signs.</p><p>The ink burns like fire. Thorns close around her heart, and the curse is sealed for ever.</p>",
    fx: [[500, "scratch"], [2300, "dread"]],
  },
  {
    s: "dawn",
    b: 0,
    a: "Morning light fills the throne room. The king sits up, and Valerie can hardly believe it.",
    t: "<p>At first light, the king opens his eyes.</p>",
    fx: [[500, "chime"]],
  },
  {
    s: "dawn",
    b: 1,
    a: "Valerie kneels and holds her father. A small dark heart glows on her chest.",
    t: "<p>Valerie runs into her father's arms. He is warm. He is alive. And deep in her chest, where joy should be, something stays cold.</p><p class='fin'>End of Chapter One</p>",
    end: true,
  },
];
const CH1_FIGHT = CH1.findIndex((p) => p.battle),
  CH1_AFTER = CH1.findIndex((p) => p.after);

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
  scratch() {
    for (let i = 0; i < 9; i++) noise(i * 0.2, 0.13, { g: 0.13, f: 2600 + (i % 3) * 700, q: 2.4 });
  },
});

/* ---------- the map ---------- */
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"],
  LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>';
function mapNote(i) {
  const s = CAMP_STOPS[i],
    done = campGet().ch > 0;
  $("#mnote").innerHTML =
    i === 0
      ? `<b>Chapter One · ${s.t}</b><br>${done ? "Finished. Open the book again whenever you like." : "Hadevlnyia is waiting. Open the book to begin."}`
      : i === 1 && done
        ? `<b>Chapter Two · ${s.n}</b><br>The road leads on, but this chapter is still being written.`
        : `<b>Chapter ${["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"][i]} · ${s.n}</b><br>${s.d} This chapter is still locked.`;
}
function pickStop(i) {
  mapNote(i);
  if (i === 0) return openStory(0);
  sfx("card");
}
function drawMap() {
  const c = campGet(),
    here = 0; // Valerie waits at home until chapter two is written
  $("#cmap").innerHTML =
    campMapSvg() +
    `<svg class="mapnow" viewBox="0 0 1600 1000" aria-hidden="true">${CAMP_ROADS.map((d, i) => caP(d, "none", i < c.ch ? "#c9343f" : "#7a5a2c", i < c.ch ? 5 : 3, `stroke-dasharray="${i < c.ch ? "14 11" : "3 13"}"`)).join("")}</svg><i class="mshade" style="top:4%"></i><i class="mshade" style="top:56%;animation-delay:-24s"></i>` +
    `<svg class="mval" style="left:${CAMP_STOPS[here].x / 16 - 4.6}%;top:${CAMP_STOPS[here].y / 10 + 2.2}%" viewBox="-80 -325 160 335" aria-hidden="true">${caVal()}</svg>` +
    CAMP_STOPS.map(
      (s, i) =>
        `<button class="mstop ${i ? "lock" : "open"}" data-stop="${i}" type="button" style="left:${s.x / 16}%;top:${s.y / 10}%" aria-label="Chapter ${i + 1}: ${s.n}${i ? ", locked" : ""}"><i>${i ? LOCK : ROMAN[0]}</i><b>${s.n}</b></button>`,
    ).join("");
  $("#mlist").innerHTML = CAMP_STOPS.map(
    (s, i) =>
      `<li><button type="button" class="${i ? "lock" : ""}" data-stop="${i}"><b>${ROMAN[i]} · ${s.n}</b><small>${i ? "Locked" : c.ch ? "Finished · read it again" : s.t}</small></button></li>`,
  ).join("");
  document.querySelectorAll("[data-stop]").forEach((b) => (b.onclick = () => pickStop(+b.dataset.stop)));
  $("#cmpd").innerHTML = c.dei.length
    ? `<span>Valerie's deities</span>${c.dei.map((d) => `<span title="${DEI[d].n}">${figSvg(d)}</span>`).join("")}`
    : "<span>Valerie has no deities yet</span>";
}

/* ---------- the storybook ---------- */
let stAt = -1,
  stTimers = [];
const stLater = (ms, fn) => stTimers.push(setTimeout(fn, ms));
function stClear() {
  stTimers.forEach(clearTimeout);
  stTimers = [];
}
function openStory(i) {
  $("#sb").hidden = false;
  document.body.style.overflow = "hidden";
  document.querySelector(".cmp").setAttribute("inert", "");
  stAt = -1;
  showPage(i);
}
function closeStory() {
  stClear();
  stAt = -1;
  $("#sb").hidden = true;
  $("#sbpic").innerHTML = "";
  $("#sbpic").dataset.scene = "";
  document.body.style.overflow = "";
  document.querySelector(".cmp").removeAttribute("inert");
  scrollTo(0, 0);
  drawMap();
  mapNote(campGet().ch > 0 ? 1 : 0);
  document.querySelector(".mstop.open").focus({ preventScroll: true });
}
function showPage(i) {
  const P = CH1[i],
    pic = $("#sbpic"),
    was = stAt,
    c = campGet();
  if (!P) return closeStory();
  // the second half of the chapter is only open once the Assassin is beaten
  if (i >= CH1_AFTER && c.won < 1) return showPage(CH1_FIGHT);
  stAt = i;
  stClear();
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
  $("#sbn").textContent = `${i + 1} / ${CH1.length}`;
  $("#sbprev").disabled = i === 0;
  const r = $("#sbr");
  if (P.battle) {
    const g = S && S.camp && S.phase === "play" && S.log.length;
    r.innerHTML =
      (c.won ? '<button class="btn" type="button" id="sbskip">Continue the story</button>' : "") +
      (g ? '<a class="btn" href="play.html?battle=1">Start again</a><a class="btn pri" href="play.html" id="sbnext">Return to the battle</a>' : '<a class="btn pri" href="play.html?battle=1" id="sbnext">Face the Assassin</a>');
    if (c.won) $("#sbskip").onclick = () => showPage(CH1_AFTER);
  } else {
    r.innerHTML =
      (i < CH1_FIGHT - 1 ? '<button class="btn" type="button" id="sbskip">Skip to the battle</button>' : "") +
      `<button class="btn pri" type="button" id="sbnext">${P.end ? "Return to the map" : "Turn the page →"}</button>`;
    if (i < CH1_FIGHT - 1) $("#sbskip").onclick = () => showPage(CH1_FIGHT);
    $("#sbnext").onclick = () => (P.end ? closeStory() : (sfx("card"), showPage(i + 1)));
  }
  $("#sbnext").focus({ preventScroll: true });
  if (P.end && c.ch < 1) campSet({ ch: 1 });
  for (const [ms, k] of P.fx || []) stLater(ms, () => sfx(k));
  // once everything has happened the picture rests, so an open book costs no battery
  stLater(15000, () => pic.classList.add("rest"));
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
  if (e.key === "ArrowRight" && !CH1[stAt].battle) $("#sbnext").click();
});

function pageBoot() {
  // the map has its own look: the theme's moving background stays off here
  BG.set(null);
  BG.set = () => {};
  document.body.insertAdjacentHTML("beforeend", CA_DEFS);
  drawMap();
  mapNote(campGet().ch > 0 ? 1 : 0);
  $("#sbx").onclick = closeStory;
  $("#sbprev").onclick = () => {
    sfx("card");
    showPage(stAt - 1);
  };
  if (new URLSearchParams(location.search).get("after")) {
    try {
      history.replaceState(null, "", PAGES.camp);
    } catch (e) {}
    openStory(CH1_AFTER);
  }
}
function pageRender() {}
