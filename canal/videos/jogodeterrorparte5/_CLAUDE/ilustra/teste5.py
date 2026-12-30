import sys
sys.path.insert(0, r'C:\Users\jhonata\Documents\canal-jonato\fluxo-video\motor25d')
from motor import *
from objeto import Objeto
m = Motor()
nomes = ['scene-rubbertappershack', 'scene-flourhouse', 'scene-missionchurchruin', 'scene-companyhouse', 'scene-watchtower', 'scene-forestlocomotive', 'scene-strandeddredge', 'scene-fallenradioantenna', 'scene-riversidevillage', 'scene-goldmine',
         'scene-airstrip', 'scene-boilingwell', 'scene-tappercemetery', 'scene-jaguarden', 'scene-militarycamp', 'scene-refininglab', 'scene-sawmill', 'scene-chairigapo', 'lob-tenda', 'pedra-vantagem-1', 'pedra-vantagem-2', 'pedra-vantagem-3', 'pedra-vantagem-4', 'pedra-vantagem-5']
O = {n: Objeto(m, n, centra=True) for n in nomes}
def cena(m, t):
    m.camera((0, 13, -17), (0, 0.4, 0), 40)
    m.fundo(t, 0.2)
    for i, n in enumerate(nomes):
        o = O[n]; tam = (o.V.max(0) - o.V.min(0)).max()
        x, z = -7.5 + (i % 6) * 3.0, 4.5 - (i // 6) * 3.0
        o.desenhar((x, 0, z), esc=2.4 / tam, valor=0.75, yaw=0.4)
        m.rotulo(n.replace('scene-', ''), (x, -0.4, z - 1.3), 0.34, fonte='monob', px=60)
m.folha(cena, 1.0, 'teste5.png', n=1, col=1, larg=1800)
