// Deities Chess · Settings for a game against the Ultimate Deity (ultimate-deity.html)
function pageBoot() {
  try {
    const b = JSON.parse(localStorage.getItem("dc-bot") || "null");
    if (b) Object.assign(botCfg, b);
  } catch (e) {}
}
function pageRender() {
  $("#botsetup").innerHTML = botSetupHTML();
  wireBot();
  $("#udgo").onclick = aiStart;
}
