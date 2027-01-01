// Deities Chess · Online play (online.html): the lobby, then the game on this same page
//   online.html?mode=trap   with that game mode chosen for hosting (classic, chaos, trap or ghost)
//   online.html?join=1      ready to type the code of a friend's game
let joinFocus = false;
function pageBoot() {
  const q = new URLSearchParams(location.search);
  if (playMode(q.get("mode"))) hostMode = q.get("mode");
  joinFocus = q.has("join");
  S = fresh();
  settle();
  addEventListener("beforeunload", (e) => {
    if (net && scr === "game" && S.phase !== "over") {
      e.preventDefault();
      e.returnValue = "";
    }
  });
}
function pageRender() {
  $("#onl").innerHTML = onlineHTML();
  wireOnline();
  const c = $("#code");
  if (joinFocus && c) c.focus();
  joinFocus = false;
}
