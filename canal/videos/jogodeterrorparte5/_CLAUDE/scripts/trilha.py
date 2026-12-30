"""Trilha do devlog 5: faixas que o jonato já aprovou (Ambient de pads, Biblioteca de Áudio do YouTube), abaixadas pela voz,
com silêncio nas viradas (gancho, morte, bichos, final). python -P trilha.py -> audio/trilha_v01.wav"""
import json
import os
import subprocess

AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.dirname(AQUI)
DL = r"C:\Users\jhonata\Downloads"
FF = r"D:\3dengine\storage\pixal3d\venv\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe"
A = lambda n: os.path.join(BASE, "audio", n)
F = dict(pulsar="Pulsar - The Grey Room _ Density & Time.mp3", glimpsing="Glimpsing Infinity - Asher Fulero.mp3", caves="Exploring The Crystal Caves - Asher Fulero.mp3",
         clav="Sloppy Clav - Godmode.mp3", horizonte="Event Horizon - The Grey Room _ Density & Time.mp3", laniakea="Laniakea - The Grey Room _ Density & Time.mp3")
# (começo, fim no vídeo, [(faixa, segundo de entrada)], entrada em s, saída em s, dB a mais): blocos entre os silêncios
BLOCOS = [
    (22.20, 34.95, [("horizonte", 60.0)], 0.05, 0.25, 3.0),        # cartela e rajada: entra seco, corta seco
    (35.60, 237.45, [("pulsar", 0.0)], 2.5, 0.6, 0.0),             # como ela foi feita
    (239.40, 556.75, [("laniakea", 0.0), ("glimpsing", 0.0)], 3.0, 0.5, 0.0),   # história, lobby, mãos, máscara
    (558.00, 688.50, [("horizonte", 0.0)], 2.0, 1.0, 0.0),         # os bichos
    (688.80, 746.90, [("caves", 0.0)], 1.5, 0.8, -1.0),            # caderno e mapa
    (747.20, 889.90, [("clav", 0.0), ("caves", 58.0)], 0.4, 0.4, -1.0),         # as armas: a mais solta
    (891.20, 1057.32, [("glimpsing", 0.0), ("pulsar", 120.0)], 2.5, 4.0, 0.0),  # o final do ciclo
]


def dur(p):
    r = subprocess.run([FF, "-i", p], capture_output=True, text=True).stderr
    h, m, s = r.split("Duration: ")[1].split(",")[0].split(":")
    return int(h) * 3600 + int(m) * 60 + float(s)


def lufs(p, de=None, ate=None):
    corte = f"atrim={de}:{ate}," if de is not None else ""
    r = subprocess.run([FF, "-hide_banner", "-i", p, "-af", corte + "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, errors="replace").stderr
    fim = r[r.rindex("Summary:"):]
    return float(fim.split("I:")[1].split()[0])


if __name__ == "__main__":
    total = json.load(open(os.path.join(BASE, "transcricao", "mapa.json"), encoding="utf-8"))["dur"]
    ent, g, sai = [], [], []
    niv = {k: lufs(os.path.join(DL, v)) for k, v in F.items()}
    d = {k: dur(os.path.join(DL, v)) for k, v in F.items()}
    print({k: (round(d[k], 1), niv[k]) for k in F})
    X = 6.0                                                        # cruzamento entre faixas do mesmo bloco
    for n, (a, b, faixas, fi, fo, mais) in enumerate(BLOCOS):
        falta, partes, t = b - a, [], 0.0
        fila = list(faixas)
        while falta > 0.01:                                        # acabou a faixa, cruza para a próxima (ou repete a última)
            k, de = fila.pop(0) if fila else (faixas[-1][0], 8.0)
            tem = d[k] - de - 1.0
            usa = min(tem, falta + (X if partes else 0))
            partes.append((k, de, usa))
            falta -= usa - (X if len(partes) > 1 else 0)
        nomes = []
        for j, (k, de, usa) in enumerate(partes):
            i = len(ent)
            ent += ["-i", os.path.join(DL, F[k])]
            i = len(ent) // 2 - 1
            r = f"p{n}_{j}"
            g.append(f"[{i}:a]atrim={de:.3f}:{de + usa:.3f},asetpts=N/SR/TB,aresample=48000,aformat=channel_layouts=stereo,volume={-20.0 - niv[k] + mais:.2f}dB[{r}]")
            nomes.append(r)
        atual = nomes[0]
        for j in range(1, len(nomes)):
            g.append(f"[{atual}][{nomes[j]}]acrossfade=d={X}:c1=qsin:c2=qsin[x{n}_{j}]")
            atual = f"x{n}_{j}"
        g.append(f"[{atual}]afade=t=in:d={fi},afade=t=out:st={b - a - fo:.3f}:d={fo},adelay={round(a * 1000)}:all=1[b{n}]")
        sai.append(f"[b{n}]")
        print(f"{a:7.1f}-{b:7.1f}", partes)
    g.append("".join(sai) + f"amix=inputs={len(sai)}:normalize=0:duration=longest,apad,atrim=0:{total:.3f}[m]")
    v = len(ent) // 2
    ent += ["-i", A("voz_v01.wav")]
    g.append(f"[{v}:a]aformat=channel_layouts=stereo,apad,atrim=0:{total:.3f}[v];[m][v]sidechaincompress=threshold=0.02:ratio=2.5:attack=15:release=350,alimiter=limit=-3dB:level=false[s]")
    subprocess.run([FF, "-v", "error", "-y", *ent, "-filter_complex", ";".join(g), "-map", "[s]", "-ar", "48000", "-ac", "2", A("trilha_v01.wav")], check=True)
    print("trilha sob a voz:", lufs(A("trilha_v01.wav"), 60, 230), "LUFS")
