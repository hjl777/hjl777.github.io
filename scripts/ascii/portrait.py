# Writes src/ascii/portrait.json: public/portrait.png as text, for light and
# dark paper. The two outlines below trace this particular photo, so a new photo
# needs new ones. Run from the repository root:
#   pip install numpy opencv-python-headless pillow fonttools brotli
#   python scripts/ascii/portrait.py
import io,json,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
src='public/portrait.png'
woff='node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2'
cols=150
f=TTFont(woff);f.flavor=None;f=instancer.instantiateVariableFont(f,{'wght':500});mono=io.BytesIO();f.save(mono);mono.seek(0)
im=cv2.imread(src);H,W=im.shape[:2]
# rough outline of the person, then GrabCut settles the edge
P=np.array([[392,75],[430,40],[500,22],[600,22],[690,60],[745,120],[758,180],[740,260],[700,320],[700,352],[740,400],[856,500],[856,1180],[330,1180],[340,1040],[345,820],[350,640],[380,560],[500,480],[500,430],[420,405],[392,385],[395,345],[378,300],[370,255],[395,190]])
m=np.full((H,W),cv2.GC_BGD,np.uint8)
o=np.zeros((H,W),np.uint8);cv2.fillPoly(o,[P],255)
k=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
m[cv2.dilate(o,k(41))>0]=cv2.GC_PR_BGD;m[o>0]=cv2.GC_PR_FGD;m[cv2.erode(o,k(51))>0]=cv2.GC_FGD
fr=np.array([[404,190],[393,200],[392,235],[374,248],[374,268],[388,276],[378,300],[388,318],[384,336],[394,350],[393,380],[408,398],[440,410],[470,300],[470,190]])
z=np.zeros((H,W),np.uint8);cv2.fillPoly(z,[fr],255);m[z>0]=cv2.GC_FGD
cv2.grabCut(im,m,None,np.zeros((1,65)),np.zeros((1,65)),8,cv2.GC_INIT_WITH_MASK)
a=((m==1)|(m==3)).astype(np.uint8)*255
n,l,st,_=cv2.connectedComponentsWithStats(a);a=(l==1+st[1:,4].argmax()).astype(np.uint8)*255
a=cv2.morphologyEx(cv2.morphologyEx(a,cv2.MORPH_CLOSE,k(9)),cv2.MORPH_OPEN,k(7))
x0,y0,x1,y1=338,2,856,640
g=cv2.cvtColor(im,cv2.COLOR_BGR2LAB)[...,0]
g=cv2.addWeighted(g,.55,cv2.createCLAHE(2.2,(5,7)).apply(g),.45,0)
g=g[y0:y1,x0:x1].astype(np.float32)/255;a=a[y0:y1,x0:x1].astype(np.float32)/255
cw,ch=6,11;rows=round((y1-y0)/((x1-x0)/cols*ch/cw));S=2
size=(cols*cw*S,rows*ch*S);g=cv2.resize(g,size,interpolation=cv2.INTER_AREA);a=cv2.resize(a,size,interpolation=cv2.INTER_AREA)
g=np.clip(g+1.5*(g-cv2.GaussianBlur(g,(0,0),9)),0,1)
E=cv2.morphologyEx((a>.5).astype(np.uint8),cv2.MORPH_GRADIENT,k(3)).astype(np.float32)
G=" .'`,:;-~=+_^\"!|/\\()[]<>il?vxocsz*#%&8@XOWM";font=ImageFont.truetype(mono,10*S)
B=[]
for c in G:
    t=Image.new('L',(cw*S,ch*S),0);ImageDraw.Draw(t).text((cw*S/2,ch*S*.78),c,255,font=font,anchor='ms');B.append(np.asarray(t,np.float32)/255)
bl=lambda x:cv2.GaussianBlur(x,(0,0),1.7,borderType=cv2.BORDER_CONSTANT)
F=np.array([bl(b) for b in B]).reshape(len(G),-1);mx=np.sort([b.mean() for b in B])[-3]
out={}
for mode in('light','dark'):
    t=(1-g) if mode=='light' else g
    lo,hi=np.percentile(t[a>.5],[6,96]);t=np.clip((t-lo)/(hi-lo),0,1)**(1.15 if mode=='light' else 1.05)
    t=t*(a>.5)*mx*1.12;t=np.maximum(t,cv2.GaussianBlur(E,(0,0),1.0)*.42);T=bl(t)
    L=[]
    for r in range(rows):
        s=''
        for c in range(cols):
            p=T[r*ch*S:(r+1)*ch*S,c*cw*S:(c+1)*cw*S].ravel()
            if p.max()<.03:s+=' ';continue
            e=((F-p)**2).sum(1)+ (F.shape[1]*1.6)*(F.mean(1)-p.mean())**2
            s+=G[int(e.argmin())]
        L.append(s.rstrip())
    out[mode]=L
json.dump({'c':cols,'r':rows,**{k:'\n'.join(v) for k,v in out.items()}},open('src/ascii/portrait.json','w'))
