"""Som do devlog 3 v02: voz em -14 LUFS com a pausa da Mula, ambiência e trilha do próprio jogo abaixadas pela voz.

Uso: python -P som_v02.py
Gera audio/voz_v02.wav, audio/ambiencia_v02.wav, audio/trilha_v02.wav e transcricao/voz_v02.mapa.json.
A pausa (PAUSA_DUR s sem voz) entra depois de "e aí ficou bonitinho" (PAUSA_SEQ na voz v01); o mapa depois dela anda junto.
Ambiência = Soundscape/Night.wav do jogo + drone sintetizado; trilha = Music/MUS_Menu.wav do jogo. Nada baixado.
"""
import json, os, subprocess

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JOGO = r"C:\Users\jhonata\Documents\Umbriver\ArtSource\Audio"
PAUSA_SEQ, PAUSA_DUR = 749.64, 6.0
A = lambda *p: os.path.join(BASE, "audio", *p)


def deslocar(mapa, em, dur):
    """Empurra dur segundos tudo que começa em `em` ou depois e marca a pausa."""
    out = [dict(x, seq=round(x["seq"] + dur, 3)) if x["seq"] >= em - 1e-6 else x for x in mapa]
    out.append({"pausa": "MULA", "seq": em, "dur": dur})
    return sorted(out, key=lambda x: x["seq"])


assert [x["seq"] for x in deslocar([{"seq": 1.0}, {"seq": 5.0}], 5.0, 6.0)] == [1.0, 5.0, 11.0]


def ff(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)


def lufs(p):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    fim = r[r.rindex("Summary:"):]
    return float(fim.split("I:")[1].split()[0]), float(fim.split("Peak:")[1].split()[0])


if __name__ == "__main__":
    mapa = json.load(open(os.path.join(BASE, "transcricao", "voz_v01.mapa.json"), encoding="utf-8"))
    json.dump(deslocar(mapa, PAUSA_SEQ, PAUSA_DUR), open(os.path.join(BASE, "transcricao", "voz_v02.mapa.json"), "w", encoding="utf-8"), ensure_ascii=False)
    # voz: pausa, passa-alta, compressor, e ganho medido até -14 LUFS com limitador em -2.6 dB (pico real abaixo de -1 dBTP)
    pre = A("voz_v02.pre.wav")
    ff("-i", A("voz_v01.wav"), "-filter_complex",
       f"[0:a]atrim=0:{PAUSA_SEQ},asetpts=N/SR/TB[a];[0:a]atrim={PAUSA_SEQ},asetpts=N/SR/TB,adelay={int(PAUSA_DUR * 1000)}:all=1[b];"
       "[a][b]concat=n=2:v=0:a=1,highpass=f=70,acompressor=threshold=-30dB:ratio=3:attack=8:release=150:makeup=1", "-ar", "48000", pre)
    g = -14.0 - lufs(pre)[0]
    for _ in range(2):                         # o limitador come um pouco: mede e corrige uma vez
        ff("-i", pre, "-af", f"volume={g:.2f}dB,alimiter=limit=-2.6dB:level=false:attack=3:release=60", "-ar", "48000", A("voz_v02.wav"))
        g += -14.0 - lufs(A("voz_v02.wav"))[0]
    os.remove(pre)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", A("voz_v02.wav")], capture_output=True, text=True).stdout)
    # a trilha e a ambiência somem 1.5 s antes da lacuna da Mula (silêncio antes da revelação) e voltam depois
    p0, p1 = PAUSA_SEQ - 1.5, PAUSA_SEQ + PAUSA_DUR
    lacuna = f"volume='1-0.94*clip((t-{p0})/1.5,0,1)+0.94*clip((t-{p1})/1.5,0,1)':eval=frame"
    fades = f"afade=t=in:d=1,afade=t=out:st={dur - 1.5}:d=1.5"
    duck = "sidechaincompress=threshold=0.02:ratio=2.5:attack=15:release=350"
    drone = ("sine=f=55:r=48000,volume=0.5[s1];sine=f=82.4:r=48000,volume=0.25,tremolo=f=0.13:d=0.6[s2];"
             "anoisesrc=c=brown:r=48000:a=0.5,lowpass=f=180,tremolo=f=0.1:d=0.5[s3];[s1][s2][s3]amix=inputs=3:normalize=0,volume=-18dB[dr];")
    ff("-stream_loop", "-1", "-i", os.path.join(JOGO, "Soundscape", "Night.wav"), "-i", A("voz_v02.wav"), "-filter_complex",
       drone + f"[0:a]aresample=48000,volume=11dB[n];[n][dr]amix=inputs=2:normalize=0,{lacuna}[m];[m][1:a]{duck},{fades}", "-t", f"{dur}", "-ac", "2", A("ambiencia_v02.wav"))
    ff("-stream_loop", "-1", "-i", os.path.join(JOGO, "Music", "MUS_Menu.wav"), "-i", A("voz_v02.wav"), "-filter_complex",
       f"[0:a]aresample=48000,volume=-4dB,{lacuna}[m];[m][1:a]{duck},{fades}", "-t", f"{dur}", "-ac", "2", A("trilha_v02.wav"))
    # conferência: voz, e a base (ambiência + trilha) medida só onde há voz (primeiro minuto depois do gancho)
    ff("-i", A("ambiencia_v02.wav"), "-i", A("trilha_v02.wav"), "-filter_complex", "amix=inputs=2:normalize=0,atrim=30:150", A("base.tmp.wav"))
    print("voz", lufs(A("voz_v02.wav")), "base sob a voz", lufs(A("base.tmp.wav")), f"dur {dur:.2f}")
    os.remove(A("base.tmp.wav"))
