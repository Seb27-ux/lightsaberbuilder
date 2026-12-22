import * as T from 'three'
import {batch,group,box,cyl,sphere,hoop,glow,point,line,pipe,v,pi} from './objects.js'
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b))
// Articulated wrist, four curled fingers, opposing thumb and a strapped sleeve.
export function glove(rig,m){
 const glove=group(rig),hide=m.tone(m.leather,0xa58170)
 sphere(glove,hide,23,-2,6,22,44,31)
 for(let j=0;j<4;j++){
  const h=28-j*18.2,s=1-j*.042
  const finger=group(glove,0,h,0)
  const path=[[28,0,11],[18,0,24],[1,-1,29],[-16,0,25],[-25,3,13],[-27,5,0],[-22,5,-10]]
  pipe(finger,hide,path,9.05*s,26,14)
  for(const [i,p] of path.entries()){
   if(i>0&&i<6)sphere(finger,hide,...p,9.8*s,9.3*s,9.5*s,14)
  }
  box(finger,m.rubber,1,0,37.2,15,12.5*s,3.5,1.6)
  box(finger,m.slate,1,0,39,12,7*s,2,1)
  pipe(finger,m.black,[[-19,-6,28],[-21,0,29],[-19,6,28]],.8)
 }
 pipe(glove,hide,[[32,0,-3],[23,29,-9],[11,39,-22],[-8,40,-27],[-26,37,-17],[-32,23,0],[-32,17,12]],11.6,32,16)
 sphere(glove,hide,-31,17,12,11.2,12,12)
 box(glove,m.black,-41,22,6,4,18,13,2).rotation.x=-.61
 pipe(glove,m.brass,[[35,-32,16],[39,0,25],[35,28,14]],1)
 batch(glove)
 const sleeve=group(rig),arm=group(sleeve)
 cyl(arm,hide,0,102,0,35,206,56)
 for(let j=0;j<8;j++)hoop(arm,j%4?hide:m.rubber,0,34+15*j,0,39+1.55*j,4)
 cyl(arm,m.black,0,51,0,42,37,45)
 for(const y of [31,69])hoop(arm,m.brass,0,y,0,y===31?42:45,1.45)
 for(let j=0;j<9;j++){
  const fork=group(arm);fork.rotation.y=j*2*pi/9
  box(fork,m.steel,0,49,43,25,31,5,2)
  sphere(fork,m.brass,0,42,46,2,2,2,10)
 }
 batch(arm)
 sleeve.position.set(30,-13,0)
 return {glove,sleeve}
}
export function ribbon(root){
 const tracks=[],geom=new T.BufferGeometry(),n=10
 const vertices=new Float32Array(n*6),op=new Float32Array(n*2),tri=[]
 for(let i=0;i<n;i++){
  op[2*i]=op[2*i+1]=(1-i/(n-1))**2
  if(i){const a=2*i;tri.push(a-2,a-1,a,a-1,a+1,a)}
 }
 geom.setIndex(tri);geom.setAttribute('position',new T.BufferAttribute(vertices,3));geom.setAttribute('fade',new T.BufferAttribute(op,1))
 const mesh=new T.Mesh(geom,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{tint:{value:new T.Color()}},
 vertexShader:'attribute float fade; varying float f;void main(){f=fade;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 tint;varying float f;void main(){gl_FragColor=vec4(tint+.09,f*.32);}' }))
 mesh.frustumCulled=false;root.add(mesh)
 return (a,b,hex,dt)=>{
  mesh.visible=!!a
  if(!a){tracks.length=0;return}
  mesh.material.uniforms.tint.value.set(hex)
  for(let p of tracks)p.age+=dt
  tracks.unshift({a,b,age:0});tracks.length=Math.min(n,tracks.length)
  for(let j=0;j<n;j++){
   const p=tracks[Math.min(tracks.length-1,j)]
   p.a.toArray(vertices,6*j);p.b.toArray(vertices,6*j+3)
   op[j*2]=op[j*2+1]=(1-clamp(p.age/.16))**1.6
  }
  for(let f of Object.values(geom.attributes))f.needsUpdate=true
 }
}
