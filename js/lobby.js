// Deities Chess · The lobby (index.html) and the royal leaderboard (also used by leaderboard.html)
//
// The lobby is four screens side by side, with a tab for each: Story (the campaign, in front of a scene from it, see
// js/menu-scene.js), Play (locally, online or against the bosses, in front of the chosen theme), Learn & Puzzles and the leaderboard.
// It opens on Story for a new player, and later on whichever of Story and Play was used last. The campaign's prologue is
// a little book that opens from Story. Reading it to the end unlocks The Pact theme.

/* ---------- the royal leaderboard: a podium for the top three, then the roll of honour ---------- */
// Marvin is always listed first, with a rating 25 above the best other player (only on the leaderboard;
// his real rating, used for rated games, is not changed)
function lbRows() {
  const a = (acct.lb || []).slice(),
    i = a.findIndex((p) => String(p.username).toLowerCase() === LB_TOP);
  if (i < 0) return a;
  const m = { ...a.splice(i, 1)[0] };
  if (a.length) m.rating = Math.max(m.rating, Math.max(...a.map((p) => p.rating)) + 25);
  return [m, ...a];
}
const LB_CROWN = `<svg viewBox="0 0 64 44" aria-hidden="true"><defs><linearGradient id="lbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#f2c230"/><stop offset="1" stop-color="#a8740c"/></linearGradient></defs><path d="M6 38 2 10l16 12L32 2l14 20 16-12-4 28z" fill="url(#lbg)" stroke="#7a5208" stroke-width="2" stroke-linejoin="round"/><rect x="6" y="36" width="52" height="7" rx="2" fill="url(#lbg)" stroke="#7a5208" stroke-width="2"/><circle cx="32" cy="24" r="4" fill="#d6304a"/><circle cx="17" cy="28" r="3" fill="#3a7bd5"/><circle cx="47" cy="28" r="3" fill="#2f9e5b"/><circle cx="2" cy="10" r="2.6" fill="#fff3b0"/><circle cx="32" cy="2" r="2.6" fill="#fff3b0"/><circle cx="62" cy="10" r="2.6" fill="#fff3b0"/></svg>`;
const LB_TITLES = ["Sovereign of the Board", "Grand Duke", "Royal Knight"];
// a player's title: the one they chose from their achievements, or the podium title
const lbTitle = (p, i) =>
  p.title && typeof TITLES !== "undefined" && TITLES[p.title] ? TITLES[p.title].n : LB_TITLES[i];
function lbAvatar(p) {
  return p.fav && DEI[p.fav]
    ? `<span class="lbav" title="${DEI[p.fav].n}">${figSvg(p.fav)}</span>`
    : `<span class="lbav lbini">${hx(String(p.username).slice(0, 1).toUpperCase())}</span>`;
}
function royalBoard(rows, me) {
  const top = rows.slice(0, 3),
    rest = rows.slice(3);
  // podium order on screen: second, first, third
  const order = [1, 0, 2].filter((i) => top[i]);
  const pod = order
    .map((i) => {
      const p = top[i];
      return `<div class="lbpod r${i + 1}${p.id === me ? " me" : ""}">
        ${i === 0 ? `<span class="lbcrown">${LB_CROWN}</span>` : `<span class="lbmedal">${i + 1}</span>`}
        ${lbAvatar(p)}
        <b class="lbpn">${hx(p.username)}</b>
        <small class="lbtt">${hx(lbTitle(p, i))}</small>
        <span class="lbpr">${p.rating}</span>
        <span class="lbstep"><i>${["I", "II", "III"][i]}</i><small>${p.wins} W · ${p.losses} L · ${p.draws} D</small></span>
      </div>`;
    })
    .join("");
  const roll = rest.length
    ? `<div class="lbroll"><div class="lbrh"><span>The roll of honour</span></div><table class="lbt royal"><thead><tr><th>Rank</th><th>Player</th><th>Rating</th><th>Games</th><th>W / L / D</th></tr></thead><tbody>${rest
        .map(
          (p, j) =>
            `<tr${p.id === me ? ' class="me"' : ""}><td><span class="lbrk">${j + 4}</span></td><td class="lbn">${p.fav && DEI[p.fav] ? `<span class="lbf" title="${DEI[p.fav].n}">${figSvg(p.fav)}</span>` : ""}<span>${hx(p.username)}${p.title && typeof TITLES !== "undefined" && TITLES[p.title] ? `<small class="lbrt">${hx(TITLES[p.title].n)}</small>` : ""}</span></td><td><b>${p.rating}</b></td><td>${p.games}</td><td>${p.wins} / ${p.losses} / ${p.draws}</td></tr>`,
        )
        .join("")}</tbody></table></div>`
    : "";
  return `<div class="lbroyal"><div class="lbpodium n${top.length}">${pod}</div>${roll}</div>`;
}
function lbBody() {
  const rows = lbRows();
  if (acct.lbErr)
    return `<p class="aerr">${hx(acct.lbErr)}</p><button class="btn" id="lb-re">Try again</button>`;
  if (!acct.lb) return '<p class="note">Loading…</p>';
  if (!rows.length)
    return '<p class="note">No rated games yet. Log in, then host an online game with a friend who is also logged in.</p>';
  return royalBoard(rows, myUid());
}
function lbWire() {
  const r = $("#lb-re");
  if (r)
    r.onclick = () => {
      acct.lb = null;
      render();
      loadLb().then(render);
    };
}

/* ---------- Play: three buttons, and behind each of them its own choices ---------- */
const MODE_ICON = {
  classic: () => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 18 3.5 7.5 8.5 11 12 5l3.5 6 5-3.5L19 18zM5 21h14"/></svg>`,
  chaos: () => `<span class="mmall">${openKeys().slice(0, 4).map((d) => figSvg(d)).join("")}</span>`,
  trap: () => figSvg("joker"),
  ghost: () => `<svg aria-hidden="true" viewBox="0 0 40 44"> <path d="M6 40V18a14 14 0 0 1 28 0v22l-5-4-4 4-5-4-5 4-4-4z" fill="#e9eeff" stroke="#6f7fa8" stroke-width="2.2" stroke-linejoin="round" /> <circle cx="15" cy="19" r="3" fill="#2a3150" /> <circle cx="25" cy="19" r="3" fill="#2a3150" /> <path d="M14 6l3 4 3-5 3 5 3-4-1 6H15z" fill="#f0cf63" stroke="#8a6a1a" stroke-width="1.2" /></svg>`,
};
const modeCards = (to) =>
  PLAY_MODES.map(
    ([k, n, t]) =>
      `<a class="mmode m-${k}" href="${to}mode=${k}"><span class="mmi" aria-hidden="true">${MODE_ICON[k]()}</span><b>${n}</b><small>${t}</small></a>`,
  ).join("");
let playAt = "root";
// quiet: the lobby itself goes back to the three buttons, the focus stays where it is
function playGo(k, quiet) {
  const was = playAt;
  if (k === was) return;
  playAt = k;
  document.querySelectorAll(".ppanel").forEach((p) => (p.hidden = p.dataset.pp !== k));
  $("#homein").classList.toggle("sub", k !== "root");
  if (quiet) return;
  sfx("card");
  (k === "root" ? $(`.proot [data-pgo="${was}"]`) : $("#pp-" + k)).focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" });
}
function playBoot() {
  $("#modes-local").innerHTML = modeCards("play.html?new=local&amp;");
  $("#modes-online").innerHTML = modeCards("online.html?");
  document.querySelectorAll("[data-pgo]").forEach((b) => (b.onclick = () => playGo(b.dataset.pgo)));
}

/* ---------- the lobby ---------- */
const LOBBY = ["story", "play", "learn", "lb"];
const LOBBY_HASH = { lb: "#leaderboard", learn: "#learn" };
const LOBBY_KEY = "dc-lobby";
let lobbyAt = "story",
  lbAsked = false;
function lobbyGo(k, quiet) {
  if (!LOBBY.includes(k)) return;
  const st = $("#stage");
  if (!st) return;
  const was = lobbyAt;
  lobbyAt = k;
  playGo("root", true); // also when Play is pressed again
  menuCover(k === "story", quiet);
  st.style.setProperty("--at", LOBBY.indexOf(k));
  st.dataset.at = k;
  document.querySelectorAll(".lp").forEach((p) => {
    const on = p.dataset.p === k;
    p.classList.toggle("on", on);
    if (on) p.removeAttribute("inert");
    else p.setAttribute("inert", "");
  });
  document.querySelectorAll(".lnav button").forEach((b) => {
    if (b.dataset.lgo === k) b.setAttribute("aria-current", "true");
    else b.removeAttribute("aria-current");
  });
  if (k === "story" || k === "play")
    try {
      localStorage.setItem(LOBBY_KEY, k);
    } catch (e) {}
  if (!quiet && was !== k) sfx("card");
  // the leaderboard and Learn are kept in the address (#leaderboard, #learn), but a login link's address is left alone
  if (!quiet)
    try {
      if (!/access_token=|error_description=/.test(location.hash))
        history.replaceState(null, "", LOBBY_HASH[k] || location.pathname);
    } catch (e) {}
  if (k === "lb" && !lbAsked) {
    lbAsked = true;
    loadLb().then(render);
  }
  window.scrollTo({ top: 0, behavior: quiet ? "auto" : "smooth" });
}
function lobbyStep(d) {
  const i = LOBBY.indexOf(lobbyAt) + d;
  if (i >= 0 && i < LOBBY.length) lobbyGo(LOBBY[i]);
}
function lobbyBoot() {
  playBoot();
  const h = (location.hash || "").slice(1);
  let last = "story";
  try {
    if (localStorage.getItem(LOBBY_KEY) === "play") last = "play";
  } catch (e) {}
  lobbyGo(h === "leaderboard" ? "lb" : h === "learn" ? "learn" : h === "campaign" ? "story" : last, true);
  document.querySelectorAll("[data-lgo]").forEach((b) => (b.onclick = () => lobbyGo(b.dataset.lgo)));
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input,textarea,select") || !$("#ov").hidden || ($("#book") && !$("#book").hidden))
      return;
    if (e.key === "Escape" && lobbyAt === "play" && playAt !== "root") playGo("root");
    if (e.key === "ArrowLeft") lobbyStep(-1);
    if (e.key === "ArrowRight") lobbyStep(1);
  });
  // swipe on a touch screen
  let sx = null,
    sy = 0;
  const st = $("#stage");
  st.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    },
    { passive: true },
  );
  st.addEventListener(
    "touchend",
    (e) => {
      if (sx == null) return;
      const t = e.changedTouches[0],
        dx = t.clientX - sx,
        dy = t.clientY - sy;
      sx = null;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) lobbyStep(dx < 0 ? 1 : -1);
    },
    { passive: true },
  );
  $("#bookgo").onclick = openBook;
}
function lobbyRender() {
  // Learn & Puzzles
  const done = puzDone(),
    lv = gLevels(),
    solved = Object.keys(done).filter((k) => PUZ.some((p) => p.id === k)).length;
  const learn = `${dailyCardHTML()}<div class="lrow">
      <button class="lbig tut" data-tut type="button"><span class="lbi">📜</span><b>Tutorial</b><small>${TUT.filter((x) => deityOpen(x.d)).length} short lessons, one for each deity. Start here.</small></button>
      <button class="lbig puz" data-puz type="button"><span class="lbi">♞</span><b>Puzzles</b><small>${solved} of ${PUZ.length} solved · each one needs a deity power</small><span class="lbar"><i style="width:${(100 * solved) / PUZ.length}%"></i></span></button>
    </div>
    <h3 class="lsub">Random puzzles</h3>
    <p class="note lnote">A fresh position for any deity, harder each time you solve one without a hint. Reach level 5 to unlock that deity's animated theme.</p>
    <div class="lgen">${KEYS.map((d) => {
      const n = lv[d],
        th = n >= 5 && DSKINS.some((x) => x.d === d);
      if (!deityOpen(d)) return `<button class="lgd locked" type="button" disabled style="--col:${DCOL[d]}"><span class="lgf">${figSvg(d)}</span><b>${SHORT[d]}</b><small>${deityLock[d]}</small></button>`;
      return `<button class="lgd${th ? " th" : ""}" data-gen="${d}" type="button" style="--col:${DCOL[d]}"><span class="lgf">${figSvg(d)}</span><b>${SHORT[d]}</b><small>Level ${n} of ${GMAX}${th ? " · theme unlocked" : ""}</small><span class="lbar"><i style="width:${(100 * n) / GMAX}%"></i>${DSKINS.some((x) => x.d === d) ? `<em style="left:${(100 * 5) / GMAX}%" title="Theme at level 5"></em>` : ""}</span></button>`;
    }).join("")}
      <button class="lgd any" data-gen="any" type="button"><span class="lgf">✦</span><b>Surprise me</b><small>Any deity</small></button></div>
    <p class="note lnote"><a class="linkb" href="tutorial.html">All lessons</a> · <a class="linkb" href="puzzles.html">All puzzles</a></p>`;
  const lw = $("#learnbody");
  if (lw && lw.dataset.k !== JSON.stringify([solved, lv, dailyState(), openKeys()])) {
    lw.dataset.k = JSON.stringify([solved, lv, dailyState(), openKeys()]);
    lw.innerHTML = learn;
    dailyWire(lw);
    lw.querySelector("[data-tut]").onclick = () => go("tut");
    lw.querySelector("[data-puz]").onclick = () => go("puz");
    lw.querySelectorAll("[data-gen]").forEach((b) => (b.onclick = () => go("puz", "?gen=" + b.dataset.gen)));
  }
  // Leaderboard
  const lb = $("#lbbody");
  if (lb) {
    const k = JSON.stringify([acct.lb, acct.lbErr, myUid()]);
    if (lb.dataset.k !== k) {
      lb.dataset.k = k;
      lb.innerHTML = lbBody();
      lbWire();
    }
  }
  const jn = $("#lb-join2");
  if (jn) jn.hidden = ranked();
  const sb = $("#bookgo");
  if (sb) sb.textContent = storyOK() ? "Read the prologue again" : "Read the prologue and unlock The Pact theme";
}

/* ---------- the prologue book ---------- */
// The story text is the makers' own; it lives here so they can rewrite it.
const PROLOGUE = [
  { h: "Prologue", t: "<p class='bkcap'>The Pact</p><p>A tale of the board, before the first move.</p>" },
  {
    h: "I",
    t: "<p>The king was dying.</p><p>The Assassin had come in the dark and struck him down, a remorseless murder that left the kingdom without its heart.</p>",
  },
  {
    h: "II",
    t: "<p>His daughter, Princess Valerie, would not let him go.</p><p>She went to the one power that could hold back death itself, Reficul, heir of the underworld, and she signed his pact. Her father, the king, lived.</p>",
  },
  {
    h: "III",
    t: "<p>But things quickly turned around.</p><p>The pact grew heavier with every day, until it became more than Valerie could bear.</p>",
  },
  {
    h: "To be continued",
    t: "<p>Valerie's road begins in the campaign, with Chapter One: The Fallen Crown.</p><p class='bkfin'>You have read the prologue. <b>The Pact</b> theme is yours.</p>",
  },
];
let bookPg = 0;
const storyOK = () => {
  try {
    return localStorage.getItem("dc-story") === "1";
  } catch (e) {
    return false;
  }
};
function openBook() {
  const o = $("#book");
  bookPg = 0;
  o.hidden = false;
  sfx("card");
  drawBook();
  o.querySelector(".bknext").focus();
}
function drawBook(dir) {
  const o = $("#book"),
    P = PROLOGUE[bookPg],
    last = bookPg === PROLOGUE.length - 1;
  const pg = o.querySelector(".bkpage");
  pg.innerHTML = `<div class="bkh">${P.h}</div>${P.t}<div class="bkn">${bookPg + 1} / ${PROLOGUE.length}</div>`;
  pg.classList.remove("turnf", "turnb");
  void pg.offsetWidth;
  if (dir) pg.classList.add(dir > 0 ? "turnf" : "turnb");
  o.querySelector(".bkprev").disabled = bookPg === 0;
  o.querySelector(".bknext").textContent = last ? "Close the book" : "Turn the page →";
  if (last && !storyOK()) {
    try {
      localStorage.setItem("dc-story", "1");
    } catch (e) {}
    setTimeout(() => {
      if (typeof themeUnlockFx === "function") themeUnlockFx("story");
      render();
    }, 500);
  }
}
function bookTurn(d) {
  const n = bookPg + d;
  if (n < 0) return;
  if (n >= PROLOGUE.length) return closeBook();
  bookPg = n;
  sfx("card");
  drawBook(d);
}
function closeBook() {
  $("#book").hidden = true;
  $("#bookgo").focus();
}
