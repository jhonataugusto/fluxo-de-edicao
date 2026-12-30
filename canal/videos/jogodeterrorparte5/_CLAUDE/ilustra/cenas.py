"""Ilustrações 2.5D do devlog 5. Cada cena é def nome(m, t, dur): t em segundos a partir do começo dela.
Os tempos dentro das cenas são os das palavras da narração (transcricao/final). python -P cenas.py nome [n] -> folha de contato."""
import glob
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, r"C:\Users\jhonata\Documents\canal-jonato\fluxo-video\motor25d")
from motor import *            # noqa: E402,F403
from motor import ACENTO, ERRO, FUNDO, OSSO, acaso, chaves, cl, mix, rampa, sai, vai  # noqa: E402
from boneco import Boneco      # noqa: E402
from objeto import Objeto      # noqa: E402

AQUI = os.path.dirname(os.path.abspath(__file__))
V5 = os.path.dirname(os.path.dirname(AQUI))
RAW = r"D:\3dengine-work\criaturas\iara\raw.glb"
ESCURO = cor("#141316")
PI = math.pi
_c = {}


# ---------- peças de uso comum ----------
def bon(m, n):
    k = (id(m), "b", n)
    if k not in _c:
        _c[k] = Boneco(m, n)
    return _c[k]


def obj(m, n):
    k = (id(m), "o", n)
    if k not in _c:
        _c[k] = Objeto(m, glb=RAW, sub=5, gira=PI) if n == "raw" else Objeto(m, n.rstrip("*"), centra=n.endswith("*"))     # nome* = centrado na origem
    return _c[k]


def conceito(m, n, recorta=True):
    """Imagem iara-n recortada do fundo (flood a partir da borda)."""
    k = (id(m), "c", n, recorta)
    if k not in _c:
        arq = glob.glob(os.path.join(V5, "imagens", f"{n} *.png"))[0]
        im = Image.open(arq).convert("RGB")
        if recorta:
            a = np.asarray(im).astype(int)
            fundo = np.median(np.concatenate([a[:20].reshape(-1, 3), a[-20:].reshape(-1, 3)]), axis=0)
            perto = (np.abs(a - fundo).max(2) < 26).astype("u1") * 255
            b = Image.fromarray(perto, "L").filter(ImageFilter.MinFilter(3))
            for p in ((2, 2), (im.width - 3, 2), (2, im.height - 3), (im.width - 3, im.height - 3), (im.width // 2, 2)):
                if b.getpixel(p) == 255:
                    ImageDraw.floodfill(b, p, 128)
            fora = Image.fromarray((np.asarray(b) == 128).astype("u1") * 255, "L").filter(ImageFilter.MaxFilter(5))
            if fundo.min() > 240:                                   # fundo branco: os vãos do cabelo também são fundo
                claro = Image.fromarray((a.min(2) > 236).astype("u1") * 255, "L").filter(ImageFilter.MaxFilter(5))
                fora = Image.fromarray(np.maximum(np.asarray(fora), np.asarray(claro)))
                borda = np.asarray(fora.filter(ImageFilter.MaxFilter(5))) > 0     # a borda clara escurece
                a = np.where(borda[..., None], (a * 0.42).astype(int), a)
                im = Image.fromarray(a.astype("u1"), "RGB")
            else:
                from scipy import ndimage
                vao = ndimage.binary_opening(np.abs(a - fundo).max(2) < 15, iterations=2)
                rot, q = ndimage.label(vao)
                tam = ndimage.sum(vao, rot, range(1, q + 1))
                vao = ndimage.binary_dilation(np.isin(rot, [i + 1 for i, x in enumerate(tam) if x > 90]), iterations=4)
                fora = Image.fromarray(np.maximum(np.asarray(fora), vao.astype("u1") * 255))
            im = im.convert("RGBA")
            im.putalpha(Image.fromarray(255 - np.asarray(fora)).filter(ImageFilter.GaussianBlur(1.2)))
        _c[k] = m.textura(im)
    return _c[k]


def cheio(m):
    return m.forma("cheio", 8, 8, lambda d, s: d.rectangle([0, 0, 99, 99], fill=255))


def amb(m, t, forca=0.4, grade=0.16, poeira=0.4, y=0.0, foco=(0.5, 0.45), centro=(0, 2.5, 2)):
    m.fundo(t, forca, foco=foco)
    if grade:
        m.grade(y=y, op=grade)
    if poeira:
        m.poeira(t, op=poeira, centro=centro)


def halo(m, p, raio=4.0, op=0.45, d=2.0, c=None):
    """Luz atrás de um ponto, sempre alinhada com a câmera."""
    m.luz(np.asarray(p, "f8") + m.cf * d, raio, c, op)


def gira(p, yaw):
    c, s = math.cos(yaw), math.sin(yaw)
    return (p[0] * c - p[2] * s, p[1], p[0] * s + p[2] * c)


def cartao(m, centro, tam, yaw=0.0, op=0.92, borda=0.5, px=2.0, c=None, cb=None):
    """Placa escura com fio de borda."""
    m.quad(cheio(m), centro, tam, yaw=yaw, modo=3, c0=c or ESCURO, alfa=op)
    w, h = tam[0] / 2, tam[1] / 2
    q = [(centro[0] + u * w * math.cos(yaw), centro[1] + v * h, centro[2] + u * w * math.sin(yaw)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    m.linhas(q, cb or OSSO, px, borda, fecha=True)


def risco(m, a, b, prog, c, px, alfa=1.0):
    m.linhas([a, b], c, px, alfa, prog=prog)


def xis(m, centro, r, t, a, yaw=0.0, c=ERRO, px=11, alfa=1.0):
    """X em dois riscos, a partir do segundo a."""
    if t < a:
        return
    p = lambda u, v: (centro[0] + u * r * math.cos(yaw), centro[1] + v * r, centro[2] + u * r * math.sin(yaw))
    risco(m, p(-1, 1), p(1, -1), rampa(t, a, a + 0.13), c, px, alfa)
    risco(m, p(1, 1), p(-1, -1), rampa(t, a + 0.10, a + 0.23), c, px, alfa)


def certo(m, centro, r, t, a, yaw=0.0, c=None, px=11, alfa=1.0):
    if t < a:
        return
    p = lambda u, v: (centro[0] + u * r * math.cos(yaw), centro[1] + v * r, centro[2] + u * r * math.sin(yaw))
    m.linhas([p(-0.9, 0.05), p(-0.25, -0.65), p(1.0, 0.85)], c or OSSO, px, alfa, prog=rampa(t, a, a + 0.28))


def anel(m, centro, r, c=None, px=2.0, alfa=1.0, prog=1.0, n=72, ini=-PI / 2, eixo="y", traco=None):
    a = ini + np.linspace(0, 2 * PI, n + 1)
    o = np.zeros_like(a)
    P = {"y": np.stack([np.cos(a) * r, o, np.sin(a) * r], 1), "z": np.stack([np.cos(a) * r, np.sin(a) * r, o], 1)}[eixo] + np.asarray(centro, "f8")
    m.linhas(P, c or OSSO, px, alfa, prog=prog, traco=traco)


def ondas(m, centro, t, ini, r=3.0, n=3, vao=0.35, dura=1.6, c=None, px=2.0, op=0.8):
    """Anéis que saem de um ponto a partir de ini."""
    for i in range(n):
        k = (t - ini - i * vao) / dura
        if 0 < k < 1:
            anel(m, centro, r * sai(k), c or OSSO, px, op * (1 - k) ** 1.3)


def agua(m, t, y=0.0, n=420, larg=26.0, z0=-6.0, z1=16.0, op=0.5, c=None, corrente=0.25, centro=0.0):
    """Superfície de rio: riscos horizontais que nascem, correm e somem."""
    i = np.arange(n)
    h = lambda k: np.modf(np.abs(np.sin((i + k) * 91.7 + 47.3)) * 43758.5453)[0]
    ciclo = t * (0.10 + 0.16 * h(3)) + h(11)
    v = np.floor(ciclo)
    f = ciclo - v
    g = np.modf(np.abs(np.sin((i + v * 7.7) * 53.3 + 9.1)) * 43758.5453)[0]
    x = centro + (g - 0.5) * larg + f * corrente * 4
    z = z0 + h(23) * (z1 - z0)
    comp = 0.15 + 0.9 * h(31) ** 2
    al = op * np.sin(f * PI) ** 2 * (0.25 + 0.75 * h(41)) * np.clip(1 - np.abs(x - centro) / (larg * 0.55), 0, 1)
    A = np.stack([x - comp / 2, np.full(n, y), z], 1)
    B = np.stack([x + comp / 2, np.full(n, y), z], 1)
    m.segmentos(A, B, c or m.acento, 2.0, al)


def pedestal(m, centro, r, prog=1.0, c=None, alfa=0.8):
    anel(m, centro, r, c, 2.0, alfa, prog)
    anel(m, centro, r * 1.12, c, 1.2, alfa * 0.4, prog)


# ---------- 1. cartela ----------
def cartela(m, t, dur):
    k = t / dur
    luz = rampa(t, 0.92, 1.12)
    m.camera((mix(-0.55, 0.15, k), 1.6, mix(-6.0, -5.0, vai(k)) + 0.3 * (1 - sai((t - 0.95) / 0.5)) * (t > 0.95)), (0.0, 1.85, 0), 38)
    m.fundo(t + 3, 0.40 + 0.06 * luz, foco=(0.5, 0.5))
    halo(m, (0, 2.0, 0), 4.6, 0.62, 2.6)
    m.poeira(t, op=0.4)
    m.rotulo("IARA", (0, 1.98, 1.9), 4.7, fonte="impacto", px=420, esp=0.09, alfa=0.94 * luz, c=OSSO)
    agua(m, t + 5, y=0.02, op=0.55, z0=-4, z1=9)
    b = bon(m, "iara")
    b.pose("sing", t * 0.9 + 0.3)
    b.desenhar((0, -0.2, 0), alt=3.35, yaw=0.22 - 0.1 * k, valor=0.20 + 0.50 * luz, borda=1.2, luz=(-0.8, 0.6, -0.5))
    m.quad(cheio(m), (0, -0.62, -0.6), (30, 1.2), modo=3, c0=FUNDO, alfa=0.85)
    agua(m, t, y=0.0, n=160, op=0.8, z0=-3.6, z1=-0.6, larg=12)
    m.rotulo("A SEREIA", (2.45, 0.02, 1.8), 0.32, fonte="monob", px=90, esp=0.30, alfa=rampa(t, 1.12, 1.3), c=OSSO)
    m.pos.update(vinheta=0.6, brilho=0.30)


# ---------- 2. diretor ----------
def diretor(m, t, dur):
    """Os conceitos passam pela mesa do diretor; o bom ganha certo, o ruim ganha X e cai."""
    cam_x = chaves(t, (0.0, -6.4), (2.0, -4.6), (5.5, 5.2), (6.9, 5.6), (7.55, 0.2), (dur, 0.6))
    cam_z = chaves(t, (0.0, -4.2), (2.0, -4.9), (5.5, -5.9), (6.9, -5.5), (7.55, -12.0), (dur, -12.8))
    alvo = (chaves(t, (0, -5.7), (2.0, -4.6), (5.5, 5.7), (6.9, 5.8), (7.55, 0.1), (dur, 0.0)), chaves(t, (0, 1.95), (6.9, 1.95), (7.55, 1.6), (dur, 1.6)), 0.0)
    m.camera((cam_x, chaves(t, (0, 1.7), (5, 1.9), (7.55, 2.5), (dur, 2.7)), cam_z), alvo, 40)
    amb(m, t, 0.38, centro=(0, 2.5, 3))
    lista = [("iara-1", 7.55), ("iara-2", 7.72), ("iara-3", 7.89), ("iara-4", 8.06), ("iara-6", None)]
    ordem = sorted(range(5), key=lambda i: -abs(i - (cam_x + 5.8) / 2.9))
    for i in ordem:
        n, ruim = lista[i]
        x = -5.8 + i * 2.9
        ent = rampa(t, -0.6 + i * 0.35, 0.1 + i * 0.35)
        yaw = 0.10 * math.sin(i * 2.1) + 0.05 * math.sin(t * 0.6 + i)
        y = 1.95 + 0.05 * math.sin(t * 0.9 + i * 1.7) - 0.7 * (1 - ent)
        z = 0.5 * math.sin(i * 1.7)
        ent = max(ent, float(t > 7))
        apaga = 1.0
        if ruim:
            q = max(0.0, t - ruim - 0.32)
            y -= 3.2 * q * q
            yaw += 0.5 * q
            apaga = 1 - 0.55 * rampa(t, ruim, ruim + 0.3)
        else:
            z -= 0.8 * rampa(t, 5.9, 6.4, vai)
            halo(m, (x, 1.95, z), 3.2, 0.6 * rampa(t, 5.85, 6.3), 1.0)
        cartao(m, (x, y, z), (2.3, 3.2), yaw, op=0.95 * ent, borda=(0.35 if ruim else 0.35 + 0.5 * rampa(t, 5.9, 6.2)) * ent)
        m.quad(conceito(m, n), (x, y, z - 0.03), (2.2, 2.93), yaw=yaw, modo=0, alfa=ent * apaga)
        if ruim:
            xis(m, (x, y, z - 0.08), 0.85, t, ruim, yaw)
        elif t > 5.9:
            m.cantoneiras((x, y, z - 0.05), (2.75, 3.65), yaw, 0.4, 3.0, rampa(t, 5.9, 6.2))
            certo(m, (x + 0.85, y - 1.35, z - 0.1), 0.34, t, 6.05, yaw, px=9)


# ---------- 3. linha de produção: imagem -> volume ----------
def _monitor(m, x, y, z, prog=1.0):
    """Monitor, torre e teclado em traço."""
    a = 0.75
    m.linhas([(x - 2.5, y - 1.55, z), (x + 2.5, y - 1.55, z), (x + 2.5, y + 1.75, z), (x - 2.5, y + 1.75, z)], OSSO, 3, a, prog=prog, fecha=True)
    m.linhas([(x - 2.65, y - 1.75, z), (x + 2.65, y - 1.75, z), (x + 2.65, y + 1.9, z), (x - 2.65, y + 1.9, z)], OSSO, 2, a * 0.6, prog=prog, fecha=True)
    for s in (-1, 1):
        m.linhas([(x + s * 0.35, y - 1.75, z), (x + s * 0.5, 0.05, z)], OSSO, 2, a * 0.6, prog=prog)
    m.linhas([(x - 1.1, 0.03, z - 0.5), (x + 1.1, 0.03, z - 0.5), (x + 1.1, 0.03, z + 0.5), (x - 1.1, 0.03, z + 0.5)], OSSO, 2, a * 0.6, prog=prog, fecha=True)
    # torre
    X, Y, Z = 3.45, 2.5, 0.9
    q = lambda u, v, w: (x + X + u * 0.55, v * Y, z + w * Z)
    for f in ([(-1, 0, -1), (1, 0, -1), (1, 1, -1), (-1, 1, -1)], [(1, 0, -1), (1, 0, 1), (1, 1, 1), (1, 1, -1)], [(-1, 1, -1), (1, 1, -1), (1, 1, 1), (-1, 1, 1)]):
        m.linhas([q(*p) for p in f], OSSO, 2, a * 0.8, prog=prog, fecha=True)
    anel(m, (x + X, 1.75, z - Z), 0.36, m.acento, 2.5, 0.9 * prog, eixo="z", n=32)
    anel(m, (x + X, 0.85, z - Z), 0.36, m.acento, 2.5, 0.9 * prog, eixo="z", n=32)
    for k in range(3):
        r = [(x - 1.7 + 0.12 * k, 0.03, z - 1.5 - 0.3 * k), (x + 1.7 - 0.12 * k, 0.03, z - 1.5 - 0.3 * k)]
        m.linhas(r, OSSO, 5, 0.35 * prog, traco=(0.2, 0.09))


def _frusto(m, olho, alvo, tam=0.5, c=None, alfa=0.9, px=2.0, raio=None):
    """Câmera em traço: pirâmide apontada para o alvo."""
    o, a = np.array(olho, "f8"), np.array(alvo, "f8")
    f = (a - o) / np.linalg.norm(a - o)
    r = np.cross([0, 1, 0], f)
    r /= np.linalg.norm(r)
    u = np.cross(f, r)
    q = [o + f * tam + r * tam * 0.55 * i + u * tam * 0.4 * j for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    m.linhas(q, c or OSSO, px, alfa, fecha=True)
    for p in q:
        m.linhas([o, p], c or OSSO, px, alfa)
    if raio:
        for p in q:
            m.linhas([p, o + (p - o) * raio], c or m.acento, 1.2, alfa * 0.35, traco=(0.12, 0.1))


def linha(m, t, dur):
    X1, X2, X3, X4 = 0.0, 10.0, 21.5, 33.0
    raw, ia = obj(m, "raw"), bon(m, "iara")
    cx = chaves(t, (0, X1 - 0.6), (1.7, X1 - 0.1), (3.4, X1 + 0.4), (4.9, -6.0), (6.5, -5.2), (7.6, X2 - 0.3), (11.4, X2 + 0.1), (12.7, X2 + 1.8), (14.3, X2 + 2.2), (15.2, X3 - 2.6), (16.7, X3 - 2.1), (17.5, X3 + 0.2), (18.1, X3 + 1.6),
                (18.7, X3 + 0.2), (19.1, X3 + 0.3), (20.0, X4 + 0.3), (21.0, X4), (22.6, X4 - 4.3), (25.0, X4 - 4.9), (27.4, X4 - 1.6), (dur, X4 - 0.6))
    cy = chaves(t, (0, 1.95), (1.7, 2.0), (3.4, 2.5), (4.9, 6.4), (6.5, 6.0), (7.6, 1.9), (11.4, 2.0), (12.7, 3.0), (15.2, 1.9), (18.7, 2.0), (20.0, 1.6), (22.6, 2.0), (dur, 1.75))
    cz = chaves(t, (0, -4.3), (1.7, -4.8), (3.4, -8.2), (4.9, -17.0), (6.5, -16.0), (7.6, -6.4), (11.4, -5.7), (12.7, -7.9), (14.3, -7.7), (15.2, -6.2), (18.1, -6.2), (18.7, -9.2), (19.1, -9.4), (20.0, -6.0), (21.0, -5.6), (22.6, -3.9), (25.0, -3.3), (27.4, -4.9), (dur, -4.2))
    ax = chaves(t, (0, X1), (1.7, X1), (3.4, X1 + 0.6), (4.9, 11.0), (6.5, 12.5), (7.6, X2), (11.4, X2 + 0.1), (12.7, X2 + 2.0), (14.3, X2 + 2.2), (15.2, X3 - 2.7), (16.7, X3 - 2.0), (17.5, X3 + 0.3), (18.1, X3 + 1.8), (18.7, X3), (19.1, X3), (20.0, X4), (dur, X4))
    ay = chaves(t, (0, 1.95), (1.7, 1.95), (3.4, 1.7), (4.9, 0.4), (6.5, 0.4), (7.6, 1.9), (11.4, 1.95), (12.7, 1.25), (15.2, 1.8), (18.7, 1.75), (20.0, 1.45), (26.6, 1.35), (dur, 1.5))
    m.camera((cx, cy, cz), (ax, ay, 0), 40)
    amb(m, t, 0.38, centro=(cx, 2.5, 3))
    # a linha no chão liga as estações
    p = chaves(t, (3.9, 0.0), (6.2, 1.0), curva=vai)
    m.linhas([(X1 + 0.0, 0.02, -2.4), (X4, 0.02, -2.4)], m.acento, 4, 0.9, prog=p)
    if t > 4.0:
        q = X1 + (X4 - X1) * p
        anel(m, (q, 0.02, -2.4), 0.14, OSSO, 3, 0.9, n=20)
        for i, x in enumerate((X1, X2, X3, X4)):
            anel(m, (x, 0.02, -2.4), 0.3, OSSO, 2.4, 0.9 * rampa(t, 4.0 + 0.55 * i, 4.4 + 0.55 * i), n=32)
    if 3.6 < t < 7.9:                                               # as estações apagadas, vistas de longe
        e = rampa(t, 4.1, 4.7)
        cartao(m, (X2, 1.95, 0), (2.75, 3.65), 0, 0.9 * e, 0.7 * e)
        for i in range(3):
            cartao(m, (X3 - 3.1 + 3.1 * i, 1.85, 0), (2.4, 3.3), 0, 0.9 * rampa(t, 4.5 + 0.12 * i, 5.0 + 0.12 * i), 0.7 * rampa(t, 4.5 + 0.12 * i, 5.0 + 0.12 * i))
        pedestal(m, (X4, 0.03, 0), 1.35, rampa(t, 5.1, 5.9))
        ia.pose("idle", t)
        ia.arame((X4, 0.05, 0), alt=2.35, yaw=0.6, c=m.acento, px=1.0, alfa=0.7 * rampa(t, 5.6, 6.2))
    if t < 8.0:
        s = rampa(t, 1.7, 2.9, vai)
        ia.pose("idle", t)
        halo(m, (X1, 1.9, 0), 3.4, 0.5, 1.5)
        if s > 0:
            m.quad(cheio(m), (X1, 2.2, -0.74), (5.0, 3.3), modo=3, c0=ESCURO, alfa=0.6 * s)
        ia.desenhar((X1, 0.75, 0), alt=2.35, yaw=0.55 + 0.35 * t, valor=0.72, borda=0.7, corta_cima=0.75 + 2.6 * rampa(t, 0.1, 1.2, vai))
        ia.arame((X1, 0.75, 0), alt=2.35, yaw=0.55 + 0.35 * t, c=m.acento, px=1.2, alfa=0.55, corta_y=0.75 + 2.6 * rampa(t, 0.1, 1.2, vai))
        if s > 0:
            _monitor(m, X1, 2.1, -0.75, s)
    if 6.2 < t < 15.8:
        k = rampa(t, 8.4, 11.2, lambda x: cl(x))
        if t < 8.4:
            m.linhas([(X2 - 1.2, 3.62, -0.05), (X2 + 1.2, 3.62, -0.05)], m.acento, 4, 0.5 + 0.5 * math.sin(t * 9))
        cartao(m, (X2, 1.95, 0), (2.75, 3.65), 0, 0.95, 0.6)
        m.quad(conceito(m, "iara-6", False), (X2, 1.95, -0.03), (2.55, 3.4), modo=0, janela=(0, 0, 1, k), alfa=0.96)
        if 0 < k < 1:
            y = 1.95 + 1.7 - 3.4 * k
            m.linhas([(X2 - 1.45, y, -0.05), (X2 + 1.45, y, -0.05)], m.acento, 4)
            m.luz((X2, y, -0.1), 1.3, op=0.6)
        g = rampa(t, 11.9, 12.9)
        if g > 0:
            C = (X2 + 3.9, 0.02, 0.0)
            anel(m, C, 1.9, OSSO, 2.2, 0.8, prog=g)
            halo(m, (C[0], 0.8, C[2]), 2.6, 0.35 * g, 1.0)
            ang = -PI / 2 - 0.82 * rampa(t, 12.7, 13.7, vai)
            for q in range(8):
                a = q * PI / 4
                m.linhas([(C[0] + 1.8 * math.cos(a), 0.02, C[2] + 1.8 * math.sin(a)), (C[0] + 2.0 * math.cos(a), 0.02, C[2] + 2.0 * math.sin(a))], OSSO, 2, 0.7 * g)
            ia.pose("idle", t)
            ia.desenhar(C, alt=2.0, yaw=0, valor=0.72, alfa=g)
            o = (C[0] + 1.9 * math.cos(ang), 1.15, C[2] + 1.9 * math.sin(ang))
            _frusto(m, o, (C[0], 1.1, C[2]), 0.55, OSSO, g, 3.0, raio=3.0)
            m.linhas([(o[0], 0.02, o[2]), o], OSSO, 1.6, 0.5 * g, traco=(0.08, 0.06))
            if t > 12.7:
                q = np.linspace(-PI / 2, ang, 24)
                m.linhas(np.stack([C[0] + 1.9 * np.cos(q), np.full(24, 0.03), C[2] + 1.9 * np.sin(q)], 1), m.acento, 6)
    if 13.9 < t < 20.5:
        for i, (a, yaw) in enumerate(((16.05, 0.0), (17.15, PI / 2), (18.15, PI))):
            x = X3 - 3.1 + 3.1 * i
            e = 0.30 * rampa(t, 14.2, 14.8) + 0.70 * rampa(t, a - 0.5, a - 0.1)
            y = 1.85
            som = 1 - 0.5 * rampa(t, a + 0.3, a + 0.8)
            cartao(m, (x, y, 0), (2.4, 3.3), 0, 0.95 * e, 0.45 * e)
            ia.pose("idle", 0.0)
            M = ia.matriz((x - 0.42 * math.sin(yaw), y - 1.2, -0.06), 2.2, yaw)
            M[2, :3] *= 0.01
            ia.desenhar(M=M, valor=0.75 * som, alfa=e, borda=0.0)
            xis(m, (x, y, -0.3), 0.95, t, a + 0.18)
    if t > 18.6:
        kd = rampa(t, 22.3, 24.6, vai)
        som = rampa(t, 18.9, 19.6)
        yaw = 0.72 + 2 * PI * chaves(t, (25.6, 0.0), (dur + 0.2, 1.0), curva=lambda x: cl(x) ** 1.3)
        if kd < 1:
            cartao(m, (X4, 1.55, 0.05), (2.75, 3.3), 0, 0.95 * som * (1 - kd), 0.6 * (1 - 0.6 * kd) * som)
            m.cantoneiras((X4, 1.55, 0.0), (3.1, 3.65), 0, 0.35, 2.6, som * (1 - kd))
        halo(m, (X4, 1.4, 0), 3.4, 0.5 * kd, 1.8)
        pedestal(m, (X4, 0.03, 0), 1.35, rampa(t, 26.3, 27.4))
        M = raw.matriz((X4, 0.35 * (1 - kd) + 0.02, 0), 2.35, yaw, aperta=((0, 0, 1), max(0.012, kd)))
        raw.desenhar(M=M, natural=1.0 - 0.0 * kd, valor=1.15, borda=0.35 * kd, alfa=som)
        if 0.02 < kd < 1.0:                                    # fios de profundidade: do papel até o volume
            V = raw.V[::95]
            P = V @ M[:3, :3].T + M[:3, 3]
            Q = P.copy()
            Q[:, 2] = 0.0
            m.segmentos(Q, P, m.acento, 1.8, 0.95 * math.sin(kd * PI) ** 0.6)
            m.pontos(P, OSSO, px=4, alfa=0.95 * math.sin(kd * PI) ** 0.6)
        if t > 27.0:
            raw.desenhar(M=M, corpo=0.0, arame=0.10 * rampa(t, 27.0, 28.0) * (1 - rampa(t, 28.6, 29.6)), limpa=False, esp=1.0)


# ---------- 4. triângulos ----------
def _chao_mole(m, c, fundo, s=1.7, op=0.3, alcance=11.0, passo=0.7):
    """Grade que cede com o peso."""
    e = np.arange(-alcance, alcance + 0.01, passo)
    u = np.linspace(-alcance, alcance, 81)
    X, S = np.meshgrid(e, np.arange(80), indexing="ij")
    X, S = X.ravel(), S.ravel()
    y = lambda a, b: -fundo * np.exp(-(a * a + b * b) / (2 * s * s))
    f = lambda a, b: np.stack([c[0] + a, c[1] + y(a, b), c[2] + b], 1)
    A = np.concatenate([f(X, u[S]), f(u[S], X)])
    B = np.concatenate([f(X, u[S + 1]), f(u[S + 1], X)])
    q = (A + B) / 2 - np.asarray(c)
    r = np.hypot(q[:, 0], q[:, 2])
    m.segmentos(A, B, OSSO, 1.5, op * np.clip(1 - r / alcance, 0, 1) ** 1.2 * (1 + 1.2 * np.exp(-r * r / 5) * min(1, fundo)))


def _numero(n):
    return f"{int(n):,}".replace(",", ".")


def triangulos(m, t, dur):
    raw, ia = obj(m, "raw"), bon(m, "iara")
    peso = chaves(t, (0.6, 0.0), (1.5, 0.25), (3.0, 1.35), (6.2, 1.6), (14.8, 1.5), (18.6, 0.0))
    ang = chaves(t, (0, -0.35), (3.4, -0.1), (6.2, 0.10), (11.0, 0.35), (14.4, 0.25), (dur, -0.12))
    y = -peso + 0.02
    perto = rampa(t, 3.3, 4.3, vai) * (1 - rampa(t, 6.7, 7.8, vai))
    d = mix(chaves(t, (0, 6.4), (3.2, 7.2), (6.4, 7.2), (9.0, 8.0), (14.2, 7.6), (dur, 6.4)), 2.7 - 0.12 * (t - 4.3), perto)
    foco = (mix(chaves(t, (0, 0), (7.2, 0.5), (9.2, -1.2), (13.9, -1.2), (15.2, 0.9), (dur, 0.9)), 0.62, perto), mix(1.0 - 0.45 * peso, y + 1.72, perto), 0)
    m.camera((foco[0] + d * math.sin(ang), mix(2.2 + 0.25 * math.sin(t * 0.3), y + 1.75, perto), -d * math.cos(ang)), foco, 40)
    m.fundo(t, 0.36)
    m.poeira(t)
    halo(m, (0, y + 1.3, 0), 3.6, 0.45, 2.2)
    _chao_mole(m, (0, 0, 0), peso)
    yaw = -ang + mix(0.42 + 0.28 * math.sin(t * 0.33), 0.10, perto)
    varre = chaves(t, (15.2, 2.4), (18.8, -0.1), curva=vai)           # altura do corte: em cima já é a malha leve
    M = raw.matriz((0, y, 0), 2.3, yaw)
    dens = rampa(t, 3.6, 5.8, vai)
    if varre > -0.05:
        corte = y + 2.4 * dens
        raw.desenhar(M=M, valor=0.62, borda=0.5, corta_y=corte, corta_cima=y + varre)
        raw.desenhar(M=M, valor=0.42, borda=0.4, arame=0.62, esp=1.0, corta_cima=min(y + varre, corte), limpa=False)
        if 0 < dens < 1:
            anel(m, (0, corte, 0), 1.15, m.acento, 3, 0.9)
    if t > 15.2:
        ia.P, ia.sujo = ia.V.copy(), True
        ia.desenhar((0, y, 0), alt=2.3, yaw=yaw, valor=0.62, borda=0.5, corta_y=y + varre)
        ia.arame((0, y, 0), alt=2.3, yaw=yaw, px=1.2, alfa=0.55, corta_y=y + varre)
        if varre > 0:
            anel(m, (0, y + varre, 0), 1.15, m.acento, 4, 1.0)
            halo(m, (0, y + varre, 0), 1.6, 0.35, 0.0)
    # contador
    if t > 4.4:
        n = mix(0, 500000, rampa(t, 4.5, 5.9, sai)) if t < 15.2 else mix(500000, 2879, rampa(t, 15.3, 18.8, vai))
        n = round(n / 1000) * 1000 if 2879 < n < 499999 and t < 18.7 else n
        some = 1 - rampa(t, 8.0, 8.6) if t < 15 else rampa(t, 15.0, 15.4)
        leve = rampa(t, 18.6, 18.9)
        r = m.cr
        yw = math.atan2(r[2], r[0])
        esc = mix(1.0, 0.36, perto)
        p = np.array((0, y + mix(1.45, 1.78, perto), 0)) + r * mix(1.55, 0.52, perto)
        m.rotulo(_numero(n), p, 0.92 * esc, fonte="impacto", px=200, alfa=some * rampa(t, 4.4, 4.7), yaw=yw, ancora="left", c=mix(OSSO, m.acento, leve))
        m.rotulo("TRIÂNGULOS", p - np.array((0, 0.58 * esc, 0)), 0.24 * esc, fonte="monob", px=90, esp=0.18, alfa=0.8 * some * rampa(t, 4.7, 5.0), yaw=yw, ancora="left")
    # a textura sai do corpo e encolhe
    if 8.6 < t < 15.6:
        k = rampa(t, 9.6, 10.6, vai)
        vol = 1 - rampa(t, 14.6, 15.3, vai)
        lados = [1024, 128, 64, 40, 24]
        quando = [12.35, 12.85, 13.3, 13.75]
        i = sum(t >= q for q in quando)
        kt = ("atlas", lados[i])
        if kt not in m.cache:
            m.cache[kt] = m.textura(raw.imagem.convert("RGB").resize((lados[i],) * 2, Image.BOX if i else Image.LANCZOS), suave=i == 0)
        ult = max([0] + [q for q in quando if t >= q])
        tam = 2.5 * (0.88 ** i) * (1 + 0.10 * (1 - rampa(t, ult, ult + 0.25)) * (i > 0))
        r = m.cr
        yw = math.atan2(r[2], r[0])
        alvo = np.array((0, 1.0, 0)) - r * 3.0
        orig = np.array((0, y + 1.3, 0))
        c = orig + (alvo - orig) * k * vol
        tam *= max(0.02, k * vol)
        if k > 0:
            m.linhas([orig, c], m.acento, 1.6, 0.6 * vol, traco=(0.1, 0.08))
            m.quad(m.cache[kt], c, (tam, tam), yaw=yw, modo=0, alfa=min(1, 2 * vol))
            w = np.array([math.cos(yw), 0, math.sin(yw)]) * tam / 2
            h = np.array([0, tam / 2, 0])
            m.linhas([c - w - h, c + w - h, c + w + h, c - w + h], OSSO, 2.4, 0.9 * vol, fecha=True)
            if i:                                                   # moldura do tamanho de antes
                w2, h2 = w / 0.88, h / 0.88
                m.linhas([c - w2 - h2, c + w2 - h2, c + w2 + h2, c - w2 + h2], m.acento, 1.4, 0.7 * (1 - rampa(t, ult, ult + 0.45)), fecha=True)
