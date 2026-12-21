// Deities Chess · Online play (online.html): the lobby, then the game on this same page
function pageBoot() {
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
}
