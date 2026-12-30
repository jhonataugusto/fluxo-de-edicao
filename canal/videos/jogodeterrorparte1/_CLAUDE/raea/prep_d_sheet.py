import sys
from PIL import Image, ImageDraw
out=sys.argv[1]; fs=sys.argv[2:]
w=640; h=360; cols=3
rows=(len(fs)+cols-1)//cols
S=Image.new("RGB",(w*cols,h*rows),"black")
d=ImageDraw.Draw(S)
for i,f in enumerate(fs):
    im=Image.open(f).convert("RGB").resize((w,h))
    S.paste(im,((i%cols)*w,(i//cols)*h)); d.text(((i%cols)*w+5,(i//cols)*h+5),f,fill="yellow")
S.save(out)
