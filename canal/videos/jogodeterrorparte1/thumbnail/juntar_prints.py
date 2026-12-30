"""Thumbnail com duas capturas reais (soldado + Capelobo), sem gerar imagem. Saída 1920x1080.
Cor: só níveis e um pouco de saturação (o jonato rejeitou o visual dessaturado e escuro). Nitidez: unsharp leve depois da ampliação."""
import os
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

DESK = r"C:\Users\jhonata\Desktop"
OUT = os.path.dirname(os.path.abspath(__file__))
W, H = 1920, 1080
ACENTO = (200, 100, 46)

cap = Image.open(os.path.join(DESK, "Captura de tela 2026-11-22 163546.png")).convert("RGB")
sol = Image.open(os.path.join(DESK, "Captura de tela 2026-11-22 163828.png")).convert("RGB")


def painel(img, box, tam, foco=(0.5, 0.5)):
    # os recortes deixam de fora o gizmo de eixos do editor (canto inferior esquerdo)
    return ImageOps.fit(img.crop(box), tam, Image.LANCZOS, centering=foco)


def realce(img):
    img = ImageOps.autocontrast(img, cutoff=0.5)  # preto mais preto e branco mais branco, sem mudar o tom
    img = ImageEnhance.Color(img).enhance(1.15)
    return img.filter(ImageFilter.UnsharpMask(radius=2, percent=90, threshold=2))


# C1: dividida em diagonal. Esquerda: o soldado encarando você. Direita: o Capelobo debruçado.
esq = realce(painel(sol, (500, 90, 1200, 879), (1010, H)))
dir_ = realce(painel(cap, (380, 0, 1300, 878), (1100, H), (0.5, 0.3)))
c1 = Image.new("RGB", (W, H))
c1.paste(dir_, (W - 1100, 0))
mask = Image.new("L", (W, H), 0)
ImageDraw.Draw(mask).polygon([(0, 0), (1010, 0), (870, H), (0, H)], fill=255)
base = Image.new("RGB", (W, H))
base.paste(esq, (0, 0))
c1 = Image.composite(base, c1, mask)
ImageDraw.Draw(c1).line([(1010, 0), (870, H)], fill=ACENTO, width=12)  # a borda que ele escolheu manter
c1.save(os.path.join(OUT, "thumb_v2_soldado_capelobo.jpg"), quality=95)

# C2: só o Capelobo, com as garras abertas.
realce(painel(cap, (100, 0, 1700, 878), (W, H), (0.5, 0.3))).save(os.path.join(OUT, "thumb_v2_capelobo.jpg"), quality=95)
print("ok")
