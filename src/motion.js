import * as T from 'three'
import {BVHLoader} from 'three/addons/loaders/BVHLoader.js'
// The browser samples the same local joint rotations that ship in the BVH pack.
const source=JSON.parse(document.getElementById('motion').textContent)
export const clips=source.clips,ids=Object.keys(clips)
const cache=new Map(),Y=new T.Vector3(0,1,0)
export const clamp=x=>Math.min(1,Math.max(0,x))
export const cubic=x=>clamp(x)**2*(3-2*clamp(x))
export const phase=u=>u<.11?'Load':u<.30?'Step':u<.395?'Accelerate':u<.48?'Contact':u<.67?'Follow through':u<.95?'Recover':'Guard'
export function movement(id,u){
 if(!cache.has(id)){
  const {skeleton,clip}=new BVHLoader().parse(source.moves[id])
  const bones=Object.fromEntries(skeleton.bones.map(b=>[b.name,b]))
  const tracks=clip.tracks.map(t=>{
   const [name,key]=t.name.split('.')
   return {value:bones[name][key],interp:t.createInterpolant()}
  })
  cache.set(id,{bones,tracks,duration:clip.duration})
 }
 const {bones,tracks,duration}=cache.get(id)
 for(const a of tracks)a.value.fromArray(a.interp.evaluate(clamp(u)*duration))
 bones.Hips.updateMatrixWorld(true)
 const sample={}
 for(const [name,bone] of Object.entries(bones)){
  if(name==='ENDSITE')continue
  sample[name]=new T.Vector3().setFromMatrixPosition(bone.matrixWorld).multiplyScalar(10)
  sample[name+'Q']=new T.Quaternion().setFromRotationMatrix(bone.matrixWorld)
 }
 sample.axis=Y.clone().applyQuaternion(sample.SaberQ)
 sample.centre=sample.RightHand.clone().lerp(sample.LeftHand,.5)
 sample.id=id;sample.u=u
 return sample
}
export function chooseForm(dx,dy,n,preferred){
 if(preferred&&preferred!=='auto')return preferred
 if(Math.hypot(dx,dy)<.035)return ['diagonal','reverse','overhead','rising','sweep','thrust','riposte'][n%7]
 if(Math.abs(dy)<Math.abs(dx)*.29)return 'sweep'
 if(dy>0)return dx<0?'rising':'riposte'
 if(-dy>Math.abs(dx)*2)return 'overhead'
 return dx>0?'reverse':'diagonal'
}
export function action(form,x,y,range,dx=0,dy=0){
 const c=clips[form]
 return {form,x,y,range,hit:false,two:form==='overhead'||form==='thrust',angle:Math.atan2(dy,dx),u:0,
  mirror:(form==='sweep'&&dx<0)||((form==='rising'||form==='riposte')&&dx>.03),
  duration:c.duration,pose:movement(form,0)}
}
export function advance(a,dt){
 const old=a.u
 a.u=clamp(a.u+dt/a.duration);a.pose=movement(a.form,a.u)
 return old<.248&&a.u>=.248
}
export function options(select,auto=true){
 select.innerHTML=(auto?'<option value="auto">Mixed forms</option>':'')+ids.map((id,i)=>`<option value="${id}">${i+1} · ${clips[id].title}</option>`).join('')
}
export function exportClip(id){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([source.moves[id]],{type:'application/octet-stream'}))
 a.href=url;a.download='Ashfall-'+id+'.bvh';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
// Model-space vectors. A half turn maps the recorded forward axis to the opposing rig.
const back=new T.Quaternion().setFromAxisAngle(Y,Math.PI)
export function opponent(p){
 const out={}
 for(const [k,x] of Object.entries(p)){
  if(x?.isVector3)out[k]=x.clone().applyQuaternion(back)
  else if(x?.isQuaternion)out[k]=back.clone().multiply(x).multiply(back.clone().invert())
 }
 return out
}
