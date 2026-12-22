import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const pi=Math.PI, tau=pi*2
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296}
export function group(parent,x=0,y=0,z=0){
 let a=new T.Group();if(parent)parent.add(a);a.position.set(x,y,z);return a
}
export function mesh(g,geo,m,x=0,y=0,z=0){
 const a=new T.Mesh(geo,m);g.add(a);a.position.set(x,y,z)
 a.castShadow=a.receiveShadow=!m.isMeshBasicMaterial&&!m.transparent;return a
}
export function box(g,m,x,y,z,w,h,d,b=0){
 return mesh(g,b?new RoundedBoxGeometry(w,h,d,1,b):new T.BoxGeometry(w,h,d),m,x,y,z)
}
export function cyl(g,m,x,y,z,r,h,r2=r,n=36){
 return mesh(g,new T.CylinderGeometry(r2,r,h,n),m,x,y,z)
}
export function hoop(g,m,x,y,z,r,t,n=52){
 let o=mesh(g,new T.TorusGeometry(r,t,8,n),m,x,y,z)
 o.rotation.x=-pi/2;return o
}
export function sphere(g,m,x,y,z,a,b=a,c=a,steps=20){
 let o=mesh(g,new T.SphereGeometry(1,steps,Math.max(6,steps/2)),m,x,y,z);o.scale.set(a,b,c);return o
}
export function line(g,m,a,b,r,t=r,n=16){
 a=v(...a);b=v(...b);const p=a.clone().lerp(b,.5)
 const o=cyl(g,m,p.x,p.y,p.z,r,b.distanceTo(a),t,n)
 o.quaternion.setFromUnitVectors(v(0,1,0),b.sub(a).normalize());return o
}
export function pipe(g,m,coords,r,n=30,steps=9){
 const curve=new T.CatmullRomCurve3(coords.map(a=>v(...a)));return mesh(g,new T.TubeGeometry(curve,n,r,steps,false),m)
}
export function flat(g,m,x,y,z,w,d){
 const o=mesh(g,new T.PlaneGeometry(w,d),m,x,y,z);o.rotation.x=-pi/2;return o
}
export function ring(g,m,x,y,z,r,t,n=96){
 let o=mesh(g,new T.RingGeometry(r-t/2,r+t/2,n),m,x,y,z);o.rotation.x=-pi/2;return o
}
export function label(g,txt,x,y,z,w,d,color='#ecd49e',turn=0){
 let c=document.createElement('canvas');c.width=1024;c.height=144
 let a=c.getContext('2d');a.font='bold 92px monospace';a.textAlign='center';a.textBaseline='middle';a.fillStyle=color;a.fillText(txt,512,76,1000)
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 let obj=flat(g,new T.MeshStandardMaterial({map:tex,transparent:true,opacity:.81,depthWrite:false,roughness:.77}),x,y,z,w,d)
 obj.rotation.z=turn;return obj
}
// Batch static pieces of a single material. All coordinates stay local to the assembly.
export function batch(g){
 const by=new Map()
 g.updateWorldMatrix(true,true)
 const inv=new T.Matrix4().copy(g.matrixWorld).invert()
 g.traverse(o=>{
  if(!o.isMesh||o.material.transparent||o.isInstancedMesh||o.userData.single)return
  let m=o.material
  const list=by.get(m)||[];by.set(m,list);list.push(o)
 })
 for(const [m,objs] of by){
  if(objs.length<2)continue
  const geometries=objs.map(o=>{
   let a=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   a.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
   return a
  })
  const geo=mergeGeometries(geometries)
  if(!geo)continue
  for(const o of objs)o.removeFromParent()
  for(const geo of geometries)geo.dispose()
  mesh(g,geo,m)
 }
 return g
}
export function ink(hex){return new T.MeshBasicMaterial({color:hex,toneMapped:false})}
function surface(kind){
 const size=1024,rnd=rng(kind==='wood'?72:81),w=size,h=size
 const p=new Float32Array(w*h)
 const a=document.createElement('canvas');a.width=w;a.height=h
 const c=a.getContext('2d'),img=c.createImageData(w,h)
 for(let octave=0;octave<8;octave++){
  let nx=4<<octave,ny=nx
  if(kind==='wood'){nx=Math.max(2,nx/4);ny*=4}
  let grid=Float32Array.from({length:nx*ny},()=>rnd()-.5)
  for(let j=0;j<h;j++){
   let t=j*ny/h,row=Math.floor(t),a=row*nx,b=((row+1)%ny)*nx
   t-=row;t=t*t*(3-2*t)
   for(let i=0;i<w;i++){
    const u=i*nx/w,l=Math.floor(u),r=(l+1)%nx
    let k=u-l;k=k*k*(3-2*k)
    p[i+j*w]+=((grid[a+l]*(1-k)+grid[a+r]*k)*(1-t)+(grid[b+l]*(1-k)+grid[b+r]*k)*t)*(1-.086*octave)
   }
  }
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  let k=j*w+i,f=p[k],v=168+f*39+(rnd()-.5)*54
  if(kind==='wood')v+=Math.sin(j*.92+f*5+Math.sin(i*.02))*18+11*Math.sin(j*2.19)
  if(kind==='stone')v-=70*Math.max(0,Math.abs(f)-.71)**1.3+(rnd()>.976?46:0)
  img.data[k*4]=img.data[k*4+1]=img.data[k*4+2]=v;img.data[k*4+3]=255
 }
 c.putImageData(img,0,0)
 const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
 return t
}
export function materials(raw){
 const clone=(name,scalar=1,metal=.83,rough=1)=>{
  let m=raw[name].clone();m.vertexColors=false;m.color.multiplyScalar(scalar)
  m.metalness=metal;m.roughness*=rough;m.side=T.FrontSide;return m
 }
 const basic=(color,roughness=.73,metalness=.2)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const stoneTex=surface('stone'),woodTex=surface('wood')
 function rough(color,t=stoneTex,amp=1){
  const m=basic(color,.89,.04);m.map=t;m.bumpMap=t;m.bumpScale=amp;return m
 }
 function tone(base,col){let m=base.clone();m.color.multiply(new T.Color(col));return m}
 const black=clone('Carbon in the throat',1.17,.57,1.33)
 const steel=clone('Blued steel',.9,.81,1.36)
 const silver=clone('Exposed fasteners',.95,.88,1.55)
 const brass=clone('Antique brass',.73,.85,1.29)
 const leather=clone('Kiln | Oil-tanned hide',1.5,0,1.14)
 const hide=tone(leather,0xdf966f)
 return {basic,rough,black,steel,brass,silver,leather,hide,tone,
  ochre:tone(brass,0xe8ac86),red:tone(brass,0xc45233),blue:tone(silver,0x5098b0),
  bench:clone('Exposed fasteners',.50,.56,1.98),
  slate:clone('Blued steel',1.26,.60,1.62),
  void:basic(0x06090e,.98,0),rubber:basic(0x181b1e,.78,.12),ivory:basic(0xe5d9b9,.65,.21),
  lamp:ink(0xffe6af),cyan:ink(0x8fefff),run:ink(0x43c0f4),ember:ink(0xff9345),lava:ink(0xff581c),
  stone:rough(0xac9c80),basalt:rough(0x524b46),brick:rough(0x81442f),sand:rough(0xd3bc92),
  wood:rough(0x96563b,woodTex,.65),oak:rough(0x643c2e,woodTex,.91),cloth:rough(0xa4482e,stoneTex,.15),
  moss:rough(0x516135),leaf:basic(0x4c7139,.78,.02),leaf2:basic(0x94ad48,.67,.03)}
}
function glowMap(shadow=false){
 let c=document.createElement('canvas');c.width=c.height=192;let ctx=c.getContext('2d')
 const grad=ctx.createRadialGradient(96,96,0,96,96,96)
 for(const [f,a] of shadow?[[0,1],[.46,.91],[.67,.65],[.84,.22],[1,0]]:[[0,1],[.08,.78],[.24,.29],[.55,.068],[1,0]])grad.addColorStop(f,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=grad;ctx.fillRect(0,0,192,192);return new T.CanvasTexture(c)
}
const haloMap=glowMap(),occlusion=glowMap(true)
export function glow(g,x,y,z,color,size,alpha=.4){
 let obj=new T.Sprite(new T.SpriteMaterial({map:haloMap,color,blending:T.AdditiveBlending,transparent:true,toneMapped:false,opacity:alpha,depthWrite:false}))
 obj.position.set(x,y,z);obj.scale.setScalar(size);g.add(obj);return obj
}
export function shade(g,x,z,w,d,intensity=.65,y=.25){
 const o=flat(g,new T.MeshBasicMaterial({color:0x010306,map:occlusion,depthWrite:false,transparent:true,opacity:intensity}),x,y,z,w,d)
 o.renderOrder=1;return o
}
export function bolt(g,m,x,y,z,r=1.8){
 cyl(g,m.black,x,y,z,r,.36,r,18);cyl(g,m.silver,x,y+.28,z,.78*r,.43,.7*r,18);cyl(g,m.void,x,y+.51,z,.41*r,.06,.39*r,6)
}
export function point(g,hex,intensity,x,y,z,dist,decay=1.65){
 let o=new T.PointLight(hex,intensity,dist,decay);o.position.set(x,y,z);g.add(o);return o
}
