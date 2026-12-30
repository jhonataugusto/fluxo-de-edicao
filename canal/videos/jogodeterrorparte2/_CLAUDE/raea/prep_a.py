# Corta os trechos do bloco A para media/a/ (recorta a faixa do editor à esquerda). Rodar com python -I prep_a.py [nomes].
import subprocess, sys
from pathlib import Path

V = Path(r"C:\Users\jhonata\Videos")
OUT = Path(__file__).parent / "media" / "a"
T = {
    "mar": "2026-12-01 21-31-10*", "noite": "2026-12-01 21-36-02*", "arvore": "2026-11-29 23-15-58*",
    "lapis": "2026-11-28 09-11-35*", "cape": "2026-11-24 06-40-06*", "moon": "2026-11-24 06-41-23*",
    "sombra": "2026-11-24 16-46-04*", "psx": "2026-11-24 16-53-58*",
}
CROP = "crop=1868:1050:52:15"
ZOOM = "crop=640:360:660:340"  # moonwalk: o Capelobo é um ponto no horizonte
# nome: (take, início, duração, filtro)
CORTES = {
    "h1": ("mar", 51.0, 1.7, CROP), "h2": ("noite", 14.5, 1.5, CROP), "h3": ("mar", 61.0, 2.2, CROP),
    "h4": ("noite", 10.6, 2.4, CROP), "h5": ("mar", 69.0, 3.0, CROP), "h6": ("noite", 16.4, 2.0, CROP),
    "c7": ("arvore", 9.5, 5.4, CROP), "c8": ("arvore", 29.0, 4.5, CROP), "c9": ("arvore", 0.0, 5.4, CROP),
    "c10": ("mar", 54.0, 3.9, CROP), "c11": ("arvore", 14.0, 3.5, CROP), "c12": ("lapis", 6.5, 2.4, CROP),
    "c13": ("mar", 64.0, 2.3, CROP), "c14": ("noite", 28.0, 3.1, CROP), "c15": ("mar", 0.0, 2.9, CROP),
    "c16": ("arvore", 36.0, 5.1, CROP), "c17": ("mar", 45.0, 4.9, CROP),
    "c18": ("cape", 0.0, 5.5, CROP), "c19": ("cape", 18.5, 4.1, CROP), "c20": ("cape", 25.5, 4.4, CROP),
    "c21": ("cape", 11.5, 4.0, CROP), "c22": ("moon", 0.0, 5.8, ZOOM), "c23": ("cape", 29.4, 3.8, CROP),
    "c24": ("cape", 20.0, 2.5, CROP),
    "p0": ("mar", 72.0, 4.4, CROP), "lp": ("lapis", 1.4, 2.1, CROP),
    "c25": ("sombra", 42.0, 4.1, CROP), "c26": ("sombra", 46.0, 4.9, CROP), "c27": ("sombra", 0.0, 4.8, CROP),
    "c28": ("sombra", 5.0, 4.4, CROP), "c29": ("psx", 0.0, 4.6, CROP), "c30": ("psx", 9.0, 4.1, CROP),
    "c31": ("psx", 15.5, 3.2, CROP), "c32": ("sombra", 18.5, 5.1, CROP), "c33": ("psx", 18.0, 5.8, CROP),
    "c34": ("sombra", 50.8, 3.6, CROP), "c35": ("sombra", 64.3, 4.7, CROP), "c36": ("noite", 6.0, 4.2, CROP),
    "c37": ("sombra", 54.3, 5.1, CROP), "c38": ("sombra", 59.3, 5.1, CROP), "c39": ("sombra", 69.0, 5.2, CROP),
    "c40": ("noite", 31.2, 4.8, CROP), "c41": ("sombra", 74.2, 4.3, CROP), "c42": ("noite", 18.4, 2.7, CROP),
    "c43": ("noite", 21.0, 4.6, CROP), "c44": ("psx", 26.0, 3.0, CROP),
}

alvo = set(sys.argv[1:]) or set(CORTES)
for nome in sorted(alvo):
    take, ss, dur, vf = CORTES[nome]
    src = next(V.glob(T[take]))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-t", str(dur), "-i", str(src),
                    "-vf", f"{vf},scale=1920:1080:flags=lanczos,fps=60", "-c:v", "libx264", "-crf", "18", "-preset", "fast",
                    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-ac", "2", str(OUT / f"{nome}.mp4")], check=True)
    print(nome)
# o lápis congelado: um quadro do take do bug
src = next(V.glob(T["lapis"]))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "1.6", "-i", str(src), "-frames:v", "1", "-vf", f"{CROP},scale=1920:1080",
                str(OUT / "lapis.png")], check=True)
