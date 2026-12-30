"""Segundo lote: comentario, ossos, template, biblia, cheiro."""
from cenas import *            # noqa: F401,F403
from cenas import _frusto      # noqa: F401


# ---------- 5. comentário ----------
def _cartao_vazio(m, c, tam, alfa=1.0, sem=0):
    """Comentário sem texto: avatar e riscos."""
    w, h = tam
    m.quad(cheio(m), c, tam, modo=3, c0=ESCURO, alfa=0.92 * alfa)
    q = [(c[0] + u * w / 2, c[1] + v * h / 2, c[2]) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    m.linhas(q, OSSO, 1.4, 0.28 * alfa, fecha=True)
    x0, y0, z = c[0] - w / 2, c[1] + h / 2, c[2] - 0.01
    anel(m, (x0 + h * 0.27, y0 - h * 0.30, z), h * 0.14, OSSO, 2, 0.7 * alfa, eixo="z", n=20)
    e = m.escala(c)
    A = [(x0 + h * 0.55, y0 - h * 0.24, z)]
    B = [(x0 + h * 0.55 + w * (0.14 + 0.12 * acaso(sem)), y0 - h * 0.24, z)]
    for k in range(2 + int(acaso(sem + 5) * 2)):
        A.append((x0 + h * 0.55, y0 - h * (0.46 + 0.17 * k), z))
        B.append((x0 + h * 0.55 + (w - h * 0.85) * (0.35 + 0.65 * acaso(sem * 3 + k)), y0 - h * (0.46 + 0.17 * k), z))
    m.segmentos(A, B, OSSO, max(1.5, e * h * 0.055), 0.5 * alfa)


LINHAS_C = ["Mano porfavor mesmo pode botar", "o curupira a caipora e a iara", "porfavor assinado Rodrigo"]


def comentario(m, t, dur):
    """Chuva de comentários; o do Rodrigo; Iara e Curupira sobem, a Caipora ainda não."""
    ia, cu = bon(m, "iara"), bon(m, "curupira")
    cx = chaves(t, (0, -2.2), (5.0, 0.2), (6.2, 0.0), (7.3, 0.0), (8.3, -0.4), (12.5, 0.5), (14.6, 0.0), (dur, 0.0))
    cy = chaves(t, (0, 2.6), (5.0, 3.1), (6.2, 3.7), (7.2, 3.7), (8.3, 2.5), (14.8, 2.3), (dur, 1.75))
    cz = chaves(t, (0, -9.0), (5.0, -7.0), (6.2, -3.9), (7.2, -3.7), (8.3, -9.4), (14.8, -8.7), (dur, -4.9))
    al = (chaves(t, (0, 0.5), (5.0, 0.0), (dur, 0)), chaves(t, (0, 2.9), (5.0, 3.2), (6.2, 3.7), (7.2, 3.7), (8.3, 2.05), (14.8, 2.0), (dur, 1.35)), 0.5)
    m.camera((cx, cy, cz), al, 40)
    some = 1 - rampa(t, 14.9, 16.0)
    m.fundo(t, 0.36)
    m.grade(op=0.16)
    m.poeira(t)
    longe = 1 - 0.8 * rampa(t, 5.4, 6.4) - 0.2 * rampa(t, 7.4, 8.4)
    if longe > 0.01:
        L = []
        for i in range(54):
            v = 0.030 + 0.022 * acaso(i + 7)
            f = (acaso(i + 99) + t * v) % 1
            L.append((1.8 + 17 * acaso(i + 50), (acaso(i) - 0.5) * 24, f * 10.5 - 1.5, i, f))
        for z, x, y, i, f in sorted(L, reverse=True):
            _cartao_vazio(m, (x, y, z), (2.9, 0.95), longe * min(1, 6 * f, 6 * (1 - f)) * (1 - 0.65 * z / 19), i)
    # o comentário que pediu
    e = rampa(t, 5.0, 5.7)
    if e * some > 0:
        c = (0.0, 3.72 - 0.4 * (1 - e), 0.9)
        halo(m, c, 3.6, 0.32 * e * some, 0.8)
        cartao(m, c, (6.0, 1.75), 0, 0.97 * e * some, 0.8 * e * some)
        anel(m, (c[0] - 2.55, c[1] + 0.42, c[2] - 0.02), 0.22, OSSO, 3, 0.9 * e * some, eixo="z", n=32)
        esc = 0.36
        for k, l in enumerate(LINHAS_C):
            x = m.texto(l, "mono", 72)
            wm = esc * (x.width - 8) / x.height
            y = c[1] + 0.42 - 0.42 * k
            m.rotulo(l, (c[0] - 2.12, y, c[2] - 0.02), esc, fonte="mono", px=72, esp=0, alfa=e * some, ancora="left")
            for pal, a in (("iara", 7.85), ("curupira", 8.95), ("caipora", 10.65)):
                j = l.find(pal)
                if j >= 0 and t > a:
                    u = wm / len(l)
                    m.linhas([(c[0] - 2.08 + j * u, y - 0.17, c[2] - 0.03), (c[0] - 2.08 + (j + len(pal)) * u, y - 0.17, c[2] - 0.03)], m.acento, 6, some, prog=rampa(t, a, a + 0.3))
    # quem subiu
    for x, a, b, s, yaw in ((-2.8, 7.8, ia, 13.85, 0.35), (0.0, 8.95, cu, 14.35, 0.0)):
        if t < a - 0.3:
            continue
        r = rampa(t, a, a + 0.7)
        sai_ia = 1 - rampa(t, 14.9, 15.9) if b is ia else 1.0
        luz = rampa(t, s, s + 0.25)
        esc = rampa(t, 15.0, 16.2) if b is cu else 0.0
        halo(m, (x, 1.2, 0), 2.6, (0.25 * r + 0.35 * luz) * sai_ia * (1 - 0.35 * esc), 1.2)
        pedestal(m, (x, 0.02, 0), 0.95, r, alfa=0.8 * sai_ia * (1 - esc))
        b.pose("sing" if b is ia else "idle", t)
        b.desenhar((x, -2.3 * (1 - r), 0), alt=2.15, yaw=yaw, valor=mix(0.42 + 0.33 * luz, 0.03, esc), borda=mix(0.5, 1.0, esc), alfa=sai_ia, corta_y=0.0)
        if luz > 0 and sai_ia * (1 - esc) > 0:
            certo(m, (x + 0.95, 0.35, -0.6), 0.22, t, s, px=8, alfa=sai_ia * (1 - esc))
    if 10.4 < t < 13.6:                                             # a Caipora: lugar vazio
        r = rampa(t, 10.6, 11.1) * (1 - rampa(t, 12.7, 13.4))
        x = 2.8
        anel(m, (x, 0.02, 0), 0.95, OSSO, 2.2, 0.8 * r, traco=(0.16, 0.12))
        m.cantoneiras((x, 1.15, 0), (1.5, 2.1), 0, 0.3, 2.4, 0.8 * r)
        m.rotulo("?", (x, 1.15, 0), 1.7, fonte="impacto", px=240, alfa=0.55 * r)
        if t > 11.75:
            xis(m, (x, 1.15, -0.2), 0.85, t, 11.85, alfa=1 - rampa(t, 12.7, 13.3))


# ---------- 6. ossos ----------
def ossos(m, t, dur):
    """Várias câmeras em volta (enxerga o 3D) -> anima -> esqueleto osso a osso -> cabelo -> grito -> nado."""
    ia = bon(m, "iara")
    if t < 6.45:                                                    # enxergar e animar
        a = -0.5 + 0.10 * t
        m.camera((6.6 * math.sin(a), 2.5, -6.6 * math.cos(a)), (0, 1.15, 0), 40)
        amb(m, t, 0.38)
        halo(m, (0, 1.2, 0), 3.4, 0.45, 1.8)
        solta = rampa(t, 4.4, 5.0)
        for i in range(7):
            ang = i * 2 * PI / 7 + 0.18 * t
            e = rampa(t, 1.0 + 0.16 * i, 1.35 + 0.16 * i) * (1 - solta)
            if e > 0:
                o = (2.9 * math.cos(ang), 0.7 + 1.5 * acaso(i + 3), 2.9 * math.sin(ang))
                _frusto(m, o, (0, 1.15, 0), 0.42, OSSO, e, 2.4, raio=1 + 5.2 * rampa(t, 1.3 + 0.16 * i, 2.0 + 0.16 * i))
        v = rampa(t, 1.4, 3.0, vai)
        if t < 4.5:
            ia.pose("idle", 0.0)
            ia.arame((0, 0, 0), alt=2.3, yaw=0.3, c=m.acento, px=1.2, alfa=0.7, corta_y=2.5 * v)
            ia.desenhar((0, 0, 0), alt=2.3, yaw=0.3, valor=0.7, corta_cima=2.5 * v)
        else:                                                       # poses em sequência, cada vez mais à direita
            anda = rampa(t, 4.5, 5.75, lambda x: cl(x))
            for i in range(6):
                x = -2.9 + 1.16 * i
                xp = mix(-0.0, 2.9, anda) if i == 5 else x
                k = 1.0 if i == 5 else rampa(t, 4.6 + 0.2 * i, 4.9 + 0.2 * i)
                ia.pose("attack", 0.15 + (0.19 * i if i < 5 else 0.95 * anda + 0.5 * max(0, t - 5.75) * 0.3), laco=False)
                ia.desenhar((xp, 0, 0.18 * (5 - i)), alt=2.3, yaw=0.3, valor=0.40 + 0.06 * i, alfa=(1.0 if i == 5 else 0.24) * k)
        return
    if t < 12.95:                                                   # o esqueleto nasce
        u = t - 6.45
        a = chaves(t, (6.45, 0.55), (12.95, -0.45))
        d = chaves(t, (6.45, 6.2), (9.0, 5.2), (12.95, 4.5))
        m.camera((d * math.sin(a), 1.7, -d * math.cos(a)), (0, 1.12, 0), 40)
        amb(m, t, 0.36)
        halo(m, (0, 1.2, 0), 3.4, 0.4 + 0.25 * rampa(t, 12.2, 12.5), 1.8)
        apaga = rampa(t, 8.3, 9.1)
        ia.pose("idle", t)
        ia.desenhar((0, 0, 0), alt=2.3, yaw=0.15, valor=mix(0.7, 0.4, apaga), alfa=mix(1.0, 0.30, apaga))
        pg = rampa(t, 8.7, 12.2, lambda x: cl(x))
        if pg > 0:
            ia.ossos((0, 0, 0), alt=2.3, yaw=0.15, c=mix(OSSO, m.acento, 0.0), px=2.0, prog=pg)
        if t > 12.2:
            anel(m, (0, 2.4 * rampa(t, 12.2, 12.8), 0), 1.2, m.acento, 3, 0.9)
        pedestal(m, (0, 0.02, 0), 1.25, rampa(t, 6.5, 7.6))
        return
    if t < 15.98:                                                   # o cabelo
        d = chaves(t, (12.95, 3.6), (14.6, 2.5), (15.98, 2.2))
        a = chaves(t, (12.95, -0.95), (15.98, -1.45))
        m.camera((d * math.sin(a), 1.95, -d * math.cos(a)), (0.05, chaves(t, (12.95, 1.35), (14.6, 1.62), (15.98, 1.62)), 0), 40)
        amb(m, t, 0.36)
        halo(m, (0, 1.6, 0), 2.6, 0.5, 1.2)
        ia.pose("sing", (t - 12.95) * 1.1)
        fio = 1 - rampa(t, 14.4, 15.2)
        ia.desenhar((0, 0, 0), alt=2.3, yaw=0.0, valor=0.62, alfa=1 - 0.55 * fio, borda=0.7)
        ia.ossos((0, 0, 0), alt=2.3, yaw=0.0, px=2.0, alfa=0.9 * fio)
        return
    if t < 17.35:                                                   # o grito
        u = t - 15.98
        treme = 0.03 * rampa(t, 16.25, 16.35) * math.sin(t * 95)
        d = chaves(t, (15.98, 2.7), (16.5, 1.75), (17.35, 1.55))
        m.camera((d * 0.22 + treme, 1.98 + treme, -d), (0, 1.86, 0), 40)
        amb(m, t, 0.45)
        halo(m, (0, 1.8, 0), 2.4, 0.65, 1.0)
        ia.pose("scream", 0.35 + u * 0.55, laco=False)
        for i in range(5):
            k = (t - 16.28 - 0.14 * i) / 0.7
            if 0 < k < 1:
                anel(m, (0, 1.86, 0.25), 0.3 + 2.2 * sai(k), OSSO, 4 * (1 - k) + 1, 0.8 * (1 - k), eixo="z")
        ia.desenhar((0, 0, 0), alt=2.3, yaw=0.06, valor=0.66, borda=0.8)
        return
    u = t - 17.35                                                   # o nado
    m.camera((mix(-1.2, 0.8, u / 1.85), 1.7, -7.2), (mix(-0.6, 0.3, u / 1.85), 1.35, 0), 40)
    amb(m, t, 0.42, grade=0)
    x0 = mix(2.6, -2.9, sai(u / 1.85) * 0.5 + 0.5 * u / 1.85)
    halo(m, (x0, 1.4, 0), 3.2, 0.5, 1.5)
    for i in range(7, -1, -1):
        ia.pose("swim", t * 1.1 - 0.10 * i)
        ia.desenhar((x0 + 0.62 * i, 0.35 + 0.18 * math.sin(t * 2.2 - 0.35 * i), 0.15 * i), alt=2.3, yaw=PI / 2 - 0.25, valor=0.68, alfa=1.0 if i == 0 else 0.20 * (1 - i / 9))
    for i in range(34):
        f = (acaso(i) + t * (0.12 + 0.2 * acaso(i + 40))) % 1
        anel(m, ((acaso(i + 9) - 0.5) * 9, -0.6 + 4 * f, 0.5 + 2 * acaso(i + 70)), 0.03 + 0.05 * acaso(i + 5), OSSO, 1.6, 0.5 * math.sin(f * PI), eixo="z", n=14)


# ---------- 7. template ----------
def template(m, t, dur):
    """Três nomes diferentes, o mesmo corpo de Capelobo, e todos se mexendo igual."""
    ca = bon(m, "capelobo")
    donos = [("IARA", "iara", "#5A9CA8", "idle", 0.35), ("CURUPIRA", "curupira", "#D8704A", "idle", 0.0), ("CORPO-SECO", "corpo_seco", "#B8AC94", "idle", -0.3)]
    a = chaves(t, (0, -0.22), (2.9, -0.05), (dur, 0.30))
    d = chaves(t, (0, 7.6), (2.7, 8.4), (3.2, 8.0), (dur, 9.4))
    m.camera((d * math.sin(a), chaves(t, (0, 1.8), (3.0, 1.9), (dur, 3.3)), -d * math.cos(a)), (0, chaves(t, (0, 1.3), (dur, 0.95)), 0), 40)
    amb(m, t, 0.36)
    for i, (nome, arq, c, clipe, yaw) in enumerate(donos):
        x = -3.3 + 3.3 * i
        q = 2.80 + 0.14 * i                                         # troca de corpo
        cc = cor(c)
        claro = mix(cc, OSSO, 0.45)
        ent = rampa(t, 0.15 + 0.2 * i, 0.6 + 0.2 * i)
        fl = 1 - rampa(t, q, q + 0.35) if t > q else 0.0
        halo(m, (x, 1.2, 0), 2.6, 0.30 * ent + 0.6 * fl, 1.2, c=cc)
        ronda = rampa(t, 5.9, 6.8, vai)
        w = 0.9 * max(0.0, t - 6.0)
        px, pz = x + 0.55 * ronda * math.sin(w), -0.55 * ronda * (1 - math.cos(w))
        pedestal(m, (x, 0.02, 0), 1.15, ent)
        if ronda > 0:                                               # a mesma ronda para os três
            anel(m, (x, 0.03, -0.55), 0.55, cc, 5, 0.9, prog=rampa(t, 6.0, 7.6), ini=PI / 2)
        if t < q:
            b = bon(m, arq)
            b.pose(clipe, t)
            b.desenhar((x, 0, 0), alt=2.2, yaw=yaw, valor=0.10, borda=0.9, alfa=ent, c1=cc, c2=claro)
        else:
            ca.pose("idle", t * 1.0) if ronda < 0.05 else ca.pose("walk", t * 0.9)
            ca.desenhar((px, 0, pz), alt=2.05 * (1 + 0.10 * fl), yaw=0.25 - 0.55 * ronda * math.sin(w * 1.0), valor=0.62 + 0.6 * fl, borda=0.6, c1=cc, c2=claro)
        yw = math.atan2(m.cr[2], m.cr[0])
        m.rotulo(nome, (x, 2.78, 0), 0.40, fonte="monob", px=90, esp=0.10, alfa=ent, yaw=yw)


# ---------- 8. bíblia ----------
def _pagina(m, ang, larg, prof, y, c, alfa, borda=0.6, riscos=0, sem=0, px=1.6):
    """Folha presa na lombada (eixo z em x = 0). ang = 0 deitada à direita, PI deitada à esquerda."""
    d = np.array([math.cos(ang), math.sin(ang), 0.0]) * larg
    b = np.array([0.0, y, 0.0])
    q = np.stack([b + [0, 0, -prof], b + d + [0, 0, -prof], b + [0, 0, prof], b + d + [0, 0, prof]])
    m.quad(cheio(m), None, None, cantos=q, modo=3, c0=c, alfa=alfa)
    m.linhas([q[0], q[1], q[3], q[2]], OSSO, px, borda * alfa, fecha=True)
    if riscos:
        A, B = [], []
        for k in range(riscos):
            z = prof - 0.45 - k * (2 * prof - 0.8) / riscos
            A.append(b + d * 0.12 + [0, 0.01, z])
            B.append(b + d * (0.12 + 0.76 * (0.55 + 0.45 * acaso(sem + k * 3))) + [0, 0.01, z])
        m.segmentos(A, B, OSSO, 2.2, 0.35 * alfa)


def biblia(m, t, dur):
    """Livro que abre com o mundo em cima; por baixo da página, o que o jogador não vê; as linhas de missão e o fio do começo ao fim."""
    baixo = rampa(t, 7.6, 8.6, vai) * (1 - rampa(t, 9.0, 9.9, vai))
    sobe = rampa(t, 9.2, 10.2, vai)
    cx = chaves(t, (0, 2.6), (3.2, 0.6), (7.0, -2.2), (9.2, -1.0), (12.4, 0.5), (dur, 0.9))
    cy = mix(chaves(t, (0, 4.6), (3.2, 4.4), (7.4, 3.3), (9.2, 3.0), (10.4, 3.9), (dur, 4.1)), -2.7, baixo)
    cz = chaves(t, (0, -7.2), (3.2, -8.0), (7.4, -7.4), (8.6, -7.6), (10.4, -9.4), (dur, -10.2))
    m.camera((cx, cy, cz), (chaves(t, (0, 1.2), (2.4, 0.0), (dur, 0)), mix(0.45 + 1.25 * sobe, -0.75, baixo), 0.2), 40)
    m.fundo(t, mix(0.36, 0.5, baixo))
    if baixo < 0.5:
        m.grade(y=-0.06, op=0.16 * (1 - baixo) * (1 - 0.6 * sobe))
    m.poeira(t, centro=(0, 1.0, 2))
    halo(m, (0, 0.6 - 1.6 * baixo, 0), 4.6, 0.35 + 0.15 * baixo, 2.0)
    L, PZ = 3.7, 2.5
    capa = PI * rampa(t, 0.35, 1.5, vai)
    folhas = [PI * rampa(t, 0.95 + 0.17 * i, 1.95 + 0.17 * i, vai) for i in range(7)]
    monstros = [("iara", "swim_idle", -2.6, -0.6, 1.5), ("capelobo", "idle", -1.2, 0.7, 1.35), ("curupira", "idle", 0.35, -0.9, 1.35), ("corpo_seco", "idle", 1.6, 0.5, 1.6), ("mapinguari", None, 2.9, -0.5, 1.6), ("ipupiara", "idle", -0.2, 1.4, 1.4)]
    abre = rampa(t, 3.2, 4.8, vai)

    def embaixo():
        """O mundo de baixo: os bichos de cabeça para baixo, só contorno."""
        for i, (n, cl_, x, z, h) in enumerate(monstros):
            b = bon(m, n)
            if cl_:
                b.pose(cl_, t + i)
            M = b.matriz((x, -0.12, z), h * 1.15, 0.2 * math.sin(i * 2.2))
            M[1, :3] *= -1
            b.desenhar(M=M, valor=0.30 + 0.45 * rampa(t, 8.3, 8.8), borda=0.9)
    if cy < -0.05:
        q = np.array([[-L, 0, -PZ], [L, 0, -PZ], [-L, 0, PZ], [L, 0, PZ]], "f8")
        m.quad(cheio(m), None, None, cantos=q, modo=3, c0=ESCURO, alfa=0.97)
        m.linhas([q[0], q[1], q[3], q[2]], OSSO, 2.4, 0.8, fecha=True)
        embaixo()
        return
    # capa de trás, miolo direito, miolo esquerdo
    _pagina(m, 0.0, L + 0.12, PZ + 0.1, -0.05, cor("#1C1A1E"), 1.0, 0.7)
    if capa < PI * 0.5:
        for i in range(6):
            _pagina(m, 0.0, L, PZ, 0.02 + 0.045 * i, ESCURO, 1.0, 0.35, px=1.2)
    _pagina(m, 0.0, L, PZ, 0.02, ESCURO, 1.0, 0.6, 12, 3)
    for i in reversed(range(7)):
        if folhas[i] < PI * 0.5:
            _pagina(m, folhas[i], L, PZ, 0.04, ESCURO, 1.0, 0.6, 12, i * 20)
    if capa >= PI * 0.5:
        _pagina(m, capa, L + 0.12, PZ + 0.1, -0.05 if capa > 3.1 else 0.0, cor("#1C1A1E"), 1.0, 0.7)
    for i in range(7):
        if folhas[i] >= PI * 0.5:
            _pagina(m, folhas[i], L, PZ, 0.04, ESCURO, 1.0, 0.6, 12, i * 20 + 11)
    if capa < PI * 0.5:
        _pagina(m, capa, L + 0.12, PZ + 0.1, 0.30, cor("#1C1A1E"), 1.0, 0.8, px=2.4)
        if capa < 0.4:
            anel(m, (L * 0.55, 0.32, 0), 0.7, m.acento, 4, 0.9)
            m.linhas([(L * 0.55 - 0.7, 0.32, 0), (L * 0.55 + 0.7, 0.32, 0)], m.acento, 3, 0.7)
    # o mundo de cima levanta das páginas
    if abre > 0:
        r = 0.55 * math.sin(np.pi * abre) * 0 + abre
        fio = np.linspace(-PZ, PZ, 40)
        for o in (-0.24, 0.0, 0.24):
            m.linhas(np.stack([0.75 * np.sin(fio * 1.1 + 0.6) + o - 0.9, np.full(40, 0.06), fio], 1), m.acento, 3.5 - abs(o) * 4, 0.9, prog=abre)
        ap = 1 - 0.75 * sobe
        P = [("kit-embauba", -3.0, 1.5, 1.7), ("kit-arvorefina", -2.4, 0.4, 1.35), ("kit-sumauma", 2.9, 1.7, 2.3), ("kit-embauba", 1.9, 1.3, 1.6), ("kit-paxiuba", 3.2, 0.2, 1.7), ("kit-arvorefina", -3.2, -0.7, 1.25), ("kit-igapo", 1.1, 2.0, 1.3),
             ("scene-tapera", 1.7, -0.5, 0.95), ("rem-canoe", -0.75, -0.7, 0.16), ("lob-mascara2", -2.3, -1.6, 0.75), ("place-watchtowerframe", 3.0, -1.5, 1.2)]
        for i, (n, x, z, h) in enumerate(sorted(P, key=lambda p: -p[2])):
            e = rampa(t, 3.3 + 0.16 * i, 3.9 + 0.16 * i)
            if e > 0:
                o = obj(m, n)
                o.desenhar((x, 0.05, z), alt=h, yaw=0.5 * i, pitch=(1 - e) * PI / 2, valor=0.55 * ap + 0.25 * rampa(t, 6.6, 7.0) * ap, borda=0.5, limpa=i == 0)
    # linhas de missão: um tronco que abre em galhos e um fio que vai do começo ao fim
    if t > 9.5:
        ini, fim = np.array((-5.4, 1.9, 0.0)), np.array((5.4, 2.3, 0.0))
        nos = {}
        for i in range(5):
            for k in range(4):
                nos[i, k] = np.array((-3.0 + 2.0 * k, 0.95 + 0.62 * i + 0.22 * math.sin(i * 2 + k * 1.7), 0.4 * math.sin(i + k)))
        for i in range(5):
            P = [ini] + [nos[i, k] for k in range(4)] + [fim]
            c = []
            for a, b in zip(P, P[1:]):
                s = np.linspace(0, 1, 14)
                h = s * s * (3 - 2 * s)
                c.append(np.stack([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * h, a[2] + (b[2] - a[2]) * s], 1))
            c = np.concatenate(c)
            pg = rampa(t, 9.7 + 0.16 * i, 11.7 + 0.12 * i, vai)
            m.linhas(c, OSSO, 2.6, 0.6, prog=pg)
            for k in range(4):
                if pg > (k + 1) / 5:
                    anel(m, nos[i, k], 0.10, OSSO, 3, 0.95, eixo="z", n=20)
            if i == 2 and t > 12.6:                                 # do início até o fim
                q = rampa(t, 12.8, 14.6, vai)
                m.linhas(c, m.acento, 7, 1.0, prog=q)
                L_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))])
                x = [np.interp(q * L_[-1], L_, c[:, j]) for j in range(3)]
                halo(m, x, 1.1, 0.9, 0.0)
                m.pontos([x], OSSO, px=14)
        anel(m, ini, 0.2, OSSO, 4, rampa(t, 9.6, 9.9), eixo="z", n=28)
        anel(m, fim, 0.2 + 0.25 * rampa(t, 14.4, 14.8), OSSO, 4, rampa(t, 11.4, 11.8), eixo="z", n=28)


# ---------- 9. cheiro ----------
def cheiro(m, t, dur):
    """Balão de fala com riscos idênticos, batidos a máquina, fedendo."""
    m.camera((mix(-1.0, 0.5, t / dur), 2.0, mix(-7.6, -6.4, t / dur)), (0, 2.1, 0), 40)
    amb(m, t, 0.34)
    c = (0, 1.55, 0)
    verde = mix(m.acento, OSSO, 0.15)
    for i in range(9):                                              # o cheiro subindo
        x0 = -2.0 + 0.5 * i
        k = rampa(t, 0.55 + 0.05 * i, 1.7 + 0.05 * i)
        y = np.linspace(0, 1, 34)
        amp = 0.05 + 0.24 * y
        x = x0 + amp * np.sin(y * 7.0 - t * 3.2 + i * 1.3)
        P = np.stack([x, c[1] + 1.05 + 1.9 * y, np.full(34, 0.15)], 1)
        al = 0.75 * np.sin(np.clip(y * 1.05, 0, 1) * PI) ** 0.7
        m.segmentos(P[:-1], P[1:], verde, 5.0, al[1:] * (y[1:] <= k))
    cartao(m, c, (4.9, 2.0), 0, 0.97, 0.9, 2.6)
    m.quad(cheio(m), (-1.55, c[1] - 1.12, 0.0), (0.42, 0.42), roll=PI / 4, modo=3, c0=ESCURO)
    m.linhas([(-1.85, c[1] - 1.0, 0), (-1.55, c[1] - 1.42, 0), (-1.25, c[1] - 1.0, 0)], OSSO, 2.6, 0.9)
    m.linhas([(-1.83, c[1] - 1.0, -0.01), (-1.27, c[1] - 1.0, -0.01)], ESCURO, 5, 1.0)
    n = 4 * 9
    q = int(n * cl(t / 0.75 + 0.35))
    A, B = [], []
    for j in range(q):                                              # nove riscos iguais por linha
        x, y = -2.1 + 0.47 * (j % 9), c[1] + 0.62 - 0.42 * (j // 9)
        A.append((x, y, -0.02))
        B.append((x + 0.34, y, -0.02))
    m.segmentos(A, B, OSSO, 11, 0.85)
    if q < n:
        j = q
        x, y = -2.1 + 0.47 * (j % 9), c[1] + 0.62 - 0.42 * (j // 9)
        m.quad(cheio(m), (x + 0.1, y, -0.02), (0.14, 0.26), modo=3, c0=OSSO)
    for i in range(3):                                              # as moscas
        f = lambda s: (2.2 * math.sin(s * (1.9 + 0.5 * i) + i * 2) + 0.25 * math.sin(s * 11 + i), 2.7 + 0.55 * math.sin(s * (2.7 + 0.4 * i) + i) + 0.12 * math.sin(s * 14), -0.5 + 0.5 * math.cos(s * 2.1 + i))
        P = [f(t - 0.018 * j) for j in range(9)]
        al = rampa(t, 1.2 + 0.2 * i, 1.6 + 0.2 * i)
        m.segmentos(P[1:], P[:-1], OSSO, 2.0, al * np.linspace(0.6, 0.0, 8))
        p = np.array(P[0])
        bate = 0.10 * math.sin(t * 130 + i)
        for s in (-1, 1):
            m.linhas([p, p + [0.13 * s, 0.09 + bate, 0]], OSSO, 3.0, 0.7 * al)
        m.pontos([p], OSSO, px=13, alfa=al)
