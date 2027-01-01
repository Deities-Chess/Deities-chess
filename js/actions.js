// Deities Chess · Playing moves and the clock
/* ---------- actions ---------- */
/* ---------- clock ---------- */
let clkKey = "",
  clkT0 = 0;
const clkRun = () =>
  !!(S && S.clock && S.phase === "play" && !S.pending && !S.drawOffer && scr === "game" && !S.lesson);
function clkSync() {
  const k = `${S.moveNo}|${S.turn}|${S.phase}|${!!S.pending}|${!!S.drawOffer}|${S.clock ? S.clock[S.turn] : ""}`;
  if (k !== clkKey) {
    clkKey = k;
    clkT0 = performance.now();
  }
}
const clkLeft = (c) =>
  S.clock ? S.clock[c] - (clkRun() && S.turn === c ? performance.now() - clkT0 : 0) : 0;
// bank the time the side to move has used (call before anything that stops or passes its clock)
function clkSpend(inc) {
  if (!clkRun()) return;
  const c = S.turn;
  S.clock[c] = Math.max(0, Math.round(clkLeft(c))) + (inc ? S.clock.inc : 0);
}
const loneMat = (c) => {
  const ps = S.board.filter((p) => p && p.c === c && p.t !== "k");
  return !ps.length || (ps.length === 1 && "nb".includes(ps[0].t));
};
function clkFlag() {
  if (!clkRun()) return false;
  const c = S.turn;
  if (clkLeft(c) > 0) return false;
  snap();
  S.clock[c] = 0;
  S.phase = "over";
  S.drawOffer = null;
  S.result = loneMat(opp(c))
    ? `${CN[c]} ran out of time, but ${CN[opp(c)]} cannot mate. The game is drawn.`
    : `${CN[c]} ran out of time. ${CN[opp(c)]} wins.`;
  addLog("runs out of time", "", S.moveNo, c);
  S.fx = { n: rid(), k: "end" };
  settle();
  commit();
  return true;
}
const fmtClk = (ms) => {
  ms = Math.max(0, ms);
  if (ms < 10000) return (Math.floor(ms / 100) / 10).toFixed(1);
  const t = Math.ceil(ms / 1000);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};
function clkHTML(c) {
  if (!S.clock) return "";
  const l = clkLeft(c),
    on = clkRun() && S.turn === c;
  return `<span class="clk${on ? " run" : ""}${l < 20000 ? " low" : ""}${l <= 0 ? " out" : ""}" data-c="${c}" role="timer" aria-label="${CN[c]}'s clock">${fmtClk(l)}</span>`;
}
setInterval(() => {
  if (!S || !S.clock) return;
  document.querySelectorAll(".clk").forEach((e) => {
    const c = e.dataset.c,
      l = clkLeft(c),
      t = fmtClk(l);
    if (e.textContent !== t) e.textContent = t; // writing the same time again would still redraw it
    e.classList.toggle("low", l < 20000);
    e.classList.toggle("out", l <= 0);
  });
  if (clkRun() && clkLeft(S.turn) <= 0) {
    // online: the player whose clock it is calls it at once; the other side waits 2 s for a move that may be in transit
    if (net && !canAct()) return;
    if (net && net.me !== S.turn && clkLeft(S.turn) > -2000) return;
    clkFlag();
  }
}, 100);
// switch a game mode on or off before the first deity is picked (the host decides online)
function setMode(k) {
  if (!MODES.some((x) => x[0] === k)) return;
  if (k === "trap") return trapGo();
  if (!(
    S.phase === "draft" &&
    S.step === 0 &&
    canAct() &&
    (!net || net.me === "w") &&
    !(S.bot && S.bot.c === "w")
  ))
    return;
  if (S.bot && S.bot.who === "jester" && k === "trap") return; // the Jester always plays his own trap
  if (!S.modes) S.modes = { trap: false, ghost: false };
  S.modes[k] = !S.modes[k];
  if (!S.bot) {
    modePref = { ...S.modes };
    try {
      localStorage.setItem("dc-modes", JSON.stringify(modePref));
    } catch (e) {}
  }
  sfx("card");
  commit();
}
function setTC(k) {
  if (!TCS.some((t) => t[0] === k)) return;
  clkPref = k;
  try {
    localStorage.setItem("dc-clock", k);
  } catch (e) {}
  if (
    S.phase === "draft" &&
    S.step === 0 &&
    canAct() &&
    (!net || net.me === "w") &&
    !(S.bot && S.bot.c === "w")
  ) {
    S.clock = mkClock(k);
    commit();
  } else render();
}
function play(m, promo) {
  if (S.lesson && lessonGate(m, promo)) return;
  if (net && clkFlag()) return;
  if (!net && clkRun() && clkLeft(S.turn) <= 0) {
    clkFlag();
    return;
  }
  const fb = fenOf(S, S.turn),
    st = pk(S);
  clkSpend(true);
  snap();
  const d = describe(m, S.board);
  const mover = S.turn,
    no = S.moveNo,
    wasHidden = !S.pw[mover].joker.rev,
    wasMi = !!S.board[m.from].mi;
  S.drawOffer = null;
  const { S: T, info } = apply(S, m, promo);
  S = T;
  S.last = { from: m.from, to: m.to };
  let fx = d.fx || "";
  if (m.promo) d.text += (m.type === "intercept" ? " and promotes to " : "=") + G(promo || "q");
  if (info.recharged) fx = (fx ? fx + " · " : "") + "Horse Smith recharged";
  if (info.martyr) fx = (fx ? fx + " · " : "") + `Martyr takes the ${PN[info.martyr.t].toLowerCase()} down`;
  const prevL = S.log[S.log.length - 1],
    vsac = !!(info.hsAct && prevL && prevL.c === info.hsAct.c && prevL.mv && prevL.mv.t === info.hsAct.from);
  if (info.hsAct)
    fx =
      (fx ? fx + " · " : "") +
      (vsac ? "Valerie's Sacrifice: " : "") +
      `${CN[info.hsAct.c]}'s Horse Smith awakens`;
  if (info.armed) fx = (fx ? fx + " · " : "") + "Martyr armed";
  if (info.jtrap) fx = (fx ? fx + " · " : "") + "Jester's Trap: the Jester slips away";
  if (info.woke) fx = (fx ? fx + " · " : "") + info.woke.map((i) => `the ${PN[S.board[i].t].toLowerCase()} on ${NAME(i)} wakes`).join(" · ");
  if (info.faded) fx = (fx ? fx + " · " : "") + "the shadow fades";
  if (info.disarmed) fx = (fx ? fx + " · " : "") + "Martyr disarmed";
  addLog(d.text, fx, no, mover);
  {
    const L = S.log[S.log.length - 1];
    L.fen = fb;
    L.st = st;
    L.mv = { f: m.from, t: m.to, k: m.type, p: m.promo ? promo || "q" : "" };
    if (wasMi) L.mi = 1;
  }
  settle();
  const last = S.log[S.log.length - 1];
  if (S.phase === "over") last.text += inCheck() ? "#" : "";
  else if (inCheck()) last.text += "+";
  if (S.lesson) lessonAfter();
  if (S.third[mover] === "avail" && !S.log.some((l) => l.unlock === mover)) {
    last.fx = (last.fx ? last.fx + " · " : "") + "third deity unlocked";
    last.unlock = mover;
  }
  S.fx = {
    n: rid(),
    k: m.type,
    c: mover,
    from: m.from,
    to: m.to,
    extra: m.extra,
    through: m.through,
    rook: m.rook,
    captured: info.victims.length > 0,
    recharged: !!info.recharged,
    t: m.t,
    woke: both(info.woke, slept && slept.woke),
    faded: both(info.faded, slept && slept.faded),
    slept: !!slept,
    victims: info.victims.map((v) => ({ sq: v.sq, t: v.t, c: v.c, mi: v.mi, sh: v.sh })),
    martyr: info.martyr ? { sq: m.to, t: info.martyr.t, c: info.martyr.c, mi: info.martyr.mi, sh: info.martyr.sh, vc: opp(mover) } : null,
    hsact: info.hsAct || null,
    vsac,
    jtrap: info.jtrap ? { c: info.jtrap.c, from: info.jtrap.from } : null,
    rf: m.rf,
    rt: m.rt,
    reveal: (m.type === "joker" || m.type === "jstep") && wasHidden,
    armed: info.armed || null,
    disarmed: info.disarmed || null,
    check: S.phase === "play" && inCheck(),
    over: S.phase === "over",
  };
  commit();
}
function pick(m) {
  if (m.length === 1 && !m[0].promo) return play(m[0]);
  if (m.length === 1 && m[0].promo)
    return modal(
      "Promote to",
      ["q", "r", "b", "n"].map((t) => [`${G(t)} ${PN[t]}`, () => play(m[0], t)]),
    );
  modal(
    "Choose how to play this",
    m.map((x) => [choiceLabel(x), () => (x.promo ? pick([x]) : play(x))]),
  );
}
// premove: while the opponent (computer or online) is thinking, you may queue one move; it is played the moment your turn comes, if it is legal then
let pre = null,
  psel = null;
const canPre = () =>
  !!viewer() && !(net && net.tg) && S.phase === "play" && !S.pending && S.turn !== viewer() && canAct() && !S.lesson;
function preClick(i) {
  const v = viewer(),
    p = S.board[i],
    own = !!p && p.c === v;
  if (psel != null && i !== psel && !own) {
    const q = S.board[psel];
    if (q && q.c === v) {
      pre = { from: psel, to: i, id: q.id, gid: S.gid, ply: S.log.length };
      psel = null;
      sfx("move");
      render();
      return;
    }
  }
  pre = null;
  psel = own && psel !== i ? i : null;
  render();
}
function cancelPre() {
  if (pre || psel != null) {
    pre = null;
    psel = null;
    render();
  }
}
// a queued premove is checked again from scratch when it fires, outside render, and can never break the game: any problem simply drops it
let preT = null;
function tryPremove() {
  if (pre && (pre.gid !== S.gid || S.log.length < pre.ply || S.phase === "over" || S.lesson)) {
    pre = null;
    psel = null;
  }
  if (
    !pre ||
    preT ||
    !viewer() ||
    S.turn !== viewer() ||
    S.phase !== "play" ||
    S.pending ||
    S.drawOffer ||
    !canAct()
  )
    return;
  preT = setTimeout(() => {
    preT = null;
    const P = pre;
    pre = null;
    psel = null;
    try {
      const v = viewer();
      if (
        !P ||
        !v ||
        S.turn !== v ||
        S.phase !== "play" ||
        S.pending ||
        S.drawOffer ||
        !canAct() ||
        P.gid !== S.gid ||
        S.log.length <= P.ply
      )
        return render();
      const q = S.board[P.from];
      if (!q || q.id !== P.id || q.c !== v) return render();
      const ms = legal(S, v).filter((m) => m.from === P.from && m.to === P.to && m.type !== "shadow");
      if (!ms.length) return render();
      const m = ms.find((x) => ORDINARY.includes(x.type)) || ms[0];
      const bak = S;
      try {
        play(m, "q");
      } catch (e) {
        S = bak;
        settle();
        render();
      }
    } catch (e) {
      try {
        render();
      } catch (_) {}
    }
  }, 90);
}
// byKey: pressed with the keyboard, which gets a list of choices where the pointer aims on the board (js/aim.js)
function clickSq(i, byKey) {
  if (warned) return warnShow(null);
  if (!canAct() || (S.drawOffer && S.phase === "play")) return;
  if (S.pending) {
    const q = S.pending.queue,
      v = viewer(),
      c = v ? (q[0] === v ? v : null) : q[0];
    pickJoker(c, i);
    return;
  }
  if (canPre()) return preClick(i);
  if (S.lesson && S.lesson.state !== "play") return;
  if (S.phase !== "play" || (viewer() && S.turn !== viewer())) return;
  if (sel != null && !byKey && aimClick(i)) return;
  if (sel != null) {
    const ms = movesOf(sel).filter((m) => m.to === i);
    if (ms.length) {
      sel = null;
      return pick(ms);
    }
  }
  const back = shadows().find((m) => m.to === i); // a shadow that waits on its square
  if (back) {
    aimed(back);
    sel = aim = null;
    return play(back);
  }
  const p = S.board[i];
  sel = p && p.c === S.turn && sel !== i ? i : null;
  aim = null;
  if (p && p.c !== S.turn) warned = warnFrom(i) || null;
  if (warned) sfx(WARNSFX[warned.d]);
  render();
}
/* ---------- drag & drop: lift a piece, see its destinations, release to play ---------- */
let drag = null,
  suppressDragClick = false;
const dragEligible = (i) => {
  if (scr !== "game" || !S || S.phase !== "play" || S.pending || S.drawOffer || !canAct()) return false;
  if (S.lesson && S.lesson.state !== "play") return false;
  const p = S.board[i];
  if (!p) return false;
  return canPre() ? p.c === viewer() : p.c === S.turn && S.turn === actor();
};
const dragTargetOK = (i) => {
  if (!drag || i < 0 || i === drag.from) return false;
  if (drag.pre) return !!(canPre() && viewer() && (!S.board[i] || S.board[i].c !== viewer()));
  const a = aimAct(drag.from, i);
  return !!(a && (a.play || a.aim));
};
function dragSetHover(sq) {
  if (!drag) return;
  const ok = sq && dragTargetOK(+sq.dataset.i);
  if (drag.hoverEl === sq) return;
  if (drag.hoverEl) drag.hoverEl.classList.remove("dragover");
  drag.hoverEl = ok ? sq : null;
  drag.hover = ok ? +sq.dataset.i : -1;
  if (ok) sq.classList.add("dragover");
}
function dragEnd(removeGhost, restoreSource) {
  if (!drag) return;
  const d = drag;
  drag = null;
  window.removeEventListener("pointermove", dragMove, true);
  window.removeEventListener("pointerup", dragUp, true);
  window.removeEventListener("pointercancel", dragCancel, true);
  document.body.classList.remove("dragging");
  bowEnd();
  if (d.hoverEl) d.hoverEl.classList.remove("dragover");
  if (d.ghost && removeGhost !== false) d.ghost.remove();
  if (restoreSource !== false) {
    const s = document.querySelector(`#board .sq[data-i="${d.from}"]`);
    if (s) s.classList.remove("drag-from");
  }
}
function dragSnap(d) {
  const g = d.ghost;
  if (!g) {
    const s = document.querySelector(`#board .sq[data-i="${d.from}"]`);
    if (s) s.classList.remove("drag-from");
    return;
  }
  g.classList.add("snap");
  g.style.transform = "translate3d(0,0,0) scale(1)";
  setTimeout(() => {
    g.remove();
    if (!drag || drag.from !== d.from) {
      const s = document.querySelector(`#board .sq[data-i="${d.from}"]`);
      if (s) s.classList.remove("drag-from");
    }
  }, 160);
}
function dragStart(e) {
  if (!e.isPrimary || e.button !== 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  const t = e.target && e.target.closest && e.target.closest("#board .sq");
  if (!t) return;
  const i = +t.dataset.i;
  // with the Minstrel's aim on a piece, a click on himself is an answer and lifts nothing
  if (warned || e.target.closest(".thr") || !dragEligible(i) || (aimNow() && aim.k === "story" && i === sel)) return;
  if (drag) dragEnd(true, true);
  const oldBoard = t.closest("#board");
  const preMode = canPre();
  const was = preMode ? psel === i : sel === i;
  if (!was) clickSq(i);
  else if (aim) {
    aim = null;
    render();
  }
  if ((preMode ? psel : sel) !== i) return;
  if (oldBoard && oldBoard !== document.getElementById("board")) oldBoard.onclick = null;
  const sq = document.querySelector(`#board .sq[data-i="${i}"]`),
    pc = sq && sq.querySelector(".pc");
  if (!pc) return;
  e.preventDefault();
  const b = document.getElementById("board");
  if (b && b.setPointerCapture)
    try {
      b.setPointerCapture(e.pointerId);
    } catch (_) {}
  drag = {
    id: e.pointerId,
    from: i,
    was,
    pre: preMode,
    sx: e.clientX,
    sy: e.clientY,
    moved: false,
    ghost: null,
    hover: -1,
    hoverEl: null,
    rect: sq.getBoundingClientRect(),
    pc,
  };
  suppressDragClick = true;
  window.addEventListener("pointermove", dragMove, true);
  window.addEventListener("pointerup", dragUp, true);
  window.addEventListener("pointercancel", dragCancel, true);
}
function dragMove(e) {
  if (!drag || e.pointerId !== drag.id) return;
  let dx = e.clientX - drag.sx,
    dy = e.clientY - drag.sy;
  if (!drag.moved) {
    if (dx * dx + dy * dy < 9) return;
    drag.moved = true;
    const src = drag.pc,
      cs = getComputedStyle(src),
      g = document.createElement("span");
    g.className = src.className + " dragpc";
    g.innerHTML = src.innerHTML;
    g.style.left = drag.rect.left + "px";
    g.style.top = drag.rect.top + "px";
    g.style.width = drag.rect.width + "px";
    g.style.height = drag.rect.height + "px";
    g.style.fontSize = cs.fontSize;
    document.body.appendChild(g);
    drag.ghost = g;
    const sq = document.querySelector(`#board .sq[data-i="${drag.from}"]`);
    if (sq) sq.classList.add("drag-from");
    document.body.classList.add("dragging");
  }
  if (e.cancelable) e.preventDefault();
  drag.ghost.style.transform = `translate3d(${dx}px,${dy}px,0) scale(1.16)`;
  const el = document.elementFromPoint(e.clientX, e.clientY),
    sq = el && el.closest ? el.closest("#board .sq") : null;
  dragSetHover(bowDrag(e, sq ? +sq.dataset.i : -1) ? null : sq);
}
// a piece that was carried by hand is set down where it was let go: its move does not start again from the old square
function dropAt(to, e, d) {
  if (typeof FXS === "undefined") return;
  const sq = document.querySelector(`#board .sq[data-i="${to}"]`).getBoundingClientRect(),
    c = FXS.xy(to);
  FXS.dropped = {
    to,
    at: performance.now(),
    v: {
      x: c.x + (d.rect.left + d.rect.width / 2 + e.clientX - d.sx - sq.left - sq.width / 2) / sq.width,
      y: c.y + (d.rect.top + d.rect.height / 2 + e.clientY - d.sy - sq.top - sq.height / 2) / sq.height,
    },
  };
}
function dragUp(e) {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.moved) dragMove(e);
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag;
  if (!d.moved) {
    const off = d.was && sel === d.from;
    dragEnd(true, true);
    if (off) {
      const b = document.getElementById("board");
      clickSq(d.from);
      if (b && b !== document.getElementById("board")) b.onclick = null;
    }
    setTimeout(() => {
      suppressDragClick = false;
    }, 0);
    return;
  }
  dragMove(e); // what counts is where it is let go
  if (d.bow != null) {
    setTimeout(() => {
      suppressDragClick = false;
    }, 0);
    dragEnd(true, true);
    return bowShoot(d);
  }
  const el = document.elementFromPoint(e.clientX, e.clientY),
    sq = el && el.closest ? el.closest("#board .sq") : null,
    h = sq ? +sq.dataset.i : -1,
    ok = !!sq && dragTargetOK(h);
  setTimeout(() => {
    suppressDragClick = false;
  }, 0);
  if (ok) {
    const b = document.getElementById("board");
    if (aimAct(d.from, h).play) dropAt(h, e, d);
    dragEnd(true, true);
    clickSq(h);
    if (b && b !== document.getElementById("board")) b.onclick = null;
  } else {
    dragEnd(false, false);
    dragSnap(d);
  }
}
function dragCancel(e) {
  if (!drag || (e && e.pointerId !== undefined && e.pointerId !== drag.id)) return;
  dragEnd(true, true);
  suppressDragClick = false;
}
document.addEventListener("pointerdown", dragStart, { capture: true, passive: false });
document.addEventListener(
  "click",
  (e) => {
    if (!suppressDragClick) return;
    const t = e.target && e.target.closest && e.target.closest("#board");
    if (t) {
      e.preventDefault();
      e.stopPropagation();
      suppressDragClick = false;
    }
  },
  true,
);
window.addEventListener("blur", () => {
  if (drag) dragCancel();
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && drag) dragCancel();
});
function viewer() {
  return net ? net.me : S.bot ? opp(S.bot.c) : S.lesson ? S.lesson.side : null;
}
function pickJoker(c, i) {
  const q = S.pending && S.pending.queue,
    d = c && pickWhat(S, c);
  if (!q || !c || q[0] !== c || !canPick(S, c, d, S.board[i])) return false;
  snap();
  const p = S.board[i];
  S.pw[c][d].id = p.id;
  if (d === "minstrel") p.mi = true; // everyone sees him
  q.shift();
  S.fx = { n: rid(), k: d === "minstrel" ? "mpick" : "jpick", c, to: d === "minstrel" ? i : undefined };
  if (!q.length) {
    const cl = S.pending.claim;
    S.pending = null;
    if (cl) endTurn();
    else {
      S.phase = "play";
      settle();
    }
  }
  commit();
  return true;
}
function actor() {
  return viewer() || S.turn;
}
const botTurn = () =>
  !!(
    S.bot &&
    ((S.phase === "draft" && ORDER[S.step] === S.bot.c) ||
      (S.pending && S.pending.queue[0] === S.bot.c) ||
      (S.phase === "play" && !S.pending && S.turn === S.bot.c))
  );
function resign() {
  const c = actor();
  if (S.phase !== "play" || S.pending || !canAct()) return;
  modal(`${CN[c]}: resign this game?`, [
    [
      "Yes, resign",
      () => {
        if (S.phase !== "play") return;
        clkSpend(false);
        snap();
        S.phase = "over";
        S.drawOffer = null;
        S.result = `${CN[c]} resigns. ${CN[opp(c)]} wins.`;
        addLog("resigns", "", S.moveNo, c);
        S.fx = { n: rid(), k: "end" };
        settle();
        commit();
      },
    ],
  ]);
}
function offerDraw() {
  const c = actor();
  if (S.phase !== "play" || S.pending || !canAct() || S.drawOffer || S.turn !== c) return;
  clkSpend(false);
  snap();
  S.drawOffer = c;
  addLog("offers a draw", "", S.moveNo, c);
  S.fx = { n: rid(), k: "offer" };
  commit();
}
function answerDraw(yes) {
  const o = S.drawOffer;
  if (!o || !canAct() || (net && net.me === o) || (S.bot && o === S.bot.c)) return;
  if (S.bot && !botAct) return;
  snap();
  const c = opp(o);
  if (yes) {
    S.phase = "over";
    S.result = "Draw agreed.";
    addLog("accepts the draw", "", S.moveNo, c);
    S.fx = { n: rid(), k: "end" };
  } else addLog("declines the draw", "", S.moveNo, c);
  S.drawOffer = null;
  settle();
  commit();
}
const both = (a, b) => ((a = [...(a || []), ...(b || [])]), a.length ? a : null);
// a turn that is spent on a claim counts as a move for the sleepers and the shadow
const claimSafe = () => {
  const T = { board: S.board.map((p) => p && { ...p }) };
  tick(T, S.turn, {});
  return !attacked(T.board, kingSq(T.board, S.turn), opp(S.turn));
};
function endTurn() {
  const info = {};
  tick(S, S.turn, info);
  Object.assign(S.fx || {}, { woke: info.woke || null, faded: info.faded || null });
  if (S.turn === "b") S.moveNo++;
  S.turn = opp(S.turn);
  S.ep = null;
  settle();
}
function trapGo() {
  if (!canAct() || (net && net.me !== "w") || S.phase !== "draft" || S.step !== 0) return;
  if (S.bot && S.bot.c === "w") return;
  snap();
  trapSetup(S);
  settle();
  commit();
}
// Chaos mode skips the draft: both players get every deity that is open to the one who starts it
function chaosSetup(T) {
  T.dei = { w: openKeys(), b: openKeys() };
  T.chaos = true;
  if (T.modes) T.modes.trap = false;
  T.step = 4;
  T.phase = "play";
  T.pending = { queue: pickQueue(T) };
  T.fx = { n: rid(), k: "chaos" };
  return T;
}
// A new game T between two players in one of the PLAY_MODES. Ghost Escort is remembered for the next game, like the switch
// above the draft
function modeStart(T, k) {
  modePref = { trap: false, ghost: k === "ghost" };
  try {
    localStorage.setItem("dc-modes", JSON.stringify(modePref));
  } catch (e) {}
  T.modes = { ...modePref };
  if (k === "trap") trapSetup(T);
  if (k === "chaos") chaosSetup(T);
  return T;
}
function chaos() {
  if (!canAct() || (net && net.me !== "w") || S.phase !== "draft" || S.step !== 0) return;
  snap();
  chaosSetup(S);
  settle();
  commit();
}
function draftPick(d) {
  if (!canAct() || (net && ORDER[S.step] !== net.me) || (S.bot && ORDER[S.step] === S.bot.c && !botAct))
    return;
  snap();
  const c = ORDER[S.step];
  S.dei[c].push(d);
  S.step++;
  S.fx = { n: rid(), k: S.step >= 4 ? "start" : "draft", c, d };
  if (S.step >= 4) {
    const q = pickQueue(S);
    S.phase = "play";
    if (q.length) S.pending = { queue: q };
    settle();
  }
  commit();
}
const minstrelAt = (c) => S.board.findIndex((p) => p && p.c === c && p.mi);
const jokerAlive = (c) => S.board.some((p) => p && p.c === c && p.id === S.pw[c].joker.id);
function usedUp(c, d) {
  const p = S.pw[c];
  return d === "assassin"
    ? p.assassin
    : d === "horse"
      ? p.horse.ch === 0 || p.horse.ret
      : d === "martyr"
        ? p.martyr
        : d === "escort"
          ? p.escort
          : d === "cupid"
            ? p.cupid
            : d === "minstrel"
              ? p.minstrel.left < STORIES || minstrelAt(c) < 0
              : d === "reficul"
              ? p.reficul
            : d === "joker"
              ? p.joker.left < 3 || !jokerAlive(c)
              : false;
}
function recharge(c, d) {
  const p = S.pw[c];
  if (d === "assassin") p.assassin = false;
  if (d === "horse") p.horse = { ch: 1, kid: null, ret: false, act: !!p.horse.act };
  if (d === "martyr") p.martyr = false;
  if (d === "escort") p.escort = false;
  if (d === "cupid") {
    p.cupid = false;
    p.cshield = false;
  }
  if (d === "reficul") p.reficul = false;
  if (d === "minstrel") {
    p.minstrel.left = STORIES;
    if (minstrelAt(c) < 0) {
      p.minstrel.id = null;
      return true;
    }
  }
  if (d === "joker") {
    p.joker.left = 3;
    if (!jokerAlive(c)) {
      p.joker.id = null;
      p.joker.rev = false;
      return true;
    }
  }
  return false;
}
function claim() {
  const c = S.turn,
    opts = KEYS.filter((d) => eligible(c, d) && assoc(c, d)),
    re = S.dei[c].filter((d) => usedUp(c, d) && assoc(c, d));
  if (!opts.length && !re.length) return modal("No deity can be claimed or recharged right now", []);
  modal(`${CN[c]}: third deity (uses your turn)`, [
    ...opts.map((d) => [`Claim ${DEI[d].n} · ${DEI[d].p}`, () => doClaim(c, d, false)]),
    ...re.map((d) => [`Recharge ${DEI[d].n}`, () => doClaim(c, d, true)]),
  ]);
}
function doClaim(c, d, isRe) {
  if (clkRun() && clkLeft(S.turn) <= 0) {
    clkFlag();
    return;
  }
  const fb = fenOf(S, S.turn),
    st = pk(S);
  clkSpend(true);
  snap();
  let pick;
  if (isRe) {
    pick = recharge(c, d);
    addLog(`recharges ${DEI[d].n}`, "Third deity");
  } else {
    S.dei[c].push(d);
    pick = d === "joker" || d === "minstrel";
    addLog(`claims ${DEI[d].n}`, "Third deity");
  }
  {
    const L = S.log[S.log.length - 1];
    L.fen = fb;
    L.st = st;
    L.mv = { k: "claim" };
  }
  S.third[c] = "claimed";
  S.fx = { n: rid(), k: "claim", c, d, re: isRe };
  S.drawOffer = null;
  if (pick) {
    S.pending = { queue: [c], claim: true };
    sel = null;
    commit();
  } else {
    endTurn();
    commit();
  }
}
function undo() {
  if (net || S.rush || !S.hist.length) return; // no move is taken back in a Boss Rush
  botStop();
  const h = S.hist;
  do {
    S = JSON.parse(h.pop());
    S.hist = h;
  } while (S.bot && h.length && botTurn());
  S.undone = true;
  lastFx = S.fx ? S.fx.n : null;
  settle();
  render();
}
function modal(title, opts) {
  $("#mt").textContent = title;
  $(".mo").classList.remove("wide", "thmo");
  $("#mc").textContent = "Cancel";
  const mb = $("#mb");
  mb.innerHTML = "";
  for (const [l, fn] of opts) {
    const b = document.createElement("button");
    b.className = "btn";
    b.textContent = l;
    b.onclick = () => {
      $("#ov").hidden = true;
      fn();
    };
    mb.appendChild(b);
  }
  $("#ov").hidden = false;
  (mb.querySelector("button") || $("#mc")).focus();
}
$("#mc").onclick = () => {
  $("#ov").hidden = true;
};
$("#ov").onclick = (e) => {
  if (e.target.id === "ov") $("#ov").hidden = true;
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    $("#ov").hidden = true;
    cancelPre();
  }
});
