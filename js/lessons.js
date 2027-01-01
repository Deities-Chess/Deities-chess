// Deities Chess · Tutorial lessons and puzzles
/* ---------- tutorial and puzzles ---------- */
const TUT = [
  {
    d: "assassin",
    t: "The Assassin",
    goal: "Slip through the pawn on d6 and take the queen.",
    pcs: "wKh1 wPf2 wPg2 wPh2 wRd1 bKg8 bPf7 bPg7 bPh7 bQd8 bPd6 bRa2 bPa7",
    dei: { w: ["assassin"] },
    text: "<p>Once per game, one rook may pass through exactly one piece (yours or the enemy’s, never a king) and carry on: to a square beyond it, or to capture the first enemy behind it.</p><p>The pawn on d6 walls off the d-file. Ordinary chess says your rook can’t reach the queen. The Assassin says otherwise.</p>",
    sol: [{ f: "d1", t: "d8", k: "assassin" }],
    after:
      "Checkmate! The rook went through the wall, took the queen and checks along the back rank, where Black’s own pawns trap the king. The Assassin works once, so save it for a moment like this.",
  },
  {
    d: "horse",
    t: "The Horse Smith",
    goal: "Take the bishop on d5 and the queen on e7 in one move.",
    pcs: "wKg1 wPf2 wPg2 wPh2 wNc3 bKg8 bPf7 bPg7 bPh7 bBd5 bQe7 bRc7 bPa7",
    dei: { w: ["horse"] },
    set: (T) => {
      T.pw.w.horse.act = true;
    },
    text: "<p>The Horse Smith sleeps until one of your knights is captured. Then your other knight gets the power: when it captures, it also removes a second enemy piece that it attacks from its landing square (not allowed if that square also attacks the enemy king).</p><p>Your other knight has already fallen, so this one is awake. Look at what it would attack from d5.</p>",
    sol: [{ f: "c3", t: "d5", k: "horse", x: "e7" }],
    after:
      "Bishop and queen in one blow. To use it a second time, walk the same knight back to the square it started on: it recharges when it lands there.",
  },
  {
    d: "martyr",
    t: "The Martyr",
    goal: "Capture on g7 with your armed bishop, giving check.",
    pcs: "wKa1 wPa2 wPb2 wRg1 wBc3 bKh8 bPg7 bPh7 bRg8 bQf8 bPa7 bPb7",
    dei: { w: ["martyr"] },
    set: (T) => {
      T.board[SQ("c3")].caps = 1;
    },
    text: "<p>A bishop that captures is armed (gold M badge). The first non-king piece that captures an armed bishop is removed too. Careful: if the armed bishop then makes a quiet move (no capture) it is disarmed, until it captures again.</p><p>Your bishop on c3 is armed. Take the pawn on g7: it stays armed and gives check. The king can’t take it (your rook guards g7) and can’t move, so Black has to capture it, and whatever captures it falls with it.</p>",
    sol: [
      { f: "c3", t: "g7" },
      { opp: 1, f: "f8", t: "g7" },
    ],
    after: "The queen took the bait and the Martyr took the queen down with it. A bishop for a queen.",
  },
  {
    d: "escort",
    t: "The Royal Escort",
    goal: "Your king is in check with nowhere to run. Escape with the Escort.",
    pcs: "wKg1 wPf2 wPg2 wPh2 wRg4 bKa8 bPa7 bPb7 bRe1 bPh7",
    dei: { w: ["escort"] },
    text: "<p>Once per game, your king may ride with a friendly rook on its rank or file and land behind that rook (any empty square beyond it, up to the next piece) or in front of it (any empty square between the rook and the king, back to the next piece). Pieces between the king and the rook don’t matter, and it can be used to escape check.</p><p>The rook on e1 has you in a back-rank mate in ordinary chess. Your rook on g4 is on the king’s file: land behind it, or in front of it on g3…</p>",
    sol: [{ f: "g1", k: "escort" }],
    after:
      "The king rode past its own pawn and rook to safety. The Escort is once per game, and nobody can hold it together with Cupid or the Assassin.",
  },
  {
    d: "cupid",
    t: "Cupid",
    goal: "Seduce the pawn on d5 so it forks the rook and the queen.",
    pcs: "wKg1 wPf2 wPg2 wPh2 wQd1 bKg8 bPf7 bPg7 bPh7 bPd5 bRc6 bQe6 bPa7",
    dei: { w: ["cupid"] },
    text: "<p>Once per game, your queen converts the first enemy pawn in any of her lines. It becomes your pawn on the spot (pink badge): it moves forward for you, captures, gives check and can promote.</p><p>The d5 pawn is the first enemy pawn up the d-file. Look at what it would attack as a white pawn.</p>",
    sol: [{ f: "d1", t: "d5", k: "cupid" }],
    after:
      "The pawn that guarded Black’s centre now forks the rook and the queen. If the queen takes it, your own queen takes back down the d-file.",
  },
  {
    d: "joker",
    t: "The Jester",
    goal: "Strike the queen beside your secret Jester on e5.",
    pcs: "wKg1 wPf2 wPg2 wPh2 wPe5 wPa2 wPb2 bKg8 bPf7 bPg7 bPh7 bQd5 bRa8 bPa7",
    dei: { w: ["joker"] },
    set: (T) => {
      T.pw.w.joker.id = T.board[SQ("e5")].id;
    },
    text: "<p>At the start you secretly choose one of your pawns as the Jester (J badge, which only you see). Three times it may take a non-king enemy standing directly beside it by stepping diagonally forward onto the empty square behind it, or simply step one square diagonally forward without capturing. Each use costs one of the three.</p><p>Black’s queen thinks a pawn beside it is harmless.</p>",
    sol: [{ f: "e5", t: "d6", k: "joker" }],
    after: "The queen is gone and the Jester is revealed. It has two uses left: strikes or diagonal steps.",
  },
];
const PUZ = [
  {
    id: "p1",
    d: "joker",
    t: "The Jester’s last laugh",
    goal: "White to move and mate in one.",
    pcs: "wKh1 wRg1 wBc4 wPf6 wPa2 wPb2 bKh8 bNg6 bPh7 bRa8 bPa7 bPb7",
    dei: { w: ["joker"] },
    set: (T) => {
      T.pw.w.joker.id = T.board[SQ("f6")].id;
    },
    text: "<p>Your Jester is the pawn on f6. The black king looks safe behind its knight.</p>",
    hint: "The knight on g6 stands right beside your Jester.",
    sol: [{ f: "f6", t: "g7", k: "joker" }],
    after:
      "The Jester took the knight and landed on g7 with check. Your rook guards g7 and your bishop covers g8.",
  },
  {
    id: "p2",
    d: "assassin",
    t: "Through your own lines",
    goal: "White to move and mate in one.",
    pcs: "wKg1 wPf2 wPg2 wPh2 wRe1 wBe4 bKg8 bPf7 bPg7 bPh7 bQa5 bRc2 bPa7",
    dei: { w: ["assassin"] },
    text: "<p>Your bishop blocks your own rook. That’s no obstacle for the Assassin.</p>",
    hint: "The Assassin can pass through one of your own pieces too.",
    sol: [{ f: "e1", t: "e8", k: "assassin" }],
    after: "The rook passed through its own bishop and gave a back-rank mate.",
  },
  {
    id: "p3",
    d: "horse",
    t: "Hammer and anvil",
    goal: "White to move and mate in one.",
    pcs: "wKb1 wRh1 wBc4 wNe3 wPa2 wPb2 bKh8 bPg7 bNh6 bPg4 bPa7 bPb7 bRc8",
    dei: { w: ["horse"] },
    set: (T) => {
      T.pw.w.horse.act = true;
    },
    text: "<p>Your Horse Smith is awake. Your rook would love an open h-file.</p>",
    hint: "Capture with the knight, and remove the piece that blocks the h-file at the same time.",
    sol: [{ f: "e3", t: "g4", k: "horse", x: "h6" }],
    after: "The double strike removed the blocker on h6, and the rook mates down the open h-file.",
  },
  {
    id: "p4",
    d: "cupid",
    t: "A fatal attraction",
    goal: "White to move and mate in one.",
    pcs: "wKa2 wPa3 wQb2 wRg1 wBc4 bKh8 bPg7 bPh7 bRh2 bRa8 bPa7 bPb7",
    dei: { w: ["cupid"] },
    text: "<p>The pawn on g7 shields the black king, and your queen is pinned by the rook on h2. Cupid doesn’t need the queen to move.</p>",
    hint: "Your queen sees the g7 pawn along the long diagonal.",
    sol: [{ f: "b2", t: "g7", k: "cupid" }],
    after: "The seduced pawn checks the king from g7. Your rook guards it and your bishop covers g8.",
  },
  {
    id: "p5",
    d: "joker",
    t: "Side step",
    goal: "White to move and mate in one. There is nothing to capture.",
    pcs: "wKh1 wRg1 wBc4 wPf6 wPa2 wPb2 bKh8 bPh7 bRa8 bPa7 bPb7 bNb4",
    dei: { w: ["joker"] },
    set: (T) => {
      T.pw.w.joker.id = T.board[SQ("f6")].id;
    },
    text: "<p>Your Jester on f6 has no enemy beside it, but it has another trick.</p>",
    hint: "The Jester may step one square diagonally forward without capturing.",
    sol: [{ f: "f6", t: "g7", k: "jstep" }],
    after:
      "The Jester stepped to g7 with check. A pawn check can’t be blocked, your rook guards g7 and your bishop covers g8.",
  },
  {
    id: "p6",
    d: "martyr",
    t: "The bait",
    goal: "White to move: win Black’s queen.",
    pcs: "wKa1 wPa2 wPb2 wRg1 wBd4 wNf5 bKh8 bPg7 bPh7 bQf8 bRg8 bPa7 bPb7 bPc6",
    dei: { w: ["martyr"] },
    set: (T) => {
      T.board[SQ("d4")].caps = 1;
    },
    text: "<p>Your bishop on d4 is an armed Martyr. Remember: a quiet bishop move would disarm it.</p>",
    hint: "Capture with the bishop, with check, where the king can’t take it back.",
    sol: [
      { f: "d4", t: "g7" },
      { opp: 1, f: "f8", t: "g7" },
    ],
    after: "The queen had to take, and the Martyr took her down too.",
  },
  {
    id: "p7",
    d: "assassin",
    t: "Past the bodyguard",
    goal: "White to move and mate in one.",
    pcs: "bNg8 bKh8 bPh7 bBh6 wBf5 wKa3 wRh3",
    dei: { w: ["assassin"] },
    text: "<p>The black bishop on h6 guards the h-file. For most rooks, that is the end of the story.</p>",
    hint: "The Assassin can pass through one piece, even an enemy one.",
    sol: [{ f: "h3", t: "h7", k: "assassin" }],
    after:
      "The rook slipped past the bishop and took h7. Your bishop on f5 guards it, and Black’s own knight blocks g8.",
  },
  {
    id: "p8",
    d: "horse",
    t: "Clearing the file",
    goal: "White to move and mate in one.",
    pcs: "bKh8 bPg7 bRf6 wNd5 bPh5 wKc3 wRg3 wRh3",
    ha: true,
    dei: { w: ["horse"] },
    text: "<p>Your Horse Smith is awake. Two rooks wait on the g- and h-files, but a pawn on h5 is in the way.</p>",
    hint: "A knight that captures the rook on f6 also attacks h5.",
    sol: [{ f: "d5", t: "f6", k: "horse", x: "h5" }],
    after:
      "The knight took the rook and the h5 pawn in one strike. The h-file opens, and the knight on f6 covers g8 and h7.",
  },
  {
    id: "p9",
    d: "cupid",
    t: "A traitor in the ranks",
    goal: "White to move and mate in one.",
    pcs: "bKe8 bPd7 bPe7 bPf7 wNe6 wQd3 wKf3",
    dei: { w: ["cupid"] },
    text: "<p>The black king sits behind a wall of its own pawns.</p>",
    hint: "One of those pawns is in your queen’s line.",
    sol: [{ f: "d3", t: "d7", k: "cupid" }],
    after:
      "The pawn on d7 changed sides and checks the king. Your queen guards it, and your knight covers d8 and f8.",
  },
  {
    id: "p10",
    d: "joker",
    t: "The jester’s gambit",
    goal: "White to move and mate in one.",
    pcs: "bKd8 bPc7 wBa6 wPd6 bPe6 wNf6 wRe3 wKd1",
    jk: "d6",
    dei: { w: ["joker"] },
    text: "<p>Your Jester is the pawn on d6, right in front of the black king.</p>",
    hint: "There is an enemy pawn beside your Jester.",
    sol: [{ f: "d6", t: "e7", k: "joker" }],
    after:
      "The Jester struck the e6 pawn and landed on e7 with check. Your rook guards it, the knight covers d7 and e8, and the bishop covers c8.",
  },
];
function puzDone() {
  try {
    return JSON.parse(localStorage.getItem("dc-puz") || "{}") || {};
  } catch (e) {
    return {};
  }
}
function mkPos(L) {
  const T = fresh();
  T.modes = { trap: false, ghost: false };
  T.phase = "play";
  T.step = 4;
  T.clock = null;
  T.gid = null;
  for (let i = 0; i < 64; i++) T.board[i] = null;
  let id = 0;
  for (const tok of L.pcs.split(/\s+/)) {
    const sq = SQ(tok.slice(2));
    T.board[sq] = {
      t: tok[1].toLowerCase(),
      c: tok[0],
      id: id++,
      home: sq,
      moved: true,
      caps: 0,
      conv: false,
    };
  }
  T.dei = { w: [...(L.dei.w || [])], b: [...(L.dei.b || [])] };
  T.turn = L.side || "w";
  if (L.jk && T.board[SQ(L.jk)]) T.pw.w.joker.id = T.board[SQ(L.jk)].id;
  if (L.ha) T.pw.w.horse.act = true;
  if (L.caps) for (const q of L.caps) if (T.board[SQ(q)]) T.board[SQ(q)].caps = 1;
  if (L.set) L.set(T);
  return T;
}
const lessonDef = () =>
  S.lesson
    ? S.lesson.kind === "day"
      ? dailySpec(S.lesson.day)
      : S.lesson.kind === "gen"
        ? S.lesson.spec
        : (S.lesson.kind === "tut" ? TUT : PUZ)[S.lesson.i]
    : null;
const lessonOk = (m, e) =>
  m.from === SQ(e.f) &&
  (e.t == null || m.to === SQ(e.t)) &&
  (!e.k || m.type === e.k) &&
  (e.x == null || m.extra === SQ(e.x));
// A random puzzle is built on the Puzzles page and played on the play page
const GENKEY = "dc-gen";
function startGen(L) {
  if (!L) return;
  if (PAGE !== "play") {
    try {
      sessionStorage.setItem(GENKEY, JSON.stringify(L));
    } catch (e) {}
    return go("play", "?lesson=gen");
  }
  botStop();
  clearFx();
  S = mkPos(L);
  S.lesson = {
    kind: "gen",
    i: 0,
    spec: L,
    side: "w",
    step: 0,
    state: "play",
    msg: "",
    hint: false,
    tok: rid(),
  };
  flip = false;
  pre = null;
  psel = null;
  lastFx = null;
  settle();
  goGame();
}
// random puzzle: built in small slices so the page stays responsive
let genBusy = false;
function genStart(d) {
  if (genBusy) return;
  genBusy = true;
  const want = d === "any" ? pk1(KEYS) : d,
    lv = gLevels()[want],
    need = gNeed(lv, want);
  const seed = crypto.getRandomValues(new Uint32Array(1))[0],
    rnd = mrng(seed);
  let best = null;
  const t0 = Date.now();
  const msg = $("#genmsg");
  if (msg) msg.textContent = `The gods are setting up a level ${lv} ${SHORT[want]} puzzle…`;
  document.querySelectorAll(".genb").forEach((b) => (b.disabled = true));
  const done = (L) => {
    genBusy = false;
    startGen(gDress(L, want));
  };
  const step = () => {
    if (scr !== "puz") {
      genBusy = false;
      return;
    }
    const tEnd = performance.now() + 30;
    while (performance.now() < tEnd) {
      let L = null;
      try {
        L = genTry(want, rnd, lv);
      } catch (e) {}
      if (L) {
        if (L.decoy >= need.decoy && L.n >= need.pieces) return done(L);
        if (!best || L.score > best.score) best = L;
      }
    }
    // harder levels take longer to find; after a few seconds the hardest one found so far is used
    if (best && Date.now() - t0 > 4000) return done(best);
    if (Date.now() - t0 > 20000) {
      genBusy = false;
      if (msg) msg.textContent = "No puzzle found this time. Try again.";
      document.querySelectorAll(".genb").forEach((b) => (b.disabled = false));
      return;
    }
    setTimeout(step, 0);
  };
  setTimeout(step, 30);
}
const pk1 = (a) => a[Math.floor(Math.random() * a.length)];
// Lessons from the Tutorial and Puzzles pages open on the play page
function startLesson(kind, i) {
  const L = (kind === "tut" ? TUT : PUZ)[i];
  if (!L) return;
  if (PAGE !== "play") return go("play", `?lesson=${kind}&i=${i}`);
  if (scr === "game" && S.lesson && location.search)
    try {
      history.replaceState(null, "", `${PAGES.play}?lesson=${kind}&i=${i}`);
    } catch (e) {}
  botStop();
  clearFx();
  S = mkPos(L);
  S.lesson = { kind, i, side: L.side || "w", step: 0, state: "play", msg: "", hint: false, tok: rid() };
  flip = (L.side || "w") === "b";
  pre = null;
  psel = null;
  lastFx = null;
  settle();
  goGame();
}
// called by play(): false lets the move through; a wrong move is refused
function lessonGate(m, promo) {
  const Ls = S.lesson;
  if (!Ls || Ls.state !== "play" || S.turn !== Ls.side) return false;
  const e = lessonDef().sol[Ls.step],
    day = Ls.kind === "day";
  if (e && (day ? dailyOk(m, promo) : lessonOk(m, e))) return false;
  if (day) dailyNote("t");
  Ls.msg = "wrong";
  Ls.tries = (Ls.tries || 0) + 1;
  sfx("check");
  sel = null;
  render();
  return true;
}
function lessonAfter() {
  const Ls = S.lesson,
    L = lessonDef();
  if (!Ls) return;
  Ls.step++;
  Ls.msg = "";
  Ls.hint = false;
  if (Ls.step >= L.sol.length) {
    Ls.state = "done";
    if (Ls.kind === "tut")
      try {
        const t = JSON.parse(localStorage.getItem("dc-tut") || "{}") || {};
        t[L.id || S.lesson.i] = true;
        localStorage.setItem("dc-tut", JSON.stringify(t));
      } catch (e) {}
    if (Ls.kind === "day") dailyNote("s");
    if (Ls.kind === "puz" || Ls.kind === "gen") {
      const d = puzDone();
      if (Ls.kind === "gen") {
        d.gen = (d.gen | 0) + 1;
        d.lv = d.lv || {};
        const cur = d.lv[L.d] || 1;
        if (!Ls.usedHint && (L.lv || 1) >= cur) d.lv[L.d] = Math.min(GMAX, cur + 1);
        Ls.lvUp = d.lv[L.d] > cur;
        // the deity's theme is won at level 5: show the unlock after the puzzle's own celebration
        if (cur < 5 && d.lv[L.d] >= 5 && !allOK()) {
          const th = DSKINS.find((x) => x.d === L.d);
          if (th) setTimeout(() => themeUnlockFx(th.k), RM ? 300 : 1600);
        }
      } else d[L.id] = true;
      try {
        localStorage.setItem("dc-puz", JSON.stringify(d));
      } catch (e) {}
    }
    const tok = Ls.tok;
    setTimeout(
      () => {
        if (S.lesson && S.lesson.tok === tok) {
          sfx("chime");
          const B = bbox();
          if (B) {
            banner(Ls.kind === "tut" ? "Well played" : "Solved!", "#1f9d55");
            burst(
              { x: B.x + B.w / 2, y: B.y + B.h * 0.4, s: B.w / 8 },
              30,
              ["#ffe08a", "#1f9d55", "#fff", DCOL[L.d]],
              { rect: true, spin: true, size: 0.16, dist: 3, fall: 1 },
            );
          }
        }
      },
      S.fx && S.fx.martyr ? 2000 : 900,
    );
    return;
  }
  const e = L.sol[Ls.step];
  if (e.opp) {
    Ls.state = "wait";
    const tok = Ls.tok;
    setTimeout(() => {
      if (!S.lesson || S.lesson.tok !== tok) return;
      S.lesson.state = "play";
      const m = cur.find((x) => lessonOk(x, e)) || cur[0];
      if (m) play(m, e.p || "q");
    }, 1100);
  }
}
function lessonHTML(pcol) {
  const Ls = S.lesson,
    L = lessonDef(),
    gn = Ls.kind === "gen",
    day = Ls.kind === "day",
    list = Ls.kind === "tut" ? TUT : PUZ,
    last = gn || day || Ls.i >= list.length - 1,
    tut = Ls.kind === "tut";
  const res =
    Ls.state === "done"
      ? `<div class="lres ok" role="status"><b>${tut ? "Well played!" : "Solved!"}</b><p>${L.after}</p></div>`
      : Ls.msg === "wrong"
        ? `<div class="lres bad" role="alert"><b>Not quite.</b><p>That move doesn’t do it. Try again${tut ? ", or press Show me." : Ls.tries > 1 ? ", or ask for a hint." : "."}</p></div>`
        : Ls.state === "wait"
          ? '<div class="note">Your opponent replies…</div>'
          : "";
  const ht = day ? L.hints[Ls.step] : L.hint,
    hint = Ls.hint && !tut && ht ? `<p class="lhint">Hint: ${ht}</p>` : "";
  return `<div class="lesson" style="--col:${DCOL[L.d]}"><div class="lhd"><span class="lfig">${figSvg(L.d)}</span><div><span class="note">${day ? `Daily puzzle · ${dayText(Ls.day, { weekday: "long", day: "numeric", month: "long" })}` : gn ? `Random puzzle · ${DEI[L.d].n} · level ${L.lv || 1}` : `${tut ? "Tutorial" : "Puzzle"} ${Ls.i + 1} of ${list.length}`}</span><h2>${L.t}</h2></div></div>
    <div class="ltext">${L.text}</div><div class="lgoal"><b>Goal:</b> ${L.goal}</div>${hint}${res}${day && Ls.state === "done" ? dailyDoneHTML(Ls) : ""}
    <div class="btns">${day && Ls.state === "done" ? (dailyStats().today ? '<button class="btn pri" id="lany">Random puzzle</button>' : '<button class="btn pri" id="ltoday">Today\'s puzzle</button>') : ""}${gn && Ls.state === "done" ? `<p class="note" style="flex-basis:100%;margin:0">${Ls.lvUp ? `Level up! The next ${SHORT[L.d]} puzzle is level ${gLevels()[L.d]}.${gLevels()[L.d] === 5 ? ` <b>New theme unlocked: ${(DSKINS.find((x) => x.d === L.d) || {}).n}!</b> Find it in Themes.` : ""}` : Ls.usedHint ? "Solved with a hint: the level stays the same." : ""}</p><button class="btn pri" id="lgen">Next ${SHORT[L.d]} puzzle</button>` : ""}${Ls.state === "done" && !last ? `<button class="btn pri" id="lnext">Next ${tut ? "lesson" : "puzzle"}</button>` : ""}${Ls.state === "play" ? `<button class="btn" id="lhint">${tut ? "Show me" : "Hint"}</button>` : ""}<button class="btn" id="lreset">Start over</button><button class="btn" id="llist">All ${tut ? "lessons" : "puzzles"}</button></div>
    ${Ls.state === "done" && last && !gn && !day ? `<p class="note">${tut ? "That was the last lesson. Try the puzzles next, or challenge Reficul." : "That was the last puzzle. Well done!"}</p>` : ""}</div>
    <div class="pl dei2">${pcol("w")}${pcol("b")}</div>`;
}
function wireLesson() {
  const Ls = S.lesson;
  if (!Ls) return;
  const on = (id, fn) => {
    const e = document.getElementById(id);
    if (e) e.onclick = fn;
  };
  on("lnext", () => startLesson(Ls.kind, Ls.i + 1));
  on("lreset", () => (Ls.kind === "day" ? startDaily(Ls.day) : Ls.kind === "gen" ? startGen(Ls.spec) : startLesson(Ls.kind, Ls.i)));
  if (Ls.kind === "day") dailyWire($("#panel"));
  on("lany", () => go("puz", "?gen=any"));
  on("ltoday", () => startDaily());
  on("lgen", () => go("puz", "?gen=" + Ls.spec.d));
  on("llist", () => go(Ls.kind === "tut" ? "tut" : "puz"));
  on("lhint", () => {
    if (Ls.kind === "day" && !Ls.hint) dailyNote("h");
    Ls.hint = true;
    Ls.usedHint = true;
    render();
  });
}
