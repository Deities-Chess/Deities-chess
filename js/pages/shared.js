// Deities Chess · Shared games (shared-game.html): the list and a new game, or with ?game=CODE one game on the board.
// Everything is in js/shared.js; the game opens as soon as the account is loaded.
function pageBoot() {
  const q = new URLSearchParams(location.search),
    code = tgCode(q.get("game") || "");
  S = fresh();
  settle();
  if (code) tgLs(TGPEND, { code, t: Date.now() });
  if (q.get("to")) tgForm.who = q.get("to");
  // a game made for a link: show the link first
  if (code && q.has("share")) tg.after = () => tgShare(code);
}
let tgAfter = null;
function pageRender() {}
