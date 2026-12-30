# -*- coding: utf-8 -*-
"""Teste v2: conceito visual neo-brutalista/dither 1-bit sobre a identidade jonato v2 (paleta e fontes do perfil).
Sem legenda: cada frase da fala vira ilustração (moedas, ossos, disquete). Ver memória motion-sem-legenda.
Uso: python render.py <audio> <saida.mp4>   |   python render.py --quadros 1.0 8.5 16 ...  (salva PNGs para conferir)
"""
import sys, math, subprocess, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS, DUR = 1920, 1080, 30, 27.93
AQUI = os.path.dirname(os.path.abspath(__file__))
FONTES = os.path.join(AQUI, "..", "..", "fluxo-video", "perfis", "jonato", "fontes")
# paleta do perfil (identidade.md): fundo, papel, acento
F = np.array([11, 10, 12], np.uint8); P = np.array([233, 228, 218], np.uint8); A = np.array([158, 42, 43], np.uint8)
Ft, Pt, At = tuple(F.tolist()), tuple(P.tolist()), tuple(A.tolist())
G = (38, 36, 41)        # linha de grid no escuro (fundo clareado, não é cor nova)
GP = (204, 198, 188)    # linha de grid no papel
M = 96                  # margem do grid

# ---------- utilidades ----------
def cl(x, a=0.0, b=1.0): return max(a, min(b, x))
def seg(t, a, b): return cl((t - a) / (b - a))
def eo(x): x = cl(x); return 1 - (1 - x) ** 4            # entrada rápida, sem quique
def sm(x): x = cl(x); return x * x * (3 - 2 * x)

def bayer(n):
    b = np.array([[0, 2], [3, 1]])
    while b.shape[0] < n:
        b = np.block([[4 * b, 4 * b + 2], [4 * b + 3, 4 * b + 1]])
    return (b + 0.5) / (n * n)
B8 = bayer(8)
LW, LH, CEL = 480, 270, 4                       # tudo é desenhado em 480x270 e vira pixel de 4 px
TH_LR = np.tile(B8, (LH // 8 + 1, LW // 8 + 1))[:LH, :LW]
TH_2 = np.tile(B8.repeat(2, 0).repeat(2, 1), (H // 16 + 1, W // 16 + 1))[:H, :W]
YY, XX = np.mgrid[0:LH, 0:LW].astype(np.float32)
XN, YN = XX / LH, YY / LH
XF = np.arange(W)[None, :].astype(np.float32)

TH_MD = np.tile(B8, (LH * 2 // 8 + 1, LW * 2 // 8 + 1))[:LH * 2, :LW * 2]   # dither final em pixel de 2 px (mais suave)
def up(a): k = H // a.shape[0]; return a.repeat(k, 0).repeat(k, 1)
def suave(v):
    """desenho em 480x270 -> 960x540 com interpolação, para o dither de 2 px não ficar em degraus."""
    return np.asarray(Image.fromarray(np.clip(v, 0, 1).astype(np.float32), "F").resize((LW * 2, LH * 2), Image.BILINEAR))

def tri(v, c0=F, c1=A, c2=P, th=TH_MD):
    """valor 0..1 -> três tons por dither ordenado (0..0.5 entre c0/c1, 0.5..1 entre c1/c2)."""
    s = suave(v) * 2
    lo = s < 1
    on = np.where(lo, s, s - 1) > th
    return np.where(lo[..., None], np.where(on[..., None], c1, c0), np.where(on[..., None], c2, c1)).astype(np.uint8)

def duo(v, c0, c1, th=TH_MD):
    return np.where((suave(v) > th)[..., None], c1, c0).astype(np.uint8)

def campo(t, vel=1.0, esc=1.0):
    """gradiente "psicodélico" suave: senos dobrados uns nos outros."""
    x, y, t = XN * esc, YN * esc, t * vel
    v = (np.sin(x * 3.1 + t * 0.7 + np.sin(y * 2.3 - t * 0.5) * 1.6)
         + np.sin(y * 3.7 - t * 0.45 + np.sin(x * 2.1 + t * 0.3) * 1.8)
         + np.sin((x + y) * 2.2 + t * 0.6 + np.sin(x * 4.0 - t) * 0.6))
    return (v / 3 + 1) / 2

def falhar(a, amt, semente):
    """faixas horizontais deslocadas (glitch de interface)."""
    if amt <= 0: return a
    r = np.random.RandomState(semente)
    a = a.copy()
    for _ in range(int(3 + amt * 14)):
        y = r.randint(0, H - 10); h = r.randint(4, int(10 + 90 * amt))
        a[y:y + h] = np.roll(a[y:y + h], int(r.randint(-1, 2) * amt * r.randint(20, 220)), axis=1)
    return a

GRAO = [np.random.RandomState(i).randint(-6, 7, (H, W, 1)).astype(np.int16) for i in range(6)]

def grid(d, prog=1.0, cor=G, cruz=Pt):
    cols = [M + i * (W - 2 * M) / 12 for i in range(13)]
    rows = [M + j * (H - 2 * M) / 6 for j in range(7)]
    for i, x in enumerate(cols):
        p = eo(prog * 1.6 - i * 0.05)
        if p > 0: d.line([(x, M), (x, M + (H - 2 * M) * p)], fill=cor, width=1)
    for j, y in enumerate(rows):
        p = eo(prog * 1.6 - j * 0.08)
        if p > 0: d.line([(M, y), (M + (W - 2 * M) * p, y)], fill=cor, width=1)
    if prog > 0.6:
        for x in cols[::3]:
            for y in rows[::2]:
                d.line([(x - 6, y), (x + 6, y)], fill=cruz); d.line([(x, y - 6), (x, y + 6)], fill=cruz)

def tracejado(d, p0, p1, cor, w=2, passo=12):
    x0, y0 = p0; x1, y1 = p1
    n = max(1, int(math.hypot(x1 - x0, y1 - y0) / passo))
    for i in range(0, n, 2):
        a, b = i / n, min(1, (i + 1) / n)
        d.line([(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a), (x0 + (x1 - x0) * b, y0 + (y1 - y0) * b)], fill=cor, width=w)

# ---------- desenhos em baixa resolução (valor 0..1 que depois vira dither) ----------
def elipse(cx, cy, rx, ry): return ((XX - cx) / rx) ** 2 + ((YY - cy) / max(ry, .3)) ** 2 < 1

def moeda(val, cx, cy, r, tilt, esp, k=1.0):
    """token/moeda: borda de cilindro + face com brilho na diagonal + anel; k<1 apaga por dither."""
    ry = r * tilt
    face = elipse(cx, cy, r, ry)
    lado = (((np.abs(XX - cx) < r) & (YY >= cy) & (YY <= cy + esp)) | elipse(cx, cy + esp, r, ry)) & ~face
    val[lado] = .3 * k
    br = .6 + .35 * np.clip(1 - np.hypot((XX - cx + r * .35) / r, (YY - cy + ry * .4) / max(ry, 1)), 0, 1)
    val[face] = (br * k)[face]
    val[face & ~elipse(cx, cy, r * .76, ry * .76)] = .5 * k

def dens_segs(segs):
    """brilho de raio-x ao redor de segmentos (ax, ay, bx, by, sigma) em coordenadas de baixa."""
    d = np.zeros((LH, LW), np.float32)
    for ax, ay, bx, by, sg in segs:
        dx, dy = bx - ax, by - ay
        u = np.clip(((XX - ax) * dx + (YY - ay) * dy) / (dx * dx + dy * dy + 1e-6), 0, 1)
        d = np.maximum(d, np.exp(-(np.hypot(XX - (ax + u * dx), YY - (ay + u * dy)) / sg) ** 2))
    return d

def disquete(val, x, y, s, rotulo=.97, manter=None):
    """disquete 3,5": corpo escuro com borda, obturador, furo e etiqueta."""
    def caixa(x0, y0, x1, y1):
        return (XX >= x + s * x0) & (XX < x + s * x1) & (YY >= y + s * y0) & (YY < y + s * y1)
    corpo = caixa(0, 0, 1, 1) & ~((XX - x) + (y - YY) > s * .88)      # canto chanfrado
    if manter is not None: corpo &= manter
    val[corpo] = .16
    val[corpo & ~caixa(.03, .03, .97, .97)] = .5
    val[corpo & caixa(.26, 0, .74, .34)] = .72
    val[corpo & caixa(.56, .06, .66, .27)] = .05
    val[corpo & caixa(.14, .47, .86, .96)] = rotulo
    val[corpo & caixa(.2, .56, .8, .58)] = .3                         # linhas da etiqueta
    val[corpo & caixa(.2, .66, .7, .68)] = .3

# ---------- esqueleto ----------
def nrm(v): return v / (np.linalg.norm(v) + 1e-9)
V = lambda *a: np.array(a, float)
def clav(s): return V(s * .03, 1.48, .03), V(s * .17, 1.49, -.01), V(s * .075, 1.66, .02)   # cabeça, ponta certa, ponta errada

def esqueleto(fix=0.0, sobra=0.3):
    """ossos (cabeça, ponta, tag). fix: 0 clavícula para cima, 1 corrigida. sobra: quanto o osso do dedo passa do dedo."""
    ossos, dedos = [], []
    J = dict(pelvis=V(0, 1.0, 0), spine=V(0, 1.18, .01), chest=V(0, 1.36, 0), neck=V(0, 1.52, -.01),
             head=V(0, 1.6, 0), top=V(0, 1.8, .01))
    for a, b in [("pelvis", "spine"), ("spine", "chest"), ("chest", "neck"), ("neck", "head"), ("head", "top")]:
        ossos.append((J[a], J[b], "corpo"))
    for s in (1, -1):
        c0, certo, errado = clav(s)
        ossos.append((c0, errado + (certo - errado) * sm(fix), "clav"))
        sh, el, wr, hd = V(s * .17, 1.49, -.01), V(s * .42, 1.31, -.02), V(s * .64, 1.15, .03), V(s * .72, 1.10, .04)
        ossos += [(sh, el, "braco"), (el, wr, "braco"), (wr, hd, "mao")]
        dd = nrm(hd - wr); per = nrm(np.cross(dd, V(0, 0, 1))); bx = nrm(np.cross(dd, per))
        for k, Lm in enumerate([.08, .09, .085, .07]):
            off = k - 1.5
            base = hd + per * off * .019
            dr = nrm(dd + per * off * .12 - bx * .08 * s)
            pts = [base]; acc = 0
            for frac in (.45, .32, .23):
                acc += frac; pts.append(base + dr * Lm * (1 + sobra) * acc)
            for i in range(3): ossos.append((pts[i], pts[i + 1], "dedo"))
            dedos.append((base, base + dr * Lm, pts[-1], s))
        tb = wr + dd * .03 - per * .028
        td = nrm(dd * .6 - per * .8 + V(0, 0, .3))
        m1 = tb + td * .04 * (1 + sobra)
        ossos += [(tb, m1, "dedo"), (m1, tb + td * .065 * (1 + sobra), "dedo")]
        hp, kn, an, to = V(s * .1, .98, 0), V(s * .12, .53, .02), V(s * .13, .09, 0), V(s * .13, .02, .12)
        ossos += [(J["pelvis"], hp, "corpo"), (hp, kn, "perna"), (kn, an, "perna"), (an, to, "perna")]
    return ossos, dedos

class Cam:
    def __init__(s, yaw, pitch, dist, alvo, f=1150, cx=W / 2, cy=H / 2):
        y, p = math.radians(yaw), math.radians(pitch)
        fwd = np.array([-math.sin(y) * math.cos(p), -math.sin(p), -math.cos(y) * math.cos(p)])
        s.pos = np.array(alvo, float) - fwd * dist
        s.r = nrm(np.cross(fwd, [0, 1, 0])); s.u = np.cross(s.r, fwd); s.fw = fwd
        s.f, s.cx, s.cy = f, cx, cy
    def __call__(s, p):
        v = np.asarray(p) - s.pos
        z = max(1e-3, v @ s.fw)
        return (s.cx + s.f * (v @ s.r) / z, s.cy - s.f * (v @ s.u) / z, z)

def osso(d, cam, h, t, cor, w=2):
    """osso octaédrico, como o do Blender."""
    L = np.linalg.norm(t - h)
    if L < 1e-6: return
    ax = (t - h) / L
    u = nrm(np.cross(ax, [0, 0, 1] if abs(ax[2]) < .9 else [1, 0, 0])); v = np.cross(ax, u)
    m = h + ax * L * .18; r = min(.1 * L, .03)
    anel = [cam(m + u * r), cam(m + v * r), cam(m - u * r), cam(m - v * r)]
    H2, T2 = cam(h), cam(t)
    for i in range(4):
        a = anel[i]
        d.line([H2[:2], a[:2]], fill=cor, width=w); d.line([a[:2], T2[:2]], fill=cor, width=w)
        d.line([a[:2], anel[(i + 1) % 4][:2]], fill=cor, width=w)
    rr = min(6, max(2, 3.5 * cam.f / H2[2] * .01))
    d.ellipse([H2[0] - rr, H2[1] - rr, H2[0] + rr, H2[1] + rr], outline=cor, width=w)

def desenhar_esq(d, cam, fix, sobra, so_sup=False, carne=True, piscar=1.0, so_mao=False):
    ossos, dedos = esqueleto(fix, sobra)
    if carne:  # dedo "de malha" por baixo, para ver onde o osso passa
        for base, tip, btip, s in dedos:
            if so_mao and s < 0: continue
            a, b = cam(base), cam(tip)
            wd = max(2, int(cam.f * .018 / a[2]))
            d.line([a[:2], b[:2]], fill=(46, 43, 50), width=wd)
            d.ellipse([b[0] - wd / 2, b[1] - wd / 2, b[0] + wd / 2, b[1] + wd / 2], fill=(46, 43, 50))
    for h, t, tag in ossos:
        if so_sup and tag == "perna": continue
        if so_mao and (tag not in ("mao", "dedo") or h[0] < 0): continue
        errado = (tag == "clav" and fix < .99)
        osso(d, cam, h, t, At if (errado and piscar > .5) else Pt, 3 if errado else 2)
    if sobra > .005:
        for base, tip, btip, s in dedos:
            if so_mao and s < 0: continue
            a, b = cam(tip), cam(btip)
            d.line([a[:2], b[:2]], fill=At, width=max(3, int(cam.f * .006 / a[2])))
    return ossos, dedos

# esqueleto de frente em baixa (cena 2) e silhueta do corpo ("malha" vazia)
CX2, CY2, ESC2 = 960, 1010, 470
def p2(x, y, cx=CX2, cy=CY2, esc=ESC2): return ((cx + x * esc) / CEL, (cy - y * esc) / CEL)
OSS2 = [(p2(h[0], h[1]), p2(t[0], t[1]), tag) for h, t, tag in esqueleto(0, .3)[0]]
_rg = np.random.RandomState(11); N2 = len(OSS2)
DL2, FX2, FA2, FY2 = _rg.rand(N2) * .3, _rg.uniform(-1, 1, N2), _rg.uniform(-.3, .3, N2), _rg.rand(N2) * 4
CHAO = 252

def silhueta(cx=CX2, cy=CY2, esc=ESC2):
    caps = [((0, 1.0), (0, 1.45), .13), ((0, 1.45), (0, 1.56), .05), ((0, 1.68), (0, 1.68), .1)]
    for s in (1, -1):
        caps += [((s * .17, 1.47), (s * .42, 1.31), .05), ((s * .42, 1.31), (s * .64, 1.15), .04), ((s * .64, 1.15), (s * .78, 1.08), .035),
                 ((s * .1, .98), (s * .12, .53), .075), ((s * .12, .53), (s * .13, .09), .055), ((s * .13, .09), (s * .13, .02), .04)]
    dist = np.full((LH, LW), 1e9, np.float32)
    for a, b, r in caps:
        (ax, ay), (bx, by) = p2(*a, cx, cy, esc), p2(*b, cx, cy, esc)
        dx, dy = bx - ax, by - ay
        u = np.clip(((XX - ax) * dx + (YY - ay) * dy) / (dx * dx + dy * dy + 1e-6), 0, 1)
        dist = np.minimum(dist, np.hypot(XX - (ax + u * dx), YY - (ay + u * dy)) - r * esc / CEL)
    return np.where(dist < 0, .2, 0) + np.where(np.abs(dist) < 1.0, .32, 0)
SIL2 = silhueta()

def ossos_cena2(t):
    """ossos crescendo, desabando no chão e tentando se levantar."""
    segs = []
    rev = seg(t, 3.9, 6.0)
    for i, (a0, b0, tag) in enumerate(OSS2):
        p = cl(rev * N2 - i)
        if p <= 0: continue
        a0 = np.array(a0); b0 = a0 + (np.array(b0) - a0) * p
        a, b = a0, b0
        tau = seg(t, 6.2 + DL2[i], 6.65 + DL2[i])
        if tau > 0:
            c = (a0 + b0) / 2; L = np.linalg.norm(b0 - a0)
            cf = np.array([240 + (c[0] - 240) * .55 + FX2[i] * 22, CHAO - FY2[i]])
            hv = np.array([math.cos(FA2[i]), math.sin(FA2[i])]) * L / 2
            e = tau * tau                                    # cai acelerando, como gravidade
            a = a0 + (cf - hv - a0) * e; b = b0 + (cf + hv - b0) * e
            if 7.4 < t < 8.23:                               # tenta se levantar e não consegue
                lev = .14 * abs(math.sin((t - 7.4) * 11 + i * .7)) * sm(seg(t, 7.4, 7.7))
                a = a + (a0 - a) * lev; b = b + (b0 - b) * lev
        segs.append((a[0], a[1], b[0], b[1], 1.3 if tag == "dedo" else 2.6))
    return dens_segs(segs) if segs else np.zeros((LH, LW), np.float32)

# miniaturas dos cards da cena 3 (o que já aconteceu no vídeo)
def mini_esq(cx, cy, esc):
    return [(*p2(h[0], h[1], cx, cy, esc), *p2(t[0], t[1], cx, cy, esc), 1.1) for h, t, tag in esqueleto(0, .3)[0] if tag != "dedo"]

# ---------- quadro ----------
def quadro(t):
    a = np.empty((H, W, 3), np.uint8); a[:] = F
    post = []   # desenhos PIL por cima

    # §01 tokens do Diogo acabaram: pilha de tokens que se esvazia ------
    if t < 3.57:
        k = eo(seg(t, 0, .5))
        val = campo(t, 1.3) ** 1.8 * .32 * k * (1 - seg(t, 2.41, 3.3) * .6)
        N, gone = 14, seg(t, 1.43, 2.41) * 13
        for i in range(N):
            idx_topo = N - 1 - i
            q = cl(gone - idx_topo)                       # 0 inteira ... 1 sumiu
            if q >= 1: continue
            cai = 1 - eo(seg(t, i * .05, i * .05 + .3))   # empilha caindo do alto
            cy = 205 - i * 8 - cai * 240 - q * 40
            tilt, kk = .34, 1 - q
            if i == 0 and t > 2.41:                       # o último gira e some
                tilt = .34 * abs(math.cos((t - 2.41) * 7 * (1 - .6 * seg(t, 2.41, 3.4)))) + .02
                kk = 1 - seg(t, 3.0, 3.5)
            if kk > 0: moeda(val, 240, cy, 46, tilt, 7, kk)
        a = up(tri(val))
        post.append(lambda d, im: grid(d, seg(t, 0, .9)))

    # §02 não consegue gerar um esqueleto: ossos caem da malha vazia ----
    elif t < 9.93:
        dens = ossos_cena2(t)
        imp = math.exp(-(t - 8.23) * 5) if t >= 8.23 else 0     # impacto no "esqueleto"
        sil = SIL2 * eo(seg(t, 3.57, 3.95)) * (1 + 1.5 * imp)
        if t > 8.23: sil = sil * (0.75 + .25 * (int(t * 12) % 3 != 0))
        val = np.maximum(sil, dens * .95) + campo(t, .8) ** 3 * .08
        a = up(tri(val))
        g = seg(t, 5.6, 6.2) * (int(t * 15) % 3 == 0) * .4 + imp * .9
        a = falhar(a, g, int(t * 30))
        post.append(lambda d, im: grid(d))

    # §03 qual vai ser o próximo episódio: fileira de episódios + vazio --
    elif t < 14.03:
        cw, ch, passo, y0 = 150, 94, 180, 88
        off = eo(seg(t, 9.93, 11.9)) * (4 * passo + 60 - (240 - cw / 2))
        val = np.zeros((LH, LW), np.float32); card = np.zeros((LH, LW), bool)
        caixas = []
        for i in range(5):
            x0 = 60 + i * passo - off
            caixas.append(x0)
            if i == 4 or x0 > LW or x0 + cw < 0: continue
            r = (XX >= x0) & (XX < x0 + cw) & (YY >= y0) & (YY < y0 + ch)
            tmp = np.zeros((LH, LW), np.float32)
            if i == 0:
                for j in range(5): moeda(tmp, x0 + 75, y0 + 66 - j * 8, 34, .34, 6)
            elif i == 1:
                tmp = np.maximum(silhueta(x0 * CEL + 300, (y0 + ch) * CEL - 16, 190) * .8, dens_segs([(x0 + 30 + j * 13, y0 + 86 - (j % 2) * 3, x0 + 55 + j * 12, y0 + 88 - (j % 3), 1.6) for j in range(7)]) * .95)
            elif i == 2:
                tmp = campo(t + 3, 1.4, 2.5) ** 1.5 * .9
            else:
                tmp = dens_segs(mini_esq(x0 * CEL + 300, (y0 + ch) * CEL - 16, 190)) * .95
            val[r] = tmp[r]; card |= r
        a = np.where(up(card)[..., None], up(tri(val)), P).astype(np.uint8)
        q4 = (caixas[4] * CEL, y0 * CEL, (caixas[4] + cw) * CEL, (y0 + ch) * CEL)
        if t >= 11.93:   # o "?" ferve dentro do card vazio (limiar muda 3x por segundo)
            m = Image.new("L", (W, H), 0)
            ImageDraw.Draw(m).text(((q4[0] + q4[2]) / 2, (q4[1] + q4[3]) / 2 + 10), "?",
                                   font=ImageFont.truetype(os.path.join(FONTES, "BigShouldersDisplay-Black.ttf"), 340), fill=255, anchor="mm")
            mm = np.asarray(m) > 127
            if t > 12.3: mm = mm & (up(campo(int(t * 3) * 1.7, 1, 2.2)) * .9 + .3 > TH_2)
            a[mm] = A
        p3 = seg(t, 13.0, 13.9)
        if p3 > 0:  # troca de tela por dither, varrendo da esquerda para a direita
            a[np.broadcast_to((XF / W) * .6 + .4 * TH_2 < p3 * 1.4 - .2, (H, W))] = F
        def pos3(d, im):
            grid(d, 1, GP, Ft)
            for i, x0 in enumerate(caixas):
                bb = [x0 * CEL, y0 * CEL, (x0 + cw) * CEL, (y0 + ch) * CEL]
                if i < 4: d.rectangle(bb, outline=Ft, width=4)
                else:
                    for e in [((bb[0], bb[1]), (bb[2], bb[1])), ((bb[2], bb[1]), (bb[2], bb[3])), ((bb[2], bb[3]), (bb[0], bb[3])), ((bb[0], bb[3]), (bb[0], bb[1]))]:
                        tracejado(d, *e, Ft, 4, 16)
            if p3 > 0:  # o que a varredura já cobriu fica escuro de novo
                ar = np.array(im); fr = np.broadcast_to((XF / W) * .6 + .4 * TH_2 < p3 * 1.4 - .2, (H, W)); ar[fr] = F
                im.paste(Image.fromarray(ar))
        post.append(pos3)

    # §04 desalinhamento: clavículas para cima, ossos passando dos dedos --
    elif t < 22.65:
        a = up(duo(campo(t, .5) ** 3 * .22, F, A))
        def pos4(d, im):
            grid(d)
            pisc = 1.0 if int(t * 4) % 4 else 0.0
            if t < 15.89:      # plano aberto, câmera girando devagar
                c = Cam(-28 + 14 * seg(t, 14.03, 15.89), 6, 2.9, (0.0, 1.2, 0))
                desenhar_esq(d, c, 0, .3, piscar=pisc)
                if t >= 15.09:  # anéis marcando onde está errado
                    for s in (1, -1):
                        o = c(clav(s)[0]); R = 26 + 10 * eo(seg(t, 15.09, 15.4))
                        d.ellipse([o[0] - R, o[1] - R - 30, o[0] + R, o[1] + R - 30], outline=Pt, width=2)
            elif t < 19.99:    # clavículas de perto
                c = Cam(-12 + 18 * seg(t, 15.89, 19.99), 4, 1.05, (0.0, 1.5, 0), f=1250, cy=600)
                desenhar_esq(d, c, 0, .3, carne=False, so_sup=True)
                for s in (1, -1):
                    c0, certo, errado = clav(s)
                    h2, ce, er = c(c0), c(certo), c(errado)
                    if t >= 18.43:
                        q = eo(seg(t, 18.43, 19.4))
                        tracejado(d, h2[:2], (h2[0] + (ce[0] - h2[0]) * q, h2[1] + (ce[1] - h2[1]) * q), Pt, 2)
                    if t >= 18.9:
                        a1 = math.degrees(math.atan2(er[1] - h2[1], er[0] - h2[0])); a2 = math.degrees(math.atan2(ce[1] - h2[1], ce[0] - h2[0]))
                        lo, hi = sorted([a1, a2])
                        if hi - lo > 180: lo, hi = hi, lo + 360
                        R = 90
                        d.arc([h2[0] - R, h2[1] - R, h2[0] + R, h2[1] + R], lo, lo + (hi - lo) * eo(seg(t, 18.9, 19.4)), fill=Pt, width=2)
                    if t >= 17.51:   # seta subindo junto da ponta errada
                        yy = er[1] - 40 - 14 * eo(seg(t, 17.51, 17.8))
                        d.line([(er[0], er[1] - 16), (er[0], yy)], fill=At, width=3)
                        d.polygon([(er[0] - 9, yy + 6), (er[0] + 9, yy + 6), (er[0], yy - 10)], fill=At)
            else:              # mão de perto: osso passa do dedo
                hd = V(.72, 1.10, .04)
                c = Cam(-6 + 10 * seg(t, 19.99, 22.65), 8, .34 - .04 * seg(t, 19.99, 22.65), hd + V(.03, -.01, 0), f=1300, cy=560)
                _, dedos = desenhar_esq(d, c, 0, .3, so_mao=True)
                for base, tip, btip, s in dedos:
                    if s == 1 and t >= 21.53:
                        b = c(tip)
                        d.ellipse([b[0] - 7, b[1] - 7, b[0] + 7, b[1] + 7], outline=Pt, width=2)
        post.append(pos4)

    # §05 não salvei alterações: disquetes em cascata, o da frente se desfaz
    elif t < 24.09:
        val = campo(t, 2) ** 2 * .2
        n = min(10, 1 + int(max(0, t - 22.99) * FPS))
        for i in range(n):
            x, y = 150 + i * 9, 62 + i * 7
            frente = (i == n - 1)
            q = seg(t, 23.45, 24.0) if frente else 0
            manter = None
            if q > 0: manter = ((XX - x) / 90) * .7 + TH_LR * .3 > q * 1.25 - .15   # vento da esquerda
            disquete(val, x, y, 90, .5 if (frente and t > 23.33) else .97, manter)
        a = up(tri(val))
        if t > 23.45: a = falhar(a, seg(t, 23.45, 24.0) * .5, int(t * 30))
        post.append(lambda d, im: grid(d))

    # §06 corrigiria esses eixos antes de mexer nas animações -----------
    else:
        fim = seg(t, 27.35, 27.9)
        a = up(duo(campo(t, .5) ** 3 * .2 * (1 - fim), F, A))
        def pos6(d, im):
            grid(d, 1 - fim)
            if fim >= .5:
                d.rectangle([W / 2 - 14, H / 2 - 14, W / 2 + 14, H / 2 + 14], fill=At)
                return
            fix = eo(seg(t, 24.95, 25.6)); sob = .3 * (1 - eo(seg(t, 25.3, 25.9)))
            c = Cam(10 * math.sin(t * .4), 4, 2.15, (0, 1.25, 0))
            desenhar_esq(d, c, fix, sob)
            for s in (1, -1):  # gizmo de eixos na clavícula
                c0, certo, errado = clav(s)
                y_ax = nrm(errado + (certo - errado) * sm(fix) - c0); x_ax = nrm(np.cross(y_ax, [0, 0, 1])); z_ax = np.cross(x_ax, y_ax)
                o = c(c0)
                for ax in (x_ax, y_ax, z_ax):
                    e = c(c0 + ax * .07)
                    d.line([o[:2], e[:2]], fill=Pt, width=2)
                if 25.6 < t < 26.6:  # pulso quando o eixo encaixa
                    R = 10 + 160 * eo(seg(t, 25.6, 26.6))
                    d.ellipse([o[0] - R, o[1] - R, o[0] + R, o[1] + R], outline=Pt, width=max(1, int(3 * (1 - seg(t, 25.6, 26.6)))))
        post.append(pos6)

    im = Image.fromarray(np.ascontiguousarray(a))
    for fn in post:
        fn(ImageDraw.Draw(im), im)
    a = np.asarray(im).astype(np.int16) + GRAO[int(t * FPS) % 6]
    return np.clip(a, 0, 255).astype(np.uint8)

if __name__ == "__main__":
    if sys.argv[1] == "--quadros":
        os.makedirs(os.path.join(AQUI, "quadros"), exist_ok=True)
        for s in sys.argv[2:]:
            Image.fromarray(quadro(float(s))).save(os.path.join(AQUI, "quadros", f"q_{float(s):05.2f}.png"))
        sys.exit()
    audio, saida = sys.argv[1], sys.argv[2]
    n = int(DUR * FPS)
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                           "-i", "-", "-i", audio, "-map", "0:v", "-map", "1:a",
                           "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-tune", "grain",
                           "-af", "loudnorm=I=-14:TP=-1:LRA=11", "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
                           "-t", str(DUR), "-movflags", "+faststart", saida], stdin=subprocess.PIPE)
    for i in range(n):
        ff.stdin.write(quadro(i / FPS).tobytes())
        if i % 60 == 0: print(f"{i}/{n}", flush=True)
    ff.stdin.close(); ff.wait()
    print("ok", saida)
