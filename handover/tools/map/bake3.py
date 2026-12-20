"""Write the files the game loads: ../../../public/world/*. Then measure every trip by path search."""
import json, pickle, numpy as np, cv2, os, math
from grid import *; from skimage.graph import MCP_Geometric
O='../../../public/world'; os.makedirs(O,exist_ok=True); B=np.load('b2.npz'); E,BR,P,ids,BED,XY=pickle.load(open('b2.pkl','rb')); r1=lambda v:round(float(v),1)
enc=lambda a,s,o:np.clip(np.round(a*s+o),0,255).astype(np.uint8)
cv2.imwrite(O+'/water.png',cv2.merge([enc(B['low'],2,128),enc(B['mid'],2,128),enc(B['full'],2,128)]),[cv2.IMWRITE_PNG_COMPRESSION,9])   # BGR on disk: R full, G mid, B low
cv2.imwrite(O+'/ground.png',cv2.merge([enc(B['rd'],4,0),B['type'].astype(np.uint8)*32,enc(B['h'],6,0)]),[cv2.IMWRITE_PNG_COMPRESSION,9])   # R height, G ground type, B road distance
nodes=[None]*len(ids)
for i,p in XY.items(): nodes[i]=[r1(p[0]),r1(p[1])]
key={'Rangamati - Kaptai Link Road':'Link Road','Kaptai - Rangamati Link Road':'Link Road','Z1617':'Link Road'}
roads=[dict(id=i,a=e['a'],b=e['b'],cls=e['cls'],name=key.get(e['name'],e['name']),m=e['m'],pts=[[r1(x),r1(z),r1(h)] for (x,z),h in zip(e['pts'],e['h'])]) for i,e in enumerate(E)]
json.dump(dict(note='Road centre lines in game metres: [x, z, height]. The surface is 8 m wide. Bridges are the stretches that pass over water.',nodes=nodes,roads=roads,bridges=[dict(road=b['road'],m=b['m'],pts=b['pts']) for b in BR]),open(O+'/roads.json','w'),ensure_ascii=False,separators=(',',':'))
GATES=[dict(key='kassalong',en='Kassalong',bn='কাসালং',side='n',x=4230,z=0,w=40),dict(key='karnaphuli',en='Upper Karnaphuli',bn='উজান কর্ণফুলী',side='e',x=W*CELL,z=1545,w=19),dict(key='rainkhiang',en='Rainkhiang',bn='রাইংখ্যং',side='s',x=6130,z=H*CELL,w=24),dict(key='chengi',en='Chengi',bn='চেঙ্গী',side='n',x=200,z=0,w=22)]
# ---------- travel: by water at each level, by road along the graph
nP=len(P); T={}
for lv,clear in(('low','navl'),('mid','nav'),('full','navf')):
    s=B[lv]; dry=s<=2; cost=np.where(dry,1e4,1+2.2*np.clip((14-s)/14,0,1)**2).astype(np.float64); small=cost
    for p in P:
        if 'moor' not in p: continue
        m=MCP_Geometric(small); src=(int(p['moor'][1]/CELL),int(p['moor'][0]/CELL)); c,_=m.find_costs([src])
        for q in P:
            if 'moor' not in q or q is p: continue
            e=(int(q['moor'][1]/CELL),int(q['moor'][0]/CELL))
            if c[e]>=1e4: continue
            path=m.traceback(e); T[lv,p['id'],q['id']]=int(round(sum(math.dist(a,b) for a,b in zip(path,path[1:]))*CELL))
import collections,heapq
adj=collections.defaultdict(list)
for e in roads: adj[e['a']].append((e['b'],e['m'])); adj[e['b']].append((e['a'],e['m']))
def roadpos(p):
    e=roads[p['road']]; k=min(range(len(e['pts'])),key=lambda i:math.dist(e['pts'][i][:2],p['stand'])); d=sum(math.dist(a[:2],b[:2]) for a,b in zip(e['pts'][:k],e['pts'][1:k+1])); return e,d
RT={}
for p in P:
    if 'stand' not in p: continue
    e,d=roadpos(p); D={e['a']:d,e['b']:e['m']-d}; D={k:min(D.get(k,9e9),v) for k,v in D.items()}; Q=[(v,k) for k,v in D.items()]; heapq.heapify(Q)
    while Q:
        c,u=heapq.heappop(Q)
        if c>D[u]: continue
        for v,w in adj[u]:
            if c+w<D.get(v,9e9): D[v]=c+w; heapq.heappush(Q,(c+w,v))
    for q in P:
        if 'stand' not in q or q is p: continue
        f,g_=roadpos(q); best=min(D.get(f['a'],9e9)+g_,D.get(f['b'],9e9)+f['m']-g_)
        if f is e: best=min(best,abs(g_-d))
        if best<9e8: RT[p['id'],q['id']]=int(round(best))
SHORT=dict(kaptai_jetty='Kaptai Jetty',kaptai_forest='Kaptai forest',tuk_tuk='Tuk Tuk',bargee='Bargee Lake',shuvolong_fall='Shuvolong Fall',kayak_club='the kayak point',university='the university')
for p in P:
    if p['key'] in SHORT: p['short']=SHORT[p['key']]
    p['water']={lv:sorted([[q,d] for (l,a,q),d in T.items() if l==lv and a==p['id']],key=lambda v:v[1]) for lv in('low','mid','full')} if 'moor' in p else None
    p['roadTo']=sorted([[q,d] for (a,q),d in RT.items() if a==p['id']],key=lambda v:v[1]) if 'stand' in p else None
    p.pop('road',None)
json.dump(dict(note='x, z: game metres. moor: where a boat lies. stand: where the CNG stops. land: the nearest flat ground for buildings. level: lowest lake level at which the mooring has water. water / roadTo: [place id, metres] by path search, nearest first. estimated: the position is a guess, and why.',scale=dict(realMetresPerGameMetre=5,cellGameM=5,cells=[W,H],sizeGameM=[W*5,H*5],lon0=LON0,lat0=LAT0,gameMPerDegLon=round(KX,2),gameMPerDegLat=round(KZ,2)),gates=GATES,places=P),open(O+'/places.json','w'),ensure_ascii=False,separators=(',',':'))
name={p['key']:p['id'] for p in P}
for a,b in (('reserve_bazar','shuvolong_fall'),('reserve_bazar','kaptai_jetty'),('reserve_bazar','longadu'),('reserve_bazar','berannye'),('reserve_bazar','naniarchar'),('reserve_bazar','bilaichhari'),('reserve_bazar','horina')): print(a,b,[T.get((l,name[a],name[b])) for l in('low','mid','full')],'m by water')
for a,b in (('reserve_bazar','berannye'),('reserve_bazar','kaptai_jetty'),('asambosti','kaptai_pump'),('banarupa','ghagra')): print(a,b,RT.get((name[a],name[b])),'m by road')
miss=[(p['key'],lv) for p in P if 'moor' in p for lv in('low','mid','full') if len(p['water'][lv])<sum('moor' in q for q in P)-1]; print('unreachable',miss[:10]); print({f:os.path.getsize(O+'/'+f) for f in os.listdir(O)})
