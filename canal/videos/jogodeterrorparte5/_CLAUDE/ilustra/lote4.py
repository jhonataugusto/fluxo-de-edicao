"""Quarto lote: mapa, pc, ciclo, fenda, aneis, comentario_fim."""
from cenas import *            # noqa: F401,F403
from lote2 import _cartao_vazio  # noqa: F401
from lote3 import bolhas         # noqa: F401


# ---------- 18. mapa ----------
def _fecha(xs, zs, y=0.03):
    return np.stack([xs, np.full(len(xs), y), zs], 1)


RIO_M = [(-1.5, 4.0), (-1.9, 3.0), (-1.2, 2.1), (-1.9, 1.0), (-1.3, 0.0), (-2.0, -1.0), (-1.4, -2.0), (-2.0, -3.0), (-1.7, -4.0)]


def _curva(P, n=16):
    """Catmull-Rom aberta."""
    P = np.array([P[0]] + list(P) + [P[-1]], "f8")
    out = []
    for a, b, c, d in zip(P, P[1:], P[2:], P[3:]):
        s = np.linspace(0, 1, n, endpoint=False)[:, None]
        out.append(0.5 * (2 * b + (c - a) * s + (2 * a - 5 * b + 4 * c - d) * s ** 2 + (3 * b - a - 3 * c + d) * s ** 3))
    return np.concatenate(out + [P[-1:]])


def mapa(m, t, dur):
    """Todos os lugares iguais e amontoados -> espalhados e diferentes -> o jogador anda -> o importante fica marcado: ir ou não."""
    eu = bon(m, "pesquisador")
    ang = chaves(t, (0, -0.34), (9.4, 0.10), (12.5, -0.10), (18.6, 0.16), (dur, 0.05))
    d = chaves(t, (0, 7.6), (3.2, 7.0), (9.4, 5.6), (11.9, 11.6), (18.4, 10.6), (19.4, 6.0), (dur, 5.4))
    foco = (chaves(t, (0, 0.2), (9.4, 0.25), (11.9, 0.0), (18.4, 0.4), (19.4, 3.0), (dur, 3.0)), 0.2, chaves(t, (0, 0.1), (9.4, 0.1), (11.9, -0.2), (18.4, -0.2), (19.4, 1.25), (dur, 1.2)))
    incl = chaves(t, (0, 0.62), (9.4, 0.70), (11.9, 0.92), (18.4, 0.85), (19.4, 0.55), (dur, 0.52))
    m.camera((foco[0] + d * math.cos(incl) * math.sin(ang), foco[1] + d * math.sin(incl), foco[2] - d * math.cos(incl) * math.cos(ang)), foco, 40)
    m.fundo(t, 0.30)
    m.poeira(t, centro=(0, 2, 1))
    # o papel
    e = rampa(t, 0.0, 0.7)
    X, Z = 6.4, 4.2
    q = np.array([[-X, 0, -Z], [X, 0, -Z], [-X, 0, Z], [X, 0, Z]], "f8")
    m.quad(cheio(m), None, None, cantos=q, modo=3, c0=cor("#17161A"), alfa=0.97 * e)
    for k, a in ((0.0, 0.8), (0.16, 0.35)):
        m.linhas([(-X + k, 0.01, -Z + k), (X - k, 0.01, -Z + k), (X - k, 0.01, Z - k), (-X + k, 0.01, Z - k)], OSSO, 2.2, a * e, fecha=True)
    for x in (-X * 2 / 3, -X / 3, 0, X / 3, X * 2 / 3):                # vincos da dobra
        m.linhas([(x, 0.012, -Z + 0.2), (x, 0.012, Z - 0.2)], OSSO, 1.0, 0.10 * e)
    m.linhas([(-X + 0.2, 0.012, 0), (X - 0.2, 0.012, 0)], OSSO, 1.0, 0.10 * e)
    pg = rampa(t, 0.2, 2.2, vai)
    rio = _curva(RIO_M)
    for k in (-0.10, 0.0, 0.10):
        m.linhas(_fecha(rio[:, 0] + k, rio[:, 1], 0.02), m.acento, 3.4 if k == 0 else 1.8, 0.9 if k == 0 else 0.5, prog=pg)
    for P in ([(-1.9, 1.0), (-3.0, 0.7), (-3.8, 1.3), (-5.2, 0.9)], [(-1.3, 0.0), (-0.4, -0.5), (0.8, -0.3), (1.7, -0.7)], [(-1.4, -2.0), (-2.8, -2.4), (-4.4, -2.0)]):
        c = _curva(P)
        m.linhas(_fecha(c[:, 0], c[:, 1], 0.02), m.acento, 2.2, 0.65, prog=rampa(t, 1.2, 2.8, vai))
    a = np.linspace(0, 2 * PI, 70)
    lago = lambda k: _fecha(3.15 + (1.55 * k + 0.16 * np.sin(a * 3)) * np.cos(a), -1.35 + (1.35 * k + 0.16 * np.cos(a * 2)) * np.sin(a) , 0.02)
    for k in (1.0, 0.86, 0.70, 0.5):
        m.linhas(lago(k), m.acento, 3.0 if k == 1 else 1.4, (0.9 if k == 1 else 0.4), prog=rampa(t, 0.8, 2.6, vai))
    for i in range(7):                                              # curvas de nível
        cx, cz, r0 = [(-4.6, 2.9, 0.9), (-3.6, -0.6, 0.6), (0.6, 2.8, 0.9), (4.6, 2.6, 1.0), (-4.7, -3.2, 0.6), (0.6, -3.0, 0.8), (1.3, 1.0, 0.7)][i]
        for k in (1.0, 0.7, 0.42):
            r = r0 * k * (1 + 0.14 * np.sin(a * 3 + i) + 0.08 * np.sin(a * 5 + i * 2))
            m.linhas(_fecha(cx + r * np.cos(a), cz + r * np.sin(a), 0.014), OSSO, 1.1, 0.18 * e)
    # os lugares
    longe = [(-4.7, 2.75), (-3.9, -0.9), (0.4, 2.9), (4.0, 1.75), (-4.5, -3.1), (0.9, -3.0), (1.4, 0.75)]
    perto = [(-0.45, 0.55), (0.25, 0.85), (0.95, 0.5), (-0.25, -0.15), (0.5, -0.05), (1.15, -0.25), (0.2, -0.75)]
    novos = [("scene-missionchurchruin*", 0.62), ("scene-watchtower*", 1.45), ("scene-companyhouse*", 0.95), ("lob-mascara2*", 1.05), ("rem-canoe*", 0.30), ("scene-fallenradioantenna*", 0.95), ("scene-rubbertappershack*", 0.62)]
    esp = lambda i: rampa(t, 10.75 + 0.07 * i, 12.15 + 0.07 * i, vai)
    pos = [mix(perto[i], longe[i], esp(i)) for i in range(7)]
    igual = math.sin(cl((t - 6.7) / 0.7) * PI)
    if 7.9 < t < 11.2:                                              # muito pertinho: o laço vermelho
        k = rampa(t, 8.6, 9.3) * (1 - rampa(t, 10.7, 11.1))
        anel(m, (0.35, 0.03, 0.08), 1.32, ERRO, 6, 0.95 * (1 - rampa(t, 10.7, 11.1)), prog=rampa(t, 8.6, 9.3))
        for i, j in ((0, 1), (1, 2), (3, 4), (4, 5), (0, 3), (2, 4), (3, 6), (4, 6)):
            m.linhas([(perto[i][0], 0.03, perto[i][1]), (perto[j][0], 0.03, perto[j][1])], ERRO, 3, 0.8 * (1 - rampa(t, 10.7, 11.1)), prog=rampa(t, 7.9, 8.6))
    # caminho do jogador entre os lugares
    trilha = _curva([longe[4], longe[1], (-2.6, 1.6), longe[0], (-1.6, 2.3), longe[2], (1.1, 1.9), longe[6], (2.2, 0.9)], 20)
    s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(trilha, axis=0).T))])
    an = rampa(t, 12.9, 18.5, lambda x: cl(x))
    em = lambda u: (np.interp(u * s[-1], s, trilha[:, 0]), np.interp(u * s[-1], s, trilha[:, 1]))
    if t > 12.7:
        m.linhas(_fecha(trilha[:, 0], trilha[:, 1], 0.03), OSSO, 3.4, 0.9, prog=an, traco=(0.13, 0.10))
    if t > 10.8:                                                    # rastro de cada lugar saindo do monte
        for i in range(7):
            m.linhas([(perto[i][0], 0.025, perto[i][1]), (pos[i][0], 0.025, pos[i][1])], m.acento, 2.4, 0.7 * (1 - rampa(t, 12.4, 13.0)), traco=(0.12, 0.10))
    q0 = em(an)
    L = []
    for i in range(7):
        nasce = rampa(t, 3.3 + 0.24 * i, 3.6 + 0.24 * i)
        if nasce <= 0:
            continue
        L.append((pos[i][1], i, nasce))
    if t > 12.6 and t < 19.0:
        L.append((q0[1], "eu", rampa(t, 12.6, 12.9)))
    for z, i, nasce in sorted(L, key=lambda x: -x[0]):
        if i == "eu":
            q1 = em(min(1, an + 0.01))
            yaw = math.atan2(-(q1[0] - q0[0]), -(q1[1] - q0[1])) if an < 1 else -PI / 2
            halo(m, (q0[0], 0.4, q0[1]), 1.1, 0.5, 0.3)
            eu.pose("walk", t * 1.1) if an < 1 else eu.pose("idle", t)
            eu.desenhar((q0[0], 0.02, q0[1]), alt=1.05, yaw=yaw, valor=0.8, borda=0.7)
            continue
        x = pos[i][0]
        troca = rampa(t, 11.5 + 0.1 * i, 11.9 + 0.1 * i)
        anel(m, (x, 0.03, z), 0.30, OSSO, 2.4, 0.6 * nasce + 0.4 * igual)
        o, h = ("lob-tenda*", 0.52) if troca < 0.5 else novos[i]
        k = abs(troca * 2 - 1) if 0 < troca < 1 else 1.0
        if i == 3 and t > 18.6:
            halo(m, (x, 0.6, z), 1.8, 0.55 * rampa(t, 18.7, 19.3), 0.6)
        obj(m, o).desenhar((x, 0.03, z), alt=max(0.02, h * nasce * k * (1 + 0.12 * igual)), yaw=0.35 if troca < 0.5 else 0.3 * math.sin(i * 1.9), valor=(0.34 + 0.22 * igual) if troca < 0.5 else (0.52 if i == 3 else 0.85), borda=0.5)
    if 13.4 < t < 18.8:                                             # itens que só aparecem andando
        for j in range(16):
            u = 0.05 + 0.058 * j
            if an > u:
                x, z = em(u)
                k = rampa((an - u) * 5.6, 0.0, 0.3)
                p = (x + 0.42 * math.cos(j * 2.3), 0.03, z + 0.36 * math.sin(j * 2.3))
                s_ = 0.075 * k
                m.linhas([(p[0] - s_, 0.03, p[2]), (p[0], 0.03, p[2] + s_), (p[0] + s_, 0.03, p[2]), (p[0], 0.03, p[2] - s_)], m.acento, 3, 0.95, fecha=True)
    if t > 18.7:                                                    # a parte importante: círculo de caneta e a decisão
        x, z = longe[3]
        pr = rampa(t, 18.9, 19.7, vai)
        w = np.linspace(0, 4.2 * PI, 120)
        r = 0.72 + 0.05 * np.sin(w * 1.3) + 0.012 * w
        m.linhas(_fecha(x + r * np.cos(w), z + 0.9 * r * np.sin(w), 0.035), OSSO, 7, 0.95, prog=pr)
        px, pz = 1.75, 0.35
        halo(m, (px, 0.4, pz), 1.1, 0.45, 0.3)
        eu.pose("idle", t)
        eu.desenhar((px, 0.02, pz), alt=1.0, yaw=-PI / 2 - 0.35 + 0.55 * math.sin(max(0, t - 21.2) * 2.2) * rampa(t, 21.2, 21.6), valor=0.8, borda=0.7, alfa=rampa(t, 18.7, 19.0))
        vai_ = _curva([(px + 0.3, pz + 0.1), (2.4, 0.95), (3.15, 1.35)])
        nao = _curva([(px - 0.05, pz - 0.25), (1.40, -0.35), (0.62, -0.42)])
        for c, a0, cc in ((vai_, 21.85, OSSO), (nao, 22.15, m.acento)):
            k = rampa(t, a0, a0 + 0.35)
            m.linhas(_fecha(c[:, 0], c[:, 1], 0.04), cc, 6, 0.95, prog=k)
            if k > 0.98:
                f = c[-1] - c[-6]
                f = f / np.hypot(*f)
                n = np.array((-f[1], f[0]))
                p = c[-1]
                m.linhas([(p[0] - 0.2 * f[0] + 0.14 * n[0], 0.04, p[1] - 0.2 * f[1] + 0.14 * n[1]), (p[0], 0.04, p[1]), (p[0] - 0.2 * f[0] - 0.14 * n[0], 0.04, p[1] - 0.2 * f[1] - 0.14 * n[1])], cc, 6, 0.95)


# ---------- 19. pc ----------
_CUBO = np.array([[a, b, c] for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)], "f8") * 0.5
_ARES = np.array([(i, j) for i in range(8) for j in range(i + 1, 8) if np.abs(_CUBO[i] - _CUBO[j]).sum() == 1])


def _cubos(m, P, s, giro, c, px, alfa):
    A, B = [], []
    for p, k, g in zip(P, s, giro):
        cs, sn = math.cos(g), math.sin(g)
        V = _CUBO @ np.array([[cs, 0, sn], [0, 1, 0], [-sn, 0, cs]]) * k + p
        A.append(V[_ARES[:, 0]])
        B.append(V[_ARES[:, 1]])
    if A:
        m.segmentos(np.concatenate(A), np.concatenate(B), c, px, np.repeat(alfa, 12))


def pc(m, t, dur):
    """O computador vai ganhando agentes até apagar."""
    morre = 4.72
    carga = rampa(t, 0.4, 4.2, lambda x: cl(x))
    vivo = 1.0 if t < morre else 0.0
    tr = 0.055 * carga ** 2 * vivo
    dx, dy = tr * math.sin(t * 83), tr * math.sin(t * 97 + 1)
    a = chaves(t, (0, -0.45), (dur, 0.35))
    d = chaves(t, (0, 6.4), (4.4, 8.2), (dur, 7.4))
    m.camera((d * math.sin(a), 2.3, -d * math.cos(a)), (0, 1.45, 0), 40)
    m.fundo(t, 0.36 * (0.25 + 0.75 * vivo))
    m.grade(op=0.16)
    m.poeira(t)
    quente = mix(m.acento, ERRO, carga ** 1.5)
    halo(m, (0, 1.4, 0), 3.4 + 0.8 * carga, (0.35 + 0.35 * carga) * vivo, 1.6, c=quente)
    n = int(2 + 46 * carga)
    P, S, G, AL, F = [], [], [], [], []
    for i in range(48):
        if i >= n:
            break
        w = 0.55 + 0.5 * acaso(i)
        an = i * 2.399 + t * w * 0.8
        R = 2.0 + 1.9 * acaso(i + 30)
        y = 0.5 + 2.7 * acaso(i + 60)
        nasce = rampa(t, 0.4 + 3.8 * max(0, i - 2) / 46, 0.7 + 3.8 * max(0, i - 2) / 46)
        p = np.array((R * math.cos(an), y, R * math.sin(an)))
        p = p * nasce + np.array((0, 1.4, 0)) * (1 - nasce)
        if t > morre:                                              # todos caem
            q = t - morre
            p[1] = max(0.13, p[1] - 4.9 * q * q * (0.7 + 0.6 * acaso(i + 5)))
        P.append(p)
        S.append(0.26)
        G.append(t * 1.3 + i if t < morre else morre * 1.3 + i)
        AL.append(0.9 if vivo else 0.35)
        F.append(np.array((0, 0.9 + 1.2 * acaso(i + 11), 0)))
    P = np.array(P)
    tras = (P - [0, 1.4, 0]) @ m.cf > 0
    if vivo:
        m.segmentos(P, np.array(F), quente, 1.8, 0.55)
        k = np.modf(t * 1.6 + np.arange(len(P)) * 0.37)[0][:, None]    # pulsos correndo para dentro
        m.pontos(P + (np.array(F) - P) * k, OSSO, px=5, alfa=0.9)
    if tras.any():
        _cubos(m, P[tras], np.array(S)[tras], np.array(G)[tras], OSSO, 2.0, np.array(AL)[tras])
    # a torre
    X, Y, Z = 0.62, 2.5, 1.0
    v = lambda a_, b_, c_: (a_ * X + dx, b_ * Y + dy, c_ * Z)
    faces = [[(-1, 0, -1), (1, 0, -1), (1, 1, -1), (-1, 1, -1)], [(1, 0, -1), (1, 0, 1), (1, 1, 1), (1, 1, -1)], [(-1, 0, 1), (-1, 0, -1), (-1, 1, -1), (-1, 1, 1)], [(-1, 1, -1), (1, 1, -1), (1, 1, 1), (-1, 1, 1)]]
    normais = [(0, 0, -1), (1, 0, 0), (-1, 0, 0), (0, 1, 0)]
    for f, nm in zip(faces, normais):
        q = np.array([v(*p) for p in f])
        if np.dot(nm, m.cp - q.mean(0)) <= 0:
            continue
        m.quad(cheio(m), None, None, cantos=q[[0, 1, 3, 2]], modo=3, c0=mix(ESCURO, ERRO, 0.28 * carga * vivo), alfa=0.96)
        m.linhas(q, OSSO, 3, 0.95 if vivo else 0.4, fecha=True)
    for y in (0.62, 1.42):                                          # ventoinhas
        c = (dx, y + dy, -Z - 0.01)
        anel(m, c, 0.36, OSSO, 3, 0.9 if vivo else 0.35, eixo="z", n=36)
        g = 7 * t + 14 * carga * t if vivo else 0.0
        for j in range(5):
            b = g + j * 2 * PI / 5
            m.linhas([(c[0] + 0.07 * math.cos(b), c[1] + 0.07 * math.sin(b), c[2]), (c[0] + 0.33 * math.cos(b + 0.5), c[1] + 0.33 * math.sin(b + 0.5), c[2])], quente if vivo else OSSO, 4, 0.9 if vivo else 0.3)
    if vivo or (t - morre) % 0.3 < 0.1 and t < morre + 0.5:
        m.pontos([(0.35 + dx, 2.2 + dy, -Z - 0.02)], quente, px=13)
    m.linhas([(-0.4 + dx, 2.2 + dy, -Z - 0.01), (0.15 + dx, 2.2 + dy, -Z - 0.01)], OSSO, 4, 0.8 if vivo else 0.3)
    fr = ~tras
    if fr.any():
        _cubos(m, P[fr], np.array(S)[fr], np.array(G)[fr], OSSO, 2.4, np.array(AL)[fr])
    if t > 2.3:                                                    # fumaça
        k = rampa(t, 2.3, 3.6)
        for i in range(6):
            y = np.linspace(0, 1, 30)
            x = -0.35 + 0.14 * i + (0.06 + 0.30 * y) * np.sin(y * 6 - t * 2.6 + i * 1.4)
            Q = np.stack([x, Y + 2.3 * y * k, -0.3 + 0.12 * i + 0 * y], 1)
            m.segmentos(Q[:-1], Q[1:], OSSO, 5, 0.40 * k * np.sin(np.clip(1 - y[1:], 0, 1) * PI / 2))
    m.pos["escuro"] = 0.0 if vivo else 0.25


# ---------- 20. ciclo ----------
def ciclo(m, t, dur):
    """Um círculo que se fecha em três partes: chegada, noite, máscara."""
    R = 3.0
    ang = -0.55 + 0.17 * t
    ida = rampa(t, 7.9, dur, vai)
    d = chaves(t, (0, 10.6), (3.0, 9.4), (7.4, 9.8))
    alvo = np.array((0, 0.5, 0))
    lug = [-PI / 2 - 1.0 + i * 2 * PI / 3 for i in range(3)]
    P = [np.array((R * math.cos(a), 0, R * math.sin(a))) for a in lug]
    cam = np.array((d * math.sin(ang), chaves(t, (0, 5.4), (dur, 4.2)), -d * math.cos(ang)))
    perto = P[2] + np.array((0.2, 1.0, 0)) + (cam - P[2]) / np.linalg.norm(cam - P[2]) * 3.7
    m.camera(cam + (perto - cam) * ida, alvo + (P[2] + [0, 0.95, 0] - alvo) * ida, 40)
    amb(m, t, 0.36)
    halo(m, (0, 0.2, 0), 5.2, 0.24 + 0.30 * rampa(t, 7.6, 8.0), 2.5)
    e = rampa(t, 0.15, 1.8, vai)
    anel(m, (0, 0.02, 0), R, OSSO, 2.0, 0.55, prog=e, traco=(0.18, 0.14), n=120)
    quando = [(2.85, 3.75), (3.95, 5.0), (6.75, 7.8)]
    w = np.linspace(0, 1, 60)
    for i, (a0, a1) in enumerate(quando):                          # cada terço do círculo
        k = rampa(t, a0, a1, vai)
        a = lug[i] - PI / 3 + w * 2 * PI / 3
        Q = np.stack([R * np.cos(a), np.full(60, 0.03), R * np.sin(a)], 1)
        m.linhas(Q, m.acento, 11, 1.0, prog=k)
        m.linhas(Q, OSSO, 3, 0.9, prog=k)
    if t > 7.75:
        for i in range(3):
            k = (t - 7.78 - 0.13 * i) / 0.9
            if 0 < k < 1:
                anel(m, (0, 0.03, 0), R + 3.4 * sai(k), OSSO, 5 * (1 - k) + 1, 0.9 * (1 - k), n=100)
    itens = []
    for i, (a0, _) in enumerate(quando):
        k = rampa(t, a0 + 0.35, a0 + 0.95)
        if k > 0:
            itens.append((float((P[i] - m.cp) @ m.cf), i, k))
    for _, i, k in sorted(itens, reverse=True):
        p = P[i]
        halo(m, p + [0, 0.9, 0], 2.0, 0.42 * k, 0.9)
        pedestal(m, p + [0, 0.03, 0], 0.95, k)
        yw = math.atan2(-(m.cp[0] - p[0]), -(m.cp[2] - p[2]))
        if i == 0:                                                 # começo: a canoa chega
            obj(m, "rem-canoe").desenhar(p + [0.0, -0.8 * (1 - k), 0], esc=0.62, yaw=yw + 1.1, valor=0.62, borda=0.6, corta_y=0.0)
            b = bon(m, "pesquisador")
            b.pose("idle", t)
            b.desenhar(p + [0.0, 0.10 - 1.8 * (1 - k), 0], alt=1.35, yaw=yw, valor=0.72, borda=0.6, corta_y=0.0, limpa=False)
        elif i == 1:                                               # meio: a noite e os bichos
            for n, dx, h, c in (("corpo_seco", -0.45, 1.9, "idle"), ("iara", 0.45, 1.65, "sing")):
                b = bon(m, n)
                b.pose(c, t)
                b.desenhar(p + m.cr * dx + [0, -2.0 * (1 - k), 0], alt=h, yaw=yw, valor=0.60, borda=0.7, corta_y=0.0)
        else:                                                      # final: a máscara
            obj(m, "lob-mascara2").desenhar(p + [0, 0.12 + 0.06 * math.sin(t * 1.4) - 1.8 * (1 - k), 0], alt=1.7, yaw=yw + 0.25 * (1 - ida), valor=mix(0.62, 0.42, ida), borda=0.8, corta_y=0.0)


# ---------- 21. a fenda ----------
def fenda(m, t, dur):
    """O lago baixa, a bacia aparece, no fundo o círculo de pedras com a fenda; a máscara desce e encaixa."""
    agua_y = -3.05 * chaves(t, (1.45, 0.0), (4.0, 0.30), (8.4, 0.92), (10.6, 1.0), curva=lambda x: cl(x))
    a = chaves(t, (0, -0.65), (8.0, 0.05), (dur, 0.45))
    d = chaves(t, (0, 12.5), (4.0, 12.0), (9.4, 9.2), (12.2, 5.4), (dur, 4.6))
    fy = chaves(t, (0, -0.2), (4.0, -0.6), (9.4, -1.9), (12.2, -2.3), (dur, -2.15))
    inc = chaves(t, (0, 0.36), (4.0, 0.44), (9.4, 0.66), (12.2, 0.92), (dur, 0.82))
    m.camera((d * math.cos(inc) * math.sin(a), fy + d * math.sin(inc), -d * math.cos(inc) * math.cos(a)), (0, fy, 0), 40)
    m.fundo(t, 0.34)
    m.poeira(t)
    R, F = 6.2, -3.1
    prof = lambda r: F * np.clip(1 - (r / R) ** 2.4, 0, 1)
    an = np.linspace(0, 2 * PI, 73)
    bor = lambda r, k=0: r * (1 + 0.05 * np.sin(an * 3 + 0.7) + 0.03 * np.sin(an * 5 + 2))
    # mata em volta, só silhueta
    m._limpa_prof()
    for i in range(20):
        b = i * 2 * PI / 20 + 0.15
        x, z = 8.2 * math.cos(b), 8.2 * math.sin(b)
        if (np.array((x, 0, z)) - m.cp) @ m.cf < d * 0.9 + 0.5:
            continue
        obj(m, ["kit-arvorefina", "kit-embauba", "kit-igapo", "kit-paxiuba"][i % 4]).desenhar((x, 0, z), alt=3.2 + 1.2 * acaso(i), yaw=i, valor=0.16, borda=0.2, limpa=False)
    # a bacia: anéis e raios
    for i, r in enumerate(np.linspace(0.9, R, 15)):
        y = float(prof(np.array(r)))
        q = np.stack([bor(r) * np.cos(an), np.full(73, y), bor(r) * np.sin(an)], 1)
        seco = y > agua_y + 0.02
        m.linhas(q, OSSO, 2.0 if seco else 1.2, 0.55 if seco else 0.10)
    rr = np.linspace(0.9, R, 22)
    for j in range(36):
        b = j * 2 * PI / 36
        f = 1 + 0.05 * math.sin(b * 3 + 0.7) + 0.03 * math.sin(b * 5 + 2)
        q = np.stack([rr * f * math.cos(b), prof(rr), rr * f * math.sin(b)], 1)
        y = (q[1:, 1] + q[:-1, 1]) / 2
        m.segmentos(q[:-1], q[1:], OSSO, 1.2, np.where(y > agua_y, 0.30, 0.05))
    # a água
    if agua_y > F + 0.08:
        ra = R * (1 - agua_y / F) ** (1 / 2.4) if agua_y < 0 else R
        n = 700
        i = np.arange(n)
        h = lambda k: np.modf(np.abs(np.sin((i + k) * 91.7 + 47.3)) * 43758.5453)[0]
        c = t * (0.12 + 0.2 * h(3)) + h(11)
        v = np.floor(c)
        f = c - v
        g = np.modf(np.abs(np.sin((i + v * 7.7) * 53.3 + 9.1)) * 43758.5453)[0]
        rho, th = ra * np.sqrt(g) * 0.97, h(23) * 2 * PI + v
        x, z = rho * np.cos(th), rho * np.sin(th)
        L = 0.12 + 0.5 * h(31) ** 2
        ok = np.hypot(np.abs(x) + L, z) < ra
        al = 0.85 * np.sin(f * PI) ** 2 * (0.3 + 0.7 * h(41))
        A, B = np.stack([x - L, np.full(n, agua_y), z], 1), np.stack([x + L, np.full(n, agua_y), z], 1)
        disco = np.stack([bor(ra) * np.cos(an), np.full(73, agua_y), bor(ra) * np.sin(an)], 1)
        ch = ("disco",)
        if ch not in m.cache:
            th_ = np.linspace(0, 2 * PI, 181)
            f_ = (1 + 0.05 * np.sin(th_ * 3 + 0.7) + 0.03 * np.sin(th_ * 5 + 2)) / 1.1 * 0.5
            m.cache[ch] = m.forma("disco_", 400, 400, lambda d_, s: d_.polygon([(400 * s * (0.5 + a * math.cos(b)), 400 * s * (0.5 - a * math.sin(b))) for a, b in zip(f_, th_)], fill=255))
        rq = ra * 1.1
        q = np.array([[-rq, agua_y, -rq], [rq, agua_y, -rq], [-rq, agua_y, rq], [rq, agua_y, rq]])
        m.quad(m.cache[ch], None, None, cantos=q, modo=2, c0=m.acento, valor=0.34)
        m.segmentos(A[ok], B[ok], mix(m.acento, OSSO, 0.35), 2.4, al[ok])
        m.linhas(disco, m.acento, 5, 1.0)
        for s in range(3):                                          # marcas da altura antiga
            y = -0.35 * (s + 1)
            if agua_y < y - 0.1:
                rm = R * (1 - y / F) ** (1 / 2.4)
                m.linhas(np.stack([bor(rm) * np.cos(an), np.full(73, y), bor(rm) * np.sin(an)], 1), m.acento, 2, 0.45, traco=(0.25, 0.2))
    # no fundo
    ap = rampa(t, 8.6, 10.4)
    luz = rampa(t, 11.3, 12.6)
    enc = rampa(t, 13.7, 15.15, vai)
    if ap > 0:
        halo(m, (0, F + 0.3, 0), 2.6, (0.15 + 0.5 * luz) * ap, 0.6)
        pedras = []
        for i in range(13):
            b = i * 2 * PI / 13
            pedras.append((1.22 * math.cos(b), 1.22 * math.sin(b), i))
        pedras.sort(key=lambda p: -((p[0] - m.cp[0]) * m.cf[0] + (p[1] - m.cp[2]) * m.cf[2]))
        meio = len(pedras) // 2

        def centro_():
            for k in range(3):
                anel(m, (0, F + 0.04, 0), 0.62 + 0.05 * k, mix(m.acento, OSSO, 0.5 * (k == 1)), 5 - k, luz * (0.95 - 0.25 * k))
            w = np.linspace(0, 1, 15)
            z = np.array([0.0, 0.05, -0.04, 0.06, 0.0, -0.07, 0.04, 0.0, 0.06, -0.05, 0.03, -0.02, 0.05, 0.0, 0.0])
            m.linhas(np.stack([-1.0 + 2.0 * w, np.full(15, F + 0.05), z], 1), OSSO, 8, 0.95 * rampa(t, 11.8, 12.2), prog=rampa(t, 11.8, 12.6))
            if luz > 0:
                for i in range(46):
                    f = (acaso(i) + t * (0.35 + 0.4 * acaso(i + 40))) % 1
                    b, r = acaso(i + 9) * 2 * PI, 0.62 * math.sqrt(acaso(i + 19))
                    y = F + 0.1 + 2.3 * f
                    m.linhas([(r * math.cos(b), y, r * math.sin(b)), (r * math.cos(b), y + 0.10 + 0.16 * acaso(i + 3), r * math.sin(b))], OSSO, 3, 0.8 * luz * math.sin(f * PI) * (1 - 0.6 * enc))
            if t > 13.3:
                y = mix(F + 2.1, F + 0.16, enc)
                gi = (1 - enc) * 0.9
                M = obj(m, "lob-mascara2").matriz((0, y, 0), 1.6, gi, PI / 2 * enc * 0.92, 0.0)
                V = np.array((0, 1.1, 0.0, 0.0))
                M[:3, 3] -= (M[:3, :3] @ V[:3]) * rampa(t, 13.3, 13.4)
                obj(m, "lob-mascara2").desenhar(M=M, valor=0.55 + 0.25 * rampa(t, 15.1, 15.25), borda=0.8)
                if t > 15.12:
                    ondas(m, (0, F + 0.06, 0), t, 15.12, 4.2, 3, 0.10, 0.8, OSSO, 5, 1.0)
        for j, (x, z, i) in enumerate(pedras):
            if j == meio:
                centro_()
            o = obj(m, f"pedra-vantagem-{[1, 2, 4, 5][i % 4]}*")
            tam = float((o.V.max(0) - o.V.min(0)).max())
            o.desenhar((x, F - 0.08, z), esc=(0.46 + 0.20 * acaso(i)) / tam, yaw=i * 1.9, valor=(0.20 + 0.16 * luz) * ap, borda=0.45)


# ---------- 22. anéis ----------
def aneis(m, t, dur):
    """Água preta; alguma coisa embaixo; só os anéis aparecem, e a luz apaga."""
    apaga = 0.70 * rampa(t, 2.6, 3.7, vai)
    m.camera((mix(-1.0, 0.8, t / dur), mix(2.6, 1.7, vai(t / dur)), mix(-9.4, -7.2, vai(t / dur))), (0, 0.35, 2.0), 40)
    m.fundo(t, 0.42 * (1 - 0.75 * apaga), foco=(0.5, 0.5))
    m.luz((0, 1.4, 9), 7.0, op=0.55 * (1 - apaga))
    agua(m, t, y=0.0, n=520, larg=30, z0=-6, z1=18, op=0.65 * (1 - 0.55 * apaga))
    batidas = [0.55, 1.05, 1.38, 1.68, 2.35, 3.05, 3.75, 4.45, 5.15]
    for i, a in enumerate(batidas):
        for k in range(3):
            f = (t - a - 0.16 * k) / 2.4
            if 0 < f < 1:
                r = (6.5 + 0.6 * i) * sai(f)
                anel(m, (0, 0.01, 3.0), r, OSSO if k == 0 else m.acento, (5 - k) * (1 - f) + 1, (1 - f) ** 1.2 * (1 - 0.45 * apaga), n=110)
    k = rampa(t, 0.6, 2.4, vai) * (1 - 0.35 * apaga)                 # o lombo de água que sobe, sem mostrar nada
    for j in range(16):
        z = 3.0 - 2.4 + 0.32 * j
        x = np.linspace(-3.4, 3.4, 60)
        h = 0.95 * k * np.exp(-(x * x) / 2.2 - (z - 3.0) ** 2 / 1.5) * (1 + 0.06 * np.sin(x * 9 + t * 5 + j))
        if h.max() > 0.02:
            q = np.stack([x, h, np.full(60, z)], 1)
            m.segmentos(q[:-1], q[1:], mix(m.acento, OSSO, 0.2), 2.2, 0.85 * np.clip(h[1:] * 2.2, 0, 1) * (1 - 0.5 * apaga))
    bolhas(m, t, 26, (0, 0.5, 3.0), (3.0, 1.2, 1.5), 0.6 * (1 - 0.6 * apaga), 0.4)
    m.pos["escuro"] = 0.20 * rampa(t, 4.4, dur, vai)


# ---------- 23. comentário e inscrição ----------
def _sino(m, c, s, ang, col, px=6, alfa=1.0):
    w = np.linspace(-1, 1, 25)
    P = np.stack([w * (0.62 + 0.0 * w), np.where(np.abs(w) > 0.98, -0.55, 0.75 * np.sqrt(np.clip(1 - w * w, 0, 1)) - 0.05), 0 * w], 1)
    pts = [(-0.85, -0.55), (-0.62, -0.35), (-0.58, 0.15), (-0.40, 0.55), (0, 0.72), (0.40, 0.55), (0.58, 0.15), (0.62, -0.35), (0.85, -0.55)]
    cs, sn = math.cos(ang), math.sin(ang)
    f = lambda x, y: (c[0] + s * (x * cs - (y - 0.8) * sn), c[1] + s * (0.8 + x * sn + (y - 0.8) * cs), c[2])
    m.linhas([f(*p) for p in pts], col, px, alfa, fecha=True)
    m.linhas([f(0, 0.72), f(0, 0.90)], col, px, alfa)
    m.linhas([f(-0.2, -0.68), f(0, -0.80), f(0.2, -0.68)], col, px, alfa)


def comentario_fim(m, t, dur):
    """Um comentário em branco esperando; depois o botão."""
    m.camera((mix(-0.9, 0.6, t / dur), chaves(t, (0, 2.3), (dur, 2.0)), chaves(t, (0, -8.4), (2.6, -6.6), (dur, -6.9))), (0, chaves(t, (0, 2.1), (2.8, 2.1), (3.6, 1.65), (dur, 1.65)), 0), 40)
    m.fundo(t, 0.36)
    m.grade(op=0.14)
    m.poeira(t)
    L = []
    for i in range(34):
        f = (acaso(i + 99) + t * (0.03 + 0.02 * acaso(i + 7))) % 1
        L.append((3.0 + 13 * acaso(i + 50), (acaso(i) - 0.5) * 24, f * 9 - 1, i, f))
    for z, x, y, i, f in sorted(L, reverse=True):
        _cartao_vazio(m, (x, y, z), (2.9, 0.95), min(1, 6 * f, 6 * (1 - f)) * 0.42 * (1 - 0.5 * z / 16), i)
    c = (0, 2.55, 0)
    halo(m, c, 3.6, 0.40, 1.0)
    cartao(m, c, (5.6, 1.7), 0, 0.98, 0.95, 2.6)
    anel(m, (c[0] - 2.3, c[1] + 0.38, -0.02), 0.24, OSSO, 3.4, 0.95, eixo="z", n=32)
    x0 = c[0] - 1.8
    n = 3 * cl((t - 0.9) / 2.0)                                      # escrevendo
    comp = [3.9, 3.3, 2.2]
    for k in range(3):
        q = cl(n - k)
        if q > 0:
            m.linhas([(x0, c[1] + 0.38 - 0.42 * k, -0.02), (x0 + comp[k] * q, c[1] + 0.38 - 0.42 * k, -0.02)], OSSO, 11, 0.9)
    k = min(2, int(n))
    if (t * 2.2) % 1 < 0.6 or 0.9 < t < 2.9:
        m.quad(cheio(m), (x0 + comp[k] * cl(n - k) + 0.12, c[1] + 0.38 - 0.42 * k, -0.03), (0.07, 0.32), modo=3, c0=m.acento)
    b = rampa(t, 3.05, 3.55)
    ap = rampa(t, 4.12, 4.22) * (1 - rampa(t, 4.24, 4.45))
    if b > 0:
        p = (0, 0.72 - 0.5 * (1 - b), -0.1)
        s = 1 - 0.07 * ap
        on = rampa(t, 4.2, 4.3)
        m.quad(cheio(m), p, (4.3 * s, 0.92 * s), modo=3, c0=mix(mix(FUNDO, OSSO, 0.92), mix(FUNDO, m.acento, 0.85), on), alfa=b)
        m.rotulo("INSCREVER-SE" if on < 0.5 else "INSCRITO", (p[0] + 0.35, p[1] + 0.01, -0.13), 0.47 * s, fonte="monob", px=120, esp=0.08, alfa=b, c=FUNDO)
        _sino(m, (p[0] - 1.75, p[1] - 0.17, -0.14), 0.22 * s, 0.35 * math.sin((t - 4.2) * 24) * on * math.exp(-3 * max(0, t - 4.2)), FUNDO, 5, b)
        if on > 0:
            ondas(m, (0, 0.72, 0.1), t, 4.2, 0.1, 1, 1, 0.1, OSSO)
            for i in range(2):
                k = (t - 4.2 - 0.08 * i) / 0.5
                if 0 < k < 1:
                    w, h = 4.3 + 1.6 * sai(k), 0.92 + 1.2 * sai(k)
                    m.linhas([(-w / 2, 0.72 - h / 2, -0.05), (w / 2, 0.72 - h / 2, -0.05), (w / 2, 0.72 + h / 2, -0.05), (-w / 2, 0.72 + h / 2, -0.05)], OSSO, 4 * (1 - k) + 1, 0.9 * (1 - k), fecha=True)
