import * as T from 'three'
import {group,box,bolt,cyl,hoop,line,sphere,mesh,pipe,ring,batch,glow,point,label,pi,tau} from './objects.js'
export function toolset(root,m){
 const list=[]
 function tool(key,name,x,z,y,yaw,w,d){
  const obj=group(root)
  list.push({key,name,obj,x,z,y,yaw,w,d})
  return obj
 }
 // A focusing driver with a stepped tungsten bit and ratcheted brass ferrule.
 let g=tool('driver','Focusing driver',-218,-15,8.2,1.13,134,17)
 const shaft=(a,b,r,mat,t=r)=>line(g,mat,[a,0,0],[b,0,0],r,t,32)
 shaft(-66,-56,1.18,m.silver,1.66);shaft(-57,-17,1.96,m.silver);shaft(-20,-11,3.55,m.steel,5.55)
 shaft(-11,2,5.62,m.brass,7.18);shaft(1,57,7.45,m.black)
 for(let k=0;k<5;k++)shaft(-10+k*2,-9+k*2,6.28+k*.25,m.ochre)
 for(let k=0;k<12;k++){
  let a=tau*k/12
  box(g,m.steel,29,7.24*Math.sin(a),7.24*Math.cos(a),41,2.55,1.51,.67).rotation.x=-a
 }
 for(let i of [2,51,58])shaft(i,i+2.35,8.12,m.brass)
 shaft(54,64,7.46,m.silver);shaft(62,65,7.74,m.steel,6.4)
 shaft(65,66,5.21,m.red)
 // Split handle pliers with toothed jaws, linkage and insulated grips.
 g=tool('pliers','Needle pliers',214,9,6.35,-1.12,129,47)
 for(let s of [-1,1]){
  pipe(g,m.silver,[[-64,s*.42,s*1.99],[-42,s*1.1,s*3.5],[-30,s*1.22,s*6.9],[-15,s*1.75,0],[-3,s*.3,-s*8.81],[27,0,-s*16],[57,0,-s*17]],3.34)
  pipe(g,m.black,[[-2,s*.32,-s*8.66],[5,0,-s*11.28],[25,0,-s*16],[46,0,-s*17.6],[58,0,-s*17.15]],5.21)
  pipe(g,m.red,[[5,0,-s*11],[27,0,-s*16.51],[49,0,-s*17.7],[57,0,-s*17.26]],5.36)
  sphere(g,m.black,58,0,-s*17.15,4.5,5.24,5.24)
  sphere(g,m.silver,-64,s*.42,s*1.99,2.92,3.33,3.33)
  for(let i=0;i<7;i++)box(g,m.steel,12+i*6,5.19,-s*(13.1+Math.min(i,4)*1.08),2.6,1.66,4.33,.78)
  for(let i=0;i<8;i++)box(g,m.steel,-58+i*2.21,2+s*.7,s*2.59,1.1,1.03,4.22,.39)
 }
 cyl(g,m.steel,-15,0,0,10.22,8.32)
 cyl(g,m.brass,-15,4.11,0,6.83,1.2)
 bolt(g,m,-15,5,0,4.86)
 // Movable angled inspection lamp. Its source and light travel together.
 g=tool('lamp','Inspection light',164,-110,0,-.51,43,43)
 cyl(g,m.black,0,2,0,20,4,21)
 cyl(g,m.steel,0,6,0,21,4,18)
 cyl(g,m.brass,0,9,0,16,3,14)
 cyl(g,m.black,0,14,0,11,10,10)
 for(let i of [-1,1]){
  box(g,m.steel,i*11,25,0,4,31,10,1.9)
  line(g,m.brass,[i*9,36,0],[i*14,36,0],5)
  line(g,m.silver,[i*13.7,36,0],[i*15,36,0],3.4)
 }
 const face=group(g,0,36,0);face.rotation.x=pi/2+.35
 cyl(face,m.steel,0,0,0,8,25,10)
 for(let y of [-9,-6,-3])cyl(face,m.silver,0,y,0,9.54,1.72)
 cyl(face,m.brass,0,13,0,10,5,13)
 cyl(face,m.black,0,16,0,12.5,2)
 cyl(face,m.cyan,0,17.31,0,10.21,.95)
 hoop(face,m.silver,0,17.4,0,11,.95)
 const bulb=glow(face,0,19,0,0x56e4ff,57,.68)
 const light=point(face,0x56dcff,640,0,28,0,164,1.45)
 list.at(-1).lit=set=>{light.intensity=set?640:0;bulb.visible=set;face.children.find(q=>q.material===m.cyan||q.material===m.void).material=set?m.cyan:m.void}
 // A brass dial gauge, the graduated needle shows fitted sections.
 g=tool('gauge','Alignment gauge',-150,-116,0,.19,64,62)
 cyl(g,m.black,0,4,0,29.6,8,30.2,64)
 cyl(g,m.ochre,0,10,0,30,5.51,29,64)
 cyl(g,m.ivory,0,12.92,0,26.1,1,26.12,64)
 hoop(g,m.brass,0,13,0,27.4,2.11);hoop(g,m.steel,0,13.4,0,25.38,.64)
 for(let i=0;i<49;i++){
  const a=-2.21+i*4.42/48,major=i%6===0,r=major?20.5:21.84
  box(g,i>48?m.red:m.black,Math.sin(a)*r,13.49,-Math.cos(a)*r,major?1.32:.57,.11,major?6:2.91).rotation.y=-a
 }
 ring(g,m.ochre,0,13.49,0,15,.4)
 label(g,'CAL • 09',0,13.51,10,28,6,'#291d12')
 const needle=group(g,0,14,0)
 box(needle,m.red,0,0,-7.62,1.26,.61,24.7,.29)
 cyl(g,m.brass,0,14.83,0,3.91,1.77)
 bolt(g,m,0,15.68,0,2.38)
 list.at(-1).read=n=>needle.rotation.y=2.21-4.42*n/6
 // Chasing hammer
 g=tool('hammer','Chasing hammer',-77,126,10.4,-.015,133,64)
 shaft(-55,54,5,m.wood,6.84);shaft(-30,-24,6.49,m.brass);shaft(48,54,7.43,m.brass)
 for(let i=0;i<18;i++)shaft(-17+3.51*i,-13.63+3.51*i,6.64+i*.038,m.leather)
 line(g,m.steel,[-49,0,-29],[-49,0,27],8.44,9.22,32)
 line(g,m.silver,[-49,0,20],[-49,0,29],8.3,10.33,32)
 line(g,m.brass,[-49,0,29],[-49,0,32],10.4,10.11,32)
 sphere(g,m.silver,-49,0,-25,8.97);bolt(g,m,-49,8.71,0,4.19)
 // Slim two-ended service wrench
 g=tool('spanner','Socket wrench',88,131,4.6,-.075,123,29)
 box(g,m.silver,0,0,0,102,6.21,10.24,2.46)
 for(let i of [-1,1]){
  const at=group(g,i*48,0,0);at.rotation.y=i===1?0:pi
  for(let j of [-1,1]){
   pipe(at,m.silver,[[-6,0,0],[-2,0,j*6],[4,0,j*10],[13,0,j*10.61]],3.7,14)
  }
  for(let side of [-1,1])sphere(at,m.silver,13,0,side*10.61,2.27,3.71,3.7)
  cyl(at,m.steel,-4,0,0,6.5,8.37,6.41,6)
 }
 box(g,m.steel,0,3,0,64,.75,6,1)
 label(g,'ASHFALL   /   12',0,3.5,0,44,4.3)
 for(const item of list)if(!item.read&&!item.lit)batch(item.obj)
 return list
}
