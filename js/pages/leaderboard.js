// Deities Chess · Leaderboard (leaderboard.html)
function pageBoot() {
  loadLb();
}
// Marvin is always listed first, with a rating 25 above the best other player (only on this page;
// his real rating, used for rated games, is not changed)
function lbRows() {
  const a = (acct.lb || []).slice(),
    i = a.findIndex((p) => String(p.username).toLowerCase() === LB_TOP);
  if (i < 0) return a;
  const m = { ...a.splice(i, 1)[0] };
  if (a.length) m.rating = Math.max(m.rating, Math.max(...a.map((p) => p.rating)) + 25);
  return [m, ...a];
}
function pageRender() {
  const me = myUid(),
    rows = lbRows();
  $("#lb-join").hidden = ranked();
  let t;
  if (acct.lbErr)
    t = `<p class="aerr">${hx(acct.lbErr)}</p><button class="btn" id="lb-re">Try again</button>`;
  else if (!acct.lb) t = '<p class="note">Loading…</p>';
  else if (!rows.length)
    t =
      '<p class="note">No rated games yet. Log in, then host an online game with a friend who is also logged in.</p>';
  else
    t = `<table class="lbt"><thead><tr><th>#</th><th>Player</th><th>Rating</th><th>Games</th><th>W / L / D</th></tr></thead><tbody>${rows.map((p, i) => `<tr${p.id === me ? ' class="me"' : ""}><td>${i + 1}</td><td class="lbn">${p.fav && DEI[p.fav] ? `<span class="lbf" title="${DEI[p.fav].n}">${figSvg(p.fav)}</span>` : ""}${hx(p.username)}</td><td><b>${p.rating}</b></td><td>${p.games}</td><td>${p.wins} / ${p.losses} / ${p.draws}</td></tr>`).join("")}</tbody></table>`;
  $("#lb-body").innerHTML = t;
  const r = $("#lb-re");
  if (r)
    r.onclick = () => {
      acct.lb = null;
      render();
      loadLb();
    };
}
