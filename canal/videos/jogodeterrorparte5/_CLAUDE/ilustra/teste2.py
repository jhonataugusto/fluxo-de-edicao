import sys, math, numpy as np, time
sys.path.insert(0, r'C:\Users\jhonata\Documents\canal-jonato\fluxo-video\motor25d')
from motor import *
from boneco import Boneco
m = Motor()
b = {n: Boneco(m, n) for n in ('iara', 'curupira', 'corpo_seco', 'capelobo', 'ipupiara', 'hand-river')}
print({k: (round(v.alt, 2), len(v.T), v.ossos_n) for k, v in b.items()})
def cena(m, t):
    m.camera((math.sin(t * .1 - .3) * 10, 2.4, -math.cos(t * .1 - .3) * 10), (0, 1.2, 0), 40)
    m.fundo(t, 0.45); m.grade(); m.poeira(t); m.luz((0, 1.5, 2), 6, op=0.35)
    b['iara'].pose('sing', t); b['iara'].desenhar((-3.6, 0, 0), yaw=0.2)
    b['curupira'].pose('idle', t); b['curupira'].desenhar((-1.6, 0, 0))
    b['corpo_seco'].pose('walk', t); b['corpo_seco'].desenhar((0.4, 0, 0), natural=1.0)
    b['capelobo'].pose('idle', t); b['capelobo'].arame((2.4, 0, 0))
    b['iara'].pose('scream', t); b['iara'].desenhar((4.4, 0, 0), alfa=.25); b['iara'].ossos((4.4, 0, 0), c=OSSO)
    b['hand-river'].pose('show', t); b['hand-river'].desenhar((0.4, 0, -4), alt=1.2)
m.folha(cena, 4, 'teste2.png', n=2, col=1, larg=1600)
t0 = time.time()
for i in range(120): m.desenhar(cena, i / 60)
m.g.finish(); print('ms por quadro', (time.time() - t0) / 120 * 1000)
