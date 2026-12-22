import * as T from 'three'
import {group,glow,point,pi,rng} from './objects.js'
const sat=t=>Math.min(1,Math.max(0,t)),ease=t=>sat(t)**2*(3-2*sat(t)),mix=(a,b,t)=>a+(b-a)*t
// Shared timing for the input windows, the metal contacts and the pose solver.
export const order=['kyber','cell','lens','chamber','grip','switch','neck','pommel','emitter']
export const marks=[2.36,4.19,6.01,8.74,11.33,13.72,15.87,17.81,20.32]
export const endTime=marks[8]+2.24
const direction=[1,-1,1,1,-1,1,1,-1,1]
const position=[-193,-120,-49,24,123,221]
export function levitate(scene,stock,rack){
 const field=group(scene),rnd=rng(724)
 const geometry=new T.BufferGeometry(),dust=new Float32Array(280*3)
 const seeds=Array.from({length:dust.length/3},()=>[rnd()*2*pi,19+201*rnd(),rnd()*260,rnd()*.82+.22])
 geometry.setAttribute('position',new T.BufferAttribute(dust,3))
 const motes=new T.Points(geometry,new T.PointsMaterial({color:0xffd790,blending:T.AdditiveBlending,transparent:true,size:1.86,sizeAttenuation:true,depthWrite:false}))
 field.add(motes);motes.frustumCulled=false
 const star=glow(field,0,0,0,0x72d9ff,76,.42)
 const lights=stock.map(()=>glow(field,0,0,0,0x8fe6ff,54,.27))
 const aurora=point(field,0x72d7ff,0,0,100,-10,230,1.45)
 field.visible=false
 function clear(){
  field.visible=false;rack.track.position.set(0,44,-34);rack.track.rotation.set(0,0,0)
  for(const s of stock){s.axis.rotation.set(0,0,pi/2);s.carrier.rotation.y=.91}
 }
 function pose(status,cam){
  const {step,breath,elapsed:p,still,dx=0,dy=0}=status
  field.visible=true
  const t=still?0:status.seconds,med=step==='breath',move=still?0:1
  const lift=ease(p/1.68)*(1-ease((p-marks[8]-.44)/1.8))
  const h=44+lift*(67+move*3.9*Math.sin(t*1.61)),z=-34+lift*move*2.7*Math.sin(t*1.17)
  rack.track.position.set(0,h,z);rack.track.visible=true
  aurora.position.y=h+29
  aurora.intensity=540+850*breath+lift*960
  // The cartridge sockets are open on top. A piece is horizontal before it
  // descends between contacts. Nothing travels radially through a closed ring.
  for(const s of stock){
   const i=order.indexOf(s.key),socket=s.seat,start=marks[i-1]||0
   const u=sat((p-start)/(marks[i]-start)),m=lights[s.i],sign=direction[i]
   const seed=1.317*i,tide=move*Math.sin(t*1.65+seed),bob=move*Math.cos(t*1.26+2*seed)
   const wobble=move*Math.sin(.97*t+seed)
   let x=socket.x,y=h,depth=z,tilt=0,yaw=0,roll=.91,lit=0
   s.guide.visible=s.lo.visible=s.hi.visible=s.contact.visible=s.soft.visible=false
   s.obj.visible=true
   if(u<1){
    if(s.inside){
     const a=ease(u/.63),seat=ease((u-.615)/.385),free=1-a
     const gem=s.key==='kyber',lens=s.key==='lens'
     const rise=gem?1:ease((p-(lens?.44:.15))/1.56)
     if(gem){
      // Project the physical crystal centre onto the same screen-space diamond
      // at any aspect ratio, including a tall phone display.
      const range=2*cam.position.distanceTo(new T.Vector3(0,112,-22))*Math.tan(cam.fov*pi/360)
      const factor=range*Math.min(.20,cam.aspect*.41)*.32*(med?1:.34)
      const bias=new T.Vector3(dx,-dy,0).applyQuaternion(cam.quaternion).multiplyScalar(factor)
      x=(bias.x+2*tide*lift)*free
      y=mix(112+bias.y+1.15*tide*lift,166+4*bob,a)
      depth=mix(-22+bias.z,z,a)
      tilt=(-1.43+.17*tide+.084*dx)*free
      yaw=wobble*.35*free
      // Reduce only the residual angle, so waiting longer never adds turns.
      if(med||status.crystalPhase==null)status.crystalPhase=(.57*t)%(2*pi)
      roll+=move*mix(status.crystalPhase+.46*Math.sin(p),4*pi,ease(u/.92))
     }else{
      const side=lens?-1:1
      x=mix(s.x,socket.x+side*(17+5*bob)+dx*6,rise)
      y=mix(s.y,(lens?127:148)+7*tide-dy*6,rise)
      depth=mix(s.z,23+12*wobble,rise)
      yaw=mix(s.yaw,side*.46*tide,rise)*free
      tilt=mix(lens?-pi/2:0,side*(lens?.93:.37)*bob,rise)*free
      roll+=move*(rise*free*(wobble*.71+side*p*.74)+sign*2*pi*ease(u/.86))
     }
     x=mix(x,socket.x,a)
     depth=mix(depth,z,a)
     y=mix(mix(y,h+35,a)+move*Math.sin(pi*a)*(gem?35:lens?2:18),h,seat)
     lit=rise*(1-seat)
    }else{
     // Lift the housings outside the near path of the lens and cell. Hold
     // them on the far side until their turn, each with its own rotation.
     const rise=ease((p-2.57-s.i*.145)/1.82)
     const back=ease((p-3.65-s.i*.115-(s.i===2?.54:0))/1.52)
     const sweep=sat(u/.455),line=ease(sweep),free=1-line
     const left=s.i<4
     const edge=left?stock[1].seat.x-stock[1].w/2:stock[4].seat.x+stock[4].w/2
     const approach=edge+(left?-1:1)*(s.w/2+(s.i===0||s.i===5?48:38))
     const flight=Math.sin(line*pi)
     const travel=ease((u-.465)/.392),thread=ease((u-.832)/.168)
     const stop=socket.x+(left?-1:1)*(s.i===0||s.i===5?5.6:4.3)
     const aiming=p>=start?1:0
     // In the ritual a fitted hilt is replayed in a temporary exploded layout.
     // Keep the bench layout intact until the player commits the last seat.
     x=mix(s.x,position[s.i]+3.6*tide,rise)
     y=mix(s.y,170+10*(s.i%2)+6*bob,rise)+43*Math.sin(back*pi)
     depth=mix(107+4*Math.sin(s.i),-67+7*wobble,back)
     const sway=aiming*ease((p-start)/.21)*free
     x=mix(x,approach,ease((sweep-.155)/.74))+dx*5*sway
     y=mix(y,h,ease((sweep-.26)/.54))-dy*6*sway
     depth=mix(depth,z,line)+87*ease(sweep/.37)*(1-ease((sweep-.71)/.29))
     // A hard constraint on the final axis keeps the bore concentric during
     // insertion, even when a pulse is missed and this stroke plays backwards.
     x=mix(mix(x,stop,travel),socket.x,thread)
     yaw=free*mix(s.yaw,move*(.36*wobble+sign*.41),rise)+sign*.4*flight*move
     tilt=free*rise*move*(.22*tide+sign*.16)+flight*sign*.46*move
     const spin=sign*move*rise*(.79*(p-2.7)+wobble*.70+.47*s.i)
     const n=Math.ceil((.79*(start-2.7)+.47*s.i+4.45)/(2*pi))
     const aligned=sign*move*(n*2*pi-1.18)
     roll+=mix(spin,aligned,line)+move*sign*(.35*Math.sin(pi*travel)+1.18*thread)
     lit=rise*(1-thread)
    }
   }
   s.obj.position.set(x,y,depth);s.obj.rotation.set(0,yaw,0)
   s.axis.rotation.z=pi/2+tilt;s.carrier.rotation.y=roll
   const impact=Math.max(0,1-Math.abs(p-marks[i])/.16)
   m.visible=!med&&(lit>.001||impact>0)
   m.position.set(x,y,depth+12);m.material.opacity=.11*lit+.17*lit*Math.sin(u*pi)+.42*impact
   if(i===0){
    star.position.set(x,y,depth+6);star.material.opacity=.21+breath*.15+lift*.14
    star.scale.setScalar(40+breath*16)
   }
  }
  motes.material.opacity=.44+breath*.33
  for(let j=0;j<seeds.length;j++){
   const [a,r,d,k]=seeds[j],angle=a+t*(.24+.48*k),radius=r*(.68+.36*breath+.22*lift)
   dust[3*j]=Math.cos(angle)*radius*(med?.5:1)
   dust[3*j+1]=(d+t*16*k)%264-41
   dust[3*j+2]=Math.sin(angle)*radius-22
  }
  geometry.attributes.position.needsUpdate=true
 }
 return {pose,clear}
}
