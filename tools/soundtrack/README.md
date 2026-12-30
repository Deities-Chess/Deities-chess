# The soundtrack's source

`menu.py` ("The Pact") and `boss.py` ("Behind the Board") hold the notes; `lib.py` plays them with sampled
instruments, balances the parts, adds the hall and writes an MP3. The game itself doesn't need this folder.

Needs Python with `mido`, `numpy`, `scipy` and `soundfile`, plus `ffmpeg`, `fluidsynth` and the MIT-licensed
`musescore-general-soundfont` (Debian/Ubuntu packages). Run `python3 menu.py` or `python3 boss.py` and copy the MP3 to
`assets/audio/`. `python3 check.py menu` lists the loudness of each part and the notes that rub against each other.
