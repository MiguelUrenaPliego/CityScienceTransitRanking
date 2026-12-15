#!/bin/bash
# usage: ./build.sh   -> presentation.html (+ presentation.pdf with ./build.sh pdf)
cd "$(dirname "$0")"
python3 scripts/build_data.py
marp --no-stdin presentation.md --theme themes/themes.css --html --allow-local-files -o presentation.html
[ "$1" = pdf ] && marp --no-stdin presentation.md --theme themes/themes.css --html --allow-local-files --pdf -o presentation.pdf
