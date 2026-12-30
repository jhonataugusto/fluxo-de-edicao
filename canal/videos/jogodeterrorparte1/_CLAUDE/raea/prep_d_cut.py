import cv2, numpy as np, sys
def largest(m):
    n,l,st,_=cv2.connectedComponentsWithStats(m.astype(np.uint8),8)
    if n<2: return m
    k=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); return l==k
def fill_holes(m, maxhole=None):
    # holes = bg components not touching border
    inv=(~m).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(inv,4)
    out=m.copy(); H,W=m.shape
    for i in range(1,n):
        x,y,w,h,a=st[i]
        touches = x==0 or y==0 or x+w==W or y+h==H
        if not touches and (maxhole is None or a<maxhole): out[l==i]=True
    return out
def border_flood(cand):
    n,l,st,_=cv2.connectedComponentsWithStats(cand.astype(np.uint8),4)
    ids=set(np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])))-{0}
    return np.isin(l,list(ids))
def soldier(src,out):
    a=cv2.imread(src)[200:800,520:1200].astype(int)
    b,g,r=a[...,0],a[...,1],a[...,2]; mx=a.max(2); mn=a.min(2); lum=(r*0.3+g*0.59+b*0.11)
    cand=((mx-mn<12)&(lum>40)&(lum<100)) | ((r-g>25)&(lum<110)&(mx-mn<90)) | ((g-r>25)&(lum<110))
    bg=border_flood(cand)
    m=~bg
    m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))>0
    m=largest(m); m=fill_holes(m,4000)
    rgba=np.dstack([a.astype(np.uint8),(m*255).astype(np.uint8)])
    cv2.imwrite(out,rgba)
def white(src,box,out,thr=236):
    x0,y0,x1,y1=box
    a=cv2.imread(src)[y0:y1,x0:x1].astype(int)
    mn=a.min(2); mx=a.max(2)
    cand=(mn>thr)&(mx-mn<14)
    bg=border_flood(cand)
    # big white gaps inside are background too
    inner=cand&~bg
    n,l,st,_=cv2.connectedComponentsWithStats(inner.astype(np.uint8),4)
    for i in range(1,n):
        if st[i,cv2.CC_STAT_AREA]>250: bg|=(l==i)
    m=~bg
    m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))>0
    m=largest(m)
    rgba=np.dstack([a.astype(np.uint8),(m*255).astype(np.uint8)])
    cv2.imwrite(out,rgba)
if __name__=="__main__":
    soldier('u7f_37.png','cut_soldado.png')
    white('u8f_6.5.png',(280,215,750,815),'cut_pesq.png')
    white('u8_24.png',(370,90,1080,1010),'cut_cape.png')
