"""Acha a janela do jogo em cada take (a área que muda no tempo) para recortar o resto da tela (chat, terminal, caminhos).

Uso: python -P recortes.py -> qc/recortes.json {take: [x, y, w, h]} e qc/recortes_NN.jpg (o retângulo em vermelho para conferir)
A barra do Windows fica nos 48 px da esquerda: o recorte nunca começa antes de 56. Recorte sai 16:9 (cabe dentro da área achada).
"""
import glob, json, os, subprocess
import cv2
import numpy as np

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = r"C:\Users\jhonata\Videos"
S, N = 4, 14                                  # reduz 4x; 14 quadros por take


def quadros(arq, dur):
    out = []
    for k in range(N):
        t = dur * (0.05 + 0.9 * k / (N - 1))
        b = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.2f}", "-i", arq, "-frames:v", "1", "-vf", f"scale={1920 // S}:{1080 // S}",
                            "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
        if len(b) == 1920 * 1080 // S // S:
            out.append(np.frombuffer(b, np.uint8).reshape(1080 // S, 1920 // S).astype(np.float32))
    return np.stack(out)


def caixa(st):
    """Maior região que muda -> [x, y, w, h] em pixels da gravação, 16:9 dentro dela."""
    m = (st > 10).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m)
    if n < 2:
        return [56, 0, 1864, 1048]
    i = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    x, y, w, h = (int(v) * S for v in stats[i, :4])
    x0 = max(x, 56)
    w = x + w - x0
    if w / h > 16 / 9:                        # larga demais: corta dos lados
        nw = int(h * 16 / 9); x0 += (w - nw) // 2; w = nw
    else:
        nh = int(w * 9 / 16); y += (h - nh) // 2; h = nh
    return [x0, y, w // 2 * 2, h // 2 * 2]


assert caixa(np.zeros((270, 480), np.float32)) == [56, 0, 1864, 1048]
_t = np.zeros((270, 480), np.float32); _t[50:200, 100:400] = 50
_c = caixa(_t)
assert 460 <= _c[0] <= 470 and abs(_c[2] / _c[3] - 16 / 9) < 0.02, _c

if __name__ == "__main__":
    res, prev = {}, []
    for arq in sorted(glob.glob(os.path.join(V, "2026-12-*.mkv"))):
        k = os.path.basename(arq)[5:19]
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq], capture_output=True, text=True).stdout)
        q = quadros(arq, dur)
        res[k] = caixa(q.std(0))
        img = cv2.cvtColor(q[N // 2].astype(np.uint8), cv2.COLOR_GRAY2BGR)
        x, y, w, h = (v // S for v in res[k])
        cv2.rectangle(img, (x, y), (x + w, y + h), (0, 0, 255), 2)
        cv2.putText(img, k, (4, 16), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 255), 1)
        prev.append(img)
        print(k, res[k], flush=True)
    json.dump(res, open(os.path.join(BASE, "qc", "recortes.json"), "w"), indent=0)
    for a in range(0, len(prev), 20):
        lote = prev[a:a + 20] + [np.zeros_like(prev[0])] * (-len(prev[a:a + 20]) % 5)
        cv2.imwrite(os.path.join(BASE, "qc", f"recortes_{a // 20:02d}.jpg"), np.vstack([np.hstack(lote[r:r + 5]) for r in range(0, len(lote), 5)]))
