"""Devlog 3 v02: monta a sequência aberta no FilmCraft pelo bridge (takes recortados, movimento, som por trecho, ilustrações).

Uso: python -P montar_v02.py plano     -> devlog3_v02.plano.json (só o plano, não toca no app)
     python -P montar_v02.py conferir  -> qc/src_v02_*.jpg: 1 quadro a cada 2 s de cada plano, já recortado, direto da gravação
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
OUVIR = r"C:\Users\jhonata\AppData\Local\Temp\claude\s\878087707555\scratchpad\ouvir.json"  # dB por segundo e fala de cada take
FPS, TK, PLANO = 60, 254016000000, 6.0
DERIVA, DERIVA_MAX, PUNCH = 2.0, 12.0, 1.12        # %/s, teto por plano, fator do punch-in
ALVO = {"baixo": -42.0, "forte": -30.0, "lacuna": -17.0}   # RMS do som do jogo (a voz fica perto de -17)
R = {  # recortes: só a área do jogo (a barra do Windows ocupa os 48 px da esquerda em toda gravação)
    "F": [104, 48, 1760, 990], "E1": [64, 218, 1312, 738], "E2": [66, 200, 1408, 792], "E3": [110, 138, 1600, 900],
    "E4": [150, 150, 1536, 864], "BL": [100, 120, 1440, 810], "DC": [390, 200, 1180, 664], "MS": [513, 243, 942, 705],
    "MP": [200, 110, 1320, 742], "ST": [0, 0, 1920, 1080],
}
mapa = json.load(open(os.path.join(BASE, "transcricao", "voz_v02.mapa.json"), encoding="utf-8"))
LAC = next(x for x in mapa if x.get("pausa") == "MULA")
AD = next(x for x in mapa if x.get("pausa") == "ANTES_DEPOIS")
FIM = 1037.36


def S(take, a, b, rec="F", marcas=""):
    return (take, float(a), float(b), rec, marcas)


def ST(nome, d):
    return ("still:" + nome, 0.0, float(d), "ST", "m")


# (arquivo, segundo, nome, trechos, plano)
A = [
    (1, 0.0, "gancho", [S("12-08 20-48-26", 91, 95.4, "F", "f"), S("12-08 20-19-14", 0.3, 4.5, "F", "f"), S("12-08 20-37-25", 44, 50, "F", "f"),
                        S("12-07 23-38-01", 29.5, 33.5), S("12-08 20-33-47", 9, 14, "F", "f"), S("12-08 19-07-08", 23.5, 27, "F", "f"),
                        S("12-08 20-22-24", 3.2, 6)], 1.75),
    (2, 0.0, "a dinâmica: dia coleta, noite sobrevive", [S("12-08 19-01-36", 12, 24), S("12-08 19-01-36", 40, 52), S("12-07 18-04-01", 44, 58), S("12-07 14-43-47", 42, 54)], None),
    (2, 28.7, "a Mula rodeia e hipnotiza", [S("12-08 20-33-47", 8.5, 15), S("12-08 20-48-26", 12, 19), S("12-08 20-48-26", 35, 42)], None),
    (2, 49.5, "resistir à hipnose", [S("12-07 23-38-01", 18, 26), S("12-08 20-48-26", 45, 50)], None),
    (2, 62.5, "a lore com o primo", [ST("soldado_folha", 6), S("12-07 13-17-46", 30, 37, "DC"), S("12-06 12-20-20", 17, 24), S("12-06 13-14-37", 9, 20),
                                     S("12-06 12-20-20", 38, 46), S("12-06 13-14-37", 27, 34)], None),
    (2, 110.0, "o campo que a entidade domina", [S("12-07 14-43-47", 3, 12), S("12-07 14-43-47", 14, 23)], None),
    (2, 127.0, "lobby e runs", [S("12-08 19-07-08", 0.3, 9)], 9.0),
    (2, 136.6, "soldados presos", [S("12-05 15-00-24", 26, 34), S("12-05 15-18-58", 46, 56), S("12-05 15-41-14", 30, 38, "E1")], None),
    (2, 160.0, "a entidade toma os corpos", [S("12-07 14-43-47", 27, 36), S("12-07 17-56-06", 6, 10.5, "F", "f"), S("12-07 17-56-06", 32, 39, "F", "fp")], 8.0),
    (2, 184.0, "aparência mais monstruosa", [ST("soldado", 6)], None),
    (2, 190.6, "tática dos soldados, X1 de CS", [S("12-05 15-18-58", 7, 13), S("12-05 16-10-58", 105, 112, "E1"), S("12-05 15-41-14", 65, 72, "E1"),
                                                 S("12-05 20-00-28", 6, 12, "E3"), S("12-05 15-18-58", 98, 105), S("12-05 20-07-31", 15, 22, "E4")], 3.5),
    (2, 216.8, "mesmo comportamento, aparência nova", [S("12-07 17-56-06", 11, 18), S("12-07 17-56-06", 20, 28)], None),
    (2, 234.6, "de dia, os corrompidos", [S("12-07 17-58-32", 20, 32)], None),
    (2, 250.5, "de noite, os guardiões", [S("12-08 20-33-47", 19, 26, "F", "f")], None),
    (2, 258.1, "Boiúna e Capelobo", [S("12-05 20-13-01", 80, 87, "E2"), S("12-05 20-13-01", 125, 131, "E2")], None),
    (2, 272.3, "o Mapinguari", [S("12-08 20-37-25", 44, 50, "F", "f")], None),
    (2, 278.2, "mais modelos", [S("12-06 17-26-26", 3, 7.2, "MS"), S("12-06 17-53-18", 2, 6.5, "MS")], 4.0),
    (2, 288.0, "o Saci", [S("12-06 17-42-10", 2, 14, "MS")], None),
    (2, 303.6, "a Cuca do comentário", [S("12-08 19-07-08", 1.5, 9.5), S("12-08 19-50-22", 4.5, 12)], 7.5),
    (2, 326.0, "a Cuca, versão humana", [S("12-08 19-50-22", 12.5, 19), S("12-08 19-07-08", 21, 28)], None),
    (2, 344.3, "o Boto de Michael Jackson", [S("12-06 17-26-05", 2, 9, "MS"), S("12-08 19-50-22", 22, 29), S("12-08 19-50-22", 47, 54)], 6.5),
    (2, 370.3, "o sintetizador de sons", [S("12-08 20-37-25", 8, 17), S("12-08 20-33-47", 27, 34), S("12-08 20-37-25", 56, 70), S("12-08 20-22-24", 9, 16)], None),
    (2, 421.9, "uma quantidade de monstros, e o código", [S("12-08 20-22-24", 0, 6), S("12-08 18-03-26", 13, 19, "E2"), S("12-08 20-22-24", 25, 31), S("12-08 18-03-26", 21, 28, "E2")], None),
    (2, 447.5, "sistemas que não conversam", [S("12-07 17-56-06", 20, 27), S("12-05 15-41-14", 95, 101, "E1")], None),
    (3, 0.0, "máquina de estados", [S("12-07 18-04-01", 90, 101)], None),
    (3, 15.6, "chemistry engine", [S("12-07 18-04-01", 101, 110), S("12-07 17-58-32", 60, 68), S("12-07 23-34-47", 17, 25)], 8.0),
    (3, 44.2, "todo monstro com as mesmas reações", [S("12-08 20-37-25", 62, 70), S("12-08 20-33-47", 30, 36)], None),
    (3, 59.5, "systemic game design", [S("12-05 15-41-14", 40, 50, "E1")], None),
    (3, 74.0, "o sistema, ainda abstrato", [S("12-08 18-03-26", 9.2, 11.8, "E2"), S("12-08 18-03-26", 13, 19, "E2"), S("12-08 18-03-26", 22, 29, "E2")], None),
    (3, 87.2, "todas as entidades no mesmo sistema", [S("12-08 19-07-08", 35, 41)], None),
    (3, 95.2, "runs rápidas de co-op", [S("12-08 19-01-36", 12, 18), S("12-08 19-01-36", 56, 66), S("12-08 19-01-36", 118, 126)], None),
    (3, 120.9, "a zona, estilo Nightreign", [S("12-07 15-11-07", 2, 7, "MP"), S("12-08 19-01-36", 104, 111)], None),
    (3, 134.7, "o chefe", [S("12-08 20-37-25", 44, 51, "F", "f"), S("12-08 20-22-24", 25, 29, "F", "p"), S("12-08 20-37-25", 66, 70)], None),
    (3, 152.9, "o gás", [S("12-08 20-19-14", 0.4, 10), S("12-08 20-19-14", 12.6, 16.1)], 9.6),
    (3, 171.0, "a lanterna", [S("12-06 12-30-46", 1, 8.5), S("12-08 19-01-36", 219, 226), S("12-08 19-01-36", 70, 78), S("12-08 20-48-26", 100, 108), S("12-08 19-01-36", 143, 150)], None),
    (3, 210.0, "a noite escura demais", [S("12-08 20-37-25", 20, 26), S("12-07 14-43-47", 60, 66)], None),
    (3, 223.5, "luz de dia, de tarde e de noite", [ST("ceu_prints", 8)], 8.0),
    (3, 234.0, "a neblina era o céu", [S("12-07 17-58-32", 34, 44), S("12-08 19-01-36", 20, 27), S("12-07 17-58-32", 46, 56)], 8.0),
    (3, 260.2, "dia fraquinho, tarde laranja", [S("12-07 17-58-32", 100, 105), S("12-07 18-04-01", 44, 50)], 5.0),
    (3, 274.7, "eigengrau", [S("12-07 14-43-47", 39, 52)], 7.0),
    (3, 291.5, "a transição e o céu estrelado", [S("12-07 18-04-01", 118, 132)], 6.5),
    (3, 309.0, "a silhueta das árvores", [S("12-07 14-43-47", 62, 80), S("12-07 18-04-01", 141, 150)], 7.0),
    (3, 341.8, "a Mula: ideia do amigo", [ST("mula_folha", 6.5), ST("mula", 7)], 6.5),
    (3, 358.0, "ela podia rodear", [S("12-06 17-05-38", 2, 11, "MS")], 8.0),
    (3, 368.3, "o golpe de hipnose", [S("12-08 20-48-26", 12, 20), S("12-08 20-48-26", 77, 85.2)], 8.0),
    (3, 389.0, "câmera: trava, zoom, shake", [S("12-08 20-13-17", 17, 23.5), S("12-08 20-48-26", 91.5, 95.6)], 6.5),
    (3, 402.0, "os dois círculos e o insta kill", [S("12-07 23-38-01", 28, 34.5), S("12-08 20-48-26", 90.6, 95.6), S("12-08 20-13-17", 43.5, 50, "F", "p")], None),
    (3, 425.4, "os assets do efeito", [ST("faiscas_folha", 5), ST("transe_concept", 10)], 9.5),
    (3, 443.5, "o flash vermelho", [ST("fogo_folha", 4.5), S("12-08 20-13-17", 17.6, 22.6)], 4.6),
    (3, 455.6, "a versão bugada", [S("12-07 19-37-02", 2, 9), S("12-07 19-37-02", 10, 13)], None),
    (3, 467.9, "presa na hipnose", [S("12-07 19-37-02", 12.7, 19), S("12-07 19-37-02", 19, 22.5)], 6.4),
    (3, 481.3, "a luz e a partícula de fogo", [S("12-08 20-33-47", 19.5, 25), S("12-08 20-48-26", 35, 41)], None),
    (3, 497.0, "o fogo transparente", [S("12-07 23-38-01", 47.5, 51), S("12-08 20-33-47", 36, 44.3)], 7.0),
    (3, 514.5, "arrumado", [S("12-08 20-48-26", 87.2, 90.5)], None),
    (3, 520.6, "um monstro chato, menos agressivo", [S("12-08 20-48-26", 43.5, 51)], 7.5),
    (3, 529.8, "29 cenários do Blender", [S("12-06 11-21-13", 5, 14, "BL")], 9.0),
    (3, 543.4, "a textura desenhada em 64 px", [S("12-06 11-21-13", 14, 25, "BL"), S("12-06 12-20-20", 17, 25.5), S("12-07 13-17-46", 55, 65, "DC")], 8.0),
    (3, 574.6, "desenha em 4K, encolhe para 64", [S("12-07 13-17-46", 120, 132, "DC")], None),
    (3, 592.9, "a textura de PS1", [S("12-07 13-17-46", 135, 147, "DC"), S("12-06 12-20-20", 26, 36), S("12-06 13-14-37", 40, 52)], 8.0),
    (3, 624.9, "importar na Unreal, a colisão", [S("12-06 13-14-37", 9, 20), S("12-06 13-14-37", 21, 33), S("12-06 12-20-20", 38, 50)], 7.7),
    (3, 655.0, "o eixo Y e o Z", [S("12-06 13-14-37", 52, 59), S("12-07 13-17-46", 175, 182, "DC"), S("12-06 13-14-37", 59, 66), S("12-07 13-17-46", 220, 226.4, "DC")], 7.0),
    (3, 692.0, "coisas flutuando", [S("12-07 23-29-48", 3.2, 8.4, "E2"), S("12-07 13-17-46", 240, 245, "DC")], None),
    (3, 706.8, "coletáveis", [S("12-08 19-01-36", 128, 134), S("12-08 19-01-36", 156.5, 160.5), S("12-08 19-01-36", 186.3, 190), S("12-08 18-03-26", 0.3, 3, "E2")], None),
    (3, 726.0, "o fuzil torto", [S("12-08 19-01-36", 190, 202)], None),
    (3, 741.5, "a UI", [S("12-08 16-15-09", 2, 14, "E2"), S("12-08 16-15-09", 30, 37, "E2")], 7.0),
    (3, 758.5, "a água", [S("12-03 21-15-53", 2, 10), S("12-07 23-34-47", 5, 14), S("12-03 21-15-53", 10, 12.6), S("12-07 23-34-47", 17, 23)], 8.0),
    (3, 796.2, "o lobby", [S("12-08 18-35-23", 2, 10, "E2"), S("12-08 19-07-08", 9, 19)], 7.5),
    (3, 817.0, "uma região da mata", [S("12-08 19-07-08", 28, 40), S("12-08 19-07-08", 43, 58)], None),
    (3, 841.0, "easter egg e quest secreta", [S("12-08 19-50-22", 35, 46)], 5.0),
    (3, 855.1, "o diálogo", [S("12-08 19-50-22", 9, 20)], 5.0),
    (3, 868.0, "a legenda estilo Dark Souls", [S("12-08 19-50-22", 22, 33.5), S("12-08 19-50-22", 49.5, 54)], 7.5),
    (3, 887.2, "fecho", [S("12-07 14-43-47", 3, 10), S("12-08 20-37-25", 44, 50), S("12-08 19-07-08", 2, 8), S("12-08 20-48-26", 77, 84)], 5.0),
]
ANTES_DEPOIS = [S("12-05 15-00-24", 43, 47, "F", "f"), S("12-08 20-48-26", 36, 40, "F", "f")]
LACUNA = S("12-08 20-48-26", 90.5, 96.5, "F", "L")   # o transe inteiro, sem voz, som do jogo alto
# (id, arquivo, segundo na narração, duração usada ou None, o que explica)
ILUSTRA = [
    ("dianoite", 2, 3.0, None, "de dia coleta, de noite sobrevive"), ("entidade", 2, 160.0, None, "o campo da entidade toma os corpos"),
    ("guardioes", 2, 236.0, None, "de dia os corrompidos, de noite os guardiões"), ("sons", 2, 370.3, None, "som feito por código"),
    ("corpo", 2, 447.5, None, "os sistemas não conversavam"), ("quimica", 3, 15.6, None, "chemistry engine: elementos que reagem"),
    ("ouve", 3, 44.2, None, "mesma reação, configurada por monstro"), ("sistemico", 3, 60.5, None, "systemic game design"),
    ("mundo", 3, 87.2, 5.6, "todas as entidades no mesmo sistema"), ("run", 3, 102.0, None, "a run de 30 a 40 minutos e a volta ao lobby"),
    ("zona", 3, 122.5, None, "a zona fecha e leva ao chefe"), ("neblina", 3, 234.0, None, "a neblina fazia o papel do céu"),
    ("eigengrau", 3, 276.0, None, "eigengrau não é preto"), ("transecam", 3, 389.5, None, "a câmera trava, dá zoom, shake e aberração"),
    ("transecirculo", 3, 402.0, None, "manter o seu círculo no dela, senão insta kill"), ("fogo", 3, 497.0, None, "o fogo transparente e a correção"),
    ("textura", 3, 574.6, 11.4, "desenhar em 4K e encolher para 64 px"), ("eixos", 3, 659.0, None, "Y para cima x Z para cima"),
    ("loot", 3, 710.0, None, "ponto de loot com item sorteado"), ("agua", 3, 765.0, None, "a água antes e depois"),
    ("legenda", 3, 874.0, 4.0, "a faixa escura atrás da legenda (apoio curto)"),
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
assert geometria([104, 48, 1760, 990])[2] is None and abs(geometria([104, 48, 1760, 990])[1] - 109.09) < 0.01
assert [round(v, 2) for v in geometria(R["MS"])[2]] == [26.72, 22.5, 24.22, 12.22]
assert deriva(3, 0) == (1.0, 1.06) and deriva(30, 1) == (1.12, 1.0)
_c, _r = cortar(0, 600, [("a", 0.0, 6.0, "F", ""), ("b", 10.0, 14.0, "F", "")], 6.0)
assert [(s, e, t[0], i) for s, e, t, i in _c] == [(0, 360, "a", 0.0), (360, 600, "b", 10.0)] and not _r


def arquivo(k):
    if k.startswith("still:"):
        return os.path.join(BASE, "stills_v02", k[6:] + ".png")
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
    lac0, lac1 = round(LAC["seq"] * FPS), round((LAC["seq"] + LAC["dur"]) * FPS)
    ad0, ad1 = round(AD["seq"] * FPS), round((AD["seq"] + AD["dur"]) * FPS)
    for k, (n, t, nome, trechos, pl) in enumerate(A):
        s0 = round(seq_de(n, t) * FPS) if k else 0
        s1 = round(seq_de(*A[k + 1][:2]) * FPS) if k + 1 < len(A) else round(FIM * FPS)
        marcas.append((s0, nome))
        faixas = [(s0, s1)]
        if s0 <= ad0 < s1:
            faixas = [(s0, ad0)] + ([(ad1, s1)] if s1 > ad1 else [])
        if s0 <= lac0 < s1:
            faixas = [(s0, lac0)] + ([(lac1, s1)] if s1 > lac1 else [])
        for f0, f1 in faixas:
            c, rep = cortar(f0, f1, trechos, pl or PLANO)
            if rep:
                avisos.append(f"repetiu material: {nome}")
            pecas += [(s, e, tr, ent, nome) for s, e, tr, ent in c]
    s = ad0
    marcas.append((ad0, "ANTES x DEPOIS (sem voz)"))
    for tr in ANTES_DEPOIS:
        pecas.append((s, s + round((tr[2] - tr[1]) * FPS), tr, tr[1], "antes x depois"))
        s += round((tr[2] - tr[1]) * FPS)
    marcas.append((lac0, "LACUNA: o transe da Mula, sem voz"))
    pecas.append((lac0, lac1, LACUNA, LACUNA[1], "lacuna da Mula"))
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
        assert not (s < lac1 and ils[-1]["e"] > lac0), f"ilustração {iid} em cima da lacuna"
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
    assert seq["name"] == "Devlog 3 v01", seq["name"]
    assert not any(t["items"] for t in seq["video"] + seq["audio"]), "a sequência precisa estar vazia (edit.clear nos clipes antes)"
    A_ = lambda *p: os.path.join(BASE, "audio", *p)
    sons = [A_("voz_v02.wav"), A_("ambiencia_v02.wav"), A_("trilha_v02.wav")]
    tem = itens()
    falta = sorted({p for p in [x["arquivo"] for x in P["pecas"] + P["ilustra"]] + sons if os.path.basename(p) not in tem})
    if falta:
        rodar([{"id": "file.import", "params": {"paths": falta}}])
        tem = itens()
    it = lambda p: tem[os.path.basename(p)]
    if len(seq["audio"]) < 5:
        rodar([{"id": "sequence.addTracks", "params": {"video": 0, "audio": 5 - len(seq["audio"])}}])
    nomes = [("V1", "Takes"), ("V2", "Ilustrações"), ("A1", "Voz"), ("A2", "Som do jogo"), ("A3", "Som da ilustração"), ("A4", "Ambiência"), ("A5", "Trilha")]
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
        p = {"item": it(x["arquivo"]), "track": "V2", "frame": x["s"], "insert": False, "duration": (x["e"] - x["s"]) * (TK // FPS), "audio": x["id"] == "sons"}
        if p["audio"]:
            p["audioTrack"] = "A3"
        lugar.append({"id": "timeline.place", "params": p})
    for k, p in enumerate(sons):
        lugar.append({"id": "timeline.place", "params": {"item": it(p), "track": ("A1", "A4", "A5")[k], "frame": 0, "insert": False}})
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
    fx.append({"id": "clip.audioGain", "params": {"clips": [ids[len(P["pecas"]) + [i["id"] for i in P["ilustra"]].index("sons")][1]], "mode": "set", "db": -14}})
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
                        "-q:v", "4", os.path.join(BASE, "qc", f"src_v02_{n // 48:02d}.jpg")], check=True)
    print(len(quadros), "quadros")


if __name__ == "__main__":
    P = plano()
    json.dump(P, open(os.path.join(BASE, "devlog3_v02.plano.json"), "w", encoding="utf-8"), indent=0, ensure_ascii=False)
    mudos = sum(1 for x in P["pecas"] if x["ganho"] is None)
    print(f"{len(P['pecas'])} planos ({mudos} sem som do jogo), {len(P['ilustra'])} ilustrações, {len(P['marcas'])} marcadores", P["avisos"])
    if sys.argv[1:] == ["conferir"]:
        conferir(P)
    elif sys.argv[1:] == ["aplicar"]:
        aplicar(P)
