"""dB por segundo do som de cada take (para o ganho do som do jogo por trecho). Uso: python -P ouvir.py -> qc/ouvir.json.
shortcut: 'fala' sempre vazia (os takes não têm microfone, só o som do jogo); se um take tiver voz, marcar o trecho com 'm'."""
import glob, json, os, subprocess
import numpy as np
from concurrent.futures import ThreadPoolExecutor
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def um(f):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-map", "0:a:0", "-ac", "1", "-ar", "8000", "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(pcm, np.float32); n = len(x) // 8000
    db = (20 * np.log10(np.sqrt((x[:n * 8000].reshape(n, 8000) ** 2).mean(1)) + 1e-9)).round(1).tolist() if n else []
    return os.path.basename(f)[5:19], {"db": db, "fala": []}
with ThreadPoolExecutor(8) as ex:
    out = dict(ex.map(um, sorted(glob.glob(r"C:\Users\jhonata\Videos\2026-12-*.mkv"))))
json.dump(out, open(os.path.join(BASE, "qc", "ouvir.json"), "w"))
print(len(out), {k: round(float(np.mean(v["db"])), 1) for k, v in list(out.items())[:5]})
