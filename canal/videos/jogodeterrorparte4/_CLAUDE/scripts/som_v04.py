"""Som do devlog 4: voz em -14 LUFS com a pausa do drop, e a trilha (Dangerous Toys -> AETHER -> Dangerous Toys) abaixada pela voz.

Uso: python -P som_v04.py
Gera audio/voz_v02.wav, audio/trilha_v02.wav e transcricao/voz_v02.mapa.json.
O drop principal de Dangerous Toys (50,60 s, do `raea song`) cai na pausa logo depois do gancho; as trocas são crossfades longos.
"""
import json, os, subprocess

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DL = r"C:\Users\jhonata\Downloads"
DT, AE = os.path.join(DL, "SefChol - Dangerous Toys.mp3"), os.path.join(DL, "Density & Time - AETHER.mp3")
DROP, DT_FIM = 50.60, 229.87
A = lambda *p: os.path.join(BASE, "audio", *p)
mapa = json.load(open(os.path.join(BASE, "transcricao", "voz_v01.mapa.json"), encoding="utf-8"))
ini = {}
for x in mapa:
    ini.setdefault(x["arquivo"], x["seq"])
PAUSA_SEQ, PAUSA_DUR = ini["voz_2.wav"], 4.5          # o gancho termina, o drop entra sozinho


def deslocar(mapa, em, dur):
    out = [dict(x, seq=round(x["seq"] + dur, 3)) if x["seq"] >= em - 1e-6 else x for x in mapa]
    out.append({"pausa": "DROP", "seq": em, "dur": dur})
    return sorted(out, key=lambda x: x["seq"])


assert [x["seq"] for x in deslocar([{"seq": 1.0}, {"seq": 5.0}], 5.0, 6.0)] == [1.0, 5.0, 11.0]


def ff(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)


def lufs(p):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    fim = r[r.rindex("Summary:"):]
    return float(fim.split("I:")[1].split()[0]), float(fim.split("Peak:")[1].split()[0])


if __name__ == "__main__":
    m2 = deslocar(mapa, PAUSA_SEQ, PAUSA_DUR)
    json.dump(m2, open(os.path.join(BASE, "transcricao", "voz_v02.mapa.json"), "w", encoding="utf-8"), ensure_ascii=False)
    pre = A("voz_v02.pre.wav")                          # mesma cadeia do #3: passa-alta, compressor, -14 LUFS, limitador -2.6 dB
    ff("-i", A("voz_v01.wav"), "-filter_complex",
       f"[0:a]atrim=0:{PAUSA_SEQ},asetpts=N/SR/TB[a];[0:a]atrim={PAUSA_SEQ},asetpts=N/SR/TB,adelay={int(PAUSA_DUR * 1000)}:all=1[b];"
       "[a][b]concat=n=2:v=0:a=1,highpass=f=70,acompressor=threshold=-30dB:ratio=3:attack=8:release=150:makeup=1", "-ar", "48000", pre)
    g = -14.0 - lufs(pre)[0]
    for _ in range(2):
        ff("-i", pre, "-af", f"volume={g:.2f}dB,alimiter=limit=-2.6dB:level=false:attack=3:release=60", "-ar", "48000", A("voz_v02.wav"))
        g += -14.0 - lufs(A("voz_v02.wav"))[0]
    os.remove(pre)
    vfim = max(x["seq"] + (x["ate"] - x["de"]) for x in m2 if "ate" in x)
    v12 = next(x["seq"] for x in m2 if x.get("arquivo") == "voz_12.wav")
    dur = vfim + 5.0
    # trilha: crossfades de 8-10 s; o drop cai 0,3 s depois do fim do gancho
    hit = PAUSA_SEQ + 0.3
    s0 = DROP - hit
    l1 = hit + PAUSA_DUR + 12 + 8                       # Dangerous Toys segue 12 s de narração e então cruza para AETHER
    T = v12 - 6                                         # Dangerous Toys volta 6 s antes do encerramento
    l2 = T - l1 - 487 + 8 + 10 + 8                      # 2ª passada de AETHER preenche até lá
    assert 60 < l2 < 470, l2
    grafo = (f"[0:a]atrim={s0:.3f}:{s0 + l1:.3f},asetpts=N/SR/TB[d1];[1:a]atrim=10:497,asetpts=N/SR/TB[a1];"
             f"[1:a]atrim=26.82:{26.82 + l2:.3f},asetpts=N/SR/TB[a2];[0:a]atrim=109.56:{DT_FIM},asetpts=N/SR/TB[d2];"
             "[d1][a1]acrossfade=d=8:c1=qsin:c2=qsin[x1];[x1][a2]acrossfade=d=10:c1=qsin:c2=qsin[x2];[x2][d2]acrossfade=d=8:c1=qsin:c2=qsin,"
             "aresample=48000[m]")
    ff("-i", DT, "-i", AE, "-filter_complex", grafo, "-map", "[m]", "-ac", "2", A("trilha.bruta.wav"))
    # nível: base em -20 LUFS antes do duck, sobe 4 dB no drop sem voz e no fim depois do "fui!"; o duck do #3 abaixa sob a voz
    base = -20.0 - lufs(A("trilha.bruta.wav"))[0]
    sobe = (f"volume='{base:.2f}+2*(clip((t-{hit - 0.4})/0.4,0,1)-clip((t-{PAUSA_SEQ + PAUSA_DUR - 0.5})/1.5,0,1))"
            f"+4*clip((t-{vfim + 0.3})/1.2,0,1)':eval=frame")
    sobe = sobe.replace("volume='", "volume='pow(10,(").replace("':eval", ")/20)':eval")
    duck = "sidechaincompress=threshold=0.02:ratio=2.5:attack=15:release=350"
    ff("-i", A("trilha.bruta.wav"), "-i", A("voz_v02.wav"), "-filter_complex",
       f"[0:a]{sobe}[m];[1:a]apad[v];[m][v]{duck},afade=t=in:d=1,afade=t=out:st={dur - 4}:d=4,alimiter=limit=-3dB:level=false",
       "-t", f"{dur:.3f}", "-ar", "48000", A("trilha_v02.wav"))
    os.remove(A("trilha.bruta.wav"))
    ff("-i", A("trilha_v02.wav"), "-af", "atrim=60:600", A("base.tmp.wav"))
    print("voz", lufs(A("voz_v02.wav")), "trilha sob a voz", lufs(A("base.tmp.wav")), f"dur {dur:.2f} v12 {v12:.2f} drop {hit:.2f}")
    ff("-i", A("voz_v02.wav"), "-i", A("trilha_v02.wav"), "-filter_complex", "[0:a]apad[v];[v][1:a]amix=inputs=2:normalize=0:duration=shortest", A("mix.tmp.wav"))
    print("mix", lufs(A("mix.tmp.wav")))
    os.remove(A("base.tmp.wav"))
