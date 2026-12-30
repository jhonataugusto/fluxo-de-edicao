import cv2,numpy as np
from cut import largest
OUT="C:/Users/jhonata/Documents/canal-jonato/videos/jogodeterrorparte1/_CLAUDE/raea/media/d/"
OSSO=np.array([218,228,233]); FUNDO=np.array([12,10,11])  # BGR
def load(f):
    a=cv2.imread(f,cv2.IMREAD_UNCHANGED); return a[...,:3].copy(), a[...,3]>0
def tight(img,m,pad=6):
    ys,xs=np.nonzero(m); y0,y1,x0,x1=max(ys.min()-pad,0),ys.max()+pad+1,max(xs.min()-pad,0),xs.max()+pad+1
    return img[y0:y1,x0:x1], m[y0:y1,x0:x1]
def xerox(img,m,name,ts=(0.60,0.64,0.56),scale=1.0,ref=None):
    if scale!=1.0:
        img=cv2.resize(img,None,fx=scale,fy=scale,interpolation=cv2.INTER_CUBIC)
        m=cv2.resize(m.astype(np.uint8)*255,None,fx=scale,fy=scale,interpolation=cv2.INTER_LINEAR)>127
    L=cv2.GaussianBlur(cv2.cvtColor(img,cv2.COLOR_BGR2GRAY).astype(float),(0,0),1.0)
    p5,p95=np.percentile(L[m if ref is None else ref],[5,95]); n=np.clip((L-p5)/(p95-p5+1e-6),0,1)
    edge=m & ~cv2.erode(m.astype(np.uint8),np.ones((3,3),np.uint8),iterations=1).astype(bool)
    for k,t in enumerate(ts):
        rng=np.random.default_rng(k+7); noise=cv2.GaussianBlur(rng.normal(0,1,m.shape),(0,0),0.8)*0.10
        os_=((n+noise)>t)|edge
        rgb=np.where(os_[...,None],OSSO,FUNDO).astype(np.uint8)
        cv2.imwrite(f"{OUT}{name}_{k}.png",np.dstack([rgb,(m*255).astype(np.uint8)]))
def silhouette(m,name,scale=1.0):
    if scale!=1.0: m=cv2.resize(m.astype(np.uint8)*255,None,fx=scale,fy=scale,interpolation=cv2.INTER_LINEAR)>127
    rgb=np.zeros(m.shape+(3,),np.uint8); rgb[:]=(6,5,5)
    cv2.imwrite(f"{OUT}{name}.png",np.dstack([rgb,(m*255).astype(np.uint8)]))

# soldado
img,m=load('sold_nobone.png')
m[355:395,:205]=False; m[158:190,245:340]&=False
m[150:200,300:345]=False
m=largest(m); img,m=tight(img,m); xerox(img,m,'soldado'); print('soldado',m.shape)
# capelobo: tira o cursor branco
img,m=load('cut_cape.png')
w=(img.min(2)>225)&m
n,l,st,_=cv2.connectedComponentsWithStats(w.astype(np.uint8),8)
fix=np.zeros_like(m)
for i in range(1,n):
    if st[i,4]<600: fix|=(l==i)
fix=cv2.dilate(fix.astype(np.uint8),np.ones((5,5),np.uint8))
img=cv2.inpaint(img,fix,5,cv2.INPAINT_TELEA)
img,m=tight(img,m); xerox(img,m,'cape'); print('cape',m.shape)
# pesquisador em partes (braços giram no ombro)
img,m=load('cut_pesq.png')
H,W=m.shape; yy,xx=np.mgrid[:H,:W]
bE=m&(xx<185)&(yy<172); bD=m&(xx>291)&(yy<174); corpo=m&~bE&~bD
print('pesq',m.shape)
for nm,mm in [('pesq_corpo',corpo),('pesq_bracoE',bE),('pesq_bracoD',bD)]:
    xerox(img,mm,nm,ts=(0.48,0.52,0.44),ref=m)  # mesmo quadro: as partes se encaixam nas coordenadas originais
    silhouette(mm,nm+'_sil')
