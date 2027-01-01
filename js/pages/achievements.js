// Deities Chess · The Hall of Titles (achievements.html): every achievement, how far you are, and the title you carry.
// What they are and how they are earned is in js/achievements.js.
let hallNew = null; // earned since the last visit
function hallTile(k, A, cur) {
  const t = TITLES[k],
    on = A.got.has(k),
    [v, of] = A.val[k],
    dark = !on && t.ch && A.x.camp.ch < t.ch - 1; // the story is not there yet: give nothing away
  const name = dark ? "A name not yet told" : t.n,
    how = dark ? (t.ch > 8 ? "It waits after the last chapter." : `It waits in chapter ${["one", "two", "three", "four", "five", "six", "seven", "eight"][t.ch - 1]}.`) : t.d;
  const tag = cur === k ? '<em class="htag">Your title</em>' : on && hallNew.has(k) ? '<em class="htag new">New</em>' : "",
    bar = !on && of > 1 ? `<span class="hbar"><i style="width:${(100 * v) / of}%"></i></span><span class="hnum">${v} / ${of}</span>` : "",
    body = `${dark ? medal(k, 1).replace(/<svg.*<\/svg>/, '<b class="hq">?</b>') : medal(k, !on)}<b>${name}</b><small>${how}</small>${bar}${tag}`;
  return on
    ? `<button type="button" class="htile got" data-title="${k}" aria-pressed="${cur === k}">${body}</button>`
    : `<div class="htile">${body}</div>`;
}
function hallHTML() {
  const A = achState(),
    cur = myTitle(),
    keys = Object.keys(TITLES),
    n = A.got.size;
  // the three that are closest, of those already begun. A rating is no count, so it stays out
  const near = keys
    .filter((k) => !A.got.has(k) && A.val[k][1] > 1 && A.val[k][0] > (TITLES[k].g === "deity" && TITLES[k].r === 1 ? 1 : 0) && A.val[k][1] < 1000 && TITLES[k].g !== "crown")
    .sort((a, b) => A.val[b][0] / A.val[b][1] - A.val[a][0] / A.val[a][1])
    .slice(0, 3);
  const top = `<div class="hme">
      ${cur ? medal(cur) : '<span class="medal r1 off"><b class="hq">?</b></span>'}
      <div><small>You carry the title</small><b>${cur ? TITLES[cur].n : "None yet"}</b>
      ${cur ? '<button class="linkb" type="button" data-title="">Carry no title</button>' : `<span class="note">${n ? "Choose one of your medals below." : "Earn a medal below, then choose it."}</span>`}</div>
      <div class="hsum"><b>${n}</b><small>of ${keys.length} earned</small><span class="hbar"><i style="width:${(100 * n) / keys.length}%"></i></span></div>
    </div>
    <p class="note hmsg" role="status">${hx(acct.msg || (ranked() ? "Your title is shown on the leaderboard and to your friends." : "Log in to show your title on the leaderboard and to your friends."))}</p>`;
  const nearH = near.length
    ? `<section class="hgrp"><h3>Within reach</h3><div class="htiles">${near.map((k) => hallTile(k, A, cur)).join("")}</div></section>`
    : "";
  const groups = Object.entries(ACH_GROUPS)
    .map(([g, [h, p]]) => {
      const ks = keys.filter((k) => TITLES[k].g === g);
      return `<section class="hgrp g-${g}"><h3>${h}<small>${ks.filter((k) => A.got.has(k)).length} / ${ks.length}</small></h3><p class="note">${p}${g === "court" && !ranked() ? ' <a class="linkb" href="login.html">Log in or create an account</a>' : ""}</p><div class="htiles">${ks.map((k) => hallTile(k, A, cur)).join("")}</div></section>`;
    })
    .join("");
  return top + nearH + groups;
}
function pageRender() {
  hallNew = hallNew || new Set();
  for (const k of lsJ(ACHNEW, [])) hallNew.add(k);
  try {
    localStorage.removeItem(ACHNEW);
  } catch (e) {}
  const h = hallHTML(),
    el = $("#hall");
  if (el._h === h) return;
  el._h = h;
  const at = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.title : null;
  el.innerHTML = h;
  wireTitles(el);
  const f = at && el.querySelector(`[data-title="${at}"]`);
  if (f) f.focus({ preventScroll: true });
}
