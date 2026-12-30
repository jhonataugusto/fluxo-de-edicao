# prévia: bash prev.sh <id> <quadros separados por vírgula>  → out/tmp_<id>/sheet.png
R="/c/Users/jhonata/AppData/Local/Programs/raea/raea/bin/raea.exe"
cd "$(dirname "$0")"
"$R" render $1.tsx --composition $1 --at $2 -o out/tmp_$1 2>&1 | grep -i "error\|APPLIED\|throw"
ffmpeg -loglevel error -y -i out/tmp_$1/frame-%05d.png -vf "scale=640:-1,tile=2x3" -frames:v 1 out/tmp_$1/sheet.png
