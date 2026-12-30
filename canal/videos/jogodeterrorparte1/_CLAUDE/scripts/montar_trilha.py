"""Monta a trilha (A2) sobre a voz cortada v01 e gera o FCP7 XML v<versao> para o FilmCraft.

Uso: python -P montar_trilha.py <versao>   (ex.: 02) -> trilha_blocos/v<versao>/*.wav + voz_cortes_v<versao>.xml
Cada bloco começa e termina em frases da fala (achadas na transcrição da voz cortada, transcricao/corte_v01),
é nivelado em LUFS, abaixa sob a voz (sidechain com a própria voz cortada) e leva fades. Nunca sobrescreve.
"""
import json, os, re, subprocess, sys, unicodedata
from xml.sax.saxutils import escape

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # _CLAUDE
TRILHA = os.path.join(BASE, "..", "trilha")
VOZ_XML = os.path.join(BASE, "voz_cortes_v01.xml")
VOZ_WAV = os.path.join(BASE, "voz_cortes_v01_preview.wav")
FPS, SR = 60, 48000
ALVO_LUFS = -22.0   # v02 com -27 e ratio 5 deixou a música 31 dB abaixo da voz na fala (inaudível); alvo: ~20-23 dB
RATIO = 3
V = sys.argv[1]
saida_xml = os.path.join(BASE, f"voz_cortes_v{V}.xml")
pasta = os.path.join(BASE, "trilha_blocos", f"v{V}")
if os.path.exists(saida_xml) or os.path.exists(pasta):
    sys.exit(f"versão {V} já existe: use outra")


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    return re.sub(r"[^a-z0-9 ]", "", "".join(c for c in s if unicodedata.category(c) != "Mn"))


palavras = json.load(open(os.path.join(BASE, "transcricao", "corte_v01", "transcricao.json"), encoding="utf-8"))["palavras"]
toks = [(norm(w["texto"]).strip(), w["inicio"], w["fim"]) for w in palavras]
toks = [t for t in toks if t[0]]


def acha(frase, depois=0.0, fim=False):
    alvo = norm(frase).split()
    for i in range(len(toks) - len(alvo) + 1):
        if toks[i][1] >= depois and all(toks[i + k][0] == alvo[k] for k in range(len(alvo))):
            return toks[i + len(alvo) - 1][2] if fim else toks[i][1]
    sys.exit(f"frase não achada depois de {depois:.1f}s: {frase!r}")


def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                capture_output=True, text=True, check=True).stdout)


FIM_VOZ = dur(VOZ_WAV)
# (faixa, frase de entrada, frase de saída, entrada seca?, saída seca?) — saída None = fim da voz + 3 s
PLANO = [
    ("Haunted Forest", None, "pra você ter uma ideia", False, True),
    ("Fog Mist", "pra você ter uma ideia", "bom primeiro eu tava", True, False),  # v13: cobre também o trecho do Roblox (antes era silêncio)
    ("Exploring The Crystal Caves", "bom primeiro eu tava", "então a partir daquilo eu já", False, False),
    ("Nineties Pad", "então a partir daquilo eu já", "mas teve umas coisas", False, True),
    ("Glimpsing Infinity", "+1:mas teve umas coisas", "tive que escrever", False, False),
    ("Trudging Along", "tive que escrever", "quando eu passei pra", False, False),
    ("Laniakea", "quando eu passei pra", "e assim eu vejo muita gente", False, False),  # v13: sem o silêncio de 5:12 a 5:26
    ("Devious Little Smile", "e assim eu vejo muita gente", "porque pra criar um jogo", False, False),
    ("Phillip Glass Elevator", "porque pra criar um jogo", "eu vou te falar", False, False),
    ("Owls", "eu vou te falar", "mas foi chegando num ponto", False, False),
    ("Faultlines", "mas foi chegando num ponto", "eu pedi pra que ela", False, True),
    ("Event Horizon", "e acabei deixando só os testes", "e vamos lá sobre", False, False),
    ("A Hand In The Dark", "e vamos lá sobre", "a partir disso deu alguns bugs", False, False),
    ("Sloppy Clav", "a partir disso deu alguns bugs", "aproveitei também acabei", False, False),
    ("Pulsar", "aproveitei também acabei", "e assim no próximo", False, False),
    ("Melancholia", "e assim no próximo", "esse é o devlog", False, False),
    ("Haunted Forest", "esse é o devlog", None, False, False),
]

OFFSET = {"Fog Mist": 2.6}  # segundos pulados no começo da faixa (a Fog Mist abre com ~3 s de silêncio)

blocos, cursor = [], 0.0
for faixa, ent, sai, seca_in, seca_out in PLANO:
    atraso = 0.0
    if ent and ent.startswith("+1:"):
        atraso, ent = 1.0, ent[3:]
    t0 = 0.0 if ent is None else acha(ent, cursor) + atraso
    t0 = max(0.0, t0 - (0.0 if seca_in or ent is None else 0.3))  # entra 0,3 s antes da frase, para a frase cair já com som
    t1 = FIM_VOZ + 3.0 if sai is None else acha(sai, t0)
    blocos.append((faixa, t0, t1, seca_in, seca_out))
    cursor = t0
assert all(b[2] > b[1] + 2 for b in blocos), blocos
assert all(blocos[k][1] >= blocos[k - 1][1] for k in range(1, len(blocos)))

arquivos = {f.split(" - ")[0]: os.path.join(TRILHA, f) for f in os.listdir(TRILHA) if f.endswith(".mp3")}
os.makedirs(pasta)


def lufs(p):
    err = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", p, "-af", "ebur128", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", err)[-1])


clips = []
for n, (faixa, t0, t1, seca_in, seca_out) in enumerate(blocos, 1):
    src = arquivos[faixa]
    d = t1 - t0
    if dur(src) < d + OFFSET.get(faixa, 0.0):
        sys.exit(f"{faixa} ({dur(src):.0f}s) é mais curta que o bloco ({d:.0f}s)")
    ganho = ALVO_LUFS - lufs(src)
    f_in = 0.05 if seca_in else (0.05 if t0 == 0 else 1.0)
    f_out = 0.08 if seca_out else 1.5
    voz_ate = min(t1, FIM_VOZ)
    out = os.path.join(pasta, f"{n:02d}_{re.sub(r'[^A-Za-z0-9]+', '_', faixa)}.wav")
    # música nivelada -> ducking pela voz do mesmo trecho -> fades
    off = OFFSET.get(faixa, 0.0)
    filtro = (f"[0:a]atrim={off}:{off + d},asetpts=N/SR/TB,aresample={SR},volume={ganho:.2f}dB[m];"
              f"[1:a]atrim={t0}:{voz_ate},asetpts=N/SR/TB,aresample={SR},apad=whole_dur={d}[sc];"
              f"[m][sc]sidechaincompress=threshold=0.025:ratio={RATIO}:attack=40:release=700:makeup=1[d];"
              f"[d]afade=t=in:d={f_in},afade=t=out:st={d - f_out:.3f}:d={f_out}[o]")
    subprocess.run(["ffmpeg", "-v", "error", "-n", "-i", src, "-i", VOZ_WAV, "-filter_complex", filtro, "-map", "[o]",
                    "-ac", "2", "-ar", str(SR), "-c:a", "pcm_s16le", out], check=True)
    clips.append((out, round(t0 * FPS), round(dur(out) * FPS), faixa))
    print(f"{n:02d} {faixa:30s} {t0 // 60:.0f}:{t0 % 60:05.2f} -> {t1 // 60:.0f}:{t1 % 60:05.2f}  ganho {ganho:+.1f} dB")

RATE = f"<rate><timebase>{FPS}</timebase><ntsc>FALSE</ntsc></rate>"
itens = []
for k, (p, s, d, faixa) in enumerate(clips, 1):
    nome = escape(os.path.basename(p))
    url = escape("file://localhost/" + os.path.abspath(p).replace("\\", "/"))
    itens.append(f'<clipitem id="trilha-{k}"><name>{nome}</name><duration>{d}</duration>{RATE}'
                 f"<start>{s}</start><end>{s + d}</end><in>0</in><out>{d}</out>"
                 f'<file id="trilha-file-{k}"><name>{nome}</name><pathurl>{url}</pathurl><duration>{d}</duration>{RATE}'
                 "<media><audio><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate>"
                 "</samplecharacteristics><channelcount>2</channelcount></audio></media></file>"
                 "<sourcetrack><mediatype>audio</mediatype><trackindex>1</trackindex></sourcetrack></clipitem>")
xml = open(VOZ_XML, encoding="utf-8").read().replace("/_CLAUDE/audio/voz_", "/_CLAUDE/audio_v2/voz_")  # voz refeita (v12)
fim = max(c[1] + c[2] for c in clips)
xml = xml.replace("<name>Voz cortes v01</name>", f"<name>Voz + trilha v{V}</name>")
xml = re.sub(r"(<sequence id=\"seq-1\"><name>[^<]*</name>)<duration>\d+</duration>", rf"\1<duration>{fim}</duration>", xml)
# blocos vizinhos se sobrepõem 0,3 s: alterna A2/A3 para não colidirem na mesma faixa
a2, a3 = "".join(itens[0::2]), "".join(itens[1::2])
xml = xml.replace("</track></audio>", f"</track><track>{a2}</track><track>{a3}</track></audio>")
assert xml.count("<track>") == 4, "XML base mudou de forma"
open(saida_xml, "w", encoding="utf-8").write(xml)
print(saida_xml)
