import {drawTraffic} from './render/traffic'
import {weatherScene} from './render/weather'
import {nightScene} from './render/night'
import {target} from './render/sites'
import {capture} from './ui/photo'
import {Timer} from 'three'
import {draw} from './render/scene'
import {Game} from './game'
import {bind,readInput} from './input'
import {hud} from './ui/hud'
import {dt} from './sim/motion'
import {crew} from './render/crew'
export function play(){
 const game=new Game(),timer=new Timer(),frame={...game.b};timer.connect(document)
 bind(k=>game.action(k))
 game.show('title')
 addEventListener('pagehide',()=>game.save())
 document.addEventListener('visibilitychange',()=>{if(document.hidden)game.save()})
 let acc=0,next=0
 function loop(){
 timer.update()
 if(!game.page){
 acc+=Math.min(.1,timer.getDelta());readInput()
 while(acc>=dt){game.tick();acc-=dt}
 Object.assign(frame,game.b)
 for(const k of ['x','z','a'] as const)frame[k]=game.prev[k]+(game.b[k]-game.prev[k])*acc/dt
 crew(game);target(game);weatherScene(game);nightScene(game);drawTraffic(game.traffic);draw(frame,game.age+acc,game.level,game.mood,game.run.camp,!!game.run.cast,game.sky)
 if(game.shoot){game.shoot=false;capture(game)}
 if(game.age>=next){hud(game.b,game);next=game.age+.1}
 }
 requestAnimationFrame(loop)
 }
 loop()
}
