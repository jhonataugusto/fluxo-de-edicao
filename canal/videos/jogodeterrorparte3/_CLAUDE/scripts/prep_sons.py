"""Lacuna 'sons das criaturas no editor': 1,5 s do trecho mais forte de cada faixa -> ilustra/sons.json (envelope) e ilustra/out/sons.wav.

Uso: python -P prep_sons.py
"""
import json, os, subprocess
import numpy as np

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = r"C:\Users\jhonata\Documents\Umbriver\Saved\CreatureVoicesReview"
BICHOS = [("Mula", "MULA SEM CABEÇA"), ("Mapinguari", "MAPINGUARI"), ("Saci", "SACI"), ("Matinta", "MATINTA PERERA"),
          ("Curupira", "CURUPIRA"), ("CorpoSeco", "CORPO-SECO")]
SR, SEG, BAR = 48000, 1.5, 0.025          # barra do envelope a cada 25 ms


def ler(p):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.float32)


def melhor(x):
    """Início (s) da janela de SEG com mais energia."""
    n = int(SEG * SR)
    e = np.convolve(x ** 2, np.ones(SR // 10), "valid")[:: SR // 10]
    j = int(np.argmax(np.convolve(e, np.ones(int(SEG * 10)), "valid")))
    return min(j / 10, max(0, len(x) / SR - SEG))


assert melhor(np.r_[np.zeros(SR * 3), np.ones(SR * 2), np.zeros(SR)].astype(np.float32)) in (3.0, 3.1, 3.2, 3.3, 3.4, 3.5)
out, partes = [], []
for arq, nome in BICHOS:
    x = ler(os.path.join(SRC, f"Faixa_{arq}.mp3"))
    s = melhor(x)
    y = x[int(s * SR): int((s + SEG) * SR)]
    b = int(BAR * SR)
    rms = np.sqrt((y[: len(y) // b * b].reshape(-1, b) ** 2).mean(1))
    out.append({"nome": nome, "rms": [round(float(v), 3) for v in rms / (rms.max() + 1e-9)]})
    partes.append((os.path.join(SRC, f"Faixa_{arq}.mp3"), s))
json.dump(out, open(os.path.join(BASE, "ilustra", "sons.json"), "w", encoding="utf-8"), ensure_ascii=False)
ent = sum((["-ss", f"{s:.2f}", "-t", str(SEG), "-i", p] for p, s in partes), [])
g = "".join(f"[{i}:a]aformat=sample_rates={SR}:channel_layouts=stereo,afade=t=in:d=0.02,afade=t=out:st={SEG - 0.08}:d=0.08[a{i}];" for i in range(len(partes)))
g += "".join(f"[a{i}]" for i in range(len(partes))) + f"concat=n={len(partes)}:v=0:a=1,loudnorm=I=-20:TP=-2[o]"
subprocess.run(["ffmpeg", "-y", "-v", "error", *ent, "-filter_complex", g, "-map", "[o]", "-ar", str(SR), os.path.join(BASE, "ilustra", "out", "sons.wav")], check=True)
print([(n, round(s, 1)) for (_, n), (_, s) in zip(BICHOS, partes)])
