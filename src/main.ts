import {init} from './render/scene'
import {loadWorld} from './world'
import {el,mount} from './ui/hud'
import {play} from './loop'
import './ui/style.css'
async function boot(){
 await Promise.all([loadWorld('./world/'),document.fonts.load('700 18px "Anek Bangla"')])
 await init(.9)
 mount();play()
 if(import.meta.env.PROD&&'serviceWorker' in navigator&&location.protocol==='https:')
 navigator.serviceWorker.register('./sw.js').catch(()=>{el('ui').dataset.offline='unavailable'})
}
boot().catch(e=>{el('ui').textContent='Could not load Rangamati. Check WebGL and refresh the page.';console.error(e)})