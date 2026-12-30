import sys, math
sys.path.insert(0, r'C:\Users\jhonata\Documents\canal-jonato\fluxo-video\motor25d')
from motor import *
from boneco import Boneco
m = Motor()
linhas = [('iara', ['idle', 'sing', 'scream', 'swim', 'swim_idle', 'emerge', 'grab', 'drown', 'reach', 'attack']),
          ('curupira', ['idle', 'walk', 'run', 'whistle', 'swap', 'rage', 'attack', 'drag', 'search', 'alert']),
          ('corpo_seco', ['idle', 'walk', 'planted', 'hug', 'attack', 'alert', 'search', 'root', 'rise', 'collapse']),
          ('hand-river', ['idle', 'show', 'hold', 'reach'] ), ('pesquisador', ['idle', 'walk', 'run', 'crouch', 'fall', 'swimidle']),
          ('capelobo', ['idle', 'walk', 'run', 'sniff', 'sleep', 'waitoutside', 'swipeattack', 'pounce'])]
B = {n: Boneco(m, n) for n, _ in linhas}
print('ossos iara', B['iara'].nomes)
def cena(m, t):
    m.camera((0, 1.0, -30), (0, -5.0, 0), 34)
    m.fundo(t, 0.2)
    for j, (n, cs) in enumerate(linhas):
        for i, c in enumerate(cs):
            fps, q = B[n].clipe(c)
            d = len(q) / fps
            B[n].pose(c, d * (0.15 + 0.7 * t), laco=False)
            x, y = -13 + i * 2.95, 2.0 - j * 3.05
            B[n].desenhar((x, y - 1.2, 0), alt=2.2, valor=0.8, yaw=0.35)
            m.rotulo(c, (x, y - 1.55, -0.2), 0.36, fonte='monob', px=60)
m.folha(cena, 1.0, 'teste4.png', n=2, col=1, larg=1900)
