"""Monta a timeline do FilmCraft: voz de estúdio (A1), blocos do raea (V1) e som do jogo dos blocos (A2).

Uso: python -P montar_timeline.py <xml_voz> <versao>   (ex.: voz_cortes_v01.xml 02) -> voz_cortes_v<versao>.xml
Os blocos foram renderizados no tempo da voz antiga (transcricao/voz_v01.mapa.json). Cada clipe de voz do XML aponta
para um trecho da gravação original; o vídeo dele é o pedaço dos blocos onde esse mesmo trecho caía na voz antiga.
Assim o vídeo segue as palavras mesmo com cortes diferentes. Nunca sobrescreve.
"""
import json, os, re, subprocess, sys
from xml.sax.saxutils import escape

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 60
xml_voz, V = sys.argv[1], sys.argv[2]
saida = os.path.join(BASE, f"voz_cortes_v{V}.xml")
if os.path.exists(saida):
    sys.exit(f"{saida} já existe: use outra versão")

# blocos: arquivo e quadro inicial na voz antiga
BLOCOS, ini = [], 0
for b in "abcde":
    mp4 = os.path.join(BASE, "raea", "out", f"bloco_{b}.mp4")
    n = int(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v", "-show_entries",
                            "stream=nb_read_packets", "-of", "csv=p=0", mp4], capture_output=True, text=True).stdout)
    wav = os.path.join(BASE, "raea", "out", f"bloco_{b}_jogo.wav")  # o opus dentro do mp4 vira wav para o FilmCraft
    tem_audio = bool(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries",
                                     "stream=index", "-of", "csv=p=0", mp4], capture_output=True, text=True).stdout.strip())
    if tem_audio and not os.path.exists(wav):
        subprocess.run(["ffmpeg", "-v", "error", "-i", mp4, "-vn", "-ar", "48000", "-ac", "2", wav], check=True)
    BLOCOS.append((mp4, ini, n, wav if tem_audio else None))
    ini += n

antigo = [x for x in json.load(open(os.path.join(BASE, "transcricao", "voz_v01.mapa.json"), encoding="utf-8"))
          if "arquivo" in x]


def quadro_antigo(arq, t):
    """Quadro da voz antiga onde caía o segundo t da gravação arq (ou o início do próximo trecho mantido)."""
    for x in antigo:
        if x["arquivo"] == arq and t < x["ate"]:
            return round((x["seq"] + max(0.0, t - x["de"])) * FPS)
    return None


xml = open(os.path.join(BASE, xml_voz), encoding="utf-8").read()
voz = [(m["nome"], int(m["s"]), int(m["e"]), int(m["i"]), int(m["o"])) for m in re.finditer(
    r"<clipitem[^>]*><name>(?P<nome>[^<]+)</name>.*?<start>(?P<s>\d+)</start><end>(?P<e>\d+)</end>"
    r"<in>(?P<i>\d+)</in><out>(?P<o>\d+)</out>", xml)]
fim = max(e for _, _, e, _, _ in voz)
RATE = f"<rate><timebase>{FPS}</timebase><ntsc>FALSE</ntsc></rate>"


def arquivo(nome, caminho, dur, video):
    url = escape("file://localhost/" + os.path.abspath(caminho).replace("\\", "/"))
    media = (f"<video><samplecharacteristics>{RATE}<width>1920</width><height>1080</height></samplecharacteristics></video>"
             if video else "") + ("<audio><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate>"
                                  "</samplecharacteristics><channelcount>2</channelcount></audio>")
    return (f'<file id="file-{escape(nome)}"><name>{escape(nome)}</name><pathurl>{url}</pathurl>'
            f"<duration>{dur}</duration>{RATE}<media>{media}</media></file>")


def clip(k, nome, caminho, dur, s, e, i, o, tipo):
    return (f'<clipitem id="{tipo}-{k}"><name>{escape(nome)}</name><duration>{dur}</duration>{RATE}'
            f"<start>{s}</start><end>{e}</end><in>{i}</in><out>{o}</out>{arquivo(nome, caminho, dur, tipo == 'v')}"
            f"<sourcetrack><mediatype>{'video' if tipo == 'v' else 'audio'}</mediatype><trackindex>1</trackindex>"
            "</sourcetrack></clipitem>")


# voz de estúdio: mesmos cortes, apontando para voz_<n>_estudio.wav
a1, v1, a2 = [], [], []
for k, (nome, s, e, i, o) in enumerate(voz):
    est = nome.replace(".wav", "_estudio.wav")
    durf = round(float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                       os.path.join(BASE, "audio", est)], capture_output=True, text=True).stdout) * FPS)
    a1.append(clip(k, est, os.path.join(BASE, "audio", est), durf, s, e, i, o, "a1"))

# vídeo: cada clipe de voz (estendido até o próximo, para não deixar buraco) puxa seu pedaço dos blocos
arq_de = {"voz_1.wav": "video2_1", "voz_2.wav": "video2_2"}
inicios = [s for _, s, _, _, _ in voz] + [fim]
pos = 0
for k, (nome, s, e, i, o) in enumerate(voz):
    q = quadro_antigo(arq_de[nome], i / FPS)
    if q is None:
        continue
    alvo_fim = inicios[k + 1] if k + 1 < len(voz) else fim
    s = max(s, pos)
    while s < alvo_fim:
        mp4, b0, n, wav = next(b for b in BLOCOS if b[1] <= min(q, BLOCOS[-1][1] + BLOCOS[-1][2] - 1) < b[1] + b[2])
        off = min(q - b0, n - 1)
        dur = min(alvo_fim - s, n - off)
        nm = os.path.basename(mp4)
        v1.append(clip(len(v1), nm, mp4, n, s, s + dur, off, off + dur, "v"))
        if wav:
            a2.append(clip(len(a2), os.path.basename(wav), wav, n, s, s + dur, off, off + dur, "a2"))
        s += dur
        q = b0 + off + dur
    pos = s

marcas = "".join(re.findall(r"<marker>.*?</marker>", xml.split("<media>")[0]))
out = f"""<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE xmeml>
<xmeml version="4"><sequence id="seq-1"><name>Devlog 2 v{V}</name><duration>{fim}</duration>{RATE}{marcas}
<media>
<video><format><samplecharacteristics>{RATE}<width>1920</width><height>1080</height>
<pixelaspectratio>square</pixelaspectratio></samplecharacteristics></format><track>{"".join(v1)}</track></video>
<audio><track>{"".join(a1)}</track><track>{"".join(a2)}</track></audio>
</media></sequence></xmeml>
"""
open(saida, "w", encoding="utf-8").write(out)
print(f"{saida}: {fim / FPS / 60:.1f} min, voz {len(a1)} clipes, vídeo {len(v1)} pedaços, som do jogo {len(a2)}")
