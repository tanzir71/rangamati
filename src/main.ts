import {Timer} from 'three'
import {draw,init} from './render/scene'
import {loadWorld,places,setSeed} from './world'
import {bind,input,readInput} from './input'
import {mount,hud,el} from './ui/hud'
import {move,position,closest,dt} from './sim/motion'
import './ui/style.css'
async function boot(){
 const level=.9
 await Promise.all([loadWorld('./world/'),document.fonts.load('700 18px "Anek Bangla"')]);setSeed('biju-4821')
 await init(level)
 let b=position(places[9],'cng',level)
 const prev={...b},frame={...b}
 mount()
 bind(k=>{
 const p=closest(b)
 if(k==='e'&&p?.stand&&p.moor&&Math.abs(b.v)<1.4){b=position(p,b.ride==='cng'?'boat':'cng',level);Object.assign(prev,b)}
 if(k==='shift')input.boost=true
 if(k==='q'){b.grounded=false;b.v=-1}
 })
 const timer=new Timer();timer.connect(document)
 let acc=0,t=0,next=0
 rendererLoop()
 function rendererLoop(){
 timer.update();acc+=Math.min(.1,timer.getDelta())
 readInput()
 while(acc>=dt){
 Object.assign(prev,b);move(b,input,level);input.boost=false
 t+=dt;acc-=dt
 }
 Object.assign(frame,b)
 for(const k of ['x','z','a'] as const)frame[k]=prev[k]+(b[k]-prev[k])*acc/dt
 draw(frame,t+acc,level)
 if(t>=next){hud(b);next=t+.1}
 requestAnimationFrame(rendererLoop)
 }
}
boot().catch(e=>{el('ui').textContent='Could not load Rangamati. Check WebGL and refresh the page.';console.error(e)})
