// Deities Chess · Draft cards
/* ---------- draft: a hand of big, flippable deity cards ---------- */
// Explanations: when on, a card flips over to show its power; when off, it only rises out of the fan (the old draft)
let dExplain = true;
try {
  dExplain = localStorage.getItem("dc-explain") !== "0";
} catch (e) {}
function dWhy(d) {
  const c = ORDER[S.step],
    own = ["w", "b"].filter((x) => S.dei[x].includes(d));
  if (!deityHas(c, d)) return deityLock[d];
  if (own.length)
    return (
      `Taken by ${own.map((x) => CN[x]).join(" and ")}` +
      (d === "cupid" || d === "escort" ? " · only one player may hold it" : "")
    );
  if (eligible(c, d)) return "";
  return d === "escort"
    ? `${CN[c]} holds Cupid or the Assassin, and the Royal Escort can't be held with either`
    : `${CN[c]} holds the Royal Escort, which can't be held with ${DEI[d].n}`;
}
function draftHTML() {
  const c = ORDER[S.step],
    v = viewer(),
    mine = !v || v === c,
    can = mine && canAct();
  const ttl = !v
    ? `${CN[c]} chooses ${S.step < 2 ? "a first" : "a second"} deity`
    : mine
      ? `Choose your ${S.step < 2 ? "first" : "second"} deity`
      : `Waiting for ${net && net.tg ? hx(tgName(net.tg.g)) : CN[c]} to choose…`;
  const n = KEYS.length,
    key = S.gid + ":" + S.step;
  // the deal animation runs on a timeline of its own, so a re-render halfway through continues it instead of cutting it off
  if (scr === "game" && key !== dealKey) {
    dealKey = key;
    dealT0 = performance.now();
    dTap = null;
    dHover = null;
  }
  const el = key === dealKey ? performance.now() - dealT0 : 0,
    deal = el < 1000,
    touch = touchUI();
  const netCls = net ? netChipCls() : "";
  const netLine =
    net && netCls !== "on" && net.status
      ? `<div class="dnetwait ${netCls}"><i></i>${hx(net.status)}${net.me === "w" && net.code ? ` · code <b>${hx(net.code)}</b>` : ""}</div>`
      : "";
  const dots = [0, 1, 2, 3]
    .map((s) => `<i class="${s < S.step ? "done" : s === S.step ? "now" : ""}"></i>`)
    .join("");
  const pick = (col) => {
    const cur = ORDER[S.step] === col,
      names = S.dei[col].map((d) => `<span class="dn" style="color:${DCOL[d]}">${SHORT[d]}</span>`).join("");
    return `<span class="dpick${cur ? " cur" : ""}"><span class="sw ${col}"></span><b>${CN[col]}</b><span class="dnames${names ? "" : " none"}">${names || "none yet"}</span></span>`;
  };
  const cards = KEYS.map((d, i) => {
    const D = DEI[d],
      own = ["w", "b"].filter((x) => S.dei[x].includes(d)),
      elOk = eligible(c, d),
      ok = elOk && can,
      w = dWhy(d);
    const wait = elOk && !can ? (net && !canAct() ? "Waiting for connection…" : `Waiting for ${CN[c]}…`) : "";
    const foot = ok ? (touch ? "Tap again to choose" : "Click to choose") : wait;
    const why = !dExplain && w ? `<span class="dwhy2">${!deityHas(c, d) ? "Locked" : own.length ? "Taken" : "Not allowed"}</span>` : "";
    // fan geometry: the angle each card sits at on the arc
    const a = -33 + (66 * i) / (n - 1);
    const cls =
      "dcc" +
      (deityHas(c, d) ? "" : " locked") +
      (own.length ? " taken" : "") +
      (ok ? "" : " off") +
      (D.t.length > 280 ? " tight" : "") +
      (deal ? " deal" : "") +
      (dHover === d ? " hov" : "") +
      (dTap === d ? " tap" : "");
    const style = `--i:${i};--col:${DCOL[d]};--a:${a.toFixed(2)}deg${deal ? `;animation-delay:${Math.round(120 + i * 70 - el)}ms` : ""}`;
    const nm = d === "escort" ? "The Escort" : D.n;
    return `<button class="${cls}" data-d="${d}" style="${style}" aria-disabled="${!ok}" aria-label="${D.n}. ${D.s}. ${D.p}. ${D.t}${w ? ` ${w}.` : ""}${ok ? ` ${touch ? "Tap again to choose." : "Choose this deity."}` : ""}">
      ${own.map((x) => `<i class="own ${x}" aria-hidden="true">${CN[x]}</i>`).join("")}
      <span class="dflip">
        <span class="dface dfront" aria-hidden="true">
          <span class="dsig">${svg(d)}</span>
          <span class="dwatermark">${figSvg(d)}</span>
          <span class="dart">${figSvg(d)}</span>
          <span class="dname"><b>${nm}</b><small>${D.s}</small></span>
          ${why}
          <span class="dorn"><i></i></span>
        </span>
        <span class="dface dback" aria-hidden="true">
          <span class="dbin">
            <span class="dbhead"><span class="dbsig">${svg(d)}</span><span class="dbttl"><b>${D.n}</b><em>${D.s}</em></span></span>
            <span class="dbpill">${D.p}</span>
            <span class="dbtext">${D.t}</span>
            ${w ? `<span class="dwhy${own.length ? " taken" : ""}">${w}</span>` : ""}
            ${foot ? `<span class="dbfoot">${foot}</span>` : ""}
          </span>
        </span>
      </span>
    </button>`;
  }).join("");
  const hint = !dExplain
    ? touch
      ? "Tap a card to choose it. Turn explanations on to read each power first."
      : "Click a card to choose it. Turn explanations on to read each power first."
    : touch
      ? "Tap a card to read its power, then tap it again to choose."
      : "Hover a card to read its power. Click to choose.";
  return `<div class="draft2${dExplain ? "" : " noexp"}">
    <div class="dhd">
      <button class="dsnd" id="dsnd" type="button" title="${muted ? "Sound: off" : "Sound: on"}" aria-label="${muted ? "Turn sound on" : "Mute sound"}" aria-pressed="${!muted}">${muted ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4zM17 9l5 6m0-6-5 6"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>'}</button>
      <button class="dexp" id="dexp" type="button" aria-pressed="${dExplain}" title="Explanations: ${dExplain ? "on, cards flip to show their power" : "off, cards only rise"}">${dExplain ? "Explanations on" : "Explanations off"}</button>
      <div class="eyebrow">Draft · pick ${S.step + 1} of 4<span class="dsteps" aria-hidden="true">${dots}</span></div>
      <h2>${ttl}</h2>
      <div class="dsub">Order White, Black, White, Black</div>
      <div class="dpicks">${pick("w")}${pick("b")}</div>
      ${netLine}${net && net.tg ? tgLineHTML() : ""}
    </div>
    <div class="arc" role="group" aria-label="Deity cards">${cards}</div>
    ${S.step === 0 && !(net && net.tg) ? modesHTML(mine && canAct() && (!net || net.me === "w") && !(S.bot && S.bot.c === "w")) : ""}
    ${S.step === 0 && !(net && net.tg) ? `<div class="draftopts"><div class="chaos"><div class="skipb"><button class="btn chaosb" id="chaos" ${mine && canAct() ? "" : "disabled"}>Chaos mode</button><button class="btn trapb" id="trapgo" ${mine && canAct() && !(S.bot && S.bot.c === "w") ? "" : "disabled"}>Jester's Trap</button></div><span class="note">Skip the draft. Chaos mode: both players get all ${openKeys().length === 6 ? "six" : openKeys().length === 7 ? "seven" : "eight"} deities. Jester's Trap: both players get only the Jester, and it slips into another pawn when taken.</span>${tcHTML(mine && canAct() && (!net || net.me === "w"))}</div></div>` : ""}
    <div class="dhint" aria-live="polite">${hint}</div>
    ${net && net.tg ? `<div class="btns tgdraft">${tgActs()}</div>` : ""}
  </div>`;
}
function wireDraft() {
  if (S.phase === "draft" && scr === "game" && typeof FXS !== "undefined") FXS.need(["third"]);
  const tg = document.getElementById("trapgo");
  if (tg) tg.onclick = trapGo;
  document.querySelectorAll("[data-mode]").forEach((b) => (b.onclick = () => setMode(b.dataset.mode)));
  const xb = document.getElementById("dexp");
  if (xb)
    xb.onclick = () => {
      dExplain = !dExplain;
      try {
        localStorage.setItem("dc-explain", dExplain ? "1" : "0");
      } catch (e) {}
      dTap = null;
      dHover = null;
      sfx("card");
      render();
    };
  const mark = () =>
    document.querySelectorAll(".dcc").forEach((x) => {
      x.classList.toggle("hov", x.dataset.d === dHover);
      x.classList.toggle("tap", x.dataset.d === dTap);
    });
  const show = (d) => {
    if (dHover === d) return;
    dHover = d;
    if (d) sfx("card");
    mark();
  };
  let ptype = "mouse";
  document.querySelectorAll(".dcc").forEach((x) => {
    const d = x.dataset.d;
    // mouse: hovering flips the card to its power, moving away flips it back, a click chooses
    x.onpointerenter = (e) => {
      if (e.pointerType === "mouse") show(d);
    };
    x.onpointerleave = (e) => {
      if (e.pointerType === "mouse" && dHover === d && dTap !== d) show(dTap);
    };
    x.onpointerdown = (e) => {
      ptype = e.pointerType || "mouse";
    };
    x.onfocus = () => {
      if (ptype === "mouse" || ptype === "keyboard") show(d);
    };
    x.onkeydown = (e) => {
      ptype = "keyboard";
    };
    x.onclick = (e) => {
      const touch = ptype === "touch" || ptype === "pen" || (e.detail > 0 && touchUI() && ptype !== "mouse");
      ptype = "mouse";
      // touch: the first tap flips the card to its power, a second tap on the same card chooses it
      if (touch && dTap !== d && (dExplain || x.getAttribute("aria-disabled") === "true")) {
        dTap = d;
        dHover = null;
        show(d);
        return;
      }
      if (x.getAttribute("aria-disabled") === "true") {
        dTap = d;
        show(d);
        return;
      }
      dHover = null;
      dTap = null;
      draftPick(d);
    };
  });
}

// game mode switches, shown above the cards before the first pick
function modesHTML(can) {
  const M = S.modes || {};
  return `<div class="gmodes" role="group" aria-label="Game modes"><span class="note">Game mode</span>${MODES.filter(
    ([k]) => k !== "trap",
  )
    .map(
      ([k, n, t]) =>
        `<button class="gmode${M[k] ? " on" : ""}" data-mode="${k}" type="button" aria-pressed="${!!M[k]}" ${can && !(k === "trap" && S.bot && S.bot.who === "jester") ? "" : "disabled"} title="${t}"><b>${n}</b><small>${t}</small></button>`,
    )
    .join("")}</div>`;
}
