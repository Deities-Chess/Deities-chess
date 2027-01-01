// Deities Chess · Drawing the game
/* ---------- render ---------- */
const FOES = { ud: "Reficul", jester: "the Jester", assassin: "the Assassin", smith: "the Horse Smith", escort: "the Royal Escort", martyr: "the Martyr", cupid: "Cupid", mask: "the Jester", mirror: "the Reflection", reficul: "Reficul" };
const foeName = (who) => FOES[who] || FOES.ud;
const botName = () => foeName(S.bot && S.bot.who);
const BotName = () => botName().replace(/^the /, "The ");
function statusLine(c) {
  const pw = S.pw[c],
    ever = !!(S.endless && S.endless[c]),
    free = '<span class="ok">Without limit</span>';
  return {
    assassin: pw.assassin
      ? "Spent"
      : `<span class="ok">${S.endless && S.endless[c] ? "Without limit" : "Ready"}</span>`,
    horse: S.endless && S.endless[c] && pw.horse.act
      ? S.board.some((p) => p && p.c === c && p.t === "n") ? '<span class="ok">Without limit</span>' : "Silenced (no knights left)"
      : !pw.horse.act
      ? "Asleep until a knight falls"
      : pw.horse.ch > 0
        ? `<span class="ok">${pw.horse.kid == null ? "Ready" : "Recharged"}</span>`
        : !pw.horse.ret
          ? (() => {
              const k = S.board.find((x) => x && x.id === pw.horse.kid);
              return k ? `Walk knight back to ${NAME(k.home)}` : "Spent (knight lost)";
            })()
          : "Spent",
    martyr: pw.martyr
      ? "Spent"
      : S.board.some((p) => p && p.c === c && p.t === "b" && p.caps > 0)
        ? `<span class="ok">Armed${ever ? ", without limit" : ""}</span>`
        : "Bishop must capture first",
    escort: pw.escort ? "Spent" : ever ? (S.board.some((p) => p && p.c === c && p.t === "r") ? `<span class="ok">${ESC_RIDES - (pw.rides | 0)}/${ESC_RIDES} rides left</span>` : "No rook left to ride with") : '<span class="ok">Ready</span>',
    cupid: ever
      ? S.board.some((p) => p && p.c === c && p.t === "q") ? free : "Silenced (no queen left)"
      : pw.cupid
      ? pw.cshield
        ? "Pawn converted · shield used"
        : 'Pawn converted · <span class="ok">shield ready</span>'
      : '<span class="ok">Ready</span>',
    joker: ever
      ? !jokerAlive(c) ? "Unmasked" : `${free} · ${pw.joker.rev ? "revealed" : "hidden"}`
      : `${pw.joker.left}/3 strikes · ${pw.joker.rev ? "revealed" : "hidden"}`,
    minstrel:
      pw.minstrel.id == null
        ? "Not chosen yet"
        : minstrelAt(c) < 0
          ? "Silenced (he has fallen)"
          : pw.minstrel.left
            ? `<span class="ok">Ready</span>`
            : "Story told",
    reficul: pw.reficul
      ? (() => {
          const s = S.board.find((p) => p && p.c === c && p.sh);
          return s ? `The ${PN[s.t].toLowerCase()} fades in ${s.sh} move${s.sh > 1 ? "s" : ""}` : "Spent";
        })()
      : ((x) => (!x ? "A piece must fall first" : S.board[x.sq] ? `The ${PN[x.t].toLowerCase()}’s square ${NAME(x.sq)} is taken` : `<span class="ok">Ready: ${PN[x.t].toLowerCase()} on ${NAME(x.sq)}</span>`))(lastLost(S, c)),
  };
}
// Ghost Escort mode: how many glides the king has left
function ghostHTML(c) {
  if (!S.modes || !S.modes.ghost || !S.ghost) return "";
  const n = S.ghost[c];
  return `<div class="dr ghostr"><span class="ghi" aria-hidden="true">♔</span><span>Ghost Escort</span><small>${n <= 0 ? "Spent" : S.rookDead && S.rookDead[c] ? `<span class="ok">${n}/3 ready</span>` : `${n}/3 · a rook must fall first`}</small></div>`;
}
function spent(c, d) {
  const p = S.pw[c];
  return d === "assassin"
    ? p.assassin
    : d === "horse"
      ? (p.horse.ch === 0 && (p.horse.ret || !S.board.some((x) => x && x.id === p.horse.kid))) ||
        !!(S.endless && S.endless[c] && p.horse.act && !S.board.some((x) => x && x.c === c && x.t === "n"))
      : d === "martyr"
        ? p.martyr
        : d === "escort"
          ? p.escort
          : d === "cupid"
            ? p.cupid
            : d === "joker"
              ? p.joker.left <= 0
              : d === "minstrel"
                ? p.minstrel.id != null && (p.minstrel.left <= 0 || minstrelAt(c) < 0)
                : d === "reficul"
                  ? p.reficul
                  : false;
}
const PV = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
function capHTML(c) {
  const L = ((S.cap || {})[c] || [])
    .slice()
    .sort((a, b) => PV[a.t] - PV[b.t] || "pnbrq".indexOf(a.t) - "pnbrq".indexOf(b.t));
  const mat = (x) => S.board.reduce((s, p) => s + (p && p.c === x ? PV[p.t] : 0), 0),
    adv = mat(c) - mat(opp(c));
  const ttl = L.length
    ? `${CN[c]} has taken ${L.length} piece${L.length > 1 ? "s" : ""}`
    : `${CN[c]} has taken nothing yet`;
  return `<span class="caps" title="${ttl}" aria-label="${ttl}${adv > 0 ? `, ahead by ${adv}` : ""}">${L.map((x) => `<i class="pc ${opp(c)}${x.h ? " " + x.h : ""}" title="${PN[x.t]}${x.h === "c" ? " (seduced by Cupid)" : x.h === "m" ? " (taken down by the Martyr)" : ""}">${G(x.t)}</i>`).join("")}${adv > 0 ? `<b>+${adv}</b>` : ""}</span>`;
}
function railHTML(c) {
  const me =
    viewer() === c ? " · you" : S.bot && S.bot.c === c ? ` · ${botName()} · ${botElo(S.bot)} Elo` : "";
  return `<div class="rail${S.dei[c].length > 3 ? " many" : ""}" aria-label="${CN[c]}'s deities"><span class="rn">${CN[c]}${me}${capHTML(c)}</span>${clkHTML(c)}${S.dei[c].length ? S.dei[c].map((d) => `<div class="fig${spent(c, d) ? " spent" : ""}${d === "horse" && !S.pw[c].horse.act ? " sleep" : ""}${d === "reficul" && c === S.turn && shadows().length ? " call" : ""}" data-c="${c}" data-k="${d}" title="${DEI[d].n}${spent(c, d) ? " (spent)" : ""}">${figSvg(d)}<span>${SHORT[d]}</span><i class="pc ${c}">${G(FIGPC[d])}</i></div>`).join("") : '<span class="note">No deities</span>'}</div>`;
}
function boardHTML() {
  const B = S.board,
    rows = [...Array(8).keys()],
    order = flip ? rows.slice().reverse() : rows;
  const tg = {};
  // what needs more than one click (or the bow) is painted over the board by js/aim.js
  if (sel != null && !aimNow())
    for (const m of cur)
      if (m.from === sel && m.type !== "shadow" && !["cupid", "joker", "jstep", "horse", "story", ...(RM ? [] : ["assassin", "escort", "ghost", "intercept"])].includes(m.type)) {
        const k = tg[m.to] || (tg[m.to] = { sp: false, cap: false });
        if (!["normal", "castle", "ep"].includes(m.type)) k.sp = true;
        if (B[m.to] || m.type === "ep") k.cap = true;
      }
  const back = Object.fromEntries(shadows().map((m) => [m.to, m.t])); // who can be called back waits on its square
  const ck = S.phase !== "draft" && inCheck() ? kingSq(B, S.turn) : -1;
  let h = "";
  for (const r of order)
    for (const f of flip ? rows.slice().reverse() : rows) {
      const i = I(r, f),
        p = B[i];
      const cls = ["sq"];
      if ((r + f) % 2) cls.push("d");
      if ((pre && (i === pre.from || i === pre.to)) || i === psel) cls.push("pre");
      if (S.lesson && S.lesson.hint && S.lesson.state === "play") {
        const e = lessonDef().sol[S.lesson.step];
        if (e && !e.opp) {
          if (i === SQ(e.f)) cls.push("hint");
          if (S.lesson.kind === "tut" && e.t && i === SQ(e.t)) cls.push("hint");
        }
      }
      if (S.last && (i === S.last.from || i === S.last.to)) cls.push("last");
      if (i === sel) cls.push("sel");
      if (i === ck) cls.push("chk");
      if (tg[i]) {
        cls.push(tg[i].sp ? "sp" : tg[i].cap ? "cap" : "dot");
        if (tg[i].sp && tg[i].cap) cls.push("cap");
      }
      let inner = "",
        lab = NAME(i);
      for (const col of ["w", "b"]) {
        const hp = S.pw[col].horse;
        if (has(S, col, "horse") && hp.ch === 0 && !hp.ret && hp.kid != null) {
          const k = B.find((x) => x && x.id === hp.kid);
          if (k && k.home === i && !p) {
            inner += `<span class="home" title="${CN[col]}'s knight recharges here">${figSvg("horse")}</span>`;
            lab += `, ${CN[col]} Horse Smith recharge square`;
          }
        }
      }
      if (p) {
        inner = `<span class="pc ${p.c}${p.sh ? " shd" : ""}${p.sl ? " slp" : ""}">${G(shape(p))}</span>`;
        lab += ` ${CN[p.c]} ${p.sh ? "shadow " : ""}${p.mi ? "Minstrel" : PN[p.t]}`;
        if (p.sl) {
          inner += `<span class="zzz" title="Asleep for ${p.sl} more move${p.sl > 1 ? "s" : ""}" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span><span class="lft">${"<i></i>".repeat(p.sl)}</span>`;
          lab += `, asleep for ${p.sl} more move${p.sl > 1 ? "s" : ""}`;
        }
        if (p.sh) {
          inner += `<span class="lft s" title="Fades after ${p.sh} more move${p.sh > 1 ? "s" : ""}">${"<i></i>".repeat(p.sh)}</span>`;
          lab += `, fades after ${p.sh} more move${p.sh > 1 ? "s" : ""}`;
        }
        if (p.t === "b" && p.caps > 0 && !p.sh && !p.sl && has(S, p.c, "martyr") && !S.pw[p.c].martyr) {
          inner += '<span class="bd m" title="Armed Martyr">M</span>';
          lab += ", armed Martyr";
        }
        if (p.conv) {
          inner += '<span class="bd c" title="Converted by Cupid">C</span>';
          lab += ", converted";
        }
        const jk = S.pw[p.c].joker;
        if (
          p.t === "p" &&
          jk.id === p.id &&
          has(S, p.c, "joker") &&
          (jk.rev || (viewer() ? p.c === viewer() : peek && S.turn === p.c && S.phase === "play"))
        ) {
          inner += '<span class="bd j" title="Jester">J</span>';
        }
      }
      if (back[i] && !(sel != null && movesOf(sel).some((m) => m.to === i))) {
        cls.push("call");
        inner += `<span class="pool" aria-hidden="true"></span><span class="pc ${S.turn} shd" title="Call the ${PN[back[i]].toLowerCase()} back as a shadow">${G(back[i])}</span>`;
        lab += `, call the ${PN[back[i]].toLowerCase()} back as a shadow`;
      }
      if (showWarn() && p) {
        const au = thr.w.concat(thr.b).find((t) => t.from === i);
        if (au) {
          inner = `<span class="aura" style="--a:${DCOL[au.d]}"></span>` + inner;
          lab += `, ${DEI[au.d].n} ready`;
        }
        const hit = thr[opp(p.c)].find((t) => t.tg.includes(i));
        if (hit) {
          inner += `<span class="thr" style="background:${DCOL[hit.d]}" title="Threatened by ${DEI[hit.d].n}">${svg(hit.d)}</span>`;
          lab += `, threatened by ${DEI[hit.d].n}`;
        }
      }
      h += `<button class="${cls.join(" ")}" data-i="${i}" aria-label="${lab}">${inner}</button>`;
    }
  const files = (flip ? "hgfedcba" : "abcdefgh").split(""),
    ranks = flip ? [1, 2, 3, 4, 5, 6, 7, 8] : [8, 7, 6, 5, 4, 3, 2, 1];
  const top = flip ? "w" : "b";
  return `${railHTML(top)}<div class="bwrap"><div class="rk">${ranks.map((x) => `<span>${x}</span>`).join("")}</div><div class="board" id="board">${h}${aimHTML()}</div><span></span><div class="fl">${files.map((x) => `<span>${x}</span>`).join("")}</div>${aimTip()}</div>${railHTML(opp(top))}`;
}
function tcHTML(can) {
  const cur = S.clock ? S.clock.tc : "off";
  return `<div class="tcs"><span class="note">Clock (minutes | seconds added per move)</span><div class="seg" role="group" aria-label="Clock">${TCS.map(([v, l]) => `<button data-tc="${v}" aria-pressed="${cur === v}" ${can ? "" : "disabled"}>${l}</button>`).join("")}</div></div>`;
}
let setupOpen = null,
  setupCtx = "",
  modeTab = "local";
try {
  const t = localStorage.getItem("dc-tab");
  if (["local", "online", "bot"].includes(t)) modeTab = t;
} catch (e) {}
function setupTabs(fresh0) {
  const onl = onlineHTML(),
    tabs = [["local", "This screen"], ...(onl ? [["online", "Online"]] : []), ["bot", "Stockfish"]];
  const t = tabs.some((x) => x[0] === modeTab) ? modeTab : "local";
  const body =
    t === "online"
      ? onl
      : t === "bot"
        ? botHTML()
        : `<div class="pl"><p class="note" style="margin:0 0 8px">Two players take turns on this device.${fresh0 ? " Pick the first deity to begin." : ""}</p>${fresh0 ? "" : '<button class="btn" id="new">New game</button>'}</div>`;
  return `<div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" data-tab="${k}" aria-selected="${k === t}">${l}</button>`).join("")}</div>${body}`;
}
function panelHTML() {
  let head,
    sub = "";
  if (S.phase === "draft") {
    head = "Draft";
    sub = `${CN[ORDER[S.step]]} to choose`;
  } else if (S.pending && viewer()) {
    const me = S.pending.queue[0] === viewer();
    const mi = pickWhat(S, S.pending.queue[0]) === "minstrel",
      who = mi ? "Minstrel" : "Jester";
    head = me ? `Choose your ${who}` : S.bot ? `${BotName()} is choosing a ${who}` : `Opponent is choosing a ${who}`;
    sub = !me ? "Waiting…" : mi ? "Tap one of your pawns. It takes his shape, and both of you see him." : "Tap one of your pawns. Your opponent never sees which.";
  } else if (S.pending) {
    const c = S.pending.queue[0],
      mi = pickWhat(S, c) === "minstrel";
    head = `${CN[c]}: choose your ${mi ? "Minstrel" : "Jester"}`;
    sub = mi ? "Tap one of your pawns. It takes his shape for all to see." : `Tap one of your pawns. ${CN[opp(c)]}, look away.`;
  } else if (S.phase === "over") {
    head = S.result;
    sub = net && net.tg
      ? ""
      : net
      ? "Start a new game to play again."
      : S.rush
        ? rushOver().sub
        : S.camp
          ? campWon()
            ? campB().fell + "."
            : campB().lost
          : "Start a new game or undo to explore.";
  } else if (S.bot && S.turn === S.bot.c) {
    head = S.drawOffer ? `${BotName()} is considering your draw offer…` : `${BotName()} is thinking…`;
    sub =
      (inCheck() ? "Check! · " : "") +
      `${botElo(S.bot)} Elo` +
      (sfFail ? " · engine unavailable, playing simple moves" : "");
  } else if (S.bot && S.drawOffer) {
    head = `${BotName()} is considering your draw offer…`;
    sub = `${botElo(S.bot)} Elo`;
  } else {
    head = net && net.tg ? tgHead() : viewer() ? (S.turn === viewer() ? "Your move" : "Opponent to move") : `${CN[S.turn]} to move`;
    sub = inCheck() ? "Check!" : "";
  }
  const pl = (c) => {
    const st = statusLine(c);
    return `<div class="pl ${S.turn === c && S.phase === "play" ? "on" : ""}"><h3><span class="sw ${c}"></span>${CN[c]}${S.bot ? (S.bot.c === c ? ` (${botName()}, ${botElo(S.bot)} Elo)` : " (you)") : net ? (net.me === c ? " (you)" : " (opponent)") : ""}</h3>
    ${S.dei[c].length ? S.dei[c].map((d) => `<div class="dr">${svg(d)}<span>${DEI[d].n}</span><small>${d === "joker" && !S.pw[c].joker.rev ? ((viewer() ? viewer() === c : S.turn === c) ? st[d] : "hidden") : st[d]}</small></div>`).join("") : '<div class="note">No deities yet</div>'}
    ${ghostHTML(c)}
    <div class="third">Third deity: ${S.camp ? "none in this battle" : S.modes && S.modes.trap ? "none in Jester's Trap" : S.third[c] === "locked" ? "unlocks when the king reaches the far rank" : S.third[c] === "avail" ? "<b>available: claim or recharge</b>" : "claimed"}</div></div>`;
  };
  const canClaim =
    S.phase === "play" &&
    !S.pending &&
    !S.drawOffer &&
    !(S.bot && S.turn === S.bot.c) &&
    S.third[S.turn] === "avail" &&
    !inCheck() &&
    claimSafe() &&
    (!net || (net.me === S.turn && canAct()));
  const jk = !viewer() && S.phase === "play" && has(S, S.turn, "joker") && !S.pw[S.turn].joker.rev;
  if (S.chaos && S.phase !== "draft") sub = "Chaos mode" + (sub ? " · " + sub : "");
  if (modeLabel(S) && S.phase !== "draft") sub = modeLabel(S) + (sub ? " · " + sub : "");
  let offer = "";
  if (S.drawOffer && S.phase === "play") {
    const o = S.drawOffer,
      mineOffer = !!viewer() && viewer() === o;
    offer = `<div class="offer" role="alert"><b>${mineOffer ? "You offered a draw. Waiting for an answer…" : `${CN[o]} offers a draw.`}</b>${mineOffer ? "" : `<div class="btns"><button class="btn" id="dyes">Accept draw</button><button class="btn" id="dno">Decline</button></div>`}</div>`;
  }
  let warn = "";
  if (showWarn() && S.phase === "play" && !S.pending) {
    const me = viewer() || S.turn,
      them = opp(me),
      li = (t, n) => `<li><button class="wl" type="button" data-w="${n}" aria-pressed="${!!warned && warned.from === t.from && warned.d === t.d && "" + warned.tg === "" + t.tg}" title="Show it on the board"><span style="color:${DCOL[t.d]}">${svg(t.d)}</span><span>${t.txt}</span></button></li>`;
    const a = thr[them].filter((t) => !t.quiet),
      b = thr[me].filter((t) => !t.quiet);
    if (a.length)
      warn = `<div class="warn"${a.length ? "" : ' style="border-left-color:var(--lap)"'}>${a.length ? `<h3>Watch out, ${CN[me]}</h3><ul>${a.slice(0, 3).map(li).join("")}</ul>${a.length > 3 ? `<div class="note">and ${a.length - 3} more, marked on the board</div>` : ""}` : ""}</div>`;
  }
  const live = S.phase === "play" && !S.pending && (!net || canAct()) && !botBusy;
  const ico = (id, lab, on, path) =>
    `<button class="ib" id="${id}" title="${lab}" aria-label="${lab}" aria-pressed="${on}"><svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg></button>`;
  const tools = `<div class="tools">${ico("flip", "Flip board", flip, '<path d="M7 4v14M7 4 3.5 7.5M7 4l3.5 3.5M17 20V6m0 14-3.5-3.5M17 20l3.5-3.5"/>')}
    ${ico("snd", muted ? "Sound: off" : "Sound: on", !muted, muted ? '<path d="M4 9h4l5-4v14l-5-4H4zM17 9l5 6m0-6-5 6"/>' : '<path d="M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>')}
    ${ico("wrn", warnOn ? "Warnings: on" : "Warnings: off", warnOn, warnOn ? '<path d="M12 3 2 20h20zM12 10v4m0 3v.5"/>' : '<path d="M12 3 2 20h20zM12 10v4m0 3v.5M3 3l18 18"/>')}</div>`;
  const acts = [
    canClaim ? '<button class="btn pri" id="claim">Third deity</button>' : "",
    jk ? '<button class="btn" id="peek">Hold to see my Jester</button>' : "",
    S.phase === "over" && S.log.some((l) => l.fen)
      ? '<button class="btn pri" id="review">Game review</button>'
      : "",
    S.phase === "over" && !net
      ? `<button class="btn" id="again">${S.rush ? rushOver().btn : S.camp ? (campWon() ? "Continue the story" : `Face ${campB().her ? "her" : "him"} again`) : S.bot ? "Rematch" : "Play again"}</button>${campCanEase() ? `<button class="btn" id="ease">Try again with a weaker boss (${campElo(S.camp) - 100} Elo)</button>` : ""}`
      : "",
    net || S.phase === "draft"
      ? ""
      : (S.camp && S.phase === "play" && skipOn() ? '<button class="btn" id="skipb">Win this battle</button>' : "") + (S.rush ? "" : `<button class="btn" id="undo" ${S.hist.length ? "" : "disabled"}>Undo</button>`),
    live
      ? `${S.camp ? "" : `<button class="btn" id="draw" ${S.drawOffer || S.turn !== actor() ? "disabled" : ""}>Offer draw</button>`}<button class="btn dng" id="resign">Resign</button>`
      : "",
    net && net.tg ? tgActs() : net ? '<button class="btn" id="new">New game</button>' : "",
  ].join("");
  const fresh0 = S.phase === "draft" && S.step === 0 && !S.log.length;
  const ctx = fresh0 ? "f" : S.phase === "over" ? "o" : "g";
  if (ctx !== setupCtx) {
    setupCtx = ctx;
    setupOpen = null;
  }
  const open = setupOpen == null ? fresh0 || S.phase === "over" : setupOpen;
  const setup = "";
  const _old = net
    ? ""
    : `<details class="setup"${open ? " open" : ""}><summary><b>${S.bot ? `Playing Stockfish · ${botElo(S.bot)} Elo` : "New game"}</b><span class="note">${S.bot ? "change settings" : "one screen, online or vs Stockfish"}</span></summary>
    <div class="setin">${S.bot ? botHTML() : setupTabs(fresh0)}</div></details>`;
  const pcol = (c) => {
    const st = statusLine(c);
    return `<div class="pcol${S.turn === c && S.phase === "play" ? " cur" : ""}"><h3><span class="sw ${c}"></span>${CN[c]}${S.bot ? (S.bot.c === c ? ` · ${BotName().replace(/^The /, "")} ${botElo(S.bot)} Elo` : " · you") : net ? (net.me === c ? " · you" : "") : ""}</h3>
    ${S.dei[c].length ? S.dei[c].map((d) => `<div class="dr">${svg(d)}<span>${SHORT[d]}</span><small>${d === "joker" && !S.pw[c].joker.rev ? ((viewer() ? viewer() === c : S.turn === c) ? st[d] : "hidden") : st[d]}</small></div>`).join("") : '<div class="note">No deities yet</div>'}
    ${ghostHTML(c)}
    ${S.third[c] === "avail" ? '<div class="third"><b>3rd deity available</b></div>' : ""}</div>`;
  };
  if (S.lesson)
    return `<div class="status" role="status"><div class="st"><b>${S.lesson.state === "done" ? (S.lesson.kind === "tut" ? "Lesson complete" : "Puzzle solved") : head}</b><span>${S.lesson.state === "done" ? "" : sub}</span></div>${tools}</div>${lessonHTML(pcol)}`;
  return `<div class="status" role="status"><div class="st"><b>${head}</b>${sub ? `<span>${sub}</span>` : ""}${ratedHTML()}${net && net.tg ? tgLineHTML() : ""}</div>${tools}</div>${fresh0 ? setup : ""}${offer}
  ${acts ? `<div class="btns acts">${acts}</div>` : ""}${warn}
  ${S.phase === "draft" ? "" : `<div class="pl dei2">${pcol("w")}${pcol("b")}</div>`}
  ${S.phase === "draft" && !S.log.length ? "" : `<div class="log"><h3 style="margin-bottom:6px">Moves</h3>${S.log.length ? `<ol>${S.log.map((l) => `<li><span class="note">${l.n}${l.c === "w" ? "." : "…"}</span> ${l.text}${l.fx ? ` <span class="fx">${l.fx}</span>` : ""}</li>`).join("")}</ol>` : '<div class="note">No moves yet</div>'}</div>`}
  ${fresh0 ? "" : setup}`;
}
const on0 = (id, fn) => {
  const e = document.getElementById(id);
  if (e) e.onclick = fn;
};
let panelH = null; // what the panel shows now
function render() {
  if (typeof achCheck === "function") {
    clearTimeout(render.ach);
    render.ach = setTimeout(achCheck, 900);
  }
  const inGame = scr === "game";
  document.body.dataset.screen = scr;
  document.body.classList.toggle("is-online", !!net);
  if ($("#home")) $("#home").hidden = inGame;
  if ($("#gm")) $("#gm").hidden = !inGame;
  {
    const nb = $("#netbar");
    if (nb) {
      nb.innerHTML = net ? netChipHTML() : "";
      wireNetBar();
    }
    const np = $("#netpop");
    if (np) np.hidden = true;
  }
  {
    const pc = $("#pchip");
    if (pc) pc.innerHTML = hdrChip();
  }
  frHook();
  // pages without a board draw their own parts (js/pages/)
  if (!inGame) {
    if (typeof pageRender === "function") pageRender();
    return;
  }
  {
    const o = $("#onl");
    if (o && o.innerHTML) o.innerHTML = "";
  } // online.html: the lobby is replaced by the board
  clkSync();
  try {
    saveGame();
  } catch (e) {}
  saveSoon();
  try {
    ratedHook();
  } catch (e) {}
  try {
    udRecord();
  } catch (e) {}
  try {
    campHook();
  } catch (e) {}
  try {
    musSync();
  } catch (e) {}
  try {
    if (
      S.bot &&
      S.phase === "over" &&
      !S.lesson &&
      !S.undone &&
      botElo(S.bot) >= 3500 &&
      outcome(S) === opp(S.bot.c) &&
      !ascOK()
    )
      ascUnlock("bot");
  } catch (e) {}
  {
    const L = $("#left"),
      h = S.phase === "draft" ? draftHTML() : boardHTML();
    if (S.phase !== "draft" || h !== leftH || !L.querySelector(".draft2")) L.innerHTML = h;
    leftH = S.phase === "draft" ? h : null;
  }
  {
    const g = $(".game");
    if (g) g.classList.toggle("drafting", S.phase === "draft");
  }
  {
    // choosing a piece changes nothing beside the board, so the buttons and the list of moves are not built again
    const P = $("#panel"),
      h = panelHTML();
    if (S.lesson || h !== panelH || !P.firstChild) P.innerHTML = h;
    panelH = S.lesson ? null : h;
  }
  if (typeof aimSync === "function") aimSync();
  const lg = $(".log");
  if (lg) lg.scrollTop = lg.scrollHeight;
  const b = $("#board");
  if (b)
    b.onclick = (e) => {
      const t = e.target.closest(".sq");
      const w = t && !warned && e.target.closest(".thr") && warnAt(+t.dataset.i);
      if (w) warnShow(w);
      else if (t) clickSq(+t.dataset.i, e.detail === 0);
    };
  wireDraft();
  wireLesson();
  on0("again", again);
  on0("ease", campEasier);
  on0("skipb", campSkip);
  const u = $("#undo");
  if (u) u.onclick = undo;
  wireOnline();
  tgWire();
  on0("flip", () => {
    flip = !flip;
    render();
  });
  if ($("#new"))
    $("#new").onclick = () =>
      modal(
        net
          ? "Start a new game for both players? The current game is lost."
          : "Start a new game? The current game is lost.",
        [
          [
            "Yes, new game",
            () => {
              botStop();
              S = fresh();
              flip = net ? net.me === "b" : false;
              settle();
              commit();
            },
          ],
        ],
      );
  const c = $("#claim");
  if (c) c.onclick = claim;
  const on = (id, fn) => {
    const e = document.getElementById(id);
    if (e) e.onclick = fn;
  };
  on("chaos", chaos);
  on("review", () => openReview());
  on("resign", resign);
  on("draw", offerDraw);
  on("dyes", () => answerDraw(true));
  on("dno", () => answerDraw(false));
  on("wrn", () => {
    warnOn = !warnOn;
    try {
      localStorage.setItem("dc-warn", warnOn ? "1" : "0");
    } catch (e) {}
    render();
  });
  const snd = () => {
    muted = !muted;
    try {
      localStorage.setItem("dc-muted", muted ? "1" : "0");
    } catch (e) {}
    if (!muted) {
      actx();
      sfx("chime");
    }
    if (typeof musSync === "function") musSync();
    render();
  };
  on("snd", snd);
  on("dsnd", snd);
  if (S.fx && S.fx.n !== lastFx) {
    lastFx = S.fx.n;
    const f = S.fx;
    if (f.k === "end") BG.burst();
    requestAnimationFrame(() => playFx(f));
    if (S.camp && typeof bossReact === "function") setTimeout(() => bossReact(f), 250);
    if (S.bot && !S.lesson) setTimeout(() => udTalk(f), f.k === "start" && f.d ? 5000 : f.k === "start" || f.k === "chaos" ? 2600 : f.k === "draft" ? 2500 : 650);
  }
  {
    const d = $("details.setup");
    if (d)
      d.ontoggle = () => {
        setupOpen = d.open;
      };
  }
  document.querySelectorAll("[data-tab]").forEach(
    (b) =>
      (b.onclick = () => {
        modeTab = b.dataset.tab;
        try {
          localStorage.setItem("dc-tab", modeTab);
        } catch (e) {}
        render();
      }),
  );
  wireBot();
  maybeBot();
  tryPremove();
  {
    const bd = $("#board");
    if (bd)
      bd.oncontextmenu = (e) => {
        if (pre || psel != null) {
          e.preventDefault();
          cancelPre();
        }
      };
  }
  const pk = $("#peek");
  if (pk) {
    const on = (v) => () => {
      peek = v;
      $("#left").innerHTML = boardHTML();
      $("#board").onclick = (e) => {
        const t = e.target.closest(".sq");
        if (t) clickSq(+t.dataset.i);
      };
    };
    pk.onpointerdown = on(true);
    pk.onpointerup = pk.onpointerleave = pk.onpointercancel = on(false);
    pk.onkeydown = (e) => {
      if (e.key === " " || e.key === "Enter") on(true)();
    };
    pk.onkeyup = on(false);
  }
}
if ($("#rg"))
  $("#rg").innerHTML = KEYS.map(
    (d) =>
      `<div><h3 style="display:flex;gap:8px;align-items:center"><span style="width:26px;color:var(--lap)">${svg(d)}</span>${DEI[d].n}</h3><p>${DEI[d].t}</p>${deityLock[d] ? `<p class="note">${deityLock[d]}.</p>` : ""}</div>`,
  ).join("");

// Story themes that are open from the start; "The Pact" (js/themes.js) joins them in the picker
const SKINS = [
  {
    k: "porphyry",
    n: "The Throne Room",
    t: "The great hall of Hadevlnyia, open to the kingdom, with the treaty still waiting on its table.",
    band: "#5c1622",
    on: "#f8ece4",
    lt: "#efe5d7",
    dk: "#9b6450",
    pw: "#fffaf2",
    pwo: "#2a1512",
    pb: "#1d0f0d",
    pbo: "#f3e2d2",
    trim: "#e0a81c",
    f: "Cinzel",
  },
  {
    k: "olympus",
    n: "Mount Olympus",
    t: "The temple of candles above the clouds. One of the candles burns upside down.",
    band: "#efe3c7",
    on: "#3a2c08",
    lt: "#fbf8f1",
    dk: "#dcc79a",
    pw: "#fffdf7",
    pwo: "#8c6d1f",
    pb: "#22314f",
    pbo: "#f3e6c4",
    trim: "#c9a227",
    f: "Cinzel Decorative",
  },
  {
    k: "hades",
    n: "Banished Underworld",
    t: "Hadevlnyia hangs upside down above black water, and Reficul's throne stands empty.",
    band: "#2a0d0d",
    on: "#ffe0cc",
    lt: "#5e5558",
    dk: "#2a2223",
    pw: "#f6efe9",
    pwo: "#2a0d0d",
    pb: "#0f0909",
    pbo: "#ff7a3d",
    trim: "#ff6a2b",
    f: "Cinzel",
  },
  {
    k: "celestial",
    n: "The Night of Hope",
    t: "The first clear night after the war: Valerie and the black horse look down on every lit window.",
    band: "#121b4d",
    on: "#ffffff",
    lt: "#dfe5fb",
    dk: "#5865b5",
    pw: "#ffffff",
    pwo: "#1b2a6b",
    pb: "#0f1535",
    pbo: "#c8d0f0",
    trim: "#c8d0e8",
    f: "Cinzel Decorative",
  },
  {
    k: "jade",
    n: "The Path of Wars",
    t: "The road to burning Placadonis, with red lanterns and blossoms where the armies meet.",
    band: "#7d1515",
    on: "#f6d58a",
    lt: "#e6eedf",
    dk: "#3f7d63",
    pw: "#fffaf0",
    pwo: "#4a3a12",
    pb: "#10241b",
    pbo: "#e9d9a8",
    trim: "#c9a227",
    f: "Marcellus SC",
  },
  {
    k: "forest",
    n: "The Forest of Love",
    t: "A magical forest at night, where fireflies, glowing blossoms and lost hearts light the way.",
    band: "linear-gradient(160deg,#0a2a2c,#1d5a4a 55%,#b8477f)",
    on: "#f3ffe9",
    lt: "#dcebcf",
    dk: "#3f7a62",
    pw: "#fffaf4",
    pwo: "#17382c",
    pb: "#0a1f1c",
    pbo: "#ff9cc6",
    trim: "#f08bb8",
    f: "Marcellus SC",
  },
];
