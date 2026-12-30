"""Timeline do devlog 3: voz cortada (A1), takes (V1) com o som do jogo (A2), ilustrações (V2) e o som delas (A3).

Uso: python -P montar_timeline.py -> devlog3_v01.xml e devlog3_v01.plano.json
Cada âncora diz em que ponto da gravação (arquivo, segundo) começa um assunto e quais takes cobrem até a próxima âncora.
Dentro de um assunto os takes se alternam em planos de PLANO segundos; o ponto de entrada de cada take avança a cada volta.
O tempo da gravação vira tempo da sequência pelo mapa da voz (transcricao/voz_v01.mapa.json).
"""
import glob, json, os, subprocess
from xml.sax.saxutils import escape

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = r"C:\Users\jhonata\Videos"
FPS, PLANO = 60, 6.0
mapa = json.load(open(os.path.join(BASE, "transcricao", "voz_v01.mapa.json"), encoding="utf-8"))
voz = os.path.join(BASE, "audio", "voz_v01.wav")
IL = os.path.join(BASE, "ilustra", "out")

# (arquivo, segundo na gravação, [(take "MM-DD HH-MM[-SS]", entrada s)], duração do plano ou None, nome)
A = [
    (1, 0.0, [("12-08 20-48", 30), ("12-08 20-19", 5), ("12-08 20-37", 20)], 1.6, "gancho: transe, névoa, Mapinguari"),
    (2, 0.0, [("12-07 15-11", 5), ("12-08 20-19", 40), ("12-07 18-04", 5)], None, "a dinâmica: dia coleta, noite sobrevive"),
    (2, 28.7, [("12-08 20-48", 90), ("12-07 19-37", 10)], None, "a Mula rodeia e hipnotiza"),
    (2, 62.5, [("12-06 18-26", 3)], None, "chamada com o primo, a lore"),
    (2, 127.0, [("12-08 19-07", 5)], None, "lobby e runs"),
    (2, 136.6, [("12-06 18-26", 50), ("12-07 17-56", 5)], None, "soldados presos, a entidade toma os corpos"),
    (2, 190.6, [("12-05 15-18", 3), ("12-05 16-10", 3), ("12-05 20-07", 3), ("12-05 15-41", 3), ("12-05 20-00", 3)], 3.0, "tática dos soldados, X1 de CS"),
    (2, 216.8, [("12-07 17-56", 40)], None, "mesmo comportamento, aparência nova"),
    (2, 250.5, [("12-08 20-22", 5), ("12-08 20-33", 30)], None, "de noite, os guardiões"),
    (2, 258.1, [("12-07 13-17", 60), ("12-08 20-33", 90)], None, "Boiúna e Capelobo (REVISAR: sem take antigo, entrou modelo/curupira)"),
    (2, 272.3, [("12-06 17-26-26", 0), ("12-08 20-37", 60)], None, "o Mapinguari"),
    (2, 278.2, [("12-07 13-17", 3)], None, "mais modelos"),
    (2, 292.6, [("12-06 17-42", 0), ("12-06 17-53", 0)], None, "Saci (print do amigo) e Matinta"),
    (2, 303.6, [("12-08 18-35", 0)], None, "a Cuca do Luiz Henrique"),
    (2, 344.3, [("12-06 17-26-05", 0), ("12-08 19-07", 30)], None, "o Boto de Michael Jackson"),
    (2, 370.3, [("12-08 20-33", 60)], None, "sintetizador de sons (ilustração por cima)"),
    (2, 421.9, [("12-07 17-56", 80), ("12-05 20-07", 30)], None, "sistemas que não conversam"),
    (3, 0.0, [("12-07 17-56", 120), ("12-08 20-22", 60)], None, "Zelda, chemistry engine, design sistêmico"),
    (3, 95.2, [("12-07 15-11", 30), ("12-08 19-07", 60)], None, "runs rápidas de co-op"),
    (3, 120.9, [("12-08 20-19", 20)], None, "a zona estilo Nightreign"),
    (3, 152.9, [("12-08 20-13", 3), ("12-08 20-19", 60)], None, "o gás"),
    (3, 171.0, [("12-08 19-01", 200), ("12-08 20-19", 120)], None, "a lanterna sem querosene (REVISAR: sem take da lanterna antiga)"),
    (3, 210.0, [("12-03 13-14", 0), ("12-07 18-04", 20), ("12-07 14-43", 5)], None, "a noite e o céu"),
    (3, 274.7, [("12-07 14-43", 30)], None, "eigengrau"),
    (3, 291.5, [("12-07 14-43", 60), ("12-08 20-19", 90)], None, "estrelas e silhueta das árvores"),
    (3, 341.8, [("12-06 16-43", 0), ("12-06 17-05", 0)], None, "a Mula: a ideia do amigo"),
    (3, 368.3, [("12-08 20-48", 120)], None, "o golpe de hipnose"),
    (3, 425.4, [("12-07 11-10", 0), ("12-07 20-41", 0), ("12-07 22-58", 0)], None, "Ocarina e concepts do fogo"),
    (3, 455.6, [("12-07 19-37", 30)], None, "a versão bugada"),
    (3, 481.3, [("12-08 20-33", 20)], None, "o fogo transparente"),
    (3, 514.5, [("12-08 20-48", 200)], None, "o transe arrumado"),
    (3, 529.8, [("12-06 11-21", 3), ("12-07 13-17", 30)], None, "29 cenários do Blender"),
    (3, 574.6, [("12-06 12-20", 3)], None, "textura em 4K encolhida (ilustração por cima)"),
    (3, 624.9, [("12-06 12-20", 40), ("12-06 12-30", 3), ("12-06 13-14", 3)], None, "importar na Unreal, colisão"),
    (3, 659.0, [("12-06 13-14", 40), ("12-07 17-58", 5)], None, "o eixo Y e o Z"),
    (3, 692.0, [("12-07 23-29", 3), ("12-08 19-01", 10)], None, "coisas flutuando"),
    (3, 706.8, [("12-08 19-01", 60)], None, "coletáveis e o fuzil torto"),
    (3, 741.5, [("12-08 16-15", 0)], None, "a UI"),
    (3, 758.5, [("12-03 21-15", 3), ("12-07 23-34", 5)], None, "a água"),
    (3, 796.2, [("12-08 18-35", 10), ("12-08 19-07", 90)], None, "o lobby"),
    (3, 855.1, [("12-08 19-50", 3)], None, "diálogo estilo Dark Souls"),
    (3, 887.2, [("12-08 19-50", 60), ("12-08 20-48", 300)], None, "fecho"),
]
ANTES_DEPOIS = [("12-05 15-00", 5, 4.0), ("12-08 20-48", 60, 4.0)]  # antes = protótipo dos soldados; depois = transe
# (id, arquivo, segundo na gravação)
ILUSTRA = [("sons", 2, 370.3), ("corpo", 2, 447.5), ("ouve", 3, 44.2), ("mundo", 3, 87.2), ("textura", 3, 574.6)]


def seq_de(n, t):
    """Segundo da gravação n -> segundo da sequência (trecho cortado vai para o próximo que ficou)."""
    arq = f"voz_{n}.wav"
    for x in mapa:
        if x.get("arquivo") == arq and t < x["ate"]:
            return x["seq"] + max(0.0, t - x["de"])
    return dur_de(voz)


def dur_de(p, _c={}):
    if p not in _c:
        _c[p] = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                     capture_output=True, text=True).stdout)
    return _c[p]


def take(k):
    m = sorted(glob.glob(os.path.join(V, f"2026-{k}*.mkv")))
    if not m:
        raise SystemExit(f"take não achado: {k}")
    return m[0]


# autoteste do mapa: um trecho de 10 a 20 s na seq 5 leva 15 s a 10; um corte cai no começo do próximo trecho
_m = mapa
mapa = [{"arquivo": "voz_9.wav", "de": 10, "ate": 20, "seq": 5}, {"arquivo": "voz_9.wav", "de": 30, "ate": 40, "seq": 15}]
assert seq_de(9, 15) == 10 and seq_de(9, 25) == 15
mapa = _m

RATE = f"<rate><timebase>{FPS}</timebase><ntsc>FALSE</ntsc></rate>"


def clip(cid, p, s, e, i, tipo):
    d = round(dur_de(p) * FPS)
    nome = escape(os.path.basename(p))
    url = escape("file://localhost/" + p.replace("\\", "/"))
    media = ((f"<video><samplecharacteristics>{RATE}<width>1920</width><height>1080</height></samplecharacteristics></video>"
              if tipo == "v" else "") + "<audio><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate>"
             "</samplecharacteristics><channelcount>2</channelcount></audio>")
    return (f'<clipitem id="{tipo}-{cid}"><name>{nome}</name><duration>{d}</duration>{RATE}<start>{s}</start><end>{e}</end>'
            f'<in>{i}</in><out>{i + e - s}</out><file id="f-{nome}"><name>{nome}</name><pathurl>{url}</pathurl>'
            f"<duration>{d}</duration>{RATE}<media>{media}</media></file><sourcetrack><mediatype>"
            f"{'video' if tipo == 'v' else 'audio'}</mediatype><trackindex>1</trackindex></sourcetrack></clipitem>")


fim = round(dur_de(voz) * FPS)
pecas, marcas = [], []
pausa = next(x for x in mapa if x.get("pausa") == "ANTES_DEPOIS")
cursor = {}                                   # take -> próxima entrada (s)
for k, (n, t, takes, plano, nome) in enumerate(A):
    s0 = round(seq_de(n, t) * FPS) if k else 0
    s1 = round(seq_de(*A[k + 1][:2]) * FPS) if k + 1 < len(A) else fim
    marcas.append((s0, nome))
    s, j = s0, 0
    while s < s1:
        if (n, t) == (1, 0.0) and s >= round(pausa["seq"] * FPS):
            break                              # o gancho para na pausa do antes x depois
        e = min(s1, s + round((plano or PLANO) * FPS))
        if s1 - e < FPS * 2:                   # sobra curta no fim do assunto entra no último plano
            e = s1
        tk, ss = takes[j % len(takes)]
        p = take(tk)
        ent = cursor.get(p, ss)
        if ent + (e - s) / FPS > dur_de(p):    # take acabou: volta para o começo
            ent = 0.0
        pecas.append({"s": s, "e": e, "take": p, "ss": round(ent, 3), "assunto": nome})
        cursor[p] = ent + (e - s) / FPS
        s, j = e, j + 1
# antes x depois na pausa da voz
s = round(pausa["seq"] * FPS)
marcas.append((s, "ANTES x DEPOIS"))
for tk, ss, d in ANTES_DEPOIS:
    p = take(tk)
    pecas.append({"s": s, "e": s + round(d * FPS), "take": p, "ss": ss, "assunto": "antes x depois"})
    s += round(d * FPS)
pecas.sort(key=lambda x: x["s"])
for a, b in zip(pecas, pecas[1:]):            # sem buraco nem sobreposição na V1
    a["e"] = b["s"]
pecas = [p for p in pecas if p["e"] > p["s"]]

v1 = [clip(i, p["take"], p["s"], p["e"], round(p["ss"] * FPS), "v") for i, p in enumerate(pecas)]
a2 = [clip(i, p["take"], p["s"], p["e"], round(p["ss"] * FPS), "a") for i, p in enumerate(pecas)]
v2, a3 = [], []
for i, (iid, n, t) in enumerate(ILUSTRA):
    p = os.path.join(IL, f"{iid}.mp4")
    s = round(seq_de(n, t) * FPS)
    e = s + round(dur_de(p) * FPS)
    v2.append(clip(f"il{i}", p, s, e, 0, "v"))
    if iid == "sons":
        a3.append(clip(f"il{i}", p, s, e, 0, "a"))
    marcas.append((s, f"ILUSTRAÇÃO: {iid}"))
mk = "".join(f"<marker><name>{escape(n)}</name><in>{s}</in><out>-1</out></marker>" for s, n in sorted(marcas))
out = (f'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE xmeml>\n<xmeml version="4"><sequence id="seq-1">'
       f"<name>Devlog 3 v01</name><duration>{fim}</duration>{RATE}{mk}<media><video><format><samplecharacteristics>{RATE}"
       f"<width>1920</width><height>1080</height><pixelaspectratio>square</pixelaspectratio></samplecharacteristics>"
       f"</format><track>{''.join(v1)}</track><track>{''.join(v2)}</track></video><audio><track>{clip(0, voz, 0, fim, 0, 'a')}</track>"
       f"<track>{''.join(a2)}</track><track>{''.join(a3)}</track></audio></media></sequence></xmeml>\n")
open(os.path.join(BASE, "devlog3_v01.xml"), "w", encoding="utf-8").write(out)
json.dump(pecas, open(os.path.join(BASE, "devlog3_v01.plano.json"), "w", encoding="utf-8"), indent=0, ensure_ascii=False)
print(f"devlog3_v01.xml: {fim / FPS / 60:.2f} min, {len(v1)} planos, {len(v2)} ilustrações, {len(marcas)} marcadores")
