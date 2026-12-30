"""Monta o vídeo (V1) a partir da minutagem do mapa, sobre a voz + trilha v03, e gera o XML v<versao>.

Uso: python -P montar_video.py <versao> [xml_voz_trilha]   (ex.: 14 voz_cortes_v13.xml) -> voz_cortes_v<versao>.xml, cartoes/*.mp4, motion_v<versao>.json
Cada linha da seção 3 do mapa vira um ou mais planos: clipe (R/U com tempo), cartão provisório (IL-n, G-n) ou preto.
O tempo da linha é dividido entre os planos na proporção do que o mapa pede. A área do jogo de cada clipe (sem a
interface do editor) vai para motion_v<versao>.json, aplicada depois no FilmCraft (efeito motion). Nunca sobrescreve.
"""
import json, os, re, subprocess, sys
from xml.sax.saxutils import escape

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # _CLAUDE
RAIZ = os.path.dirname(BASE)
VIDEOS = os.path.join(RAIZ, "videos")
FPS = 60
V = sys.argv[1]
saida = os.path.join(BASE, f"voz_cortes_v{V}.xml")
saida_motion = os.path.join(BASE, f"motion_v{V}.json")
if os.path.exists(saida):
    sys.exit(f"{saida} já existe: use outra versão")
mapa = open(os.path.join(RAIZ, "mapa-de-edicao.md"), encoding="utf-8").read()

# ID -> arquivo (seção 2)
arquivos = {}
lista = os.listdir(VIDEOS)
for cid, arq in re.findall(r"^\| ((?:R|U)\d+) \| ([^|]+?) \|", mapa, re.M):
    arq = arq.strip()
    cand = [f for f in lista if f == arq + ".mp4"] or [f for f in lista if arq.replace("11-", "2026-11-", 1) in f] or \
           [f for f in lista if f.startswith("2026-11-22 " + arq)]
    if len(cand) != 1:
        sys.exit(f"{cid}: arquivo {arq!r} ambíguo ou ausente: {cand}")
    arquivos[cid] = os.path.join(VIDEOS, cand[0])

# Área do jogo (x0, y0, x1, y1 em fração do quadro), medida nas folhas com grade de 10 %
ROBLOX_NOVO = (0.0, 0.235, 0.81, 0.90)
RECT = {"R1": (0.0, 0.15, 0.70, 0.75), "R2": (0.0, 0.15, 0.70, 0.75), "R3": (0.15, 0.15, 0.70, 0.67),
        "R4": (0.0, 0.15, 0.70, 0.75), "R5": (0.0, 0.15, 0.70, 0.75), "R6": (0.145, 0.15, 0.80, 0.92),
        "R9": (0.02, 0.05, 0.80, 0.93), "R10": (0.20, 0.10, 0.80, 0.90), "R11": (0.0, 0.13, 0.90, 0.73),
        "R12": (0.02, 0.05, 0.80, 0.92), "R19": (0.135, 0.17, 0.80, 0.93), "R20": (0.135, 0.17, 0.80, 0.93),
        "R25": None, "R28": (0.01, 0.11, 1.0, 1.0),
        "U1": (0.015, 0.0, 1.0, 1.0), "U2": (0.02, 0.075, 0.695, 0.935), "U3": (0.015, 0.04, 1.0, 1.0),
        "U4": (0.02, 0.135, 0.70, 0.71), "U5": (0.03, 0.125, 0.975, 0.825), "U6": (0.02, 0.12, 0.99, 0.72),
        "U7": (0.03, 0.05, 0.80, 0.83), "U8": (0.03, 0.07, 0.97, 0.93),
        "U9": (0.03, 0.16, 0.755, 0.80), "U10": (0.03, 0.13, 0.755, 0.80), "U11": (0.03, 0.135, 0.755, 0.80),
        "U12": (0.03, 0.13, 0.755, 0.78)}


def rect(cid, t):
    if cid == "U4" and t >= 200:  # a tela do Claude Code: quadro inteiro (desfocar a barra lateral à mão)
        return None
    return RECT.get(cid, ROBLOX_NOVO)


def motion(r):
    if r is None:
        return None
    x0, y0, x1, y1 = (r[0] * 1920, r[1] * 1080, r[2] * 1920, r[3] * 1080)
    w, h = x1 - x0, y1 - y0
    return {"anchor": [round((x0 + x1) / 2, 1), round((y0 + y1) / 2, 1)], "scale": round(max(1920 / w, 1080 / h) * 100, 2)}


def seg_tempo(s):
    m, s2 = s.split(":")
    return int(m) * 60 + float(s2)


def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                capture_output=True, text=True, check=True).stdout)


sec3 = mapa[mapa.index("## 3. Minutagem"):mapa.index("## 4. Ilustrações")]
linhas = re.findall(r"^\| (\d+:\d+(?:\.\d+)?)–(\d+:\d+(?:\.\d+)?) \|[^|]*\|([^|]*)\|", sec3, re.M)
REF = re.compile(r"\b([RU]\d+) (\d+:\d{2})(?:–(\d+:\d{2}))?")
CARTAO = re.compile(r"\b((?:IL|G)-\d+)")

planos, marcas = [], []  # plano: dict(tipo, t0, t1, ...)
fim_anterior = 0.0
faixas = []  # linhas que pedem faixas de cinema (vão para V2)
for a, b, tela in linhas:
    t0, t1 = seg_tempo(a), seg_tempo(b)
    t0 = max(t0, fim_anterior)  # linhas do mapa às vezes se sobrepõem (0:51,2 contra 0:51): sem isso o clipe vai para outra faixa
    fim_anterior = t1
    if "faixas de cinema" in tela and not CARTAO.search(tela):
        faixas.append((t0, t1))
    partes = [p.strip() for p in tela.split("→")]
    itens = []
    for p in partes:
        m, c = REF.search(p), CARTAO.search(p)
        if p.lower().startswith("preto") or "corte para preto" in p:
            itens.append({"tipo": "preto", "peso": 0.4 if p.lower().startswith("preto") else None, "fixo": True})
        elif m and (not c or m.start() < c.start()):
            ini = seg_tempo(m.group(2))
            peso = seg_tempo(m.group(3)) - ini if m.group(3) else 3.0
            itens.append({"tipo": "clipe", "id": m.group(1), "in": ini, "peso": max(peso, 0.5)})
            for extra in CARTAO.findall(p[m.end():]):
                marcas.append((t0, f"{extra} por cima (ver mapa)"))
            if "×" in p:
                marcas.append((t0, "tela dividida: ver mapa"))
        elif c:
            desc = re.sub(r"\*\*|\(.*?\)", "", p).replace(c.group(1), "").strip(" :—,")
            itens.append({"tipo": "cartao", "id": c.group(1), "desc": desc[:70], "peso": 4.0})
        else:
            itens.append({"tipo": "continua", "peso": 1.0})
            marcas.append((t0, re.sub(r"\*\*", "", p)[:60]))
    fixo = sum(i["peso"] or (t1 - t0) for i in itens if i.get("fixo"))
    livre = sum(i["peso"] for i in itens if not i.get("fixo"))
    escala = (t1 - t0 - fixo) / livre if livre else 0
    t = t0
    for i in itens:
        d = (i["peso"] or (t1 - t0)) if i.get("fixo") else i["peso"] * escala
        i["t0"], i["t1"] = t, t + d
        t += d
        planos.append(i)

# "continua" estica o plano anterior
final = []
for p in planos:
    if p["tipo"] == "continua" and final:
        final[-1]["t1"] = p["t1"]
    else:
        final.append(p)
planos = final

# Cartões provisórios (mp4 parado, 1920x1080, 60 fps), um por ID
CARTOES = os.path.join(BASE, "cartoes")
os.makedirs(CARTOES, exist_ok=True)
FONTE = "C\\:/Windows/Fonts/consola.ttf"
precisa = {}
for p in planos:
    if p["tipo"] == "cartao":
        precisa.setdefault(p["id"], [p["desc"], 0])
        precisa[p["id"]][1] = max(precisa[p["id"]][1], p["t1"] - p["t0"])
for cid, (desc, d) in precisa.items():
    out = os.path.join(CARTOES, f"{cid}.mp4")
    arquivos[cid] = out
    if os.path.exists(out) and dur(out) >= d + 1:
        continue
    txt = os.path.join(CARTOES, f"{cid}.txt")
    open(txt, "w", encoding="utf-8").write(f"{cid}  (provisório)\n\n{desc}")
    tf = txt.replace("\\", "/").replace(":", "\\:")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"color=c=0x0B0A0C:s=1920x1080:r={FPS}:d={d + 2:.1f}",
                    "-vf", f"drawtext=fontfile='{FONTE}':textfile='{tf}':x=140:y=440:fontsize=46:fontcolor=0xE9E4DA:line_spacing=18",
                    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "30", out], check=True)
    arquivos[cid] = out

# Ilustração pronta no raea (raea/out/il17.mp4 para IL-17) entra no lugar do cartão
RAEA = os.path.join(BASE, "raea", "out")
for cid in precisa:
    pronto = os.path.join(RAEA, cid.lower().replace("-", "") + ".mp4")
    if os.path.exists(pronto):
        arquivos[cid] = pronto
# Linhas seguidas do mesmo cartão são uma ilustração só: a segunda continua de onde a primeira parou
ant = None
for p in planos:
    if p["tipo"] == "cartao":
        junto = ant is not None and ant["tipo"] == "cartao" and ant["id"] == p["id"] and abs(ant["t1"] - p["t0"]) < 1e-6
        p["off"] = ant["off"] + ant["t1"] - ant["t0"] if junto else 0.0
    ant = p

contagem = {}
for p in planos:
    if p["tipo"] == "cartao" and p["off"] == 0:
        contagem[p["id"]] = contagem.get(p["id"], 0) + 1
    if p["tipo"] == "cartao":
        k = contagem[p["id"]]
        base_id = p["id"].lower().replace("-", "")
        trecho = os.path.join(RAEA, f"{base_id}_{k}.mp4")
        p["arq"] = trecho if os.path.exists(trecho) else arquivos[p["id"]]
DESFOQUE = os.path.join(BASE, "cartoes", "u4_claude_desfocado.mp4")  # U4 de 200 a 230 s, barra lateral desfocada
for p in planos:
    if p["tipo"] == "clipe" and p["id"] == "U4" and p["in"] >= 200 and os.path.exists(DESFOQUE):
        p["arq"], p["in"] = DESFOQUE, p["in"] - 200 + 2.0  # +2: compensa o corte de 2 s de ponta aplicado a todo clipe

# XML: V1 com clipes e cartões; o áudio vem da v03
RATE = f"<rate><timebase>{FPS}</timebase><ntsc>FALSE</ntsc></rate>"
itens_xml, mot, n = [], [], 0
duracoes = {}
for p in planos:
    if p["tipo"] == "preto":
        continue
    caminho = p.get("arq") or arquivos[p["id"]]
    duracoes.setdefault(caminho, round(dur(caminho) * FPS))
    total = duracoes[caminho]
    s, e = round(p["t0"] * FPS), round(p["t1"] * FPS)
    if e - s < 2:
        continue
    # o mapa manda cortar 2 s em cada ponta (a tela do OBS)
    ent = round(p["off"] * FPS) if p["tipo"] == "cartao" else round(max(p["in"], 2.0) * FPS)
    fim_util = total - (0 if p["tipo"] == "cartao" else 2 * FPS)
    ent = max(0, min(ent, fim_util - (e - s)))
    n += 1
    nome = escape(os.path.basename(caminho))
    url = escape("file://localhost/" + os.path.abspath(caminho).replace("\\", "/"))
    itens_xml.append(f'<clipitem id="v-{n}"><name>{nome}</name><duration>{total}</duration>{RATE}'
                     f"<start>{s}</start><end>{e}</end><in>{ent}</in><out>{ent + e - s}</out>"
                     f'<file id="vf-{nome}"><name>{nome}</name><pathurl>{url}</pathurl><duration>{total}</duration>{RATE}'
                     "<media><video><samplecharacteristics><width>1920</width><height>1080</height></samplecharacteristics>"
                     "</video></media></file></clipitem>")
    m = motion(rect(p["id"], p.get("in", 0))) if p["tipo"] == "clipe" and p.get("arq") != DESFOQUE else None
    mot.append({"start": s, "id": p["id"], "motion": m})

v2, k2 = [], 0
LETTERBOX = os.path.join(BASE, "cartoes", "letterbox.mov")
SOBRE = [(LETTERBOX, a, b) for a, b in faixas] + [
    (os.path.join(RAEA, "ov_il1a.mov"), 240.0, 247.0), (os.path.join(RAEA, "ov_il5.mp4"), 284.0, 288.0),
    (os.path.join(RAEA, "split1.mp4"), 609.0, 620.0)]
for caminho, a, b in SOBRE:
    if not os.path.exists(caminho):
        continue
    k2 += 1
    total = round(dur(caminho) * FPS)
    s, e = round(a * FPS), min(round(b * FPS), round(a * FPS) + total)
    nome = escape(os.path.basename(caminho))
    url = escape("file://localhost/" + os.path.abspath(caminho).replace("\\", "/"))
    v2.append(f'<clipitem id="v2-{k2}"><name>{nome}</name><duration>{total}</duration>{RATE}'
              f"<start>{s}</start><end>{e}</end><in>0</in><out>{e - s}</out>"
              f'<file id="vf-{nome}"><name>{nome}</name><pathurl>{url}</pathurl><duration>{total}</duration>{RATE}'
              "<media><video><samplecharacteristics><width>1920</width><height>1080</height></samplecharacteristics>"
              "</video></media></file></clipitem>")
print(f"{k2} itens em V2")

AUDIO = sys.argv[2] if len(sys.argv) > 2 else "voz_cortes_v03.xml"  # XML com voz + trilha (A1–A3)
xml = open(os.path.join(BASE, AUDIO), encoding="utf-8").read()
xml = re.sub(r"Voz \+ trilha v\d+", f"Devlog v{V}", xml)
mk = "".join(f"<marker><name>{escape(t)}</name><comment>{escape(t)}</comment><in>{round(s * FPS)}</in><out>-1</out></marker>"
             for s, t in marcas)
xml = xml.replace("</marker>\n<media>", f"</marker>{mk}\n<media>", 1)
assert xml.count("<track></track>") == 1, "esperava a trilha de vídeo vazia da v03"
xml = xml.replace("<track></track>", f"<track>{''.join(itens_xml)}</track><track>{''.join(v2)}</track>")
open(saida, "w", encoding="utf-8").write(xml)
json.dump(mot, open(saida_motion, "w", encoding="utf-8"), indent=0)
print(f"{saida}\n{n} planos em V1 ({sum(1 for p in planos if p['tipo'] == 'cartao')} cartões), {len(marcas)} marcadores novos")
