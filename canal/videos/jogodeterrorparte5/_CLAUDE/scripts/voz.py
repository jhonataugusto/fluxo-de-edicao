"""Etapa A: corta e trata a voz do devlog 5.

Uso: python -P voz.py            -> audio/voz_v01.wav (-14 LUFS), transcricao/mapa.json e transcricao/voz_v01.txt
     python -P voz.py lista      -> só mostra o que sai e o texto que fica, sem gerar áudio

ORDEM diz a sequência de trechos (arquivo, de, até) e as pausas. TIRA lista as falas que saem, achadas pelo texto.
Dentro do que fica, a pausa maior que JUNTA vira PAUSA curta; entre frases, um respiro maior.
"""
import json
import os
import re
import subprocess
import sys

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FF = r"D:\3dengine\storage\pixal3d\venv\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe"
SR, JAN = 48000, 480
# v02 (pedido do jonato: voz mais alta e equalizada): tira a caixa de 300 a 500 Hz, abre 1,5 a 4 kHz (a clareza), segura o S e adensa
CADEIA = ("highpass=f=80:poles=2,equalizer=f=300:t=o:w=1.3:g=-3.5,equalizer=f=500:t=o:w=1:g=-1.5,equalizer=f=1800:t=o:w=1.6:g=4,equalizer=f=3800:t=o:w=1.2:g=2,"
          "deesser=i=0.35:m=0.5:f=0.5,acompressor=threshold=-30dB:ratio=3:attack=8:release=150:makeup=1,acompressor=threshold=-22dB:ratio=2.5:attack=4:release=90:makeup=1")
ALVO_VOZ = -13.5
LUFS_CRUA = {1: -22.5, 2: -21.5, 3: -21.5, 4: -20.4, 5: -20.4, 6: -20.6, 7: -20.3, 8: -22.8}      # medido em cada gravação
LIMIAR = -50.0          # dB: fala acima de -30, pausa abaixo de -55
ANTES, DEPOIS = 0.05, 0.13
JUNTA = 0.20            # pausa até aqui fica como está
RESPIRO = 0.10          # o que sobra de uma pausa cortada, além das folgas

# (arquivo, de, até) na ordem do vídeo; ("pausa", nome, segundos)
ORDEM = [
    (1, 0.0, 16.6), ("pausa", "PUXAO", 6.4), (1, 16.95, 21.5), ("pausa", "CARTELA", 0.5), (1, 45.6, 57.9), ("pausa", "INICIO", 0.7),
    (2, 0.0, 3.4), ("pausa", "", 0.15), (1, 21.6, 45.2), ("pausa", "", 0.45), (2, 3.9, 131.45), ("pausa", "NO JOGO", 0.8),
    (3, 0.0, 99.2), ("pausa", "MORTE", 1.4), (4, 0.0, 473.4), ("pausa", "BICHOS", 0.9), (5, 0.0, 198.6), ("pausa", "CADERNO", 0.6),
    (6, 0.0, 94.0), ("pausa", "ARMAS", 0.6), (7, 0.0, 184.0), ("pausa", "FINAL", 1.0), (8, 0.0, 205.7), ("pausa", "FIM", 5.0),
]
# (arquivo, segundo aproximado, texto que sai)
TIRA = [
    (2, 36.2, "E ela consegue fazer muito bem um modelo ali Uma imagem, a partir de uma imagem Corta essa parte que eu falei agora antes"),
    (2, 48.6, "Porque ela vai entender ali a questão de profundidade e tudo mais"),
    (3, 74.1, "então você não tá seguro só no solo, você não tá seguro só na água, você tá seguro Ignora isso que eu falei agora, chat GPT ou cloud"),
    (4, 24.8, "que ele"),
    (4, 35.0, "contando cada pedaço o que acontece em cada coisa"),
    (4, 63.0, "onde cada coisa poderia aparecer as falas dos personagens"),
    (4, 74.0, "então porque que eles estavam ali seria importante"),
    (4, 90.0, "não tem uma"),
    (4, 93.5, "então eu montei esse sistema de diálogo já deixei pronto no vídeo passado inclusive todos eles em arquivos de textos pra que eu possa só trocar as falas depois de uma maneira fácil e trabalhar um pouquinho melhor nelas"),
    (4, 124.0, "e mais alguns outros NPCs"),
    (4, 132.0, "uma um retângulo", 1),
    (4, 137.0, "e aí eu tive que arrumar porque era outro mapa"),
    (4, 159.0, "e te trazem pra algum"),
    (4, 179.2, "aí"),
    (4, 209.7, "pro lobby é a mesma coisa você volta você volta pro lobby"),
    (4, 220.0, "que elas trazem durante as partidas né então você escolhe a mão que tem que vai gerar uma"),
    (4, 272.0, "até"),
    (4, 295.0, "de fazer como que lugar abstrato então eu fiz uma parada meio etérea ou abstrata"),
    (4, 312.0, "e ela fica flutuando e dependendo"),
    (4, 367.0, "ou conseguem te ver muito longe mesmo sem você tá vendo eles"),
    (4, 402.0, "dependendo ali do que vier na próxima jogada que vocês fizerem ou se você tiver sozinho na próxima jogada que você fizer você vai tá podendo bolar uma estratégia boa consultando a mão e escolhendo as pedras necessárias pra poder passar aquela aquela partida sem muita dificuldade"),
    (4, 437.5, "noite seguinte não na noite especificamente vai na"),
    (4, 461.0, "então ele vai precisar explorar cada canto cada coisa vai precisar entender os diálogos"),
    (4, 471.4, "e ele vai ter que tomar as decisões pra poder sobreviver e progredir no jogo e progredir e progredir"),
    (5, 16.8, "Eu também adicionei o chefe final já para o jogo, mas eu quero deixar por enquanto calajinho nesse vídeo, eu não vou falar nada. Vai ficar para os próximos vídeos."),
    (5, 50.0, "É ele manipular o objeto e as colisões do jogo."),
    (5, 69.5, "A intenção é melhorar cada vez mais esses monstros e dar mais variações de ataques para eles."),
    (5, 118.0, "Então, fazer uma espécie de camuflagem ali nele"),
    (5, 124.4, "Se, por algum motivo, o jogador passar perto de uma árvore e ele estiver ali, ele aparecer e ir atacar."),
    (5, 152.8, "se você matou ele uma vez."),
    (5, 172.0, "Por exemplo, não sei. É uma ideia minha."),
    (5, 191.0, "no momento em que ele estiver usando essa animação. Para poder parar ele."),
    (6, 12.5, "Então, se você viu alguma coisa interessante em algum lugar onde você não tenha visto e passado só o olho, mas não viu realmente, ele anota tudo no caderno."),
    (6, 66.0, "porque os lugares iam estar perto, então você ia ficar forte mais rápido. Então, a ideia é separar os lugares, deixar eles em vários cantos do mapa."),
    (7, 6.5, "Que você consegue stunar inimigos, capturar, consegue fazer algumas interações especiais com esses monstros."),
    (7, 30.5, "ela consegue,"),
    (7, 68.5, "É uma lança, mas ela também tem um poder de raio."),
    (7, 112.5, "tem habilidade que..."),
    (7, 148.0, "ou você atrasar, deixar eles mais lentos."),
    (8, 38.2, "você conseguiu as máscaras completas."),
]
# gaguejos que só aparecem na transcrição do resultado: (de, até) no tempo do vídeo antes destes cortes
GAGO = [(627.75, 628.13), (709.75, 712.50), (872.72, 873.80), (915.60, 916.20), (918.75, 919.67), (959.05, 959.28)]
norm = lambda s: re.sub(r"[^\wáàâãéêíóôõúç]", "", s.lower())


def ler(n):
    pcm = subprocess.run([FF, "-v", "error", "-i", os.path.join(BASE, "audio", f"voz_{n}.wav"), "-ac", "1", "-ar", str(SR),
                          "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.float32)


def achar(P, t, texto):
    """Índices [i, j) das palavras de `texto` em P, a ocorrência mais perto do segundo t."""
    alvo = [norm(w) for w in texto.split() if norm(w)]
    todas = [norm(p["texto"]) for p in P]
    casos = [i for i in range(len(todas) - len(alvo) + 1) if todas[i:i + len(alvo)] == alvo]
    if not casos:
        raise SystemExit(f"não achei em {t}: {texto}\n  perto: " + " ".join(p["texto"] for p in P if abs(p["inicio"] - t) < 6))
    i = min(casos, key=lambda k: abs(P[k]["inicio"] - t))
    return i, i + len(alvo)


palavras = {n: json.load(open(os.path.join(BASE, "transcricao", str(n), "transcricao.json"), encoding="utf-8"))["palavras"] for n in range(1, 9)}
fora = {n: [] for n in palavras}
for item in TIRA:
    n, t, texto = item[:3]
    i, j = achar(palavras[n], t, texto)
    if len(item) > 3:                       # só as primeiras k palavras do trecho saem (gagueira)
        j = i + item[3]
    P = palavras[n]
    a = P[i]["inicio"] - 0.02 if i == 0 else max(P[i - 1]["fim"], P[i]["inicio"] - 0.12)
    b = P[j]["inicio"] - 0.01 if j < len(P) and P[j]["inicio"] - P[j - 1]["fim"] < 0.12 else P[j - 1]["fim"] + 0.10
    fora[n].append((a, b, " ".join(p["texto"] for p in P[i:j])))


def fala(x):
    n = len(x) // JAN
    db = 20 * np.log10(np.sqrt((x[:n * JAN].reshape(n, JAN) ** 2).mean(1)) + 1e-9)
    ativo = db > LIMIAR
    i = 0
    while i < n:                            # estalo curto (< 50 ms) não é fala
        if ativo[i]:
            j = i
            while j < n and ativo[j]:
                j += 1
            if j - i < 5:
                ativo[i:j] = False
            i = j
        else:
            i += 1
    return ativo


def trechos(ativo, de, ate, saem):
    """Trechos de fala entre de e ate, com folga, sem as faixas que saem."""
    segs, i, n = [], max(0, int(de * 100)), min(len(ativo), int(ate * 100))
    while i < n:
        if ativo[i]:
            j = i
            while j < n and ativo[j]:
                j += 1
            segs.append([i / 100, j / 100])
            i = j
        else:
            i += 1
    out = []
    for a, b in segs:
        partes = [[a, b]]
        for r0, r1, _ in saem:
            nova = []
            for p, q in partes:
                if q <= r0 or p >= r1:
                    nova.append([p, q])
                    continue
                if p < r0:
                    nova.append([p, r0])
                if q > r1:
                    nova.append([r1, q])
            partes = nova
        out += [p for p in partes if p[1] - p[0] > 0.06]
    res = []
    for a, b in out:
        lim0 = max([r1 for r0, r1, _ in saem if r1 <= a + 1e-6] + [de])
        lim1 = min([r0 for r0, r1, _ in saem if r0 >= b - 1e-6] + [ate])
        a2, b2 = max(lim0, a - ANTES), min(lim1, b + DEPOIS)
        cruza = any(res and res[-1][1] - 0.2 <= r0 and r1 <= a + 0.2 for r0, r1, _ in saem)
        if res and a2 - res[-1][1] <= JUNTA and not cruza:
            res[-1][1] = max(res[-1][1], b2)
        else:
            res.append([a2, b2])
    return res


if __name__ == "__main__":
    so_lista = "lista" in sys.argv
    mapa, partes, seq = [], [], 0.0
    ativos = {}
    audio = {}
    for item in ORDEM:
        if item[0] == "pausa":
            mapa.append({"pausa": item[1], "seq": round(seq, 3), "dur": item[2]})
            partes.append(np.zeros(int(item[2] * SR), np.float32))
            seq += item[2]
            continue
        n, de, ate = item
        if n not in audio:
            audio[n] = ler(n)
            ativos[n] = fala(audio[n])
        ts = trechos(ativos[n], de, min(ate, len(audio[n]) / SR), fora[n])
        for k, (a, b) in enumerate(ts):
            if k:
                partes.append(np.zeros(int(RESPIRO * SR), np.float32))
                seq += RESPIRO
            y = audio[n][int(a * SR):int(b * SR)].copy()
            if "crua" in sys.argv:            # iguala o volume entre as gravações, e só
                y *= 10 ** ((-21.0 - LUFS_CRUA[n]) / 20)
            f = int(0.010 * SR)
            y[:f] *= np.linspace(0, 1, f)
            y[-f:] *= np.linspace(1, 0, f)
            partes.append(y)
            mapa.append({"arquivo": n, "de": round(a, 3), "ate": round(b, 3), "seq": round(seq, 3)})
            seq += len(y) / SR
        print(f"voz {n} [{de:.0f}-{ate:.0f}]: {ate - de:.0f} s -> {sum(b - a for a, b in ts) + RESPIRO * (len(ts) - 1):.0f} s em {len(ts)} trechos")
    print(f"total {seq / 60:.2f} min")

    def seq_de(n, t):
        for m in mapa:
            if m.get("arquivo") == n and m["de"] - 0.05 <= t < m["ate"]:
                return m["seq"] + max(0.0, t - m["de"])
        return None

    x = np.concatenate(partes)
    nj = len(x) // JAN
    ener = (x[:nj * JAN].reshape(nj, JAN) ** 2).mean(1)
    for a, b in sorted(GAGO, reverse=True):         # cada ponta vai para o momento mais quieto em volta (90 ms)
        i, j = (int(v * 100) - 9 + int(ener[int(v * 100) - 9:int(v * 100) + 10].argmin()) for v in (a, b))
        f = int(0.010 * SR)
        esq, dir_ = x[:i * JAN].copy(), x[j * JAN:].copy()
        esq[-f:] *= np.linspace(1, 0, f)
        dir_[:f] *= np.linspace(0, 1, f)
        x = np.concatenate([esq, dir_])
        for m in mapa:
            if m["seq"] >= b - 0.05:
                m["seq"] = round(m["seq"] - (j - i) / 100, 3)
        seq -= (j - i) / 100
    print(f"sem gaguejos: {seq / 60:.2f} min")
    if "crua" in sys.argv:
        np.save(os.path.join(BASE, "audio", "voz_crua.npy"), x.astype(np.float32))
        raise SystemExit
    json.dump({"mapa": mapa, "dur": round(seq, 3)}, open(os.path.join(BASE, "transcricao", "mapa.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    fica = []                                # palavras que ficaram, no tempo do vídeo
    for n, P in palavras.items():
        for p in P:
            s = seq_de(n, (p["inicio"] + p["fim"]) / 2)
            if s is not None:
                fica.append((s, n, p["inicio"], p["texto"]))
    fica.sort()
    with open(os.path.join(BASE, "transcricao", "voz_v01.txt"), "w", encoding="utf-8") as f:
        linha, t0, ant = [], None, None
        for s, n, t, w in fica:
            if t0 is None or s - t0 > 9 or n != ant:
                if linha:
                    f.write(f"[{int(t0) // 60}:{t0 % 60:04.1f} | v{ant} {r0:.1f}] {' '.join(linha)}\n")
                linha, t0, r0 = [], s, t
            linha.append(w)
            ant = n
        f.write(f"[{int(t0) // 60}:{t0 % 60:04.1f} | v{ant} {r0:.1f}] {' '.join(linha)}\n")
    if so_lista:
        raise SystemExit
    bruto = os.path.join(BASE, "audio", "voz_bruta.wav")
    p = subprocess.Popen([FF, "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af",
                          CADEIA, "-c:a", "pcm_f32le", bruto], stdin=subprocess.PIPE)
    p.communicate(x.tobytes())

    def lufs(arq):
        r = subprocess.run([FF, "-hide_banner", "-i", arq, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
        fim = r[r.rindex("Summary:"):]
        return float(fim.split("I:")[1].split()[0]), float(fim.split("Peak:")[1].split()[0])

    out = os.path.join(BASE, "audio", "voz_v02.wav")
    g = ALVO_VOZ - lufs(bruto)[0]
    for _ in range(2):
        subprocess.run([FF, "-y", "-v", "error", "-i", bruto, "-af", f"volume={g:.2f}dB,alimiter=limit=-2.0dB:level=false:attack=3:release=60",
                        "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s24le", out], check=True)
        g += ALVO_VOZ - lufs(out)[0]
    os.remove(bruto)
    print("voz final (LUFS, pico):", lufs(out))
