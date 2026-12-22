// Regenerate the seven source clips with Node and Three. Millimetres in the
// solver, centimetres in BVH. Local coordinates are Y up and -Z forward.
const T=require('three'),fs=require('fs')
const V=(...args)=>new T.Vector3(...args),Q=()=>new T.Quaternion(),Y=V(0,1,0)
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=t=>clamp(t)**2*(3-2*clamp(t))
const at=(t,a,b)=>smooth((t-a)/(b-a))
const rot=(x,y,z)=>Q().setFromEuler(new T.Euler(x,y,z,'YXZ'))
const forms={
 diagonal:['Diagonal cut','Zornhau',48,1,0,165, .67],
 reverse:['Backhand cut','Reverse diagonal',44,-1,0,149,.59],
 overhead:['Overhead cut','Stepping men',55,0,1,195,.38],
 rising:['Rising cut','Low to high',46,1,2,142,.58],
 sweep:['Cross cut','Horizontal',42,-1,3,128,.72],
 thrust:['Thrust','Step and recover',50,0,4,245,.27],
 riposte:['Riposte','Parry and return',39,1,5,108,.49]
}
// Position in relation to the hips and bore direction. Handles have a shared
// rest pose, a controlled arrival at extension, then a different return path.
const ready=[115,480,-355,-.13,.63,-.78,-.12]
const pass=[18,453,-537,-.04,.115,-1,0]
function track(s,k){
 const load=[
 [226*s,621,-254,.45*s,.866,.12,-s*.34],
 [31,840,-211,.03,.72,.63,.02],
 [192,237,-292,.84,-.4,-.38,.12],
 [244*s,411,-238,s*.92,.23,.12,-s*.57],
 [87,364,-301,-.24,.19,-1,-.42],
 [173,652,-347,-.88,.39,-.31,.32]][k]
 const contact=pass.slice()
 if(k===1)contact[1]+=49
 if(k===4){contact[1]-=20;contact[2]-=44}
 const finish=[
 [-220*s,262,-386,-.83*s,-.44,-.39,.49*s],
 [18,211,-447,.07,-.574,-.82,.17],
 [-159,700,-308,-.77,.57,-.28,.48],
 [-236*s,420,-302,-.935*s,.1,-.24,s*.55],
 [-14,416,-561,-.025,.19,-.98,-.18],
 [-195,366,-361,-.88,-.22,-.51,.49]][k]
 const through=contact.map((x,i)=>x*.55+finish[i]*.45)
 through[2]-=33
 const rest=ready.map((x,i)=>x*.55+finish[i]*.45)
 rest[2]=Math.min(-368,rest[2])
 return [[0,ready],[.08,ready.map((x,i)=>x*.83+load[i]*.17)],[.235,load],
   [.336,load.map((x,i)=>x*.61+contact[i]*.39+(i===2?-33:0))],[.435,contact],
   [.49,through],[.59,finish],[.71,rest],[.882,[87,413,-407,-.23,.41,-.82,-.16]],[1,ready]]
}
// Shape-preserving Hermite tangents avoid overshooting a wrist at reversal.
function curve(keys,t){
 const i=Math.min(keys.length-2,keys.findIndex(([a])=>a>=t)-1)
 if(i<0)return keys[0][1]
 const h=keys[i+1][0]-keys[i][0],u=(t-keys[i][0])/h
 return keys[i][1].map((x,j)=>{
  const slope=k=>(keys[k+1][1][j]-keys[k][1][j])/(keys[k+1][0]-keys[k][0])
  const tangent=k=>{
   if(k<=0||k+1>=keys.length)return 0
   const a=slope(k-1),b=slope(k);return a*b>0?2*a*b/(a+b):0
  }
  return x+(keys[i+1][1][j]-x)*smooth(u)+h*u*(1-u)*((1-u)*tangent(i)-u*tangent(i+1))
 })
}
const tree={},order=[]
function add(name,parent,x,y,z,end){
 tree[name]={name,parent,offset:V(x,y,z),kids:[],end}
 if(parent)tree[parent].kids.push(name)
}
add('Hips',null,0,0,0)
add('Spine','Hips',0,152,0)
add('Chest','Spine',0,203,0)
add('Neck','Chest',0,179,0)
add('Head','Neck',0,119,0,[0,115,0])
for(const s of [-1,1]){
 const a=s===1?'Right':'Left'
 add(a+'Shoulder','Chest',s*83,72,0)
 add(a+'Arm',a+'Shoulder',s*113,0,0)
 add(a+'ForeArm',a+'Arm',s*323,0,0)
 add(a+'Hand',a+'ForeArm',s*310,0,0,s===-1?[0,43,0]:null)
 if(s===1)add('Saber',a+'Hand',0,73,0,[0,900,0])
 add(a+'UpLeg','Hips',s*94,0,0)
 add(a+'Leg',a+'UpLeg',0,-451,0)
 add(a+'Foot',a+'Leg',0,-452,0)
 add(a+'ToeBase',a+'Foot',0,-64,-139,[0,0,-53])
}
function header(n,indent=''){
 const b=tree[n];order.push(n)
 let s=indent+(b.parent?'JOINT ':'ROOT ')+n+'\n'+indent+'{\n'
 const pad=indent+'  '
 s+=pad+'OFFSET '+b.offset.toArray().map(x=>x/10).join(' ')+'\n'
 s+=pad+'CHANNELS '+(b.parent?'3':'6 Xposition Yposition Zposition')+' Zrotation Xrotation Yrotation\n'
 for(let k of b.kids)s+=header(k,pad)
 if(b.end)s+=pad+'End Site\n'+pad+'{\n'+pad+'  OFFSET '+b.end.map(x=>x/10).join(' ')+'\n'+pad+'}\n'
 return s+indent+'}\n'
}
const top='HIERARCHY\n'+header('Hips')
function joint(name,q,root){
 const b=tree[name],parent=tree[b.parent]
 b.p=root||b.offset.clone().applyQuaternion(parent.q).add(parent.p)
 b.q=q
 b.local=parent?parent.q.clone().invert().multiply(q):q
 return b.p
}
function position(name){
 const b=tree[name],p=tree[b.parent]
 return b.offset.clone().applyQuaternion(p.q).add(p.p)
}
function link(name,next,from,to,pole){
 const goal=to.clone().sub(from).normalize()
 const origin=tree[next].offset.clone().normalize()
 // Carry the bend plane as the secondary axis. A shortest-arc rotation alone
 // introduces a full turn near a folded elbow on a backhand.
 const basis=(y,z)=>{
  const x=y.clone().cross(z).normalize()
  return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)))
 }
 const q=basis(goal,pole).multiply(basis(origin,V(0,0,1)).invert())
 joint(name,q)
}
function pair(names,goal,pole,quat){
 const [start,mid,end]=names,origin=position(start)
 const u=tree[mid].offset.length(),l=tree[end].offset.length()
 const d=goal.clone().sub(origin),r=d.length()
 if(r>u+l+.001||r<Math.abs(u-l))throw Error(start+' unreachable '+r)
 d.normalize()
 const along=(r*r+u*u-l*l)/(2*r),h=Math.sqrt(u*u-along*along)
 const out=pole.clone().addScaledVector(d,-d.dot(pole)).normalize()
 const bend=origin.clone().addScaledVector(d,along).addScaledVector(out,h)
 const normal=d.clone().cross(out).normalize()
 link(start,mid,origin,bend,normal);link(mid,end,bend,goal,normal)
 joint(end,quat)
}
function frame(t,def,path){
 const [,,,s,k,step,torque]=def
 // Load towards the weapon side. With -Z forward, a right turn is negative yaw.
 const turn=u=>(at(u,.00,.162)-1.62*at(u,.169,.48)+.62*at(u,.52,.93))*torque*-.83*(s||.23)
 const fall=at(t,.04,.375)-at(t,.57,.965),shift=at(t,.103,.444)-at(t,.601,.946)
 const hip=V(-15+39*shift,876-63*fall,-step*.62*shift)
 const pitch=-.045-.147*fall
 joint('Hips',rot(pitch*.34,turn(t)*.72,-.04*fall),hip)
 joint('Spine',rot(pitch*.79,turn(t-.029)*.95,-.057*fall))
 joint('Chest',rot(pitch,turn(t-.054)*1.25,-.085*fall*(s||.51)))
 joint('Neck',rot(-.052,turn(t-.066)*.56,.02*fall))
 joint('Head',rot(.02,turn(t-.046)*.18,-.015*fall))
 const q=curve(path,t)
 const axis=V(...q.slice(3,6)).normalize(),grip=V(...q.slice(0,3)).add(hip)
 const handQ=Q().setFromUnitVectors(Y,axis).multiply(Q().setFromAxisAngle(Y,q[6]))
 const shoulder={}
 for(const sign of [-1,1]){
  const n=sign>0?'Right':'Left'
  const clav=tree.Chest.q.clone().multiply(rot(0,sign*(.139+.27*shift),sign*.095))
  joint(n+'Shoulder',clav)
  shoulder[sign]=position(n+'Arm')
  const lead=sign>0,transfer=at(t,.095,.365)-at(t,.671,.941)
  const lift=lead?62*(Math.sin(Math.PI*at(t,.095,.365))**2+Math.sin(Math.PI*at(t,.671,.941))**2):0
  const foot=V(sign*149,88+lift,lead?-152-transfer*step:154)
  pair([n+'UpLeg',n+'Leg',n+'Foot'],foot,V(sign*.31,0,-1),rot(.07*lift/62,lead?-.08:.41,0))
  joint(n+'ToeBase',tree[n+'Foot'].q)
 }
 // Project the shared two-hand grip into both reach spheres before IK.
 for(let j=0;j<5;j++)for(let sign of [-1,1]){
  const d=grip.clone().addScaledVector(axis,sign*44).sub(shoulder[sign])
  if(d.length()>621)grip.addScaledVector(d,621/d.length()-1)
 }
 for(const sign of [-1,1]){
  const n=sign>0?'Right':'Left'
  pair([n+'Arm',n+'ForeArm',n+'Hand'],grip.clone().addScaledVector(axis,44*sign),V(.68*sign,-1,0),handQ)
 }
 joint('Saber',handQ)
 return hip.toArray().map(x=>x/10).concat(...order.map(name=>{
  const q=tree[name].local
  const e=new T.Euler().setFromQuaternion(q,'ZXY');return [e.z,e.x,e.y].map(a=>a*180/Math.PI)
 }))
}
const index={}
for(const [id,def] of Object.entries(forms)){
 const [title,sub,len,s,k]=def,path=track(s,k)
 let text=top+'MOTION\nFrames: '+(len*2+1)+'\nFrame Time: 0.0083333333\n',prev
 for(let j=0;j<=len*2;j++){
  const pose=frame(j/(len*2),def,path)
  if(prev)for(let i=3;i<pose.length;i++)pose[i]-=360*Math.round((pose[i]-prev[i])/360)
  text+=pose.map(x=>x.toFixed(5)).join(' ')+'\n';prev=pose
 }
 fs.writeFileSync('motion/'+id+'.bvh',text)
 index[id]={id,title,sub,duration:len/60,contact:.435,frames:len*2+1}
}
fs.writeFileSync('motion/index.json',JSON.stringify(index,null,1))
console.log('Built',Object.keys(index).length,'clips at 120 Hz on',order.length,'joints')
