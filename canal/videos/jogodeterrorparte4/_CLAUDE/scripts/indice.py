"""Folhas de índice dos takes: cada linha é um take, 6 quadros com o segundo marcado. Uso: python -P indice.py -> qc/idx/idx_NN.jpg"""
import glob, os, subprocess
from concurrent.futures import ThreadPoolExecutor
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = os.path.join(BASE, "qc", "idx", "tmp"); os.makedirs(T, exist_ok=True)
tk = sorted(glob.glob(r"C:\Users\jhonata\Videos\2026-12-*.mkv"))
fila, linhas = [], []
for i, f in enumerate(tk):
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)
    row = []
    for j in range(6):
        t = d * (0.04 + 0.92 * j / 5); o = os.path.join(T, f"{i:03d}_{j}.jpg")
        txt = f"{os.path.basename(f)[5:19]}  {t:.0f}s".replace(":", "\\:")
        fila.append(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", f, "-frames:v", "1", "-vf",
                     f"scale=400:225,drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='{txt}':x=4:y=4:fontsize=16:fontcolor=yellow:box=1:boxcolor=black@0.7", "-q:v", "5", o])
        row.append(o)
    linhas.append(row)
with ThreadPoolExecutor(8) as ex: list(ex.map(lambda c: subprocess.run(c), fila))
for n in range(0, len(linhas), 6):
    ls = sum(linhas[n:n + 6], []); ls += [ls[-1]] * (-len(ls) % 6)
    subprocess.run(["ffmpeg", "-v", "error", "-y", *sum((["-i", q] for q in ls), []), "-filter_complex",
                    "".join(f"[{i}:v]" for i in range(len(ls))) + f"xstack=inputs={len(ls)}:grid=6x{len(ls)//6}", "-q:v", "4",
                    os.path.join(BASE, "qc", "idx", f"idx_{n // 6:02d}.jpg")], check=True)
print(len(tk))
