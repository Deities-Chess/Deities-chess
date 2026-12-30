# The soundtrack's source

`menu.py` ("The Pact"), `boss.py` ("Behind the Board") `songs.py` (five for the menu and games) and `dark.py`
(five dark ones) hold the notes; `lib.py` plays them with sampled
instruments, balances the parts, adds the hall and writes an MP3. The game itself doesn't need this folder.

Needs Python with `mido`, `numpy`, `scipy` and `soundfile`, plus `ffmpeg`, `fluidsynth` and the MIT-licensed
`musescore-general-soundfont` (Debian/Ubuntu packages). Run `python3 menu.py`, `python3 boss.py` or
`python3 songs.py market` (or `road`, `forest`, `candle`, `stone`), or `python3 dark.py under` (or `whisper`,
`jester`, `mirror`, `reficul`) and copy the MP3 to
`assets/audio/`. `python3 check.py menu` lists the loudness of each part and the notes that rub against each other.
