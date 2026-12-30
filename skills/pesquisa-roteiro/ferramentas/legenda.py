"""Baixa a legenda de um vídeo do YouTube e devolve texto limpo com marcas de tempo.

Uso:
    python legenda.py URL [--langs pt,en] [--bloco 20] [--out pasta]

- Prefere legenda manual; cai para a automática no idioma original se não houver.
- Remove a repetição "rolante" das legendas automáticas.
- Agrupa em blocos de N segundos: "[02:40] texto..." (bom para mapear a estrutura).
- Grava <out>/<id>.txt com cabeçalho (título, canal, duração, views, data, palavras/min).

A legenda é material de ESTUDO (estrutura, ritmo, o que já foi dito). Nunca copie o texto
para um roteiro.
"""
import argparse
import glob
import json
import os
import re
import subprocess
import sys
import tempfile

sys.stdout.reconfigure(encoding="utf-8")

YTDLP = ["yt-dlp", "--js-runtimes", "node"]  # sem runtime JS o YouTube não entrega legendas


def info(url):
    p = subprocess.run(YTDLP + ["-J", "--skip-download", url],
                       capture_output=True, text=True, encoding="utf-8", timeout=180)
    if p.returncode != 0:
        sys.exit("yt-dlp falhou: " + (p.stderr.strip().splitlines() or ["?"])[-1])
    return json.loads(p.stdout)


def escolher(meta, langs):
    """Retorna (código, automática?) da melhor legenda: manual > automática no idioma original."""
    manuais = meta.get("subtitles") or {}
    autos = meta.get("automatic_captions") or {}
    for lang in langs:
        for k in manuais:
            if k == lang or k.startswith(lang + "-"):
                return k, False
    # Vídeos com dublagem automática têm um "<lang>-orig" para cada dublagem; o que vale é o
    # idioma real do vídeo (meta["language"]). Se ele estiver entre os pedidos, use-o.
    original = (meta.get("language") or "").split("-")[0]
    if original in langs:
        for k in (f"{original}-orig", original):
            if k in autos:
                return k, True
    for lang in langs:  # último recurso: tradução automática

        if lang in autos:
            return lang, True
    return None, None


def baixar_vtt(url, lang, auto, pasta):
    cmd = YTDLP + ["--write-auto-subs" if auto else "--write-subs", "--skip-download",
                   "--sub-format", "vtt", "--sub-langs", lang,
                   "-o", os.path.join(pasta, "leg.%(ext)s"), url]
    subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", timeout=180)
    achados = glob.glob(os.path.join(pasta, "leg*.vtt"))
    return achados[0] if achados else None


TEMPO = re.compile(r"(\d+):(\d\d):(\d\d)\.\d+\s+-->")


def ler_vtt(caminho):
    """Lista de (segundos, texto) sem tags e sem a repetição rolante da legenda automática."""
    saida, t, ultima = [], 0, ""
    with open(caminho, encoding="utf-8") as f:
        for linha in f:
            linha = linha.strip()
            m = TEMPO.match(linha)
            if m:
                h, mi, s = map(int, m.groups())
                t = h * 3600 + mi * 60 + s
                continue
            if not linha or "-->" in linha or linha.startswith(("WEBVTT", "Kind:", "Language:", "NOTE")):
                continue
            limpa = re.sub(r"<[^>]+>", "", linha).replace("&nbsp;", " ").strip()
            if not limpa or limpa == ultima:
                continue
            novo = limpa[len(ultima):].strip() if ultima and limpa.startswith(ultima) else limpa
            if novo:
                saida.append((t, novo))
            ultima = limpa
    return saida


def agrupar(linhas, bloco):
    grupos, atual, inicio = [], [], 0
    for t, txt in linhas:
        if atual and t - inicio >= bloco:
            grupos.append((inicio, " ".join(atual)))
            atual = []
        if not atual:
            inicio = t
        atual.append(txt)
    if atual:
        grupos.append((inicio, " ".join(atual)))
    return grupos


def mmss(s):
    return f"{s // 60:02d}:{s % 60:02d}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("url")
    ap.add_argument("--langs", default="pt,en")
    ap.add_argument("--bloco", type=int, default=20, help="segundos por bloco")
    ap.add_argument("--out", default=".")
    a = ap.parse_args()

    meta = info(a.url)
    lang, auto = escolher(meta, a.langs.split(","))
    if not lang:
        disp = list(meta.get("subtitles") or {}) + list(meta.get("automatic_captions") or {})[:10]
        sys.exit("Sem legenda nos idiomas pedidos. Disponíveis: " + ", ".join(disp))

    with tempfile.TemporaryDirectory() as tmp:
        vtt = baixar_vtt(a.url, lang, auto, tmp)
        if not vtt:
            sys.exit(f"Não consegui baixar a legenda ({lang}).")
        linhas = ler_vtt(vtt)

    grupos = agrupar(linhas, a.bloco)
    palavras = sum(len(txt.split()) for _, txt in linhas)
    duracao = int(meta.get("duration") or 0)
    ppm = round(palavras / (duracao / 60)) if duracao else 0

    cab = [
        f"# {meta.get('title')}",
        f"Canal: {meta.get('channel')} | Duração: {mmss(duracao)} | Views: {meta.get('view_count') or 0:,} | "
        f"Data: {meta.get('upload_date')} | Legenda: {lang} ({'automática' if auto else 'manual'})",
        f"Palavras: {palavras} | Ritmo médio: ~{ppm} palavras/min",
        f"Link: https://youtu.be/{meta.get('id')}",
        "",
    ]
    os.makedirs(a.out, exist_ok=True)
    destino = os.path.join(a.out, f"{meta.get('id')}.txt")
    with open(destino, "w", encoding="utf-8") as f:
        f.write("\n".join(cab + [f"[{mmss(t)}] {txt}" for t, txt in grupos]) + "\n")
    print("\n".join(cab))
    print(f"Gravado: {destino} ({len(grupos)} blocos)")


if __name__ == "__main__":
    main()
