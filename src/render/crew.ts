import {Group} from 'three'
import type {Game} from '../game'
import {person,rides,scene,model} from './scene'
import {nearestRoad,project} from '../world/roads'
import {hash} from '../jobs/rng'
const company=new Group(),waiting=new Group(),lane=nearestRoad()
scene.add(waiting)
let last='',exit=0
export function rider(g:Game,i=0){
 const j=g.run.job
 if(j?.type==='tour'||j?.type==='overnight')return i%2?'tourist':'tourist_2'
 if(j?.type==='haul')return 'net_man'
 return ['student','hill_woman','hill_man'][(hash(j?.id??'')+i)%3]
}
export function crew(g:Game,refresh=false){
 const {run:r,b,stage:s}=g
 const key=(r.job?.id??'-')+':'+r.stage+':'+b.ride
 if(refresh||key!==last){
 last=key;waiting.clear()
 if(!refresh&&!r.job&&company.children.length){
 exit=g.age+2
 for(let i=0;i<r.stats.people&&i<company.children.length;i++){const o=person(rider(g,i),false);o.position.set(b.x-3,b.ride==='cng'?project(b.x,b.z,lane).y:.4,b.z+i);waiting.add(o)}
 }
 company.clear()
 const v=rides[b.ride]!;v.add(company)
 for(let i=0;i<r.aboard.people+Number(r.aboard.guide);i++){
 const o=person(rider(g,i),true),seat=v.getObjectByName('pass_'+i)
 if(seat){o.position.copy(seat.position);o.position.y-=b.ride==='cng'?.62:.74}
 else o.position.set(i%2?.44:-.44,-.1,b.ride==='cng'?-.65:2.7-Math.floor(i/2)*1.5)
 if(b.ride==='cng')o.scale.setScalar(.82);else o.rotation.y=i%2?1:-1
 company.add(o)
 }
 if(r.job&&r.stage&&r.job.stages[0].kind==='load'){const box=model('cargo_crate');box.position.y=.45;company.add(box)}
 if(s?.kind==='board'){
 const o=person(rider(g,r.aboard.people),false)
 o.position.set(s.x-4,s.by==='road'?project(s.x,s.z,lane).y:.6,s.z);waiting.add(o)
 }
 }
 if(!r.job&&exit<g.age)waiting.clear()
 const arm=waiting.children[0]?.getObjectByName('arm_r')
 if(arm){arm.rotation.x=-2.7;arm.rotation.z=.35*Math.sin(g.age*6)}
 if(s?.kind==='board'&&waiting.children[0])waiting.children[0].position.x=s.x-4+4*(r.waitS??0)/g.stageTime
}
