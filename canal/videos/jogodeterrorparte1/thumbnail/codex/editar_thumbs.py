"""Edita somente pixels dos prints reais, com Pillow e numpy.

Uso: py -3 editar_thumbs.py
Recortes: (esquerda, topo, direita exclusiva, base exclusiva), no print original.
Nao usa geracao, preenchimento generativo, desenho de modelos ou deformacao.
"""

from pathlib import Path
import hashlib
import json

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


ROOT = Path(__file__).resolve().parent
CHECK = ROOT / "verificacao"
SIZE = (1280, 720)
CROP_A = (280, 170, 1144, 656)  # 864 x 486, exatamente 16:9
CROP_B = (350, 216, 862, 504)   # 512 x 288, exatamente 16:9


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def polygon_mask(size, coordinates, feather=2):
    """Mascara de ajuste tonal; nunca acrescenta uma forma visivel na imagem."""
    mask = Image.new("L", size)
    ImageDraw.Draw(mask).polygon(coordinates, fill=255)
    return np.asarray(mask.filter(ImageFilter.GaussianBlur(feather)),
                      dtype=np.float32)[..., None] / 255.0


def saturation(rgb, amount):
    luma = (rgb * np.array([0.2126, 0.7152, 0.0722])).sum(2, keepdims=True)
    return np.clip(luma + (rgb - luma) * amount, 0, 1)


def mix(a, b, mask):
    return a * (1 - mask) + b * mask


def compress_highlights(rgb, knee=.76):
    """Curva suave acima do joelho, preservando textura nas partes claras."""
    excess = np.maximum(rgb - knee, 0)
    return np.where(rgb > knee,
                    knee + (1 - knee) * (1 - np.exp(-excess / (1 - knee))),
                    rgb)


def to_image(rgb):
    return Image.fromarray(np.uint8(np.clip(rgb * 255 + 0.5, 0, 255)))


def remove_crosshair(image):
    """Substitui APENAS os 36 pixels brancos da mira por pixels vizinhos.

    Copia literal do print, sem inpainting/interpolacao. Nos tracos horizontais
    usa a mesma coluna duas linhas abaixo; nos verticais, duas colunas a direita.
    O traco esquerdo sobrepoe uma pequena parte da garra: a copia vertical
    conserva a textura local existente, sem mexer no contorno do modelo.
    """
    original = np.asarray(image).copy()
    result = original.copy()
    for left, top, right, bottom in (
        (404, 344, 405, 353), (384, 364, 393, 365),
        (417, 364, 426, 365), (404, 377, 405, 386),
    ):
        for y in range(top, bottom):
            for x in range(left, right):
                if np.all(original[y, x] > 235):
                    result[y, x] = (original[y + 2, x] if bottom - top == 1
                                    else original[y, x + 2])
    return Image.fromarray(result)


def finish(rgb, crop, filename):
    # Todos os ajustes/mascaras acontecem na resolucao de origem.
    # A unica ampliacao da imagem usa NEAREST e escala uniforme.
    image = to_image(rgb).crop(crop)
    assert image.width * 9 == image.height * 16
    yy, xx = np.mgrid[0:image.height, 0:image.width]
    distance = ((xx / (image.width - 1) - .5) / .71) ** 2
    distance += ((yy / (image.height - 1) - .5) / .71) ** 2
    vignette = 1 - .14 * np.clip(distance, 0, 1)[..., None]
    image = to_image(np.asarray(image, dtype=np.float32) / 255 * vignette)
    image = image.resize(SIZE, Image.Resampling.NEAREST)
    image.save(ROOT / filename)
    # LANCZOS apenas para simular a reducao do YouTube, nunca para ampliar.
    preview = image.resize((320, 180), Image.Resampling.LANCZOS)
    preview.save(CHECK / filename.replace(".png", "_320.png"))
    return image


def edit_a():
    image = remove_crosshair(Image.open(ROOT / "ref_noite_capelobo_pesquisador.png").convert("RGB"))
    rgb = np.asarray(image, dtype=np.float32) / 255
    monster = polygon_mask(image.size, [
        (307, 286), (328, 286), (346, 281), (368, 285), (383, 298),
        (391, 333), (380, 338), (387, 351), (399, 369), (384, 375),
        (361, 370), (339, 378), (321, 371), (316, 348), (311, 332),
        (300, 317), (301, 302),
    ], 1.5)
    researcher = polygon_mask(image.size, [
        (1027, 217), (1057, 213), (1082, 226), (1080, 252),
        (1121, 285), (1118, 344), (1104, 390), (1091, 432),
        (1085, 485), (1069, 536), (1066, 581), (1043, 586),
        (1019, 576), (994, 578), (943, 568), (946, 546),
        (970, 542), (981, 485), (996, 446), (981, 432),
        (951, 432), (951, 411), (972, 389), (993, 357),
        (1000, 298), (1014, 273), (1028, 255),
    ], 2)
    subjects = np.maximum(monster, researcher)
    # A mata escura permanece escura; nao ha recuperacao inventada de detalhes.
    background = np.asarray(image.filter(ImageFilter.GaussianBlur(.48)),
                            dtype=np.float32) / 255
    background = saturation(background, .88) * .72
    result = mix(background, rgb, subjects)
    # Ganho e curva sobre a textura capturada do Capelobo.
    monster_grade = saturation(compress_highlights(np.power(rgb, .88) * 1.95), 1.06)
    result = mix(result, monster_grade, monster)
    researcher_grade = saturation(compress_highlights(np.power(rgb, .96) * 1.14), 1.12)
    result = mix(result, researcher_grade, researcher)
    return finish(result, CROP_A, "thumb_edit_A.png")


def edit_b():
    image = Image.open(ROOT / "ref_neblina_capelobo.png").convert("RGB")
    rgb = np.asarray(image, dtype=np.float32) / 255
    monster = polygon_mask(image.size, [
        (483, 252), (512, 245), (534, 254), (548, 275), (555, 297),
        (566, 307), (557, 327), (554, 356), (556, 383), (563, 424),
        (545, 441), (527, 430), (520, 402), (512, 373), (507, 397),
        (502, 434), (485, 440), (465, 432), (460, 405), (470, 372),
        (470, 348), (451, 337), (452, 313), (462, 294), (473, 278),
    ], .8)
    # A trilha verde aparece entre os bracos e junto aos pes. Restringe o ganho
    # aos tons quentes ja existentes, evitando clarear o chao junto ao contorno.
    warm_pixels = np.clip((rgb[..., 0:1] - rgb[..., 1:2] - .004) / .035, 0, 1)
    monster_tones = monster * warm_pixels
    gun = polygon_mask(image.size, [
        (704, 379), (733, 354), (765, 355), (794, 385), (838, 405),
        (884, 410), (915, 451), (915, 503), (926, 570), (910, 607),
        (677, 607), (683, 504), (697, 465), (731, 452), (707, 430),
    ], 2)
    subjects = np.maximum(monster, gun)
    blurred = np.asarray(image.filter(ImageFilter.GaussianBlur(.65)),
                         dtype=np.float32) / 255
    background = saturation(blurred, .85) * .74
    result = mix(background, rgb * .94, subjects)
    monster_grade = saturation(compress_highlights(((rgb - .10) * 1.12 + .10) * 1.08), 1.06)
    result = mix(result, monster_grade, monster_tones)
    return finish(result, CROP_B, "thumb_edit_B.png")


def main():
    CHECK.mkdir(exist_ok=True)
    protected = sorted(ROOT.glob("ref_*")) + sorted(ROOT.glob("thumb_codex_*.png"))
    before = {p.name: digest(p) for p in protected if p.is_file()}
    edit_a()
    edit_b()
    after = {p.name: digest(p) for p in protected if p.is_file()}
    assert before == after, "Um arquivo protegido foi alterado!"
    report = {
        "size": list(SIZE), "crop_coordinate_system": "left, top, right exclusive, bottom exclusive",
        "A": {"source": "ref_noite_capelobo_pesquisador.png", "crop": CROP_A},
        "B": {"source": "ref_neblina_capelobo.png", "crop": CROP_B},
        "enlargement": "NEAREST", "protected_files_sha256": after,
        "crosshair": "36 existing white UI pixels replaced with adjacent source pixels in A",
    }
    (CHECK / "thumb_edit_verificacao.json").write_text(
        json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print("Criadas thumb_edit_A.png e thumb_edit_B.png: 1280x720, RGB.")
    print(f"Recortes A={CROP_A}; B={CROP_B}")
    print("Previas 320x180 em verificacao/. Referencias e thumbs anteriores intactas (SHA-256).")


if __name__ == "__main__":
    main()
