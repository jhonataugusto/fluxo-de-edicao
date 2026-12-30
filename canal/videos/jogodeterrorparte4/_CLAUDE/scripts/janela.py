"""Janela do jogo pela barra de título branca: a maior faixa horizontal quase branca (>= 400 px) no quadro do meio do take.

Uso: python -P janela.py TAKE... -> imprime {take: [x, y, w, h]} da área do jogo (abaixo da barra, 16:9 pela largura) e grava qc/janela_<take>.jpg
"""
import glob, json, os, subprocess, sys
import cv2
import numpy as np

V = r"C:\Users\jhonata\Videos"
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def barra(g):
    """(x0, x1, y) da maior faixa clara contínua numa linha; None se não houver."""
    best = None
    for y in range(0, g.shape[0] - 40, 2):
        c = (g[y] > 225).astype(np.int8)
        d = np.diff(np.r_[0, c, 0])
        ini, fim = np.where(d == 1)[0], np.where(d == -1)[0]
        if len(ini):
            k = int(np.argmax(fim - ini))
            if fim[k] - ini[k] >= 400 and (best is None or fim[k] - ini[k] > best[1] - best[0] + 8):
                best = (int(ini[k]), int(fim[k]), y)
    return best


_g = np.zeros((300, 1000), np.uint8); _g[100:130, 200:900] = 255
assert barra(_g)[:2] == (200, 900)

if __name__ == "__main__":
    res = {}
    for k in sys.argv[1:]:
        arq = sorted(glob.glob(os.path.join(V, f"2026-{k}*.mkv")))[0]
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq], capture_output=True, text=True).stdout)
        b = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{dur * 0.4:.2f}", "-i", arq, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True).stdout
        img = np.frombuffer(b, np.uint8).reshape(1080, 1920, 3).copy()
        g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        r = barra(g)
        if not r:
            print(k, "sem barra"); continue
        x0, x1, y = r
        yy = y
        while yy < 1079 and g[yy, (x0 + x1) // 2] > 200:   # desce até o fim da barra
            yy += 1
        x0, x1, yy = x0 + 2, x1 - 2, yy + 2
        w = (x1 - x0) // 2 * 2; h = int(w * 9 / 16) // 2 * 2
        h = min(h, 1080 - yy) // 2 * 2
        res[k] = [x0, yy, w, h]
        cv2.rectangle(img, (x0, yy), (x0 + w, yy + h), (0, 0, 255), 4)
        cv2.imwrite(os.path.join(BASE, "qc", f"janela_{k[:11].replace(' ', '_')}.jpg"), cv2.resize(img, (960, 540)))
        print(k, res[k])
    print(json.dumps(res))
