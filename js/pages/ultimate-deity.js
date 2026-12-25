// Deities Chess · Settings for a game against the computer (ultimate-deity.html)
// ultimate-deity.html is the Ultimate Deity; ultimate-deity.html?jester=1 is the Jester, who plays Jester's Trap
function pageBoot() {
  try {
    const b = JSON.parse(localStorage.getItem("dc-bot") || "null");
    if (b) Object.assign(botCfg, b);
  } catch (e) {}
  const J = new URLSearchParams(location.search).has("jester");
  botCfg.who = J ? "jester" : "ud";
  document.body.classList.toggle("jesterp", J);
  if (J) {
    document.title = "Challenge the Jester · Deities Chess";
    $(".aihead").innerHTML =
      `<span class="jhead">${figSvg("joker")}</span><div><h2>Challenge the Jester</h2><p class="note">A trickster who always brings the Jester and plays his own game, Jester's Trap: take his Jester and it slips straight into another pawn.</p></div>`;
  }
}
function pageRender() {
  $("#botsetup").innerHTML = botSetupHTML();
  wireBot();
  $("#udgo").onclick = aiStart;
}
