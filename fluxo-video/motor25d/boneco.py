"""Modelos do Umbriver dentro do motor25d: malha, esqueleto, animação e textura (.mesh .skel .skin .anim .tex).

    b = Boneco(m, "iara")
    b.pose("sing", t)                       # clipe e segundo (em laço)
    b.desenhar(centro=(0, 0, 0), alt=2.1, yaw=0.3)            # três tons reticulados, com a textura
    b.arame(centro, alt, yaw, OSSO, 1.2, 0.5)                  # só as arestas de frente
    b.ossos(centro, alt, yaw, OSSO)                             # octaedros, como no Blender
A frente do modelo olha para a câmera (z negativo) com yaw = 0. O x é espelhado porque o mundo do motor é de mão esquerda.
"""
import math
import os
import struct

import moderngl
import numpy as np

ASSETS = r"C:\Users\jhonata\Documents\umbriver-rust\assets"
VS = """#version 330
uniform mat4 mvp, modelo; in vec3 pos; in vec2 uv; out vec3 v_w; out vec2 v_uv; void main(){ vec4 w=modelo*vec4(pos,1.0); gl_Position=mvp*w; v_w=w.xyz; v_uv=uv; }"""
FS = """#version 330
in vec3 v_w; in vec2 v_uv; out vec4 o; uniform sampler2D tex; uniform vec3 luz, olho, c0, c1, c2; uniform float alfa, valor, borda, corta_y, corta_cima, usa_tex, gama, natural;
float bayer(vec2 p){ ivec2 q=ivec2(mod(p,8.0)); int v=0; for(int i=0;i<3;i++){ int bx=(q.x>>(2-i))&1, by=(q.y>>(2-i))&1; v+=((bx^by)*2+by)<<(2*i); } return (float(v)+0.5)/64.0; }
uniform float dith; float ret(float a){ float b=bayer(floor(gl_FragCoord.xy/2.0)); return mix(a, smoothstep(b-0.10,b+0.10,a), dith); }
void main(){ if(v_w.y<corta_y || v_w.y>corta_cima) discard; vec3 n=normalize(cross(dFdx(v_w),dFdy(v_w))); vec3 e=normalize(olho-v_w); if(dot(n,e)<0.0) n=-n;
  vec4 s=texture(tex,v_uv); if(s.a<0.4) discard; float lt=dot(s.rgb,vec3(0.299,0.587,0.114));
  float l=0.18+0.82*max(dot(n,normalize(luz)),0.0); l*=mix(0.6, pow(lt,gama)*2.2, usa_tex); float r=pow(1.0-max(dot(n,e),0.0),2.5)*borda; l=(l+r)*valor;
  float k=clamp(l,0.0,1.0)*2.0; vec3 c=k<1.0?mix(c0,c1,ret(k)):mix(c1,c2,ret(k-1.0)); vec3 nat=s.rgb*(0.35+0.95*max(dot(n,normalize(luz)),0.0))+r*c1*0.5; o=vec4(mix(c,nat,natural),alfa); }"""


def ler_malha(nome):
    b = open(os.path.join(ASSETS, nome + ".mesh"), "rb").read()
    _, nv = struct.unpack_from("<II", b, 4)
    v = np.frombuffer(b, "<f4", nv * 5, 12).reshape(nv, 5).astype("f8")
    p = 12 + nv * 20
    nt, = struct.unpack_from("<I", b, p)
    t = np.frombuffer(b, "<u4", nt * 3, p + 4).reshape(nt, 3).astype(int)
    return v[:, :3], v[:, 3:], t


class Boneco:
    progs = {}

    def __init__(self, m, nome, textura=None):
        self.m, self.nome = m, nome
        self.V, self.UV, self.T = ler_malha(nome)
        self.P = self.V.copy()
        if id(m) not in Boneco.progs:
            Boneco.progs[id(m)] = m.g.program(vertex_shader=VS, fragment_shader=FS)
        self.pr = Boneco.progs[id(m)]
        e = np.sort(np.concatenate([self.T[:, [0, 1]], self.T[:, [1, 2]], self.T[:, [2, 0]]]), axis=1)
        # vértices repetidos por costura de UV viram um só para as arestas
        _, uni = np.unique(np.round(self.V, 5), axis=0, return_inverse=True)
        uni = uni.reshape(-1)
        chave = np.sort(uni[e], axis=1)
        _, i = np.unique(chave, axis=0, return_index=True)
        self.E = e[i]
        self.tri_da_aresta = np.tile(np.arange(len(self.T)), 3)[i]
        self.ossos_n = None
        arq = os.path.join(ASSETS, nome + ".skel")
        if os.path.exists(arq):
            b = open(arq, "rb").read()
            n, = struct.unpack_from("<I", b, 8)
            p, self.nomes, self.pais, self.inv = 12, [], [], []
            for _ in range(n):
                pai, = struct.unpack_from("<i", b, p)
                k = b[p + 4]
                self.nomes.append(b[p + 5:p + 5 + k].decode())
                p += 5 + k
                self.inv.append(np.frombuffer(b, "<f4", 16, p).reshape(4, 4).T.astype("f8"))
                self.pais.append(pai)
                p += 64
            self.inv = np.array(self.inv)
            self.ossos_n = n
            b = open(os.path.join(ASSETS, nome + ".skin"), "rb").read()
            nv, = struct.unpack_from("<I", b, 8)
            s = np.frombuffer(b, "u1", nv * 8, 12).reshape(nv, 8)
            self.J, w = s[:, :4].astype(int), s[:, 4:].astype("f8")
            self.Pw = w / np.maximum(w.sum(1, keepdims=True), 1)
        self.clipes = {}
        self.G = None
        tx = textura or nome
        b = open(os.path.join(ASSETS, tx + ".tex"), "rb").read()
        lw, lh = struct.unpack_from("<II", b, 8)
        px = np.frombuffer(b, "u1", lw * lh * 4, 16).reshape(lh, lw, 4)[..., [2, 1, 0, 3]].copy()
        self.tex = m.g.texture((lw, lh), 4, px.tobytes())
        self.tex.filter = (moderngl.NEAREST, moderngl.NEAREST)
        self.vb = m.g.buffer(reserve=len(self.T) * 3 * 20, dynamic=True)
        self.va = m.g.vertex_array(self.pr, [(self.vb, "3f 2f", "pos", "uv")])
        self.alt = float(self.V[:, 1].max() - min(0, self.V[:, 1].min()))
        self.sujo = True

    def clipe(self, nome):
        if nome not in self.clipes:
            b = open(os.path.join(ASSETS, f"{self.nome}_{nome}.anim"), "rb").read()
            fps, _, nq, no = struct.unpack_from("<ffII", b, 8)
            j = np.frombuffer(b, "<f4", nq * no * 7, 24).reshape(nq, no, 7).astype("f8")
            self.clipes[nome] = (fps, j)
        return self.clipes[nome]

    def _local(self, clipe, t, laco):
        fps, j = self.clipe(clipe)
        n = len(j)
        x = max(0.0, t) * fps
        if laco:
            a, b, k = int(x) % n, (int(x) + 1) % n, x - int(x)
        else:
            a = min(int(x), n - 1)
            b, k = min(a + 1, n - 1), min(1.0, x - int(x)) if a < n - 1 else 0.0
        qa, qb = j[a, :, :4], j[b, :, :4]
        qb = np.where((qa * qb).sum(1, keepdims=True) < 0, -qb, qb)
        q = qa + (qb - qa) * k
        return q / np.linalg.norm(q, axis=1, keepdims=True), j[a, :, 4:] + (j[b, :, 4:] - j[a, :, 4:]) * k

    def pose(self, clipe, t, laco=True, outro=None, mistura=0.0):
        """Pose do clipe em t. outro=(clipe, t, laço) com mistura 0..1 cruza dois clipes."""
        q, tr = self._local(clipe, t, laco)
        if outro and mistura > 0:
            q2, t2 = self._local(*outro)
            q2 = np.where((q * q2).sum(1, keepdims=True) < 0, -q2, q2)
            q = q + (q2 - q) * mistura
            q /= np.linalg.norm(q, axis=1, keepdims=True)
            tr = tr + (t2 - tr) * mistura
        w, x, y, z = q.T
        n = len(q)
        L = np.zeros((n, 4, 4))
        L[:, 0, 0], L[:, 0, 1], L[:, 0, 2] = 1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)
        L[:, 1, 0], L[:, 1, 1], L[:, 1, 2] = 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)
        L[:, 2, 0], L[:, 2, 1], L[:, 2, 2] = 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)
        L[:, :3, 3], L[:, 3, 3] = tr, 1
        G = np.empty_like(L)
        for i in range(n):
            G[i] = L[i] if self.pais[i] < 0 else G[self.pais[i]] @ L[i]
        self.G = G
        M = G @ self.inv
        H = np.concatenate([self.V, np.ones((len(self.V), 1))], 1)
        self.P = np.einsum("vk,vkij,vj->vi", self.Pw, M[self.J][:, :, :3, :], H)
        self.sujo = True

    def matriz(self, centro, alt=None, yaw=0.0, pitch=0.0, roll=0.0):
        """Matriz modelo: escala para a altura pedida, espelha x, gira e põe os pés em `centro`."""
        s = (alt or self.alt) / self.alt
        cy, sy, cp, sp, cr, sr = math.cos(yaw), math.sin(yaw), math.cos(pitch), math.sin(pitch), math.cos(roll), math.sin(roll)
        R = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]]) @ np.array([[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]])
        M = np.eye(4)
        M[:3, :3] = R @ np.diag([-s, s, s])
        M[:3, 3] = centro
        return M

    def desenhar(self, centro=(0, 0, 0), alt=None, yaw=0.0, pitch=0.0, roll=0.0, valor=1.0, borda=0.5, alfa=1.0, tex=1.0, natural=0.0, c0=None, c1=None, c2=None,
                 luz=(-0.6, 0.9, -0.8), corta_y=-1e9, corta_cima=1e9, gama=0.75, limpa=True, M=None):
        from motor import FUNDO, OSSO
        m = self.m
        if self.sujo:
            d = np.concatenate([self.P[self.T.ravel()], self.UV[self.T.ravel()]], 1).astype("f4")
            self.vb.write(d.tobytes())
            self.sujo = False
        M = self.matriz(centro, alt, yaw, pitch, roll) if M is None else M
        p = self.pr
        p["mvp"].write(m.mvp.T.astype("f4").tobytes())
        p["modelo"].write(M.T.astype("f4").tobytes())
        self.tex.use(0)
        for k, v in dict(tex=0, luz=luz, olho=tuple(m.cp), c0=c0 or FUNDO, c1=c1 or m.acento, c2=c2 or OSSO, alfa=alfa, valor=valor, borda=borda, corta_y=corta_y, corta_cima=corta_cima,
                         usa_tex=tex, gama=gama, natural=natural, dith=m.dith).items():
            p[k] = v
        m.g.enable(moderngl.DEPTH_TEST)
        if limpa:
            m._limpa_prof()
        self.va.render(moderngl.TRIANGLES)
        m.g.disable(moderngl.DEPTH_TEST)

    def mundo(self, M):
        return self.P @ M[:3, :3].T + M[:3, 3]

    def arame(self, centro=(0, 0, 0), alt=None, yaw=0.0, c=None, px=1.2, alfa=0.6, pitch=0.0, roll=0.0, frente=True, corta_y=-1e9, corta_cima=1e9, M=None, parte=None):
        """Arestas da malha. frente: só as de triângulo virado para a câmera. parte: fração das arestas (0..1)."""
        from motor import OSSO
        M = self.matriz(centro, alt, yaw, pitch, roll) if M is None else M
        Q = self.mundo(M)
        E = self.E
        ok = np.ones(len(E), bool)
        if frente:
            t = self.T[self.tri_da_aresta]
            n = np.cross(Q[t[:, 1]] - Q[t[:, 0]], Q[t[:, 2]] - Q[t[:, 0]])
            ok &= ((self.m.cp - Q[t[:, 0]]) * n).sum(1) * -1 > 0
        ym = (Q[E[:, 0], 1] + Q[E[:, 1], 1]) / 2
        ok &= (ym > corta_y) & (ym < corta_cima)
        if parte is not None:
            ok &= (np.modf(np.abs(np.sin(np.arange(len(E)) * 12.9898)) * 43758.5)[0] < parte)
        self.m.segmentos(Q[E[ok, 0]], Q[E[ok, 1]], c or OSSO, px, alfa)

    def pontos_da_malha(self, M):
        return self.mundo(M)

    def ossos(self, centro=(0, 0, 0), alt=None, yaw=0.0, c=None, px=1.6, alfa=1.0, prog=1.0, M=None):
        """Ossos como octaedros (o jeito do Blender)."""
        from motor import OSSO
        M = self.matriz(centro, alt, yaw) if M is None else M
        J = (self.G[:, :3, 3]) @ M[:3, :3].T + M[:3, 3]
        A, B = [], []
        n = int(round(self.ossos_n * prog))
        for i in range(n):
            p = self.pais[i]
            if p < 0:
                continue
            a, b = J[p], J[i]
            d = b - a
            L = np.linalg.norm(d)
            if L < 1e-3:
                continue
            d /= L
            u = np.cross(d, [0, 0, 1.0])
            u = u / np.linalg.norm(u) if np.linalg.norm(u) > 1e-3 else np.array([1.0, 0, 0])
            v = np.cross(d, u)
            w = min(0.12 * L, 0.05 * (alt or self.alt))
            meio = a + d * L * 0.16
            r = [meio + u * w, meio + v * w, meio - u * w, meio - v * w]
            for k in range(4):
                A += [a, r[k], r[k]]
                B += [r[k], b, r[(k + 1) % 4]]
        if A:
            self.m.segmentos(np.array(A), np.array(B), c or OSSO, px, alfa)
        self.m.pontos(J[:n], c or OSSO, px=px * 3.2, alfa=alfa)
