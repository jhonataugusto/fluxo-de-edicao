# Prepara as mídias do bloco a (IL-18, IL-19, IL-20, IL-3, ov_il5) em media/a/. Rodar com python -I.
import subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

RAIZ = Path(r"C:\Users\jhonata\Documents\canal-jonato\videos\jogodeterrorparte1")
V = RAIZ / "videos"
M = RAIZ / "_CLAUDE" / "raea" / "media"
OUT = M / "a"
OUT.mkdir(exist_ok=True)
FONTS = M / "fonts"
U1, U5, U6, R11 = (V / f"{n}.mp4" for n in ("2026-11-22 12-41-48", "2026-11-22 12-58-36", "2026-11-22 13-22-32", "2026-11-07 11-40-16"))
FUNDO, OSSO, ACENTO, TINTA = (11, 10, 12), (233, 228, 218), (200, 100, 46), (36, 32, 28)
rng = np.random.default_rng(7)
alvo = set(sys.argv[1:]) or {"il18", "il19", "il20", "il3", "il5"}


def ff(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, args)], check=True)


def quadro(src, t, crop=None):
    tmp = OUT / "_tmp.png"
    ff("-ss", t, "-i", src, "-frames:v", "1", tmp)
    im = Image.open(tmp).convert("RGB")
    tmp.unlink()
    if crop:
        w, h = im.size
        x0, x1, y0, y1 = crop
        im = im.crop((round(w * x0), round(h * y0), round(w * x1), round(h * y1)))
    return im


def cobrir(im, W, H, cx=0.5, cy=0.5, res=Image.LANCZOS):
    s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), res)
    x = min(max(round(im.width * cx - W / 2), 0), im.width - W)
    y = min(max(round(im.height * cy - H / 2), 0), im.height - H)
    return im.crop((x, y, x + W, y + H))


def ruido(w, h, escala, semente):
    r = np.random.default_rng(semente).random((max(2, h // escala), max(2, w // escala))).astype(np.float32)
    return np.asarray(Image.fromarray((r * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), dtype=np.float32) / 255


def duotone(im, claro, gama=1.0, var=0):
    l = np.asarray(im.convert("L"), dtype=np.float32) / 255
    l = np.clip(l + (ruido(im.width, im.height, 3, 100 + var) - 0.5) * 0.10, 0, 1) ** gama
    l = np.round(l * 7) / 7  # posteriza: cara de xerox
    a, b = np.array(FUNDO, np.float32), np.array(claro, np.float32)
    return Image.fromarray((a + (b - a) * l[..., None]).astype(np.uint8))


# ---------- IL-18: mata escurecida + carimbo ----------
if "il18" in alvo:
    mata = cobrir(quadro(U5, 44.5, (0.03, 0.975, 0.18, 0.825)), 1920, 1080)
    for i in range(3):
        duotone(mata, (118, 113, 106), 1.4, i).save(OUT / f"il18_mata_{i}.png")
    f = ImageFont.truetype(str(FONTS / "BigShouldersDisplay-Black.ttf"), 250)
    tw = int(f.getlength("PROTÓTIPO"))
    W, H = tw + 160, 400
    im = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(im)
    d.rectangle([8, 8, W - 9, H - 9], outline=255, width=16)
    d.rectangle([36, 36, W - 37, H - 37], outline=255, width=5)
    d.text((W / 2, H / 2 + 6), "PROTÓTIPO", font=f, fill=255, anchor="mm")
    falha = (ruido(W, H, 6, 1) * 0.6 + ruido(W, H, 40, 2) * 0.4) > 0.34  # tinta falhando
    a = (np.asarray(im, np.float32) / 255 * falha * 0.93 * 255).astype(np.uint8)
    rgba = np.zeros((H, W, 4), np.uint8)
    rgba[..., :3] = ACENTO
    rgba[..., 3] = a
    Image.fromarray(rgba).save(OUT / "il18_carimbo.png")

# ---------- IL-19: AÇÃO (U1) e MEDO (U6) ----------
if "il19" in alvo:
    # AÇÃO: U1 15,5–30 s + 2–6,3 s (pula os buracos pretos de 0:10–0:15), sem a faixa de ícones à esquerda
    ff("-ss", 15.5, "-t", 14.5, "-i", U1, "-ss", 2.0, "-t", 4.3, "-i", U1, "-filter_complex",
       "[0:v]crop=iw*0.975:ih:iw*0.025:0,scale=1920:1080,setsar=1,fps=60[a];[1:v]crop=iw*0.975:ih:iw*0.025:0,scale=1920:1080,setsar=1,fps=60[b];[a][b]concat=n=2:v=1[v]",
       "-map", "[v]", "-an", "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", OUT / "il19_acao.mp4")
    # MEDO: montagem de U6 em câmera lenta 0,5x, recorte central da área do jogo, clareado
    segs = [(240.0, 3.03), (245.7, 3.25), (248.95, 2.1), (244.6, 0.95)]
    ins, fc = [], []
    for i, (s, d) in enumerate(segs):
        ins += ["-ss", s, "-t", d + 0.1, "-i", U6]
        fc.append(f"[{i}:v]crop=iw*0.97:ih*0.60:iw*0.02:ih*0.12,crop=ih*1.5:ih,scale=1620:1080,setsar=1,"
                  f"eq=gamma=1.45:brightness=0.015,setpts=2*(PTS-STARTPTS),fps=60,trim=end={2 * d:.3f}[s{i}]")
    fc.append("".join(f"[s{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=1[v]")
    ff(*ins, "-filter_complex", ";".join(fc), "-map", "[v]", "-an", "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", OUT / "il19_medo.mp4")

# ---------- IL-20: a folha do documento geral ----------
if "il20" in alvo:
    W, H = 600, 780
    mono = lambda s: ImageFont.truetype(str(FONTS / "IBMPlexMono-Regular.ttf"), s)
    monob = lambda s: ImageFont.truetype(str(FONTS / "IBMPlexMono-Bold.ttf"), s)
    mont = ImageFont.truetype(str(FONTS / "Montserrat-ExtraBold.ttf"), 44)
    X = 44
    itens = [  # (desenho) na ordem em que entram; "FRASE" vai numa camada separada
        lambda d: d.text((X, 40), "UMBRIVER — DOCUMENTO GERAL", font=monob(25), fill=TINTA),
        lambda d: d.rectangle([X, 84, W - X, 86], fill=TINTA),
        lambda d: d.text((X, 108), "01  GÊNERO", font=monob(18), fill=TINTA),
        lambda d: d.text((X + 40, 134), "roguelike + survival horror", font=mono(18), fill=TINTA),
        lambda d: d.text((X, 176), "02  CENÁRIO", font=monob(18), fill=TINTA),
        lambda d: d.text((X + 40, 202), "mata amazônica, de dia e de noite", font=mono(18), fill=TINTA),
        lambda d: d.text((X, 244), "03  PREMISSA", font=monob(18), fill=TINTA),
        "FRASE",
        lambda d: d.text((X + 40, 336), "pesquisadores de uma brigada", font=mono(18), fill=TINTA),
        lambda d: d.text((X + 40, 362), "objetivos de dia, eventos à noite", font=mono(18), fill=TINTA),
        lambda d: d.text((X, 404), "04  INIMIGO", font=monob(18), fill=TINTA),
        lambda d: d.text((X + 40, 430), "Capelobo", font=mono(18), fill=TINTA),
    ]
    larg = [470, 500, 430, 490, 360, 480, 450, 300]
    for j, lw in enumerate(larg):  # linhas de texto genérico (cinza, como texto miúdo de longe)
        itens.append(lambda d, j=j, lw=lw: d.rectangle([X, 486 + j * 30, X + lw, 486 + j * 30 + 9], fill=(150, 144, 134)))
    itens.append(lambda d: d.text((W - X, 742), "p. 1", font=mono(15), fill=TINTA, anchor="rs"))
    papel_base = np.array(OSSO, np.float32) * (0.95 + 0.05 * ruido(W, H, 2, 9)[..., None])

    def folha(k):
        im = Image.fromarray(papel_base.astype(np.uint8))
        d = ImageDraw.Draw(im)
        for it in itens[:k]:
            if it != "FRASE":
                it(d)
        return im

    for k in range(len(itens) + 1):
        folha(k).save(OUT / f"il20_folha_{k:02d}.png")
    cheia = np.asarray(folha(len(itens)), np.float32)
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    campo = ruido(W, H, 4, 3) * 0.55 + ruido(W, H, 30, 4) * 0.45
    campo = (campo - campo.min()) / (campo.max() - campo.min())
    N = 30
    for i in range(N):
        p = (i + 1) / N
        limiar = p * 1.6 - 0.3 + (yy - 0.5) * 0.9  # de baixo para cima
        fica = campo > limiar
        # xerox: o papel escurece e ganha pontilhado conforme some
        g = cheia.mean(axis=2, keepdims=True)
        x = np.where(g + (rng.random((H, W, 1)) - 0.5) * 120 * p > 150 - 40 * p, 1.0, 0.18)
        cor = cheia * (1 - p) + (x * np.array(OSSO, np.float32)) * p
        cor *= (1 - 0.35 * p)
        a = fica & (rng.random((H, W)) > p * 0.5)
        rgba = np.dstack([cor.clip(0, 255), a[..., None] * 255.0]).astype(np.uint8)
        Image.fromarray(rgba).save(OUT / f"il20_some_{i:02d}.png")
    for nome, cor in (("tinta", TINTA), ("osso", OSSO), ("acento", ACENTO)):
        im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((X + 40, 272), "Sobreviver à noite.", font=mont, fill=cor)
        im.save(OUT / f"il20_frase_{nome}.png")

# ---------- IL-3: o pesquisador chegando, em câmera lenta ----------
if "il3" in alvo:
    # área do jogo sem o texto de depuração do topo; 2,7 s viram 9 s (mistura de quadros)
    ff("-ss", 179.4, "-t", 2.8, "-i", U6, "-vf",
       "crop=1862:556:38:222,scale=-2:802:flags=lanczos,crop=1920:802:302:0,eq=gamma=1.12,"
       "setpts=3.3334*(PTS-STARTPTS),minterpolate=fps=60:mi_mode=blend,trim=end=9.05",
       "-an", "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", OUT / "il3_pesquisador.mp4")
    W, H = 2600, 803
    a = ruido(W, H, 90, 11) * 0.6 + ruido(W, H, 30, 12) * 0.4
    a = np.clip((a - 0.35) * 1.6, 0, 1) * (0.25 + 0.75 * np.linspace(0, 1, H)[:, None] ** 1.5) * 0.42
    rgba = np.zeros((H, W, 4), np.uint8)
    rgba[..., :3] = (150, 152, 150)
    rgba[..., 3] = (a * 255).astype(np.uint8)
    Image.fromarray(rgba).filter(ImageFilter.GaussianBlur(6)).save(OUT / "il3_nevoa.png")

# ---------- IL-5: folha borrada (Roblox) × folha nítida (Unreal) ----------
if "il5" in alvo:
    PW, PH = 800, 580
    r = quadro(R11, 28.3, (0, 0.9, 0.13, 0.73)).crop((430, 100, 430 + 560, 100 + 406))
    r.resize((PW, PH), Image.BICUBIC).save(OUT / "il5_borrado.png")
    u = quadro(U6, 22, (0.02, 0.99, 0.12, 0.72)).crop((880, 10, 880 + 500, 10 + 362))
    u.resize((PW, PH), Image.NEAREST).save(OUT / "il5_nitido.png")
print("ok", sorted(alvo))
