"""Etapa D: mapa de planos do devlog 5, ancorado nas palavras da narração.

PLANOS é uma lista de (âncora, atraso, [trechos]). A âncora é um pedaço do texto que ele fala (achado em ordem na transcrição
final) ou "@NOME" para uma pausa do mapa da voz; o bloco vale até a próxima âncora. Os trechos dividem o bloco: cada um tem peso
(a parte do tempo) ou duração fixa.
  V(take, segundo, peso=1, dur=None, marcas="")  gameplay.  marcas: f = som forte, F = grito em destaque, L = sem voz por cima (som cheio), m = mudo, p = mais perto, c = clareia, n = sem deriva
  I(cena, peso=1, dur=None)                      ilustração do motor 2.5D (ilustra/cenas.py)
  X(peso=1, dur=None)                            preto
python -P plano.py -> mostra a lista com tempos e confere se cada trecho cabe no take
"""
import json
import os
import re
import subprocess
import sys

sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V5 = os.path.dirname(BASE)
TAKES = r"C:\Users\jhonata\Videos"
FILMES = r"D:\umbriver-filmes"
FPS = 60


def V(take, seg, peso=1.0, dur=None, marcas=""):
    return dict(tipo="V", take=take, seg=float(seg), peso=peso, dur=dur, marcas=marcas)


def I(cena, peso=1.0, dur=None):
    return dict(tipo="I", cena=cena, peso=peso, dur=dur)


def X(peso=1.0, dur=None):
    return dict(tipo="X", peso=peso, dur=dur)


PLANOS = [
    # ---------- gancho
    ("Se imagina na seguinte", 0, [V("rio_vazio", 0.3, marcas="nf")]),
    ("e vê isso na", 0.12, [V("23 14-36-06", 9.6, marcas="fn")]),
    ("Detalhe, você tá", 0, [V("canoa_baixo", 0.4, marcas="ncf")]),
    ("Tem alguém pedindo ajuda", -0.1, [V("23 14-36-06", 13.35, marcas="fn")]),
    ("@PUXAO", -0.05, [V("23 14-36-06", -1, marcas="Ln")]),          # seg -1: segue de onde o plano anterior parou
    ("Eu acho que esse monstro", -0.15, [V("23 14-36-06", 27.75, marcas="fn")]),
    ("e ela é a", 0, [I("cartela")]),
    ("E assim, eu não fiz", 0.25, [V("23 02-23-40", 10.6, marcas="f"), V("23 02-27-04", 15.6, marcas="f"), V("23 02-14-11", 5.2, marcas="f"),
                                  V("23 01-17-59", 31.6, marcas="f")]),
    ("e outra série de desenvolvimentos", 0, [V("23 02-06-50", 61.4, marcas="fc"), V("23 02-05-13", 4.4, marcas="f"), V("23 01-52-56", 8.6, marcas="f"),
                                              V("23 01-50-53", 19.5, marcas="f"), V("23 01-12-53", 9.0)]),
    ("e finalmente fechar o ciclo", 0, [V("23 02-29-18", 2.0)]),
    ("@INICIO", 0.1, [X()]),
    # ---------- a Iara e o jogo
    ("Mas primeiro", 0, [V("23 14-36-06", 0.4, marcas="n")]),
    ("É um monstro de terror", 0, [V("23 01-42-58", 1.0), V("23 02-14-52", 36.4, marcas="fc")]),
    ("misturando ali elementos", 0, [V("23 01-11-41", 20.0)]),
    ("O desenvolvimento tá todo", 0, [V("21 12-00-41", 9.2, marcas="mt")]),
    ("e eu tô apenas sendo diretor", 0, [I("diretor")]),
    # ---------- como ela foi feita
    ("Iara é um modelo 3D que eu gerei", -0.35, [I("linha")]),
    ("esses modelos eles acabam vindo", -0.4, [I("triangulos")]),
    ("na hora de botar isso no jogo", -0.35, [V("23 02-14-52", 55.0, marcas="fc"), V("gancho", 7.2, marcas="f")]),
    ("Inclusive a ideia de", 0, [I("comentario")]),
    ("eu decidi começar ali com", -0.2, [V("23 01-45-24", 1.0), V("23 02-14-52", 45.6, marcas="c")]),
    ("que é o modelo que consegue enxergar", -0.1, [I("ossos")]),
    # ---------- no jogo
    ("@NO JOGO", 0, [V("23 02-14-52", 0.2, marcas="fc")]),
    ("na parte da", -0.1, [V("23 02-06-50", 44.0, marcas="fc"), V("23 02-06-50", 61.0, marcas="fc")]),
    ("E antes ela era um", -0.1, [V("antes", 0.15, dur=4.9)]),
    ("dos monstros que estavam de template", -0.4, [I("template")]),
    ("quando eu coloquei ela no jogo", -0.4, [V("23 14-36-06", 1.6, marcas="fn")]),
    ("alguém gritando por socorro", -0.5, [V("23 14-36-06", 10.4, marcas="Fn")]),
    ("se você chegar muito perto", -0.4, [V("gancho", 7.6, marcas="fn")]),
    ("Inclusive além dela te", 0, [V("23 02-06-50", 62.6, marcas="fc"), V("23 02-08-30", 0.6, marcas="f")]),
    ("Teve alguns que até", 0, [V("ipupiara_tora", 18.7, marcas="f")]),
    ("E além de nadar", 0, [V("23 01-42-58", 6.2, marcas="f"), V("23 01-42-58", 28.6, marcas="f")]),
    ("Isso se ela", 0, [V("rio_vazio", 3.4)]),
    ("Mas no geral ela já", 0, [V("23 14-36-06", 26.2, marcas="f"), V("23 02-14-52", 35.2, marcas="fc")]),
    # ---------- morrer, a história e o lobby
    ("@MORTE", 0, [X()]),
    ("Depois de ter feito", 0, [V("23 02-11-20", 27.5, marcas="f")]),
    ("E o jogo simplesmente", 0, [V("23 02-11-20", 43.98, marcas="f")]),        # "Você morreu" aparece quando ele fala
    ("Mas eu queria uma coisa", 0, [V("23 01-05-00", 0.95)]),
    ("a partir disso", -0.2, [V("23 01-05-00", -1)]),
    ("Eu fiz uma bíblia", 0, [I("biblia")]),
    ("Isso praticamente durou", 0, [V("21 13-38-19", 262.0, marcas="mt")]),
    ("pra ser sincero", -0.2, [V("23 01-06-24", 3.6), V("23 01-06-24", 27.0)]),
    ("qualquer NPC do lobby", 0, [V("23 01-06-24", 33.5), I("cheiro", dur=4.2)]),
    ("E quando eu me dei conta", 0, [V("23 01-05-00", 11.4)]),
    ("o jeito que eles olhavam", 0, [V("23 01-06-24", 41.0, marcas="p")]),
    ("Adicionei um monte de modelo", 0, [V("20 15-57-01", 1.6, marcas="m"), V("20 15-57-01", 8.6, marcas="m"), V("20 18-36-15", 3.6, marcas="m")]),
    ("Coloquei até", 0, [V("22 23-06-22", 68.0, marcas="f")]),
    ("E eu arrumei umas partículas", 0, [V("22 23-06-22", 78.0)]),
    ("o fogo ele era um", -0.2, [V("21 10-30-34", 2.0, marcas="mp")]),
    ("Então realmente virou uma", 0, [V("23 02-43-03", 23.0)]),
    ("E as placas que existiam", 0, [V("21 13-38-19", 384.6, marcas="m"), V("21 15-22-33", 149.0)]),
    ("Elas fazem parte da transição", 0, [V("23 01-12-53", 0.4)]),
    ("essas mãos elas vêm do rio", -0.3, [I("maos_em_volta")]),
    ("Eu tava com essa ideia", 0, [V("21 18-34-56", 0.9, dur=3.7, marcas="mt"), V("21 18-34-56", 8.05, dur=3.3, marcas="mt"), I("mao_braco")]),
    ("Pro braço não ficar", 0, [V("22 23-04-41", 15.0), V("22 23-04-41", 1.0)]),
    ("O que acontece quando você morre", 0, [I("maos")]),
    ("e você volta pro lobby", -0.1, [V("23 01-05-00", 0.5)]),
    ("E aí pra acontecer uma partida", 0, [V("23 01-12-53", 0.6), V("23 01-12-53", 9.0)]),
    ("Uma partida com chuva", 0, [V("21 21-08-20", 116.0, marcas="m"), V("23 01-17-59", 226.0, marcas="f")]),
    ("Escolhendo você vai pro fundo", 0, [V("21 21-08-20", 424.0, marcas="m")]),
    ("elas vão te ajudar mas", -0.2, [I("maos_fecham")]),
    # ---------- a máscara
    ("E tem outro elemento", 0, [V("23 02-43-03", 3.2), V("23 01-03-28", 17.5)]),
    ("só que ela tava parada", 0, [V("22 23-06-22", 1.0, marcas="n")]),
    ("como tinha ficado", -0.8, [V("20 18-36-15", 3.4, marcas="m")]),
    ("depois eu fiz um remake", -0.1, [V("21 11-09-14", 1.0, dur=2.6, marcas="mt"), V("21 12-16-29", 6.0, marcas="mt")]),
    ("tinha esse problema de ficar", -0.3, [V("22 23-06-22", 5.0, marcas="n")]),
    ("eu tive uma sacada", -0.2, [V("23 01-01-42", 1.0), V("23 01-03-28", 6.0)]),
    ("Conforme você vai pegando", 0, [V("23 01-02-30", 0.6)]),
    ("e as fases elas vão ficando", 0, [I("noites")]),
    ("então você tem que bolar", 0, [V("23 01-17-59", 194.0, marcas="fc")]),
    ("Teve até um clipe", 0, [V("23 01-17-59", 29.0, marcas="fc")]),
    ("e com isso eu criei o sistema", 0, [V("23 01-11-41", 3.0), V("23 01-11-41", 43.0)]),
    ("então vai ter um potinho", 0, [V("23 01-11-41", 10.0), V("21 21-08-20", 270.0, marcas="mt")]),
    ("tem um outro potinho", 0, [V("23 01-06-24", 50.0), V("23 01-06-24", 62.0)]),
    ("poucos momentos vai aparecer", -0.3, [V("23 01-29-58", 13.0), V("23 01-29-58", 34.0)]),
    ("qualquer coisa que ele achar", 0, [V("23 01-29-58", 2.4, marcas="n")]),
    # ---------- os bichos
    ("@BICHOS", 0, [X()]),
    ("e fora tudo isso", 0, [V("23 02-22-11", 1.0, marcas="f")]),
    ("que são o", 0, [V("23 02-09-21", 12.0, marcas="f"), V("23 02-10-18", 1.0, marcas="f")]),
    ("umas pequenas alterações no", -0.3, [V("23 01-24-37", 83.6, marcas="f")]),
    ("quando você encontrar o", 0, [V("23 02-22-11", 9.0, marcas="f")]),
    ("e as pegadas dele", 0, [I("pegadas")]),
    ("trocar de lugar com uma árvore", -0.6, [V("23 02-23-40", 22.0, marcas="f"), V("23 02-23-40", 34.0, marcas="f")]),
    ("adicionei pequenas partículas", 0, [V("23 02-23-40", 8.0, marcas="f")]),
    ("fazer uns ataques básicos", -0.6, [V("23 02-09-21", 29.0, marcas="f"), V("23 02-22-11", 2.0, marcas="f")]),
    ("outro monstro que eu adicionei", 0, [V("23 02-25-29", 1.0, marcas="f")]),
    ("e ele ouve seus passos", 0.1, [I("cego")]),
    ("ele também vira uma espécie", 0, [V("23 02-27-04", 1.0, marcas="fc")]),
    ("talvez uma ideia seria", 0, [I("arvore")]),
    ("o design em si", -0.1, [V("23 02-10-18", 2.0, marcas="f"), V("23 02-10-18", 37.0)]),
    ("umas interações muito boas", -0.3, [V("23 02-27-04", 11.5, marcas="f")]),
    ("você acha que matou ele", -0.4, [V("23 02-25-29", 19.0, marcas="f")]),
    ("nesse intervalo de fingir", 0, [V("23 02-28-31", 12.4, marcas="f")]),
    ("nessa pegada de item", 0, [V("23 01-24-37", 78.6, dur=3.0, marcas="f"), V("23 02-02-31", 0.8, marcas="f")]),
    ("se o saci ele", 0, [V("23 01-24-37", 81.6, marcas="f")]),
    # ---------- caderno e mapa
    ("@CADERNO", 0, [V("23 02-05-56", 7.0)]),
    ("você vê no caderno", 0, [V("23 02-05-56", 16.5, marcas="n")]),
    ("inclusive o mapa ele", 0, [V("23 01-26-47", 1.0, marcas="n")]),
    ("inclusive um probleminha", 0, [I("mapa")]),
    ("ela vai ficar marcada", -0.2, [V("23 01-26-47", 7.0, marcas="n")]),
    ("e fora outros círculos", 0, [V("23 01-36-29", 164.0), V("23 01-26-47", 2.0, marcas="p")]),
    # ---------- as armas
    ("@ARMAS", 0, [V("23 01-54-10", 7.0, marcas="f")]),
    ("e outros itens que eu", 0, [V("23 01-51-58", 0.6, marcas="f"), V("23 01-54-10", 14.0, marcas="f")]),
    ("tem uma arma que ela se chama", -0.4, [V("23 01-47-42", 0.4, marcas="f")]),
    ("e ela consegue puxar o monstro", -0.2, [V("23 01-47-42", 7.0, marcas="f")]),
    ("e dependendo do peso", 0, [V("23 01-48-22", 2.0, marcas="f"), V("23 01-48-22", 16.0, marcas="f")]),
    ("tem outro muito legal também", 0, [V("23 01-50-53", 0.4, marcas="f")]),
    ("se você der um choque", 0, [V("23 01-50-53", 17.4, marcas="f")]),
    ("é um porrete", -0.6, [V("23 01-41-38", 0.6, marcas="f"), V("23 01-41-38", 18.0, marcas="f")]),
    ("então tem muita chance dele", 0, [V("23 01-41-38", 21.6, marcas="f")]),
    ("tem uma katana que eu", -0.3, [V("23 01-46-50", 0.2, marcas="f")]),
    ("outra arma por exemplo", 0, [V("clareado", 1.4, marcas="f"), V("clareado", 13.4, marcas="f")]),
    ("lança", 0, [V("23 01-52-56", 7.6, marcas="f")]),
    ("tem itens que repelem", 0, [V("23 01-51-58", 18.6, marcas="f")]),
    ("tem uma foice que dá", 0, [V("23 01-45-24", 9.6, marcas="f")]),
    ("que dá sangramento tem", 1.05, [V("23 01-44-18", 0.6, marcas="f")]),
    ("tem uma lança", 0, [V("23 01-42-58", 5.6, marcas="f")]),
    ("muitos outros itens também", -0.6, [V("23 01-59-48", 3.0, marcas="f"), V("23 02-00-31", 2.0, marcas="f"), V("23 02-01-45", 13.0, marcas="f"),
                                          V("23 02-02-31", 2.0, marcas="f"), V("23 02-03-22", 2.0, marcas="f"), V("23 01-14-05", 27.0, marcas="f")]),
    ("e assim na minha opinião", 0, [V("23 01-58-37", 1.0, marcas="f"), V("23 01-51-58", 0.4, marcas="p")]),
    ("porque meu PC realmente", 0, [I("pc")]),
    ("em um próximo vídeo", 0, [V("23 01-46-50", 1.0), V("23 01-48-22", 7.0, marcas="f")]),
    # ---------- o final do ciclo
    ("@FINAL", 0, [X()]),
    ("e aí com as armas feitas", 0, [V("23 02-43-03", 14.5)]),
    ("agora finalmente a gente tem", -0.1, [I("ciclo")]),
    ("se você completar todos os pedaços", -0.4, [V("23 01-03-28", 6.0)]),
    ("depois de fazer", 0, [V("23 01-29-58", 24.0), V("23 01-08-10", 66.0, marcas="f"), V("23 02-05-13", 3.0, marcas="f")]),
    ("então no lobby mesmo", 0, [V("23 02-43-03", 2.6), V("21 21-08-20", 383.0, marcas="m")]),
    ("onde praticamente você vai", 0, [V("23 02-29-18", 2.0), V("23 02-29-18", 26.0)]),
    ("os inimigos eles focam", 0, [V("23 01-08-10", 74.0, marcas="f")]),
    ("e aí passando mais ou menos", 0, [V("23 02-29-18", 76.0)]),
    ("que é o rio ele abaixa", -0.2, [I("fenda")]),
    ("e quando você vai tentar encaixar", 0, [V("23 02-29-18", 88.0, marcas="f"), V("23 02-29-18", 100.0, marcas="f")]),
    ("você invoca o chefe final", 0.6, [I("aneis")]),
    ("porque esse é praticamente", 0, [V("23 02-43-03", 6.5)]),
    ("e aí após terminar esse", 0, [V("23 02-29-18", 34.0), V("23 01-12-53", 14.0), V("23 01-06-24", 9.0)]),
    ("no geralzão é isso", -0.2, [V("23 02-23-40", 42.0, marcas="f"), V("23 02-14-52", 56.0, marcas="fc")]),
    ("não esquece", 0, [I("comentario_fim")]),
    ("quero também saber", 0, [V("23 02-11-20", 9.0, marcas="f"), V("23 02-06-50", 44.0, marcas="fc"), V("23 01-48-22", 22.0, marcas="f")]),
    ("porque eu quero juntar o máximo", 0, [V("23 01-41-38", 26.0, marcas="f"), V("23 02-08-30", 9.0)]),
    ("e claro isso é tudo um teste", 0, [V("21 10-30-34", 90.0, marcas="mt")]),
    ("talvez no próximo episódio", -0.1, [V("23 02-14-11", 12.0, marcas="f"), V("23 02-10-18", 24.0, marcas="f")]),
    ("e é isso muito obrigado", 0, [V("23 14-36-06", 17.4, marcas="fn")]),        # no "fui" ela puxa
    ("@FIM", 2.6, [X()]),
]
NOMEADOS = {
    "rio_vazio": os.path.join(BASE, "media", "rio_vazio.mp4"), "canoa_baixo": os.path.join(BASE, "media", "canoa_baixo.mp4"),
    "gancho": os.path.join(V5, "takes-tratados", "gancho - a Iara pedindo socorro no entardecer.mp4"),
    "antes": os.path.join(V5, "takes-tratados", "antes - as três lendas com o corpo do Capelobo (azul era a Iara).mp4"),
    "clareado": os.path.join(V5, "takes-tratados", "2026-12-23 01-49-59 clareado (rojão de festa, o canhão de confete).mp4"),
    "ipupiara_tora": os.path.join(BASE, "media", "ipupiara_inteiro.mp4"),
}
norm = lambda s: re.sub(r"[^\wáàâãéêíóôõúç]", "", s.lower()).replace("yara", "iara").replace("yaya", "ia")


def arquivo(take):
    if take in NOMEADOS:
        return NOMEADOS[take]
    dia, hora = take.split()
    ac = [f for f in os.listdir(TAKES) if f.startswith(f"2026-12-{dia} {hora}")]
    if len(ac) != 1:
        raise SystemExit(f"take {take}: {ac}")
    return os.path.join(TAKES, ac[0])


def carregar():
    P = json.load(open(os.path.join(BASE, "transcricao", "final", "transcricao.json"), encoding="utf-8"))["palavras"]
    m = json.load(open(os.path.join(BASE, "transcricao", "mapa.json"), encoding="utf-8"))
    return [(p["inicio"], p["fim"], norm(p["texto"])) for p in P if norm(p["texto"])], {x["pausa"]: (x["seq"], x["dur"]) for x in m["mapa"] if x.get("pausa")}, m["dur"]


def montar_v01():
    """[(início, fim, trecho)] em quadros, no tempo da voz v01."""
    P, pausas, dur = carregar()
    toks = [p[2] for p in P]
    k, ini = 0, []
    for anc, atraso, _ in PLANOS:
        if anc.startswith("@"):
            ini.append(pausas[anc[1:]][0] + atraso)
            continue
        alvo = [norm(w) for w in anc.split()]
        i = next((i for i in range(k, len(toks) - len(alvo) + 1) if toks[i:i + len(alvo)] == alvo), None)
        if i is None:
            raise SystemExit(f"âncora não achada depois de {P[k][0]:.1f}s: {anc!r}\n  " + " ".join(toks[k:k + 60]))
        ini.append(P[i][0] + atraso)
        k = i + 1
    ini[0] = 0.0
    out = []
    for j, (anc, _, trechos) in enumerate(PLANOS):
        a, b = ini[j], ini[j + 1] if j + 1 < len(PLANOS) else dur
        if b <= a:
            raise SystemExit(f"ordem trocada em {anc!r}: {a:.2f} -> {b:.2f}")
        fixo = sum(t["dur"] or 0 for t in trechos)
        soma = sum(t["peso"] for t in trechos if not t["dur"]) or 1
        t0 = a
        for n, t in enumerate(trechos):
            d = t["dur"] or (b - a - fixo) * t["peso"] / soma
            fim = b if n == len(trechos) - 1 else t0 + d
            t = dict(t, anc=anc)
            if t["tipo"] == "V" and t["seg"] < 0:
                a0, b0, ant = out[-1]
                t["seg"] = ant["seg"] + (b0 - a0) / FPS
            out.append((round(t0 * FPS), round(fim * FPS), t))
            t0 = fim
    return out, round(dur * FPS)


def montar():
    """O plano no tempo da voz nova (ritmo.py), sem nenhum preto: onde havia um, o plano de antes segue até o próximo.
    Ilustração leva t["velho"] = (começo, duração) no tempo v01, que é o tempo escrito dentro das cenas."""
    from ritmo import Mapa
    M = Mapa()
    L = []
    for a, b, t in montar_v01()[0]:
        if t["tipo"] == "X" and L:
            L[-1] = (L[-1][0], b, L[-1][2])
        else:
            L.append((a, b, t))
    total = round(M.dur * FPS)
    q = [round(M.novo(a / FPS) * FPS) for a, _, _ in L] + [total]
    out = []
    for (a, b, t), a1, b1 in zip(L, q, q[1:]):
        t = dict(t)
        if t["tipo"] == "I":
            t["velho"] = (a / FPS, (b - a) / FPS)
        elif out and out[-1][2]["tipo"] == "V" and out[-1][2]["take"] == t["take"]:
            fim = out[-1][2]["seg"] + (out[-1][1] - out[-1][0]) / FPS       # mesmo take logo em seguida: continua, sem pulo
            if -0.2 < t["seg"] - fim < 1.6 and "p" not in t["marcas"] and "p" not in out[-1][2]["marcas"]:
                t["seg"] = fim
        out.append((a1, b1, t))
    return out, total


class Compasso:
    """Quadro do vídeo novo -> segundo dentro da cena, no tempo em que ela foi escrita. Alisado: sem pulo nos cortes da voz."""

    def __init__(self):
        import numpy as np
        from scipy.ndimage import gaussian_filter1d
        from ritmo import Mapa
        M = Mapa()
        k = np.arange(int(M.dur * FPS) + 2) / FPS
        self.v = gaussian_filter1d(np.interp(k, M.n, M.v), 12, mode="nearest")

    def cena(self, a, i, t):
        ini, dur = t["velho"]
        return min(max(0.0, float(self.v[min(a + i, len(self.v) - 1)]) - ini), dur - 1 / FPS)


if __name__ == "__main__":
    lista, n = montar()
    cache = {}
    ruins = 0
    for a, b, t in lista:
        d = (b - a) / FPS
        s = f"{a / FPS:7.2f} {d:5.2f}s  "
        if t["tipo"] == "V":
            arq = arquivo(t["take"])
            if arq not in cache:
                cache[arq] = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq], capture_output=True, text=True).stdout or 0) if os.path.exists(arq) else -1
            falta = t["seg"] + d - cache[arq]
            ruim = "" if falta <= 0.05 else ("  <<< NÃO EXISTE" if cache[arq] < 0 else f"  <<< passa {falta:.1f}s do fim")
            ruins += bool(ruim)
            s += f"V {t['take']:14s} {t['seg']:6.1f} [{t['marcas']}]{ruim}"
        else:
            s += f"{t['tipo']} {t.get('cena', '')}"
        print(s + (f"   | {t['anc']}" if t is not None else ""))
    print(f"{len(lista)} planos, {n / FPS:.1f} s; ilustração {sum(b - a for a, b, t in lista if t['tipo'] == 'I') / FPS:.0f} s; problemas: {ruins}")
