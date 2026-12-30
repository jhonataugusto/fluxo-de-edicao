import sys, math, numpy as np
sys.path.insert(0, r'C:\Users\jhonata\Documents\canal-jonato\fluxo-video\motor25d')
from motor import *
def cena(m, t):
    a = -0.5 + t * 0.12
    m.camera((math.sin(a) * 9, 2.6, -math.cos(a) * 9), (0, 1.4, 0), 38)
    m.fundo(t, 0.9); m.grade(); m.cruzes(); m.poeira(t)
    m.luz((0, 1.6, 1.5), 5, op=0.4)
    im = m.imagem(r'C:\Users\jhonata\Documents\canal-jonato\videos\jogodeterrorparte5\imagens\iara-6 cabelo liso de franja, aprovada (12h01).png')
    m.quad(im, (-1.8, 1.6, 0), (2.3, 3.07), yaw=0.25)
    m.cantoneiras((-1.8, 1.6, 0), (2.5, 3.27), yaw=0.25)
    m.quad(im, (1.4, 1.6, 0.6), (2.3, 3.07), yaw=-0.2, modo=1, valor=1.7)
    m.linhas([(-3, 0.02, -1), (0, 0.02, -2), (3, 0.02, -1), (4, 1.5, 0)], OSSO, 4, prog=rampa(t, 0, 3))
    m.linhas([(-3, 0.4, -1), (3, 0.4, -1)], ERRO, 3, traco=(0.2, 0.12))
    m.rotulo("A DIAGONAL", (-1.8, 3.6, 0), 0.26, yaw=0.25)
    m.rotulo("IARA", (1.4, 3.7, 0.6), 0.9, fonte="impacto", px=300, esp=0, modo=2, valor=0.8, yaw=-0.2)
m = Motor()
m.folha(cena, 6, 'teste.png', n=4, col=2, larg=960)
import time
v = m.gravar(cena, 6.0, 'teste.mp4')
print(f'{v:.0f} quadros por segundo; 6 s de vídeo em {360 / v:.1f} s')
