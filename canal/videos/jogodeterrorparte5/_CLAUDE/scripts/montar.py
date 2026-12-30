"""Etapa D2: desenha o vídeo inteiro, sem som, a partir do plano.py.
python -P montar.py                 -> out/video_mudo.mp4 (pedaços em paralelo, juntados por cópia)
python -P montar.py 120 150         -> só de 120 s a 150 s, em out/trecho.mp4 (com a voz)
Gameplay: recorte da janela, deriva de 2 %/s alternando o sentido, corte seco. Ilustração: cenas do motor 2.5D na hora."""
import json
import os
import subprocess
import sys
import time

AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.dirname(AQUI)
sys.path[:0] = [AQUI, r"C:\Users\jhonata\Documents\canal-jonato\fluxo-video\motor25d", os.path.join(BASE, "ilustra")]
import numpy as np  # noqa: E402
import plano  # noqa: E402

FF = r"D:\3dengine\storage\pixal3d\venv\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe"
OUT = os.path.join(BASE, "out")
FPS = 60
JANELA = (56, 31, 1808, 1018)
INTEIROS = {"rio_vazio", "canoa_baixo", "gancho", "antes", "ipupiara_tora", "23 14-36-06"}
# telas que precisam de recorte próprio: (take, segundo mínimo) -> x, y, largura, altura em pixels do original
RECORTES = {("21 12-00-41", 0): (930, 90, 970, 546), ("21 13-38-19", 0): (330, 60, 1584, 891), ("21 13-38-19", 300): JANELA, ("21 18-34-56", 0): (170, 106, 1540, 866), ("21 11-09-14", 0): (300, 130, 1400, 788),
            ("21 12-16-29", 0): (170, 106, 1540, 866), ("21 21-08-20", 0): JANELA, ("21 21-08-20", 250): (170, 107, 1540, 866), ("21 21-08-20", 300): JANELA, ("21 10-30-34", 0): JANELA, ("21 10-30-34", 60): (660, 360, 940, 529),
            ("20 18-36-15", 0): (56, 40, 1470, 827), ("23 01-50-53", 17): (96, 60, 1430, 805), ("23 01-50-53", 19): JANELA}   # aviso do T3 Code no canto
# plano mais perto: centro (0..1 do recorte) e aproximação
PERTO = {("23 01-06-24", 41.0): (0.5, 0.40, 1.9), ("21 10-30-34", 2.0): (0.5, 0.55, 1.35), ("23 01-26-47", 2.0): (0.42, 0.40, 1.5), ("23 01-51-58", 0.4): (0.5, 0.5, 1.4)}


def recorte(t):
    if t["take"] in INTEIROS:
        return (0, 0, 1920, 1080)
    c = [(k[1], v) for k, v in RECORTES.items() if k[0] == t["take"] and t["seg"] >= k[1]]
    return max(c)[1] if c else JANELA


def janela(t, u, dur, sentido):
    """Janela de amostra (0..1) no segundo u do plano, com a deriva."""
    x, y, w, h = recorte(t)
    z, cx, cy = 1.0, 0.5, 0.5
    if "p" in t["marcas"]:
        cx, cy, z = PERTO.get((t["take"], t["seg"]), (0.5, 0.5, 1.35))
    if "n" not in t["marcas"]:
        k = 0.02 * min(dur, 9.0)
        f = min(1.0, u / max(dur, 0.01))
        z *= 1 + k * (f if sentido else 1 - f)
    W, H = w / z, h / z
    X = min(max(x + w * cx - W / 2, x), x + w - W)
    Y = min(max(y + h * cy - H / 2, y), y + h - H)
    return X / 1920, Y / 1080, W / 1920, H / 1080


def claridade(lista):
    """Brilho médio do meio de cada plano de gameplay, para clarear o que está escuro demais."""
    arq = os.path.join(BASE, "transcricao", "claridade.json")
    c = json.load(open(arq)) if os.path.exists(arq) else {}
    falta, ps = [], []
    for a, b, t in lista:
        if t["tipo"] == "V":
            s = t["seg"] + (b - a) / 120
            k = f"{t['take']}@{s:.2f}"
            t["chave_luz"] = k
            if k not in c and k not in falta:
                falta.append(k)
                x, y, w, h = recorte(t)
                ps.append((k, subprocess.Popen([FF, "-v", "error", "-ss", f"{s:.2f}", "-i", plano.arquivo(t["take"]), "-frames:v", "1", "-vf", f"scale=1920:1080,crop={int(w)}:{int(h)}:{int(x)}:{int(y)},scale=64:36,format=gray", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)))
                if len(ps) >= 8:
                    k0, p = ps.pop(0)
                    c[k0] = float(np.frombuffer(p.communicate()[0], "u1").mean() / 255)
    for k0, p in ps:
        c[k0] = float(np.frombuffer(p.communicate()[0], "u1").mean() / 255)
    if falta:
        json.dump(c, open(arq, "w"), indent=1)
    return c


def desenhista(m, lista, luz):
    """Devolve desenha(i): monta o quadro i (do vídeo inteiro) em m.f2."""
    from todas import CENAS
    ini = np.array([a for a, _, _ in lista])
    aberto = []
    comp = plano.Compasso()

    def desenha(i):
        k = int(np.searchsorted(ini, i, "right") - 1)
        a, b, t = lista[k]
        for j in (k, k + 1, k + 2):                                 # abre os próximos antes da hora
            if j < len(lista) and lista[j][2]["tipo"] == "V" and (j == k or lista[j][0] - i < 150) and j not in aberto:
                q = lista[j]
                m.abrir_video(j, plano.arquivo(q[2]["take"]), q[2]["seg"], (q[1] - q[0]) / FPS)
                aberto.append(j)
        while aberto and aberto[0] < k:
            m.soltar(aberto.pop(0))
        u, dur = (i - a) / FPS, (b - a) / FPS
        if t["tipo"] == "I":
            v = comp.cena(a, i - a, t)
            m.desenhar(lambda m, s: CENAS[t["cena"]](m, s, t["velho"][1]), v)
        elif t["tipo"] == "X":
            m.desenhar(lambda m, s: m.pos.update(brilho=0, grao=0, vinheta=0, escuro=1.0), u)
        else:
            y = luz.get(t["chave_luz"], 0.2)
            gama = 1.0 + min(0.30, max(0.0, (0.115 - y) * 3.2)) + (0.14 if "c" in t["marcas"] else 0)

            def cena(m, s):
                m.video_tela(k, plano.arquivo(t["take"]), t["seg"], dur, i - a, rec=janela(t, u, dur, k % 2 == 0), gama=gama, ganho=1.06 if "c" in t["marcas"] else 1.0)
                m.pos.update(brilho=0.0, grao=0.010, vinheta=0.0)
            m.desenhar(cena, u)
    return desenha


def pedaco(a, b, arq, cq=22):
    from motor import Motor
    lista, _ = plano.montar()
    luz = claridade(lista)
    m = Motor()
    m.maxrate, m.bf = "24M", 0
    f = desenhista(m, lista, luz)
    return m.gravar_quadros(lambda i: f(a + i), b - a, arq, cq)


def inteiro(vias=5, n=12):
    lista, total = plano.montar()
    claridade(lista)
    custo = np.cumsum([0] + [(b - a) * (3.2 if t["tipo"] == "I" else 1.0) for a, b, t in lista])
    cortes = [0]
    for k in range(1, n):
        j = int(np.argmin(np.abs(custo - custo[-1] * k / n)))
        if j > cortes[-1]:
            cortes.append(j)
    q = [lista[j][0] for j in cortes] + [total]
    partes = [(q[k], q[k + 1], os.path.join(OUT, f"parte_{k:02d}.mp4")) for k in range(len(q) - 1)]
    fila, vivos, t0 = sorted(partes, key=lambda p: p[0] - p[1]), [], time.time()
    while fila or vivos:
        while fila and len(vivos) < vias:
            a, b, arq = fila.pop(0)
            vivos.append((subprocess.Popen([sys.executable, "-P", os.path.abspath(__file__), "--pedaco", str(a), str(b), arq]), a, b))
        for v in list(vivos):
            if v[0].poll() is not None:
                if v[0].returncode:
                    raise SystemExit(f"pedaço {v[1]}-{v[2]} falhou")
                vivos.remove(v)
        time.sleep(0.2)
    lst = os.path.join(OUT, "partes.txt")
    open(lst, "w").write("".join(f"file '{p[2].replace(os.sep, '/')}'\n" for p in partes))
    subprocess.run([FF, "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", "-movflags", "+faststart", os.path.join(OUT, "video_mudo.mp4")], check=True)
    s = time.time() - t0
    print(f"{total} quadros em {s:.0f} s ({total / s:.0f} quadros/s, {total / FPS / s:.1f}x o tempo real)")


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    if len(sys.argv) > 1 and sys.argv[1] == "--pedaco":
        print(f"{sys.argv[2]}-{sys.argv[3]}: {pedaco(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]):.0f} quadros/s", flush=True)
    elif len(sys.argv) > 2:
        a, b = float(sys.argv[1]), float(sys.argv[2])
        mudo = os.path.join(OUT, "trecho_mudo.mp4")
        print(f"{pedaco(round(a * FPS), round(b * FPS), mudo):.0f} quadros/s")
        subprocess.run([FF, "-y", "-v", "error", "-i", mudo, "-ss", str(a), "-t", str(b - a), "-i", os.path.join(BASE, "audio", "voz_v03.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", os.path.join(OUT, "trecho.mp4")], check=True)
    else:
        inteiro()
