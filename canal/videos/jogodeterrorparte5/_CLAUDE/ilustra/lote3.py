"""Terceiro lote: maos_em_volta, mao_braco, maos, maos_fecham, noites, pegadas, cego, arvore."""
from cenas import *            # noqa: F401,F403


# ---------- peças da água ----------
def braco_agua(m, a, b, t, alt=0.8, raio=0.20, alfa=1.0, prog=1.0, fios=9, gotas=160, c=None):
    """Braço de água: fios em espiral entre dois pontos, com gotas correndo. Devolve o ponto e a direção da ponta."""
    a, b = np.asarray(a, "f8"), np.asarray(b, "f8")
    s = np.linspace(0, cl(prog), 44)
    meio = lambda s: a + (b - a) * s[:, None] + np.outer(alt * 4 * s * (1 - s), [0, 1, 0]) + np.stack([0 * s, 0.07 * np.sin(s * 9 - t * 5), 0.09 * np.sin(s * 7 - t * 4)], 1)
    C = meio(s)
    d = b - a
    n = np.cross(d, [0, 1.0, 0])
    n = n / (np.linalg.norm(n) + 1e-9)
    u = np.cross(n, d / np.linalg.norm(d))
    for i in range(fios):
        f = i * 2 * PI / fios + s * 7 - t * 3.0
        r = raio * (1.15 - 0.35 * s) * (1 + 0.18 * np.sin(s * 14 + i - t * 6))
        P = C + np.outer(r * np.cos(f), n) + np.outer(r * np.sin(f), u)
        frente = 0.35 + 0.65 * (np.sin(f) > 0)
        m.segmentos(P[:-1], P[1:], c or (m.acento if i % 3 else OSSO), 2.4, alfa * 0.8 * frente[1:])
    k = np.arange(gotas)
    h = lambda q: np.modf(np.abs(np.sin((k + q) * 127.1 + 11.7)) * 43758.5453)[0]
    q = np.modf(h(1) + t * (0.35 + 0.4 * h(7)))[0]
    ok = q < prog
    P = meio(q) + np.outer((h(3) - 0.5) * raio * 3.4, n) + np.outer((h(5) - 0.5) * raio * 3.4, u)
    m.pontos(P[ok], OSSO, alfa=(alfa * (0.3 + 0.6 * h(9)))[ok], mundo=0.014)
    return C[-1], C[-1] - C[-2]


def bolhas(m, t, n, centro, vao, op=0.6, vel=0.18):
    for i in range(n):
        f = (acaso(i) + t * vel * (0.6 + acaso(i + 40))) % 1
        p = (centro[0] + (acaso(i + 9) - 0.5) * vao[0] + 0.12 * math.sin(t * 3 + i), centro[1] + (f - 0.5) * vao[1], centro[2] + (acaso(i + 70) - 0.5) * vao[2])
        anel(m, p, 0.03 + 0.07 * acaso(i + 5), OSSO, 1.8, op * math.sin(f * PI), eixo="z", n=14)


# ---------- 10. as mãos vêm do rio ----------
def maos_em_volta(m, t, dur):
    """Mãos sobem da água em volta da canoa, fecham em cima dela e puxam para baixo."""
    mao, eu, canoa = bon(m, "hand-river"), bon(m, "pesquisador"), obj(m, "rem-canoe")
    puxa = rampa(t, 3.85, 5.1, lambda x: cl(x) ** 2)
    a = chaves(t, (0, -0.5), (dur, 0.28))
    d = chaves(t, (0, 9.4), (2.6, 8.2), (dur, 6.9))
    m.camera((d * math.sin(a), chaves(t, (0, 3.6), (dur, 2.9)), -d * math.cos(a)), (0, 0.55, 0), 40)
    m.fundo(t, 0.42)
    m.poeira(t)
    halo(m, (0, 0.6, 0), 4.4, 0.42, 2.0)
    agua(m, t, y=0.0, n=520, larg=26, z0=-7, z1=14, op=0.6)
    ondas(m, (0, 0.01, 0), t, 0.5, 4.6, 6, 0.55, 2.0, m.acento, 2.4, 0.8)
    L = []
    for i in range(9):
        ang = i * 2 * PI / 9 + 0.35
        L.append((3.0 * math.sin(ang) * 1.05, 2.7 * math.cos(ang), ang, i))
    L.sort(key=lambda q: -((q[0] - m.cp[0]) * m.cf[0] + (q[1] - m.cp[2]) * m.cf[2]))

    def barco():
        y = 0.0 - 1.35 * puxa + 0.03 * math.sin(t * 2.2)
        rl = 0.06 * math.sin(t * 1.9) + 0.22 * rampa(t, 2.7, 3.6)
        canoa.desenhar((0, y - 0.20, 0), alt=0.86, yaw=1.15, roll=rl, valor=0.62, borda=0.6, corta_y=0.0)
        eu.pose("crouch", t)
        eu.desenhar((0, y + 0.02, 0), alt=1.9, yaw=0.55, roll=rl, valor=0.75, borda=0.7, limpa=False, corta_y=0.0)
    feito = False
    for x, z, ang, i in L:
        if not feito and (x - m.cp[0]) * m.cf[0] + (z - m.cp[2]) * m.cf[2] < (0 - m.cp[0]) * m.cf[0] + (0 - m.cp[2]) * m.cf[2]:
            barco()
            feito = True
        e = rampa(t, 0.55 + 0.13 * i, 1.7 + 0.13 * i)
        fecha = rampa(t, 2.55 + 0.05 * i, 3.4 + 0.05 * i, vai)
        k = 1 - 0.52 * fecha
        mao.pose("idle", t + i * 0.7, outro=("reach", 0.9, False), mistura=fecha)
        yaw = math.atan2(x, z)
        mao.desenhar((x * k, -2.0 * (1 - e) - 0.25 - 1.3 * puxa, z * k), alt=1.75, yaw=yaw, pitch=-0.75 * fecha, valor=0.62, borda=0.7, corta_y=0.0)
        if 0 < e < 1:
            ondas(m, (x, 0.01, z), t, 0.55 + 0.13 * i, 0.9, 2, 0.3, 0.9, OSSO, 2, 0.8)
    if puxa > 0.4:
        ondas(m, (0, 0.02, 0), t, 4.3, 3.6, 4, 0.16, 0.9, OSSO, 3.5, 1.0)


# ---------- 11. o braço de partícula ----------
def mao_braco(m, t, dur):
    """A mão com braço de verdade -> o braço se desfaz em água."""
    mao = bon(m, "hand-river")
    a = chaves(t, (0, -0.42), (dur, 0.45))
    d = chaves(t, (0, 5.0), (3.0, 6.2), (dur, 5.4))
    m.camera((d * math.sin(a), 1.4, -d * math.cos(a)), (0, chaves(t, (0, 1.75), (3.0, 1.1), (dur, 1.15)), 0), 40)
    amb(m, t, 0.4, y=-1.2)
    halo(m, (0, 1.4, 0), 3.4, 0.5, 1.6)
    some = rampa(t, 2.9, 5.0, vai)                                 # o braço sólido vai embora de baixo para cima
    base, pulso = -1.25, 1.02
    s = np.linspace(0, 1, 17)
    eixo = lambda s: np.stack([0.22 * np.sin(s * 2.4 + t * 0.7) * (1 - s), base + (pulso - base) * s, 0.12 * np.sin(s * 3 + t * 0.5) * (1 - s)], 1)
    raio = lambda s: 0.36 - 0.12 * s + 0.03 * np.sin(s * 9)
    nasce = rampa(t, 0.25, 1.5, vai)                              # desce do pulso
    C = eixo(s)
    ang = np.linspace(0, 2 * PI, 11)
    R = C[:, None, :] + raio(s)[:, None, None] * np.stack([np.cos(ang), 0 * ang, np.sin(ang)], 1)[None]
    vivo = (s > 1 - nasce) * np.clip((s - some * 1.15 + 0.12) / 0.12, 0, 1)
    A = np.concatenate([R[:, :-1].reshape(-1, 3), R[:-1].reshape(-1, 3)])
    B = np.concatenate([R[:, 1:].reshape(-1, 3), R[1:].reshape(-1, 3)])
    al = np.concatenate([np.repeat(vivo, 10), np.repeat(np.minimum(vivo[:-1], vivo[1:]), 11)])
    m.segmentos(A, B, OSSO, 2.0, 0.6 * al)
    # a água toma o lugar
    e = rampa(t, 2.9, 5.2, vai)
    if e > 0:
        n = 1500
        k = np.arange(n)
        h = lambda q: np.modf(np.abs(np.sin((k + q) * 127.1 + 311.7)) * 43758.5453)[0]
        q = np.modf(h(1) + t * (0.10 + 0.22 * h(2)))[0]
        fa = h(3) * 2 * PI + q * 9 - t * 1.6
        rr = raio(q) * (0.55 + 0.75 * h(4) ** 2) * (1 + 1.4 * (1 - q) ** 4)
        P = eixo(q) + np.stack([rr * np.cos(fa), 0 * q, rr * np.sin(fa)], 1)
        ok = (h(5) < e) & (q < some * 1.1 + 0.05)
        fren = 0.35 + 0.65 * (np.sin(fa) < 0)
        Q = P - np.stack([rr * np.sin(fa) * -0.12, 0 * q + 0.09, rr * np.cos(fa) * 0.12], 1)
        cores = np.where((h(6) < 0.35)[:, None], np.array(OSSO), np.array(m.acento) * 1.15)
        m.segmentos(P[ok], Q[ok], cores[ok], 2.6, (0.9 * fren * np.sin(np.clip(q, 0.02, 1) * PI) ** 0.4)[ok])
        for i in range(3):
            ondas(m, (eixo(np.array([0.0]))[0][0], base + 0.02, 0), t + 1.2 * i, 3.0, 2.2, 6, 0.6, 1.8, m.acento, 2, 0.5 * e)
    mao.pose("idle", t * 0.9)
    mao.desenhar((0, 0.62, 0), alt=1.9, yaw=0.15 * math.sin(t * 0.6), valor=0.64, borda=0.7, corta_y=0.98)


# ---------- 12. a mão leva ao fundo do rio ----------
def maos(m, t, dur):
    """Você cai; do rio mais próximo sai a mão num braço de água, agarra, arrasta, leva ao fundo; escuro."""
    mao, eu = bon(m, "hand-river"), bon(m, "pesquisador")
    RIO = -3.4                                                     # margem
    desce = rampa(t, 10.35, 12.6, vai)
    if t < 10.35:
        cx = chaves(t, (0, 2.9), (1.8, 2.2), (4.2, -0.6), (6.3, -1.4), (8.0, -0.4), (10.35, -3.6))
        cy = chaves(t, (0, 1.9), (1.8, 2.0), (4.4, 4.6), (7.0, 3.6), (10.35, 2.3))
        cz = chaves(t, (0, -4.6), (1.8, -4.4), (4.4, -10.2), (7.0, -8.6), (10.35, -6.4))
        al = (chaves(t, (0, 2.2), (1.8, 2.2), (4.2, -1.2), (6.3, -1.8), (8.0, -0.8), (10.35, -4.8)), chaves(t, (0, 1.0), (1.8, 0.5), (10.35, 0.3)), 0)
        m.camera((cx, cy, cz), al, 40)
        amb(m, t, 0.36, grade=0)
        # chão de um lado, rio do outro
        g = np.arange(0, 12) * 1.4 + RIO + 0.6
        zz = np.arange(-5, 9) * 1.4
        r = lambda x, z: 0.20 * np.clip(1 - np.hypot(x - 1.0, z - 1.0) / 13, 0, 1)
        A = [(x, 0, z0) for x in g for z0 in zz[:-1]] + [(x0, 0, z) for z in zz for x0 in g[:-1]]
        B = [(x, 0, z0 + 1.4) for x in g for z0 in zz[:-1]] + [(x0 + 1.4, 0, z) for z in zz for x0 in g[:-1]]
        A, B = np.array(A), np.array(B)
        m.segmentos(A, B, OSSO, 1.3, r(A[:, 0], A[:, 2]))
        z = np.linspace(-9, 15, 90)
        margem = lambda k: np.stack([RIO + 0.28 * np.sin(z * 0.9 + 0.5) + 0.12 * np.sin(z * 2.3) - k, 0 * z, z], 1)
        achou = rampa(t, 3.9, 4.6)
        m.linhas(margem(0), mix(OSSO, m.acento, achou), 3 + 2 * achou, 0.9)
        m.linhas(margem(0.16), m.acento, 1.6, 0.6)
        agua(m, t, y=-0.02, n=420, larg=11, z0=-7, z1=14, op=0.65 + 0.3 * achou, centro=RIO - 5.9)
        # quem morreu
        cai = rampa(t, 1.05, 1.5, lambda x: cl(x) ** 2)
        pega = 7.55
        arr = rampa(t, 8.25, 10.25, lambda x: cl(x) ** 1.6)
        x = 2.2 + (RIO - 3.4 - 2.2) * arr
        eu.pose("idle", min(t, 1.1))
        halo(m, (x + 1.3 * cai, 0.6, 0), 2.2, 0.40, 1.2)
        if arr > 0:                                                # rastro no chão
            m.linhas([(4.4, 0.01, 0), (max(x + 2.2, RIO), 0.01, 0)], OSSO, 7, 0.35)
        eu.desenhar((x + 0.55 * cai, 0.16 * cai - 0.25 * rampa(t, 9.6, 10.2), 0), alt=1.8, yaw=0.0, roll=0.0 - cai * PI / 2 * 0.96, valor=0.72, borda=0.7)
        if 1.5 < t < 4.4:
            ondas(m, (2.9, 0.02, 0), t, 1.45, 1.6, 3, 0.28, 1.0, OSSO, 2.4, 0.9)
        if 1.7 < t < 3.9:                                          # ou é transportado: a marca em volta
            anel(m, (2.9, 0.03, 0), 1.35, m.acento, 3, 0.9 * (1 - rampa(t, 3.5, 3.9)), prog=rampa(t, 1.8, 2.7), traco=(0.22, 0.12))
        if 3.3 < t < 7.6:                                          # distância até o rio mais próximo
            m.linhas([(2.0, 0.03, 0), (RIO + 0.2, 0.03, 0)], OSSO, 4, 0.9 * (1 - rampa(t, 7.0, 7.5)), prog=rampa(t, 3.4, 4.5, vai), traco=(0.24, 0.16))
        if t > 5.3:
            nasce = rampa(t, 5.4, 6.3)
            vaio = rampa(t, 6.35, pega, vai)
            hx = mix(RIO - 1.7, 2.62, vaio) if t < pega else x + 0.42
            hy = mix(0.55, 0.42, vaio) + 1.0 * math.sin(vaio * PI)
            orig = np.array((RIO - 1.9, -0.1, 0.0))
            ondas(m, (RIO - 1.9, 0.0, 0), t, 5.35, 2.0, 12, 0.42, 1.2, OSSO, 2.4, 0.9)
            if vaio > 0.02 or t > pega:
                braco_agua(m, orig, (hx - 0.35, hy, 0), t, 0.9 * math.sin(max(vaio, 0.25) * PI * 0.75) * (1 - 0.6 * arr), 0.24, nasce)
            fecha = rampa(t, pega - 0.12, pega + 0.16)
            mao.pose("idle", t, outro=("reach", 1.0, False), mistura=fecha)
            deita = rampa(t, 6.2, 6.9, vai)
            M = mao.matriz((hx - 1.2 * deita, (hy - 0.05) * deita + (-1.75 + 1.5 * nasce) * (1 - deita), 0), 1.65, 0.25, 0.0, -PI / 2 * deita)
            mao.desenhar(M=M, valor=0.62, borda=0.8, corta_y=-0.02)
            if pega < t < pega + 0.9:
                ondas(m, (hx + 0.4, 0.3, 0), t, pega, 1.4, 2, 0.1, 0.5, OSSO, 5, 1.0)
        m.pos["escuro"] = 0.0
        return
    # debaixo d'água: a luz da superfície vai ficando longe
    u = t - 10.35
    y = -0.6 - 7.5 * rampa(t, 10.35, 14.6, lambda x: cl(x) ** 1.15)
    m.camera((1.5 * math.sin(0.4 + u * 0.22), y - 0.7, -4.7), (0, y + 0.55, 0), 44, giro=0.05 * math.sin(u))
    m.fundo(t, 0.5 * (1 - 0.35 * desce), foco=(0.5, 0.75))
    luz = 1 - 0.62 * rampa(t, 10.8, 14.0)
    m.luz((0, 1.2, 3), 6.5, op=0.85 * luz)
    for i in range(9):                                              # raios que entram na água
        x = -3.6 + 0.9 * i + 0.3 * math.sin(t * 0.7 + i)
        m.linhas([(x * 0.6, 0.8, 2.5), (x * 1.7, y - 4, 4.5)], m.acento, 9, 0.16 * luz)
    agua(m, t, y=0.0, n=260, larg=20, z0=-4, z1=11, op=0.9 * luz)
    bolhas(m, t, 46, (0, y + 0.6, 0.5), (7, 7.5, 3), 0.75, 0.34)
    eu.pose("fall", 0.4 + 0.12 * math.sin(t * 2))
    pr = 0.35 * math.sin(u * 1.3)
    mao.pose("reach", 1.0, laco=False)
    braco_agua(m, (0.5, y - 6.0, 0.4), (0.06, y - 1.15, 0.1), t * 1.3, 0.0, 0.26, 0.9, fios=8)
    eu.desenhar((0, y - 0.35, 0), alt=1.8, yaw=0.35 + pr, roll=0.18 * math.sin(u * 1.7), valor=0.66 * (1 - 0.55 * desce), borda=0.8)
    mao.desenhar((0.02, y - 1.42, -0.20), alt=1.45, yaw=0.3, valor=0.60 * (1 - 0.4 * desce), borda=0.8)
    m.pos["escuro"] = 0.30 * rampa(t, 12.9, 14.15, vai)


# ---------- 13. não são suas amigas ----------
def maos_fecham(m, t, dur):
    """A palma segura a pessoa com cuidado; os dedos fecham; são dezenas, todas viradas para o mesmo buraco."""
    mao, eu = bon(m, "hand-river"), bon(m, "pesquisador")
    fecha = rampa(t, 1.75, 2.55, vai)
    abre = rampa(t, 2.95, 4.9, vai)
    m.camera((mix(-0.7, 0.0, abre) + 0.35 * t * (1 - abre), mix(2.05, 7.7, abre), mix(-3.3, -10.2, abre)), (0, mix(1.35, -0.6, abre), mix(0.0, 3.5, abre)), 40)
    amb(m, t, 0.4, grade=0)
    if abre < 0.98:
        halo(m, (-0.3, 1.25, 0), 2.4, 0.55 * (1 - abre), 1.0)
    if abre > 0.0:                                                 # o que elas cercam: um vazio
        C = (0, -0.6, 4.6)
        agua(m, t, y=-0.62, n=420, larg=30, z0=-7, z1=17, op=0.5 * abre)
        for r_ in (1.2, 1.35, 1.62):
            anel(m, C, r_, m.acento, 3, 0.9 * abre)
        for a_ in range(3):
            anel(m, C, 1.2 * (1 - a_ * 0.27), m.acento, 1.6, 0.35 * abre)
        L = []
        for j, (R, q) in enumerate(((2.6, 11), (4.2, 17), (5.8, 23))):
            for i in range(q):
                a = i * 2 * PI / q + 0.13 * j - PI / 2
                p = (C[0] + R * math.cos(a), C[2] + R * math.sin(a))
                if math.hypot(p[0], p[1]) > 0.9:
                    L.append((p[1], p[0], a, i + j * 30, R))
        for z, x, a, i, R in sorted(L, reverse=True):
            e = rampa(t, 3.0 + 0.10 * (R - 2.6) + 0.5 * acaso(i), 3.7 + 0.10 * (R - 2.6) + 0.5 * acaso(i))
            if e <= 0:
                continue
            mao.pose("hold", t * 0.8 + i * 0.37)
            mao.desenhar((x, -0.62 - 1.6 * (1 - e), z), alt=1.55, yaw=math.atan2(x - C[0], z - C[2]), pitch=-0.35, valor=0.46, borda=0.7, corta_y=-0.62)
    mao.pose("show", t * 0.5, outro=("hold", t * 0.8, True), mistura=fecha)
    mao.desenhar((-0.35 * (1 - abre), -0.35 * (1 - abre) - 0.62 * abre, 0), alt=mix(1.95, 1.6, abre), yaw=0.0, valor=0.62, borda=0.7)
    if fecha < 1:                                                  # a pessoa, na palma
        eu.pose("idle", t)
        eu.desenhar((-0.33, 0.74 - 0.05 * fecha, -0.20), alt=0.74 * (1 - 0.6 * fecha), yaw=0.2, valor=0.8, borda=0.6, alfa=1 - fecha)


# ---------- 14. as noites ----------
def noites(m, t, dur):
    """Sete luas; a cada noite, mais olhos no mato; na sexta, a clareira enche."""
    d = chaves(t, (0, 9.4), (3.6, 10.2), (4.7, 9.2), (dur, 11.6))
    m.camera((chaves(t, (0, -1.0), (dur, 0.7)), 2.3, -d), (0, 2.45, 0), 42)
    m.fundo(t, 0.36, foco=(0.5, 0.3))
    m.grade(op=0.12)
    m.poeira(t)
    quando = [0.15, 0.62, 1.10, 1.60, 2.30, 4.10]
    for i in range(7):
        x = -5.1 + 1.7 * i
        y = 5.05 + 0.75 * math.sin(i / 6 * PI)
        r = 0.44 if i != 5 else 0.44 + 0.16 * rampa(t, 4.1, 4.5)
        anel(m, (x, y, 5), r, OSSO, 2, 0.45, eixo="z", n=40, traco=(0.09, 0.07) if i == 6 else None)
        if i < 6 and t > quando[i]:
            k = rampa(t, quando[i], quando[i] + 0.25)
            m.luz((x, y, 5.2), r * 5, op=(0.35 if i < 5 else 0.8) * k)
            m.quad(m.forma("lua", 64, 64, lambda d_, s: d_.ellipse([1, 1, 64 * s - 2, 64 * s - 2], fill=255)), (x, y, 5), (2 * r, 2 * r), modo=2, valor=0.95 if i == 5 else 0.60, alfa=k)
    # mata em silhueta
    m._limpa_prof()
    arv = [("kit-arvorefina", 5.4), ("kit-embauba", 6.2), ("kit-paxiuba", 6.8), ("kit-igapo", 5.0), ("kit-sumauma", 8.0)]
    for i in range(17):
        n, h = arv[i % 5]
        x = -9.6 + 1.2 * i + 0.5 * math.sin(i * 3.1)
        z = 4.4 - 2.0 * acaso(i + 3)
        obj(m, n).desenhar((x, 0, z), alt=h * (0.75 + 0.3 * acaso(i)), yaw=i * 1.3, valor=0.10, borda=0.10, limpa=i == 0)
    # olhos
    total = [2, 4, 7, 11, 16, 58]
    n = 0
    for i, a in enumerate(quando):
        if t > a:
            n = total[i] if i < 5 else int(16 + 42 * rampa(t, 4.2, 6.1, lambda x: cl(x)))
    A, al = [], []
    for i in range(n):
        x, y, z = (acaso(i * 3 + 1) - 0.5) * 13.5, 0.5 + 2.1 * acaso(i * 3 + 2) ** 1.4, 1.2 + 2.6 * acaso(i * 3 + 5)
        pisca = 0.0 if math.sin(t * 1.7 + i * 5.1) > 0.985 else 1.0
        s = 0.075 + 0.05 * acaso(i + 90)
        A += [(x - s, y, z), (x + s, y, z)]
        al += [pisca, pisca]
    if A:
        m.pontos(A, OSSO, alfa=np.array(al) * 0.95, mundo=0.048)
    # na sexta eles saem do mato
    if t > 4.5:
        B = [("corpo_seco", "walk", -3.6, 0.2, 2.5, 5.0), ("capelobo", "walk", -1.6, -0.6, 2.2, 4.75), ("curupira", "walk", 0.4, 0.1, 2.0, 5.15), ("ipupiara", "walk", 2.4, -0.5, 2.3, 4.9), ("mapinguari", None, 4.5, 0.6, 2.8, 5.3)]
        for i, (q, c, x, z, h, a) in enumerate(B):
            e = rampa(t, a, a + 0.8)
            b = bon(m, q)
            if c:
                b.pose(c, t * 0.9 + i * 0.4)
            halo(m, (x, h * 0.6, z), 1.8, 0.34 * e, 1.0)
            b.desenhar((x, 0, z + 2.0 * (1 - e) - 0.4 * max(0, t - a)), alt=h, yaw=0.10 * -x / 2, valor=0.46 * e, borda=1.0, alfa=e)
    m.pos["vinheta"] = 0.7


# ---------- 15. pegadas ao contrário ----------
def _pe(d, s):
    d.ellipse([30 * s, 92 * s, 82 * s, 156 * s], fill=255)
    d.ellipse([22 * s, 38 * s, 92 * s, 112 * s], fill=255)
    d.polygon([(34 * s, 80 * s), (84 * s, 80 * s), (78 * s, 130 * s), (36 * s, 130 * s)], fill=255)
    for x, y, r in ((24, 28, 12), (44, 17, 10), (61, 14, 9), (77, 18, 8), (91, 27, 7)):
        d.ellipse([(x - r) * s, (y - r) * s, (x + r) * s, (y + r) * s], fill=255)


def _seta(m, x0, x1, z, c, prog, alfa=1.0, px=9):
    if prog <= 0:
        return
    x = mix(x0, x1, prog)
    s = 0.34 * (1 if x1 > x0 else -1)
    m.linhas([(x0, 0.03, z), (x, 0.03, z)], c, px, alfa)
    m.linhas([(x - s, 0.03, z - 0.26), (x, 0.03, z), (x - s, 0.03, z + 0.26)], c, px, alfa)


def pegadas(m, t, dur):
    """Ele anda para um lado; as pegadas apontam para o outro."""
    cu = bon(m, "curupira")
    x = 1.9 - 1.05 * t
    perto = rampa(t, 2.55, 3.35, vai)
    m.camera((mix(x + 0.9, x - 0.55, perto), mix(2.7, 0.62, perto), mix(-6.4, -2.35, perto)), (mix(x + 1.0, x + 0.05, perto), mix(0.55, 0.36, perto), 0), 40)
    amb(m, t, 0.36, centro=(x, 2, 2))
    halo(m, (x, 0.9, 0), 2.6, 0.45, 1.4)
    pe = m.forma("pe", 112, 164, _pe)
    for k in range(-2, 16):
        xk = 1.9 + 0.55 - 0.52 * k
        if x + 0.12 > xk:
            continue
        idade = rampa((xk - x) / 1.05, 0.0, 0.25)
        z = 0.20 * (1 if k % 2 else -1)
        w, h = 0.17, 0.27
        q = np.array([[xk - h, 0.02, z + w], [xk - h, 0.02, z - w], [xk + h, 0.02, z + w], [xk + h, 0.02, z - w]])
        m.quad(pe, None, None, cantos=q, modo=3, c0=mix(m.acento, OSSO, 0.35), alfa=0.95 * idade)
    e = rampa(t, 1.75, 2.35)
    fora = 1 - perto
    _seta(m, x + 1.0, x + 3.4, -1.05, m.acento, e, fora)
    _seta(m, x - 0.6, x - 2.4, -1.05, OSSO, rampa(t, 0.35, 0.95), fora)
    cu.pose("walk", t * 1.0)
    cu.desenhar((x, 0, 0), alt=2.05, yaw=PI / 2, valor=0.64, borda=0.6)
    if perto > 0.3:                                               # o pé, de perto: o calcanhar vai na frente
        _seta(m, x + 0.30, x + 0.95, -0.52, m.acento, rampa(t, 3.0, 3.4), 1.0, 8)
        _seta(m, x - 0.20, x - 0.85, -0.52, OSSO, rampa(t, 3.3, 3.7), 0.9, 8)


# ---------- 16. o cego ----------
def cego(m, t, dur):
    """Ouve passos; parado na frente ele não vê; vindo na direção, esbarra e ataca; dos lados, passa direto."""
    cs, eu = bon(m, "corpo_seco"), bon(m, "pesquisador")
    H = 2.75
    if t < 10.28:
        mx = -4.0 + 5.0 * rampa(t, 5.25, 8.35, lambda x: cl(x))
        px = 3.6 - 1.75 * cl(t / 1.75)
        bate = rampa(t, 8.35, 8.6)
        ataca = t > 9.55
        treme = (0.10 * math.exp(-5 * (t - 9.8)) * math.sin(t * 90)) if t > 9.8 else 0.0
        a = chaves(t, (0, 0.25), (4.9, -0.18), (8.2, 0.30), (10.28, 0.42))
        d = chaves(t, (0, 9.2), (4.9, 9.0), (8.2, 7.0), (9.4, 6.4), (10.28, 5.2))
        fx = chaves(t, (0, 0.2), (1.8, -0.7), (4.9, -0.9), (8.2, 1.1), (10.28, 1.5))
        m.camera((fx + d * math.sin(a) + treme, chaves(t, (0, 2.9), (4.9, 2.5), (8.2, 2.3), (10.28, 1.9)) + treme, -d * math.cos(a)), (fx, 1.05 + treme, 0), 40)
        amb(m, t, 0.36, centro=(fx, 2, 2))
        # passos: anéis que chegam nele
        for i in range(4):
            ini = 0.12 + 0.44 * i
            q = 3.6 - 1.75 * cl(ini / 1.75)
            ondas(m, (q, 0.02, 0), t, ini, 6.4, 1, 1, 1.7, m.acento, 3.4, 1.0)
        if 5.2 < t < 8.4:                                          # a direção dele
            m.linhas([(mx + 0.8, 0.02, 0), (px, 0.02, 0)], OSSO, 4, 0.8, traco=(0.26, 0.18), prog=rampa(t, 5.2, 5.9))
        halo(m, (mx, 1.5, 0), 2.8, 0.42, 1.6)
        ouve = rampa(t, 1.0, 1.3) * (1 - rampa(t, 2.6, 3.2))
        if t < 5.2:
            cs.pose("idle", t, outro=("alert", 0.8, False), mistura=ouve)
        elif not ataca:
            cs.pose("walk", (t - 5.2) * 1.25 if t < 8.35 else (8.35 - 5.2) * 1.25, outro=("alert", 0.9, False), mistura=rampa(t, 8.5, 9.0))
        else:
            cs.pose("attack", (t - 9.55) * 1.6, laco=False)
        # o olhar que não acha nada
        v = rampa(t, 2.9, 3.4) * (1 - rampa(t, 4.5, 4.95))
        if v > 0:
            varre = 0.30 * math.sin((t - 2.9) * 2.1)
            for s in (-0.26, 0.26):
                an = varre + s
                m.linhas([(mx + 0.35, 0.03, 0), (mx + 0.35 + 7.4 * math.cos(an), 0.03, 7.4 * math.sin(an))], OSSO, 2.4, 0.7 * v, traco=(0.2, 0.16))
        cs.desenhar((mx, 0, 0), alt=H, yaw=-PI / 2 + 0.25, valor=0.62 + 0.25 * bate, borda=0.7)
        eu.pose("walk", t * 1.15) if t < 1.75 else eu.pose("idle", t)
        halo(m, (px, 1.0, 0), 1.6, 0.30, 1.0)
        leva = rampa(t, 9.82, 10.1)
        eu.desenhar((px + 0.9 * leva, 0, 0), alt=1.8, yaw=PI / 2 - 0.2, roll=-1.1 * leva, valor=0.78, borda=0.6)
        if t > 4.35 and t < 5.3:                                    # não vê: X nos olhos
            M_ = cs.matriz((mx, 0, 0), H, -PI / 2 + 0.25)
            cab = (cs.G[cs.nomes.index("head"), :3, 3]) @ M_[:3, :3].T + M_[:3, 3]
            for s in (-0.11, 0.11):
                p = cab + m.cr * (s * 1.5 + 0.12) + m.cu * 0.02 - m.cf * 0.5
                xis(m, p, 0.09, t, 4.45, yaw=math.atan2(m.cr[2], m.cr[0]), c=OSSO, px=5)
        if 8.35 < t < 9.6:
            for i in range(2):
                k = (t - 8.37 - 0.1 * i) / 0.55
                if 0 < k < 1:
                    anel(m, (px - 0.35, 1.25, -0.4), 0.15 + 1.1 * sai(k), OSSO, 5 * (1 - k) + 1, 1 - k, eixo="z")
        if t > 9.8:
            for i in range(3):
                k = (t - 9.8 - 0.05 * i) / 0.5
                if 0 < k < 1:
                    p = (px, 1.1, -0.4)
                    anel(m, p, 0.3 + 2.6 * sai(k), ERRO, 9 * (1 - k) + 1, 1 - k, eixo="z")
        return
    # dos lados: passa direto
    u = t - 10.28
    mx = -4.6 + 1.62 * max(0.0, t - 10.6)
    a = chaves(t, (10.28, 0.95), (dur, 0.55))
    d = chaves(t, (10.28, 9.6), (13.0, 8.0), (dur, 8.6))
    m.camera((d * math.sin(a), chaves(t, (10.28, 4.2), (dur, 3.0)), -d * math.cos(a)), (chaves(t, (10.28, -0.6), (13.0, 0.0), (dur, 1.4)), 0.95, 0), 40)
    amb(m, t, 0.36)
    m.linhas([(-5.2, 0.02, 0), (6.5, 0.02, 0)], OSSO, 3.5, 0.6, traco=(0.26, 0.18))
    itens = [(1.75, 11.65), (-1.75, 11.15)]
    itens = [(z, 0.3, "eu", a_) for z, a_ in itens] + [(0.0, mx, "cs", 0)]
    itens.sort(key=lambda q: -((q[1] - m.cp[0]) * m.cf[0] + (q[0] - m.cp[2]) * m.cf[2]))
    for z, x, q, a_ in itens:
        if q == "eu":
            k = rampa(t, a_, a_ + 0.35)
            pedestal(m, (x, 0.02, z), 0.8, k, m.acento)
            halo(m, (x, 1.0, z), 1.8, 0.2 + 0.3 * k, 1.0)
            eu.pose("idle", 0.3)                                   # paradinho de verdade
            eu.desenhar((x, 0, z), alt=1.8, yaw=(PI if z < 0 else 0.0), valor=0.45 + 0.35 * k, borda=0.7)
        else:
            halo(m, (x, 1.5, 0), 2.6, 0.38, 1.4)
            cs.pose("walk", u * 1.2)
            cs.desenhar((x, 0, 0), alt=H, yaw=-PI / 2, valor=0.60, borda=0.7)


# ---------- 17. a árvore ----------
def _facho(m):
    if ("facho",) not in m.cache:
        y, x = np.mgrid[0:128, 0:256] / np.array([127.0, 255.0])[:, None, None]
        a = np.clip(1 - x, 0, 1) ** 1.1 * np.clip(1 - np.abs(y - 0.5) * 2, 0, 1) ** 0.6
        im = np.zeros((128, 256, 4), "u1")
        im[..., :3], im[..., 3] = 255, (a * 255).astype("u1")
        m.cache[("facho",)] = m.textura(Image.fromarray(im, "RGBA"))
    return m.cache[("facho",)]


def arvore(m, t, dur):
    """O jogador passa pela mata com a lanterna; uma das árvores abre os olhos e se mexe."""
    cs, eu = bon(m, "corpo_seco"), bon(m, "pesquisador")
    AX, AZ, H = 1.9, 0.9, 4.4
    px = -4.9 + 1.12 * min(t, 4.75)
    acorda = rampa(t, 5.75, 6.25)
    treme = 0.07 * acorda * math.exp(-2.2 * max(0, t - 5.8)) * math.sin(t * 80)
    foco = rampa(t, 4.3, 5.5, vai)
    m.camera((mix(px + 1.4, 1.2, foco) + treme, mix(1.9, 1.5, foco) + treme, mix(-8.2, -6.4, foco) + 0.75 * rampa(t, 5.75, dur, vai)), (mix(px + 1.7, 1.25, foco) + treme, mix(1.9, 2.0, foco), 0), 42)
    m.fundo(t, 0.42, foco=(0.55, 0.4))
    m.grade(op=0.12)
    m.poeira(t, centro=(px + 2, 2.5, 1))
    m.luz((1.5, 2.8, 7.5), 8.0, op=0.40)
    arv = [("kit-arvorefina", 5.6), ("kit-embauba", 6.6), ("kit-igapo", 5.4), ("kit-paxiuba", 7.2)]
    for i in range(15):                                             # três fundos de mata
        n, h = arv[i % 4]
        z = [6.0, 4.0, 2.4][i % 3]
        x = -9.5 + 1.45 * i + 0.7 * math.sin(i * 2.3)
        if abs(x - AX) < 1.0 and z < 5:
            x += 1.6
        obj(m, n).desenhar((x, 0, z), alt=h * (0.8 + 0.35 * acaso(i + 2)), yaw=i * 1.7, valor=0.07 + 0.02 * (6 - z), borda=0.15, limpa=True)
    # a árvore errada
    cs.pose("planted", 1.0 + 0.05 * math.sin(t), outro=("attack", 0.45 + 0.35 * max(0, t - 5.75), False), mistura=0.85 * acorda)
    luz = rampa(t, 4.55, 5.2)
    halo(m, (AX, 2.4, AZ), 3.2, 0.15 + 0.35 * acorda, 1.4)
    cs.desenhar((AX, 0, AZ), alt=H, yaw=0.35 * acorda, valor=0.055 + 0.32 * luz + 0.34 * acorda, borda=0.08 + 0.2 * luz + 0.7 * acorda)
    # o jogador e a lanterna
    olha = rampa(t, 4.6, 5.1, vai)
    eu.pose("walk", t * 1.05) if t < 4.75 else eu.pose("idle", t)
    ang = 0.0 + 0.42 * olha                                        # o facho sobe até o rosto
    o = np.array((px + 0.32, 1.18, -0.7))
    f = np.array((math.cos(ang), math.sin(ang), 0.12 + 0.25 * olha))
    f /= np.linalg.norm(f)
    u = np.array((-math.sin(ang), math.cos(ang), 0))
    L = 5.0
    q = np.stack([o - u * 0.05, o + f * L - u * 1.35, o + u * 0.05, o + f * L + u * 1.35])
    m.quad(_facho(m), None, None, cantos=q, modo=2, c0=OSSO, valor=0.55)
    eu.desenhar((px, 0, -0.7), alt=1.8, yaw=-PI / 2 - 0.15, valor=0.66, borda=0.6)
