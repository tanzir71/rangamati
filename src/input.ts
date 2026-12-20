import type {Input} from './sim/motion'
import {el} from './ui/hud'
export const input:Input={gas:0,steer:0,brake:false,boost:false}
export const keys=new Set<string>()
let stick=0,gas=0,brake=false
export function resetInput(){keys.clear();stick=gas=0;brake=input.boost=false;el('thumb').style.transform=''}
export function readInput(){
 input.gas=gas||Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'))
 input.steer=stick||Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'))
 input.brake=brake||keys.has(' ')
}
let mapping=(key:string)=>key
export function bind(action:(key:string)=>void,map:(key:string)=>string){
 mapping=map
 addEventListener('keydown',e=>{if(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)return;if(e.ctrlKey||e.metaKey||e.altKey)return
 const k=map(e.key.toLowerCase());if(!k){e.preventDefault();return}if(k===' '||k.startsWith('arrow'))e.preventDefault()
 keys.add(k);if(!e.repeat)action(k)})
 addEventListener('keyup',e=>keys.delete(map(e.key.toLowerCase())))
 addEventListener('blur',resetInput)
 document.addEventListener('click',e=>{const btn=(e.target as Element).closest<HTMLElement>('[data-do]');if(btn)action(btn.dataset.do!)})
 document.addEventListener('pointerdown',e=>{const btn=(e.target as Element).closest<HTMLElement>('[data-do="c"]');if(btn)keys.add('c')})
 for(const event of ['pointerup','pointercancel'])document.addEventListener(event,()=>keys.delete('c'))
 let tap=-Infinity,y=0
 for(const id of ['stick','gas','brake']){
 const node=el(id)
 const update=(e:PointerEvent)=>{
 if(id==='stick'){const rect=node.getBoundingClientRect();stick=Math.max(-1,Math.min(1,(e.clientX-rect.x-56)/36));if(Math.abs(stick)<.15)stick=0;el('thumb').style.transform='translateX('+Math.round(stick*34)+'px)'}
 else if(id==='gas')gas=e.clientY-y>24?-1:1
 else brake=true}
 node.onpointerdown=e=>{node.setPointerCapture(e.pointerId)
 if(id==='gas'){y=e.clientY;if(e.timeStamp-tap<340)action('shift');tap=e.timeStamp}
 update(e)}
 node.onpointermove=e=>{if(node.hasPointerCapture(e.pointerId))update(e)}
 node.onlostpointercapture=()=>{if(id==='stick'){stick=0;el('thumb').style.transform=''}else if(id==='gas')gas=0;else brake=false}
 }
}

let previous=0
export function padInput(action:(key:string)=>void,page:string){
 const p=navigator.getGamepads?.()[0]
 if(!p)return
 let bits=0
 const buttons=page==='offers'?['1','escape','2','r','','','','','','escape','escape','','','1','3','2']:[' ','shift','e','h','a','d','','','m','escape','c','c','l','o']
 for(let i=0;i<buttons.length;i++){
 if(!p.buttons[i]?.pressed)continue
 bits|=1<<i
 if(!(previous&(1<<i))&&buttons[i])action(buttons[i])
 }
 previous=bits
 if(Math.abs(p.axes[0])>.15)input.steer=p.axes[0]
 input.gas=input.gas||p.buttons[7]?.value-p.buttons[6]?.value||0
 input.brake||=!!p.buttons[0]?.pressed
}
