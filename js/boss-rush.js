// Deities Chess · The Boss Rush: all eight bosses of the campaign in one run
//
// boss-rush.html shows the run and picks the team (js/pages/boss-rush.js); the battles are on play.html?rush=1 and use the
// campaign's battles, bosses and arenas (js/campaign.js, js/boss-stage.js). It opens once the story is finished.
// The rules of a run: the same two deities all the way (for Reficul all six, as in the story), every win makes the next
// boss 150 Elo stronger, no move can be taken back, a draw is played again and a defeat ends the run.
// Kept on this device (dc-rush): { best: most bosses beaten, clears: full runs, fast: fewest moves for a full run,
// team: the last team, run: { at: the boss to beat next (1 to 8), team, moves, gid: the battle in progress, aided: won with the
// author's code, which sets no record } }. The battle itself is kept in dc-rush-game, so another game doesn't disturb the run.

const RUSH_KEY = "dc-rush",
  RUSH_GAME = "dc-rush-game",
  RUSH_LAST = 8,
  RUSH_ELO = 800,
  RUSH_STEP = 150;
const rushElo = (at) => RUSH_ELO + RUSH_STEP * (at - 1);
const rushOpen = () => campGet().ch >= RUSH_LAST || skipOn();
function rushGet() {
  const d = { best: 0, clears: 0, fast: 0, team: null, run: null };
  try {
    const v = JSON.parse(localStorage.getItem(RUSH_KEY) || "null");
    if (v && typeof v === "object") {
      const r = v.run;
      return {
        best: Math.min(RUSH_LAST, v.best | 0),
        clears: v.clears | 0,
        fast: v.fast | 0,
        team: Array.isArray(v.team) ? rushFit(v.team) : null,
        run: r && r.at >= 1 && r.at <= RUSH_LAST ? { at: r.at | 0, team: rushFit(r.team), moves: r.moves | 0, gid: r.gid || null, aided: !!r.aided } : null,
      };
    }
  } catch (e) {}
  return d;
}
function rushSet(o) {
  try {
    localStorage.setItem(RUSH_KEY, JSON.stringify({ ...rushGet(), ...o }));
  } catch (e) {}
}
// at most two deities, and only those that fight side by side
function rushFit(a) {
  const out = [];
  for (const d of Array.isArray(a) ? a : []) if (DEI[d] && deityOpen(d) && out.length < 2 && out.every((x) => campFit(x, d))) out.push(d);
  return out;
}
const rushFoe = (at) => foeName(BATTLES[at].who);
const rushFoeCap = (at) => rushFoe(at).replace(/^the /, "The ");
const rushThem = (at) => (BATTLES[at].her ? "her" : "him");
function rushBegin(team) {
  rushSet({ team, run: { at: 1, team, moves: 0, gid: null, aided: false } });
  rushDrop();
}
function rushDrop() {
  try {
    localStorage.removeItem(RUSH_GAME);
  } catch (e) {}
}
// play.html?rush=1: the battle in progress, or the next one of the run
function rushPlay() {
  const r = rushGet().run;
  if (!r) return go("rush");
  if (r.gid && S.gid !== r.gid)
    try {
      const g = JSON.parse(localStorage.getItem(RUSH_GAME) || "null");
      if (g && g.gid === r.gid && Array.isArray(g.board)) {
        S = g;
        S.hist = S.hist || [];
        lastFx = S.fx ? S.fx.n : null;
        settle();
      }
    } catch (e) {}
  if (r.gid && S.gid === r.gid) flip = false;
  else rushFight();
}
function rushFight() {
  const r = rushGet().run;
  if (!r) return go("rush");
  document.querySelectorAll(".cwon").forEach((e) => e.remove());
  campBoard(r.at, rushElo(r.at), BATTLES[r.at].all ? SIX.slice() : r.team.slice(), (s) => {
    s.rush = { at: r.at };
    rushSet({ run: { ...r, gid: s.gid } });
  });
}
// called whenever the board is drawn (campHook): keeps the battle, and counts it once when it is decided
function rushHook() {
  const o = rushGet(),
    r = o.run;
  if (!r || r.gid !== S.gid) return;
  if (S.phase !== "over") {
    try {
      localStorage.setItem(RUSH_GAME, JSON.stringify({ ...S, hist: [] }));
    } catch (e) {}
    return;
  }
  if (typeof musSync === "function") musSync();
  const end = outcome(S);
  rushCount(end);
  setTimeout(rushNews, RM ? 900 : 4200, S.gid, end, o.best, r);
}
// end: "w" a win, "b" a defeat, "d" a draw
function rushCount(end) {
  const o = rushGet(),
    r = o.run,
    moves = r.moves + S.moveNo,
    beat = end === "w" ? r.at : r.at - 1,
    done = beat === RUSH_LAST;
  rushDrop();
  rushSet({
    best: r.aided ? o.best : Math.max(o.best, beat),
    clears: o.clears + (done && !r.aided ? 1 : 0),
    fast: done && !r.aided ? Math.min(o.fast || Infinity, moves) : o.fast,
    run: end === "b" || done ? null : { ...r, at: beat + 1, moves, gid: null },
  });
}

/* ---------- the pictures: a portrait of each boss, taken from his figure behind the board ---------- */
// their colours come from CA_DEFS, CA3_DEFS and BOSS_DEFS, which have to be on the page
function rushFace(at) {
  const f = BOSS_FIG[BATTLES[at].who],
    lay = (k) => (f[k] ? f[k]() : "");
  return `<svg class="rface" viewBox="-170 -400 340 340" aria-hidden="true">${lay("back")}${lay("body")}${lay("head")}${lay("eyes")}${lay("pupils")}${lay("brow")}</svg>`;
}
// the row of eight. at: the boss to beat next, down: bosses beaten in this run, fell: the run ended here
function rushRow({ at = 0, down = 0, fell = 0, fresh = 0, known = RUSH_LAST } = {}) {
  let h = "";
  for (let i = 1; i <= RUSH_LAST; i++) {
    const seen = i <= known,
      st = i <= down ? "down" : i === fell ? "fell" : i === at ? "next" : "",
      say = { down: "beaten", fell: "your run ended here", next: "next" }[st];
    h += `<li class="${st}${i === fresh ? " fresh" : ""}${seen ? "" : " dark"}"${st === "next" ? ' aria-current="step"' : ""}><span class="rpic">${rushFace(i)}<i>${i}</i></span><b>${seen ? rushFoeCap(i).replace(/^The /, "") : "???"}</b><small>${rushElo(i)} Elo</small>${say ? `<span class="rsay">${say}</span>` : ""}</li>`;
  }
  return `<ol class="rrow">${h}</ol>`;
}
const rushCountTxt = (n) => (n === 1 ? "1 boss" : `${n} bosses`);

/* ---------- on the board: what comes after a battle ---------- */
function rushNews(gid, end, best, r) {
  // the player may have gone on already
  if (S.gid !== gid || document.querySelector(".cwon")) return;
  const at = r.at,
    beat = end === "w" ? at : at - 1,
    done = beat === RUSH_LAST,
    now = rushGet(),
    record = !r.aided && beat > best,
    b = BATTLES[at];
  let h, p, row, main;
  if (done) {
    h = "All eight have fallen";
    p = `You beat the Boss Rush in ${r.moves + S.moveNo} moves.${r.aided ? "" : ` Your fastest full run: ${now.fast} moves.`}`;
    row = rushRow({ down: beat, fresh: at });
    main = '<a class="btn pri" href="boss-rush.html">Back to the Boss Rush</a>';
  } else if (end === "w") {
    h = b.fell;
    p = `${rushCountTxt(beat)} beaten, ${RUSH_LAST - beat} to go.${record && best ? " That is a new record." : ""} Next is ${rushFoe(at + 1)}, at ${rushElo(at + 1)} Elo.`;
    row = rushRow({ down: beat, at: at + 1, fresh: at });
    main = `<button class="btn pri" type="button" data-go>Face ${rushFoe(at + 1)}</button><a class="btn" href="boss-rush.html">Rest for now</a>`;
  } else if (end === "d") {
    h = "Nobody wins";
    p = `Only checkmate counts here. The run goes on: face ${rushThem(at)} once more.`;
    row = rushRow({ down: beat, at });
    main = `<button class="btn pri" type="button" data-go>Face ${rushFoe(at)} again</button><a class="btn" href="boss-rush.html">Rest for now</a>`;
  } else {
    h = `${rushFoeCap(at)} ends your run`;
    p = `You beat ${rushCountTxt(beat)} of ${RUSH_LAST}. ${record ? "That is a new record." : `Your record is ${now.best}.`}`;
    row = rushRow({ down: beat, fell: at });
    main = '<a class="btn pri" href="boss-rush.html">Start a new run</a>';
  }
  const o = document.createElement("div");
  o.className = "cwon rwon";
  o.setAttribute("role", "dialog");
  o.setAttribute("aria-modal", "true");
  o.setAttribute("aria-label", h);
  o.innerHTML = `<div><h3>${h}</h3><p>${p}</p>${row}<div class="btns">${main}<button class="btn" type="button" data-look>Look at the board</button></div></div>`;
  o.querySelector("[data-look]").onclick = () => o.remove();
  const g = o.querySelector("[data-go]");
  if (g) g.onclick = rushFight;
  document.body.appendChild(o);
  if (end === "w") sfx("ascend");
  o.querySelector(".pri").focus();
}
// the same choices beside the board, for whoever closed the message
const rushOver = () => {
  const r = rushGet().run,
    end = outcome(S);
  return {
    sub: end === "w" ? campB().fell + "." : end === "d" ? "Only checkmate counts. The run goes on." : "Your run ends here.",
    btn: !r ? "To the Boss Rush" : end === "d" ? `Face ${rushThem(r.at)} again` : `Face ${rushFoe(r.at)}`,
  };
};
const rushAgain = () => (rushGet().run ? rushFight() : go("rush"));
// the author's code wins the battle at once; such a run sets no record
function rushSkip() {
  const o = rushGet(),
    r = o.run;
  if (!r || r.gid !== S.gid || S.phase !== "play" || !skipOn()) return;
  botStop();
  rushSet({ run: { ...r, aided: true } });
  S.pending = null;
  S.aided = true;
  S.phase = "over";
  S.result = "Checkmate. White wins.";
  render();
}
