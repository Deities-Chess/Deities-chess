#!/bin/sh
# Draws the campaign map again: sh build.sh <pixels per unit, 1.5 for the real one> <work folder> <folder of the website>
# Needs: pip install numpy scipy numba opencv-python-headless skia-python pillow fonttools
set -e
cd "$(dirname "$0")"
python3 land.py "$2/land.npz"
python3 paint.py "$1" "$2/land.npz" "$2"
python3 things.py "$1" "$2/land.npz" "$2"
python3 finish.py "$1" "$2" "$3"
