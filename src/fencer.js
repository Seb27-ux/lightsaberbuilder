import * as T from 'three'
import {v,group,box,pipe,sphere,cyl,point,hoop,pi,batch} from './objects.js'
import {skin,solve,span,ease,sat} from './rig.js'
import {glove,ribbon} from './hands.js'
import {movement} from './motion.js'
const Y=v(0,1,0)
function arm(rig,m,sign){
 const hand=group(rig),fingers=group(hand),{sleeve}=glove(fingers,m)
 fingers.remove(sleeve)
 fingers.scale.x=sign
 const upper=group(rig),lower=group(rig)
 skin(upper,m.suit,[[-87,27,30],[-28,91,99],[39,84,86],[196,72,75],[329,56,57]],24,.93,.044)
 sphere(upper,m.suit,0,313,0,66,79,66)
 skin(lower,m.palm,[[0,49,50],[21,64,64],[99,63,65],[170,59,62],[210,53,53],[266,40,43],[308,36,34]],32,.95,.033)
 for(let j=0;j<9;j++)hoop(lower,j%2===0?m.suit:m.leather,0,22+j*14,0,61-j*.56,6)
 skin(lower,m.lacquer,[[117,60,63],[124,65,65],[243,50,52],[251,44,44]],26,.78)
 for(let j of [126,135,217,244])hoop(lower,j===135?m.black:m.gold,0,j,0,64-(j-126)*.12,3)
 for(let j=0;j<8;j++){
  const strap=group(lower,0,174,0);strap.rotation.y=j*pi/4
  box(strap,m.black,0,0,59,33,67,8,3).rotation.x=-.11
  box(strap,m.steel,0,0,63,25,62,7,3).rotation.x=-.11
  sphere(strap,m.gold,0,-22,70,3)
 }
 for(let j of [263,278,293])cyl(lower,j===263?m.palm:m.suit,0,j,0,46,17,43)
 batch(lower);batch(upper)
 let open
 {
  open=group(hand)
  box(open,m.palm,0,0,0,94,92,42,18)
  box(open,m.lacquer,0,-5,21,72,58,18,8)
  for(let i=0;i<4;i++){
   const off=(i-1.5)*23,h=[62,83,94,83][i]
   const joint=group(open,off,41,0);joint.rotation.z=-off*.008
   pipe(joint,m.palm,[[0,0,0],[0,h*.43,-4],[0,h*.72,-13],[0,h,-29]],10,14,12)
   for(let j=0;j<3;j++){
    const y=j*h*.29
    box(joint,m.black,0,y,7-y*y*.004,19,16,12,5).rotation.x=-j*.21
    box(joint,j===0?m.gold:m.slate,0,y,13-y*y*.004,14,7,3,1).rotation.x=-j*.21
   }
   sphere(joint,m.palm,0,h,-29,10)
  }
  pipe(open,m.palm,[[32,-11,-4],[61,1,-11],[73,20,-25],[78,27,-46]],15,18,13)
  sphere(open,m.palm,78,27,-46,14);batch(open);open.scale.x=-sign
 }
 return (position,q,spread=false,shoulder,pole)=>{
  if(open){open.visible=spread;fingers.visible=!spread}
  const delta=(spread?v(0,-35,0):v(sign*26,-14,0)).applyQuaternion(q)
  const bend=v(sign*.68,-1,0).lerp(pole,.65)
  const [elbow,wrist]=solve(shoulder,position.clone().add(delta),bend,323,310)
  span(upper,shoulder,elbow,v(sign,0,0))
  span(lower,elbow,wrist,v(0,1,.1))
  hand.position.copy(wrist).sub(delta);hand.quaternion.copy(q)
  return hand
 }
}
export function fencer(world,m,cam,parts,stock){
 const neutral=movement('diagonal',0)
 const rig=group(world),weapon=group(world),main=arm(rig,m,1),off=arm(rig,m,-1)
 const streak=ribbon(world),handlight=point(rig,0xffdcaf,6740,51,71,-120,789,1.67)
 const spill=point(weapon,0xff3c19,0,0,523,0,1344,1.65)
 const gun=group(rig)
 box(gun,m.black,0,-11,0,46,65,139,7)
 box(gun,m.lacquer,0,0,-49,48,46,131,6)
 box(gun,m.leather,0,-55,24,41,98,46,8)
 for(let j=0;j<5;j++)box(gun,m.gold,0,24,-22*j,43,4,9,2)
 box(gun,m.ice,0,9,71,27,4,4);box(gun,m.rust,0,1,72,13,4,3)
 for(let j=0;j<5;j++){
  const b=cyl(gun,j%2?m.black:m.silver,0,0,-121-14*j,j%2?17:20,16)
  b.rotation.x=pi/2
 }
 batch(gun)
 const muzzle=v()
 const lower=v(),upper=v(),axes=v(),handDir=v()
 let hex,length,base,prev=null,grip,block=0,draw=0
 function equip(state,stats){
  grip=Math.max(0,stats.mm/2-124);hex=state.hex;base=stats.mm/2-4.5;length=stats.reach+4.5
  spill.color.set(hex)
  for(const s of stock){parts.add(s.obj);s.motion=null}
  weapon.add(parts);parts.position.set(0,grip,0);parts.rotation.set(0,0,0)
  axes.set(0,0,0);handDir.set(-.115,.6,-.78);prev=null;block=0;draw=1
 }
 function reset(){
  streak(null);prev=null
 }
 function remove(scene){
  for(const s of stock){scene.add(s.obj);s.axis.rotation.z=pi/2}
  scene.add(parts);parts.position.set(0,44,-34);parts.rotation.set(0,0,pi/2);reset()
 }
 function pose(state,energy){
  const {dt,t,aim,guard,impact,cut,damage,dash,push,toss,still,step}=state
  const walk=step.w,ph=step.p,b=still?0:Math.sin(t*2.1)
  const w=sat(cam.aspect/.97)*.66+.34
  for(const s of stock){
   s.obj.visible=true;s.soft.visible=s.contact.visible=s.guide.visible=false;s.hi.visible=s.lo.visible=false;s.carrier.rotation.y=.91
   s.obj.position.set(0,-s.seat.x,0);s.obj.rotation.set(0,0,0);s.axis.rotation.z=0
  }
  rig.position.copy(cam.position);rig.quaternion.copy(cam.quaternion)
  axes.lerp(aim,1-Math.exp(-15*dt))
  const lag=aim.clone().sub(axes)
  block+=(+guard-block)*(1-Math.exp(-19*dt))
  const cast=push>0?Math.sin(pi*push)**.68:0
  const sample=cut?.pose||neutral
  const drive=cut?ease(cut.u/.21)*(1-ease((cut.u-.66)/.34)):0
  const lateral=cut?.mirror?-1:1
  const axis=sample.axis.clone()
  axis.x*=lateral
  const centre=sample.centre.clone().sub(sample.Hips)
  centre.x*=lateral
  centre.add(v(0,-640,10))
  // Retarget the high and low guards for a first-person field of view.
  // Keep wrist travel in frame without flattening the blade's arc.
  const screenDepth=Math.max(320,-centre.z)
  centre.z=-screenDepth
  const half=screenDepth*Math.tan(cam.fov*pi/360)
  const limit=(n,r)=>Math.sign(n)*r*Math.tanh(Math.abs(n)/r)
  centre.y=limit(centre.y,half*.84)
  centre.x=limit(centre.x,half*cam.aspect*.88)
  const leftBase=sample.LeftArm.clone().sub(sample.Hips).add(v(0,-621,43))
  const rightBase=sample.RightArm.clone().sub(sample.Hips).add(v(0,-621,43))
  const leftPole=sample.LeftForeArm.clone().sub(sample.LeftArm).normalize()
  const rightPole=sample.RightForeArm.clone().sub(sample.RightArm).normalize()
  const support=!(push||toss||state.fire)
  // The hilt and both gloves share one orientation. Aim only modifies the
  // transported arc. A downward cut retains its own entry and follow-through.
  const rest=v(w*(148+62*axes.x-29*lag.x+12*Math.cos(ph)*walk),-160+b*4+40*axes.y+walk*6*Math.sin(ph*2),-393-axes.y*23)
  const idle=v(w*(-.09+.68*axes.x+.19*lag.x),.654+axes.y*.47+.11*lag.y,-.746).normalize()
  const f=cut?ease(cut.u/.13)*(1-ease((cut.u-.82)/.18)):0
  const pos=rest.lerp(centre,f)
  const dir=idle.clone()
  const side=guard?state.parrySide:1
  let roll=-.14+.29*axes.x
  if(cut){
   const range=Math.max(688,cut.range),h=range*Math.tan(cam.fov*pi/360)
   const at=v(cut.x*h*cam.aspect,cut.y*h,-range)
   const line=at.sub(pos).normalize()
   const offset=new T.Quaternion().setFromUnitVectors(v(-.04*lateral,.115,-1).normalize(),line)
   const correction=new T.Quaternion().slerp(offset,drive)
   axis.applyQuaternion(correction)
   dir.lerp(axis,f).normalize()
   const twist=new T.Quaternion().setFromUnitVectors(Y,sample.axis).invert().multiply(sample.SaberQ)
   const spin=2*Math.atan2(twist.y,twist.w)
   roll+=f*(Math.atan2(Math.sin(spin),Math.cos(spin))*lateral-roll)
  }
  pos.lerp(v(w*114,-11+28*axes.y,-385),block)
  dir.lerp(v(-.81,.32*side,-.39).normalize(),block).normalize()
  roll+=block*.44
  pos.x+=84*cast
  pos.y-=damage*76+dash*48+cast*61;pos.z+=damage*82+impact*57
  dir.x+=impact*.24;dir.y+=impact*.17
  handDir.lerp(dir.normalize(),cut?1:1-Math.exp(-dt*29)).normalize()
  const aerial=toss?ease(toss.u/.17)*(1-ease((toss.u-.78)/.22)):0
  pos.y-=214*aerial
  const q=new T.Quaternion().setFromUnitVectors(Y,handDir).multiply(new T.Quaternion().setFromAxisAngle(Y,roll))
  // Apply the reach constraints to the common centre before solving either arm.
  for(let pass=0;pass<4;pass++)for(const s of support?[1,-1]:[1]){
   const delta=v(s*26,-14,0).applyQuaternion(q)
   const reach=pos.clone().addScaledVector(handDir,s*44).add(delta).sub(s>0?rightBase:leftBase)
   if(reach.length()>630)pos.addScaledVector(reach,630/reach.length()-1)
  }
  const hand=main(pos.clone().addScaledVector(handDir,44),q,aerial>.08,rightBase,rightPole)
  const grip2=hand.position.clone().addScaledVector(handDir,-88)
  draw+=(+support-draw)*(1-Math.exp(-dt*29))
  if(draw>.997)draw=1
  const open=push>0||aerial>.12
  const where=v(-180*w,-475,-211).lerp(grip2,draw)
  if(open)where.lerp(v(-99,-41,-531),Math.max(cast,aerial*.85))
  const q2=open?new T.Quaternion().setFromEuler(new T.Euler(-.16,-.32,.18)):q.clone()

  const firing=state.fire
  gun.visible=!!firing
  if(firing){
   const pop=ease(firing/.22),k=ease((1-firing)/.17)
   where.set(-149*w,-78-340*(1-pop)+44*(1-k),-506+54*(1-k))
   const target=state.target.clone()
   q2.setFromUnitVectors(v(0,0,-1),target.sub(where).normalize())
   q2.multiply(new T.Quaternion().setFromAxisAngle(v(1,0,0),.34*(1-k)))
  }
  const left=off(where,q2,open&&!firing,leftBase,leftPole)
  gun.position.copy(left.position).add(v(0,58,-20).applyQuaternion(q2));gun.quaternion.copy(q2)
  muzzle.copy(gun.localToWorld(v(0,0,-187)))
  weapon.position.copy(hand.getWorldPosition(v()));weapon.quaternion.copy(hand.getWorldQuaternion(new T.Quaternion()))
  if(toss){
   const u=toss.u,f=Math.sin(u*pi)
   const target=toss.target.clone();target.y+=180*Math.sin(u*3*pi);target.x+=610*Math.sin(2*pi*u)
   target.z+=400-770*f
   weapon.position.lerp(target,aerial)
   weapon.quaternion.slerp(cam.quaternion,aerial).multiply(new T.Quaternion().setFromAxisAngle(v(.18,.25,.85).normalize(),-u*10*pi))
  }
  spill.intensity=energy*17500
  lower.copy(parts.localToWorld(v(0,base,0)));upper.copy(parts.localToWorld(v(0,base+length*energy,0)))
  if((cut||toss)&&energy>.6&&!still)streak(lower.clone(),upper.clone(),hex,dt*1.83)
  else streak(null)
 }
 // Test the whole swept surface, including in-between positions on slow frames.
 function hit(c,r,allowed){
  const line=new T.Line3(),closest=v()
  const n=prev?Math.min(42,Math.ceil(upper.distanceTo(prev.b)/29)+1):1
  let contact
  if(allowed)for(let i=1;i<=n;i++){
   if(prev){
    line.start.lerpVectors(prev.a,lower,i/n);line.end.lerpVectors(prev.b,upper,i/n)
   }else line.set(lower,upper)
   line.closestPointToPoint(c,true,closest)
   if(c.distanceTo(closest)<=r){contact=closest;break}
  }
  return contact
 }
 function store(){prev={a:lower.clone(),b:upper.clone()}}
 return {pose,muzzle,visible:on=>{weapon.visible=rig.visible=on},equip,remove,reset,lower,upper,hit,store}
}
