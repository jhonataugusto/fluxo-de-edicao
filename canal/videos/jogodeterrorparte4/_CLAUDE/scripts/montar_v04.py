"""Devlog 4 v01: monta a sequência aberta no FilmCraft pelo bridge (takes recortados, movimento, som por trecho, ilustrações).

Uso: python -P montar_v02.py plano     -> devlog4_v01.plano.json (só o plano, não toca no app)
     python -P montar_v02.py conferir  -> qc/src_v01_*.jpg: 1 quadro a cada 2 s de cada plano, já recortado, direto da gravação
     python -P montar_v02.py aplicar   -> importa, coloca os clipes e aplica recorte, movimento, ganho e marcadores no app aberto
Cada assunto (arquivo da narração, segundo, nome) lista trechos de take (take, de, até, recorte, marcas). Os trechos se revezam
em planos de PLANO segundos até o próximo assunto. Recorte = retângulo [x, y, w, h] da gravação que pode aparecer: vira
âncora + escala do Motion (e o efeito Crop quando não é 16:9). Movimento = dois keyframes de escala (DERIVA %/s), alternando
aproximar e afastar entre planos vizinhos. Som do jogo = ganho por clipe para o alvo do trecho; trecho com voz de alguém fica mudo.
Marcas: f = momento forte (som mais alto), p = punch-in (corte seco para mais perto), m = mudo.
"""
import glob, json, os, subprocess, sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = r"C:\Users\jhonata\Videos"
FC = r"C:\Program Files\FilmCraft\filmcraft-cli.exe"
PONTE = ["--bridge", "127.0.0.1:7878", "--compact"]
OUVIR = os.path.join(BASE, "qc", "ouvir.json")  # dB por segundo de cada take (scripts/ouvir.py)
FPS, TK, PLANO = 60, 254016000000, 6.0
DERIVA, DERIVA_MAX, PUNCH = 2.0, 12.0, 1.12        # %/s, teto por plano, fator do punch-in
ALVO = {"baixo": -42.0, "forte": -30.0, "lacuna": -17.0}   # RMS do som do jogo (a voz fica perto de -17)
R = {  # recortes [x, y, w, h]: só a área do jogo. Tela cheia: a barra do Windows ocupa a esquerda e o topo tem a borda
    "F": [56, 16, 1864, 1048],
    # takes em janela (12-09/12-10): a janela do jogo, sem o chat e o terminal ao lado (qc/janela_*.jpg)
    "J1621": [192, 163, 1268, 712], "J1624": [218, 189, 1268, 712], "J1640": [270, 241, 1268, 712], "J1657": [296, 267, 1268, 712],
    "J1922": [270, 241, 1268, 712], "J1942": [322, 293, 1268, 712], "J2033": [296, 267, 1268, 712], "J2250": [322, 293, 1268, 712],
    "J2253": [88, 59, 1268, 712], "J2255": [88, 59, 1268, 712], "J1442": [166, 137, 1268, 712],
    "NB": [770, 170, 606, 760],      # só a imagem gerada no Gemini (o nome da conta fica fora)
    "MESHY": [504, 330, 960, 540],   # visualizador do modelo 3D
    "RETA": [494, 120, 1090, 870],
    "SHARE": [200, 10, 1520, 855],   # corta a barra de compartilhamento de tela que aparece embaixo
    "BL": [140, 130, 1400, 788],     # viewport do Blender (o caminho do arquivo no título fica fora)
}
mapa = json.load(open(os.path.join(BASE, "transcricao", "voz_v02.mapa.json"), encoding="utf-8"))
FIM = 1084.94


def S(take, a, b, rec="F", marcas=""):
    # o começo de quase todo take ainda mostra a área de trabalho (chat, navegador): nada antes de 2,5 s
    return (take, max(float(a), 2.5), float(b), rec, marcas)


# (arquivo, segundo, nome, trechos, plano). Nunca usar: 12-10 12-59 e 15-07 (YouTube/WhatsApp), 12-14 19-15 (chat),
# 12-09 21-38 (recorte não fecha 16:9), e os trechos de chat/OBS/menu dentro dos takes (anotados em qc/idx).
A = [
    (1, 0.0, "gancho: Matinta, Boitatá e Saci", [S("12-16 11-34-55", 6, 20, "F", "f"), S("12-16 11-12-34", 40, 52, "F", "f"), S("12-14 19-02-10", 4.5, 11, "F", "f"),
                                                  S("12-16 09-27-55", 57, 66, "F", "f"), S("12-15 22-33-22", 2, 10, "F", "f")], 2.0),
    (1, 21.0, "sem game engine, do zero", [S("12-11 16-30-41", 1, 9), S("12-09 16-21-30", 4, 12, "J1621")], 3.0),
    (1, 28.5, "o drop", [S("12-16 11-12-34", 44, 52, "F", "f"), S("12-16 09-27-55", 66, 72, "F", "f")], 2.5),
    (2, 0.0, "do Roblox à Unreal", [S("12-11 18-32-27", 100, 138), S("12-15 12-35-03", 15, 45)], None),
    (2, 22.3, "o vídeo sem engine", [S("12-15 17-15-12", 3, 60), S("12-15 17-21-43", 1, 30)], None),
    (2, 72.0, "sem biblioteca, só Rust", [S("12-09 16-21-30", 4, 33, "J1621"), S("12-09 19-22-48", 1, 20.5, "J1922")], None),
    (2, 94.8, "Rust e IA", [S("12-09 19-42-23", 2, 62, "J1942"), S("12-09 19-22-48", 1, 20.5, "J1922")], None),
    (2, 124.0, "guiado por IA", [S("12-09 20-33-18", 2, 41, "J2033")], None),
    (2, 163.7, "o rasterizador da CPU", [S("12-09 16-21-30", 4, 33, "J1621")], None),
    (2, 183.5, "das travadinhas à placa de vídeo", [S("12-11 14-16-49", 5, 100), S("12-11 16-30-41", 1, 35)], None),
    (2, 220.4, "a iluminação", [S("12-09 22-55-17", 1, 22.5, "J2255")], None),
    (2, 240.8, "o primeiro chefe importado", [S("12-09 22-50-06", 1, 14.5, "J2250"), S("12-09 22-55-17", 1, 22.5, "J2255")], None),
    (2, 264.3, "o Capelobo era uma caixa", [S("12-10 14-42-10", 1, 50, "J1442"), S("12-09 16-24-13", 5, 180, "J1624")], None),
    (2, 288.3, "o chefe da noite e a névoa", [S("12-09 16-40-12", 5, 200, "J1640"), S("12-09 16-57-08", 2, 92, "J1657")], None),
    (2, 305.2, "escuro demais, e a luz", [S("12-09 22-53-39", 1, 17.5, "J2253"), S("12-09 22-55-17", 1, 22.5, "J2255", "f")], None),
    (3, 0.0, "ataques fáceis de desviar", [S("12-13 11-44-37", 1, 50, "F", "f")], None),
    (3, 35.7, "avanço e agarrão", [S("12-13 12-14-58", 3.5, 80, "F", "f")], None),
    (3, 76.4, "efeitos em área e o gás", [S("12-15 23-11-00", 5, 110, "F", "f")], None),
    (4, 0.0, "a ferramenta de posicionar a mão", [S("12-11 15-44-19", 4, 200)], None),
    (4, 83.4, "ajuste milimétrico", [S("12-11 15-52-55", 3, 117)], None),
    (5, 0.0, "a Matinta Pereira", [S("12-14 15-16-28", 1, 52, "F", "f")], None),
    (5, 48.2, "a skill da pedra", [S("12-14 15-56-38", 0, 7.5, "SHARE", "f"), S("12-14 16-23-15", 1, 45, "F", "f")], None),
    (5, 71.4, "sprites e o plasma roxo", [S("12-14 16-47-46", 3, 116, "F", "f"), S("12-14 19-16-55", 1, 114, "F", "f")], None),
    (5, 99.1, "dinâmica demais", [S("12-16 09-27-55", 40, 132, "F", "f"), S("12-15 23-34-14", 1, 93, "F", "f")], 5.0),
    (5, 122.8, "balancear no playtest", [S("12-16 11-34-55", 1, 22, "F", "f")], None),
    (6, 0.0, "o Saci", [S("12-14 19-02-10", 4.5, 30, "F", "f")], None),
    (6, 21.3, "roubou a lamparina", [S("12-16 11-49-01", 17, 100, "F", "f")], None),
    (6, 44.1, "agarra e leva para longe", [S("12-14 19-02-10", 30, 57, "F", "f")], None),
    (6, 54.9, "peneira e tarrafa", [S("12-15 17-28-36", 18, 30), S("12-15 16-44-39", 13, 24)], None),
    (7, 0.0, "o conceito no Nano Banana", [S("12-14 13-03-44", 5, 6.6, "NB", "m"), S("12-14 21-48-33", 30, 84, "F", "f"), S("12-14 13-09-09", 1, 19, "MESHY", "m")], None),
    (7, 27.2, "o modelo 3D", [S("12-14 13-09-09", 1, 19, "MESHY", "m"), S("12-16 11-12-34", 120, 150, "F", "f")], None),
    (7, 65.8, "a retopologia bugada", [S("12-14 20-06-25", 36, 38.5, "F", "m"), S("12-14 13-09-09", 1, 19, "MESHY", "m")], None),
    (7, 87.6, "a versão reta", [S("12-14 20-15-36", 8, 11.5, "RETA", "m"), S("12-14 21-48-33", 1, 30, "F", "f"), S("12-16 09-53-37", 3, 60, "F", "f")], None),
    (7, 129.4, "no jogo, comendo terra", [S("12-14 21-48-33", 1, 84, "F", "f")], None),
    (7, 160.5, "chefe da noite ou livre", [S("12-16 11-12-34", 8, 76, "F", "f"), S("12-16 11-12-34", 120, 150, "F", "f")], None),
    (7, 200.4, "partículas de água", [S("12-16 09-53-37", 1, 22, "F", "f"), S("12-16 11-11-25", 5, 20, "F", "f")], None),
    (8, 0.0, "a arma flutuando no ombro", [S("12-14 11-31-54", 1, 60, "BL", "m"), S("12-15 16-47-09", 1, 35)], None),
    (9, 0.0, "lugares no terreno", [S("12-15 16-47-47", 1, 27), S("12-15 12-31-04", 30, 180), S("12-15 12-35-03", 1, 75)], None),
    (10, 0.0, "a escopeta", [S("12-15 16-40-27", 1, 24, "F", "f"), S("12-15 17-18-55", 4, 92, "F", "f")], None),
    (11, 0.0, "o mergulho no lobby", [S("12-16 11-35-26", 1, 29), S("12-15 17-31-58", 1, 24), S("12-16 11-35-26", 44, 71)], None),
    (11, 43.5, "os eventos", [S("12-15 16-56-02", 1, 19.5), S("12-15 16-58-10", 1, 17), S("12-15 23-04-20", 1, 57), S("12-15 17-00-55", 1, 17),
                              S("12-15 17-12-46", 1, 35), S("12-15 17-17-41", 20, 40), S("12-15 17-08-54", 1, 25)], 3.0),
    (11, 65.3, "a chuva de sangue", [S("12-15 22-33-22", 1, 25, "F", "f"), S("12-16 11-34-55", 1, 20, "F", "f")], None),
    (11, 93.0, "a névoa de plasma", [S("12-15 23-11-00", 5, 110), S("12-15 23-34-14", 1, 93)], None),
    (11, 130.1, "o bestiário", [S("12-15 22-00-30", 0, 10), S("12-15 12-42-32", 95, 165), S("12-15 16-40-27", 1, 24)], 5.0),
    (11, 169.8, "itens sem quadradão", [S("12-15 16-44-39", 1, 24), S("12-15 17-28-36", 35, 58), S("12-15 16-48-16", 0, 3.5)], None),
    (11, 192.9, "o antes: soldados e itens", [S("12-15 16-47-09", 1, 35, "F", "f")], None),
    (12, 0.0, "resumo da migração", [S("12-15 17-21-43", 1, 30), S("12-15 17-15-12", 3, 60)], None),
    (12, 21.9, "menos token", [S("12-15 17-18-55", 4, 92)], None),
    (12, 44.4, "não recomendo do zero", [S("12-11 18-32-27", 5, 70)], None),
    (12, 73.0, "tudo dentro do jogo é usado", [S("12-15 12-42-32", 1, 165)], None),
    (12, 91.3, "obrigado, celular e Steam", [S("12-16 11-12-34", 8, 76, "F", "f"), S("12-16 09-27-55", 40, 132, "F", "f"), S("12-14 21-48-33", 1, 84, "F", "f"),
                                              S("12-16 11-34-55", 1, 22, "F", "f")], 4.0),
]
# (id, arquivo, segundo na narração, duração usada ou None, o que explica)
ILUSTRA = [
    ("trio", 1, 10.0, None, "Matinta, Boitatá e Saci; duas lutas de chefe; sem engine"), ("motor", 2, 152.7, None, "janela, som, rede e render feitos do zero"),
    ("fps", 2, 199.5, None, "da CPU para a GPU: 30 para 100-250 fps"), ("capelobo", 2, 264.3, None, "o primeiro monstro era uma caixa"),
    ("mapinguari", 3, 49.1, None, "névoa, avanço, agarrão e gás"), ("matinta", 5, 25.3, None, "ilusões, telecinese e assobio"),
    ("saci", 6, 10.4, None, "redemoinho, baforada, roubo e a peneira"), ("boitata", 7, 33.4, None, "a espiral, a retopologia e o fogo"),
    ("eventos", 11, 33.0, None, "a outra dimensão e seus eventos"), ("migracao", 12, 2.3, None, "da Unreal para Rust; Steam e celular"),
]


def seq_de(n, t, m=None):
    """Segundo da gravação n -> segundo da sequência (trecho cortado vai para o próximo que ficou)."""
    for x in (m or mapa):
        if x.get("arquivo") == f"voz_{n}.wav" and t < x["ate"]:
            return x["seq"] + max(0.0, t - x["de"])
    return FIM


def geometria(r):
    """Retângulo [x, y, w, h] -> (âncora, escala %, crop % esquerda/cima/direita/baixo ou None se já é 16:9)."""
    x, y, w, h = r
    s = min(1920 / w, 1080 / h) * 100
    crop = None if abs(w / h - 16 / 9) < 0.01 else [x / 19.2, y / 10.8, (1920 - x - w) / 19.2, (1080 - y - h) / 10.8]
    return [x + w / 2, y + h / 2], s, crop


def deriva(dur, i, punch=False):
    """Fatores de escala (início, fim) do plano i: 2 %/s até 12 %, aproximando nos pares e afastando nos ímpares."""
    d = min(DERIVA * dur, DERIVA_MAX) / 100
    a, b = (1.0, 1.0 + d) if i % 2 == 0 else (1.0 + d, 1.0)
    k = PUNCH if punch else 1.0
    return a * k, b * k


def cortar(s0, s1, trechos, plano):
    """Reveza os trechos em planos de `plano` s entre s0 e s1 (quadros). Devolve [(s, e, trecho, entrada s)] e se repetiu material."""
    out, cur, j, s, repetiu = [], [t[1] for t in trechos], 0, s0, False
    while s < s1:
        vivos = [k for k, t in enumerate(trechos) if t[2] - cur[k] >= 1.5]
        if not vivos:
            cur, repetiu = [t[1] for t in trechos], True
            continue
        k = next(v for v in vivos + vivos if v >= j % len(trechos)) if any(v >= j % len(trechos) for v in vivos) else vivos[0]
        d = min(plano, trechos[k][2] - cur[k])
        e = min(s1, s + round(d * FPS))
        if s1 - e < 2 * FPS and trechos[k][2] - cur[k] >= (s1 - s) / FPS:   # sobra curta entra no mesmo plano
            e = s1
        out.append((s, e, trechos[k], cur[k]))
        cur[k] += (e - s) / FPS
        s, j = e, k + 1
    return out, repetiu


# autotestes: mapa, geometria, deriva e corte
assert seq_de(9, 25, [{"arquivo": "voz_9.wav", "de": 10, "ate": 20, "seq": 5}, {"arquivo": "voz_9.wav", "de": 30, "ate": 40, "seq": 15}]) == 15
assert geometria([104, 48, 1760, 990])[2] is None and abs(geometria([104, 48, 1760, 990])[1] - 109.09) < 0.01 and geometria(R["F"])[2] is None
assert [round(v, 2) for v in geometria([513, 243, 942, 705])[2]] == [26.72, 22.5, 24.22, 12.22]
assert deriva(3, 0) == (1.0, 1.06) and deriva(30, 1) == (1.12, 1.0)
_c, _r = cortar(0, 600, [("a", 0.0, 6.0, "F", ""), ("b", 10.0, 14.0, "F", "")], 6.0)
assert [(s, e, t[0], i) for s, e, t, i in _c] == [(0, 360, "a", 0.0), (360, 600, "b", 10.0)] and not _r


def arquivo(k):
    m = sorted(glob.glob(os.path.join(V, f"2026-{k}*.mkv")))
    if not m:
        raise SystemExit(f"take não achado: {k}")
    return m[0]


def som(k, a, b, marcas, ouvir):
    """Ganho em dB do som do jogo no trecho, ou None para mudo (still, marca m, ou alguém falando no trecho)."""
    o = ouvir.get(k[:14])
    if "m" in marcas or not o or not o["db"] or any(f0 < b and f1 > a for f0, f1, *_ in o["fala"]):
        return None
    db = o["db"][int(a):max(int(a) + 1, int(b))]
    rms = 10 * __import__("math").log10(sum(10 ** (x / 10) for x in db) / len(db))
    if rms < -58:
        return None
    alvo = ALVO["lacuna" if "L" in marcas else "forte" if "f" in marcas else "baixo"]
    return round(max(-30.0, min(15.0, alvo - rms)), 1)


def plano():
    ouvir = json.load(open(OUVIR, encoding="utf-8"))
    pecas, marcas, avisos = [], [], []
    for k, (n, t, nome, trechos, pl) in enumerate(A):
        s0 = round(seq_de(n, t) * FPS) if k else 0
        s1 = round(seq_de(*A[k + 1][:2]) * FPS) if k + 1 < len(A) else round(FIM * FPS)
        marcas.append((s0, nome))
        faixas = [(s0, s1)]
        for f0, f1 in faixas:
            c, rep = cortar(f0, f1, trechos, pl or PLANO)
            if rep:
                avisos.append(f"repetiu material: {nome}")
            pecas += [(s, e, tr, ent, nome) for s, e, tr, ent in c]
    pecas.sort(key=lambda p: p[0])
    out = []
    for i, (s, e, (tk, a, b, rec, mk), ent, nome) in enumerate(pecas):
        assert i == 0 or s == pecas[i - 1][1], f"buraco ou sobreposição em {s / FPS:.2f} s ({nome})"
        dur = (e - s) / FPS
        assert tk.startswith("still:") or ent + dur <= b + 0.02, f"plano passa do trecho: {tk} {ent}+{dur} > {b}"
        anc, esc, crop = geometria(R[rec])
        k0, k1 = deriva(dur, i, "p" in mk)
        out.append({"i": i, "s": s, "e": e, "take": tk, "arquivo": arquivo(tk), "ss": round(ent, 3), "dur": round(dur, 3), "rec": rec,
                    "ancora": anc, "escala": [round(esc * k0, 2), round(esc * k1, 2)], "crop": crop,
                    "ganho": som(tk, ent, ent + dur, mk, ouvir), "marcas": mk, "assunto": nome})
    ils = []
    for iid, n, t, d, oque in ILUSTRA:
        p = os.path.join(BASE, "ilustra", "out", iid + ".mp4")
        s = round(seq_de(n, t) * FPS)
        dd = d or float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)
        ils.append({"id": iid, "s": s, "e": s + round(dd * FPS), "arquivo": p, "oque": oque})
    for a, b in zip(ils, ils[1:]):
        assert a["e"] <= b["s"], f"ilustrações sobrepostas: {a['id']} e {b['id']}"
    return {"pecas": out, "ilustra": ils, "marcas": sorted(marcas), "avisos": avisos}


def cli(*a, entrada=None):
    r = subprocess.run([FC, *PONTE, *a], capture_output=True, text=True, encoding="utf-8", input=entrada)
    if r.returncode:
        raise SystemExit(f"filmcraft-cli {a[:2]}: {r.stdout[-600:]} {r.stderr[-600:]}")
    return r.stdout


def rodar(linhas):
    """Roda comandos pelo bridge e devolve os resultados na ordem; para no primeiro erro."""
    res = [json.loads(x) for x in cli("run", "-", entrada="\n".join(json.dumps(x) for x in linhas) + "\n").splitlines() if x.strip()]
    ruins = [x for x in res if not x.get("ok")]
    if ruins or len(res) != len(linhas):
        raise SystemExit(f"falhou no bridge: {ruins[:3]} ({len(res)}/{len(linhas)})")
    return [x["result"] for x in res]


def itens():
    return {c["name"]: c["item"] for c in json.loads(cli("inspect", "project"))["root"]["children"]}


def aplicar(P):
    seq = json.loads(cli("inspect", "sequence"))
    assert not any(t["items"] for t in seq["video"] + seq["audio"]), "a sequência precisa estar vazia (edit.clear nos clipes antes)"
    A_ = lambda *p: os.path.join(BASE, "audio", *p)
    sons = [A_("voz_v02.wav"), A_("trilha_v02.wav")]
    tem = itens()
    falta = sorted({p for p in [x["arquivo"] for x in P["pecas"] + P["ilustra"]] + sons if os.path.basename(p) not in tem})
    if falta:
        rodar([{"id": "file.import", "params": {"paths": falta}}])
        tem = itens()
    it = lambda p: tem[os.path.basename(p)]
    if len(seq["video"]) < 2 or len(seq["audio"]) < 4:
        rodar([{"id": "sequence.addTracks", "params": {"video": max(0, 2 - len(seq["video"])), "audio": max(0, 4 - len(seq["audio"]))}}])
    nomes = [("V1", "Takes"), ("V2", "Ilustrações"), ("A1", "Voz"), ("A2", "Som do jogo"), ("A3", "Som da ilustração"), ("A4", "Trilha")]
    rodar([{"id": "timeline.setTrack", "params": {"track": t, "name": n}} for t, n in nomes])
    lugar = []
    for x in P["pecas"]:
        p = {"item": it(x["arquivo"]), "track": "V1", "frame": x["s"], "insert": False, "duration": (x["e"] - x["s"]) * (TK // FPS),
             "audio": x["ganho"] is not None}
        if not x["take"].startswith("still:"):
            p["sourceIn"] = round(x["ss"] * FPS) * (TK // FPS)
        if p["audio"]:
            p["audioTrack"] = "A2"
        lugar.append({"id": "timeline.place", "params": p})
    for x in P["ilustra"]:
        p = {"item": it(x["arquivo"]), "track": "V2", "frame": x["s"], "insert": False, "duration": (x["e"] - x["s"]) * (TK // FPS), "audio": False}
        if p["audio"]:
            p["audioTrack"] = "A3"
        lugar.append({"id": "timeline.place", "params": p})
    for k, p in enumerate(sons):
        lugar.append({"id": "timeline.place", "params": {"item": it(p), "track": ("A1", "A4")[k], "frame": 0, "insert": False}})
    ids = [r["clips"] for r in rodar(lugar)]
    fx = []
    for x, c in zip(P["pecas"], ids):
        v = c[0]
        if x["crop"]:
            fx.append({"id": "effects.apply", "params": {"clips": [v], "effect": "crop"}})
            fx += [{"id": "effects.setParam", "params": {"clip": v, "effect": "crop", "param": n, "value": round(val, 3)}}
                   for n, val in zip(("left", "top", "right", "bottom"), x["crop"])]
        fx.append({"id": "effects.setParam", "params": {"clip": v, "effect": "motion", "param": "anchor", "value": x["ancora"]}})
        t0, t1 = x["s"] * (TK // FPS), (x["e"] - 1) * (TK // FPS)
        fx.append({"id": "effects.setParam", "params": {"clip": v, "effect": "motion", "param": "scale", "value": x["escala"][0], "time": t0, "keyframe": True}})
        fx.append({"id": "effects.setParam", "params": {"clip": v, "effect": "motion", "param": "scale", "value": x["escala"][1], "time": t1, "keyframe": True}})
        if x["ganho"] is not None:
            fx.append({"id": "clip.audioGain", "params": {"clips": [c[1]], "mode": "set", "db": x["ganho"]}})
    fx += [{"id": "markers.add", "params": {"target": "program", "time": s * (TK // FPS), "name": n}} for s, n in P["marcas"]]
    fx += [{"id": "markers.add", "params": {"target": "program", "time": i["s"] * (TK // FPS), "name": "ILUSTRAÇÃO: " + i["id"], "comment": i["oque"]}} for i in P["ilustra"]]
    rodar(fx)
    print(f"aplicado: {len(P['pecas'])} planos, {len(P['ilustra'])} ilustrações, {len(fx)} ajustes")


def conferir(P):
    """Folhas com 1 quadro a cada 2 s de cada plano (e o último quadro), recortado como vai ficar, direto da gravação."""
    tmp = os.path.join(BASE, "qc", "tmp_src")
    os.makedirs(tmp, exist_ok=True)
    quadros, fila = [], []
    for x in P["pecas"]:
        if x["take"].startswith("still:"):
            continue
        rx, ry, rw, rh = R[x["rec"]]
        for t in [x["ss"] + 2 * j for j in range(int(x["dur"] // 2) + 1)] + [x["ss"] + x["dur"] - 0.04]:
            f = os.path.join(tmp, f"{len(quadros):04d}.jpg")
            txt = f"{x['i']} {x['take'][:11]} {t:.1f}".replace(":", chr(92) + ":")
            fila.append(["ffmpeg", "-v", "error", "-y", "-hwaccel", "cuda", "-ss", f"{t:.3f}", "-i", x["arquivo"], "-frames:v", "1", "-vf",
                         f"crop={rw}:{rh}:{rx}:{ry},scale=384:216:force_original_aspect_ratio=decrease,pad=384:216:(ow-iw)/2:(oh-ih)/2,"
                         f"drawtext=fontfile='C{chr(92)}:/Windows/Fonts/arialbd.ttf':text='{txt}':x=4:y=4:fontsize=15:fontcolor=yellow:box=1:boxcolor=black@0.7",
                         "-q:v", "4", f])
            quadros.append(f)
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(6) as ex:
        list(ex.map(lambda c: subprocess.run(c, check=True), fila))
    for n in range(0, len(quadros), 48):
        lote = quadros[n:n + 48]
        lote += [lote[-1]] * (-len(lote) % 6)      # o xstack em grade pede a grade cheia
        ins = sum((["-i", q] for q in lote), [])
        subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex",
                        "".join(f"[{i}:v]" for i in range(len(lote))) + f"xstack=inputs={len(lote)}:grid=6x{-(-len(lote) // 6)}:fill=black",
                        "-q:v", "4", os.path.join(BASE, "qc", f"src_v01_{n // 48:02d}.jpg")], check=True)
    print(len(quadros), "quadros")


if __name__ == "__main__":
    P = plano()
    json.dump(P, open(os.path.join(BASE, "devlog4_v01.plano.json"), "w", encoding="utf-8"), indent=0, ensure_ascii=False)
    mudos = sum(1 for x in P["pecas"] if x["ganho"] is None)
    print(f"{len(P['pecas'])} planos ({mudos} sem som do jogo), {len(P['ilustra'])} ilustrações, {len(P['marcas'])} marcadores", P["avisos"])
    if sys.argv[1:] == ["conferir"]:
        conferir(P)
    elif sys.argv[1:] == ["aplicar"]:
        aplicar(P)
