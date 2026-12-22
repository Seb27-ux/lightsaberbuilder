import * as T from 'three'
import {beam} from './palette.js'
import {group,glow,point,rng} from './objects.js'
export function apparition(scene,bank,cam){
 const root=group(scene),pivot=group(root),mist=group(root),rnd=rng(91)
 const gems={}
 for(const id of ['spirecut','twin','starcut']){
  const o=gems[id]=bank[id].clone()
  pivot.add(o);o.position.set(0,-12,0)
  o.traverse(mesh=>{if(mesh.isMesh){mesh.material=mesh.material.clone();mesh.castShadow=false}})
 }
 const tint=new T.Color(),red=new T.Color(1,.008,.009)
 const soft=glow(root,0,0,-4,0x559fff,90,.74),flare=glow(root,0,0,-1,0xe4bc9f,48,.22)
 const lamp=point(root,0x98cfff,2100,0,2,7,240,1.6)
 const particles=new Float32Array(246*3)
 const paths=Array.from({length:246},()=>[rnd()*Math.PI*2,rnd(),rnd(),rnd()])
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(particles,3))
 const specks=new T.Points(geo,new T.PointsMaterial({size:.78,color:0xffcf91,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 specks.frustumCulled=false;mist.add(specks)
 const shards=Array.from({length:25},(_,i)=>{
  const s=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({color:0x401012,roughness:.22,metalness:.74,emissive:0x730700}))
  s.scale.set(.17+rnd()*.34,.47+rnd()*.98,.39)
  mist.add(s);return s
 })
 root.visible=false
 function camera(st){
  const time=st.seconds,k=st.trial&&st.rock?(st.anger*.71+st.shock*1.8):0
  cam.fov=34
  cam.position.set(-17+1.35*k*Math.sin(time*43),142+k*1.12*Math.cos(time*35),136+k*Math.cos(time*29))
  cam.lookAt(0,77,-24)
  cam.rotateZ(k*.013*Math.sin(37*time))
  cam.rotateY(k*.014*Math.cos(31*time))
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function show(st){
  const elem=document.getElementById('astrolabe').getBoundingClientRect()
  const time=st.reduced?0:st.seconds
  const p=st.trial?st.anger:0,wave=st.shock
  const depth=132,perPixel=2*depth*Math.tan(cam.fov*Math.PI/360)/innerHeight
  const factor=elem.width*perPixel/53
  root.visible=true
  root.scale.setScalar(factor)
  root.position.set((elem.left+elem.width/2-innerWidth/2)*perPixel,(innerHeight/2-elem.top-elem.height/2)*perPixel,-depth)
  cam.localToWorld(root.position);root.quaternion.copy(cam.quaternion)
  pivot.rotation.set(-.11+.17*Math.sin(time*.48),time*.52+st.blood*4.8+p*1.71,.16+.08*Math.cos(time*1.12))
  pivot.position.y=Math.sin(time*1.89)*.69
  pivot.scale.setScalar(1+wave*.15)
  tint.copy(beam(st.tint))
  for(const [id,gem] of Object.entries(gems)){
   gem.visible=id===st.cut
   if(gem.visible)gem.traverse(o=>{
    if(!o.isMesh)return
    const u=o.material.uniforms
    u.tint.value.fromArray(tint.toArray());u.power.value=.23+.12*Math.sin(time*1.75)+.36*p+wave*.31
    u.bleed.value=st.blood;u.lamp.value=time*.54
   })
  }
  tint.lerp(red,Math.min(1,st.blood*1.1+p*.45))
  lamp.color.copy(tint);soft.material.color.copy(tint);flare.material.color.copy(tint)
  lamp.intensity=(1160+3800*p+5300*wave)*factor
  soft.material.opacity=.43+p*.34+wave*.29;flare.material.opacity=.17+p*.33+wave*.45
  specks.material.color.set(st.trial?0xff6531:0xffd99b)
  specks.material.opacity=st.trial?.96:.79
  for(let j=0;j<paths.length;j++){
   const [seed,v,u,q]=paths[j],angle=seed+time*(.23+.64*v)+3*st.blood
   const r=9+u*32+wave*23-p*7
   const x=Math.cos(angle)*r,y=((v*64+time*(1+q*3))%64-32)*(1-p*.31),z=Math.sin(angle)*r
   particles[j*3]=x;particles[j*3+1]=y;particles[j*3+2]=z
   if(j<shards.length){
    const shard=shards[j]
    shard.visible=st.trial
    shard.position.set(x,y,z);shard.rotation.set(angle,time*q*2.2,v*10-time)
    shard.material.emissiveIntensity=.65+.94*p+wave*2.2
   }
  }
  geo.attributes.position.needsUpdate=true
 }
 return {show,camera,clear:()=>{root.visible=false}}
}
