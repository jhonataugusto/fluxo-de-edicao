# Prepara a mídia do bloco C: fontes, grão, cortes dos takes e o still do print. Gera media/c/segs.json.
import json, os, shutil, subprocess, glob, random
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(AQUI, "media", "c")
os.makedirs(os.path.join(M, "fonts"), exist_ok=True)
FONTES = r"C:\Users\jhonata\Documents\canal-jonato\fluxo-video\perfis\jonato\fontes"
for f in ["BigShouldersDisplay-Black.ttf", "Montserrat-ExtraBold.ttf", "IBMPlexMono-Regular.ttf", "IBMPlexMono-Bold.ttf"]:
    shutil.copy(os.path.join(FONTES, f), os.path.join(M, "fonts", f))

# grão: 3 quadros de ruído monocromático translúcido
for k in range(3):
    rnd = random.Random(k)
    im = Image.new("LA", (960, 540))
    im.putdata([(v, 14) for v in (rnd.randrange(256) for _ in range(960 * 540))])
    im.resize((1920, 1080), Image.NEAREST).save(os.path.join(M, f"grao_{k}.png"))

V = r"C:\Users\jhonata\Videos"
def take(tag):
    return glob.glob(os.path.join(V, f"2026-{tag}*.mkv"))[0]

# (take, segundo no take, início no bloco, fim no bloco) — tempos do bloco em segundos
SEG = [
    ("11-26 18-37", 122, 0.0, 5.9),     # combo do facão gerado (ângulo errado)
    ("11-26 18-37", 128, 5.9, 11.4),
    ("11-26 19-10", 18, 11.4, 18.6),    # ela gerando ângulos errados de novo
    ("11-26 19-08", 0, 18.6, 24.0),     # o quadro do facão no Paint
    # 24.0-36.9: motion do print (still)
    # 36.9-48.6: motion errado x o que eu queria (usa o corte 0 e o still)
    ("11-26 19-10", 60, 48.6, 55.7),    # mais tentativas no chat
    ("11-26 19-08", 30, 55.7, 59.0),
    ("11-26 17-05", 0, 59.0, 66.1),     # Blender
    ("11-26 18-37", 232, 66.1, 72.9),   # print com as linhas de ângulo e o pedido
    ("11-26 18-37", 132, 72.9, 79.8),   # o combo no ângulo
    ("11-26 16-23", 60, 79.8, 85.3),
    ("11-26 17-11", 150, 85.3, 91.6),   # braços de 1ª pessoa no Blender
    ("11-26 17-11", 300, 91.6, 96.7),
    # 96.7-112.9: motion troncos separados
    ("11-26 17-05", 12, 112.9, 121.6),
    ("11-26 17-45", 2, 121.6, 127.9),   # gerando nado com IA
    ("11-26 21-24", 8, 127.9, 133.8),   # primeiro nado
    ("11-26 21-24", 44, 133.8, 140.6),  # a mão de lego
    ("11-26 21-24", 58, 140.6, 146.0),
    ("12-01 09-09", 60, 146.0, 153.0),  # Blender, corrigindo a mão
    ("12-01 09-09", 250, 153.0, 160.0),
    ("12-01 09-09", 400, 160.0, 166.0),
    ("12-01 09-18", 2, 166.0, 170.3),
    ("11-26 19-36", 20, 170.3, 176.4),  # a canoa
    ("11-26 19-36", 75, 176.4, 183.5),
    ("11-26 19-41", 0, 183.5, 190.0),   # soldados que não te veem
    ("11-26 19-41", 20, 190.0, 196.5),
    ("11-26 19-41", 32, 196.5, 203.9),
    ("11-26 19-41", 45, 203.9, 210.0),
    ("11-26 19-36", 120, 210.0, 215.3),
    ("11-26 19-43", 0, 215.3, 222.3),   # ragdoll
    ("11-26 19-43", 8, 222.3, 229.8),
    ("11-26 15-40", 10, 229.8, 236.7),
    ("11-26 15-40", 25, 236.7, 243.0),
    ("11-26 16-23", 0, 243.0, 249.6),
    ("11-26 19-43", 14, 249.6, 255.2),
    ("11-26 16-23", 20, 255.2, 259.9),
    ("11-26 16-23", 40, 259.9, 264.1),
]
out = []
for i, (t, s, a, b) in enumerate(SEG):
    nome = f"v{i:02d}.mp4"
    dst = os.path.join(M, nome)
    if not os.path.exists(dst):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(s), "-t", f"{b - a + 0.5:.2f}", "-i", take(t),
                        "-vf", "scale=1920:1080,fps=60", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
                        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-ac", "2", dst], check=True)
    out.append({"src": f"c/{nome}", "a": a, "b": b})
json.dump(out, open(os.path.join(M, "segs.json"), "w"), indent=0)

# still do print com os ângulos desenhados (18-37 ~ 236 s)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "236", "-i", take("11-26 18-37"), "-frames:v", "1",
                os.path.join(M, "print.png")], check=True)
print("ok", len(out))
