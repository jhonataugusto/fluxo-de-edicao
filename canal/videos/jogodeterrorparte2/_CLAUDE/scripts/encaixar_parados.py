"""Encaixa as ilustrações dos trechos parados (ilustra/out/pNN.mp4) em V2 da v07, no início de cada trecho da auditoria.

Uso: python -P encaixar_parados.py 10 11 ... (índices) ; importa, coloca e salva.
"""
import json, os, subprocess, sys
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = r"C:\Program Files\FilmCraft\filmcraft-cli.exe"
P = os.path.join(BASE, "devlog2_v07.fcproj")
aud = json.load(open(os.path.join(BASE, "auditoria_v07.json"), encoding="utf-8"))
idx = [int(i) for i in sys.argv[1:]]
arqs = [os.path.join(BASE, "ilustra", "out", f"p{i:02d}.mp4") for i in idx]
assert all(os.path.exists(a) for a in arqs), [a for a in arqs if not os.path.exists(a)]
itens = json.loads(subprocess.run([C, "--project", P, "--save", "--compact", "import", *arqs],
                                  capture_output=True, text=True, check=True).stdout)["items"]
cmds = []
for i, item, a in zip(idx, itens, arqs):
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a],
                               capture_output=True, text=True).stdout)
    t = aud[i]
    ini = t["ini"] + max(0.0, (t["fim"] - t["ini"] - dur) / 2)   # clipe menor que o trecho fica centralizado
    cmds.append({"id": "timeline.place", "params": {"item": item, "track": "V2", "seconds": round(ini, 3),
                                                    "insert": False, "audio": False}})
jl = os.path.join(BASE, "qc", "place_p.jsonl")
open(jl, "w").write("\n".join(json.dumps(c) for c in cmds))
r = subprocess.run([C, "--project", P, "--save", "--compact", "--keep-going", "run", jl], capture_output=True, text=True)
print(r.stdout[-600:], r.stderr[-300:])
