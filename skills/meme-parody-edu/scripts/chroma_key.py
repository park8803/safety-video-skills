# 사용: python3 chroma_key.py 입력.png 출력.png  (초록 배경 제거 + 초록 번짐 제거 + 여백 자르기)
import sys, numpy as np
from PIL import Image, ImageFilter
src,dst=sys.argv[1],sys.argv[2]
im=np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
r,g,b=im[...,0],im[...,1],im[...,2]
d=g-np.maximum(r,b)  # greenness
a=np.clip(1-(d-25)/60,0,1)
# despill
g2=np.where(d>0,np.maximum(r,b)+np.clip(d,0,0)*0,g)
g2=np.minimum(g,np.maximum(r,b)+5)
out=np.dstack([r,g2,b,a*255]).astype(np.uint8)
o=Image.fromarray(out,'RGBA')
al=o.split()[3].filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
o.putalpha(al)
bb=al.point(lambda v:255 if v>20 else 0).getbbox()
o=o.crop((max(bb[0]-10,0),max(bb[1]-10,0),min(bb[2]+10,o.width),min(bb[3]+10,o.height)))
o.save(dst); print(dst,o.size)
