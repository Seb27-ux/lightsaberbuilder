import * as T from 'three'
import {accent,swish,pressure,stopThrow} from './sound.js'
import {batch,group,box,cyl,sphere,hoop,glow,point,line,pipe,v,pi} from './objects.js'
const $=k=>document.getElementById(k)
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b))
import {gear} from './rig.js'
import {fencer} from './fencer.js'
import {advance,action,chooseForm,clips,options,phase,ids} from './motion.js'
import {study} from './study.js'
function seeker(root,m){
 const bot=group(root),shell=group(bot)
 sphere(shell,m.slate,0,0,0,78,78,78,42)
 for(let j=-1;j<=1;j+=2){
  cyl(shell,m.black,0,j*36,0,69,13)
  hoop(shell,m.brass,0,j*29,0,72,2.4)
  hoop(shell,m.silver,0,j*48,0,60.8,1.6)
  cyl(shell,m.brass,0,j*73,0,35,9)
  cyl(shell,m.black,0,j*78,0,28,5)
  hoop(shell,m.run,0,j*81,0,22,1.6)
 }
 for(let j=0;j<10;j++){
  const lug=group(shell);lug.rotation.y=j*2*pi/10
  box(lug,m.black,0,0,76,44,45,10,5)
  box(lug,j%2?m.silver:m.brass,0,0,82,37,37,7,3)
  for(let y of [-52,52]){sphere(lug,m.black,0,y,57,10,10,10,12);sphere(lug,m.brass,0,y,62,6,6,6,12)}
  line(lug,m.black,[0,0,85],[0,0,90],j===0?18:12)
  line(lug,j===0?m.lava:m.cyan,[0,0,90],[0,0,92],j===0?12:4)
 }
 batch(shell)
 const lamp=glow(bot,0,0,98,0xff4613,162,.85)
 const lens=point(bot,0xff5c23,230,0,0,120,170,1.6)
 return {bot,lamp,lens}
}
export function practice(scene,cam,parts,stock,m,control){
 const root=group(scene),hud=$('trial'),material=gear(m),hero=fencer(root,material,cam,parts,stock)
 root.visible=false
 const {bot,lamp,lens}=seeker(root,m)
 const chosen=$('practiceForm')
 options(chosen)
 chosen.add(new Option('Seven-form drill','drill'),1)
 const guided=()=>chosen.value==='drill'
 let index=0,opening=0,started=0,finished=0
 const roundID=()=>ids[Math.min(index,ids.length-1)]
 function beginDrill(){
  index=opening=finished=0;started=elapsed
  remote=true;shot=null;next=elapsed+1.86;modeLabel()
  info('Deflect, release guard, then strike',1.78)
 }
 function setForm(){
  chosen.blur()
  if(guided())beginDrill()
  else if(opening||finished||next===Infinity){shot=null;next=elapsed+3;opening=finished=0}
 }
 chosen.onchange=setForm
 $('tempo').onchange=()=>$('tempo').blur()

 let activeCut=null,studying=false,lesson=null,restorePower=false,lastForm='diagonal'
 function studyOpen(){
  if(flying||!live)return
  if(!lesson)lesson=study(control.env,material,cam,studyClose)
  clear();hero.reset();mode='';activeCut=null;guard=0
  restorePower=control.on();if(restorePower)control.ignite()
  studying=true;hud.classList.add('studying');hud.style.setProperty('--damage',0)
  lesson.start(guided()?roundID():chosen.value==='auto'?lastForm:chosen.value,hex)
 }
 function studyClose(id){
  studying=false;clear();if(!guided())chosen.value=id;last=performance.now()
  cam.far=26000;hud.classList.remove('studying')
  if(restorePower&&!control.on())control.ignite()
  if(guided()){info('Drill resumed');return}
  info('Practise the '+clips[id].title.toLowerCase(),1.3)
 }
 $('studyOpen').onclick=studyOpen
 const sparks=Array.from({length:27},(_,i)=>glow(root,0,0,0,i%2?0xff9638:0xffdfb2,8+5*(i%5),1))
 const explosion=glow(root,0,0,0,0xffebba,465,0)
 const bolt=group(root);glow(bolt,0,0,0,0xff3121,142,.9)
 sphere(bolt,m.ember,0,0,0,8,8,55)
 sphere(bolt,m.lamp,0,0,0,5,5,60)
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 const cursor=new T.Vector2(),keys=new Set(),walk=v(),dest=v()
 let live=false,elapsed,last,hit,parry,combo,next,remote=true,shot=null,motion=0,mode='',seq=0,guard=0
 let flying=false,scored=false,lap,lastImpact,noticeAt,lastAim,mouseGuard=false,charge=0,hex,length,base
 let pointer=null,impactPos=v(),lastSlash=null
 const info=(msg,d=.86)=>{$('trialNotice').textContent=msg;noticeAt=elapsed+d}
 const results=()=>{
  $('cuts').textContent=hit;$('blocks').textContent=parry;$('combo').textContent=combo
 }
 function clear(){
  keys.clear();mouseGuard=false;pointer=null
 }
 function start(state,stats,preview){
  live=true;hud.hidden=false;root.visible=true
  document.body.classList.add('attuning')
  $('fitStatus').textContent=preview?'Preview fit':'Assembled'
  $('rangeName').textContent=state.name
  $('testSound').textContent=$('hush').textContent
  last=performance.now();elapsed=charge=guard=0;lastImpact=-9
  next=4;seq=hit=parry=combo=0;shot=null;flying=false;mode='';lastSlash=null
  walk.set(0,0,0);cursor.set(0,0);clear()
  hex=state.hex;base=stats.mm/2-4.5;length=stats.reach+4.5
  hero.equip(state,stats)
  results();modeLabel()
  info(remote?'Aim at the remote and click to strike':'Move the pointer to guide the blade',2.6)
  if(guided())beginDrill()
  $('exitTest').focus({preventScroll:true});$('exitTest').blur()
 }
 function stop(){
  live=false;stopThrow();root.visible=false;hud.hidden=true;clear();hero.remove(scene)
  document.body.classList.remove('attuning');cam.far=26000;studying=false;hud.classList.remove('studying')
  $('trial').style.setProperty('--damage',0)
 }
 function modeLabel(){
  $('toggleBot').textContent=remote?'Remote on':'Free swing'
  $('toggleBot').setAttribute('aria-pressed',remote)
  $('score').hidden=!remote
 }
 function toggle(){
  if(guided()){chosen.value='auto';opening=finished=0}
  remote=!remote;next=elapsed+3;shot=null;modeLabel()
  info(remote?'Guard when the remote fires':'Free swing')
 }
 function togglePower(){
  if(flying)return
  control.ignite();mode='';lastSlash=null
 }
 function cut(ax=0,ay=0){
  if(!live||flying||mode||studying)return
  if(!control.on()){togglePower();return}
  if(mouseGuard||keys.has('ShiftLeft')||keys.has('ShiftRight'))return
  if(guided()){
   if(finished){beginDrill();return}
   if(!opening||elapsed>=opening){info('Deflect the bolt first',.52);return}
  }
  motion=0;mode='cut';scored=false;lastSlash=null
  lastForm=guided()?roundID():chooseForm(ax,ay,seq++,chosen.value)
  activeCut=action(lastForm,cursor.x,cursor.y,clamp(cam.position.z-bot.position.z,670,1480),ax,ay)
 }
 function toss(){
  if(!control.on()||flying||mode||guided())return
  guard=0;mode='throw';motion=0;flying=true;scored=false;lastSlash=null
  dest.copy(bot.position);accent('throw');pressure(.93);lap=false;info('Cast')
 }
 function spark(pos){
  impactPos.copy(pos);lastImpact=elapsed
 }
 function strike(a,b,shot=false){
  if(!remote||scored||elapsed-lastImpact<.18)return
  if(guided()&&(!opening||elapsed>=opening||shot||activeCut?.form!==roundID()))return
  // Sweep the blade between frames to keep quick cuts reliable on a slow GPU.
  const seg=new T.Line3(),closest=v(),d=bot.position
  const steps=lastSlash?Math.min(32,Math.ceil(b.distanceTo(lastSlash.b)/31)+1):1
  for(let i=1;i<=steps;i++){
   if(lastSlash){
    seg.start.lerpVectors(lastSlash.a,a,i/steps);seg.end.lerpVectors(lastSlash.b,b,i/steps)
   }else seg.set(a,b)
   seg.closestPointToPoint(d,true,closest)
   if(closest.distanceTo(d)<111){
    scored=true;combo++;hit++;results();info(shot?'Returning strike':'Contact')
    control.clash(clamp(seg.start.distanceTo(closest),0,length)+base)
    if(guided()){
     opening=0;index++
     if(index===ids.length){
      finished=(elapsed-started).toFixed(1);next=Infinity
      info('Seven forms complete  ·  '+finished+' s',3)
     }else{next=elapsed+1.67;info(clips[activeCut.form].title+'  ·  Contact')}
    }
    spark(closest);break
   }
  }
  lastSlash={a,b}
 }
 function animateRemote(dt){
  const t=elapsed,w=Math.min(1,cam.aspect*1.18)
  const kick=Math.exp(-Math.max(0,t-lastImpact)*5)
  bot.position.set((-128+Math.sin(t*1.18)*210)*w,542+Math.cos(t*1.63)*83,196+Math.sin(t*.88)*80-125*kick)
  bot.lookAt(cam.position);bot.rotateZ(.27*Math.sin(t*1.2)+kick*1.52)
  bot.visible=remote
  if(guided()&&opening&&t>=opening){opening=0;info('Opening closed  ·  Deflect again');next=t+1.65}
  const warning=remote&&!shot&&next-t<1.1
  const light=warning?.66+.33*Math.cos((next-t)*19):.24
  lamp.material.opacity=light;lens.intensity=430*light
  bot.scale.setScalar(.98+light*.045)
  if(remote&&!shot&&t>=next){
   bolt.position.copy(bot.position);shot={a:bot.position.clone(),b:cam.localToWorld(v(0,-25,-215)),time:t,back:false};accent('deflect')
  }
  bolt.visible=!!shot
  if(shot){
   const k=clamp((t-shot.time)/(shot.back?.38:.75))
   bolt.position.lerpVectors(shot.a,shot.b,k);bolt.lookAt(k===1?cam.position:shot.b)
   if(!shot.back&&k>=.54&&guard>.57&&control.on()&&!flying){
    shot={a:bolt.position.clone(),b:bot.position.clone(),time:t,back:true}
    parry++;combo++;results();control.clash(base+223);spark(bolt.position);info('Deflected')
   }else if(k===1){
    if(shot.back){if(!guided())spark(bot.position);accent('deflect')}
    else{charge=reduced?.18:1;combo=0;results();info('Hit   ·   Hold guard earlier');accent('clash')}
    if(guided()){
     if(shot.back){opening=t+2.24;next=Infinity;info('Strike  ·  '+clips[roundID()].title,1.14)}
     else next=t+1.82
    }else next=t+Math.max(1.8,3.85-combo*.135)
    shot=null
   }
  }
  $('trialNotice').hidden=t>noticeAt
  $('warning').hidden=!(warning||shot&&!shot.back)
  $('warning').textContent=guard>.55?'Guard raised':'Guard now'
  charge*=Math.exp(-dt*4.8);hud.style.setProperty('--damage',charge)
  const z=t-lastImpact
  explosion.position.copy(impactPos);explosion.material.opacity=Math.exp(-z*10)*(reduced?.2:1.3)
  for(const [j,p] of sparks.entries()){
   p.visible=z<.53&&!reduced
   if(!p.visible)continue
   const ang=j*2.4,r=95+j%8*84
   p.position.copy(impactPos).add(v(Math.cos(ang)*r*z,Math.sin(ang)*r*z-540*z*z,Math.cos(ang*1.7)*r*z))
   p.material.opacity=(1-z/.53)**1.5
  }
 }


 function pose(now,energy){
  const real=Math.min(.08,Math.max(0,(now-last)*.001));last=now
  if(studying){lesson.pose(real);return}
  const dt=real*Number($('tempo').value);elapsed+=dt
  const held=k=>+keys.has(k)
  const stride=dt*360
  walk.x=clamp(walk.x+stride*(held('KeyD')-held('KeyA')),-501,501)
  walk.z=clamp(walk.z+stride*(held('KeyS')-held('KeyW')),-269,280)
  cursor.x=clamp(cursor.x+dt*1.45*(held('ArrowRight')-held('ArrowLeft')),-1,1)
  cursor.y=clamp(cursor.y+dt*1.45*(held('ArrowUp')-held('ArrowDown')),-1,1)
  $('crosshair').style.left=(cursor.x+1)*50+'%';$('crosshair').style.top=(1-cursor.y)*50+'%'
  const t=elapsed,breath=reduced?0:Math.sin(2.13*t),sway=reduced?0:Math.sin(t*1.82)
  guard+=(+(!!(mouseGuard||held('ShiftLeft')||held('ShiftRight'))&&!flying&&control.on()&&!mode)-guard)*(1-Math.exp(-dt*16))
  const q=charge*(reduced?0:1)
  cam.position.set(walk.x+6*sway,604+breath*5+8*q*Math.cos(t*46),1100+walk.z)
  cam.fov=cam.aspect<.83?72:61
  cam.lookAt(walk.x*.69,541,11);cam.rotateZ(.026*q*Math.sin(t*33))
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  animateRemote(dt)
  if(mode)motion+=dt
  if(mode==='cut'){
   if(advance(activeCut,dt))swish(activeCut.form==='thrust'?34:76,activeCut.mirror?-1:1)
   if(activeCut.u>=1){mode='';activeCut=null}
  }else if(flying){
   if(!lap&&motion>=3.42){lap=true;accent('return');info('Recall')}
   if(motion>=4.16){flying=false;mode='';pressure(0)}
  }
  const move=mode==='cut'?activeCut:null
  const moving=+(!!(held('KeyW')||held('KeyA')||held('KeyS')||held('KeyD')))
  hero.pose({dt,t,aim:v(cursor.x,cursor.y,0),guard:guard>.42,parrySide:1,impact:Math.exp(-Math.max(0,t-lastImpact)*10),
   damage:q,dash:0,push:0,toss:flying?{u:motion/4.16,target:dest}:null,cut:move,still:reduced,step:{p:t*8,w:moving},fire:0},energy)
  if((flying||move&&move.u>=.275&&move.u<.65)&&energy>.69)strike(hero.lower.clone(),hero.upper.clone(),flying)
  $('formBeat').textContent=move?clips[move.form].title+' · '+phase(move.u):flying?'Casting':guard>.55?'Guard raised':'Ready'
  $('formBeat').classList.toggle('guided',guided())
  if(guided()){
   $('formBeat').textContent=finished?'7 / 7  ·  '+finished+' s  ·  Strike to repeat':
    (index+1)+' / 7  ·  '+clips[roundID()].title+'  ·  '+(opening?(opening-elapsed).toFixed(1)+' s':'Guard')
  }
  $('studyOpen').disabled=flying
  chosen.disabled=flying
  const on=control.on()
  $('trialPower').textContent=on?'Retract':'Ignite'
  $('trialPower').disabled=flying;$('cast').disabled=!on||!!mode||guided()
  $('block').setAttribute('aria-pressed',guard>.5)
  $('swing').disabled=!!mode
  $('swing').textContent=on?'Strike':'Ignite'
  $('trial').dataset.mode=mode||'idle'
 }
 function track(e){
  const x=e.clientX/innerWidth*2-1,y=1-2*e.clientY/innerHeight
  if(pointer&&pointer.id===e.pointerId){
   const dx=x-pointer.x,dy=y-pointer.y
   if(Math.hypot(dx,dy)>.115){
    pointer.drag=true
    if(!mode){
     cursor.set(x-dx*.36,y-dy*.36)
     cut(dx,dy);pointer.x=x;pointer.y=y
    }
   }
  }
  const dist=Math.hypot(x-cursor.x,y-cursor.y),now=performance.now()
  if(!mode&&lastAim&&dist>.015&&now-lastAim<95&&!mouseGuard)swish(Math.min(57,dist*265),Math.sign(x-cursor.x))
  lastAim=now;cursor.set(x,y)
 }
 const field=$('range')
 field.onpointermove=track
 field.onpointerdown=e=>{
  e.preventDefault();field.setPointerCapture(e.pointerId)
  if(e.button===2){mouseGuard=true;return}
  track(e);pointer={x:cursor.x,y:cursor.y,id:e.pointerId,drag:false}
 }
 field.onpointerup=e=>{
  if(e.button===2){mouseGuard=false;return}
  if(pointer&&!pointer.drag)cut()
  pointer=null
 }
 field.onpointercancel=clear;hud.oncontextmenu=e=>e.preventDefault()
 const shield=$('block')
 shield.onpointerdown=e=>{shield.setPointerCapture(e.pointerId);mouseGuard=true}
 shield.onlostpointercapture=()=>{mouseGuard=false}
 $('toggleBot').onclick=toggle
 $('exitTest').onclick=control.leave
 $('trialPower').onclick=togglePower
 $('cast').onclick=toss
 $('swing').onclick=()=>cut()
 $('testSound').onclick=()=>{$('audio').click();$('testSound').textContent=$('hush').textContent}
 window.addEventListener('keydown',e=>{
  if(!live||e.metaKey||e.ctrlKey||e.altKey)return
  if(studying){
   if(e.code==='Escape'||e.code==='Space'&&!['INPUT','SELECT','BUTTON'].includes(e.target.tagName)){
    e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)$(e.code==='Escape'?'closeLesson':'playMotion').click()
   }
   return
  }
  if(e.target.tagName==='SELECT'&&e.code!=='Escape')return
  if(!flying&&/^Digit[0-7]$/.test(e.code)){chosen.value=ids[Number(e.code.slice(-1))-1]||'auto';setForm();return}
  if(!/^(Key[IWASDRTC]|Arrow(Left|Right|Down|Up)|Shift(Left|Right)|Escape|Space)$/.test(e.code))return
  e.preventDefault();e.stopImmediatePropagation()
  if(e.repeat)return
  keys.add(e.code)
  if(e.code==='Escape')control.leave()
  if(e.code==='Space')cut()
  if(e.code==='KeyR')toggle()
  if(e.code==='KeyT')toss()
  if(e.code==='KeyI')togglePower()
  if(e.code==='KeyC'&&!flying)control.clash()
 },true)
 window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',clear)
 return {start,stop,pose,get study(){return studying?lesson.world:null}}
}
