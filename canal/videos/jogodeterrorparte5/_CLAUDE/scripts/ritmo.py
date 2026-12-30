"""Segundo corte da voz (pedido do jonato em 23/12): o ritmo do devlog 4 e a voz como saiu do Blue Yeti.
Parte da voz crua já montada (voz.py crua -> audio/voz_crua.npy, tempo da v01), tira todo silêncio com a configuração do #4
e gera o mapa de tempo v01 -> v03, para a transcrição, o plano e as ilustrações andarem junto.
Voz: só volume (por gravação e no total) e uma trava de pico; sem equalizador, sem compressor, sem de-esser.
python -P ritmo.py -> audio/voz_v03.wav, transcricao/mapa_v03.json, transcricao/final_v03/transcricao.json
"""
import json
import os
import subprocess

import numpy as np
from scipy.ndimage import convolve1d, gaussian_filter1d, minimum_filter1d

AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.dirname(AQUI)
FF = r"D:\3dengine\storage\pixal3d\venv\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe"
SR, JAN = 48000, 480
ANTES, DEPOIS, LIMIAR, JUNTA = 0.03, 0.05, -48.0, 0.06            # iguais aos do devlog 4
ALVO, TETO = -14.5, -1.2                                         # LUFS da voz e pico máximo
# pausas de propósito que continuam (s). O resto da lista do voz.py vira respiro normal.
FICA = {"PUXAO": 5.6, "CARTELA": 0.35, "INICIO": 0.14, "NO JOGO": 0.20, "MORTE": 0.35, "BICHOS": 0.25, "CADERNO": 0.20, "ARMAS": 0.20, "FINAL": 0.25, "FIM": 2.6}
T = lambda n: os.path.join(BASE, "transcricao", n)


def ativo_de(x):
    n = len(x) // JAN
    db = 20 * np.log10(np.sqrt((x[:n * JAN].reshape(n, JAN) ** 2).mean(1)) + 1e-9)
    a = db > LIMIAR
    i = 0
    while i < n:                                                  # estalo de menos de 40 ms não é fala
        if a[i]:
            j = i
            while j < n and a[j]:
                j += 1
            if j - i < 4:
                a[i:j] = False
            i = j
        else:
            i += 1
    return a


class Mapa:
    """Tempo da v01 <-> tempo da v03."""

    def __init__(self, arq=None):
        d = json.load(open(arq or T("mapa_v03.json"), encoding="utf-8"))
        self.dur, self.pausas = d["dur"], d["pausas"]
        self.v, self.n = np.array(d["velho"]), np.array(d["novo"])

    def novo(self, t):
        return float(np.interp(t, self.v, self.n))

    def velho(self, t):
        return float(np.interp(t, self.n, self.v))


def frase_a_frase(x):
    """Só volume: aproxima as frases entre si (janela de 0,8 s, no máximo 3 dB para cada lado)."""
    n = len(x) // JAN
    db = 20 * np.log10(np.sqrt((x[:n * JAN].reshape(n, JAN) ** 2).mean(1)) + 1e-9)
    f = db > -42
    w = gaussian_filter1d(f.astype("f8"), 80)
    e = 10 * np.log10(gaussian_filter1d(np.where(f, 10 ** (db / 10), 0), 80) / np.maximum(w, 1e-4) + 1e-9)
    g = gaussian_filter1d(np.where(w > 0.02, np.clip((np.median(e[f]) - e) * 0.8, -3, 3), 0), 40)
    return x * 10 ** (np.interp(np.arange(len(x)) / JAN, np.arange(n) + 0.5, g) / 20)


def trava(x, teto):
    """Limitador com antecipação de 15 ms: a curva de ganho é lisa, então o grave não distorce. Devolve o som e o ganho."""
    L = int(0.015 * SR)
    c = 10 ** (teto / 20)
    g = np.minimum(1.0, c / np.maximum(np.abs(x), 1e-9))
    h = np.hanning(2 * L + 3)[1:-1]
    g = convolve1d(minimum_filter1d(g, 2 * L + 1), h / h.sum())
    return x * g, g


def lufs(arq):
    r = subprocess.run([FF, "-hide_banner", "-i", arq, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    f = r[r.rindex("Summary:"):]
    return float(f.split("I:")[1].split()[0]), float(f.split("Peak:")[1].split()[0])


if __name__ == "__main__":
    x = np.load(os.path.join(BASE, "audio", "voz_crua.npy"))
    m1 = json.load(open(T("mapa.json"), encoding="utf-8"))
    pausas = [(p["pausa"], p["seq"], p["dur"]) for p in m1["mapa"] if p.get("pausa") in FICA]
    a = ativo_de(x)
    segs, i = [], 0
    while i < len(a):
        if a[i]:
            j = i
            while j < len(a) and a[j]:
                j += 1
            s, e = max(0.0, i / 100 - ANTES), min(len(x) / SR, j / 100 + DEPOIS)
            if segs and s - segs[-1][1] <= JUNTA:
                segs[-1][1] = max(segs[-1][1], e)
            else:
                segs.append([s, e])
            i = j
        else:
            i += 1
    fora, velho, novo, feitas = [], [0.0], [0.0], []
    t = 0.0
    fi, fo = int(0.008 * SR), int(0.012 * SR)
    fila = list(pausas)
    for k, (s, e) in enumerate(segs):
        while fila and fila[0][1] <= s + 0.02:                    # pausa de propósito antes deste trecho
            nome, seq, d = fila.pop(0)
            fora.append(np.zeros(int(FICA[nome] * SR), np.float32))
            feitas.append({"pausa": nome, "seq": round(t, 3), "dur": FICA[nome]})
            velho += [seq, seq + d]
            novo += [t, t + FICA[nome]]
            t += FICA[nome]
        y = x[int(s * SR):int(e * SR)].copy()
        y[:fi] *= np.linspace(0, 1, fi)
        y[-fo:] *= np.linspace(1, 0, fo)
        fora.append(y)
        velho += [s, e]
        novo += [t, t + len(y) / SR]
        t += len(y) / SR
    for nome, seq, d in fila:
        fora.append(np.zeros(int(FICA[nome] * SR), np.float32))
        feitas.append({"pausa": nome, "seq": round(t, 3), "dur": FICA[nome]})
        velho += [seq, seq + d]
        novo += [t, t + FICA[nome]]
        t += FICA[nome]
    v, n = np.array(velho), np.array(novo)
    for q in np.nonzero(np.diff(v) < -1e-6)[0]:
        assert v[q] - v[q + 1] < 0.03, "mapa fora de ordem"
    v = np.maximum.accumulate(v)                                  # folga que encosta na pausa: fica no limite dela
    assert (np.diff(n) >= -1e-6).all(), "mapa fora de ordem"
    json.dump({"dur": round(t, 3), "pausas": feitas, "velho": [round(q, 4) for q in v], "novo": [round(q, 4) for q in n]}, open(T("mapa_v03.json"), "w", encoding="utf-8"))
    y = frase_a_frase(np.concatenate(fora).astype("f8"))
    out = os.path.join(BASE, "audio", "voz_v03.wav")

    def grava(z):
        q = subprocess.Popen([FF, "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", out], stdin=subprocess.PIPE)
        q.communicate(np.repeat(z.astype(np.float32), 2).tobytes())        # os dois canais iguais, sem perder 3 dB
        return lufs(out)
    g, c = 3.4, TETO
    for _ in range(6):                                            # o teto real (c) sobe até o pico de verdade encostar em TETO: a trava age o mínimo
        z, red = trava(y * 10 ** (g / 20), c)
        med = grava(z)
        pico = 20 * np.log10(np.abs(z).max())
        if abs(ALVO - med[0]) < 0.06 and TETO - 0.4 < pico <= TETO + 0.01:
            break
        g += ALVO - med[0]
        c += (TETO - 0.1 - pico) * 0.8
    red = -20 * np.log10(red[::JAN])
    # transcrição no tempo novo
    M = Mapa()
    tr = json.load(open(T(os.path.join("final", "transcricao.json")), encoding="utf-8"))
    pal = [dict(w, inicio=round(M.novo(w["inicio"]), 3), fim=round(M.novo(w["fim"]), 3)) for w in tr["palavras"]]
    os.makedirs(T("final_v03"), exist_ok=True)
    json.dump(dict(tr, palavras=pal, frases=[], duracao_s=round(t, 3)), open(T(os.path.join("final_v03", "transcricao.json")), "w", encoding="utf-8"), ensure_ascii=False)
    print(f"{len(x) / SR / 60:.2f} min -> {t / 60:.2f} min, {len(segs)} trechos; ganho {g:.1f} dB; voz {med}")
    print(f"trava de pico: age mais de 0,5 dB em {100 * (red > 0.5).mean():.1f}% do tempo, em média {red[red > 0.5].mean():.1f} dB, no máximo {red.max():.1f} dB")
