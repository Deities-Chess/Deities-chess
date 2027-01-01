// Deities Chess · Random puzzles
/* ---------- random puzzles: built on the device for every deity, and checked so that the deity power is the only answer.
   Each deity has its own level: every puzzle you solve without a hint makes the next one harder (more pieces, more tempting wrong moves). ---------- */
const GFAM = {
  assassin: ["assassin"],
  horse: ["horse"],
  cupid: ["cupid", "intercept"],
  joker: ["joker", "jstep"],
  martyr: ["normal"],
  escort: ["escort"],
  minstrel: ["story"],
  reficul: ["shadow"],
};
const GMAX = 12;
function mrng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const GVAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
// how hard a level should be: at least this many tempting wrong moves and pieces on the board
const GK = { minstrel: 0.4, reficul: 0.6, assassin: 0.9, horse: 0.4, martyr: 0.45, escort: 0.45, cupid: 0.5, joker: 0.5 };
const gNeed = (lv, d) => ({ decoy: Math.floor((lv - 1) * (GK[d] || 0.5)), pieces: 5 + Math.floor(lv * 0.6) });
// the moves of the side to move that end the game at once
const gMates = (T) => gen(T, T.turn).filter((m) => {
  const { S: U } = apply(T, m, "q"),
    o = opp(T.turn);
  return attacked(U.board, kingSq(U.board, o), T.turn) && !attacked(U.board, kingSq(U.board, T.turn), o) && !legal(U, o).length;
});
// whether m ends the game with the next move, whatever the other side answers
function gForces(T, m) {
  const c = T.turn,
    U = apply(T, m, "q").S,
    o = opp(c);
  if (attacked(U.board, kingSq(U.board, c), o)) return false;
  const L = legal(U, o);
  return !!L.length && L.every((r) => gMates(apply(U, r, "q").S).length);
}
function genTry(d, rnd, lv) {
  lv = lv || 1;
  const ri = (n) => Math.floor(rnd() * n),
    pk = (a) => a[ri(a.length)],
    P = {};
  const put = (c, t, r, f) => {
    if (r < 0 || r > 7 || f < 0 || f > 7) return false;
    const k = I(r, f);
    if (P[k] || (t === "p" && (r === 0 || r === 7))) return false;
    P[k] = c + t;
    return k;
  };
  const near = (r, f, dr, df) => [r + ri(2 * dr + 1) - dr, f + ri(2 * df + 1) - df];
  const KN = [
    [1, 2],
    [2, 1],
    [-1, 2],
    [-2, 1],
    [1, -2],
    [2, -1],
    [-1, -2],
    [-2, -1],
  ];
  const extraB = ri(2) + Math.floor(lv / 3),
    extraW = ri(2) + Math.floor(lv / 4);
  let jk = null,
    mi = null,
    fell = null,
    caps = null,
    esc = d === "escort";
  if (esc) {
    // White's king is in check on its back rank, boxed in by its own pawns; a rook somewhere on its file or rank is the way out
    const wf = ri(8);
    put("w", "k", 7, wf);
    for (const df of [-1, 0, 1]) put("w", "p", 6, wf + df);
    const side = wf < 4 ? 1 : -1;
    let ok = false;
    for (let k = 0; k < 8 && !ok; k++)
      ok = put("b", pk(["r", "q", "r"]), 7, wf + side * (2 + ri(5))) !== false;
    if (!ok) return null;
    ok = false;
    for (let k = 0; k < 10 && !ok; k++)
      ok = (rnd() < 0.6 ? put("w", "r", 1 + ri(4), wf) : put("w", "r", 7, wf - side * (2 + ri(4)))) !== false;
    if (!ok) return null;
    if (lv >= 4 && rnd() < 0.6) for (let k = 0; k < 8 && !put("w", "r", 1 + ri(5), ri(8)); k++);
    for (let k = 0; k < 30; k++) {
      if (put("b", "k", ri(3), ri(8)) !== false) break;
    }
    for (let j = 2 + extraB + Math.floor(lv / 2); j-- > 0;) {
      const t = pk(["r", "b", "n", "q", "p", "b", "n"]);
      for (let k = 0; k < 8 && !put("b", t, ri(6), ri(8)); k++);
    }
    for (let j = extraW; j-- > 0;) {
      const t = pk(["n", "b", "p"]);
      for (let k = 0; k < 8 && !put("w", t, 2 + ri(5), ri(8)); k++);
    }
  } else {
    let kf = ri(8),
      kr = rnd() < 0.85 ? 0 : 1;
    if (d === "reficul") {
      // one of the fallen looks straight at the king from its starting square
      const H = [["Q", 3], ["R", 0], ["R", 7], ["B", 2], ["B", 5], ["Q", 3]],
        [t, f] = pk(H),
        [dr, df] = pk(t === "Q" ? [[-1, 0], [-1, 1], [-1, -1]] : t === "R" ? [[-1, 0]] : [[-1, 1], [-1, -1]]),
        far = 3 + ri(5);
      kr = 7 + dr * far;
      kf = f + df * far;
      if (kr < 0 || kf < 0 || kf > 7) return null;
      fell = [t + NAME(I(7, f))];
      for (let k = 1; k < far; k++) P[I(7 + dr * k, f + df * k)] = "x";
      // from level 2 on, one of White's own men mostly stands on that square
      P[I(7, f)] = rnd() < (lv < 2 ? 0 : 0.8) ? "w" + pk(["n", "b", "r", "n"]) : "x";
    }
    put("b", "k", kr, kf);
    let jland = null;
    if (d === "joker") {
      const sd = pk([-1, 1]);
      if (kf + sd < 0 || kf + sd > 7) return null;
      jland = I(kr + 1, kf + sd);
      P[jland] = "x";
    }
    let tq = null;
    if (d === "martyr") {
      const s = pk([-1, 1]);
      if (kf + s < 0 || kf + s > 7) return null;
      tq = [kr + 1, kf + s, s];
      put("b", pk(["p", "p", "n", "b"]), kr + 1, kf + s);
    }
    for (const df of [-1, 0, 1]) if (rnd() < 0.6) put("b", "p", kr + 1, kf + df);
    if (d === "martyr")
      for (const df of [-1, 1]) if (rnd() < 0.7) put("b", pk(["r", "n", "b", "q"]), kr, kf + df);
    if (rnd() < 0.35) put("b", "p", kr + 2, kf + (ri(3) - 1));
    for (let j = ri(3) + extraB; j-- > 0;) {
      const t = pk(["n", "b", "r", "q", "p"]);
      for (let k = 0; k < 6 && !put("b", t, ...near(kr + 1, kf, 2, 3)); k++);
    }
    if (rnd() < 0.6) for (let k = 0; k < 6 && !put("b", pk(["r", "q", "b", "n"]), ri(8), ri(8)); k++);
    // the piece that carries the deity, placed where it can matter
    if (d === "assassin") {
      for (let k = 0; k < 20; k++) {
        const a = rnd() < 0.5 ? put("w", "r", kr, ri(8)) : put("w", "r", 2 + ri(6), kf);
        if (a !== false) break;
      }
      if (rnd() < 0.6)
        for (let k = 0; k < 6 && !put(pk(["w", "b"]), pk(["p", "b", "n"]), ...near(kr + 2, kf, 2, 2)); k++);
      if (lv >= 5 && rnd() < 0.5) for (let k = 0; k < 8 && !put("w", "r", ri(8), ri(8)); k++);
    }
    if (d === "horse") {
      // a white line piece aims at the king through a black blocker; the knight's double strike removes the blocker
      const lines = [[1, 0]];
      if (kr === 0) lines.push([0, 1], [0, -1]);
      if (kf < 6) lines.push([1, 1]);
      if (kf > 1) lines.push([1, -1]);
      const [dr, df] = pk(lines),
        dist = 1 + ri(3),
        br = kr + dr * dist,
        bf = kf + df * dist;
      if (put("b", pk(["p", "n", "b", "p"]), br, bf) === false) return null;
      let ok = false;
      for (let k = 0; k < 8 && !ok; k++) {
        const rr = br + dr * (1 + ri(3)),
          ff = bf + df * (1 + ri(3));
        if (rr > 7 || ff < 0 || ff > 7) break;
        ok = put("w", dr && df ? pk(["b", "q"]) : pk(["r", "q"]), rr, ff) !== false;
      }
      if (!ok) return null;
      const [a1, b1] = pk(KN),
        Lr = br + a1,
        Lf = bf + b1;
      if (put("b", pk(["p", "n", "b", "r"]), Lr, Lf) === false) return null;
      const [a2, b2] = pk(KN);
      if (put("w", "n", Lr + a2, Lf + b2) === false) return null;
      if (lv >= 4 && rnd() < 0.5) for (let k = 0; k < 8 && !put("w", "n", ...near(kr + 3, kf, 3, 3)); k++);
    }
    if (d === "minstrel") {
      // he stands next to the king, or next to somebody who guards him
      let q = [kr, kf];
      if (rnd() < 0.45) {
        const g = Object.keys(P).filter((k) => P[k] !== "bk" && P[k][0] === "b").map(Number);
        if (g.length) q = ((k) => [R(k), F(k)])(pk(g));
      }
      mi = false;
      for (let k = 0; k < 10 && mi === false; k++) mi = put("w", "p", ...near(...q, 1, 1));
      if (mi === false) return null;
      for (let j = 1 + ri(2); j-- > 0;) for (let k = 0; k < 8 && !put("w", pk(["q", "r", "r"]), 1 + ri(7), ri(8)); k++);
    }
    if (d === "cupid") {
      for (let k = 0; k < 20 && !put("w", "q", 2 + ri(6), ri(8)); k++);
    }
    if (d === "joker") {
      delete P[jland];
      const lf = F(jland),
        ds = pk([-1, 1]),
        jf = lf - ds;
      if (jf < 0 || jf > 7) return null;
      jk = put("w", "p", kr + 2, jf);
      if (jk === false) return null;
      if (rnd() < 0.5) put("b", pk(["p", "n", "b", "r"]), kr + 2, lf);
      // something of White's guards the landing square, so the king can't just take the Jester
      for (let k = 0; k < 8; k++) {
        const t = pk(["n", "b", "r"]),
          lr = kr + 1;
        let ok;
        if (t === "n") {
          const o = pk([
            [1, 2],
            [2, 1],
            [2, -1],
            [1, -2],
            [-1, 2],
            [-1, -2],
          ]);
          ok = put("w", "n", lr + o[0], lf + o[1]);
        } else if (t === "b") {
          const g = 2 + ri(3),
            e = pk([-1, 1]);
          ok = put("w", "b", lr + g, lf + e * g);
        } else ok = put("w", "r", lr + 2 + ri(4), lf);
        if (ok !== false) break;
      }
      if (lv >= 4) for (let k = 0; k < 6 && !put("w", "p", kr + 2 + ri(3), ri(8)); k++);
    }
    if (d === "martyr") {
      // an armed bishop takes on the king's diagonal with check; the guard behind it means only a piece can take it back
      const [tr, tf, s] = tq,
        g = 1 + ri(4),
        b = put("w", "b", tr + g, tf + s * g);
      if (b === false) return null;
      caps = [NAME(b)];
      for (let k = 0; k < 8; k++) {
        const t = pk(["n", "r", "q", "p"]);
        let ok;
        if (t === "n") {
          const o = pk(KN);
          ok = put("w", "n", tr + o[0], tf + o[1]);
        } else if (t === "p") ok = put("w", "p", tr + 1, tf + pk([-1, 1]));
        else ok = put("w", t, tr + 2 + ri(4), tf);
        if (ok !== false) break;
      }
      if (lv >= 3 && rnd() < 0.6) for (let k = 0; k < 8 && !put("w", "b", ri(8), ri(8)); k++);
    }
    for (let j = 1 + ri(3) + extraW; j-- > 0;) {
      const t = pk(d === "cupid" ? ["r", "b", "n", "p"] : ["q", "r", "b", "n", "p", "r", "b"]);
      for (let k = 0; k < 8 && !put("w", t, ...near(kr + 2, kf, 3, 4)); k++);
    }
    for (let k = 0; k < 30; k++) {
      const r = 5 + ri(3),
        f = ri(8);
      if (Math.max(Math.abs(r - kr), Math.abs(f - kf)) > 2 && put("w", "k", r, f) !== false) break;
    }
    if (!Object.values(P).includes("wk")) return null;
  }
  for (const k in P) if (P[k] === "x") delete P[k];
  const pcs = Object.entries(P)
    .map(([k, v]) => v[0] + v[1].toUpperCase() + NAME(+k))
    .join(" ");
  const L = { pcs, dei: { w: [d] }, jk: jk != null ? NAME(jk) : null, ha: d === "horse", mi: mi == null ? null : NAME(mi), fell: fell && fell.join(" "), caps, lv };
  const T = mkPos(L);
  if (jk != null && !T.board[jk]) return null;
  const n = T.board.filter(Boolean).length;
  if (n > 13 + lv) return null;
  const wk = kingSq(T.board, "w"),
    bk = kingSq(T.board, "b");
  if (wk < 0 || bk < 0 || attacked(T.board, bk, "w")) return null;
  const inChk = attacked(T.board, wk, "b");
  if (inChk !== esc) return null;
  const T2 = JSON.parse(JSON.stringify(T));
  T2.turn = "b";
  if (!esc && legal(T2, "b").length < 2) return null;
  let decoy = 0,
    sol;
  if (esc) {
    // every legal move is an Escort ride, and only one of them is safe
    const L2 = legal(T, "w");
    if (L2.length !== 1 || L2[0].type !== "escort") return null;
    decoy =
      gen(T, "w").filter((m) => m.type === "escort").length -
      1 +
      Math.min(3, gen(T, "w").filter((m) => m.from === wk).length - 1);
    sol = [{ f: NAME(L2[0].from), t: NAME(L2[0].to), k: "escort" }];
  } else if (d === "minstrel") {
    // the story first, and mate with the next move; nothing else may be as fast
    if (gMates(T).length) return null;
    const all = legal(T, "w"),
      tell = all.filter((m) => m.type === "story");
    if (!tell.length || n > 9 + lv) return null;
    const good = tell.filter((m) => gForces(T, m));
    if (good.length !== 1 || all.some((m) => m.type !== "story" && gForces(T, m))) return null;
    const m = good[0],
      U = apply(T, m).S,
      rep = legal(U, "b"),
      // Black answers with the move that leaves White the fewest ways to win
      r = rep.map((r) => [r, gMates(apply(U, r, "q").S).length, U.board[r.to] ? 1 : 0]).sort((a, b) => a[1] - b[1] || b[2] - a[2])[0];
    decoy = tell.length - 1 + all.filter((x) => x.type !== "story" && attacked(apply(T, x).S.board, bk, "w")).length;
    sol = [{ f: NAME(m.from), t: NAME(m.to), k: "story" }, { opp: 1, f: NAME(r[0].from), t: NAME(r[0].to), k: r[0].type }, ((x) => ({ f: NAME(x.from), t: NAME(x.to), mate: 1 }))(gMates(apply(U, r[0], "q").S)[0])];
    L.king = T.board[m.to].t === "k";
  } else if (d === "reficul") {
    // two moves: the call and then mate, or a move that clears the square and then the call with mate
    if (n > 9 + lv || gMates(T).length) return null;
    const home = SQ(fell[0].slice(1)),
      all = legal(T, "w"),
      shut = !!T.board[home],
      good = all.filter((m) => (shut ? m.from === home : m.type === "shadow")).filter((m) => gForces(T, m));
    if (good.length !== 1 || all.some((m) => m !== good[0] && gForces(T, m))) return null;
    const m = good[0],
      U = apply(T, m, "q").S;
    if (m.promo) return null;
    // Black answers with the move that leaves White the fewest ways to win
    const r = legal(U, "b").map((r) => [r, gMates(apply(U, r, "q").S), U.board[r.to] ? 1 : 0]).sort((a, b) => a[1].length - b[1].length || b[2] - a[2]);
    // without Reficul it must not work
    if (shut && !r.some((x) => x[1].every((y) => y.type === "shadow"))) return null;
    const a = (shut && r.find((x) => x[1].every((y) => y.type === "shadow"))) || r[0],
      e = a[1][0];
    decoy = all.filter((x) => x !== m && attacked(apply(T, x, "q").S.board, bk, "w")).length;
    sol = [{ f: NAME(m.from), t: NAME(m.to), k: m.type }, { opp: 1, f: NAME(a[0].from), t: NAME(a[0].to), k: a[0].type }, { f: NAME(e.from), t: NAME(e.to), mate: 1, ...(e.type === "shadow" ? { k: "shadow" } : {}) }];
    L.shut = shut;
  } else {
    const mates = [],
      good = [];
    for (const m of gen(T, "w")) {
      const { S: U, info } = apply(T, m);
      const k = kingSq(U.board, "w");
      if (k < 0 || attacked(U.board, k, "b")) continue;
      const b = kingSq(U.board, "b");
      if (b < 0) continue;
      const chk = attacked(U.board, b, "w"),
        fam =
          d === "martyr" ? T.board[m.from].t === "b" && info.victims.length > 0 : GFAM[d].includes(m.type);
      U.turn = "b";
      const rep = chk || d === "martyr" ? legal(U, "b") : null;
      if (chk && !rep.length) {
        const tw = mates.find(
          (x) => x.from === m.from && x.to === m.to && GFAM[d].includes(x.type) && fam && d !== "horse",
        );
        if (tw) {
          tw.both = true;
          continue;
        }
        mates.push(m);
        if (mates.length > 1) return null;
        continue;
      }
      if (d === "martyr") {
        const q = U.board[m.to];
        // forced: every Black reply takes the still-armed bishop with a piece (not the king, not a pawn), and the Martyr takes that piece down too
        if (
          q &&
          q.t === "b" &&
          q.caps > 0 &&
          info.victims.length &&
          rep.length &&
          rep.every((r) => r.to === m.to && U.board[r.from].t !== "k" && U.board[r.from].t !== "p")
        ) {
          good.push({ m, rep: rep.map((r) => [r.from, GVAL[U.board[r.from].t]]) });
          if (good.length > 1) return null;
          continue;
        }
      }
      if (chk || fam) decoy++;
    }
    if (d === "martyr") {
      if (mates.length || good.length !== 1) return null;
      const { m, rep } = good[0];
      rep.sort((a, b) => a[1] - b[1]);
      sol = [
        { f: NAME(m.from), t: NAME(m.to) },
        { opp: 1, f: NAME(rep[0][0]), t: NAME(m.to) },
      ];
    } else {
      if (mates.length !== 1 || !GFAM[d].includes(mates[0].type) || mates[0].promo) return null;
      const m = mates[0];
      sol = [
        {
          f: NAME(m.from),
          t: NAME(m.to),
          k: m.both ? undefined : m.type,
          x: m.extra != null ? NAME(m.extra) : undefined,
        },
      ];
    }
  }
  L.sol = sol;
  L.decoy = decoy;
  L.n = n;
  L.score = decoy * 2 + n;
  return L;
}
const GTXT = {
  assassin: {
    t: "Assassin strike",
    goal: "White to move and mate in one, with a deity power.",
    text: "<p>Your Assassin rook may pass through one piece on its way, friend or foe.</p>",
    hint: (s) => `The rook on ${s.f} has a path that only looks blocked.`,
  },
  horse: {
    t: "Horse Smith strike",
    goal: "White to move and mate in one, with a deity power.",
    text: "<p>Your Horse Smith is awake: a knight may capture twice in one move.</p>",
    hint: (s) => `Look at the knight on ${s.f}.`,
  },
  cupid: {
    t: "Cupid’s arrow",
    goal: "White to move and mate in one, with a deity power.",
    text: "<p>Cupid can turn an enemy pawn in your queen’s lines into your own.</p>",
    hint: (s) => `Which black pawn could the queen on ${s.f} seduce?`,
  },
  joker: {
    t: "The Jester’s move",
    goal: "White to move and mate in one, with a deity power.",
    text: "<p>Your Jester (gold badge) may strike sideways or step one square diagonally forward.</p>",
    hint: (s) => `It is the pawn on ${s.f}.`,
  },
  martyr: {
    t: "The Martyr’s bait",
    goal: "White to move: win material with the Martyr.",
    text: "<p>Your bishop with the gold badge is an armed Martyr: whatever captures it is removed too. A capture keeps it armed.</p>",
    hint: (s) => `Capture with the bishop on ${s.f}, with check, where only a piece can take it back.`,
  },
  escort: {
    t: "Escort escape",
    goal: "Your king is in check. Find the only escape.",
    text: "<p>Your Royal Escort lets the king ride with a friendly rook and land behind it or in front of it. Only one landing square is safe.</p>",
    hint: (s) => `The king rides from ${s.f}. Check which landing squares Black controls.`,
  },
};
Object.assign(GTXT, {
  minstrel: {
    t: "The Minstrel’s Story",
    goal: "White to move: a story first, then mate with the next move.",
    text: `<p>Your Minstrel can put any enemy piece next to him to sleep for ${SLEEP} moves, even the king. Who sleeps can’t move, capture or guard anything.</p>`,
    hint: (s) => `He stands on ${s.f}. Who of his neighbours must not wake?`,
  },
  reficul: {
    t: "Out of the shadows",
    goal: "White to move: mate in two.",
    text: (L) => `<p>The last piece you lost is the ${{ Q: "queen", R: "rook", B: "bishop" }[L.fell[0]]} that began on ${L.fell.slice(1)}. ${L.shut ? "One of your own pieces stands there now, so its shadow can’t come yet." : "Its violet shadow waits there: click it to call it back."}</p>`,
    hint: (s, L) => (L.shut ? `Clear ${L.fell.slice(1)}, but with the right move. Then the shadow can come.` : "Call the shadow first. It doesn’t have to give check at once."),
  },
});
const GAFTER = {
  reficul: "Mate! A piece that was already lost has decided the game.",
  minstrel: "Mate! Nobody could help a king whose guard, or who himself, was fast asleep.",
  martyr: "Black had to take the bishop, and the Martyr took the capturer down with it.",
  escort: "The king rode to the only safe square.",
};
function gLevels() {
  const d = puzDone();
  return Object.assign({ assassin: 1, horse: 1, martyr: 1, escort: 1, cupid: 1, joker: 1, minstrel: 1, reficul: 1 }, d.lv || {});
}
function gDress(L, d) {
  const g = GTXT[d];
  return Object.assign(L, {
    id: "g",
    d,
    t: g.t,
    goal: g.goal,
    text: typeof g.text === "string" ? g.text : g.text(L),
    hint: g.hint(L.sol[0], L),
    after: GAFTER[d] || "Mate! Only the deity power does it here: no ordinary move mates.",
  });
}
function genPuzzle(d, seed, budget, lv) {
  const rnd = mrng(seed),
    need = gNeed(lv || 1, d);
  let best = null;
  for (let n = 0; n < budget; n++) {
    const L = genTry(d, rnd, lv);
    if (!L) continue;
    if (L.decoy >= need.decoy && L.n >= need.pieces) return gDress(L, d);
    if (!best || L.score > best.score) best = L;
  }
  return best ? gDress(best, d) : null;
}
