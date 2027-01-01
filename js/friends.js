// Deities Chess · Friends: requests, the friend list, who is online, and invitations to a game
//
// The list comes from the account database (supabase/update-friends.sql). There is no open connection: while the page
// is visible, friends_sync is asked every now and then, which also tells friends that this player is online.
// An invitation carries the code of the game the host is waiting in; the guest then joins like with a typed code.
const FRKEY = "dc-fr", // what to do on online.html once the account is loaded: {invite: id} or {join: code}
  FRNO = "dc-frno"; // invitations already answered on this device, so they don't pop up again
let fr = {
  uid: null,
  list: null,
  err: "",
  msg: "",
  need: false,
  busy: false,
  t: 0,
  last: 0,
  inv: null,
  toast: "",
};
const frRpc = (fn, body = {}) => sbReq("/rest/v1/rpc/" + fn, { method: "POST", body, auth: true });
const frBy = (id) => (fr.list || []).find((f) => f.id === id);
const frCount = () => (fr.list || []).filter((f) => f.state === "in" || f.invite).length;
const frPlaying = () => !!(net && net.ok && !net.tg && scr === "game" && S.phase !== "over");
const frSs = (k, v) => {
  try {
    if (v === undefined) return JSON.parse(sessionStorage.getItem(k) || "null");
    v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v));
  } catch (e) {}
  return null;
};
const frSeen = (f) => (frSs(FRNO) || []).includes(f.id + f.invite);
const frSee = (f) => frSs(FRNO, [...(frSs(FRNO) || []), f.id + f.invite].slice(-30));

/* ---------- keeping the list up to date ---------- */
function frWait() {
  if (fr.inv) return 10000;
  if (frPlaying()) return 60000;
  if (document.getElementById("friends") && scr !== "game") return 15000;
  return fr.list && fr.list.length ? 30000 : 60000;
}
function frPlan() {
  clearTimeout(fr.t);
  if (!ranked() || fr.need) return;
  // a hidden page rests, unless a friend has been invited and may join any moment
  if (document.hidden && !fr.inv) return;
  fr.t = setTimeout(frSync, frWait());
}
async function frSync() {
  const uid = myUid();
  if (!ranked()) return;
  fr.last = Date.now();
  try {
    const l = await frRpc("friends_sync", { p_playing: frPlaying() });
    if (uid !== myUid()) return;
    fr.list = Array.isArray(l) ? l : [];
    fr.err = "";
    frInvited();
  } catch (e) {
    if (/schema cache|could not find the function/i.test(e.message)) fr.need = true;
    else fr.err = e.message;
  }
  frPaint();
  tgPaint(); // the friends a shared game can be sent to
  frPlan();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) frPlan();
  else if (ranked() && !fr.need) Date.now() - fr.last > 5000 ? frSync() : frPlan();
});
// called by every render(): notices logging in and out, and the opponent joining or the game being left
function frHook() {
  const uid = ranked() ? myUid() : null;
  if (uid !== fr.uid) {
    clearTimeout(fr.t);
    fr.uid = uid;
    fr.list = null;
    fr.err = fr.msg = "";
    fr.need = false;
    fr.inv = null;
    if (uid) frSync();
  }
  if (fr.inv && (!net || net.ok)) frUninvite();
  const todo = PAGE === "online" && acct.state !== "loading" && frSs(FRKEY);
  if (todo) {
    frSs(FRKEY, null);
    setTimeout(() => {
      if (todo.join) frJoinCode(todo.join);
      else if (ranked()) frInvite(todo.invite, todo.name);
      else frToast("Log in to invite a friend.");
    }, 0);
  }
  frPaint();
  tgHook();
}

/* ---------- requests ---------- */
async function frRun(fn) {
  if (fr.busy) return;
  fr.busy = true;
  fr.err = fr.msg = "";
  frPaint();
  let err = "";
  try {
    await fn();
  } catch (e) {
    err = e.message;
  }
  await frSync();
  fr.busy = false;
  if (err) fr.err = err;
  frPaint();
}
function frAdd(name, done) {
  name = String(name || "").trim();
  frRun(async () => {
    if (!/^[A-Za-z0-9_]{3,20}$/.test(name)) throw new Error("Usernames are 3 to 20 letters, digits or _.");
    const r = await frRpc("friend_request", { p_username: name });
    fr.msg = r === "friends" ? `You and ${name} are now friends.` : `Friend request sent to ${name}.`;
    if (done) done();
  });
}
const frAnswer = (id, yes) =>
  frRun(async () => {
    const f = frBy(id);
    await frRpc("friend_answer", { p_player: id, p_accept: yes });
    if (yes && f) fr.msg = `You and ${f.username} are now friends.`;
  });
const frRemove = (id) => frRun(() => frRpc("friend_remove", { p_player: id }));

/* ---------- invitations ---------- */
async function frInvite(id, name) {
  if (PAGE !== "online") {
    frSs(FRKEY, { invite: id, name });
    return go("online");
  }
  host();
  goGame();
  const me = net;
  fr.inv = { id, name };
  try {
    await frRpc("game_invite", { p_player: id, p_code: me.code });
    if (net === me && !net.ok) {
      setNet(`Waiting for ${name} to join…`);
      frToast(`Invitation sent to ${name}. The game starts when they join.`);
    }
  } catch (e) {
    fr.inv = null;
    if (net === me) frToast(`${e.message} You can still send your friend the code ${me.code}.`);
  }
  frPlan();
}
function frUninvite() {
  fr.inv = null;
  if (ranked()) frRpc("game_invite").catch(() => {});
  if (fr.toast) frToast("");
}
// did the friend we invited say no?
function frInvited() {
  const f = fr.inv && frBy(fr.inv.id);
  if (f && f.invited === "declined") {
    frUninvite();
    setNet("Waiting for your opponent to join…");
    frToast(
      `${f.username} can't play right now. You can send the code ${net ? net.code : ""} to someone else.`,
    );
  }
}
function frJoinCode(code) {
  if (PAGE !== "online") {
    frSs(FRKEY, { join: code });
    return go("online");
  }
  join(code);
  if (net) goGame();
}
function frAccept(id) {
  const f = frBy(id);
  if (!f || !f.invite) return;
  const code = f.invite;
  frSee(f);
  frJoinCode(code);
}
function frDecline(id) {
  const f = frBy(id);
  if (!f) return;
  frSee(f);
  f.invite = null;
  frPaint();
  frRpc("game_decline", { p_player: id }).catch(() => {});
}
// closing the page while waiting takes the invitation back
addEventListener("pagehide", () => {
  if (fr.inv && acct.sess)
    fetch(SB.url + "/rest/v1/rpc/game_invite", {
      method: "POST",
      keepalive: true,
      headers: {
        apikey: SB.key,
        "Content-Type": "application/json",
        Authorization: "Bearer " + acct.sess.access_token,
      },
      body: "{}",
    }).catch(() => {});
});

/* ---------- drawing ---------- */
const FRICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.8 3.3-5.7 6.5-5.7s5.7 1.9 6.5 5.7M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c1.9.8 3.1 2.5 3.5 5.2"/></svg>';
function frRow(f) {
  const dis = fr.busy ? " disabled" : "",
    b = (act, label, cls = "") =>
      `<button class="btn ${cls}" type="button" data-fr="${act}" data-id="${hx(f.id)}"${dis}>${label}</button>`,
    title = f.title && TITLES[f.title] ? TITLES[f.title].n : "",
    st =
      f.state === "in"
        ? "Wants to be your friend"
        : f.state === "out"
          ? "Request sent"
          : f.invite
            ? "Invites you to a game"
            : { online: "Online", playing: "In a game" }[f.presence] || "Offline",
    btns =
      f.state === "in"
        ? b("yes", "Accept", "pri") + b("no", "Decline")
        : f.state === "out"
          ? b("del", "Take back")
          : (f.invite
              ? b("join", "Join", "pri") + b("nojoin", "Not now")
              : f.presence === "online"
                ? b("inv", "Invite", "pri")
                : "") +
            (f.invite || tg.need ? "" : b("send", "Send a game")) +
            `<button class="frx" type="button" data-fr="del" data-id="${hx(f.id)}" title="Remove friend" aria-label="Remove ${hx(f.username)} from your friends"${dis}>×</button>`;
  return `<li class="frow ${f.state === "friend" ? f.presence : ""}">
    <span class="frav">${lbFace(f)}${f.state === "friend" ? "<i></i>" : ""}</span>
    <span class="frn"><b>${hx(f.username)}</b><small>${f.rating | 0}</small>${title ? `<small class="frti">${medal(f.title)}${hx(title)}</small>` : ""}<small class="frst">${st}</small></span>
    <span class="frb">${btns}</span></li>`;
}
const lbFace = (p) => (p.fav && DEI[p.fav] ? figSvg(p.fav) : hx(p.username.slice(0, 1).toUpperCase()));
function frListHTML() {
  if (!ranked())
    return acct.state === "loading"
      ? '<p class="note">Loading…</p>'
      : acct.state === "offline"
        ? '<p class="note">The account server can\'t be reached right now.</p>'
        : acct.state === "name"
          ? '<p class="note"><a class="linkb" href="account.html">Choose a username</a> first, so your friends can find you.</p>'
          : '<p class="note"><a class="linkb" href="login.html">Log in or create an account</a> to add friends, see who is online and invite them to a game.</p>';
  if (fr.need)
    return '<p class="note">The friend list isn\'t available yet: the account database still needs its update.</p>';
  if (!fr.list) return fr.err ? "" : '<p class="note">Loading…</p>';
  const rank = (f) =>
      f.state === "in"
        ? 0
        : f.state === "out"
          ? 5
          : f.invite
            ? 1
            : ({ online: 2, playing: 3 }[f.presence] ?? 4),
    l = fr.list.slice().sort((x, y) => rank(x) - rank(y)),
    sec = (h, a) => (a.length ? `<h3>${h}</h3><ul class="frl">${a.map(frRow).join("")}</ul>` : ""),
    pals = l.filter((f) => f.state === "friend");
  return (
    sec(
      "Friend requests",
      l.filter((f) => f.state === "in"),
    ) +
    sec(`Friends · ${pals.filter((f) => f.presence !== "offline").length} of ${pals.length} online`, pals) +
    sec(
      "Sent requests",
      l.filter((f) => f.state === "out"),
    ) +
    (l.length ? "" : '<p class="note">No friends yet. Add someone by their username.</p>')
  );
}
// only touches the page when something changed, so a half-typed username or code is left alone
function frSet(el, html) {
  if (!el || el.dataset.k === html) return false;
  el.dataset.k = html;
  el.innerHTML = html;
  return true;
}
function frPaint() {
  const box = document.getElementById("friends");
  if (box && !box.firstElementChild) {
    box.innerHTML =
      '<form class="fradd" hidden><input maxlength="20" placeholder="Username" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Username of the friend to add"><button class="btn">Add friend</button></form><p class="note frme" hidden></p><p class="amsg" role="status" hidden></p><p class="aerr" role="alert" hidden></p><div class="frbody"></div>';
    const form = box.querySelector("form"),
      inp = form.querySelector("input");
    form.onsubmit = (e) => {
      e.preventDefault();
      frAdd(inp.value, () => (inp.value = ""));
    };
    box.querySelector(".frbody").onclick = (e) => {
      const b = e.target.closest("[data-fr]");
      if (b) frClick(b.dataset.fr, b.dataset.id);
    };
  }
  if (box) {
    const on = ranked() && !fr.need,
      line = (sel, t) => {
        const p = box.querySelector(sel);
        p.hidden = !t;
        p.textContent = t;
      };
    box.querySelector("form").hidden = !on;
    box.querySelector("form button").disabled = fr.busy;
    line(".frme", on ? `Your friends can add you as ${acct.prof.username}.` : "");
    line(".amsg", on ? fr.msg : "");
    line(".aerr", on ? fr.err : "");
    frSet(box.querySelector(".frbody"), frListHTML());
  }
  // the header button, with the number of requests and invitations waiting
  const bar = document.querySelector(".hbtns");
  let a = document.getElementById("frbtn");
  if (bar && !a) {
    a = document.createElement("a");
    a.id = "frbtn";
    a.className = "hib";
    a.href = PAGES.friends;
    a.title = "Friends";
    bar.insertBefore(a, document.getElementById("past") || document.getElementById("themes"));
  }
  const n = ranked() ? frCount() : 0;
  if (a) {
    a.hidden = !ranked() || PAGE === "friends";
    a.classList.toggle("new", n > 0);
    a.setAttribute("aria-label", n ? `Friends: ${n} waiting for your answer` : "Friends");
    frSet(a, FRICON + (n ? `<i>${n}</i>` : ""));
  }
  const m = document.getElementById("m-friends-n");
  if (m) {
    m.hidden = !n;
    m.textContent = n;
  }
  frToastPaint();
}
function frClick(act, id) {
  const f = frBy(id);
  if (!f) return;
  if (act === "yes" || act === "no") return frAnswer(id, act === "yes");
  if (act === "send") return go("shared", "?to=" + id);
  if (act === "inv") return frInvite(id, f.username);
  if (act === "join") return frAccept(id);
  if (act === "nojoin") return frDecline(id);
  if (f.state === "out") return frRemove(id);
  modal(`Remove ${f.username} from your friends?`, [["Remove", () => frRemove(id)]]);
}
/* ---------- the note at the bottom of the screen: an invitation, or a short message ---------- */
function frToast(t, link = "") {
  clearTimeout(frToast.t);
  fr.toast = t;
  fr.link = link;
  if (t) frToast.t = setTimeout(() => frToast(""), 9000);
  frToastPaint();
}
function frToastPaint() {
  const f = ranked() && !frPlaying() && (fr.list || []).find((x) => x.invite && !frSeen(x));
  let el = document.getElementById("frtoast");
  if (!f && !fr.toast) {
    if (el) el.hidden = true;
    return;
  }
  if (!el) {
    el = document.createElement("div");
    el.id = "frtoast";
    el.setAttribute("role", "status");
    document.body.appendChild(el);
    el.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.fr) frClick(b.dataset.fr, b.dataset.id);
      else frToast("");
    };
  }
  const was = el.hidden || !el.dataset.k;
  el.hidden = false;
  const ch = frSet(
    el,
    f
      ? `<span><b>${hx(f.username)}</b> invites you to a game.</span><span class="frb"><button class="btn pri" type="button" data-fr="join" data-id="${hx(f.id)}">Join</button><button class="btn" type="button" data-fr="nojoin" data-id="${hx(f.id)}">Not now</button></span>`
      : `<span>${hx(fr.toast)}</span>${fr.link ? `<a class="btn pri" href="${hx(fr.link)}">Open</a>` : ""}<button class="frx" type="button" aria-label="Close">×</button>`,
  );
  if (f && (ch || was)) sfx("chime");
}
/* ---------- "Add friend" in the details of an online game ---------- */
function frOppHTML() {
  const o = oppAcct();
  if (!ranked() || !o || o.uid === myUid() || !fr.list) return "";
  const f = frBy(o.uid);
  if (f && f.state === "friend") return "";
  return f && f.state === "out"
    ? '<p class="note">Friend request sent.</p>'
    : `<button class="btn" id="fropp" type="button">${f ? "Accept friend request" : "Add friend"}</button>`;
}
function frOppWire() {
  const b = document.getElementById("fropp"),
    o = oppAcct();
  if (b && o)
    b.onclick = async () => {
      b.disabled = true;
      await frRun(async () => {
        await frRpc("friend_request", { p_username: o.name });
      });
      b.disabled = !fr.err;
      b.textContent = fr.err
        ? "Try again"
        : frBy(o.uid)?.state === "friend"
          ? "You are friends"
          : "Request sent";
    };
}
