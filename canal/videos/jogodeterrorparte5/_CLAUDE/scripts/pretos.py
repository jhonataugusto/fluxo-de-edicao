"""Procura quadros pretos (ou quase) quadro a quadro. python -P pretos.py takes -> em cada plano de gameplay, direto da gravação;
python -P pretos.py ilustra -> nos clipes das ilustrações; python -P pretos.py arquivo.mp4 -> num vídeo pronto."""
import os
import subprocess
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import numpy as np  # noqa: E402
import montar  # noqa: E402
import plano  # noqa: E402

FF, FPS = montar.FF, 60


def abre(arq, s, d, rec=None):
    vf = "fps=60,scale=1920:1080" + (f",crop={int(rec[2])}:{int(rec[3])}:{int(rec[0])}:{int(rec[1])}" if rec else "") + ",scale=32:18:flags=area,format=gray"
    return subprocess.Popen([FF, "-v", "error", "-hwaccel", "cuda", "-ss", f"{s:.3f}", "-i", arq, *(["-t", f"{d:.3f}"] if d else []), "-an", "-vf", vf, "-f", "rawvideo", "-"], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)


def luz(p):
    q = np.frombuffer(p.communicate()[0], "u1")
    q = q[:len(q) // 576 * 576].reshape(-1, 576).astype("f4") / 255
    return q.mean(1), np.sort(q, 1)[:, -29:].mean(1)              # média e os 5 % mais claros


def corridas(m, topo, lim=0.020, limt=0.06):
    """[(primeiro, último)] dos quadros em que nem a média nem a parte clara aparecem."""
    e = (m < lim) & (topo < limt)
    out, i = [], 0
    while i < len(e):
        if e[i]:
            j = i
            while j < len(e) and e[j]:
                j += 1
            out.append((i, j - 1))
            i = j
        else:
            i += 1
    return out


if __name__ == "__main__":
    if sys.argv[1] == "takes":
        fila, n = [], 0
        L = [(a, b, t) for a, b, t in plano.montar()[0] if t["tipo"] == "V"]

        def colhe():
            a, b, t, p = fila.pop(0)
            m, topo = luz(p)
            falta = (b - a) - len(m)
            for i, j in corridas(m, topo):
                print(f"{a / FPS:7.2f}s plano de {(b - a) / FPS:.1f}s, {t['take']} em {t['seg']:.2f}: preto do quadro {i} ao {j} ({(j - i + 1) / FPS:.2f}s)")
            if falta > 1:
                print(f"{a / FPS:7.2f}s {t['take']} em {t['seg']:.2f}: o take acaba {falta} quadros antes")
        for a, b, t in L:
            fila.append((a, b, t, abre(plano.arquivo(t["take"]), t["seg"], (b - a) / FPS, montar.recorte(t))))
            n += b - a
            if len(fila) >= 6:
                colhe()
        while fila:
            colhe()
        print(len(L), "planos,", n, "quadros")
    elif sys.argv[1] == "ilustra":
        d = os.path.join(os.path.dirname(AQUI), "ilustra", "out")
        for a, b, t in plano.montar()[0]:
            if t["tipo"] == "I":
                m, topo = luz(abre(os.path.join(d, t["cena"] + ".mp4"), 0, None))
                r = corridas(m, topo)
                print(f"{t['cena']}: {len(m)} quadros (plano {b - a}), mais escuro {m.min():.3f}", "" if not r else f"PRETO {[(i, j) for i, j in r][:8]}")
    else:
        m, topo = luz(abre(sys.argv[1], 0, None))
        for i, j in corridas(m, topo):
            print(f"{i / FPS:8.2f}s a {(j + 1) / FPS:8.2f}s ({j - i + 1} quadros)")
        print(len(m), "quadros")
