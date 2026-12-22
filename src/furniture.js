import * as T from 'three'
import {group,batch,mesh,box,line,flat,hoop,sphere,pipe,cyl,ring,point,glow,shade,bolt,label,v,rng,pi,tau} from './objects.js'
// All dimensions are millimetres. The common top plane in each room is y = 0.
export function furniture(parent,m,id){
 const ship=id==='ship',ruin=id==='ruins',forge=id==='forge',random=rng(42)
 const g=group(parent),top=group(g),foot=group(g)
 const metal=ship?m.slate:ruin?m.basalt:m.steel,body=ruin?m.stone:forge?m.oak:m.black
 box(foot,body,0,-56,0,682,76,450,11)
 for(let i of [-1,1]){
  for(let j of [-1,1]){
   const post=group(foot,i*277,-413,j*157)
   if(ruin){
    cyl(post,m.stone,0,0,0,55,678,48,12)
    for(let h of [-317,-279,242,288]){
     cyl(post,m.sand,0,h,0,65,33,61,12);cyl(post,m.basalt,0,h+16,0,64,6,64,12)
    }
   }else{
    box(post,metal,0,0,0,61,677,69,8)
    box(post,m.black,0,-15,j*32,35,533,8,3)
    for(let k of [-290,267])box(post,m.steel,0,k,0,72,56,79,3)
    if(ship)box(post,m.run,0,233,j*35,7,53,1.4)
    line(post,m.steel,[0,169,0],[-i*129,331,0],13,13)
   }
   box(foot,metal,i*277,-746,j*157,105,26,106,9)
  }
  box(foot,metal,i*279,-556,0,36,45,314,7)
  if(!ruin)for(let side of [-1,1]){
   box(foot,metal,i*126,-60,side*226,237,48,7,4)
   box(foot,m.black,i*126,-60,side*231,94,21,7,2)
   box(foot,m.brass,i*126,-58,side*235,82,8,4,2)
  }
 }
 box(foot,metal,0,-557,-129,570,46,34,5)
 for(let j of [-1,1])box(foot,m.brass,0,-29,j*223,624,3.2,8,.65)
 box(top,metal,0,-18,0,680,22,448,4)
 if(ship){
  // A milled bed of recessed slots surrounded by replaceable panel leaves.
  box(top,m.void,0,-6,0,669,7,432,6)
  const deck=m.bench.clone()
  deck.roughness=1.76;deck.metalness=.75;deck.color.multiplyScalar(.52)
  for(let i=-3;i<=3;i++){
   let w=i===0?102:83,x=i===0?0:Math.sign(i)*(51+(Math.abs(i)-.5)*83)
   box(top,deck,x,-4,0,w-.6,8,329,1.24)
   for(let z of [-155,-112,-78,-35,0,40,77,112,155]){
    for(let k of [-1,1]){
     let tx=x+k*(w/2-6.3)
     box(top,m.slate,tx,.03,z,5.6,.25,14.8,.11)
     box(top,m.void,tx,.18,z,4.7,.13,13.92,.06)
    }
   }
   for(let k of [-1,1])for(let z of [-155,155])bolt(top,m,x+k*(w/2-15),0,z,2.42)
  }
  for(let side of [-1,1]){
   for(let y of [-1,1]){
    box(top,m.steel,side*152,-3,y*191,301,9,49,2.14)
    box(top,m.black,side*152,1.1,y*190,270,1.24,25,1)
    for(let j=0;j<19;j++)box(top,m.slate,side*(32+j*13),2.33,y*190,8.22,2,22,1).rotation.y=.36
    box(top,m.ochre,side*151,1.61,y*170,263,.47,1.86)
   }
   box(top,m.black,side*313,-1,0,25,11,422,2.4)
   for(let z of [-198,-147,0,147,198])bolt(top,m,side*313,4.53,z,4.7)
   box(top,m.silver,side*331,-9,0,8,15,422,2.5)
  }
  label(top,'B A Y     0 7',-145,.28,142,80,10,'#f0ddba')
 }else if(ruin){
  box(top,m.stone,0,-16,0,699,29,458,5.5)
  box(top,m.sand,0,-6,0,640,12,397,5.2)
  for(let r of [127,131,151,159,187,189]){
   let k=ring(top,r===159||r===131?m.brass:m.basalt,0,.09,0,r,r===151?1.9:.65,130);k.scale.x=1.54
  }
  for(let i=0;i<112;i++){
   const a=tau*i/112
   box(top,i%4===0?m.brass:m.basalt,1.54*143*Math.cos(a),.09,143*Math.sin(a),i%4===0?11:4,.13,1).rotation.y=-a
  }
  for(let i of [-1,1])for(let j of [-1,1]){
   const x=i*290,z=j*162
   cyl(top,m.basalt,x,.08,z,19,1.27)
   hoop(top,m.brass,x,.88,z,16,.91)
   for(let a=0;a<8;a++)box(top,m.brass,x+Math.sin(pi*a/4)*6,1,z+Math.cos(pi*a/4)*6,1.5,.93,10).rotation.y=pi*a/4
   for(let k=0;k<22;k++){
    let q=mesh(top,new T.DodecahedronGeometry(3+random()*6),m.moss,i*(301+random()*36),random()*4,j*(70+random()*133))
    q.scale.set(1,.53,1.67)
   }
  }
 }else{
  for(let i=-4;i<=4;i++)box(top,i%2?m.wood:m.oak,0,-6.9,i*48,674,11.9,47.54,1.83)
  for(let i of [-1,1]){
   box(top,m.steel,i*284,-1.1,0,25,6,444,1.73)
   for(let j=-3;j<=3;j++)bolt(top,m,i*284,2,j*63,3.88)
  }
  box(top,m.hide,0,-1.21,0,537,2.45,324,1.19)
  for(let s of [-1,1]){
   for(let i=0;i<94;i++)box(top,m.ochre,-256+i*5.5,.12,s*155,3.64,.22,.68)
   for(let i=0;i<55;i++)box(top,m.ochre,262*s,.12,-149+5.5*i,.68,.22,3.5)
  }
 }
 // Cradle, illuminated tram and mounting lugs.
 box(top,m.black,0,1.62,-34,279,4.44,21,1.9)
 box(top,metal,0,3.87,-34,275,1.74,18.45,.85)
 for(let side of [-1,1]){
  box(top,m.brass,0,4.72,-34+side*6.71,267,.83,1.34)
  for(let x of [-132,-50,50,132])bolt(top,m,x,5,-34+side*3.33,1.8)
 }
 for(let i=-10;i<=10;i++)box(top,i%5===0?m.cyan:m.run,i*12.3,4.87,-34,6.1,.53,1.36)
 // A recessed brass rule across the front apron.
 box(top,metal,0,.02,22,372,.34,7.94,.16)
 for(let i=-45;i<=45;i++)box(top,i%5===0?m.brass:m.silver,i*4,.26,23.39-i%5*.21,.41,.19,i%5===0?4.16:2.08)
 for(let x of [-182,182])bolt(top,m,x,.25,22,1.7)
 // Rag, a dished hardware tray and loose fasteners on the perimeter.
 const towel=group(top,228,2.45,155);towel.rotation.y=-.33
 let cloth=new T.PlaneGeometry(129,79,46,36)
 const p=cloth.attributes.position
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),z=p.getY(i)
  p.setZ(i,3.2+1.55*Math.cos(x*.19+z*.07+Math.sin(z*.16))+Math.sin(z*.25)+5*Math.exp(-((x+.35*z-27)**2)/24)+2.8*Math.exp(-((z+19)**2)/19))
 }
 cloth.computeVertexNormals()
 let napkin=ruin?m.rough(0x4b6041):m.cloth;napkin.side=T.DoubleSide
 mesh(towel,cloth,napkin).rotation.x=-pi/2
 shade(g,221,151,168,84,.68,.51)
 const tray=group(top,-226,1.21,138);tray.rotation.y=.16
 box(tray,metal,0,0,0,112,3.5,52,1.65)
 for(let i of [-1,1]){
  box(tray,m.steel,54*i,4.11,0,3.9,9.3,51,1)
  box(tray,m.steel,0,4.11,24*i,108,9.3,3.9,1)
 }
 for(let i=0;i<13;i++){
  let x=(i%6)*16-42,z=Math.floor(i/6)*14-14
  if(i%3===2){cyl(tray,m.black,x,4,z,5.8,5);hoop(tray,m.brass,x,6.82,z,4.34,.94)}
  else{
   const h=group(tray,x,5.33,z);h.rotation.y=random()*1.47
   line(h,m.silver,[-5,0,0],[6,0,0],1.86)
   line(h,m.brass,[-6,0,0],[-2.5,0,0],3.4,3.4,6)
   for(let j=0;j<5;j++)line(h,m.steel,[j,0,0],[j+.43,0,0],2.14)
  }
 }
 shade(g,-228,136,158,69,.69)
 // Small bank of sockets beside a cable feed.
 const rack=group(top,245,0,-122)
 box(rack,m.black,0,7,0,67,14,44,3)
 for(let x of [-21,0,21])for(let z of [-10,10]){
  const h=14+random()*20
  cyl(rack,m.steel,x,h/2+11,z,7.31,h)
  cyl(rack,m.silver,x,h+10,z,7.62,4.45)
  cyl(rack,m.void,x,h+12.31,z,5.13,.21,5.13,6)
  hoop(rack,m.brass,x,h+3.76,z,7.31,.72)
 }
 shade(g,245,-122,101,76,.64)
 for(const q of [top,foot])batch(q)
 foot.traverse(o=>{o.castShadow=false})
 return g
}
