"""Junta as cenas dos lotes. python -P todas.py nome [n | t1,t2,...] -> folha de contato; python -P todas.py nome v -> vídeo."""
import importlib
import math
import os
import sys
import time

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
CENAS = {}
for _m in ("cenas", "lote2", "lote3", "lote4"):
    if not os.path.exists(os.path.join(AQUI, _m + ".py")):
        continue
    _mod = importlib.import_module(_m)
    for _k, _v in vars(_mod).items():
        if callable(_v) and getattr(_v, "__module__", "") == _m and hasattr(_v, "__code__") and _v.__code__.co_varnames[:3] == ("m", "t", "dur"):
            CENAS[_k] = _v
DUR = dict(cartela=2.0, diretor=9.05, linha=30.48, triangulos=19.65, comentario=17.07, ossos=19.17, template=8.6, biblia=15.03, cheiro=4.2, maos_em_volta=5.15, mao_braco=7.02, maos=14.28,
           maos_fecham=5.63, noites=6.97, pegadas=4.4, cego=15.6, arvore=7.23, mapa=22.47, pc=5.67, ciclo=8.97, fenda=15.8, aneis=6.08, comentario_fim=4.85)

if __name__ == "__main__":
    from PIL import Image, ImageDraw
    from cenas import Motor
    m = Motor()
    nome = sys.argv[1]
    d = DUR[nome]
    ini = time.time()
    arg = sys.argv[2] if len(sys.argv) > 2 else "12"
    cena = lambda m, t: CENAS[nome](m, t, d)
    if arg == "v":
        print("quadros/s", round(m.gravar(cena, d, os.path.join(AQUI, nome + ".mp4"), 20), 1))
    else:
        tempos = [float(x) for x in arg.split(",")] if "," in arg else [d * (i + 0.5) / int(arg) for i in range(int(arg))]
        col = 3
        F = Image.new("RGB", (640 * col, 360 * math.ceil(len(tempos) / col)))
        for i, t in enumerate(tempos):
            m.desenhar(cena, t)
            F.paste(m.foto().resize((640, 360), Image.LANCZOS), ((i % col) * 640, (i // col) * 360))
            ImageDraw.Draw(F).text(((i % col) * 640 + 8, (i // col) * 360 + 6), f"{t:.1f}", fill=(255, 220, 90))
        F.save(os.path.join(AQUI, nome + ".png"))
    print(nome, round(time.time() - ini, 1), "s")
