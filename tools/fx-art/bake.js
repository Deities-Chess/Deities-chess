// Draws the pictures the ability animations use (assets/img/fx) from the story's own drawings and the deity landscapes.
// Only needed when one of those drawings changes. Serve the website, then:
//   node tools/fx-art/bake.js http://localhost:8123 <folder for the raw pictures>
//   python3 tools/fx-art/pack.py <folder for the raw pictures> assets/img/fx
const { chromium } = require("playwright");
const [, , site, out, only] = process.argv; // "figs" or "lands" draws only those
// name: [drawing, width, height, x of its middle, y of its feet, scale]
const FIGS = {
  assassin: ["caAss()", 340, 420, 170, 400, 1.7],
  lunge: ["caLunge()", 640, 400, 300, 380, 1.5],
  smith: ["caSmithF({arms:'work'})", 460, 500, 210, 480, 1.6],
  martyr: ["caMartyr({arms:'bless'})", 400, 470, 200, 455, 1.7],
  cupid: ["caCupid({arms:'aim'})", 600, 470, 300, 440, 1.6],
  escort: ["caEscort()", 340, 440, 160, 425, 1.6],
  jester: ["caJester({arms:'juggle',face:'smile'})", 320, 380, 160, 365, 1.7],
  valerie: ["caVal({mood:'calm'})", 340, 400, 170, 385, 1.6],
  horse: ["caHorse2({run:true})", 640, 420, 320, 400, 1.4],
  rider: ["caRider()", 620, 460, 310, 440, 1.5],
  shoe: ["caHorseshoe()", 200, 200, 100, 100, 1.6],
  masksmile: ["CA_MASK.smile(1)", 80, 80, 40, 40, 4],
  masksad: ["CA_MASK.sad(1)", 80, 80, 40, 40, 4],
  maskevil: ["CA_MASK.evil(1)", 80, 80, 40, 40, 4],
};
const LANDS = ["assassin", "forge", "martyr", "escort", "cupid", "joker", "ascended", "celestial"];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1100, height: 900 } });
  p.on("pageerror", (e) => console.log("ERR", e.message));
  await p.goto(site + "/campaign.html");
  await p.waitForTimeout(800);
  await p.evaluate(() => {
    BG.set(null);
    document.body.innerHTML = CA_DEFS + CA2_DEFS + CA3_DEFS + '<div id="o"></div>';
    document.body.style.cssText = document.documentElement.style.cssText = "background:none!important;margin:0";
    document.head.insertAdjacentHTML("beforeend", "<style>*{animation:none!important}body::before,body::after{display:none!important}</style>");
  });
  for (const [k, [code, w, h, x, y, s]] of Object.entries(only === "lands" ? {} : FIGS)) {
    await p.evaluate(([code, w, h, x, y, s]) => {
      document.getElementById("o").innerHTML = `<svg id="s" style="position:absolute;left:0;top:0" width="${w * s}" height="${h * s}" viewBox="0 0 ${w} ${h}"><g transform="translate(${x} ${y})">${(0, eval)(code)}</g></svg>`;
    }, [code, w, h, x, y, s]);
    await p.locator("#s").screenshot({ path: `${out}/${k}.png`, omitBackground: true });
  }
  await p.setViewportSize({ width: 900, height: 900 });
  await p.goto(site + "/friends.html");
  await p.waitForTimeout(500);
  await p.addStyleTag({ content: "body>*:not(#bgfx):not(#bgfront){visibility:hidden!important}" });
  for (const k of only === "figs" ? [] : LANDS) {
    await p.evaluate((k) => {
      document.documentElement.dataset.skin = k;
      BG.set(k);
    }, k);
    await p.waitForTimeout(2500);
    await p.screenshot({ path: `${out}/land-${k}.png` });
  }
  await b.close();
})();
