// Draws the landscape of the Minstrel: his song hangs as five lines of light over a town that has fallen asleep.
//   node tools/fx-art/lullaby.js <folder for the raw pictures>      then pack.py, as in bake.js
const { chromium } = require("playwright");
let seed = 7;
const rn = (a = 1, b = 0) => b + (a - b) * ((seed = (seed * 16807) % 2147483647) / 2147483647);
const W = 900;
const staff = (x, o) => 300 - 150 * Math.sin(x / 190 + 0.5) * (0.5 + x / 1800) + o * (17 + 9 * Math.sin(x / 260 + 1));
const path = (f, a = -20, b = W + 20, s = 12) => Array.from({ length: Math.ceil((b - a) / s) + 1 }, (_, i) => `${i ? "L" : "M"}${a + i * s} ${f(a + i * s).toFixed(1)}`).join("");
const hill = (f, fill, edge) => `<path d="${path(f)}L920 920L-20 920z" fill="${fill}"/>${edge ? `<path d="${path(f)}" fill="none" stroke="${edge}" stroke-width="2.5" opacity=".7"/>` : ""}`;
function house(x, y, k, lit) {
  const w = rn(46, 34) * k,
    h = rn(44, 30) * k,
    r = rn(40, 28) * k,
    c = ["#1f5a78", "#2a4f86", "#245f74", "#33457c"][Math.floor(rn(4))],
    win = (a, b) => `<rect x="${a}" y="${b}" width="${8 * k}" height="${10 * k}" rx="${3 * k}" fill="${lit ? "#ffd98a" : "#0c2340"}"/>`;
  return `<g transform="translate(${x} ${y})"><path d="M${w * 0.18} ${-h - r * 0.9}h${7 * k}v${r * 0.6}h${-7 * k}z" fill="#16324f"/><path d="M${-w / 2} 0V${-h}H${w / 2}V0z" fill="${c}"/><path d="M0 0V${-h}H${w / 2}V0z" fill="#0b1f3d" opacity=".35"/>
  <path d="M${-w / 2 - 6 * k} ${-h + 2}L0 ${-h - r}L${w / 2 + 6 * k} ${-h + 2}z" fill="#173257"/><path d="M${-w / 2 - 6 * k} ${-h + 2}L0 ${-h - r}" stroke="#8fe6e0" stroke-width="${2.4 * k}" stroke-linecap="round"/>${win(-w * 0.32, -h * 0.72)}${win(w * 0.12, -h * 0.72)}
  <path d="M${-5 * k} 0v${-13 * k}q${5 * k} ${-6 * k} ${10 * k} 0V0z" fill="#0c2340"/></g>`;
}
const cloud = (x, y, k, a) => `<g transform="translate(${x} ${y}) scale(${k})" opacity="${a}"><path d="M-90 20q-26 0-26-20t30-20q4-30 40-30 26 0 36 20 30-16 48 6 34-4 34 22t-30 22z" fill="#3f6fa0"/><path d="M-86 8q-20-6-10-20 8-8 22-6 6-26 36-26 24 0 32 20 28-14 44 6" fill="none" stroke="#a9ece6" stroke-width="3" opacity=".7"/></g>`;
const note = (x, k, two, c) => {
  const y = staff(x, Math.round(rn(2, -2))),
    h = -46 * k;
  return `<g transform="translate(${x} ${y})" fill="${c}" stroke="${c}"><ellipse rx="${9 * k}" ry="${6.6 * k}" transform="rotate(-18)" stroke="none"/><path d="M${8 * k} -2V${h}${two ? `L${44 * k} ${h - 8 * k}V-10` : `q${4 * k} ${14 * k} ${16 * k} ${18 * k}`}" fill="none" stroke-width="${3.6 * k}"/>${two ? `<ellipse cx="${36 * k}" cy="-8" rx="${9 * k}" ry="${6.6 * k}" stroke="none"/><path d="M${8 * k} ${h + 4 * k}L${44 * k} ${h - 4 * k}" stroke-width="${7 * k}"/>` : ""}</g>`;
};
const far = (x) => 560 + 34 * Math.sin(x / 120) + 20 * Math.sin(x / 47),
  mid = (x) => 650 - 46 * Math.sin(x / 170 + 2),
  near = (x) => 760 + 40 * Math.sin(x / 210 + 0.4);
const notes = [[70, 1, 1], [205, 0.9, 0], [330, 1.1, 1], [470, 0.95, 0], [590, 1.15, 1], [735, 1, 0], [830, 0.9, 0]];
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900"><defs>
<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1238"/><stop offset=".45" stop-color="#1b3f78"/><stop offset=".75" stop-color="#2f86a0"/></linearGradient>
<radialGradient id="m"><stop offset="0" stop-color="#fffbe2"/><stop offset=".7" stop-color="#fdf0bd"/><stop offset="1" stop-color="#f2d68e"/></radialGradient>
<radialGradient id="g"><stop offset="0" stop-color="#ffeeb0" stop-opacity=".75"/><stop offset=".45" stop-color="#8fe6e0" stop-opacity=".28"/><stop offset="1" stop-color="#8fe6e0" stop-opacity="0"/></radialGradient>
<linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b7690"/><stop offset="1" stop-color="#174468"/></linearGradient>
<linearGradient id="i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d567a"/><stop offset="1" stop-color="#0f2f54"/></linearGradient>
<linearGradient id="j" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12375c"/><stop offset="1" stop-color="#07162f"/></linearGradient>
<filter id="b" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="13"/></filter></defs>
<rect width="900" height="900" fill="url(#s)"/>
${Array.from({ length: 110 }, () => `<circle cx="${rn(900)}" cy="${rn(520)}" r="${rn(2.2, 0.6)}" fill="#eafffb" opacity="${rn(1, 0.35)}"/>`).join("")}
<circle cx="640" cy="215" r="330" fill="url(#g)"/><circle cx="640" cy="215" r="132" fill="url(#m)"/><g fill="#e9cf8c" opacity=".55"><circle cx="590" cy="170" r="18"/><circle cx="690" cy="262" r="26"/><circle cx="676" cy="150" r="11"/><circle cx="600" cy="268" r="12"/></g>
<path d="M604 212q16 14 32 0M658 212q16 14 32 0M634 250q13 9 26 0" fill="none" stroke="#a8823a" stroke-width="5" stroke-linecap="round"/>
${cloud(180, 130, 1, 0.55)}${cloud(470, 90, 0.7, 0.4)}${cloud(800, 380, 1.05, 0.6)}${cloud(60, 430, 0.9, 0.5)}
<g fill="none" filter="url(#b)">${[-2, 0, 2].map((o) => `<path d="${path((x) => staff(x, o))}" stroke="#4ff0e2" stroke-width="26" opacity=".38"/>`).join("")}</g>
<g fill="none">${[-2, -1, 0, 1, 2].map((o) => `<path d="${path((x) => staff(x, o))}" stroke="#c8fff8" stroke-width="3.4"/>`).join("")}</g>
${notes.map(([x, k, t], i) => note(x, k * 1.15, t, i % 3 === 1 ? "#ffe08a" : "#f4fffd")).join("")}
${hill(far, "url(#h)", "#8fe6e0")}
<g>${[90, 150, 212, 300, 372, 430, 520, 585, 660, 745, 815].map((x) => house(x, far(x) + 34, 0.72, 0)).join("")}</g>
<path d="M455 594V480L478 420 501 480V594z" fill="#1b4368"/><path d="M478 594V420L501 480V594z" fill="#0e2a4a"/><path d="M455 480L478 420" stroke="#8fe6e0" stroke-width="3"/><circle cx="478" cy="500" r="13" fill="#fdf0bd"/><path d="M478 500v-8M478 500l6 3" stroke="#3a2a10" stroke-width="2"/>
${hill(mid, "url(#i)", "#6fd6d4")}
<g>${[60, 145, 255, 345, 560, 650, 760, 850].map((x, i) => house(x, mid(x) + 44, 1.15, i === 4)).join("")}</g>
${hill(near, "url(#j)", "#58bfc4")}
${[[110, 1.25], [800, 1.4], [20, 0.9], [888, 1]].map(([x, k]) => `<g transform="translate(${x} ${near(x) + 20}) scale(${k})"><path d="M-7 0q5-40 0-80h14q-5 40 2 80z" fill="#0a1c38"/><path d="M0-190c44 0 62 30 56 56 22 20 8 58-26 56-18 14-44 14-60 0-34 2-48-36-26-56-6-26 12-56 56-56z" fill="#123e5e"/><path d="M-50-134c-6-26 12-54 50-54" fill="none" stroke="#7fe0dc" stroke-width="3.5" stroke-linecap="round"/></g>`).join("")}
<g fill="#dff8f4" opacity=".92">${[[300, 850, 1], [395, 872, 0.8], [590, 845, 1.05]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-34 6q-12-6-8-18 4-12 16-10 8-12 22-6 12-8 22 2 14-2 16 12 4 14-10 20z"/><ellipse cx="36" cy="-4" rx="12" ry="9" fill="#16324f"/><path d="M31-5q4 4 8 0" stroke="#dff8f4" stroke-width="2" fill="none"/></g>`).join("")}</g>
${Array.from({ length: 46 }, () => { const x = rn(900), y = rn(880, 560), r = rn(3.4, 1.4); return `<circle cx="${x}" cy="${y}" r="${r * 3.4}" fill="#8ff5e6" opacity=".16"/><circle cx="${x}" cy="${y}" r="${r}" fill="#eafff8" opacity=".9"/>`; }).join("")}
</svg>`;
(async () => {
  const b = await chromium.launch(),
    p = await b.newPage({ viewport: { width: 900, height: 900 } });
  await p.setContent(`<body style="margin:0">${svg}`);
  await p.screenshot({ path: `${process.argv[2]}/land-lullaby.png` });
  await b.close();
})();
