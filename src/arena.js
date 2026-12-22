import {chooseForm,action,advance,movement,opponent} from './motion.js'
import * as T from 'three'
import {v,glow,group,point,sphere,box,pi,ink,rng} from './objects.js'
import {adversary,gear,sat,ease} from './rig.js'
import {dock} from './dock.js'
import {fencer} from './fencer.js'
import {ribbon} from './hands.js'
import {accent,swish,pressure,stopThrow,combat,clickSound} from './sound.js'
const $=id=>document.getElementById(id),clamp=T.MathUtils.clamp
const still=matchMedia('(prefers-reduced-motion:reduce)').matches
const Y=v(0,1,0)
function effects(world,m){
 const burst=point(world,0xff7618,0,0,0,0,1650)
 const flash=glow(world,0,0,0,0xffad61,850,0)
 const flare=glow(world,0,0,0,0xffce77,1670,0);flare.scale.y=107
 const rnd=rng(44),sparks=Array.from({length:58},(_,i)=>{
  const o=box(world,ink(i%3===0?0xff7816:0xffde89),0,0,0,1+2*rnd(),11+39*rnd(),1.8)
  o.material.color.multiplyScalar(3.1);o.visible=false
  return {o,vel:v(),life:0}
 })
 let hot=0
 const shots=Array.from({length:10},(_,i)=>{
  const g=group(world)
  const dot=sphere(g,m.lamp,0,0,0,11,11,111)
  const aura=glow(g,0,0,0,0xff3408,232,1)
  const tail=box(g,ink(0xff3720),0,0,0,15,15,263);g.visible=false
  return {g,dot,aura,tail}
 })
 function send(from,to,duration,type,done){
  const s=shots.find(k=>!k.g.visible)||shots[0]
  Object.assign(s,{a:from.clone(),b:to.clone(),age:0,duration,done,type})
  s.g.visible=true;s.g.position.copy(from);s.g.lookAt(to)
  s.tail.material.color.set(type==='in'?0xff3412:0x62cbff)
  s.aura.material.color.copy(s.tail.material.color);s.track=null;return s
 }
 function pop(position,blue=false){
  burst.position.copy(position);flash.position.copy(position);flare.position.copy(position)
  burst.color.set(blue?0x6faeff:0xff7420);flash.material.color.copy(burst.color)
  hot=1
  for(const {o,vel} of sparks){
   o.visible=true;o.position.copy(position)
   vel.set((rnd()-.5)*3400,rnd()*2740-870,(rnd()-.5)*2800)
   o.quaternion.setFromUnitVectors(Y,vel.clone().normalize())
  }
 }
 function tick(dt){
  for(const s of shots)if(s.g.visible){
   s.age+=dt
   if(s.type==='in'&&s.age>0&&s.track)s.b.lerp(s.track(),.37)
   const k=sat(s.age/s.duration)
   s.g.position.lerpVectors(s.a,s.b,k)
   if(k===1){s.g.visible=false;s.done?.(s)}
  }
  hot*=Math.exp(-dt*15)
  burst.intensity=(still?18000:88000)*hot;flash.material.opacity=hot*(still?.36:1.33);flare.material.opacity=hot*(still?.17:.92)
  for(const {o,vel} of sparks)if(o.visible){
   o.position.addScaledVector(vel,dt);vel.y-=4800*dt
   if(o.position.y<8){o.position.y=9;vel.y=Math.abs(vel.y)*.4}
   o.quaternion.setFromUnitVectors(Y,vel.clone().normalize())
   o.scale.setScalar(sat(1+Math.log(Math.max(.00001,hot))/9))
   if(hot<.00015)o.visible=false
  }
 }
 return {tick,pop,send,incoming:()=>shots.some(k=>k.g.visible&&k.type==='in'&&k.duration-k.age<.27),clear(){shots.forEach(s=>s.g.visible=false);hot=0;tick(0)}}
}
export function arena(scene,cam,parts,stock,raw,env,control){
 const m=gear(raw),site=dock(env,m),world=site.world
 const foe={duel:adversary(world,m,true),shooter:adversary(world,m,false)}
 const hero=fencer(world,m,cam,parts,stock),fx=effects(world,m),sweep=ribbon(world)
 const hud=$('arena'),field=$('floor'),keys=new Set()
 const player=v(),enemy=v(),aim=v(),look=v(),impulse=v(),target=v(),step={p:0,w:0}
 let trailColour='#ff1c47'
 const remote=()=>foe[mode],swords=()=>mode==='duel'
 let veteran=false,active=false,screen='',mode='duel',last,clock=0,t,wave,life,health,stamina,posture,stun,inv,enemyMax,fallen,reel,echo,stop,stagger,breakTime,forceCd,dodgeCd,roll,lean
 let down=false,mouse=null,swings,blocks,score,guardTime,cut,fire,cast,toss,prevAim,pattern,beat,next,burst,side,warning,killAt,stride,dying,damage,enemyWalk,recoil,enemyHit
 let noteTill=0,attackSpan,blade,attackT,perfect,defended,guardSide,parryCooldown,bind,spent,follow,pendingShot
 const lit=()=>control.on()&&blade>.64
 const hold=()=>down||keys.has('ShiftLeft')||keys.has('ShiftRight')
 const guard=()=>hold()&&lit()&&!cut&&!cast&&!toss&&breakTime<=0&&!dying&&fire<=0
 const can=()=>active&&screen==='live'&&!dying&&!killAt
 const label=()=>swords()?'Veyra':'Ash Guard  /  0'+wave
 function notice(words,d=.71,good=true){
  $('callout').textContent=words;noteTill=t+d;$('callout').classList.toggle('bad',!good)
 }
 function release(){keys.clear();mouse=null;down=false}
 function show(s){
  screen=hud.dataset.screen=s;hud.scrollTop=0;release();hero.visible(s!=='select')
  $('bout').hidden=s!=='live'
  $('choice').hidden=s!=='select'
  $('over').hidden=s!=='pause'&&s!=='end'
  $('rest').hidden=s!=='live'
  $('quit').textContent=s==='live'?'‹  Modes':'‹  Bench'
  $('arenaAudio').textContent=$('hush').textContent
  $('resumeFight').hidden=s!=='pause'
 }
 function style(name){
  mode=name;hud.dataset.mode=mode
  foe.duel.root.visible=swords();foe.shooter.root.visible=!swords()
  sweep(null)
 }
 function reset(){
  t=lean=score=echo=stop=damage=inv=cast=fire=roll=forceCd=dodgeCd=stagger=reel=fallen=swings=blocks=breakTime=0
  posture=stamina=life=100;wave=1;cut=toss=null;side=1;killAt=dying=0
  guardTime=-10;parryCooldown=0;guardSide=1;noteTill=0;perfect=0;blade=0
  fx.clear();sweep(null);hero.reset();stopThrow();pressure(0)
  player.set(0,0,1930);aim.set(0,0,0);step.p=step.w=0
  spawn()
 }
 function spawn(){
  remote().repair()
  impulse.set(0,0,0);enemy.set(0,0,swords()?-675:-2480)
  health=enemyMax=swords()?(veteran?215:138):45+wave*11+(veteran?18:0)
  stagger=reel=fallen=stun=killAt=enemyWalk=recoil=enemyHit=stride=0
  burst=0;pattern=0;beat=-1;bind=pendingShot=null;spent=false;follow=0;next=t+1.48;side=1;attackT=0;posture=100
  warning='';look.copy(enemy);$('rival').textContent=label()
 }
 function select(){
  if(control.on())control.ignite()
  reset();show('select')
 }
 function open(state,stats,preview){
  active=true;last=performance.now();clock=0
  $('kit').textContent=state.name+'  /  '+(preview?'Preview fit':'Fitted')+'  /  '+stats.reach+' mm'
  document.body.classList.add('attuning');hud.hidden=false
  trailColour=foe.duel.contrast(state.hex);hero.equip(state,stats);style('duel');select()
 }
 function close(){
  active=false;release();hero.remove(scene);fx.clear();sweep(null);stopThrow();pressure(0)
  hud.hidden=true;document.body.classList.remove('attuning');cam.far=26000;cam.up.copy(Y)
 }
 function fight(id){
  if(!active)return
  veteran=$('expert').checked;style(id);reset();show('live');if(!control.on())control.ignite()
  notice(swords()?'Read the cut   ·   Parry, then strike':'Aim and fire with E   ·   Shift to deflect',1.6)
 }
 function pause(){
  if(screen==='pause'){show('live');last=performance.now();return}
  if(!can())return
  show('pause');$('result').textContent='Paused';$('tally').textContent='Your fight is suspended.'
 }
 function finish(won){
  show('end');stopThrow();pressure(0)
  $('result').textContent=won?swords()?'Duel won':'Deck secured':'Defeated'
  $('tally').textContent=`${blocks} blocks   ·   ${perfect} perfect   ·   ${score} hits   ·   ${Math.ceil(t)} s`
  if(control.on())control.ignite()
  if(won)clickSound('end')
 }
 function take(amount){
  if(!can()||inv>0||roll>0)return
  if(veteran)amount+=5
  life=Math.max(0,life-amount);inv=.31;damage=1;stop=.052;cut=null;combat('hurt')
  player.z=Math.min(player.z+142,4030)
  notice('Hit   −'+amount,.48,false)
  if(!life){dying=t+.99;release()}
 }
 function wound(amount,p,heavy=false){
  if(!can()||enemyHit>0)return
  remote().scar(p,swings);fx.pop(p);combat('hit');accent('clash')
  health=Math.max(0,health-amount);score++
  enemyHit=.19;reel=1;stop=heavy?.074:.045
  impulse.addScaledVector(enemy.clone().sub(player).normalize(),heavy?1510:518)
  if(swords()){
   beat=-1;follow++
   // The duellist steps out of reach after two successful counter-cuts.
   stun=follow>1?.16:Math.max(stun,.55)
   if(follow>1)impulse.addScaledVector(enemy.clone().sub(player).normalize(),3120)
   next=t+stun+(veteran?.29:.52)
   posture=100
  }
  notice(heavy?'Heavy hit':'Hit   '+amount,.54)
  if(!health){
   killAt=t+1.38;enemyHit=1.5;stop=.092;fx.clear();fx.pop(p)
   notice(swords()?'Finish':'Guard down',.89)
  }
 }
 function block(where,value,side,bolt=false){
  const clean=t-guardTime<(veteran?.185:.31)&&parryCooldown<=0
  guardSide=side;echo=1;blocks++
  if(clean){
   follow=0
   perfect++;parryCooldown=.35;stamina=Math.min(100,stamina+12)
   notice(bolt?'Returned':'Perfect parry   ·   Counter',.86)
  }else{
   stamina=Math.max(0,stamina-value);notice(stamina?'Guarded':'Guard broken',.46,!!stamina)
  }
  if(stamina===0){breakTime=1.2;combat('hurt')}
  fx.pop(where,true);accent(bolt?'deflect':'clash');stop=clean?.052:.028
  return clean
 }
 function swing(dx=0,dy=0){
  if(!can()||cut||cast||toss||fire>0||breakTime>0||roll>.5)return
  if(!control.on()){control.ignite();return}
  if(stamina<13){notice('Recover',.5,false);return}
  const k=swings++
  const id=chooseForm(dx,dy,k,t-guardTime<.69&&perfect&&stun>0?'riposte':null)
  const range=cam.position.distanceTo(remote().centre)
  cut=action(id,aim.x,aim.y,range,dx,dy)
  stamina-=13;hero.reset()
 }
 function shove(){
  if(!can()||forceCd>0||cast||toss||fire||cut)return
  forceCd=5;cast=.001;combat('shove')
 }
 function evade(){
  if(!can()||dodgeCd>0||cast||stamina<12)return
  lean=keys.has('KeyA')?-1:keys.has('KeyD')?1:player.x>0?-1:1
  roll=1;inv=.39;dodgeCd=1.13;stamina-=12;combat('sweep')
 }
 function throwSaber(){
  if(!can()||toss||cast||cut||fire>0||!lit())return
  toss={u:0,target:remote().centre.clone(),hit:false};accent('throw');pressure(.8)
 }
 function pistol(){
  if(!can()||swords()||fire>0||cut||cast||toss||hold())return
  fire=1
  pendingShot=()=>{
  combat('shot')
  const p=target.clone().applyMatrix4(cam.matrixWorld)
  const c=remote().centre.clone(),f=remote().face.clone()
  const ray=new T.Ray(cam.position.clone(),p.clone().sub(cam.position).normalize())
  const head=ray.distanceToPoint(f)<155,will=head||ray.distanceToPoint(c)<333
  const goal=will?(head?f:c):p
  fx.send(hero.muzzle,goal,.16,'out',()=>{
   if(will&&goal.distanceTo(head?remote().face:remote().centre)<413)wound(head?32:19,goal,head)
   else fx.pop(goal)
  })
  }
 }


 function fireBolt(){
  if(killAt||dying)return
  const a=remote().muzzle.clone(),b=cam.localToWorld(v(0,-85,-218))
  const duration=clamp(a.distanceTo(b)/7600,.29,.59)
  recoil=1;combat('shot')
  const shot=fx.send(a,b,duration,'in',()=>{
   if(!can())return
   if(roll||b.distanceTo(cam.localToWorld(v(0,-85,-218)))>438){
    notice('Evaded',.35);return
   }
   if(guard()){
    const p=hero.lower.clone().lerp(hero.upper,.245)
    const clean=block(p,22,1,true)
    const c=remote().centre.clone()
    const ray=new T.Ray(cam.position.clone(),target.clone().applyQuaternion(cam.quaternion).normalize())
    const direct=clean||ray.distanceToPoint(c)<495
    const goal=direct?c:cam.localToWorld(target.clone())
    fx.send(p,goal,.19,'back',()=>{
     if(direct)wound(clean?45:26,remote().centre,clean)
     else fx.pop(goal)
    })
   }else take(11+wave*2)
  })
  shot.track=()=>guard()?hero.lower.clone().lerp(hero.upper,.245):b
 }
 function person(dt,live){
  let d=player.distanceTo(enemy)
  const old=enemy.clone(),kill=!!killAt||dying,duel=swords()
  const yaw=Math.atan2(player.x-enemy.x,player.z-enemy.z)
  const f=v(Math.sin(yaw),0,Math.cos(yaw)),r=v(f.z,0,-f.x)
  let skeletal=null,k=0,twist=0,handle=v(-204,1151,340),dir=v(-.57,.79,.22).normalize(),cue='',connect=false
  if(killAt)fallen=ease((t-killAt+1.37)/.88)
  if(!duel&&live&&!kill){
   const l=wave===1?455:wave===2?815:975
   enemy.x+=clamp(l*Math.sin(t*(.75+wave*.21))-enemy.x,-dt*1200,dt*1200)*(stun>0?.09:1)
   if(d<2470&&stun<=0)enemy.z-=dt*812
   else if(d>4530)enemy.z+=dt*550
   if(stun<=0){
    if(next-t<.46)cue=burst?'Burst':'Incoming'
    if(fx.incoming())cue='Deflect'
    if(t>=next){
     fireBolt()
     burst++
     if(burst>=wave){burst=0;next=t+(veteran?1.22:1.59)-wave*.13}
     else next=t+.52
    }
   }
  }
  if(duel){
   if(live&&!kill&&stun<=0){
    if(beat<0){
     if(d>1760)enemy.addScaledVector(f,Math.min(d-1760,dt*1280))
     if(d<1260)enemy.addScaledVector(f,-dt*430)
     enemy.addScaledVector(r,dt*Math.cos(t*2)*354)
     if(t>=next&&d<2350){
      beat=0;spent=false;follow=0;attackSpan=health>enemyMax*.61?2:health>enemyMax*.30?3:4
      side=pattern++%2===0?1:-1
      attackT=t+(veteran?.55:.71);defended=false;combat('warn')
     }
    }
    if(beat>=0){
     const delay=attackT-t
     const low=(pattern+beat)%3===2
     const move=low?'rising':beat===3?'thrust':beat===2?'overhead':side===1?'reverse':'diagonal'
     const rate=beat===0?.99:.68
     const u=sat(.435-delay/rate)
     const weight=ease(u/.12)*(1-ease((u-.535)/(rate>.9?.14:.235)))
     skeletal=opponent(movement(move,u))
     skeletal.weight=weight
     k=sat((876-skeletal.Hips.y)/63)*weight
     handle.lerp(skeletal.centre,weight)
     dir.lerp(skeletal.axis,weight).normalize()
     twist=-.26*weight
     if(delay>0)cue=delay<.265?'Parry':low?'Low sweep':side===1?'Right cut':'Left cut'
     // Close distance during preparation, then let the clip supply the planted lunge.
     if(delay<.59&&delay>.31&&beat===0){
      const strideSpeed=Math.sin(Math.PI*(.59-delay)/.28)*3470
      enemy.addScaledVector(f,Math.min(Math.max(0,d-1210),dt*strideSpeed))
     }
     if(delay<=.16&&!defended){combat('sweep');defended=true}
     if(delay<=0&&!spent){connect=true;spent=true}
     if(delay<.25&&delay>-.05&&guard()&&!roll&&d<1890){
      bind={at:hero.lower.clone().lerp(hero.upper,.235),strength:ease((.25-delay)/.18),high:side===1,expires:t+.096}
     }
     if(delay<-.235){
      spent=false;side*=-1;beat++;defended=false
      if(beat>=attackSpan){
       beat=-1;next=t+1.32;stun=.81
      }else attackT+=veteran?.468:health>40?.585:.501
     }
    }
   }
   if(stun>0||reel>.03||kill){
    const relax=Math.max(sat(stun*6),reel,fallen)
    handle.lerp(v(-383,876,248),relax)
    dir.lerp(v(-.88,-.46,.35),relax).normalize()
    twist+=reel*.36
    if(stun>0&&!kill)cue='Counter'
   }
  }
  const decay=Math.exp(-9*dt)
  enemy.addScaledVector(impulse,(1-decay)/9);impulse.multiplyScalar(decay)
  enemy.x=clamp(enemy.x,-3180,3180);enemy.z=clamp(enemy.z,-4210,3120)
  const ds=enemy.distanceTo(old)
  enemyWalk+=(sat(ds/(dt*1290+.01))-enemyWalk)*(1-Math.exp(-dt*12))
  stride+=ds/175
  if(live&&!kill&&Math.floor(stride/pi)!==Math.floor((stride-ds/175)/pi)&&ds>1)combat('step')
  const a=remote()
  let contact=null
  if(live&&duel&&!kill){
   if(bind&&bind.expires>t){
    contact={...bind,strength:bind.strength*ease((bind.expires-t)/.060)}
   }else if(cut&&stun<=0&&cut.u>.09&&cut.u<.68){
    const k=ease((cut.u-.09)/.19)*(1-ease((cut.u-.48)/.2))
    contact={at:hero.lower.clone().lerp(hero.upper,.45),strength:k,high:true}
   }
  }
  a.pose({t:live?t:clock,x:enemy.x,z:enemy.z,yaw:live?yaw:-.23,step:stride,walk:enemyWalk,attack:k,side,twist,stun:Math.max(reel,stun>0?.23:0),fell:fallen,fire:recoil,aim:cam.position,dir,handle,contact,skeletal},cam)
  if(k>.18&&!contact&&!still)sweep(a.base.clone(),a.tip.clone(),trailColour,dt*1.7)
  else sweep(null)
  if(connect&&can()){
   if(roll>0||player.distanceTo(enemy)>1720){
    notice('Evaded',.5)
   }else if(guard()){
    const p=hero.lower.clone().lerp(hero.upper,.235)
    if(block(p,32,side)){
     beat=-1;stun=1.12;next=t+1.72;reel=.56;cue='Counter'
    }
   }else take(23)
  }
  if(hold()&&beat>=0)guardSide=side
  warning=kill?'':cue
 }
 function move(dt){
  const key=code=>+keys.has(code)
  aim.x=clamp(aim.x+dt*1.5*(key('ArrowRight')-key('ArrowLeft')),-1,1)
  aim.y=clamp(aim.y+dt*1.5*(key('ArrowUp')-key('ArrowDown')),-1,1)
  const f=enemy.clone().sub(player).normalize()
  const side=v(-f.z,0,f.x)
  const axis=key('KeyD')-key('KeyA'),speed=key('KeyW')-key('KeyS')
  let speedZ=speed*1670
  if(cut&&cut.u<.46&&player.distanceTo(enemy)<2490){
   const reach=clamp((cut.u-.055)/.4,0,1)
   speedZ+=Math.sin(reach*pi)*2650/cut.duration
  }
  const dist=player.distanceTo(enemy)
  const travel=Math.min(Math.max(0,dist-1030),speedZ*dt)
  player.addScaledVector(f,travel).addScaledVector(side,dt*(axis*1510+lean*Math.sin(pi*roll)*2910))
  player.x=clamp(player.x,-3450,3450);player.z=clamp(player.z,-3350,4080)
  step.p+=dt*10;step.w+=(+!!(speed||axis)-step.w)*(1-Math.exp(-11*dt))
 }
 function see(dt){
  const soft=still?0:1,shake=soft*(damage+.57*echo)
  const forward=enemy.clone().sub(player).normalize()
  const side=v(-forward.z,0,forward.x)
  const lunge=cut?clamp((876-cut.pose.Hips.y)/63,0,1):0
  const dive=ease((t-dying+.98)/.92)*+!!dying
  const bob=Math.sin(2*step.p)*13*step.w
  const dodge=Math.sin(pi*roll)
  cam.position.copy(player).addScaledVector(forward,98*lunge-92*damage).addScaledVector(side,soft*(Math.sin(step.p)*13*step.w+47*dodge*lean))
  cam.position.y=1598-144*dodge-869*dive-77*lunge+soft*(bob+5*Math.sin(t*2.13)+14*shake*Math.cos(t*66))
  const d=player.distanceTo(enemy)
  const aimAt=enemy.clone()
  if(!swords())aimAt.x*=veteran?.19:.41
  look.lerp(aimAt,1-Math.exp(-dt*9))
  const focus=look.clone();focus.y=1170+clamp(1400-d,0,340)*.45
  cam.fov=(cam.aspect<.9?77:66)+soft*(5*dodge-3*lunge)
  cam.lookAt(focus);cam.rotateZ(soft*(.074*dodge*lean+.034*shake*Math.sin(t*56)+.027*lunge*(cut?Math.cos(cut.angle):0))+.34*dive)
  cam.rotateX(soft*.025*damage);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  const h=d*Math.tan(cam.fov*pi/360)
  target.set(aim.x*h*cam.aspect,aim.y*h,-d)
 }
 function damageCheck(){
  const action=cut||toss
  if(action&&!action.hit&&lit()&&can()&&(!cut||cut.u>=.285&&cut.u<=.645)){
   const a=remote(),head=hero.hit(a.face,174,true),body=hero.hit(a.centre,286,true)
   const p=head||body
   if(p){
    action.hit=true
    const hard=head||cut?.two||toss
    if(swords()&&stun<=0){
     posture=Math.max(0,posture-(toss?15:hard?42:34))
     const meet=hero.lower.clone().lerp(hero.upper,.45)
     bind={at:meet,strength:1,high:true,expires:t+.11}
     fx.pop(meet,true);accent('clash');echo=.8;stop=.035
     notice('Blade caught',.44)
     if(posture===0){beat=-1;stun=1.13;follow=0;reel=.72;next=t+1.73;notice('Guard broken   ·   Strike')}
    }else wound(swords()?hard?36:28:hard?68:46,p,!!hard)
   }
  }
  hero.store()
 }


 function paint(){
  hud.dataset.beat=warning||'rest';hud.dataset.state=killAt?'down':dying?'hurt':guard()?'guard':toss?'cast':cut?'swing':'ready'
  $('playerLife').style.width=life+'%';$('guardBar').style.width=stamina+'%'
  $('enemyLife').style.width=100*health/enemyMax+'%';$('posture').style.width=posture+'%'
  $('posture').parentElement.hidden=!swords()
  $('round').textContent=swords()?health>enemyMax*.61?'Form I':health>enemyMax*.30?'Form II':'Final form':'Wave  '+wave+' / 3'
  $('rival').textContent=label()
  $('ret').style.left=(aim.x+1)*50+'%';$('ret').style.top=(1-aim.y)*50+'%'
  $('cue').textContent=breakTime>0?'Exhausted':warning
  $('cue').className=warning==='Counter'?'good':warning==='Parry'||warning==='Deflect'||breakTime>0?'hot':''
  $('cue').hidden=!(warning||breakTime>0)||veteran&&breakTime<=0
  $('callout').hidden=t>noteTill
  $('force').disabled=forceCd>0;$('step').disabled=dodgeCd>0
  $('force').querySelector('span').textContent=forceCd>0?forceCd.toFixed(1)+'s':'Push'
  $('step').querySelector('span').textContent=dodgeCd>0?dodgeCd.toFixed(1)+'s':'Dodge'
  $('guard').setAttribute('aria-pressed',guard())
  $('gun').hidden=swords();$('gun').disabled=fire>0
  $('toss').disabled=!!toss||!control.on()
  $('cut').querySelector('span').textContent=control.on()?'Strike':'Ignite'
  hud.style.setProperty('--hurt',damage)
 }
 function tick(dt,energy){
  t+=dt
  roll=Math.max(0,roll-dt*2.36)
  forceCd=Math.max(0,forceCd-dt);dodgeCd=Math.max(0,dodgeCd-dt)
  breakTime=Math.max(0,breakTime-dt);inv=Math.max(0,inv-dt)
  parryCooldown=Math.max(0,parryCooldown-dt);stun=Math.max(0,stun-dt)
  echo*=Math.exp(-dt*8);damage*=Math.exp(-dt*4.37);recoil*=Math.exp(-dt*12)
  reel*=Math.exp(-dt*5);enemyHit=Math.max(0,enemyHit-dt)
  fire=Math.max(0,fire-dt*2.3)
  if(!cut&&!roll)stamina=Math.min(100,stamina+(breakTime>0?30:guard()?4:21)*dt)
  if(cut){
   if(advance(cut,dt))swish(cut.two?78:56,cut.form==='diagonal'?-1:1)
   if(cut.u>=1)cut=null
  }
  if(toss){
   toss.u+=dt/4.16
   if(toss.u>.82&&!toss.back){toss.back=true;accent('return')}
   if(toss.u>=1){toss=null;pressure(0)}
  }
  if(cast){
   cast+=dt*1.75
   if(cast>=.38&&cast-dt*1.75<.38&&can()){
    beat=-1;stun=1.42;follow=0;next=t+2;reel=1
    impulse.addScaledVector(enemy.clone().sub(player).normalize(),swords()?3240:6540)
    fx.pop(remote().centre,true);combat('hit');notice('Staggered   ·   Close in')
   }
   if(cast>=1)cast=0
  }
  if(can())move(dt)
  see(dt)
  hero.pose({t,dt,aim,step,still,fire,target,impact:echo,damage,guard:guard(),parrySide:guardSide,cut,toss,push:cast,dash:roll},energy)
  person(dt,true)
  if(pendingShot){pendingShot();pendingShot=null}
  damageCheck();fx.tick(dt)
  if(dying&&t>=dying)finish(false)
  if(killAt&&t>=killAt){
   if(swords()||wave===3)finish(true)
   else{wave++;life=Math.min(100,life+13);player.set(0,0,1530);spawn();notice('Wave 0'+wave,1.1)}
  }
  paint()
 }
 function pose(now,energy){
  const dt=clamp((now-last)*.001,0,.08)
  last=now;blade=energy;cam.far=46000
  if(screen==='pause'||screen==='end')return
  clock+=dt;site.tick(clock)
  if(screen==='select'){
   const mobile=cam.aspect<.95
   cam.fov=mobile?59:47
   cam.position.set(-340,1280+21*Math.sin(clock),mobile?3230:2240)
   cam.lookAt(mobile?0:-cam.aspect*412,mobile?430:1045,0)
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
   enemy.set(0,0,0);person(dt,false)
   return
  }
  stop=Math.max(0,stop-dt)
  tick(dt*(stop>0?.12:1),energy)
 }
 function tracking(e){
  if(!can())return
  const x=e.clientX/innerWidth*2-1,y=1-e.clientY/innerHeight*2
  const d=Math.hypot(x-aim.x,y-aim.y),now=performance.now()
  if(mouse&&mouse.id===e.pointerId){
   const dx=x-mouse.x,dy=y-mouse.y
   if(Math.hypot(dx,dy)>.09){
    mouse.drag=true
    if(!cut){aim.set(x-.44*dx,y-.44*dy,0);swing(dx,dy);mouse.x=x;mouse.y=y}
   }
  }
  if(!toss&&!cast&&!cut&&!guard()&&prevAim&&now-prevAim<86&&d>.012)swish(Math.min(40,d*213),x>aim.x?1:-1)
  aim.set(x,y,0);prevAim=now
 }
 function brace(){if(can()&&!down){guardTime=t;down=true}}
 field.onpointerdown=e=>{
  e.preventDefault();field.setPointerCapture(e.pointerId)
  if(e.button===2){brace();return}
  tracking(e);mouse={id:e.pointerId,x:aim.x,y:aim.y}
 }
 field.onpointermove=tracking
 field.onpointerup=e=>{
  if(e.button===2){down=false;return}
  if(mouse&&!mouse.drag)swing()
  mouse=null
 }
 field.onpointercancel=release;hud.oncontextmenu=e=>e.preventDefault()
 $('guard').onpointerdown=e=>{$('guard').setPointerCapture(e.pointerId);brace()}
 $('guard').onlostpointercapture=()=>{down=false}
 $('force').onclick=shove;$('step').onclick=evade;$('gun').onclick=pistol
 $('cut').onclick=()=>swing();$('toss').onclick=throwSaber
 $('rest').onclick=pause;$('resumeFight').onclick=pause
 $('quit').onclick=()=>screen==='live'?select():control.leave()
 $('modesBack').onclick=select;$('rematch').onclick=()=>fight(mode)
 $('arenaAudio').onclick=()=>{$('audio').click();$('arenaAudio').textContent=$('hush').textContent}
 for(const id of ['duel','shooter']){
  const el=$(id)
  el.onclick=()=>fight(id)
  el.onpointerenter=el.onfocus=()=>{if(screen==='select')style(id)}
 }
 window.addEventListener('keydown',e=>{
  if(!active||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.code==='Escape'){
   e.preventDefault();e.stopImmediatePropagation()
   if(screen==='select')control.leave()
   else if(screen==='end')select()
   else pause()
   return
  }
  if(!can()||!/^((Arrow(Left|Right|Up|Down))|Shift(Left|Right)|Space|Key[IAWSDTFQE])$/.test(e.code))return
  e.stopImmediatePropagation();e.preventDefault()
  if(e.repeat)return
  const before=hold()
  keys.add(e.code)
  if(!before&&hold())guardTime=t
  if(e.code==='KeyT')throwSaber()
  if(e.code==='KeyQ')evade()
  if(e.code==='KeyI'&&!toss)control.ignite()
  if(e.code==='KeyF')shove()
  if(e.code==='KeyE')pistol()
  if(e.code==='Space')swing()
 },true)
 window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',()=>{if(active&&screen==='live')pause()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active&&screen==='live')pause()})
 return {world,open,pose,close}
}
