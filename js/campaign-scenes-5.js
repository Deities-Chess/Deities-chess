// Deities Chess · The pictures of the bonus story: Reficul before and after his fall
//
// The helpers (caMan, caMotes, caTemple ...) are in the files before this one.

// Reficul before his fall: the same drawing as caRef, with whole white wings, a whole halo and no crack over his heart.
// halo: false leaves the halo away
const CA5_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
${caLin("fthW", [[0, "#ffffff"], [0.5, "#eef0fa"], [1, "#b9c4e6"]])}
${caLin("fthWL", [[0, "#ffffff"], [0.6, "#fbf4e2"], [1, "#e2d3b4"]])}
${caLin("robeW", [[0, "#ffffff"], [0.55, "#f1ecf6"], [1, "#b7b9dc"]])}
${caLin("robeWA", [[0, "#ffffff"], [1, "#cfcde6"]])}
${caLin("hairW", [[0, "#fffdf4"], [0.55, "#efe3c4"], [1, "#c2a878"]])}
${caLin("skinW", [[0, "#fff0e4"], [1, "#f0cdb6"]])}
</defs></svg>`;
function caRefW(o = {}) {
  const wing = caWing();
  let h = caRef();
  h = caE(0, -330, 320, 300, "url(#k-sun)", 0.55) + wing + caMirX(wing) + h.slice(h.indexOf('<path d="M-32-506'));
  // no crack over the heart: from its glow to his first arm
  const at = h.lastIndexOf("<ellipse", h.indexOf("M14-388l-9 15"));
  h = h.slice(0, at) + h.slice(h.indexOf('<path d="M-38-402C-68-396'));
  // open eyes instead of the half-closed ones
  const eyes = h.indexOf(caE(-13, 2, 11, 8, "url(#k-emb)", 0.9)),
    brows = h.indexOf('<path d="M-24-9q8-6 17-8');
  h = h.slice(0, eyes) + [-13, 13].map((x) => caE(x, 2, 4.6, 5.8, "#4a3414") + `<circle cx="${x + 1.5}" cy="0" r="1.8" fill="#fff"/>`).join("") + caE(-20, 13, 6, 4, "#ff8f8f", 0.4) + caE(20, 13, 6, 4, "#ff8f8f", 0.4) + h.slice(brows);
  // a hem that has not burnt
  h = h.replace(/M-44-398C-46-300-62-150-92-22[^"]*/, "M-44-398C-46-300-62-150-92-6Q-46 14 0 10T92-6C62-150 46-300 44-398 20-412-20-412-44-398z");
  h = h.replace('d="M-7 26q7-4 14 0"', 'd="M-9 22q9 9 18 0"').replace('d="M-24-9q8-6 17-8M24-9q-8-6-17-8"', 'd="M-24-13q8-6 17-2M24-13q-8-6-17-2"');
  h = h.slice(0, h.indexOf(caE(4, -540, 74, 30, "url(#k-emb)", 0.8)));
  if (o.halo !== false)
    h += caE(0, -544, 120, 60, "url(#k-glow)", 0.9) + [["#8a5a10", 12], ["#f2c14e", 7], ["#fffbe0", 2.6]].map(([c, w]) => `<ellipse cy="-544" rx="54" ry="15" fill="none" stroke="${c}" stroke-width="${w}"/>`).join("");
  for (const [a, b] of [["fth", "fthW"], ["fthL", "fthWL"], ["robeR", "robeW"], ["robeA", "robeWA"], ["hairR", "hairW"], ["skinR", "skinW"]]) h = h.split(`url(#k-${a})`).join(`url(#k-${b})`);
  return h.replace(/#1a1024|#241a30/g, "#4a3a5c");
}

Object.assign(CA_SCENES, {
  keeper() {
    return caLayer(caTemple(), "p2") + caBit(330, 210, 540, 330, caE(600, 380, 260, 160, "url(#k-glow)", 0.8), "a-flick") + caMan(600, 655, 1.02, caRefW(), "a-breathe", "", 400, 590) + caMotes(16, "#ffe9a0", 6) + caVig();
  },
});
