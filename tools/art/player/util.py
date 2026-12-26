import pickle,io,numpy as np
from PIL import Image,ImageDraw
D=pickle.load(open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'export.pkl'),'rb'));_c={}
def atlas(n):
    if n not in _c:_c[n]=np.asarray(Image.open(io.BytesIO(D[n]['p'])).convert('RGBA'))
    return _c[n]
def cell(n,k):
    o=np.zeros((112,134,4),'uint8');sx,sy,w,h,x,y=D[n]['m'][k];o[y:y+h,x:x+w]=atlas(n)[sy:sy+h,sx:sx+w];return o
def big(a,s,box=(28,28,106,108)):
    x0,y0,x1,y1=box;im=Image.fromarray(a[y0:y1,x0:x1]);bg=Image.new('RGBA',im.size,(70,90,80,255));bg.alpha_composite(im);return bg.resize((im.width*s,im.height*s),0)
