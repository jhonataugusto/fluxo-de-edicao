import cv2,numpy as np
from xerox import xerox, OUT
a=cv2.imread('cut_soldado2.png',cv2.IMREAD_UNCHANGED)
a=cv2.resize(a,None,fx=0.5,fy=0.5,interpolation=cv2.INTER_AREA)
img=a[...,:3]; m=a[...,3]>127
H,W=m.shape; yy,xx=np.mgrid[:H,:W]
# lado esquerdo da tela: braço direito do soldado. Corte pela reta (200,120)-(172,330)
side=(xx-200)*(330-120)-(yy-120)*(172-200)  # <0 = esquerda da reta
arm=m&(side<0)&(yy<430)
# cotovelo: reta perpendicular ao braço passando por (128,262)
d=np.array([-73,118.]); d/=np.linalg.norm(d)
proj=(xx-128)*d[0]+(yy-262)*d[1]
fore=arm&(proj>0); upper=arm&~fore; body=m&~arm
ys,xs=np.nonzero(arm); print('arm bbox',xs.min(),xs.max(),ys.min(),ys.max())
ys,xs=np.nonzero(fore); i=np.argmax(ys); print('hand',xs[i],ys[i])
for nm,mm in [('sold_corpo',body),('sold_braco',upper),('sold_antebraco',fore)]:
    xerox(img,mm,nm,ts=(0.50,0.54,0.46),ref=m)
xerox(img,m,'soldado',ts=(0.50,0.54,0.46))
v=np.zeros((H,W,3),np.uint8); v[body]=(90,90,90); v[upper]=(0,200,0); v[fore]=(0,0,255)
cv2.circle(v,(190,150),4,(255,255,0),-1); cv2.circle(v,(128,262),4,(255,255,0),-1)
cv2.imwrite('parts.png',v)
