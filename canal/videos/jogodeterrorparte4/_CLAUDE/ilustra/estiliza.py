# print de um monstro (PNG com alfa) -> figura no estilo do #3: tons de osso em 4 faixas + linhas das facetas, recortada
# uso: python estiliza.py entrada.png saida_base  -> saida_base.png (cheia) e saida_base_linha.png (só traço, para as cópias de plasma)
import sys, cv2, numpy as np
FUNDO, OSSO = np.array([12, 10, 11], float), np.array([218, 228, 233], float)  # BGR
a = cv2.imread(sys.argv[1], cv2.IMREAD_UNCHANGED); al = a[:, :, 3]
ys, xs = np.where(al > 10); a = a[ys.min() - 8:ys.max() + 9, xs.min() - 8:xs.max() + 9]; al = a[:, :, 3]
g = cv2.cvtColor(a[:, :, :3], cv2.COLOR_BGR2GRAY).astype(float) / 255
g = cv2.bilateralFilter((g * 255).astype(np.uint8), 7, 40, 7).astype(float) / 255
q = np.clip(np.floor(g * 1.6 * 4) / 3, 0, 1)                     # 4 faixas chapadas
cor = FUNDO + (OSSO - FUNDO) * (0.14 + 0.8 * q)[..., None]
bord = cv2.Canny((g * 255).astype(np.uint8), 30, 80)               # linhas das facetas
sil = cv2.morphologyEx((al > 128).astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8))  # contorno
lin = np.maximum(bord > 0, sil > 0)
lin = cv2.dilate(lin.astype(np.uint8), np.ones((2, 2), np.uint8)) > 0
out = np.dstack([np.where(lin[..., None], OSSO, cor), al]).astype(np.uint8)
cv2.imwrite(sys.argv[2] + ".png", out)
so = np.dstack([np.full(al.shape + (3,), 255, np.uint8), np.where(lin & (al > 60), 255, 0).astype(np.uint8)])
cv2.imwrite(sys.argv[2] + "_linha.png", so)
print(sys.argv[2], out.shape)
