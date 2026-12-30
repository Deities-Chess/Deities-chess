// Deities Chess · The lobby (index.html) and the royal leaderboard (also used by leaderboard.html)
//
// The lobby is four screens side by side. The main menu is in the middle; sliding right shows the leaderboard,
// sliding left shows Learn & Puzzles, and one more slide left shows the way into the campaign (campaign.html), with its
// prologue in a little book. Reading the prologue to the end unlocks The Pact theme.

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
      ? "Read it again · The Pact theme unlocked"
      : "Read it to unlock The Pact theme";
}

/* ---------- the campaign: a kingdom at dawn, Mount Olympus, the Horse Smith, and the underworld below ---------- */
const CAMPAIGN_SCENE = `<svg class="cscene" viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
<linearGradient id="csk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#170b3a"/><stop offset=".22" stop-color="#4a1a6a"/><stop offset=".42" stop-color="#b0357a"/><stop offset=".56" stop-color="#ff6a45"/><stop offset=".66" stop-color="#ffb35a"/><stop offset=".72" stop-color="#ffe2a0"/></linearGradient>
<radialGradient id="csun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fffdf0"/><stop offset=".18" stop-color="#fff0b0"/><stop offset=".45" stop-color="#ffc56a88"/><stop offset="1" stop-color="#ff8a4a00"/></radialGradient>
<linearGradient id="cmt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9cdf2"/><stop offset=".35" stop-color="#9a85c4"/><stop offset="1" stop-color="#3c2a62"/></linearGradient>
<linearGradient id="cmtsh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a1a4a" stop-opacity="0"/><stop offset="1" stop-color="#1a0e34" stop-opacity=".75"/></linearGradient>
<linearGradient id="cfar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a4a7a"/><stop offset="1" stop-color="#5a2e5c"/></linearGradient>
<linearGradient id="cmid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f6a3a"/><stop offset=".5" stop-color="#2f4a2a"/><stop offset="1" stop-color="#1c2a1c"/></linearGradient>
<linearGradient id="cfield" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a5232"/><stop offset="1" stop-color="#2a1c14"/></linearGradient>
<linearGradient id="criver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2a0"/><stop offset=".5" stop-color="#ff8a5a"/><stop offset="1" stop-color="#6a2a5a"/></linearGradient>
<linearGradient id="chaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf8a" stop-opacity="0"/><stop offset=".5" stop-color="#ffcf8a" stop-opacity=".45"/><stop offset="1" stop-color="#ffcf8a" stop-opacity="0"/></linearGradient>
<linearGradient id="ccloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd6e6"/><stop offset=".6" stop-color="#ff9a8a"/><stop offset="1" stop-color="#b0457a"/></linearGradient>
<linearGradient id="ccastle" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f4e4c4"/><stop offset=".6" stop-color="#d6bf98"/><stop offset="1" stop-color="#8a7052"/></linearGradient>
<radialGradient id="chell" cx="50%" cy="100%" r="90%"><stop offset="0" stop-color="#fff0a0"/><stop offset=".2" stop-color="#ffb02a"/><stop offset=".45" stop-color="#ff3a12"/><stop offset=".75" stop-color="#7a0a14"/><stop offset="1" stop-color="#1a0408"/></radialGradient>
<radialGradient id="cforge" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe08a"/><stop offset=".4" stop-color="#ff8a2a88"/><stop offset="1" stop-color="#ff8a2a00"/></radialGradient>
<radialGradient id="cfire" cx="50%" cy="100%" r="80%"><stop offset="0" stop-color="#fff0a0"/><stop offset=".35" stop-color="#ff8a2a"/><stop offset="1" stop-color="#ff3a1200"/></radialGradient>
<radialGradient id="cvig" cx="50%" cy="45%" r="75%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0a0410" stop-opacity=".6"/></radialGradient>
<filter id="cblur"><feGaussianBlur stdDeviation="6"/></filter><filter id="cblur2"><feGaussianBlur stdDeviation="2.2"/></filter></defs>
<rect width="1200" height="640" fill="url(#csk)"/>
<!-- stars and a pale moon in the high sky -->
<g class="cstars" fill="#fff"><circle cx="70" cy="34" r="1.6"/><circle cx="160" cy="80" r="1"/><circle cx="240" cy="26" r="1.3"/><circle cx="330" cy="62" r="1"/><circle cx="420" cy="22" r="1.5"/><circle cx="520" cy="48" r="1"/><circle cx="700" cy="30" r="1.2"/><circle cx="780" cy="70" r="1"/><circle cx="880" cy="24" r="1.4"/><circle cx="1130" cy="40" r="1.2"/></g>
<g transform="translate(150 96)"><circle r="24" fill="#fff6e4" opacity=".9"/><circle cx="9" cy="-6" r="22" fill="#3a1a5a"/><circle r="40" fill="#fff6e4" opacity=".12" filter="url(#cblur)"/></g>
<!-- the low sun and its rays -->
<g class="crays" opacity=".1"><path d="M600 380 300 0h70zM600 380 470 0h50zM600 380 640 0h50zM600 380 790 0h60zM600 380 960 0h70zM600 380 0 170v60zM600 380 1200 150v60z" fill="#fff3c4"/></g>
<circle class="csunc" cx="600" cy="380" r="230" fill="url(#csun)"/>
<circle cx="600" cy="380" r="46" fill="#fffbe8"/>
<!-- clouds lit from below -->
<g class="cclouds" fill="url(#ccloud)" opacity=".85"><path d="M80 190c10-24 46-30 62-12 10-18 46-20 56 2 22-4 38 12 30 26H70c-10-4-4-16 10-16z"/><path d="M380 130c8-18 36-22 50-8 10-14 38-14 46 2 18-2 30 10 22 20H372c-8-4-4-14 8-14z" opacity=".8"/></g>
<g class="cclouds2" fill="url(#ccloud)" opacity=".7"><path d="M640 220c12-22 50-26 66-8 12-18 52-18 62 4 26-4 44 14 34 28H630c-12-6-6-22 10-24z"/></g>
<!-- birds -->
<g class="cbirds" fill="none" stroke="#2a1430" stroke-width="2" stroke-linecap="round"><path d="M480 250q6-6 12 0q6-6 12 0"/><path d="M510 232q5-5 10 0q5-5 10 0"/><path d="M455 236q4-4 8 0q4-4 8 0"/></g>
<!-- far hazy mountains -->
<path d="M0 400 90 340 170 372 260 318 360 366 450 330 560 372 660 336 760 370 860 330 1200 360V430H0z" fill="url(#cfar)" opacity=".75"/>
<rect y="330" width="1200" height="110" fill="url(#chaze)"/>
<!-- Mount Olympus, its temple and the light of the gods -->
<path d="M720 440 860 230 900 250 950 150 990 170 1030 64 1070 120 1110 100 1200 220V440z" fill="url(#cmt)"/>
<path d="M1030 64 1200 220V440H990z" fill="url(#cmtsh)"/>
<path d="M950 150 966 176 952 186 990 170 1010 140 1030 64 1046 92 1034 104 1064 112 1070 120 1110 100 1130 128 1100 126 1080 140 1050 128 1040 150 1020 132 1000 176 976 186 960 172 946 178z" fill="#fbf8ff"/>
<g transform="translate(1030 48)"><g class="colym"><circle r="70" fill="#ffe9a8" opacity=".35" filter="url(#cblur)"/><path d="M-30 12h60v5h-60zM-26 -10h52l-26-15z" fill="#ffe9a8"/><g fill="#fff6d8"><rect x="-23" y="-10" width="5" height="22"/><rect x="-11" y="-10" width="5" height="22"/><rect x="1" y="-10" width="5" height="22"/><rect x="13" y="-10" width="5" height="22"/></g></g></g>
<g class="cgod" opacity=".14"><path d="M1030 60 880 440h60zM1030 60 1000 440h50zM1030 60 1120 440h40z" fill="#fff3c4"/></g>
<path class="cbolt" d="M1090 20 1074 52h12l-14 30 28-40h-13l10-22z" fill="#fff8c4"/>
<g fill="#fff" opacity=".85"><path d="M820 300c14-12 44-14 60-2 18-12 56-10 70 4 24-6 52 4 54 18H812c-10-6-6-16 8-20z"/><path d="M1040 260c12-10 40-12 54 0 16-8 46-4 54 10H1030c-6-4-2-10 10-10z" opacity=".8"/></g>
<!-- the kingdom's hill and castle, scarred by war but standing -->
<path d="M0 490Q140 400 300 410T560 470L560 640H0z" fill="url(#cmid)"/>
<g transform="translate(150 302) scale(.86)" class="ccastle">
 <path d="M20 140V70h18V58h10v12h18V40h-6l14-34 14 34h-6v30h22V24h-6l18-40 18 40h-6v46h22V40h-6l14-34 14 34h-6v30h18V58h10v12h18v70z" fill="url(#ccastle)" stroke="#5a4630" stroke-width="2" stroke-linejoin="round"/>
 <path d="M74 6 80-8 86 6zM134-16 140-30 146-16zM194 6 200-8 206 6z" fill="#b3172b"/>
 <path d="M66 40 74 6h12l8 34zM122 24 134-16h12l12 40zM182 40 194 6h12l8 34z" fill="#9a1a2a" stroke="#5a0e18" stroke-width="1.5"/>
 <path d="M228 70h14v-8l-4 3-4-6-4 5z" fill="#6a5640"/>
 <path d="M118 140v-34a22 22 0 0 1 44 0v34z" fill="#2a1a10"/>
 <g class="cwin" fill="#ffd27a"><rect x="76" y="60" width="7" height="12" rx="3.5"/><rect x="136" y="44" width="7" height="12" rx="3.5"/><rect x="136" y="72" width="7" height="12" rx="3.5"/><rect x="196" y="60" width="7" height="12" rx="3.5"/><rect x="42" y="96" width="6" height="10" rx="3"/><rect x="226" y="96" width="6" height="10" rx="3"/></g>
 <path d="M140-30v-26" stroke="#5a4630" stroke-width="2"/><path class="cflag" d="M140-56h30l-7 8 7 8h-30z" fill="#c0192d"/>
 <path d="M80-8v-20" stroke="#5a4630" stroke-width="2"/><path class="cflag f2" d="M80-28h22l-5 6 5 6H80z" fill="#2d56c8"/>
 <path d="M200-8v-20" stroke="#5a4630" stroke-width="2"/><path class="cflag" d="M200-28h22l-5 6 5 6h-22z" fill="#e0a81c"/>
 <path d="M216 74 232 92 222 92 236 118" stroke="#3a2a1c" stroke-width="2.4" fill="none" opacity=".7"/>
</g>
<g class="csmoke s2" fill="#3a2436" opacity=".5"><ellipse cx="420" cy="300" rx="22" ry="30"/><ellipse cx="434" cy="250" rx="30" ry="36"/><ellipse cx="456" cy="190" rx="40" ry="42"/></g>
<!-- the battlefield: a burning village, a broken siege tower, banners and arrows -->
<path d="M430 470Q560 420 720 440T1200 470V640H430z" fill="url(#cfield)"/>
<!-- the river, carrying the sunset towards us -->
<path d="M590 410q-30 30 10 50t-40 60q-60 40 20 80t-30 40h120q60-40 0-70t40-60q50-30 0-60t-20-40z" fill="url(#criver)" opacity=".9"/>
<g class="criv" stroke="#fff6d8" stroke-width="2" stroke-linecap="round" opacity=".7"><path d="M600 440h16"/><path d="M590 500h22"/><path d="M610 560h18"/><path d="M596 610h24"/></g>
<g class="cfirec"><ellipse cx="520" cy="452" rx="70" ry="30" fill="url(#cfire)" opacity=".8"/></g>
<path d="M478 460h26v-20l-13.0 -14.0-13.0 14.0z" fill="#24121a"/><path d="M506 462h22v-16l-11.0 -11.2-11.0 11.2z" fill="#24121a"/><path d="M532 458h28v-22l-14.0 -15.399999999999999-14.0 15.399999999999999z" fill="#24121a"/>
<g class="cflame" fill="#ffb02a"><path d="M492 438q-6-14 4-26 2 12 8 14-2-10 6-18 4 16-2 30z"/><path d="M540 434q-6-16 6-30 2 14 8 16-2-12 6-20 4 18-4 34z"/></g>
<g class="csmoke" fill="#2a1824" opacity=".55"><ellipse cx="520" cy="400" rx="26" ry="36"/><ellipse cx="540" cy="336" rx="38" ry="46"/><ellipse cx="566" cy="262" rx="50" ry="56"/><ellipse cx="596" cy="186" rx="62" ry="60"/></g>
<g transform="translate(690 404)" fill="#2a1a12"><path d="M0 60 8 0h30l8 60h-8L32 8H14L8 60z"/><path d="M6 20h34M4 40h38" stroke="#2a1a12" stroke-width="4"/><path d="M38 0 56-14l2 6-16 12z"/></g>
<g stroke="#241410" stroke-width="2.4" stroke-linecap="round"><path d="M470 520 486 488"/><path d="M500 528 506 494"/><path d="M640 506 652 474"/><path d="M1040 510 1030 476"/><path d="M1064 516 1072 480"/><path d="M760 520 770 488"/></g>
<g transform="translate(600 470)"><path d="M0 0V-66" stroke="#241410" stroke-width="3"/><path class="cflag f2" d="M0-66h42l-10 10 12 8-14 6 8 10H0z" fill="#7a1430"/></g>
<g transform="translate(980 476)"><path d="M0 0V-54" stroke="#241410" stroke-width="3" transform="rotate(14)"/><path d="M13-52h30l-6 8 8 6-10 4 6 8H13z" fill="#2d3a78" transform="rotate(14)"/></g>

<!-- the Horse Smith at his forge: a horse, the smith with his hammer raised, sparks -->
<g transform="translate(850 492) scale(.92)"><circle cx="40" cy="-30" r="110" fill="url(#cforge)" class="cfglow"/>
<path d="M-150 30c4-34 8-52 30-64 10-6 18-20 22-34l8-22c2-6 10-8 14-2l4 6 10-4c8 0 12 8 8 14l-12 18c-4 6-4 14 0 20 6 10 30 12 50 12 24 0 34 10 38 26l4 30h-10l-6-24-8 24h-10l2-26c-20 4-44 4-62 0l-6 26h-10l2-28-8 28h-10z" fill="#1a1016"/>
<path d="M-110-92c-6 10-8 20-6 30" stroke="#1a1016" stroke-width="8" stroke-linecap="round" fill="none"/>
<rect x="40" y="-6" width="66" height="14" rx="3" fill="#1a1016"/><path d="M48 8h50l-8 22H56z" fill="#1a1016"/><path d="M30-6h20l-4 8H30z" fill="#1a1016"/>
<g class="csmith" fill="#1a1016"><circle cx="130" cy="-78" r="11"/><path d="M118-66h24l8 40-6 56h-10l-4-42-4 42h-10l-4-56z"/><g transform="translate(124 -60)"><g class="cham"><path d="M0 0-14-30" stroke="#1a1016" stroke-width="9" stroke-linecap="round"/><path d="M-14-30-18-58" stroke="#3a2418" stroke-width="5" stroke-linecap="round"/><rect x="-32" y="-70" width="28" height="13" rx="3"/></g></g></g>
<g class="cspark" fill="#ffd27a"><circle cx="76" cy="-12" r="2.4"/><circle cx="66" cy="-20" r="1.8"/><circle cx="88" cy="-24" r="2"/><circle cx="96" cy="-14" r="1.6"/><circle cx="70" cy="-30" r="1.4"/></g></g>
<!-- the ground breaks open: the underworld glows below, and spirits rise from it -->
<path class="chell" d="M250 640 330 604 380 614 430 586 490 606 540 568 600 590 650 556 700 588 760 568 820 598 880 584 960 640z" fill="url(#chell)"/>
<g class="chell2" stroke="#ffb02a" stroke-width="3" fill="none" stroke-linecap="round"><path d="M430 586 414 560 432 534"/><path d="M540 568 552 540 538 518"/><path d="M650 556 640 528 656 506"/><path d="M760 568 776 544"/><path d="M330 604 318 590"/><path d="M880 584 896 570"/></g>
<g class="cgate"><path d="M556 640V610a44 32 0 0 1 88 0v30z" fill="#1a0206"/><path d="M570 640v-28M585 640v-33M600 640v-35M615 640v-33M630 640v-28" stroke="#ff8a3a" stroke-width="2.4"/><circle cx="600" cy="596" r="5" fill="#ffd27a"/></g>
<g class="cspirit" fill="#ffd6c4" opacity=".5"><path d="M470 600q-8-20 4-40 6 14 0 24 10-8 6-22 10 18-10 38z"/><path d="M730 596q-8-18 4-36 6 12 0 22 10-8 6-20 10 16-10 34z"/></g>
<g class="cember" fill="#ffb04a"><circle cx="480" cy="600" r="3"/><circle cx="560" cy="590" r="2.4"/><circle cx="640" cy="600" r="3"/><circle cx="520" cy="610" r="2"/><circle cx="720" cy="600" r="2.6"/><circle cx="600" cy="612" r="2"/><circle cx="800" cy="606" r="2.4"/><circle cx="420" cy="610" r="2"/></g>
<!-- foreground: dark rocks, grass and a few wild flowers -->
<path d="M0 640V588Q60 560 140 578T280 600L300 640z" fill="#140c10"/><path d="M920 640Q1000 576 1200 584V640z" fill="#140c10"/>
<g stroke="#1e1610" stroke-width="2" stroke-linecap="round"><path d="M40 590l-4-18M52 588l2-20M64 590l-6-16M1110 588l-4-18M1122 586l2-20M1136 588l6-16"/></g>
<g><circle cx="38" cy="572" r="3.4" fill="#ffd27a"/><circle cx="54" cy="567" r="3" fill="#ff8fb2"/><circle cx="66" cy="574" r="3" fill="#fff"/><circle cx="1108" cy="570" r="3.4" fill="#ff8fb2"/><circle cx="1124" cy="566" r="3" fill="#ffd27a"/><circle cx="1142" cy="572" r="3" fill="#fff"/></g>
<rect width="1200" height="640" fill="url(#cvig)"/>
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
