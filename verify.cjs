const {BVHLoader}=require('three/addons/loaders/BVHLoader.js'),T=require('three'),fs=require('fs'),assert=require('node:assert/strict')
const index=JSON.parse(fs.readFileSync('motion/index.json'))
let gripError=0,slip=0,ankle=0,rotation=0,maxJointStep=0,count=0,common=null
for(const [id,meta] of Object.entries(index)){
 const {skeleton,clip}=new BVHLoader().parse(fs.readFileSync('motion/'+id+'.bvh','utf8'))
 const b=Object.fromEntries(skeleton.bones.map(o=>[o.name,o]))
 const tr=clip.tracks.map(a=>{const [n,k]=a.name.split('.');return [b[n][k],a.createInterpolant()]})
 const world=n=>b[n].getWorldPosition(new T.Vector3()).multiplyScalar(10)
 // Limit joint snaps at the native sample rate, independently of angle wrapping.
 for(const track of clip.tracks.filter(a=>a.name.endsWith('.quaternion'))){
  for(let i=4;i<track.values.length;i+=4){
   const a=new T.Quaternion().fromArray(track.values,i-4).normalize(),q=new T.Quaternion().fromArray(track.values,i).normalize()
   maxJointStep=Math.max(maxJointStep,a.angleTo(q)*180/Math.PI)
  }
 }
 let prev=null
 assert(Math.abs(clip.duration-meta.duration)<.001)
 for(let i=0;i<=(meta.frames-1)*4;i++){
  count++
  const u=i/((meta.frames-1)*4)
  for(const [dst,it] of tr)dst.fromArray(it.evaluate(clip.duration*u))
  b.Hips.updateMatrixWorld(true)
  const R=world('RightHand'),L=world('LeftHand'),F=world('RightFoot'),A=world('LeftFoot')
  gripError=Math.max(gripError,Math.abs(R.distanceTo(L)-88),R.clone().sub(L).normalize().multiplyScalar(73).add(R).distanceTo(world('Saber')))
  slip=Math.max(slip,A.distanceTo(new T.Vector3(-149,88,154)))
  if(u>.38&&u<.65)slip=Math.max(slip,F.distanceTo(new T.Vector3(149,88,-152-({diagonal:165,reverse:149,overhead:195,rising:142,sweep:128,thrust:245,riposte:108})[id])))
  ankle=Math.max(ankle,88-F.y)
  const q=b.Saber.getWorldQuaternion(new T.Quaternion())
  if(prev)rotation=Math.max(rotation,q.angleTo(prev)*4*180/Math.PI)
  prev=q
  if(u===0||u===1){
   const pose=Object.keys(b).filter(n=>n!=='ENDSITE').map(n=>world(n));if(!common)common=pose
   for(let j=0;j<pose.length;j++)assert(pose[j].distanceTo(common[j])<.01,'guard mismatch '+id)
  }
 }
 console.log(id,meta.frames,'frames')
}
console.log({count,gripError,slip,ankle,rotation,maxJointStep})
assert(gripError<.6&&slip<.1&&ankle<.1&&rotation<18&&maxJointStep<16)
