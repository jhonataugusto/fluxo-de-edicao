"""Corte dinâmico da voz do devlog 2: tira toda pausa de pensar sem comer letra.

Uso: python -P montar_voz_v03.py
Fala = janela de 10 ms acima de LIMIAR por 40 ms ou mais (o tempo das palavras do whisper estica sobre as pausas).
Silêncio maior que JUNTA vira corte; cada lado guarda um respiro curto, para a consoante não sumir.
Gera audio/voz_v03_cru.wav (sem tratamento) e transcricao/voz_v03.mapa.json (arquivo, de, ate, seq).
"""
import json, os, subprocess
import numpy as np

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR, JAN = 48000, 480                      # janela de 10 ms
ANTES, DEPOIS = 0.03, 0.05                # respiro antes do ataque e depois da cauda (s, sibilante/plosiva)
LIMIAR = -48.0                             # dB: a fala fica acima de -30, a pausa abaixo de -55
JUNTA = 0.06                               # pausa menor que isso fica (ritmo natural da frase)
PAUSA_MUSICA = (2, 239.52, 6.0)            # (arquivo, segundo na origem, duração) para a música gerada
dec = json.load(open(os.path.join(BASE, "decisoes.json"), encoding="utf-8"))


def ler(n):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(BASE, "audio", f"voz_{n}.wav"),
                          "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.float32)


def fala(x, palavras):
    n = len(x) // JAN
    db = 20 * np.log10(np.sqrt((x[:n * JAN].reshape(n, JAN) ** 2).mean(1)) + 1e-9)
    piso = np.percentile(db[db > -100], 10)
    ativo = db > LIMIAR
    # estalo ou respiro curto (< 40 ms) não é fala
    i = 0
    while i < n:
        if ativo[i]:
            j = i
            while j < n and ativo[j]:
                j += 1
            if j - i < 4:
                ativo[i:j] = False
            i = j
        else:
            i += 1
    return ativo, piso


def trechos(ativo, remover, dur):
    segs, i, n = [], 0, len(ativo)
    while i < n:
        if ativo[i]:
            j = i
            while j < n and ativo[j]:
                j += 1
            segs.append([i / 100, j / 100])
            i = j
        else:
            i += 1
    out = []
    for a, b in segs:
        a, b = max(0.0, a - ANTES), min(dur, b + DEPOIS)
        if out and a - out[-1][1] <= JUNTA and not any(out[-1][1] <= r0 < b for r0, _ in remover):
            out[-1][1] = max(out[-1][1], b)
        else:
            out.append([a, b])
    res = []                               # tira as faixas removidas (repetições, instruções faladas)
    for a, b in out:
        partes = [[a, b]]
        for r0, r1 in remover:
            nova = []
            for p, q in partes:
                if q <= r0 or p >= r1:
                    nova.append([p, q])
                else:
                    if p < r0:
                        nova.append([p, r0])
                    if q > r1:
                        nova.append([r1, q])
            partes = nova
        res += [p for p in partes if p[1] - p[0] > 0.05]
    return res


# autoteste: duas falas com pausa longa viram dois trechos; pausa curta junta
_t = np.zeros(300, bool); _t[10:50] = True; _t[60:100] = True; _t[200:250] = True
assert [[round(a, 2), round(b, 2)] for a, b in trechos(_t, [], 3.0)] == [[0.07, 1.05], [1.97, 2.55]]

mapa, filtros, entradas, seq = [], [], [], 0.0
for k, n in enumerate((1, 2)):
    x = ler(n)
    dur = len(x) / SR
    palavras = json.load(open(os.path.join(BASE, "transcricao", str(n), "transcricao.json"), encoding="utf-8"))["palavras"]
    ativo, piso = fala(x, palavras)
    ts = trechos(ativo, dec[str(n)]["remover"], dur)
    entradas += ["-i", os.path.join(BASE, "audio", f"voz_{n}.wav")]
    for a, b in ts:
        i = len(filtros)
        filtros.append(f"[{k}:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,"
                       f"afade=t=in:d=0.008,afade=t=out:st={b - a - 0.012:.3f}:d=0.012[s{i}]")
        mapa.append({"arquivo": f"voz_{n}.wav", "de": round(a, 3), "ate": round(b, 3), "seq": round(seq, 3)})
        seq += b - a
        if n == PAUSA_MUSICA[0] and a < PAUSA_MUSICA[1] <= b:
            i = len(filtros)
            filtros.append(f"anullsrc=r={SR}:cl=stereo,atrim=0:{PAUSA_MUSICA[2]}[s{i}]")
            mapa.append({"pausa": "MUSICA", "seq": round(seq, 3), "dur": PAUSA_MUSICA[2]})
            seq += PAUSA_MUSICA[2]
    print(f"voz_{n}: piso {piso:.1f} dB, {dur:.1f} s -> {sum(b - a for a, b in ts):.1f} s em {len(ts)} trechos")

grafo = ";".join(filtros) + ";" + ";".join(
    f"[s{i}]aformat=sample_rates={SR}:channel_layouts=stereo[c{i}]" for i in range(len(filtros)))
grafo += ";" + "".join(f"[c{i}]" for i in range(len(filtros))) + f"concat=n={len(filtros)}:v=0:a=1[out]"
script = os.path.join(BASE, "audio", "voz_v03.filtro.txt")
open(script, "w", encoding="utf-8").write(grafo)
subprocess.run(["ffmpeg", "-y", "-v", "error", *entradas, "-/filter_complex", script, "-map", "[out]",
                "-ar", str(SR), "-c:a", "pcm_s24le", os.path.join(BASE, "audio", "voz_v03_cru.wav")], check=True)
json.dump(mapa, open(os.path.join(BASE, "transcricao", "voz_v03.mapa.json"), "w", encoding="utf-8"), indent=0)
print(f"voz_v03_cru.wav: {seq / 60:.2f} min, {len(filtros)} trechos")
