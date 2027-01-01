// Deities Chess · The daily puzzle: the same puzzle for everyone on the same date, and a streak
//
// js/daily-puzzles.js holds 52 weeks of puzzles, made and proved by tools/daily/make.js, one line for each day:
//   deities | pieces | J = the Jester's square, H = the Horse Smith is awake, C = an armed bishop |
//   solution: from, to, the kind of move (DAYKIND), and after an x the second piece the Horse Smith strikes
// Monday and Tuesday are mate in one, Wednesday to Saturday mate in two and harder each day, and on Sunday White
// has two deities and needs both. After 52 weeks the list starts again.
// Days are the player's own calendar days ("2027-01-01"). A day counts for the streak when its puzzle is solved on
// that day, however many tries it takes. Kept on this device (dc-daily): { days: { day: { s: solved, on: on the day,
// t: wrong tries, h: hints } }, best: longest streak }.
const DAYKEY = "dc-daily",
  DAY0 = Date.UTC(2026, 11, 28) / 864e5; // a Monday
const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dayNum = (k) => Date.parse(k + "T00:00:00Z") / 864e5;
const dayAdd = (k, n) => new Date((dayNum(k) + n) * 864e5).toISOString().slice(0, 10);
const dayText = (k, o) => new Date(k + "T00:00:00Z").toLocaleDateString("en-GB", { timeZone: "UTC", ...o });
const dayOK = (k) => /^\d{4}-\d\d-\d\d$/.test(k || "") && dayNum(k) <= dayNum(dayKey()); // false for a date that does not exist

function dailyGet() {
  let o = null;
  try {
    o = JSON.parse(localStorage.getItem(DAYKEY) || "null");
  } catch (e) {}
  return { days: (o && o.days) || {}, best: (o && o.best) | 0 };
}
function dailyPut(o) {
  try {
    localStorage.setItem(DAYKEY, JSON.stringify(o));
  } catch (e) {}
}
// today's streak: a day that is not solved yet does not break it until the day is over
function dailyStats() {
  const { days, best } = dailyGet(),
    on = (k) => !!(days[k] && days[k].on),
    today = dayKey();
  let n = 0;
  for (let k = on(today) ? today : dayAdd(today, -1); on(k); k = dayAdd(k, -1)) n++;
  return {
    streak: n,
    best: Math.max(best, n),
    today: !!(days[today] && days[today].s),
    solved: Object.values(days).filter((d) => d.s).length,
  };
}

/* ---------- the puzzle of a day ---------- */
const DAYPOWER = {
  assassin: "Your <b>Assassin</b> is ready: once, a rook may pass through one piece, friend or foe.",
  horse: "Your <b>Horse Smith</b> is awake: a knight that captures may strike a second piece it attacks from its new square.",
  martyr: "You have the <b>Martyr</b>: a bishop that has captured is armed, and the piece that takes it falls with it.",
  escort: "Your <b>Royal Escort</b> is ready: once, the king may ride with a friendly rook, behind it or in front of it.",
  cupid: "Your <b>Cupid</b> is ready: once, the queen may turn the first enemy pawn in one of her lines into your own.",
  joker: "Your <b>Jester</b> has the gold badge: it may strike a piece beside it, or step one square diagonally forward.",
};
const DAYKIND = { n: "normal", a: "assassin", h: "horse", c: "cupid", i: "intercept", j: "joker", s: "jstep", e: "escort", p: "ep" };
let dayMemo = null;
function dailySpec(k) {
  if (dayMemo && dayMemo.day === k) return dayMemo;
  const n = DAILY.length,
    row = DAILY[(((dayNum(k) - DAY0) % n) + n) % n].split("|"),
    dei = row[0].split("+"),
    L = { day: k, d: dei[0], dei: { w: dei }, pcs: row[1].match(/.{4}/g).join(" "), jk: null, caps: [] };
  for (const x of row[2].split(" ")) {
    if (x[0] === "J") L.jk = x.slice(1);
    if (x[0] === "H") L.ha = true;
    if (x[0] === "C") L.caps.push(x.slice(1));
  }
  L.sol = row[3].split(" ").map((x, i) => ({
    f: x.slice(0, 2),
    t: x.slice(2, 4),
    k: DAYKIND[x[4]],
    x: x[5] ? x.slice(6) : undefined,
    ...(i % 2 ? { opp: 1 } : {}),
  }));
  const two = L.sol.length > 1,
    name = dei.map((d) => DEI[d].n.replace("The ", "the ")).join(" or without ");
  L.t = dei.length > 1 ? "Two deities, one mate" : DEI[L.d].n;
  L.goal = `White to move. Mate in ${two ? "two, whatever Black plays" : "one"}.`;
  L.text = dei.map((d) => `<p>${DAYPOWER[d]}</p>`).join("");
  // the square is marked on the board as well
  L.hints = L.sol.map((s, i) => (i ? `Finish from ${s.f}.` : `Look at ${s.f}. That is where it starts.`));
  L.after = `Checkmate! ${dei.length > 1 ? "It took both: without" : "Without"} ${name} there is no mate in ${two ? "two" : "one"} here.`;
  // the third deity has no place in a puzzle
  L.set = (T) => {
    T.third = { w: "claimed", b: "claimed" };
  };
  return (dayMemo = L);
}
function startDaily(k) {
  if (!dayOK(k)) k = dayKey();
  if (PAGE !== "play") return go("play", "?lesson=day&d=" + k);
  botStop();
  clearFx();
  S = mkPos(dailySpec(k));
  // on: opened on its own day, so finishing a little after midnight still counts
  S.lesson = { kind: "day", day: k, on: k === dayKey(), i: 0, side: "w", step: 0, state: "play", msg: "", hint: false, tok: rid() };
  flip = false;
  pre = null;
  psel = null;
  lastFx = null;
  settle();
  goGame();
}
// the last move is right when it mates, whichever mate it is; every move before it has only one answer
function dailyOk(m, promo) {
  const Ls = S.lesson,
    L = lessonDef();
  if (Ls.step < L.sol.length - 1) return lessonOk(m, L.sol[Ls.step]);
  const T = apply(S, m, promo).S;
  return attacked(T.board, kingSq(T.board, "b"), "w") && !legal(T, "b").length;
}
// keeps a wrong try (t), a hint (h) or the solution (s); nothing changes once a day is solved
function dailyNote(what) {
  const o = dailyGet(),
    k = S.lesson.day,
    d = (o.days[k] = o.days[k] || {});
  if (d.s) return;
  if (what === "s") {
    d.s = 1;
    if (S.lesson.on) d.on = 1;
  } else d[what] = (d[what] | 0) + 1;
  dailyPut(o);
  if (what === "s") dailyPut({ ...o, best: dailyStats().best });
}

/* ---------- on the page ---------- */
const FLAME =
  '<svg class="dflame" viewBox="0 0 24 30" aria-hidden="true"><path d="M12 1c1 6 9 9 9 18a9 9 0 0 1-18 0c0-4 2-6 3.5-9 1 2 2 3 3 3.5C9 9 10 5 12 1z" fill="#ff8a1f"/><path d="M12 14c.6 3 4 4 4 8a4 4 0 0 1-8 0c0-3 3-4 4-8z" fill="#ffe08a"/></svg>';
const days = (n) => `${n} ${n === 1 ? "day" : "days"}`;
function dailyBoard(L) {
  const at = {};
  for (const t of L.pcs.split(" ")) at[SQ(t.slice(2))] = t;
  let h = "";
  for (let i = 0; i < 64; i++) {
    const t = at[i];
    h += `<i class="${(R(i) + F(i)) % 2 ? "d" : ""}">${t ? `<span class="pc ${t[0]}">${G(t[1].toLowerCase())}</span>` : ""}</i>`;
  }
  return `<span class="dbd" aria-hidden="true">${h}</span>`;
}
// the last seven days; an older puzzle can still be played, but does not count for the streak
function dailyWeek() {
  const { days: D } = dailyGet(),
    today = dayKey();
  return `<div class="dweek" role="group" aria-label="The last seven days">${[6, 5, 4, 3, 2, 1, 0]
    .map((n) => {
      const k = dayAdd(today, -n),
        d = D[k] || {},
        st = d.on ? "on" : d.s ? "late" : n ? "miss" : "now",
        say = d.on ? "solved on the day" : d.s ? "solved later" : n ? "not solved, play it now" : "today, not solved yet";
      return `<button type="button" class="dday ${st}" data-day="${k}" title="${dayText(k, { day: "numeric", month: "long" })}: ${say}" aria-label="${dayText(k, { weekday: "long", day: "numeric", month: "long" })}: ${say}"><small>${dayText(k, { weekday: "short" })}</small><i>${d.on ? FLAME : d.s ? "✓" : +k.slice(8)}</i></button>`;
    })
    .join("")}</div>`;
}
function dailyStreakHTML(s) {
  if (s.streak)
    return `<span class="dstreak">${FLAME}<b>${days(s.streak)}</b> in a row${s.best > s.streak ? ` · best ${s.best}` : ""}</span>`;
  return `<span class="dstreak cold">${FLAME}${s.best ? `Best streak: ${days(s.best)}. Start a new one today.` : "Solve it today to start a streak."}</span>`;
}
function dailyCardHTML() {
  const k = dayKey(),
    L = dailySpec(k),
    s = dailyStats();
  return `<section class="daily" style="--col:${DCOL[L.d]}" aria-label="Daily puzzle">
    <button type="button" class="dpic" data-day="${k}" aria-label="${s.today ? "Play today's puzzle again" : "Solve today's puzzle"}">${dailyBoard(L)}</button>
    <div class="dtx"><small class="dkick">Daily puzzle · ${dayText(k, { weekday: "long", day: "numeric", month: "long" })}</small>
      <h3>${L.t}<span class="dfigs">${L.dei.w.map((d) => figSvg(d)).join("")}</span></h3>
      <p>${L.goal}</p>${dailyStreakHTML(s)}${dailyWeek()}
      <button type="button" class="btn pri dgo" data-day="${k}">${s.today ? "Solved! Play it again" : "Solve today's puzzle"}</button></div></section>`;
}
function dailyWire(root) {
  root.querySelectorAll("[data-day]").forEach((b) => (b.onclick = () => startDaily(b.dataset.day)));
}
const dailyState = () => dayKey() + JSON.stringify(dailyGet());
// under a solved puzzle: the streak, and when the next one comes
function dailyDoneHTML(Ls) {
  const s = dailyStats(),
    d = dailyGet().days[Ls.day] || {},
    now = new Date(),
    min = Math.ceil((new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now) / 60000),
    wait = min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`;
  return `<div class="ddone">${d.on ? dailyStreakHTML(s) : '<span class="note">Solved after its day, so it does not count for the streak.</span>'}${d.on && !d.t && !d.h ? '<span class="dclean">First try, no hint</span>' : ""}${dailyWeek()}<p class="note">${s.today ? `The next puzzle comes in ${wait}.` : "Today's puzzle is still waiting for you."}</p></div>`;
}
// a page left open over midnight shows the new puzzle when the player comes back to it
if (PAGE === "menu" || PAGE === "puz") {
  const was = dayKey();
  addEventListener("focus", () => {
    if (dayKey() !== was && scr !== "game") location.reload();
  });
}
