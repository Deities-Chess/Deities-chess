// Deities Chess · What's new: the patch notes, behind a small scroll in the corner of the main menu
//
// For a new version, put its notes first in NEWS. The scroll glows until the newest notes have been opened once on this
// device (dc-news); it never opens by itself.
// A note is [sign, heading, lines]. Give away nothing of the story here.
const NEWS = [
  {
    v: "2.1.1",
    n: "A Lighter Step",
    d: "1 January 2027",
    l: [
      ["🏰", "A tidier Play menu", ["Three buttons: play locally, play online, play bosses. You choose the game mode after that. The daily puzzle is under Learn & Puzzles."]],
      ["🪶", "Smoother", ["The main menu follows the mouse with far less work, and clicks on the board answer faster, above all in long games."]],
    ],
    f: "To play online, both players need version 2.1.1.",
  },
  {
    v: "2.1.0",
    n: "The Gods Gather",
    d: "1 January 2027",
    l: [
      ["🎭", "Two new deities", [
        "<b>The Minstrel</b> tells an enemy beside him a story and puts it to sleep for three moves, even a king. Finish chapter one to unlock him.",
        "<b>Reficul</b> calls the last piece you lost back as a shadow, for three moves. He waits for those who have read his side of the story.",
        "Each has his own lesson, puzzles and theme.",
      ]],
      ["⚔️", "Powers on the board", [
        "No more menus for the Horse Smith, Cupid and the Jester: aim the double strike, draw Cupid's bow and slip past enemies right on the board.",
        "The Assassin and the Royal Escort show their path before you move, and a threat shows itself when you click it.",
      ]],
      ["🗺️", "A new map for the story", [
        "The campaign has a larger, hand-drawn map with towns, harbours and a border gate.",
        "Finish a chapter and watch Princess Valerie travel to the next one.",
      ]],
      ["🔥", "Daily puzzle", ["One puzzle a day, the same for everyone. Solve it on its day to keep your streak. Sundays need two deities."]],
      ["✉️", "Share a game", ["Send a friend a game and play it by turns, without a clock, as many at once as you like. Both of you need an account."]],
      ["🏅", "Hall of Titles", ["68 achievements, each with a medal and a title to carry."]],
      ["👑", "A new look", ["Every button is now dressed in gold, enamel and jewels."]],
    ],
    f: "To play online, both players need version 2.1.0.",
  },
  {
    v: "2.0.1",
    n: "After the Story",
    d: "31 December 2026",
    l: [
      ["⚔️", "Boss Rush", ["All eight bosses of the story in a single run."]],
      ["📖", "More story", ["A new ending for the last chapter, and a bonus story for everyone who finishes the campaign."]],
      ["💥", "New animations", ["A scene on the board for every deity power, and a new way to move and capture for every piece."]],
      ["🏔️", "New landscapes", ["Every theme has been painted anew, with depth."]],
    ],
  },
  {
    v: "2.0.0",
    n: "Princess Valerie's Road",
    d: "31 December 2026",
    l: [
      ["📖", "The whole story", ["Eight chapters, each with a battle against a boss."]],
      ["🎵", "A soundtrack", ["New songs for the menu, the story and the bosses."]],
      ["🏰", "A new main menu", ["Its scene changes as you finish chapters."]],
    ],
  },
];
const NEWSKEY = "dc-news";
const newsSeen = () => {
  try {
    return localStorage.getItem(NEWSKEY) === NEWS[0].v;
  } catch (e) {
    return true;
  }
};
function newsHTML(x) {
  return `${x.l.map(([i, h, t]) => `<section><h4><span aria-hidden="true">${i}</span>${h}</h4><ul>${t.map((p) => `<li>${p}</li>`).join("")}</ul></section>`).join("")}${x.f ? `<p class="nwf">${x.f}</p>` : ""}`;
}
function newsBoot() {
  const b = document.createElement("button");
  b.id = "newsb";
  b.type = "button";
  b.className = newsSeen() ? "" : "fresh";
  b.setAttribute("aria-haspopup", "dialog");
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${MEDALS.scroll}</svg><span>What's new<small>Version ${NEWS[0].v}</small></span>`;
  b.onclick = newsOpen;
  $("#home").appendChild(b);
}
function newsOpen() {
  if (document.querySelector(".nws")) return;
  const [a, ...old] = NEWS,
    o = document.createElement("div"),
    last = $("#newsb");
  try {
    localStorage.setItem(NEWSKEY, a.v);
  } catch (e) {}
  last.classList.remove("fresh");
  o.className = "nws";
  o.innerHTML = `<div class="nwp" role="dialog" aria-modal="true" aria-labelledby="nwt">
    <header><small>What's new · Version ${a.v}</small><h3 id="nwt">${a.n}</h3><small>${a.d}</small><button class="npx" type="button" aria-label="Close">×</button></header>
    <div class="nwb" tabindex="0">${newsHTML(a)}<h5>Earlier versions</h5>${old.map((x) => `<details><summary><b>${x.v}</b> ${x.n}</summary>${newsHTML(x)}</details>`).join("")}</div></div>`;
  const off = () => {
    o.remove();
    document.removeEventListener("keydown", key, true);
    last.focus({ preventScroll: true });
  };
  // the menu behind it listens to the keys as well, so they stop here
  const key = (e) => {
    if (e.key === "Escape") off();
    if (e.key === "Tab") {
      const f = [...o.querySelectorAll("button,.nwb,summary")],
        at = f.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1);
      f[(at + f.length) % f.length].focus();
      e.preventDefault();
    }
    e.stopPropagation();
  };
  document.addEventListener("keydown", key, true);
  o.onclick = (e) => (e.target === o || e.target.closest(".npx")) && off();
  document.body.appendChild(o);
  sfx("card");
  o.querySelector(".nwb").focus({ preventScroll: true });
}
