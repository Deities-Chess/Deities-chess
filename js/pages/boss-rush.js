// Deities Chess · The Boss Rush (boss-rush.html): the eight bosses, the team and the record. See js/boss-rush.js
let rushTeam = null,
  rushNote = "";
function pageBoot() {
  document.body.insertAdjacentHTML("beforeend", CA_DEFS + CA3_DEFS + BOSS_DEFS);
  const o = rushGet();
  rushTeam = o.team || rushFit(campGet().dei.slice().reverse());
  rushDraw();
}
function rushDraw() {
  const o = rushGet(),
    r = o.run,
    open = rushOpen(),
    done = campGet().ch;
  let h = `<p class="rlead">Eight bosses, one after another. Every win makes the next one stronger, no move can be taken back, and a defeat ends your run.</p>`;
  h += rushRow({ at: open ? (r ? r.at : 1) : 0, down: r ? r.at - 1 : 0, known: open ? RUSH_LAST : done });
  if (!open)
    h += `<div class="rbox"><p>Finish the story of Princess Valerie to open the Boss Rush. You have finished ${done} of 8 chapters.</p><div class="btns"><a class="btn pri" href="campaign.html">${done ? "Continue the story" : "Begin the story"}</a></div></div>`;
  else if (r)
    h += `<div class="rbox"><p><b>Your run waits for you.</b> ${r.at > 1 ? `${rushCountTxt(r.at - 1)} beaten.` : ""} ${r.team.length ? `At your side: ${r.team.map((d) => DEI[d].n).join(" and ")}.` : "You fight without deities."}</p><div class="btns"><a class="btn pri" href="play.html?rush=1">${r.gid ? "Return to the battle" : `Face ${rushFoe(r.at)}`}</a><button class="btn dng" type="button" id="rquit">Give up this run</button></div></div>`;
  else
    h += `<div class="rbox"><p id="rnote">${rushNote || "Choose up to two deities. They stay with you for the whole run."}</p><div class="rteam" role="group" aria-label="Your deities">${openKeys().map((d) => `<button type="button" data-d="${d}" title="${DEI[d].t}" aria-pressed="${rushTeam.includes(d)}">${figSvg(d)}<span>${SHORT[d]}</span></button>`).join("")}</div><p class="note">Against Reficul, both sides have all six.</p><div class="btns"><button class="btn pri" type="button" id="rgo">Start the Boss Rush</button></div></div>`;
  if (o.best)
    h += `<p class="rbest">Your record: <b>${o.best} of ${RUSH_LAST}</b> bosses${o.clears ? ` · ${o.clears === 1 ? "one full run" : `${o.clears} full runs`} · fastest in ${o.fast} moves` : ""}</p>`;
  $("#rush").innerHTML = h;
  document.querySelectorAll(".rteam [data-d]").forEach((b) => (b.onclick = () => rushPick(b.dataset.d)));
  if ($("#rgo"))
    $("#rgo").onclick = () => {
      rushBegin(rushTeam);
      go("play", "?rush=1");
    };
  if ($("#rquit"))
    $("#rquit").onclick = () =>
      modal("Give up this run? You start again at the first boss.", [
        [
          "Yes, give up",
          () => {
            rushDrop();
            rushSet({ run: null });
            rushDraw();
          },
        ],
      ]);
}
function rushPick(d) {
  rushNote = "";
  if (rushTeam.includes(d)) rushTeam = rushTeam.filter((x) => x !== d);
  else {
    const fit = rushTeam.filter((x) => campFit(x, d));
    if (fit.length < rushTeam.length) rushNote = "The Royal Escort does not fight beside the Assassin or Cupid.";
    rushTeam = [...fit.slice(-1), d];
  }
  sfx("card");
  rushDraw();
  document.querySelector(`.rteam [data-d="${d}"]`).focus();
}
function pageRender() {}
