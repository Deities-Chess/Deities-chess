// Deities Chess · Achievements and titles
//
// Each achievement earns a title. A player picks one of their titles on the account page; it is shown in the
// header and on the leaderboard. Achievements are worked out from what this device remembers (past games,
// puzzles, lessons, the prologue) and from the account's rated record.
// The chosen title is kept on this device (dc-title) and, for an account, in profiles.title
// (supabase/update-1.6.sql). Without that update the title still works on this device.

const TITLES = {
  pawn: { n: "Pawn of the Realm", d: "Make an account or play your first game.", i: "♙" },
  victor: { n: "Victor", d: "Win a game against the computer or online.", i: "⚔" },
  scholar: { n: "Scholar", d: "Finish every tutorial lesson.", i: "📜" },
  puzzler: { n: "Puzzler", d: "Solve 5 puzzles.", i: "✦" },
  sage: { n: "Sage of the Board", d: "Solve every puzzle.", i: "☽" },
  shadow: { n: "Shadow Blade", d: "Reach level 5 in Assassin random puzzles.", i: "🗡", dei: "assassin" },
  smith: { n: "Master Smith", d: "Reach level 5 in Horse Smith random puzzles.", i: "⚒", dei: "horse" },
  saint: { n: "Saint", d: "Reach level 5 in Martyr random puzzles.", i: "✝", dei: "martyr" },
  guard: { n: "Royal Guard", d: "Reach level 5 in Royal Escort random puzzles.", i: "🛡", dei: "escort" },
  heart: { n: "Heartbreaker", d: "Reach level 5 in Cupid random puzzles.", i: "♥", dei: "cupid" },
  fool: { n: "Court Jester", d: "Reach level 5 in Jester random puzzles.", i: "🃏", dei: "joker" },
  deicide: { n: "Deicide", d: "Beat the Ultimate Deity at 1500 Elo or more.", i: "☀" },
  godslayer: { n: "Godslayer", d: "Beat the Ultimate Deity at 2500 Elo or more.", i: "⚡" },
  jbane: { n: "Jester's Bane", d: "Beat the Jester at 1500 Elo or more.", i: "🎭" },
  trickster: { n: "Trickster", d: "Win a game of Jester's Trap.", i: "🎲" },
  phantom: { n: "Phantom King", d: "Glide your king with Ghost Escort.", i: "👻" },
  chaos: { n: "Lord of Chaos", d: "Win a game in Chaos mode.", i: "🌀" },
  champion: { n: "Champion", d: "Win 5 rated games.", i: "🏆" },
  knight: { n: "Knight of the Realm", d: "Reach a rating of 1000.", i: "♞" },
  lord: { n: "Lord of the Realm", d: "Reach a rating of 1300.", i: "♛" },
  avenger: { n: "Crown's Avenger", d: "Defeat the Assassin in chapter one of the campaign.", i: "👑" },
  pact: { n: "Keeper of the Pact", d: "Read the prologue of the campaign.", i: "📖" },
};
const TKEY = "dc-title",
  ACHKEY = "dc-ach";
const lsJ = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k) || "null") ?? d;
  } catch (e) {
    return d;
  }
};
// the side that won a game, from its result text
const winner = (r) => (/White wins/.test(r || "") ? "w" : /Black wins/.test(r || "") ? "b" : null);
function earned() {
  const got = new Set(),
    games = loadGames(),
    puz = lsJ("dc-puz", {}),
    tut = lsJ("dc-tut", {}),
    lv = (puz && puz.lv) || {},
    p = typeof acct !== "undefined" && acct.prof;
  if (games.length || p) got.add("pawn");
  for (const g of games) {
    const w = winner(g.result),
      won = !!(w && g.me && w === g.me && g.mode !== "local");
    if (won) got.add("victor");
    if (won && g.mode === "bot" && g.who !== "jester" && g.elo >= 1500) got.add("deicide");
    if (won && g.mode === "bot" && g.who !== "jester" && g.elo >= 2500) got.add("godslayer");
    if (won && g.mode === "bot" && g.who === "jester" && g.elo >= 1500) got.add("jbane");
    if (won && g.modes && g.modes.trap) got.add("trickster");
    if (won && g.chaos) got.add("chaos");
    if (g.log.some((l) => l.fx === "Ghost Escort" && (g.mode === "local" || !g.me || l.c === g.me)))
      got.add("phantom");
  }
  if (TUT.length && TUT.every((_, i) => tut[i])) got.add("scholar");
  const solved = PUZ.filter((x) => puz[x.id]).length;
  if (solved >= 5) got.add("puzzler");
  if (solved >= PUZ.length) got.add("sage");
  for (const [k, t] of Object.entries(TITLES)) if (t.dei && (lv[t.dei] || 1) >= 5) got.add(k);
  if (p) {
    if (p.wins >= 5) got.add("champion");
    if (p.rating >= 1000) got.add("knight");
    if (p.rating >= 1300) got.add("lord");
  }
  if (typeof campGet === "function" && campGet().won >= 1) got.add("avenger");
  try {
    if (localStorage.getItem("dc-story") === "1") got.add("pact");
  } catch (e) {}
  return got;
}
// the title this player shows: the account's, else the one chosen on this device (only while it is earned)
function myTitle() {
  const p = typeof acct !== "undefined" && acct.prof;
  const k = (p && p.title) || lsJ(TKEY, null);
  return k && TITLES[k] ? k : null;
}
async function chooseTitle(k) {
  if (k && (!TITLES[k] || !earned().has(k))) return;
  try {
    localStorage.setItem(TKEY, JSON.stringify(k));
  } catch (e) {}
  sfx("card");
  if (typeof ranked === "function" && ranked() && acct.prof) {
    try {
      const r = await sbReq("/rest/v1/rpc/set_title", { method: "POST", body: { p_title: k }, auth: true });
      acct.prof = Array.isArray(r) ? r[0] : r;
      acct.msg = k ? `You now carry the title “${TITLES[k].n}”.` : "Your title is cleared.";
    } catch (e) {
      acct.prof = { ...acct.prof, title: k };
      acct.msg = /set_title|schema cache|Could not find/i.test(e.message)
        ? "Title chosen on this device. It will show on the leaderboard once the account database has its 1.6 update."
        : "Title chosen on this device. " + e.message;
    }
  } else if (typeof acct !== "undefined")
    acct.msg = k ? `You now carry the title “${TITLES[k].n}”.` : "Your title is cleared.";
  render();
}
// the panel on the account page: every achievement, earned ones can be chosen as the title
function titlesHTML() {
  const got = earned(),
    cur = myTitle(),
    n = got.size,
    all = Object.keys(TITLES).length;
  return `<div class="achp"><div class="achh"><h3>Achievements &amp; titles</h3><span class="note">${n} of ${all} earned · choose one to carry</span></div>
    <div class="achs">${Object.entries(TITLES)
      .map(([k, t]) => {
        const on = got.has(k);
        return `<button type="button" class="ach${on ? " got" : ""}${cur === k ? " cur" : ""}" data-title="${k}" ${on ? "" : "disabled"} aria-pressed="${cur === k}"${t.dei ? ` style="--col:${DCOL[t.dei]}"` : ""}><span class="achi">${on ? t.i : "🔒"}</span><b>${t.n}</b><small>${t.d}</small>${cur === k ? '<em class="achc">Your title</em>' : ""}</button>`;
      })
      .join(
        "",
      )}</div>${cur ? '<button type="button" class="btn achx" data-title="">Carry no title</button>' : ""}</div>`;
}
function wireTitles(root) {
  (root || document)
    .querySelectorAll("[data-title]")
    .forEach((b) => (b.onclick = () => chooseTitle(b.dataset.title || null)));
}
// a small banner when a new achievement is earned (only for ones earned after this device first checked)
let achSeen = null;
function achCheck() {
  if (typeof loadGames !== "function") return;
  const got = earned();
  if (!achSeen) {
    const st = lsJ(ACHKEY, null);
    if (!st) {
      try {
        localStorage.setItem(ACHKEY, JSON.stringify([...got]));
      } catch (e) {}
      achSeen = new Set(got);
      return;
    }
    achSeen = new Set(st);
  }
  const fresh = [...got].filter((k) => !achSeen.has(k));
  if (!fresh.length) return;
  fresh.forEach((k) => achSeen.add(k));
  try {
    localStorage.setItem(ACHKEY, JSON.stringify([...achSeen]));
  } catch (e) {}
  fresh.forEach((k, i) => setTimeout(() => achToast(k), 600 + i * 2600));
}
function achToast(k) {
  const t = TITLES[k];
  if (!t) return;
  const o = document.createElement("a");
  o.className = "achtoast";
  o.href = PAGES.acct || "account.html";
  o.innerHTML = `<span class="achi">${t.i}</span><span><small>Achievement · new title</small><b>${t.n}</b></span>`;
  document.body.appendChild(o);
  sfx("chime");
  setTimeout(() => o.classList.add("out"), 4200);
  setTimeout(() => o.remove(), 5000);
}
