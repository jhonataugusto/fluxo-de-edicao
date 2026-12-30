"""Som do devlog 5 dentro do FilmCraft: voz como saiu do microfone, músicas em clipes separados e ducking por pontos. Só volume: nenhum
efeito nas trilhas (pedido do jonato, 23/12).
python -P som_fc.py vivo              -> aplica no programa aberto (--control 7878) e salva como devlog5_v03.fcproj
python -P som_fc.py <projeto.fcproj>  -> aplica num arquivo, sem abrir o programa
Refaz do zero a voz (A1) e a trilha (A4); no som do jogo (A2) só mexe em ganho e ducking dos clipes que estão lá.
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

FC = r"C:\Program Files\FilmCraft\filmcraft-cli.exe"
FF = r"D:\3dengine\storage\pixal3d\venv\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe"
FPS, TK = 60, 254016000000
Q = TK // FPS
DL, VID = r"C:\Users\jhonata\Downloads", r"C:\Users\jhonata\Documents\canal-jonato\videos"
M = dict(toys=os.path.join(VID, "SefChol - Dangerous Toys.mp3"), aether=os.path.join(VID, "Density & Time - AETHER.mp3"), laniakea=os.path.join(DL, "Laniakea - The Grey Room _ Density & Time.mp3"),
         glimpsing=os.path.join(DL, "Glimpsing Infinity - Asher Fulero.mp3"), horizonte=os.path.join(DL, "Event Horizon - The Grey Room _ Density & Time.mp3"),
         caves=os.path.join(DL, "Exploring The Crystal Caves - Asher Fulero.mp3"), clav=os.path.join(DL, "Sloppy Clav - Godmode.mp3"), pulsar=os.path.join(DL, "Pulsar - The Grey Room _ Density & Time.mp3"))
from ritmo import Mapa  # noqa: E402
MP = Mapa()
VOZ = os.path.join(BASE, "audio", "voz_v03.wav")
CART = MP.novo(23.15)                                                       # o "Iara" da cartela: o drop de Dangerous Toys (50,60 s) cai aqui
D0 = 50.60 - CART
N = lambda t: round(MP.novo(t), 3)                                # os tempos abaixo foram escritos no tempo da voz v01
# começo e fim no vídeo, música, segundo de entrada, dB a mais, fade de entrada, fade de saída, cruza com a próxima
TRILHA = [
    (N(6.6), CART - 0.05, "toys", D0 + N(6.6), -9.0, 2.5, 0.0, False),
    (CART - 0.05, N(35.0), "toys", 50.55, 5.5, 0.0, 0.15, False),
    (N(35.25), N(91.4), "toys", 109.56, 0.0, 0.8, 0.0, True), (N(91.4), N(237.6), "aether", 13.0, 0.0, 0.0, 0.8, False),
    (N(238.7), N(475.0), "laniakea", 0.0, 0.0, 2.5, 0.0, True), (N(475.0), N(556.8), "glimpsing", 3.0, 0.0, 0.0, 0.8, False),
    (N(557.6), N(688.6), "horizonte", 0.0, 0.0, 2.0, 1.0, False),
    (N(689.0), N(747.0), "caves", 0.0, -1.0, 1.2, 0.8, False),
    (N(747.4), N(857.0), "clav", 0.0, -1.0, 0.4, 0.0, True), (N(857.0), N(889.9), "caves", 61.0, -1.0, 0.0, 0.6, False),
    (N(890.8), N(1034.0), "glimpsing", 0.0, 0.0, 2.0, 0.0, True), (N(1034.0), round(MP.dur, 3), "pulsar", 123.0, 0.0, 0.0, 3.0, False),
]
CRUZA = 6.0
# som do jogo: nível sem voz (RMS) e quanto desce quando ele fala
ALVO = {"": -31.0, "f": -20.0, "F": -13.0, "L": -17.0}
DUCK_JOGO, DUCK_TRILHA, TRILHA_LUFS = -16.0, -15.0, -19.0


def lufs(arq, de, ate):
    r = subprocess.run([FF, "-hide_banner", "-ss", f"{de:.2f}", "-t", f"{ate - de:.2f}", "-i", arq, "-vn", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    return float(r[r.rindex("Summary:"):].split("I:")[1].split()[0])


def som_do_plano(arq, s, d):
    """(RMS médio, pico) do áudio do trecho, em dB."""
    r = subprocess.run([FF, "-v", "error", "-ss", f"{s:.3f}", "-t", f"{d:.3f}", "-i", arq, "-vn", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True)
    x = np.frombuffer(r.stdout, "<i2").astype("f8") / 32768
    if len(x) < 1600:
        return None
    db = 20 * np.log10(np.sqrt((x[:len(x) // 1600 * 1600].reshape(-1, 1600) ** 2).mean(1)) + 1e-9)
    db = db[db > -65]
    return (float(10 * math.log10(np.mean(10 ** (db / 10)))), float(20 * np.log10(np.abs(x).max() + 1e-9))) if len(db) else None


class App:
    """Roda comandos no programa aberto (vivo) ou num arquivo."""

    def __init__(self, alvo):
        self.vivo = alvo == "vivo"
        self.opc = ["--bridge", "127.0.0.1:7878"] if self.vivo else ["--project", alvo]

    def roda(self, linhas):
        r = subprocess.run([FC, "--compact", *self.opc, *([] if self.vivo else ["--save"]), "run", "-"], capture_output=True, text=True, encoding="utf-8", input="\n".join(json.dumps(x) for x in linhas) + "\n")
        res = [json.loads(x) for x in r.stdout.splitlines() if x.strip()]
        ruins = [x for x in res if not x.get("ok")]
        if ruins or len(res) != len(linhas):
            raise SystemExit(f"FilmCraft: {json.dumps(ruins[:2])[:700]} ({len(res)}/{len(linhas)}) {r.stderr[-300:]}")
        return [x["result"] for x in res]

    def le(self, *a):
        return json.loads(subprocess.run([FC, "--compact", *self.opc, *a], capture_output=True, text=True, encoding="utf-8").stdout)


def planos_do_jogo(seq):
    """Clipes de A2 com o arquivo e o trecho de origem."""
    import plano
    marcas = {}
    for a, b, t in plano.montar()[0]:
        if t["tipo"] == "V":
            marcas[a] = t
    cam = {os.path.basename(plano.arquivo(t["take"])): plano.arquivo(t["take"]) for t in marcas.values()}
    trilha = next(t for t in seq["audio"] if t["name"] == "Som do jogo")
    for c in trilha["items"]:
        t = marcas.get(c["startFrame"], {"marcas": "f"})
        yield c, cam[c["name"]], c["sourceIn"] / TK, c["duration"] / TK, t["marcas"]


def main(alvo):
    app = App(alvo)
    seq = app.le("inspect", "sequence")
    tr = {t["name"]: t for t in seq["audio"]}
    velhos = [c["clip"] for n in ("Voz", "Trilha") for c in tr[n]["items"]]
    itens = lambda: {c["name"]: c["item"] for c in app.le("inspect", "project")["root"]["children"] if "item" in c}
    tem = itens()
    novos = [p for p in [VOZ] + [M[k] for k in dict.fromkeys(x[2] for x in TRILHA)] if os.path.basename(p) not in tem]
    if novos:
        app.roda([{"id": "file.import", "params": {"paths": novos}}])
        tem = itens()
    if velhos:
        app.roda([{"id": "timeline.select", "params": {"clips": velhos}}, {"id": "edit.clear", "params": {}}])
    L = [{"id": "timeline.place", "params": {"item": tem[os.path.basename(VOZ)], "track": "A1", "frame": 0, "insert": False}}]
    for a, b, k, de, *_ in TRILHA:
        L.append({"id": "timeline.place", "params": {"item": tem[os.path.basename(M[k])], "track": "A4", "frame": round(a * FPS), "insert": False, "sourceIn": round(de * FPS) * Q, "duration": (round(b * FPS) - round(a * FPS)) * Q}})
    ids = [r["clips"][0] for r in app.roda(L)]
    voz, mus = ids[0], ids[1:]
    niv = {}
    for a, b, k, de, *_ in TRILHA:
        niv[(k, de)] = lufs(M[k], de, de + b - a)
    niv[("toys", D0 + 6.6)] = niv[("toys", 50.55)]                  # as duas metades com a mesma referência: o drop é que sobe
    ajuste = []
    for (a, b, k, de, mais, *_), c in zip(TRILHA, mus):
        ajuste.append({"id": "clip.audioGain", "params": {"clips": [c], "mode": "set", "db": round(TRILHA_LUFS + mais - niv[(k, de)], 1)}})
    # som do jogo
    jogo, teto = [], 0
    seq = app.le("inspect", "sequence")
    from concurrent.futures import ThreadPoolExecutor
    P = list(planos_do_jogo(seq))
    with ThreadPoolExecutor(6) as ex:
        S = list(ex.map(lambda p: som_do_plano(p[1], p[2], p[3]), P))
    for (c, _, _, _, mk), s in zip(P, S):
        if s is None or s[0] < -58:
            continue
        al = next((ALVO[k] for k in ("L", "F", "f") if k in mk), ALVO[""])
        g = al - s[0]
        lim = {"L": -5.0, "F": -1.0}.get(next((k for k in "LF" if k in mk), ""), -4.0) - s[1]        # o pico cabe sem limitador
        teto += g > lim
        ajuste.append({"id": "clip.audioGain", "params": {"clips": [c["clip"]], "mode": "set", "db": round(max(-30.0, min(15.0, g, lim)), 1)}})
        jogo.append(c["clip"])
    app.roda(ajuste)
    app.roda([{"id": "essentialSound.setType", "params": {"clips": [voz], "type": "dialogue"}}, {"id": "essentialSound.setType", "params": {"clips": mus, "type": "music"}}, {"id": "essentialSound.setType", "params": {"clips": jogo, "type": "ambience"}},
              {"id": "essentialSound.set", "params": {"clips": mus, "values": {"ducking.enabled": True, "ducking.reduceDb": DUCK_TRILHA, "ducking.fadeS": 0.4}}},
              {"id": "essentialSound.set", "params": {"clips": jogo, "values": {"ducking.enabled": True, "ducking.reduceDb": DUCK_JOGO, "ducking.fadeS": 0.25}}},
              {"id": "essentialSound.generateDucking", "params": {"clips": mus + jogo}}])
    F_ = []                                                        # fades e cruzamentos das músicas
    for (x, y, k, de, mais, fi, fo, cruza), c, prox in zip(TRILHA, mus, mus[1:] + [None]):
        if fi:
            F_.append({"id": "sequence.applyAudioTransition", "params": {"clip": c, "effect": "constant_power", "frames": round(fi * FPS), "edge": "in"}})
        if fo:
            F_.append({"id": "sequence.applyAudioTransition", "params": {"clip": c, "effect": "constant_power", "frames": round(fo * FPS), "edge": "out"}})
        if cruza:
            F_.append({"id": "sequence.applyAudioTransition", "params": {"clip": prox, "effect": "constant_power", "frames": round(CRUZA * FPS), "edge": "in"}})
    app.roda(F_)
    E = []
    for x in app.le("exec", "mixer.inspect")["strips"]:            # nenhum efeito em trilha nenhuma: só volume
        E += [{"id": "mixer.removeInsert", "params": {"strip": x["ref"], "slot": k}} for k in reversed(range(len(x["inserts"])))]
    E.append({"id": "mixer.setStrip", "params": {"strip": "Mix", "volumeDb": -0.9}})      # folga de pico na saída, só volume
    app.roda(E)
    print(f"{len(mus)} músicas, {len(jogo)} clipes do jogo com ducking ({teto} seguros pelo topo)")
    return app, voz, mus, jogo


if __name__ == "__main__":
    app, voz, mus, jogo = main(sys.argv[1])
    if app.vivo:
        app.roda([{"id": "file.saveAs", "params": {"path": os.path.join(BASE, "devlog5_v03.fcproj")}}])
        print("salvo como devlog5_v03.fcproj")
