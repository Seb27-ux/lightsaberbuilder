import * as T from 'three'
import {v,mesh,group,box,pipe,hoop,line,cyl,sphere,batch,glow,point,pi,ink,shade} from './objects.js'
import {beam} from './palette.js'
import {bladeHalo} from './effects.js'
export const sat=x=>Math.min(1,Math.max(0,x))
export const ease=x=>sat(x)**2*(3-2*sat(x))
const Y=v(0,1,0),Z=v(0,0,1)
export function skin(g,m,profile,n=28,power=.8,fold=0){
 const p=[],idx=[],uv=[]
 const q=x=>Math.sign(x)*Math.abs(x)**power
 for(const [j,[y,w,d,z=0,x=0]] of profile.entries()){
  for(let i=0;i<=n;i++){
   const a=2*pi*i/n,wrinkle=1+fold*(Math.cos(a*8+j*.6)+Math.sin(a*5-j*.7))
   p.push(x+q(Math.sin(a))*w*wrinkle,y,z+q(Math.cos(a))*d*wrinkle)
   uv.push(i/n,j/(profile.length-1))
   if(i<n&&j>0){let b=j*(n+1)+i,k=b-n-1;idx.push(k,k+1,b,k+1,b+1,b)}
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals()
 return mesh(g,geo,m)
}
// Bend a fixed pair of links towards the pole. Preserve lengths outside reach.
export function solve(a,target,pole,u,l){
 const d=target.clone().sub(a),r=Math.max(Math.abs(u-l)+.2,Math.min(u+l-.15,d.length()))
 d.normalize()
 const x=(u*u-l*l+r*r)/(2*r),h=Math.sqrt(Math.max(0,u*u-x*x))
 const normal=pole.clone().addScaledVector(d,-d.dot(pole)).normalize()
 return [a.clone().addScaledVector(d,x).addScaledVector(normal,h),a.clone().addScaledVector(d,r)]
}
export function span(g,a,b,front=Z){
 const y=b.clone().sub(a).normalize(),x=y.clone().cross(front)
 if(x.lengthSq()<.00001)x.set(1,0,0)
 x.normalize()
 g.position.copy(a);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)))
}
export function gear(m){
 const tint=(base,c,metal,rough)=>{
  const k=base.clone();k.color.set(c);k.metalness=metal;k.roughness=rough;return k
 }
 return {...m,porcelain:tint(m.silver,0xd0cabc,.28,.54),bone:tint(m.silver,0xffdea1,.41,.42),
  lacquer:tint(m.steel,0x4b5360,.59,.53),gold:tint(m.brass,0xd59944,.74,.46),
  suit:tint(m.leather,0x292730,.04,.91),palm:tint(m.leather,0x473936,.11,.71),
  sash:tint(m.leather,0x9c1925,.09,.75),rust:tint(m.steel,0xca4119,.42,.58),
  glass:new T.MeshPhysicalMaterial({color:0x08101b,metalness:.57,roughness:.21,clearcoat:.9}),
  amber:ink(0xff6721),ice:ink(0x96edff)}
}
function head(root,m,duel){
 const g=group(root)
 const a=duel?m.lacquer:m.porcelain,k=duel?m.gold:m.rust,b=m.black
 if(duel){
  // Quilted cowl, tapered cheek guards and a fluted faceplate.
  skin(g,m.sash,[[-145,157,134,-54],[-105,159,125,-47],[-43,141,118,-29],[32,132,128,-15],[94,108,102,-5],[141,53,66,8],[161,1,1,25]],36,.88,.038)
  skin(g,m.suit,[[-119,66,63,23],[-70,111,88,19],[40,125,112,23],[102,86,67,11],[132,1,1,10]])
  skin(g,m.gold,[[-116,8,5,110],[-87,45,20,122],[-38,81,27,116],[-13,93,21,113],[5,74,20,106],[31,9,10,110]],18,.86)
  skin(g,m.glass,[[-28,72,27,111],[6,107,30,109],[35,106,28,99],[48,66,12,87]])
  for(const s of [-1,1]){
   pipe(g,m.lava,[[s*12,3,139],[s*38,9,138],[s*75,18,135]],3.3)
   pipe(g,k,[[s*15,-9,137],[s*64,1,136],[s*105,41,106],[s*116,86,84]],4)
   pipe(g,m.lacquer,[[s*52,-109,91],[s*89,-56,110],[s*100,-19,106],[s*110,50,93]],13)
   pipe(g,m.brass,[[s*79,-62,108],[s*99,0,115],[s*107,44,103]],4)
   for(let j=0;j<3;j++)line(g,b,[s*(14+j*13),-31,144-j*2],[s*(5+j*7),-88+j*13,138+j],3,1)
   const horn=group(g,97*s,47,26)
   skin(horn,k,[[0,33,36],[30,37,37,2,12*s],[70,24,28,4,36*s],[126,11,24,-9,61*s],[173,.3,1,-42,65*s]],10,.89)
  }
  skin(g,a,[[12,75,16,111],[33,112,44,82],[77,107,61,55],[121,63,50,36],[146,4,4,11]],20,.8)
  pipe(g,m.gold,[[-113,36,102],[-53,30,133],[0,12,149],[53,30,133],[113,36,102]],6)
  box(g,k,0,58,127,22,55,18,4).rotation.x=-.36
  box(g,m.ember,0,47,141,10,10,6).rotation.z=.78
 }else{
  skin(g,b,[[-123,50,52,6],[-92,104,85,8],[-42,120,120],[69,123,124],[120,92,105],[140,2,2]],28,.7)
  skin(g,m.glass,[[-64,74,58,74],[-24,115,84,64],[28,120,119,29],[62,106,112,23]],32,.62)
  skin(g,a,[[32,111,120,24],[39,129,148,7],[65,124,143,2],[101,112,128,-11],[128,83,88,-15],[144,41,45,-22],[147,0,0,-19]],32,.68)
  skin(g,a,[[-121,29,21,89],[-107,84,40,79],[-45,102,50,80],[-30,77,30,104]],18,.69)
  box(g,b,0,-68,135,94,54,18,7)
  for(let j=-3;j<=3;j++)box(g,m.steel,j*12,-68,146,7,42,5,2)
  pipe(g,m.amber,[[-105,12,126],[-70,5,147],[0,3,152],[70,5,147],[105,12,126]],5)
  for(const s of [-1,1]){
   skin(g,a,[[-102,8,30,49],[-82,25,74,39],[-33,31,93,30],[34,24,69,8]],16,.73).position.x=98*s
   line(g,b,[s*107,1,-11],[s*146,1,-11],57,52)
   line(g,a,[s*146,1,-11],[s*151,1,-11],44)
   line(g,k,[s*151,1,-11],[s*154,1,-11],31)
   box(g,k,s*62,89,131,18,77,9,2).rotation.x=-.46
   pipe(g,m.silver,[[s*42,-98,123],[s*84,-57,125],[s*111,-21,101]],5)
  }
  box(g,b,-135,100,-51,9,198,11)
  sphere(g,m.lava,-135,198,-51,5)
 }
 batch(g);return g
}
function torso(root,m,d){
 const g=group(root),a=d?m.lacquer:m.porcelain,b=d?m.gold:m.rust
 skin(g,m.suit,[[-50,116,89],[10,161,110],[112,134,100],[229,139,110],[393,213,126],[480,193,90],[544,83,82],[625,64,63]],34,.89,.022)
 for(let i=0;i<4;i++){
  const w=139+i*5
  skin(g,d?m.lacquer:m.black,[[108+i*40,w,112],[116+i*40,w+6,115],[160+i*40,w+10,111]],28,.73)
  box(g,d?m.gold:m.steel,0,120+i*40,115,48,5,4,1)
 }
 skin(g,a,[[244,116,98],[271,163,119],[332,186,143],[407,212,148],[460,207,118],[508,147,100],[526,101,80]],28,.72)
 for(const s of [-1,1]){
  pipe(g,m.black,[[s*9,280,125],[s*82,306,124],[s*166,356,100],[s*190,426,66]],10)
  pipe(g,b,[[s*9,291,131],[s*83,320,132],[s*170,368,103]],4)
  pipe(g,m.black,[[s*96,266,112],[s*173,334,91],[s*191,435,60],[s*160,489,30]],8)
  box(g,m.slate,s*106,399,128,72,24,14,4).rotation.y=s*.37
  for(let i=0;i<3;i++)box(g,i===0?m.ice:m.black,s*(89+i*17),399,138-i*6,10,10,9)
 }
 if(!d){
  box(g,m.black,0,357,-143,313,335,104,21)
  box(g,a,0,382,-163,326,276,104,17)
  for(let j=-1;j<=1;j++)box(g,b,j*15,397,151,14,150,13,3).rotation.x=-.21
  for(let i=0;i<4;i++)box(g,m.black,0,448+i*12,137-6*i,101,6,10,2)
 }else{
  for(let i=0;i<4;i++){
   const r=hoop(g,m.sash,0,477+i*21,0,149-i*10,27);r.rotation.z=.18-i*.08;r.scale.y=.91
  }
  for(let s of [-1,1])pipe(g,b,[[s*142,469,92],[s*32,395,154],[0,344,151]],8)
  box(g,m.gold,0,389,159,43,43,7,3).rotation.z=pi/4
  box(g,m.sash,0,389,164,29,29,7,3).rotation.z=pi/4
 }
 skin(g,m.palm,[[29,162,117],[43,174,130],[104,171,125],[113,158,119]],28,.75)
 box(g,b,0,72,132,90,65,17,6);box(g,m.black,0,72,142,64,42,6,3)
 for(let s of [-1,1])for(let i=0;i<2;i++){
  const p=group(g,s*(90+i*60),65,110-i*45);p.rotation.y=s*(.4+i*.53)
  box(p,m.black,0,0,0,54,91,53,6);box(p,m.leather,0,17,27,51,38,9,3)
  sphere(p,b,0,9,34,5)
 }
 batch(g);return g
}

function limb(root,m,d,leg){
 const g=group(root),h=group(root),end=group(root),a=d?m.lacquer:m.porcelain,b=d?m.gold:m.rust
 const u=leg?451:314,l=leg?452:303
 sphere(g,m.suit,0,u*.43,0,leg?93:62,u*.67,leg?93:62)
 sphere(h,m.suit,0,0,0,leg?76:59,leg?86:62,leg?81:60)
 sphere(h,m.suit,0,l*.52,0,leg?69:54,l*.59,leg?67:49)
 if(leg){
  skin(g,a,[[43,78,83],[72,112,113],[158,108,116],[348,81,86],[361,67,69]],24,.85)
  box(g,b,0,218,101,49,227,12,5).rotation.x=-.14
  skin(h,a,[[49,65,61],[79,83,83],[180,82,86,-3],[372,57,60],[383,40,45]],24,.68)
  box(h,m.black,0,0,73,128,128,42,22)
  box(h,a,0,0,96,114,116,22,13)
  box(h,b,0,-8,109,91,13,7,2)
  for(const k of [-1,1])line(h,m.steel,[k*58,7,0],[k*88,7,0],44)
  box(end,m.black,0,-45,57,135,77,283,31)
  box(end,m.suit,0,-4,24,131,135,187,40)
  box(end,a,0,-15,130,135,61,131,19)
  box(end,m.void,0,-75,50,146,27,296,10)
 }else{
  skin(g,a,[[-75,23,22],[-55,81,81],[-15,101,100],[93,104,97],[116,80,84]],26,.73)
  skin(g,b,[[82,105,99],[96,105,99]],26,.73)
  skin(g,d?m.suit:a,[[124,59,58],[143,75,73],[228,65,70],[244,51,58]],24)
  skin(h,a,[[34,50,54],[49,69,70],[118,73,68],[249,47,48],[263,39,39]],24,.73)
  box(h,m.slate,0,131,65,66,142,15,6).rotation.x=-.14
  for(let i=0;i<4;i++)box(h,i===2?b:m.black,0,92+22*i,79-3*i,48,11,7)
  for(let y of [240,257,274])cyl(h,y===240?b:m.black,0,y,0,52,13)
  box(end,m.suit,0,0,0,83,106,91,22)
  for(let i=0;i<4;i++)box(end,m.black,-9,31-i*22,26,75,19,58,8)
  box(end,a,33,0,0,19,63,61,9)
 }
 for(let part of [g,h,end])batch(part)
 return (start,target,pole,joint)=>{
  const [bend,to]=joint?[joint,target]:solve(start,target,pole,u,l)
  span(g,start,bend);span(h,bend,to);end.position.copy(to);return end
 }
}
function repeater(root,m){
 const g=group(root)
 box(g,m.black,0,0,0,81,114,434,9)
 box(g,m.lacquer,0,14,28,91,79,333,7)
 box(g,m.suit,0,0,-266,76,146,138,21)
 box(g,m.black,0,-78,-137,50,136,73,9).rotation.x=-.25
 box(g,m.steel,0,-91,77,58,131,106,8).rotation.x=.11
 line(g,m.black,[0,4,201],[0,4,497],37,21)
 line(g,m.lacquer,[0,4,403],[0,4,492],46,39)
 for(let j=0;j<11;j++)line(g,m.steel,[0,4,221+j*15],[0,4,229+j*15],40-j*.75)
 line(g,m.void,[0,4,492],[0,4,502],27);line(g,m.lava,[0,4,502],[0,4,504],14)
 box(g,m.black,0,75,-79,37,49,91)
 line(g,m.slate,[0,100,-173],[0,100,18],30,36)
 line(g,m.lava,[0,100,17],[0,100,21],24)
 for(let i=0;i<9;i++)box(g,m.black,0,66,16+21*i,74,26,10)
 for(const s of [-1,1]){
  box(g,m.black,s*48,24,39,15,43,214,4)
  for(let j=0;j<6;j++)box(g,j<2?m.lava:m.steel,s*56,22,-41+26*j,6,11,17)
 }
 batch(g);return g
}
function foil(root,m){
 const g=group(root)
 cyl(g,m.black,0,0,0,21,312)
 for(let i=0;i<15;i++)hoop(g,i%4?m.lacquer:m.gold,0,i*17-129,0,21,4)
 cyl(g,m.gold,0,139,0,31,20,40)
 for(let s of [-1,1])line(g,m.gold,[s*24,136,0],[s*68,227,0],13,2)
 cyl(g,m.silver,0,154,0,26,31)
 batch(g)
 const core=ink(0xfff3ee);core.color.multiplyScalar(5)
 cyl(g,core,0,660,0,9,1000)
 const aura=bladeHalo();g.add(aura);aura.position.y=660;aura.scale.set(230,1178,1)
 aura.material.uniforms.size.value=1000;aura.material.uniforms.tint.value.set(1,.018,.115)
 return {g,aura}
}
export function adversary(world,m,duel){
 const root=group(world),body=group(root),core=torso(body,m,duel),helm=head(body,m,duel)
 const arms=[0,1].map(()=>limb(body,m,duel,false)),legs=[0,1].map(()=>limb(body,m,duel,true))
 const saber=duel?foil(body,m):null,gun=duel?null:repeater(body,m)
 const cape=group(core,0,466,-112)
 if(duel){
  skin(cape,m.sash,[[-1100,305,37,-207],[-762,285,62,-142],[-454,258,75,-93],[-220,225,89,-51],[0,172,78]],40,.86,.21)
  for(let s of [-1,1]){
   const strip=group(core,93*s,13,111)
   skin(strip,m.sash,[[-419,5,7,55,s*58],[-380,56,23,54,s*41],[-186,49,19,37,s*16],[0,43,13]],20,.7,.21)
   pipe(strip,m.gold,[[0,0,17],[s*16,-190,58],[s*41,-381,83]],4)
  }
 }
 const dust=shade(root,0,0,1140,932,.89,5),feet=[-1,1].map(()=>shade(root,0,0,286,418,.93,6))
 const ember=glow(body,0,0,0,0xff5720,520,0)
 const lamp=point(body,duel?0xff0a38:0xff5614,0,0,0,0,1170,1.64)
 const muzzle=v(),tip=v(),base=v(),centre=v(),face=v()
 const notches=Array.from({length:5},()=>{
  const g=group(core),lineMat=ink(0xff7a1b)
  box(g,m.void,0,0,0,152,14,4,2)
  box(g,lineMat,0,0,3,141,5,2,1)
  g.visible=false;return {g,lineMat,heat:0}
 })
 let which=0
 const plants=[null,null]
 function scar(p,n){
  const entry=notches[which++%notches.length],q=core.worldToLocal(p.clone())
  entry.g.visible=true;entry.heat=1
  const x=Math.min(54,Math.max(-54,q.x))
  entry.g.position.set(x,325+(which*43)%108,149-.001*x*x)
  entry.g.rotation.set(0,.003*x,(n%2?-.43:.54))
 }
 function repair(){for(let q of notches)q.g.visible=false;which=0;plants.fill(null);aimed=false}
 let then=0,glide=v(),angle=v(),aimed=false
 function pose(s,cam){
  const {t,x,z,yaw,step,walk,attack=0,side=0,twist=0,stun=0,fell=0,fire=0,aim,dir,handle}=s
  root.position.set(x,0,z);root.rotation.y=yaw
  const dt=sat(t-then);then=t
  for(const q of notches)if(q.g.visible){
   q.heat*=Math.exp(-dt*1.43)
   q.lineMat.color.setRGB(2.8*q.heat+.04,.46*q.heat*q.heat,.009)
  }
  const breath=Math.sin(t*3),w=walk,k=attack
  const hip=874+8*breath-46*k-51*stun+17*w*Math.sin(2*step)-94*fell
  body.rotation.x=-1.54*fell
  body.rotation.z=.06*stun+.15*fell
  body.position.set(0,fell*168,0)
  core.position.set(25*Math.sin(step)*w,hip,82*k-61*stun)
  core.rotation.set(.11+.21*k-.39*stun,(duel?.26:.18)+twist+.08*Math.sin(step)*w,-.082*k*side+.022*breath)
  if(s.skeletal){
   const p=s.skeletal,weight=p.weight
   core.position.lerp(p.Hips,weight)
   core.quaternion.slerp(p.ChestQ,weight)
  }
  cape.rotation.x=.08*Math.sin(t*4)+.22*walk+.28*k;cape.rotation.z=.064*Math.sin(t*2.7)+.22*twist
  helm.position.copy(core.localToWorld(v(0,646,16)));body.worldToLocal(helm.position)
  helm.rotation.set(.066-.22*stun+.1*k,.24*twist,-.09*side*k)
  const local=p=>p.applyQuaternion(core.quaternion).add(core.position)
  const sk=s.skeletal
  function shoulderAt(i){
   const a=local(v(i?211:-211,434,1))
   if(sk)a.lerp(i?sk.LeftArm:sk.RightArm,sk.weight)
   return a
  }
  if(sk){
   helm.position.lerp(sk.Head,sk.weight);helm.quaternion.slerp(sk.HeadQ,sk.weight)
  }
  let grips=[]
  if(duel){
   // Compute the wrist position from the actual crossing point on the player's blade.
   if(s.contact){
    const c=body.worldToLocal(s.contact.at.clone())
    const h=v(128,s.contact.high?1050:1460,276)
    handle.lerp(h,s.contact.strength)
    dir.lerp(c.sub(handle).normalize(),s.contact.strength).normalize()
   }
   // Keep the grip inside the overlapping reach of both shoulders.
   for(let pass=0;pass<2;pass++)for(let i=0;i<2;i++){
    const shoulder=shoulderAt(i)
    const at=handle.clone().addScaledVector(dir,i?-44:44)
    const reach=at.sub(shoulder)
    if(reach.length()>606)handle.addScaledVector(reach,606/reach.length()-1)
   }
   if(s.contact&&s.contact.strength>.98)dir.copy(body.worldToLocal(s.contact.at.clone())).sub(handle).normalize()
   // Preserve follow-through when a strike changes abruptly into recoil.
   const alpha=aimed?Math.max(s.contact?.strength||0,1-Math.exp(-dt*(k>.1?38:22))):1
   aimed=true;glide.lerp(handle,alpha);angle.lerp(dir,alpha).normalize()
   handle.copy(glide);dir.copy(angle)
   saber.g.position.copy(handle)
   saber.g.quaternion.setFromUnitVectors(Y,dir)
   for(const h of [44,-44])grips.push(handle.clone().addScaledVector(dir,h))
   base.copy(saber.g.localToWorld(v(0,160,0)));tip.copy(saber.g.localToWorld(v(0,1160,0)))
   const view=saber.g.worldToLocal(cam.position.clone())
   saber.aura.rotation.y=Math.atan2(view.x,view.z)
   lamp.position.copy(handle).addScaledVector(dir,342);lamp.intensity=22500
   ember.visible=false
  }else{
   const p=gun.position.set(-88,hip+429,423-45*fire-66*stun)
   const target=body.worldToLocal(aim.clone())
   gun.quaternion.setFromUnitVectors(Z,target.sub(p).normalize())
   gun.rotateX(-.09*fire-.45*stun+.56*fell);gun.rotateZ(-.095-.45*stun)
   for(const pos of [v(0,-62,-128),v(5,-38,227)])grips.push(pos.applyQuaternion(gun.quaternion).add(p))
   muzzle.copy(gun.localToWorld(v(0,3,521)))
   lamp.position.copy(body.worldToLocal(muzzle.clone()));lamp.intensity=36000*fire
   ember.position.copy(lamp.position);ember.material.opacity=fire*1.62
  }
  for(const [i,r] of [-1,1].entries()){
   // Anchor the loaded boot to the deck while the free foot takes the next step.
   const high=Math.max(0,Math.sin(step)*r)*w
   const foot=v(203*r+43*k*r,89+high*103,(duel?-168:-96)*r-r*94*k)
   if(s.skeletal)foot.lerp(r<0?s.skeletal.RightFoot:s.skeletal.LeftFoot,s.skeletal.weight)
   const goal=root.localToWorld(foot.clone()),plant=plants[i]
   if(plant&&!fell&&plant.distanceTo(goal)<600){
    const shift=goal.clone().sub(plant);shift.y=0
    const hold=1-sat(high*3.1+.72*k+(s.skeletal?.weight||0))
    if(shift.length()> .1)foot.copy(root.worldToLocal(goal.addScaledVector(shift,-hold*Math.min(1,218/shift.length()))))
   }
   const thigh=core.position.clone().add(v(r*94,4,0))
   if(sk)thigh.lerp(i?sk.LeftUpLeg:sk.RightUpLeg,sk.weight)
   const max=Math.sqrt(Math.max(0,902**2-(thigh.y-foot.y)**2))
   const offset=foot.clone().sub(v(thigh.x,foot.y,thigh.z))
   if(offset.length()>max&&!fell){offset.setLength(max);foot.x=thigh.x+offset.x;foot.z=thigh.z+offset.z}
   plants[i]=root.localToWorld(foot.clone())
   const ankle=legs[i](thigh,foot,v(r*.34,0,1))
   ankle.rotation.set(-.32*high,-r*.15,r*.025)
   if(sk)ankle.quaternion.slerp(i?sk.LeftFootQ:sk.RightFootQ,sk.weight)
   feet[i].position.set(foot.x,4,foot.z);feet[i].material.opacity=(1-sat((foot.y-89)/112))*(1-fell)
   const shoulder=shoulderAt(i),pole=v(r*.7,-1,-.43)
   if(sk)pole.lerp((i?sk.LeftForeArm:sk.RightForeArm).clone().sub(shoulder).normalize(),sk.weight*.78)
   const hand=arms[i](shoulder,grips[i],pole)
   hand.quaternion.copy((duel?saber.g:gun).quaternion)
  }
  dust.scale.x=1000+360*fell;dust.scale.y=920+1100*fell
  centre.copy(core.localToWorld(v(0,308,45)));face.copy(helm.localToWorld(v(0,0,32)))
 }
 function contrast(hex){
  if(!duel)return
  const c=new T.Color(hex),v=saber.aura.material.uniforms.tint.value
  if(c.r>c.b*1.4&&c.r>c.g*1.95){
   v.set(.53,.045,1);lamp.color.set(0x931eff);return 0x931eff
  }else{v.set(1,.018,.115);lamp.color.set(0xff0a38);return 0xff1c47}
 }
 // Exact joint playback for the turntable, without combat corrections.
 function study(p,cam,hex){
  core.position.copy(p.Hips);core.quaternion.copy(p.ChestQ)
  helm.position.copy(p.Head);helm.quaternion.copy(p.HeadQ)
  cape.rotation.x=(876-p.Hips.y)*.002
  saber.g.position.copy(p.centre);saber.g.quaternion.copy(p.SaberQ)
  const eye=saber.g.worldToLocal(cam.position.clone())
  saber.aura.rotation.y=Math.atan2(eye.x,eye.z)
  saber.aura.material.uniforms.tint.value.fromArray(beam(hex).toArray())
  lamp.color.set(hex);lamp.position.copy(p.centre).addScaledVector(p.axis,342);lamp.intensity=22500
  base.copy(saber.g.localToWorld(v(0,160,0)));tip.copy(saber.g.localToWorld(v(0,1160,0)))
  ember.visible=false
  for(const [i,s] of ['Right','Left'].entries()){
   arms[i](p[s+'Arm'],p[s+'Hand'],null,p[s+'ForeArm']).quaternion.copy(p.SaberQ)
   const boot=p[s+'Foot']
   legs[i](p[s+'UpLeg'],boot,null,p[s+'Leg']).quaternion.copy(p[s+'FootQ'])
   feet[i].position.set(boot.x,4,boot.z);feet[i].material.opacity=1-sat((boot.y-88)/94)
  }
 }
 return {root,pose,study,scar,repair,contrast,muzzle,face,centre,base,tip}
}
