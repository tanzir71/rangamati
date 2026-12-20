"""Models drawn for Rangamati: the CNG, hill boats, people, lakeside places, forest, wildlife. Same rules as boats.py and props.py."""
import kit; from kit import *; from boats import person, longtail, oar
from props import one, R
NEW={'cng':'#2F8A55','cng_d':'#1F6340','cng_l':'#58AE77','laterite':'#A9593F','laterite_d':'#83432F','laterite_l':'#C37F5C','rock':'#7E8478','rock_d':'#5E665E','rock_l':'#A0A596','fall':'#E9F1F0','fall_d':'#BFD6D8','pinon':'#23233A','pinon_r':'#A82F3A','hadi':'#C8B24E','hadi_r':'#B4485A','blouse':'#DDE3E0','shirt':'#7FA0B8','shirt2':'#C9BE9E','shirt3':'#B7685A','jeans':'#465A73','khaki':'#A39474','canopy':'#E3D9BC','elephant':'#77736E','elephant_d':'#5F5B57','tusk':'#E8E1CE','gold':'#D9AE4A','gold_d':'#AF8633','garjan':'#5B8259','garjan_d':'#456B4B','bamboo_g':'#86A05C','bamboo_d':'#6A8749','pine':'#A88B45','tent':'#D07A3E','tent2':'#4E8AA0','ash':'#5A5652','ember':'#F08A3C','flame':'#F9C75B','signal':'#E0B33A'}
PAL.update(NEW); LIN.update({k:lin(v) for k,v in NEW.items()})
def ren(a,part,mp):
    for n,m,_,_ in a.nodes:
        if part=='*' or n==part: m.c=[mp.get(c,c) for c in m.c]
def drop(a,*names): a.nodes=[q for q in a.nodes if q[0] not in names]
def kallong(a):   # the cane basket carried from a head strap
    m=M(); hip=.82; m.loft([[(r*math.cos(2*math.pi*i/8),.33+r*.8*math.sin(2*math.pi*i/8),hip+z) for i in range(8)] for r,z in((.13,-.05),(.2,.2),(.27,.5),(.29,.56))],'bamboo',close=True,cap=True,colfn=lambda j,i:'bamboo' if (i+j)%2 else 'wood_l'); [m.ball((x,.33+y,hip+.6),.1,c,5,4) for x,y,c in((-.1,0,'leaf_l'),(.1,.05,'marigold'),(0,-.1,'pine'))]; m.tube([(-.2,.16,hip+.5),(-.12,-.1,hip+1.06),(.12,-.1,hip+1.06),(.2,.16,hip+.5)],.025,'rope',4); a.part('basket',m,(0,0,hip),'torso')
def folk(name,base,maps,gone=(),basket=False,after=None):
    def f():
        a=person(base); a.name=name
        for p,mp in maps.items(): ren(a,p,mp)
        drop(a,*gone); (kallong(a) if basket else None); (after(a) if after else None); return a
    return f
W={'lower_stand':{'sari':'pinon','sari2':'pinon_r'},'lower_sit':{'sari':'pinon','sari2':'pinon_r'}}
def cap(a): m=M(); hz=.82+.87; m.loft([[(r*math.cos(2*math.pi*i/9),r*math.sin(2*math.pi*i/9)+.02,hz+z) for i in range(9)] for r,z in((.2,.06),(.205,.16),(.12,.24),(.02,.25))],'shirt3',close=True); m.box((0,-.22,hz+.08),(.26,.18,.03),'shirt3'); a.part('hat_cap',m,(0,0,hz),'head')
def novest(a,top):   # the kit's soldier without gear makes a visitor with a day pack
    for n,m,_,_ in a.nodes:
        if n=='torso': m.c=[top if c not in('skin',) and sum(m.v[i][1] for i in f)/len(f)<-.12 else c for f,c in zip(m.f,m.c)]
def sunhat(a): m=M(); hz=.82+.87; m.loft([[(r*math.cos(2*math.pi*i/10),r*math.sin(2*math.pi*i/10)+.02,hz+z) for i in range(10)] for r,z in((.36,.07),(.22,.1),(.19,.2),(.02,.24))],'canopy',close=True); a.part('hat_sun',m,(0,0,hz),'head')
TR=dict(gone=('slung_rifle','hat_helmet')); tr=lambda top,low,pack:{'lower_stand':{'olive_d':low},'lower_sit':{'olive_d':low},'torso':{'olive':top,'olive_l':top,'olive_d':pack},'arm_l':{'olive':top},'arm_r':{'olive':top}}
PEOPLE=[folk('driver','majhi',{'*':{'genji':'shirt'},'lower_stand':{'lungi':'khaki','lungi2':'khaki'},'lower_sit':{'lungi':'khaki'}},('hat_mathal',)),
 folk('driver_woman','majhi_woman',{**W,'torso':{'sari':'shirt2'},'arm_l':{'sari':'shirt2'},'arm_r':{'sari':'shirt2'},'gamcha_shoulder':{'sari':'hadi','sari2':'hadi_r'}},('hat_mathal',)),
 folk('hill_woman','majhi_woman',{**W,'torso':{'sari':'blouse'},'arm_l':{'sari':'blouse'},'arm_r':{'sari':'blouse'},'gamcha_shoulder':{'sari':'hadi_r','sari2':'hadi'}},('hat_gamcha','hat_mathal'),True),
 folk('hill_man','majhi',{'*':{'genji':'shirt2','lungi':'jeans','lungi2':'shirt2'}},('gamcha_shoulder','hat_gamcha')),
 folk('student','majhi_woman',{'lower_stand':{'sari':'jeans','sari2':'jeans'},'lower_sit':{'sari':'jeans'},'torso':{'sari':'genji'},'arm_l':{'sari':'genji'},'arm_r':{'sari':'genji'},'gamcha_shoulder':{'sari':'tent2','sari2':'genji'}},('hat_gamcha','hat_mathal')),
 folk('tourist','soldier',tr('shirt3','jeans','tent2'),after=lambda a:(novest(a,'shirt3'),cap(a)),**TR), folk('tourist_2','soldier',tr('hadi','khaki','shirt'),after=lambda a:(novest(a,'hadi'),sunhat(a)),**TR),
 folk('net_man','fisherman',{})]

def wheel(x,y,r,w=.16):
    m=M(); m.cyl((x-w/2,y,r),(x+w/2,y,r),r,r,'black',12); m.cyl((x-w/2-.01,y,r),(x+w/2+.01,y,r),r*.5,r*.5,'steel',8); return m
def cng():
    a=Asset('cng','vehicles'); m=M(); G='cng'
    m.box((0,.35,.5),(1.42,2.1,.34),G); m.box((0,.35,.3),(1.3,2.0,.12),'black')                          # tub and floor
    m.loft([[(x*w,y,z) for x,z in((-.5,.34),(-.5,.9),(-.28,1.12),(.28,1.12),(.5,.9),(.5,.34))] for y,w in((-.72,1.3),(-1.18,1.0),(-1.5,.62))],G,close=True,cap=True)   # nose
    m.box((0,-1.46,.72),(.5,.1,.34),'cng_d'); m.cyl((0,-1.5,.8),(0,-1.58,.8),.14,.14,'lamp',9); [m.box((s*.34,-1.36,.92),(.14,.12,.1),'orange') for s in(1,-1)]
    m.quad([(-.6,-.78,1.08),(.6,-.78,1.08),(.56,-.56,1.82),(-.56,-.56,1.82)],'glass'); m.tube([(-.64,-.8,1.05),(-.6,-.56,1.86),(.6,-.56,1.86),(.64,-.8,1.05)],.045,'cng_d',4)
    m.loft([[(x,y,z) for x,z in((-.74,1.78),(-.7,1.95),(-.4,2.06),(.4,2.06),(.7,1.95),(.74,1.78))] for y in(-.74,.3,1.42)],G,cap=False); m.quad([(-.74,-.74,1.78),(.74,-.74,1.78),(.74,1.42,1.78),(-.74,1.42,1.78)],'cng_d'); m.add([(-.74,1.42,1.78),(-.7,1.42,1.95),(-.4,1.42,2.06),(.4,1.42,2.06),(.7,1.42,1.95),(.74,1.42,1.78)],[(0,1,2,3,4,5)],G); m.add([(-.74,-.74,1.78),(-.7,-.74,1.95),(-.4,-.74,2.06),(.4,-.74,2.06),(.7,-.74,1.95),(.74,-.74,1.78)],[(0,1,2,3,4,5)],'signal')
    m.box((0,1.38,1.0),(1.42,.1,.9),G); m.box((0,1.44,1.5),(.9,.04,.36),'glass'); m.box((0,1.4,1.5),(1.42,.06,.5),'cng_d'); m.box((0,1.45,.84),(.62,.04,.2),'cream'); [m.box((s*.58,1.45,.84),(.14,.05,.2),'sig_red') for s in(1,-1)]; m.box((0,1.5,.42),(1.46,.1,.14),'steel_d')
    for s in(1,-1):                                                                                          # caged sides
        for y in(.02,.2,.38,.56,.74,.92,1.1,1.28): m.cyl((s*.71,y,.66),(s*.72,y,1.8),.022,.022,'cng_l',4,False)
        for z in(1.0,1.36): m.cyl((s*.71,.0,z),(s*.71,1.36,z),.026,.026,'cng_l',4,False)
        m.box((s*.71,-.02,1.2),(.07,.08,1.2),'cng_d'); m.box((s*.71,.66,.8),(.05,1.3,.3),G); m.tube([(s*.62,-.82,1.2),(s*.86,-.86,1.34)],.025,'black',4); m.box((s*.88,-.86,1.4),(.05,.16,.2),'steel')
    m.box((0,.86,.82),(1.24,.5,.16),'rust'); m.box((0,1.16,1.12),(1.24,.12,.56),'rust'); m.box((0,-.3,.76),(.62,.4,.14),'black'); m.box((0,.0,1.0),(1.3,.06,.5),'steel_d')
    m.box((0,1.3,2.16),(1.1,.5,.06),'steel_d'); m.tube([(-.4,.2,2.1),(.4,.2,2.1)],.03,'steel',4)
    a.part('body',m); s=M(); s.cyl((0,-.72,1.0),(0,-.62,1.22),.04,.04,'steel_d',5); s.tube([(-.4,-.52,1.24),(0,-.6,1.24),(.4,-.52,1.24)],.035,'black',5); a.part('handlebar',s,(0,-.7,1.0))
    w=wheel(0,-1.12,.27,.14); w.box((0,-1.1,.58),(.22,.5,.07),'cng_d'); a.part('wheel_f',w,(0,-1.12,.27)); a.part('wheel_l',wheel(.6,.95,.27),(.6,.95,.27)); a.part('wheel_r',wheel(-.6,.95,.27),(-.6,.95,.27))
    for n,p in dict(seat=(0,-.28,.84),pass_0=(-.34,.8,.9),pass_1=(.34,.8,.9),lamp=(0,-1.6,.8),tail=(0,1.5,.84),jar=(0,1.3,2.2),exhaust=(.5,1.5,.3)).items(): a.empty(n,p)
    return a
def jeep():   # chander gari: the open hill jeep
    a=Asset('hill_jeep','vehicles'); m=M(); m.box((0,.2,.75),(1.7,3.9,.4),'blue'); m.box((0,-1.65,1.05),(1.5,1.1,.5),'blue',top=.94); m.box((0,-2.22,.95),(1.4,.08,.5),'steel'); [m.cyl((s*.52,-2.25,1.05),(s*.52,-2.32,1.05),.13,.13,'lamp',8) for s in(1,-1)]; m.quad([(-.75,-1.05,1.3),(.75,-1.05,1.3),(.72,-.85,1.95),(-.72,-.85,1.95)],'glass'); [m.box((s*.82,.9,1.2),(.06,2.5,.5),'blue') for s in(1,-1)]; m.box((0,2.15,1.2),(1.7,.06,.5),'blue'); [m.box((s*.55,.95,1.15),(.45,2.3,.12),'rust') for s in(1,-1)]; m.box((0,-.5,1.15),(1.4,.5,.14),'rust')
    [m.tube([(-.82,y,1.4),(-.8,y,2.25),(.8,y,2.25),(.82,y,1.4)],.035,'marigold',5) for y in(-.15,1.0,2.1)]; [m.cyl((s*.8,-.15,2.25),(s*.8,2.1,2.25),.035,.035,'marigold',5) for s in(1,-1)]; a.part('body',m)
    for n,x,y in(('wheel_fl',.78,-1.55),('wheel_fr',-.78,-1.55),('wheel_l',.78,1.35),('wheel_r',-.78,1.35)): a.part(n,wheel(x,y,.42,.24),(x,y,.42))
    for i,(x,y) in enumerate(((-.55,.3),(.55,.3),(-.55,1.0),(.55,1.0),(-.55,1.7),(.55,1.7))): a.empty(f'pass_{i}',(x,y,1.2))
    a.empty('seat',(-.4,-.5,1.2)); return a
def bus():
    a=Asset('hill_bus','vehicles'); m=M(); m.box((0,0,1.55),(2.2,7.4,1.9),'cream'); m.box((0,0,1.0),(2.24,7.44,.5),'red'); m.box((0,0,2.52),(2.1,7.2,.1),'white'); [m.box((s*1.11,y,1.95),(.04,.95,.62),'glass') for s in(1,-1) for y in(-2.6,-1.5,-.4,.7,1.8,2.9)]; m.box((0,-3.72,1.95),(1.9,.04,.8),'glass'); m.box((0,3.72,2.0),(1.5,.04,.5),'glass'); [m.cyl((s*.8,-3.7,1.05),(s*.8,-3.78,1.05),.14,.14,'lamp',8) for s in(1,-1)]; m.box((0,-3.74,.62),(2.2,.1,.24),'steel_d'); [m.box((x,y,2.78),(.8,.9,.42),c) for x,y,c in((-.4,1.2,'bamboo'),(.5,1.5,'tent2'),(0,2.4,'rust'))]; a.part('body',m)
    for n,x,y in(('wheel_fl',1.0,-2.4),('wheel_fr',-1.0,-2.4),('wheel_l',1.0,2.3),('wheel_r',-1.0,2.3)): a.part(n,wheel(x,y,.46,.28),(x,y,.46))
    return a
def tourboat():   # the long covered engine boat that carries visitors on the lake
    a=Asset('tour_boat','boats'); m=M(); L=14
    hull(m,L,[(0,1.5),(.15,2.5),(.5,2.9),(.82,2.0),(1,.16)],[(0,.2),(.2,-.36),(.5,-.46),(.82,-.28),(1,1.0)],[(0,1.15),(.25,.82),(.55,.78),(.82,1.0),(1,1.8)],n=18,floor=-.05,col='wood_l',band='red',wl=.08)
    for y in(4.2,2.6,1.0,-.6,-2.2): [m.box((s*.82,y,.62),(.42,.9,.1),'blue') for s in(1,-1)]
    for y in(4.9,2.7,.5,-1.7,-3.4): [m.cyl((s*1.22 if y>-3 else s*1.05,y,.8),(s*1.2 if y>-3 else s*1.02,y,2.5),.05,.05,'white',5) for s in(1,-1)]
    m.loft([[(-1.55,y,2.46),(-.9,y,2.62),(0,y,2.68),(.9,y,2.62),(1.55,y,2.46)] for y in(5.3,.6,-3.9)],'canopy'); m.loft([[(-1.5,y,2.42),(0,y,2.6),(1.5,y,2.42)] for y in(5.25,-3.85)],'wood_d'); [m.box((s*1.55,.7,2.42),(.06,9.2,.2),'red') for s in(1,-1)]; [m.box((0,y,2.46),(3.1,.06,.16),'red') for y in(5.3,-3.9)]
    [m.box((s*1.25,y,1.3),(.04,1.9,.06),'marigold') for s in(1,-1) for y in(3.8,1.6,-.6)]; [m.cyl((s*1.5,y,.72),(s*1.5,y+.02,.72),.28,.28,'black',8) for s in(1,-1) for y in(3.2,-.8)]
    m.box((0,5.9,.95),(1.7,1.4,.06),'wood_l'); a.part('hull',m); longtail(a,(0,5.0,.35),3.2)
    for n,p in dict(seat=(-.5,6.0,1.0),pass_0=(-.8,2.6,.72),pass_1=(.8,2.6,.72),pass_2=(-.8,1.0,.72),pass_3=(.8,1.0,.72),pass_4=(-.8,-.6,.72),pass_5=(.8,-.6,.72),cargo_0=(0,-4.6,.3),lamp=(0,-6.2,1.8),wake_l=(1.2,6,0),wake_r=(-1.2,6,0)).items(): a.empty(n,p)
    return a
def kayak():
    a=Asset('kayak','boats'); m=M(); hull(m,4.2,[(0,.06),(.3,.66),(.6,.74),(1,.06)],[(0,.14),(.5,-.1),(1,.16)],[(0,.36),(.5,.24),(1,.4)],n=10,col='orange',bottom='orange',wl=-9,deck=.26,deckcol='orange',lip='signal'); m.box((0,.35,.3),(.5,.8,.08),'black'); a.part('hull',m); p=M(); p.cyl((-1.05,.0,.75),(1.05,0,.75),.025,.025,'alu',5); [p.box((s*1.1,0,.75),(.34,.05,.18),'signal') for s in(1,-1)]; a.part('paddle',p,(0,0,.75)); a.empty('seat',(0,.4,.36)); return a
def lampboat():   # night fishing: a lift net on bamboo arms and a pressure lamp over the water
    a=Asset('lamp_boat','boats'); m=M(); L=8.6; hull(m,L,[(0,.8),(.2,1.7),(.5,2.0),(.8,1.3),(1,.12)],[(0,.25),(.2,-.24),(.5,-.34),(.8,-.2),(1,.8)],[(0,.9),(.25,.52),(.55,.46),(.8,.66),(1,1.4)],n=14,floor=-.1,col='wood_d',band='green',wl=.06)
    for y in(2.8,1.2,-1.6): m.box((0,y,.34),(1.6,.26,.05),'wood_l')
    m.arch(3.4,1.3,1.6,1.05,.46,'thatch',n=7,ribs=2); m.box((.3,-.2,.1),(.8,.8,.36),'tent2'); a.part('hull',m)
    n=M(); n.cyl((0,-2.6,.7),(0,-2.9,3.6),.07,.05,'bamboo',6); top=(0,-2.9,3.5); c=[(x,-6.4+y,.35) for x,y in((-2.1,-2.1),(2.1,-2.1),(2.1,2.1),(-2.1,2.1))]; [n.tube([(0,-6.2,3.2),q],.04,'bamboo',4) for q in c]; n.tube([top,(0,-6.2,3.2)],.06,'bamboo',5)
    for i in range(4): p,q=c[i],c[(i+1)%4]; n.tube([p,q],.025,'rope',3)
    for k in range(1,6): t=k/6; sag=lambda u,v:-1.1*math.sin(math.pi*u)*math.sin(math.pi*v); P=lambda u,v:(-2.1+4.2*u,-8.5+4.2*v,.35+sag(u,v)); n.tube([P(t,v/5) for v in range(6)],.014,'gamcha2',3); n.tube([P(v/5,t) for v in range(6)],.014,'gamcha2',3)
    a.part('lift_net',n,(0,-2.6,.7)); l=M(); l.tube([(.85,-2.2,.5),(1.0,-2.6,2.0),(1.5,-3.4,2.2)],.04,'bamboo',4); l.cyl((1.5,-3.4,1.72),(1.5,-3.4,2.05),.15,.12,'lamp',8); l.cyl((1.5,-3.4,2.05),(1.5,-3.4,2.16),.24,.05,'steel_d',8); l.cyl((1.5,-3.4,1.62),(1.5,-3.4,1.72),.17,.17,'marigold',8); a.part('lamp_arm',l,(.85,-2.2,.5)); longtail(a,(0,3.2,.1),2.8)
    for k,p in dict(seat=(0,2.6,.4),mate=(0,-1.6,.4),lamp=(1.5,-3.4,1.9),net=(0,-6.4,.2),cargo_0=(.3,-.2,.3),wake_l=(.8,3.6,0),wake_r=(-.8,3.6,0)).items(): a.empty(k,p)
    return a

# ---------- places by the lake
def deckposts(m,xs,ys,z,d=-2.4,c='trunk'): [m.cyl((x,y,d),(x,y,z),.1,.1,c,5) for x in xs for y in ys]
def hut(m,x,y,z,w,d,h,roof='thatch',wall='bamboo',rise=1.5,o=.5):
    m.box((x,y,z+h/2),(w,d,h),wall)
    for s in(1,-1): m.quad([(x-w/2-o,y+s*(d/2+o),z+h-.12),(x+w/2+o,y+s*(d/2+o),z+h-.12),(x+w/2+o*.6,y,z+h+rise),(x-w/2-o*.6,y,z+h+rise)][::s],roof); m.quad([(x-w/2-o,y+s*(d/2+o),z+h-.18),(x+w/2+o,y+s*(d/2+o),z+h-.18),(x+w/2+o*.6,y,z+h+rise-.06),(x-w/2-o*.6,y,z+h+rise-.06)][::-s],'wood_d')
    for s in(1,-1): m.add([(x+s*w/2,y-d/2,z+h-.02),(x+s*w/2,y+d/2,z+h-.02),(x+s*w/2,y,z+h+rise*.86)],[(0,1,2),(2,1,0)],wall)
def cafe():   # an open bamboo cafe on posts, half over the water
    m=M(); deckposts(m,(-6,-2,2,6),(-4,-1,2,5),1.1); m.box((0,.5,1.12),(13.4,10.4,.18),'wood_l'); hut(m,-3.4,3.4,1.2,5.4,3.6,2.3,'thatch','bamboo'); m.box((-3.4,1.55,2.1),(2.4,.06,1.1),'wood_d'); m.box((-3.4,1.3,1.75),(2.8,.5,.12),'wood')
    for x in(.6,6.0): [m.cyl((x,y,1.2),(x,y,3.7),.09,.09,'bamboo',5) for y in(-3.9,1.2)]
    for s in(1,-1): m.quad([(0,-1.35+s*3.2,3.5),(6.6,-1.35+s*3.2,3.5),(6.3,-1.35,5.0),(.3,-1.35,5.0)][::s],'thatch'); m.quad([(0,-1.35+s*3.2,3.44),(6.6,-1.35+s*3.2,3.44),(6.3,-1.35,4.94),(.3,-1.35,4.94)][::-s],'wood_d')
    for x,y in((1.9,-2.6),(4.7,-2.6),(1.9,-.2),(4.7,-.2),(-2.2,-2.8),(-4.8,-2.8)): m.cyl((x,y,1.2),(x,y,1.9),.08,.08,'wood_d',5); m.cyl((x,y,1.9),(x,y,1.98),.5,.5,'wood',8); [m.box((x+dx,y+dy,1.45),(.36,.36,.5),c) for dx,dy,c in((.8,0,'tent2'),(-.8,0,'tent2'))]
    for y in(-4.6,): m.tube([(-6.6,y,2.0),(6.6,y,2.0)],.05,'bamboo',5); [m.cyl((x,y,1.1),(x,y,2.05),.05,.05,'bamboo',5) for x in range(-6,7,2)]
    L=[(-6.4+i*1.6,-4.5,3.0-.35*math.sin(math.pi*((i%4)/4))) for i in range(9)]; m.tube(L,.02,'black',3); [m.ball((x,y,z-.1),.09,'lamp',5,4) for x,y,z in L]; [m.cyl((x,-4.5,1.1),(x,-4.5,3.05),.05,.05,'bamboo',5) for x in(-6.4,0,6.4)]
    m.box((5.2,-7.2,.5),(2.2,5.4,.14),'wood'); deckposts(m,(4.4,6.0),(-9.4,-6.4),.5); [m.box((5.0,-5.0-i*.3,.95-i*.14),(1.6,.3,.08),'wood_l') for i in range(3)]; return one('lake_cafe',m,'shore',mooring=(8.5,-8,0),board=(-3.4,1.3,4.6),keeper=(-3.4,2.0,1.2),table_0=(1.9,-2.6,2.0),table_1=(4.7,-2.6,2.0))
def cottage():
    m=M(); deckposts(m,(-2,0,2),(-2.4,0,1.8),1.0,-1.6); m.box((0,-.3,1.02),(5,5.6,.16),'wood_l'); hut(m,0,.6,1.1,4.2,3.2,2.2,'tin_r','wood_l',1.6,.6); m.box((0,-1.02,2.0),(.95,.06,1.7),'wood_d'); [m.box((x,-1.02,2.2),(.8,.06,.8),'glass') for x in(-1.4,1.4)]; m.tube([(-2.4,-3.0,1.9),(2.4,-3.0,1.9)],.05,'bamboo',5); [m.cyl((x,-3.0,1.0),(x,-3.0,1.95),.05,.05,'bamboo',5) for x in(-2.4,-1.2,0,1.2,2.4)]; return one('lake_cottage',m,'shore',lamp=(0,-1.2,3.0))
def tent(c='tent',name='tent'):
    def f():
        m=M(); z=1.55; m.quad([(-1.15,1.3,0),(-1.15,-1.3,0),(0,-1.1,z),(0,1.1,z)],c); m.quad([(1.15,-1.3,0),(1.15,1.3,0),(0,1.1,z),(0,-1.1,z)],c); m.add([(-1.15,1.3,0),(1.15,1.3,0),(0,1.1,z)],[(0,1,2)],c); m.add([(-1.15,-1.3,0),(-.25,-1.24,0),(0,-1.1,z)],[(0,1,2)],'canopy'); m.add([(1.15,-1.3,0),(.25,-1.24,0),(0,-1.1,z)],[(2,1,0)],'canopy'); m.box((0,0,.03),(2.3,2.6,.06),'steel_d'); [m.tube([(0,s*1.1,z),(0,s*2.1,0)],.015,'rope',3) for s in(1,-1)]; return one(name,m,'camp',inside=(0,0,.1))
    return f
def campfire():
    a=A_('campfire','camp'); m=M(); m.cyl((0,0,0),(0,0,.05),.75,.75,'ash',9); [m.ball((.72*math.cos(i*.785),.72*math.sin(i*.785),.1),.17,'rock_d' if i%2 else 'rock',5,4) for i in range(8)]; [m.cyl((.5*math.cos(t),.5*math.sin(t),.1),(-.1*math.cos(t),-.1*math.sin(t),.42),.07,.05,'trunk',5) for t in(0,1.3,2.5,3.8,5)]; a.part('base',m); f=M(); [f.cyl((x,y,.12),(x*.3,y*.3,h),r,.01,c,5) for x,y,h,r,c in((0,0,1.15,.24,'ember'),(.16,.08,.8,.17,'flame'),(-.15,.1,.7,.16,'flame'),(.02,-.16,.85,.17,'ember'))]; a.part('flame',f,(0,0,.12)); a.empty('light',(0,0,.8)); return a
def A_(n,g): return Asset(n,g)
def firewood(): m=M(); [m.cyl((-.5,y,.1+z),(.5,y+.03,.1+z),.09,.08,'trunk' if i%2 else 'wood_d',6) for i,(y,z) in enumerate(((-.2,0),(0,0),(.2,0),(-.1,.16),(.1,.16),(0,.32)))]; m.box((0,0,.2),(.06,.62,.5),'rope'); return one('pickup_firewood',m,'pickups')
def fishbasket(): m=M(); m.loft([[(r*math.cos(2*math.pi*i/10),r*math.sin(2*math.pi*i/10),z) for i in range(10)] for r,z in((.3,0),(.45,.2),(.48,.42))],'bamboo',close=True,cap=True,colfn=lambda j,i:'bamboo' if (i+j)%2 else 'wood_l'); r=R(5); [m.ball((r.uniform(-.28,.28),r.uniform(-.28,.28),.46+r.random()*.1),.09,'fish',5,4,(.5,1.9,.5)) for _ in range(16)]; return one('pickup_fish',m,'pickups')
def jars():   # fuel sold from bottles on a table
    m=M(); m.box((0,0,.75),(2.0,.8,.08),'wood_l'); [m.cyl((x,y,0),(x,y,.75),.05,.05,'wood_d',4) for x in(-.9,.9) for y in(-.32,.32)]; [m.cyl((x,y,.8),(x,y,1.12),.1,.09,c,7) or m.cyl((x,y,1.12),(x,y,1.24),.045,.045,'white',6) for x,y,c in((-.75,0,'signal'),(-.45,.1,'signal'),(-.15,-.05,'orange'),(.15,.1,'signal'),(.45,0,'orange'),(.75,.08,'signal'))]; [m.cyl((x,y,0),(x,y,2.4),.045,.045,'bamboo',5) for x in(-1.1,1.1) for y in(-.6,.7)]; m.quad([(-1.4,-1.0,2.25),(1.4,-1.0,2.25),(1.4,1.0,2.6),(-1.4,1.0,2.6)],'tin_r'); m.box((.2,.9,.4),(.6,.6,.8),'blue'); return one('jar_stall',m,'shore',pump=(0,-.9,1.0),board=(0,-1.0,2.3),keeper=(0,.7,0))
def pump():
    m=M(); m.box((0,0,.1),(9,6,.2),'concrete'); [m.cyl((x,0,.2),(x,0,4.2),.16,.16,'white',7) for x in(-2.8,2.8)]; m.box((0,0,4.4),(9.4,6.2,.5),'sig_red'); m.box((0,0,4.4),(9.5,6.3,.16),'white'); [m.box((x,0,.95),(.7,.5,1.5),'cream') or m.box((x,-.27,1.3),(.5,.04,.4),'black') or m.box((x,0,1.76),(.74,.54,.14),'sig_red') for x in(-1.1,1.1)]; m.box((0,5.4,1.5),(6.4,3,3),'cream'); m.box((0,3.88,1.6),(3.4,.05,1.5),'glass'); m.box((0,5.4,3.08),(6.8,3.4,.18),'concrete_d'); return one('fuel_pump',m,'shore',pump=(0,-1.2,1.0),board=(0,-3.1,4.4))
def stalls():
    m=M()
    for k,(x,c) in enumerate(((-3.6,'tin'),(0,'tin_r'),(3.6,'tin'))):
        m.box((x,.6,1.2),(3.2,2.4,2.4),'wood_l' if k%2 else 'bamboo'); m.box((x,-.64,1.4),(2.6,.06,1.4),'wood_d'); m.box((x,-.95,.62),(2.8,.7,.5),'wood'); m.quad([(x-1.8,-1.9,2.3),(x+1.8,-1.9,2.3),(x+1.8,2.1,3.2),(x-1.8,2.1,3.2)],c); r=R(k); [m.ball((x-1.1+.28*i,-.95+r.uniform(-.2,.2),.98),.14,r.choice((('pine','marigold'),('leaf_l','paddy'),('sig_red','leaf_l'))[k]),5,4) for i in range(9)]
    return one('bazar_stalls',m,'shore',board=(0,-2,2.6),keeper=(0,-.3,0))
def vihara():   # a quiet golden spire on a white base, seen from the water. Never a target, never a prop for a joke
    m=M(); n=12; ring=lambda r,z:[(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),z) for i in range(n)]; m.box((0,0,.4),(9,9,.8),'white'); m.box((0,0,1.0),(7.2,7.2,.5),'cream'); m.loft([ring(r,z) for r,z in((3.0,1.2),(3.0,1.6),(2.6,1.9),(2.3,2.8),(1.5,3.9),(.8,4.5),(.75,4.8),(.5,5.6),(.28,6.8),(.06,8.6))],'gold',close=True,colfn=lambda j,i:'gold_d' if j in(1,5) else 'gold'); [m.box((x,y,1.6),(.6,.6,1.2),'white') or m.cyl((x,y,2.2),(x,y,3.2),.28,.02,'gold',6) for x in(-3.2,3.2) for y in(-3.2,3.2)]; return one('vihara_spire',m,'shore')
def hang_tower():
    m=M(); [m.box((s*1.35,0,3.6),(.5,.6,8.4),'sig_red') for s in(1,-1)]; [m.box((0,0,z),(3.2,.5,.45),'white') for z in(4.2,7.4)]; m.box((0,0,-1.2),(4,2,2.6),'concrete_d'); return one('hanging_tower',m,'shore',cable_l=(1.35,0,7.8),cable_r=(-1.35,0,7.8),deck=(0,0,2.2))
def hang_span():   # 6 m of deck. Cables are drawn by the game between towers
    m=M(); [m.box((0,-2.75+i*.5,0),(2.0,.42,.07),'wood_l' if i%3 else 'wood') for i in range(12)]; [m.box((s*.95,0,-.06),(.08,6,.1),'steel_d') for s in(1,-1)]; [m.cyl((s*1.02,y,0),(s*1.02,y,1.05),.03,.03,'white',4) for s in(1,-1) for y in(-2.8,-.95,.95,2.8)]; [m.cyl((s*1.02,-3,z),(s*1.02,3,z),.025,.025,'white',4) for s in(1,-1) for z in(.55,1.05)]; return one('hanging_span',m,'shore')
def road_bridge():   # 12 m of concrete road bridge
    m=M(); m.box((0,0,-.35),(9.4,12,.7),'concrete'); m.box((0,0,.02),(8.0,12,.06),'steel_d'); [m.box((s*4.5,0,.45),(.3,12,.9),'white') for s in(1,-1)]; [m.box((s*4.5,y,.5),(.34,.5,1.0),'sig_red') for s in(1,-1) for y in(-4,0,4)]; m.box((0,0,-3.4),(6.4,1.2,5.6),'concrete_d'); return one('road_bridge',m,'shore')
def dam():   # 20 m of the Kaptai dam with two gates
    m=M(); m.box((0,0,4.0),(8,20,10),'concrete',top=.55,topy=1); m.box((0,0,9.3),(5,20,.6),'concrete_d'); [m.box((-2.9,y,6.2),(1.2,5.4,5.6),'steel_d') for y in(-5,5)]; [m.box((-1.4,y,10.6),(2.6,1.2,3.2),'cream') for y in(-9.4,0,9.4)]; m.box((-1.4,0,12.3),(3,20,.5),'concrete_d'); return one('dam_block',m,'shore')

# ---------- hills
def falls(name='waterfall',H=17,seed=3,w=2.0):
    def f():
        m=M(); r=R(seed)
        for j in range(7):
            z=j*H/7; k=1-.35*j/7
            for i in range(-4,5):
                x=i*2.6+r.uniform(-.5,.5); d=3.6*k-.25*abs(i)+r.uniform(-.7,.7)-(1.6 if abs(i)<=1 else 0); hh=H/7+r.uniform(.1,.9); m.box((x,4.5-d/2,z+hh/2),(3.0+r.uniform(0,.6),d+3,hh),('rock','rock_d','rock_l')[int(r.random()*3)],rz=r.uniform(-.14,.14),top=r.uniform(.82,.98))
        for i in range(-5,6): x=i*2.2; m.ball((x,5+r.uniform(-.5,1),H+.6+r.uniform(-.4,.6)),1.5+r.random()*.7,('garjan','garjan_d','leaf_l')[int(r.random()*3)],7,5,(1,1,.75),.25,i+9)
        for _ in range(16): x=r.uniform(-9,9); m.ball((x,r.uniform(-2.6,.6)+abs(x)*.1,.1),.5+r.random()*.7,('rock','rock_d','rock_l')[int(r.random()*3)],6,4,(1.1,1,.7),.3,_)
        for _ in range(9): x=r.choice((-1,1))*r.uniform(3,9.5); m.ball((x,2.0+r.uniform(-.4,.5),r.uniform(2,H*.8)),.9+r.random()*.5,('garjan','leaf_d','leaf_l')[int(r.random()*3)],6,4,(1,.8,.7),.3,_+50)
        a=A_(name,'places'); a.part('rock',m); u=M(); n=12
        pr=lambda t:(1.5-2.0*(1-t)-(.9 if t<.45 else 0)); u.loft([[(x*w*1.7*(1+.5*(1-t)),pr(t)-1.3-.25*(x==-.2),max(.05,H*t)) for x in(-.5,-.2,.15,.5)] for t in [1-k/n for k in range(n+1)]],'fall',colfn=lambda j,i:'fall_d' if (j+i)%4==0 else 'fall'); a.part('water',u,(0,0,H)); p=M(); p.cyl((0,-3.0,.02),(0,-3.0,.12),4.4,4.0,'fall_d',10); p.cyl((0,-2.6,.1),(0,-2.6,.2),2.6,2.2,'fall',9); a.part('pool',p); a.empty('spray',(0,-1.2,.6)); a.empty('photo',(0,-12,1)); a.empty('mooring',(5,-13,0)); return a
    return f
def garjan(seed=1,name='garjan_tree',h=8.5):
    def f():
        m=M(); r=R(seed); m.cyl((0,0,0),(.15,0,h*.72),.26,.15,'concrete_d',6,False)
        for i in range(5): t=i*1.26+seed; q=1.05 if i else 0; m.ball((q*math.cos(t),q*math.sin(t),h*.78+(1.1 if not i else r.uniform(-.7,.5))),1.2+r.random()*.35,('garjan','garjan_d','garjan','leaf_l')[i%4],7,5,(1,1,.85),.25,seed*10+i)
        return one(name,m,'forest')
    return f
def bamboo(seed=4,name='bamboo_clump'):
    def f():
        m=M(); r=R(seed)
        for i in range(13):
            t=i*2.4; q=.15+.045*i; x,y=q*math.cos(t),q*math.sin(t); h=4.6+r.random()*2.2; lean=.45+r.random()*.5; pts=[(x+lean*s*s*1.5*math.cos(t),y+lean*s*s*1.5*math.sin(t),h*(s-.12*s*s)) for s in(0,.4,.75,1)]; m.tube(pts,.06,'bamboo_g' if i%3 else 'paddy',4)
            for s in(2,3): m.ball(pts[s],.55+.2*r.random(),('bamboo_g','bamboo_d','leaf_l')[int(r.random()*3)],5,4,(1.2,1.2,.55),.4,i*7+s)
        return one(name,m,'forest')
    return f
def scrub(): m=M(); r=R(6); [m.ball((r.uniform(-.9,.9),r.uniform(-.9,.9),.35),.5+r.random()*.35,('garjan','leaf_l','bamboo_d','leaf')[int(r.random()*4)],6,4,(1,1,.75),.3,i) for i in range(6)]; return one('hill_scrub',m,'forest')
def pineapple():
    m=M(); m.box((0,0,.04),(7,7,.14),'laterite')
    for i in range(6): m.box((0,-3+i*1.2,.14),(7,.55,.14),'laterite_l'); [m.cyl((x*1.0,-3+i*1.2,.2),(x*1.0,-3+i*1.2,.62),.3,.02,'bamboo_g' if (x+i)%3 else 'leaf_d',5) or ((x+i)%2 or m.ball((x*1.0,-3+i*1.2,.55),.13,'pine',5,4,(1,1,1.4))) for x in range(-3,4)]
    return one('pineapple_rows',m,'forest')
def jumhut(): m=M(); deckposts(m,(-1.3,1.3),(-1,1),1.9,-.6,'bamboo'); m.box((0,-.2,1.9),(3.4,3.2,.14),'bamboo'); hut(m,0,.3,1.95,2.6,1.9,1.5,'thatch','bamboo',1.1,.5); m.tube([(1.1,-1.9,.0),(.9,-1.7,1.9)],.06,'bamboo',4); m.tube([(.6,-1.9,.0),(.5,-1.7,1.9)],.06,'bamboo',4); return one('jum_hut',m,'forest')
def rocks(): m=M(); r=R(12); [m.ball((r.uniform(-1.4,1.4),r.uniform(-1.2,1.2),.15),.4+r.random()*.6,('rock','rock_d','laterite')[int(r.random()*3)],6,4,(1.1,1,.75),.3,i) for i in range(7)]; return one('shore_rocks',m,'forest')
def stumps(): m=M(); r=R(21); [m.cyl((x,y,-1.2),(x+r.uniform(-.2,.2),y,r.uniform(.3,1.5)),.2,.13,'trunk' if i%2 else 'wood_d',6) for i,(x,y) in enumerate(((-1.4,.2),(-.3,-.9),(.6,.5),(1.5,-.4),(.1,1.4)))]; return one('drowned_stumps',m,'hazards')
def mudslip(): m=M(); r=R(31); [m.ball((r.uniform(-3.4,3.4),r.uniform(-2.6,2.6),.1),.7+r.random()*1.1,('laterite','laterite_d','laterite_l')[int(r.random()*3)],6,4,(1.2,1.1,.6),.3,i) for i in range(16)]; m.cyl((-3,.5,.5),(2.6,-.8,1.2),.22,.14,'trunk',6); return one('mud_slip',m,'hazards')
def elephant(k=1.0,name='elephant',calf=False):
    def f():
        a=A_(name,'wildlife'); E,D='elephant','elephant_d'; m=M(); m.ball((0,.25,2.05),1.02,E,9,6,(.92,1.42,.95)); m.ball((0,-.75,2.2),.86,E,8,6,(.95,1,.95)); m.tube([(0,1.65,2.2),(0,1.85,1.6),(0,1.8,1.1)],.06,D,4); a.part('body',m)
        for n,x,y in(('leg_fl',.48,-.75),('leg_fr',-.48,-.75),('leg_bl',.48,1.0),('leg_br',-.48,1.0)): l=M(); l.cyl((x,y,0),(x,y,1.65),.27,.33,D if n[4]=='f' else E,8); a.part(n,l,(x,y,1.6))
        h=M(); h.ball((0,-1.72,2.6),.68,E,8,6,(.88,.95,1.05)); [h.add([(s*.5,-1.6,3.0),(s*1.25,-1.35,2.95),(s*1.3,-1.3,2.2),(s*.75,-1.45,1.85),(s*.5,-1.62,2.2)],[(0,1,2,3,4),(4,3,2,1,0)],D) for s in(1,-1)]; T=[(0,-2.25,2.45),(0,-2.55,1.9),(0,-2.6,1.25),(0,-2.45,.6),(0,-2.62,.35)]; [h.cyl(p,q,r0,r1,E,7) for (p,q,r0,r1) in zip(T[:-1],T[1:],(.3,.24,.18,.12),(.24,.18,.12,.09))]; [h.box((s*.36,-2.2,2.75),(.06,.06,.08),'black') for s in(1,-1)]
        if not calf: [h.tube([(s*.28,-2.2,2.15),(s*.36,-2.65,1.85),(s*.34,-2.95,1.95)],.07,'tusk',5) for s in(1,-1)]
        a.part('head',h,(0,-1.2,2.6))
        for q in a.nodes: q[1].v=[tuple(c*k for c in p) for p in q[1].v]
        a.nodes=[(n,m_,tuple(c*k for c in p),pa) for n,m_,p,pa in a.nodes]; return a
    return f
def milestone(): m=M(); m.box((0,0,.4),(.6,.24,.8),'white'); m.cyl((0,-.12,.8),(0,.12,.8),.3,.3,'signal',10); return one('milestone',m,'road')
def bendsign(): m=M(); m.cyl((0,0,0),(0,0,2.1),.045,.045,'steel',5); m.add([(-.55,-.04,1.5),(.55,-.04,1.5),(0,-.04,2.45)],[(0,1,2),(2,1,0)],'sig_red'); m.add([(-.36,-.06,1.6),(.36,-.06,1.6),(0,-.06,2.22)],[(0,1,2),(2,1,0)],'white'); return one('bend_sign',m,'road')
def guard(): m=M(); [m.box((0,-2.4+i*1.6,.4),(.26,.3,.8),'white' if i%2 else 'sig_red') for i in range(4)]; return one('guard_posts',m,'road')
VEHICLES=[cng,jeep,bus]
MODELS=VEHICLES+[tourboat,kayak,lampboat,cafe,cottage,tent(),tent('tent2','tent_blue'),campfire,firewood,fishbasket,jars,pump,stalls,vihara,hang_tower,hang_span,road_bridge,dam,falls(),falls('waterfall_small',10,8,1.3),garjan(),garjan(5,'garjan_young',6.2),bamboo(),bamboo(9,'bamboo_young'),scrub,pineapple,jumhut,rocks,stumps,mudslip,elephant(),elephant(.52,'elephant_calf',True),milestone,bendsign,guard]
