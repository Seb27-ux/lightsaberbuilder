import * as T from 'three'
import {dock} from './dock.js'
import {adversary} from './rig.js'
import {ribbon} from './hands.js'
import {movement,opponent,clips,phase,options,exportClip,clamp} from './motion.js'
import {swish} from './sound.js'
const $=id=>document.getElementById(id)
const links=[['Hips','Spine','Chest','Neck','Head'],['RightHand','Saber']]
for(const s of ['Left','Right']){
 links.push(['Hips',s+'UpLeg',s+'Leg',s+'Foot',s+'ToeBase'])
 links.push(['Chest',s+'Shoulder',s+'Arm',s+'ForeArm',s+'Hand'])
}
export function study(env,m,cam,leave){
 const site=dock(env,m),actor=adversary(site.world,m,true),trail=ribbon(site.world)
 const bones=new T.BufferGeometry()
 const points=new T.BufferAttribute(new Float32Array(links.reduce((n,l)=>n+l.length-1,0)*6),3)
 bones.setAttribute('position',points)
 const marker=new T.LineSegments(bones,new T.LineBasicMaterial({color:0x84fcff,transparent:true,opacity:.93,depthTest:false,depthWrite:false}))
 marker.frustumCulled=false;marker.renderOrder=14;site.world.add(marker)
 const selector=$('lessonForm'),scrub=$('timeline'),pause=$('playMotion'),area=$('turntable')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const fill=new T.DirectionalLight(0xb5d4ff,1.33)
 site.world.add(fill)
 options(selector,false)
 let zoom=1,clock=0,playing=true,azimuth=1.16,elevation=.09,grab=null,ambient=0,hex
 function play(on){playing=on;pause.textContent=on?'Pause':'Play';if(!on)trail(null)}
 function start(id,color){
  hex=color;selector.value=id;clock=0;trail(null);play(!reduced)
  if(reduced)clock=clips[id].duration*.435
 }
 selector.onchange=()=>{start(selector.value,hex);selector.blur()}
 $('studySpeed').onchange=()=>$('studySpeed').blur()
 pause.onclick=()=>{if(!playing&&clock>=clips[selector.value].duration)clock=0;play(!playing)}
 scrub.oninput=()=>{play(false);clock=+scrub.value*clips[selector.value].duration/1000}
 $('closeLesson').onclick=()=>leave(selector.value)
 $('saveMotion').onclick=()=>exportClip(selector.value)
 $('angleSide').onclick=()=>{azimuth=Math.PI/2;elevation=.036}
 $('angleFront').onclick=()=>{azimuth=.12;elevation=.12}
 area.onwheel=e=>{e.preventDefault();zoom=Math.max(.56,Math.min(1.5,zoom*Math.exp(.001*e.deltaY)))}
 area.ondblclick=()=>{zoom=1;elevation=.09;azimuth=1.16}
 area.onpointerdown=e=>{area.setPointerCapture(e.pointerId);grab=[e.clientX,e.clientY,azimuth,elevation]}
 area.onpointermove=e=>{
  if(!grab)return
  azimuth=grab[2]-(e.clientX-grab[0])*.008;elevation=Math.min(1.27,Math.max(-.22,grab[3]+(e.clientY-grab[1])*.006))
 }
 area.onlostpointercapture=()=>{grab=null}
 function pose(dt){
  const id=selector.value,c=clips[id],before=clock
  const delta=dt*Number($('studySpeed').value)
  if(playing)clock=(clock+delta)%(c.duration+.115)
  const u=clamp(clock/c.duration)
  if(before<c.duration*.248&&u>=.248)swish(51,id==='reverse'?1:-1)
  if(before>clock)trail(null)
  const p=opponent(movement(id,u))
  ambient+=dt;site.tick(ambient)
  const radius=Math.max(id==='overhead'?4080:3760,3200/cam.aspect)*zoom
  const target=1150
  cam.far=46000;cam.fov=50
  cam.position.set(Math.sin(azimuth)*radius*Math.cos(elevation),target+Math.sin(elevation)*radius,Math.cos(azimuth)*radius*Math.cos(elevation)+355)
  fill.position.copy(cam.position).add(new T.Vector3(0,860,0));cam.lookAt(0,target,355);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  actor.study(p,cam,hex)
  if(playing&&u>.19&&u<.72&&!reduced)trail(actor.base.clone(),actor.tip.clone(),hex,delta*2.9)
  else trail(null)
  marker.visible=$('bones').checked
  if(marker.visible){
   let j=0
   for(const chain of links)for(let i=1;i<chain.length;i++)for(const name of chain.slice(i-1,i+1)){
    const w=p[name];points.setXYZ(j++,w.x,w.y,w.z)
   }
   points.needsUpdate=true
  }
  scrub.value=Math.round(1000*u)
  $('beat').textContent=phase(u)
  $('footStatus').textContent=p.RightFoot.y>90?'Right foot moving':'Both feet planted'
  $('frameLabel').textContent=`${c.sub}  ·  ${Math.round(u*(c.frames-1))+1} / ${c.frames}`
 }
 return {start,pose,world:site.world}
}
