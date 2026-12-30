"""Malha parada no motor25d: objeto de cenário do jogo (assets/scenery/<nome>.mesh com seus .tex) ou um .glb simples (trimesh).

    o = Objeto(m, "rem-canoe");  o = Objeto(m, glb=r"...\\raw.glb", sub=5)      # sub: divide cada triângulo em sub x sub
    o.desenhar(centro=(0, 0, 0), alt=2.0, yaw=0.3, arame=0.0)
O arame é feito na placa (coordenada baricêntrica): aguenta centenas de milhares de triângulos sem custo.
aperta=(eixo unitário, k): achata a malha na direção do eixo (k = 0 vira folha, 1 = volume inteiro).
"""
import io
import json
import math
import os
import struct

import moderngl
import numpy as np
from PIL import Image

CENARIO = r"C:\Users\jhonata\Documents\umbriver-rust\assets\scenery"
VS = """#version 330
uniform mat4 mvp, modelo; in vec3 pos; in vec2 uv; out vec3 v_w; out vec2 v_uv; out vec3 v_b;
void main(){ vec4 w=modelo*vec4(pos,1.0); gl_Position=mvp*w; v_w=w.xyz; v_uv=uv; v_b=vec3(0.0); v_b[gl_VertexID%3]=1.0; }"""
FS = """#version 330
in vec3 v_w; in vec2 v_uv; in vec3 v_b; out vec4 o; uniform sampler2D tex; uniform vec3 luz, olho, c0, c1, c2, ca;
uniform float alfa, valor, borda, corta_y, corta_cima, usa_tex, gama, natural, arame, corpo, esp, dith;
float bayer(vec2 p){ ivec2 q=ivec2(mod(p,8.0)); int v=0; for(int i=0;i<3;i++){ int bx=(q.x>>(2-i))&1, by=(q.y>>(2-i))&1; v+=((bx^by)*2+by)<<(2*i); } return (float(v)+0.5)/64.0; }
float ret(float a){ float b=bayer(floor(gl_FragCoord.xy/2.0)); return mix(a, smoothstep(b-0.10,b+0.10,a), dith); }
void main(){ if(v_w.y<corta_y || v_w.y>corta_cima) discard; vec3 n=normalize(cross(dFdx(v_w),dFdy(v_w))); vec3 e=normalize(olho-v_w); if(dot(n,e)<0.0) n=-n;
  vec4 s=texture(tex,v_uv); if(s.a<0.4) discard; float lt=dot(s.rgb,vec3(0.299,0.587,0.114));
  float dif=max(dot(n,normalize(luz)),0.0); float l=0.18+0.82*dif; l*=mix(0.6, pow(lt,gama)*2.2, usa_tex); float r=pow(1.0-max(dot(n,e),0.0),2.5)*borda; l=(l+r)*valor;
  float k=clamp(l,0.0,1.0)*2.0; vec3 c=k<1.0?mix(c0,c1,ret(k)):mix(c1,c2,ret(k-1.0)); vec3 nat=s.rgb*(0.35+0.95*dif)+r*c1*0.5; c=mix(c,nat*mix(1.0,valor,0.6),natural);
  vec3 d=fwidth(v_b); vec3 a3=smoothstep(vec3(0.0),d*esp,v_b); float w=(1.0-min(min(a3.x,a3.y),a3.z))*arame;
  float a=max(corpo,w); if(a<0.01) discard; o=vec4(mix(c,ca,w/max(a,0.001)*step(0.001,arame)*(corpo>0.0?w:1.0)),alfa*a); }"""


def _tex(g, arq):
    b = open(arq, "rb").read()
    lw, lh = struct.unpack_from("<II", b, 8)
    t = g.texture((lw, lh), 4, np.frombuffer(b, "u1", lw * lh * 4, 16).reshape(lh, lw, 4)[..., [2, 1, 0, 3]].tobytes())
    t.filter = (moderngl.NEAREST, moderngl.NEAREST)
    return t


class Objeto:
    progs, texs = {}, {}

    def __init__(self, m, nome=None, glb=None, sub=1, gira=0.0, centra=False):
        """gira: volta em torno de Y (radianos) já na carga. centra: põe o centro da base na origem."""
        self.m = m
        g = m.g
        if id(m) not in Objeto.progs:
            Objeto.progs[id(m)] = g.program(vertex_shader=VS, fragment_shader=FS)
        self.pr = Objeto.progs[id(m)]
        if glb:
            V, UV, T, partes = self._glb(glb)
        else:
            V, UV, T, partes = self._cena(nome)
        if gira:
            c, s = math.cos(gira), math.sin(gira)
            V = V @ np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]])
        if centra:
            V = V - [(V[:, 0].max() + V[:, 0].min()) / 2, V[:, 1].min(), (V[:, 2].max() + V[:, 2].min()) / 2]
        self.V, self.T = V, T
        self.alt = float(V[:, 1].max() - V[:, 1].min())
        self.vas = []
        for tex, tri in partes:
            A = np.concatenate([V, UV], 1)[T[tri]]                      # (n, 3, 5)
            if sub > 1:
                A = self._divide(A, sub)
            self.vas.append((tex, g.vertex_array(self.pr, [(g.buffer(A.astype("f4").tobytes()), "3f 2f", "pos", "uv")])))
        self.tris = sum(len(t) for _, t in partes) * sub * sub

    @staticmethod
    def _divide(A, n):
        i, j = np.meshgrid(np.arange(n + 1), np.arange(n + 1), indexing="ij")
        ok = i + j <= n
        w = np.stack([1 - (i + j) / n, i / n, j / n], -1)
        out = []
        for a in range(n):
            for b in range(n - a):
                tr = [(a, b), (a + 1, b), (a, b + 1)]
                out.append(np.einsum("kc,ncd->nkd", np.array([w[p] for p in tr]), A))
                if a + b < n - 1:
                    tr = [(a + 1, b), (a + 1, b + 1), (a, b + 1)]
                    out.append(np.einsum("kc,ncd->nkd", np.array([w[p] for p in tr]), A))
        return np.concatenate(out)

    def _cena(self, nome):
        b = open(os.path.join(CENARIO, nome + ".mesh"), "rb").read()
        _, nv = struct.unpack_from("<II", b, 4)
        v = np.frombuffer(b, "<f4", nv * 5, 12).reshape(nv, 5).astype("f8")
        p = 12 + nv * 20
        nt, = struct.unpack_from("<I", b, p)
        T = np.frombuffer(b, "<u4", nt * 3, p + 4).reshape(nt, 3).astype(int)
        p += 4 + nt * 12
        q, p, nomes = b[p], p + 1, []
        for _ in range(q):
            nomes.append(b[p + 1:p + 1 + b[p]].decode())
            p += 1 + b[p]
        qual = np.frombuffer(b, "u1", nt, p)
        partes = []
        for i, n in enumerate(nomes):
            k = (id(self.m), n)
            if k not in Objeto.texs:
                Objeto.texs[k] = _tex(self.m.g, os.path.join(CENARIO, n + ".tex"))
            if (qual == i).any():
                partes.append((Objeto.texs[k], np.nonzero(qual == i)[0]))
        return v[:, :3], v[:, 3:], T, partes

    def _glb(self, arq):
        f = open(arq, "rb").read()
        n, = struct.unpack_from("<I", f, 12)
        j = json.loads(f[20:20 + n])
        base = 28 + n
        tipo = {5125: ("<u4", 4), 5126: ("<f4", 4), 5123: ("<u2", 2)}
        qt = {"SCALAR": 1, "VEC2": 2, "VEC3": 3}

        def acc(i):
            a = j["accessors"][i]
            v = j["bufferViews"][a["bufferView"]]
            t, _ = tipo[a["componentType"]]
            x = np.frombuffer(f, t, a["count"] * qt[a["type"]], base + v.get("byteOffset", 0) + a.get("byteOffset", 0))
            return x.reshape(a["count"], -1)
        p = j["meshes"][0]["primitives"][0]
        V, UV, T = acc(p["attributes"]["POSITION"]).astype("f8"), acc(p["attributes"]["TEXCOORD_0"]).astype("f8"), acc(p["indices"]).reshape(-1, 3).astype(int)
        v = j["bufferViews"][j["images"][0]["bufferView"]]
        im = Image.open(io.BytesIO(f[base + v.get("byteOffset", 0):base + v.get("byteOffset", 0) + v["byteLength"]])).convert("RGBA")
        self.imagem = im
        return V, UV, T, [(self.m.textura(im), np.arange(len(T)))]

    def matriz(self, centro=(0, 0, 0), alt=None, yaw=0.0, pitch=0.0, roll=0.0, esc=None, aperta=None):
        s = esc if esc else (alt or self.alt) / self.alt
        cy, sy, cp, sp, cr, sr = math.cos(yaw), math.sin(yaw), math.cos(pitch), math.sin(pitch), math.cos(roll), math.sin(roll)
        R = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]]) @ np.array([[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]])
        A = R @ np.diag([-s, s, s])
        if aperta:
            e = np.asarray(aperta[0], "f8")
            A = (np.eye(3) - (1 - aperta[1]) * np.outer(e, e)) @ A
        M = np.eye(4)
        M[:3, :3] = A
        M[:3, 3] = centro
        return M

    def desenhar(self, centro=(0, 0, 0), alt=None, yaw=0.0, pitch=0.0, roll=0.0, esc=None, aperta=None, M=None, valor=1.0, borda=0.5, alfa=1.0, tex=1.0, natural=0.0,
                 c0=None, c1=None, c2=None, luz=(-0.6, 0.9, -0.8), corta_y=-1e9, corta_cima=1e9, gama=0.75, arame=0.0, corpo=1.0, esp=1.2, ca=None, limpa=True, troca_tex=None):
        """arame: força das arestas; corpo: 0 deixa só o arame. troca_tex: outra textura no lugar da original."""
        from motor import FUNDO, OSSO
        m, p = self.m, self.pr
        M = self.matriz(centro, alt, yaw, pitch, roll, esc, aperta) if M is None else M
        p["mvp"].write(m.mvp.T.astype("f4").tobytes())
        p["modelo"].write(M.T.astype("f4").tobytes())
        for k, v in dict(tex=0, luz=luz, olho=tuple(m.cp), c0=c0 or FUNDO, c1=c1 or m.acento, c2=c2 or OSSO, ca=ca or OSSO, alfa=alfa, valor=valor, borda=borda, corta_y=corta_y,
                         corta_cima=corta_cima, usa_tex=tex, gama=gama, natural=natural, arame=arame, corpo=corpo, esp=esp, dith=m.dith).items():
            p[k] = v
        m.g.enable(moderngl.DEPTH_TEST)
        if limpa:
            m._limpa_prof()
        for tx, va in self.vas:
            (troca_tex or tx).use(0)
            va.render(moderngl.TRIANGLES)
        m.g.disable(moderngl.DEPTH_TEST)
