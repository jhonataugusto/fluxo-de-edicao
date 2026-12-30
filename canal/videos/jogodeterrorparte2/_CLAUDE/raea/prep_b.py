# Prepara as mídias do bloco b em media/b/: cortes dos takes, a borda marrom, grão, fontes e texto real do repositório.
# Rodar com python -I prep_b.py [nomes de clipe...]
import json, shutil, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image

RAEA = Path(__file__).resolve().parent
OUT = RAEA / "media" / "b"
OUT.mkdir(parents=True, exist_ok=True)
V = Path(r"C:\Users\jhonata\Videos")
FONTES = Path(r"C:\Users\jhonata\Documents\canal-jonato\fluxo-video\perfis\jonato\fontes")
DOCS = Path(r"C:\Users\jhonata\Documents\Umbriver\docs\features\interaction-base")
T0 = 176.4833


def take(k):
    return next(V.glob(f"2026-{k}*"))


# recortes (w, h, x, y) no quadro 1920x1080 do take
FULL = (1872, 1053, 48, 13)        # jogo em tela cheia, sem a faixa da barra de tarefas
VP1125 = (1004, 565, 290, 135)     # viewport do editor no 11-26 11-25, na UI
D2046 = (1264, 711, 50, 80)        # janela do jogo dentro do Discord
CARD2231 = (1404, 437, 52, 135)    # viewport do editor no 11-24 22-31 (cartão)
CARD1138 = (720, 540, 290, 250)    # conversa com a IA mostrando o print (sem o painel com caminho)
BORDA1138 = (1366, 426, 302, 327)  # o print ampliado da borda
FORUM = (1226, 850, 684, 150)      # a página do fórum
IN1101 = (790, 180, 540, 900)      # campo de texto com /grill-me
CH1102 = (800, 340, 540, 80)       # pedido + lista da IA

# nome, take, segundo no take, início e fim no bloco (s), recorte, escala para 1920x1080?, áudio do jogo?
CLIPS = [
    ("c01", "11-25 11-32", 0.0, 0.0, 6.10, FULL, True, True),
    ("c02", "11-25 11-32", 8.0, 6.10, 11.50, FULL, True, True),
    ("c03", "11-25 11-32", 14.0, 11.50, 16.30, FULL, True, True),
    ("c04", "11-26 11-25", 0.0, 23.30, 27.40, VP1125, True, False),
    ("c05", "11-25 11-32", 20.0, 27.40, 33.80, FULL, True, True),
    ("c06", "11-26 11-38", 10.6, 33.80, 36.30, BORDA1138, False, False),
    ("c07", "11-24 22-31", 11.0, 36.30, 41.40, CARD2231, False, False),
    ("c08", "11-26 11-38", 13.0, 41.40, 47.50, CARD1138, False, False),
    ("c09", "11-26 11-52", 30.0, 47.50, 64.50, FORUM, False, False),
    ("c10", "11-25 11-32", 26.0, 64.50, 70.00, FULL, True, True),
    ("c11", "11-25 17-26", 20.0, 70.00, 75.20, FULL, True, True),
    ("c12", "11-26 11-25", 3.0, 75.20, 78.20, VP1125, True, False),
    ("c13", "11-25 17-26", 100.0, 95.00, 99.00, FULL, True, True),
    ("c14", "11-25 11-32", 30.0, 99.00, 103.20, FULL, True, True),
    ("c15", "11-26 09-30", 0.0, 112.70, 118.90, FULL, True, True),
    ("c16", "11-25 17-26", 6.0, 118.90, 122.90, FULL, True, True),
    ("c17", "11-26 09-30", 29.0, 122.90, 126.50, FULL, True, True),
    ("c18", "11-26 09-30", 4.5, 130.50, 136.50, FULL, True, True),
    ("c19", "11-25 17-26", 50.0, 136.50, 142.50, FULL, True, True),
    ("c20", "11-26 09-30", 21.0, 142.50, 148.40, FULL, True, True),
    ("c21", "11-25 17-26", 58.0, 148.40, 151.30, FULL, True, True),
    ("c22", "11-26 09-30", 10.0, 151.30, 152.00, FULL, True, True),
    ("c23", "11-25 17-26", 72.0, 152.00, 154.00, FULL, True, True),
    ("c24", "11-25 17-26", 86.0, 154.00, 158.40, FULL, True, True),
    ("c25", "11-25 11-01", 20.0, 158.40, 164.00, IN1101, False, False),
    ("c26", "11-25 11-02", 6.0, 178.30, 184.00, CH1102, False, False),
    ("c27", "11-25 11-02", 16.0, 184.00, 189.40, CH1102, False, False),
    ("c28", "11-25 11-32", 2.0, 197.30, 202.50, FULL, True, True),
    ("c29", "11-25 11-32", 33.0, 202.50, 207.00, FULL, True, True),
    ("c30", "11-25 20-46", 0.0, 207.00, 212.40, D2046, True, True),
    ("c31", "11-25 11-32", 36.0, 212.40, 217.60, FULL, True, True),
    ("c32", "11-25 20-46", 5.0, 217.60, 222.60, D2046, True, False),
    ("c33", "11-26 09-30", 40.0, 246.30, 254.00, FULL, True, True),
    ("c34", "11-26 11-07", 10.0, 254.00, 260.65, FULL, True, True),
]


def F(t):
    return round(t * 60)


def ff(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, a)], check=True)


def corta(nome, k, s, a, b, crop, cheio, som):
    n = F(b) - F(a)
    w, h, x, y = crop
    vf = f"crop={w}:{h}:{x}:{y}" + (",scale=1920:1080:flags=lanczos" if cheio else "") + ",fps=60,format=yuv420p"
    aud = ["-c:a", "aac", "-b:a", "128k"] if som else ["-an"]
    ff("-ss", s, "-i", take(k), "-frames:v", n, "-vf", vf, "-c:v", "libx264", "-crf", "18", "-preset", "fast", *aud,
       "-t", n / 60, OUT / f"{nome}.mp4")


alvo = set(sys.argv[1:])
for c in CLIPS:
    if not alvo or c[0] in alvo:
        corta(*c)
        print("ok", c[0])

if not alvo:
    # a borda marrom, quadro limpo do print ampliado
    w, h, x, y = BORDA1138
    ff("-ss", 11.6, "-i", take("11-26 11-38"), "-frames:v", 1, "-vf", f"crop={w}:{h}:{x}:{y}", OUT / "borda.png")
    # grão leve, 3 quadros
    rng = np.random.default_rng(5)
    for i in range(3):
        g = rng.integers(0, 256, (1080, 1920), dtype=np.uint8)
        a = np.full((1080, 1920), 16, np.uint8)
        Image.fromarray(np.dstack([g, g, g, a]), "RGBA").save(OUT / f"grao_{i}.png")
    fo = OUT / "fonts"
    fo.mkdir(exist_ok=True)
    for f in ("BigShouldersDisplay-Black.ttf", "Montserrat-ExtraBold.ttf", "IBMPlexMono-Regular.ttf", "IBMPlexMono-Bold.ttf"):
        shutil.copy(FONTES / f, fo / f)
    # texto real do repositório
    grill = (DOCS / "grill.md").read_text(encoding="utf-8").splitlines()
    dec = [l for l in grill if l.startswith("| ") and l[2:3].isdigit()]
    decis = []
    for l in dec:
        cel = [c.strip() for c in l.strip("|").split("|")]
        decis.append([cel[0], cel[1].replace("**", "")])
    fixes = []
    for p in sorted(DOCS.glob("fix-00*.md")):
        h1 = p.read_text(encoding="utf-8").splitlines()[0]
        fixes.append(h1.lstrip("# ").replace(" (interaction-base)", ""))
    f7 = (DOCS / "fix-007-postprocess-warmup.md").read_text(encoding="utf-8").splitlines()
    repo = {"grillTitulo": grill[0].lstrip("# "), "grillPedido": grill[6], "decisoes": decis, "fixes": fixes,
            "f7": [l for l in f7 if l.strip()][:12]}
    (OUT / "repo.json").write_text(json.dumps(repo, ensure_ascii=False, indent=1), encoding="utf-8")
    (OUT / "clips.json").write_text(json.dumps([[c[0], F(c[3]), F(c[4]) - F(c[3]), c[6], c[7]] for c in CLIPS]), encoding="utf-8")
    print("extras ok")
