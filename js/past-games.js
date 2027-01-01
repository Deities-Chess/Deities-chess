// Deities Chess · Past games
/* ---------- past games ---------- */
const GKEY = "dc-games";
let lastSaved = "";
function loadGames() {
  try {
    const a = JSON.parse(localStorage.getItem(GKEY) || "[]");
    return Array.isArray(a) ? a.filter((g) => g && g.id && Array.isArray(g.log)) : [];
  } catch (e) {
    return [];
  }
}
function storeGames(a) {
  a = a.slice(0, 50);
  for (;;) {
    try {
      localStorage.setItem(GKEY, JSON.stringify(a));
      return true;
    } catch (e) {
      if (a.length <= 1) return false;
      a = a.slice(0, -1);
    }
  }
}
function gameRecord() {
  if (!S.gid) S.gid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  return {
    id: S.gid,
    t: Date.now(),
    result: S.result,
    mode: net ? "online" : S.bot ? "bot" : "local",
    me: viewer() || null,
    lvl: S.bot ? S.bot.lvl : null,
    elo: S.bot ? botElo(S.bot) : null,
    who: S.bot && S.bot.who !== "ud" ? S.bot.who || null : null,
    modes: S.modes && (S.modes.trap || S.modes.ghost) ? { ...S.modes } : null,
    chaos: !!S.chaos,
    undone: !!S.undone,
    aided: !!S.aided,
    dei: S.dei,
    log: S.log
      .filter((l) => l.fen && l.mv)
      .map((l) => ({ n: l.n, c: l.c, text: l.text, fx: l.fx, fen: l.fen, st: l.st, mv: l.mv })),
    end: fenOf(S, S.turn),
    endSt: pk(S),
  };
}
function saveGame() {
  if (S.phase !== "over" || S.lesson) return;
  const key = (S.gid || "") + "|" + S.log.length + "|" + S.result;
  if (key === lastSaved) return;
  lastSaved = key;
  const rec = gameRecord();
  if (!rec.log.length) return;
  const all = loadGames().filter((g) => g.id !== rec.id);
  all.unshift(rec);
  storeGames(all);
}
function saveAnalysis(R) {
  if (R.done < R.fens.length || R.fail) return;
  const all = loadGames(),
    g = all.find((x) => x.id === R.g.id);
  if (!g) return;
  g.rv = { v: 3, n: R.fens.length, ev: R.ev, best: R.best, bx: R.bx, sf: R.sf, gap: R.gap };
  storeGames(all);
}
const outcome = (g) =>
  /draw|Stalemate/i.test(g.result)
    ? "d"
    : new RegExp(`${CN.w} wins`).test(g.result)
      ? "w"
      : new RegExp(`${CN.b} wins`).test(g.result)
        ? "b"
        : "d";
function openPast() {
  botStopReview();
  PASTV = true;
  $("#rvo").hidden = false;
  drawPast();
  const x = $("#pgx");
  if (x) x.focus();
}
let PASTV = false;
function botStopReview() {}
function drawPast() {
  const o = $("#rvo"),
    G = loadGames();
  const mode = (g) =>
    (g.mode === "bot"
      ? g.elo
        ? `vs ${foeName(g.who)} · ${g.elo} Elo`
        : `vs Reficul · level ${g.lvl}`
      : g.mode === "online"
        ? "Online"
        : "Same screen") +
    (g.chaos ? " · Chaos" : "") +
    (g.modes ? " · " + modeLabel(g) : "");
  const card = (g) => {
    const w = outcome(g),
      me = g.me,
      res = me
        ? w === "d"
          ? ["Draw", "d"]
          : w === me
            ? ["Win", "win"]
            : ["Loss", "loss"]
        : w === "d"
          ? ["Draw", "d"]
          : [`${CN[w]} won`, "win"];
    const when = new Date(g.t).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
    const dei = (c) =>
      `<span class="pgdei"><span class="sw ${c}"></span>${((g.dei && g.dei[c]) || []).map((d) => `<i title="${DEI[d].n}" style="color:${DCOL[d]}">${svg(d)}</i>`).join("") || '<span class="note">none</span>'}</span>`;
    return `<li class="pg"><div class="pgh"><b class="out ${res[1]}">${res[0]}</b><span class="note">${when}</span></div>
      <div class="pgr">${g.result || ""}</div><div class="note">${mode(g)}${me ? ` · you played ${CN[me]}` : ""} · ${Math.ceil(g.log.length / 2)} moves${g.rv ? " · reviewed" : ""}</div>
      <div class="pgd">${dei("w")}${dei("b")}</div>
      <div class="btns"><button class="btn pri" data-rv="${g.id}">${g.rv ? "Open review" : "Review"}</button><button class="btn" data-del="${g.id}">Delete</button></div></li>`;
  };
  o.innerHTML = `<div class="rv" role="dialog" aria-modal="true" aria-labelledby="pgt"><div class="rvh"><div><h2 id="pgt">Past games</h2><div class="note">Finished games on this device, newest first. Up to 50 are kept.</div></div><button class="btn" id="pgx">Close</button></div>
    ${G.length ? `<ul class="pgl">${G.map(card).join("")}</ul><div class="btns"><button class="btn dng" id="pgclr">Delete all</button></div>` : '<div class="pl"><p class="note" style="margin:0">No finished games yet. When a game ends, by checkmate, resignation, a draw or the clock, it appears here and you can review it later.</p></div>'}</div>`;
  $("#pgx").onclick = closePast;
  o.querySelectorAll("[data-rv]").forEach(
    (b) =>
      (b.onclick = () => {
        const g = loadGames().find((x) => x.id === b.dataset.rv);
        if (g) openReview(g, true);
      }),
  );
  o.querySelectorAll("[data-del]").forEach(
    (b) =>
      (b.onclick = () => {
        storeGames(loadGames().filter((x) => x.id !== b.dataset.del));
        drawPast();
      }),
  );
  const c = $("#pgclr");
  if (c)
    c.onclick = () =>
      modal("Delete all past games on this device?", [
        [
          "Delete all",
          () => {
            storeGames([]);
            drawPast();
          },
        ],
      ]);
}
function closePast() {
  if (PAGE === "past") return go("menu");
  PASTV = false;
  $("#rvo").hidden = true;
  $("#rvo").innerHTML = "";
}
function openReview(rec, fromPast) {
  const live = !rec;
  rec = rec || gameRecord();
  const P = rec.log;
  if (!P.length) return;
  const id = rec.id + "|" + P.length + "|" + rec.result;
  if (!RV || RV.id !== id) {
    if (RV) RV.tok++;
    RV = {
      id,
      tok: 1,
      P,
      fens: [...P.map((e) => e.fen), rec.end],
      sts: [...P.map((e) => e.st), rec.endSt],
      ev: [],
      best: [],
      bx: [],
      sf: [],
      gap: [],
      done: 0,
      cur: -1,
      flip: live ? flip : rec.me === "b",
      res: rec.result,
      run: false,
      g: rec,
      live,
    };
    RV.aware = RV.sts.every((x) => !!x);
    if (rec.rv && rec.rv.n === RV.fens.length && (rec.rv.v === 3 || !RV.aware)) {
      RV.ev = rec.rv.ev;
      RV.best = rec.rv.best;
      RV.bx = rec.rv.bx || [];
      RV.sf = rec.rv.sf || [];
      RV.gap = rec.rv.gap || [];
      RV.done = rec.rv.n;
    }
  }
  RV.fromPast = !!fromPast;
  if (!RV.run && RV.done < RV.fens.length) runReview(RV);
  $("#rvo").hidden = false;
  drawReview();
  $("#rvx").focus();
}
async function runReview(R) {
  const tok = ++R.tok;
  R.run = true;
  sfStart();
  const n = R.fens.length;
  for (let i = R.done; i < n; i++) {
    if (RV !== R || R.tok !== tok || (R.live && S.phase !== "over")) {
      if (R.tok === tok) R.run = false;
      return;
    }
    const stm = R.fens[i].split(" ")[1];
    if (i === n - 1 && /^Checkmate/.test(R.res)) {
      R.ev[i] = stm === "w" ? -100000 : 100000;
    } else if (i === n - 1 && /^Stalemate/.test(R.res)) {
      R.ev[i] = 0;
    } else {
      let r = null;
      try {
        r = await revPos(R, i, R.fens[i]);
      } catch (e) {
        console.error(e);
      }
      if (RV !== R || R.tok !== tok) return;
      if (sfFail) {
        R.fail = true;
        R.run = false;
        drawReview();
        return;
      }
      if (r) {
        R.ev[i] = r.ev;
        R.sf[i] = r.sf;
        R.best[i] = r.best;
        R.bx[i] = r.bx;
        R.gap[i] = r.gap;
      }
    }
    R.done = i + 1;
    if (!$("#rvo").hidden && RV === R) drawReview();
  }
  R.run = false;
  saveAnalysis(R);
  if (!$("#rvo").hidden && RV === R) drawReview();
}
function revGo(i) {
  if (!RV) return;
  RV.cur = Math.max(-1, Math.min(RV.P.length - 1, i));
  drawReview();
  const a = document.querySelector(".rvl li.on");
  if (a) a.scrollIntoView({ block: "nearest" });
}
function drawReview() {
  const R = RV,
    o = $("#rvo");
  if (!R || o.hidden || (PASTV && !R.fromPast)) return;
  const n = R.fens.length,
    P = R.P,
    C = P.map((_, i) => revCls(R, i));
  const ls = o.querySelector(".rvl ol"),
    keep = ls ? ls.scrollTop : 0;
  const side = (c) => {
    const mine = C.filter((x, i) => x && P[i].c === c && x.k !== "claim"),
      acc = mine.length ? mine.reduce((a, x) => a + x.acc, 0) / mine.length : null;
    const cnt = (k) => C.filter((x, i) => x && P[i].c === c && x.k === k).length;
    return `<div class="rvc"><h3><span class="sw ${c}"></span>${CN[c]}${R.g.mode === "bot" ? (R.g.me === c ? " · you" : ` · ${foeName(R.g.who)}${R.g.elo ? " " + R.g.elo : ""}`) : R.g.me === c ? " · you" : ""}</h3>
      <div class="acc"><b>${acc == null ? "–" : acc.toFixed(1)}</b><span>accuracy</span></div>
      <ul>${ORDK.concat("claim")
        .map((k) => {
          const v = cnt(k);
          return v || ["best", "inac", "mist", "blun"].includes(k)
            ? `<li><i style="background:${CLS[k][2]}">${CLS[k][1]}</i>${CLS[k][0]}<b>${v}</b></li>`
            : "";
        })
        .join("")}</ul></div>`;
  };
  // graph
  const W = 1000,
    H = 150,
    X = (i) => (n < 2 ? 0 : (i / (n - 1)) * W),
    Y = (i) => (1 - winP(revVal(R, i)) / 100) * H;
  let line = "";
  for (let i = 0; i < R.done; i++) line += `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(i).toFixed(1)}`;
  const area = R.done ? `${line}L${X(R.done - 1).toFixed(1)},${H}L0,${H}Z` : "";
  const dots = C.map((x, i) =>
    x && ["inac", "mist", "blun", "divine"].includes(x.k)
      ? `<circle cx="${X(i + 1)}" cy="${Y(i + 1)}" r="7" fill="${CLS[x.k][2]}" stroke="#fff" stroke-width="2"><title>${P[i].n}${P[i].c === "w" ? "." : "…"} ${P[i].text}: ${CLS[x.k][0]}</title></circle>`
      : "",
  ).join("");
  const graph = `<svg class="rvg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Evaluation graph: white area is White's winning chances">
    <rect width="${W}" height="${H}" fill="#2a2522"/><path d="${area}" fill="#f4efe6"/><line x1="0" x2="${W}" y1="${H / 2}" y2="${H / 2}" stroke="#888" stroke-dasharray="6 6"/>
    <line x1="${X(R.cur + 1)}" x2="${X(R.cur + 1)}" y1="0" y2="${H}" stroke="var(--lap)" stroke-width="4"/>${dots}</svg>`;
  // board
  const pi = R.cur + 1,
    at = Math.min(pi, n - 1),
    B = ((R.sts[at] && unpk(R.fens[at], R.sts[at])) || {}).board || fenBoard(R.fens[at]), // with Minstrel, shadows and sleepers
    rows = [...Array(8).keys()],
    ord = R.flip ? rows.slice().reverse() : rows,
    mv = R.cur >= 0 ? P[R.cur].mv : null;
  let h = "";
  for (const r of ord)
    for (const f of ord) {
      const i = I(r, f),
        p = B[i];
      const cl = ["sq"];
      if ((r + f) % 2) cl.push("d");
      if (mv && mv.f != null && (i === mv.f || i === mv.t)) cl.push("last");
      h += `<div class="${cl.join(" ")}">${p ? `<span class="pc ${p.c}${p.sh ? " shd" : ""}${p.sl ? " slp" : ""}">${G(shape(p))}</span>` : ""}</div>`;
    }
  const cx = (i) => (R.flip ? 7 - F(i) : F(i)) + 0.5,
    cy = (i) => (R.flip ? 7 - (i >> 3) : i >> 3) + 0.5;
  const arrow = (a, b, col, id) => {
    const x1 = cx(a),
      y1 = cy(a),
      x2 = cx(b),
      y2 = cy(b),
      d = Math.hypot(x2 - x1, y2 - y1),
      ux = (x2 - x1) / d,
      uy = (y2 - y1) / d;
    return `<line x1="${x1 + ux * 0.25}" y1="${y1 + uy * 0.25}" x2="${x2 - ux * 0.42}" y2="${y2 - uy * 0.42}" stroke="${col}" stroke-width=".17" stroke-linecap="round" opacity=".85" marker-end="url(#${id})"/>`;
  };
  const c = R.cur >= 0 ? C[R.cur] : null,
    bu = R.cur >= 0 ? R.best[R.cur] : null;
  let arr = "";
  if (mv && mv.f != null && c) arr += arrow(mv.f, mv.t, CLS[c.k][2], "ah-" + c.k);
  if (
    bu &&
    c &&
    !["best", "divine", "sac"].includes(c.k) &&
    !(mv && mv.f != null && bu.slice(0, 4) === NAME(mv.f) + NAME(mv.t))
  )
    arr += arrow(sqIdx(bu.slice(0, 2)), sqIdx(bu.slice(2, 4)), "#1f9d55", "ah-best");
  const marks = Object.keys(CLS)
    .map(
      (k) =>
        `<marker id="ah-${k}" viewBox="0 0 4 4" refX="1.2" refY="2" markerWidth="2.6" markerHeight="2.6" orient="auto"><path d="M0,0L4,2L0,4Z" fill="${CLS[k][2]}"/></marker>`,
    )
    .join("");
  // detail
  let det;
  const bestTxt = (j) =>
    R.bx && R.bx[j] ? `<b>${R.bx[j].t}</b>` : `<b>${uciText(R.fens[j], R.best[j])}</b>`;
  const powers = (j) => {
    const T = unpk(R.fens[j], R.sts[j]);
    if (!T) return "";
    const one = (c) => {
      const l = potList(T, c);
      return `<span class="pwl"><span class="sw ${c}"></span>${l.length ? l.map(([d, v, t]) => `<i title="worth about ${(v / 100).toFixed(1)} pawns">${d === "third" ? "✦" : `<em style="color:${DCOL[d]}">${svg(d)}</em>`} ${d === "third" ? "" : SHORT[d] + " "}${t}</i>`).join("") : '<i class="note">no live powers</i>'}</span>`;
    };
    return `<span class="pws">${one("w")}${one("b")}</span>`;
  };
  if (R.cur < 0)
    det = `<b>Start of the game</b><span>Evaluation ${fmtEv(R.ev[0])} · best start: ${R.best[0] ? bestTxt(0) : "…"}</span>${powers(0)}`;
  else {
    const e = P[R.cur];
    det =
      `<b>${e.n}${e.c === "w" ? "." : "…"} ${e.text}${e.fx ? ` <span class="fx">${e.fx}</span>` : ""}</b>` +
      (c
        ? `<span><i class="tag" style="background:${CLS[c.k][2]}">${CLS[c.k][1]} ${CLS[c.k][0]}</i> Evaluation ${fmtEv(revVal(R, R.cur + 1))}${c.k === "divine" ? " · a deity power beat the best ordinary move" : c.k === "sac" ? " · ordinary chess calls this a loss of material, but the deity powers pay it back" : ""}</span>` +
          (bu && !["best", "claim", "divine", "sac"].includes(c.k)
            ? `<span>Best move: ${bestTxt(R.cur)} (${fmtEv(revVal(R, R.cur))})</span>`
            : "")
        : `<span>Analysing…</span>`) +
      powers(R.cur + 1);
  }
  const list = P.map((e, i) => {
    const x = C[i];
    return `<li class="${i === R.cur ? "on" : ""}" data-i="${i}"><span class="note">${e.n}${e.c === "w" ? "." : "…"}</span><span class="mt">${e.text}</span>${x ? `<i style="background:${CLS[x.k][2]}" title="${CLS[x.k][0]}">${CLS[x.k][1]}</i>` : '<i class="wait">…</i>'}</li>`;
  }).join("");
  const busy = R.done < n && !R.fail;
  const val = valerieCard(R, C);
  o.innerHTML = `<div class="rv" role="dialog" aria-modal="true" aria-labelledby="rvt">
   <div class="rvh"><div><h2 id="rvt">Game review with Princess Valerie</h2><div class="note">${R.res} · checked by Reficul at full strength${R.aware ? ", deity powers included" : ""}</div></div><button class="btn" id="rvx">${R.fromPast ? "Back to past games" : "Close"}</button></div>
   ${R.fail ? '<div class="warn"><h3>Reficul could not start in this browser</h3><p class="note">Open Deities Chess in Chrome, Edge, Firefox or Safari to review the game.</p></div>' : ""}
   ${busy ? `<div class="rvp"><div style="width:${((R.done / n) * 100).toFixed(1)}%"></div></div><div class="note" role="status">Analysing position ${R.done + 1} of ${n}… you can browse while it works.</div>` : ""}
   <div class="rvs">${side("w")}${side("b")}</div>
   ${graph}
   ${val.h}
   <div class="rvm"><div class="rvbw"><div class="rvbx"><div class="board rvb">${h}</div><svg class="rva" viewBox="0 0 8 8"><defs>${marks}</defs>${arr}</svg></div>
     <div class="btns rvn"><button class="btn" id="rv0" aria-label="First move">⏮</button><button class="btn" id="rvp" aria-label="Previous move">◀</button><button class="btn" id="rvn" aria-label="Next move">▶</button><button class="btn" id="rve" aria-label="Last move">⏭</button><button class="btn" id="rvf">Flip</button></div></div>
     <div class="rvl"><div class="rvd">${det}</div><ol>${list}</ol></div></div>
   <p class="note">${R.aware ? `Every position is judged with the deity powers in mind. The engine (Stockfish) searches the ordinary moves; on top of that the review tries the strongest deity moves (Assassin, Horse Smith, Cupid, Jester, Escort, Minstrel, Reficul), re-checks moves that would hit an armed Martyr or wake the Horse Smith, counts each side’s unused powers (a ready power is worth roughly a pawn or more), and subtracts the deity strikes the opponent could make next. So the best move can be a deity move. <b>Divine</b>: a deity power was the strongest move. <b>Deity sacrifice</b>: ordinary chess says material was given away, but the powers make up for it, like letting a knight go to wake the Horse Smith.` : `This game was saved before the review knew about deity powers, so it is judged as ordinary chess. Games you finish from now on get the deity-aware review.`} Moves are graded by how much they changed the mover’s winning chances.</p></div>`;
  const nl = o.querySelector(".rvl ol");
  if (nl) nl.scrollTop = keep;
  $("#rvx").onclick = closeReview;
  valerieWire();
  $("#rv0").onclick = () => revGo(-1);
  $("#rvp").onclick = () => revGo(R.cur - 1);
  $("#rvn").onclick = () => revGo(R.cur + 1);
  $("#rve").onclick = () => revGo(P.length - 1);
  $("#rvf").onclick = () => {
    R.flip = !R.flip;
    drawReview();
  };
  o.querySelectorAll(".rvl li").forEach((li) => (li.onclick = () => revGo(+li.dataset.i)));
  const g = o.querySelector(".rvg");
  g.onclick = (e) => {
    const b = g.getBoundingClientRect();
    revGo(Math.round(((e.clientX - b.left) / b.width) * (n - 1)) - 1);
  };
}
function closeReview() {
  if (RV && RV.fromPast) {
    RV.fromPast = false;
    drawPast();
    return;
  }
  $("#rvo").hidden = true;
  $("#rvo").innerHTML = "";
  const b = $("#review");
  if (b) b.focus();
}
document.addEventListener("keydown", (e) => {
  if (!$("#rvo").hidden && PASTV && !(RV && RV.fromPast)) {
    if (e.key === "Escape") closePast();
    return;
  }
  if ($("#rvo").hidden || !RV) return;
  if (e.key === "Escape") closeReview();
  else if (e.key === "ArrowLeft") {
    e.preventDefault();
    revGo(RV.cur - 1);
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    revGo(RV.cur + 1);
  } else if (e.key === "Home") revGo(-1);
  else if (e.key === "End") revGo(RV.P.length - 1);
});
