"""Monitor do canal: lê dados públicos do YouTube e gera um relatório em HTML.

Uso:
    python monitor.py               coleta agora, grava em historico/ e gera relatorio.html
    python monitor.py --sem-coleta  só refaz o relatorio.html com a última coleta

Canais, temas e buscas de "em alta" ficam em canais.json. A coleta leva alguns minutos.
Precisa de yt-dlp (pip) e Node.js. Não usa chave de API.
"""
import html
import json
import statistics
import subprocess
import sys
import time
import urllib.parse
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path

PASTA = Path(__file__).resolve().parent
HISTORICO = PASTA / "historico"
RELATORIO = PASTA / "relatorio.html"
IDIOMAS = PASTA / "idiomas.json"  # idioma dos canais já vistos nas buscas, para não checar de novo

DIA = 86400
# A página do canal só informa a idade em degraus ("há 1 semana", "há 1 mês"). Estes cortes
# ficam no meio dos degraus, para o arredondamento não mudar o resultado.
MADURO = 6.5 * DIA     # a partir de "há 1 semana"
UM_MES = 29 * DIA      # até "há 4 semanas"
DOIS_MESES = 45 * DIA  # até "há 1 mês", que cobre vídeos de até 59 dias

MULTIPLO_MINIMO = 2    # destaque = views a partir de 2x a mediana do próprio canal
MAX_DESTAQUES = 12
MAX_POR_CANAL = 2
MINIMO_VIDEOS = 4      # com menos vídeos que isso, a mediana do canal não diz nada
MINIMO_VIEWS = 20_000  # "em alta" ignora vídeos menores que isso
FORA_DO_ASSUNTO = {"Sports", "Music", "News & Politics"}  # categorias do YouTube que "em alta" ignora
FILTRO_ANO, FILTRO_SEMANA = "EgIIBQ%3D%3D", "EgIIAw%3D%3D"  # "Data de envio" na busca do YouTube


# ---------- coleta ----------

def ytdlp(url, *opcoes):
    comando = [sys.executable, "-m", "yt_dlp", "--js-runtimes", "node", "--no-warnings", "-J", *opcoes, url]
    erro = ""
    for _ in range(2):
        proc = subprocess.run(comando, capture_output=True, text=True, encoding="utf-8", timeout=180)
        if proc.returncode == 0 and proc.stdout.strip():
            return json.loads(proc.stdout)
        erro = (proc.stderr.strip().splitlines() or ["sem resposta"])[-1]
    raise RuntimeError(erro)


def lista(url, quantos, extrator):
    dados = ytdlp(url, "--flat-playlist", "--playlist-end", str(quantos), "--extractor-args", extrator)
    return [e for e in dados.get("entries") or [] if e]


def pagina(canal):
    """Em canais.json, "id" pode ser o código do canal ("UC...") ou o endereço ("@nome")."""
    prefixo = "" if canal["id"].startswith("@") else "channel/"
    return f"https://www.youtube.com/{prefixo}{canal['id']}/videos"


def ler_numeros(canal, quantos=30):
    # Os números vêm da página em inglês: em português o yt-dlp lê "67 mil" como 67.
    return [{"id": e["id"], "titulo": e.get("title") or "", "views": e["view_count"], "publicado": e["timestamp"]}
            for e in lista(pagina(canal), quantos, "youtubetab:approximate_date")
            if e.get("view_count") and e.get("timestamp")]


def ler_canal(canal, quantos=30):
    titulos = {e["id"]: e.get("title") for e in lista(pagina(canal), quantos, "youtube:lang=pt")}
    return [{**v, "titulo": titulos.get(v["id"]) or v["titulo"]} for v in ler_numeros(canal, quantos)]


def abrir_video(video_id):
    return ytdlp(f"https://www.youtube.com/watch?v={video_id}", "--skip-download",
                 "--ignore-no-formats-error", "--extractor-args", "youtube:lang=pt")


def ler_video(video_id):
    d = abrir_video(video_id)
    return {"id": video_id, "titulo": d.get("title") or "", "views": d.get("view_count") or 0,
            "likes": d.get("like_count") or 0, "comentarios": d.get("comment_count") or 0,
            "publicado": d["timestamp"]}


def buscar(busca, filtro, extrator="youtube:lang=pt"):
    url = f"https://www.youtube.com/results?search_query={urllib.parse.quote(busca)}&sp={filtro}"
    return [{"id": e["id"], "titulo": e.get("title") or "", "canal": e.get("channel") or "?",
             "canal_id": e["channel_id"], "views": e["view_count"]}
            for e in lista(url, 30, extrator)
            if (e.get("duration") or 0) >= 180 and e.get("view_count") is not None and e.get("channel_id")]


def resumir_tema(busca, videos, em_portugues, meu_id):
    # Só canais em português: a busca mistura estrangeiros com título traduzido.
    # Cada canal conta uma vez, para um gigante com dez vídeos não puxar o número.
    por_canal = {}
    for v in videos:
        if v["canal_id"] in em_portugues and v["canal_id"] != meu_id:
            por_canal.setdefault(v["canal_id"], []).append(v["views"])
    medianas = [statistics.median(views) for views in por_canal.values()]
    return {"busca": busca, "mediana": statistics.median(medianas) if medianas else 0,
            "videos": sum(map(len, por_canal.values())), "canais": len(por_canal)}


def mediana_do_canal(videos, agora):
    maduros = [v["views"] for v in videos if agora - v["publicado"] >= MADURO][:15]
    return statistics.median(maduros) if len(maduros) >= MINIMO_VIDEOS else None


def achar_destaques(concorrentes, agora):
    achados = []
    for canal in concorrentes:
        base = mediana_do_canal(canal["videos"], agora)
        achados += [{**v, "canal": canal["nome"], "multiplo": v["views"] / base} for v in canal["videos"]
                    if base and agora - v["publicado"] <= DOIS_MESES and v["views"] >= MULTIPLO_MINIMO * base]
    return limitar(sorted(achados, key=lambda v: -v["multiplo"]))


def ler_em_alta(idioma, buscas, meu_id, agora, tentar, pool):
    """Vídeos da última semana acima da mediana do próprio canal, do ritmo mais rápido ao mais lento."""
    # Cada idioma é buscado na própria língua: senão o YouTube traduz os títulos.
    filtro, extrator = FILTRO_SEMANA, "youtube:lang=pt"
    if idioma == "en":
        filtro, extrator = FILTRO_SEMANA + "&gl=US&hl=en", "youtubetab:approximate_date"
    vistos = {}
    for videos in pool.map(lambda b: tentar(b, buscar, b, filtro, extrator), buscas):
        vistos |= {v["id"]: v for v in videos or [] if v["views"] >= MINIMO_VIEWS and v["canal_id"] != meu_id}

    canais = sorted({v["canal_id"] for v in vistos.values()})
    numeros = pool.map(lambda c: tentar("mediana de alguns canais em alta", ler_numeros, {"id": c}), canais)
    medianas = {c: mediana_do_canal(n, agora) for c, n in zip(canais, numeros) if n}
    acima = [{**v, "multiplo": v["views"] / medianas[v["canal_id"]]} for v in vistos.values()
             if medianas.get(v["canal_id"]) and v["views"] >= MULTIPLO_MINIMO * medianas[v["canal_id"]]]
    acima = sorted(acima, key=lambda v: -v["views"])[:60]

    em_alta = []
    abertos = pool.map(lambda v: tentar("alguns vídeos em alta", abrir_video, v["id"]), acima)
    for v, d in zip(acima, abertos):
        if not d or not (d.get("language") or "").startswith(idioma) or d.get("live_status") == "was_live":
            continue
        if FORA_DO_ASSUNTO.intersection(d.get("categories") or []):
            continue
        dias = (agora - (d.get("timestamp") or 0)) / DIA
        if dias <= 8:  # o filtro "esta semana" do YouTube deixa passar alguns vídeos antigos
            em_alta.append({**v, "views": d["view_count"], "publicado": d["timestamp"],
                            "por_dia": d["view_count"] / max(dias, 0.5)})
    return limitar(sorted(em_alta, key=lambda v: -v["por_dia"]))


def limitar(videos):
    """Corta a lista, sem deixar um canal só tomar conta dela."""
    escolhidos, por_canal = [], Counter()
    for v in videos:
        por_canal[v["canal"]] += 1
        if por_canal[v["canal"]] <= MAX_POR_CANAL:
            escolhidos.append(v)
    return escolhidos[:MAX_DESTAQUES]


def coletar(config):
    agora, falhas = time.time(), []

    def tentar(nome, funcao, *args):
        try:
            return funcao(*args)
        except (RuntimeError, subprocess.TimeoutExpired, ValueError, KeyError) as erro:
            falhas.append(nome)
            print(f"  falhou: {nome} ({erro})", file=sys.stderr)

    meu = config["meu_canal"]
    with ThreadPoolExecutor(max_workers=6) as pool:
        print("Lendo canais...")
        canais = [meu, *config["concorrentes"]]
        lidos = list(pool.map(lambda c: tentar(c["nome"], ler_canal, c), canais))
        concorrentes = [{**c, "videos": v} for c, v in zip(canais[1:], lidos[1:]) if v]
        if not concorrentes:
            sys.exit("Não consegui ler nenhum canal. Tente atualizar o yt-dlp: python -m pip install -U yt-dlp")

        print("Lendo vídeos...")
        destaques = achar_destaques(concorrentes, agora)
        meus = pool.map(lambda v: tentar(v["titulo"], ler_video, v["id"]), (lidos[0] or [])[:10])
        exatos = pool.map(lambda v: tentar(v["titulo"], ler_video, v["id"]), destaques)
        meus = [v for v in meus if v]
        destaques = [{**v, **(exato or {})} for v, exato in zip(destaques, exatos)]

        em_alta = {}
        for titulo, filtro in config.get("em_alta", {}).items():
            print(f"Lendo: {titulo.lower()}...")
            em_alta[titulo] = ler_em_alta(filtro["idioma"], filtro["buscas"], meu["id"], agora, tentar, pool)

        print("Lendo temas (na primeira vez demora mais: checa o idioma de cada canal)...")
        buscas = pool.map(lambda t: (t, tentar(t, buscar, t, FILTRO_ANO)), config["temas"])
        buscas = [(t, videos) for t, videos in buscas if videos is not None]
        idiomas = json.loads(IDIOMAS.read_text(encoding="utf-8")) if IDIOMAS.exists() else {}
        novos = {v["canal_id"]: v["id"] for _, videos in buscas for v in videos if v["canal_id"] not in idiomas}
        abertos = pool.map(lambda video_id: tentar("idioma de alguns canais", abrir_video, video_id), novos.values())
        idiomas |= {canal_id: d.get("language") or "?" for canal_id, d in zip(novos, abertos) if d}
        IDIOMAS.write_text(json.dumps(idiomas, indent=1), encoding="utf-8")

    em_portugues = {canal_id for canal_id, idioma in idiomas.items() if idioma.startswith("pt")}
    return {"coletado_em": agora, "meu_canal": meu, "meus_videos": meus,
            "concorrentes": concorrentes, "destaques": destaques, "em_alta": em_alta,
            "temas": [resumir_tema(t, videos, em_portugues, meu["id"]) for t, videos in buscas],
            "falhas": list(dict.fromkeys(falhas))}


# ---------- relatório ----------

def curto(n):
    """200265 -> '200 mil'; 1258568 -> '1,3 mi'."""
    if n < 1000:
        return f"{n:.0f}"
    valor, sufixo = (n / 1e6, "mi") if n >= 999_500 else (n / 1e3, "mil")
    return f"{valor:.{0 if valor >= 100 else 1}f}".replace(".", ",").removesuffix(",0") + " " + sufixo


def inteiro(n):
    return f"{n:,.0f}".replace(",", ".")


def decimal(n, sufixo):
    return f"{n:.1f}{sufixo}".replace(".", ",")


def contar(n, singular, plural):
    return f"{n or 'nenhum'} {singular if n < 2 else plural}"


def dia(ts):
    return datetime.fromtimestamp(ts).strftime("%d/%m")


def linha(titulo, link, meta, valor, fracao, dica, classe=""):
    e = html.escape
    return (f'<li class="{classe}" data-dica="{e(dica)}">'
            f'<div class="rotulo"><a href="{e(link)}" target="_blank" rel="noopener">{e(titulo)}</a>'
            f'<small>{e(meta)}</small></div>'
            f'<div class="barra"><i style="width:{max(fracao, 0.005):.1%}"></i></div><b>{e(valor)}</b></li>')


def secao(titulo, nota, linhas, vazio):
    corpo = f"<ul>{''.join(linhas)}</ul>" if linhas else f"<p>{html.escape(vazio)}</p>"
    return f"<section><h2>{html.escape(titulo)}</h2><p>{html.escape(nota)}</p>{corpo}</section>"


def secao_meu_canal(coleta, anterior):
    videos, agora = coleta["meus_videos"], coleta["coletado_em"]
    antes = {v["id"]: v["views"] for v in anterior["meus_videos"]} if anterior else {}
    maior = max((v["views"] for v in videos), default=1)
    linhas = []
    for v in videos:
        dias = (agora - v["publicado"]) / DIA
        partes = [f"{contar(round(dias), 'dia', 'dias')} no ar" if dias >= 0.5 else "publicado hoje",
                  f"{curto(v['views'] / max(dias, 1))} views por dia",
                  f"{decimal(v['likes'] / max(v['views'], 1) * 100, '%')} de likes"]
        if v["id"] in antes:
            partes.append(f"+{curto(v['views'] - antes[v['id']])} desde {dia(anterior['coletado_em'])}")
        dica = (f"{inteiro(v['views'])} views, {inteiro(v['likes'])} likes, {inteiro(v['comentarios'])} comentários. "
                f"Publicado em {dia(v['publicado'])}.")
        linhas.append(linha(v["titulo"], f"https://youtu.be/{v['id']}", " · ".join(partes), curto(v["views"]),
                            v["views"] / maior, dica))
    return secao("Seu canal", "Views de cada vídeo, do mais novo para o mais antigo. Vídeo novo ainda está acumulando.",
                 linhas, "Nenhum vídeo lido.")


def secao_em_alta(titulo, videos):
    maior = max((v["por_dia"] for v in videos), default=1)
    linhas = []
    for v in videos:
        meta = f"{v['canal']} · {dia(v['publicado'])} · {curto(v['views'])} views · {decimal(v['multiplo'], 'x')} a mediana do canal"
        linhas.append(linha(v["titulo"], f"https://youtu.be/{v['id']}", meta, f"{curto(v['por_dia'])}/dia",
                            v["por_dia"] / maior, f"{inteiro(v['views'])} views desde {dia(v['publicado'])}."))
    return secao(titulo, f"Vídeos longos da última semana, com pelo menos {MULTIPLO_MINIMO}x a mediana do próprio canal. "
                         "A barra mostra o ritmo de views por dia.", linhas, "Nenhum vídeo passou do corte nesta leitura.")


def secao_destaques(coleta, anterior):
    vistos = {v["id"] for v in anterior["destaques"]} if anterior else None
    maior = max((v["multiplo"] for v in coleta["destaques"]), default=1)
    linhas = []
    for v in coleta["destaques"]:
        meta = f"{v['canal']} · {dia(v['publicado'])} · {curto(v['views'])} views"
        if vistos is not None and v["id"] not in vistos:
            meta += " · novo na lista"
        dica = f"{inteiro(v['views'])} views, {decimal(v['multiplo'], 'x')} a mediana do canal {v['canal']}."
        linhas.append(linha(v["titulo"], f"https://youtu.be/{v['id']}", meta, decimal(v["multiplo"], "x"),
                            v["multiplo"] / maior, dica))
    return secao("Concorrentes que estouraram",
                 f"Vídeos dos últimos 2 meses com pelo menos {MULTIPLO_MINIMO}x a mediana do próprio canal, "
                 f"até {MAX_POR_CANAL} por canal.",
                 linhas, "Nenhum vídeo passou do corte nesta leitura.")


def secao_canais(coleta):
    agora = coleta["coletado_em"]
    canais = [{**coleta["meu_canal"], "videos": coleta["meus_videos"], "meu": True}, *coleta["concorrentes"]]
    medianas = [(c, mediana_do_canal(c["videos"], agora)) for c in canais]
    medidos = sorted(((c, m) for c, m in medianas if m), key=lambda par: -par[1])
    maior = max((m for _, m in medidos), default=1)
    linhas = []
    for c, mediana in medidos:
        envios = sum(agora - v["publicado"] <= UM_MES for v in c["videos"])
        meta = f"{contar(envios, 'vídeo', 'vídeos') if envios < 30 else '30 vídeos ou mais'} no último mês"
        linhas.append(linha(c["nome"], pagina(c), meta, curto(mediana), mediana / maior,
                            f"Mediana de {inteiro(mediana)} views por vídeo.", "" if c.get("meu") else "contexto"))
    nota = "Mediana de views dos últimos 15 vídeos com mais de uma semana. O seu canal está em destaque."
    sem_mediana = [c["nome"] for c, m in medianas if not m]
    if sem_mediana:
        nota += f" Com poucos vídeos para medir: {', '.join(sem_mediana)}."
    return secao("Quanto rende um vídeo típico", nota, linhas, "Nenhum canal com vídeos suficientes.")


def secao_temas(coleta):
    temas = sorted(coleta["temas"], key=lambda t: -t["mediana"])
    maior = max((t["mediana"] for t in temas), default=1) or 1
    linhas = [linha(t["busca"], "https://www.youtube.com/results?search_query=" + urllib.parse.quote(t["busca"]),
                    f"{contar(t['videos'], 'vídeo', 'vídeos')} de {contar(t['canais'], 'canal', 'canais')}",
                    curto(t["mediana"]), t["mediana"] / maior,
                    f"Mediana de {inteiro(t['mediana'])} views.") for t in temas]
    return secao("Procura por tema",
                 "Mediana de views entre os canais em português que a busca do YouTube mostra com o filtro "
                 "“este ano”. Só vídeos longos. Cada canal conta uma vez, e o seu fica de fora.",
                 linhas, "Nenhum tema lido.")


ESTILO = """
:root { --tinta: var(--foreground, light-dark(#0b0b0b, #f0efec)); --marca: var(--chart-1, light-dark(#2a78d6, #3987e5));
  --apagado: color-mix(in srgb, var(--tinta) 65%, transparent); --neutro: color-mix(in srgb, var(--tinta) 32%, transparent);
  --fio: color-mix(in srgb, var(--tinta) 12%, transparent); }
:root.solto { color-scheme: light dark; }
:root.solto body { max-width: 860px; margin: 0 auto; padding: 32px 16px 64px; }
body { margin: 0; color: var(--tinta); font: 14px/1.45 var(--font-sans, system-ui, "Segoe UI", sans-serif); }
p { margin: 0; color: var(--apagado); }
section { margin-top: 32px; }
h2 { margin: 0 0 2px; font-size: 16px; font-weight: 600; }
ul { list-style: none; margin: 12px 0 0; padding: 0; }
li { display: grid; grid-template-columns: minmax(0, 1fr) 30% 84px; gap: 4px 16px; align-items: center;
  padding: 9px 0; border-top: 1px solid var(--fio); }
li:hover .barra i, li:focus-within .barra i { filter: brightness(1.15); }
a { color: inherit; text-decoration: none; overflow-wrap: anywhere; }
a:hover, a:focus-visible { text-decoration: underline; }
small { display: block; font-size: 12px; color: var(--apagado); overflow-wrap: anywhere; }
.barra i { display: block; height: 12px; border-radius: 0 4px 4px 0; background: var(--marca); }
.contexto .barra i { background: var(--neutro); }
b { font-weight: 600; font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap; }
.dica { position: fixed; z-index: 1; max-width: 280px; padding: 6px 10px; border-radius: 6px; font-size: 12px;
  background: var(--popover, light-dark(#fff, #2c2c2a)); color: var(--popover-foreground, var(--tinta));
  box-shadow: 0 0 0 1px var(--fio), 0 4px 12px rgb(0 0 0 / .18); pointer-events: none; }
@media (max-width: 560px) {
  li { grid-template-columns: minmax(0, 1fr) 84px; }
  .rotulo { grid-column: 1 / -1; }
}
"""

ROTEIRO = """
const dica = Object.assign(document.createElement('div'), { className: 'dica', hidden: true });
document.body.append(dica);
function mostrar(li, x, y) {
  dica.textContent = li.dataset.dica;
  dica.hidden = false;
  const caixa = dica.getBoundingClientRect();
  dica.style.left = Math.max(4, Math.min(x + 12, innerWidth - caixa.width - 4)) + 'px';
  dica.style.top = (y - caixa.height - 12 < 4 ? y + 20 : y - caixa.height - 12) + 'px';
}
for (const li of document.querySelectorAll('li[data-dica]')) {
  li.addEventListener('pointermove', e => mostrar(li, e.clientX, e.clientY));
  li.addEventListener('pointerleave', () => { dica.hidden = true; });
  li.addEventListener('focusin', () => { const c = li.getBoundingClientRect(); mostrar(li, c.left, c.top); });
  li.addEventListener('focusout', () => { dica.hidden = true; });
}
"""


def gerar_html(coleta, anterior):
    quando = datetime.fromtimestamp(coleta["coletado_em"])
    aviso = f" Não consegui ler: {', '.join(coleta['falhas'])}." if coleta["falhas"] else ""
    abertura = (f"Leitura de {quando:%d/%m/%Y às %H:%M}, com dados públicos do YouTube. "
                f"CTR e retenção só aparecem no Studio.{aviso}")
    return f"""<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Monitor do canal {html.escape(coleta['meu_canal']['nome'])}</title>
<script>if (top === self) document.documentElement.classList.add('solto')</script>
<style>{ESTILO}</style>
<p>{html.escape(abertura)}</p>
{secao_meu_canal(coleta, anterior)}
{''.join(secao_em_alta(titulo, videos) for titulo, videos in coleta.get('em_alta', {}).items())}
{secao_destaques(coleta, anterior)}
{secao_canais(coleta)}
{secao_temas(coleta)}
<script>{ROTEIRO}</script>
</html>
"""


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    if "--sem-coleta" not in sys.argv[1:]:
        coleta = coletar(json.loads((PASTA / "canais.json").read_text(encoding="utf-8")))
        HISTORICO.mkdir(exist_ok=True)
        nome = datetime.fromtimestamp(coleta["coletado_em"]).strftime("%Y-%m-%d.json")
        (HISTORICO / nome).write_text(json.dumps(coleta, ensure_ascii=False, indent=1), encoding="utf-8")

    arquivos = sorted(HISTORICO.glob("*.json"))
    if not arquivos:
        sys.exit("Ainda não há coleta. Rode: python monitor.py")
    coletas = [json.loads(a.read_text(encoding="utf-8")) for a in arquivos[-2:]]
    RELATORIO.write_text(gerar_html(coletas[-1], coletas[0] if len(coletas) == 2 else None), encoding="utf-8")
    print(f"Pronto: {RELATORIO}")


if __name__ == "__main__":
    main()
