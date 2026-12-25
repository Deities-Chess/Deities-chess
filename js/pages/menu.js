// Deities Chess · Main menu (index.html): the lobby, see js/lobby.js
function pageBoot() {
  $("#crown").innerHTML = KEYS.map((d, i) => `<span style="--i:${i}">${figSvg(d)}</span>`).join("");
  $("#m-jfig").innerHTML = figSvg("joker");
  $("#m-trapfig").innerHTML = figSvg("joker");
  lobbyBoot();
}
function pageRender() {
  const c = $("#m-cont");
  c.hidden = !resumable();
  if (!c.hidden)
    $("#m-cont-d").textContent =
      `${S.bot ? `against ${S.bot.who === "jester" ? "the Jester" : "the Ultimate Deity"}` : "on this device"} · move ${S.moveNo}`;
  lobbyRender();
}
