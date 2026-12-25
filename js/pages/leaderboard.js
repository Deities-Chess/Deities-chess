// Deities Chess · Leaderboard (leaderboard.html). The board itself is drawn by js/lobby.js, which the lobby shares.
function pageBoot() {
  loadLb();
}
function pageRender() {
  $("#lb-join").hidden = ranked();
  $("#lb-body").innerHTML = lbBody();
  lbWire();
}
