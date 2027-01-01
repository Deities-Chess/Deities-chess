// Deities Chess · Screen state and move descriptions
/* ---------- ui state ---------- */
let S,
  cur = [],
  sel = null,
  peek = false,
  flip = false,
  net = null;
const $ = (s) => document.querySelector(s);
const inCheck = () => {
  const k = kingSq(S.board, S.turn);
  return k >= 0 && attacked(S.board, k, opp(S.turn));
};
// the king is safe only behind his own shadow, which fades with this move: if no move helps, that is mate too
const onlyShade = () => {
  const B = S.board.map((p) => (p && p.c === S.turn && p.sh === 1 ? null : p)),
    k = kingSq(B, S.turn);
  return k >= 0 && attacked(B, k, opp(S.turn));
};
function snap() {
  S.hist.push(JSON.stringify({ ...S, hist: [] }));
  if (S.hist.length > 300) S.hist.shift();
}
let slept = null; // what a turn that was slept through has changed
function settle() {
  sel = aim = warned = null;
  calling = false;
  cur = S.phase === "play" ? legal(S, S.turn) : [];
  // who can't move only because of a sleeper is not stalemated: the turn is slept through
  slept = null;
  while (S.phase === "play" && !S.pending && !cur.length && !inCheck() && !onlyShade() && S.board.some((p) => p && p.c === S.turn && p.sl)) {
    const info = {},
      c = S.turn,
      l = S.log[S.log.length - 1];
    tick(S, c, info);
    slept = { c, woke: [...((slept && slept.woke) || []), ...(info.woke || [])], faded: [...((slept && slept.faded) || []), ...(info.faded || [])] };
    if (l) l.fx = (l.fx ? l.fx + " · " : "") + `${CN[c]} sleeps through a turn`;
    if (c === "b") S.moveNo++;
    S.turn = opp(c);
    S.ep = null;
    cur = legal(S, S.turn);
  }
  if (S.phase === "play" && !cur.length) {
    S.phase = "over";
    S.result = inCheck() || onlyShade() ? `Checkmate. ${CN[opp(S.turn)]} wins.` : "Stalemate. The game is drawn.";
  }
  thr = { w: [], b: [] };
  if (S.phase === "play" && !S.pending)
    for (const c of ["w", "b"]) thr[c] = threatsOf(c, c === S.turn ? cur : legal(S, c));
}
// what colour c could do with its deities if it were c's move now
function threatsOf(c, moves) {
  const B = S.board,
    out = [],
    seen = new Set(),
    pn = (i) => PN[B[i].t].toLowerCase();
  const add = (o, key) => {
    if (!seen.has(key)) {
      seen.add(key);
      out.push(o);
    }
  };
  for (const m of moves) {
    const d = TYPE2D[m.type];
    if (!d || d === "reficul") continue; // a shadow threatens nobody before it is called
    if (d === "joker" && !S.pw[c].joker.rev) continue;
    const a = B[m.from],
      who = `${PN[a.t].toLowerCase()} on ${NAME(m.from)}`;
    if (m.type === "cupid") {
      const ex = out.find((o) => o.d === "cupid" && o.from === m.from && o.cup);
      if (ex) {
        if (!ex.tg.includes(m.to)) {
          ex.tg.push(m.to);
          ex.txt = `${CN[c]}'s ${who} can seduce the pawns on ${ex.tg.map(NAME).join(", ")}`;
        }
      } else
        add(
          {
            d,
            from: m.from,
            tg: [m.to],
            cup: 1,
            txt: `${CN[c]}'s ${who} can seduce the pawn on ${NAME(m.to)}`,
          },
          "c" + m.from,
        );
    } else if (m.type === "story") {
      const ex = out.find((o) => o.d === "minstrel" && o.from === m.from);
      if (ex) {
        ex.tg.push(m.to);
        ex.txt = `${CN[c]}'s Minstrel on ${NAME(m.from)} can put the pieces on ${ex.tg.map(NAME).join(", ")} to sleep`;
      } else add({ d, from: m.from, tg: [m.to], txt: `${CN[c]}'s Minstrel on ${NAME(m.from)} can put the ${pn(m.to)} on ${NAME(m.to)} to sleep` }, "m" + m.from);
    } else if (m.type === "assassin") {
      if (B[m.to])
        add(
          {
            d,
            from: m.from,
            tg: [m.to],
            txt: `${CN[c]}'s ${who} can slip through ${NAME(m.through)} and take the ${pn(m.to)} on ${NAME(m.to)}`,
          },
          "a" + m.from + "-" + m.to,
        );
      else add({ d, from: m.from, tg: [], quiet: true }, "aq" + m.from);
    } else if (m.type === "horse")
      add(
        {
          d,
          from: m.from,
          tg: [m.to, m.extra],
          txt: `${CN[c]}'s ${who} can double-strike the ${pn(m.to)} on ${NAME(m.to)} and the ${pn(m.extra)} on ${NAME(m.extra)}`,
        },
        "h" + m.from + "-" + [m.to, m.extra].sort(),
      );
    else if (m.type === "joker")
      add(
        {
          d,
          from: m.from,
          tg: [m.cap],
          txt: `${CN[c]}'s Jester on ${NAME(m.from)} can strike the ${pn(m.cap)} on ${NAME(m.cap)}`,
        },
        "j" + m.from + "-" + m.cap,
      );
    else if (m.type === "escort")
      add({ d, from: m.from, tg: [], txt: `${CN[c]}'s king can escape with the Royal Escort` }, "e");
    else if (m.type === "intercept")
      add(
        {
          d,
          from: m.from,
          tg: [],
          txt: `${CN[c]}'s seduced pawn on ${NAME(m.from)} can jump in to shield the queen`,
        },
        "i" + m.from,
      );
  }
  if (has(S, c, "martyr") && !S.pw[c].martyr)
    B.forEach((p, i) => {
      if (p && p.c === c && p.t === "b" && p.caps > 0 && !p.sl && !p.sh)
        out.push({
          d: "martyr",
          from: i,
          tg: [],
          txt: `${CN[c]}'s bishop on ${NAME(i)} is an armed Martyr: whatever captures it is removed too`,
        });
    });
  return out;
}
function eligible(c, d) {
  const mine = S.dei[c],
    theirs = S.dei[opp(c)];
  if (mine.includes(d) || !deityHas(c, d)) return false;
  if ((d === "cupid" || d === "escort") && theirs.includes(d)) return false;
  if (d === "escort" && (mine.includes("cupid") || mine.includes("assassin"))) return false;
  if ((d === "cupid" || d === "assassin") && mine.includes("escort")) return false;
  return true;
}
const assoc = (c, d) =>
  (d !== "reficul" || !!((S.fallen || {})[c] || []).length) &&
  (!["minstrel", "joker"].includes(d) || S.board.some((p) => canPick(S, c, d, p) || (p && p.c === c && p.id === S.pw[c][d].id && p.t === "p" && !p.conv))) &&
  S.board.some((p) => p && p.c === c && p.t === DEI[d].pt && !(d === "joker" && p.conv)) &&
  (d !== "escort" || S.board.some((p) => p && p.c === c && p.t === "k"));
function addLog(text, fx, n, c) {
  S.log.push({ n: n ?? S.moveNo, c: c ?? S.turn, text, fx: fx || "" });
}

/* ---------- describe ---------- */
function describe(m, B) {
  const p = B[m.from],
    t = B[m.to],
    g = G(p.t);
  switch (m.type) {
    case "cupid":
      return { text: `${g} seduces the pawn on ${NAME(m.to)}`, fx: "Cupid" };
    case "story":
      return { text: `The Minstrel tells the ${PN[t.t].toLowerCase()} on ${NAME(m.to)} a story`, fx: "Minstrel" };
    case "shadow":
      return { text: `${G(m.t)} returns to ${NAME(m.to)} as a shadow`, fx: "Reficul" };
    case "horse":
      return { text: `${g}${NAME(m.from)}×${NAME(m.to)} and ×${NAME(m.extra)}`, fx: "Horse Smith" };
    case "assassin":
      return {
        text: `${g}${NAME(m.from)}${t ? "×" : "→"}${NAME(m.to)} through ${NAME(m.through)}`,
        fx: "Assassin",
      };
    case "ghost":
      return { text: `${g}${NAME(m.from)}⇢${NAME(m.to)}`, fx: "Ghost Escort" };
    case "escort":
      return { text: `${g}${NAME(m.from)}→${NAME(m.to)} escorted by ${NAME(m.rook)}`, fx: "Royal Escort" };
    case "joker":
      return { text: `${g}${NAME(m.from)}→${NAME(m.to)} takes ${G(B[m.cap].t)}${NAME(m.cap)}`, fx: "Jester" };
    case "jstep":
      return { text: `${g}${NAME(m.from)}↗${NAME(m.to)}`, fx: "Jester step" };
    case "intercept":
      return { text: `${g} leaps to ${NAME(m.to)} to shield the queen`, fx: "Cupid intercept" };
    case "castle":
      return { text: F(m.to) === 6 ? "O-O" : "O-O-O" };
    case "ep":
      return { text: `${g}${NAME(m.from)}×${NAME(m.to)} e.p.` };
    default:
      return { text: `${g}${NAME(m.from)}${t ? "×" : "–"}${NAME(m.to)}` };
  }
}
function choiceLabel(m) {
  const B = S.board,
    t = B[m.to];
  switch (m.type) {
    case "horse":
      return `Horse Smith: take the ${PN[t.t].toLowerCase()} on ${NAME(m.to)} and the ${PN[B[m.extra].t].toLowerCase()} on ${NAME(m.extra)}`;
    case "story":
      return `Minstrel’s Story: put the ${PN[t.t].toLowerCase()} on ${NAME(m.to)} to sleep`;
    case "shadow":
      return `Reficul’s Shadow: call the ${PN[m.t].toLowerCase()} back to ${NAME(m.to)}`;
    case "cupid":
      return `Cupid: seduce the pawn on ${NAME(m.to)}`;
    case "assassin":
      return `Assassin: pass through ${NAME(m.through)}${t ? " and capture" : ""}`;
    case "joker":
      return `Jester strike: take the ${PN[B[m.cap].t].toLowerCase()} on ${NAME(m.cap)}`;
    case "jstep":
      return "Jester step: slip diagonally without capturing (uses a strike)";
    case "ghost":
      return `Ghost Escort: the king glides to ${NAME(m.to)}`;
    case "escort":
      return `Royal Escort to ${NAME(m.to)}`;
    case "intercept":
      return "Shield the queen";
    default:
      return t ? `Capture the ${PN[t.t].toLowerCase()}` : "Ordinary move";
  }
}
