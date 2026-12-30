# Quadro do R1 (1-1.mp4 0:22) em xerox (osso sobre transparente, 3 variações "fervendo") e rachado em cacos.
import pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

M = pathlib.Path(r"C:\Users\jhonata\Documents\canal-jonato\videos\jogodeterrorparte1\_CLAUDE\raea\media\b")
OSSO = (233, 228, 218)
src = Image.open(M / "r1.png").convert("L")
W, H = src.size
g = np.asarray(src, dtype=np.float32) / 255.0
# contraste local para o chão quadriculado não virar mancha
blur = np.asarray(src.filter(ImageFilter.GaussianBlur(9)), dtype=np.float32) / 255.0
detalhe = g - blur

# cacos: polígonos a partir de um ponto de impacto (fixo, semente fixa)
rng = np.random.default_rng(7)
cx, cy = int(W * 0.42), int(H * 0.46)
angs = np.sort(rng.uniform(0, 2 * np.pi, 7))
far = 3 * max(W, H)
cacos = []
for i in range(len(angs)):
    a0, a1 = angs[i], angs[(i + 1) % len(angs)] + (2 * np.pi if i == len(angs) - 1 else 0)
    mid = (a0 + a1) / 2
    pts = [(cx, cy)]
    for a in (a0, mid, a1):
        pts.append((cx + far * np.cos(a), cy + far * np.sin(a)))
    cacos.append(pts)

for v in range(3):
    ruido = rng.normal(0, 0.035, g.shape)
    tinta = (g + ruido < 0.30 + 0.02 * v) | (detalhe + ruido * 0.5 < -0.045)  # escuro vira tinta
    a = (tinta * 255).astype(np.uint8)
    rgba = np.dstack([np.full_like(a, c) for c in OSSO] + [a])
    img = Image.fromarray(rgba, "RGBA")
    img.save(M / f"r1x_{v}.png")
    for k, pts in enumerate(cacos):
        mask = Image.new("L", (W, H), 0)
        ImageDraw.Draw(mask).polygon(pts, fill=255)
        piece = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        piece.paste(img, (0, 0), mask)
        piece.save(M / f"r1c{k}_{v}.png")
print(W, H, len(cacos), [round(float(x), 3) for x in angs])
