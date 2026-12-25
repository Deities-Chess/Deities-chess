// Deities Chess · The lobby (index.html) and the royal leaderboard (also used by leaderboard.html)
//
// The lobby is four screens side by side. The main menu is in the middle; sliding right shows the leaderboard,
// sliding left shows Learn & Puzzles, and one more slide left shows the campaign (not playable yet), with its
// prologue in a little book. Reading the prologue to the end unlocks the Story theme.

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

/* ---------- the lobby ---------- */
const LOBBY = ["camp", "learn", "main", "lb"];
const LOBBY_NAME = { camp: "Campaign", learn: "Learn & Puzzles", main: "Menu", lb: "Leaderboard" };
let lobbyAt = "main",
  lbAsked = false;
function lobbyGo(k, quiet) {
  if (!LOBBY.includes(k)) return;
  const st = $("#stage");
  if (!st) return;
  const was = lobbyAt;
  lobbyAt = k;
  st.style.setProperty("--at", LOBBY.indexOf(k));
  st.dataset.at = k;
  document.querySelectorAll(".lp").forEach((p) => {
    const on = p.dataset.p === k;
    p.classList.toggle("on", on);
    if (on) p.removeAttribute("inert");
    else p.setAttribute("inert", "");
  });
  const i = LOBBY.indexOf(k),
    L = LOBBY[i - 1],
    R = LOBBY[i + 1];
  const lb = $("#lgo-l"),
    rb = $("#lgo-r");
  if (lb) {
    lb.hidden = !L;
    if (L) lb.querySelector("span").textContent = LOBBY_NAME[L];
  }
  if (rb) {
    rb.hidden = !R;
    if (R) rb.querySelector("span").textContent = LOBBY_NAME[R];
  }
  document.querySelectorAll(".ldots i").forEach((d, j) => d.classList.toggle("on", j === i));
  if (!quiet && was !== k) sfx("card");
  // the slide is kept in the address (#leaderboard, #learn, #campaign), but a login link's address is left alone
  if (!quiet || k !== "main")
    try {
      if (!/access_token=|error_description=/.test(location.hash))
        history.replaceState(
          null,
          "",
          k === "main"
            ? location.pathname
            : "#" + (k === "lb" ? "leaderboard" : k === "camp" ? "campaign" : "learn"),
        );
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
  const h = (location.hash || "").slice(1);
  lobbyGo(h === "leaderboard" ? "lb" : h === "campaign" ? "camp" : h === "learn" ? "learn" : "main", true);
  $("#lgo-l").onclick = () => lobbyStep(-1);
  $("#lgo-r").onclick = () => lobbyStep(1);
  document.querySelectorAll("[data-lgo]").forEach((b) => (b.onclick = () => lobbyGo(b.dataset.lgo)));
  document.querySelectorAll(".ldots i").forEach((d, j) => (d.onclick = () => lobbyGo(LOBBY[j])));
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input,textarea,select") || !$("#ov").hidden || ($("#book") && !$("#book").hidden))
      return;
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
  $("#campscene").innerHTML = CAMPAIGN_SCENE;
  $("#bookgo").onclick = openBook;
}
function lobbyRender() {
  // Learn & Puzzles
  const done = puzDone(),
    lv = gLevels(),
    solved = Object.keys(done).filter((k) => PUZ.some((p) => p.id === k)).length;
  const learn = `<div class="lrow">
      <button class="lbig tut" data-tut type="button"><span class="lbi">📜</span><b>Tutorial</b><small>${TUT.length} short lessons, one for each deity. Start here.</small></button>
      <button class="lbig puz" data-puz type="button"><span class="lbi">♞</span><b>Puzzles</b><small>${solved} of ${PUZ.length} solved · each one needs a deity power</small><span class="lbar"><i style="width:${(100 * solved) / PUZ.length}%"></i></span></button>
    </div>
    <h3 class="lsub">Random puzzles</h3>
    <p class="note lnote">A fresh position for any deity, harder each time you solve one without a hint. Reach level 5 to unlock that deity's animated theme.</p>
    <div class="lgen">${KEYS.map((d) => {
      const n = lv[d],
        th = n >= 5;
      return `<button class="lgd${th ? " th" : ""}" data-gen="${d}" type="button" style="--col:${DCOL[d]}"><span class="lgf">${figSvg(d)}</span><b>${SHORT[d]}</b><small>Level ${n} of ${GMAX}${th ? " · theme unlocked" : ""}</small><span class="lbar"><i style="width:${(100 * n) / GMAX}%"></i><em style="left:${(100 * 5) / GMAX}%" title="Theme at level 5"></em></span></button>`;
    }).join("")}
      <button class="lgd any" data-gen="any" type="button"><span class="lgf">✦</span><b>Surprise me</b><small>Any deity</small></button></div>
    <p class="note lnote"><a class="linkb" href="tutorial.html">All lessons</a> · <a class="linkb" href="puzzles.html">All puzzles</a></p>`;
  const lw = $("#learnbody");
  if (lw && lw.dataset.k !== JSON.stringify([solved, lv])) {
    lw.dataset.k = JSON.stringify([solved, lv]);
    lw.innerHTML = learn;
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
  if (sb)
    sb.querySelector("small").textContent = storyOK()
      ? "Read it again · Story theme unlocked"
      : "Read it to unlock the Story theme";
}

/* ---------- the campaign: a kingdom at dawn, Mount Olympus, the Horse Smith, and the underworld below ---------- */
const CAMPAIGN_SCENE = `<svg class="cscene" viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
<linearGradient id="csk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1456"/><stop offset=".32" stop-color="#a1307a"/><stop offset=".55" stop-color="#ff7a45"/><stop offset=".72" stop-color="#ffd27a"/></linearGradient>
<radialGradient id="csun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fffbe6"/><stop offset=".35" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffb04a00"/></radialGradient>
<linearGradient id="cmt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f0ff"/><stop offset=".25" stop-color="#b9a8d8"/><stop offset="1" stop-color="#4a3a72"/></linearGradient>
<linearGradient id="chill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f7a3a"/><stop offset="1" stop-color="#1c3a22"/></linearGradient>
<linearGradient id="chill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c4a2a"/><stop offset="1" stop-color="#2a1e12"/></linearGradient>
<radialGradient id="chell" cx="50%" cy="0%" r="80%"><stop offset="0" stop-color="#ffcf5a"/><stop offset=".25" stop-color="#ff4a1a"/><stop offset=".6" stop-color="#7a0a14"/><stop offset="1" stop-color="#1a0408"/></radialGradient>
<linearGradient id="ccastle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9dcc4"/><stop offset="1" stop-color="#9c8668"/></linearGradient>
<radialGradient id="cforge" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe08a"/><stop offset=".4" stop-color="#ff8a2a88"/><stop offset="1" stop-color="#ff8a2a00"/></radialGradient>
<filter id="cblur"><feGaussianBlur stdDeviation="6"/></filter></defs>
<rect width="1200" height="640" fill="url(#csk)"/>
<circle class="csunc" cx="610" cy="300" r="190" fill="url(#csun)"/>
<g class="cstars" fill="#fff"><circle cx="90" cy="40" r="1.6"/><circle cx="240" cy="90" r="1.2"/><circle cx="420" cy="30" r="1.4"/><circle cx="760" cy="60" r="1.2"/><circle cx="980" cy="28" r="1.6"/><circle cx="1130" cy="96" r="1.2"/></g>
<g class="cclouds" fill="#ffe6f0" opacity=".55"><ellipse cx="200" cy="150" rx="120" ry="18"/><ellipse cx="300" cy="140" rx="70" ry="14"/><ellipse cx="760" cy="120" rx="140" ry="16"/></g>
<!-- Mount Olympus -->
<path d="M760 420 930 110 990 170 1040 80 1200 330V420z" fill="url(#cmt)"/>
<path d="M930 110 960 160 945 175 990 170 1010 140 1040 80 1065 128 1040 140 1075 150z" fill="#fff"/>
<g class="colym" transform="translate(1000 66)"><path d="M-34 14h68v6h-68z" fill="#ffe9a8"/><path d="M-30 -12h60l-30-16z" fill="#ffe9a8"/><g fill="#fff6d8"><rect x="-28" y="-12" width="6" height="26"/><rect x="-14" y="-12" width="6" height="26"/><rect x="0" y="-12" width="6" height="26"/><rect x="14" y="-12" width="6" height="26"/></g><circle r="46" fill="#ffe08a" opacity=".25" filter="url(#cblur)"/></g>
<g class="cclouds2" fill="#fff" opacity=".8"><ellipse cx="980" cy="200" rx="150" ry="20"/><ellipse cx="1100" cy="215" rx="90" ry="14"/><ellipse cx="870" cy="225" rx="80" ry="12"/></g>
<!-- far hills -->
<path d="M0 440Q160 360 320 410T640 400T960 420T1200 400V640H0z" fill="#6a3a6a" opacity=".55"/>
<!-- the kingdom on its hill -->
<path d="M120 470Q330 330 560 460z" fill="url(#chill)"/>
<g transform="translate(250 330)" class="ccastle"><path d="M0 120V40h24V20h14v20h20V0h16v20h10V0h16v20h20V40h14V20h14v20h24v80z" fill="url(#ccastle)" stroke="#5a4630" stroke-width="2"/><path d="M78 120V84a14 14 0 0 1 28 0v36z" fill="#3a2a1c"/><g fill="#3a2a1c"><rect x="34" y="56" width="8" height="14" rx="4"/><rect x="142" y="56" width="8" height="14" rx="4"/></g><path d="M66 0V-30" stroke="#5a4630" stroke-width="2"/><path class="cflag" d="M66-30h26l-6 7 6 7H66z" fill="#c0192d"/><path d="M118 0V-24" stroke="#5a4630" stroke-width="2"/><path class="cflag f2" d="M118-24h22l-5 6 5 6h-22z" fill="#2d56c8"/><path d="M168 40 186 64 176 64 192 92" stroke="#2a1e12" stroke-width="3" fill="none" opacity=".7"/></g>
<!-- war: smoke over the far fields, broken walls -->
<g class="csmoke" fill="#3a2a36" opacity=".55"><ellipse cx="640" cy="360" rx="26" ry="40"/><ellipse cx="660" cy="300" rx="36" ry="46"/><ellipse cx="690" cy="236" rx="46" ry="50"/></g>
<g class="csmoke s2" fill="#3a2a36" opacity=".45"><ellipse cx="120" cy="400" rx="20" ry="30"/><ellipse cx="135" cy="350" rx="30" ry="40"/><ellipse cx="160" cy="292" rx="38" ry="44"/></g>
<path d="M560 470 600 448 640 466 700 440 780 470z" fill="#4a3424"/>
<g fill="#7a6650"><path d="M600 452h14v-22l6 8v14h10v-30l8 10v20z"/><path d="M700 444h10v-16l5 6v10h8v-22l6 8v14z"/></g>
<!-- the middle ground -->
<path d="M0 520Q240 440 520 500T1200 470V640H0z" fill="url(#chill2)"/>
<!-- the Horse Smith at his forge: a horse, the smith with his hammer raised, sparks -->
<g transform="translate(820 470)"><circle cx="40" cy="-30" r="110" fill="url(#cforge)" class="cfglow"/>
<path d="M-150 30c4-34 8-52 30-64 10-6 18-20 22-34l8-22c2-6 10-8 14-2l4 6 10-4c8 0 12 8 8 14l-12 18c-4 6-4 14 0 20 6 10 30 12 50 12 24 0 34 10 38 26l4 30h-10l-6-24-8 24h-10l2-26c-20 4-44 4-62 0l-6 26h-10l2-28-8 28h-10z" fill="#1a1016"/>
<path d="M-110-92c-6 10-8 20-6 30" stroke="#1a1016" stroke-width="8" stroke-linecap="round" fill="none"/>
<rect x="40" y="-6" width="66" height="14" rx="3" fill="#1a1016"/><path d="M48 8h50l-8 22H56z" fill="#1a1016"/><path d="M30-6h20l-4 8H30z" fill="#1a1016"/>
<g class="csmith" fill="#1a1016"><circle cx="130" cy="-78" r="11"/><path d="M118-66h24l8 40-6 56h-10l-4-42-4 42h-10l-4-56z"/><g transform="translate(124 -60)"><g class="cham"><path d="M0 0-14-30" stroke="#1a1016" stroke-width="9" stroke-linecap="round"/><path d="M-14-30-18-58" stroke="#3a2418" stroke-width="5" stroke-linecap="round"/><rect x="-32" y="-70" width="28" height="13" rx="3"/></g></g></g>
<g class="cspark" fill="#ffd27a"><circle cx="76" cy="-12" r="2.4"/><circle cx="66" cy="-20" r="1.8"/><circle cx="88" cy="-24" r="2"/><circle cx="96" cy="-14" r="1.6"/><circle cx="70" cy="-30" r="1.4"/></g></g>
<!-- war: arrows in the field, a torn banner -->
<g stroke="#2a1a12" stroke-width="2.4"><path d="M470 520 486 488"/><path d="M500 526 506 492"/><path d="M1040 500 1030 466"/><path d="M1064 506 1072 470"/></g>
<g transform="translate(560 452)"><path d="M0 0V-64" stroke="#2a1a12" stroke-width="3"/><path class="cflag f2" d="M0-64h40l-10 10 12 8-14 6 8 10H0z" fill="#7a1430"/></g>
<!-- the ground cracks open: the underworld glows below -->
<path class="chell" d="M240 640 330 600 380 612 430 582 490 604 540 566 600 590 650 556 700 588 760 570 820 598 880 584 960 640z" fill="url(#chell)"/>
<g class="chell2" stroke="#ff6a2a" stroke-width="3" fill="none"><path d="M430 582 414 556 432 530"/><path d="M540 566 552 538 538 516"/><path d="M650 556 640 528 656 506"/><path d="M760 570 776 544"/></g>
<g class="cgate" opacity=".55"><path d="M560 640V612a40 30 0 0 1 80 0v28z" fill="#2a0408"/><path d="M572 640v-26M584 640v-30M600 640v-32M616 640v-30M628 640v-26" stroke="#ff8a3a" stroke-width="2"/></g>
<g class="cember" fill="#ffb04a"><circle cx="480" cy="600" r="3"/><circle cx="560" cy="590" r="2.4"/><circle cx="640" cy="600" r="3"/><circle cx="520" cy="610" r="2"/><circle cx="720" cy="600" r="2.6"/><circle cx="600" cy="612" r="2"/><circle cx="800" cy="606" r="2.4"/><circle cx="420" cy="610" r="2"/></g>
<path d="M0 640V600Q120 560 260 600T300 640z" fill="#1a120c"/><path d="M900 640Q980 580 1200 590V640z" fill="#1a120c"/>
</svg>`;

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
    t: "<p>His daughter, Princess Valerie, would not let him go.</p><p>She went to the one power that could hold back death itself, the Ultimate Deity, and she signed his pact. Her father, the king, lived.</p>",
  },
  {
    h: "III",
    t: "<p>But things quickly turned around.</p><p>The pact grew heavier with every day, until it became more than Valerie could bear.</p>",
  },
  {
    h: "To be continued",
    t: "<p>Valerie's story is still being written. The campaign is coming soon.</p><p class='bkfin'>You have read the prologue. The <b>Story</b> theme is yours.</p>",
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
