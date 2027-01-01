// Deities Chess · Reficul (computer opponent)
/* ---------- computer opponent (Stockfish) ---------- */
let sfw = null,
  sfQ = Promise.resolve(),
  sfLis = null,
  sfFail = false,
  botBusy = false,
  botAct = false,
  botGen = 0,
  botTok = null;
// Elo for each Stockfish Skill Level, from Stockfish's own calibration (approximate)
const SKE = [
  1350, 1440, 1570, 1730, 1950, 2200, 2380, 2520, 2620, 2710, 2790, 2850, 2910, 2960, 3010, 3060, 3100, 3140,
  3180, 3210, 3250,
];
const lvToElo = (l) => SKE[Math.max(0, Math.min(20, l | 0))];
function eloCfg(e) {
  e = Math.max(500, Math.min(3500, +e || 1500));
  let lv = 0;
  for (let i = 0; i <= 20; i++) if (SKE[i] <= e) lv = i;
  const f = e < 1350 ? 0 : e >= 3250 ? 20 : lv + (e - SKE[lv]) / (SKE[lv + 1] - SKE[lv]);
  return {
    elo: e,
    lv,
    f,
    mt: e > 3250 ? Math.round(2050 + (e - 3250) * 12) : 250 + lv * 90,
    ev: e > 3250 ? 360 : 110 + lv * 12,
    blunder: e < 1350 ? Math.min(0.5, 0.5 * Math.pow((1350 - e) / 850, 1.2)) : 0,
  };
}
const ELN = (e) =>
  e < 800
    ? "Beginner"
    : e < 1200
      ? "Novice"
      : e < 1600
        ? "Casual"
        : e < 2000
          ? "Club player"
          : e < 2400
            ? "Expert"
            : e < 2800
              ? "Master"
              : e < 3200
                ? "Grandmaster"
                : "Superhuman";
const botElo = (b) => (b ? (b.elo ?? lvToElo(b.lvl)) : 1500);
// the bosses of the campaign are no masters: they need less time for a move, so the battle keeps its pace
const botE = () => {
  const E = eloCfg(botElo(S.bot));
  return S.camp ? { ...E, mt: Math.min(E.mt, 160), ev: Math.min(E.ev, 60) } : E;
};
let botCfg = { me: "w", elo: 1500, chaos: false, who: "ud", ghost: false, trap: false };
try {
  const v = JSON.parse(localStorage.getItem("dc-bot") || "null");
  if (v && typeof v === "object")
    botCfg = {
      me: ["w", "b", "r"].includes(v.me) ? v.me : "w",
      elo:
        Math.round(
          Math.max(
            500,
            Math.min(3500, v.elo != null ? +v.elo || 1500 : v.lvl != null ? lvToElo(+v.lvl) : 1500),
          ) / 100,
        ) * 100,
      chaos: !!v.chaos,
      who: v.who === "jester" ? "jester" : "ud",
      ghost: !!v.ghost,
      trap: !!v.trap,
    };
} catch (e) {}
const LVN = (l) =>
  l <= 3
    ? "Beginner"
    : l <= 7
      ? "Casual"
      : l <= 11
        ? "Club player"
        : l <= 15
          ? "Strong"
          : l <= 19
            ? "Expert"
            : "Maximum";
// Stockfish runs in a worker from js/vendor/stockfish.js. A copy opened straight from the disk (file://)
// may not start workers from files, so there the engine file is read in with a script tag and its code is started in a worker from memory.
// Some browsers refuse workers altogether, or a worker falls silent. The game never waits long for one: it starts the
// engine again, then runs it on the page itself, and at last plays without it (sfTry counts the attempts).
let sfTry = 0;
const SF_WORKERS = 2; // attempts with a worker before the engine moves to the page
// the engine's code as a function, for a worker made from memory or for the page itself
function sfCode(ok, bad) {
  if (window.dcStockfishEngine) return ok();
  const t = document.createElement("script");
  t.src = "js/vendor/stockfish.js";
  t.onload = ok;
  t.onerror = bad;
  document.head.appendChild(t);
}
function sfMake() {
  const own = sfTry >= SF_WORKERS;
  if (!own)
    if (/^https?:$/.test(location.protocol) && !window.dcStockfishEngine) return new Worker("js/vendor/stockfish.js?v=" + APPV);
  let real = null,
    dead = false;
  const q = [],
    stub = {
      onmessage: null,
      onerror: null,
      postMessage: (m) => (real ? real.postMessage(m) : q.push(m)),
      terminate: () => {
        dead = true;
        if (real && real.terminate) real.terminate();
      },
    };
  // told later, so that whoever asked for the engine is already listening
  const fail = (e) => setTimeout(() => !dead && stub.onerror && stub.onerror(e), 0);
  const boot = () => {
    if (dead) return;
    try {
      if (own) {
        real = window.dcStockfishEngine()();
        real.onmessage = (l) => !dead && stub.onmessage && stub.onmessage({ data: l });
      } else {
        const src = `(${window.dcStockfishEngine})()`;
        real = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
        real.onmessage = (e) => !dead && stub.onmessage && stub.onmessage(e);
        real.onerror = fail;
      }
      q.splice(0).forEach((m) => real.postMessage(m));
    } catch (e) {
      real = null;
      fail(e);
    }
  };
  sfCode(boot, fail);
  return stub;
}
function sfStart() {
  if (sfw || sfFail) return;
  try {
    const w = (sfw = sfMake());
    w.onmessage = (e) => {
      if (w === sfw && sfLis) sfLis(String(e.data));
    };
    w.onerror = () => {
      if (w === sfw) sfLost();
    };
    sfRun(["uci"], "uciok");
    sfRun(["isready"], "readyok");
  } catch (e) {
    sfLost();
  }
}
// the engine is gone or silent: whoever waits for it goes on without an answer, and the next way to run it is tried
function sfLost() {
  const w = sfw,
    end = sfEnd;
  sfw = sfLis = sfEnd = null;
  try {
    if (w) w.terminate();
  } catch (e) {}
  if (++sfTry > SF_WORKERS) sfFail = true;
  else sfStart();
  if (end) end();
}
let sfEnd = null;
function sfRun(cmds, end) {
  if (cmds.some((x) => x.startsWith("go")) && !cmds.some((x) => x.includes("MultiPV")))
    cmds = ["setoption name MultiPV value 1", ...cmds];
  if (sfFail || !sfw) return Promise.resolve([]);
  const mt = +(/movetime (\d+)/.exec(cmds.join(" ")) || [0, 0])[1];
  return (sfQ = sfQ.then(
    () =>
      new Promise((res) => {
        const lines = [];
        if (sfFail || !sfw) return res(lines);
        const done = () => {
          clearTimeout(to);
          sfLis = sfEnd = null;
          res(lines);
        };
        const to = setTimeout(sfLost, mt + 5000);
        sfEnd = done;
        sfLis = (l) => {
          lines.push(l);
          if (l.startsWith(end)) done();
        };
        for (const c of cmds) sfw.postMessage(c);
      }),
  ));
}
function botStop() {
  botGen++;
  botBusy = false;
  if (sfw)
    try {
      sfw.postMessage("stop");
    } catch (e) {}
}
// ordinary chess does not know sleep: a sleeping piece that would give check is shown to the engine as the
// strongest piece that gives none from there
function dormant(T, i) {
  const p = T.board[i],
    k = kingSq(T.board, opp(p.c)),
    B = T.board.map((x, j) => (j === i || !x || x.c !== p.c ? x : { ...x, sl: 1 }));
  for (const t of [p.t, "r", "b", "n", ...(R(i) % 7 ? ["p"] : [])]) {
    B[i] = { t, c: p.c };
    if (k < 0 || !attacked(B, k, p.c)) return t;
  }
  return p.t;
}
function fenOf(T, stm) {
  const B = T.board;
  let f = "";
  for (let r = 0; r < 8; r++) {
    let e = 0;
    for (let c = 0; c < 8; c++) {
      const p = B[I(r, c)];
      if (!p) {
        e++;
        continue;
      }
      if (e) {
        f += e;
        e = 0;
      }
      const t = p.sl ? dormant(T, I(r, c)) : p.t;
      f += p.c === "w" ? t.toUpperCase() : t;
    }
    if (e) f += e;
    if (r < 7) f += "/";
  }
  const ok = (sq, t, c) => {
    const p = B[sq];
    return p && p.t === t && p.c === c && !p.moved;
  };
  let cs = "";
  if (ok(60, "k", "w")) {
    if (ok(63, "r", "w")) cs += "K";
    if (ok(56, "r", "w")) cs += "Q";
  }
  if (ok(4, "k", "b")) {
    if (ok(7, "r", "b")) cs += "k";
    if (ok(0, "r", "b")) cs += "q";
  }
  return `${f} ${stm} ${cs || "-"} ${T.ep != null ? NAME(T.ep) : "-"} 0 ${T.moveNo}`;
}
const uciOf = (m, pr) => NAME(m.from) + NAME(m.to) + (m.promo ? pr || "q" : "");
function parseScore(lines) {
  let sc = null;
  for (const l of lines) {
    const m = / score (cp|mate) (-?\d+)/.exec(l);
    if (m && !/ (upper|lower)bound/.test(l))
      sc = m[1] === "cp" ? +m[2] : +m[2] > 0 ? 100000 - +m[2] * 100 : -100000 - +m[2] * 100;
  }
  return sc;
}
const VAL = { p: 100, n: 300, b: 310, r: 500, q: 900, k: 0 };
function quick(T, c) {
  let v = 0;
  for (const p of T.board) if (p) v += (p.c === c ? 1 : -1) * VAL[p.t] * (p.sh ? 0.08 * p.sh : 1);
  return v;
}
async function evalFor(T, c) {
  // score of position T (opponent to move) from c's point of view
  const o = opp(c),
    L = legal(T, o);
  if (!L.length) {
    const k = kingSq(T.board, o);
    if (k >= 0 && attacked(T.board, k, c)) return 99999;
    return T.board.some((p) => p && p.c === o && p.sl) ? quick(T, c) + 250 : 0;
  }
  // ordinary chess lets a sleeping king run away: here the mates against him are looked for one by one
  if (T.board[kingSq(T.board, c)].sl && L.some((m) => mates(T, m))) return -99999;
  if (sfFail) return quick(T, c);
  const ln = await sfRun(
    ["setoption name Skill Level value 20", `position fen ${fenOf(T, o)}`, `go movetime ${botE().ev}`],
    "bestmove",
  );
  const sc = parseScore(ln);
  return sc == null ? quick(T, c) : -sc;
}
const gauss = () => {
  let u = 0,
    v = 0;
  while (!u) u = Math.random();
  while (!v) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};
// What the opponent could win next move with a deity power that ordinary chess (and so Stockfish) cannot see,
// minus what we could take back. A hidden Jester is not known to the bot, so it is ignored, like a human would have to.
const ABIL = ["cupid", "assassin", "horse", "joker", "intercept"];
function deityRisk(T, c, all) {
  const o = opp(c);
  if (!KEYS.some((d) => has(T, o, d))) return 0;
  let worst = 0;
  for (const m of gen(T, o)) {
    if (!ABIL.includes(m.type)) continue;
    if (m.type === "joker" && !T.pw[o].joker.rev && !all) continue;
    const B = T.board;
    let g = 0;
    if (m.type === "cupid") g = VAL.p * 2;
    else if (m.type === "horse")
      g = m.extra != null && B[m.extra] && B[m.extra].c === c ? VAL[B[m.extra].t] : 0; // the first capture is ordinary chess
    else for (const q of [m.to, m.cap, m.extra]) if (q != null && B[q] && B[q].c === c) g += VAL[B[q].t];
    if (g <= worst) continue;
    const T2 = apply(T, m).S,
      k = kingSq(T2.board, o);
    if (k < 0 || attacked(T2.board, k, c)) continue; // illegal for them
    const st = T2.board[m.to];
    let back = 0;
    if (st && st.c === o && st.t !== "k" && attacked(T2.board, m.to, c)) back = VAL[st.t] * 0.9;
    const net = g - Math.min(back, g * 0.95);
    if (net > worst) worst = net;
  }
  return worst;
}
// the position after c claims or recharges a third deity (the turn passes)
function simClaim(T0, c, d, re) {
  const T = JSON.parse(JSON.stringify({ ...T0, hist: [], log: [] })),
    p = T.pw[c];
  if (re) {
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
      if (!T.board.some((x) => x && x.c === c && x.mi)) p.minstrel.id = null;
    }
    if (d === "joker") {
      p.joker.left = 3;
      if (!T.board.some((x) => x && x.c === c && x.id === p.joker.id)) {
        p.joker.id = null;
        p.joker.rev = false;
      }
    }
  } else T.dei[c].push(d);
  if (d === "minstrel" && p.minstrel.id == null) {
    const q = T.board.filter((x) => canPick(T, c, d, x))[0];
    if (q) ((p.minstrel.id = q.id), (q.mi = true));
  }
  if (d === "joker" && p.joker.id == null) {
    const ps = [];
    T.board.forEach((x, i) => {
      if (canPick(T, c, d, x)) ps.push(i);
    });
    const mid = ps.filter((i) => F(i) >= 2 && F(i) <= 5),
      q = (mid.length ? mid : ps)[0];
    if (q != null) p.joker.id = T.board[q].id;
    p.joker.rev = false;
  }
  T.third[c] = "claimed";
  tick(T, c, {});
  if (T.turn === "b") T.moveNo++;
  T.turn = opp(c);
  T.ep = null;
  T.pending = null;
  return T;
}
// deity-aware value for c of position T (opponent to move): Stockfish, plus the worth of unused powers, minus the deity strikes
// the opponent can make at once, plus a share of c's own next strikes. If the opponent's best reply would set off c's armed
// Martyr or wake c's Horse Smith, that reply is played out and compared with their second choice.
// whether move m ends the game, sleepers included
const mates = (T, m) => {
  const { S: X } = apply(T, m, "q"),
    o = opp(T.board[m.from].c);
  return attacked(X.board, kingSq(X.board, o), opp(o)) && !legal(X, o).length;
};
async function botVal(T, c, w) {
  const o = opp(c),
    L = legal(T, o);
  if (!L.length) {
    const k = kingSq(T.board, o);
    if (k >= 0 && attacked(T.board, k, c)) return 99999;
    return T.board.some((p) => p && p.c === o && p.sl) ? quick(T, c) + 250 : 0;
  }
  // ordinary chess lets a sleeping king run away: here the mates against him are looked for one by one
  if (T.board[kingSq(T.board, c)].sl && L.some((m) => mates(T, m))) return -99999;
  const pd = (X) => pot(X, c) - pot(X, o);
  if (sfFail) return quick(T, c) + w * pd(T) - w * deityRisk(T, c);
  const trig =
    (has(T, c, "martyr") &&
      !T.pw[c].martyr &&
      T.board.some((p) => p && p.c === c && p.t === "b" && p.caps > 0)) ||
    (has(T, c, "horse") && !T.pw[c].horse.act && T.board.some((p) => p && p.c === c && p.t === "n"));
  const ln = await sfRun(
    [
      "setoption name Skill Level value 20",
      `setoption name MultiPV value ${trig ? 2 : 1}`,
      `position fen ${fenOf(T, o)}`,
      `go movetime ${botE().ev}`,
    ],
    "bestmove",
  );
  const pv = {};
  for (const l of ln) {
    const x = / multipv (\d+) .*score (cp|mate) (-?\d+).* pv (\S+)/.exec(l);
    if (x && !/ (upper|lower)bound/.test(l))
      pv[x[1]] = {
        u: x[4],
        sc: x[2] === "cp" ? +x[3] : +x[3] > 0 ? 100000 - +x[3] * 100 : -100000 - +x[3] * 100,
      };
  }
  const sc = pv[1] ? pv[1].sc : parseScore(ln);
  if (sc == null) return quick(T, c) + w * pd(T) - w * deityRisk(T, c);
  let v = -sc;
  if (Math.abs(v) >= MATE) return v;
  v += w * pd(T);
  if (trig && pv[1]) {
    const m = L.find((x) => ORDINARY.includes(x.type) && uciOf(x, pv[1].u[4]) === pv[1].u);
    if (m) {
      const { S: T2, info } = apply(T, m, pv[1].u[4]);
      if ((info.martyr && info.martyr.c === o) || (info.hsAct && info.hsAct.c === c)) {
        const l2 = await sfRun(
          ["setoption name Skill Level value 20", `position fen ${fenOf(T2, c)}`, `go movetime ${botE().ev}`],
          "bestmove",
        );
        const s2 = parseScore(l2);
        const v1 = (s2 == null ? quick(T2, c) : s2) + w * pd(T2) + 0.5 * w * deityRisk(T2, o, true);
        v = Math.min(v1, pv[2] ? -pv[2].sc + w * pd(T) : v1);
      }
    }
  }
  return v - w * deityRisk(T, c) + 0.35 * w * deityRisk(T, o, true);
}
// draft: stronger powers first; weaker bots choose more loosely
const DSTR = { cupid: 5, assassin: 5, joker: 4.2, reficul: 3.8, martyr: 3.4, minstrel: 3.2, horse: 2.6, escort: 2.2 };
// in Jester's Trap the Jester cannot be killed, so it is worth drafting higher
const dstr = (d) => (d === "joker" && S.modes && S.modes.trap ? 5.4 : DSTR[d]);
function botDraft(c) {
  // the Jester always brings his own deity to the table
  if (S.bot && S.bot.who === "jester" && !S.dei[c].includes("joker") && eligible(c, "joker")) return "joker";
  const ok = KEYS.filter((d) => eligible(c, d)),
    sd = 0.3 + (20 - botE().f) * 0.12;
  let best = ok[0],
    bv = -1e9;
  for (const d of ok) {
    const v = dstr(d) + gauss() * sd;
    if (v > bv) {
      bv = v;
      best = d;
    }
  }
  return best;
}
async function botThink() {
  const c = S.bot.c,
    E = botE(),
    lv = E.lv,
    moves = cur.slice(),
    gen0 = botGen,
    t0 = Date.now();
  const isNorm = (m) => m.type === "normal" || m.type === "castle" || m.type === "ep";
  const normal = moves.filter(isNorm);
  // third deity: every claim or recharge is weighed against the moves (it costs the turn)
  const claims = [];
  if (S.third[c] === "avail" && !inCheck() && claimSafe()) {
    for (const d of KEYS.filter((d) => eligible(c, d) && assoc(c, d))) claims.push({ d, re: false });
    for (const d of S.dei[c].filter((d) => usedUp(c, d) && assoc(c, d))) claims.push({ d, re: true });
  }
  const ucis = (ms) => {
    const sm = [];
    for (const m of ms) {
      if (m.promo) for (const x of "qrbn") sm.push(uciOf(m, x));
      else sm.push(uciOf(m));
    }
    return sm;
  };
  const byUci = (u) => normal.find((m) => uciOf(m, u[4]) === u) || null;
  // below about 1350 Elo, add the kind of random slips a beginner makes
  if (E.blunder && moves.length > 1 && Math.random() < E.blunder) {
    const m = moves[Math.floor(Math.random() * moves.length)];
    const wait = (window.BOT_FAST ? 0 : S.camp ? 350 : 650) - (Date.now() - t0);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    return { m, pr: "q" };
  }
  // a king who sleeps can be mated where ordinary chess sees a way out
  if (lv >= 4 && S.board[kingSq(S.board, opp(c))].sl) {
    const m = moves.find((x) => mates(S, x));
    if (m) return { m, pr: "q" };
  }
  let best = null,
    bestPr = "q";
  const others = [];
  if (normal.length) {
    const mpv = lv >= 8 ? 5 : lv >= 4 ? 4 : 1;
    const ln = await sfRun(
      [
        `setoption name Skill Level value ${lv}`,
        `setoption name MultiPV value ${mpv}`,
        `position fen ${fenOf(S, c)}`,
        `go movetime ${E.mt} searchmoves ${ucis(normal).join(" ")}`,
      ],
      "bestmove",
    );
    if (gen0 !== botGen) return null;
    const bm = (ln.find((l) => l.startsWith("bestmove")) || "").split(" ")[1] || "";
    best = byUci(bm);
    if (best && best.promo) bestPr = bm[4] || "q";
    const pv = {};
    for (const l of ln) {
      const x = / multipv (\d+) .* pv (\S+)/.exec(l);
      if (x) pv[x[1]] = x[2];
    }
    for (const k in pv) {
      const m = byUci(pv[k]);
      if (m && m !== best && !others.some((o) => o.m === m)) others.push({ m, pr: pv[k][4] || "q" });
    }
    const g = !best && sfFail && botGlance(c);
    if (g && isNorm(g.m)) best = g.m;
    if (!best) {
      const sc = normal.map((m) => ({
        m,
        v: (S.board[m.to] ? VAL[S.board[m.to].t] : 0) + Math.random() * 30,
      }));
      sc.sort((a, b) => b.v - a.v);
      best = sc[0].m;
    }
  }
  const gain = (m) =>
    m.type === "story" ? (S.board[m.to].t === "k" ? 350 : VAL[S.board[m.to].t] * 0.4) : m.type === "shadow" ? VAL[m.t] * 0.5 :
    [m.to, m.cap, m.extra].reduce(
      (a, q) => a + (q != null && S.board[q] && S.board[q].c !== c ? VAL[S.board[q].t] : 0),
      0,
    ) + (m.type === "cupid" ? 100 : 0);
  let sp = moves.filter(
    (m) =>
      !isNorm(m) &&
      m.type !== "ghost" &&
      !(m.type === "assassin" && !S.board[m.to]) &&
      !(m.type === "escort" && !inCheck()),
  );
  // Ghost Escort: in check, try the glides to the best-sheltered squares; otherwise keep them for later
  if (inCheck()) {
    const shelter = (q) => {
      let v = 0;
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          const r = R(q) + a,
            f = F(q) + b;
          if ((a || b) && inB(r, f)) {
            const x = S.board[I(r, f)];
            if (x && x.c === c) v++;
          }
        }
      return v;
    };
    sp = sp.concat(
      moves
        .filter((m) => m.type === "ghost")
        .sort((a, b) => shelter(b.to) - shelter(a.to))
        .slice(0, 4),
    );
  }
  sp.sort((a, b) => gain(b) - gain(a));
  sp = sp.slice(0, 6);
  const armed = (m) => {
    const t = S.board[m.to];
    return (
      S.board[m.from].t !== "k" &&
      t &&
      t.c !== c &&
      t.t === "b" &&
      t.caps > 0 &&
      has(S, opp(c), "martyr") &&
      !S.pw[opp(c)].martyr
    );
  };
  const cands = [];
  const addC = (m, pr, tag) => {
    if (m && !cands.some((x) => x.m === m)) cands.push({ m, pr: pr || "q", tag });
  };
  // capturing an armed Martyr is no longer ruled out: the candidate is scored on the real outcome (the capturer dies too)
  if (best) addC(best, bestPr, "best");
  for (const o of others) addC(o.m, o.pr, "pv");
  for (const m of sp) addC(m, "q", "deity");
  // pieces the opponent's deity powers threaten right now: consider stepping them out of the way
  const threatNow = deityRisk(S, c);
  if (threatNow >= VAL.n && lv >= 3) {
    const tg = new Set();
    for (const t of thr[opp(c)] || [])
      if (!(t.d === "joker" && !S.pw[opp(c)].joker.rev)) t.tg.forEach((q) => tg.add(q));
    const esc = normal
      .filter((m) => tg.has(m.from) && !armed(m))
      .sort((a, b) => VAL[S.board[b.from].t] - VAL[S.board[a.from].t])
      .slice(0, 4);
    for (const m of esc) addC(m, "q", "escape");
  }
  if (best && armed(best) && !cands.some((x) => x.tag === "pv")) {
    const rest = normal.filter((m) => !armed(m));
    if (rest.length) {
      const ln2 = await sfRun(
        [
          `setoption name Skill Level value ${lv}`,
          `position fen ${fenOf(S, c)}`,
          `go movetime ${200 + lv * 40} searchmoves ${ucis(rest).join(" ")}`,
        ],
        "bestmove",
      );
      if (gen0 !== botGen) return null;
      const bm2 = (ln2.find((l) => l.startsWith("bestmove")) || "").split(" ")[1] || "";
      addC(rest.find((m) => uciOf(m, bm2[4]) === bm2) || rest[0], bm2[4], "alt");
    }
  }
  // safety net: when the moves found so far all leave a piece to a deity strike, ask Stockfish for its best
  // move among the ones that do not, so the deity-aware scoring below has a safe choice to compare with
  if (lv >= 3 && normal.length > 1) {
    const risky = cands
      .filter((cd) => cd.m && isNorm(cd.m))
      .map((cd) => deityRisk(apply(S, cd.m, cd.pr).S, c));
    if (risky.length && Math.min(...risky) >= VAL.n * 0.9) {
      const safe = normal.filter(
        (m) => !cands.some((cd) => cd.m === m) && !armed(m) && deityRisk(apply(S, m, "q").S, c) < VAL.n * 0.5,
      );
      if (safe.length) {
        const ln3 = await sfRun(
          [
            `setoption name Skill Level value ${lv}`,
            "setoption name MultiPV value 1",
            `position fen ${fenOf(S, c)}`,
            `go movetime ${200 + lv * 30} searchmoves ${ucis(safe).join(" ")}`,
          ],
          "bestmove",
        );
        if (gen0 !== botGen) return null;
        const bm3 = (ln3.find((l) => l.startsWith("bestmove")) || "").split(" ")[1] || "";
        addC(safe.find((m) => uciOf(m, bm3[4]) === bm3) || safe[0], bm3[4], "safe");
      }
    }
  }
  if (!cands.length && moves.length) {
    const rest = normal.filter((m) => !armed(m));
    addC(rest[0] || best || moves[0], "q", "fallback");
  }
  for (const cl of claims) cands.push({ claim: cl, tag: "claim" });
  let choice = cands[0];
  if (cands.length > 1) {
    const sd = (20 - E.f) * 14,
      w = 0.25 + E.f * 0.0375; // weaker levels notice deity danger less often
    let top = -Infinity;
    for (const cd of cands) {
      const T = cd.claim ? simClaim(S, c, cd.claim.d, cd.claim.re) : apply(S, cd.m, cd.pr).S;
      const v = await botVal(T, c, w);
      if (gen0 !== botGen) return null;
      // a boss of the campaign has no limit on his power, so he likes to use it
      const keen = cd.m && ["assassin", "horse", "cupid", "joker", "escort"].includes(cd.m.type) && S.endless && S.endless[c] ? (cd.m.type === "cupid" ? 220 : 120) : 0;
      const nv = v + gauss() * sd + (cd.tag === "best" ? 25 : 0) + keen;
      if (window.BOT_DEBUG)
        console.log(
          "cand",
          cd.tag,
          cd.claim
            ? (cd.claim.re ? "recharge " : "claim ") + cd.claim.d
            : uciOf(cd.m, cd.pr) + " " + cd.m.type,
          "value",
          Math.round(v),
          "score",
          Math.round(nv),
        );
      if (nv > top) {
        top = nv;
        choice = cd;
      }
    }
  }
  if (choice && choice.claim) return { claim: choice.claim };
  if (!choice || !choice.m)
    choice = moves.length ? { m: moves[0], pr: "q" } : claims.length ? { claim: claims[0] } : null;
  if (choice && choice.claim) return { claim: choice.claim };
  const wait = (window.BOT_FAST ? 0 : S.camp ? 280 : 550) - (Date.now() - t0);
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  return choice;
}
// a move without the engine: what it wins now, less the best the opponent can take back
function botGlance(c) {
  let best = null,
    top = -Infinity;
  for (const m of cur) {
    const T = apply(S, m, "q").S,
      L = legal(T, opp(c));
    let v;
    if (!L.length) v = attacked(T.board, kingSq(T.board, opp(c)), c) ? 1e6 : -500;
    else v = quick(T, c) - Math.max(0, ...L.map((x) => [x.to, x.cap, x.extra].reduce((a, q) => a + (q != null && T.board[q] && T.board[q].c === c ? VAL[T.board[q].t] : 0), 0)));
    v += Math.random() * 30;
    if (v > top) {
      top = v;
      best = m;
    }
  }
  return best && { m: best, pr: "q" };
}
function maybeBot() {
  if (!S.bot || net || botBusy || S.phase === "over") return;
  const c = S.bot.c,
    gen = botGen;
  const go = (ms, fn) => {
    botBusy = true;
    const tok = {};
    botTok = tok;
    setTimeout(async () => {
      if (gen !== botGen) return;
      try {
        await fn();
      } catch (e) {
        console.error(e);
      }
      if (gen === botGen && botTok === tok && botBusy) {
        botBusy = false;
        render();
      }
    }, ms);
  };
  // in the draft he waits for the scene of the last choice, and lets the cards be dealt again
  const quiet = async () => {
    if (typeof FXS !== "undefined" && FXS.busy()) {
      await FXS.free();
      await new Promise((ok) => setTimeout(ok, 700));
    }
    return gen === botGen;
  };
  if (S.phase === "draft" && ORDER[S.step] === c)
    return go(700, async () => {
      if (!(await quiet())) return;
      botAct = true;
      botBusy = false;
      draftPick(botDraft(c));
      botAct = false;
    });
  if (S.pending && S.pending.queue[0] === c)
    return go(500, async () => {
      if (!(await quiet())) return;
      const ps = [];
      S.board.forEach((p, i) => {
        if (canPick(S, c, pickWhat(S, c), p)) ps.push(i);
      });
      const mid = ps.filter((i) => F(i) >= 2 && F(i) <= 5),
        pool = mid.length ? mid : ps;
      botBusy = false;
      pickJoker(c, pool[Math.floor(Math.random() * pool.length)]);
    });
  if (S.phase !== "play" || S.pending) return;
  if (S.drawOffer && S.drawOffer !== c)
    return go(400, async () => {
      sfStart();
      const ln = await sfRun(
        ["setoption name Skill Level value 20", `position fen ${fenOf(S, S.turn)}`, "go movetime 400"],
        "bestmove",
      );
      if (gen !== botGen) return;
      const sc = parseScore(ln);
      const mine = sc == null ? -quick(S, S.turn) : -sc;
      botAct = true;
      botBusy = false;
      answerDraw(mine < -200);
      botAct = false;
    });
  if (S.turn === c && !S.drawOffer)
    return go(150, async () => {
      sfStart();
      // he may think for a while, but not for ever: after this he plays what he sees at a glance
      const late = {},
        r0 = await Promise.race([
          botThink().catch((e) => (console.error(e), late)),
          new Promise((ok) => setTimeout(() => ok(late), 9000 + 4 * botE().mt)),
        ]);
      if (gen !== botGen || S.turn !== c || S.phase !== "play") return;
      if (r0 === late) botStop(); // what the engine may still say no longer counts
      const r = r0 && r0 !== late ? r0 : botGlance(c);
      if (!r) return;
      // the scene of an ability is played to its end before the answer comes
      if (typeof FXS !== "undefined" && FXS.busy()) {
        await FXS.free();
        if (gen !== botGen || S.turn !== c || S.phase !== "play") return;
      }
      botBusy = false;
      if (r.claim) doClaim(c, r.claim.d, r.claim.re);
      else play(r.m, r.pr);
    });
}
function startBot() {
  if (net) return;
  botStop();
  const me = botCfg.me === "r" ? (Math.random() < 0.5 ? "w" : "b") : botCfg.me;
  S = fresh();
  S.bot = {
    c: opp(me),
    lvl: eloCfg(botCfg.elo).lv,
    elo: botCfg.elo,
    who: botCfg.who === "jester" ? "jester" : "ud",
  };
  S.modes = { trap: false, ghost: !!botCfg.ghost };
  flip = me === "b";
  lastFx = null;
  if (S.bot.who === "jester" || botCfg.trap) trapSetup(S);
  else if (botCfg.chaos) {
    S.dei = { w: openKeys(), b: openKeys() };
    S.chaos = true;
    S.step = 4;
    S.phase = "play";
    S.pending = { queue: pickQueue(S) };
    S.fx = { n: rid(), k: "chaos" };
  }
  sfStart();
  settle();
  render();
}
function stopBot() {
  botStop();
  S = fresh();
  flip = false;
  settle();
  render();
}
function botHTML() {
  if (S.bot)
    return `<div class="pl on bot"><h3 style="margin-bottom:4px">Facing ${botName()} · ${botElo(S.bot)} Elo (${ELN(botElo(S.bot))})</h3>
    <div class="note" style="margin-bottom:8px">You play ${CN[opp(S.bot.c)]}. It plays at the level you chose and plans around the deity powers.</div>
    <div class="btns"><button class="btn" id="botnew">New game, same settings</button><button class="btn" id="botoff">Back to two players</button></div></div>`;
  const seg = (k, opts) =>
    `<div class="seg" role="group">${opts.map(([v, l]) => `<button data-k="${k}" data-v="${v}" aria-pressed="${String(botCfg[k]) === String(v)}">${l}</button>`).join("")}</div>`;
  return `<div class="pl bot"><h3 style="margin-bottom:4px">Against Reficul</h3>
    <div class="note">Your colour</div>${seg("me", [
      ["w", "White"],
      ["b", "Black"],
      ["r", "Random"],
    ])}
    <div class="note">Deities</div>${seg("chaos", [
      ["false", "Normal draft"],
      ["true", "Chaos mode"],
    ])}
    <div class="note">Clock</div><div class="seg" role="group">${TCS.map(([v, l]) => `<button data-tc="${v}" aria-pressed="${clkPref === v}">${l}</button>`).join("")}</div>
    <label for="lvl" class="note" style="min-height:0">Strength: <b id="lvlv" style="color:var(--ink)">${botCfg.elo} Elo · ${ELN(botCfg.elo)}</b></label>
    <input type="range" id="lvl" min="500" max="3500" step="100" value="${botCfg.elo}" aria-valuetext="${botCfg.elo} Elo">
    <div class="lv"><span>500 · beginner</span><span>3500 · superhuman</span></div><div class="note" style="font-size:12px">Elo is an estimate for ordinary chess; deity powers aren't part of it.</div>
    <div class="btns" style="margin-top:8px"><button class="btn pri" id="botgo">Challenge Reficul</button></div></div>`;
}
// ---- which strengths of Reficul this device has beaten ----
// Kept apart from the past games, because only the last 50 games are stored. Games won before this
// existed are read from the past games. A game with a move taken back does not count.
const isReficul = (who) => !who || who === "ud";
function udBeaten() {
  const got = new Set();
  try {
    const a = JSON.parse(localStorage.getItem("dc-ud-beaten") || "[]");
    if (Array.isArray(a)) a.forEach((e) => got.add(+e));
  } catch (e) {}
  for (const g of loadGames())
    if (g.mode === "bot" && isReficul(g.who) && g.me && !g.undone && outcome(g) === g.me)
      got.add(botElo({ elo: g.elo, lvl: g.lvl }));
  // the Ascended theme is the reward for 3500 Elo, unless the makers' secret opened it
  if (ascOK() && !allOK()) got.add(3500);
  return [...got].filter((e) => e >= 500 && e <= 3500).sort((a, b) => a - b);
}
function udRecord() {
  if (!S.bot || !isReficul(S.bot.who) || S.phase !== "over" || S.lesson || S.undone) return;
  if (outcome(S) !== opp(S.bot.c)) return;
  const got = udBeaten(),
    e = botElo(S.bot);
  if (!got.includes(e)) got.push(e);
  localStorage.setItem("dc-ud-beaten", JSON.stringify(got));
}
// the ladder under the strength slider: one mark for every strength, gold once it is beaten
function udLadderHTML() {
  const got = udBeaten(),
    top = got[got.length - 1],
    near = new Set(got.map((e) => Math.round(e / 100)));
  let marks = "";
  for (let i = 5; i <= 35; i++)
    marks += `<i${near.has(i) ? ' class="on"' : ""} title="${i * 100} Elo${near.has(i) ? " · beaten" : ""}"></i>`;
  return `<div class="udlad"><div class="udmarks" aria-hidden="true">${marks}</div>
    <p class="udbest">${top ? `Highest Elo beaten: <b>${top} Elo · ${ELN(top)}</b>` : "You have not beaten Reficul yet. Win without taking a move back and the Elo you beat is marked here."}</p></div>`;
}
function saveBot() {
  try {
    localStorage.setItem("dc-bot", JSON.stringify(botCfg));
  } catch (e) {}
}
function wireBot() {
  document.querySelectorAll("[data-tc]").forEach((b) => (b.onclick = () => setTC(b.dataset.tc)));
  document.querySelectorAll(".bot .seg button[data-k]").forEach(
    (b) =>
      (b.onclick = () => {
        const k = b.dataset.k;
        if (k === "dm") {
          botCfg.chaos = b.dataset.v === "chaos";
          botCfg.trap = b.dataset.v === "trap";
        } else botCfg[k] = ["chaos", "trap", "ghost"].includes(k) ? b.dataset.v === "true" : b.dataset.v;
        saveBot();
        render();
      }),
  );
  const r = $("#lvl");
  if (r)
    r.oninput = () => {
      botCfg.elo = +r.value;
      $("#lvlv").textContent = `${botCfg.elo} Elo · ${ELN(botCfg.elo)}`;
      r.setAttribute("aria-valuetext", botCfg.elo + " Elo");
      saveBot();
    };
  const g = $("#botgo");
  if (g) g.onclick = startBot;
  const n = $("#botnew");
  if (n)
    n.onclick = () =>
      modal(`Start a new game against ${botName()}? The current game is lost.`, [
        [
          "Yes, new game",
          () => {
            botCfg.elo = botElo(S.bot);
            botCfg.me = opp(S.bot.c);
            botCfg.who = S.bot.who || "ud";
            startBot();
          },
        ],
      ]);
  const o = $("#botoff");
  if (o)
    o.onclick = () => modal("Stop playing the computer? The current game is lost.", [["Yes, stop", stopBot]]);
}
