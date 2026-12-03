"""Timeline completa v05: voz v03 (A1), takes originais (V1) com recorte e zoom lento, som do jogo (A2), trilha (A3).

Uso: python -P montar_completo.py -> devlog2_v06.xml e devlog2_v06.movimento.jsonl (comandos do FilmCraft)
Cortes e recortes vêm de cortes_takes.json (tempo da voz antiga), levados à voz nova pelo segundo da gravação.
Trecho sem take (motion do raea) vira marcador ANIM e o take anterior segue por baixo até a animação entrar.
"""
import json, os, subprocess
from xml.sax.saxutils import escape

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS, TK = 60, 254016000000 // 60          # ticks por quadro
cortes = json.load(open(os.path.join(BASE, "cortes_takes.json"), encoding="utf-8"))
v01 = [x for x in json.load(open(os.path.join(BASE, "transcricao", "voz_v01.mapa.json"), encoding="utf-8")) if "arquivo" in x]
v03 = json.load(open(os.path.join(BASE, "transcricao", "voz_v03.mapa.json"), encoding="utf-8"))
voz = os.path.join(BASE, "audio", "voz_v03_estudio.wav")
trilha = os.path.join(BASE, "audio", "trilha_v03.wav")


def dur_de(p, _c={}):
    if p not in _c:
        _c[p] = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                     capture_output=True, text=True).stdout)
    return _c[p]


def novo(t):
    """Segundo da voz antiga -> segundo da voz nova."""
    for x in v01:
        if x["seq"] <= t < x["seq"] + x["ate"] - x["de"] or x is v01[-1]:
            src, arq = x["de"] + t - x["seq"], x["arquivo"].replace("video2_", "voz_") + ".wav"
            break
    for y in v03:
        if y.get("arquivo") == arq and src < y["ate"]:
            return y["seq"] + max(0.0, src - y["de"])
    return dur_de(voz)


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


fim = round(dur_de(voz) * FPS)
# takes em tempo novo; trecho sem take estende o take anterior (continuando o mesmo ponto do take)
pecas, marcas = [], []
for c in cortes:
    s = round(novo(c["ini"]) * FPS)
    if c["take"]:
        pecas.append({"s": s, "take": c["take"], "ss": c["ss"], "crop": c["crop"], "nome": c["nome"]})
    else:
        marcas.append((s, f"ANIM: {c['nome']}"))
pecas.sort(key=lambda p: p["s"])  # cortes da voz podem inverter a ordem de trechos vizinhos
pecas[0]["s"] = 0
v1, a2, plano = [], [], []
for k, p in enumerate(pecas):
    e = pecas[k + 1]["s"] if k + 1 < len(pecas) else fim
    if e <= p["s"]:
        continue
    i = round(p["ss"] * FPS)
    i = max(0, min(i, round(dur_de(p["take"]) * FPS) - (e - p["s"])))  # take curto: recua o início
    v1.append(clip(k, p["take"], p["s"], e, i, "v"))
    a2.append(clip(k, p["take"], p["s"], e, i, "a"))
    plano.append({**p, "e": e})
for y in v03:
    if y.get("pausa") == "MUSICA":
        marcas.append((round(y["seq"] * FPS), "MUSICA: 6 s da música feita com o Claude"))
mk = "".join(f"<marker><name>{escape(n)}</name><in>{s}</in><out>-1</out></marker>" for s, n in sorted(marcas))
out = (f'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE xmeml>\n<xmeml version="4"><sequence id="seq-1">'
       f"<name>Devlog 2 v06</name><duration>{fim}</duration>{RATE}{mk}<media><video><format><samplecharacteristics>{RATE}"
       f"<width>1920</width><height>1080</height><pixelaspectratio>square</pixelaspectratio></samplecharacteristics>"
       f"</format><track>{''.join(v1)}</track></video><audio><track>{clip(0, voz, 0, fim, 0, 'a')}</track>"
       f"<track>{''.join(a2)}</track><track>{clip(1, trilha, 0, fim, 0, 'a')}</track></audio></media></sequence></xmeml>\n")
open(os.path.join(BASE, "devlog2_v06.xml"), "w", encoding="utf-8").write(out)
json.dump(plano, open(os.path.join(BASE, "devlog2_v06.plano.json"), "w", encoding="utf-8"), indent=0, ensure_ascii=False)
print(f"devlog2_v06.xml: {fim / FPS / 60:.2f} min, {len(v1)} takes, {len(marcas)} marcadores")
