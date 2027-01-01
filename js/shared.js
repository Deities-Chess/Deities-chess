// Deities Chess · Shared games: send a friend a game and play it by turns, each whenever they have time
//
// The games are kept in the account database (supabase/update-shared-games.sql), many at once. shared-game.html lists
// them; with ?game=CODE it opens one. An open game uses the same board as online play: net.tg says that it is a shared
// game, and commit() hands every step to tgCommit(), which saves it. While the page is visible the database is asked now
// and then whether the friend has moved; a hidden page asks nothing.
const TGPEND = "dc-tg", // a game link that was opened before logging in: {code, t}
  TGNOTE = "dc-tg-note", // {code: seq} of the turns this device has already been told about
  TGSEEN = "dc-tg-seen", // {code: seq} of the last step seen on the board
  TGSEND = "dc-tg-send", // {code, seq, state, turn, result}: a step that could not be saved yet
  TGSITE = "https://deities-chess.github.io/Deities-chess/";
let tg = { uid: null, list: null, need: false, err: "", off: "", t: 0, last: 0, busy: false, opening: "", after: null };
const tgForm = { who: "", dm: "draft", ghost: false, me: "r" };
const tgRpc = (fn, body = {}) => sbReq("/rest/v1/rpc/shared_" + fn, { method: "POST", body, auth: true });
const tgLs = (k, v) => {
  try {
    if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null");
    v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v));
  } catch (e) {}
  return null;
};
const tgMark = (k, code, seq) => {
  const o = Object.entries({ ...(tgLs(k) || {}), [code]: seq });
  tgLs(k, Object.fromEntries(o.slice(-80)));
};
const tgUrl = (code) => PAGES.shared + "?game=" + code;
// the desktop app and single files have no address of their own, so their links lead to the website
const tgLink = (code) =>
  (/^https?:$/.test(location.protocol) ? new URL(PAGES.shared, location.href).href.split(/[?#]/)[0] : TGSITE + PAGES.shared) +
  "?game=" + code;
const tgCode = (raw) => {
  const m = /game=([0-9a-f]{10})\b/i.exec(raw) || /^\s*([0-9a-f]{10})\s*$/i.exec(raw);
  return m ? m[1].toUpperCase() : "";
};
const tgMine = (g) => g.status === "active" && g.turn === g.me;
const tgTurns = () => (tg.list || []).filter((g) => tgMine(g) && !(net && net.tg && net.code === g.code));
const tgName = (g) => (g && g.opp ? g.opp.username : "your friend");
const tgOpen = () => !!(net && net.tg);

/* ---------- the state of a game ---------- */
// who acts next: w, b, or null when the game is over
function tgNext(T) {
  if (T.phase === "over") return null;
  if (T.phase === "draft") return ORDER[T.step];
  if (T.pending) return T.pending.queue[0];
  return T.drawOffer ? opp(T.drawOffer) : T.turn;
}
// What another player has saved is drawn into this page, so it may hold nothing that could be read as HTML, and nothing
// that belongs to other kinds of games. Returns null when it isn't a proper game.
function tgClean(T) {
  const txt = (x) =>
    typeof x === "string"
      ? !/[<>"&]/.test(x)
      : !x || typeof x !== "object" || Object.entries(x).every(([k, v]) => txt(k) && txt(v));
  const col = (c) => c === "w" || c === "b",
    dei = (a) => Array.isArray(a) && a.every((d) => KEYS.includes(d));
  if (
    !T ||
    !Array.isArray(T.board) ||
    T.board.length !== 64 ||
    !T.board.every((p) => p === null || (p && col(p.c) && PN[p.t])) ||
    !["draft", "play", "over"].includes(T.phase) ||
    !col(T.turn) ||
    !T.dei ||
    !dei(T.dei.w) ||
    !dei(T.dei.b) ||
    !T.pw ||
    !T.pw.w ||
    !T.pw.b ||
    !T.third ||
    !Array.isArray(T.log) ||
    !T.log.every((l) => l && col(l.c)) ||
    (T.phase === "draft" && !ORDER[T.step]) ||
    (T.pending && !(Array.isArray(T.pending.queue) && col(T.pending.queue[0]))) ||
    !txt(T)
  )
    return null;
  for (const k of ["bot", "camp", "rush", "lesson", "endless", "undone"]) delete T[k];
  T.clock = null;
  T.hist = [];
  return T;
}
function tgFresh(dm, ghost) {
  const T = fresh();
  T.clock = null;
  T.modes = { trap: false, ghost: !!ghost };
  if (dm === "trap") trapSetup(T);
  if (dm === "chaos") chaosSetup(T);
  return T;
}
const tgKind = (g) =>
  [g.chaos ? "Chaos mode" : "", modeLabel(g)].filter(Boolean).join(" · ") || "Normal draft";

/* ---------- the list, and news from other games ---------- */
function tgPlan() {
  clearTimeout(tg.t);
  if (!ranked() || tg.need || document.hidden) return;
  tg.t = setTimeout(tgSync, PAGE === "shared" && scr !== "game" ? 20000 : 60000);
}
async function tgSync() {
  const uid = myUid();
  if (!ranked()) return;
  tg.last = Date.now();
  try {
    const l = await tgRpc("list");
    if (uid !== myUid()) return;
    tg.list = Array.isArray(l) ? l : [];
    tg.off = "";
    tgNews();
  } catch (e) {
    if (/schema cache|could not find the function/i.test(e.message)) tg.need = true;
    else tg.off = e.message;
  }
  tgPaint();
  tgPlan();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden || !ranked() || tg.need) return clearTimeout(tg.t);
  if (Date.now() - tg.last > 5000) tgSync();
  else tgPlan();
  if (tgOpen()) tgLook();
});
// called by every render(), through frHook(): notices logging in and out
function tgHook() {
  const uid = ranked() ? myUid() : null;
  if (uid !== tg.uid) {
    clearTimeout(tg.t);
    Object.assign(tg, { uid, list: null, err: "", off: "", need: false });
    if (uid) {
      tgSync();
      const p = tgLs(TGPEND);
      if (p && p.code && Date.now() - p.t < 864e5) {
        // a link was waiting for the login
        if (PAGE === "shared") setTimeout(() => tgEnter(p.code), 0);
        else if (PAGE === "login" || PAGE === "acct") setTimeout(() => go("shared", "?game=" + p.code), 0);
      }
    }
  }
  tgPaint();
}
// says once that a friend has moved or sent a game
function tgNews() {
  const told = tgLs(TGNOTE) || {},
    l = tgTurns().filter((g) => told[g.code] !== g.seq);
  if (!l.length || frPlaying()) return;
  l.forEach((g) => tgMark(TGNOTE, g.code, g.seq));
  if (PAGE === "shared" && scr !== "game") return; // the list itself shows it
  const g = l[0],
    first = !g.moved && !g.mine;
  frToast(
    l.length > 1
      ? `It is your turn in ${l.length} shared games.`
      : first
        ? `${tgName(g)} has sent you a game.`
        : `${tgName(g)} has moved. It is your turn.`,
    l.length > 1 ? PAGES.shared : tgUrl(g.code),
  );
  sfx("chime");
}

/* ---------- a game on the board ---------- */
async function tgEnter(code) {
  if (tg.opening) return;
  tg.opening = code;
  tg.err = "";
  tgPaint();
  let err = "";
  try {
    // a step that could not be saved last time goes first
    const w = tgLs(TGSEND);
    if (w && w.code === code) {
      await tgRpc("save", { p_code: code, p_seq: w.seq, p_state: w.state, p_turn: w.turn, p_result: w.result });
      tgLs(TGSEND, null);
    }
    const g = await tgRpc("open", { p_code: code });
    if (g.status === "declined") throw new Error(`${tgName(g)} can't play this game.`);
    tgShow(g, true);
    const then = tg.after;
    tg.after = null;
    if (then) then();
  } catch (e) {
    err = /schema cache|could not find the function/i.test(e.message) ? "" : e.message;
    if (!err) tg.need = true;
  }
  // a connection that failed may come back: then the link still works after a reload
  if (!acct.down) tgLs(TGPEND, null);
  tg.opening = "";
  tg.err = err;
  tgPaint();
}
function tgShow(g, first) {
  const T = tgClean(g.state);
  if (!T) throw new Error("This game can't be shown. Reload the page to get the newest version of Deities Chess.");
  if (first) {
    botStop();
    leave();
    net = { ...mkNet(g.me, g.code), ok: true, tg: { seq: 0, at: Date.now(), dirty: false, busy: false, t: 0 } };
    flip = g.me === "b";
  }
  const seen = (tgLs(TGSEEN) || {})[g.code];
  Object.assign(net.tg, { g: { ...g, state: null }, seq: g.seq, at: Date.now() });
  net.status = "Saved";
  S = T;
  sel = null;
  // the friend's last move is shown as it happened, once
  lastFx = first && (S.by === g.me || seen === g.seq || tg.after) && S.fx ? S.fx.n : first ? null : lastFx;
  tgMark(TGSEEN, g.code, g.seq);
  tgMark(TGNOTE, g.code, g.seq);
  settle();
  first ? goGame() : render();
  tgLookLater();
}
// asks whether the friend has moved: often just after a move, then less and less
function tgLookLater() {
  const t = net.tg;
  clearTimeout(t.t);
  if (document.hidden || S.phase === "over") return;
  const quiet = Date.now() - t.at;
  t.t = setTimeout(tgLook, S.turn === net.me && S.phase === "play" && !S.drawOffer ? 30000 : quiet < 120000 ? 5000 : quiet < 600000 ? 15000 : 30000);
}
async function tgLook() {
  const me = net;
  if (!tgOpen() || me.tg.dirty || me.tg.busy) return;
  try {
    const g = await tgRpc("get", { p_code: me.code, p_seq: me.tg.seq });
    // while the answer was on its way the player may have moved
    if (net !== me || me.tg.dirty || me.tg.busy) return;
    if (g.state && g.seq > me.tg.seq) return tgShow(g);
    if (g.opp && !me.tg.g.opp) {
      me.tg.g.opp = g.opp; // somebody has opened the link
      render();
    }
  } catch (e) {
    if (/does not exist/.test(e.message)) {
      tgLs(TGSEND, null);
      leave();
      return modal("This game has been taken back.", [["All shared games", () => go("shared")]]);
    }
  }
  if (net === me) tgLookLater();
}
// called by commit(): the step is on the screen, now it is saved
function tgCommit() {
  const t = net.tg;
  clearTimeout(t.t);
  S.by = net.me;
  t.dirty = true;
  t.at = Date.now();
  tgSave();
}
async function tgSave() {
  const me = net,
    t = me.tg;
  if (t.busy || !t.dirty) return;
  clearTimeout(t.t);
  t.busy = true;
  t.dirty = false;
  const job = {
    code: me.code,
    seq: t.seq,
    state: { ...S, hist: [], v: VER },
    turn: tgNext(S),
    result: S.phase === "over" ? outcome(S) : null,
  };
  tgLs(TGSEND, job);
  try {
    const g = await tgRpc("save", {
      p_code: job.code,
      p_seq: job.seq,
      p_state: job.state,
      p_turn: job.turn,
      p_result: job.result,
    });
    tgLs(TGSEND, null);
    if (net !== me) return;
    t.busy = false;
    t.tries = 0;
    if (g.stale) {
      // the game went on somewhere else (the friend resigned, or this player moved on another device)
      t.dirty = false;
      tgShow(g);
      // after a lost answer the saved game is simply this one
      if (!(S.by === me.me && S.fx && job.state.fx && S.fx.n === job.state.fx.n)) frToast("The game had already moved on, so your last step was not played.");
      return;
    }
    t.seq = g.seq;
    t.g = g;
    tgMark(TGSEEN, g.code, g.seq);
    tgMark(TGNOTE, g.code, g.seq);
    if (t.dirty) return tgSave();
    me.status = "Saved";
    tgStatus();
    tgLookLater();
    tgSync();
  } catch (e) {
    if (net !== me) return;
    t.busy = false;
    t.dirty = true;
    me.status = "Not saved yet. Trying again…";
    tgStatus();
    t.tries = (t.tries | 0) + 1;
    t.t = setTimeout(tgSave, Math.min(30000, 2000 * 2 ** Math.min(4, t.tries)));
  }
}
const tgUnsaved = () => tgOpen() && (net.tg.dirty || net.tg.busy);
addEventListener("beforeunload", (e) => {
  if (!tgUnsaved()) return;
  e.preventDefault();
  e.returnValue = "";
});
// the line under "Your move"; changed in place, so an animation on the board is not disturbed
function tgLine() {
  const g = net.tg.g;
  if (/^Not/.test(net.status)) return net.status;
  if (S.phase === "over") return "";
  if (!g.opp) return tgNext(S) === net.me ? "Nobody has opened the link yet." : "Send the link to your friend. The game goes on when they open it.";
  return tgNext(S) === net.me ? "" : `Saved. You can close the game: you will see here when ${tgName(g)} has moved.`;
}
function tgStatus() {
  document.querySelectorAll(".tgline").forEach((e) => {
    e.textContent = tgLine();
    e.hidden = !e.textContent;
  });
  const nb = $("#netbar");
  if (nb) nb.innerHTML = netChipHTML();
  wireNetBar();
}
const tgLineHTML = () => {
  const t = tgLine();
  return `<div class="tgline note"${t ? "" : " hidden"}>${hx(t)}</div>`;
};
const tgHead = () => (tgNext(S) === net.me ? "Your move" : net.tg.g.opp ? `${hx(tgName(net.tg.g))} to move` : "Waiting for your friend");
// the buttons below the board: on to the next game that waits
function tgActs() {
  const n = tgTurns().length,
    over = S.phase === "over";
  return (
    (over && net.tg.g.opp ? '<button class="btn" id="tgagain">Play again</button>' : "") +
    (n ? `<button class="btn${over || tgNext(S) !== net.me ? " pri" : ""}" id="tgnext">Next game (${n} waiting)</button>` : "") +
    (!net.tg.g.opp && !over ? '<button class="btn" data-tgshare>Send the link</button>' : "") +
    '<button class="btn" id="tgall">All shared games</button>'
  );
}
function tgWire() {
  if (!tgOpen()) return;
  on0("tgall", () => go("shared"));
  on0("tgnext", () => {
    const g = tgTurns().pop(); // the one that has waited longest
    if (g) go("shared", "?game=" + g.code);
  });
  on0("tgagain", () => {
    const g = net.tg.g;
    tgNew({ who: g.opp.id, dm: S.chaos ? "chaos" : S.modes && S.modes.trap ? "trap" : "draft", ghost: !!(S.modes && S.modes.ghost), me: opp(net.me) });
  });
  document.querySelectorAll("[data-tgshare]").forEach((b) => (b.onclick = () => tgShare(net.code)));
}

/* ---------- the header of an open game ---------- */
function tgChipHTML() {
  const g = net.tg.g,
    bad = /^Not/.test(net.status),
    n = g.opp ? g.opp.username : "Shared game";
  return `<button class="netchip ${bad ? "bad" : "on"} tgchip" id="netchip" type="button" title="Shared game · ${hx(net.status)}" aria-label="Shared game with ${hx(tgName(g))}. Show details."><span class="nice" aria-hidden="true">${TGICON}</span><span class="netcode">${hx(n)}</span></button>`;
}
function tgPop(pop) {
  const g = net.tg.g,
    f = g.opp && frBy(g.opp.id);
  pop.innerHTML = `<div class="nphead"><span class="npstat ${/^Not/.test(net.status) ? "bad" : "on"}"><i></i>${hx(net.status)}</span><button class="npx" id="netpopx" type="button" aria-label="Close">×</button></div>
    <p class="note" style="margin:0">Shared game${g.opp ? ` with <b>${hx(g.opp.username)}</b> (${g.opp.rating | 0})` : ""}. You play ${CN[net.me]}. ${hx(tgKind(S))}. Shared games have no clock and don't change your rating.</p>
    <div class="btns"><button class="btn pri" id="tgpall">All shared games</button><button class="btn" id="tgpshare">Send the link</button>${g.opp && fr.list && !f ? '<button class="btn" id="tgpadd">Add friend</button>' : ""}</div>`;
  pop.hidden = false;
  on0("netpopx", () => (pop.hidden = true));
  on0("tgpall", () => go("shared"));
  on0("tgpshare", () => tgShare(net.code));
  on0("tgpadd", () => {
    frAdd(g.opp.username, () => frToast(fr.msg));
    pop.hidden = true;
  });
}
function tgShare(code) {
  const url = tgLink(code),
    text = "I have sent you a game of Deities Chess. Open it and make your move:";
  modal("Send this link to your friend", [
    ...(navigator.share ? [["Share…", () => navigator.share({ title: "Deities Chess", text, url }).catch(() => {})]] : []),
    ["Copy the link", async () => frToast((await copyCode(url)) ? "The link is copied. Paste it into a message to your friend." : "Copying failed. Mark the link and copy it yourself.")],
  ]);
  $("#mc").textContent = "Done";
  const p = document.createElement("div");
  p.className = "tgurl";
  p.innerHTML = `<p class="note">Your friend opens the link and logs in, and the game is there. Only the first person who opens it can play.</p><input readonly aria-label="Link to the game">`;
  p.querySelector("input").value = url;
  p.querySelector("input").onfocus = (e) => e.target.select();
  $("#mb").prepend(p);
}

/* ---------- starting and ending games ---------- */
async function tgNew(o) {
  if (tg.busy) return;
  tg.busy = true;
  tg.err = "";
  tgPaint();
  const me = o.me === "r" ? (Math.random() < 0.5 ? "w" : "b") : o.me,
    T = tgFresh(o.dm, o.ghost);
  try {
    const code = await tgRpc("new", { p_friend: o.who || null, p_colour: me, p_state: { ...T, v: VER }, p_turn: tgNext(T) });
    go("shared", `?game=${code}${o.who ? "" : "&share=1"}`);
  } catch (e) {
    tg.err = e.message;
    if (tgOpen()) frToast(e.message);
  }
  tg.busy = false;
  tgPaint();
}
function tgDrop(g) {
  const run = async () => {
    try {
      await tgRpc("drop", { p_code: g.code });
      tg.list = (tg.list || []).filter((x) => x !== g);
    } catch (e) {
      tg.err = e.message;
    }
    tgSync();
  };
  if (g.status === "declined") return run();
  modal(g.mine ? "Take this game back?" : `Say no to this game from ${tgName(g)}?`, [[g.mine ? "Take it back" : "Say no", run]]);
}

/* ---------- drawing ---------- */
const TGICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h13l-3.5-3.5M20 15H7l3.5 3.5"/></svg>';
// a small picture of the position, seen from the player's own side
function tgBoard(g) {
  const b = /^[KQRBNPkqrbnp.]{64}$/.test(g.board) ? g.board.split("") : [];
  if (g.me === "b") b.reverse();
  return `<span class="tgb" aria-hidden="true">${b.map((x) => (x === "." ? "<i></i>" : `<i class="${x < "a" ? "w" : "b"}">${G(x.toLowerCase())}</i>`)).join("")}</span>`;
}
const tgAgo = (s) =>
  s < 90 ? "just now" : s < 5400 ? `${Math.round(s / 60)} min ago` : s < 129600 ? `${Math.round(s / 3600)} h ago` : `${Math.round(s / 86400)} days ago`;
function tgCard(g) {
  const mine = tgMine(g),
    o = g.opp,
    st =
      g.status === "declined"
        ? "Can't play this game"
        : g.status === "over"
          ? g.result === "d" ? "Draw" : g.result === g.me ? "You won" : "You lost"
          : !o
            ? "Nobody has opened the link yet"
            : mine
              ? !g.moved && !g.mine ? "Has sent you this game" : "Your turn"
              : "Waiting for their move",
    drop = g.status === "declined" || (g.status === "active" && (g.mine ? !g.oppmoved : !g.moved)),
    lab = g.status === "declined" ? "Remove" : g.mine ? "Take back" : "Say no";
  return `<li class="tgc${mine ? " my" : ""}">
    ${g.status === "declined" ? `<span class="tgo">` : `<a class="tgo" href="${tgUrl(hx(g.code))}">`}${tgBoard(g)}
    <span class="tgi"><b>${o ? hx(o.username) : "Game by link"}</b><span class="tgst">${st}</span>
    <small>${hx(tgKind(g))}</small><small>You play ${CN[g.me]} · ${g.phase === "draft" ? "draft" : `move ${g.move | 0}`} · ${tgAgo(g.ago | 0)}</small></span>${g.status === "declined" ? "</span>" : "</a>"}
    ${drop || (!o && g.status === "active") ? `<span class="tgx">${!o && g.status === "active" ? `<button class="btn" type="button" data-tg="share" data-code="${hx(g.code)}">Send link</button>` : ""}${drop ? `<button class="btn" type="button" data-tg="drop" data-code="${hx(g.code)}">${lab}</button>` : ""}</span>` : ""}</li>`;
}
function tgPageHTML() {
  if (!ranked()) {
    const p = tgLs(TGPEND),
      a = p && p.code ? "A friend has sent you a game of Deities Chess. " : "";
    return acct.state === "loading"
      ? '<p class="note">Loading…</p>'
      : acct.state === "offline"
        ? '<p class="note">The account server can\'t be reached right now. Reload the page to try again.</p>'
        : acct.state === "name"
          ? `<p class="note">${a}<a class="linkb" href="account.html">Choose a username</a> first${a ? ", then the game opens" : ""}.</p>`
          : `<p class="note">${a}<a class="linkb" href="login.html">Log in or create an account</a>${a ? ", then the game opens by itself." : " to send games to friends and play them by turns."}</p>`;
  }
  if (tg.need) return '<p class="note">Shared games aren\'t available yet: the account database still needs its update.</p>';
  if (tg.opening) return '<p class="note">Opening the game…</p>';
  if (!tg.list) return tg.off ? "" : '<p class="note">Loading…</p>';
  const l = tg.list,
    my = l.filter(tgMine).reverse(), // the one that has waited longest comes first
    sec = (h, a) => (a.length ? `<h3>${h}</h3><ul class="tgl">${a.map(tgCard).join("")}</ul>` : "");
  return (
    sec(`Your turn · ${my.length}`, my) +
      sec("Waiting for the other player", l.filter((g) => g.status === "active" && !tgMine(g))) +
      sec("Finished", l.filter((g) => g.status !== "active").slice(0, 12)) || '<p class="note">No shared games yet. Send the first one below.</p>'
  );
}
function tgFormHTML() {
  const pals = (fr.list || []).filter((f) => f.state === "friend"),
    seg = (k, opts) =>
      `<div class="seg" role="group">${opts.map(([v, t]) => `<button type="button" data-f="${k}" data-v="${v}" aria-pressed="${String(tgForm[k]) === v}">${t}</button>`).join("")}</div>`,
    f = pals.find((x) => x.id === tgForm.who);
  return `<h3>Send a new game</h3><div class="pl bot tgform"><div class="note">To</div>
    <div class="tgwho" role="group">${pals.map((p) => `<button type="button" data-f="who" data-v="${hx(p.id)}" aria-pressed="${tgForm.who === p.id}"><span class="frav">${lbFace(p)}</span>${hx(p.username)}</button>`).join("")}<button type="button" data-f="who" data-v="" aria-pressed="${!f}"><span class="frav">${TGICON}</span>Anyone, by link</button></div>
    <div class="note">Game</div>${seg("dm", [["draft", "Normal draft"], ["chaos", "Chaos mode"], ["trap", "Jester's Trap"]])}
    <div class="note">Game mode</div>${seg("ghost", [["false", "No Ghost Escort"], ["true", "Ghost Escort"]])}
    <div class="note">Your colour</div>${seg("me", [["w", "White"], ["b", "Black"], ["r", "Random"]])}
    <div class="btns"><button class="btn pri" type="button" id="tggo"${tg.busy ? " disabled" : ""}>${f ? `Send the game to ${hx(f.username)}` : "Make the game and get the link"}</button></div>
    <p class="note tgsmall">No clock: each of you moves whenever you have time. Shared games don't change your rating.</p></div>`;
}
function tgPaint() {
  const box = document.getElementById("shared"),
    n = ranked() ? tgTurns().length : 0;
  if (box && !box.firstElementChild) {
    box.innerHTML = '<p class="aerr" role="alert" hidden></p><div class="tgbody"></div><div class="tgnew"></div><form class="fradd" hidden><input placeholder="Paste a game link or code" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Link or code of a game"><button class="btn">Open</button></form>';
    box.querySelector("form").onsubmit = (e) => {
      e.preventDefault();
      const c = tgCode(box.querySelector("form input").value);
      if (c) go("shared", "?game=" + c);
      else {
        tg.err = "That is not a link to a shared game.";
        tgPaint();
      }
    };
    box.onclick = (e) => {
      const b = e.target.closest("button[data-tg],button[data-f],#tggo");
      if (!b) return;
      if (b.id === "tggo") return tgNew(tgForm);
      if (b.dataset.f) {
        tgForm[b.dataset.f] = b.dataset.f === "ghost" ? b.dataset.v === "true" : b.dataset.v;
        return tgPaint();
      }
      const g = (tg.list || []).find((x) => x.code === b.dataset.code);
      if (g) b.dataset.tg === "share" ? tgShare(g.code) : tgDrop(g);
    };
  }
  if (box && scr !== "game") {
    const on = ranked() && !tg.need && !tg.opening,
      er = box.querySelector(".aerr");
    er.textContent = tg.err || tg.off;
    er.hidden = !er.textContent;
    box.querySelector("form").hidden = !on;
    frSet(box.querySelector(".tgbody"), tgPageHTML());
    frSet(box.querySelector(".tgnew"), on ? tgFormHTML() : "");
  }
  // the header button: there as soon as a game is running, with the number of games that wait for this player
  const bar = document.querySelector(".hbtns");
  let a = document.getElementById("tgbtn");
  if (bar && !a) {
    a = document.createElement("a");
    a.id = "tgbtn";
    a.className = "hib";
    a.href = PAGES.shared;
    a.title = "Shared games";
    bar.insertBefore(a, document.getElementById("frbtn") || document.getElementById("past") || document.getElementById("themes"));
  }
  if (a) {
    a.hidden = !(tg.list || []).some((g) => g.status === "active") || PAGE === "shared";
    a.classList.toggle("new", n > 0);
    a.setAttribute("aria-label", n ? `Shared games: your turn in ${n}` : "Shared games");
    frSet(a, TGICON + (n ? `<i>${n}</i>` : ""));
  }
  // in the lobby: on Share a game, and on Play online, which leads there
  document.querySelectorAll(".tgn").forEach((m) => {
    m.hidden = !n;
    m.textContent = n;
  });
}
