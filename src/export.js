import {housing,sockets} from './chassis.js'
import {slots,beam,settings} from './palette.js'
// Build a compact glTF by copying only fitted mesh primitives and their referenced assets.
// The workshop materials are live shaders. Bake their selected colours into standard PBR maps.
const srgb=Float64Array.from({length:256},(_,v)=>v<=10?v/3294.6:((v/255+.055)/1.055)**2.4)
const encoded=Uint8Array.from({length:32769},(_,i)=>Math.round(255*(i/32768<=.0031308?i/32768*12.92:1.055*(i/32768)**(1/2.4)-.055)))
const pad=n=>(4-n%4)%4
const uint=n=>new Uint32Array([n])
const clone=v=>JSON.parse(JSON.stringify(v))
async function bake(bytes,opts,src){
 const bitmap=await createImageBitmap(new Blob([bytes],{type:'image/png'}))
 const {width:w,height:h}=bitmap
 const c=document.createElement('canvas');c.width=w;c.height=h
 let ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(bitmap,0,0);bitmap.close()
 const img=ctx.getImageData(0,0,w,h),a=img.data
 const dye=opts.rgb?.toArray(),weight=.32+.68*opts.wear
 for(let i=0;i<a.length;i+=4){
  const luma=.28*srgb[a[i]]+.59*srgb[a[i+1]]+.13*srgb[a[i+2]],k=Math.max(.0001,luma/opts.grey)
  const t=Math.min(1,Math.max(0,(k-2)*.25)),b=.42*t*t*(3-2*t)
  const exp=(k**.8)*(1-b)
  for(let j=0;j<3;j++){
   const initial=srgb[a[i+j]]*src[j]
   const finish=dye?dye[j]*exp+b*luma:initial
   const clean=dye?dye[j]:initial/Math.max(k,.01)
   a[i+j]=encoded[Math.max(0,Math.min(32768,Math.round((clean*(1-weight)+finish*weight)*32768)))]
  }
 }
 ctx.putImageData(img,0,0)
 const result=await new Promise(resolve=>c.toBlob(resolve,'image/png'))
 c.width=1;c.height=1
 return new Uint8Array(await result.arrayBuffer())
}
export async function exportModel(file,s,stats){
 const jsonSize=new DataView(file).getUint32(12,true),start=jsonSize+28
 const lib=JSON.parse(new TextDecoder().decode(new Uint8Array(file,20,jsonSize)))
 const out={asset:{version:'2.0',generator:'Ashfall Workshop'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:s.name,children:[],extras:{recipe:s,hiltMm:stats.mm,bladeMm:stats.reach}}],meshes:[],materials:[],textures:[],images:[],bufferViews:[],accessors:[],animations:[]}
 let size=0
 const chunks=[],texMap=new Map(),matMap=new Map(),color=beam(s.hex).toArray()
 const bytes=i=>{const v=lib.bufferViews[i];return new Uint8Array(file,start+v.byteOffset,v.byteLength)}
 function append(v,data){
  let index=out.bufferViews.push({...v,buffer:0,byteLength:data.byteLength,byteOffset:size})-1
  chunks.push(data,new Uint8Array(pad(data.byteLength)))
  size+=data.byteLength+pad(data.byteLength)
  return index
 }
 function access(id,scale=false){
  const a=lib.accessors[id],v=lib.bufferViews[a.bufferView]
  let data=bytes(a.bufferView),attr={...a}
  if(scale){
   let factor=(stats.reach+4.5)/874.5
   let values=new Float32Array(data.slice().buffer)
   for(let j=1;j<values.length;j+=3)values[j]*=factor
   attr.min=[1,Math.fround(a.min[1]*factor),1];attr.max=[1,Math.fround(a.max[1]*factor),1]
   data=values
  }
  return out.accessors.push({...attr,bufferView:append(v,data)})-1
 }
 async function texture(info,key='',opts=null,factors=null){
  if(!info)return
  let id=info.index+'-'+key
  if(!texMap.has(id)){
   let pic=lib.images[lib.textures[info.index].source],raw=bytes(pic.bufferView)
   if(opts)raw=await bake(raw,opts,factors)
   let source=out.images.push({...pic,bufferView:append({},raw)})-1
   texMap.set(id,out.textures.push({source})-1)
  }
  info.index=texMap.get(id)
 }
 async function material(id,slot){
  let m=clone(lib.materials[id]),p=m.pbrMetallicRoughness
  const opt=settings(s,slot,m.name),key=id+':'+(opt?.ix||0)
  if(matMap.has(key))return matMap.get(key)
  if(opt){
   const adjust=opt.rgb||opt.wear!==1
   p.roughnessFactor=Math.min(1,(p.roughnessFactor??1)*opt.rough)
   if(m.normalTexture)m.normalTexture.scale=opt.bump
   if(adjust){
    await texture(p.baseColorTexture,key,opt,p.baseColorFactor||[1,1,1,1])
    p.baseColorFactor=[1,1,1,1]
   }else await texture(p.baseColorTexture)
   if(opt.rgb)m.name=m.name+' · '+opt.label
  }else await texture(p.baseColorTexture)
  if(/Rubat|Ionic/.test(m.name)){
   const intensity=m.name==='Rubat core'?.31:m.name==='Rubat cleave'?.49:.94
   p.baseColorFactor=[...color.map(v=>.02+v*.78),1]
   m.emissiveFactor=color.map(v=>v*intensity)
  }
  if(m.name==='Blue blade'){
   m.name='Blade '+s.hex;p.baseColorFactor=[...color.map(v=>.19+.81*v),1]
   m.emissiveFactor=color
  }
  await texture(p.metallicRoughnessTexture);await texture(m.normalTexture);await texture(m.occlusionTexture)
  matMap.set(key,out.materials.push(m)-1)
  return matMap.get(key)
 }
 async function mesh(id,slot){
  const mesh=clone(lib.meshes[id])
  for(let p of mesh.primitives){
   for(let k of Object.keys(p.attributes))p.attributes[k]=access(p.attributes[k])
   p.indices=access(p.indices)
   p.material=await material(p.material,slot)
  }
  return out.meshes.push(mesh)-1
 }
 let y=0,centres={}
 for(let slot of slots.slice().reverse()){
  let node=lib.nodes.find(n=>n.extras?.id===s.shell[slot]),children=[]
  let root=out.nodes.push({...node,children,translation:[0,y/1000,0]})-1
  out.nodes[0].children.push(root)
  for(let index of node.children){
   const source=lib.nodes[index]
   children.push(out.nodes.push({...source,mesh:await mesh(source.mesh,slot)})-1)
  }
  centres[slot]=y+node.extras.lengthMm/2; y+=node.extras.lengthMm
 }
 for(let slot of sockets){
  const node=lib.nodes.find(n=>n.extras?.id===s.core[slot]),children=[]
  const h=centres[housing[slot]]-node.extras.lengthMm/2
  out.nodes[0].children.push(out.nodes.push({...node,children,translation:[0,h/1000,0]})-1)
  for(const idx of node.children){
   const source=lib.nodes[idx]
   children.push(out.nodes.push({...source,mesh:await mesh(source.mesh,slot)})-1)
  }
 }
 const blade=lib.nodes.find(n=>n.name.startsWith('Blade |'))
 const bladeId=out.nodes.push({name:'Blade',mesh:await mesh(blade.mesh,'blade'),translation:[0,(y-4.5)/1000,0],scale:[1,.00001,1]})-1
 out.nodes[0].children.push(bladeId)
 for(let animation of lib.animations){
  const a=clone(animation)
  for(let channel of a.channels)channel.target.node=bladeId
  for(let k of a.samplers){k.input=access(k.input);k.output=access(k.output,true)}
  out.animations.push(a)
 }
 out.buffers=[{byteLength:size}]
 const json=new TextEncoder().encode(JSON.stringify(out))
 const n=json.byteLength+pad(json.byteLength)
 return new Blob(['glTF',uint(2),uint(28+n+size),uint(n),'JSON',json,' '.repeat(n-json.byteLength),uint(size),'BIN\x00',...chunks],{type:'model/gltf-binary'})
}
