// Deities Chess · Pages, the saved game in progress, and starting games
// Every screen is its own HTML file. Each page says which one it is in <body data-page="...">,
// loads the shared scripts, then its own script in js/pages/, then js/main.js.
const APPV = "2.1.1";
const PAGE = document.body.dataset.page || "menu";
const PAGES = {
  menu: "index.html",
  camp: "campaign.html",
  play: "play.html",
  rush: "boss-rush.html",
  online: "online.html",
  shared: "shared-game.html",
  ai: "ultimate-deity.html",
  tut: "tutorial.html",
  puz: "puzzles.html",
  login: "login.html",
  acct: "account.html",
  lb: "leaderboard.html",
  friends: "friends.html",
  ach: "achievements.html",
  past: "past-games.html",
  rules: "how-to-play.html",
};
function go(p, query = "") {
  location.href = PAGES[p] + query;
}
// scr is what this page is showing right now: 'game' while a board is on screen, otherwise the page's own name
let learnTab = PAGE === "tut" ? "tut" : "puz",
  leftH = null,
  scr = PAGE === "play" ? "game" : PAGE,
  gameBak = null,
  dHover = null,
  dTap = null,
  dealKey = null,
  dealT0 = 0;
const SQ = (n) => (8 - +n[1]) * 8 + "abcdefgh".indexOf(n[0]);
const touchUI = () => !!(window.matchMedia && matchMedia("(hover: none)").matches);
const resumable = () =>
  !!S && !S.lesson && !net && S.phase !== "over" && (S.log.length > 0 || S.step > 0 || S.phase === "play");
const UDRAYS = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2,
    r1 = i % 2 ? 40 : 36,
    r2 = i % 2 ? 50 : 57;
  return `<path d="M${(60 + Math.cos(a) * r1).toFixed(1)} ${(60 + Math.sin(a) * r1).toFixed(1)}L${(60 + Math.cos(a) * r2).toFixed(1)} ${(60 + Math.sin(a) * r2).toFixed(1)}"/>`;
}).join("");
const UDSVG = `<svg class="udsvg" viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="udg"><stop offset="0" stop-color="#fff7d6"/><stop offset=".55" stop-color="#ffc94a"/><stop offset="1" stop-color="#c47a00"/></radialGradient></defs><g stroke="#ffd65a" stroke-width="3.2" stroke-linecap="round">${UDRAYS}</g><circle cx="60" cy="60" r="30" fill="url(#udg)" stroke="#fff3c0" stroke-width="1.5"/><path d="M36 60q24-22 48 0q-24 22-48 0z" fill="#2a0f1a"/><circle cx="60" cy="60" r="9" fill="#ff5a3a"/><circle cx="60" cy="60" r="4" fill="#1a0508"/><circle cx="57" cy="57" r="2" fill="#fff"/></svg>`;

// ---- the game in progress (same screen or against Reficul) is kept between pages ----
const CKEY = "dc-cur";
function loadCur() {
  try {
    const s = JSON.parse(localStorage.getItem(CKEY) || "null");
    return s && Array.isArray(s.board) && s.board.length === 64 ? s : null;
  } catch (e) {
    return null;
  }
}
// A long game is over a megabyte, because every step can be undone. While the board is played on it is written once the
// player pauses for a moment, not with every click; leaving the page saves at once (js/pages/play.js).
let curTimer = 0;
function saveSoon() {
  clearTimeout(curTimer);
  curTimer = setTimeout(saveCur, 400);
}
function saveCur() {
  clearTimeout(curTimer);
  if (PAGE !== "play" || !S || S.lesson || net) return;
  try {
    localStorage.setItem(CKEY, JSON.stringify(S));
  } catch (e) {
    try {
      localStorage.setItem(CKEY, JSON.stringify({ ...S, hist: [] }));
    } catch (e2) {}
  }
}

function goGame() {
  scr = "game";
  clkKey = "";
  render();
  scrollTo(0, 0);
}
// Leave the board for the main menu (or, from a lesson, for its list)
function goMenu() {
  if (net && net.tg) return go("menu"); // a shared game is saved after every step
  if (net && scr === "game")
    return modal("Leave the online game and go back to the menu?", [
      [
        "Leave",
        () => {
          leave();
          go("menu");
        },
      ],
    ]);
  if (S && S.lesson) {
    go(S.lesson.kind === "tut" ? "tut" : "puz");
    return;
  }
  if (PAGE === "play") {
    clkSpend(false);
    botStop();
    saveCur();
  }
  go("menu");
}
function startLocal() {
  if (PAGE !== "play") return go("play", "?new=local");
  botStop();
  if (net) leave();
  S = fresh();
  flip = false;
  settle();
  goGame();
}
function again() {
  if (S.rush) return rushAgain();
  if (S.camp) return campWon() ? go("camp", "?after=" + S.camp) : startBattle(S.camp);
  if (S.bot) {
    botCfg.elo = botElo(S.bot);
    botCfg.me = opp(S.bot.c);
    botCfg.who = S.bot.who || "ud";
    saveBot();
    startBot();
  } else {
    botStop();
    S = fresh();
    flip = false;
    settle();
    render();
  }
}
// The awakening animation plays here, then the game opens on the play page
function aiStart() {
  saveBot();
  udFx(() => {});
  setTimeout(() => go("play", "?new=bot"), RM ? 1100 : 2300);
}
function botSetupHTML() {
  const J = botCfg.who === "jester";
  const seg = (k, opts) =>
    `<div class="seg" role="group">${opts.map(([v, l]) => `<button data-k="${k}" data-v="${v}" aria-pressed="${String(botCfg[k]) === String(v)}">${l}</button>`).join("")}</div>`;
  return `<div class="pl bot"><div class="note">Your colour</div>${seg("me", [
    ["w", "White"],
    ["b", "Black"],
    ["r", "Random"],
  ])}
    <div class="note">Deities</div>${
      J
        ? '<div class="note" style="font-size:12px;margin:-4px 0 4px">The Jester always plays Jester\'s Trap: no draft, both players have only the Jester.</div>'
        : `<div class="seg" role="group">${[
            ["draft", "Normal draft"],
            ["chaos", "Chaos mode"],
            ["trap", "Jester's Trap"],
          ]
            .map(
              ([v, l]) =>
                `<button data-k="dm" data-v="${v}" aria-pressed="${(botCfg.trap ? "trap" : botCfg.chaos ? "chaos" : "draft") === v}">${l}</button>`,
            )
            .join("")}</div>`
    }
    <div class="note">Game mode</div>${seg("ghost", [
      ["false", "No Ghost Escort"],
      ["true", "Ghost Escort"],
    ])}
    <div class="note">Clock</div><div class="seg" role="group">${TCS.map(([v, l]) => `<button data-tc="${v}" aria-pressed="${clkPref === v}">${l}</button>`).join("")}</div>
    <label for="lvl" class="note" style="min-height:0">Strength of ${J ? "the Jester" : "Reficul"}: <b id="lvlv" style="color:var(--ink)">${botCfg.elo} Elo · ${ELN(botCfg.elo)}</b></label>
    <input type="range" id="lvl" min="500" max="3500" step="100" value="${botCfg.elo}" aria-valuetext="${botCfg.elo} Elo">
    ${J ? "" : udLadderHTML()}<div class="lv"><span>500 · beginner</span><span>3500 · superhuman</span></div><div class="note" style="font-size:12px">Elo is an estimate for ordinary chess; deity powers aren't part of it.</div>
    <div class="btns" style="margin-top:10px"><button class="btn pri udbtn${J ? " jbtn" : ""}" id="udgo">${J ? "Challenge the Jester" : "Challenge Reficul"}</button></div></div>`;
}
// A link inside the page header: during an online game, ask before leaving it
function guardLinks() {
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented) return;
    const a = e.target.closest("a[href]");
    if (!a || !net || net.tg || scr !== "game" || a.target === "_blank") return;
    e.preventDefault();
    modal("Leave the online game?", [
      [
        "Leave",
        () => {
          leave();
          location.href = a.href;
        },
      ],
    ]);
  });
}
