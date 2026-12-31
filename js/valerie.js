// Deities Chess · Princess Valerie (the game reviewer) and Reficul's comments
//
// Princess Valerie reviews your games: what you did, how it turned out and what would have been better.
// (Her own story is told in the campaign.) Reficul comments on your moves while you play him.

/* ---------- portrait ---------- */
const VALERIE_SVG = (cls = "") =>
  `<svg class="valsvg ${cls}" viewBox="0 0 120 140" aria-hidden="true"><defs>
  <linearGradient id="vsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1f4d"/><stop offset="1" stop-color="#3c2a62"/></linearGradient>
  <linearGradient id="vdress" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f6ae0"/><stop offset="1" stop-color="#1b3a96"/></linearGradient>
  <linearGradient id="vhair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8642a"/><stop offset="1" stop-color="#7a2e14"/></linearGradient>
  <radialGradient id="vskin" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#ffe6d2"/><stop offset="1" stop-color="#f2c6a8"/></radialGradient></defs>
  <path d="M10 140V52a50 50 0 0 1 100 0v88z" fill="url(#vsky)"/>
  <circle cx="88" cy="30" r="7" fill="#fff6d8"/><circle cx="91" cy="28" r="6" fill="url(#vsky)"/>
  <g fill="#fff" opacity=".8"><circle cx="24" cy="40" r=".9"/><circle cx="40" cy="22" r=".7"/><circle cx="70" cy="18" r=".8"/><circle cx="100" cy="56" r=".7"/></g>
  <path d="M27 140c-3-30 2-52 8-72 4-16 14-26 25-26s21 10 25 26c6 20 11 42 8 72z" fill="url(#vhair)"/>
  <path d="M30 140c2-16 10-26 30-28 20 2 28 12 30 28z" fill="url(#vdress)"/>
  <path d="M44 114c5 7 11 10 16 10s11-3 16-10" fill="none" stroke="#e0a81c" stroke-width="2.4"/>
  <circle cx="60" cy="123" r="3" fill="#e0a81c"/><circle cx="60" cy="123" r="1.4" fill="#9fd0ff"/>
  <path d="M53 98h14v14c-2 3-5 4-7 4s-5-1-7-4z" fill="#f2c6a8"/>
  <ellipse cx="60" cy="78" rx="18" ry="22" fill="url(#vskin)"/>
  <path d="M41 76c0-18 8-28 19-28s19 10 19 28c-4-9-9-14-19-15-10 1-15 6-19 15z" fill="url(#vhair)"/>
  <path d="M42 72c-3 14-2 30 2 40M78 72c3 14 2 30-2 40" stroke="#8a3a18" stroke-width="5" stroke-linecap="round" fill="none"/>
  <path d="M46 56l4-9 5 6 5-9 5 9 5-6 4 9z" fill="#ffd65a" stroke="#a8740c" stroke-width="1.1" stroke-linejoin="round"/>
  <circle cx="60" cy="49" r="2.4" fill="#5aa8ff" stroke="#a8740c" stroke-width=".8"/>
  <path d="M51 79q3-2.5 6 0M63 79q3-2.5 6 0" stroke="#3a1a10" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <circle cx="54" cy="80.5" r="1.2" fill="#2a1512"/><circle cx="66" cy="80.5" r="1.2" fill="#2a1512"/>
  <circle cx="50" cy="87" r="3" fill="#ff9fb0" opacity=".45"/><circle cx="70" cy="87" r="3" fill="#ff9fb0" opacity=".45"/>
  <path d="M56 91q4 3 8 0" stroke="#b5485a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="M10 140V52a50 50 0 0 1 100 0v88" fill="none" stroke="#6b5a48" stroke-width="5"/>
</svg>`;

/* ---------- Princess Valerie's review ---------- */
const VPN = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
const VVAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const vpick = (arr, i) => arr[Math.abs(i) % arr.length];
function vMat(fen, c) {
  let v = 0;
  for (const p of fenBoard(fen)) if (p) v += (p.c === c ? 1 : -1) * VVAL[p.t];
  return v;
}
// who "you" are in this game, or null when both sides played on one screen
const vMe = (R) => (R.g && R.g.mode !== "local" && R.g.me ? R.g.me : null);
function vWho(R, c, cap) {
  const me = vMe(R);
  if (!me) return CN[c];
  if (c === me) return cap ? "You" : "you";
  return R.g.mode === "bot"
    ? cap
      ? foeName(R.g.who).replace(/^the /, "The ")
      : foeName(R.g.who)
    : cap
      ? "Your opponent"
      : "your opponent";
}
const vCap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// a plain description of a move, for her comments
function vMove(R, i) {
  const e = R.P[i],
    mv = e.mv,
    B = fenBoard(R.fens[i]);
  if (!mv || mv.f == null) return { txt: e.text, cap: null };
  const p = B[mv.f],
    t = B[mv.t],
    pn = p ? VPN[p.t] : "piece";
  const D = {
    assassin: `struck with the Assassin, sending the ${pn} to ${NAME(mv.t)}`,
    cupid: `fired Cupid's arrow from ${NAME(mv.f)}`,
    intercept: `let Cupid guard the queen`,
    horse: `swung the Horse Smith's hammer, the knight landing on ${NAME(mv.t)}`,
    joker: `let the Jester strike on ${NAME(mv.t)}`,
    jstep: `stepped the Jester to ${NAME(mv.t)}`,
    escort: `rode the king to ${NAME(mv.t)} with the Royal Escort`,
    castle: `castled`,
  };
  let txt = D[mv.k] || `moved the ${pn} from ${NAME(mv.f)} to ${NAME(mv.t)}`;
  let cap = null;
  if (t && p && t.c !== p.c) {
    cap = VPN[t.t];
    if (!D[mv.k]) txt = `took the ${cap} on ${NAME(mv.t)} with the ${pn}`;
  } else if (mv.k === "ep") {
    cap = "pawn";
    txt = `took a pawn en passant`;
  }
  if (mv.p) txt += `, promoting to a ${VPN[mv.p] || "queen"}`;
  return { txt, cap };
}
const vPct = (x) => Math.round(Math.max(0, Math.min(100, x))) + "%";
const VPRAISE = {
  divine: [
    "Magnificent! You called on your deity at exactly the right moment, and no ordinary move came close.",
    "Divine! That is how the old gods meant their powers to be used.",
  ],
  sac: [
    "A true sacrifice! Ordinary chess calls it a loss, but your deity powers pay it all back.",
    "Bold and clever. You gave up material on purpose, and the powers made it worth it.",
  ],
  best: [
    "That was the best move on the board. Even the Deity could not have found better.",
    "Perfect. I would have played exactly that.",
    "The strongest move there was. Well done.",
  ],
  exc: ["Excellent, very nearly perfect.", "A fine move. You kept everything under control."],
  good: [
    "A solid move, though not the sharpest.",
    "Reasonable. It keeps the game going, but there was something better.",
  ],
  inac: ["A small slip. Nothing terrible, but it let some of your advantage go.", "Not quite precise."],
  mist: ["That was a mistake, I'm afraid.", "Oh, careful. That one cost you."],
  blun: ["Oh no... that was a blunder.", "A blunder! I had to look away from my window."],
};
const VTIP = {
  inac: [
    "Before you move, ask what your opponent wants to do next.",
    "Look for moves that improve your worst-placed piece.",
  ],
  mist: [
    "Check every capture and every check your opponent could answer with, deity powers included.",
    "When you are unsure, keep your pieces protected by each other.",
  ],
  blun: [
    "Before every move, look at each of your pieces and ask: can it be taken?",
    "Remember the deity powers. An Assassin's rook or Cupid's arrow can reach where ordinary pieces cannot.",
  ],
};
// her words for one move (or the start of the game when i < 0); returns html for the card
function valerieSays(R, i, C) {
  const n = R.fens.length,
    me = vMe(R);
  if (i < 0) {
    const mine = me ? [me] : ["w", "b"];
    const parts = [];
    parts.push("I am Princess Valerie, and I have watched your game. Let me tell you what I saw.");
    if (R.done < n)
      parts.push("I am still studying your moves. Browse the game while I watch, and I will tell you more.");
    else {
      for (const c of mine) {
        const cl = C.map((x, j) => (x && R.P[j].c === c ? { x, j } : null)).filter(Boolean),
          ac = cl.filter((o) => o.x.k !== "claim"),
          acc = ac.length ? ac.reduce((a, o) => a + o.x.acc, 0) / ac.length : null,
          bl = cl.filter((o) => o.x.k === "blun").length,
          great = cl.filter((o) => ["best", "divine", "sac"].includes(o.x.k)).length,
          worst = ac.slice().sort((a, b) => b.x.drop - a.x.drop)[0],
          div = cl.find((o) => o.x.k === "divine" || o.x.k === "sac");
        const who = me ? "You" : CN[c];
        let s = `${who} played with ${acc == null ? "no graded moves" : acc.toFixed(0) + "% accuracy"}, with ${great} top move${great === 1 ? "" : "s"}`;
        s += bl ? ` and ${bl} blunder${bl === 1 ? "" : "s"}.` : " and not a single blunder.";
        if (div)
          s += ` Your finest moment was move ${R.P[div.j].n}, where ${me ? "you" : "they"} ${vMove(R, div.j).txt}.`;
        if (worst && worst.x.drop >= 10)
          s += ` The turning point was move ${R.P[worst.j].n}: ${me ? "you" : "they"} ${vMove(R, worst.j).txt}, and the winning chances fell by ${Math.round(worst.x.drop)} points.`;
        parts.push(s);
      }
      const res = R.res || "";
      if (me && R.g.mode === "bot")
        parts.push(
          /White wins|Black wins/.test(res) &&
            new RegExp((me === "w" ? "White" : "Black") + " wins").test(res)
            ? `You beat ${foeName(R.g.who)}! Well played.`
            : /draw|Draw|Stalemate/.test(res)
              ? "A draw against the Deity himself. That is no small thing."
              : "He won this time, but I saw where you can beat him. Step through the moves with me.",
        );
      else parts.push("Step through the moves, and I will tell you what each one did.");
    }
    const html = parts.map((p) => `<p>${p}</p>`).join("");
    return { html };
  }
  const e = R.P[i],
    c = C[i];
  if (!c) return { html: "<p>I am still studying this move…</p>" };
  const mover = e.c,
    mine = !me || mover === me,
    s = mover === "w" ? 1 : -1;
  const who = vWho(R, mover, true),
    mvd = vMove(R, i),
    wb = winP(s * revVal(R, i)),
    wa = winP(s * revVal(R, i + 1));
  const out = [];
  // 1. what happened
  if (c.k === "claim") out.push(`${who} claimed a third deity: ${e.text.replace(/[^\w\s'’-]/g, "").trim()}.`);
  else out.push(`${who} ${mvd.txt}${e.fx ? ` (${e.fx.replace(/<[^>]+>/g, "")})` : ""}.`);
  // 2. how it turned out
  const nx = R.P[i + 1],
    nxm = nx && nx.mv,
    lost = nxm && nxm.t === e.mv.t && /×/.test(nx.text),
    mat2 = i + 2 < n ? vMat(R.fens[i + 2], mover) - vMat(R.fens[i], mover) : null;
  let res = `${mine ? (me ? "Your" : CN[mover] + "'s") : me ? "His" : CN[mover] + "'s"} winning chances went from ${vPct(wb)} to ${vPct(wa)}`;
  if (Math.abs(revVal(R, i + 1)) >= MATE)
    res =
      s * revVal(R, i + 1) > 0
        ? `From here there was a forced checkmate for ${mine && me ? "you" : CN[mover]}`
        : `From here the checkmate could not be stopped`;
  if (lost && c.k !== "sac") res += `, and the reply took that piece straight away`;
  else if (mat2 != null && mat2 >= 2)
    res += `, and ${mine && me ? "you" : "they"} came out ${mat2 >= 5 ? "well" : "a piece"} ahead`;
  else if (mat2 != null && mat2 <= -2 && c.k !== "sac")
    res += `, and it cost ${mine && me ? "you" : "them"} material`;
  out.push(res + ".");
  // 3. her verdict
  if (mine) out.push(vpick(VPRAISE[c.k] || ["An interesting choice."], i));
  else
    out.push(
      ["mist", "blun"].includes(c.k)
        ? vpick(["Even he makes mistakes! This was your chance.", "Ha! He slipped. Did you notice?"], i)
        : ["best", "divine", "exc"].includes(c.k)
          ? vpick(["A strong move, I hate to admit it.", "He found the best move. He usually does."], i)
          : "An ordinary move from him.",
    );
  // 4. what would have been better
  const bu = R.best[i],
    bx = R.bx && R.bx[i];
  if (bu && !["best", "claim", "divine", "sac"].includes(c.k)) {
    const bt = bx ? bx.t : uciText(R.fens[i], bu),
      bv = winP(s * revVal(R, i));
    out.push(
      `${mine ? "Better was" : "He should have played"} <b>${bt}</b>${bx ? ", a deity move" : ""}, which would have kept ${mine && me ? "your" : "the"} chances near ${vPct(bv)}.`,
    );
    if (mine && VTIP[c.k]) out.push(vpick(VTIP[c.k], i));
  }
  // 5. against the Deity: was his slip punished?
  if (!mine && ["mist", "blun"].includes(c.k) && R.best[i + 1]) {
    const yc = C[i + 1];
    out.push(
      yc && ["best", "exc", "divine", "sac"].includes(yc.k)
        ? "And you punished it. Good."
        : `Your best answer would have been <b>${R.bx && R.bx[i + 1] ? R.bx[i + 1].t : uciText(R.fens[i + 1], R.best[i + 1])}</b>.`,
    );
  }
  const html = out.map((p) => `<span>${p}</span>`).join(" ");
  return { html };
}
// the card shown in the review, above the move details
function valerieCard(R, C) {
  const w = valerieSays(R, R.cur, C);
  const h = `<div class="valc"><div class="valp">${VALERIE_SVG()}</div><div class="valt"><div class="valn"><b>Princess Valerie</b><small>Your reviewer</small></div><div class="vals" aria-live="polite">${w.html}</div></div></div>`;
  return { h };
}
function valerieWire() {
  // the review is Valerie's: the Deity's last words make way for her
  const ud = document.getElementById("udsay");
  if (ud) ud.classList.remove("on");
  udN++;
}

/* ---------- Reficul talks while you play him ---------- */
const UDL = {
  start: [
    "Another challenger. Watch closely as I crush you.",
    "You dare challenge me? Very well. Begin.",
    "Kneel now and save us both the time.",
  ],
  take: [
    "HA! I caught your {p}!",
    "Your {p} is mine!",
    "Another {p} for my collection.",
    "Did you need that {p}? Too late!",
  ],
  takeBig: ["Your {p}! Delicious!", "HA HA! There goes your {p}!"],
  check: ["Your king trembles before me!", "Check! Run, little king.", "Can you feel my gaze, little king?"],
  power: {
    assassin: "My Assassin strikes from the shadows!",
    cupid: "Cupid's arrow! Your pawn loves ME now.",
    intercept: "Cupid shields my queen. Try harder.",
    horse: "The Horse Smith's hammer falls!",
    joker: "The Jester laughs last!",
    jstep: "Where is my Jester going? You'll see.",
    escort: "My king rides where he pleases.",
    ghost: "My king walks through walls!",
    claim: "A third deity answers my call!",
  },
  lose: [
    "My {p}! You will pay for that!",
    "A lucky strike, mortal.",
    "You took my {p}... I will remember this.",
  ],
  loseSmall: ["A mere {p}. I have plenty more.", "Take it. It changes nothing."],
  gotCheck: ["You dare check a god?", "My king is not impressed."],
  theirPower: ["Cheap tricks, mortal.", "Your little deity will not save you.", "Clever... for a mortal."],
  sac: "You gave up a knight on purpose? Sentimental fool.",
  quiet: [
    "Hmm.",
    "Your end draws near.",
    "I have seen this game a thousand times.",
    "Think carefully. Or don't. It won't matter.",
    "You think you have a chance. You are wrong.",
  ],
  win: ["KNEEL! The board is mine, as it always will be.", "Checkmate. Mark another victory for me."],
  loss: ["Impossible... how did a mortal do this?!", "This... cannot be. I will have my revenge."],
  draw: ["A draw. You live... for now."],
};
// the Jester's own lines, when you challenge the Jester
const JSL = {
  start: [
    "Welcome, welcome! Come and play in my little trap.",
    "Ha-ha! Catch me if you can. You can't.",
    "Step right up! Every Jester you take is only a mask.",
  ],
  take: ["Tee-hee! Your {p} fell for it!", "Oops! Was that your {p}?", "A {p}! How delightful!"],
  takeBig: ["Your {p}! What a jolly trick!", "Ha-ha-HA! Your {p} is mine!"],
  check: ["Knock knock! Who's there? Check!", "Peekaboo, little king!", "Run, run, your majesty!"],
  power: {
    joker: "Surprise! The Jester strikes!",
    jstep: "Hop, skip and a jump!",
    assassin: "My Assassin tells the best jokes. Deadly ones.",
    cupid: "Your pawn has fallen in love with my act!",
    intercept: "A shield of feathers! Ha!",
    horse: "Clang! Clang! The hammer joins the show!",
    escort: "The king takes a little stroll!",
    ghost: "Now you see my king, now you don't!",
    claim: "Another friend joins the circus!",
  },
  lose: ["My {p}! Rude!", "Hey! That {p} was my favourite!", "You took my {p}? No more jokes for you."],
  loseSmall: ["Take it, take it. Plenty more where that came from.", "A {p}? I wasn't using it anyway."],
  gotCheck: ["Ooh, tickles!", "Check? How rude!"],
  theirPower: ["Show-off!", "Not bad... for an amateur clown.", "Ha! I've seen better tricks."],
  sac: "A knight thrown away on purpose? Now THAT is comedy!",
  trapMe: [
    "Ha! You caught nothing but a mask!",
    "Missed me! I'm somewhere else now.",
    "Poof! Guess where I went.",
  ],
  trapYou: ["Oh, it slipped away? Sneaky!", "Your Jester ran off! I'll find it."],
  quiet: [
    "La-la-la...",
    "Tick, tock.",
    "Which pawn am I? Hmm?",
    "Don't look so serious!",
    "Is it my turn yet?",
  ],
  win: ["Curtain call! The Jester wins!", "Checkmate! What a show! Same time tomorrow?"],
  loss: ["Wha-? Not funny. Not funny at all!", "You... beat the Jester? I'll get you next show!"],
  draw: ["A draw! Nobody laughs. How boring."],
};
// the Assassin's lines, in the first battle of the campaign
const ASL = {
  start: ["Your father never saw me either.", "Put the crown down, little princess.", "You should have run."],
  take: ["Your {p} never heard me coming.", "One {p} less between us.", "Silence, {p}."],
  takeBig: ["Your {p}. Quick and clean.", "Without your {p}, who will protect you?"],
  check: ["I can hear your king's heartbeat.", "There is nowhere to hide.", "Check. Closer now."],
  power: {
    assassin: "No wall can stop me.",
    escort: "The king moves in my shadow.",
    ghost: "The king fades from sight.",
    claim: "Another blade in the dark.",
  },
  lose: ["My {p}! You have your father's hands.", "Hm. You are quicker than he was."],
  loseSmall: ["A {p} is nothing to me.", "Take it. I need only one blade."],
  gotCheck: ["You dare come this close?", "Careful, princess."],
  theirPower: ["Where did you learn that?"],
  sac: "You give your own away? Cold. I like it.",
  quiet: ["...", "The storm covers every footstep.", "Look behind you.", "Tick. Tock."],
  win: ["Sleep now, princess.", "The line of Hadevlnyia ends here."],
  loss: ["Bested... by a child of the crown...", "The shadows... are yours now..."],
  draw: ["You live. For tonight."],
};
// the Horse Smith's lines, in the second battle
const HSL = {
  start: ["A crown does not make a rider. Show me.", "Mind the sparks, princess.", "Lose a piece, but keep your head."],
  take: ["Your {p} was poorly forged.", "One blow, one {p}.", "That {p} had a crack in it."],
  takeBig: ["Your {p}! Even good steel breaks.", "There goes your {p}. Breathe. Think."],
  check: ["Your king stands too close to the fire.", "Check. Do not flinch.", "Hot iron, little king."],
  power: { horse: "Two blows from one hammer!" },
  lose: ["My {p}. A clean strike, I will give you that.", "Hm. You hit harder than you look."],
  loseSmall: ["A {p}? I have a whole box of nails.", "Take it. I shall forge another."],
  wake: ["You have woken my hammer, princess.", "One horse falls. The other remembers."],
  gotCheck: ["Check? My king has seen worse storms.", "Good. Strike while it is hot."],
  theirPower: ["That blade belonged to a killer. Be careful with it."],
  sac: "You gave a knight away? My horses would not like that.",
  quiet: ["Patience. Iron bends when it is ready.", "The horse is watching you.", "Hm.", "My fire has all night."],
  win: ["Go home, princess. The road would break you.", "Not yet a rider. Come back when you are."],
  loss: ["Ha! You lost pieces and kept your head. The horse is yours to ride.", "Well struck. I have nothing more to teach you tonight."],
  draw: ["Neither of us broke. Again, some other night."],
};
// the bosses of chapters three to eight
const CSL = {
  escort: {
    start: ["No one crosses. Set up your pieces.", "I have a king to protect. So do you, it seems.", "Thirty years on this bridge, princess."],
    take: ["Your {p} was out of line.", "One {p} fewer on my bridge.", "Halt. That was your {p}."],
    takeBig: ["Your {p} has fallen. Will you turn back now?", "That {p} deserved a better commander."],
    check: ["Your king is under arrest.", "Check. Stand still.", "I see your king, princess."],
    power: { escort: "My king rides with me!" },
    lose: ["My {p}! Hold the line!", "That {p} served with honour."],
    loseSmall: ["A {p} knows his duty.", "One man down. The gate holds."],
    gotCheck: ["To me, sire! Mount up!", "You will not touch the king."],
    theirPower: ["Whose power is that? It does not look like yours.", "I have seen that trick once before. It killed a king."],
    sac: "You give up your own so easily?",
    quiet: ["I can stand here all night.", "The bridge is closed.", "Hm. A soldier's move.", "My rooks are my king's horses."],
    win: ["Go home, princess. Tell them the bridge held.", "You fought fairly. The gate stays shut."],
    loss: ["You fight like somebody who tells the truth. Pass."],
    draw: ["Neither of us yields. I can respect that."],
  },
  martyr: {
    start: ["Sit down, child. The candles have time.", "What are you ready to give up?", "Everything on this board will be mourned."],
    take: ["Your {p}. I shall light a candle for it.", "It did not suffer.", "Rest now, little {p}."],
    takeBig: ["Your {p}. That one hurt you. Good.", "To lose a {p} is only the beginning of wisdom."],
    check: ["Your king is afraid. So was I, once.", "Check. Breathe, child."],
    power: { martyr: "He knew what it would cost, and he went." },
    lose: ["My {p} gave itself gladly.", "Take the {p}. Somebody always must be the first."],
    loseSmall: ["A {p}. A small flame, but a flame.", "It is all right."],
    gotCheck: ["Now you are asking the right question.", "Check. You have warm hands again."],
    theirPower: ["Careful. Every power is borrowed.", "What is given can be taken back."],
    sac: "You let it go on purpose. You begin to understand.",
    took: ["Whoever strikes the martyr falls with him.", "He took you with him, child. They always do.", "Never take an armed bishop lightly."],
    quiet: ["Snow is falling. Do you hear it?", "Patience is also a sacrifice.", "Look at my bishops before you look at my king."],
    win: ["Not today. Warm yourself, and try again.", "The candle can wait. So can I."],
    loss: ["You gave up what you loved and went on. The flame is yours."],
    draw: ["Two candles, burnt down evenly."],
  },
  // the bonus story: long ago, against his friend Reficul
  martyr9: {
    start: ["Turn back, my friend. The stars need you.", "I do not want to win this. I want you to stop.", "You taught me this game. Do you remember?"],
    take: ["Your {p}. It believed in you.", "Every {p} you spend was somebody's light.", "Rest now, little {p}."],
    takeBig: ["Your {p}. Is the throne worth that much?", "A {p}, for a chair nobody wants."],
    check: ["Check. There is still time to come down.", "Your king is uneasy. Listen to him."],
    power: { martyr: "He knew what it would cost, and he went." },
    lose: ["My {p}. You did not even look at it.", "Take the {p}. You are used to taking now."],
    loseSmall: ["A {p}. A small flame, but a flame.", "It forgives you."],
    gotCheck: ["You shine so brightly. It hurts to look at you.", "Check. You were always the better player."],
    theirPower: ["That power was lent to you, not given.", "You wear them all like jewels."],
    sac: "You let it go so easily. That worries me most.",
    took: ["Whoever strikes me falls with me. I told you.", "That is my law, old friend. It holds for angels, too."],
    quiet: ["The gods are still asleep. We could simply go home.", "Look into the mirror again. Who is that?", "Your halo is flickering."],
    win: ["It is over. Come, the stars are waiting."],
    loss: ["You have won. I am so sorry."],
    draw: ["Then let it stay empty, for both of us."],
  },
  cupid: {
    start: ["Ready? This will tickle.", "I never miss. I only sometimes regret.", "Let us see what is under those thorns!"],
    take: ["Your {p}! Heartbreaking.", "It was not meant to be, little {p}.", "Oh dear, your {p}."],
    takeBig: ["Your {p}! That is what I call a crush.", "A {p}! Be still, my heart."],
    check: ["Your king is blushing.", "Check! He cannot run from love.", "Look out, little king!"],
    power: { cupid: "Love at first sight! That pawn is mine now." },
    lose: ["My {p}! You cruel thing.", "Ouch. My {p}! Did that make you angry? Good!"],
    loseSmall: ["Plenty more where that {p} came from.", "Ah well. First loves never last."],
    gotCheck: ["Oh! You are chasing me now?", "Check? How forward of you."],
    theirPower: ["Was that yours? How delightful!", "Ooh, a present from an old friend."],
    sac: "You gave that away? That is almost romantic.",
    quiet: ["My queen has her eye on somebody.", "I can hear your heart from here. A little.", "Pawns fall in love so easily."],
    win: ["You were not really trying. Come back when it hurts.", "Love wins! Well, I do."],
    loss: ["There it is! You wanted that. Now hold still."],
    draw: ["It is complicated between us."],
  },
  mask: {
    start: ["Ladies and gentlemen: the princess and the fool!", "Guess which pawn I am. Go on, guess!", "One of us is pretending. Oh, wait. That is me."],
    take: ["Your {p} has left the stage!", "A {p}! And the crowd goes wild.", "Ta-da! No more {p}."],
    takeBig: ["Your {p}! What a finale!", "The {p} dies in the second act. It always does."],
    check: ["Peekaboo, little king!", "Check! Cue the thunder.", "Why so pale, Your Majesty?"],
    power: { joker: "Surprise! It was me all along.", jstep: "Now you see me..." },
    trapMe: ["Did you think that was my face?"],
    trapYou: ["Oh, very good. That one stung."],
    lose: ["My {p}! That was not in the script.", "Not the {p}! It knew all my songs."],
    loseSmall: ["Wrong pawn! Or was it?", "I have plenty of masks left."],
    gotCheck: ["You are supposed to laugh, not to attack.", "Check? Who wrote this?"],
    theirPower: ["You learned that from me, did you not?", "Oh, bravo! Encore!"],
    sac: "You gave it away. I know the feeling.",
    quiet: ["You laughed at the campfire. I did not.", "Shh. Listen. Bells.", "It was easier when you did not know.", "Do not look at me like that."],
    win: ["Curtain! No applause, please.", "And she lived sadly ever after."],
    loss: ["Not the mask. Please. Not the last one."],
    draw: ["An open ending. How modern."],
  },
  mirror: {
    start: ["I know every move you will make.", "Look at me. You never look at me.", "Shall we play for what you did?"],
    take: ["You let your {p} die. You are good at that.", "Your {p}. Did you even notice?", "Gone, like the others."],
    takeBig: ["Your {p}. Whose fault was that?", "You always lose what you hold most tightly."],
    check: ["You cannot protect a king. You never could.", "Check. Remember that night?"],
    power: { assassin: "You remember this blade.", horse: "She died for you. Twice, now.", martyr: "This is what your friends are for, is it not?", escort: "Run, father. Run.", cupid: "You call this love?", joker: "He fooled you once. I shall do it again.", jstep: "Still guessing?" },
    trapYou: ["You knew that trick. Of course you did."],
    trapMe: ["You believed in him, too."],
    lose: ["Go on. Take my {p}. I deserve it.", "My {p}. That is only fair."],
    loseSmall: ["Take it. It does not matter.", "That will not make it better."],
    gotCheck: ["Do it, then.", "Why do you not hate me?"],
    theirPower: ["That was mine first.", "We won that together. Does that not shame you?"],
    sac: "Another one who paid for you.",
    quiet: ["You signed it. Your hand did not even shake.", "I am what you left behind.", "It is cold in the mirror.", "What would he say, if he knew?"],
    win: ["You see? You cannot get past me.", "Stay here. It is quiet here."],
    loss: ["Go on, then. I deserve it."],
    draw: ["We are even. We always are."],
  },
  reficul: {
    start: ["All six, then. You have been busy, princess.", "I was an angel once. I shall play like one.", "Take care of him. If he falls, he is mine."],
    take: ["Your {p} will be looked after down here.", "One more window with a light in it.", "Do not weep for a {p}. I have done enough of that."],
    takeBig: ["Your {p}. It fell as I did: from very high.", "Another feather gone, princess. Your {p}."],
    check: ["Kneel, old king.", "Check. I can already feel the crown.", "Your father is tired. Let him rest."],
    power: { assassin: "He served me first.", horse: "Even fire comes home to me.", martyr: "A saint, in my service. Is it not sad?", escort: "Every king runs in the end.", cupid: "Love is only another way to fall.", joker: "He still has a mask with my name on it.", jstep: "He knows his way in the dark." },
    trapMe: ["You trusted a pawn. You do not learn."],
    trapYou: ["So he really has left me."],
    lose: ["My {p}. It has been a long time since something hurt.", "You are taking my kingdom apart, piece by piece."],
    loseSmall: ["Take it. I have waited longer than you have lived.", "A {p}. A grain of ash."],
    gotCheck: ["You would strike a fallen angel?", "Check. You have your mother's courage."],
    theirPower: ["I gave the world that power, and it is used against me.", "They stand with you. Nobody ever stood with me."],
    sac: "You still give things away as if there were always more.",
    quiet: ["Do you hear the bells? They ring for a coronation.", "It never snows down here. I miss it.", "I do not hate you, princess.", "One king. That is all I ask."],
    win: ["Kneel, old man. It will not hurt.", "It is done. Bring me the crown."],
    loss: ["So close. I could already feel the weight of it."],
    draw: ["Then I shall wait. I am good at waiting."],
  },
};
let udN = 0,
  udQuiet = 0,
  udHide = 0;
function udLine(f) {
  if (!S.bot || S.lesson) return null;
  const me = S.bot.c,
    mine = f.c === me,
    pn = (t) => VPN[t] || "piece";
  const big = (f.victims || []).reduce((a, v) => (VVAL[v.t] > VVAL[a] ? v.t : a), "p");
  const L = CSL[S.camp && campB().say] || { jester: JSL, assassin: ASL, smith: HSL, ...CSL }[S.bot.who] || UDL;
  const r = (a) => a[Math.floor(Math.random() * a.length)].replace("{p}", pn(big));
  if (f.k === "start" || f.k === "chaos") return r(L.start);
  if (f.over || f.k === "end") {
    const res = S.result || "",
      w = new RegExp((me === "w" ? "White" : "Black") + " wins").test(res),
      l = new RegExp((me === "w" ? "Black" : "White") + " wins").test(res);
    return w ? r(L.win) : l ? r(L.loss) : r(L.draw);
  }
  if (["draft", "offer", "jpick"].includes(f.k)) return null;
  if (f.martyr && f.martyr.vc === me && (L.took || L.power.martyr)) return L.took ? r(L.took) : L.power.martyr;
  if (f.jtrap && L.trapMe) return r(f.jtrap.c === me ? L.trapMe : L.trapYou);
  if (mine) {
    if (L.power[f.k]) return L.power[f.k];
    if (f.k === "claim") return L.power.claim;
    if (f.captured) return r(VVAL[big] >= 5 ? L.takeBig : L.take);
    if (f.check) return r(L.check);
    if (++udQuiet % 5 === 3) return r(L.quiet);
    return null;
  }
  if (f.vsac) return L.sac;
  if (f.hsact && f.hsact.c === me && L.wake) return r(L.wake);
  if (f.check) return r(L.gotCheck);
  if (["assassin", "cupid", "horse", "joker", "jstep", "escort", "claim", "intercept", "ghost"].includes(f.k))
    return r(L.theirPower);
  if (f.captured) return r(VVAL[big] >= 5 ? L.lose : L.loseSmall);
  return null;
}
function udSay(text) {
  const n = ++udN;
  let el = document.getElementById("udsay");
  if (!el) {
    el = document.createElement("div");
    el.id = "udsay";
    el.className = "udsay";
    el.setAttribute("role", "status");
    // a boss of the campaign speaks from his place behind the board
    ((S.camp && document.querySelector("#boss") && $(".game")) || document.body).appendChild(el);
  }
  const fig = { jester: "joker", assassin: "assassin", smith: "horse", escort: "escort", martyr: "martyr", cupid: "cupid", mask: "joker" }[S.bot && S.bot.who];
  el.innerHTML = `<span class="udsi${fig ? " jst" : ""}">${fig ? figSvg(fig) : typeof UDSVG !== "undefined" ? UDSVG : ""}</span><span class="udst"><small>${BotName()}</small>${hx(text)}</span>`;
  el.classList.remove("on");
  void el.offsetWidth;
  el.classList.add("on");
  clearTimeout(udHide);
  udHide = setTimeout(
    () => {
      if (n === udN) el.classList.remove("on");
    },
    3600 + text.length * 35,
  );
}
function udTalk(f) {
  try {
    const t = udLine(f);
    if (t) udSay(t);
  } catch (e) {}
}
