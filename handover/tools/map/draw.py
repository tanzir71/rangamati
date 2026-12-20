import numpy as np,cv2,pickle,sys
from grid import *
B=np.load('b2.npz'); E,BR,out,ids,BED,XY=pickle.load(open('b2.pkl','rb'))
def pic(x0,z0,x1,z1,s,f,lab=True):
    r0,r1,c0,c1=[int(v/CELL) for v in(z0,z1,x0,x1)]; ty=B['type'][r0:r1,c0:c1]; h=B['h'][r0:r1,c0:c1]
    v=np.zeros((*ty.shape,3),np.float32); v[:]=(110,150,110)
    for k,c in {1:(84,120,86),2:(98,140,108),3:(120,168,140),4:(120,185,190),5:(160,160,200),6:(140,160,110)}.items(): v[ty==k]=c
    gy,gx=np.gradient(h); v*=np.clip(1+(gx+gy)*.12,.6,1.4)[...,None]; v[B['full'][r0:r1,c0:c1]>0]=(150,170,180); v[B['mid'][r0:r1,c0:c1]>0]=(170,140,90); v[B['low'][r0:r1,c0:c1]>0]=(140,100,50)
    v=cv2.resize(v.clip(0,255).astype(np.uint8),None,fx=s,fy=s,interpolation=cv2.INTER_NEAREST)
    q=lambda p:(int((p[0]-x0)/CELL*s),int((p[1]-z0)/CELL*s))
    for e in E: cv2.polylines(v,[np.int32([q(p) for p in e['pts']])],False,(40,60,200),max(1,int(8/CELL*s)))
    for b in BR: cv2.polylines(v,[np.int32([q(p) for p in b['pts']])],False,(255,255,255),max(2,int(8/CELL*s)))
    for p in out:
        if 'moor' in p: cv2.circle(v,q(p['moor']),4,(0,255,255),-1)
        if 'stand' in p: cv2.circle(v,q(p['stand']),4,(255,0,255),-1)
        if lab and x0<p['x']<x1 and z0<p['z']<z1: cv2.putText(v,p['key'],q((p['x'],p['z'])),0,.45,(0,0,0),3); cv2.putText(v,p['key'],q((p['x'],p['z'])),0,.45,(255,255,255),1)
    cv2.imwrite(f,v)
pic(2400,7000,4700,11520,1.6,'south.png')
if __name__=='__main__' and len(sys.argv)>1: pic(*map(float,sys.argv[1:6]),sys.argv[6])
