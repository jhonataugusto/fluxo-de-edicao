"""Quadros de controle do devlog 3 v02, renderizados pelo app aberto (bridge, ferramenta MCP render_frame).

Uso: python -P qc_v02.py -> qc/v02_folha_NN.png
Um quadro a cada PASSO s da sequência e mais o meio de cada plano que vem de tela de editor/app (recorte diferente de F).
O render_frame devolve o painel Programa; VISOR é a parte dele que é imagem (fração x0, y0, x1, y1).
"""
import base64, json, os, subprocess

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FC = r"C:\Program Files\FilmCraft\filmcraft-cli.exe"
PASSO, LADO, VISOR = 20.0, 640, (0.006, 0.051, 0.997, 0.79)


def tempos(fim, passo, extras):
    """Tempos da grade mais os extras, sem repetir (arredondado a 0.1 s), em ordem."""
    return sorted({round(k * passo, 1) for k in range(int(fim // passo) + 1)} | {round(t, 1) for t in extras})


assert tempos(45, 20, [20.04, 31.26]) == [0.0, 20.0, 31.3, 40.0]

if __name__ == "__main__":
    P = json.load(open(os.path.join(BASE, "devlog3_v02.plano.json"), encoding="utf-8"))
    ts = tempos(P["pecas"][-1]["e"] / 60 - 0.5, PASSO, [(x["s"] + x["e"]) / 120 for x in P["pecas"] if x["rec"] != "F"])
    p = subprocess.Popen([FC, "--bridge", "127.0.0.1:7878", "mcp"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, encoding="utf-8")
    n = 0

    def rpc(metodo, params):
        global n
        n += 1
        p.stdin.write(json.dumps({"jsonrpc": "2.0", "id": n, "method": metodo, "params": params}) + "\n")
        p.stdin.flush()
        while True:
            r = json.loads(p.stdout.readline())
            if r.get("id") == n:
                return r

    rpc("initialize", {"protocolVersion": "2024-11-05", "capabilities": {}, "clientInfo": {"name": "qc", "version": "1"}})
    p.stdin.write(json.dumps({"jsonrpc": "2.0", "method": "notifications/initialized"}) + "\n")
    tmp = os.path.join(BASE, "qc", "tmp_v02")
    os.makedirs(tmp, exist_ok=True)
    arqs = []
    for k, t in enumerate(ts):
        r = rpc("tools/call", {"name": "render_frame", "arguments": {"seconds": t, "max_side": LADO}})
        img = next(x["data"] for x in r["result"]["content"] if x["type"] == "image")
        bruto = os.path.join(tmp, f"b{k:04d}.png")
        open(bruto, "wb").write(base64.b64decode(img))
        x0, y0, x1, y1 = VISOR
        txt = f"{int(t // 60)}\\:{t % 60:04.1f}"
        f = os.path.join(tmp, f"q{k:04d}.png")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", bruto, "-vf",
                        f"crop=iw*{x1 - x0}:ih*{y1 - y0}:iw*{x0}:ih*{y0},scale=480:270,"
                        f"drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='{txt}':x=5:y=5:fontsize=18:fontcolor=yellow:box=1:boxcolor=black@0.7", f], check=True)
        os.remove(bruto)
        arqs.append(f)
    p.kill()
    for a in range(0, len(arqs), 30):
        lote = arqs[a:a + 30]
        lote += [lote[-1]] * (-len(lote) % 5)      # o xstack em grade pede a grade cheia
        subprocess.run(["ffmpeg", "-v", "error", "-y", *sum((["-i", q] for q in lote), []), "-filter_complex",
                        "".join(f"[{i}:v]" for i in range(len(lote))) + f"xstack=inputs={len(lote)}:grid=5x{-(-len(lote) // 5)}:fill=black",
                        os.path.join(BASE, "qc", f"v02_folha_{a // 30:02d}.png")], check=True)
    print(len(arqs), "quadros")
