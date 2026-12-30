"""Devolve as consoantes finais (S, T, D) que o corte fino comeu, sem mexer na timeline.

Uso: python -P estender_caudas.py <inspect_sequence.json> <faixa_extra_id> > comandos.jsonl
Lê a sequência (filmcraft-cli inspect sequence). Para cada trecho de voz da A1, estende o fim (até ESTENDE s) por cima do
começo do trecho seguinte, sem passar da próxima fala do mesmo arquivo nem de um trecho removido (decisoes.json).
Para poderem se sobrepor, os trechos de índice ímpar vão para a faixa extra, no mesmo tempo. Saída: comandos do FilmCraft.
"""
import json, os, sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TPS = 254016000000          # ticks por segundo do FilmCraft
TPF = TPS // 60             # 60 fps
ESTENDE = 0.15              # o suficiente para o fim de um S/T/D
FOLGA = 0.03                # distância mínima até a próxima fala
seq = json.load(open(sys.argv[1], encoding="utf-8"))
extra = int(sys.argv[2])
dec = json.load(open(os.path.join(BASE, "decisoes.json"), encoding="utf-8"))

voz = sorted(seq["audio"][0]["items"], key=lambda i: i["startFrame"])
por_arquivo = {}
for it in voz:
    por_arquivo.setdefault(it["name"], []).append(it["sourceIn"] / TPS)

def limite(it):
    n = it["name"].split("_")[1].split(".")[0]           # voz_3.wav -> "3"
    fim = it["sourceOut"] / TPS
    prox = [s for s in por_arquivo[it["name"]] if s > fim - 1e-6]
    prox += [a for a, b in dec.get(n, {}).get("remover", []) if a > fim - 0.01]
    return min([fim + ESTENDE] + [p - FOLGA for p in prox]) - fim

moves, trims = [], []
for k, it in enumerate(voz):
    if k % 2 == 1:
        moves.append({"clip": it["clip"], "track": extra, "time": it["start"]})
    quadros = int(limite(it) * 60)
    if k + 1 < len(voz):  # não pode passar do fim do vizinho seguinte (que fica na outra faixa)
        prox = voz[k + 1]
        quadros = min(quadros, prox["endFrame"] - prox["startFrame"] - 1)
    if quadros >= 2:
        trims.append({"id": "timeline.trim", "params": {"clip": it["clip"], "edge": "out", "mode": "regular", "deltaFrames": quadros}})

print(json.dumps({"id": "timeline.move", "params": {"moves": moves, "insert": False, "linked": False}}))
for t in trims:
    print(json.dumps(t))
sys.stderr.write(f"{len(voz)} trechos; {len(moves)} vão para a faixa extra; {len(trims)} estendidos "
                 f"(média {sum(t['params']['deltaFrames'] for t in trims) / max(1, len(trims)) / 60 * 1000:.0f} ms)\n")
