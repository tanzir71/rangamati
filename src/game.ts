import {act,joma,newRun,offersFor,summary} from './jobs/run'
import {newSeed} from './jobs/rng'
import {makeAtlas} from './jobs/atlas'
import {isNight} from './jobs/calendar'
import {ride} from './jobs/comfort'
import {makeSaves} from './jobs/save'
import {places,setSeed,type Place} from './world'
import {position,dt,move,closest,type Body} from './sim/motion'
import type {Run,By,Job,Atlas} from './jobs/types'
import {nightTick,nightAction} from './sim/night'
import {sound} from './audio/sound'
import {saveCard} from './ui/share'
import {change} from './ui/settings'
import {Conditions} from './sim/environment'
import {weatherModels} from './render/weather'
import {restorePlaces,extend,floatFree} from './world/extend'
import {Traffic} from './sim/traffic'
import {buildSites,townModels} from './render/sites'
import type {Photo} from './ui/photo'
import {input,keys,resetInput} from './input'
import {burn,help,pour,refill} from './sim/fuel'
import {pathFor,chart} from './ui/chart'
import type {Id,Point} from './world'
import {RIDE,DRIVE,HELP,PACE,SAVE} from './tuning'
import {screen,download} from './ui/screens'
import {el} from './ui/hud'
import {vehicle,load,resetMap} from './render/scene'
import {crew} from './render/crew'

const enabled=new Set(['fare','shared','ferry','cargo','clinic','tow','fuelrun','tour','haul','overnight','fry'])
export class Game{
 saves=makeSaves()
 settings=this.saves.settings()
 remap=''
 constructor(){delete this.settings.album;this.settings.reduce??=matchMedia('(prefers-reduced-motion:reduce)').matches}
 conditions=new Conditions()
 get capacity(){return RIDE[this.b.ride].tank}
 run:Run=newRun({seed:newSeed(),siteId:9})
 current=this.saves.loadRun()
 atlas:Atlas=makeAtlas({places},this.run.seed)
 b=position(places[9],'cng',.9)
 prev={...this.b}
 page='title'
 from='title'
 offers:Job[]=[]
 msg=''
 remain=0
 age=0
 lastSave=0
 error=''
 active=false
 seed=newSeed()
 destination?:Id
 path:Point[]=[]
 traffic=new Traffic()
 photo?:Photo
 shutter=0
 shoot=false
 get sky(){return this.conditions.sky}
 stroke=0
 side=''
 get fuel(){return RIDE[this.b.ride].fuel}
 get dry(){return this.run.fuel[this.fuel]<=0}
 get freeCans(){return Math.max(0,Math.min(this.run.cans,4-this.run.aboard.people-Math.ceil((this.run.job?.kg??0)/100)))}
 follow(id?:Id){
 this.destination=id;this.path=id!=null?pathFor(this,id):[]
 }
 get by():By{return this.b.ride==='cng'?'road':'water'}
 get at(){return Math.abs(this.b.v)<DRIVE.stopMps?closest(this.b):undefined}
 get stage(){return this.run.job?.stages[this.run.stage]}
 get mood(){if(this.sky==='squall'||this.sky==='rain')return 'storm';if(this.sky==='fog')return 'fogm';const h=this.run.hour%24;return isNight(h)?'night':h<7?'dawn':h>=17?'dusk':'day'}
 get inRing(){const s=this.stage,b=this.b;return s&&s.by===this.by&&Math.hypot(s.x-b.x,s.z-b.z)<=s.radiusM&&Math.abs(b.v)<DRIVE.stopMps}
 get stageTime(){const k=this.stage?.kind;return k==='board'?PACE.boardS:k==='load'?PACE.loadS:k==='view'?PACE.viewS:k==='release'?12:1}
 get afterDusk(){return this.run.hour>=18}
 get level(){return this.run.level}
 get day(){return this.run.day-this.run.startDay+1}
 notice(text:string,seconds=3){this.msg=text;this.remain=seconds}
 show(page=''){
 this.page=page;resetInput();el('hud').hidden=!!page;el('menu').hidden=!page
 if(page==='chart')chart(this);else if(page)screen(this)
 }
 save(){
 if(!this.active||this.run.over)return
 this.lastSave=this.age;this.run.pose=this.b;this.run.unsafe=this.conditions.unsafe;if(!this.run.unsafe)this.run.safePose={...this.b}
 if(!this.saves.saveRun(this.run)||!this.saves.persistent)this.error='Storage unavailable. This run only lasts until you leave.'
 this.current=this.run
 }
 jump(b:Body){this.conditions.reset();this.traffic.reset();this.b=b;Object.assign(this.prev,b);crew(this,true);this.follow(this.stage?.site)}
 async start(r:Run){
 this.run=r;this.atlas=makeAtlas({places:places.slice(0,46)},r.seed);setSeed(r.seed);restorePlaces(this)
 await Promise.all((weatherModels+' '+townModels+' elephant campfire tent hill_jeep hill_bus dingi tour_boat driver_woman tourist tourist_2 student hill_man hill_woman net_man cargo_crate').split(' ').map(load))
 vehicle('cng',r.who);vehicle(r.owns.water,r.who)
 resetMap(this.level);buildSites(this)
 this.jump((r.unsafe?r.safePose:r.pose)??position(this.atlas.site(r.siteId),'cng',this.level))
 this.active=true;this.show();this.save()
 this.notice(r.job?'Trip resumed':'W S · Drive   A D · Steer   Space · Brake   Shift · Cruise',5)
 }
 book(p:Place){
 const r=this.run;r.siteId=p.id;r.parked[this.by]=p.id
 this.offers=[]
 for(let i=0;i<12&&this.offers.length<3;i++){
 const list=offersFor(this.atlas,{...r,reroll:r.reroll+i*101})
 for(const j of list)if(enabled.has(j.type)&&this.offers.length<3&&!(j.type==='overnight'&&j.stages.find(s=>s.kind==='camp')?.site===r.lastCamp))this.offers.push(j)
 }
 this.save();this.show('offers')
 }
 take(j:Job){
 const r=this.run,by=j.stages[0].by
 act.take(r,j);r.jobKg=0;r.guestMood=undefined;r.nightReport=undefined
 this.jump(position(this.atlas.site(r.siteId),r.owns[by],this.level))
 this.show();this.save()
 }
 advance(){
 const r=this.run,s=this.stage!
 r.waitS=0;r.siteId=s.site;r.parked[this.by]=s.site
 if(act.stageDone(r)==='done'){
 if(r.job?.type==='overnight'&&r.guestMood!=null)r.comfort=Math.min(r.guestMood,r.comfort)
 const result=act.complete(r,s.site)
 this.notice('Tk '+result.pay+(result.late?' · Late':' + Tk '+result.tip+' tip'),5)
 }else this.notice(s.kind==='board'?'All aboard':'Ready to go')
 this.follow(this.stage?.site);this.save()
 }
 pass(seconds:number){
 const r=this.run
 if(act.pass(r,seconds)){
 if(this.stage?.kind==='camp'){
 r.comfort=.35;r.guestMood=.35;r.nightReport='The guests missed camp. Return them to the jetty.'
 r.stage=r.job!.stages.length-1;this.follow(this.stage?.site)
 }
 act.dawn(r,false);r.bought={};r.told=[];resetMap(this.level);buildSites(this);floatFree(this);this.follow(this.destination)
 if(r.over){this.active=false;this.current=null;this.saves.addRun(summary(r,Date.now()));this.saves.clearRun();this.show('end')}
 else{this.save();this.show('dawn')}
 }
 }
 tick(){
 if(this.page)return
 this.age+=dt;this.remain-=dt
 const {b,run:r}=this;Object.assign(this.prev,b)
 if(nightTick(this))return
 const manual=this.dry?(this.by==='road'?input.gas*HELP.pushMps:Math.max(0,this.stroke-this.age)*HELP.paddleMps):0
 extend(this)
 const speed=this.conditions.update(this,input.brake)
 const traffic=this.traffic.update(this)*speed*(r.hull<.3&&this.by==='water'?.66:1)
 const quiet=closest(b)?.spot==='quiet'
 if(quiet){b.engine=false;b.light=false}
 if(!r.camp&&!r.cast&&!r.gatherS)move(b,input,this.level,this.dry?0:traffic,quiet?input.gas*HELP.pushMps:manual,this.sky==='rain',this.conditions.blocked);input.boost=false
 burn(this,b.dist-this.prev.dist)
 if(r.job){
 const brake=Math.max(0,Math.abs(this.prev.v)-Math.abs(b.v))/dt/9.81
 r.comfort=ride(r.comfort,dt,{brake,turn:Math.abs(b.turn*b.v)/9.81,load:r.job.type==='clinic'?1.6:r.job.twists.includes('carsick')?1.35:b.ride==='tour'?.8:1})
 const s=this.stage!
 if(s.kind==='swap'&&this.inRing)this.advance()
 else if(!['fish','camp','swap'].includes(s.kind)&&this.inRing&&(!(s.kind==='view'||s.kind==='release')||!b.engine)){
 r.waitS=(r.waitS??0)+dt
 if(r.waitS>=this.stageTime)this.advance()
 }else r.waitS=0
 }
 const p=this.at
 if(p&&p.id!==r.siteId){r.siteId=p.id;r.parked[this.by]=p.id;this.save()}
 if(p&&!b.engine&&keys.has('c')){
 this.shutter+=dt
 if(this.shutter>=2){this.shoot=true;this.shutter=0}
 }else this.shutter=0
 this.pass(dt)
 if(this.age-this.lastSave>SAVE.everyS)this.save()
 }
 switchAt(p:Place){
 const r=this.run,other=this.by==='road'?'water':'road'
 if(!p.moor||!p.stand)return
 r.siteId=p.id;r.parked[this.by]=p.id
 if(r.parked[other]!==p.id){
 const d=other==='road'?this.atlas.byRoad(r.parked.road,p.id):this.atlas.byWater(r.parked.water,p.id,r.level)
 if(d==null||!act.send(r,other,d)){this.notice('The helper needs more taka');return}
 }
 this.jump(position(p,r.owns[other],this.level));this.show();this.save()
 }
 action(k:string){
 const {run:r,b,page}=this,p=this.at
 if(nightAction(this,k))return
 if(page){
 if(k==='settings'||k==='credits'){this.from=page;this.show(k);return}
 if(k==='png'){void saveCard(this);return}
 if(change(this,k))return
 if(k==='forest'){this.settings.forest=!this.settings.forest;this.saves.saveSettings({...this.saves.settings(),...this.settings});if(this.settings.forest&&this.conditions.hazard?.kind==='elephants')this.conditions.hazard=undefined;this.show(page);return}
 if(k==='tour'||k==='speed'){
 if(act.upgrade(r,'water',k)){
 vehicle(k,r.who);r.parked.water=r.siteId
 if(this.by==='water'&&p)this.jump(position(p,k,this.level))
 this.save();this.show()
 }else{this.show();this.notice('Check your balance or current boat')}
 return
 }
 if(['shop','about','album'].includes(k)){this.from=page;this.show(k);return}
 if(k.startsWith('buy-')){
 const key=k.slice(4)
 if(key==='repair')act.mend(r)
 else if(key==='sell')act.sellCards(r)
 else act.buy(r,key as 'food'|'can'|'wood'|'ice')
 this.save();this.show('shop');return
 }
 if(k==='m'&&page==='chart'||k==='follow'){this.show();return}
 if(k==='unroute'){this.follow(this.stage?.site);this.show();return}
 if(k.startsWith('to-')){this.destination=k.includes(':')?k.slice(3):+k.slice(3);this.show('chart');return}
 if(k==='fuel'){this.show('fuel');return}
 if(k==='use'){refill(this);this.show();return}
 if(k==='help'){help(this);if(this.page==='fuel')this.show();return}
 if(k==='escape'||k==='back'){this.show((page==='end'||page==='title')?'title':page==='share'?'end':['new','past','album','about','settings','credits'].includes(page)?this.from:this.active?'':'title');return}
 if(k==='new'||k==='past'){this.from=page;this.seed=newSeed();this.show(k)}
 if(k==='title'){this.save();this.active=false;this.show('title')}
 if(k==='resume'&&this.current)void this.start(this.current)
 if(k==='continue')this.show()
 if(k==='start'){
 const seed=(el('seed') as HTMLInputElement).value.trim().replace(/[^a-z0-9_-]/gi,'').slice(0,28)||this.seed
 void this.start(newRun({seed,day:+(el('season') as HTMLSelectElement).value,siteId:9,who:(el('driver') as HTMLSelectElement).value}))
 }
 if(k==='share')this.show('share')
 if(k==='copy')navigator.clipboard.writeText('Rangamati · Tk '+r.earned+' in '+(this.day-1)+' days · '+r.seed+' https://tanzir71.github.io/rangamati/').then(()=>el('copy').textContent='Copied').catch(()=>el('copy').textContent='Select the score to copy it')
 if(k.startsWith('replay-')){this.seed=String(this.saves.runs()[+k.slice(7)].seed).replace(/[^a-z0-9_-]/gi,'').slice(0,28);this.show('new')}
 if(k==='export')download('rangamati.txt',new Blob([this.saves.exportAll()],{type:'text/plain'}))
 if(k==='import')el('file').click()
 if(k==='clear'&&r.last&&r.marks&&r.money>=r.last.due){r.money-=r.last.due;r.marks--;this.save();this.show()}
 if(k==='swap'&&p)this.switchAt(p)
 if(k==='cancel'&&r.job){act.fail(r,r.siteId);r.waitS=0;this.show();this.save()}
 if(page==='offers'){
 if(k==='r'&&p){act.reroll(r);this.pass(HELP.askMin);if(!r.over&&this.page===page)this.book(p)}
 if(this.offers[+k-1])this.take(this.offers[+k-1])
 }
 return
 }
 if(k==='escape'){this.save();this.show('pause')}
 if(k==='m')this.show('chart')
 if(k==='c'&&b.engine)this.notice('Stop and switch off the engine with O')
 if(k==='e'&&p&&this.stage?.kind==='swap'&&this.stage.site===p.id){
 this.switchAt(p);if(this.inRing)this.advance();return}
 if(k==='e'&&p){if(!r.job)this.book(p);else this.show('fuel')}
 if(k==='h')help(this)
 if(k==='use')refill(this)
 if(this.dry&&k!==this.side&&['a','d','arrowleft','arrowright'].includes(k)){this.side=k;this.stroke=this.age+1}
 if(k==='fuel')this.show('fuel')
 if(k==='shift')input.boost=true
 if(k==='q'&&b.grounded){b.grounded=false;b.v=-1}
 if(k==='o'&&p?.spot!=='quiet'){b.engine=!b.engine;this.notice(b.engine?'Engine on':'Engine off')}
 if(k==='bail')this.conditions.bail=this.age+2
 if(k==='l'&&this.conditions.hazard?.kind!=='elephants')b.light=!b.light
 if(k==='g'&&this.conditions.hazard?.kind!=='elephants'&&p?.spot!=='quiet'){sound.horn();r.comfort=ride(r.comfort,dt,{honk:1})}
 }
}
