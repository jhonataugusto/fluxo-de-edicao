"""Grava as ilustrações como clipes em ilustra/out/<cena>.mp4, com a duração exata do plano. python -P gerar.py [cena ...]"""
import os
import subprocess
import sys
import time

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [AQUI, os.path.join(os.path.dirname(AQUI), "scripts"), r"C:\Users\jhonata\Documents\canal-jonato\fluxo-video\motor25d"]
import plano  # noqa: E402

FPS = 60


def quadros():
    return {t["cena"]: (a, b - a, t) for a, b, t in plano.montar()[0] if t["tipo"] == "I"}


if __name__ == "__main__":
    os.makedirs(os.path.join(AQUI, "out"), exist_ok=True)
    q = quadros()
    if len(sys.argv) > 2 and sys.argv[1] == "--so":
        from motor import Motor
        from todas import CENAS
        m = Motor()
        m.maxrate, m.bf = "40M", 0
        comp = plano.Compasso()
        for c in sys.argv[2:]:
            ini, n, t = q[c]
            dur = t["velho"][1]

            def desenha(i):
                s = comp.cena(ini, i, t)
                m.desenhar(lambda m, _: CENAS[c](m, s, dur), s)
            v = m.gravar_quadros(desenha, n, os.path.join(AQUI, "out", c + ".mp4"), 19)
            print(f"{c}: {n} quadros, {v:.0f} por segundo", flush=True)
    else:
        nomes = sorted(sys.argv[1:] or q, key=lambda c: -q[c][1])
        vias = [[] for _ in range(4)]
        for c in nomes:                                            # reparte por duração
            min(vias, key=lambda v: sum(q[x][1] for x in v)).append(c)
        t0 = time.time()
        ps = [subprocess.Popen([sys.executable, "-P", os.path.abspath(__file__), "--so", *v]) for v in vias if v]
        r = [p.wait() for p in ps]
        n = sum(q[c][1] for c in nomes)
        print(f"{n} quadros em {time.time() - t0:.0f} s ({n / (time.time() - t0):.0f} por segundo)", r)
