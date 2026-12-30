"""Trilha de fundo do devlog 2 (voz v03) com duck pela voz.

Uso: python -P montar_trilha_v04.py -> audio/trilha_v04.wav (só a trilha, já com duck; vai em A3 no FilmCraft)
Material: músicas que o jonato baixou (Downloads), uma por bloco, com crossfade de 4 s; cada uma nivelada a -22 LUFS.
Duck: sidechain pela voz de estúdio, trilha ~20 dB abaixo da voz enquanto ela fala.
"""
import json, os, subprocess

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUD = r"C:\Users\jhonata\Documents\Umbriver\ArtSource\Audio"
DL = "C:/Users/jhonata/Downloads"
M = {k: os.path.join(DL, f) for k, f in {
    "ebb": "Density & Time - EBB.mp3", "journey": "Peaceful Journey Path - Crossing the Well of Knowledge.mp3",
    "solitude": "Quiet Soundwaves Studio - Mountains of solitude.mp3", "blood": "Peaceful Reflections Studio - The living blood.mp3",
    "offering": "Reflective Realm Retreat - Offering from the soul.mp3", "noknow": "Serene Flow Productions - I no longer know.mp3",
    "goodbye": "Schwartzy - Long Goodbyes to Longer Friends.mp3"}.items()}
voz = os.path.join(BASE, "audio", "voz_v03_estudio.wav")
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", voz],
                           capture_output=True, text=True).stdout)

# blocos da voz antiga levados à voz nova pelo segundo da gravação
v01 = [x for x in json.load(open(os.path.join(BASE, "transcricao", "voz_v01.mapa.json"), encoding="utf-8")) if "arquivo" in x]
v03 = json.load(open(os.path.join(BASE, "transcricao", "voz_v03.mapa.json"), encoding="utf-8"))


def novo(t):
    for x in v01:
        if x["seq"] <= t < x["seq"] + x["ate"] - x["de"] or x is v01[-1]:
            src, arq = x["de"] + t - x["seq"], x["arquivo"].replace("video2_", "voz_") + ".wav"
            break
    for y in v03:
        if y.get("arquivo") == arq and src < y["ate"]:
            return y["seq"] + max(0.0, src - y["de"])
    return dur


blocos = [novo(t) for t in (176.4833, 437.1333, 701.2333, 898.9667)]
musica = next(y["seq"] for y in v03 if y.get("pausa") == "MUSICA")
assert 0 < blocos[0] < blocos[1] < blocos[2] < blocos[3] < musica < dur, (blocos, musica)

# (início, fim, arquivo, ganho dB): camadas sobrepostas 2 s para trocar em crossfade
camadas = [(0, blocos[0] + 4, M["ebb"], -3), (blocos[0], blocos[1] + 4, M["journey"], 0),
           (blocos[1], blocos[2] + 4, M["solitude"], -3), (blocos[2], blocos[3] + 4, M["blood"], 0),
           (blocos[3], musica + 2, M["offering"], -3), (musica + 6, dur - 60, M["noknow"], -3), (dur - 64, dur, M["goodbye"], -3)]
ent, f = [], []
for k, (a, b, arq, g) in enumerate(camadas):
    ent += ["-stream_loop", "-1", "-i", arq]
    d = b - a
    f.append(f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:{d:.3f},asetpts=PTS-STARTPTS,"
             f"loudnorm=I=-22:TP=-3,aresample=48000,volume={g}dB,afade=t=in:d=4,afade=t=out:st={max(0, d - 4):.3f}:d=4,adelay={int(a * 1000)}|{int(a * 1000)}[m{k}]")
n = len(camadas)
f.append("".join(f"[m{k}]" for k in range(n)) + f"amix=inputs={n}:normalize=0,apad=whole_dur={dur:.3f},"
         f"atrim=0:{dur:.3f},alimiter=limit=0.7[cama]")
f.append(f"[{n}:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=1[sc]")
# duck: a voz em -16 LUFS empurra a trilha (-24) mais uns 12 dB para baixo enquanto fala
f.append("[cama][sc]sidechaincompress=threshold=0.02:ratio=6:attack=15:release=350:makeup=1[out]")
script = os.path.join(BASE, "audio", "trilha_v04.filtro.txt")
open(script, "w", encoding="utf-8").write(";".join(f))
subprocess.run(["ffmpeg", "-y", "-v", "error", *ent, "-i", voz, "-/filter_complex", script, "-map", "[out]",
                "-ar", "48000", "-c:a", "pcm_s24le", os.path.join(BASE, "audio", "trilha_v04.wav")], check=True)
print("blocos", [round(b, 1) for b in blocos], "musica", round(musica, 1), "dur", round(dur, 1))
