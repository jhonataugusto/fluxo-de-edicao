"""Busca vídeos no YouTube via yt-dlp (sem chave de API) e lista o que já existe sobre um tema.

Uso:
    python buscar.py "consulta" [-n 20] [--ano] [--longos] [--json saida.json]

Mostra views, duração, canal e link, ordenado por views. Serve para:
- ver o que já foi dito sobre o tema (em PT e em EN) antes de escrever;
- achar vídeos para dissecar (legenda.py) e lacunas de ângulo.
Proxy, não verdade: a busca do YouTube é personalizada por região/IP e não traz inscritos.
"""
import argparse
import json
import subprocess
import sys
import urllib.parse

sys.stdout.reconfigure(encoding="utf-8")

FILTRO_ANO = "EgIIBQ%3D%3D"  # "Data de envio: este ano"
YTDLP = ["yt-dlp", "--js-runtimes", "node"]  # sem runtime JS o YouTube falha


def buscar(consulta, n, so_ano):
    url = "https://www.youtube.com/results?search_query=" + urllib.parse.quote(consulta)
    if so_ano:
        url += "&sp=" + FILTRO_ANO
    cmd = YTDLP + ["--flat-playlist", "-J", "--playlist-end", str(n), url]
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", timeout=180)
    if proc.returncode != 0 or not proc.stdout.strip():
        sys.exit("yt-dlp falhou: " + (proc.stderr.strip().splitlines() or ["sem saída"])[-1])
    return [e for e in json.loads(proc.stdout).get("entries", []) if e]


def dur(seg):
    seg = int(seg or 0)
    return f"{seg // 60}:{seg % 60:02d}" if seg else "?"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("consulta")
    ap.add_argument("-n", type=int, default=20)
    ap.add_argument("--ano", action="store_true", help="só vídeos enviados este ano")
    ap.add_argument("--longos", action="store_true", help="descarta vídeos com menos de 3 min")
    ap.add_argument("--json", help="grava os resultados brutos neste arquivo")
    a = ap.parse_args()

    itens = buscar(a.consulta, a.n, a.ano)
    if a.longos:
        itens = [e for e in itens if (e.get("duration") or 0) >= 180]
    itens.sort(key=lambda e: -(e.get("view_count") or 0))

    print(f'Busca: "{a.consulta}" ({len(itens)} resultados)\n')
    for e in itens:
        views = e.get("view_count") or 0
        canal = e.get("channel") or e.get("uploader") or "?"
        print(f"{views:>11,}  {dur(e.get('duration')):>6}  {canal[:24]:<24}  {e.get('title', '')[:70]}")
        print(f"{'':>21}https://youtu.be/{e.get('id')}")

    if a.json:
        with open(a.json, "w", encoding="utf-8") as f:
            json.dump(itens, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
