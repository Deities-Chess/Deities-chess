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
  else t = royalBoard(rows, me);
  $("#lb-body").innerHTML = t;
  const r = $("#lb-re");
  if (r)
    r.onclick = () => {
      acct.lb = null;
      render();
      loadLb();
    };
}

/* ---------- the royal leaderboard: a podium for the top three, then the roll of honour ---------- */
const LB_CROWN = `<svg viewBox="0 0 64 44" aria-hidden="true"><defs><linearGradient id="lbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#f2c230"/><stop offset="1" stop-color="#a8740c"/></linearGradient></defs><path d="M6 38 2 10l16 12L32 2l14 20 16-12-4 28z" fill="url(#lbg)" stroke="#7a5208" stroke-width="2" stroke-linejoin="round"/><rect x="6" y="36" width="52" height="7" rx="2" fill="url(#lbg)" stroke="#7a5208" stroke-width="2"/><circle cx="32" cy="24" r="4" fill="#d6304a"/><circle cx="17" cy="28" r="3" fill="#3a7bd5"/><circle cx="47" cy="28" r="3" fill="#2f9e5b"/><circle cx="2" cy="10" r="2.6" fill="#fff3b0"/><circle cx="32" cy="2" r="2.6" fill="#fff3b0"/><circle cx="62" cy="10" r="2.6" fill="#fff3b0"/></svg>`;
const LB_TITLES = ["Sovereign of the Board", "Grand Duke", "Royal Knight"];
function lbAvatar(p) {
  return p.fav && DEI[p.fav]
    ? `<span class="lbav" title="${DEI[p.fav].n}">${figSvg(p.fav)}</span>`
    : `<span class="lbav lbini">${hx(String(p.username).slice(0, 1).toUpperCase())}</span>`;
}
function royalBoard(rows, me) {
  const top = rows.slice(0, 3),
    rest = rows.slice(3);
  // podium order on screen: second, first, third
  const order = [1, 0, 2].filter((i) => top[i]);
  const pod = order
    .map((i) => {
      const p = top[i];
      return `<div class="lbpod r${i + 1}${p.id === me ? " me" : ""}">
        ${i === 0 ? `<span class="lbcrown">${LB_CROWN}</span>` : `<span class="lbmedal">${i + 1}</span>`}
        ${lbAvatar(p)}
        <b class="lbpn">${hx(p.username)}</b>
        <small class="lbtt">${LB_TITLES[i]}</small>
        <span class="lbpr">${p.rating}</span>
        <span class="lbstep"><i>${["I", "II", "III"][i]}</i><small>${p.wins} W · ${p.losses} L · ${p.draws} D</small></span>
      </div>`;
    })
    .join("");
  const roll = rest.length
    ? `<div class="lbroll"><div class="lbrh"><span>The roll of honour</span></div><table class="lbt royal"><thead><tr><th>Rank</th><th>Player</th><th>Rating</th><th>Games</th><th>W / L / D</th></tr></thead><tbody>${rest
        .map(
          (p, j) =>
            `<tr${p.id === me ? ' class="me"' : ""}><td><span class="lbrk">${j + 4}</span></td><td class="lbn">${p.fav && DEI[p.fav] ? `<span class="lbf" title="${DEI[p.fav].n}">${figSvg(p.fav)}</span>` : ""}${hx(p.username)}</td><td><b>${p.rating}</b></td><td>${p.games}</td><td>${p.wins} / ${p.losses} / ${p.draws}</td></tr>`,
        )
        .join("")}</tbody></table></div>`
    : "";
  return `<div class="lbroyal"><div class="lbpodium n${top.length}">${pod}</div>${roll}</div>`;
}
