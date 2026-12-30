"""Duas thumbnails de teste (1280x720) com quadros reais e as fontes do canal."""
import random, sys
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps

D = sys.argv[1]
F = r"C:\Users\jhonata\Documents\canal-jonato\fluxo-video\perfis\jonato\fontes"
FUNDO, PAPEL, ACENTO = (11, 10, 12), (233, 228, 218), (200, 100, 46)  # acento: laranja da brigada, apagado
W, H = 1280, 720
VIEWPORT_UE = (52, 135, 1878, 888)      # área do jogo no editor da Unreal
VIEWPORT_RBX = (3, 165, 1340, 804)      # área do jogo no Roblox Studio


def cobrir(img, box, foco=(0.5, 0.5)):
    """Recorta box e preenche (W,H) mantendo o foco."""
    img = img.crop(box)
    return ImageOps.fit(img, (W, H), Image.LANCZOS, centering=foco)


def grao(img, forca=14):
    random.seed(7)
    g = Image.effect_noise((W, H), forca).convert("RGB")
    return Image.blend(img, ImageEnhance.Brightness(g).enhance(0.9), 0.06)


def vinheta(img, forca=0.75):
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).ellipse((-W * 0.25, -H * 0.3, W * 1.25, H * 1.3), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(160))
    escuro = ImageEnhance.Brightness(img).enhance(1 - forca)
    return Image.composite(img, escuro, m)


def texto(d, xy, s, tam, cor, fonte="BigShouldersDisplay-Black.ttf", sombra=True):
    f = ImageFont.truetype(f"{F}\\{fonte}", tam)
    if sombra:
        d.text((xy[0] + 5, xy[1] + 6), s, font=f, fill=FUNDO)
    d.text(xy, s, font=f, fill=cor)


# A: antes e depois. Roblox (esquerda, duotone) x Unreal à noite com o Capelobo.
# recorte sem o texto de depuração (canto superior esquerdo) e com o Capelobo maior
noite = cobrir(Image.open(f"{D}/noite_full.png").convert("RGB"), (450, 180, 1700, 883), (0.5, 0.5))  # Capelobo logo depois do corte
noite = ImageEnhance.Contrast(ImageEnhance.Brightness(noite).enhance(1.15)).enhance(1.15)
rbx = Image.open(f"{D}/roblox_full.png").convert("RGB").crop((450, 230, 870, 804))  # o boneco, sem os ícones do Roblox
rbx = ImageOps.fit(rbx, (440, H), Image.LANCZOS, centering=(0.5, 0.5))
rbx = ImageOps.colorize(ImageOps.grayscale(rbx), FUNDO, PAPEL)  # duotone fundo/papel do perfil
a = noite.copy()
corte = Image.new("L", (W, H), 0)
ImageDraw.Draw(corte).polygon([(0, 0), (430, 0), (330, H), (0, H)], fill=255)
a.paste(rbx, (0, 0), corte.crop((0, 0, 440, H)))
d = ImageDraw.Draw(a)
d.line([(430, 0), (330, H)], fill=ACENTO, width=10)
a = vinheta(a, 0.45)
d = ImageDraw.Draw(a)
texto(d, (60, 40), "ROBLOX", 54, PAPEL, "IBMPlexMono-Bold.ttf")
texto(d, (760, 500), "12 DIAS", 190, PAPEL)
d.rectangle((768, 690, 1210, 700), fill=ACENTO)
grao(a).save(f"{D}/thumb_A_antes_depois.jpg", quality=92)

# B: o Capelobo na trilha com neblina, pergunta curta.
neb = cobrir(Image.open(f"{D}/neblina_cap.png").convert("RGB"), (420, 222, 1500, 830), (0.5, 0.5))
neb = ImageEnhance.Color(neb).enhance(0.7)
neb = vinheta(ImageEnhance.Contrast(neb).enhance(1.2), 0.6)
d = ImageDraw.Draw(neb)
texto(d, (60, 470), "FEITO", 120, PAPEL)
texto(d, (60, 575), "POR IA?", 120, ACENTO)
grao(neb).save(f"{D}/thumb_B_capelobo.jpg", quality=92)
print("ok")
