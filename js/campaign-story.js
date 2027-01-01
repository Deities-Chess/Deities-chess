// Deities Chess · The words of the story, page by page
//
// js/pages/campaign.js shows them as a book, with the pictures of js/campaign-scenes.js, -2, -3 and -4.

/* ---------- the story: one entry for each page of the book ----------
   s: the picture (CA_SCENES), b: its moment, a: what it shows (read out by screen readers), t: the text,
   fx: [milliseconds, sound] pairs, battle: the page before the battle, after: the first page after it, choose: two deities
   of which she takes one, end: the last page. The text is the makers' own; it lives here so they can rewrite it. */
const say = (who, text, cls = "") => `<p class="say ${cls}"><b>${who}:</b> “${text}”</p>`;
const CH1 = [
  {
    s: "kingdom",
    a: "A castle on a green hill at dusk. Before it lie burnt cottages, scorched fields and a broken trebuchet.",
    t: "<h3>Chapter One · The Fallen Crown</h3><p>The kingdom of Hadevlnyia stands on a knife's edge. Years of war have scorched its fields and emptied its villages, and its peace hangs by a single thread.</p>",
  },
  {
    s: "treaty",
    a: "The king sits at a long table with a quill in his hand. Princess Valerie and an envoy in green stand beside him.",
    t: "<p>In the throne room the king, who has fought all his life for his people, is about to sign a treaty of peace with the neighbouring kingdom of Placadonis.</p><p>One stroke of the quill, and the war is over.</p>",
  },
  {
    s: "storm",
    a: "Night. A thunderstorm rolls towards the castle, and a black shadow winds between its towers.",
    t: "<p>But a storm is gathering over the castle, and something is moving inside it. A shadow slips from tower to tower, closer and closer to the king.</p>",
    fx: [[1700, "thunder"], [2300, "wind"], [9700, "thunder"]],
  },
  {
    s: "strike",
    a: "A hooded figure strikes. Then the king's crown lies on the chequered floor beside the torn treaty.",
    t: "<p>A flash of steel. The quill falls.</p><p><b>The king is murdered.</b></p>",
    fx: [[120, "slash"], [620, "thunder"], [1850, "clang"], [2550, "clang"]],
  },
  {
    s: "face",
    a: "Seen from low behind Princess Valerie: across the hall stands the Assassin, a blade in each hand.",
    t: "<p>Princess Valerie, heir to the throne, stood at her father's side. It was over before she could move.</p><p>Now she raises her head and stares the Assassin in the eye. She could run. She chooses to fight.</p>",
    fx: [[1700, "thunder"]],
  },
  {
    s: "duel",
    a: "The Assassin beside a row of squares. His rook slips through his own pawn and captures a white knight behind it.",
    t: "<h3>Your first battle</h3><ul class='goal'><li>You are Princess Valerie and play White. <b>Checkmate the Assassin's king.</b></li><li>You have no deities yet. This battle is won with chess alone.</li><li>His rooks can pass through one piece and strike what stands behind it, <b>as often as he likes</b>. They can never take your king that way.</li></ul>",
    battle: "Face the Assassin",
  },
  {
    s: "award",
    a: "A golden card with the figure of the Assassin.",
    t: "<h3>The Assassin is yours</h3><p>Checkmate. The Assassin comes apart like smoke, and his art passes to the one who bested him.</p><p>Once in a battle, one of your rooks may pass through a piece and strike behind it.</p>",
    fx: [[200, "recharge"]],
    after: true,
  },
  {
    s: "grief",
    b: 0,
    a: "Valerie kneels in the dark throne room beside her father, who lies still.",
    t: "<p>Valerie runs to her father, but he is long gone.</p><p>Without him the treaty is only paper, and the kingdom will fall. Bringing him back is the only way to save it.</p>",
  },
  {
    s: "grief",
    b: 1,
    a: "A fallen angel rises from the fog behind Valerie, with silver hair, burnt wings and a broken halo.",
    t: "<p>In her despair she calls on the one power that death obeys: Reficul, the mighty heir of the underworld.</p><p>The torches gutter. The fog rises, and it has eyes.</p>",
    fx: [[100, "wind"], [900, "dread"]],
  },
  {
    s: "grief",
    b: 2,
    a: "Valerie stands before Reficul in tears, her hands folded.",
    t: say("Valerie", "Please, bring him back. I will do anything, for the sake of my kingdom."),
  },
  {
    s: "grief",
    b: 3,
    a: "Reficul looks down at Valerie.",
    t:
      say("Reficul", "Anything? Then hear my price, princess. Your father shall live, but you will never be able to love again.", "ref") +
      say("Reficul", "Sign, and it is done.", "ref"),
    fx: [[100, "dread"]],
  },
  {
    s: "pact",
    a: "A hand signs a glowing contract. Above it a red heart turns cold as thorns close around it.",
    t: "<p>With no other choice, Valerie signs.</p><p>The ink burns like fire. Thorns close around her heart, and the curse is sealed for ever.</p>",
    fx: [[500, "scratch"], [2300, "dread"]],
  },
  {
    s: "dawn",
    b: 0,
    a: "Morning light fills the throne room. The king sits up, and Valerie can hardly believe it.",
    t: "<p>At first light, the king opens his eyes.</p>",
    fx: [[500, "chime"]],
  },
  {
    s: "dawn",
    b: 1,
    a: "Valerie kneels and holds her father. A small dark heart glows on her chest.",
    t: "<p>Valerie runs into her father's arms. He is warm. He is alive. And deep in her chest, where joy should be, something stays cold.</p><p class='fin'>End of Chapter One</p>",
    end: true,
  },
];
const CH2 = [
  {
    s: "feast",
    b: 0,
    a: "A feast in the throne room. People dance under garlands and candles while the king sits on his throne. Princess Valerie is the only one who stands still.",
    t: "<h3>Chapter Two · The Borrowed Horse</h3><p>The king lives! For three days Hadevlnyia dances, and the bells do not stop ringing.</p><p>In the middle of it all stands Princess Valerie, and she hears the music as if it came from behind a wall.</p>",
    fx: [[300, "bells"], [2600, "bells"]],
  },
  {
    s: "feast",
    b: 1,
    a: "The king smiles at Valerie. A small dark heart glows on her chest.",
    t: "<p>Her father looks at her across the hall and smiles, the way he did when she was small.</p><p>She remembers that this should make her happy. She waits for it. <b>Nothing comes.</b></p>",
    fx: [[900, "dread"]],
  },
  {
    s: "minstrel",
    b: 0,
    a: "Late at night in the empty hall, a masked minstrel plays a lute for Valerie. Small bells hang from his sleeves.",
    t: "<p>Late that night only one guest is left, a masked minstrel with small bells on his sleeves. Nobody remembers inviting him.</p>" + say("Minstrel", "You are the only one who did not dance, Your Highness. For you I have saved my last song."),
    fx: [[200, "lute"], [3400, "jingle"]],
  },
  {
    s: "minstrel",
    b: 1,
    a: "The song paints a picture in the air: a pink forest, and Cupid with his bow among the trees.",
    t: "<p class='song'><i>“There is a wood no map has shown,<br />where every lost heart finds its own.<br />And Cupid, with his golden string,<br />can mend the most unmendable thing.”</i></p>",
    fx: [[100, "lute"], [2600, "chime"]],
  },
  {
    s: "minstrel",
    b: 2,
    gift: "minstrel",
    a: "The notes of the song float from the lute to Valerie and gather into a small light in front of her.",
    t:
      "<p>The last notes do not fade. They drift across the hall and gather into a small light before Valerie, warm as a candle.</p>" +
      say("Minstrel", "A little help for the road. Sing it once to whoever stands in your way, and even a king will nod off.") +
      "<p><b>The Minstrel’s Story is yours.</b> When Valerie looks up, he is gone. Only the bells still ring.</p>",
    fx: [[200, "chime"], [900, "recharge"], [5200, "jingle"]],
  },
  {
    s: "fields",
    a: "Night. Valerie, in a hooded cloak, walks a path through scorched fields. Far away a single forge is burning.",
    t: "<p>Before sunrise she takes a cloak and leaves the castle without a word.</p><p>The fields lie black and silent, as the war has left them. But far out, where no one should be living, one fire is still burning.</p>",
    fx: [[400, "wind"], [3600, "anvil"], [4700, "anvil"]],
  },
  {
    s: "forge",
    b: 0,
    a: "A broad smith with a red beard hammers at his anvil. Beside him stands a black horse with a mane of embers.",
    t: "<p>It is the forge of the Horse Smith. Beside him stands a horse as dark as coal, with a mane that glows like embers.</p><p>It is the only creature alive that knows the way to the Forest of Love.</p>",
    fx: [[600, "anvil"], [2100, "anvil"], [3600, "anvil"]],
  },
  {
    s: "forge",
    b: 1,
    a: "Valerie steps up to the smith, who goes on working.",
    t: say("Valerie", "I must find the Forest of Love. Lend me your horse, and name your price.") + say("Horse Smith", "She has no price, princess. And she carries no one who falls at the first blow.", "smi"),
    fx: [[600, "anvil"], [2100, "anvil"]],
  },
  {
    s: "forge",
    b: 2,
    a: "The Horse Smith has put down his hammer and crosses his arms.",
    t: say("Horse Smith", "A crown does not make a rider. Show me that you can lose a piece and still keep your head.", "smi") + "<p>He clears his anvil and sets up a chessboard.</p>",
    fx: [[300, "clang"]],
  },
  {
    s: "hammer",
    a: "The Horse Smith beside a chessboard. A black knight leaps, captures a white bishop and also strikes a white rook next to it.",
    t: "<h3>The battle at the forge</h3><ul class='goal'><li>You play White. <b>Checkmate the Horse Smith's king.</b></li><li>His power sleeps until you capture one of his knights. Then his other knight strikes <b>two pieces at once, as often as he likes</b>.</li><li>So leave both knights alone, or take the second one quickly.</li><li>The Assassin fights for you now: once, one of your rooks may pass through a piece.</li><li>The Minstrel helps too: first choose his pawn. Once, it sings an enemy beside it <b>to sleep for three moves</b>, even the king.</li></ul>",
    battle: "Challenge the Horse Smith",
  },
  {
    s: "horseshoe",
    a: "The Horse Smith hangs a glowing horseshoe around Valerie's neck.",
    t: "<h3>The horse is yours to ride</h3><p>Checkmate. The Horse Smith laughs until the sparks fly. Then he takes a glowing horseshoe from the fire and hangs it around her neck.</p>" + say("Horse Smith", "As long as it is warm, she lives. Bring her back to me.", "smi"),
    fx: [[200, "recharge"], [1400, "anvil"]],
    after: true,
  },
  {
    s: "parting",
    a: "The Horse Smith leads his saddled horse to Valerie. The horseshoe glows on her chest.",
    t: say("Valerie", "And your art? The two blows from one hammer?") + say("Horse Smith", "My art you must earn another day. Tonight you have earned a horse.", "smi") + "<p>The horse lowers her head and breathes on Valerie's cold hands.</p>",
    fx: [[600, "neigh"]],
  },
  {
    s: "ride",
    a: "At first light Valerie gallops across the fields on the horse with the ember mane. On the horizon smoke rises over dark towers.",
    t: "<p>At first light they ride. The horse needs no reins. She knows the way, and the way leads east.</p><p>But between the fields and the forest lies Placadonis, and over its towers the sky is <b>black with smoke</b>.</p><p class='fin'>End of Chapter Two</p>",
    fx: [[200, "neigh"], [500, "gallop"], [2500, "gallop"]],
    end: true,
  },
];
const CH3 = [
  {
    s: "border",
    a: "The burning walls of Placadonis under a red sky. Soldiers in green and in red face each other across a torn battlefield.",
    t: "<h3>Chapter Three · The Burning Border</h3><p>The treaty was torn on the night the king was murdered. In Placadonis they do not know who held the knife. They only know that their envoy came home with half a page.</p><p>They believe the peace was a trap, and so the <b>border is burning</b> again.</p>",
    fx: [[300, "wind"], [2200, "thunder"], [5200, "clang"]],
  },
  {
    s: "charge",
    a: "Valerie gallops through smoke and a rain of arrows while a tower breaks apart behind her.",
    t: "<p>There is no other road to the forest. Valerie bends low over the neck of the horse, and they ride straight through it: through smoke, through arrows, past towers that lean and fall.</p><p>The bridge lies ahead. She is almost across.</p>",
    fx: [[100, "gallop"], [1500, "arrows"], [2600, "gallop"], [3600, "thunder"]],
  },
  {
    s: "bridge",
    b: 0,
    a: "The gate of Placadonis at the end of a stone bridge. Its iron bars are down.",
    t: "<p>Then the gate comes down.</p><p>The horse rears. Behind them the smoke closes like a second gate.</p>",
    fx: [[500, "gate"], [1300, "neigh"]],
  },
  {
    s: "bridge",
    b: 1,
    a: "The Royal Escort, a knight in full armour with a red plume, a shield and a halberd, stands on the bridge.",
    t: "<p>One man stands on the bridge. He is the Royal Escort, sworn guard of the king of Placadonis. In thirty years nobody has passed him who was not meant to.</p>",
    fx: [[300, "steps"], [1500, "steps"]],
  },
  {
    s: "bridge",
    b: 2,
    a: "Valerie stands before the Royal Escort.",
    t:
      say("Royal Escort", "Your king signed with one hand and hid a dagger in the other. No one from Hadevlnyia crosses this bridge.", "esc") +
      say("Valerie", "The dagger was meant for him. I knelt beside him. Look at me and tell me that I am lying.") +
      say("Royal Escort", "I look at you, and I see no tears. Draw your pieces, princess.", "esc"),
    fx: [[200, "clang"]],
  },
  {
    s: "rule3",
    a: "The Royal Escort beside a chessboard. A black king in check rides away and lands behind his own rook.",
    t: "<h3>The battle on the bridge</h3><ul class='goal'><li>You play White. <b>Checkmate the Royal Escort's king.</b></li><li>His king can ride along a line with one of his own rooks and land in front of it or behind it, <b>five times in this battle, even out of check</b>.</li><li>Count his rides. Without rooks he has nobody to ride with, so hunt the rooks first.</li></ul>",
    battle: "Fight for the bridge",
  },
  {
    s: "award3",
    a: "A golden card with the figure of the Royal Escort.",
    t: "<h3>The Royal Escort is yours</h3><p>Checkmate. The knight looks at the board for a long time. Then he takes off his gauntlet and lays it at her feet.</p><p>Once in a battle, your king may ride with one of your rooks. The Escort is a proud man: <b>he does not serve beside the Assassin or Cupid.</b></p>",
    fx: [[200, "recharge"]],
    after: true,
  },
  {
    s: "letpass",
    b: 0,
    a: "The gate stands open. The Royal Escort has lowered his shield before Valerie and her horse.",
    t: say("Royal Escort", "A guilty man's daughter would have played for the draw. Go, princess. I will tell my king what I have seen today.", "esc") + "<p>He raises his hand, and the gate opens. One after another, the archers on the wall lower their bows.</p><p>All but one, who cannot hear him through the smoke.</p>",
    fx: [[400, "gate"]],
  },
  {
    s: "letpass",
    b: 1,
    a: "A last arrow flies from the smoke. The horse throws itself in front of Valerie.",
    t: "<p>A single arrow, the last one of the day.</p><p>Valerie does not see it. <b>The horse does.</b></p>",
    fx: [[150, "arrow"], [700, "neigh"], [1250, "thud"]],
  },
  {
    s: "fallen",
    b: 0,
    a: "The horse lies on the muddy road. The embers in its mane have gone out. Valerie kneels beside it.",
    t: "<p>The embers in her mane glow once more, and then they are only ash.</p><p>Around Valerie's neck the horseshoe turns <b>cold</b>. She wants to cry for the only creature that carried her without asking why. She waits for the tears, but the curse will not let them come.</p>",
    fx: [[300, "wind"], [2600, "dread"]],
  },
  {
    s: "fallen",
    b: 1,
    a: "In the mud beside the horse lies a playing card with a jester on it.",
    t: "<p>In the mud beside the horse lies a playing card, clean and dry, as if someone had put it there a moment ago. Valerie does not notice it.</p>" + say("Royal Escort", "There is one who gives back what was lost. He lives where the snow never melts. But nobody has come down from there with empty hands, or with a light heart.", "esc"),
    fx: [[900, "jingle"]],
  },
  {
    s: "horizon",
    a: "Valerie stands alone on the road with the cold horseshoe in her hand. On the horizon rises Mount Olympus, with a light on its summit.",
    t: "<p>Far away, above the smoke, stands the mountain of the gods. On its summit burns a light, too small for a star and too still for a fire.</p><p>Valerie closes her hand around the cold iron and begins to walk.</p><p class='fin'>End of Chapter Three</p>",
    fx: [[500, "wind"], [2400, "chime"]],
    end: true,
  },
];
const CH4 = [
  {
    s: "climb",
    a: "Night on Mount Olympus. Valerie climbs through deep snow towards a temple on the summit.",
    t: "<h3>Chapter Four · The Price of a Life</h3><p>There is no path on Mount Olympus. On the first day Valerie loses the feeling in her hands, on the third she no longer counts the days.</p><p>The horseshoe is so cold that it burns. She does not let go of it.</p>",
    fx: [[200, "wind"], [3400, "wind"]],
  },
  {
    s: "candles",
    b: 0,
    a: "A temple under the stars. Hundreds of candles burn on white steps. One of them burns upside down.",
    t: "<p>At the summit it is suddenly quiet. No wind, no snow, only light.</p><p>A thousand candles burn on the steps of an open temple, <b>one for every life that was given for another</b>. One of them burns upside down, as if it were making fun of the rest.</p>",
    fx: [[500, "chime"], [2500, "chime"]],
  },
  {
    s: "candles",
    b: 1,
    a: "The Martyr, an old man in white with a golden halo, holds a candle that has gone out.",
    t: "<p>The Martyr is their keeper. In his hands he holds a candle that has just gone out, and a last thread of smoke rises from it.</p>" + say("Martyr", "She was a good horse. She did not ask what you were worth before she jumped. They never do.", "mar"),
    fx: [[400, "wind"]],
  },
  {
    s: "candles",
    b: 2,
    a: "Valerie holds out the cold horseshoe to the Martyr.",
    t:
      say("Valerie", "Light it again. I will pay for it.") +
      say("Martyr", "You have paid once before, and I see what it cost you. There are thorns around your heart, child. Do you still know what it means to give something up?", "mar") +
      say("Valerie", "No. But I remember that it mattered."),
    fx: [[300, "chime"]],
  },
  {
    s: "rule4",
    a: "The Martyr beside a chessboard. A white queen captures a glowing black bishop, and both of them burn up.",
    t: "<h3>The battle on the summit</h3><ul class='goal'><li>You play White. <b>Checkmate the Martyr's king.</b></li><li>A bishop of his that has captured something is armed. Whatever takes it <b>falls with it, every single time</b>.</li><li>Only your king can take an armed bishop safely. If the bishop makes a quiet move, it is harmless again.</li></ul>",
    battle: "Answer the Martyr",
  },
  {
    s: "rekindle",
    a: "The candle burns again in the Martyr's hands, and the horseshoe on Valerie's chest begins to glow.",
    t: "<h3>The candle burns</h3><p>Checkmate. The Martyr smiles, and it makes him look very young.</p>" + say("Martyr", "You gave up your pieces one by one, and each time you looked away. Good. It still hurts, then, somewhere below the thorns.", "mar") + "<p>He bows over the candle and breathes on it. A spark. A flame. Against Valerie's chest, the iron grows <b>warm</b>.</p>",
    fx: [[900, "recharge"], [2600, "chime"]],
    after: true,
  },
  {
    s: "hooves",
    a: "The horse with the ember mane steps between the columns and lays its head against Valerie.",
    t: "<p>Hooves ring out on the marble.</p><p>She comes out of the dark between two columns, a little singed and very pleased with herself, and pushes her nose into Valerie's hands. Every ember in her mane is burning.</p>",
    fx: [[200, "steps"], [1100, "neigh"]],
  },
  {
    s: "choice",
    a: "Two golden cards: the Horse Smith and the Martyr.",
    t: "<h3>Your choice</h3>" + say("Martyr", "She came back with a piece of her master's fire in her. You may take that, or you may take what is mine. Choose with care: nobody can carry both down this mountain.", "mar"),
    choose: ["horse", "martyr"],
    fx: [[200, "recharge"]],
  },
  {
    s: "starride",
    a: "Valerie rides down the snowy mountain under the stars. Far below, a pink light glows between the hills.",
    t: say("Martyr", "One more thing. What is given back can be taken back, princess. Remember that when your heart is free.", "mar") + "<p>She is already riding. Below her the snow ends, the night grows soft, and between two hills lies a light that is <b>pink like the inside of a shell</b>.</p><p class='fin'>End of Chapter Four</p>",
    fx: [[400, "gallop"], [2900, "gallop"]],
    end: true,
  },
];
const CH5 = [
  {
    s: "mist",
    a: "Valerie leads the horse towards a wall of white mist between dark trees.",
    t: "<h3>Chapter Five · The Will to Love</h3><p>The road ends at a wall of mist. No bird sings here. Every map Valerie has ever seen shows a lake in this place.</p><p>The horse does not slow down. She walks into the white as if she were going home, and Valerie, for once, simply <b>trusts her</b>.</p>",
    fx: [[300, "wind"], [2800, "neigh"]],
  },
  {
    s: "forest",
    b: 0,
    a: "The Forest of Love: pink trees full of lanterns, with names carved into their bark.",
    t: "<p>Behind the mist lies the Forest of Love.</p><p>Lanterns hang from pink crowns, petals drift through the air and never reach the ground. Every trunk is carved with names: farmers and queens, soldiers from both sides of the river, side by side.</p>",
    fx: [[300, "lute"], [2400, "chime"]],
  },
  {
    s: "forest",
    b: 1,
    a: "Close by: one tree on which a name has been scratched out. A small bell hangs above it.",
    t: "<p>On one tree a single name stands alone, and somebody has scratched it out so deeply that the bark has bled. Above it hangs a small bell.</p><p>It rings, although there is no wind.</p>",
    fx: [[1200, "jingle"], [3600, "jingle"]],
  },
  {
    s: "cupid",
    b: 0,
    a: "Cupid stands in the clearing, with white wings, a wreath of roses and a golden bow.",
    t: say("Cupid", "Nobody rides in here by accident. Let me see. Oh. Oh, you poor thing. Who did that to you?", "cup") + "<p>He is not looking at her face. He is looking at her heart, and at the thorns around it.</p>",
    fx: [[200, "chime"]],
  },
  {
    s: "cupid",
    b: 1,
    a: "Valerie faces Cupid. The dark heart glows on her chest.",
    t:
      say("Valerie", "They say you can mend it. You only have to shoot.") +
      say("Cupid", "If it were that easy, I would never miss. An arrow cannot open a heart that does not fight for itself. So fight, princess. <b>Show me your will to love.</b>", "cup"),
    fx: [[300, "dread"], [2300, "chime"]],
  },
  {
    s: "rule5",
    a: "Cupid beside a chessboard. A black queen looks along a line at a white pawn, and the pawn turns black.",
    t: "<h3>The battle in the clearing</h3><ul class='goal'><li>You play White. <b>Checkmate Cupid's king.</b></li><li>Every pawn that his queen can see may fall in love and <b>change sides, turn after turn</b>.</li><li>Keep your pawns out of her lines, or put another piece in between. Better still: take the queen.</li></ul>",
    battle: "Fight for your heart",
  },
  {
    s: "award5",
    a: "A golden card with the figure of Cupid.",
    t: "<h3>Cupid is yours</h3><p>Checkmate. Cupid throws his head back and laughs, and every lantern in the forest burns brighter.</p>" + say("Cupid", "There it is! Did you feel it? You were <b>angry</b> with me. It is a beginning.", "cup") + "<p>Once in a battle, your queen may win over a pawn she can see.</p>",
    fx: [[200, "recharge"]],
    after: true,
  },
  {
    s: "heartshot",
    a: "A golden arrow strikes a dark heart. The thorns around it burst, and the heart turns red again.",
    t: "<p>He lays his last arrow on the string and draws.</p><p>It does not hurt. It is only very loud: a thorn breaks, and then <b>all of them</b>.</p>",
    fx: [[500, "arrow"], [1300, "thud"], [1900, "clang"], [2300, "recharge"]],
  },
  {
    s: "tears",
    a: "Valerie laughs and cries at the same time. The horse stands beside her, and petals fall around them.",
    t: "<p>It all comes back at once. The night in the throne room. The feast she could not hear. A horse in the mud, and her father's smile across the hall.</p><p>She sinks to her knees between the roots and laughs and cries, and for a long time she cannot tell which is which.</p>" + say("Valerie", "I have to go home. I never smiled back at him."),
    fx: [[400, "bells"], [2600, "chime"]],
  },
  {
    s: "contract",
    b: 0,
    a: "Deep below the earth a glowing contract with Valerie's signature catches fire.",
    t: "<p>Far below, where no light has ever been, a sheet of paper begins to burn.</p><p>There is only one name on it.</p>",
    fx: [[500, "dread"], [1800, "wind"]],
  },
  {
    s: "contract",
    b: 1,
    a: "Reficul watches the burning contract, and smiles.",
    t: "<p>Reficul watches it until the last letter is gone. He looks tired, as he always does. Then, very slowly, he folds his wings.</p>" + say("Reficul", "She has broken her word. Then I shall take back mine.", "ref"),
    fx: [[300, "dread"]],
  },
  {
    s: "taken",
    a: "Night in the throne room of Hadevlnyia. Black hands of shadow climb the throne and pull the king down into the floor.",
    t: "<p>In Hadevlnyia the king has fallen asleep on his throne, with a letter to his daughter on his knees.</p><p>The shadows climb the steps without a sound. They take his hands first.</p><p>In the forest, Valerie is still laughing.</p><p class='fin'>End of Chapter Five</p>",
    fx: [[600, "wind"], [2200, "dread"], [5200, "clang"]],
    end: true,
  },
];
const CH6 = [
  {
    s: "roadside",
    a: "A sunny country road. A Jester in red and blue juggles golden balls in front of Valerie and her horse.",
    t: "<h3>Chapter Six · The Last Mask</h3><p>The way home is full of colours. Valerie had forgotten that grass has a smell.</p><p>At a crossroads a travelling Jester is juggling for an audience of three crows. He sees her, drops everything, bows, and is hit on the head by the last ball.</p><p>Valerie laughs. It is the first time since the curse, and it surprises them both.</p>",
    fx: [[500, "jingle"], [2400, "jingle"], [3600, "bells"]],
  },
  {
    s: "campfire",
    b: 0,
    a: "At night by a campfire Valerie and the Jester sit side by side.",
    t: "<p>They have the same road, so they share it. He knows a song for every village, and he cannot cook. He walks beside the horse, and she does not bite him, which is rare.</p><p>By the fire Valerie tells him everything: the pact, her father, the deities she has won. She has never told anyone. He is easy to talk to.</p>",
    fx: [[400, "lute"], [4200, "lute"]],
  },
  {
    s: "campfire",
    b: 1,
    a: "The Jester has turned his masked face away from the fire.",
    t:
      say("Jester", "Princess. If somebody had done something terrible, long before he knew you…", "jes") +
      say("Valerie", "Yes?") +
      "<p>The fire crackles. For a moment even his bells are silent.</p>" +
      say("Jester", "…then he should at least learn how to cook!", "jes") +
      "<p>She laughs, and leans her head against his shoulder. She does not see that he is not laughing. <b>She is in love</b>, and it is as easy as falling.</p>",
    fx: [[3400, "jingle"]],
  },
  {
    s: "homecoming",
    a: "The castle of Hadevlnyia at dusk. No light burns in its windows, and the gate stands open.",
    t: "<p>On the seventh evening they see the towers. Valerie rides ahead. She has practised what she will say to her father all day long.</p><p>There are no guards at the gate. There is no music. In all the windows of the castle there is <b>not one light</b>.</p>",
    fx: [[500, "gallop"], [3200, "wind"]],
  },
  {
    s: "empty",
    b: 0,
    a: "The throne room is dark and empty. On the throne lies a sheet of burnt paper.",
    t: "<p>The throne is empty. On its cushion lies a burnt sheet of paper, and she knows it before she has picked it up. The signature is the only thing the fire has left.</p>" + say("Valerie", "No. No, no. I got my heart back. That was all. I only wanted my heart back."),
    fx: [[500, "dread"]],
  },
  {
    s: "empty",
    b: 1,
    a: "Behind Valerie the Jester stands in the doorway and claps his hands slowly.",
    t: "<p>Behind her somebody claps. Slowly, one hand, then the other.</p><p>And with every clap she hears them: <b>small bells on a sleeve</b>. She has heard them before, in this very hall, on the night a minstrel sang her a song.</p>",
    fx: [[500, "clap"], [1500, "clap"], [2500, "clap"], [3700, "jingle"]],
  },
  {
    s: "masks",
    b: 0,
    a: "The Jester takes off the mask of the friend and holds the mask of the minstrel in his other hand.",
    t:
      say("Jester", "‘There is a wood no map has shown.’ Pretty, was it not? I wrote it in an afternoon. This was the minstrel…", "jes") +
      say("Jester", "…and this was the friend. And do you know who left the gate open on the night of the storm, so that a shadow could walk in?", "jes"),
    fx: [[400, "lute"], [2600, "jingle"]],
  },
  {
    s: "masks",
    b: 1,
    a: "The Jester now wears a mask with a wicked grin. The other masks lie broken on the floor.",
    t:
      say("Valerie", "And by the fire? Who was that?") +
      "<p>He is silent a little too long.</p>" +
      say("Jester", "The lover. My best role. You gave up love for a king, and then a king for love. I could not have written it better!", "jes") +
      "<p>His voice breaks on the last word. Then the grin is back in its place.</p>",
    fx: [[300, "clang"], [2400, "dread"]],
  },
  {
    s: "rule6",
    a: "The Jester beside a chessboard. A black pawn shows a mask, is captured, and the mask appears on another pawn.",
    t: "<h3>The battle of the masks</h3><ul class='goal'><li>You play White. <b>Checkmate the Jester's king.</b></li><li>He hides in one of his pawns. That pawn can strike the piece beside it and slip away diagonally, <b>as often as he likes</b>.</li><li>Take the right pawn, and he slips into another one, hidden again. He is only gone when he has no pawns left.</li></ul>",
    battle: "Tear off his masks",
  },
  {
    s: "award6",
    a: "A golden card with the figure of the Jester.",
    t: "<h3>The Jester is yours</h3><p>Checkmate. A crack runs through the grin from top to bottom.</p><p>Hide in one of your pawns from now on: three times in a battle it may strike the piece beside it, and until then nobody knows which pawn it is.</p>",
    fx: [[200, "recharge"], [900, "clang"]],
    after: true,
  },
  {
    s: "noface",
    b: 0,
    a: "The last mask lies broken on the floor. Under the cap of the Jester there is no face, only darkness with a few lights in it.",
    t: "<p>The last mask falls, and Valerie raises her hand to strike the face behind it.</p><p><b>There is no face.</b></p>" + say("Jester", "I asked him to make everybody love me. He gave me a thousand masks for it, and kept the only thing I had. You were the price for getting it back.", "jes"),
    fx: [[400, "clang"], [1800, "dread"]],
  },
  {
    s: "noface",
    b: 1,
    a: "The Jester bows his faceless head while shadows gather at his feet.",
    t:
      say("Jester", "He is not even king down there, did you know? Only the heir. To be crowned he needs a <b>living king</b> to kneel before him. So he had yours killed, gave him back to you, and waited. That pact was made to be broken, princess. We both signed the same lie.", "jes") +
      "<p>He holds out his empty hands to the dark, as if somebody would put something in them. Nobody does.</p>",
    fx: [[1500, "dread"]],
  },
  {
    s: "vow",
    a: "Valerie stands alone before the empty throne with the burnt pact in her hand. A single mask lies on the floor.",
    t: "<p>When she looks up he is gone. The shadows have taken him, or he has taken them. One small bell rolls across the floor and comes to rest against her shoe.</p><p>Valerie cries for a while, because now she can. Then she folds the burnt paper and puts it into her belt.</p>" + say("Valerie", "Then I shall come and get him.") + "<p class='fin'>End of Chapter Six</p>",
    fx: [[500, "jingle"], [3800, "recharge"]],
    end: true,
  },
];
const CH7 = [
  {
    s: "summit7",
    b: 0,
    a: "The horse carries Valerie up to the temple on the summit, where the Martyr is waiting.",
    t: "<h3>Chapter Seven · The Mirror of Olympus</h3><p>This time the mountain takes one night. The horse hardly touches the snow.</p><p>The Martyr is standing on the steps, as if he had known the hour.</p>",
    fx: [[200, "gallop"], [2800, "wind"]],
  },
  {
    s: "summit7",
    b: 1,
    a: "Valerie speaks with the Martyr between the candles.",
    t:
      say("Valerie", "You warned me, and I did not listen.") +
      say("Martyr", "You listened. You were only too happy to understand it. No living person may enter the underworld, princess. But there is one door, and it is made of glass.", "mar") +
      say("Valerie", "What is behind it?") +
      say("Martyr", "The last person you want to meet.", "mar"),
    fx: [[300, "chime"]],
  },
  {
    s: "mirror",
    b: 0,
    a: "A tall black mirror in a golden frame. In it Valerie sees herself on the night of the murder, signing the pact.",
    t: "<p>The mirror does not show the temple, or the stars, or the woman who stands before it.</p><p>It shows a dark hall, a man on the floor and a sheet of paper that glows. And a girl who <b>picks up the quill</b>.</p>",
    fx: [[400, "dread"], [2200, "scratch"]],
  },
  {
    s: "mirror",
    b: 1,
    a: "Valerie's reflection has stepped out of the mirror, pale, in a dark dress, with thorns around her heart.",
    t: "<p>The girl in the glass signs. Then she lifts her head, looks straight at Valerie, and steps over the frame.</p>" + say("The Reflection", "You signed. You trusted him. Every ruin on this road has your name on it.", "mir"),
    fx: [[400, "wind"], [1200, "clang"]],
  },
  {
    s: "mirror",
    b: 2,
    a: "Valerie and her reflection face each other.",
    t:
      say("Valerie", "I know.") +
      say("The Reflection", "A horse died for you. Your father kneels because of you. And you laughed with the man who opened the gate. Why should <b>you</b> have a second chance?", "mir") +
      say("Valerie", "I do not know that yet. Sit down."),
    fx: [[300, "dread"]],
  },
  {
    s: "rule7",
    a: "Valerie and her reflection on either side of a chessboard on which both armies are the same.",
    t: "<h3>The battle in the mirror</h3><ul class='goal'><li>You play White. <b>Checkmate your reflection's king.</b></li><li>She brings <b>exactly the deities you bring</b>. Every strong choice also makes her stronger.</li><li>Choose powers that you know how to stop.</li></ul>",
    battle: "Face yourself",
  },
  {
    s: "forgive",
    b: 0,
    a: "The reflection kneels on the marble. Valerie holds out her hand to her.",
    t: "<h3>Checkmate</h3><p>The reflection falls to her knees. She closes her eyes and waits for the blow, because it is what she would do.</p>" + say("The Reflection", "Go on, then. I deserve it.", "mir"),
    fx: [[300, "clang"]],
    after: true,
  },
  {
    s: "forgive",
    b: 1,
    a: "The two Valeries hold each other. The thorns fall from the heart of the reflection.",
    t: "<p>Valerie kneels down and puts her arms around her.</p>" + say("Valerie", "You were alone that night, and you wanted your father back. I would not let anyone else speak to you like that. <b>I forgive you.</b>") + "<p>One after another the thorns drop onto the marble. Where the girl was, there is only warm light, and Valerie's own arms around herself.</p>",
    fx: [[600, "chime"], [2200, "recharge"]],
  },
  {
    s: "gate7",
    b: 0,
    a: "The mirror has turned into a gate. Behind it a stair leads down into red light.",
    t: "<p>Behind her the glass begins to run like water. When it has run away, there are stairs, and at the bottom of them something red is breathing.</p>" + say("Martyr", "You may go in, because you carry nothing in there that he could hold you by. Come out before the candles are down.", "mar"),
    fx: [[300, "wind"], [1600, "dread"]],
  },
  {
    s: "gate7",
    b: 1,
    a: "Valerie hangs the glowing horseshoe around the neck of her horse.",
    t: "<p>The horse sets one hoof on the first step and trembles. She has been dead once, and she knows this road.</p><p>Valerie takes the warm horseshoe from her neck and hangs it on the bridle.</p>" + say("Valerie", "As long as it is warm, you will know that I am alive. Wait for me. Just a little."),
    fx: [[700, "chime"], [2400, "neigh"]],
  },
  {
    s: "descent",
    a: "Valerie walks alone down a long stair into red light.",
    t: "<p>She does not look back. She counts the steps, and at a hundred she stops counting.</p><p>Behind her, very small and far above, somebody is stamping on marble. In front of her it grows <b>warm</b>.</p><p class='fin'>End of Chapter Seven</p>",
    fx: [[500, "steps"], [2300, "steps"], [4100, "dread"]],
    end: true,
  },
];
const CH8 = [
  {
    s: "drowned",
    a: "The underworld: the castle of Hadevlnyia hangs upside down from a roof of rock, above black water.",
    t: "<h3>Chapter Eight · The Throne Below</h3><p>The underworld is not a strange place. That is the worst of it.</p><p>It is Hadevlnyia, every tower, every cottage, hanging upside down above black water. In the windows sit all those the war has taken, and they turn their heads as she goes by.</p>",
    fx: [[300, "dread"], [2800, "wind"]],
  },
  {
    s: "throne8",
    b: 0,
    a: "The king kneels in chains before a black throne and holds a crown of iron on a cushion.",
    t: "<p>In the throne room below the throne room her father is kneeling. There are chains on his shoulders, and on a cushion in his hands lies a crown of black iron.</p>" + say("Valerie", "Father! Father, it is me.") + say("The King", "Forgive me, my lady. Have we met?", "kin"),
    fx: [[300, "clang"], [1700, "dread"]],
  },
  {
    s: "throne8",
    b: 1,
    a: "Reficul stands before his throne with his burnt wings spread.",
    t:
      say("Reficul", "He does not suffer. I am not cruel, whatever they sing about me. I was thrown down here with my wings on fire, and I have waited a very long time to be anything but the heir.", "ref") +
      say("Valerie", "You had him murdered.") +
      say("Reficul", "And you begged me for him. We have both done dreadful things for a crown, princess.", "ref"),
    fx: [[200, "dread"]],
  },
  {
    s: "soul",
    a: "Reficul's hand sets a glowing king down on a chessboard.",
    t: "<p>He reaches into the chest of the king as if into water. What he takes out glows, and it fits between two fingers. He sets it down on the board, <b>on her side</b>.</p>" + say("Reficul", "You begged me for a king. Now play for him. If yours falls, he will kneel for ever, and I shall be crowned tonight.", "ref"),
    fx: [[700, "chime"], [2400, "clang"]],
  },
  {
    s: "allies",
    b: 0,
    a: "Behind Valerie the Assassin, the Horse Smith, the Royal Escort, the Martyr and Cupid step out of the dark.",
    t: "<p>She is alone, he thinks. But she has not come this way alone.</p><p>A shadow leaves the wall. Sparks fly from a hammer. Armour rings on stone, a candle is lit, and somebody shakes the petals from his wings. One by one, all those she has beaten step out of the dark and <b>stand behind her</b>.</p>",
    fx: [[300, "wind"], [1100, "anvil"], [1900, "steps"], [2700, "chime"]],
  },
  {
    s: "allies",
    b: 1,
    a: "The Jester, without a face, bows deeply to Reficul.",
    t: "<p>The last one is the Jester. He walks past Valerie without turning his empty face to her, goes up to the throne, and bows until his bells touch the floor.</p>" + say("Reficul", "You see? He always comes back to me.", "ref"),
    fx: [[600, "jingle"], [2300, "jingle"]],
  },
  {
    s: "allies",
    b: 2,
    a: "The Jester has crossed over and stands beside Valerie.",
    t: "<p>He stays down for a long moment. Then he straightens up, turns on his heel, walks back across the whole hall, and takes his place <b>beside her</b>.</p>" + say("Jester", "I forgot my line, my lord. I believe it was: no.", "jes") + "<p>Valerie does not look at him. But she moves over, by one step.</p>",
    fx: [[900, "steps"], [2400, "jingle"]],
  },
  {
    s: "rule8",
    a: "Reficul above a chessboard. The six deities stand in two rows, one for each side.",
    t: "<h3>The last battle</h3><ul class='goal'><li>You play White. <b>Checkmate Reficul's king.</b></li><li>All six deities fight for you, and <b>all six fight for him</b>. Each power works as in an ordinary game.</li><li>First choose the pawn in which your Jester hides. Everything else you have learned on the road.</li></ul>",
    battle: "Play for your father",
  },
  {
    s: "crownbreak",
    a: "The crown of black iron breaks apart in the air, and the king's chains fall.",
    t: "<h3>Checkmate</h3><p>For a moment nothing happens. Then a fine crack runs through the crown of iron, and it breaks with the sound of a bell.</p>" + say("Reficul", "So close. I could already feel the weight of it.", "ref") + "<p>He looks almost relieved. The chains fall from her father's shoulders, link by link.</p>" + say("The King", "Valerie? You have grown so thin, child.", "kin"),
    fx: [[500, "clang"], [1100, "clang"], [2000, "recharge"]],
    after: true,
  },
  {
    s: "holdgate",
    a: "The underworld collapses. The Jester, who has his own face again, holds the gate open with both arms.",
    t: "<p>A kingdom without a king does not last. The roof comes down, and the water rises. Valerie pulls her father up the stairs, and above them the gate begins to close.</p><p>Somebody is standing in it, his arms spread, his bells ringing with the strain. He has freckles. She has never seen them before.</p>" + say("Jester", "Do not look at me like that, I have only just got it back! Run!", "jes"),
    fx: [[200, "thunder"], [1700, "thunder"], [3300, "jingle"]],
  },
  {
    s: "holdgate",
    b: 1,
    a: "The Jester looks after them, alone in the closing gate, and smiles.",
    t: say("Valerie", "Come with us!") + say("Jester", "Somebody has to hold the door, princess. I am good with gates.", "jes") + "<p>He does not smile for an audience this time. It is a crooked smile, and it is <b>his own</b>.</p><p>Then the gate falls shut.</p>",
    fx: [[2300, "gate"], [3000, "thunder"]],
  },
  {
    s: "waiting",
    a: "On the summit the horse is waiting with the glowing horseshoe on its bridle. Valerie and her father step out into the first light.",
    t: "<p>On the summit it is snowing softly. Of a thousand candles one is left, and it burns to its very last drop.</p><p>The horse has not moved from the spot. On her bridle the horseshoe is glowing so brightly that the snow around her has melted.</p>",
    fx: [[400, "wind"], [1500, "neigh"], [3000, "chime"]],
  },
  {
    s: "morning",
    b: 0,
    a: "Morning in the throne room of Hadevlnyia. Valerie holds her father. A bright red heart glows on her chest.",
    t: "<p>Morning in Hadevlnyia.</p><p>Valerie runs into her father's arms, as she did once before in this hall, in this light. He is warm. He is alive. And this time <b>she feels it</b>, all of it, down to her fingertips.</p>",
    fx: [[500, "bells"], [2600, "chime"]],
  },
  {
    s: "peace",
    a: "The king and the Royal Escort of Placadonis at a table with the treaty between them. Valerie stands beside them, smiling.",
    t: "<p>On Christmas Eve the envoy of Placadonis comes back. With him comes a knight with a red plume, who has asked to carry the ink.</p><p>One stroke of the quill, and so this is Christmas. Outside in the fields somebody is shoeing a black horse and grumbling about the state of her hooves.</p>",
    fx: [[500, "scratch"], [2600, "bells"], [4400, "anvil"]],
  },
  {
    s: "lastbell",
    a: "The empty throne room at night, in moonlight. On the steps of the throne lies a small golden bell.",
    t: "<p>Late that night, when the last guest has gone and the candles are out, the throne room lies empty in the moonlight.</p><p>Then, very softly, <b>a small bell rings</b>.</p>",
    fx: [[3000, "jingle"], [6400, "jingle"]],
    end: true,
    film: true, // js/campaign-film.js ends the story
  },
];
// the bonus story: how Reficul fell. It opens once chapter eight is finished
const CH9 = [
  {
    s: "starlight",
    a: "Night above the clouds. Reficul, an angel with white wings and a golden halo, flies across the sky and lights the stars.",
    t: "<h3>Reficul's Side · The Broken Halo</h3><p>Long before anyone wrote down his name in fear, he was the brightest of the angels.</p><p>Every evening he flew across the whole sky and lit the stars, one after another, by hand. And every evening the gods were <b>asleep</b>.</p>",
    fx: [[600, "chime"], [2200, "chime"], [3900, "chime"]],
  },
  {
    s: "prayer",
    a: "A child kneels on a dark field between burnt cottages and prays to a single bright star.",
    t: "<p>One winter a war came, and after the war a fever. In a burnt village a child knelt down and prayed to the brightest star, because it looked as if somebody lived there.</p><p>She prayed for three nights. The gods did not wake up. But the star was Reficul's, and <b>he heard her</b>.</p>",
    fx: [[400, "wind"], [2600, "chime"]],
  },
  {
    s: "keeper",
    b: 0,
    a: "Reficul and the Martyr stand together in the temple on Olympus, among a thousand candles.",
    t:
      say("Reficul", "You keep the candles of the living. Hers is almost gone. Light it again!", "ref") +
      say("Martyr", "You know my law, old friend. A life is bought with a life, and nobody has offered one for her.", "mar") +
      say("Reficul", "Then change the law.", "ref") +
      say("Martyr", "I only keep it. I am sorry.", "mar"),
    fx: [[400, "chime"]],
  },
  {
    s: "keeper",
    b: 1,
    a: "The temple is darker now. Before the two friends stands a small candle that has gone out.",
    t: "<p>It is a very small candle. It goes out between them without a sound.</p>" + say("Reficul", "You <b>could</b> have. You all could have. You simply did not want to wake them.", "ref") + "<p>They have been friends since the first night of the world. That evening Reficul leaves without saying good night, and one star stays dark.</p>",
    fx: [[500, "wind"], [1700, "dread"]],
  },
  {
    s: "vanity",
    b: 0,
    a: "In the hall of heaven stands a tall mirror in a golden frame. Reficul looks at himself in it.",
    t: "<p>In the hall of the gods stands a mirror in a golden frame. Whoever looks into it sees who he is.</p><p>For a thousand years Reficul has walked past it without turning his head. Tonight he stops, and sees someone who would have saved her.</p>",
    fx: [[500, "chime"]],
  },
  {
    s: "vanity",
    b: 1,
    a: "Reficul now wears a golden crown, in the hall and in the mirror. He smiles.",
    t: "<p>One of the sleepers has let his crown fall. Reficul picks it up to put it back.</p><p>He does not put it back.</p>" + say("Reficul", "They have the power, and they sleep. I am awake. Then why am I the one who <b>kneels</b>?", "ref"),
    fx: [[300, "clang"], [2200, "dread"]],
  },
  {
    s: "usurper",
    b: 0,
    a: "Three white thrones above the clouds. Two gods are asleep. Reficul stands with the crown before the highest throne, which is empty.",
    t: "<p>The highest throne of heaven stands empty. No god has ever dared to sit on it, and none of them will say why.</p><p>Reficul climbs the steps. Only until she is avenged, he thinks. Only until the world is fair.</p>",
    fx: [[300, "steps"], [2300, "wind"]],
  },
  {
    s: "usurper",
    b: 1,
    a: "Four angels bow before Reficul.",
    t: "<p>By morning half of heaven has seen him there. He looks as if he had never stood anywhere else.</p>" + say("Reficul", "They sleep, and we serve. Follow me, and nobody will ever have to kneel again.", "ref") + "<p>And the angels <b>bow</b>. He likes it. By evening he has stopped thinking about the child.</p>",
    fx: [[400, "bells"], [2600, "chime"]],
  },
  {
    s: "warning",
    a: "The Martyr stands alone between Reficul and the throne, with a candle in his hands.",
    t:
      say("Martyr", "I should have wept with you that night. But come down. You wanted to save one child, and now you want to be worshipped.", "mar") +
      say("Reficul", "You let her die for a law. Step aside.", "ref") +
      say("Martyr", "I cannot. And whoever strikes me down <b>falls with me</b>. That is a law as well.", "mar") +
      say("Reficul", "Angels do not fall.", "ref"),
    fx: [[300, "chime"], [3000, "dread"]],
  },
  {
    s: "rule9",
    a: "The Martyr beside a chessboard. A white queen captures a glowing black bishop, and both of them burn up.",
    t: "<h3>The battle for the highest throne</h3><ul class='goal'><li>This time <b>you are Reficul</b>, and you play White. <b>Checkmate the Martyr's king.</b></li><li>You have taken the powers of <b>all six deities</b>. First choose the pawn in which your Jester hides.</li><li>A bishop of his that has captured something is armed. Whatever takes it <b>falls with it, every single time</b>. Only your king can take it safely.</li></ul>",
    battle: "Reach for the throne",
  },
  {
    s: "victory9",
    b: 0,
    a: "The Martyr spreads his arms before Reficul, who wears the crown and smiles.",
    t: "<h3>Checkmate</h3><p>Heaven holds its breath. There is nobody left between Reficul and the throne.</p>" + say("Reficul", "You see? Nothing happened.", "ref") + say("Martyr", "I am so sorry, my friend.", "mar"),
    fx: [[200, "recharge"]],
    after: true,
  },
  {
    s: "victory9",
    b: 1,
    a: "The halo above Reficul's head breaks apart. The crown is gone, and his smile with it.",
    t: "<p>It is a very small sound, like a glass that is set down too hard.</p><p>Reficul raises his hand to his halo. <b>It has a crack.</b></p>",
    fx: [[500, "clang"], [1600, "clang"], [2400, "dread"]],
  },
  {
    s: "shatter",
    a: "Reficul crashes through the golden mirror. Behind the glass there is only darkness.",
    t: "<p>The floor of heaven no longer carries him. He reaches for the throne, for the steps, for the hand of his friend.</p><p>Behind him stands the mirror. He falls <b>through it</b>, and the Martyr, who has caught him by the sleeve, is dragged along. The glass cuts both his hands, and he has to let go.</p>",
    fx: [[600, "clang"], [900, "thunder"], [1500, "clang"]],
  },
  {
    s: "plunge",
    a: "Reficul falls head first into the dark. His wings are burning, and pieces of his halo fall with him.",
    t: "<p>He falls past the stars he has lit himself. One after another they grow small.</p><p>His wings catch fire on the third day. On the ninth they are black. Nobody up there is awake to see it.</p>",
    fx: [[200, "wind"], [1600, "thunder"], [3200, "wind"]],
  },
  {
    s: "arrival",
    b: 0,
    a: "The underworld. Reficul, with burnt wings and a broken halo, stands before an empty black throne on which an iron crown lies.",
    t: "<p>At the bottom of everything there is a throne, too. It is black, and on it lies a crown of iron. No one is there to guard it.</p><p>Reficul laughs for the first time since he fell.</p>" + say("Reficul", "Then I shall be king <b>here</b>.", "ref"),
    fx: [[300, "dread"], [2600, "wind"]],
  },
  {
    s: "arrival",
    b: 1,
    a: "The iron crown turns to smoke before Reficul can touch it.",
    t: "<p>The crown runs through his fingers like smoke. Letters begin to glow on the back of the throne:</p><p class='song'><i>“He alone shall wear me<br />before whom a living king has knelt.”</i></p><p>Nobody down here is living. So he is not a king. He is only the <b>heir</b>.</p>",
    fx: [[500, "wind"], [2300, "dread"]],
  },
  {
    s: "offer",
    b: 0,
    a: "The Martyr has come down into the underworld in a beam of light, with a candle. Reficul stands across from him.",
    t:
      "<p>The Martyr had fallen only as far as the mountain. The mirror fell with him, and since it has tasted his blood it is a door that <b>opens for him alone</b>. So he climbs down to the bottom of the world.</p>" +
      say("Martyr", "Come home. Say that you are sorry, and I will carry you up myself.", "mar") +
      "<p>The way is open. It would only take one word.</p>",
    fx: [[300, "steps"], [2400, "chime"]],
  },
  {
    s: "offer",
    b: 1,
    a: "The candle has gone out. Red light glows around Reficul.",
    t:
      "<p>Reficul looks at the candle for a long time. Then he bends down and <b>blows it out</b>.</p>" +
      say("Reficul", "I begged for mercy once, and you taught me that everything has its price. I have learned it. From tonight on, everyone pays. And I shall set the price.", "ref") +
      "<p>Nobody pushes him this time. He <b>chooses</b> it.</p>",
    fx: [[700, "wind"], [2200, "dread"]],
  },
  {
    s: "vigil",
    b: 0,
    a: "The Martyr stands on Olympus before the mirror, whose glass is black now. A candle burns upside down with a blue flame.",
    t: "<p>On Olympus, where the snow never melts, the Martyr sets up the black mirror and stays beside it, to guard the door that only he can open.</p><p>He lights a candle for his friend all the same. It turns itself over in his hand and burns <b>upside down</b>.</p>",
    fx: [[500, "wind"], [2600, "chime"]],
  },
  {
    s: "bargain",
    b: 0,
    a: "A young Jester with freckles stretches out his hand to Reficul.",
    t: "<p>He learns to wait, and he learns to listen. The living call down to him when nobody else will answer. They want so little, and they never read to the end.</p>" + say("Young Jester", "Make them love me. All of them. I will give you anything!", "jes") + say("Reficul", "Anything is a big word. I shall take something <b>small</b>.", "ref"),
    fx: [[500, "jingle"], [2600, "dread"]],
  },
  {
    s: "bargain",
    b: 1,
    a: "The Jester has no face any more. It floats above Reficul's hand, and masks hang in the air around them.",
    t: "<p>It is a nice face, with freckles. Reficul has no use for it. But he knows now how a pact is made, and that people will sign for <b>love</b> what they would never sign for gold.</p>",
    fx: [[400, "clang"], [1800, "jingle"]],
  },
  {
    s: "vigil",
    b: 1,
    a: "Reficul appears in the black mirror. Almost all the candles before the Martyr have gone out.",
    t: "<p>For every soul that signs, a candle goes out on Olympus. The Martyr knows each of them by name. He could open the door. But his own law binds his hands: if he strikes Reficul, they will only fall together once more.</p>" + say("Martyr", "It has to be somebody else. Somebody who has lost everything to you, and <b>learns to love again</b>. I shall wait for them.", "mar"),
    fx: [[500, "dread"], [2300, "wind"]],
  },
  {
    s: "scheme",
    b: 0,
    a: "Reficul looks into a pool in the rock. It shows the king of Hadevlnyia and Princess Valerie in the throne room.",
    t: "<p>Centuries later he finds in the black water what he has been looking for: a king who would die for his people.</p>" + say("Reficul", "He will never kneel. Not for his life, and not for his crown.", "ref") + "<p>Then he sees who is standing next to him.</p>" + say("Reficul", "But <b>she</b> would sign anything.", "ref"),
    fx: [[400, "wind"], [2800, "dread"]],
  },
  {
    s: "scheme",
    b: 1,
    a: "The Assassin rises beside the pool.",
    t: say("Reficul", "Jester, there is a gate in Hadevlnyia. Leave it open tonight.", "ref") + "<p>Something thin and dark rises from the floor beside him, with a blade in each hand.</p>" + say("Reficul", "And you: before the ink is dry.", "ref") + "<p>Above them, in a kingdom on a knife's edge, <b>a storm begins to gather</b>.</p>",
    fx: [[400, "jingle"], [1900, "slash"], [3400, "thunder"]],
  },
  {
    s: "ruins",
    b: 0,
    a: "After the last battle. Reficul sits among the ruins of the underworld at a table of black stone.",
    t: "<p>You know the rest. The princess came down the stairs, and the crown of iron broke.</p><p>They are ringing the bells up there now. He can hear them through the rock. They think that it is over.</p>" + say("Reficul", "It was a good plan. I would do it again.", "ref"),
    fx: [[600, "bells"], [3400, "dread"]],
  },
  {
    s: "ruins",
    b: 1,
    a: "Chess pieces stand on the stone table before him.",
    t: "<p>He finds the pieces in the rubble, one after another, and wipes the dust off each of them. He sets them up. He has always been good at putting small lights in the right place.</p>" + say("Reficul", "The highest throne is still empty. And I have <b>time</b>.", "ref"),
    fx: [[500, "thud"], [1500, "thud"], [2500, "thud"]],
  },
  {
    s: "ruins",
    b: 2,
    a: "The Jester, with his own face, has sat down at the table.",
    t: "<p>A small bell rings. The Jester climbs over a fallen tower, sits down on a stone and looks at the board.</p>" + say("Jester", "You always take White, my lord.", "jes") + say("Reficul", "Of course. <b>Your move comes after mine.</b>", "ref") + "<p class='fin'>To be continued?</p>",
    fx: [[300, "jingle"], [3200, "thud"]],
    end: true,
  },
];
// every chapter: its name, its place on the map (CAMP_STOPS) is the same as its place in this list
const CHAPTERS = [
  { t: "The Fallen Crown", pages: CH1 },
  { t: "The Borrowed Horse", pages: CH2 },
  { t: "The Burning Border", pages: CH3 },
  { t: "The Price of a Life", pages: CH4 },
  { t: "The Will to Love", pages: CH5 },
  { t: "The Last Mask", pages: CH6 },
  { t: "The Mirror of Olympus", pages: CH7 },
  { t: "The Throne Below", pages: CH8 },
  { t: "The Broken Halo", pages: CH9 },
];
