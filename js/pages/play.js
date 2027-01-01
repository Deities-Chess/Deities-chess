// Deities Chess · The board (play.html): a game on one screen, against Reficul, or a lesson
//   play.html             the game in progress (or a new one)
//   play.html?new=local   a new game on this device (&mode=trap for Jester's Trap, &mode=ghost for Ghost Escort)
//   play.html?new=bot     a new game against Reficul, with the settings from ultimate-deity.html
//   play.html?battle=1    a battle of the campaign, by chapter (js/campaign.js)
//   play.html?rush=1      the Boss Rush: the battle in progress or the next one (js/boss-rush.js)
//   play.html?lesson=tut&i=2, ?lesson=puz&i=4, ?lesson=gen   a lesson, puzzle or random puzzle
//   play.html?lesson=day&d=2027-01-01   the daily puzzle of that day (js/daily.js)
function pageBoot() {
  const q = new URLSearchParams(location.search),
    clean = () => {
      try {
        history.replaceState(null, "", PAGES.play);
      } catch (e) {}
    };
  if (q.get("new") === "local") {
    clean();
    S = fresh();
    // a game mode from the lobby: ?mode=trap (no draft, only the Jester) or ?mode=ghost (Ghost Escort with a draft)
    if (q.get("mode") === "ghost") S.modes.ghost = true;
    if (q.get("mode") === "trap") trapSetup(S);
    flip = false;
    lastFx = null;
    settle();
  } else if (q.get("new") === "bot") {
    clean();
    try {
      const b = JSON.parse(localStorage.getItem("dc-bot") || "null");
      if (b) Object.assign(botCfg, b);
    } catch (e) {}
    startBot();
  } else if (q.get("battle")) {
    clean();
    startBattle(+q.get("battle"));
  } else if (q.get("rush")) {
    clean();
    rushPlay();
  } else if (q.get("lesson") === "day") {
    startDaily(q.get("d"));
  } else if (q.get("lesson") === "gen") {
    let L = null;
    try {
      L = JSON.parse(sessionStorage.getItem(GENKEY) || "null");
    } catch (e) {}
    if (L) startGen(L);
    else return go("puz");
  } else if (q.get("lesson")) {
    startLesson(q.get("lesson") === "tut" ? "tut" : "puz", +q.get("i") || 0);
  } else flip = !!(S.bot && S.bot.c === "w");
  if (S.bot && !S.lesson) sfStart();
  // leaving the page banks the clock and keeps the game for later
  addEventListener("pagehide", () => {
    if (S && !S.lesson) {
      clkSpend(false);
      saveCur();
    }
  });
  addEventListener("pageshow", (e) => {
    if (e.persisted) {
      clkKey = "";
      render();
    }
  });
}
