import sys,os;sys.path.insert(0,'/home/claude/work');sys.path.insert(0,'/home/claude/work/rc');os.chdir('/home/claude/work')
import numpy as np,pickle
from hands import headof,D8
from PIL import Image
H={i:np.asarray(headof(d)).copy() for i,d in enumerate(D8)}
if __name__=='__main__':
    from util import *
    import attack as AT
    S=Image.new('RGB',(8*300,300))
    for i in range(8):
        h=H[i];ys,xs=np.where(h[...,3]>0);print(i,h.shape,ys.min(),ys.max(),xs.min(),xs.max())
        im=Image.new('RGBA',(h.shape[1],h.shape[0]),(120,130,150,255));im.alpha_composite(Image.fromarray(h));S.paste(im.crop((52,30,82,60)).resize((300,300),0).convert('RGB'),(i*300,0))
    S.save('/home/claude/work/rc/split.png')
    print({k:AT._T[k][1] for k in list(AT._T)[:8]})
