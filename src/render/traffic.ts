import * as T from 'three'
import {scene,model,person} from './scene'
import type {Traffic} from '../sim/traffic'
const pool=new Map<string,T.Object3D>()
function goat(){
 const group=new T.Group()
 const coat=new T.MeshLambertMaterial({color:'#c8c3b0'})
 const box=(x:number,y:number,z:number,w:number,h:number,l:number)=>{
 const o=new T.Mesh(new T.BoxGeometry(w,h,l),coat);o.position.set(x,y,z);group.add(o)}
 box(0,.62,0,.45,.54,1);box(0,.97,.55,.31,.38,.42)
 for(const x of [-.16,.16])for(const z of [-.34,.34])box(x,.23,z,.09,.46,.09)
 return group
}
export function drawTraffic(traffic:Traffic){
 for(const o of pool.values())o.visible=false
 let i=0
 for(const actor of traffic.list){
 const id=actor.name+i++
 let o=pool.get(id)
 if(!o){o=actor.name==='goat'?goat():actor.name==='student'?person('student',false):model(actor.name);pool.set(id,o);scene.add(o)}
 o.visible=true;o.position.set(actor.x,actor.y,actor.z);o.rotation.y=actor.a
 const arm=o.getObjectByName('arm_r');if(arm)arm.rotation.x=-2.6
 }
}
