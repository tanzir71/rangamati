import {C,panelCss,icon,bar,bangla} from './pixel.js'
import {dayLine,stairs,marks} from './parts.js'
import {RIDE} from '../tuning'
import {closest,type Body} from '../sim/motion'
export const el=(id:string)=>document.getElementById(id)!
export function html(id:string,s:string){const e=el(id);if(e.dataset.key!==s){e.innerHTML=s;e.dataset.key=s}}
export function button(action:string,text:string,kind='paper'){return '<button class="btn p-'+kind+'" data-do="'+action+'"><span>'+text+'</span></button>'}
export function mount(){
 const style=document.createElement('style');style.textContent=panelCss();document.head.append(style)
 el('ui').innerHTML=`<div id="hud">
 <div id="sign" class="abs p-ink col g4"></div><div id="cash" class="abs p-ink col g4"></div>
 <div id="helm" class="abs p-ink row g12"></div>
 <div id="mini" class="abs p-ink"><div><img src="./img/chart.png" class="px" id="map" alt=""><svg id="pin" width="20" height="24" viewBox="0 0 10 12" shape-rendering="crispEdges"><path d="M4 0h2v2h1v2h1v2h1v2h1v3H7v-1H3v1H0V8h1V6h1V4h1V2h1z" fill="${C.ink}"/><path d="M4 2h2v2h1v2h1v2h1v1H1V8h1V6h1V4h1z" fill="${C.lamp}"/></svg></div></div>
 <div id="actions" class="row g8"></div><div id="strip" class="row g8"></div>
 <div id="controls"><div id="stick" class="abs p-slot"><div id="thumb" class="p-paper"></div></div><button id="gas" class="pad p-go t-title">Ahead</button><button id="brake" class="pad p-ink t-title">Brake</button></div></div><div id="menu"></div>`
}
export function hud(b:Body){
 const p=closest(b,65),car=b.ride==='cng',r=RIDE[b.ride],speed=Math.round(Math.abs(b.v)*3.6)
 html('sign',`<div class="row g8">${p?.bn?bangla(p.bn,14):''}<span class="lit t-title">${p?.en??(car?'Hill road':'Kaptai Lake')}</span></div><span class="mut wide">${r.en} · Morning</span>${dayLine(8)}`)
 html('cash',`<div class="row g8">${icon('coins')}<span class="t-head">Tk 0</span>${marks(0)}</div>`)
 html('helm',`<div class="col g4"><span class="row g8">${icon('fuel')}${bar(1,C.lamp,8)}</span><span>${r.tank} L · ${r.fuel}</span></div><div class="col"><div class="row g4"><span class="t-head">${speed}</span>km/h</div><span class="wide">${stairs(speed,Math.round(r.cruise*3.6))}</span></div>`)
 el('map').style.left='calc(50% - '+Math.round(b.x/5)+'px)';el('map').style.top='calc(50% - '+Math.round(b.z/5)+'px)'
 el('pin').style.rotate=(Math.PI-b.a)+'rad'
 const at=closest(b)
 html('actions',b.grounded?button('q','Q · Pole off','go'):at?.moor&&at.stand&&Math.abs(b.v)<1.4?button('e',car?'E · Board boat':'E · Drive CNG','go'):`<span class="p-ink row g8 wide">${b.cruise?'Cruise':'W S · Drive &nbsp; A D · Steer &nbsp; Shift · Cruise'}</span>`)
}
