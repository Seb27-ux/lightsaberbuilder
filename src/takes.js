// Clip metadata is small. Decode each stereo PCM recording only when needed.
const index=JSON.parse(document.getElementById('takes')?.textContent||'{}')
const cache=new Map(), choices={}
let combo=1,idle=1,hit=0,lastColour=''
const byCue={ignition:'on',retract:'off',hum:'idle',intense:'rise',movement:'swing',heavy:'swing',clash:'hit',throw:'throw',return:'return',deflect:'deflect'}
export function optionsFor(cue){
 return Object.keys(index).filter(k=>byCue[cue]&&k.startsWith(byCue[cue])).map(id=>[id,index[id].title])
}
export function choose(cue,id){
 if(!id||index[id])choices[cue]=id
}
export const selected=cue=>choices[cue]||''
export function setFamily(hex,red){
 if(lastColour===hex)return false
 lastColour=hex
 const k=Number.parseInt(hex.slice(1),16),r=k>>16,g=(k>>8)&255,b=k&255
 ;[combo,idle]=red?[5,5]:g>r*1.25&&g>b*1.1?[3,2]:r>b*1.25&&g>b*1.25?[4,3]:b>r*1.22?[1,1]:[2,4]
 return true
}
function pick(id,step){
 if(choices[id])return choices[id]
 if(id==='clash')return 'hit'+(1+((step?hit++:hit)%3))
 if(id==='movement'||id==='heavy'){
  const fast=id==='heavy'
  const style=idle===5?(fast?7:6):idle===2?(fast?2:3):fast?4:1
  return 'swing'+style
 }
 return ({ignition:'on'+combo,retract:'off'+combo,hum:'idle'+idle,intense:'rise'+idle,throw:'throw',return:'return',deflect:'deflect'})[id]
}
export function recordingLabel(id){return index[pick(id,false)]?.title}
export function recording(ac,id,step=false){
 const k=pick(id,step)
 if(!k||!index[k])return null
 if(!cache.has(k)){
  const raw=document.getElementById('wave-'+k).textContent
  const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(raw):Uint8Array.from(atob(raw),s=>s.charCodeAt(0))
  const src=new Int16Array(bytes.buffer,44),n=src.length/2
  const b=ac.createBuffer(2,n,44100)
  for(let c=0;c<2;c++){
   const out=b.getChannelData(c)
   for(let i=0;i<n;i++)out[i]=src[2*i+c]/32768
  }
  cache.set(k,b)
 }
 return cache.get(k)
}
