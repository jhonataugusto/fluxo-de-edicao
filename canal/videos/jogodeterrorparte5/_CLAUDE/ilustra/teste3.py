import sys, math, numpy as np, time
sys.path.insert(0, r'C:\Users\jhonata\Documents\canal-jonato\fluxo-video\motor25d')
from motor import *
from boneco import Boneco
from objeto import Objeto
m = Motor()
raw = Objeto(m, glb=r'D:\3dengine-work\criaturas\iara\raw.glb', sub=5)
print('raw', raw.alt, raw.tris)
nomes = ['rem-canoe', 'lob-mascara2', 'lob-mascara2-p1', 'lob-mascara2-p4', 'kit-embauba', 'kit-arvorefina', 'kit-sumauma', 'prop-pegadas', 'prop-caderno', 'lob-barco', 'lob-fogueira', 'hand-water', 'item-1', 'lob-radio', 'scene-tapera', 'kit-igapo', 'kit-paxiuba']
O = {n: Objeto(m, n) for n in nomes}
for n, o in O.items(): print(n, 'tris', o.tris, 'min', o.V.min(0).round(2), 'max', o.V.max(0).round(2))
ps = Boneco(m, 'pesquisador')
print('pesq', ps.alt)
def cena(m, t):
    if t < 2:
        m.camera((0, 1.6, -9), (0, 1.1, 0), 40)
        m.fundo(t, 0.4); m.grade()
        for i, (yaw, k) in enumerate([(0, 0), (0.8, 0), (0, 1), (0.8, 2)]):
            x = -4.2 + i * 2.8
            if k == 0: raw.desenhar((x, 0, 0), yaw=yaw)
            elif k == 1: raw.desenhar((x, 0, 0), yaw=yaw, natural=1.0)
            else: raw.desenhar((x, 0, 0), yaw=yaw, arame=0.8, corpo=0.0)
        ps.pose('walk', t); ps.desenhar((5.4, 0, -1), yaw=0)
    else:
        m.camera((0, 4, -14), (0, 1.6, 0), 42)
        m.fundo(t, 0.4); m.grade()
        for i, n in enumerate(nomes):
            o = O[n]; tam = (o.V.max(0) - o.V.min(0)).max()
            o.desenhar((-8 + (i % 9) * 2.0, 0 if i < 9 else 3.2, 0 if i < 9 else 1), esc=1.7 / tam)
m.folha(cena, 4, 'teste3.png', n=2, col=1, larg=1600)
t0 = time.time()
for i in range(60): m.desenhar(cena, 1.0)
m.g.finish(); print('ms por quadro (5 malhas de 482 mil)', (time.time() - t0) / 60 * 1000)
