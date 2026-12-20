"""Roads, places, travel distances and the two map pictures."""
import json, heapq, math, numpy as np, cv2, collections
from grid import *; from places import P, EST
B=np.load('b1.npz'); full,mid,low=[B[k].copy() for k in('full','mid','low')]; dem=B['dem']; ty=B['type']; inb=lambda p:0<=p[0]<W*CELL and 0<=p[1]<H*CELL
# ---------- road graph from OSM. The small town lanes are only used to reach a place, then dropped
R=json.load(open('raw/roads.json')); XY={}; G=collections.defaultdict(dict); MAIN={'trunk','primary','secondary','tertiary'}; NAME={}
for r in R:
    ns=r['nodes']; 
    if len(ns)!=len(r['pts']): ns=ns[:len(r['pts'])]
    for n,p in zip(ns,r['pts']): XY[n]=g(*p)
    for a,b in zip(ns[:-1],ns[1:]):
        if a==b or not(inb(XY[a]) and inb(XY[b])): continue
        G[a][b]=G[b][a]=math.dist(XY[a],XY[b]); NAME[a,b]=NAME[b,a]=(r['hw'],r['name'] or r['ref'] or '',r['bridge'])
main={e for e,v in NAME.items() if v[0] in MAIN}
def comp(edges):
    adj=collections.defaultdict(list); [adj[a].append(b) for a,b in edges]; seen={}; k=0
    for s in adj:
        if s in seen: continue
        st=[s]; seen[s]=k
        while st:
            u=st.pop()
            for v in adj[u]:
                if v not in seen: seen[v]=k; st.append(v)
        k+=1
    return seen,adj
lab,adj=comp(main); cnt=collections.Counter(lab.values()); tn=min((n for n in lab),key=lambda n:math.dist(XY[n],g(92.1789,22.6555))); home=lab[tn]; keep={e for e in main if lab[e[0]]==home}; print('main road nodes',len({e[0] for e in keep}),'components',cnt.most_common(4))
def near(p,nodes): return min(nodes,key=lambda n:math.dist(XY[n],p))
netnodes={e[0] for e in keep}; STAND={}
for key,en,bn,lon,lat,kind,use,*_ in P:
    if 'c' not in use: continue
    p=g(lon,lat); cand=sorted((n for n in G if math.dist(XY[n],p)<260),key=lambda n:math.dist(XY[n],p))[:60]; best=None
    for s in cand[:25]:
        D={s:0}; Q=[(0,s)]; prev={}; hit=None
        while Q:
            d,u=heapq.heappop(Q)
            if u in netnodes: hit=u; break
            if d>D[u] or d>900: continue
            for v,w in G[u].items():
                w*=1 if NAME[u,v][0] in MAIN else 1.2
                if d+w<D.get(v,1e9): D[v]=d+w; prev[v]=u; heapq.heappush(Q,(d+w,v))
        if hit is not None: best=(s,hit,prev); break
    if not best: print('no road to',key); continue
    s,u,prev=best; STAND[key]=s
    while u!=s: v=prev[u]; keep|={(u,v),(v,u)}; u=v
    netnodes={e[0] for e in keep}
# drop dead ends that lead nowhere (short stubs of the main classes)
lab,adj=comp(keep); ends=set(STAND.values()); edge_ok=lambda n:any(abs(XY[n][0]-q)<30 for q in(0,W*CELL)) or any(abs(XY[n][1]-q)<30 for q in(0,H*CELL))
A={n:set(v) for n,v in adj.items()}
def prune(limit):
    ch=True
    while ch:
        ch=False
        for n in [n for n in A if len(A[n])==1 and n not in ends and not edge_ok(n)]:
            path=[n]; u=next(iter(A[n])); L=math.dist(XY[n],XY[u]); p=n
            while len(A[u])==2 and u not in ends: q=next(v for v in A[u] if v!=p); L+=math.dist(XY[u],XY[q]); path.append(u); p,u=u,q
            if L<limit:
                for k in path:
                    for v in list(A[k]): A[v].discard(k)
                    A.pop(k,None)
                ch=True
prune(180)
# edges between junctions, smoothed so a CNG can drive them at this scale
J=[n for n in A if len(A[n])!=2 or n in ends]; done=set(); E=[]
def smooth(pts,sig=16,step=6):
    pts=np.array(pts,float); d=np.r_[0,np.cumsum(np.hypot(*np.diff(pts,axis=0).T))]; L=d[-1]; n=max(2,int(round(L/step))+1); t=np.linspace(0,L,n); q=np.c_[np.interp(t,d,pts[:,0]),np.interp(t,d,pts[:,1])]
    if n<4: return q
    k=int(3*sig/step); w=np.exp(-.5*(np.arange(-k,k+1)*step/sig)**2); w/=w.sum(); pad=np.r_[2*q[0]-q[k:0:-1] if n>k else np.repeat(q[:1],k,0),q,2*q[-1]-q[-2:-k-2:-1] if n>k else np.repeat(q[-1:],k,0)]
    r=np.c_[np.convolve(pad[:,0],w,'valid'),np.convolve(pad[:,1],w,'valid')]; r[0],r[-1]=q[0],q[-1]; return r
for n in J:
    for v in A[n]:
        if (n,v) in done: continue
        path=[n,v]; p,u=n,v
        while len(A[u])==2 and u not in ends: q=next(k for k in A[u] if k!=p); path.append(q); p,u=u,q
        done|={(path[0],path[1]),(path[-1],path[-2])}; names=collections.Counter(NAME[a,b][1] for a,b in zip(path,path[1:]) if (a,b) in NAME and NAME[a,b][1]); cls=collections.Counter(NAME[a,b][0] for a,b in zip(path,path[1:]) if (a,b) in NAME)
        E.append(dict(a=path[0],b=path[-1],cls=cls.most_common(1)[0][0] if cls else 'lane',name=names.most_common(1)[0][0] if names else '',pts=smooth([XY[k] for k in path])))
# junctions closer than 14 m are one junction at this scale
par={}; f=lambda n:n if par.get(n,n)==n else f(par[n])
for e in E:
    L=np.hypot(*np.diff(e['pts'],axis=0).T).sum()
    if L<14 and e['a']!=e['b'] and not(e['a'] in ends and e['b'] in ends): par[f(e['a'])]=f(e['b'])
ids={}; out=[]
for e in E:
    a,b=f(e['a']),f(e['b']); L=np.hypot(*np.diff(e['pts'],axis=0).T).sum()
    if a==b and L<60: continue
    e['pts'][0]=XY[a]; e['pts'][-1]=XY[b]; e['pts']=smooth(e['pts'],8); 
    for k in(a,b): ids.setdefault(k,len(ids))
    out.append(dict(a=ids[a],b=ids[b],cls=e['cls'],name=e['name'],m=round(float(L),1),pts=e['pts']))
E=out; print(len(ids),'junctions',len(E),'roads',round(sum(e['m'] for e in E)),'game m')
# ---------- roads meet water: bridge where it is wide or a real bridge, earth bank where the smoothing only clipped a shore
def cell(p): return min(H-1,max(0,int(p[1]/CELL))),min(W-1,max(0,int(p[0]/CELL)))
bank=np.zeros((H,W),np.uint8); BR=[]
for e in E:
    wet=[full[cell(p)] for p in e['pts']]; i=0
    while i<len(wet):
        if not wet[i]: i+=1; continue
        j=i
        while j+1<len(wet) and wet[j+1]: j+=1
        seg=e['pts'][max(0,i-2):j+3]; L=np.hypot(*np.diff(seg,axis=0).T).sum(); m=e['pts'][(i+j)//2]; deep=mid[cell(m)]
        if deep and L>24: BR.append(dict(road=E.index(e),m=round(float(L)),pts=[[round(float(v),1) for v in q] for q in seg]))
        else: cv2.polylines(bank,[np.int32(seg/CELL*16)],False,1,3,cv2.LINE_8,4)
        i=j+1
for m in(full,mid,low): m[bank>0]=False
print('bridges',[(E[b['road']]['name'],b['m']) for b in BR])
# ---------- the dam: land, so the river below it is its own water
cv2.line(full_:=np.zeros((H,W),np.uint8),(int(4040/CELL),int(11165/CELL)),(int(4360/CELL),int(11205/CELL)),1,5)
for m in(full,mid,low): m[full_>0]=False
below=np.zeros((H,W),bool); c,l,s,_=cv2.connectedComponentsWithStats(full.astype(np.uint8),connectivity=4); lk=l==1+np.argmax(s[1:,4])
# ---------- the old river beds. They carry a boat in every season, so nothing on the lake is ever cut off
occ=B['occ']; LN=[('kaptai_jetty','rainya_tugun'),('rainya_tugun','reserve_bazar'),('reserve_bazar','zoom_ghor'),('zoom_ghor','shuvolong_fall'),('shuvolong_fall','shuvolong_bazar'),('shuvolong_bazar','kattali'),('kattali','maini'),('maini','longadu'),('shuvolong_bazar','barkal'),('barkal','bhushanchhara'),('bhushanchhara','horina'),('reserve_bazar','naniarchar'),('naniarchar','mahalchhari'),('kaptai_jetty','dhanpata'),('dhanpata','bilaichhari'),('shuvolong_bazar','juraichhari'),('banarupa','rajban_vihara'),('asambosti','hanging_bridge'),('reserve_bazar','banarupa'),('zoom_ghor','peda_ting_ting'),('kattali','bhasanya_adam'),('longadu','GN'),('horina','GE'),('bilaichhari','GS'),('mahalchhari','GW')]
from skimage.graph import MCP_Geometric
PP={p[0]:g(p[3],p[4]) for p in P}; PP.update(GN=(4230.,2.),GE=(W*CELL-2,1545.),GS=(6130.,H*CELL-2),GW=(200.,2.)); inner=cv2.distanceTransform(full.astype(np.uint8),cv2.DIST_L2,5); cost=np.where(full,1+6*(1-np.clip(occ,0,100)/100)**2+3/np.maximum(inner,.5),400.); BED=[]
def wetnear(k): r,c=cell(PP[k]); q=np.argwhere(lk); return tuple(q[np.hypot(q[:,0]-r,q[:,1]-c).argmin()])
for a,b in LN:
    m=MCP_Geometric(cost); m.find_costs([wetnear(a)],[wetnear(b)]); path=m.traceback(wetnear(b)); dry=sum(not full[q] for q in path); BED.append((a,b,path)); print('bed',a,b,len(path)*5,'m, dry cells',dry)
    ln=np.zeros((H,W),np.uint8); cv2.polylines(ln,[np.int32([[c,r] for r,c in path])],False,1,1); d=cv2.distanceTransform(1-ln,cv2.DIST_L2,5)*CELL
    full|=d<19; mid|=d<17; low|=d<14
# ---------- signed distance to the shore at each level
def sdf(m): a=cv2.distanceTransform(m.astype(np.uint8),cv2.DIST_L2,5); b=cv2.distanceTransform((~m).astype(np.uint8),cv2.DIST_L2,5); return cv2.GaussianBlur((np.where(m,a-.5,.5-b)*CELL).astype(np.float32),(0,0),.9)
S={k:sdf(m) for k,m in(('full',full),('mid',mid),('low',low))}; S['mid']=np.minimum(S['mid'],S['full']); S['low']=np.minimum(S['low'],S['mid'])
rd=np.ones((H*2,W*2),np.uint8)
for e in E: cv2.polylines(rd,[np.int32(e['pts']/CELL*2*16)],False,0,1,cv2.LINE_8,4)
rdist=cv2.resize(cv2.distanceTransform(rd,cv2.DIST_L2,5)*CELL/2,(W,H),interpolation=cv2.INTER_AREA)
# ---------- height: true 1:5 near the lake, high ranges pressed down by a curve so they never wall off the view
h=34*(1-np.exp(-np.maximum(dem,0)/5/34)); shore=-S['full']; t=np.clip(shore/34,0,1); h=(.6+h*(t*t*(3-2*t))); h[S['full']>0]=0; h=cv2.GaussianBlur(h.astype(np.float32),(0,0),1.1)
num=np.zeros((H,W),np.float32); den=np.full((H,W),1e-6,np.float32)
for e in E:
    z=np.array([max(1.6,h[cell(p)]) for p in e['pts']]); k=np.exp(-.5*(np.arange(-14,15)/5)**2); k/=k.sum(); z=np.convolve(np.pad(z,14,'edge'),k,'valid')
    for q in(range(1,len(z)),range(len(z)-2,-1,-1)):               # no steeper than 1 in 9
        for i in q: i0=i-1 if q.step==1 else i+1; z[i]=min(z[i],z[i0]+6/9)
    e['h']=z
    for p,v in zip(e['pts'],z):
        r,c=cell(p); r0,r1,c0,c1=max(0,r-5),min(H,r+6),max(0,c-5),min(W,c+6); gy,gx=np.mgrid[r0:r1,c0:c1]; w=np.exp(-((gx+.5-p[0]/CELL)**2+(gy+.5-p[1]/CELL)**2)/1.6); num[r0:r1,c0:c1]+=w*v; den[r0:r1,c0:c1]+=w
hr=num/den; w=1-np.clip((rdist-7)/17,0,1); w=w*w*(3-2*w); w[den<1e-3]=0; land=S['full']<=0; h=np.where(land,h*(1-w)+hr*w,h)
# The camera looks toward -x, -z at 35 degrees. A cell may rise only 5 m for each diagonal step away from playable ground, so no hill can ever hide a road or the lake
cap=h.copy(); play=(S['full']>0)|(rdist<5)
for r in range(1,H): cap[r,1:]=np.where(play[r,1:],h[r,1:],np.minimum(h[r,1:],cap[r-1,:-1]+4.6))
print('cells lowered for the camera',round(float((cap<h-.2).mean()*100),2),'%'); h=np.where(play,h,cap)
# ---------- places: snap moorings to water the boat can reach in the middle season, stands to the road
c,l,s,_=cv2.connectedComponentsWithStats((S['mid']>7).astype(np.uint8),connectivity=8); ml=1+np.argmax(s[1:,4]); nav=l==ml; print('navigable cells, middle level',nav.sum(),'next',sorted(s[1:,4])[-4:-1])
c,l2,s2,_=cv2.connectedComponentsWithStats((S['full']>7).astype(np.uint8),connectivity=8); navf=l2==1+np.argmax(s2[1:,4]); c,l3,s3,_=cv2.connectedComponentsWithStats((S['low']>5).astype(np.uint8),connectivity=8); navl=l3==1+np.argmax(s3[1:,4])
def snap(p,m,R=60):
    r,c=cell(p); a,b=max(0,r-R),max(0,c-R); q=np.argwhere(m[a:r+R+1,b:c+R+1]); 
    if not len(q): return None
    q=q+[a,b]; d=np.hypot(q[:,0]-r,q[:,1]-c); i=d.argmin(); return (round(float((q[i,1]+.5)*CELL),1),round(float((q[i,0]+.5)*CELL),1)),float(d[i]*CELL)
out=[]; pts=np.concatenate([e['pts'] for e in E]); own=np.concatenate([[i]*len(e['pts']) for i,e in enumerate(E)])
for i,(key,en,bn,lon,lat,kind,use,sell,spot) in enumerate(P):
    x,z=g(lon,lat); q=dict(id=i,key=key,en=en,bn=bn,kind=kind,x=round(x,1),z=round(z,1),sell=sell,spot=spot)
    if 'b' in use:
        a,f_,lo=snap((x,z),nav),snap((x,z),navf),snap((x,z),navl); fullonly=f_ and (not a or a[1]>f_[1]+120)
        v=f_ if fullonly else a; q['moor']=v[0]; q['level']='full' if fullonly else 'low' if lo and math.dist(lo[0],v[0])<70 else 'mid'
        if q['level']=='low': q['moor']=lo[0]
        if v[1]>110: print('far from water',key,round(v[1]),'m')
    if 'c' in use:
        k=np.hypot(pts[:,0]-x,pts[:,1]-z).argmin(); q['stand']=[round(float(v),1) for v in pts[k]]; q['road']=int(own[k]); d=math.dist(pts[k],(x,z)); 
        if d>90: print('far from road',key,round(d),'m')
    if key in EST: q['estimated']=EST[key]
    if 'moor' in q or 'stand' in q:
        a=q.get('moor') or q['stand']; sp=snap(a,(S['full']<-13)&(rdist>13)) or snap(a,S['full']<-6,200); q['land']=sp[0]; 
    if 'moor' in q and math.dist(q['land'],q['moor'])>55: v=snap(q['land'],navl) or snap(q['land'],nav); print('moved',key,round(math.dist(v[0],q['moor'])),'m to a shore'); q['moor']=v[0]; q['x'],q['z']=q['land']
    out.append(q)
np.savez_compressed('b2.npz',**{k:v.astype(np.float32) for k,v in S.items()},h=h.astype(np.float32),rd=rdist.astype(np.float32),type=ty,nav=nav,navf=navf,navl=navl)
import pickle; XY={v:k for k,v in ids.items()} and {ids[k]:XY[k] for k in ids}; pickle.dump((E,BR,out,ids,BED,XY),open('b2.pkl','wb'))
print('levels',collections.Counter(q.get('level') for q in out)); print([(q['key'],q['level']) for q in out if q.get('level')!='low' and 'moor' in q])
