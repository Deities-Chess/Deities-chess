# The campaign map

The map in `assets/img/map/` is a finished picture, drawn by these scripts. Nothing of it is computed in the browser.

1. `world.py` says where everything is: coasts, rivers, roads, the stops of the story, the towns and their names.
2. `land.py` builds the heights and lets rain run over them. `paint.py` colours the land and looks at it obliquely.
3. `things.py` draws what stands on it: kingdoms, towns, woods, ships.
4. `finish.py` turns it into an old sheet of paper, cuts it into tiles, and writes the lettering (`names.svg`) and `js/campaign-map-data.js`.

`sh build.sh 1.5 <work folder> <folder of the website>` draws all of it again in about a minute. A scale of 1 is enough for a quick look.

The road to Olympus passes behind the Escort's Gate (`GATE` and `BORDER` in `world.py`). If the gate moves, its outline has to move too:
`.mapnow` in `css/campaign.css` and `campBehind` in `js/campaign-map.js`.

The lettering is set in IM Fell English by Igino Marini (SIL Open Font License); download the three files named in `finish.py`
(`Fell.ttf`, `FellI.ttf`, `FellSC.ttf`) from Google Fonts into this folder first.
