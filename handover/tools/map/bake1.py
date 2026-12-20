"""Water at three lake levels, height, ground type. Reads ../raw (JRC occurrence, terrarium tiles, WorldCover)."""
import numpy as np, cv2, glob, math
from skimage.morphology import skeletonize
from grid import *
R='raw/'
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); X=(xx+.5)*CELL; Z=(yy+.5)*CELL; LON=LON0+X/KX; LAT=LAT0-Z/KZ
def geo(a,interp): h,w=a.shape[:2]; return cv2.remap(a,((LON-91.95)/.55*w-.5).astype(np.float32),((23.03-LAT)/.65*h-.5).astype(np.float32),interp)
occ=np.load(R+'occurrence.npy').astype(np.float32); occ[occ>100]=0; occ=geo(cv2.GaussianBlur(occ,(0,0),.8),cv2.INTER_LINEAR)
Zm=12; n=2**Zm; tx=(LON+180)/360*n; r=np.radians(LAT); ty=(1-np.log(np.tan(r)+1/np.cos(r))/math.pi)/2*n
x0,y0=int(tx.min()),int(ty.min()); x1,y1=int(tx.max()),int(ty.max()); dem=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),np.float32)
for a in range(x0,x1+1):
    for b in range(y0,y1+1):
        t=cv2.imread(f'{R}dem/{a}_{b}.png').astype(np.float32); dem[(b-y0)*256:(b-y0+1)*256,(a-x0)*256:(a-x0+1)*256]=t[...,2]*256+t[...,1]+t[...,0]/256-32768
dem=cv2.remap(cv2.GaussianBlur(dem,(0,0),1.0),((tx-x0)*256-.5).astype(np.float32),((ty-y0)*256-.5).astype(np.float32),cv2.INTER_LINEAR)
lake=np.median(dem[occ>95]); print('lake surface in the height data',lake,'m. land max',dem.max())
def clean(m,k):
    c,l,s,_=cv2.connectedComponentsWithStats(m.astype(np.uint8),connectivity=4); keep=s[:,4]>=k; keep[0]=False; m=keep[l]
    c,l,s,_=cv2.connectedComponentsWithStats((~m).astype(np.uint8),connectivity=4); keep=s[:,4]>=5; keep[0]=False; return ~keep[l]   # specks of land under 5 cells go
W3={}
for k,t in LEVELS.items():
    m=clean(occ>=t,60)
    if k!='low':                               # thin channels would vanish at 1:5: give every real channel at least 26 m
        sk=skeletonize(m); d=cv2.distanceTransform(m.astype(np.uint8),cv2.DIST_L2,5)*CELL; thin=sk&(d<13); m|=cv2.dilate(thin.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))>0
    W3[k]=m
W3['mid']|=W3['low']; W3['full']|=W3['mid']
# the river channels stay open in the dry season too, only narrower
sk=skeletonize(W3['mid']); c,l,s,_=cv2.connectedComponentsWithStats(W3['mid'].astype(np.uint8),connectivity=4); main=1+np.argmax(s[1:,4]); print('main lake cells',s[main,4],'of',s[1:,4].sum())
W3['low']|=cv2.dilate((sk&(l==main)&(occ>62)).astype(np.uint8),np.ones((3,3),np.uint8))>0
for k,m in W3.items(): print(k,'km2 real',round(m.sum()*25*25/1e6,1))
cov=geo(np.load(R+'cover.npy'),cv2.INTER_NEAREST); cov=cv2.medianBlur(cov,5)
TYPE={10:1,20:2,30:3,40:4,50:5,60:3,90:6,80:6}       # 1 forest 2 scrub 3 open hill and jhum 4 field 5 town 6 marsh
ty=np.zeros_like(cov); 
for a,b in TYPE.items(): ty[cov==a]=b
np.savez_compressed('b1.npz',full=W3['full'],mid=W3['mid'],low=W3['low'],dem=dem-lake,type=ty,occ=occ)
v=np.zeros((H,W,3),np.uint8); v[:]=(96,125,92); v[ty==1]=(70,104,72); v[ty==4]=(120,170,170); v[ty==5]=(150,150,190); v=(v*(0.75+np.clip((dem-lake)/500,0,.6))[...,None]).clip(0,255).astype(np.uint8)
v[W3['full']]=(170,150,90); v[W3['mid']]=(160,120,60); v[W3['low']]=(130,80,30); cv2.imwrite('b1.png',cv2.resize(v,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
