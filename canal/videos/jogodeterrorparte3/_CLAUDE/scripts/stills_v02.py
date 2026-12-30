"""Tira os concepts das gravações de tela como imagens paradas, só a área da imagem (sem abas, barra lateral nem conversa).

Uso: python -P stills_v02.py -> stills_v02/<nome>.png (1920x1080, imagem encaixada em fundo escuro) e stills_v02/folha.jpg para conferir
Cada linha: nome, take, segundo, recorte [x, y, w, h] em pixels da gravação.
"""
import glob, os, subprocess

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = r"C:\Users\jhonata\Videos"
S = [
    ("soldado_folha", "12-06 18-26-40", 1.0, [648, 177, 672, 740]),
    ("soldado", "12-06 18-26-40", 8.0, [812, 176, 344, 744]),
    ("mula_folha", "12-06 16-43-01", 25.3, [424, 177, 1120, 740]),
    ("mula", "12-06 16-43-01", 19.5, [780, 186, 380, 410]),
    ("transe_concept", "12-07 20-41-33", 10.0, [326, 176, 1314, 518]),
    ("fogo_folha", "12-07 22-58-14", 13.5, [636, 176, 712, 728]),
    ("faiscas_folha", "12-07 22-58-14", 6.0, [644, 178, 706, 734]),
    ("floresta_concept", "12-03 13-14-38", 9.0, [322, 178, 1324, 738]),
    ("ceu_prints", "12-07 15-10-13", 1.0, [392, 172, 1184, 482]),
]


def encaixe(w, h, W=1700, H=960):
    """Tamanho par da imagem w x h dentro de W x H, sem distorcer."""
    k = min(W / w, H / h)
    return int(w * k) // 2 * 2, int(h * k) // 2 * 2


assert encaixe(1000, 500) == (1700, 850) and encaixe(500, 1000) == (480, 960)

if __name__ == "__main__":
    out = os.path.join(BASE, "stills_v02")
    os.makedirs(out, exist_ok=True)
    for nome, k, t, (x, y, w, h) in S:
        src = sorted(glob.glob(os.path.join(V, f"2026-{k}*.mkv")))[0]
        tw, th = encaixe(w, h)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", src, "-frames:v", "1", "-vf",
                        f"crop={w}:{h}:{x}:{y},scale={tw}:{th}:flags=lanczos,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0x0e0e0e",
                        os.path.join(out, nome + ".png")], check=True)
    ins = sum((["-i", os.path.join(out, n[0] + ".png")] for n in S), [])
    subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex",
                    "".join(f"[{i}:v]scale=640:-1[a{i}];" for i in range(len(S))) + "".join(f"[a{i}]" for i in range(len(S)))
                    + f"xstack=inputs={len(S)}:grid=3x3", "-frames:v", "1", os.path.join(out, "folha.jpg")], check=True)
