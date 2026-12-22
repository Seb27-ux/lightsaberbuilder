import {arena} from './arena.js'
import {practice} from './trial.js'
import {apparition} from './vision.js'
import {sockets,housing,loose,captions,openCore,completeCore,setup} from './chassis.js'
import {sound,mute,visibility,clickSound,swish,clash as hitSound} from './sound.js'
import {levitate,marks,endTime} from './levitate.js'
import {makeStroke,operations} from './fitting.js'
import {findSpace} from './placement.js'
import {lens} from './finish.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {lightRig,bladeHalo,jewel} from './effects.js'
import {batch,group,glow,box,flat,shade,materials,cyl,ring,hoop,point,pi} from './objects.js'
import {buildWorld} from './worlds.js'
import {toolset} from './tools.js'

import {makeStand,coupling} from './cradle.js'
import {channel,settings,coat,slots,benches,beam} from './palette.js'
const $=id=>document.getElementById(id)
const mix=(x,y,t)=>x+(y-x)*t, ease=x=>x<0?0:x>1?1:x*x*(3-2*x)
const V=(...a)=>new T.Vector3(...a)
export async function decompress(){
 let str=$('data').textContent,bytes
 if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(str)
 else{let a=atob(str);bytes=new Uint8Array(a.length);for(let i=0;i<a.length;i++)bytes[i]=a.charCodeAt(i)}
 return await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
export async function stage(callback){
 const canvas=$('view')
 const r=new T.WebGLRenderer({canvas,alpha:false,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 r.setPixelRatio(Math.min(1.55,devicePixelRatio||1))
 r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.92
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
 r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,2,26000),orbit=new OrbitControls(cam,canvas)
 cam.position.set(0,0,800)
 orbit.minDistance=57;orbit.maxDistance=1600;orbit.panSpeed=.67;orbit.zoomSpeed=.92;orbit.rotateSpeed=.6
 orbit.maxPolarAngle=pi*.49;orbit.minPolarAngle=.015;orbit.maxTargetRadius=590
 const pmrem=new T.PMREMGenerator(r)
 const rooms={}
 for(const [name] of benches){

  const env=lightRig(name);rooms[name]=pmrem.fromEquirectangular(env).texture;env.dispose()
 }
 pmrem.dispose()
 const file=await decompress()
 const gltf=await new GLTFLoader().parseAsync(file,'')
 const parts=group(scene,0,44,-34)
 parts.rotation.z=pi/2
 const bank={},mats={},gems=[],dyes=[],traces=[],keys=[]
 let core
 for(let part of gltf.scene.children[0].children.slice()){
  let {id,slot}=part.userData
  part.scale.setScalar(1000)
  if(id){bank[id]=part;part.visible=false;parts.add(part)}
  else{core=part;parts.add(core);continue}
  part.traverse(o=>{
   if(!o.isMesh)return
   o.userData.slot=slot;o.castShadow=o.receiveShadow=true
   const m=o.material, name=m.name
   if(!mats[name])mats[name]=m
   if(m.map)for(let t of [m.map,m.normalMap,m.roughnessMap])if(t)t.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy())
   if(/Rubat/.test(o.parent.name)||/Rubat/.test(o.name)){
    o.material=jewel(m);gems.push(o.material.uniforms)
   }else if(name==='Ionic trace'){traces.push(m)}
   else if(name==='Bridge enamel'){keys.push(o)}
   else if(name==='Survey glass'){m.depthWrite=false}
   else if(channel(name)){
    o.material=m.clone();dyes.push({apply:coat(o.material),name,slot})
   }
  })
 }
 if(Object.keys(bank).length!==33||!core||!keys.length||!gems.length)throw Error('Incomplete parts library')
 core.material=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false})
 const film=lens(r),m=materials(mats),sets={}
 const anchorZ=-34, dockY=44
 const stands=[-76,76].map(x=>{
  let stand=makeStand(mats);stand.position.set(x,dockY,anchorZ)
  stand.children[0].rotation.y=0;stand.rotation.z=pi/2
  stand.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
  scene.add(stand);shade(scene,x,anchorZ,52,93,.84)
  point(scene,0x3ce6ff,67,x,25,anchorZ+19,73,1.48)
  return stand
 })
 const flash=glow(parts,0,0,14,0xffeacc,253,0)
 const shock=glow(parts,0,0,12,0xffa95a,405,0)
 const chips=Array.from({length:21},(_,i)=>glow(parts,0,0,0,i%2?0xffb765:0xfff1cf,8+i%4*3,0))
 let impactTime=-Infinity,hitPoint=0
 function clash(contact){
  if(!on||ritual&&ritual.step!=='trial'||energy<.65||performance.now()-impactTime<320)return
  hitSound()
  impactTime=performance.now()
  hitPoint=contact??stats.mm/2+stats.reach*(mode==='show'?.04:.29+.43*Math.random())
  queue()
 }
 function impactFrame(now){
  const sec=(now-impactTime)/1000,live=on&&sec<.51
  const a=live?Math.exp(-sec*9)*(reduced?.18:1):0
  flash.visible=shock.visible=live
  flash.material.opacity=a*2.4;shock.material.opacity=a*1.3
  flash.position.y=shock.position.y=hitPoint
  for(const [i,spark] of chips.entries()){
   spark.visible=live&&!reduced
   if(!spark.visible)continue
   const theta=i*2.4,radius=sec*(196+i%5*62)
   spark.position.set(Math.sin(theta)*radius-sec*sec*430,hitPoint+Math.cos(theta)*radius,24+radius*Math.sin(theta*3.4))
   spark.material.opacity=(1-sec/.51)**1.6
  }
  return live
 }
 const halo=bladeHalo();parts.add(halo)
 const arc=point(parts,0x159bff,0,0,0,0,245),glint=point(parts,0x74ceff,0,0,0,0,110,1.52),crystal=point(scene,0x3ba5ff,8,0,0,0,44,1.48)
 const wash=point(parts,0x36baff,0,0,0,0,386,1.68)
 const key=new T.DirectionalLight(0xffdfbd,2.2),hemi=new T.HemisphereLight(0xe5f4ff,0x815943,.48)
 scene.add(key,hemi,key.target);key.castShadow=true;key.shadow.mapSize.set(2048,2048)
 Object.assign(key.shadow.camera,{left:-421,right:421,top:400,bottom:-400,near:100,far:1960})
 key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.23;key.shadow.bias=-.00021;key.shadow.radius=1.8
 const tools=toolset(scene,m)
 const male=batch(coupling(mats,true)),female=batch(coupling(mats,false))
 const stock=slots.concat(sockets).map((slot,i)=>{
  const obj=group(scene),axis=group(obj);axis.rotation.z=pi/2
  const carrier=group(axis)
  let lo=female.clone(),hi=male.clone()
  lo.rotation.x=pi;carrier.add(lo,hi)
  const guide=group(scene),wire=new T.MeshBasicMaterial({color:0x8bdcff,transparent:true,depthWrite:false,opacity:.45,toneMapped:false})
  const film=wire.clone(),tube=cyl(guide,film,0,0,0,16,1,16);tube.rotation.z=pi/2
  let edges=[-1,1].map(s=>{const o=hoop(guide,wire,0,0,0,16,.42);o.rotation.set(0,pi/2,0);return o})
  const lines=[0,pi/2,pi,pi*1.5].map(a=>box(guide,wire,0,16*Math.sin(a),16*Math.cos(a),1,.32,.32))
  return {key:slot,slot,i,inside:i>=6,obj,carrier,axis,lo,hi,guide,wire,film,tube,edges,lines}
 })
 const components=stock.slice(0,6),inside=stock.slice(6)
 const items=stock.concat(tools),rack=setup(scene,m)
 const field=levitate(scene,stock,rack),vision=apparition(scene,bank,cam)
 const spar=practice(scene,cam,parts,stock,m,{env:rooms.ship,leave:()=>focus(null),on:()=>on,clash,ignite})
 let pit=null,ritual=null,lastStep=''
 for(const s of inside){
  s.lo.visible=s.hi.visible=false
  s.carrier.remove(s.lo,s.hi)
  s.guide.scale.set(1,.7,.7)
 }
 const available=o=>!o.slot||o.inside===openCore(state)
 for(let item of items){
  item.contact=shade(scene,0,0,1,1,.76,.49)
  item.soft=shade(scene,0,0,1,1,.52,.48)
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let state,stats,mode='bench',inspect='emitter',free=false,turn=false,on=false,energy=0,request=0,last=0,flare,transition,spin=0
 let selected=null,pointer=null,hover=null,near=false,look=null,yaw=0,pitch=0,held=null,downKeys=new Set()
 let stroke=null,aim=null
 const matches=o=>on||openCore(state)?[]:(operations[o?.key]||[]).filter(k=>!fitted(k))
 const targetAt=(o,e)=>matches(o).map(toolFor).filter(s=>atTarget(s,e)).sort((a,b)=>{
  const bcr=canvas.getBoundingClientRect()
  const dist=s=>{const p=project(s.guide.position);return Math.hypot(p.x+bcr.left-e.clientX,p.y+bcr.top-e.clientY)}
  return dist(a)-dist(b)
 })[0]
 function finishStroke(){
  if(!stroke)return
  stroke.finish();stroke=null;r.shadowMap.needsUpdate=true
 }
 function assist(o,s){
  const from=o.obj.position.clone(),q=o.obj.quaternion.clone()
  finishStroke()
  if(held)releasePointer()
  o.motion=null;aim=null
  transport(s.key,'fit')
  o.motion=null
  if(reduced)apply(o,destination(o))
  else{
   o.obj.position.copy(from);o.obj.quaternion.copy(q)
   stroke=makeStroke(o,s,destination(o),spin,m)
  }
  r.shadowMap.needsUpdate=true;queue()
 }
 let shownScene='',lastLamp=0
 const fitted=k=>state?.layout?.[k]==='fit'
 const ready=()=>!openCore(state)&&completeCore(state)&&slots.every(fitted)
 const count=()=>stock.filter(s=>fitted(s.key)).length
 const toolFor=k=>items.find(i=>i.key===k)
 const glowColors={ship:0x77cfff,forge:0xffc388,ruins:0xffda85}
 function relight(){
  let id=state.scene
  if(shownScene!==id){
   if(shownScene)sets[shownScene].visible=false
   if(!sets[id]){sets[id]=buildWorld(m,id);scene.add(sets[id])}
   shownScene=id;sets[id].visible=true
   scene.background=new T.Color(id==='ship'?0x010611:id==='forge'?0x531d15:0xb6cbc5)
   scene.environment=rooms[id]
   scene.environmentIntensity=id==='ruins'?.64:id==='forge'?.55:.56
   scene.fog=id==='ship'?new T.FogExp2(0x112438,.000119):new T.FogExp2(id==='ruins'?0x97b1a3:0x8a473a,id==='ruins'?.000219:.00017)
   key.color.set(id==='forge'?0xffb078:id==='ruins'?0xffe4b4:0xffe0bd)
   key.intensity=id==='ruins'?2.34:id==='forge'?1.58:1.91
   hemi.color.set(id==='forge'?0xffbe90:id==='ruins'?0xfff0d5:0xaddaff)
   hemi.intensity=id==='ruins'?.59:.37
   r.shadowMap.needsUpdate=true
  }
  const a=state.lamp*pi/180
  if(lastLamp!==state.lamp){lastLamp=state.lamp;r.shadowMap.needsUpdate=true}
  scene.environmentRotation.y=a
  key.position.set(Math.sin(a-2.19)*775,844,Math.cos(a-2.19)*775)
  for(let d of dyes)d.apply(settings(state,d.slot,d.name))
  const color=beam(state.hex)
  for(let u of gems){u.lamp.value=a;u.tint.value.fromArray(color.toArray())}
  for(let m of traces){m.emissive.copy(color).multiplyScalar(1.5);m.color.copy(color)}
  for(let l of [arc,glint,crystal,wash])l.color.copy(color)
  core.material.color.copy(color).lerp(new T.Color(0xffffff),.79)
  halo.material.uniforms.tint.value.fromArray(color.toArray())
 }
 function destination(item){
  let d=state.layout?.[item.key]
  if(d==='fit')return {...item.seat}
  if(Array.isArray(d))return {x:d[0],z:d[1],yaw:d[2],y:item.y}
  return {x:item.x,y:item.y,z:item.z,yaw:item.yaw}
 }
 function apply(item,p){
  item.obj.position.set(p.x,p.y,p.z);item.obj.rotation.y=p.yaw
 }
 function place(item,animate=true){
  const p=destination(item),o=item.obj,a=o.rotation.y,from=o.position.clone()
  const moved=from.distanceTo(V(p.x,p.y,p.z))>.01||Math.abs(p.yaw-a)>.001
  if(!moved){item.motion=null;return}
  r.shadowMap.needsUpdate=true
  if(!animate||reduced){item.motion=null;apply(item,p);return}
  const dist=from.distanceTo(V(p.x,p.y,p.z))
  item.motion={p,a,from,t:performance.now(),lift:Math.min(80,dist*.46),duration:Math.min(470,185+dist*.96)}
 }
 function update(config,metrics,fit=false){
  finishStroke();state=config;stats=metrics
  relight()
  let start=-stats.mm/2
  const insideMode=openCore(state)
  if(selected&&!available(selected)){selected=null;status()}
  for(let s of stock){
   let obj=bank[(s.inside?state.core:state.shell)[s.key]]
   if(s.mesh!==obj){
    if(s.mesh){s.carrier.remove(s.mesh);s.mesh.visible=false}
    s.mesh=obj;s.carrier.add(obj);obj.visible=true
    s.w=obj.userData.lengthMm;s.d=s.i===0?44:38;s.name=obj.userData.name
    obj.position.set(0,-s.w/2,0);s.lo.position.y=-s.w/2;s.hi.position.y=s.w/2
    r.shadowMap.needsUpdate=true
   }
   if(s.inside){
    let i=s.i-6
    s.d=obj.userData.diameter
    s.name=captions[s.key]
    s.seat={...toolFor(housing[s.key]).seat}
    ;[s.x,s.z,s.yaw]=loose[i]
    s.y=1.67+(i===0?6.54:i===1?6.63:11.25)
    s.guide.scale.set(1,(s.d+1)/32,(s.d+1)/32)
   }else{
   s.y=({spire:19.49,chime:17.94,vesper:19.13,arcade:19.54,nadir:20.86,meridian:17.92,bastion:22.65,'emitter-ashfall-03':20.4,pilot:21.9,mooring:21.27,wayfinder:19.03,ferry:18.45,kiln:18.7,signal:19.55,flight:18.92,blast:20.67,reed:18.1,tide:18.63,flush:17.9,bridge:18.1}[obj.userData.id]||18.97)
   s.seat={x:start+s.w/2,y:dockY,z:anchorZ,yaw:0};start+=s.w
   s.x=s.seat.x+(s.i-2.5)*18
   s.z=[61,68,62,66,65,61][s.i]
   s.yaw=[.095,-.099,.073,-.08,.048,-.12][s.i]
   }
   s.guide.position.set(s.seat.x,dockY,anchorZ)
   s.tube.scale.y=s.w-2
   for(let j=0;j<2;j++)s.edges[j].position.x=(j-.5)*(s.w-2)
   for(let line of s.lines)line.scale.x=s.w-2
  }
  rack.sync(inside)
  r.shadowMap.needsUpdate=true
  for(const o of items)if(held!==o)place(o,fit!=='now')
  if(insideMode)turn=false
  if(on&&!ready())power(false)
  if(fit&&!free&&['inspect','blade','show'].includes(mode))snap(mode,inspect,fit==='now'?0:300)
  queue()
 }
 function pose(id){
  const a=cam.aspect
  let at=V(0,14,1),dir=V(-.095,.687,.87),span=522,min=284,fov=34
  if(id==='top'){dir=V(0,1,.018);span=565;min=330;at.y=0}
  if(openCore(state)&&id==='bench'){span=308;min=169;dir=V(-.101,.84,.975);at=V(0,21,4);fov=30}
  if(openCore(state)&&id==='top'){span=317;min=188;at=V(0,0,1)}
  if(id==='ritual'){
   // Open on the rail, pull back to reveal the rotating sleeves, and follow
   // the completed hilt into the cradle. Camera travel follows assembly progress.
   const p=ritual?.elapsed||0
   const reveal=reduced?1:ease((p-2.35)/2.19)
   const land=reduced?0:ease((p-marks[8])/(endTime-marks[8]))
   span=360+reveal*178-158*land;min=230+reveal*113-143*land
   at=V(0,109-65*land,-25-9*land)
   dir=V(-.224-.075*land,.286+.145*land,1);fov=26-3*land
  }
  if(id==='show'){dir=V(-.32,.43,1);span=stats.mm*1.43;min=138;at=V(0,41,anchorZ);fov=23}
  if(id==='room'){dir=V(.43,.21,1);span=1570;min=998;fov=57;at=V(0,151,-20)}
  if(id==='ritual'&&ritual?.step==='breath'){
   span=103;min=88;at=V(0,112,-22);dir=V(-.23,.071,1);fov=27
  }
  if(id==='blade'){
   dir=V(-.024,.38,1);span=(stats.mm+stats.reach)*1.16;min=464;at=V(-stats.reach*.5,51,anchorZ);fov=40
  }
  if(id==='inspect'){
   const s=toolFor(inspect),p=destination(s)
   span=Math.max(s.w*1.8,s.inside?61:122);dir=V(inspect==='pommel'?.53:-.5,.86,1);at=V(p.x,p.y,p.z);min=s.inside?45:78;fov=24
  }
  const projected=Math.max(span/a,min)
  let dist=projected/(2*Math.tan(fov*pi/360))
  if(dist>1510){dist=1510;fov=2*Math.atan(projected/(2*dist))*180/pi}
  return {at,eye:at.clone().addScaledVector(dir.normalize(),dist),fov:Math.min(112,fov)}
 }
 function snap(next='bench',slot=inspect,ms=425){
  if(!state)return
  if(next==='blade'&&!on||next==='show'&&!ready())next='bench'
  if(next==='room')selected=null
  cancelInput()
  inspect=slot;free=false;turn=false;mode=next;downKeys.clear();orbit.enabled=next!=='room'
  const end=pose(next)
  transition={begin:performance.now(),end,ms,at:orbit.target.clone(),eye:cam.position.clone(),fov:cam.fov}
  if(!ms||reduced)move(1)
  callback('view');queue()
 }
 function move(t){
  const {at,eye,end,fov}=transition,k=ease(t)
  cam.position.lerpVectors(eye,end.eye,k);orbit.target.lerpVectors(at,end.at,k)
  cam.fov=mix(fov,end.fov,k)
  cam.lookAt(orbit.target)
  if(t>=1){
   transition=null
   if(mode==='room')setAngles()
   else orbit.update()
  }
 }

 function power(value){
  finishStroke();on=value;flare={from:energy,to:+value,start:performance.now(),ms:reduced?1:(on?528:412)*Math.max(.22,on?1-energy:energy)}
  sound(on);queue()
 }
 function ignite(){
  if(ritual?.step==='trial'||ritual?.step==='arena'){power(!on);return}
  if(ritual)return
  if(!ready()){callback('note','Fit the core and all six sections before ignition');return}
  power(!on)
  if(on)snap('blade',inspect,548)
  else if(mode==='blade')snap('show')
  callback('view')
 }
 function locate(now){
  const pwr=Math.min(1,energy*9)
  let anim=impactFrame(now)
  if(stroke){
   if(!stroke.animate(now))stroke=null
   else anim=true
   r.shadowMap.needsUpdate=true
  }
  rack.table.visible=openCore(state)&&!ritual
  rack.track.visible=!!(openCore(state)||!slots.every(fitted)||held?.slot)
  rack.track.rotation.x=-spin
  for(const s of items){
   const visible=available(s)||s.inside
   s.obj.visible=s.soft.visible=s.contact.visible=visible
   if(!visible){s.guide.visible=false;s.motion=null;apply(s,destination(s));continue}
   if(s.motion){
    const {from,a,p,t,lift,duration}=s.motion,k=Math.min(1,Math.max(0,(now-t)/duration)),f=ease(k)
    apply(s,{x:mix(from.x,p.x,f),z:mix(from.z,p.z,f),y:mix(from.y,p.y,f)+lift*Math.sin(k*pi),yaw:a+Math.atan2(Math.sin(p.yaw-a),Math.cos(p.yaw-a))*f})
    if(k===1){s.motion=null;apply(s,p)}
    else anim=true
    r.shadowMap.needsUpdate=true
   }
   const o=s.obj,dist=Math.max(0,o.position.y-s.y)
   for(let shadow of [s.contact,s.soft]){
    const near=shadow===s.contact
    shadow.position.x=o.position.x;shadow.position.z=o.position.z
    shadow.rotation.z=o.rotation.y
    shadow.scale.set(s.w*(near?1.13:1.54),s.d*(near?.63:1.3),1)
    shadow.material.opacity=near?.84*Math.exp(-.158*dist):.43*Math.exp(-.033*dist)
   }
   if(!s.slot)continue
   const set=fitted(s.key)&&held!==s
   const joined=i=>set&&components[i]!==held&&fitted(components[i]?.key)
   s.lo.visible=!s.inside&&s.i<5&&!joined(s.i+1);s.hi.visible=!s.inside&&s.i>0&&!joined(s.i-1)
   s.carrier.rotation.y=(set?spin:0)+.91
   if(s.key==='lens'){
    const goal=set||held===s?pi/2:0
    let z=s.axis.rotation.z
    if(!reduced&&s.motion){z=mix(z,goal,.29);s.axis.rotation.z=z}
    else s.axis.rotation.z=goal
   }
   const related=matches(selected).includes(s.key),active=held===s||selected===s||related
   s.guide.visible=!set&&available(s)
   if(!set){
    const c=(related?aim===s:active&&near)?0x86ffc0:active?0xffc16c:glowColors[state.scene]
    s.film.color.set(c);s.wire.color.set(c)
    s.film.opacity=active?.25:s.inside?.115:.065;s.wire.opacity=active?.98:.56
   }
  }
  if(ritual?.step==='arena'){
   pit.pose(now,energy)
  }else if(ritual?.step==='trial'){
   rack.track.visible=false;spar.pose(now,energy)
  }else if(ritual?.step==='origin'){
   vision.show(ritual);stock[7].obj.visible=false
  }else if(ritual){
   field.pose(ritual,cam)
   // In macro view the bench is far outside the focal plane.
   if(ritual.step!=='breath')r.shadowMap.needsUpdate=true
  }
  tools.find(s=>s.read).read(count()*2/3)
  tools.find(s=>s.lit).lit(state.light!==false)
  const base=stats.mm/2-4.5,len=(stats.reach+4.5)*energy
  core.visible=halo.visible=energy>.0002
  core.position.y=base;core.scale.y=1000*Math.max(.00001,len/874.5)
  halo.position.y=base+len/2;halo.scale.set(176,len+178,1)
  halo.material.uniforms.size.value=len;halo.material.uniforms.strength.value=pwr
  arc.position.y=base+23;glint.position.y=base+3;wash.position.y=base+Math.min(160,len*.4)
  arc.intensity=595*pwr;glint.intensity=57*pwr;wash.intensity=1907*pwr
  crystal.position.copy(inside[1].obj.position).add(V(0,3,3));crystal.intensity=ritual?.step==='trial'?0:(ritual?64:16)+pwr*65
  for(let u of gems)u.power.value=pwr
  for(let o of keys)o.material.emissive.setRGB(.044+.52*pwr,.002+.024*pwr,.001)
  if(halo.visible){const d=parts.worldToLocal(cam.position.clone());halo.rotation.y=Math.atan2(d.x,d.z)}
  return anim
 }
 const ray=new T.Raycaster(),mouse=new T.Vector2(),hitBox=new T.Box3(),plane=new T.Plane(V(0,1,0),0)
 let lastPointer=0
 function mouseRay(e){
  const b=canvas.getBoundingClientRect()
  mouse.set(2*(e.clientX-b.x)/b.width-1,1-2*(e.clientY-b.y)/b.height)
  ray.setFromCamera(mouse,cam)
 }
 function project(pos){
  const p=pos.clone().project(cam)
  return {x:(p.x+1)*.5*canvas.clientWidth,y:(1-p.y)*.5*canvas.clientHeight,show:p.z<1&&p.z>0&&Math.abs(p.x)<1&&Math.abs(p.y)<1}
 }
 function pick(){
  let best,dist=Infinity
  for(let o of items){
   if(!available(o))continue
   let p=o.obj.position,h=o.slot?o.d/2:({lamp:29,gauge:9}[o.key]||o.y+2),y=o.key==='lamp'?25:o.key==='gauge'?9:0
   const local=ray.ray.clone().applyMatrix4(o.obj.matrixWorld.clone().invert())
   const w=o.key==='lens'&&!fitted('lens')?o.d:o.w
   hitBox.min.set(-w/2-1,y-h,-o.d/2-1);hitBox.max.set(w/2+1,y+h,o.d/2+1)
   const hit=local.intersectBox(hitBox,V());if(!hit)continue
   const d=hit.distanceTo(local.origin)
   if(o.slot){
    const closest=ray.ray.distanceToPoint(o.obj.position)
    if(closest>h+1.5&&ray.intersectObject(o.mesh,true).length===0)continue
   }
   if(d<dist){dist=d;best=o}
  }
  return best
 }
 function planeHit(y){
  plane.constant=-y;return ray.ray.intersectPlane(plane,V())
 }
 function atTarget(o,e){
  if(!o?.slot)return false
  const pos=project(o.guide.position)
  if(!pos.show)return false
  const b=canvas.getBoundingClientRect(),dist=cam.position.distanceTo(o.guide.position)
  const scale=canvas.clientHeight/(2*Math.tan(cam.fov*pi/360)*dist)
  const half=Math.min(o.w*.37,36)
  const a=project(o.guide.position.clone().add(V(-half,0,0)))
  const z=project(o.guide.position.clone().add(V(half,0,0)))
  const dx=z.x-a.x,dy=z.y-a.y,x=e.clientX-b.left-a.x,y=e.clientY-b.top-a.y
  const u=T.MathUtils.clamp((x*dx+y*dy)/Math.max(dx*dx+dy*dy,.0001),0,1)
  return Math.hypot(x-u*dx,y-u*dy)<=Math.max(17,Math.min(110,21*scale))
 }
 function status(){
  callback('selection',{key:selected?.key,name:selected?.name,fitted:fitted(selected?.key),held:!!held,near,targets:matches(selected),aim:aim?.key,count:count(),on})
 }
 function select(o){
  selected=o;aim=null
  if(o?.slot)callback('part',o.key)
  status();queue()
 }
 function transport(k,pose){
  const s=toolFor(k)
  if(!available(s)||ritual)return
  selected=null;near=false;held=null;hover=null
  callback('place',{key:k,pose})
  if(pose==='fit'){
   clickSound(k==='kyber'?'crystal':k==='cell'?'cell':k==='lens'?'lens':'fit')
   if(s.inside&&completeCore(state))callback('note','Core seated · Continue to the hilt')
   if(ready()){clickSound('end');callback('note','Assembly complete · Press I to ignite')}
  }else clickSound('drop')
  status();queue()
 }
 function fitChoice(){
  if(!selected?.slot)return
  if(on){callback('note','Retract the blade before removing a section');return}
  let s=selected
  transport(s.key,fitted(s.key)?safePlace(s,s.x,s.z,s.yaw):'fit')
 }
 function rotateItem(o,angle){
  if(fitted(o.key)&&!held){turn=false;spin+=angle;r.shadowMap.needsUpdate=true;queue();return}
  if(held){o.obj.rotation.y+=angle;r.shadowMap.needsUpdate=true;queue();return}
  let p=o.obj.position
  callback('place',{key:o.key,pose:safePlace(o,p.x,p.z,o.obj.rotation.y+angle)});status()
 }
 function safePlace(o,x,z,yaw){
  return findSpace(o,x,z,yaw,items.filter(ob=>available(ob)&&!fitted(ob.key)),destination,state.layout?.[o.key]||null)
 }
 function cancelInput(){
  if(held){place(held);queue()}
  pointer=null;look=null;held=null;near=false;hover=null;aim=null
  canvas.style.cursor='grab';orbit.enabled=mode!=='room'
  if(state)status()
 }
 function releasePointer(){
  if(pointer&&canvas.hasPointerCapture(pointer.id))canvas.releasePointerCapture(pointer.id)
  pointer=null;look=null;orbit.enabled=mode!=='room';canvas.style.cursor='grab'
 }
 function dragTo(e){
  const s=held,d=planeHit(s.y)
  if(!s||!d)return
  const x=T.MathUtils.clamp(d.x-pointer.dx,-285,285),z=T.MathUtils.clamp(d.z-pointer.dz,-152,156)
  const close=Math.abs(x)<167&&Math.abs(z-anchorZ)<60
  const was=near,oldAim=aim
  aim=targetAt(s,e);near=!!aim||atTarget(s,e)
  s.obj.position.set(x,close?89:s.y+23,z)
  if(aim){
   s.obj.position.set(aim.seat.x,104,aim.seat.z)
  }else if(near){
   s.obj.position.set(s.seat.x,65,s.seat.z)
   s.obj.rotation.y=0
  }
  if(was!==near||oldAim!==aim)status()
  r.shadowMap.needsUpdate=true;queue()
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!state||ritual||e.button!==0||!e.isPrimary)return
  finishStroke();queue()
  mouseRay(e)
  const o=pick(),socket=targetAt(selected,e)
  if(socket&&o!==selected){
   e.stopImmediatePropagation();assist(selected,socket);return
  }
  if(selected?.slot&&!fitted(selected.key)&&atTarget(selected,e)&&o!==selected){
   e.stopImmediatePropagation();fitChoice();return
  }
  if(!o&&mode!=='room'){
   if(selected)select(null)
   transition=null;free=true;turn=false;callback('view');return
  }
  e.stopImmediatePropagation();e.preventDefault()
  transition=null;turn=false;orbit.enabled=false
  canvas.setPointerCapture(e.pointerId)
  if(!o){setAngles();look=[e.clientX,e.clientY];return}
  const p=planeHit(o.y)||o.obj.position
  const hot=o.slot==='switch'&&ready()&&keys.includes(ray.intersectObject(o.mesh,true)[0]?.object)
  pointer={item:o,id:e.pointerId,x:e.clientX,y:e.clientY,dx:p.x-o.obj.position.x,dz:p.z-o.obj.position.z,hot}
  canvas.style.cursor='grabbing'
 },true)
 canvas.addEventListener('pointermove',e=>{
  if(!state||!e.isPrimary)return
  if(look){
   yaw-=(e.clientX-look[0])*.005;pitch=T.MathUtils.clamp(pitch-(e.clientY-look[1])*.005,-1.51,1.5)
   look=[e.clientX,e.clientY];lookTo();queue();return
  }
  if(pointer&&pointer.id===e.pointerId){
   const s=pointer.item
   if(!held&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>4){
    if(on&&s.slot){callback('note','Retract the blade to remove a section');releasePointer();return}
    held=s;s.motion=null;select(s);clickSound('lift')
   }
   if(held){mouseRay(e);dragTo(e)}
  }else if(!e.buttons&&e.pointerType!=='touch'&&performance.now()-lastPointer>32){
   lastPointer=performance.now();mouseRay(e);hover=pick()
   canvas.style.cursor=hover?'pointer':mode==='room'?'move':'grab'
   hints()
  }
 },true)
 canvas.addEventListener('pointerup',e=>{
  if(look){releasePointer();return}
  if(!pointer||pointer.id!==e.pointerId)return
  mouseRay(e)
  const o=pointer.item,hot=pointer.hot
  if(held){
   dragTo(e)
   if(aim){assist(o,aim);return}
   const p=planeHit(o.y)
   const pose=near?'fit':p?safePlace(o,p.x-pointer.dx,p.z-pointer.dz,o.obj.rotation.y):state.layout?.[o.key]||null
   releasePointer();transport(o.key,pose)
  }else{
   releasePointer()
   if(hot)ignite()
   else if(o.key==='lamp'){callback('lamp');select(o)}
   else if(selected===o&&o.slot)fitChoice()
   else select(o)
  }
 },true)
 canvas.addEventListener('pointercancel',cancelInput,true)
 canvas.addEventListener('pointerleave',()=>{hover=null;hints()})
 canvas.addEventListener('wheel',e=>{
  if(held){e.preventDefault();e.stopImmediatePropagation();rotateItem(held,Math.sign(e.deltaY)*.16);return}
  transition=null;free=mode!=='room'
  if(mode==='room'){e.preventDefault();shiftCamera(0,-Math.sign(e.deltaY)*66,0)}
  callback('view');queue()
 },{capture:true,passive:false})
 let lastEye=cam.position.clone(),lastOrbit=0
 orbit.addEventListener('change',()=>{
  const now=performance.now()
  if(on&&free){
   const dist=Math.max(80,cam.position.distanceTo(orbit.target))
   const dt=Math.max(11,Math.min(52,now-lastOrbit))
   swish(1250*lastEye.distanceTo(cam.position)/dist*16.7/dt,cam.position.x>=lastEye.x?1:-1)
  }
  lastOrbit=now;lastEye.copy(cam.position);queue()
 })

 function setAngles(){
  const d=cam.getWorldDirection(V());yaw=Math.atan2(-d.x,-d.z);pitch=Math.asin(d.y)
 }
 function lookTo(){
  cam.rotation.set(pitch,yaw,0,'YXZ')
  orbit.target.copy(cam.position).addScaledVector(cam.getWorldDirection(V()),390)
 }
 function shiftCamera(side,forward,up){
  let p=cam.position
  p.x+=side*Math.cos(yaw)-forward*Math.sin(yaw)
  p.z-=side*Math.sin(yaw)+forward*Math.cos(yaw)
  p.y=T.MathUtils.clamp(p.y+up,97,1280)
  p.x=T.MathUtils.clamp(p.x,-1530,1530)
  p.z=T.MathUtils.clamp(p.z,-1380,1470)
  if(state.scene==='forge'&&p.x<280&&p.x> -1460&&p.z< -436)p.z=-436
  lookTo()
 }
 function navigate(dt){
  const speed=dt*(downKeys.has('ShiftLeft')?1.18:.48),k=n=>+downKeys.has('Key'+n)
  shiftCamera(speed*(k('D')-k('A')),speed*(k('W')-k('S')),speed*(k('E')-k('Q')))
 }
 window.addEventListener('keydown',e=>{
  if(!state||ritual||e.altKey||e.ctrlKey||e.metaKey||$('dialog').open||e.target.matches('input,select,textarea'))return
  if(['KeyW','KeyS','KeyD','KeyA','KeyQ','KeyE','ShiftLeft'].includes(e.code)){
   if(e.code==='ShiftLeft'&&mode!=='room'||held)return
   if(mode!=='room'||transition){mode='room';free=false;transition=null;turn=false;orbit.enabled=false;setAngles();callback('view')}
   e.preventDefault();downKeys.add(e.code);queue();return
  }
  if(e.repeat)return
  if(e.code==='KeyF'&&selected?.slot&&!held)fitChoice()
  if(e.code==='KeyR'&&selected)rotateItem(selected,e.shiftKey?-pi/12:pi/12)
  if(e.code==='Escape'){cancelInput();select(null);downKeys.clear()}
 })
 window.addEventListener('keyup',e=>downKeys.delete(e.code))
 window.addEventListener('blur',()=>{downKeys.clear();cancelInput()})
 function hints(){
  let hit=selected||hover
  const tag=$('objectTag'),target=$('socketTag')
  const show=(el,p,txt,offset=0)=>{
   const q=project(p)
   el.hidden=!q.show
   if(q.show){
    el.textContent=txt;el.style.left=T.MathUtils.clamp(q.x,72,canvas.clientWidth-72)+'px'
    el.style.top=T.MathUtils.clamp(q.y+offset,26,canvas.clientHeight-32)+'px'
   }
  }
  tag.hidden=target.hidden=true
  if(hit&&!transition&&!held)show(tag,hit.obj.position.clone().add(V(0,hit.slot?25:20,0)),hit.name,-21)
  if(aim){
   target.dataset.ready='yes';show(target,aim.guide.position.clone().add(V(0,46,0)),'Release to fit '+aim.key,-18)
  }else if(selected?.slot&&(!fitted(selected.key)||held)){
   target.dataset.ready=near?'yes':'no'
   show(target,selected.guide.position.clone().add(V(0,27,0)),near?'Release to fit':'Fit '+selected.slot,-18)
  }
 }
 let furnaceClock=0
 function draw(now){
  let d=cam.position.distanceTo(orbit.target)
  cam.near=ritual?.step==='arena'?9:ritual?.step==='trial'||mode==='room'?2:Math.min(36,Math.max(1.3,d*.012))
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  let anim=locate(now)
  if(ritual?.step==='trial'&&spar.study){
   r.shadowMap.needsUpdate=true;film(spar.study,cam,2600,0)
   return true
  }
  if(ritual?.step==='arena'){
   r.shadowMap.needsUpdate=true
   film(pit.world,cam,2500,0)
   return true
  }
  const forge=state.scene==='forge'&&!reduced&&sets.forge.children[0].userData
  if(forge){forge.fireVisible=false;forge.fireTime=now*.001}
  film(scene,cam,ritual?.step==='origin'?132:Math.max(40,d),ritual?.step==='origin'?10:ritual?.step==='trial'?0:mode==='room'||mode==='top'||mode==='blade'?0:ritual?.step==='breath'?16:mode==='bench'?3.1:8.5)
  if(forge?.fireVisible&&!furnaceClock){
   furnaceClock=setTimeout(()=>{furnaceClock=0;if(state.scene==='forge')queue()},45)
  }
  hints();return anim
 }
 function tick(now){
  request=0;let dt=Math.min(65,Math.max(0,now-last));last=now
  if(ritual&&lastStep!==ritual.step){lastStep=ritual.step;snap('ritual',inspect,1070);orbit.enabled=false}
  if(flare){const k=(now-flare.start)/flare.ms;energy=mix(flare.from,flare.to,ease(k));if(k>=1)flare=null}
  if(ritual?.step==='trial'||ritual?.step==='arena')transition=null
  else if(transition)move((now-transition.begin)/transition.ms)
  else if(ritual?.step==='assemble'&&!reduced){
   const shot=pose('ritual')
   cam.position.copy(shot.eye);cam.fov=shot.fov;orbit.target.copy(shot.at);cam.lookAt(shot.at)
  }
  if(turn){spin+=dt*.00084;r.shadowMap.needsUpdate=true}
  if(downKeys.size&&mode==='room')navigate(dt)
  if(ritual?.step==='origin'){transition=null;vision.camera(ritual)}
  let running=draw(now)
  if(ritual||turn||flare||transition||running||downKeys.size)queue()
 }
 function queue(){if(!request)request=requestAnimationFrame(tick)}
 function resize(){
  if(!canvas.clientWidth||!state)return
  r.setSize(canvas.clientWidth,canvas.clientHeight,false);cam.aspect=canvas.clientWidth/canvas.clientHeight
  if(!free)snap(mode,inspect,0)
  if(ritual)orbit.enabled=false
  queue()
 }
 function photo(){draw(performance.now());return new Promise(resolve=>canvas.toBlob(resolve,'image/png'))}
 document.addEventListener('visibilitychange',visibility)
 new ResizeObserver(resize).observe(canvas)
 function focus(settings){
  if(!settings){
   if(ritual?.step==='trial'||ritual?.step==='arena'){
    if(ritual.step==='arena')pit.close()
    else spar.stop()
    if(on)power(false)
    energy=0;flare=null;impactTime=-Infinity
   }
   ritual=null;field.clear();vision.clear()
   for(const o of stock){o.obj.rotation.set(0,0,0);o.motion=null;apply(o,destination(o))}
   r.shadowMap.needsUpdate=true;snap(ready()?'show':'bench');return
  }
  if(!ritual){
   if(on&&settings.step!=='trial')power(false)
   turn=false;spin=0;finishStroke()
   selected=null;cancelInput();downKeys.clear()
   ritual=settings;lastStep=settings.step;snap('ritual');orbit.enabled=false
  }
  ritual=settings;r.shadowMap.needsUpdate=true;queue()
 }
 function battle(){
  if(ritual)return
  if(!pit)pit=arena(scene,cam,parts,stock,m,rooms.ship,{leave:()=>focus(null),on:()=>on,ignite})
  focus({step:'arena'});pit.open(state,stats,!ready())
 }
 function test(){
  if(ritual)return
  focus({step:'trial'});spar.start(state,stats,!ready());if(!on)power(true)
 }
 return {battle,test,focus,update,resize,photo,snap,ignite,clash,mute:b=>mute(b,on),turn:()=>{turn=!turn;queue();callback('view')},
  fitChoice,rotate:()=>{if(selected)rotateItem(selected,pi/12)},choose:k=>select(toolFor(k)),cancel:()=>{cancelInput();select(null)},
  get view(){return {on,mode,inspect,turn,free,ready:ready(),count:count(),picked:selected?.key}},file}
}
