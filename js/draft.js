// Deities Chess · Draft cards
/* ---------- draft: cards in a crescent ---------- */
function dWhy(d) {
  const c = ORDER[S.step],
    own = ["w", "b"].filter((x) => S.dei[x].includes(d));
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
function dInfo(d) {
  if (!d)
    return `<div class="dinfo idle"><p>${touchUI() ? "Tap a card to read its power, tap it again to choose it." : "Hover over a card to read its power. Click to choose it."}</p></div>`;
  const D = DEI[d],
    w = dWhy(d);
  return `<div class="dinfo" style="--col:${DCOL[d]}"><div class="dih"><span class="dif">${figSvg(d)}</span><div><h3>${D.n}</h3><em>${D.s}</em><span class="note">${D.p}</span></div></div><p>${D.t}</p>${w ? `<p class="dwhy">${w}</p>` : ""}${dTap === d && !w ? '<span class="dtap">Tap the card again to choose it.</span>' : ""}</div>`;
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
      : `Waiting for ${CN[c]} to choose…`;
  const n = KEYS.length,
    key = S.gid + ":" + S.step;
  // the deal animation runs on a timeline of its own, so a re-render halfway through continues it instead of cutting it off
  if (scr === "game" && key !== dealKey) {
    dealKey = key;
    dealT0 = performance.now();
    dTap = null;
  }
  const el = key === dealKey ? performance.now() - dealT0 : 0,
    deal = el < 1000;
  const cards = KEYS.map((d, i) => {
    const a = -40 + (80 * i) / (n - 1),
      own = ["w", "b"].filter((x) => S.dei[x].includes(d)),
      ok = eligible(c, d) && can;
    return `<button class="dcc${own.length ? " taken" : ""}${ok ? "" : " off"}${deal ? " deal" : ""}${dHover === d ? " hov" : ""}${dTap === d ? " tap" : ""}" data-d="${d}" style="--a:${a}deg;--i:${i};--col:${DCOL[d]}${deal ? `;animation-delay:${Math.round(120 + i * 70 - el)}ms` : ""}" aria-disabled="${!ok}" aria-label="${DEI[d].n}${own.length ? ", taken by " + own.map((x) => CN[x]).join(" and ") : ok ? "" : ", not available"}"><span class="dcard"><span class="dfig">${figSvg(d)}</span><b>${SHORT[d]}</b>${own.map((x) => `<i class="own ${x}">${CN[x]}</i>`).join("")}</span></button>`;
  }).join("");
  return `<div class="draft2"><div class="dhd"><h2>${ttl}</h2><div class="note">Pick ${S.step + 1} of 4 · order White, Black, White, Black</div>
    <div class="dpicks">${["w", "b"].map((x) => `<span><span class="sw ${x}"></span>${CN[x]}: ${S.dei[x].length ? S.dei[x].map((d) => `<em style="color:${DCOL[d]}">${SHORT[d]}</em>`).join(", ") : "none yet"}</span>`).join("")}</div></div>
    <div class="arc" role="group" aria-label="Deity cards">${cards}</div><div id="dinfo" aria-live="polite">${dInfo(dHover)}</div>
    ${S.step === 0 ? `<div class="chaos"><button class="btn chaosb" id="chaos" ${mine && canAct() ? "" : "disabled"}>Chaos mode</button><span class="note">Skip the draft: both players get all six deities.</span>${tcHTML(mine && canAct() && (!net || net.me === "w"))}</div>` : ""}</div>`;
}
function wireDraft() {
  const mark = () =>
    document.querySelectorAll(".dcc").forEach((x) => {
      x.classList.toggle("hov", x.dataset.d === dHover);
      x.classList.toggle("tap", x.dataset.d === dTap);
    });
  const show = (d) => {
    if (dHover === d) return;
    dHover = d;
    if (d) sfx("card");
    const e = $("#dinfo");
    if (e) e.innerHTML = dInfo(d);
    mark();
  };
  let ptype = "mouse";
  document.querySelectorAll(".dcc").forEach((x) => {
    const d = x.dataset.d;
    // mouse: hovering shows the power, a click chooses. The hit area is taller than the card and never moves, so the lifted card stays under the cursor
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
      // touch: the first tap shows the power, a second tap on the same card chooses it
      if (touch && dTap !== d) {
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
