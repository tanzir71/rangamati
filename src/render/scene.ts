import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {simplify} from './lod'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {U,MOOD,propMat,heightAt} from './look'
import {asphalt,makeTile,wake} from './geometry'
import * as W from '../world'
import {layRoads,nearestRoad,project} from '../world/roads'
import {VIEW,type Ride} from '../tuning'
import type {Body} from '../sim/motion'

export const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,900)
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas')!,antialias:true})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
const phone=matchMedia('(pointer:coarse)').matches
function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,phone?1:1.5));renderer.setSize(innerWidth,innerHeight)}
resize();addEventListener('resize',resize)
const sun=new T.DirectionalLight(),hemi=new T.HemisphereLight()
sun.castShadow=true
const res=phone?1024:2048
sun.shadow.mapSize.set(res,res);sun.shadow.bias=-.0006;sun.shadow.normalBias=.25
Object.assign(sun.shadow.camera,{left:-72,right:72,top:72,bottom:-72,near:1,far:460})
scene.add(sun,sun.target,hemi)
const loader=new GLTFLoader(),models:Record<string,T.Group>={},tall:Record<string,number>={}
const cache:Record<string,Promise<void>>={},files:Record<string,string>={}
export function load(name:string){
 return cache[name]??=loader.loadAsync('./models/'+files[name]).then(({scene:o})=>{
 o.traverse(m=>{if(m instanceof T.Mesh){m.material=propMat;m.castShadow=m.receiveShadow=true}})
 o.updateMatrixWorld(true);models[name]=o
 })
}
export function model(name:string){return models[name].clone(true)}
export function person(name:string,sit:boolean){
 const p=model(name)
 p.traverse(m=>{if(m.name==='lower_sit')m.visible=sit
 if(/^(lower_stand|leg_[lr])$/.test(m.name))m.visible=!sit
 if(m.name==='hat_mathal'&&p.getObjectByName('hat_gamcha'))m.visible=false
 if(/^arm_/.test(m.name)&&sit)m.rotation.x=-.65})
 return p
}
export const rides:Partial<Record<Ride,T.Group>>={}
export function vehicle(k:Ride,driver='driver'){
 const o=model(({cng:'cng',boat:'engine_nouka',tour:'tour_boat',speed:'speedboat'})[k])
 const p=person(driver,true)
 p.position.copy(o.getObjectByName('seat')?.position??new T.Vector3());p.position.y-=k==='cng'?.62:.74
 if(k==='cng')p.scale.setScalar(.82)
 o.add(p);o.visible=false;o.scale.setScalar(k==='cng'?1.3:1.1)
 if(rides[k])scene.remove(rides[k]!)
 rides[k]=o;scene.add(o)
}
const trail=wake(0,0,0,[7,18,9])
scene.add(trail)
type Tile={scene:T.Group;spots:Record<string,number[][]>;water:T.ShaderMaterial}
const tiles=new Map<number,Tile>(),batches=new Map<string,T.InstancedMesh>()
const dummy=new T.Object3D(),lane=nearestRoad()
let lastX=Infinity,lastZ=Infinity,street:T.Group|undefined
export function combined(o:T.Object3D){
 const geometries:T.BufferGeometry[]=[]
 o.updateMatrixWorld()
 o.traverseVisible(m=>{if(m instanceof T.Mesh)geometries.push(m.geometry.clone().applyMatrix4(m.matrixWorld))})
 return mergeGeometries(geometries)!
}
const full=new Map<string,T.BufferGeometry>()
function updateProps(x:number,z:number){
 for(const mesh of batches.values())mesh.count=0
 for(const tile of tiles.values())for(const [name,list] of Object.entries(tile.spots)){

 for(const [X,y,Z,a,s] of list){
 const dist=(X-x)**2+(Z-z)**2
 if(dist>(phone?90:VIEW.farM)**2)continue
 const lod=dist<(phone?24:VIEW.nearM)**2?0:dist<(phone?48:VIEW.midM)**2?1:2
 const key=name+lod
 let mesh=batches.get(key)
 if(!mesh){if(!full.has(name))full.set(name,combined(models[name]))
 const geo=full.get(name)!
 mesh=new T.InstancedMesh(lod?simplify(geo,lod===1?5:2):geo,propMat,2048);mesh.count=0;mesh.frustumCulled=false;mesh.castShadow=lod===0;mesh.receiveShadow=true;batches.set(key,mesh);scene.add(mesh)}
 dummy.position.set(X,y,Z);dummy.rotation.y=a;dummy.scale.setScalar(s);dummy.updateMatrix()
 mesh.setMatrixAt(mesh.count++,dummy.matrix)
 }}
 for(const mesh of batches.values()){mesh.visible=!!mesh.count;mesh.instanceMatrix.needsUpdate=true}
}
export function resetMap(lv:number){
 if(street){scene.remove(street);street.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()})}
 layRoads(lv);street=asphalt();scene.add(street)
 for(const [key,t] of tiles)drop(key,t)
 lastX=Infinity
}
function drop(key:number,t:Tile){
 scene.remove(t.scene);t.scene.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()})
 t.water.uniforms.uS.value.dispose();t.water.uniforms.uT.value.dispose();t.water.dispose();tiles.delete(key)
}
function stream(x:number,z:number,lv:number,a:number){
 if((x-lastX)**2+(z-lastZ)**2<64)return
 lastX=x;lastZ=z
 const size=VIEW.tileM,ix=Math.floor(x/size),iz=Math.floor(z/size)
 const keep=new Set<number>()
 function add(i:number,j:number){
 const key=i*100000+j;keep.add(key)
 if(!tiles.has(key)){const t=makeTile(i*size,j*size,lv,tall) as Tile
 tiles.set(key,t);scene.add(t.scene)}
 }
 for(let i=ix-1;i<=ix+1;i++)for(let j=iz-1;j<=iz+1;j++)add(i,j)
 add(ix+Math.round(2*Math.sin(a)),iz+Math.round(2*Math.cos(a)))
 for(const [k,t] of tiles)if(!keep.has(k))drop(k,t)
 updateProps(x,z)
}
export async function init(lv:number){
 for(const m of await (await fetch('./models/manifest.json')).json()){files[m.name]=m.file;tall[m.name]=m.size.height_y}
 await Promise.all('driver cng engine_nouka shore_rocks kash_reeds house_tin lake_cottage mango_tree house_thatch banana_clump paddy_plot pineapple_rows garjan_tree garjan_young bamboo_clump hill_scrub terminal_pontoon'.split(' ').map(load))
 vehicle('cng');vehicle('boat')

 resetMap(lv)
}
let leanX=0,leanZ=0,goalX=0,goalZ=0,shift=0
function lean(x:number,z:number,lv:number){
 if(shift++%12===0){
 let sx=0,sz=0
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
 if(W.open(x+i*8,z+j*8,lv)){sx+=i;sz+=j}}
 goalX=sx*.13;goalZ=sz*.13
 }
 leanX+=(goalX-leanX)*.04;leanZ+=(goalZ-leanZ)*.04
}
export function draw(b:Body,t:number,lv:number,mood:keyof typeof MOOD='day',camp?:import('../sim/night').Camp,net=false,sky="clear",reduce=false){
 const {x,z,a}=b,car=b.ride==='cng',M=MOOD[mood]
 stream(x,z,lv,a)
 const view=camp?VIEW.campM:net?VIEW.netM:car?VIEW.roadM:b.cruise?VIEW.cruiseM:VIEW.boatM
 for(const o of Object.values(rides))o.visible=o===rides[b.ride]
 const ride=rides[b.ride]!
 U.uTime.value=t
 const amp=reduce?.015:sky==='squall'?1.1:sky==='rain'?.25:.06
 const y=car?project(x,z,lane).y+.04:heightAt(x,z,t,amp)*W.step(0,40,W.shore(x,z,lv))
 ride.position.set(x,y,z)
 ride.rotation.set(reduce?0:car?-Math.atan(lane.grade*Math.cos(a-lane.angle)):Math.sin(t)*.009,a,reduce?0:car?b.turn*b.v*.012:Math.cos(t)*.015,'YXZ')
 trail.visible=!car&&b.v>.1;trail.position.set(x-5*Math.sin(a),y+.16,z-5*Math.cos(a));trail.rotation.y=a+Math.PI+b.slip*.1;trail.scale.z=Math.max(.01,b.v/9)
 lean(x,z,lv)
 const cx=camp?.x??(x+leanX+Math.sin(a)*b.v*.38),cz=camp?.z??(z+leanZ+Math.cos(a)*b.v*.38)
 const w=view*innerWidth/innerHeight
 cam.left=-w/2;cam.right=w/2;cam.top=view/2;cam.bottom=-view/2;cam.updateProjectionMatrix()
 const focusY=camp?.y??y;cam.position.set(cx+240,focusY+240,cz+240);cam.lookAt(cx,focusY,cz)
 const X=Math.round(x*res/144)*144/res,Z=Math.round(z*res/144)*144/res
 sun.target.position.set(X,0,Z)
 sun.position.set(X+M.dir[0]*160,M.dir[1]*160,Z+M.dir[2]*160)
 sun.color.set(M.sun);sun.intensity=M.sunI;hemi.color.set(M.sky);hemi.groundColor.set(M.ground);hemi.intensity=M.hemiI
 U.uFocus.value.set(cx,0,cz);U.uFogC.value.set(M.fog);U.uFog.value.set(sky==='fog'?17:view*.83,sky==='fog'?34:view*1.7);U.uTint.value.fromArray(M.tint)
 U.uSL.value.set(x+Math.sin(a)*8,z+Math.cos(a)*8,0,b.light?1:0)
 for(const tile of tiles.values()){
 const u=tile.water.uniforms
 u.uAmp.value=amp;u.uRain.value=sky==='rain'?1:0;u.uSun.value.fromArray(M.dir).normalize();u.uSunC.value.copy(sun.color).multiplyScalar(M.sunI/2.7);u.uHemi.value.copy(hemi.color).multiplyScalar(M.hemiI/1.75)
 }
 renderer.render(scene,cam)
}
