// Test the oriented footprints along both pairs of local axes. A thin
// driver can fit diagonally through a gap even if its bounding box cannot.
function foot(x,z,w,d,a=0){
 const u=Math.cos(a),v=-Math.sin(a)
 return {x,z,w,d,u,v,wx:w*Math.abs(u)+d*Math.abs(v),dz:w*Math.abs(v)+d*Math.abs(u)}
}
function obstacle(a,b){
 const x=b.x-a.x,z=b.z-a.z
 if(Math.abs(x)>a.wx+b.wx||Math.abs(z)>a.dz+b.dz)return false
 const c=Math.abs(a.u*b.u+a.v*b.v),s=Math.abs(a.u*b.v-b.u*a.v)
 return Math.abs(x*a.u+z*a.v)<a.w+c*b.w+s*b.d&&
  Math.abs(z*a.u-x*a.v)<a.d+c*b.d+s*b.w&&
  Math.abs(x*b.u+z*b.v)<b.w+c*a.w+s*a.d&&
  Math.abs(z*b.u-x*b.v)<b.d+c*a.d+s*a.w
}
function body(o,p){
 const w=o.w*.5+(o.slot?3.25:1.1),d=o.d*.5+.6
 return foot(p.x,p.z,w,d,p.yaw)
}
export function findSpace(o,x,z,yaw,others,destination,previous){
 const blocks=[foot(-226,138,57,27,.16),foot(228,154,65,41,-.33),foot(-230,-125,43,39),foot(244,-121,37,29),foot(0,-34,148,27),foot(-76,-34,18,37),foot(76,-34,18,37)]
 for(const ob of others)if(o!==ob)blocks.push(body(ob,destination(ob)))
 function solve(a,radius){
  const p=body(o,{x,z,yaw:a})
  const valid=(tx,tz)=>{
   p.x=tx;p.z=tz
   return Math.abs(tx)+p.wx<301&&tz+p.dz<162&&tz-p.dz> -159&&!blocks.some(b=>obstacle(p,b))
  }
  if(valid(x,z))return [x,z,a]
  for(let r=3;r<radius;r+=3)for(let i=0;i<48;i++){
   const angle=i*Math.PI/24,u=x+r*Math.cos(angle),v=z+r*Math.sin(angle)
   if(valid(u,v))return [u,v,a]
  }
 }
 const close=solve(yaw,67)
 if(close)return close
 // Where no landing is possible, a long item returns to the hand's
 // starting position instead of slipping through neighbouring sections.
 if(previous!=='fit')return previous
 return solve(yaw,340)||solve(0,340)||previous
}
