// Deities Chess · The campaign map: Valerie's road on an old map of the two kingdoms
//
// The land is 4800 x 3000 and one still picture, cut into tiles; about a fifth of it fits on the screen at a time. It was
// drawn beforehand by tools/map-art, which also wrote the places and roads in js/campaign-map-data.js.
// What moves on it (campMapLife) is a handful of small pieces, and they come to rest when nobody moves the map.

// what the window looks at when a stop is shown: the stop and the place it belongs to
const CAMP_LOOK = [[880, 1790], [1640, 2300], [2540, 2290], [3420, 1330], [2150, 1060], [1010, 1330], [3740, 720], [4010, 2050], [4160, 690]];
// the eight stops of the road, in order, and the bonus story. A place can be visited twice.
const CAMP_STOPS = [
  { n: "Hadevlnyia", d: "The kingdom of King and Princess, worn thin by war." },
  { n: "The Fields", d: "Scorched farmland between two kingdoms." },
  { n: "Placadonis", d: "The neighbouring kingdom. Its only gate stands behind the Long Bridge." },
  { n: "Mount Olympus", d: "The mountain of the gods." },
  { n: "The Forest of Love", d: "A forest that is said to know every heart." },
  { n: "Hadevlnyia", d: "Home again, where the Jester is waiting." },
  { n: "Mount Olympus", d: "Back to the summit." },
  { n: "The Underworld", d: "The realm of Reficul." },
  // the bonus story; it is not on the map until chapter eight is finished
  { n: "Reficul's Side", d: "How the brightest angel fell." },
].map((s, i) => ({ ...s, x: CAMP_XY[i][0], y: CAMP_XY[i][1], look: CAMP_LOOK[i] }));
// a place on the map as left and top, in percent
const campAt = (x, y) => `left:${((x / CAMP_W) * 100).toFixed(3)}%;top:${((y / CAMP_H) * 100).toFixed(3)}%`;

// the road to Olympus runs through the Escort's Gate: 1 where the gate hides it, 0 in the open.
// The same outline is cut out of the drawn road in campaign.css (.mapnow)
const campBehind = (x, y) => (x < 2335 || x > 2495 ? 0 : Math.max(0, Math.min(1, (2400 - y) / 24, (2495 - x) / 24)));

// the sheet itself: twelve tiles and the lettering
function campMapArt() {
  let h = "";
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) h += `<img class="mtile" alt="" draggable="false" decoding="async" src="${CAMP_TILES[j * 4 + i]}" style="left:${i * 25}%;top:${(j * 100) / 3}%">`;
  return `<div class="mapart" style="background-image:url(assets/img/map/small.webp)" aria-hidden="true">${h}<img class="mnames" alt="" draggable="false" decoding="async" src="assets/img/map/names.svg"></div>`;
}
const CAMP_TILES = [
  "assets/img/map/00.webp", "assets/img/map/01.webp", "assets/img/map/02.webp", "assets/img/map/03.webp",
  "assets/img/map/10.webp", "assets/img/map/11.webp", "assets/img/map/12.webp", "assets/img/map/13.webp",
  "assets/img/map/20.webp", "assets/img/map/21.webp", "assets/img/map/22.webp", "assets/img/map/23.webp",
];

// Lands the story has not reached yet lie under a haze: [the chapter that clears it, x, y, width, height]
const CAMP_HAZE = [
  [1, 1690, 2330, 1250, 860],
  [2, 2790, 2180, 1180, 950],
  [3, 3790, 850, 1750, 1260],
  [4, 2140, 900, 1560, 1040],
  [7, 4020, 2260, 1420, 1080],
];
const campHaze = (ch) =>
  CAMP_HAZE.filter((z) => z[0] > ch)
    .map(([n, x, y, w, h]) => `<i class="mhaze" data-haze="${n}" style="${campAt(x - w / 2, y - h / 2)};width:${(w / CAMP_W) * 100}%;height:${(h / CAMP_H) * 100}%;background-image:url(assets/img/map/haze.webp)"></i>`)
    .join("");

/* what moves on the map: small finished pieces that only slide, turn or fade */
function campMapLife() {
  const at = (x, y, w, h, inner, cls, css = "") =>
    `<svg class="ml ${cls}" style="${campAt(x - w / 2, y - h / 2)};width:${((w / CAMP_W) * 100).toFixed(3)}%;height:${((h / CAMP_H) * 100).toFixed(3)}%;${css}" viewBox="${-w / 2} ${-h / 2} ${w} ${h}" aria-hidden="true">${inner}</svg>`;
  const INK = "#21160f",
    P = CAMP_SPOT;
  const sail = [0, 90, 180, 270].map((a) => `<g transform="rotate(${a + 20})">${caP("M0 0V-40", "none", INK, 2.4)}${caP("M1-9h9v-30H1z", "#e2d0a4", INK, 1.2)}${caP("M1-17h9M1-25h9M1-32h9", "none", INK, 0.7)}</g>`).join("") + `<circle r="3.4" fill="#8f6d2e" stroke="${INK}" stroke-width="1.2"/>`;
  const smoke = (x, y, c, n = 3, s = 44) => Array.from({ length: n }, (_, i) => at(x, y, s, s, `<circle r="${s * 0.45}" fill="url(#k-puff)"/>${c ? `<circle r="${s * 0.3}" fill="${c}" opacity=".35"/>` : ""}`, "ml-smoke", `--i:${i}`)).join("");
  const cloud = (x, y, w, h, i) => `<i class="ml ml-cloud" style="${campAt(x - w / 2, y - h / 2)};width:${(w / CAMP_W) * 100}%;height:${(h / CAMP_H) * 100}%;--i:${i};background-image:url(assets/img/map/haze.webp)"></i>`;
  const ship = `<g transform="scale(1.05)">${caP("M-27-2L-22 11H20L33-5 20 1H-18z", "#6e4a2c", INK, 1.6)}${caP("M-11 0V-38M8 0V-46", "none", INK, 1.8)}${caP("M-23-10q4-14 2-24 12-4 20 0 3 12 1 24-12-4-23 0zM-4-10q4-18 1-32 14-4 24 0 4 16 1 32-13-5-26 0z", "#e6d6b0", INK, 1.4)}${caP("M8-46l12 3-12 3z", "#8e2b2c", INK, 1)}${caP("M-34 14q8-4 14 0t14 0 14 0 14 0 14 0", "none", "#cdd8cb", 1.6)}</g>`;
  const bird = [[-26, 8], [0, -8], [26, 8]].map(([x, y]) => caP(`M${x - 11} ${y - 4}q7-3 11 4 4-7 11-4`, "none", INK, 2)).join("");
  return (
    CAMP_MILLS.map(([x, y, s]) => at(x, y, 92 * s, 92 * s, `<g transform="scale(${s})">${sail}</g>`, "ml-turn")).join("") +
    smoke(P.forge[0] + 30, P.forge[1] - 84, "", 3, 50) + smoke(P.ash[0] - 30, P.ash[1] - 20, "", 3, 64) + smoke(P.ash[0] + 54, P.ash[1] + 14, "", 3, 54) + smoke(2232, 2280, "", 3, 54) + smoke(2376, 2500, "", 2, 44) +
    smoke(P.had[0] - 150, P.had[1] + 180, "", 2, 30) + smoke(P.pla[0] + 160, P.pla[1] + 120, "", 2, 30) + smoke(P.pit[0] - 190, P.pit[1] + 190, "#ff8a3a", 3, 90) + smoke(P.pit[0] + 170, P.pit[1] + 200, "#ff8a3a", 3, 90) +
    at(P.pit[0], P.pit[1] + 190, 720, 330, `<ellipse rx="350" ry="150" fill="url(#k-hell)"/>`, "ml-glow", "opacity:.34") +
    at(P.tree[0], P.tree[1] - 190, 460, 400, `<ellipse rx="225" ry="190" fill="url(#k-sun)"/>`, "ml-glow", "opacity:.24") +
    at(P.oly[0], P.oly[1] - 50, 520, 400, `<ellipse rx="255" ry="195" fill="url(#k-sun)"/>`, "ml-glow", "opacity:.3") +
    cloud(3420, 560, 460, 190, 0) + cloud(3900, 960, 520, 200, 1) + cloud(4180, 420, 420, 180, 2) +
    at(250, 2200, 90, 120, ship, "ml-sail") + at(1380, 2960, 90, 120, ship, "ml-sail") +
    Array.from({ length: 12 }, (_, i) => at(1840 + ((i * 97) % 560), 680 + ((i * 131) % 460), 14, 14, `<ellipse rx="6" ry="3.8" fill="#f2c9c4" stroke="#8f4f5e" stroke-width="1"/>`, "ml-petal", `--i:${i}`)).join("") +
    [[1100, 1500], [2900, 1950], [1500, 700]].map(([x, y], k) => at(x, y, 90, 44, bird, "ml-birds", `--i:${k}`)).join("")
  );
}
