// Deities Chess · Accounts and Elo ratings (Supabase)
// ---- Accounts and Elo ratings (Supabase) ----
const SB = {
  url: window.SB_URL || "https://rjigqcvdldbdvduglkry.supabase.co",
  key: window.SB_KEY || "sb_publishable_7YR3BXuLggSZB2yuAN5_UA_ziftz5RH",
};
const AKEY = "dc-acct",
  RKEY = "dc-rated",
  UUIDRE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
let acct = {
  sess: null,
  prof: null,
  state: "out",
  msg: "",
  err: "",
  busy: false,
  view: "login",
  lb: null,
  lbErr: "",
  down: false,
};
try {
  const s = JSON.parse(localStorage.getItem(AKEY) || "null");
  if (s && s.access_token && s.refresh_token && s.user && s.user.id) {
    acct.sess = s;
    acct.state = "loading";
  }
} catch (e) {}
const hx = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const myUid = () => (acct.sess && acct.sess.user ? acct.sess.user.id : null);
const ranked = () => !!(acct.prof && myUid());
function saveSess(s) {
  acct.sess = s;
  try {
    s ? localStorage.setItem(AKEY, JSON.stringify(s)) : localStorage.removeItem(AKEY);
  } catch (e) {}
}
// Links in account emails come back to the account page
function backTo() {
  return /^https?:$/.test(location.protocol)
    ? new URL("account.html", location.href).href.split("?")[0]
    : null;
}
async function sbReq(path, { method = "GET", body, auth = false, retry = true } = {}) {
  if (auth) {
    if (!acct.sess) throw new Error("Please log in first.");
    if (Date.now() > (acct.sess.expires_at || 0) * 1000 - 60000) await sbRefresh();
  }
  const h = { apikey: SB.key };
  if (body !== undefined) h["Content-Type"] = "application/json";
  if (auth) h.Authorization = "Bearer " + acct.sess.access_token;
  const ac = new AbortController(),
    to = setTimeout(() => ac.abort(), 12000);
  let r;
  try {
    r = await fetch(SB.url + path, {
      method,
      headers: h,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ac.signal,
    });
  } catch (e) {
    acct.down = true;
    throw new Error(
      "The account server cannot be reached right now. Check your connection, or try again in a minute.",
    );
  } finally {
    clearTimeout(to);
  }
  acct.down = r.status >= 500 || r.status === 0;
  const txt = await r.text();
  let j = null;
  try {
    j = txt ? JSON.parse(txt) : null;
  } catch (e) {}
  if (r.status === 401 && auth && retry) {
    await sbRefresh();
    return sbReq(path, { method, body, auth, retry: false });
  }
  if (!r.ok) {
    const m = (j && (j.msg || j.error_description || j.message || j.error)) || "Error " + r.status;
    if (r.status === 503 || r.status === 540 || r.status === 544)
      throw new Error("The account server is asleep or busy. Try again in a minute.");
    throw new Error(String(m));
  }
  return j;
}
async function sbRefresh() {
  const s = acct.sess;
  if (!s) throw new Error("Please log in first.");
  let j;
  try {
    j = await sbReq("/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      body: { refresh_token: s.refresh_token },
    });
  } catch (e) {
    if (!acct.down) {
      saveSess(null);
      acct.prof = null;
      acct.state = "out";
      acct.view = "login";
    }
    throw e;
  }
  takeSess(j);
}
function takeSess(j) {
  if (!j || !j.access_token) throw new Error("Login failed.");
  const s = {
    access_token: j.access_token,
    refresh_token: j.refresh_token,
    expires_at: j.expires_at || Math.floor(Date.now() / 1000) + (+j.expires_in || 3600),
    user: { id: j.user && j.user.id, email: j.user && j.user.email },
  };
  if (!s.user.id) {
    try {
      const p = JSON.parse(atob(s.access_token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
      s.user.id = p.sub;
      s.user.email = p.email;
    } catch (e) {}
  }
  saveSess(s);
}
const fixAuthMsg = (m) =>
  /invalid login/i.test(m)
    ? "Wrong email or password."
    : /not confirmed/i.test(m)
      ? "Your email isn't confirmed yet. Open the link in the email we sent you, then log in."
      : /already registered/i.test(m)
        ? "There is already an account with that email. Log in instead."
        : /password should be/i.test(m)
          ? "The password needs at least 6 characters."
          : /rate limit|too many/i.test(m)
            ? "Too many tries. Wait a few minutes and try again."
            : m;
async function acctRun(fn) {
  if (acct.busy) return;
  acct.busy = true;
  acct.err = "";
  acct.msg = "";
  render();
  try {
    await fn();
  } catch (e) {
    acct.err = fixAuthMsg((e && e.message) || String(e));
  }
  acct.busy = false;
  render();
}
async function loadProf() {
  const uid = myUid();
  if (!uid) {
    acct.prof = null;
    acct.state = "out";
    return;
  }
  const a = await sbReq("/rest/v1/profiles?id=eq." + uid + "&select=*", { auth: true });
  acct.prof = (Array.isArray(a) && a[0]) || null;
  acct.state = acct.prof ? "in" : "name";
  if (acct.prof) ratedRetry();
}
function acctBoot() {
  const h = location.hash;
  if (/access_token=|error_description=/.test(h) && PAGE !== "acct") {
    location.replace(PAGES.acct + h);
    return;
  }
  if (/access_token=|error_description=/.test(h)) {
    const p = new URLSearchParams(h.slice(1));
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch (e) {}
    if (p.get("error_description")) {
      acct.err =
        fixAuthMsg(p.get("error_description").replace(/\+/g, " ")) +
        '. Try logging in, or use "Forgot your password?" to get a new link.';
    } else {
      try {
        takeSess({
          access_token: p.get("access_token"),
          refresh_token: p.get("refresh_token"),
          expires_in: p.get("expires_in"),
          expires_at: +p.get("expires_at") || 0,
        });
      } catch (e) {}
      if (p.get("type") === "recovery") {
        acct.view = "newpw";
        acct.msg = "Choose a new password.";
      } else acct.msg = "Your email is confirmed.";
    }
  }
  if (acct.sess) {
    acct.state = "loading";
    loadProf()
      .catch((e) => {
        if (acct.sess && acct.down) {
          acct.state = "offline";
        } else if (acct.sess) {
          acct.state = "offline";
          acct.err = e.message;
        }
      })
      .finally(render);
  }
}
function acctLogin(email, pw) {
  acctRun(async () => {
    const j = await sbReq("/auth/v1/token?grant_type=password", {
      method: "POST",
      body: { email: email.trim(), password: pw },
    });
    takeSess(j);
    await loadProf();
    if (PAGE === "login") go("acct");
  });
}
function acctSignup(email, pw) {
  acctRun(async () => {
    if (pw.length < 6) throw new Error("The password needs at least 6 characters.");
    const bt = backTo(),
      j = await sbReq("/auth/v1/signup" + (bt ? "?redirect_to=" + encodeURIComponent(bt) : ""), {
        method: "POST",
        body: { email: email.trim(), password: pw },
      });
    if (j && j.access_token) {
      takeSess(j);
      await loadProf();
      if (PAGE === "login") go("acct");
      return;
    }
    if (j && Array.isArray(j.identities) && !j.identities.length)
      throw new Error("There is already an account with that email. Log in instead.");
    acct.view = "login";
    acct.msg =
      "Almost done: we sent a link to " +
      email.trim() +
      ". Open it" +
      (bt ? "" : " (it takes you to the website)") +
      ", then log in here. Check your spam folder if it doesn't arrive.";
  });
}
function acctForgot(email) {
  acctRun(async () => {
    if (!/\S+@\S+/.test(email)) throw new Error("Type your email address first.");
    const bt = backTo();
    await sbReq("/auth/v1/recover" + (bt ? "?redirect_to=" + encodeURIComponent(bt) : ""), {
      method: "POST",
      body: { email: email.trim() },
    });
    acct.msg = "If that email has an account, a link to reset the password is on its way.";
  });
}
function acctNewPw(pw) {
  acctRun(async () => {
    if (pw.length < 6) throw new Error("The password needs at least 6 characters.");
    await sbReq("/auth/v1/user", { method: "PUT", body: { password: pw }, auth: true });
    acct.view = "login";
    acct.msg = "Password changed.";
    await loadProf();
  });
}
function acctName(n) {
  acctRun(async () => {
    n = n.trim();
    if (!/^[A-Za-z0-9_]{3,20}$/.test(n)) throw new Error("Usernames are 3 to 20 letters, digits or _.");
    const r = await sbReq("/rest/v1/rpc/create_profile", {
      method: "POST",
      body: { p_username: n },
      auth: true,
    });
    acct.prof = Array.isArray(r) ? r[0] : r;
    acct.state = "in";
    if (acct.pendFav)
      try {
        const f = await sbReq("/rest/v1/rpc/set_favourite", {
          method: "POST",
          body: { p_deity: acct.pendFav },
          auth: true,
        });
        acct.prof = Array.isArray(f) ? f[0] : f;
      } catch (e) {}
    acct.pendFav = null;
    acct.msg = "Welcome, " + acct.prof.username + "! Your rating starts at " + acct.prof.rating + ".";
  });
}
function acctOut() {
  const s = acct.sess;
  if (s)
    fetch(SB.url + "/auth/v1/logout", {
      method: "POST",
      headers: { apikey: SB.key, Authorization: "Bearer " + s.access_token },
    }).catch(() => {});
  saveSess(null);
  acct.prof = null;
  acct.state = "out";
  acct.view = "login";
  acct.msg = "You are logged out.";
  acct.err = "";
  render();
}
function acctDelete() {
  modal("Delete your account? Your username, rating, friends and rated games are removed for good.", [
    [
      "Delete my account",
      () =>
        acctRun(async () => {
          await sbReq("/rest/v1/rpc/delete_my_account", { method: "POST", body: {}, auth: true });
          saveSess(null);
          acct.prof = null;
          acct.state = "out";
          acct.view = "login";
          acct.msg = "Your account has been deleted.";
          try {
            localStorage.removeItem(RKEY);
          } catch (e) {}
        }),
    ],
  ]);
}
// The leaderboard always shows Marvin first, 25 above the best other rating (see js/pages/leaderboard.js)
const LB_TOP = "marvin";
async function loadLb() {
  acct.lbErr = "";
  try {
    let a = await sbReq("/rest/v1/profiles?select=*&games=gt.0&order=rating.desc,games.desc&limit=100");
    if (!a.some((p) => String(p.username).toLowerCase() === LB_TOP)) {
      try {
        const m = (await sbReq("/rest/v1/profiles?select=*&username=ilike." + LB_TOP)).filter(
          (p) => String(p.username).toLowerCase() === LB_TOP,
        );
        a = m.concat(a);
      } catch (e) {}
    }
    acct.lb = a;
  } catch (e) {
    acct.lbErr = e.message;
  }
  if (scr === "lb") render();
}
async function refreshProf() {
  if (!ranked()) return;
  try {
    await loadProf();
  } catch (e) {}
  render();
}

// rated online games
const rated = () => {
  try {
    return JSON.parse(localStorage.getItem(RKEY) || "{}") || {};
  } catch (e) {
    return {};
  }
};
const setRated = (o) => {
  try {
    localStorage.setItem(RKEY, JSON.stringify(o));
  } catch (e) {}
};
let rateView = {};
function oppAcct() {
  return (net && net.oppAcct) || null;
}
function isRated() {
  const o = oppAcct();
  return !!(net && ranked() && o && o.uid !== myUid());
}
function rateLine() {
  if (!net) return "";
  const o = oppAcct();
  if (!ranked())
    return 'Unrated game. <button class="linkb" id="r-login">Log in</button> before hosting or joining to play rated games.';
  if (!o) return net.ok ? "Unrated game: your opponent isn't logged in." : "";
  if (o.uid === myUid()) return "Unrated game: you are logged in on both sides.";
  return `Rated game: you (${acct.prof.rating}) vs ${o.fav ? `<span class="rfav" title="${DEI[o.fav].n}">${figSvg(o.fav)}</span>` : ""}${hx(o.name)} (${o.rating | 0}).`;
}
function ratedHook() {
  if (!net || !net.ok || S.phase !== "over" || !S.gid || S.lesson || !isRated()) return;
  const all = rated();
  if (all[S.gid]) return;
  const o = oppAcct(),
    r = outcome(S),
    me = myUid();
  if (S.log.length < 2) {
    all[S.gid] = { skip: 1, t: Date.now() };
    setRated(all);
    rateView[S.gid] = { st: "short" };
    return;
  }
  all[S.gid] = {
    w: net.me === "w" ? me : o.uid,
    b: net.me === "w" ? o.uid : me,
    r,
    me,
    c: net.me,
    t: Date.now(),
  };
  setRated(all);
  ratedSend(S.gid);
}
async function ratedSend(gid) {
  const all = rated(),
    g = all[gid];
  if (!g || g.skip || g.done || g.me !== myUid()) return;
  rateView[gid] = { st: "sending" };
  render();
  try {
    let row = await sbReq("/rest/v1/rpc/report_result", {
      method: "POST",
      body: { p_game: gid, p_white: g.w, p_black: g.b, p_result: g.r },
      auth: true,
    });
    row = Array.isArray(row) ? row[0] : row;
    ratedShow(gid, row);
    for (let i = 0; i < 40 && row && row.status === "pending"; i++) {
      await new Promise((z) => setTimeout(z, 3000));
      const a = await sbReq("/rest/v1/rated_games?game_id=eq." + encodeURIComponent(gid) + "&select=*", {
        auth: true,
      });
      row = a && a[0];
      if (row) ratedShow(gid, row);
    }
  } catch (e) {
    rateView[gid] = { st: "err", m: e.message };
    render();
  }
}
function ratedShow(gid, row) {
  const all = rated(),
    g = all[gid];
  if (!g || !row) return;
  if (row.status === "rated") {
    g.done = 1;
    setRated(all);
    const w = g.c === "w",
      ch = w ? row.white_change : row.black_change,
      bf = w ? row.white_before : row.black_before;
    rateView[gid] = { st: "rated", ch, now: bf + ch };
    if (acct.prof && acct.prof.id === g.me) {
      acct.prof.rating = bf + ch;
    }
    refreshProf();
  } else if (row.status === "disputed") {
    g.done = 1;
    setRated(all);
    rateView[gid] = { st: "disputed" };
  } else rateView[gid] = { st: "wait" };
  render();
}
function ratedRetry() {
  const all = rated(),
    now = Date.now();
  let ch = false;
  for (const [k, g] of Object.entries(all)) {
    if (now - (g.t || 0) > 30 * 864e5) {
      delete all[k];
      ch = true;
    } else if (!g.done && !g.skip && g.me === myUid() && !rateView[k]) ratedSend(k);
  }
  if (ch) setRated(all);
}
function ratedHTML() {
  if (!net || S.phase !== "over" || !S.gid) return "";
  const v = rateView[S.gid];
  if (!v) return isRated() ? '<div class="rated">Rated game · sending the result…</div>' : "";
  const t =
    v.st === "rated"
      ? `Rating ${v.ch >= 0 ? "+" : ""}${v.ch} → <b>${v.now}</b>`
      : v.st === "wait"
        ? "Rated game · waiting for your opponent to confirm the result…"
        : v.st === "sending"
          ? "Rated game · sending the result…"
          : v.st === "disputed"
            ? "You and your opponent reported different results, so this game isn't rated."
            : v.st === "short"
              ? "Too short to be rated."
              : `The result couldn't be sent yet (${hx(v.m)}). It is sent again when you next open the game.`;
  return `<div class="rated ${v.st === "rated" ? (v.ch >= 0 ? "up" : "down") : ""}">${t}</div>`;
}

function hdrChip() {
  const p = acct.prof,
    av =
      p && p.fav && DEI[p.fav]
        ? figSvg(p.fav)
        : '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>';
  if (acct.state === "in" && p)
    return `<a class="hchip" id="hacct" href="${acct.sess ? PAGES.acct : PAGES.login}" title="Your account"><span class="hav"${p.fav && DCOL[p.fav] ? ` style="--col:${DCOL[p.fav]}"` : ""}>${av}</span><b>${hx(p.username)}</b><span class="hr">${p.rating}</span></a>`;
  return `<a class="hchip" id="hacct" href="${acct.sess ? PAGES.acct : PAGES.login}" title="Account and ratings"><span class="hav">${av}</span><b>${acct.state === "loading" ? "Account…" : acct.state === "name" ? "Choose a name" : acct.state === "offline" ? "Offline" : "Log in"}</b></a>`;
}
function favHTML(cur) {
  return `<div class="favrow"><span class="note">Favourite deity</span><div class="favs" role="group" aria-label="Favourite deity">${openKeys().map((d) => `<button class="favb" type="button" data-fav="${d}" aria-pressed="${cur === d}" title="${DEI[d].n}" style="--col:${DCOL[d]}">${figSvg(d)}<small>${SHORT[d]}</small></button>`).join("")}</div></div>`;
}
function acctFav(d) {
  acctRun(async () => {
    let r;
    try {
      r = await sbReq("/rest/v1/rpc/set_favourite", { method: "POST", body: { p_deity: d }, auth: true });
    } catch (e) {
      if (/set_favourite|schema cache|Could not find/i.test(e.message))
        throw new Error(
          "Choosing a favourite deity is not available yet: the account database still needs its update.",
        );
      throw e;
    }
    acct.prof = Array.isArray(r) ? r[0] : r;
    acct.msg = `${DEI[d].n} is now your favourite deity.`;
  });
}
