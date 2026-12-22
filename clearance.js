import * as T from 'three'
import {OBB} from 'three/addons/math/OBB.js'
import {levitate,marks,order,endTime} from './src/levitate.js'
const rack={track:new T.Group()},scene=new T.Scene()
const stock=['emitter','neck','switch','chamber','grip','pommel','lens','kyber','cell'].map((key,i)=>{
 const obj=new T.Group(),axis=new T.Group(),carrier=new T.Group()
 obj.add(axis);axis.add(carrier)
 return {i,key,obj,axis,carrier,inside:i>5,guide:{},lo:{},hi:{},contact:{},soft:{},seat:{},bounds:new OBB()}
})
const cam=new T.PerspectiveCamera(26,1.6,1,3300);cam.position.set(-130,200,560)
const field=levitate(scene,stock,rack),sizes=[22.4,20.5,24.6,19.6,20.6,21.9,10.5,7,11.41]
const problems=new Map()
let n=0
for(let list of [[42,30,36,45,96,21],[49,33,39,45,100,26],[35,25,32,45,91,18],[49,30,38,45,94,20],[35,33,32,45,100,26]]){
 let start=-list.reduce((a,b)=>a+b)/2
 for(const s of stock){
  let i=s.i
  s.w=list[i]||[13,24,61][i-6]
  s.seat.x=i<6?start+s.w/2:stock[[1,3,4][i-6]].seat.x
  start+=s.w
  s.x=i<6?s.seat.x+(i-2.5)*18:[-74,-11,64][i-6]
  s.y=i<6?20:9;s.z=i<6?65:50;s.yaw=[.095,-.099,.073,-.08,.048,-.12,.24,-.22,.07][i]
  s.bounds.halfSize.set(sizes[i],s.w/2-.03,sizes[i])
 }
 for(let t=0;t<=21;t+=.031)for(let k=0;k<19;k++){
  const status={step:'assemble',seconds:2.4728*k+t,elapsed:t,breath:0,still:k===7,dx:Math.sin(k),dy:Math.cos(k)}
  field.pose(status,cam)
  for(const s of stock){
   s.obj.updateMatrixWorld()
   s.bounds.center.copy(s.obj.position)
   s.bounds.rotation.setFromMatrix4(s.axis.matrixWorld)
   if(!s.inside&&t>=marks[order.indexOf(s.key)-1]+.455*(marks[order.indexOf(s.key)]-marks[order.indexOf(s.key)-1])){
    if(Math.abs(rack.track.position.y-s.obj.position.y)>.01||Math.abs(rack.track.position.z-s.obj.position.z)>.01||Math.abs(s.obj.rotation.y)>.001||Math.abs(s.axis.rotation.z-Math.PI/2)>.001)throw Error('misaligned '+s.key)
   }
   n++
  }
  for(const a of stock)for(const b of stock){
   if(a.i>=b.i||b.inside&&!a.inside&&t>6)continue
   if(a.bounds.intersectsOBB(b.bounds)){
     const key=a.key+'-'+b.key
     const v=problems.get(key)||[0,t,t]
     problems.set(key,[v[0]+1,Math.min(t,v[1]),Math.max(t,v[2])])
   }
  }
 }
}
console.log(n,'poses, possible contacts',problems.size)
if(problems.size){console.error(problems);process.exitCode=1}
