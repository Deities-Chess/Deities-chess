// Deities Chess · Tutorial (tutorial.html) and Puzzles (puzzles.html)
function pageBoot() {
  if (PAGE !== "puz") return;
  // puzzles.html?gen=assassin starts building a random puzzle straight away ("Next puzzle" on the board)
  const g = new URLSearchParams(location.search).get("gen");
  if (g && (g === "any" || KEYS.includes(g))) {
    try {
      history.replaceState(null, "", PAGES.puz);
    } catch (e) {}
    setTimeout(() => genStart(g), 60);
  }
}
function pageRender() {
  const tut = PAGE === "tut",
    L = tut ? TUT : PUZ,
    done = puzDone();
  if (!tut) {
    const dy = $("#daily");
    if (dy.dataset.k !== dailyState()) {
      dy.dataset.k = dailyState();
      dy.innerHTML = dailyCardHTML();
      dailyWire(dy);
    }
    $("#puzcount").textContent =
      `${Object.keys(done).filter((k) => PUZ.some((p) => p.id === k)).length} of ${PUZ.length} solved.`;
    $("#gmax").textContent = GMAX;
    $("#gensolved").textContent = done.gen ? ` You have solved ${done.gen}.` : "";
    const lv = gLevels();
    $("#genbtns").innerHTML =
      ["any", ...openKeys()]
        .map(
          (d) =>
            `<button class="btn genb${d === "any" ? " pri" : ""}" data-g="${d}" ${genBusy ? "disabled" : ""}>${d === "any" ? "Surprise me" : `${SHORT[d]} <small style="opacity:.75">· Lv ${lv[d]}</small>${lv[d] >= 5 && DSKINS.some((x) => x.d === d) ? ' <small title="Theme unlocked">🎨</small>' : ""}`}</button>`,
        )
        .join("") +
      (done.lv ? '<button class="btn" id="genreset" style="font-size:13px">Reset levels</button>' : "");
    document.querySelectorAll(".genb").forEach((b) => (b.onclick = () => genStart(b.dataset.g)));
    const r = $("#genreset");
    if (r)
      r.onclick = () =>
        modal("Reset all random puzzle levels to 1?", [
          [
            "Reset",
            () => {
              const d = puzDone();
              delete d.lv;
              try {
                localStorage.setItem("dc-puz", JSON.stringify(d));
              } catch (e) {}
              render();
            },
          ],
        ]);
  }
  $("#lgrid").innerHTML = L.map(
    (x, i) => !deityOpen(x.d) ? `<button class="lcard locked" disabled style="--col:${DCOL[x.d]}"><span class="lfig">${figSvg(x.d)}</span><span><b>${i + 1}. ${DEI[x.d].n}</b><small>${deityLock[x.d]}.</small></span><i class="lok" title="Locked">🔒</i></button>` :
      `<button class="lcard" data-l="${i}" style="--col:${DCOL[x.d]}"><span class="lfig">${figSvg(x.d)}</span><span><b>${i + 1}. ${x.t}</b><small>${x.goal}</small></span>${!tut && done[x.id] ? '<i class="lok" title="Solved">✓</i>' : ""}</button>`,
  ).join("");
  document
    .querySelectorAll(".lcard[data-l]")
    .forEach((b) => (b.onclick = () => startLesson(tut ? "tut" : "puz", +b.dataset.l)));
}
