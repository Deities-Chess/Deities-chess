// Deities Chess · Main menu (index.html)
function pageBoot() {
  $("#crown").innerHTML = KEYS.map((d, i) => `<span style="--i:${i}">${figSvg(d)}</span>`).join("");
}
function pageRender() {
  const c = $("#m-cont");
  c.hidden = !resumable();
  if (!c.hidden)
    $("#m-cont-d").textContent =
      `${S.bot ? "against the Ultimate Deity" : "on this device"} · move ${S.moveNo}`;
}
