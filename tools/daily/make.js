// Deities Chess · Makes the year of daily puzzles in js/daily-puzzles.js
//
//   node tools/daily/make.js hunt <kind> <seconds> <seed> >> found.jsonl    look for puzzles (kind: see KINDS)
//   node tools/daily/make.js breed <seconds> <seed> 0/1 found.jsonl >> more.jsonl
//                                                                           Sunday puzzles, by changing found ones a little
//   node tools/daily/make.js pick found.jsonl                               choose the year and write the file
//   node tools/daily/make.js check [part of parts]                            prove every puzzle in the file again
//
// It uses the game's own rules (js/rules.js, js/engine.js). A puzzle is kept only if
//   - White mates in exactly one or two moves, against every defence, and only one first move does it
//   - without the deity (on Sundays: without either of the two) there is no such mate
//   - no piece can be taken off the board without breaking that, so nothing on it is clutter
const fs = require("fs"),
  path = require("path"),
  vm = require("vm");
const JS = path.join(__dirname, "../../js");
const OUT = path.join(JS, "daily-puzzles.js");
const src = (f) => fs.readFileSync(path.join(JS, f), "utf8");
// The hunt looks at millions of positions, so it uses a small copy of apply() that leaves out everything a mate in two
// never needs (the log, the clock, the third deity). Each puzzle it finds is proved again with the game's own apply().
const LIGHT = `function light(S0, m, promo) {
  const B = S0.board.slice(), p = { ...B[m.from] }, c = p.c, S = { ...S0, board: B, ep: null, turn: opp(c) };
  let pw = S0.pw[c];
  const own = (x) => { pw = { ...pw, ...x }; S.pw = { ...S.pw, [c]: pw }; };
  if (m.type === "cupid") {
    B[m.to] = { ...B[m.to], c, conv: true, moved: true };
    own({ cupid: true });
    return { S };
  }
  const vic = [];
  for (const s of [m.to, m.cap, m.extra]) if (s != null && B[s]) { vic.push(B[s]); B[s] = null; }
  B[m.from] = null;
  B[m.to] = p;
  if (p.t === "p" && Math.abs(R(m.to) - R(m.from)) === 2) S.ep = I((R(m.to) + R(m.from)) / 2, F(m.from));
  if (m.promo) { p.t = promo || "q"; p.conv = false; }
  p.moved = true;
  p.caps = p.t === "b" && !vic.length ? 0 : p.caps + vic.length;
  if (m.type === "assassin") own({ assassin: true });
  if (m.type === "horse") own({ horse: { ...pw.horse, ch: 0, kid: p.id } });
  if (m.type === "escort") own({ escort: true });
  if (m.type === "intercept") own({ cshield: true });
  if (m.type === "joker" || m.type === "jstep") own({ joker: { ...pw.joker, left: pw.joker.left - 1 } });
  if (p.t !== "k") for (const v of vic)
    if (v.t === "b" && v.caps > 0 && has(S, v.c, "martyr") && !S.pw[v.c].martyr) {
      S.pw = { ...S.pw, [v.c]: { ...S.pw[v.c], martyr: true } };
      B[m.to] = null;
      break;
    }
  return { S };
}
const LINES = [], JUMPS = [];
for (let i = 0; i < 64; i++) {
  const at = (L) => L.map(([a, b]) => [R(i) + a, F(i) + b]).filter(([r, f]) => inB(r, f)).map(([r, f]) => I(r, f));
  LINES.push(QN.map(([a, b]) => at([1, 2, 3, 4, 5, 6, 7].map((n) => [a * n, b * n]))));
  JUMPS.push(at(KN));
}
function seen(B, sq, by) {
  const L = LINES[sq];
  for (let d = 0; d < 8; d++) {
    const line = L[d];
    for (let j = 0; j < line.length; j++) {
      const p = B[line[j]];
      if (!p) continue;
      if (p.c === by && (p.t === "q" || p.t === (d < 4 ? "r" : "b") || (j === 0 && (p.t === "k" ||
        (p.t === "p" && d > 3 && R(line[0]) - R(sq) === (by === "w" ? 1 : -1)))))) return true;
      break;
    }
  }
  for (const s of JUMPS[sq]) if (B[s] && B[s].t === "n" && B[s].c === by) return true;
  return false;
}`;
function load(fast) {
  let engine = src("engine.js");
  if (fast) engine = engine.replace("const { S: T } = apply(S, m);", "const { S: T } = light(S, m);") + LIGHT;
  return vm.runInNewContext(
    `${src("rules.js")};${engine};const SQ = (n) => (8 - +n[1]) * 8 + "abcdefgh".indexOf(n[0]);${src("lessons.js")};({ gen, apply: ${fast ? "light" : "apply"}, legal, attacked: ${fast ? "seen" : "attacked"}, kingSq, mkPos, NAME, SQ, KEYS })`,
    { localStorage: { getItem: () => null }, Math, JSON, console },
  );
}

/* ---------- the solver ---------- */
function solver(E) {
  const { gen, apply, attacked, kingSq } = E;
  const PRO = ["q", "r", "b", "n"];
  const each = (m) => (m.promo ? PRO.map((p) => [m, p]) : [[m, undefined]]);
  // every [move, promotion, position after it] of colour c that leaves its king safe
  function* moves(S, c) {
    for (const g of gen(S, c))
      for (const [m, p] of each(g)) {
        const T = apply(S, m, p).S,
          k = kingSq(T.board, c);
        if (k >= 0 && !attacked(T.board, k, c === "w" ? "b" : "w")) yield [m, p, T];
      }
  }
  const check = (S) => attacked(S.board, kingSq(S.board, "b"), "w");
  const stuck = (S) => {
    for (const _ of moves(S, "b")) return false;
    return true;
  };
  function mates(S, all) {
    const out = [];
    for (const [m, p, T] of moves(S, "w"))
      if (check(T) && stuck(T)) {
        out.push([m, p]);
        if (!all) break;
      }
    return out;
  }
  const same = (a, b) => a.from === b.from && a.to === b.to && a.type === b.type && a.extra === b.extra;
  // first moves that mate in two whatever Black does; near: how many first moves fail to one defence only
  function keys(S, max, count) {
    const out = [];
    let near = 0;
    let killer = null;
    for (const [m, p, T] of moves(S, "w")) {
      const rep = [...moves(T, "b")];
      if (!rep.length) continue;
      if (killer) rep.sort((a, b) => same(b[0], killer) - same(a[0], killer));
      let bad = 0;
      for (const [r, , U] of rep)
        if (!mates(U).length) {
          killer = r;
          if (++bad > (count ? 1 : 0)) break;
        }
      if (!bad) {
        out.push([m, p]);
        if (out.length > max) return { out, near };
      } else if (bad === 1) near++;
    }
    return { out, near };
  }
  return { moves, mates, keys, check };
}

/* ---------- a position as text, the same form as in js/lessons.js ---------- */
const spec = (P, dei, x) => ({
  pcs: Object.entries(P)
    .map(([k, v]) => v[0] + v[1].toUpperCase() + k)
    .join(" "),
  dei: { w: dei },
  ...x,
});

const KINDS = { Cu1: ["cupid"], As1: ["assassin"], Ho1: ["horse"], Es1: ["escort"], Jo1: ["joker"] };
for (const [k, d] of Object.entries({ Cu: "cupid", As: "assassin", Ho: "horse", Es: "escort", Jo: "joker", Ma: "martyr" }))
  KINDS[k + 2] = [d];
// two deities at once; the Royal Escort never serves beside Cupid or the Assassin
for (const [a, b] of [
  ["assassin", "horse"],
  ["assassin", "martyr"],
  ["assassin", "cupid"],
  ["assassin", "joker"],
  ["horse", "martyr"],
  ["horse", "cupid"],
  ["horse", "joker"],
  ["martyr", "cupid"],
  ["martyr", "joker"],
  ["cupid", "joker"],
  ["escort", "horse"],
  ["escort", "martyr"],
  ["escort", "joker"],
])
  KINDS[`${a}+${b}`] = [a, b];

/* ---------- is it a puzzle? ---------- */
function prover(E) {
  const V = solver(E);
  const pos = (L) => {
    const T = E.mkPos(L);
    T.third = { w: "claimed", b: "claimed" };
    return T;
  };
  const nm = E.NAME;
  const wr = ([m, p]) => ({
    f: nm(m.from),
    t: nm(m.to),
    k: m.type,
    ...(m.extra != null ? { x: nm(m.extra) } : {}),
    ...(p ? { p } : {}),
  });
  function prove(L, n, full) {
    const S = pos(L),
      wk = E.kingSq(S.board, "w"),
      bk = E.kingSq(S.board, "b");
    if (wk < 0 || bk < 0 || E.attacked(S.board, bk, "w") || E.attacked(S.board, wk, "b")) return null;
    const B = { ...S, turn: "b" };
    if (!E.legal(B, "b").length) return null;
    const m1 = V.mates(S, n === 1);
    if (n === 1 ? !m1.length : m1.length) return null;
    const K = n === 1 ? { out: m1 } : V.keys(S, 2, full);
    const ks = K.out;
    // the same move with and without the power counts as one answer
    if (!ks.length || ks.some(([m, p]) => p || m.from !== ks[0][0].from || m.to !== ks[0][0].to || m.extra !== ks[0][0].extra))
      return null;
    if (ks.length > 1 && n === 1) return null;
    // every deity must be needed
    for (const d of L.dei.w) {
      const S2 = pos({ ...L, dei: { w: L.dei.w.filter((x) => x !== d) } });
      if (V.mates(S2).length || (n === 2 && V.keys(S2, 0).out.length)) return null;
    }
    const key = { ...wr(ks[0]) };
    if (ks.length > 1) delete key.k;
    if (!full) return { key };
    const A = E.apply(S, ks[0][0]).S;
    if (n === 1) {
      let checks = 0;
      for (const [, , T] of V.moves(S, "w")) if (V.check(T)) checks++;
      return { sol: [key], hard: checks - 1 };
    }
    // Black's answer on the board: the one that leaves White the fewest mates, if possible one that needs a power
    const POW = ["assassin", "horse", "cupid", "intercept", "joker", "jstep", "escort"];
    let best = null,
      power = POW.includes(key.k) ? [key.k] : [],
      seen = 0;
    for (const [r, p, U] of V.moves(A, "b")) {
      seen++;
      const M = V.mates(U, true),
        pw = M.every(([m]) => POW.includes(m.type)),
        sc = (pw ? 10 : 0) - M.length + (U.board[r.to] && A.board[r.to] ? 0.5 : 0) - (p ? 50 : 0);
      if (!best || sc > best.sc) best = { sc, r, p, M, pw, U };
    }
    if (best.p) return null;
    const last = best.M[0];
    const quiet = !V.check(A),
      took = S.board[ks[0][0].to] || ks[0][0].cap != null;
    return {
      sol: [key, { opp: 1, ...wr([best.r]) }, wr(last)],
      hard: (quiet ? 6 : 0) + Math.min(seen, 12) * 0.5 + Math.min(K.near, 8) * 0.5 + (took ? 0 : 2) + (best.M.length === 1 ? 1 : 0),
      quiet,
      replies: seen,
    };
  }
  return { prove, pos };
}

/* ---------- the hunt ---------- */
function rng(a) {
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const MOST = { p: 7, n: 2, b: 2, r: 2, q: 1, k: 1 };
function setup(rnd, dei, n) {
  const P = {},
    cnt = {},
    ri = (x) => Math.floor(rnd() * x),
    pk = (a) => a[ri(a.length)],
    has = (d) => dei.includes(d);
  const put = (c, t, r, f) => {
    if (r < 0 || r > 7 || f < 0 || f > 7 || (t === "p" && (r === 0 || r === 7))) return null;
    const k = "abcdefgh"[f] + (8 - r),
      id = c + t;
    // an awake Horse Smith means that one of White's knights has fallen
    if (P[k] || (cnt[id] | 0) >= (id === "wn" && has("horse") ? 1 : MOST[t])) return null;
    if (t === "b" && Object.entries(P).some(([q, v]) => v === id && (("abcdefgh".indexOf(q[0]) + +q[1]) & 1) === ((f + 8 - r) & 1)))
      return null;
    P[k] = id;
    cnt[id] = (cnt[id] | 0) + 1;
    return k;
  };
  const kr = rnd() < 0.8 ? 0 : 1,
    kf = ri(8),
    tries = (fn, x = 12) => {
      for (let i = 0; i < x; i++) {
        const k = fn();
        if (k) return k;
      }
      return null;
    };
  const near = (c, t, a, b) => tries(() => put(c, t, kr + ri(a + 1), kf + ri(2 * b + 1) - b));
  put("b", "k", kr, kf);
  const x = {};
  // the king in front of his own rook, bishop or queen: when he rides away, the line opens
  if (has("escort") && rnd() < 0.75) {
    const [a, b] = pk([[1, 0], [0, 1], [0, -1], [1, 1], [1, -1]]), d = 2 + ri(4), e = d + 1 + ri(3);
    if (put("w", "k", kr + a * d, kf + b * d) && put("w", a && b ? pk(["b", "q"]) : pk(["r", "q"]), kr + a * e, kf + b * e)) {
      const wr = kr + a * d, wf = kf + b * d;
      tries(() => (rnd() < 0.5 ? put("w", "r", wr, ri(8)) : put("w", "r", ri(8), wf)));
    }
  }
  tries(() => {
    const r = has("escort") ? 2 + ri(6) : 4 + ri(4),
      f = ri(8);
    return Math.max(Math.abs(r - kr), Math.abs(f - kf)) > 1 ? put("w", "k", r, f) : null;
  }, 40);
  if (has("assassin") || (has("escort") && !cnt.wr)) tries(() => put("w", "r", ri(8), ri(8)));
  if (has("horse")) near("w", "n", 5, 3);
  if (has("cupid")) tries(() => put("w", "q", 1 + ri(7), ri(8)));
  if (has("joker")) {
    x.jk = tries(() => put("w", "p", kr + 1 + ri(3), kf + ri(5) - 2));
    if (!x.jk) return null;
  }
  if (has("martyr")) {
    const b = tries(() => put("w", "b", ri(8), ri(8)));
    if (rnd() < 0.5) x.caps = [b];
  }
  if (has("horse")) x.ha = true;
  for (let j = 2 + ri(4); j--;) near("b", pk(["p", "p", "p", "n", "b", "r", "q"]), 2, 2);
  for (let j = ri(3); j--;) tries(() => put("b", pk(["p", "n", "b", "r", "q"]), ri(7), ri(8)));
  for (let j = 1 + ri(3) + (n === 2 ? 1 : 0); j--;)
    near("w", pk(has("cupid") ? ["r", "b", "n", "p", "p"] : ["q", "r", "r", "b", "n", "p", "p"]), 6, 4);
  return spec(P, dei, x);
}
const less = (L, sq) => ({
  ...L,
  pcs: L.pcs
    .split(" ")
    .filter((t) => t.slice(2) !== sq)
    .join(" "),
});
// a position that works: takes away whatever is not needed, measures it, and proves it again with the game's own engine
function finish(L, n, prove, sure, rnd) {
  for (let again = true; again;) {
    again = false;
    for (const t of L.pcs.split(" ").sort(() => rnd() - 0.5)) {
      const sq = t.slice(2);
      if (t[1] === "K" || sq === L.jk || (L.caps && L.caps[0] === sq)) continue;
      const M = less(L, sq);
      if (prove(M, n)) {
        L = M;
        again = true;
      }
    }
  }
  const p = prove(L, n, true);
  if (!p) return null;
  if (JSON.stringify(sure(L, n, true)) !== JSON.stringify(p)) {
    console.error("the two engines disagree", JSON.stringify(L));
    return null;
  }
  return { ...L, ...p };
}
function hunt(kind, secs, seed) {
  const dei = KINDS[kind],
    n = kind.endsWith("1") ? 1 : 2,
    E = load(true),
    { prove } = prover(E),
    sure = prover(load(false)).prove,
    rnd = rng(seed),
    end = Date.now() + secs * 1000;
  let seen = 0,
    hits = 0;
  while (Date.now() < end) {
    let L = setup(rnd, dei, n);
    if (!L) continue;
    seen++;
    if (!prove(L, n)) continue;
    const q = finish(L, n, prove, sure, rnd);
    if (!q) continue;
    hits++;
    process.stdout.write(JSON.stringify({ kind, n, ...q }) + "\n");
  }
  console.error(kind, "looked at", seen, "kept", hits);
}
/* ---------- new puzzles from old ones: puzzles with two deities are too rare to be found by chance ---------- */
const NEEDS = { assassin: "r", horse: "n", martyr: "b", escort: "r", cupid: "q", joker: "p" };
function fair(pcs, dei) {
  const c = {},
    sq = new Set();
  for (const t of pcs) {
    const id = t.slice(0, 2).toLowerCase(),
      k = t.slice(2);
    if (sq.has(k) || (id[1] === "p" && (k[1] === "1" || k[1] === "8"))) return false;
    sq.add(k);
    c[id] = (c[id] | 0) + 1;
    if (c[id] > (id === "wn" && dei.includes("horse") ? 1 : MOST[id[1]])) return false;
    if (id[1] === "b") {
      const col = id + (("abcdefgh".indexOf(k[0]) + +k[1]) & 1);
      if (sq.has(col)) return false;
      sq.add(col);
    }
  }
  return dei.every((d) => c["w" + NEEDS[d]]);
}
function breed(secs, seed, parts, files) {
  const E = load(true),
    { prove } = prover(E),
    sure = prover(load(false)).prove,
    rnd = rng(seed),
    ri = (n) => Math.floor(rnd() * n),
    pk = (a) => a[ri(a.length)],
    anySq = () => "abcdefgh"[ri(8)] + (1 + ri(8)),
    end = Date.now() + secs * 1000,
    pool = files.flatMap((f) => fs.readFileSync(f, "utf8").trim().split("\n")).filter(Boolean).map((x) => JSON.parse(x)).filter((L) => L.n === 2),
    pairs = {},
    old = new Set(pool.map(sign));
  for (const L of pool) if (L.dei.w.length === 2) (pairs[L.kind] = pairs[L.kind] || []).push(L);
  const duo = Object.keys(KINDS).filter((k) => k.includes("+")),
    solo = pool.filter((L) => L.dei.w.length === 1);
  let seen = 0,
    hits = 0;
  while (Date.now() < end) {
    const kind = duo[(ri(duo.length / parts.of) * parts.of + parts.i) % duo.length],
      dei = KINDS[kind],
      own = pairs[kind] && rnd() < 0.7,
      from = own ? pk(pairs[kind]) : pk(solo);
    if (!own && !dei.includes(from.dei.w[0])) continue;
    let pcs = from.pcs.split(" "),
      { jk, caps } = from;
    caps = caps && [...caps];
    const free = () => {
      for (;;) {
        const q = anySq();
        if (!pcs.some((t) => t.slice(2) === q)) return q;
      }
    };
    // the second deity needs its piece
    for (const d of dei) if (!pcs.some((t) => t[0] === "w" && t[1].toLowerCase() === NEEDS[d])) pcs.push("w" + NEEDS[d].toUpperCase() + free());
    for (let j = 1 + ri(3); j--;) {
      const i = ri(pcs.length),
        t = pcs[i],
        x = rnd();
      if (x < 0.5) {
        const q = free();
        pcs[i] = t.slice(0, 2) + q;
        if (jk === t.slice(2)) jk = q;
        if (caps && caps[0] === t.slice(2)) caps = [q];
      } else if (x < 0.8) pcs.push(pk(["bP", "bP", "bN", "bB", "bR", "bQ", "wP", "wN", "wB", "wR"]) + free());
      else if (t[1] !== "K" && jk !== t.slice(2) && !(caps && caps[0] === t.slice(2))) pcs[i] = t[0] + pk(["P", "N", "B", "R", "Q"]) + t.slice(2);
    }
    if (dei.includes("joker")) {
      const P = pcs.filter((t) => t.startsWith("wP"));
      if (!jk && P.length) jk = pk(P).slice(2);
    } else jk = undefined;
    if (!dei.includes("martyr")) caps = undefined;
    else if (!caps && rnd() < 0.4) {
      const B = pcs.filter((t) => t.startsWith("wB"));
      if (B.length) caps = [pk(B).slice(2)];
    }
    if (pcs.length > 14 || !fair(pcs, dei) || (dei.includes("joker") && !jk)) continue;
    const L = { pcs: pcs.join(" "), dei: { w: dei }, ...(jk ? { jk } : {}), ...(caps ? { caps } : {}), ...(dei.includes("horse") ? { ha: true } : {}) };
    seen++;
    if (!prove(L, 2)) continue;
    const q = finish(L, 2, prove, sure, rnd);
    if (!q || old.has(sign(q))) continue;
    old.add(sign(q));
    const N = { kind, n: 2, ...q };
    if (!shown(N)) continue;
    (pairs[kind] = pairs[kind] || []).push(N);
    hits++;
    process.stdout.write(JSON.stringify(N) + "\n");
  }
  console.error("bred from", seen, "kept", hits);
}

/* ---------- choosing the year ---------- */
const WEEKS = +process.env.WEEKS || 52;
const LETTER = { normal: "n", assassin: "a", horse: "h", cupid: "c", intercept: "i", joker: "j", jstep: "s", escort: "e", ep: "p" };
const line = (L) =>
  [
    L.dei.w.join("+"),
    L.pcs.replace(/ /g, ""),
    [L.jk && "J" + L.jk, L.ha && "H", ...(L.caps || []).map((q) => "C" + q)].filter(Boolean).join(" "),
    L.sol.map((m) => m.f + m.t + (m.k ? LETTER[m.k] : "") + (m.x ? "x" + m.x : "")).join(" "),
  ].join("|");
// the same position seen in a mirror is the same puzzle
function sign(L) {
  const a = L.pcs.split(" "),
    m = a.map((t) => t.slice(0, 2) + "hgfedcba"["abcdefgh".indexOf(t[2])] + t[3]);
  return [a.sort().join(), m.sort().join()].sort()[0];
}
// the powers that are seen when the puzzle is played; the Martyr works in silence
function shown(L) {
  const by = { intercept: "cupid", jstep: "joker" },
    used = new Set(L.sol.filter((m) => !m.opp).map((m) => by[m.k] || m.k));
  return L.dei.w.every((d) => d === "martyr" || used.has(d));
}
function pick(files) {
  const rnd = rng(20270101),
    once = new Set(),
    like = {},
    all = files
      .flatMap((f) => fs.readFileSync(f, "utf8").trim().split("\n"))
      .filter(Boolean)
      .map((x) => JSON.parse(x))
      .sort((a, b) => b.hard - a.hard)
      .filter((L) => {
        const n = L.pcs.split(" ").length,
          look = L.kind + L.pcs.split(" ").map((t) => t.slice(0, 2)).sort().join("") + L.sol[0].k,
          s = sign(L);
        if (n < 5 || n > 14 || !shown(L) || once.has(s) || (like[look] | 0) >= 2 || (L.n === 1 && L.hard < 2)) return false;
        once.add(s);
        like[look] = (like[look] | 0) + 1;
        return true;
      });
  const group = (f) => all.filter(f);
  const one = group((L) => L.n === 1),
    two = group((L) => L.n === 2 && L.dei.w.length === 1),
    both = group((L) => L.dei.w.length === 2);
  console.log("to choose from:", one.length, two.length, both.length);
  // the same number of puzzles for every deity, as far as there are enough, the hardest first
  const share = (list, want) => {
    const by = {};
    for (const L of list) (by[L.dei.w.join("+")] = by[L.dei.w.join("+")] || []).push(L);
    const out = [];
    while (out.length < want) {
      const had = out.length;
      for (const q of Object.values(by)) if (q.length && out.length < want) out.push(q.shift());
      if (out.length === had) throw new Error("not enough puzzles: " + out.length + " of " + want);
    }
    return out.sort((a, b) => a.hard - b.hard);
  };
  const cut = (list, n) => Array.from({ length: n }, (_, i) => list.slice((i * list.length) / n, ((i + 1) * list.length) / n));
  const days = [...cut(share(one, WEEKS * 2), 2), ...cut(share(two, WEEKS * 4), 4), share(both, WEEKS)];
  for (const d of days) d.sort(() => rnd() - 0.5);
  const year = [];
  for (let w = 0; w < WEEKS; w++)
    for (let d = 0; d < 7; d++) {
      // the deity that has been away for the longest time
      const last = (L) => {
        for (let i = year.length - 1; i >= 0 && i > year.length - 8; i--) if (year[i].dei.w.some((x) => L.dei.w.includes(x))) return year.length - i;
        return 8;
      };
      const left = {};
      for (const L of days[d]) left[L.dei.w.join()] = (left[L.dei.w.join()] | 0) + 1;
      const val = (L) => Math.min(last(L), 6) * 3 + left[L.dei.w.join()];
      let b = 0;
      days[d].forEach((L, i) => val(L) > val(days[d][b]) && (b = i));
      year.push(days[d].splice(b, 1)[0]);
    }
  fs.writeFileSync(
    OUT,
    `// Deities Chess · A year of daily puzzles, one line for each day (the form is explained in js/daily.js)\n// Made by tools/daily/make.js, do not edit by hand.\nconst DAILY = [\n${year.map((L) => `  ${JSON.stringify(line(L))},`).join("\n")}\n];\n`,
  );
  const cnt = {};
  for (const L of year) cnt[L.dei.w.join("+")] = (cnt[L.dei.w.join("+")] | 0) + 1;
  console.log(year.length, "days written", cnt);
}

/* ---------- proving the finished file: reads it the way the game does, with the game's own rules ---------- */
function check(part, parts) {
  const E = load(false),
    { prove } = prover(E),
    daily = vm.runInNewContext(
      `const PAGE = "", document = {};${src("rules.js")};${src("daily-puzzles.js")};${src("daily.js")};({ n: DAILY.length, dailySpec, dayAdd })`,
      { localStorage: { getItem: () => null }, Math, JSON, Date, console },
    );
  let bad = 0,
    done = 0;
  for (let i = part; i < daily.n; i += parts) {
    const L = daily.dailySpec(daily.dayAdd("2026-12-28", i)),
      want = i % 7 < 2 ? 1 : 2,
      p = prove(L, want, true),
      form = (s) => JSON.stringify(s.map((m) => [m.f, m.t, m.k || "", m.x || ""]));
    done++;
    if (!p || form(p.sol) !== form(L.sol) || (i % 7 === 6) !== (L.dei.w.length === 2)) {
      bad++;
      console.log("day", i, "is wrong", L.pcs, JSON.stringify(p && p.sol));
    }
  }
  console.log(`${done} puzzles checked, ${bad} wrong`);
  process.exitCode = bad ? 1 : 0;
}

if (require.main === module) {
  const [, , cmd, a, b, c] = process.argv;
  if (cmd === "hunt") hunt(a, +b, +c);
  else if (cmd === "breed") breed(+a, +b, { i: +c.split("/")[0], of: +c.split("/")[1] }, process.argv.slice(6));
  else if (cmd === "pick") pick(process.argv.slice(3));
  else if (cmd === "check") check(+a || 0, +b || 1);
}
