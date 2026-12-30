"""Renderiza no raea só os trechos de ilustração dos blocos (motion), em qualidade master, 1080p60, sem som.

Uso: python -P motion_raea.py [ids...]   -> raea/out/motion/<id>.mp4 e motion.json (id, ini, fim no tempo da voz antiga)
Copia cada bloco_x.tsx para motion_x.tsx trocando só o registerRoot: uma composição por trecho, com o bloco
deslocado (<Sequence from={-a}>). Os arquivos dos blocos não mudam.
"""
import json, os, re, subprocess, sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAEA = os.path.join(BASE, "raea")
EXE = r"C:\Users\jhonata\AppData\Local\Programs\raea\raea\bin\raea.exe"
INI = {"a": 0.0, "b": 176.4833, "c": 437.1333, "d": 701.2333, "e": 898.9667}
cortes = json.load(open(os.path.join(BASE, "cortes_takes.json"), encoding="utf-8"))

segs = []                                  # trechos de motion vizinhos do mesmo bloco viram um só
for c in cortes:
    if c["take"] and not c["motion"]:
        continue
    if segs and segs[-1]["bloco"] == c["bloco"] and abs(segs[-1]["fim"] - c["ini"]) < 0.02:
        segs[-1]["fim"] = c["fim"]
    else:
        segs.append({"bloco": c["bloco"], "ini": c["ini"], "fim": c["fim"]})
for k, s in enumerate(segs):
    s["id"] = f"m{k:02d}-{s['bloco']}"
json.dump(segs, open(os.path.join(RAEA, "out", "motion", "motion.json"), "w", encoding="utf-8"), indent=0)

for b in INI:
    src = open(os.path.join(RAEA, f"bloco_{b}.tsx"), encoding="utf-8").read()
    comp = re.search(r"<Composition id=\"bloco-\w\" component=\{(\w+)\}", src).group(1)
    raiz = src.index("registerRoot(")
    comps = "".join(
        f'<Composition id="{s["id"]}" component={{() => <Sequence from={{-{round((s["ini"] - INI[b]) * 60)}}}><{comp} /></Sequence>}} '
        f'width={{1920}} height={{1080}} fps={{60}} durationInFrames={{{round((s["fim"] - s["ini"]) * 60)}}} />'
        for s in segs if s["bloco"] == b)
    open(os.path.join(RAEA, f"motion_{b}.tsx"), "w", encoding="utf-8").write(
        src[:raiz] + f"registerRoot(() => (<>{comps}</>));\n")

alvo = set(sys.argv[1:])
for s in segs:
    if alvo and s["id"] not in alvo:
        continue
    out = os.path.join(RAEA, "out", "motion", f"{s['id']}.mp4")
    for _ in range(3):                     # a GPU de 8 GB às vezes falta memória: tenta de novo
        r = subprocess.run([EXE, "render", f"motion_{s['bloco']}.tsx", "--composition", s["id"], "-o", out,
                            "--quality", "master"], cwd=RAEA, capture_output=True, text=True)
        if os.path.exists(out) and os.path.getsize(out) > 0:
            break
    print(s["id"], round(s["fim"] - s["ini"], 1), "s", "ok" if os.path.exists(out) else r.stdout[-300:], flush=True)
