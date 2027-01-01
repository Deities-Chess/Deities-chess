// Deities Chess · Start-up, shared by every page (loaded last, after the page's own script)
function start(data) {
  S = data && data.board ? data : fresh();
  if (!S.hist) S.hist = [];
  // a game that was begun in an older version
  for (const c of ["w", "b"]) S.pw[c] = { ...newPw(), ...S.pw[c] };
  if (!S.fallen) S.fallen = { w: [], b: [] };
  lastFx = S.fx ? S.fx.n : null;
  settle();
}
$("#themes").onclick = () => openThemes();
// The logo and the home icon are plain links to the menu. On a board they go through goMenu,
// which keeps the game for later and asks before leaving an online game.
for (const id of ["blogo", "menub"]) {
  const a = document.getElementById(id);
  if (a)
    a.addEventListener("click", (e) => {
      if (scr === "game") {
        e.preventDefault();
        goMenu();
      }
    });
}
guardLinks();
document.getElementById("ver").textContent = APPV;
// the game in progress is shown on the menu (Continue game) and resumed on the play page
start(loadCur());
if (typeof pageBoot === "function") pageBoot();
try {
  acctBoot();
} catch (e) {}
render();
window.__dc = {
  get S() {
    return S;
  },
  set S(v) {
    S = v;
  },
  gen,
  legal,
  apply,
  attacked,
  fresh,
  settle,
  render,
  clickSq,
  draftPick,
  botThink,
  play,
  doClaim,
  pickJoker,
  quick,
  sfRun,
  sfStart,
  fenOf,
  parseScore,
  genPuzzle,
  genTry,
  mrng,
  revPos,
  botVal,
  botDraft,
  TUT,
  PUZ,
  mkPos,
  startLesson,
  SQ,
  get screen() {
    return scr;
  },
  get acct() {
    return acct;
  },
  get net() {
    return net;
  },
  goMenu,
  startLocal,
};
