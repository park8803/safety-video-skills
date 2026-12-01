# 사용: python3 chroma_key_seq.py <폴더>  (<폴더>/dv/r*.png 연속 프레임 → <폴더>/dance/d0001.png…, 모든 프레임을 같은 크기로 자름)
# 프레임 풀기 예: ffmpeg -i dance.mp4 -vf fps=24 <폴더>/dv/r%04d.png
import sys,glob,numpy as np
from PIL import Image, ImageFilter
S=sys.argv[1]
fs=sorted(glob.glob(S+'/dv/r*.png'))
# find union bbox
boxes=[]
def key(f):
    im=np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
    r,g,b=im[...,0],im[...,1],im[...,2]
    d=g-np.maximum(r,b); a=np.clip(1-(d-25)/60,0,1)
    g2=np.minimum(g,np.maximum(r,b)+5)
    o=Image.fromarray(np.dstack([r,g2,b,a*255]).astype(np.uint8),'RGBA')
    al=o.split()[3].filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8)); o.putalpha(al); return o
outs=[key(f) for f in fs]
for o in outs: boxes.append(o.split()[3].point(lambda v:255 if v>40 else 0).getbbox())
x0=min(b[0] for b in boxes)-10;y0=min(b[1] for b in boxes)-10;x1=max(b[2] for b in boxes)+10;y1=max(b[3] for b in boxes)+6
print(x0,y0,x1,y1)
for i,o in enumerate(outs): o.crop((x0,max(y0,0),x1,min(y1,1080))).save(S+'/dance/d%04d.png'%(i+1))
print(len(outs))
