"""Amostra para aprovação: voz v03 (corte dinâmico, sem supressão) + takes originais do bloco A, até ~1:30.

Uso: python -P montar_amostra.py -> amostra_v04.xml (V1 takes originais, A1 voz, A2 som do jogo baixo)
Os tempos dos cortes vêm do bloco A do raea (voz antiga) e são levados à voz nova pelo segundo da gravação.
"""
import glob, json, os, re, subprocess
from xml.sax.saxutils import escape

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS, ATE = 60, 90.1                       # até o fim do c24 (voz antiga)
RAEA = os.path.join(BASE, "raea")
prep = open(os.path.join(RAEA, "prep_a.py"), encoding="utf-8").read()
T = dict(re.findall(r'"(\w+)": "([^"]+\*)"', prep))
CORTES = {n: (t, float(ss)) for n, t, ss in re.findall(r'"(\w+)": \("(\w+)", ([\d.]+), [\d.]+, \w+\)', prep)}
lista = [(n, float(a), float(b)) for n, a, b in
         re.findall(r'\["(\w+)", ([\d.]+), ([\d.]+)\]', open(os.path.join(RAEA, "bloco_a.tsx"), encoding="utf-8").read())]
lista = [x for x in lista if x[1] < ATE]
lista.insert([n for n, _, _ in lista].index("c11"), ("lp", 35.15, 37.2))  # o lápis (era o congelamento)

v01 = [x for x in json.load(open(os.path.join(BASE, "transcricao", "voz_v01.mapa.json"), encoding="utf-8")) if "arquivo" in x]
v03 = [x for x in json.load(open(os.path.join(BASE, "transcricao", "voz_v03.mapa.json"), encoding="utf-8")) if "arquivo" in x]


def novo(t):
    """Segundo da voz antiga -> segundo da voz nova, passando pelo segundo da gravação."""
    for x in v01:
        if x["seq"] <= t < x["seq"] + x["ate"] - x["de"] or x is v01[-1]:
            src, arq = x["de"] + t - x["seq"], x["arquivo"].replace("video2_", "voz_") + ".wav"
            break
    for y in v03:
        if y["arquivo"] == arq and src < y["ate"]:
            return y["seq"] + max(0.0, src - y["de"])
    return v03[-1]["seq"]


def dur_de(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                capture_output=True, text=True).stdout)


RATE = f"<rate><timebase>{FPS}</timebase><ntsc>FALSE</ntsc></rate>"


def clip(k, p, s, e, i, tipo):
    d = round(dur_de(p) * FPS)
    nome = escape(os.path.basename(p))
    url = escape("file://localhost/" + p.replace("\\", "/"))
    media = ((f"<video><samplecharacteristics>{RATE}<width>1920</width><height>1080</height></samplecharacteristics></video>"
              if tipo == "v" else "") + "<audio><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate>"
             "</samplecharacteristics><channelcount>2</channelcount></audio>")
    return (f'<clipitem id="{tipo}-{k}"><name>{nome}</name><duration>{d}</duration>{RATE}<start>{s}</start><end>{e}</end>'
            f'<in>{i}</in><out>{i + e - s}</out><file id="f-{nome}"><name>{nome}</name><pathurl>{url}</pathurl>'
            f"<duration>{d}</duration>{RATE}<media>{media}</media></file><sourcetrack><mediatype>"
            f"{'video' if tipo == 'v' else 'audio'}</mediatype><trackindex>1</trackindex></sourcetrack></clipitem>")


inicios = [round(novo(a) * FPS) for _, a, _ in lista] + [round(novo(ATE) * FPS)]
inicios[0] = 0
v1, a2, plano = [], [], []
for k, (n, a, b) in enumerate(lista):
    take, ss = CORTES[n]
    p = glob.glob(os.path.join(r"C:\Users\jhonata\Videos", T[take]))[0]
    s, e = inicios[k], inicios[k + 1]
    if e <= s:
        continue
    i = round(ss * FPS)
    v1.append(clip(k, p, s, e, i, "v"))
    a2.append(clip(k, p, s, e, i, "a"))
    plano.append({"n": n, "take": os.path.basename(p), "inicio": s / FPS, "fim": e / FPS})
fim = inicios[-1]
voz = os.path.join(BASE, "audio", "voz_v03_estudio.wav")
a1 = clip(0, voz, 0, fim, 0, "a")
out = (f'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE xmeml>\n<xmeml version="4"><sequence id="seq-1">'
       f"<name>Amostra v03</name><duration>{fim}</duration>{RATE}<media><video><format><samplecharacteristics>{RATE}"
       f"<width>1920</width><height>1080</height><pixelaspectratio>square</pixelaspectratio></samplecharacteristics>"
       f"</format><track>{''.join(v1)}</track></video><audio><track>{a1}</track><track>{''.join(a2)}</track></audio>"
       f"</media></sequence></xmeml>\n")
open(os.path.join(BASE, "amostra_v04.xml"), "w", encoding="utf-8").write(out)
json.dump(plano, open(os.path.join(BASE, "amostra_v04.plano.json"), "w", encoding="utf-8"), indent=0, ensure_ascii=False)
print(f"amostra_v04.xml: {fim / FPS:.1f} s, {len(v1)} takes")
