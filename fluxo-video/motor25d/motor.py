"""motor25d: motion 2.5D por código, direto na placa de vídeo (OpenGL). Peças 2D num espaço 3D, com câmera andando.

Linguagem do canal jonato: a ilustração 3D aprovada no devlog #2 (grade no chão, poeira, luz, traço vetorial) com o dither
suave do teste de 17/12. Cor só da paleta: fundo, osso, acento e, para o errado, vermelho. Mundo: x direita, y cima, a câmera
fica em z negativo e olha para +z (igual ao comum.tsx do #2).

Uso numa cena:
    def cena(m, t):                         # t em segundos
        m.camera((0, 2, -9), (0, 1, 0), 38)
        m.fundo(); m.grade(); m.poeira(t)
        m.linhas([(0, 0, 0), (1, 1, 0)], OSSO, 3)
        m.quad(m.imagem("x.png"), (0, 1, 0), (2, 2))
    m = Motor(); m.gravar(cena, 6.0, "saida.mp4"); m.folha(cena, 6.0, "folha.png")
"""
import math
import os
import subprocess
import threading
import queue
import time

import moderngl
import numpy as np
from PIL import Image, ImageDraw, ImageFont

FF = r"D:\3dengine\storage\pixal3d\venv\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe"
W, H, FPS = 1920, 1080, 60
AQUI = os.path.dirname(os.path.abspath(__file__))
FONTES = os.path.join(AQUI, "..", "perfis", "jonato", "fontes")


def cor(h):
    return tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))


FUNDO, OSSO, ERRO = cor("#0B0A0C"), cor("#E9E4DA"), cor("#A8432F")
ACENTO = cor("#4F9A95")                      # devlog #5: a luz da Iara, apagada


# ---------- curvas e tempo ----------
def cl(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def sai(x):                                  # entrada rápida, sem quique
    x = cl(x)
    return 1 - (1 - x) ** 3


def vai(x):                                  # entra e sai suave
    x = cl(x)
    return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2


def rampa(t, a, b, curva=sai):
    return curva((t - a) / (b - a)) if b > a else float(t >= a)


def mix(a, b, k):
    if isinstance(a, (tuple, list, np.ndarray)):
        return tuple(x + (y - x) * k for x, y in zip(a, b))
    return a + (b - a) * k


def chaves(t, *ks, curva=vai):
    """Interpola [(tempo, valor), ...] com a curva entre cada par."""
    if t <= ks[0][0]:
        return ks[0][1]
    for (t0, v0), (t1, v1) in zip(ks, ks[1:]):
        if t <= t1:
            return mix(v0, v1, curva((t - t0) / (t1 - t0)))
    return ks[-1][1]


def acaso(i):
    x = math.sin(i * 127.1 + 311.7) * 43758.5453
    return x - math.floor(x)


BAYER = """
float bayer(vec2 p){ ivec2 q = ivec2(mod(p, 8.0)); int m = 0; int x = q.x, y = q.y; int v = 0;
  for(int i=0;i<3;i++){ int bx=(x>>(2-i))&1, by=(y>>(2-i))&1; v += ((bx^by)*2+by) << (2*i); } return (float(v)+0.5)/64.0; }
uniform float dith;                                     // 0 = liso, 1 = retícula dura
float ret(float a){ float b = bayer(floor(gl_FragCoord.xy/2.0)); return mix(a, smoothstep(b-0.10, b+0.10, a), dith); }
"""
VS_QUAD = """#version 330
in vec4 pos; in vec2 uv; out vec2 v_uv; void main(){ gl_Position = pos; v_uv = uv; }"""
FS_QUAD = """#version 330
in vec2 v_uv; out vec4 o; uniform sampler2D tex; uniform int modo; uniform vec3 c0, c1, c2; uniform float alfa, valor, gama;
uniform vec4 janela; uniform float nevoa;
""" + BAYER + """
void main(){
  if(v_uv.x < janela.x || v_uv.y < janela.y || v_uv.x > janela.z || v_uv.y > janela.w) discard;
  vec4 s = texture(tex, v_uv); vec3 c; float a;
  if(modo == 0){ c = s.rgb; a = s.a; }                                    // como é
  else if(modo == 1){                                                      // três tons por retícula
    float l = pow(dot(s.rgb, vec3(0.299,0.587,0.114)), gama) * valor;
    float k = clamp(l, 0.0, 1.0) * 2.0; c = k < 1.0 ? mix(c0, c1, ret(k)) : mix(c1, c2, ret(k-1.0)); a = s.a; }
  else if(modo == 2){ c = c0; a = ret(s.a * valor); a = min(a, step(0.004, s.a)); }     // máscara com preenchimento reticulado
  else { c = c0; a = s.a; }                                                // máscara chapada (texto)
  a *= alfa; if(modo != 3 && modo != 0) {} o = vec4(mix(c, vec3(0.043,0.039,0.047), nevoa), a);
}"""
VS_LIN = """#version 330
in vec2 p; in vec2 a; in vec2 b; in float r; in vec4 cor; out vec2 v_p; flat out vec2 v_a; flat out vec2 v_b; flat out float v_r; flat out vec4 v_c;
void main(){ gl_Position = vec4(p.x/960.0-1.0, 1.0-p.y/540.0, 0.0, 1.0); v_p=p; v_a=a; v_b=b; v_r=r; v_c=cor; }"""
FS_LIN = """#version 330
in vec2 v_p; flat in vec2 v_a; flat in vec2 v_b; flat in float v_r; flat in vec4 v_c; out vec4 o;
""" + BAYER + """
void main(){ vec2 pa=v_p-v_a, ba=v_b-v_a; float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-4),0.0,1.0);
  float d=length(pa-ba*h)-v_r; float c=clamp(0.5-d,0.0,1.0); if(c<=0.0) discard; o=vec4(v_c.rgb, c*ret(v_c.a)); }"""
VS_MAL = """#version 330
uniform mat4 mvp; in vec3 pos; in vec3 nor; out vec3 v_n; out vec3 v_w; void main(){ gl_Position = mvp*vec4(pos,1.0); v_n=nor; v_w=pos; }"""
FS_MAL = """#version 330
in vec3 v_n; in vec3 v_w; out vec4 o; uniform vec3 luz, olho, c0, c1, c2; uniform float alfa, valor, borda, corte; uniform int chapado;
""" + BAYER + """
void main(){ if(v_w.y > corte) discard; vec3 n = chapado==1 ? normalize(cross(dFdx(v_w), dFdy(v_w))) : normalize(v_n);
  vec3 e = normalize(olho - v_w); if(dot(n,e) < 0.0) n = -n;
  float l = 0.12 + 0.75*max(dot(n, normalize(luz)),0.0); l += borda*pow(1.0-max(dot(n,e),0.0), 3.0); l *= valor;
  float k = clamp(l,0.0,1.0)*2.0; vec3 c = k<1.0 ? mix(c0,c1,ret(k)) : mix(c1,c2,ret(k-1.0)); o=vec4(c, alfa); }"""
VS_TELA = """#version 330
in vec2 pos; out vec2 v_uv; void main(){ gl_Position=vec4(pos,0.0,1.0); v_uv=pos*0.5+0.5; }"""
FS_FUNDO = """#version 330
in vec2 v_uv; out vec4 o; uniform float t, forca, dx; uniform vec3 c0, c1; uniform vec2 foco;
""" + BAYER + """
void main(){ vec2 p=vec2(v_uv.x*1.7778+dx, v_uv.y);
  float v = sin(p.x*3.1+t*0.35+sin(p.y*2.3-t*0.25)*1.6)+sin(p.y*3.7-t*0.22+sin(p.x*2.1+t*0.15)*1.8)+sin((p.x+p.y)*2.2+t*0.3+sin(p.x*4.0-t*0.5)*0.6);
  v = (v/3.0+1.0)*0.5; float d = length((v_uv-foco)*vec2(1.7778,1.0));
  float a = pow(v,1.6)*0.55*forca*(1.0-smoothstep(0.35,1.25,d)*0.75); o=vec4(mix(c0,c1,ret(a)),1.0); }"""
FS_POS = """#version 330
in vec2 v_uv; out vec4 o; uniform sampler2D tex, bri; uniform float t, brilho, grao, vinheta, escuro, faixas;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
void main(){ vec3 c=texture(tex,v_uv).rgb; c += texture(bri,v_uv).rgb*brilho;
  float d=length((v_uv-vec2(0.5,0.52))*vec2(1.25,1.0)); c*=1.0-vinheta*smoothstep(0.38,0.95,d);
  c += (h(v_uv*vec2(1920.0,1080.0)+fract(t*7.13)*91.7)-0.5)*grao; c*=1.0-escuro;
  if(v_uv.y<faixas || v_uv.y>1.0-faixas) c=vec3(0.0); o=vec4(clamp(c,0.0,1.0),1.0); }"""
FS_BORRA = """#version 330
in vec2 v_uv; out vec4 o; uniform sampler2D tex; uniform vec2 passo; uniform float piso;
void main(){ vec3 s=vec3(0.0); float w=0.0; for(int i=-7;i<=7;i++){ float g=exp(-float(i*i)/18.0); s+=max(texture(tex,v_uv+passo*float(i)).rgb-piso,0.0)*g; w+=g; } o=vec4(s/w,1.0); }"""
FS_NV12 = """#version 330
out float o; uniform sampler2D tex;
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec3 c;
  if(p.y<1080){ c=texelFetch(tex,ivec2(p.x,1079-p.y),0).rgb; o=(16.0+219.0*dot(c,vec3(0.2126,0.7152,0.0722)))/255.0; }
  else { int y=p.y-1080; int x=p.x/2; vec2 uv=vec2((float(x)*2.0+1.0)/1920.0, 1.0-(float(y)*2.0+1.0)/1080.0); c=texture(tex,uv).rgb; float Y=dot(c,vec3(0.2126,0.7152,0.0722));
    o = (p.x%2==0) ? (128.0+224.0*(c.b-Y)/1.8556)/255.0 : (128.0+224.0*(c.r-Y)/1.5748)/255.0; } }"""
FS_VIDEO = """#version 330
in vec2 v_uv; out vec4 o; uniform sampler2D tex; uniform vec4 rec; uniform float ganho, gama, sat, alfa;   // rec = x, y, w, h em 0..1, y para baixo
vec4 cat(float x){ return vec4(((-0.5*x+1.0)*x-0.5)*x, (1.5*x-2.5)*x*x+1.0, ((-1.5*x+2.0)*x+0.5)*x, (0.5*x-0.5)*x*x); }
float luma(vec2 q){ vec2 p=q*vec2(1920.0,1080.0)-0.5; vec2 f=fract(p); ivec2 b=ivec2(floor(p)); vec4 wx=cat(f.x), wy=cat(f.y); float s=0.0;
  for(int j=0;j<4;j++) for(int i=0;i<4;i++) s+=wx[i]*wy[j]*texelFetch(tex,clamp(b+ivec2(i-1,j-1),ivec2(0),ivec2(1919,1079)),0).r; return s; }
vec2 croma(vec2 q){ vec2 p=q*vec2(960.0,540.0)-0.5; vec2 f=fract(p); ivec2 b=ivec2(floor(p)); vec2 s=vec2(0.0);
  for(int j=0;j<2;j++) for(int i=0;i<2;i++){ ivec2 t=clamp(b+ivec2(i,j),ivec2(0),ivec2(959,539)); float w=(i==1?f.x:1.0-f.x)*(j==1?f.y:1.0-f.y); s+=w*vec2(texelFetch(tex,ivec2(t.x*2,1080+t.y),0).r, texelFetch(tex,ivec2(t.x*2+1,1080+t.y),0).r); } return s; }
vec3 amostra(vec2 q){ float Y=luma(q); vec2 uv=croma(q); float U=uv.x, V=uv.y;
  Y=(Y*255.0-16.0)/219.0; U=(U*255.0-128.0)/224.0; V=(V*255.0-128.0)/224.0; return vec3(Y+1.5748*V, Y-0.1873*U-0.4681*V, Y+1.8556*U); }
void main(){ vec2 q=vec2(rec.x+v_uv.x*rec.z, rec.y+(1.0-v_uv.y)*rec.w); vec3 c=clamp(amostra(q),0.0,1.0); float l=dot(c,vec3(0.2126,0.7152,0.0722));
  c=mix(vec3(l),c,sat); c=pow(clamp(c*ganho,0.0,1.0),vec3(1.0/gama)); o=vec4(c,alfa); }"""


class Leitor:
    """Lê um vídeo em quadros NV12 1920x1080 a FPS, numa thread, a partir de um segundo."""

    def __init__(self, arq, de, dur, filtro="", fps=FPS):
        vf = (filtro + "," if filtro else "") + f"fps={fps},scale={W}:{H}:flags=bicubic,format=nv12"
        self.p = subprocess.Popen([FF, "-v", "error", "-hwaccel", "cuda", "-ss", f"{max(0, de):.3f}", "-i", arq, "-t", f"{dur + 0.5:.3f}",
                                   "-an", "-vf", vf, "-f", "rawvideo", "-"], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, bufsize=0)
        self.n = W * H * 3 // 2
        self.fila = queue.Queue(maxsize=12)
        self.ultimo, self.i = None, -1
        self.vivo = True
        threading.Thread(target=self._ler, daemon=True).start()

    def _ler(self):
        while self.vivo:
            b = bytearray(self.n)
            v, k = memoryview(b), 0
            while k < self.n:
                r = self.p.stdout.readinto(v[k:])
                if not r:
                    self.fila.put(None)
                    return
                k += r
            self.fila.put(b)

    def quadro(self, i):
        """Quadro i (só anda para a frente); acabou o vídeo, repete o último."""
        while self.i < i:
            b = self.fila.get()
            if b is None:
                self.fila.put(None)
                self.i = i
                break
            self.ultimo, self.i = b, self.i + 1
        return self.ultimo

    def fechar(self):
        self.vivo = False
        self.p.kill()
        try:
            while True:
                self.fila.get_nowait()
        except queue.Empty:
            pass


class Motor:
    def __init__(self, amostras=4):
        self.g = g = moderngl.create_standalone_context()
        g.enable(moderngl.BLEND)
        g.depth_func = '<='                     # o arame da mesma malha passa por cima do corpo
        g.blend_func = moderngl.SRC_ALPHA, moderngl.ONE_MINUS_SRC_ALPHA, moderngl.ONE, moderngl.ONE
        prog = lambda v, f: g.program(vertex_shader=v, fragment_shader=f)
        self.pq, self.pl, self.pm = prog(VS_QUAD, FS_QUAD), prog(VS_LIN, FS_LIN), prog(VS_MAL, FS_MAL)
        self.pf, self.pp, self.pb = prog(VS_TELA, FS_FUNDO), prog(VS_TELA, FS_POS), prog(VS_TELA, FS_BORRA)
        self.pn, self.pv = prog(VS_TELA, FS_NV12), prog(VS_TELA, FS_VIDEO)
        tela = g.buffer(np.array([-1, -1, 1, -1, -1, 1, 1, 1], "f4").tobytes())
        self.tela = {p: g.vertex_array(p, [(tela, "2f", "pos")]) for p in (self.pf, self.pp, self.pb, self.pn, self.pv)}
        self.ms = g.framebuffer([g.renderbuffer((W, H), 4, samples=amostras, dtype="f2")], g.depth_renderbuffer((W, H), samples=amostras))
        self.t1 = g.texture((W, H), 4, dtype="f2")
        self.f1 = g.framebuffer([self.t1])
        self.tb = [g.texture((W // 4, H // 4), 4, dtype="f2") for _ in range(2)]
        self.fb = [g.framebuffer([x]) for x in self.tb]
        self.t2 = g.texture((W, H), 4)
        self.f2 = g.framebuffer([self.t2])
        self.tn = g.texture((W, H * 3 // 2), 1)
        self.fn = g.framebuffer([self.tn])
        for x in self.tb + [self.t1, self.t2]:
            x.repeat_x = x.repeat_y = False
        self.vq = g.buffer(reserve=6 * 6 * 4)
        self.aq = g.vertex_array(self.pq, [(self.vq, "4f 2f", "pos", "uv")])
        self.vl = g.buffer(reserve=1 << 20, dynamic=True)
        self.al = g.vertex_array(self.pl, [(self.vl, "2f 2f 2f 1f 4f", "p", "a", "b", "r", "cor")])
        self.cache, self.fontes, self.videos = {}, {}, {}
        self.dith, self.acento = 0.55, ACENTO
        self.pos = dict(brilho=0.55, grao=0.035, vinheta=0.75, escuro=0.0, faixas=0.0)
        self.camera((0, 2, -9), (0, 1, 0))

    # ---------- câmera ----------
    def camera(self, pos, alvo, fov=38.0, giro=0.0):
        p, a = np.array(pos, "f8"), np.array(alvo, "f8")
        f = a - p
        f /= np.linalg.norm(f)
        r = np.cross([0, 1, 0], f)
        r /= np.linalg.norm(r) + 1e-9
        u = np.cross(f, r)
        if giro:
            c, s = math.cos(giro), math.sin(giro)
            r, u = r * c + u * s, u * c - r * s
        self.cp, self.cf, self.cr, self.cu, self.ca = p, f, r, u, a
        self.F = (H / 2) / math.tan(math.radians(fov) / 2)
        n, z = 0.05, 200.0
        m = np.zeros((4, 4))
        m[0, :3], m[0, 3] = r * self.F / (W / 2), -(r @ p) * self.F / (W / 2)
        m[1, :3], m[1, 3] = u * self.F / (H / 2), -(u @ p) * self.F / (H / 2)
        m[2, :3], m[2, 3] = f * (z + n) / (z - n), -(f @ p) * (z + n) / (z - n) - 2 * z * n / (z - n)
        m[3, :3], m[3, 3] = f, -(f @ p)
        self.mvp = m

    def projetar(self, P):
        """(N, 3) -> px (N, 2) e profundidade (N,)."""
        d = np.asarray(P, "f8").reshape(-1, 3) - self.cp
        z = d @ self.cf
        zz = np.maximum(z, 1e-4)
        return np.stack([W / 2 + d @ self.cr / zz * self.F, H / 2 - d @ self.cu / zz * self.F], 1), z

    def escala(self, p):
        """Pixels por unidade do mundo no ponto p."""
        return self.F / max(0.05, float((np.asarray(p, "f8") - self.cp) @ self.cf))

    # ---------- peças ----------
    def fundo(self, t=0.0, forca=1.0, foco=(0.5, 0.45), c=None):
        p = self.pf
        p["t"], p["forca"], p["dx"], p["c0"], p["c1"], p["foco"], p["dith"] = t, forca, float(np.arctan2(self.cf[0], self.cf[2])) * 0.8, FUNDO, c or self.acento, foco, self.dith
        self.tela[p].render(moderngl.TRIANGLE_STRIP)

    def segmentos(self, A, B, c, px=2.0, alfa=1.0, some=None):
        """Segmentos A->B (N, 3). c: cor; px: espessura em pixel (número ou N); alfa: número ou N; some=(z0, z1): apaga na distância."""
        A, B = np.asarray(A, "f8").reshape(-1, 3), np.asarray(B, "f8").reshape(-1, 3)
        if not len(A):
            return
        za, zb = (A - self.cp) @ self.cf, (B - self.cp) @ self.cf
        ok = (za > 0.08) | (zb > 0.08)
        k = np.where(za < 0.08, (0.08 - za) / np.where(zb - za == 0, 1, zb - za), 0)[:, None]
        q = np.where(zb < 0.08, (0.08 - zb) / np.where(za - zb == 0, 1, za - zb), 0)[:, None]
        A, B = A + (B - A) * k, B + (A - B) * q
        a, za = self.projetar(A)
        b, zb = self.projetar(B)
        n = len(a)
        al = np.broadcast_to(np.asarray(alfa, "f8"), (n,)).copy()
        if some:
            al *= np.clip((some[1] - (za + zb) / 2) / (some[1] - some[0]), 0, 1)
        r = np.broadcast_to(np.asarray(px, "f8"), (n,)) / 2
        ok &= al > 0.004
        a, b, al, r = a[ok], b[ok], al[ok], r[ok]
        if not len(a):
            return
        d = b - a
        L = np.hypot(d[:, 0], d[:, 1])[:, None]
        d = np.where(L > 1e-6, d / np.maximum(L, 1e-6), [1.0, 0.0])
        nn = np.stack([-d[:, 1], d[:, 0]], 1)
        e = (r + 1.0)[:, None]
        c0, c1, c2, c3 = a - d * e - nn * e, a - d * e + nn * e, b + d * e - nn * e, b + d * e + nn * e
        C = np.empty((len(a), 4))
        C[:, :3] = c if np.ndim(c) == 1 else np.asarray(c)[ok]
        C[:, 3] = al
        base = np.concatenate([a, b, r[:, None], C], 1)
        v = np.stack([np.concatenate([p, base], 1) for p in (c0, c1, c2, c2, c1, c3)], 1).astype("f4")
        dados = v.tobytes()
        if len(dados) > self.vl.size:
            self.vl.orphan(len(dados) * 2)
        else:
            self.vl.orphan()
        self.vl.write(dados)
        self.pl["dith"] = self.dith
        self.al.render(moderngl.TRIANGLES, vertices=6 * len(a))

    def linhas(self, pts, c, px=2.0, alfa=1.0, prog=1.0, fecha=False, traco=None, some=None):
        """Polilinha que se desenha até a fração prog. traco=(cheio, vazio) em unidades do mundo."""
        P = np.asarray(pts, "f8").reshape(-1, 3)
        if fecha:
            P = np.concatenate([P, P[:1]])
        if len(P) < 2 or prog <= 0 or np.max(alfa) <= 0:
            return
        L = np.linalg.norm(np.diff(P, axis=0), axis=1)
        s = np.concatenate([[0], np.cumsum(L)])
        fim = s[-1] * cl(prog)
        em = lambda x: np.stack([np.interp(x, s, P[:, i]) for i in range(3)], -1)
        if traco:
            ini = np.arange(0, fim, traco[0] + traco[1])
            A, B = [], []
            for x in ini:
                xs = np.linspace(x, min(fim, x + traco[0]), 4)
                q = em(xs)
                A.append(q[:-1])
                B.append(q[1:])
            if A:
                self.segmentos(np.concatenate(A), np.concatenate(B), c, px, alfa, some)
            return
        cortes = np.concatenate([s[s < fim], [fim]])
        q = em(cortes)
        self.segmentos(q[:-1], q[1:], c, px, alfa, some)

    def pontos(self, P, c, px=3.0, alfa=1.0, some=None, mundo=None):
        """Pontos redondos. mundo: raio em unidades do mundo no lugar de px."""
        P = np.asarray(P, "f8").reshape(-1, 3)
        if not len(P):
            return
        if mundo is not None:
            _, z = self.projetar(P)
            px = np.maximum(1.0, 2 * mundo * self.F / np.maximum(z, 0.05))
        self.segmentos(P, P + 1e-6, c, px, alfa, some)

    def quad(self, tex, centro, tam, yaw=0.0, pitch=0.0, roll=0.0, modo=0, c0=None, c1=None, c2=None, alfa=1.0, valor=1.0, gama=1.0,
             janela=(0, 0, 1, 1), nevoa=0.0, dith=None, cantos=None):
        """Plano com textura no mundo. modo: 0 como é, 1 três tons reticulados, 2 máscara reticulada (valor = densidade), 3 máscara chapada."""
        if alfa <= 0.003:
            return
        if cantos is None:
            w, h = tam[0] / 2, tam[1] / 2
            cy, sy, cp, sp, cr, sr = math.cos(yaw), math.sin(yaw), math.cos(pitch), math.sin(pitch), math.cos(roll), math.sin(roll)
            q = np.array([[-w, -h, 0], [w, -h, 0], [-w, h, 0], [w, h, 0]], "f8")
            q = q @ np.array([[cr, sr, 0], [-sr, cr, 0], [0, 0, 1]])
            q = q @ np.array([[1, 0, 0], [0, cp, sp], [0, -sp, cp]])
            q = q @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
            cantos = q + np.asarray(centro, "f8")
        P = np.concatenate([np.asarray(cantos, "f8"), np.ones((4, 1))], 1) @ self.mvp.T
        uv = np.array([[0, 1], [1, 1], [0, 0], [1, 0]], "f8")
        v = np.concatenate([P, uv], 1)[[0, 1, 2, 2, 1, 3]].astype("f4")
        self.vq.write(v.tobytes())
        p = self.pq
        tex.use(0)
        p["tex"], p["modo"], p["alfa"], p["valor"], p["gama"], p["janela"], p["nevoa"] = 0, modo, alfa, valor, gama, tuple(janela), nevoa
        p["c0"], p["c1"], p["c2"] = c0 or (FUNDO if modo == 1 else OSSO), c1 or self.acento, c2 or OSSO
        p["dith"] = self.dith if dith is None else dith
        self.aq.render(moderngl.TRIANGLES)

    def tela_cheia(self, tex, **k):
        """Quad que cobre a tela (para placas e imagens por cima de tudo)."""
        d = 10.0
        c = self.cp + self.cf * d
        w, h = d * W / self.F / 2, d * H / self.F / 2
        r, u = self.cr * w, self.cu * h
        self.quad(tex, None, None, cantos=np.stack([c - r - u, c + r - u, c - r + u, c + r + u]), **k)

    def na_tela(self, tex, x, y, larg, **k):
        """Peça presa à tela: centro (x, y) e largura em pixels."""
        d = 10.0
        e = d / self.F
        alt = larg * tex.height / tex.width
        c = self.cp + self.cf * d + self.cr * (x - W / 2) * e - self.cu * (y - H / 2) * e
        r, u = self.cr * larg / 2 * e, self.cu * alt / 2 * e
        self.quad(tex, None, None, cantos=np.stack([c - r - u, c + r - u, c - r + u, c + r + u]), **k)

    def malha(self, vao, valor=1.0, c0=None, c1=None, c2=None, luz=(-0.5, 0.8, -0.7), borda=0.6, alfa=1.0, chapado=True, corte=1e9, modelo=None, limpa=True, prim=moderngl.TRIANGLES):
        """Malha sombreada em três tons reticulados, com teste de profundidade. modelo: matriz 4x4 (mundo)."""
        p = self.pm
        m = self.mvp if modelo is None else self.mvp @ modelo
        p["mvp"].write(m.T.astype("f4").tobytes())
        inv = np.linalg.inv(modelo) if modelo is not None else np.eye(4)
        olho = (inv @ np.append(self.cp, 1))[:3]
        lz = inv[:3, :3] @ np.asarray(luz, "f8")
        for k, v in dict(luz=tuple(lz), olho=tuple(olho), c0=c0 or FUNDO, c1=c1 or self.acento, c2=c2 or OSSO, alfa=alfa, valor=valor, borda=borda, corte=corte, chapado=int(chapado), dith=self.dith).items():
            p[k] = v
        self.g.enable(moderngl.DEPTH_TEST)
        if limpa:
            self._limpa_prof()
        vao.render(prim)
        self.g.disable(moderngl.DEPTH_TEST)

    def _limpa_prof(self):
        self.ms.color_mask = False, False, False, False
        self.ms.clear(depth=1.0)
        self.ms.color_mask = True, True, True, True
        self.ms.use()                        # sem isto a placa segue com a escrita de cor desligada

    def nova_malha(self, V, N=None):
        """V: (3*T, 3) triângulos soltos."""
        V = np.asarray(V, "f4").reshape(-1, 3)
        N = np.zeros_like(V) if N is None else np.asarray(N, "f4").reshape(-1, 3)
        b = self.g.buffer(np.concatenate([V, N], 1).astype("f4").tobytes())
        return self.g.vertex_array(self.pm, [(b, "3f 3f", "pos", "nor")])

    # ---------- texturas ----------
    def textura(self, im, suave=True):
        im = im.convert("RGBA")
        a = np.asarray(im).copy()
        x = self.g.texture(im.size, 4, a.tobytes())
        x.repeat_x = x.repeat_y = False
        if suave:
            x.build_mipmaps()
            x.filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR)
            x.anisotropy = 8.0
        else:
            x.filter = (moderngl.NEAREST, moderngl.NEAREST)
        return x

    def imagem(self, arq, trata=None, suave=True):
        """Imagem do disco, com cache. trata: função PIL -> PIL (recorte, máscara)."""
        k = ("img", arq, getattr(trata, "__name__", None), suave)
        if k not in self.cache:
            im = Image.open(arq).convert("RGBA")
            self.cache[k] = self.textura(trata(im) if trata else im, suave)
        return self.cache[k]

    def forma(self, nome, larg, alt, desenho, sup=2):
        """Máscara desenhada uma vez no PIL: desenho(draw, s) pinta com fill=255 num quadro larg x alt (escala s)."""
        k = ("forma", nome)
        if k not in self.cache:
            m = Image.new("L", (int(larg * sup), int(alt * sup)), 0)
            desenho(ImageDraw.Draw(m), sup)
            b = Image.new("RGBA", m.size, (255, 255, 255, 0))
            b.putalpha(m)
            self.cache[k] = self.textura(b)
        return self.cache[k]

    def fonte(self, nome, px):
        arq = {"impacto": "BigShouldersDisplay-Black.ttf", "frase": "Montserrat-ExtraBold.ttf", "mono": "IBMPlexMono-Regular.ttf", "monob": "IBMPlexMono-Bold.ttf"}[nome]
        k = (nome, px)
        if k not in self.fontes:
            self.fontes[k] = ImageFont.truetype(os.path.join(FONTES, arq), px)
        return self.fontes[k]

    def texto(self, s, fonte="mono", px=96, esp=0.0, alinha="center"):
        """Textura de texto (máscara). Usar com modo=3 ou modo=2. Devolve a textura."""
        k = ("txt", s, fonte, px, esp, alinha)
        if k not in self.cache:
            f = self.fonte(fonte, px)
            linhas = s.split("\n")
            larg = max(sum(f.getlength(ch) for ch in l) + esp * px * max(0, len(l) - 1) if esp else f.getlength(l) for l in linhas)
            a, d = f.getmetrics()
            alt = (a + d) * len(linhas)
            m = Image.new("L", (int(larg) + 8, int(alt) + 8), 0)
            dr = ImageDraw.Draw(m)
            for i, l in enumerate(linhas):
                lw = sum(f.getlength(ch) for ch in l) + esp * px * max(0, len(l) - 1) if esp else f.getlength(l)
                x = 4 + {"center": (larg - lw) / 2, "left": 0, "right": larg - lw}[alinha]
                if esp:
                    for ch in l:
                        dr.text((x, 4 + i * (a + d)), ch, font=f, fill=255)
                        x += f.getlength(ch) + esp * px
                else:
                    dr.text((x, 4 + i * (a + d)), l, font=f, fill=255)
            b = Image.new("RGBA", m.size, (255, 255, 255, 0))
            b.putalpha(m)
            self.cache[k] = self.textura(b)
        return self.cache[k]

    def rotulo(self, s, centro, alt, c=None, fonte="mono", px=72, esp=0.12, alfa=1.0, yaw=0.0, pitch=0.0, modo=3, valor=1.0, ancora="center"):
        """Texto num plano do mundo, com altura de linha em unidades."""
        x = self.texto(s, fonte, px, esp)
        n = s.count("\n") + 1
        h = alt * n
        w = h * x.width / x.height
        dx = {"center": 0, "left": w / 2, "right": -w / 2}[ancora]
        p = (centro[0] + dx * math.cos(yaw), centro[1], centro[2] + dx * math.sin(yaw))
        self.quad(x, p, (w, h), yaw=yaw, pitch=pitch, modo=modo, c0=c or OSSO, alfa=alfa, valor=valor)

    # ---------- ambiente ----------
    def grade(self, y=0.0, passo=2.0, alcance=26.0, op=0.16, c=None):
        """Chão em grade que some na distância."""
        k = int(alcance // passo) + 1
        cx, cz = round(self.ca[0] / passo) * passo, round(self.ca[2] / passo) * passo
        eixo = np.arange(-k, k + 1) * passo
        seg = np.linspace(-alcance, alcance, 27)
        X, S = np.meshgrid(eixo, np.arange(26), indexing="ij")
        X, S = X.ravel(), S.ravel()
        o = np.full(X.shape, y)
        A = np.concatenate([np.stack([cx + X, o, cz + seg[S]], 1), np.stack([cx + seg[S], o, cz + X], 1)])
        B = np.concatenate([np.stack([cx + X, o, cz + seg[S + 1]], 1), np.stack([cx + seg[S + 1], o, cz + X], 1)])
        m = (A + B) / 2
        al = op * np.clip(1 - np.hypot(m[:, 0] - self.ca[0], m[:, 2] - self.ca[2]) / alcance, 0, 1) ** 1.3
        self.segmentos(A, B, c or OSSO, 1.3, al)

    def cruzes(self, y=0.0, passo=4.0, alcance=20.0, op=0.5, tam=0.12):
        """Marcas de + nos cruzamentos da grade (do teste de dither)."""
        k = int(alcance // passo)
        e = np.arange(-k, k + 1) * passo
        X, Z = np.meshgrid(round(self.ca[0] / passo) * passo + e, round(self.ca[2] / passo) * passo + e)
        X, Z = X.ravel(), Z.ravel()
        al = op * np.clip(1 - np.hypot(X - self.ca[0], Z - self.ca[2]) / alcance, 0, 1)
        o = np.full(X.shape, y)
        self.segmentos(np.stack([X - tam, o, Z], 1), np.stack([X + tam, o, Z], 1), OSSO, 1.6, al)
        self.segmentos(np.stack([X, o, Z - tam], 1), np.stack([X, o, Z + tam], 1), OSSO, 1.6, al)

    def poeira(self, t, n=90, centro=(0, 2.5, 2), vao=(26, 8, 20), op=0.4, semente=0):
        i = np.arange(n) + semente
        h = lambda k: np.modf(np.abs(np.sin((i + k) * 127.1 + 311.7)) * 43758.5453)[0]
        P = np.stack([centro[0] + (h(0) - 0.5) * vao[0] + np.sin(t * 0.3 + i) * 0.3,
                      centro[1] + ((h(50) + t * 0.012 * (0.5 + h(9))) % 1 - 0.5) * vao[1], centro[2] + (h(99) - 0.5) * vao[2]], 1)
        self.pontos(P, OSSO, alfa=op * (0.25 + 0.75 * h(7)), mundo=0.018)

    def luz(self, centro, raio=5.0, c=None, op=0.35):
        """Halo reticulado virado para a câmera."""
        k = ("halo",)
        if k not in self.cache:
            y, x = np.mgrid[-1:1:256j, -1:1:256j]
            a = np.clip(1 - np.hypot(x, y), 0, 1) ** 2
            im = np.zeros((256, 256, 4), "u1")
            im[..., :3], im[..., 3] = 255, (a * 255).astype("u1")
            self.cache[k] = self.textura(Image.fromarray(im, "RGBA"))
        r, u = self.cr * raio, self.cu * raio
        p = np.asarray(centro, "f8")
        self.quad(self.cache[k], None, None, cantos=np.stack([p - r - u, p + r - u, p - r + u, p + r + u]), modo=2, c0=c or self.acento, valor=op)

    def cantoneiras(self, centro, tam, yaw=0.0, k=0.25, px=2.0, alfa=0.7, c=None):
        """Quatro cantos de moldura em volta de um cartão."""
        w, h = tam[0] / 2, tam[1] / 2
        cx = lambda u, v: (centro[0] + u * math.cos(yaw), centro[1] + v, centro[2] + u * math.sin(yaw))
        for su, sv in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            self.linhas([cx(su * (w - k), sv * h), cx(su * w, sv * h), cx(su * w, sv * (h - k))], c or OSSO, px, alfa)

    # ---------- vídeo de verdade ----------
    def video_tela(self, chave, arq, de, dur, i, rec=(0, 0, 1, 1), ganho=1.0, gama=1.0, sat=1.0, alfa=1.0, filtro=""):
        """Quadro i de um vídeo na tela inteira. rec = janela (x, y, w, h) em 0..1 da imagem."""
        b = self._quadro(chave, arq, de, dur, i, filtro)
        if b is None:
            return
        p = self.pv
        b.use(0)
        p["tex"], p["rec"], p["ganho"], p["gama"], p["sat"], p["alfa"] = 0, tuple(rec), ganho, gama, sat, alfa
        self.tela[p].render(moderngl.TRIANGLE_STRIP)

    def abrir_video(self, chave, arq, de, dur, filtro=""):
        """Abre o vídeo antes da hora: a thread já vai enchendo a fila e o corte não engasga."""
        if chave not in self.videos:
            x = self.g.texture((W, H * 3 // 2), 1)
            x.filter = (moderngl.LINEAR, moderngl.LINEAR)
            x.repeat_x = x.repeat_y = False
            self.videos[chave] = [Leitor(arq, de, dur, filtro), x, -1]

    def _quadro(self, chave, arq, de, dur, i, filtro=""):
        self.abrir_video(chave, arq, de, dur, filtro)
        v = self.videos[chave]
        if i != v[2]:
            q = v[0].quadro(i)
            if q is None:
                return None
            v[1].write(q)
            v[2] = i
        return v[1]

    def soltar(self, chave):
        if chave in self.videos:
            v = self.videos.pop(chave)
            v[0].fechar()
            v[1].release()

    # ---------- quadro e gravação ----------
    def desenhar(self, cena, t):
        self.ms.use()
        self.ms.clear(*FUNDO, 1.0, depth=1.0)
        self.pos.update(brilho=0.55, grao=0.035, vinheta=0.75, escuro=0.0, faixas=0.0)
        cena(self, t)
        self.finalizar(t)

    def finalizar(self, t):
        g = self.g
        g.copy_framebuffer(self.f1, self.ms)
        g.disable(moderngl.BLEND)
        p = self.pb
        if self.pos["brilho"] > 0:
            self.fb[0].use()
            self.t1.use(0)
            p["tex"], p["passo"], p["piso"] = 0, (4.0 / W, 0.0), 0.16
            self.tela[p].render(moderngl.TRIANGLE_STRIP)
            self.fb[1].use()
            self.tb[0].use(0)
            p["passo"], p["piso"] = (0.0, 4.0 / H), 0.0
            self.tela[p].render(moderngl.TRIANGLE_STRIP)
        self.f2.use()
        self.t1.use(0)
        self.tb[1].use(1)
        p = self.pp
        p["tex"], p["bri"], p["t"] = 0, 1, t % 97.0
        for k, v in self.pos.items():
            p[k] = v
        self.tela[p].render(moderngl.TRIANGLE_STRIP)
        g.enable(moderngl.BLEND)

    def foto(self):
        b = self.f2.read(components=3, alignment=1)
        return Image.frombytes("RGB", (W, H), b).transpose(Image.FLIP_TOP_BOTTOM)

    def folha(self, cena, dur, arq, n=9, col=3, larg=640, de=0.0):
        """Folha de contato: n quadros espalhados pela cena."""
        alt = larg * H // W
        lin = math.ceil(n / col)
        F = Image.new("RGB", (larg * col, alt * lin))
        for i in range(n):
            t = de + (dur - de) * (i + 0.5) / n
            self.desenhar(cena, t)
            F.paste(self.foto().resize((larg, alt), Image.LANCZOS), ((i % col) * larg, (i // col) * alt))
            ImageDraw.Draw(F).text(((i % col) * larg + 8, (i // col) * alt + 6), f"{t:.1f}", fill=(255, 220, 90))
        F.save(arq)

    maxrate, bf = "60M", 2

    def abrir_saida(self, arq, cq=17, audio=None):
        """Codificador na placa, recebendo NV12."""
        cmd = [FF, "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "nv12", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
        if audio:
            cmd += ["-i", audio, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "320k", "-shortest"]
        cmd += ["-c:v", "h264_nvenc", "-preset", "p5", "-tune", "hq", "-rc", "vbr", "-cq", str(cq), "-b:v", "0", "-maxrate", self.maxrate, "-bufsize", "120M",
                "-spatial-aq", "1", "-g", "120", "-bf", str(self.bf), "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv", "-movflags", "+faststart", arq]
        return subprocess.Popen(cmd, stdin=subprocess.PIPE, bufsize=0)

    def _nv12(self, buf):
        self.g.disable(moderngl.BLEND)
        self.fn.use()
        self.t2.use(0)
        self.pn["tex"] = 0
        self.tela[self.pn].render(moderngl.TRIANGLE_STRIP)
        self.g.enable(moderngl.BLEND)
        self.fn.read_into(buf, components=1, alignment=1)

    def gravar_quadros(self, desenha, n, arq, cq=17, audio=None):
        """desenha(i) monta o quadro i em self.f2. Três buffers em rodízio: a leitura da placa não trava o desenho."""
        tam = W * H * 3 // 2
        bufs = [self.g.buffer(reserve=tam) for _ in range(3)]
        saida = self.abrir_saida(arq, cq, audio)
        fila = queue.Queue(maxsize=8)

        def escrever():
            while True:
                b = fila.get()
                if b is None:
                    return
                saida.stdin.write(b)
        th = threading.Thread(target=escrever)
        th.start()
        ini = time.time()
        for i in range(n):
            desenha(i)
            self._nv12(bufs[i % 3])
            if i >= 2:
                fila.put(bufs[(i - 2) % 3].read())
        for i in range(max(0, n - 2), n):
            fila.put(bufs[i % 3].read())
        fila.put(None)
        th.join()
        saida.stdin.close()
        saida.wait()
        s = time.time() - ini
        return n / max(s, 1e-6)

    def gravar(self, cena, dur, arq, cq=16):
        return self.gravar_quadros(lambda i: self.desenhar(cena, i / FPS), round(dur * FPS), arq, cq)
