// Deities Chess · Online play (direct link and relay)
/* ---------- online ---------- */
const PFX = "deities-chess-v1-",
  ALPH = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const popts = () => window.PEER_OPTS || { debug: 0 };
// ---- online links ----
// Two ways to reach the opponent run side by side: a direct browser-to-browser link (PeerJS/WebRTC) and a relay through
// public MQTT message servers over secure WebSockets, which works on networks where the direct link can't be made
// (mobile data, school or office Wi-Fi). Every state carries a sequence number, so whichever copy arrives first wins.
const RELAYS = window.RELAY_URLS || [
  "wss://broker.emqx.io:8084/mqtt",
  "wss://broker.hivemq.com:8884/mqtt",
  "wss://test.mosquitto.org:8081/mqtt",
];
function pid() {
  let v = null;
  try {
    v = sessionStorage.getItem("dc-pid");
  } catch (e) {}
  if (!v) {
    v = [...crypto.getRandomValues(new Uint8Array(8))].map((x) => (x % 36).toString(36)).join("");
    try {
      sessionStorage.setItem("dc-pid", v);
    } catch (e) {}
  }
  return v;
}
const TE = new TextEncoder(),
  TD = new TextDecoder();
async function zip(s) {
  const b = TE.encode(s);
  if (!window.CompressionStream) return new Uint8Array([0, ...b]);
  const z = new Uint8Array(
    await new Response(
      new Blob([b]).stream().pipeThrough(new CompressionStream("deflate-raw")),
    ).arrayBuffer(),
  );
  const o = new Uint8Array(z.length + 1);
  o[0] = 1;
  o.set(z, 1);
  return o;
}
async function unzip(u) {
  if (u[0] === 0) return TD.decode(u.subarray(1));
  if (u[0] !== 1 || !window.DecompressionStream) throw 0;
  return TD.decode(
    await new Response(
      new Blob([u.subarray(1)]).stream().pipeThrough(new DecompressionStream("deflate-raw")),
    ).arrayBuffer(),
  );
}
// a tiny MQTT 3.1.1 client (connect, subscribe, publish at QoS 0, keep-alive), enough for a two-player relay
class Relay {
  constructor(url, code, role, id) {
    Object.assign(this, {
      url,
      code,
      role,
      id,
      kind: "relay",
      open: false,
      ev: {},
      partner: null,
      seen: 0,
      dead: false,
      q: Promise.resolve(),
      rq: Promise.resolve(),
      tries: 0,
    });
    this.topic = "deities-chess/v1/" + code;
    this.connect();
    this.tick = setInterval(() => this.beat(), 2000);
  }
  on(e, f) {
    (this.ev[e] = this.ev[e] || []).push(f);
  }
  emit(e, a) {
    for (const f of this.ev[e] || [])
      try {
        f(a);
      } catch (x) {}
  }
  connect() {
    if (this.dead) return;
    let ws;
    try {
      ws = new WebSocket(this.url, "mqtt");
    } catch (e) {
      return this.retry();
    }
    ws.binaryType = "arraybuffer";
    this.ws = ws;
    this.buf = new Uint8Array(0);
    this.up = false;
    ws.onopen = () => {
      const cid = "dc" + this.id + Math.random().toString(36).slice(2, 8);
      ws.send(this.pkt(0x10, [...this.str("MQTT"), 4, 2, 0, 60], this.str(cid)));
    };
    ws.onmessage = (e) => {
      const d = new Uint8Array(e.data),
        b = new Uint8Array(this.buf.length + d.length);
      b.set(this.buf);
      b.set(d, this.buf.length);
      this.buf = b;
      this.parse();
    };
    ws.onclose = () => {
      if (this.ws !== ws) return;
      this.up = false;
      this.drop();
      this.retry();
    };
    ws.onerror = () => {};
  }
  retry() {
    if (this.dead) return;
    clearTimeout(this.rt);
    this.rt = setTimeout(() => this.connect(), Math.min(15000, 1000 * 2 ** Math.min(4, this.tries++)));
  }
  str(s) {
    const b = TE.encode(s);
    return [b.length >> 8, b.length & 255, ...b];
  }
  pkt(h, v, p) {
    const body = [...v, ...(p || [])],
      len = [];
    let n = body.length;
    do {
      let x = n & 127;
      n >>= 7;
      if (n) x |= 128;
      len.push(x);
    } while (n);
    return new Uint8Array([h, ...len, ...body]);
  }
  parse() {
    for (;;) {
      const b = this.buf;
      if (b.length < 2) return;
      let m = 1,
        n = 0,
        i = 1,
        x;
      do {
        if (i >= b.length) return;
        x = b[i++];
        n += (x & 127) * m;
        m *= 128;
      } while (x & 128 && i < 5);
      if (b.length < i + n) return;
      const h = b[0],
        body = b.subarray(i, i + n);
      this.buf = b.slice(i + n);
      if (h >> 4 === 2) {
        if (body[1] === 0) {
          this.tries = 0;
          this.ws.send(this.pkt(0x82, [0, 1, ...this.str(this.topic), 0]));
        }
      } else if (h >> 4 === 9) {
        this.up = true;
        this.beat(true);
      } else if (h >> 4 === 3) {
        const tl = (body[0] << 8) | body[1];
        let o = 2 + tl;
        if (h & 6) o += 2;
        const pay = body.slice(o);
        this.rq = this.rq
          .then(() => unzip(pay))
          .then((s) => this.got(JSON.parse(s)))
          .catch(() => {});
      }
    }
  }
  pub(o) {
    if (!this.up || !this.ws || this.ws.readyState !== 1) return;
    const ws = this.ws;
    this.q = this.q
      .then(() => zip(JSON.stringify({ ...o, f: this.id })))
      .then((z) => {
        if (ws.readyState === 1) ws.send(this.pkt(0x30, this.str(this.topic), [...z]));
      })
      .catch(() => {});
  }
  got(m) {
    if (!m || m.f === this.id || (m.to && m.to !== this.id)) return;
    if (this.role === "w") {
      if (m.k === "join") {
        if (!this.partner || this.partner === m.f || !this.open) {
          const re = this.open && this.partner === m.f;
          this.partner = m.f;
          this.seen = Date.now();
          this.pub({ k: "acc", to: m.f });
          if (!re) {
            this.open = true;
            this.emit("open");
          } else this.emit("open");
        } else this.pub({ k: "full", to: m.f });
        return;
      }
    } else {
      if (m.k === "acc") {
        this.partner = m.f;
        this.seen = Date.now();
        if (!this.open) {
          this.open = true;
          this.emit("open");
        }
        return;
      }
      if (m.k === "full") {
        this.full = true;
        this.emit("full");
        return;
      }
    }
    if (m.f !== this.partner) return;
    this.seen = Date.now();
    if (m.k === "bye") {
      this.drop();
      return;
    }
    if (m.k === "d" && this.open) this.emit("data", m.d);
  }
  beat(now) {
    if (!this.up) return;
    const t = Date.now();
    if (this.open && t - this.seen > 45000) this.drop();
    if (this.role === "b" && !this.open && !this.full) this.pub({ k: "join" });
    else if (this.open && (now || !this.lp || t - this.lp > 12000)) {
      this.lp = t;
      this.pub({ k: "p", to: this.partner });
    }
  }
  drop() {
    if (this.open) {
      this.open = false;
      this.emit("close");
    }
  }
  send(d) {
    if (this.open) this.pub({ k: "d", to: this.partner, d });
  }
  close() {
    if (this.open) this.pub({ k: "bye", to: this.partner });
    this.dead = true;
    clearInterval(this.tick);
    clearTimeout(this.rt);
    const ws = this.ws;
    setTimeout(() => {
      try {
        ws && ws.close();
      } catch (e) {}
    }, 300);
    this.drop();
  }
}
const live = () => (net ? [...net.links].filter((c) => c.open) : []);
const canAct = () => !net || !!net.tg || !!(net.ok && live().length);
function commit() {
  render();
  if (net && net.tg) return tgCommit(); // a shared game, played by turns (js/shared.js)
  if (!net || !net.ok) return;
  if (net.lastG && net.lastG !== S.gid) net.dead.add(net.lastG);
  net.lastG = S.gid;
  S.seq = (S.seq | 0) + 1;
  S.by = net.me;
  const m = { t: "state", S: JSON.stringify({ ...S, hist: [] }) };
  for (const c of live())
    try {
      c.send(m);
    } catch (e) {}
}
function setNet(st) {
  if (net) {
    net.status = st;
    render();
  }
}
function netStatus() {
  const l = live();
  return l.length ? (l.some((c) => c.kind === "p2p") ? "Connected" : "Connected (through the relay)") : null;
}
function leave() {
  if (net) {
    try {
      net.peer && net.peer.destroy();
    } catch (e) {}
    for (const r of net.relays)
      try {
        r.close();
      } catch (e) {}
  }
  net = null;
  flip = false;
  render();
}
function mkNet(me, code) {
  return {
    peer: null,
    relays: [],
    links: new Set(),
    dead: new Set(),
    me,
    code,
    id: pid(),
    ok: false,
    got: false,
    partner: null,
    lastG: null,
    status: "Starting…",
  };
}
function wire(c, kind) {
  const OLD =
    "Your opponent has an older copy of the game. Both of you need the newest file (version " + VER + ").";
  c.kind = kind;
  const opened = () => {
    if (!net) return;
    net.links.add(c);
    try {
      c.send({
        t: "hello",
        v: VER,
        id: net.id,
        acct: ranked()
          ? { uid: myUid(), name: acct.prof.username, rating: acct.prof.rating, fav: acct.prof.fav || null }
          : null,
      });
    } catch (e) {}
    if (!net.ok) setNet("Checking that you both have the same version…");
    setTimeout(() => {
      if (net && !net.ok && !net.vm && net.links.has(c) && c.open) setNet(OLD);
    }, 5000);
  };
  if (c.open) opened();
  c.on("open", opened);
  c.on("data", (d) => {
    if (!d || typeof d !== "object" || !net) return;
    if (d.t === "hello") {
      if (String(d.v) !== VER) {
        net.vm = 1;
        const ov = String(d.v).slice(0, 8),
          newer = ov.localeCompare(VER, undefined, { numeric: true }) > 0;
        setNet(
          "Version mismatch: you have version " +
            VER +
            ", your opponent has version " +
            ov +
            ". " +
            (newer
              ? "Reload this page (or download the newest file) to update, then join again."
              : "Your opponent needs to reload the website (or download the newest file) to update."),
        );
        return;
      }
      if (net.me === "w") {
        if (net.partner && d.id && net.partner !== d.id && live().some((x) => x !== c && x.peerOk)) {
          try {
            c.send({ t: "full" });
          } catch (e) {}
          setTimeout(() => {
            try {
              c.close();
            } catch (e) {}
          }, 800);
          return;
        }
        if (d.id) net.partner = d.id;
      }
      {
        const a = d.acct;
        net.oppAcct =
          a && typeof a === "object" && UUIDRE.test(a.uid) && /^[A-Za-z0-9_]{3,20}$/.test(a.name)
            ? { uid: a.uid, name: a.name, rating: +a.rating | 0, fav: KEYS.includes(a.fav) ? a.fav : null }
            : null;
      }
      c.peerOk = true;
      const first = !net.ok;
      net.ok = true;
      net.status = netStatus() || "Connected";
      render();
      if (net.me === "w") commit();
      else if (first) render();
      return;
    }
    if (d.t === "state" && typeof d.S === "string") {
      if (!net.ok) {
        if (!net.vm) setNet(OLD);
        return;
      }
      try {
        const T = JSON.parse(d.S);
        if (!T || !Array.isArray(T.board) || T.board.length !== 64) return;
        const sq = T.seq | 0,
          cq = S.seq | 0;
        const fresh_ =
          T.gid !== S.gid
            ? !net.dead.has(T.gid)
            : sq > cq || (sq === cq && T.by === "w" && S.by !== "w" && net.me === "b");
        if (!fresh_) return;
        if (T.gid !== S.gid && S.gid) net.dead.add(S.gid);
        net.lastG = T.gid;
        T.hist = [];
        S = T;
        if (!net.got) {
          net.got = true;
          lastFx = S.fx ? S.fx.n : null;
        }
        settle();
        net.status = netStatus() || net.status;
        render();
      } catch (e) {}
    } else if (d.t === "full") {
      net.full = true;
      net.ok = false;
      setNet("That game already has two players.");
    }
  });
  c.on("full", () => {
    if (net && !net.ok) {
      net.full = true;
      setNet("That game already has two players.");
    }
  });
  c.on("close", () => {
    if (!net) return;
    net.links.delete(c);
    if (net.full) return;
    if (!live().length)
      setNet(
        net.me === "w"
          ? "Opponent left. They can rejoin with the same code."
          : "Disconnected from the host. Reconnecting…",
      );
    else {
      net.status = netStatus();
      render();
    }
  });
  c.on("error", () => {});
}
function startRelays() {
  for (const u of RELAYS) {
    const r = new Relay(u, net.code, net.me, net.id);
    net.relays.push(r);
    wire(r, "relay");
  }
}
// the game mode of the next hosted game, chosen in the lobby (online.html?mode=...) or on the online page
let hostMode = modePref.ghost ? "ghost" : "classic";
const hostModeHTML = () =>
  `<div class="note">Game mode</div><div class="seg" role="group" aria-label="Game mode">${PLAY_MODES.map(([k, n]) => `<button type="button" data-hm="${k}" aria-pressed="${k === hostMode}">${n}</button>`).join("")}</div>
    <p class="note" id="hmd" style="margin:2px 0 10px" aria-live="polite">${playMode(hostMode)[2]}.</p>`;
function host() {
  botStop();
  leave();
  const code = [...crypto.getRandomValues(new Uint8Array(6))].map((x) => ALPH[x % ALPH.length]).join("");
  net = mkNet("w", code);
  flip = false;
  S = fresh();
  if (PAGE === "online") modeStart(S, hostMode);
  settle();
  const me = net;
  if (window.Peer) {
    try {
      const peer = new Peer(PFX + code, popts());
      net.peer = peer;
      peer.on("connection", (c) => {
        if (net === me) wire(c, "p2p");
      });
      peer.on("disconnected", () => {
        try {
          if (net === me) peer.reconnect();
        } catch (e) {}
      });
      peer.on("error", (e) => {
        if (net === me && e.type === "unavailable-id") host();
      });
    } catch (e) {}
  }
  startRelays();
  setNet("Waiting for your opponent to join…");
}
function join(raw) {
  botStop();
  const code = String(raw || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  if (code.length !== 6) return modal("Enter the 6-character code your opponent sent you.", []);
  leave();
  net = mkNet("b", code);
  flip = true;
  S = fresh();
  settle();
  const me = net;
  if (window.Peer) {
    try {
      const peer = new Peer(undefined, popts());
      net.peer = peer;
      peer.on("open", () => {
        if (net === me) wire(peer.connect(PFX + code, { reliable: true }), "p2p");
      });
      peer.on("error", () => {});
    } catch (e) {}
  }
  startRelays();
  setNet("Connecting…");
  setTimeout(() => {
    if (net === me && !net.ok && !/older|mismatch|two players/.test(net.status))
      setNet(
        "Still looking for that game… Check the code, and that your opponent is hosting with version " +
          VER +
          ".",
      );
  }, 12000);
}
function onlineHTML() {
  if (!net && window.claude) return "";
  if (!net)
    return `<div class="pl"><h3 style="margin-bottom:6px">Play online</h3>
    <p class="note" style="margin:0 0 8px">Host a game and send the code to your opponent, or join with a code you were sent. You both need the same version.</p>
    ${PAGE === "online" ? hostModeHTML() : ""}
    <div class="btns"><button class="btn pri" id="host">Host a game</button>
    <input id="code" maxlength="8" placeholder="Code" autocomplete="off" aria-label="Game code" style="font:inherit;font-size:16px;width:7.5em;min-height:44px;padding:8px 10px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--ink);text-transform:uppercase">
    <button class="btn" id="join">Join</button></div>
    <p class="note rline" style="margin:8px 0 0">Your friend isn't here right now? <a class="linkb" href="shared-game.html">Share a game</a> and play it by turns. ${ranked() ? `Logged in as <b>${hx(acct.prof.username)}</b> (${acct.prof.rating}). Games against another logged-in player are rated.` : '<button class="linkb" id="r-acct">Log in</button> to play rated games and get an Elo rating.'}</p></div>`;
  const e = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  return `<div class="pl on"><h3 style="margin-bottom:4px">Online · you play ${CN[net.me]}</h3>
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span style="font:800 30px/1.1 var(--tf);letter-spacing:.12em">${e(net.code)}</span>
    ${net.me === "w" ? '<button class="btn" id="copy">Copy code</button>' : ""}${net.me === "b" && !canAct() ? '<button class="btn" id="rejoin">Rejoin</button>' : ""}<button class="btn" id="leave">Leave</button></div>
    <div class="note" id="nst">${e(net.status)}</div>${rateLine() ? `<div class="note rline">${rateLine()}</div>` : ""}</div>`;
}
function netChipCls() {
  if (!net) return "";
  if (net.tg) return "on";
  if (net.ok && live().length) return "on";
  if (/left|mismatch|older|two players|disconnected|failed/i.test(net.status || "")) return "bad";
  return "wait";
}
function netChipHTML() {
  if (!net) return "";
  if (net.tg) return tgChipHTML();
  const cls = netChipCls(),
    st = net.status || (cls === "on" ? "Connected" : "Connecting…");
  return `<button class="netchip ${cls}" id="netchip" type="button" title="Online game ${net.code} · ${hx(st)}" aria-label="Online game ${net.code}: ${hx(st)}. Show game details."><span class="nice" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4.5 11.5a11 11 0 0 1 15 0M8 15a6 6 0 0 1 8 0"/><circle cx="12" cy="19" r="1.1" fill="currentColor" stroke="none"/></svg></span><span class="netcode">${hx(net.code)}</span></button>`;
}
function netPopHTML() {
  if (!net) return "";
  const cls = netChipCls(),
    st = net.status || (cls === "on" ? "Connected" : "Connecting…");
  return `<div class="nphead"><span class="npstat ${cls}"><i></i>${hx(st)}</span><button class="npx" id="netpopx" type="button" aria-label="Close">×</button></div>
    <div class="npcode"><span>Game code</span><b>${hx(net.code)}</b></div>
    <p class="note" style="margin:0">You play ${CN[net.me]}${net.me === "w" ? " · share the code with your opponent." : ""}${isRated() ? " · <b>Rated game</b>." : ""}</p>
    ${rateLine() ? `<p class="note">${rateLine()}</p>` : ""}
    <div class="btns"><button class="btn pri" id="copynet">Copy code</button>${net.me === "b" && !canAct() ? '<button class="btn" id="rejoinnet">Rejoin</button>' : ""}<button class="btn" id="leavenet">Leave</button>${frOppHTML()}</div>`;
}
async function copyCode(t) {
  let ok = false;
  try {
    await navigator.clipboard.writeText(t);
    ok = true;
  } catch (e) {}
  if (!ok)
    try {
      const a = document.createElement("textarea");
      a.value = t;
      a.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(a);
      a.select();
      ok = document.execCommand("copy");
      a.remove();
    } catch (e) {}
  return ok;
}
function openNetPop() {
  const pop = $("#netpop");
  if (!net || !pop) return;
  if (net.tg) return tgPop(pop);
  pop.innerHTML = netPopHTML();
  pop.hidden = false;
  const close = () => {
    pop.hidden = true;
  };
  const x = $("#netpopx");
  if (x) x.onclick = close;
  const cp = $("#copynet");
  if (cp)
    cp.onclick = async () => {
      const ok = await copyCode(net.code);
      cp.textContent = ok ? "Copied!" : "Copy failed";
      setTimeout(() => {
        if (cp.isConnected) cp.textContent = "Copy code";
      }, 1600);
    };
  const rj = $("#rejoinnet");
  if (rj)
    rj.onclick = () => {
      close();
      join(net.code);
    };
  frOppWire();
  const lv = $("#leavenet");
  if (lv)
    lv.onclick = () => {
      close();
      modal("Leave the online game?", [
        [
          "Leave",
          () => {
            leave();
            go("menu");
          },
        ],
      ]);
    };
  const rl = $("#r-login");
  if (rl)
    rl.onclick = () => {
      close();
      modal("Leave this online game to log in?", [
        [
          "Leave",
          () => {
            leave();
            go("login");
          },
        ],
      ]);
    };
  const rb = $("#r-acct");
  if (rb)
    rb.onclick = () => {
      close();
      go(acct.sess ? "acct" : "login");
    };
  const fb = pop.querySelector("button");
  if (fb) fb.focus();
}
function wireNetBar() {
  const chip = $("#netchip");
  if (chip)
    chip.onclick = (e) => {
      e.stopPropagation();
      const pop = $("#netpop");
      if (pop && !pop.hidden) pop.hidden = true;
      else openNetPop();
    };
}
document.addEventListener("pointerdown", (e) => {
  const pop = document.getElementById("netpop");
  if (pop && !pop.hidden && !e.target.closest("#netpop") && !e.target.closest("#netchip")) pop.hidden = true;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const pop = document.getElementById("netpop");
    if (pop && !pop.hidden) pop.hidden = true;
  }
});
function wireOnline() {
  // only the switch changes, so that a code already typed stays
  const hm = document.querySelectorAll("[data-hm]");
  hm.forEach(
    (b) =>
      (b.onclick = () => {
        hostMode = b.dataset.hm;
        hm.forEach((x) => x.setAttribute("aria-pressed", x === b));
        $("#hmd").textContent = playMode(hostMode)[2] + ".";
        sfx("card");
      }),
  );
  const h = $("#host");
  if (h)
    h.onclick = () => {
      host();
      if (net) goGame();
    };
  const jn = (v) => {
    join(v);
    if (net) goGame();
  };
  const j = $("#join"),
    ci = $("#code");
  if (j) {
    j.onclick = () => jn(ci.value);
    ci.onkeydown = (ev) => {
      if (ev.key === "Enter") jn(ci.value);
    };
  }
  const l = $("#leave");
  if (l)
    l.onclick = () =>
      modal("Leave the online game?", [
        [
          "Leave",
          () => {
            leave();
            go("menu");
          },
        ],
      ]);
  const ra = $("#r-acct");
  if (ra) ra.onclick = () => go(acct.sess ? "acct" : "login");
  {
    const rl = $("#r-login");
    if (rl)
      rl.onclick = () =>
        modal("Leave this online game to log in?", [
          [
            "Leave",
            () => {
              leave();
              go("login");
            },
          ],
        ]);
  }
  const rj = $("#rejoin");
  if (rj) rj.onclick = () => join(net.code);
  const cp = $("#copy");
  if (cp)
    cp.onclick = async () => {
      const code = net.code;
      let ok = false;
      try {
        await navigator.clipboard.writeText(code);
        ok = true;
      } catch (e) {}
      // plain-http pages have no clipboard API: fall back to a hidden text box
      if (!ok)
        try {
          const t = document.createElement("textarea");
          t.value = code;
          t.style.cssText = "position:fixed;opacity:0";
          document.body.appendChild(t);
          t.select();
          ok = document.execCommand("copy");
          t.remove();
        } catch (e) {}
      cp.textContent = ok ? "Copied" : "Copy failed: select the code";
    };
}
