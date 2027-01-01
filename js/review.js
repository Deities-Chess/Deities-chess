// Deities Chess · Game review
/* ---------- game review ---------- */
let RV = null;
const winP = (cp) => {
  cp = Math.max(-1000, Math.min(1000, cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
};
const CLS = {
  divine: ["Divine", "✦", "#b8860b"],
  sac: ["Deity sacrifice", "!!", "#1a9bb0"],
  best: ["Best", "★", "#1f9d55"],
  exc: ["Excellent", "!", "#3fa66b"],
  good: ["Good", "✓", "#7a9a80"],
  inac: ["Inaccuracy", "?!", "#d4a017"],
  mist: ["Mistake", "?", "#e07a12"],
  blun: ["Blunder", "??", "#c0192d"],
  claim: ["Deity claim", "✦", "#7b3fc4"],
};
const ORDK = ["divine", "sac", "best", "exc", "good", "inac", "mist", "blun"];
const ORDINARY = ["normal", "castle", "ep"];
function fenBoard(f) {
  const B = Array(64).fill(null);
  f.split(" ")[0]
    .split("/")
    .forEach((row, r) => {
      let c = 0;
      for (const ch of row) {
        if (/\d/.test(ch)) c += +ch;
        else {
          B[I(r, c)] = { t: ch.toLowerCase(), c: ch === ch.toUpperCase() ? "w" : "b" };
          c++;
        }
      }
    });
  return B;
}
const sqIdx = (n) => I(8 - +n[1], "abcdefgh".indexOf(n[0]));
function uciText(fen, u) {
  if (!u) return "";
  const B = fenBoard(fen),
    f = sqIdx(u.slice(0, 2)),
    t = sqIdx(u.slice(2, 4)),
    p = B[f];
  if (!p) return u;
  if (p.t === "k" && Math.abs(F(t) - F(f)) === 2) return F(t) === 6 ? "O-O" : "O-O-O";
  return `${G(p.t)}${NAME(f)}${B[t] || (p.t === "p" && F(t) !== F(f)) ? "×" : "–"}${NAME(t)}${u[4] ? "=" + G(u[4]) : ""}`;
}
const fmtEv = (v) =>
  v == null
    ? "…"
    : Math.abs(v) >= 50000
      ? (v > 0 ? "" : "−") +
        (Math.abs(v) >= 100000 ? "#" : "M" + Math.max(1, Math.round((100000 - Math.abs(v)) / 100)))
      : (v > 0 ? "+" : v < 0 ? "−" : "") + (Math.abs(v) / 100).toFixed(1);
// compact deity state of a position (piece ids, moved/caps/seduced flags, powers, deities, third deity)
function pk(T) {
  let b = "";
  T.board.forEach((p) => {
    if (p)
      b += p.id.toString(36) + (p.moved ? 1 : 0) + Math.min(35, p.caps | 0).toString(36) + (p.conv ? 1 : 0);
  });
  const pw = (x) =>
    [
      x.assassin ? 1 : 0,
      x.horse.ch,
      x.horse.kid == null ? "-" : x.horse.kid.toString(36),
      x.horse.ret ? 1 : 0,
      x.horse.act ? 1 : 0,
      x.martyr ? 1 : 0,
      x.escort ? 1 : 0,
      x.cupid ? 1 : 0,
      x.joker.id == null ? "-" : x.joker.id.toString(36),
      x.joker.left,
      x.joker.rev ? 1 : 0,
    ].join("");
  const dl = (c) => T.dei[c].map((d) => KEYS.indexOf(d)).join("");
  // the Minstrel, the sleepers, the shadows and the fallen: only where there are any
  const on = (k) => T.board.flatMap((p, i) => (p && p[k] ? [NAME(i) + p[k]] : [])).join(""),
    mi = (c) => (T.pw[c].minstrel && T.pw[c].minstrel.id != null ? `${T.pw[c].minstrel.id.toString(36)}${T.pw[c].minstrel.left}` : "-"),
    fa = (c) => (T.dei[c].includes("reficul") ? ((T.fallen || {})[c] || []).map((x) => x.t + NAME(x.sq)).join("") : ""),
    more = [mi("w"), mi("b"), on("sl"), on("sh"), fa("w"), fa("b"), T.pw.w.reficul ? 1 : 0, T.pw.b.reficul ? 1 : 0].join(",");
  return [b, pw(T.pw.w), pw(T.pw.b), dl("w"), dl("b"), T.third.w[0] + T.third.b[0], ...(more === "-,-,,,,,0,0" ? [] : [more])].join("|");
}
function unpk(fen, st) {
  if (!st || !fen) return null;
  try {
    const [b, pw, pb, dw, db, th, more = "-,-,,,,,0,0"] = st.split("|"),
      B = fenBoard(fen),
      f = fen.split(" ");
    let k = 0;
    for (let i = 0; i < 64; i++)
      if (B[i]) {
        const t = b.slice(k, k + 4);
        k += 4;
        if (t.length < 4) return null;
        const id = parseInt(t[0], 36);
        Object.assign(B[i], {
          id,
          home: I([0, 1, 6, 7][id & 3], id >> 2),
          moved: t[1] === "1",
          caps: parseInt(t[2], 36),
          conv: t[3] === "1",
        });
      }
    if (k !== b.length) return null;
    const P = (s) => ({
      assassin: s[0] === "1",
      horse: {
        ch: +s[1],
        kid: s[2] === "-" ? null : parseInt(s[2], 36),
        ret: s[3] === "1",
        act: s[4] === "1",
      },
      martyr: s[5] === "1",
      escort: s[6] === "1",
      cupid: s[7] === "1",
      joker: { id: s[8] === "-" ? null : parseInt(s[8], 36), left: +s[9], rev: s[10] === "1" },
    });
    const X = more.split(","),
      each = (s, n, fn) => (s.match(new RegExp(`.{${n}}`, "g")) || []).forEach(fn),
      fallen = { w: [], b: [] },
      plus = ["w", "b"].map((c, i) => {
        const id = X[i] === "-" ? null : parseInt(X[i][0], 36),
          m = B.find((p) => p && p.c === c && p.id === id && p.t === "p" && !p.conv);
        if (m) m.mi = true;
        each(X[4 + i], 3, (s) => fallen[c].push({ t: s[0], sq: sqIdx(s.slice(1)) }));
        return { minstrel: { id, left: id == null ? STORIES : +X[i][1] }, reficul: X[6 + i] === "1" };
      });
    each(X[2], 3, (s) => (B[sqIdx(s)].sl = +s[2]));
    each(X[3], 3, (s) => (B[sqIdx(s)].sh = +s[2]));
    const D = (s) => [...s].map((x) => KEYS[+x]),
      TH = { l: "locked", a: "avail", c: "claimed" };
    return {
      phase: "play",
      board: B,
      turn: f[1],
      ep: f[3] === "-" ? null : sqIdx(f[3]),
      dei: { w: D(dw), b: D(db) },
      pw: { w: { ...P(pw), ...plus[0] }, b: { ...P(pb), ...plus[1] } },
      fallen,
      third: { w: TH[th[0]], b: TH[th[1]] },
      cap: { w: [], b: [] },
      log: [],
      moveNo: +f[5] || 1,
    };
  } catch (e) {
    return null;
  }
}
// what c's unused deity powers are worth in centipawns (ordinary chess can't see them)
function potList(T, c) {
  const pw = T.pw[c],
    B = T.board,
    mine = (t) => B.some((p) => p && p.c === c && p.t === t),
    out = [];
  for (const d of T.dei[c]) {
    if (d === "assassin" && !pw.assassin && mine("r")) out.push([d, 110, "ready"]);
    else if (d === "horse") {
      const h = pw.horse,
        ks = B.filter((p) => p && p.c === c && p.t === "n");
      if (!ks.length) continue;
      if (!h.act) out.push([d, 35, "asleep"]);
      else if (h.ch > 0 && (h.kid == null || ks.some((k) => k.id === h.kid))) out.push([d, 150, "ready"]);
      else if (h.ch === 0 && !h.ret && ks.some((k) => k.id === h.kid)) out.push([d, 50, "can recharge"]);
    } else if (d === "martyr" && !pw.martyr) {
      if (B.some((p) => p && p.c === c && p.t === "b" && p.caps > 0)) out.push([d, 110, "armed"]);
      else if (mine("b")) out.push([d, 45, "not armed yet"]);
    } else if (d === "escort" && !pw.escort && mine("r") && mine("k")) out.push([d, 60, "ready"]);
    else if (d === "cupid" && !pw.cupid && mine("q")) out.push([d, 120, "ready"]);
    else if (d === "joker" && pw.joker.left > 0 && B.some((p) => p && p.c === c && p.id === pw.joker.id))
      out.push([
        d,
        pw.joker.left * 45 + (pw.joker.rev ? 0 : 30),
        `${pw.joker.left} strike${pw.joker.left > 1 ? "s" : ""}${pw.joker.rev ? "" : ", hidden"}`,
      ]);
  }
  if (T.dei[c].includes("minstrel") && pw.minstrel.left > 0 && B.some((p) => p && p.c === c && p.mi))
    out.push(["minstrel", pw.minstrel.left * 30, `${pw.minstrel.left} ${pw.minstrel.left > 1 ? "stories" : "story"}`]);
  if (T.dei[c].includes("reficul") && !pw.reficul) {
    const f = (T.fallen || {})[c] || [];
    out.push(["reficul", 50 + Math.max(0, ...f.map((x) => VAL[x.t])) * 0.15, f.length ? "ready" : "nobody has fallen"]);
  }
  if (T.third[c] === "avail") out.push(["third", 110, "third deity unlocked"]);
  return out;
}
// what ordinary chess gets wrong about c's pieces: a shadow is soon gone, and a sleeper is helpless
const unreal = (T, c) =>
  T.board.reduce((a, p, i) => {
    if (!p || p.c !== c) return a;
    if (p.t === "k") {
      // asleep he can't run, and next to a Minstrel he soon may be
      const near = QN.some(([x, y]) => inB(R(i) + x, F(i) + y) && (T.board[I(R(i) + x, F(i) + y)] || {}).mi && T.board[I(R(i) + x, F(i) + y)].c !== c && T.pw[opp(c)].minstrel.left > 0);
      return a - (p.sl ? 120 + 60 * p.sl : near ? 90 : 0);
    }
    if (p.sh) a -= VAL[p.t] * (1 - 0.12 * p.sh);
    else if (p.sl) a -= VAL[p.t] * (attacked(T.board, i, opp(c)) ? (attacked(T.board, i, c) ? 0.25 : 0.5) : 0.12);
    return a;
  }, 0);
const pot = (T, c) => potList(T, c).reduce((a, x) => a + x[1], 0) + unreal(T, c);
const MATE = 50000;
// value for s of position X where the opponent is to move: ordinary search, plus powers, minus the strikes the opponent can make at once
async function revNode(X, s) {
  const o = opp(s),
    L = legal(X, o);
  if (!L.length) {
    const k = kingSq(X.board, o);
    if (k >= 0 && attacked(X.board, k, s)) return 100000;
    return X.board.some((p) => p && p.c === o && p.sl) ? quick(X, s) + 250 : 0;
  }
  const ord = L.filter((m) => ORDINARY.includes(m.type));
  let v;
  if (ord.length) {
    const ln = await sfRun(
      [
        "setoption name Skill Level value 20",
        "position fen " + fenOf(X, o),
        `go depth 11 movetime 1100 searchmoves ${ord
          .map((m) => uciOf(m))
          .concat(ord.filter((m) => m.promo).flatMap((m) => "rbn".split("").map((x) => uciOf(m, x))))
          .join(" ")}`,
      ],
      "bestmove",
    );
    const sc = parseScore(ln);
    v = sc == null ? quick(X, s) : -sc;
  } else v = quick(X, s) - 300; // only deity moves left for them
  if (Math.abs(v) >= MATE) return v;
  return v + pot(X, s) - pot(X, o) - 0.8 * deityRisk(X, s, true) + 0.35 * deityRisk(X, o, true);
}
// one position, deity-aware: Stockfish's best ordinary moves, re-checked when they wake a power or hit an armed Martyr, against the strongest deity moves
async function revPos(R, i, fen) {
  const T = unpk(fen, R.sts[i]),
    s = fen.split(" ")[1],
    o = opp(s),
    sg = s === "w" ? 1 : -1;
  const L = T ? legal(T, s) : null,
    ord = L ? L.filter((m) => ORDINARY.includes(m.type)) : null;
  const sm =
    ord && ord.length
      ? ` searchmoves ${ord
          .map((m) => uciOf(m))
          .concat(ord.filter((m) => m.promo).flatMap((m) => "rbn".split("").map((x) => uciOf(m, x))))
          .join(" ")}`
      : "";
  let sf = null,
    bm = null,
    pv = {};
  if (!L || ord.length) {
    const ln = await sfRun(
      [
        "setoption name Skill Level value 20",
        `setoption name MultiPV value ${T ? 3 : 1}`,
        "position fen " + fen,
        "go depth 14 movetime 4500" + sm,
      ],
      "bestmove",
    );
    if (sfFail) return null;
    for (const l of ln) {
      const x = / multipv (\d+) .*score (cp|mate) (-?\d+).* pv (\S+)/.exec(l);
      if (x && !/ (upper|lower)bound/.test(l))
        pv[x[1]] = {
          u: x[4],
          sc: x[2] === "cp" ? +x[3] : +x[3] > 0 ? 100000 - +x[3] * 100 : -100000 - +x[3] * 100,
        };
    }
    const b = (ln.find((l) => l.startsWith("bestmove")) || "").split(" ")[1] || "";
    bm = b && b !== "(none)" ? b : null;
    sf = pv[1] ? pv[1].sc : parseScore(ln);
  }
  const out = {
    ev: sf == null ? null : sg * sf,
    sf: sf == null ? null : sg * sf,
    best: bm,
    bx: null,
    gap: 0,
  };
  if (!T) return out;
  const find = (u) => ord.find((m) => uciOf(m, u[4]) === u);
  let bestV = -Infinity,
    bestM = null;
  if (sf != null) {
    bestV = Math.abs(sf) >= MATE ? sf : sf + pot(T, s) - pot(T, o) - 0.5 * deityRisk(T, s, true);
    bestM = bm ? { u: bm } : null;
    const m1 = bm && find(bm);
    if (m1) {
      const { info } = apply(T, m1, bm[4]);
      if (info.martyr || info.hsAct) {
        bestV = -Infinity;
        for (const k of ["1", "2", "3"]) {
          const x = pv[k],
            m = x && find(x.u);
          if (!m) continue;
          const v = await revNode(apply(T, m, x.u[4]).S, s);
          if (window.REV_DEBUG) console.log("recheck", x.u, "sf", x.sc, "deity-aware", Math.round(v));
          if (v > bestV) {
            bestV = v;
            bestM = { u: x.u };
          }
        }
      }
    }
  }
  const ordV = bestV;
  const sp = L.filter((m) => !ORDINARY.includes(m.type))
    .map((m) => {
      const X = apply(T, m).S;
      return { m, X, q: quick(X, s) + pot(X, s) - pot(X, o) - 0.8 * deityRisk(X, s, true) };
    })
    .sort((a, b) => b.q - a.q)
    .slice(0, 4);
  for (const c of sp) {
    const v = await revNode(c.X, s);
    if (v > bestV + (bestM && !bestM.m ? 15 : 0)) {
      bestV = v;
      bestM = { m: c.m };
    }
  }
  if (bestV === -Infinity) return out;
  out.ev = sg * Math.max(-100000, Math.min(100000, Math.round(bestV)));
  if (bestM && bestM.m) {
    const m = bestM.m,
      d = describe(m, T.board);
    out.best = uciOf(m);
    out.bx = { k: m.type, t: `${d.text}${d.fx ? ` (${d.fx})` : ""}` };
    out.gap = ordV === -Infinity ? 999 : Math.round(bestV - ordV);
  } else if (bestM) out.best = bestM.u;
  return out;
}
function revVal(R, i) {
  for (let j = i; j >= 0; j--) if (R.ev[j] != null) return R.ev[j];
  return 0;
}
function revCls(R, i) {
  const e = R.P[i];
  if (i + 1 >= R.done) return null;
  const s = e.c === "w" ? 1 : -1,
    wb = winP(s * revVal(R, i)),
    wa = winP(s * revVal(R, i + 1)),
    drop = wb - wa;
  const acc = Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * Math.max(0, drop)) - 3.1669));
  const bx = R.bx && R.bx[i],
    isBest =
      !!R.best[i] &&
      e.mv.f != null &&
      R.best[i].slice(0, 4) === NAME(e.mv.f) + NAME(e.mv.t) &&
      (bx ? bx.k === e.mv.k : ORDINARY.includes(e.mv.k));
  // a "sacrifice": ordinary chess says material was thrown away, but with the deity powers the move holds up
  const rb = R.sf && R.sf[i],
    ra = R.sf && R.sf[i + 1],
    sac =
      ORDINARY.includes(e.mv.k) &&
      rb != null &&
      ra != null &&
      Math.abs(rb) < MATE &&
      Math.abs(ra) < MATE &&
      s * (ra - rb) <= -150 &&
      drop < 3;
  const tie = !isBest && ORDINARY.includes(e.mv.k) && drop <= 0 && !(bx && R.gap && R.gap[i] >= 50);
  const k =
    e.mv.k === "claim"
      ? "claim"
      : !ORDINARY.includes(e.mv.k) && (drop <= -5 || (isBest && R.gap && R.gap[i] >= 50))
        ? "divine"
        : sac
          ? "sac"
          : isBest || tie
            ? "best"
            : drop < 2
              ? "exc"
              : drop < 10
                ? "good"
                : drop < 20
                  ? "inac"
                  : drop < 30
                    ? "mist"
                    : "blun";
  return { k, acc: ["best", "divine", "sac"].includes(k) ? 100 : acc, drop };
}
