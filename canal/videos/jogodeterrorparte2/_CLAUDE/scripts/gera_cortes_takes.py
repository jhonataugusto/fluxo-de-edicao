# Gera ../cortes_takes.json a partir dos dados de prep_*.py e dos tsx (transcritos aqui). Só lê; escreve só o json.
import json, os, glob, subprocess
from pathlib import Path
V = Path(r"C:\Users\jhonata\Videos")
RAEA = Path(__file__).resolve().parent.parent / "raea"
OUT = Path(__file__).resolve().parent.parent / "cortes_takes.json"
FPS = 60
START = {"a": 0.0, "b": 176.4833, "c": 437.1333, "d": 701.2333, "e": 898.9667}
FULL = [0, 0, 1920, 1080]
fr = lambda s: round(s * FPS)
amb = []   # takes com mais de um arquivo casando


def pick(matches, key):
    if len(matches) > 1:
        amb.append((key, [Path(m).name for m in matches]))
    return str(matches[0])


rows = []


def add(b, f0, f1, take, ss, crop, nome, motion, obs=""):
    rows.append(dict(bloco=b, f0=f0, f1=f1, take=take, ss=ss, crop=crop, nome=nome, motion=motion, obs=obs))


def split(b, clips, overlays, labels=()):
    """clips: (f0,f1,take,ss,crop,nome,motion0). overlays: (f0,f1,kind,nome,take,ss,crop), kind opaque|over."""
    for f0, f1, take, ss, crop, nome, m0 in clips:
        cuts = {f0, f1}
        for o in overlays:
            for x in (o[0], o[1]):
                if f0 < x < f1:
                    cuts.add(x)
        pts = sorted(cuts)
        for a, c in zip(pts, pts[1:]):
            ov = next((o for o in overlays if o[0] <= a and c <= o[1]), None)
            if ov and ov[2] == "opaque":
                continue
            m = m0 or (ov is not None)
            obs = "; ".join(f"rotulo '{l[2]}'" for l in labels if l[0] < c and a < l[1])
            if ov:
                obs = (obs + "; " if obs else "") + f"com {ov[3]} por cima"
            add(b, a, c, take, round(ss + (a - f0) / FPS, 4), crop, nome, m, obs)
    for o in overlays:
        if o[2] == "opaque":
            add(b, o[0], o[1], o[4], o[5], o[6], o[3], True, "tela cobre o take" if o[4] else "")


# ---------------- A ----------------
TA = {"mar": "2026-12-01 21-31-10*", "noite": "2026-12-01 21-36-02*", "arvore": "2026-11-29 23-15-58*", "lapis": "2026-11-28 09-11-35*",
      "cape": "2026-11-24 06-40-06*", "moon": "2026-11-24 06-41-23*", "sombra": "2026-11-24 16-46-04*", "psx": "2026-11-24 16-53-58*"}
CA, ZOOM = [52, 15, 1868, 1050], [660, 340, 640, 360]
CORT = {
    "h1": ("mar", 51.0, CA), "h2": ("noite", 14.5, CA), "h3": ("mar", 61.0, CA), "h4": ("noite", 10.6, CA), "h5": ("mar", 69.0, CA), "h6": ("noite", 16.4, CA),
    "c7": ("arvore", 9.5, CA), "c8": ("arvore", 29.0, CA), "c9": ("arvore", 0.0, CA), "c10": ("mar", 54.0, CA), "c11": ("arvore", 14.0, CA), "c12": ("lapis", 6.5, CA),
    "c13": ("mar", 64.0, CA), "c14": ("noite", 28.0, CA), "c15": ("mar", 0.0, CA), "c16": ("arvore", 36.0, CA), "c17": ("mar", 45.0, CA),
    "c18": ("cape", 0.0, CA), "c19": ("cape", 18.5, CA), "c20": ("cape", 25.5, CA), "c21": ("cape", 11.5, CA), "c22": ("moon", 0.0, ZOOM), "c23": ("cape", 29.4, CA), "c24": ("cape", 20.0, CA),
    "p0": ("mar", 72.0, CA), "lp": ("lapis", 1.4, CA),
    "c25": ("sombra", 42.0, CA), "c26": ("sombra", 46.0, CA), "c27": ("sombra", 0.0, CA), "c28": ("sombra", 5.0, CA), "c29": ("psx", 0.0, CA), "c30": ("psx", 9.0, CA),
    "c31": ("psx", 15.5, CA), "c32": ("sombra", 18.5, CA), "c33": ("psx", 18.0, CA), "c34": ("sombra", 50.8, CA), "c35": ("sombra", 64.3, CA), "c36": ("noite", 6.0, CA),
    "c37": ("sombra", 54.3, CA), "c38": ("sombra", 59.3, CA), "c39": ("sombra", 69.0, CA), "c40": ("noite", 31.2, CA), "c41": ("sombra", 74.2, CA), "c42": ("noite", 18.4, CA),
    "c43": ("noite", 21.0, CA), "c44": ("psx", 26.0, CA)}
CLIPES = [("h1", 0, 1.6), ("h2", 1.6, 3.0), ("h3", 3.0, 5.1), ("h4", 5.1, 7.4), ("h5", 7.4, 10.3), ("h6", 10.3, 12.1), ("p0", 12.1, 16.4), ("c7", 16.4, 21.7), ("c8", 21.7, 26.1),
          ("c9", 26.1, 31.4), ("c10", 31.4, 35.15), ("c11", 37.2, 40.6), ("c12", 40.6, 42.9), ("c13", 42.9, 45.1), ("c14", 45.1, 48.1), ("c15", 48.1, 50.9), ("c16", 50.9, 55.9), ("c17", 55.9, 60.7),
          ("c18", 60.7, 66.1), ("c19", 66.1, 70.1), ("c20", 70.1, 74.4), ("c21", 74.4, 78.3), ("c22", 78.3, 84.0), ("c23", 84.0, 87.7), ("c24", 87.7, 90.1), ("c25", 90.1, 94.1), ("c26", 94.1, 98.9),
          ("c27", 98.9, 103.6), ("c28", 103.6, 107.9), ("c29", 107.9, 112.4), ("c30", 112.4, 116.4), ("c31", 116.4, 119.5), ("c32", 119.5, 124.5), ("c33", 124.5, 130.2), ("c34", 130.2, 133.7),
          ("c35", 133.7, 138.3), ("c36", 138.3, 142.4), ("c37", 142.4, 147.4), ("c38", 147.4, 152.4), ("c39", 152.4, 157.5), ("c40", 157.5, 162.3), ("c41", 162.3, 166.5), ("c42", 166.5, 169.1),
          ("c43", 169.1, 173.6), ("c44", 173.6, 176.4833)]
DURA = 10589


def tkA(k):
    return pick(sorted(glob.glob(str(V / TA[k]))), "a:" + k)


clipsA = []
for n, a, b in CLIPES:
    t, ss, crop = CORT[n]
    clipsA.append((fr(a), DURA if b > 176 else fr(b), tkA(t), ss, crop, n, False))
# o lápis (35,15-37,2): lp 0,2 s; quadro parado 1,1 s (lapis.png = quadro 1,6 s do take); lp de novo
f0 = fr(35.15); cg = f0 + (fr(35.35) - fr(35.15)); sv = f0 + (fr(36.45) - fr(35.15)); fe = fr(37.2)
tl = tkA("lapis")
clipsA += [(f0, cg, tl, 1.4, CA, "lp", False), (sv, fe, tl, round(1.4 + (cg - f0) / FPS, 4), CA, "lp", False)]
add("a", cg, sv, tl, 1.6, CA, "lapis.png (quadro congelado + texto LAPIS)", True, "imagem parada com filtro p&b")
labA = [(fr(82.2), fr(86.2), "MOONWALK"), (fr(111.6), fr(116.4), "ILUMINACAO NATIVA UNREAL"), (fr(119.6), fr(124.5), "NEVOA + SOL"), (fr(132.9), fr(136.3), "A NOITE")]
split("a", clipsA, [(fr(12.1), fr(16.4), "over", "poster BOIUNA (fundo 86% escuro)", None, None, None)], labA)

# ---------------- B ----------------


def tkB(k):
    return pick(sorted(glob.glob(str(V / f"2026-{k}*"))), "b:" + k)


FULLB, VP, D2046, CARD2231, CARD1138, BORDA, FORUM, IN1101, CH1102 = (1872, 1053, 48, 13), (1004, 565, 290, 135), (1264, 711, 50, 80), (1404, 437, 52, 135), (720, 540, 290, 250), (1366, 426, 302, 327), (1226, 850, 684, 150), (790, 180, 540, 900), (800, 340, 540, 80)
CB = [("c01", "11-25 11-32", 0.0, 0.0, 6.10, FULLB), ("c02", "11-25 11-32", 8.0, 6.10, 11.50, FULLB), ("c03", "11-25 11-32", 14.0, 11.50, 16.30, FULLB), ("c04", "11-26 11-25", 0.0, 23.30, 27.40, VP),
      ("c05", "11-25 11-32", 20.0, 27.40, 33.80, FULLB), ("c06", "11-26 11-38", 10.6, 33.80, 36.30, BORDA), ("c07", "11-24 22-31", 11.0, 36.30, 41.40, CARD2231), ("c08", "11-26 11-38", 13.0, 41.40, 47.50, CARD1138),
      ("c09", "11-26 11-52", 30.0, 47.50, 64.50, FORUM), ("c10", "11-25 11-32", 26.0, 64.50, 70.00, FULLB), ("c11", "11-25 17-26", 20.0, 70.00, 75.20, FULLB), ("c12", "11-26 11-25", 3.0, 75.20, 78.20, VP),
      ("c13", "11-25 17-26", 100.0, 95.00, 99.00, FULLB), ("c14", "11-25 11-32", 30.0, 99.00, 103.20, FULLB), ("c15", "11-26 09-30", 0.0, 112.70, 118.90, FULLB), ("c16", "11-25 17-26", 6.0, 118.90, 122.90, FULLB),
      ("c17", "11-26 09-30", 29.0, 122.90, 126.50, FULLB), ("c18", "11-26 09-30", 4.5, 130.50, 136.50, FULLB), ("c19", "11-25 17-26", 50.0, 136.50, 142.50, FULLB), ("c20", "11-26 09-30", 21.0, 142.50, 148.40, FULLB),
      ("c21", "11-25 17-26", 58.0, 148.40, 151.30, FULLB), ("c22", "11-26 09-30", 10.0, 151.30, 152.00, FULLB), ("c23", "11-25 17-26", 72.0, 152.00, 154.00, FULLB), ("c24", "11-25 17-26", 86.0, 154.00, 158.40, FULLB),
      ("c25", "11-25 11-01", 20.0, 158.40, 164.00, IN1101), ("c26", "11-25 11-02", 6.0, 178.30, 184.00, CH1102), ("c27", "11-25 11-02", 16.0, 184.00, 189.40, CH1102), ("c28", "11-25 11-32", 2.0, 197.30, 202.50, FULLB),
      ("c29", "11-25 11-32", 33.0, 202.50, 207.00, FULLB), ("c30", "11-25 20-46", 0.0, 207.00, 212.40, D2046), ("c31", "11-25 11-32", 36.0, 212.40, 217.60, FULLB), ("c32", "11-25 20-46", 5.0, 217.60, 222.60, D2046),
      ("c33", "11-26 09-30", 40.0, 246.30, 254.00, FULLB), ("c34", "11-26 11-07", 10.0, 254.00, 260.65, FULLB)]
CARDS = {"c06", "c07", "c08", "c09", "c25", "c26", "c27"}   # mostrados como cartao 3D flutuando (modo documentario)


def xywh(c):
    return [c[2], c[3], c[0], c[1]]


clipsB = [(fr(a), fr(b), tkB(k), ss, xywh(c), n, n in CARDS) for n, k, ss, a, b, c in CB]
ovB = [(fr(148.4), fr(158.4), "over", "lista UM CODIGO SO PARA (gradiente + 5 palavras)", None, None, None)]
for a, b, nm in [(16.3, 23.3, "print BORDA MARROM"), (78.2, 86.0, "documento fix-007"), (86.0, 95.0, "print BORDA PLACEHOLDER"), (103.2, 112.7, "documento fix-007"), (126.5, 130.5, "poster INTERAGIVEIS"),
                 (164.0, 178.3, "documento grill.md"), (189.4, 197.3, "7 RODADAS DE FIX"), (222.6, 246.3, "esquema ANIMACAO EM DOIS TEMPOS")]:
    if "BORDA" in nm:
        ovB.append((fr(a), fr(b), "opaque", nm + " (borda.png = quadro 11.6 s do take, em perspectiva)", tkB("11-26 11-38"), 11.6, xywh(BORDA)))
    else:
        ovB.append((fr(a), fr(b), "opaque", nm, None, None, None))
split("b", clipsB, ovB)

# ---------------- C ----------------


def tkC(tag):
    return pick(sorted(glob.glob(str(V / f"2026-{tag}*.mkv"))), "c:" + tag)


SEG = [("11-26 18-37", 122, 0.0, 5.9), ("11-26 18-37", 128, 5.9, 11.4), ("11-26 19-10", 18, 11.4, 18.6), ("11-26 19-08", 0, 18.6, 24.0), ("11-26 19-10", 60, 48.6, 55.7), ("11-26 19-08", 30, 55.7, 59.0),
       ("11-26 17-05", 0, 59.0, 66.1), ("11-26 18-37", 232, 66.1, 72.9), ("11-26 18-37", 132, 72.9, 79.8), ("11-26 16-23", 60, 79.8, 85.3), ("11-26 17-11", 150, 85.3, 91.6), ("11-26 17-11", 300, 91.6, 96.7),
       ("11-26 17-05", 12, 112.9, 121.6), ("11-26 17-45", 2, 121.6, 127.9), ("11-26 21-24", 8, 127.9, 133.8), ("11-26 21-24", 44, 133.8, 140.6), ("11-26 21-24", 58, 140.6, 146.0), ("12-01 09-09", 60, 146.0, 153.0),
       ("12-01 09-09", 250, 153.0, 160.0), ("12-01 09-09", 400, 160.0, 166.0), ("12-01 09-18", 2, 166.0, 170.3), ("11-26 19-36", 20, 170.3, 176.4), ("11-26 19-36", 75, 176.4, 183.5), ("11-26 19-41", 0, 183.5, 190.0),
       ("11-26 19-41", 20, 190.0, 196.5), ("11-26 19-41", 32, 196.5, 203.9), ("11-26 19-41", 45, 203.9, 210.0), ("11-26 19-36", 120, 210.0, 215.3), ("11-26 19-43", 0, 215.3, 222.3), ("11-26 19-43", 8, 222.3, 229.8),
       ("11-26 15-40", 10, 229.8, 236.7), ("11-26 15-40", 25, 236.7, 243.0), ("11-26 16-23", 0, 243.0, 249.6), ("11-26 19-43", 14, 249.6, 255.2), ("11-26 16-23", 20, 255.2, 259.9), ("11-26 16-23", 40, 259.9, 264.1)]
DURC = 15846
clipsC = [(fr(a), DURC if b >= DURC / FPS else fr(b), tkC(t), float(s), FULL, f"v{i:02d}", False) for i, (t, s, a, b) in enumerate(SEG)]
labC = [(fr(208.3), fr(215.3), "TETO/CHAO/AGUA"), (fr(228.1), fr(236.7), "RAGDOLL / BONECO DE PANO")]
split("c", clipsC, [], labC)
# M1: print.png (quadro 236 s do take 18-37) flutuando; M2: v00/v01 pequenos ao lado do print; M3: troncos (SVG)
add("c", fr(24.0), fr(36.9), tkC("11-26 18-37"), 236.0, FULL, "print.png (still flutuando em perspectiva)", True, "imagem parada")
l0 = fr(5.9)
add("c", fr(36.9), fr(36.9) + l0, tkC("11-26 18-37"), 122.0, FULL, "v00 pequeno (O QUE A IA FEZ, 820x461, ao lado do print)", True)
add("c", fr(36.9) + l0, fr(48.6), tkC("11-26 18-37"), 128.0, FULL, "v01 pequeno (O QUE A IA FEZ, 820x461, ao lado do print)", True)
add("c", fr(96.7), fr(112.9), None, None, None, "motion troncos (SVG)", True)

# ---------------- D ----------------
DJ, DE = [40, 0, 1880, 1058], [280, 178, 930, 523]   # recortes do tsx (escala 1920/1880 e 1920/930)
DUR_D = 11864
CD = [("c01", "11-30_08-45", 3.0, "jogo", 0, 7.3), ("c02", "11-30_08-45", 10.0, "jogo", 7.3, 13.1), ("c03", "11-30_08-45", 17.0, "jogo", 13.1, 19.2), ("c04", "11-30_08-45", 25.0, "jogo", 19.2, 24.0),
      ("c05", "11-30_08-45", 28.4, "jogo", 24.0, 31.5), ("c06", "11-27_14-08", 28.0, "jogo", 31.5, 38.0), ("c07", "11-27_14-12", 0.0, "jogo", 55.3, 61.2), ("c10", "11-28_09-11", 17.0, "jogo", 73.6, 79.0),
      ("c11", "11-28_09-09", 44.0, "jogo", 79.0, 85.4), ("c12", "11-28_09-09", 28.0, "jogo", 85.4, 91.2), ("c13", "11-28_09-11", 4.0, "jogo", 91.2, 95.5), ("c13b", "11-29_00-16", 20.0, "editor", 95.5, 99.3),
      ("c14", "11-29_00-16", 69.0, "editor", 99.3, 105.4), ("c15", "11-29_23-15", 0.5, "jogo", 120.0, 126.2), ("c16", "11-29_23-15", 24.0, "jogo", 126.2, 133.0), ("c17", "11-29_23-14-39", 30.0, "jogo", 133.0, 138.8),
      ("c18", "11-29_23-15", 2.0, "jogo", 138.8, 140.6), ("c18b", "11-29_23-15", 35.0, "jogo", 140.6, 141.9), ("c18c", "11-29_23-14-39", 59.0, "jogo", 141.9, 145.7), ("c19", "11-29_23-20", 21.0, "jogo", 145.7, 149.0),
      ("c20", "11-29_23-22", 20.0, "jogo", 149.0, 156.0), ("c21", "11-29_23-14-02", 1.0, "editor", 156.0, 161.0), ("c22", "11-28_17-30", 0.5, "editor", 161.0, 166.3), ("c23", "11-28_17-30", 9.0, "editor", 166.3, 171.9),
      ("c24", "11-29_23-14-39", 63.0, "jogo", 171.9, 177.1), ("c25", "11-27_10-33", 25.0, "jogo", 177.1, 184.4), ("c26", "11-27_12-49", 6.0, "jogo", 184.4, 189.3), ("c27", "11-27_10-45", 10.5, "jogo", 189.3, 194.2),
      ("c28", "11-27_12-49", 2.0, "jogo", 194.2, DUR_D / FPS)]
mkv = sorted(glob.glob(str(V / "*.mkv")))


def tkD(t):
    p = RAEA / "media" / "d" / f"t_{t}.mkv"
    return pick([x for x in mkv if os.path.samefile(x, p)], "d:" + t)


clipsD = [(fr(a), DUR_D if b >= DUR_D / FPS else fr(b), tkD(t), s, DJ if m == "jogo" else DE, n, False) for n, t, s, m, a, b in CD]
labD = [(fr(21.8), fr(31.5), "FISICA DA ENGINE"), (fr(55.8), fr(67.9), "CONCEPTS CHATGPT"), (fr(74.5), fr(79.0), "MODELO 3D"), (fr(79.1), fr(85.4), "TRIPO MESHY"), (fr(100.1), fr(105.4), "CAMERA DE CIMA"),
        (fr(140.0), fr(145.7), "PAREDE/ARVORE/RAMPA"), (fr(146.0), fr(149.7), "ANDAR NA AGUA/NADAR"), (fr(154.8), fr(156.0), "NAO ME ENXERGAVA"), (fr(161.7), fr(171.9), "CAPELOBO MESMO BUG"),
        (fr(172.7), fr(177.1), "SAIU E VOLTOU DO RANGE/IGNORADO"), (fr(178.8), fr(184.4), "CAPELOBO MODELO NOVO"), (fr(185.4), fr(189.3), "MESHY TRIPO"), (fr(190.7), fr(194.2), "1 ANGULO/OLHO TORTO"), (fr(194.9), DUR_D, "VARIOS ANGULOS")]
ovD = [(fr(a), fr(b), "opaque", nm, None, None, None) for a, b, nm in [(38.0, 49.9, "motion violao (SVG antes/depois)"), (49.9, 55.3, "poster BOIUNA"), (61.2, 67.9, "concept s_side.png (imagem parada com deriva)"),
                                                                       (67.9, 73.6, "inspiracoes s_front.png + texto"), (105.4, 108.9, "lapis s_lapis.png + regua"), (108.9, 120.0, "motion esquema cobra em S (SVG)")]]
split("d", clipsD, ovD, labD)

# ---------------- E ----------------
FILES = os.listdir(V)


def tkE(k):
    return pick([str(V / x) for x in FILES if k in x], "e:" + k)


A_, B_, F_, U_ = [258, 136, 996, 560], [140, 134, 1236, 696], [60, 0, 1856, 1044], FULL
CHAT, GPT = [330, 40, 1120, 630], [340, 100, 1280, 720]
CL = [(0.0, 7.0, "11-30 15-56", 1.0, A_), (7.0, 13.0, "11-30 15-56", 8.5, A_), (13.0, 19.9, "11-30 15-56", 14.5, A_), (31.6, 41.2, "11-28 19-33", 4.0, F_), (41.2, 51.9, "11-28 19-33", 20.0, F_),
      (59.4, 65.1, "11-30 15-56", 16.5, A_), (65.1, 72.6, "11-29 23-14-02", 0.5, B_), (72.6, 80.1, "11-29 23-14-02", 8.0, B_), (80.1, 85.6, "11-29 23-14-02", 15.0, B_), (85.6, 99.2, "12-01 13-10", 0.5, U_),
      (105.1, 114.5, "11-28 10-04", 3.0, F_), (114.5, 123.9, "12-01 21-18", 14.0, U_), (123.9, 130.9, "12-01 21-18", 23.0, U_), (135.98, 143.5, "11-28 15-27", 3.0, F_), (143.5, 151.0, "11-28 15-27", 20.0, F_),
      (151.0, 158.8, "11-28 15-27", 46.0, F_), (165.2, 173.5, "11-27 18-19", 14.0, CHAT), (173.5, 182.0, "11-27 18-19", 26.0, CHAT), (182.0, 189.0, "11-28 15-27", 60.0, F_), (189.0, 196.0, "11-28 15-27", 76.0, F_),
      (196.0, 203.06, "11-28 15-27", 90.0, F_), (203.06, 214.72, "11-28 15-27", 120.0, F_), (219.74, 225.74, "11-27 18-19", 46.0, CHAT), (225.74, 234.0, "11-28 15-27", 150.0, F_), (234.0, 242.3, "11-28 15-27", 165.0, F_),
      (242.3, 250.84, "11-28 15-27", 185.0, F_), (250.84, 260.36, "12-01 13-10", 0.5, B_), (270.28, 279.56, "12-01 13-10", 14.0, B_), (279.56, 284.3, "12-01 21-17", 3.8, F_), (284.3, 294.52, "11-30 18-37", 0.5, GPT),
      (294.52, 306.14, "12-01 21-17", 28.0, F_), (306.14, 313.22, "12-01 21-26", 9.0, F_), (313.22, 321.38, "12-01 21-26", 134.0, F_), (321.38, 327.4, "12-01 21-26", 148.0, F_), (327.4, 333.12, "12-01 21-26", 160.0, F_),
      (333.12, 338.6, "12-01 21-17", 33.0, F_), (338.6, 347.16, "12-01 21-26", 0.5, F_), (347.16, 358.36, "12-01 21-26", 100.0, F_), (372.26, 380.18, "11-28 09-03", 5.0, F_), (380.18, 390.0, "12-01 21-36", 24.0, F_),
      (390.0, 401.75, "12-01 21-36", 11.5, F_)]
clipsE = [(fr(a), fr(b), tkE(k), s, c, f"c{i:02d}", False) for i, (a, b, k, s, c) in enumerate(CL)]
labE = [(fr(40.42), fr(46.86), "FORA DA MALHA: TE IGNORA"), (fr(77.2), fr(85.6), "TUDO GERADO EM C++"), (fr(109.3), fr(114.5), "MCP -> ENGINE"), (fr(121.3), fr(130.9), "PRINT DA TELA"), (fr(182.3), fr(189.0), "GRILL-ME"),
        (fr(205.8), fr(214.72), "ENDER LILIES/DARK SOULS..."), (fr(230.9), fr(238.0), "SINTETIZADOR DE PASSAROS"), (fr(280.8), fr(284.3), "REF: RESIDENT EVIL"), (fr(334.5), fr(342.0), "LAMPARINA + QUEROSENE"), (fr(398.3), fr(401.75), "OBRIGADO")]
ovE = [(fr(a), fr(b), "opaque", nm, None, None, None) for a, b, nm in [(19.9, 31.6, "planta malha de navegacao (SVG)"), (51.9, 59.4, "planta malha grande (SVG)"), (99.2, 105.1, "poster A IA SO ENTENDE CODIGO"),
                                                                       (130.9, 137.6, "poster UM MILHAO DE TOKENS"), (158.8, 165.2, "poster CLAUDE + PYTHON MUSICA"), (214.72, 219.74, "forma de onda (SVG)"), (358.36, 373.4, "poster PROXIMO DEVLOG")]]
split("e", clipsE, ovE, labE)
# antes/depois das texturas: metade esquerda = e/c04 (take 11-28 19-33, ss 20, crop F), metade direita = e/c26 (take 12-01 13-10, ss 0.5, crop B), 0,94x
add("e", fr(260.36), fr(270.28), tkE("11-28 19-33"), 20.0, F_, "split-screen ANTES (esq.) / DEPOIS (dir.) das texturas", True,
    "metade direita: take=" + tkE("12-01 13-10") + " ss=0.5 crop=" + str(B_) + "; playbackRate 0.94, scale 1.05")

# ---------------- saida ----------------
out = []
for r in rows:
    o = START[r["bloco"]]
    d = {"bloco": r["bloco"], "ini": round(o + r["f0"] / FPS, 4), "fim": round(o + r["f1"] / FPS, 4), "take": r["take"],
         "ss": None if r["take"] is None else round(r["ss"], 4), "crop": r["crop"] if r["take"] else None, "nome": r["nome"], "motion": r["motion"]}
    if r["obs"]:
        d["obs"] = r["obs"]
    out.append(d)
out.sort(key=lambda x: x["ini"])
OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")

# ---------------- validacao ----------------
DURB = {"a": DURA, "b": 15639, "c": DURC, "d": DUR_D, "e": 24105}
cache = {}


def dur(p):
    if p not in cache:
        cache[p] = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout.strip())
    return cache[p]


bad = 0
prev = {}
for x in out:
    b = x["bloco"]
    if x["fim"] <= x["ini"]:
        print("DUR<=0", x); bad += 1
    if b in prev and x["ini"] < prev[b] - 1e-3:
        print("SOBREPOE", x["nome"], x["ini"], prev[b]); bad += 1
    prev[b] = max(prev.get(b, 0), x["fim"])
    if x["take"]:
        d = dur(x["take"]); fim_ss = x["ss"] + x["fim"] - x["ini"]
        if x["ss"] < 0 or fim_ss > d + 0.05:
            print("FORA DO TAKE", x["nome"], x["ss"], round(fim_ss, 2), round(d, 2)); bad += 1
for b, o in START.items():
    t = o
    for x in [x for x in out if x["bloco"] == b]:
        if x["ini"] - t > 0.02:
            print("LACUNA", b, round(t, 3), round(x["ini"], 3))
        t = max(t, x["fim"])
    print(b, "termina em", round(t, 4), "esperado", round(o + DURB[b] / FPS, 4))
print("total", len(out), "com take", sum(1 for x in out if x["take"]), "motion", sum(1 for x in out if x["motion"]), "erros", bad)
print("takes ambiguos:", amb)
for x in out:
    if x["take"] is None and x["fim"] - x["ini"] > 3:
        print("buraco take=null >3s:", x["bloco"], x["ini"], x["fim"], x["nome"])
