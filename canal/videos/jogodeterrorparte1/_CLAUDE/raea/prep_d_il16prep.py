import cv2,numpy as np
D="C:/Users/jhonata/Documents/canal-jonato/videos/jogodeterrorparte1/_CLAUDE/raea/media/d/"
def rd(f): return cv2.imread(D+f,cv2.IMREAD_UNCHANGED)
corpo=rd('pesq_corpo_sil.png')[...,3]; bE=rd('pesq_bracoE_sil.png')[...,3]; bD=rd('pesq_bracoD_sil.png')[...,3]
H,W=corpo.shape
def rot(m,c,ang): return cv2.warpAffine(m,cv2.getRotationMatrix2D(c,ang,1),(W,H),flags=cv2.INTER_LINEAR)
A=78
rE=rot(bE,(185,125),A); rD=rot(bD,(291,128),-A)
m=np.maximum(corpo,np.maximum(rE,rD))
# mão direita (lado direito da tela): ponta do braço girado
ys,xs=np.nonzero(rD>127); i=np.argmax(ys); print('mao',xs[i],ys[i])
rgb=np.zeros((H,W,3),np.uint8); rgb[:]=(6,5,5)
cv2.imwrite(D+'pesq_costas_sil.png',np.dstack([rgb,m]))
mb=m>127
rim=mb & ~np.roll(mb,-4,axis=1)  # borda direita
rim=mb & ~np.roll(mb,-3,axis=1)  # só a borda direita, fina
rim=cv2.GaussianBlur(rim.astype(np.float32),(0,0),1.2)
rgb2=np.zeros((H,W,3),np.uint8); rgb2[:]=(46,100,200) # BGR do acento
cv2.imwrite(D+'pesq_costas_rim.png',np.dstack([rgb2,(np.clip(rim*1.6,0,1)*255).astype(np.uint8)]))
# placas noturnas: alfa pela luminância (preto vira transparente)
def plate(src,box,name,gain=3.0,blur=0):
    a=cv2.imread(src); h,w=a.shape[:2]; x0,y0,x1,y1=[int(v) for v in (box[0]*w,box[1]*h,box[2]*w,box[3]*h)]
    c=a[y0:y1,x0:x1]
    if blur: c=cv2.GaussianBlur(c,(0,0),blur)
    L=cv2.cvtColor(c,cv2.COLOR_BGR2GRAY).astype(float)/255
    al=np.clip((L-0.03)*gain,0,1)
    cv2.imwrite(D+name,np.dstack([c,(al*255).astype(np.uint8)])); print(name,c.shape)
plate('n_185.png',(0.03,0.0,0.46,0.78),'noite_fundo.png',gain=4)
plate('n_204.png',(0.0,0.07,0.30,0.72),'noite_folhas_esq.png',gain=5)
plate('n_210.png',(0.68,0.0,0.975,0.62),'noite_tronco_dir.png',gain=5)
plate('n_180.png',(0.0,0.55,0.38,1.0),'noite_chao.png',gain=3)
