"""Mede demanda x oferta de subnichos de games no YouTube BR via yt-dlp (busca, sem API key).

Para cada consulta: pega os 25 primeiros resultados filtrados por "enviados este ano"
e calcula mediana/p75 de views, nº de canais distintos e concentração do top canal.
Proxy, não verdade absoluta: a busca é personalizada por região/IP e não traz inscritos.
"""
import json
import statistics
import subprocess
import sys
import urllib.parse
from concurrent.futures import ThreadPoolExecutor

sys.stdout.reconfigure(encoding="utf-8")

QUERIES = {
    "Curadoria indie": "jogos indie desconhecidos",
    "Demos Steam grátis": "demos steam grátis",
    "Mundo aberto mobile": "jogos mundo aberto celular",
    "PC fraco": "jogos leves para pc fraco",
    "Economia gamer/promo": "jogos baratos promoção steam",
    "Design manipulativo": "como os jogos manipulam você",
    "Game design explicado": "game design explicado",
    "História de estúdios": "história do estúdio de games",
    "Indie brasileiro": "jogos indie brasileiros",
    "Criar jogo no Roblox": "como criar jogo no roblox studio",
    "Devlog PT-BR": "devlog jogo indie",
    "Nostalgia locadora/lan": "locadora de games nostalgia",
    "Jogos de navegador antigos": "jogos de navegador antigos flash",
    "Cozy games": "jogos cozy aconchegantes",
    "Lore explicada": "lore explicada jogo",
    "Visual novel PT": "visual novel em português",
    "Terror indie": "jogo de terror indie gameplay",
    "IA nos games": "inteligência artificial nos jogos",
}

THIS_YEAR = "EgIIBQ%3D%3D"  # filtro "Data de envio: este ano"
N = 25


def scan(label_query):
    label, query = label_query
    url = ("https://www.youtube.com/results?search_query="
           + urllib.parse.quote(query) + "&sp=" + THIS_YEAR)
    cmd = ["yt-dlp", "--flat-playlist", "-J", "--playlist-end", str(N),
           "--extractor-args", "youtube:lang=pt", url]
    try:
        out = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8",
                             timeout=120).stdout
        entries = [e for e in json.loads(out).get("entries", []) if e]
    except Exception as exc:  # noqa: BLE001
        return label, query, {"error": str(exc)[:120]}
    views = [e.get("view_count") or 0 for e in entries
             if (e.get("duration") or 0) >= 60]  # só long-form (>=1 min)
    shorts = sum(1 for e in entries if 0 < (e.get("duration") or 0) < 60)
    chans = [e.get("channel") or e.get("uploader") or "?" for e in entries]
    top_chan = max(set(chans), key=chans.count) if chans else "-"
    top3 = sorted(entries, key=lambda e: -(e.get("view_count") or 0))[:3]
    return label, query, {
        "n": len(entries),
        "longs": len(views),
        "shorts": shorts,
        "median": int(statistics.median(views)) if views else 0,
        "p75": int(statistics.quantiles(views, n=4)[2]) if len(views) >= 4 else 0,
        "max": max(views) if views else 0,
        "channels": len(set(chans)),
        "top_chan": f"{top_chan} ({chans.count(top_chan)})",
        "top3": [(e.get("title", "")[:70], e.get("channel"), e.get("view_count"),
                  e.get("url")) for e in top3],
    }


with ThreadPoolExecutor(max_workers=6) as pool:
    results = list(pool.map(scan, QUERIES.items()))

json.dump(results, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"{'Subnicho':28} {'longs':>5} {'shorts':>6} {'mediana':>9} {'p75':>9} {'canais':>6}  top canal")
for label, q, r in sorted(results, key=lambda x: -x[2].get("median", 0)):
    if "error" in r:
        print(f"{label:28} ERRO {r['error']}")
        continue
    print(f"{label:28} {r['longs']:>5} {r['shorts']:>6} {r['median']:>9,} {r['p75']:>9,} "
          f"{r['channels']:>6}  {r['top_chan']}")
