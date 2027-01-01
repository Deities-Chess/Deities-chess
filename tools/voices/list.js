// Writes the list of recordings into js/voices.js and names the spoken lines of the story that have none yet.
// Use: node tools/voices/list.js
const fs = require("fs"),
  path = require("path"),
  root = path.join(__dirname, "../.."),
  read = (f) => fs.readFileSync(path.join(root, f), "utf8"),
  js = read("js/voices.js"),
  files = fs.readdirSync(path.join(root, "assets/audio/voices")).filter((f) => f.endsWith(".mp3")).sort();
const voxKey = new Function(js.match(/function voxKey[\s\S]*?\n}/)[0] + "return voxKey")(),
  CHAPTERS = new Function(read("js/campaign-story.js") + ";return CHAPTERS")(),
  used = new Set();
let total = 0,
  missing = 0;
CHAPTERS.forEach((c, i) =>
  c.pages.forEach((p, j) => {
    for (const m of p.t.matchAll(/<p class="say[^"]*"><b>(.*?):<\/b> “([\s\S]*?)”<\/p>|<p class='song'><i>“([\s\S]*?)”/g)) {
      if (m[3] && i !== 1) continue; // the writing on the throne is not spoken
      const who = m[1] || "Minstrel",
        text = (m[2] || m[3]).replace(/<br[^>]*>/g, " ").replace(/<[^>]+>/g, ""),
        k = voxKey(who, text);
      total++;
      if (files.includes(k + ".mp3")) used.add(k + ".mp3");
      else missing++, console.log(`missing: chapter ${i + 1}, page ${j + 1}, ${who}: ${text}  (${k}.mp3)`);
    }
  }),
);
for (const f of files) if (!used.has(f)) console.log("not used by any line: " + f);
const list = files.filter((f) => used.has(f)).map((f) => `  "${f.slice(0, -4)}": "assets/audio/voices/${f}",\n`).join("");
fs.writeFileSync(path.join(root, "js/voices.js"), js.replace(/( {2}\/\/ list\n)[\s\S]*?( {2}\/\/ end of list)/, (_, a, b) => a + list + b));
console.log(`${total - missing} of ${total} lines have a voice`);
