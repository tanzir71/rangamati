"""Every picture in reference/ui/img: backgrounds, sprites, chart, chart windows, postcards.
  node shoot-scene.mjs ../../.. render/shots shots     first, the engine frames
  node shoot-scene.mjs ../../.. render/thumbs thumbs   then the models on a clear ground
  node far-mini.mjs                                    the chart window past the map
  python art.py"""
import cv2,numpy as np,os,sys,glob
import sprites as S
R='../../../'; O=R+'reference/ui/img/'; T='render/thumbs/'; cv2.setRNGSeed(3)
for f in glob.glob('render/shots/*.png'): cv2.imwrite(O+'bg_'+os.path.basename(f)[:-4]+'.jpg',cv2.imread(f),[1,88])
V=['cng','tour_boat','engine_nouka','speedboat','lamp_boat','kayak','dingi','hill_jeep']
for v in V: S.sprite(T+v+'.png',O+f'v_{v}.png',(44,32)); 
for v in ['cng','engine_nouka','tour_boat','speedboat']: S.sprite(T+v+'.png',O+f'big_{v}.png',(84,58))
PPL=['driver','driver_woman','hill_woman','hill_man','student','tourist','tourist_2','net_man']
for p in PPL: S.sprite(T+p+'.png',O+f'face_{p}.png',height=18,crop=(0,.4) if p=='tourist_2' else (0,.36))
for p in PPL[:2]: S.sprite(T+p+'.png',O+f'person_{p}.png',(56,104))
for i in ['pickup_fuel','pickup_food','pickup_firewood','pickup_fish','pickup_repair','pickup_water','cargo_crate','campfire','tent','elephant','jar_stall','fuel_pump']: S.sprite(T+i+'.png',O+f'i_{i}.png',(22,21))
for i in ['tent','campfire','elephant']: S.sprite(T+i+'.png',O+f'big_{i}.png',(52,40))
# chart: 1 chart pixel = 10 game metres = 50 real metres, shown at 2 px
W=cv2.imread(R+'public/world/water.png'); G=cv2.imread(R+'public/world/ground.png'); rz=lambda a:cv2.resize(a,(768,1152),interpolation=cv2.INTER_AREA).astype(float)
low,mid,full=[rz(W[...,k])-128 for k in range(3)]; h=rz(G[...,2])/6; rd=rz(G[...,0])/4; ty=cv2.resize(G[...,1],(768,1152),interpolation=cv2.INTER_NEAREST)/32
hx=lambda s:np.array([int(s[i:i+2],16) for i in(5,3,1)],float); im=np.zeros((1152,768,3)); B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16; d=np.tile(B,(288,192))
gy,gx=np.gradient(cv2.GaussianBlur(h,(0,0),1.2)); lit=(gx+gy)*-.5
base={1:('#4F7457','#628A62'),2:('#64875F','#7C9A69'),3:('#8C9C6A','#A3AE7C'),4:('#A3A872','#B7B985'),5:('#A7967F','#BFAE95'),6:('#7F9870','#94AA80')}
for k,(a,b) in base.items(): m=ty==k; im[m]=np.where((lit*1.5+.35>d)[...,None],hx(b),hx(a))[m]
im[(h>17)&(d<.45)]=hx('#41634E'); im[full>0]=hx('#A9BFB4'); im[mid>0]=hx('#6FA3AC'); im[low>0]=hx('#3F8296'); im[(low>40)&(d<.2)]=hx('#37778C')
edge=(full>0)&(cv2.erode((full>0).astype(np.uint8),np.ones((3,3)))==0); im[edge&(mid<=0)]=hx('#C9B59A')
im[rd<6]=hx('#EFECE1'); chart=im.astype(np.uint8); cv2.imwrite(O+'chart.png',chart,[cv2.IMWRITE_PNG_COMPRESSION,9])
def mini(name,x,z): a,b=int(x/10)-31,int(z/10)-31; p=np.pad(chart,((80,80),(80,80),(0,0)),'edge'); cv2.imwrite(O+f'mini_{name}.png',cv2.resize(p[b+80:b+142,a+80:a+142],None,fx=2,fy=2,interpolation=cv2.INTER_NEAREST))
for n,x,z in [('road',3070,9288),('lake',3424,8206),('falls',4600,6322),('fuel',3114,9340),('drift',3462,8972),('dusk',3062,9038),('camp',3411,8998),('net',3978,3470),('market',3300,7734),('elephant',3200,9690),('storm',3900,8760),('low',5470,5822),('cafe',3206,9462)]: mini(n,x,z)
# the chart window past the map, from far-mini.mjs: the same colours, one map pixel is 10 game metres
if os.path.exists('render/far.bin'):
    q=np.fromfile('render/far.bin',np.uint8).reshape(62,62,2); f=np.zeros((62,62,3)); e=np.tile(B,(16,16))[:62,:62]
    for k,(a,b) in base.items(): m=q[...,1]==k; f[m]=np.where((e<.4)[...,None],hx(b),hx(a))[m]
    for k,c in((1,'#A9BFB4'),(2,'#6FA3AC'),(3,'#3F8296')): f[q[...,0]==k]=hx(c)
    cv2.imwrite(O+'mini_far.png',cv2.resize(f.astype(np.uint8),None,fx=2,fy=2,interpolation=cv2.INTER_NEAREST))
def card(name,src,cx,cy,w=720):   # pixel postcards: 116 x 76, 26 colours
    a=cv2.imread(f'render/shots/{src}.png'); hh=int(w*76/116); x0=int(np.clip(cx-w/2,0,1440-w)); y0=int(np.clip(cy-hh/2,0,810-hh)); q=cv2.resize(a[y0:y0+hh,x0:x0+w],(116,76),interpolation=cv2.INTER_AREA); px=q.reshape(-1,3).astype(np.float32); _,l,c=cv2.kmeans(px,26,None,(3,40,.5),3,cv2.KMEANS_PP_CENTERS); g=c.mean(1,keepdims=True); c=((c-g)*1.12+g).clip(0,255); q=c[l[:,0]].reshape(76,116,3).astype(np.uint8); cv2.imwrite(O+f'pc_{name}.png',cv2.resize(q,None,fx=2,fy=2,interpolation=cv2.INTER_NEAREST))
for n,s,x,y,w in [('fall','falls',940,250,640),('bridge','bridge',690,300,760),('cafe','cafe',600,360,640),('road','road',560,330,760),('camp','camp',640,330,620),('dusk','dusk',560,360,760),('net','net',690,420,640),('low','low',560,420,820),('far','far',760,360,820),('title','title',860,330,860),('storm','storm',720,400,760),('market','market',420,360,760)]: card(n,s,x,y,w)
print(len(os.listdir(O)),sum(os.path.getsize(O+f) for f in os.listdir(O))//1000,'kB')
S.sprite('render/thumbs/campfire.png',O+'v_campfire.png',(44,32)); S.sprite('render/thumbs/tent.png',O+'v_tent.png',(44,32))
def small(name,src,cx,cy,w):
    a=cv2.imread(f'render/shots/{src}.png'); hh=int(w*38/58); x0=int(np.clip(cx-w/2,0,1440-w)); y0=int(np.clip(cy-hh/2,0,810-hh)); q=cv2.resize(a[y0:y0+hh,x0:x0+w],(58,38),interpolation=cv2.INTER_AREA); px=q.reshape(-1,3).astype(np.float32); _,l,c=cv2.kmeans(px,20,None,(3,40,.5),3,cv2.KMEANS_PP_CENTERS); q=c[l[:,0]].reshape(38,58,3).clip(0,255).astype(np.uint8); cv2.imwrite(O+name,cv2.resize(q,None,fx=2,fy=2,interpolation=cv2.INTER_NEAREST))
small('pcs_fall.png','falls',940,250,640)
cs=cv2.resize(chart,(384,576),interpolation=cv2.INTER_NEAREST); r2=cv2.resize((rd<9).astype(np.uint8),(384,576),interpolation=cv2.INTER_AREA); cs[r2>0]=hx('#EFECE1').astype(np.uint8); cv2.imwrite(O+'chart_small.png',cs,[cv2.IMWRITE_PNG_COMPRESSION,9])
for n in ['big_campfire','big_tent','big_elephant','big_cng','big_engine_nouka','big_tour_boat','big_speedboat','v_speedboat','v_kayak','v_dingi','v_hill_jeep','i_fuel_pump','i_tent','i_campfire','i_cargo_crate','i_pickup_water','i_pickup_repair','i_pickup_fish','i_elephant']: pass
