"""Detecta vídeos outlier por subnicho de games no YouTube BR (yt-dlp, sem API key).

Outlier = vídeo com views muito acima do próprio canal:
  ratio_subs    = views / inscritos do canal
  ratio_mediana = views / mediana de views dos últimos 15 vídeos longos do canal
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
    "Demos Steam": "demos steam grátis",
    "Mundo aberto mobile": "jogos mundo aberto celular",
    "PC fraco": "jogos leves para pc fraco",
    "Economia gamer": "jogos baratos promoção steam",
    "Design/psicologia": "como os jogos manipulam você",
    "Design/psicologia 2": "por que esse jogo é viciante",
    "Game design": "game design análise jogo",
    "História games": "história dos videogames",
    "Indie brasileiro": "jogos indie brasileiros",
    "Roblox dev": "como criar jogo no roblox studio",
    "Devlog PT": "devlog jogo brasileiro",
    "Nostalgia BR": "nostalgia lan house jogos",
    "Navegador/flash": "jogos de navegador antigos",
    "Cozy": "jogos cozy aconchegantes",
    "Lore": "lore explicada jogo",
    "Visual novel": "visual novel em português",
    "Terror indie": "jogo de terror indie gameplay",
    "IA nos games": "inteligência artificial nos jogos",
    "Bastidores indústria": "bastidores da indústria de games",
}
THIS_YEAR = "EgIIBQ%3D%3D"
PY_TIMEOUT = 150


def ytdlp_json(url, end):
    for _ in range(2):  # metadados às vezes voltam vazios; tenta de novo
        try:
            out = subprocess.run(
                ["yt-dlp", "--flat-playlist", "-J", "--playlist-end", str(end), url],
                capture_output=True, text=True, encoding="utf-8", timeout=PY_TIMEOUT).stdout
            data = json.loads(out)
            entries = [e for e in data.get("entries", []) if e]
            if entries and any(e.get("channel_id") or e.get("view_count") for e in entries):
                return data, entries
        except Exception:  # noqa: BLE001
            pass
    return {}, []


def search(item):
    niche, q = item
    url = ("https://www.youtube.com/results?search_query=" + urllib.parse.quote(q)
           + "&sp=" + THIS_YEAR)
    _, entries = ytdlp_json(url, 25)
    return [dict(niche=niche, id=e.get("id"), title=e.get("title"), channel=e.get("channel"),
                 channel_id=e.get("channel_id"), views=e.get("view_count") or 0)
            for e in entries if (e.get("duration") or 0) >= 60 and e.get("channel_id")]


def channel_stats(cid):
    data, entries = ytdlp_json(f"https://www.youtube.com/channel/{cid}/videos", 15)
    views = [e.get("view_count") for e in entries if e.get("view_count")]
    return cid, {"subs": data.get("channel_follower_count"),
                 "median": statistics.median(views) if len(views) >= 3 else None}


with ThreadPoolExecutor(max_workers=8) as pool:
    videos = [v for batch in pool.map(search, QUERIES.items()) for v in batch]
    cids = sorted({v["channel_id"] for v in videos})
    stats = dict(pool.map(channel_stats, cids))

rows = []
for v in videos:
    s = stats.get(v["channel_id"], {})
    v["subs"], v["ch_median"] = s.get("subs"), s.get("median")
    v["r_subs"] = round(v["views"] / v["subs"], 2) if v["subs"] else None
    v["r_med"] = round(v["views"] / v["ch_median"], 1) if v["ch_median"] else None
    rows.append(v)

json.dump(rows, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"{len(rows)} vídeos, {len(cids)} canais")

# Outlier: >=20k views e (views >= 3x inscritos OU >= 5x a mediana do canal)
out = [r for r in rows if r["views"] >= 20_000 and
       ((r["r_subs"] or 0) >= 3 or (r["r_med"] or 0) >= 5)]
seen = set()
for r in sorted(out, key=lambda r: -max(r["r_med"] or 0, (r["r_subs"] or 0) * 2)):
    if r["id"] in seen:
        continue
    seen.add(r["id"])
    print(f"[{r['niche']}] {r['views']:>10,} views | subs {r['subs'] or 0:>9,} | "
          f"x{r['r_subs']} subs | x{r['r_med']} mediana | {r['channel']} | "
          f"{(r['title'] or '')[:75]} | https://youtu.be/{r['id']}")
