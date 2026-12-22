import * as T from 'three'
import {group,cyl,hoop,pi,v} from './objects.js'
import {clickSound} from './sound.js'
const q=(axis,rad)=>new T.Quaternion().setFromAxisAngle(axis,rad)
const X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1)
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export const operations={
 driver:['emitter','switch'],spanner:['neck','pommel'],pliers:['chamber'],hammer:['grip']
}
// Each tool has a contact point in its own frame. Position from that point
// during the working stroke so the handle can articulate without sliding.
export function makeStroke(tool,s,rest,spin,m){
 const obj=tool.obj,from=obj.position.clone(),a=obj.quaternion.clone()
 const to=v(rest.x,rest.y,rest.z),b=q(Y,rest.yaw)
 const start=performance.now(),home=v(s.seat.x,s.seat.y,s.seat.z)
 let socket,tip,normal=Y.clone(),twist=()=>0,hit=0
 if(tool.key==='hammer'){
  // The soft brass face taps the grip's metal collar.
  home.x+=s.w/2-5;home.y+=18.6
  tip=v(-49,0,32)
  twist=t=>q(Y,.54).multiply(q(X,pi/2)).multiply(q(Z,.26*Math.abs(Math.sin(t*pi*2))))
 }else if(tool.key==='spanner'){
  socket=group(obj,-50,-2,0)
  cyl(socket,m.steel,0,1,0,7.33,10,7.33,6)
  cyl(socket,m.black,0,-5.5,0,8.34,4)
  hoop(socket,m.brass,0,-6,0,8.12,.63)
  cyl(socket,m.void,0,6.15,0,4.38,.5,4.38,6)
  tip=v(-50,-9.5,0)
  home.y+=s.key==='neck'?16.3:18.4
  twist=t=>q(Y,(s.key==='neck'?pi:0)-.84+.76*ease(t))
 }else{
  const key=s.key==='switch'
  if(key&&s.mesh.userData.id==='bridge'&&Math.sin(spin+.91)>.51){
   const A=spin+.91
   normal.set(0,Math.sin(A),Math.cos(A))
   home.addScaledVector(normal,20.97)
   home.add(v(11.12,4.14*Math.cos(A),-4.14*Math.sin(A)))
  }else{
   normal.set(0,.974,.226).normalize()
   if(s.key==='emitter')home.x+=s.w*.25
   home.addScaledVector(normal,s.key==='chamber'?15.1:s.key==='emitter'?20.6:18.4)
  }
  tip=v(-66,0,0)
  const align=new T.Quaternion().setFromUnitVectors(X,normal)
  twist=t=>align.clone().multiply(q(X,tool.key==='driver'?2*pi*ease(t):pi*.48-.19*Math.sin(pi*t)))
 }
 const finish=()=>{
  obj.position.copy(to);obj.quaternion.copy(b)
  if(socket){obj.remove(socket);socket.traverse(o=>o.geometry?.dispose())}
 }
 return {finish,animate(now){
  const t=Math.max(0,(now-start)/1420)
  if(t>=1){finish();return false}
  const work=T.MathUtils.clamp((t-.38)/.32,0,1)
  const enter=ease(t/.38),exit=ease((t-.7)/.30)
  const rot=twist(work)
  const goal=home.clone().sub(tip.clone().applyQuaternion(rot))
  const taps=tool.key==='hammer'?2:1
  if(taps===2)goal.y+=Math.abs(Math.sin(work*pi*2))*17
  const n=Math.floor(work*taps+.003)
  if(n>hit){hit=n;clickSound(tool.key==='hammer'?'drop':'fit')}
  const k=t<.38?enter:1-exit
  obj.quaternion.copy(t<.38?a:b).slerp(rot,k)
  obj.position.copy(t<.38?from:to).lerp(goal,k)
  obj.position.y+=Math.sin(k*pi)*67
  return true
 }}
}
