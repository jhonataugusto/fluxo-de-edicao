"""Corta a voz do devlog 2: tira trechos marcados (instruções faladas, repetições) e encurta as pausas.

Uso: python -P montar_voz.py
Gera audio/voz_v01.wav (48 kHz mono) e transcricao/voz_v01.words.json (palavras no tempo da sequência),
mais transcricao/voz_v01.mapa.json (cada trecho: arquivo, de, até na origem, início na sequência).
"""
import json, os, subprocess

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ANTES, DEPOIS, JUNTA = 0.06, 0.12, 0.40   # respiro antes/depois da fala; pausa até JUNTA s não corta
ENTRE_ARQUIVOS = 0.6
# segundos na origem; cada item com o motivo
REMOVER = {
    "video2_1": [(5.50, 9.10, "instrução: GPT coloca clips"), (21.9, 25.70, "repetição"),
                 (30.05, 35.75, "repetição + instrução: corte essas frases"), (398.2, 401.95, "repetição")],
    "video2_2": [(233.50, 234.55, "repetição"), (239.9, 242.9, "instrução: essa parte você pula"),
                 (385.23, 385.85, "repetição")],
}
# pausa extra na sequência depois da palavra que termina nesse tempo da origem (para inserir trecho de música)
PAUSAS = {"video2_2": [(239.52, 6.0, "MUSICA: trecho da música gerada com o Claude")]}


def trechos(words, remover):
    ws = [w for w in words if not any(a <= (w["start"] + w["end"]) / 2 <= b for a, b, _ in remover)]
    out = []
    for w in ws:
        a, b = max(0.0, w["start"] - ANTES), w["end"] + DEPOIS
        if out and a - out[-1][1] <= JUNTA and not any(out[-1][1] <= r0 <= a for r0, _, _ in remover):
            out[-1][1], out[-1][2] = b, out[-1][2] + [w]
        else:
            out.append([a, b, [w]])
    return out


assert [t[:2] for t in trechos([{"start": 1, "end": 2}, {"start": 2.2, "end": 3}, {"start": 5, "end": 6}], [])] == \
    [[0.94, 3.12], [4.94, 6.12]]

seq, palavras, mapa, filtros, entradas = 0.0, [], [], [], []
for i, nome in enumerate(("video2_1", "video2_2")):
    if i:
        seq += ENTRE_ARQUIVOS
    words = json.load(open(os.path.join(BASE, "transcricao", f"{nome}.words.json"), encoding="utf-8"))
    entradas += ["-i", os.path.join(BASE, "audio", f"{nome}.m4a")]
    for a, b, ws in trechos(words, REMOVER.get(nome, [])):
        k = len(filtros)
        filtros.append(f"[{i}:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,"
                       f"afade=t=in:d=0.02,afade=t=out:st={b - a - 0.02:.3f}:d=0.02[s{k}]")
        mapa.append({"arquivo": nome, "de": round(a, 3), "ate": round(b, 3), "seq": round(seq, 3)})
        palavras += [{"word": w["word"], "start": round(seq + w["start"] - a, 3), "end": round(seq + w["end"] - a, 3)}
                     for w in ws]
        seq += b - a
        for t, dur, motivo in PAUSAS.get(nome, []):
            if a < t <= b:
                k = len(filtros)
                filtros.append(f"anullsrc=r=48000:cl=mono,atrim=0:{dur}[s{k}]")
                mapa.append({"pausa": motivo, "seq": round(seq, 3), "dur": dur})
                seq += dur
    if i == 0:
        k = len(filtros)
        filtros.append(f"anullsrc=r=48000:cl=mono,atrim=0:{ENTRE_ARQUIVOS}[s{k}]")

n = len(filtros)
# normaliza formato de todos os trechos antes do concat
grafo = ";".join(filtros) + ";" + ";".join(f"[s{k}]aformat=sample_rates=48000:channel_layouts=mono[c{k}]" for k in range(n))
grafo += ";" + "".join(f"[c{k}]" for k in range(n)) + f"concat=n={n}:v=0:a=1[out]"
script = os.path.join(BASE, "audio", "voz_v01.filtro.txt")
open(script, "w", encoding="utf-8").write(grafo)
subprocess.run(["ffmpeg", "-y", "-v", "error", *entradas, "-/filter_complex", script, "-map", "[out]",
                "-ar", "48000", "-ac", "1", os.path.join(BASE, "audio", "voz_v01.wav")], check=True)
json.dump(palavras, open(os.path.join(BASE, "transcricao", "voz_v01.words.json"), "w", encoding="utf-8"),
          ensure_ascii=False, indent=0)
json.dump(mapa, open(os.path.join(BASE, "transcricao", "voz_v01.mapa.json"), "w", encoding="utf-8"),
          ensure_ascii=False, indent=1)
print(f"voz_v01.wav: {seq:.1f} s, {len(palavras)} palavras, {n} trechos")
