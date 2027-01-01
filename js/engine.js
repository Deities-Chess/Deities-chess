// Deities Chess · Rules engine: moves, deity powers, check
/* ---------- engine ---------- */
const has = (S, c, d) => S.dei[c].includes(d);
function attacked(B, sq, by) {
  const r = R(sq),
    f = F(sq),
    d = dirOf(by);
  for (const df of [-1, 1]) {
    const rr = r - d,
      ff = f + df;
    if (inB(rr, ff)) {
      const p = B[I(rr, ff)];
      if (p && p.c === by && p.t === "p" && !p.sl) return true;
    }
  }
  for (const [a, b] of KN) {
    const rr = r + a,
      ff = f + b;
    if (inB(rr, ff)) {
      const p = B[I(rr, ff)];
      if (p && p.c === by && p.t === "n" && !p.sl) return true;
    }
  }
  for (const [a, b] of QN) {
    const rr = r + a,
      ff = f + b;
    if (inB(rr, ff)) {
      const p = B[I(rr, ff)];
      if (p && p.c === by && p.t === "k") return true;
    }
  }
  for (const [dirs, ts] of [
    [RK, "rq"],
    [BS, "bq"],
  ])
    for (const [a, b] of dirs) {
      let rr = r + a,
        ff = f + b;
      while (inB(rr, ff)) {
        const p = B[I(rr, ff)];
        if (p) {
          if (p.c === by && ts.includes(p.t) && !p.sl) return true;
          break;
        }
        rr += a;
        ff += b;
      }
    }
  return false;
}
const kingSq = (B, c) => B.findIndex((p) => p && p.t === "k" && p.c === c);
function sliderLines(B, sq, by) {
  // empty squares between sq and each slider of colour `by` attacking it
  const out = [];
  const r = R(sq),
    f = F(sq);
  for (const [dirs, ts] of [
    [RK, "rq"],
    [BS, "bq"],
  ])
    for (const [a, b] of dirs) {
      let rr = r + a,
        ff = f + b;
      const between = [];
      while (inB(rr, ff)) {
        const p = B[I(rr, ff)];
        if (p) {
          if (p.c === by && ts.includes(p.t) && !p.sl) out.push(...between);
          break;
        }
        between.push(I(rr, ff));
        rr += a;
        ff += b;
      }
    }
  return out;
}
function gen(S, c) {
  const B = S.board,
    M = [],
    o = opp(c),
    pw = S.pw[c];
  const enemy = (sq) => B[sq] && B[sq].c === o && B[sq].t !== "k";
  const slide = (i, dirs, type) => {
    const r = R(i),
      f = F(i);
    for (const [a, b] of dirs) {
      let rr = r + a,
        ff = f + b;
      while (inB(rr, ff)) {
        const s = I(rr, ff);
        if (!B[s]) M.push({ from: i, to: s, type });
        else {
          if (enemy(s)) M.push({ from: i, to: s, type });
          break;
        }
        rr += a;
        ff += b;
      }
    }
  };
  for (let i = 0; i < 64; i++) {
    const p = B[i];
    if (!p || p.c !== c || p.sl) continue; // who sleeps does nothing
    const r = R(i),
      f = F(i);
    if (p.t === "p") {
      const d = dirOf(c),
        last = c === "w" ? 0 : 7;
      const push = (to, extra) => {
        if (R(to) === last) {
          M.push({ from: i, to, type: "normal", promo: true, ...extra });
        } else M.push({ from: i, to, type: "normal", ...extra });
      };
      if (inB(r + d, f) && !B[I(r + d, f)]) {
        push(I(r + d, f));
        if (!p.conv && r === (c === "w" ? 6 : 1) && !B[I(r + 2 * d, f)])
          M.push({ from: i, to: I(r + 2 * d, f), type: "normal" });
      }
      for (const df of [-1, 1]) {
        if (!inB(r + d, f + df)) continue;
        const to = I(r + d, f + df);
        if (enemy(to)) push(to);
        else if (!B[to] && to === S.ep) {
          const cp = B[I(r, f + df)];
          if (cp && cp.c === o && cp.t === "p") M.push({ from: i, to, type: "ep", cap: I(r, f + df) });
        }
      }
      if (has(S, c, "joker") && pw.joker.id === p.id && pw.joker.left > 0)
        for (const df of [-1, 1]) {
          if (!inB(r + d, f + df)) continue;
          const side = I(r, f + df),
            land = I(r + d, f + df);
          if (enemy(side) && !B[land])
            M.push({
              from: i,
              to: land,
              type: "joker",
              cap: side,
              promo: R(land) === last ? true : undefined,
            });
        }
      if (has(S, c, "joker") && pw.joker.id === p.id && pw.joker.left > 0)
        for (const df of [-1, 1]) {
          if (!inB(r + d, f + df)) continue;
          const land = I(r + d, f + df);
          if (!B[land])
            M.push({ from: i, to: land, type: "jstep", promo: R(land) === last ? true : undefined });
        }
      if (p.mi && has(S, c, "minstrel") && pw.minstrel.left > 0)
        for (const [a, b] of QN)
          if (inB(r + a, f + b)) {
            const s = I(r + a, f + b);
            if (B[s] && B[s].c === o && !B[s].sl) M.push({ from: i, to: s, type: "story" });
          }
      if (p.conv && has(S, c, "cupid") && !pw.cshield) {
        const seen = new Set();
        B.forEach((q, qi) => {
          if (q && q.c === c && q.t === "q" && !q.sh)
            for (const s of sliderLines(B, qi, o))
              if (!seen.has(s) && s !== i) {
                seen.add(s);
                M.push({
                  from: i,
                  to: s,
                  type: "intercept",
                  q: qi,
                  promo: R(s) === last ? true : undefined,
                });
              }
        });
      }
    } else if (p.t === "n") {
      const hs = pw.horse,
        canHS = !p.sh && has(S, c, "horse") && hs.act && hs.ch > 0 && (hs.kid == null || hs.kid === p.id);
      for (const [a, b] of KN) {
        const rr = r + a,
          ff = f + b;
        if (!inB(rr, ff)) continue;
        const s = I(rr, ff);
        if (!B[s] || enemy(s)) M.push({ from: i, to: s, type: "normal" });
        if (canHS && enemy(s)) {
          const near = KN.map(([x, y]) => [rr + x, ff + y])
            .filter(([x, y]) => inB(x, y))
            .map(([x, y]) => I(x, y));
          if (near.some((q) => B[q] && B[q].t === "k" && B[q].c === o)) continue;
          for (const y of near) if (y !== s && enemy(y)) M.push({ from: i, to: s, type: "horse", extra: y });
        }
      }
    } else if (p.t === "b") slide(i, BS, "normal");
    else if (p.t === "q") {
      slide(i, QN, "normal");
      if (has(S, c, "cupid") && !pw.cupid && !p.sh)
        for (const [a, b] of QN) {
          let rr = r + a,
            ff = f + b;
          while (inB(rr, ff)) {
            const s = I(rr, ff),
              t = B[s];
            if (t) {
              if (t.c === o && t.t === "p" && !t.sh) M.push({ from: i, to: s, type: "cupid" });
              break;
            }
            rr += a;
            ff += b;
          }
        }
    } else if (p.t === "r") {
      slide(i, RK, "normal");
      if (has(S, c, "assassin") && !pw.assassin && !p.sh)
        for (const [a, b] of RK) {
          let rr = r + a,
            ff = f + b,
            passed = -1;
          while (inB(rr, ff)) {
            const s = I(rr, ff),
              t = B[s];
            if (!t) {
              if (passed >= 0) M.push({ from: i, to: s, type: "assassin", through: passed });
            } else if (passed < 0) {
              if (t.t === "k") break;
              passed = s;
            } else {
              if (enemy(s)) M.push({ from: i, to: s, type: "assassin", through: passed });
              break;
            }
            rr += a;
            ff += b;
          }
        }
    } else if (p.t === "k") {
      for (const [a, b] of QN) {
        const rr = r + a,
          ff = f + b;
        if (!inB(rr, ff)) continue;
        const s = I(rr, ff);
        if (!B[s] || enemy(s)) M.push({ from: i, to: s, type: "normal" });
      }
      const inChk = attacked(B, i, o);
      if (!p.moved && !inChk && f === 4 && r === (c === "w" ? 7 : 0)) {
        for (const [rf, path, pass, kt, rt] of [
          [7, [5, 6], [5, 6], 6, 5],
          [0, [1, 2, 3], [3, 2], 2, 3],
        ]) {
          const rk = B[I(r, rf)];
          if (
            rk &&
            rk.t === "r" &&
            rk.c === c &&
            !rk.moved &&
            !rk.sl &&
            path.every((x) => !B[I(r, x)]) &&
            pass.every((x) => !attacked(B, I(r, x), o))
          )
            M.push({ from: i, to: I(r, kt), type: "castle", rf: I(r, rf), rt: I(r, rt) });
        }
      }
      // Ghost Escort mode: once one of your rooks has fallen, three times a game the king may move to any empty
      // square on the board (but not onto the far rank, which would unlock the third deity at once)
      if (S.modes && S.modes.ghost && S.rookDead && S.rookDead[c] && S.ghost && S.ghost[c] > 0) {
        const far = c === "w" ? 0 : 7;
        for (let s = 0; s < 64; s++)
          if (!B[s] && R(s) !== far && Math.max(Math.abs(R(s) - r), Math.abs(F(s) - f)) > 1)
            M.push({ from: i, to: s, type: "ghost" });
      }
      // Reficul's Shadow: a fallen piece returns to its starting square. The king calls it, and stays where he is
      if (has(S, c, "reficul") && !pw.reficul) {
        const seen = new Set();
        for (const x of (S.fallen || {})[c] || [])
          if (!B[x.sq] && !seen.has(x.sq)) {
            seen.add(x.sq);
            M.push({ from: i, to: x.sq, type: "shadow", t: x.t });
          }
      }
      if (has(S, c, "escort") && !pw.escort)
        for (const [a, b] of RK) {
          let rr = r + a,
            ff = f + b;
          while (inB(rr, ff) && !(B[I(rr, ff)] && B[I(rr, ff)].c === c && B[I(rr, ff)].t === "r")) {
            rr += a;
            ff += b;
          }
          if (!inB(rr, ff)) continue;
          if (B[I(rr, ff)].sl || B[I(rr, ff)].sh) continue;
          const rook = I(rr, ff),
            r0 = rr,
            f0 = ff;
          rr += a;
          ff += b;
          // behind the rook: any empty square up to the next piece
          while (inB(rr, ff) && !B[I(rr, ff)]) {
            M.push({ from: i, to: I(rr, ff), type: "escort", rook });
            rr += a;
            ff += b;
          }
          // in front of the rook: walking back toward the king, any empty square up to the next piece (squares next to the king are ordinary king moves)
          rr = r0 - a;
          ff = f0 - b;
          while (!(rr === r && ff === f) && !B[I(rr, ff)]) {
            if (Math.max(Math.abs(rr - r), Math.abs(ff - f)) > 1)
              M.push({ from: i, to: I(rr, ff), type: "escort", rook });
            rr -= a;
            ff -= b;
          }
        }
    }
  }
  return M;
}
// c has made a move (or spent a turn): its sleepers sleep less, its shadow fades. skip: the shadow that was called just now
function tick(S, c, info, skip) {
  S.board.forEach((p, i) => {
    if (!p || p.c !== c) return;
    if (p.sl && !--p.sl) {
      delete p.sl;
      (info.woke = info.woke || []).push(i);
    }
    if (p.sh && p.id !== skip && !--p.sh) {
      (info.faded = info.faded || []).push({ sq: i, t: p.t, c });
      S.board[i] = null;
    }
  });
}
function apply(S0, m, promo) {
  const S = JSON.parse(JSON.stringify({ ...S0, hist: [] }));
  S.hist = S0.hist;
  const B = S.board,
    p = B[m.from],
    c = p.c,
    pw = S.pw[c],
    info = { victims: [], martyr: null };
  let capsB = 0,
    shade = null;
  // who is gone for good can come back as a shadow: what it was at the start, and where it stood
  const fell = (v) => {
    if (v.sh || v.conv || v.home == null) return;
    if (!S.fallen) S.fallen = { w: [], b: [] };
    S.fallen[v.c].push({ t: v.pr ? "p" : v.t, sq: v.home });
  };
  if (!S.cap) S.cap = { w: [], b: [] };
  S.ep = null;
  if (m.type === "story") {
    B[m.to].sl = SLEEP;
    pw.minstrel.left--;
  } else if (m.type === "shadow") {
    shade = 32 + (c === "b" ? 1 : 0);
    while (B.some((x) => x && x.id === shade)) shade += 2;
    B[m.to] = { t: m.t, c, id: shade, home: m.to, moved: true, caps: 0, conv: false, sh: SHADE };
    pw.reficul = true;
  } else if (m.type === "cupid") {
    const t = B[m.to];
    t.c = c;
    t.conv = true;
    t.moved = true;
    delete t.mi;
    delete t.sl;
    if (!(S.endless && S.endless[c])) pw.cupid = true; // endless: the campaign's Cupid
    info.conv = m.to;
    info.convd = { ...t, c: opp(c) };
    S.cap[c].push({ t: "p", h: "c" });
  } else {
    const caps = [];
    if (B[m.to]) caps.push(m.to);
    if (m.cap != null) caps.push(m.cap);
    if (m.extra != null) caps.push(m.extra);
    for (const s of caps) {
      info.victims.push({ ...B[s], sq: s });
      if (!B[s].sh) S.cap[c].push({ t: B[s].t });
      fell(B[s]);
      B[s] = null;
    }
    B[m.from] = null;
    B[m.to] = p;
    if (m.type === "castle") {
      const rk = B[m.rf];
      B[m.rf] = null;
      B[m.rt] = rk;
      rk.moved = true;
    }
    if (p.t === "p" && Math.abs(R(m.to) - R(m.from)) === 2) S.ep = I((R(m.to) + R(m.from)) / 2, F(m.from));
    if (m.promo) {
      p.t = promo || "q";
      p.conv = false;
      p.pr = true;
      delete p.mi;
    }
    capsB = p.caps | 0;
    p.moved = true;
    p.caps += info.victims.length;
    // Martyr: a bishop stays armed only while it keeps capturing; a quiet move by that bishop disarms it (it can arm again by capturing)
    if (p.t === "b" && !info.victims.length && p.caps > 0) {
      p.caps = 0;
      if (has(S, c, "martyr") && !pw.martyr && !p.sh) info.disarmed = { c, sq: m.to };
    }
    if (m.type === "assassin" && !(S.endless && S.endless[c])) pw.assassin = true; // endless: the campaign's Assassin
    // endless: the campaign's Horse Smith strikes twice with every knight, again and again
    if (m.type === "horse" && !(S.endless && S.endless[c])) {
      pw.horse.ch = 0;
      pw.horse.kid = p.id;
    }
    if (
      m.type !== "horse" &&
      p.t === "n" &&
      has(S, c, "horse") &&
      pw.horse.kid === p.id &&
      pw.horse.ch === 0 &&
      !pw.horse.ret &&
      m.to === p.home
    ) {
      pw.horse.ret = true;
      pw.horse.ch = 1;
      info.recharged = true;
    }
    if (m.type === "escort") {
      // the campaign's Royal Escort rides ESC_RIDES times, everyone else once
      pw.rides = (pw.rides | 0) + 1;
      if (!(S.endless && S.endless[c]) || pw.rides >= ESC_RIDES) pw.escort = true;
    }
    if (m.type === "ghost") S.ghost[c]--;
    if (m.type === "intercept") pw.cshield = true;
    if (m.type === "joker" || m.type === "jstep") {
      if (!(S.endless && S.endless[c])) pw.joker.left--;
      pw.joker.rev = true;
    }
    if (p.t !== "k")
      for (const v of info.victims) {
        const vp = S.pw[v.c];
        if (v.t === "b" && v.caps > 0 && !v.sl && !v.sh && has(S, v.c, "martyr") && !vp.martyr) {
          if (!(S.endless && S.endless[v.c])) vp.martyr = true;
          B[m.to] = null;
          info.martyr = p;
          if (!p.sh) S.cap[opp(c)].push({ t: p.t, h: "m" });
          fell(p);
          break;
        }
      }
  }
  if (!["cupid", "story", "shadow"].includes(m.type)) {
    const q = B[m.to];
    if (
      q &&
      q.c === c &&
      q.t === "b" &&
      !q.sh &&
      q.caps > 0 &&
      has(S, c, "martyr") &&
      !pw.martyr &&
      (capsB === 0 || m.promo)
    )
      info.armed = { c, sq: m.to };
  }
  {
    const dead = [];
    for (const v of info.victims) if (v.t === "n" && !v.sh) dead.push(v);
    if (info.martyr && info.martyr.t === "n" && !info.martyr.sh) dead.push({ c: info.martyr.c, sq: m.to });
    for (const v of dead) {
      const h = S.pw[v.c].horse;
      if (h.act) continue;
      h.act = true;
      if (has(S, v.c, "horse")) {
        const ks = [];
        B.forEach((x, i) => {
          if (x && x.c === v.c && x.t === "n" && !x.sh) ks.push(i);
        });
        info.hsAct = { c: v.c, from: v.sq, to: ks.length ? ks[0] : null };
      }
    }
  }
  // fallen rooks open the Ghost Escort; in Jester's Trap a Jester that is taken (or seduced) slips into another pawn
  {
    const lost = info.victims.slice();
    if (info.martyr) lost.push({ ...info.martyr, sq: m.to });
    if (info.convd) lost.push({ ...info.convd, sq: m.to });
    if (S.modes && S.modes.ghost) for (const v of lost) if (v.t === "r" && !v.sh) S.rookDead[v.c] = true;
    // the campaign's Jester does the same, without the trap mode
    if ((S.modes && S.modes.trap) || S.endless)
      for (const v of lost) {
        if (!(S.modes && S.modes.trap) && !S.endless[v.c]) continue;
        const jp = S.pw[v.c].joker;
        if (!has(S, v.c, "joker") || jp.id == null || v.id !== jp.id) continue;
        const cand = [];
        B.forEach((x, i) => {
          if (x && x.c === v.c && x.t === "p" && !x.conv && !x.sh && !x.mi && x.id !== v.id) cand.push(i);
        });
        if (!cand.length) break;
        // the same game and move always give the same pawn, so every screen agrees
        let h = 7;
        for (const ch of String(S.gid) + ":" + S.moveNo + ":" + v.sq) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
        const to = cand[h % cand.length];
        jp.id = B[to].id;
        jp.rev = false;
        info.jtrap = { c: v.c, from: v.sq, to };
      }
  }
  tick(S, c, info, shade);
  for (const col of ["w", "b"]) {
    const k = kingSq(B, col);
    if (S.third[col] === "locked" && R(k) === (col === "w" ? 0 : 7)) S.third[col] = "avail";
  }
  S.turn = opp(c);
  if (c === "b") S.moveNo++;
  return { S, info };
}
function legal(S, c) {
  return gen(S, c).filter((m) => {
    const { S: T } = apply(S, m);
    const k = kingSq(T.board, c);
    return k >= 0 && !attacked(T.board, k, opp(c));
  });
}
