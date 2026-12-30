# fecho: check, quadro do meio (out/<id>.png) e folha de 6 quadros (out/tmp_<id>/folha.png)
R="/c/Users/jhonata/AppData/Local/Programs/raea/raea/bin/raea.exe"
cd "$(dirname "$0")"
for id in "$@"; do
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 out/$id.mp4)
  echo "== $id ${d}s"; "$R" check out/$id.mp4 2>&1 | grep -E "^(ok|warn|error)|raea check"
  ffmpeg -loglevel error -y -ss $(python -c "print($d/2)") -i out/$id.mp4 -frames:v 1 out/$id.png
  mkdir -p out/tmp_$id; ffmpeg -loglevel error -y -i out/$id.mp4 -vf "fps=6/$d,scale=640:-1,tile=2x3" -frames:v 1 out/tmp_$id/folha.png
done
