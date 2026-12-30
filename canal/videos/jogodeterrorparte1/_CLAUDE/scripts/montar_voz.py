"""Corta as vozes (takes descartados + silêncios) e gera o FCP7 XML da voz para o FilmCraft.

Uso: python -P montar_voz.py <versao>   (ex.: 01) -> voz_cortes_v<versao>.xml + cortes/<n>/... ; nunca sobrescreve
Lê decisoes.json: {"<n>": {"remover": [[de, ate], ...], "marcadores": [[t, "tipo: texto"], ...]}} em segundos do
arquivo de origem. Clipes apontam para audio/voz_<n>.wav inteiro (não destrutivo); 60 fps; trilha A1.
"""
import json, os, subprocess, sys
from xml.sax.saxutils import escape

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CORTAR = os.path.join(BASE, "..", "..", "..", "fluxo-video", "ferramentas", "cortar_silencios.py")
FPS = 60
V = sys.argv[1]
saida = os.path.join(BASE, f"voz_cortes_v{V}.xml")
if os.path.exists(saida):
    sys.exit(f"{saida} já existe: use outra versão")
dec = json.load(open(os.path.join(BASE, "decisoes.json"), encoding="utf-8"))


def subtrai(trechos, remover):
    for r0, r1 in remover:
        novo = []
        for a, b in trechos:
            if b <= r0 or a >= r1:
                novo.append([a, b])
            else:
                if a < r0: novo.append([a, r0])
                if b > r1: novo.append([r1, b])
        trechos = novo
    return [t for t in trechos if t[1] - t[0] > 0.05]


assert subtrai([[0, 10]], [[2, 3], [9, 12]]) == [[0, 2], [3, 9]]

RATE = f"<rate><timebase>{FPS}</timebase><ntsc>FALSE</ntsc></rate>"
FADE = ("<effect><name>Cross Fade (+3dB)</name><effectid>KGAudioTransCrossFade3dB</effectid>"
        "<effecttype>transition</effecttype><mediatype>audio</mediatype></effect>")
clips, marcas, t, total_bruto = [], [], 0, 0.0
for n in sorted(dec, key=int):
    d = dec[n]
    audio = os.path.join(BASE, "audio", f"voz_{n}.wav")
    trans = json.load(open(os.path.join(BASE, "transcricao", n, "transcricao.json"), encoding="utf-8"))
    rem = d.get("remover", [])
    # palavras dentro de um trecho removido saem antes do corte de silêncios
    trans["palavras"] = [w for w in trans["palavras"]
                         if not any(r0 <= (w["inicio"] + w["fim"]) / 2 <= r1 for r0, r1 in rem)]
    pasta = os.path.join(BASE, "cortes", n)
    os.makedirs(pasta, exist_ok=True)
    filtrada = os.path.join(pasta, f"transcricao_filtrada_v{V}.json")
    json.dump(trans, open(filtrada, "w", encoding="utf-8"), ensure_ascii=False)
    subprocess.run([sys.executable, "-P", CORTAR, audio, "--transcricao", filtrada, "--saida", pasta, "--versao", V,
                    "--respiro", "0.10", "--antes", "0.04", "--depois", "0.08"], check=True)
    cortes = json.load(open(os.path.join(pasta, f"cortes_v{V}.json"), encoding="utf-8"))
    total_bruto += cortes["duracao_antes_s"]
    trechos = subtrai([[c["de"], c["ate"]] for c in cortes["trechos"]], rem)
    dur_arq = round(cortes["duracao_antes_s"] * FPS)
    marcas.append((t, f"arquivo {n}"))
    mapa = []
    for de, ate in trechos:
        i, o = int(de * FPS), min(dur_arq, int(ate * FPS) + 1)  # entrada para baixo, saída para cima: não come sílaba
        clips.append((audio, dur_arq, i, o, t))
        mapa.append((de, ate, t))
        t += o - i
    for ts, txt in d.get("marcadores", []):
        pos = next((t0 + round((ts - de) * FPS) for de, ate, t0 in mapa if de <= ts <= ate),
                   next((t0 for de, ate, t0 in mapa if ts < de), t))
        marcas.append((pos, txt))

itens = []
for k, (audio, dur, i, o, s) in enumerate(clips):
    nome = escape(os.path.basename(audio))
    url = escape("file://localhost/" + os.path.abspath(audio).replace("\\", "/"))
    if k == 0:
        itens.append(f"<transitionitem>{RATE}<start>{s}</start><end>{s + 1}</end><alignment>start-black</alignment>"
                     f"{FADE}</transitionitem>")
    else:  # crossfade de 2 quadros em cada emenda
        itens.append(f"<transitionitem>{RATE}<start>{s - 1}</start><end>{s + 1}</end><alignment>center</alignment>"
                     f"{FADE}</transitionitem>")
    itens.append(f'<clipitem id="clip-{k + 1}"><name>{nome}</name><duration>{dur}</duration>{RATE}'
                 f"<start>{s}</start><end>{s + o - i}</end><in>{i}</in><out>{o}</out>"
                 f'<file id="file-{nome}"><name>{nome}</name><pathurl>{url}</pathurl><duration>{dur}</duration>{RATE}'
                 "<media><audio><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate>"
                 "</samplecharacteristics><channelcount>2</channelcount></audio></media></file>"
                 "<sourcetrack><mediatype>audio</mediatype><trackindex>1</trackindex></sourcetrack></clipitem>")
fim = t
itens.append(f"<transitionitem>{RATE}<start>{fim - 1}</start><end>{fim}</end><alignment>end-black</alignment>"
             f"{FADE}</transitionitem>")
mk = "".join(f"<marker><name>{escape(txt)}</name><comment>{escape(txt)}</comment><in>{p}</in><out>-1</out></marker>"
             for p, txt in sorted(marcas))

xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE xmeml>
<xmeml version="4"><sequence id="seq-1"><name>Voz cortes v{V}</name><duration>{fim}</duration>{RATE}{mk}
<media>
<video><format><samplecharacteristics>{RATE}<width>1920</width><height>1080</height>
<pixelaspectratio>square</pixelaspectratio></samplecharacteristics></format><track></track></video>
<audio><track>{"".join(itens)}</track></audio>
</media></sequence></xmeml>
"""
open(saida, "w", encoding="utf-8").write(xml)
print(f"{saida}\nbruto {total_bruto / 60:.1f} min -> corte {fim / FPS / 60:.1f} min, {len(clips)} clipes, {len(marcas)} marcadores")
