import sys,glob,os
from PIL import Image, ImageDraw
d=sys.argv[1]; cols=int(sys.argv[2]) if len(sys.argv)>2 else 2
fs=sorted(glob.glob(os.path.join(d,'*.png'))); fs=[f for f in fs if not f.endswith('_mont.png')]
W,H=960,540; rows=(len(fs)+cols-1)//cols
m=Image.new('RGB',(W*cols,H*rows),(40,40,40))
for i,f in enumerate(fs):
  im=Image.open(f).convert('RGB').resize((W,H)); dr=ImageDraw.Draw(im)
  # área segura 5% e faixa de baixo (85%)
  dr.rectangle([W*0.05,H*0.05,W*0.95,H*0.95],outline=(0,255,255)); dr.line([0,H*0.85,W,H*0.85],fill=(255,0,255))
  dr.text((6,6),os.path.basename(f),fill=(255,255,0))
  m.paste(im,((i%cols)*W,(i//cols)*H))
o=os.path.normpath(d)+'_mont.png'; m.save(o); print(o)
