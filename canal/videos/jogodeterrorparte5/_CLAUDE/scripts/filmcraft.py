"""Monta o devlog 5 no FilmCraft: cada plano é um clipe editável.
python -P filmcraft.py ganhos   -> mede o som de cada plano e grava transcricao/ganhos.json
python -P filmcraft.py projeto  -> cria devlog5_v03.fcproj (sem abrir o programa)
Trilhas: V1 Takes, V2 Ilustrações, A1 Voz, A2 Som do jogo, A3 Efeitos, A4 Trilha.
"""
import json
import math
import os
import subprocess
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.dirname(AQUI)
sys.path.insert(0, AQUI)
import numpy as np  # noqa: E402
import montar  # noqa: E402
import plano  # noqa: E402

FC = r"C:\Program Files\FilmCraft\filmcraft-cli.exe"
FF = montar.FF
FPS, TK = 60, 254016000000
Q = TK // FPS
PROJ = os.path.join(BASE, "devlog5_v03.fcproj")
GANHOS = os.path.join(BASE, "transcricao", "ganhos.json")
ALVO = {"": -42.0, "f": -30.0, "F": -23.0, "L": -17.0}          # RMS do som do jogo; a voz fica perto de -17


def chave(t, a, b):
    return f"{t['take']}@{t['seg']:.2f}+{(b - a) / FPS:.2f}"


def rms(arq, s, d):
    r = subprocess.run([FF, "-v", "error", "-ss", f"{s:.3f}", "-t", f"{d:.3f}", "-i", arq, "-vn", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True)
    x = np.frombuffer(r.stdout, "<i2").astype("f8") / 32768
    if len(x) < 800:
        return None
    q = x[:len(x) // 1600 * 1600].reshape(-1, 1600)
    v = np.sqrt((q ** 2).mean(1)) + 1e-9
    db = 20 * np.log10(v)
    db = db[db > -65]                                            # só o que soa: silêncio digital não puxa a média
    return float(10 * math.log10(np.mean(10 ** (db / 10)))) if len(db) else None


def ganhos(lista):
    from concurrent.futures import ThreadPoolExecutor
    g = json.load(open(GANHOS)) if os.path.exists(GANHOS) else {}
    falta = [(a, b, t) for a, b, t in lista if t["tipo"] == "V" and "m" not in t["marcas"] and chave(t, a, b) not in g]
    with ThreadPoolExecutor(6) as ex:
        for (a, b, t), v in zip(falta, ex.map(lambda q: rms(plano.arquivo(q[2]["take"]), q[2]["seg"], (q[1] - q[0]) / FPS), falta)):
            g[chave(t, a, b)] = v
    json.dump(g, open(GANHOS, "w"), indent=1)
    return g


def ganho(t, a, b, g):
    """dB para o som do jogo chegar no alvo do plano, ou None (mudo)."""
    if "m" in t["marcas"]:
        return None
    v = g.get(chave(t, a, b))
    if v is None or v < -58:
        return None
    alvo = next((ALVO[k] for k in ("L", "F", "f") if k in t["marcas"]), ALVO[""])
    return round(max(-30.0, min(15.0, alvo - v)), 1)


def rodar(linhas, *opc):
    r = subprocess.run([FC, "--compact", *opc, "run", "-"], capture_output=True, text=True, encoding="utf-8", input="\n".join(json.dumps(x) for x in linhas) + "\n")
    res = [json.loads(x) for x in r.stdout.splitlines() if x.strip()]
    ruins = [x for x in res if not x.get("ok")]
    if ruins or len(res) != len(linhas) or r.returncode:
        raise SystemExit(f"FilmCraft: {ruins[:3]} ({len(res)}/{len(linhas)}) {r.stderr[-500:]}")
    return [x["result"] for x in res]


def cli(*a):
    r = subprocess.run([FC, "--compact", *a], capture_output=True, text=True, encoding="utf-8")
    if r.returncode:
        raise SystemExit(f"FilmCraft {a[-3:]}: {r.stdout[-400:]} {r.stderr[-400:]}")
    return r.stdout


def projeto():
    lista, total = plano.montar()
    g = ganhos(lista)
    il = lambda c: os.path.join(BASE, "ilustra", "out", c + ".mp4")
    sons = []                                                      # voz, músicas, ganho e ducking: som_fc.py, no fim
    usa = [plano.arquivo(t["take"]) for _, _, t in lista if t["tipo"] == "V"] + [il(t["cena"]) for _, _, t in lista if t["tipo"] == "I"] + [p for _, p in sons]
    usa = list(dict.fromkeys(usa))
    falta = [p for p in usa if not os.path.exists(p)]
    if falta:
        raise SystemExit(f"falta mídia: {falta[:4]}")
    if os.path.exists(PROJ):
        os.replace(PROJ, PROJ.replace(".fcproj", ".anterior.fcproj"))
    nomes = [("V1", "Takes"), ("V2", "Ilustrações"), ("A1", "Voz"), ("A2", "Som do jogo"), ("A3", "Efeitos"), ("A4", "Trilha")]
    rodar([{"id": "file.newProject", "params": {"name": "devlog5"}}, {"id": "file.import", "params": {"paths": usa}},
           {"id": "file.newSequence", "params": {"name": "devlog5_v03", "width": 1920, "height": 1080, "fps": 60, "sampleRate": 48000, "video": 2, "audio": 4}},
           *[{"id": "timeline.setTrack", "params": {"track": t, "name": n}} for t, n in nomes], {"id": "file.saveAs", "params": {"path": PROJ}}])
    tem = {c["name"]: c["item"] for c in json.loads(cli("--project", PROJ, "inspect", "project"))["root"]["children"] if "item" in c}
    it = lambda p: tem[os.path.basename(p)]
    lugar, dados = [], []
    for k, (a, b, t) in enumerate(lista):
        if t["tipo"] == "X":
            continue
        if t["tipo"] == "I":
            p = {"item": it(il(t["cena"])), "track": "V2", "frame": a, "insert": False, "duration": (b - a) * Q, "audio": False}
            gn = None
        else:
            gn = ganho(t, a, b, g)
            p = {"item": it(plano.arquivo(t["take"])), "track": "V1", "frame": a, "insert": False, "duration": (b - a) * Q, "sourceIn": round(t["seg"] * FPS) * Q, "audio": gn is not None}
            if gn is not None:
                p["audioTrack"] = "A2"
        lugar.append({"id": "timeline.place", "params": p})
        dados.append((k, a, b, t, gn))
    for trilha, p in sons:
        lugar.append({"id": "timeline.place", "params": {"item": it(p), "track": trilha, "frame": 0, "insert": False}})
    ids = [r["clips"] for r in rodar(lugar, "--project", PROJ, "--save")]
    fx = []
    for (k, a, b, t, gn), c in zip(dados, ids):
        if t["tipo"] == "V":
            dur = (b - a) / FPS
            for u, q in ((0.0, a), (dur, b - 1)):
                x, y, w, h = montar.janela(t, u, dur, k % 2 == 0)
                if u == 0.0:
                    fx.append({"id": "effects.setParam", "params": {"clip": c[0], "effect": "motion", "param": "anchor", "value": [round((x + w / 2) * 1920, 2), round((y + h / 2) * 1080, 2)]}})
                pm = {"clip": c[0], "effect": "motion", "param": "scale", "value": round(100 / w, 3)}
                if "n" not in t["marcas"]:
                    pm.update(time=q * Q, keyframe=True)
                elif u:
                    continue
                fx.append({"id": "effects.setParam", "params": pm})
    feito = set()
    for k, (a, b, t) in enumerate(lista):                          # marcadores: um por assunto
        if t["anc"] in feito:
            continue
        feito.add(t["anc"])
        n = ("ILUSTRAÇÃO: " + t["cena"]) if t["tipo"] == "I" else t["anc"].strip("@")
        fx.append({"id": "markers.add", "params": {"target": "program", "time": a * Q, "name": n}})
    rodar(fx, "--project", PROJ, "--save")
    import som_fc
    som_fc.main(PROJ)
    v = json.loads(cli("--project", PROJ, "inspect", "sequence"))
    print({x["name"]: len(x["items"]) for x in v["video"] + v["audio"]}, f"{len(fx)} ajustes -> {PROJ}")


if __name__ == "__main__":
    if sys.argv[1:] == ["ganhos"]:
        lista, _ = plano.montar()
        g = ganhos(lista)
        v = [ganho(t, a, b, g) for a, b, t in lista if t["tipo"] == "V"]
        print(len(v), "planos;", sum(x is None for x in v), "mudos; no teto:", sum(x == 15 for x in v if x is not None))
    else:
        projeto()
