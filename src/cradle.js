import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export function makeStand(all){
 const stand=new T.Group(),base=new T.Group()
 stand.add(base);base.rotation.y=-.62
 const steel=all['Blued steel'].clone(),dark=all['Carbon in the throat'].clone(),bright=all['Exposed fasteners'].clone(),gold=all['Antique brass'].clone()
 const light=new T.MeshBasicMaterial({color:0xc4eeff,toneMapped:false})
 for(let m of [steel,dark,bright,gold])m.vertexColors=false
 steel.color.multiplyScalar(.83)
 steel.emissive.setRGB(.009,.013,.015);dark.emissive.setRGB(.004,.006,.007);gold.emissive.setRGB(.05,.018,.002)
 base.scale.x=.91
 const put=(m,g,x,y,z)=>{const obj=new T.Mesh(g,m);obj.position.set(x,y,z);base.add(obj);return obj}
 const box=(m,x,y,z,w,h,d,r=.45)=>put(m,new RoundedBoxGeometry(w,h,d,2,r),x,y,z)
 const bolt=(m,x,y,z,rad,len)=>{let o=put(m,new T.CylinderGeometry(rad,rad,len,28),x,y,z);o.rotation.z=Math.PI/2;return o}
 box(dark,-46,0,0,3.8,32,70,1.65)
 box(steel,-43.7,0,0,5.1,31.5,69.6,2.1)
 box(dark,-40.9,0,0,3.1,25.5,54,1.02)
 box(steel,-36.4,0,0,8.9,17,31,1.44)
 box(gold,-32.2,0,0,1.87,16.8,29.78,.57)
 box(steel,-29.4,0,0,4.52,18.34,34,1.01)
 for(let s of [-1,1]){
  for(let y of [-10.8,10.8]){
   bolt(dark,-40.96,y,s*30.8,2.35,.61)
   bolt(bright,-40.58,y,s*30.8,1.57,.45)
   box(dark,-40.28,y,s*30.8,.22,2.33,.44,.1).rotation.x=.58
  }
  box(bright,-30.6,0,s*23.55,18.82,14.32,11,1.84).rotation.y=s*-.29
  box(steel,-22.15,0,s*25,5.6,12.8,8.92,1.08)
  for(let y of [-4.56,4.56]){
   box(bright,-19.93,y,s*25.1,3.92,2.1,6.88,.6)
   box(light,-17.48,y,s*25.1,2.51,1.84,5.34,.68)
  }
  box(gold,-32.4,0,s*28.79,9.62,6.81,1.91,.75).rotation.y=s*-.31
  box(dark,-32.42,0,s*29.46,7,4.81,1.45,.32).rotation.y=s*-.31
 }
 const glowmap=document.createElement('canvas');glowmap.width=glowmap.height=96
 const g=glowmap.getContext('2d'),gradient=g.createRadialGradient(48,48,0,48,48,48)
 gradient.addColorStop(0,'#c7fbff');gradient.addColorStop(.18,'#63dfff65');gradient.addColorStop(.38,'#03b5ff28');gradient.addColorStop(1,'#48caff00')
 g.fillStyle=gradient;g.fillRect(0,0,96,96)
 const map=new T.CanvasTexture(glowmap)
 for(let side of [-1,1])for(let y of [-4.56,4.56]){
  const dot=new T.Sprite(new T.SpriteMaterial({map,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}))
  dot.position.set(-16.9,y,side*25.1+2);dot.scale.setScalar(15);base.add(dot)
 }
 return stand
}

// Retractable face couplings exposed when the six sections are separated.
export function coupling(all,plug){
 const o=new T.Group()
 const [insulator,rim,body,contact]=['Carbon in the throat','Exposed fasteners','Blued steel','Antique brass'].map(name=>{const m=all[name].clone();m.vertexColors=false;return m})
 contact.emissive.setRGB(.14,.054,.009);rim.emissive.setRGB(.06,.065,.08);body.emissive.setRGB(.008,.009,.012)
 function add(geo,mat,x,h,z){let mesh=new T.Mesh(geo,mat);mesh.position.set(x,h,z);o.add(mesh);return mesh}
 function disc(m,r,h,depth,x=0,z=0){add(new T.CylinderGeometry(r,r+.06,depth,r>4?64:20),m,x,h+depth/2,z)}
 function torus(m,r,h,w){add(new T.TorusGeometry(r,w,8,80),m,0,h,0).rotation.x=-Math.PI/2}
 disc(insulator,14.12,-.21,1.17)
 torus(rim,13.69,.88,.38);torus(body,12.56,1,.53)
 disc(body,10.9,.96,.53);torus(contact,10.6,1.4,.32)
 disc(insulator,9.3,1.48,.38);torus(rim,8.95,1.89,.21)
 disc(plug?contact:body,5.8,1.85,plug?1.72:.35);torus(contact,5.68,plug?3.5:2.31,.23)
 disc(insulator,4.7,plug?3.5:2.1,.24)
 if(plug){disc(body,3.99,3.7,.97);torus(rim,3.74,4.72,.17);disc(insulator,2.97,4.7,.05)}
 for(let i=0;i<12;i++){
  const a=2*Math.PI*i/12,x=Math.cos(a),z=Math.sin(a)
  disc(contact,.72,1.84,.54,7.22*x,7.22*z)
  if(!plug)disc(insulator,.46,2.36,.09,7.22*x,7.22*z)
  if(i%2===0){disc(rim,.73,1.28,.43,11.88*x,11.88*z);disc(insulator,.38,1.65,.24,11.88*x,11.88*z)}
 }
 return o
}
