import {fire} from './furnace.js'
import * as T from 'three'
import {group,batch,mesh,box,line,flat,hoop,sphere,pipe,cyl,ring,point,glow,shade,bolt,label,v,rng,pi,tau,ink} from './objects.js'
import {furniture} from './furniture.js'
function sky(g,forge){
 const sun=forge?'vec3(1.,.43,.19)':'vec3(.96,.88,.56)'
 const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 p; void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 p;
 void main(){vec3 d=normalize(p);
 float a=max(0.,dot(d,normalize(vec3(.42,.13,-1.))));
 vec3 color=mix(${forge?'vec3(.95,.49,.23)':'vec3(.86,.86,.73)'},${forge?'vec3(.12,.097,.19)':'vec3(.13,.41,.60)'},smoothstep(-.05,.48,d.y));
 color+=${sun}*(pow(a,26.)*.5+pow(a,340.)*.7+smoothstep(.9972,.9974,a));
 gl_FragColor=vec4(color,1.);}`})
 const shell=mesh(g,new T.SphereGeometry(19000,48,26),mat)
 shell.userData.single=true
}
function landscape(g,m,forge,rnd){
 sky(g,forge)
 for(let i=0;i<3;i++){
  const count=335,steps=36,rad=5500+i*3500
  const geo=new T.PlaneGeometry(1,1,count,steps),p=geo.attributes.position,uv=geo.attributes.uv
  const cols=[]
  let c=new T.Color(forge?[0x35262a,0x673d3b,0x9f6650][i]:[0x23453d,0x44675f,0x69877b][i])
  const kMix=forge?0xff9670:0xadc3b0
  const rnds=Array.from({length:count},()=>rnd()-.5)
  for(let j=0;j<=steps;j++)for(let k=0;k<=count;k++){
   const t=tau*k/count, frac=j/steps,ix=k+(count+1)*j
   const h=-236+i*482+Math.sin(t*8-i*3.5)*480+Math.cos(t*21+i)*185+Math.sin(t*65)*102
   const r=rad-frac*2180+309*Math.cos(t*11+i)+135*Math.sin(t*24+.73*frac)+104*rnds[k%count]
   const y=h-2945*frac+Math.sin(t*27+frac*8)*98+Math.cos(t*79+frac*14)*45+88*(rnd()-.5)
   p.setXYZ(ix,r*Math.cos(t),y,r*Math.sin(t))
   uv.setXY(ix,t*5,y*.0025)
   let rgb=c.clone().multiplyScalar(.68+.71*rnd()).lerp(new T.Color(kMix),.25*frac+.06*i)
   cols.push(rgb.r,rgb.g,rgb.b)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  geo.computeVertexNormals()
  let stone=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide})
  mesh(g,geo,stone).userData.single=true
 }
}
function archiveShip(g,m,rnd){
 const stars=[]
 for(let i=0;i<2000;i++)stars.push(rnd()*23000-11500,rnd()*14700-5200,-10300-rnd()*1700)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(stars,3))
 g.add(new T.Points(geo,new T.PointsMaterial({size:9.6,color:0xbbdfff,fog:false})))
 const planet=new T.ShaderMaterial({vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
 varying vec3 p;
 float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+33.33);return fract((p.x+p.y)*p.z);}
 float n(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  vec2 t=vec2(1.,0.);
  return mix(mix(mix(hash(i),hash(i+t.xyy),f.x),mix(hash(i+t.yxy),hash(i+t.xxy),f.x),f.y),
    mix(mix(hash(i+t.yyx),hash(i+t.xyx),f.x),mix(hash(i+t.yxx),hash(i+t.xxx),f.x),f.y),f.z);
 }
 void main(){
  vec3 d=normalize(p);
  float l=max(0.,dot(d,normalize(vec3(-.65,1.,-.28))));
  vec3 u=d*vec3(12.,34.,11.);
  float f=n(u+1.8*n(u*2.))*.5+n(u*3.)*.23+n(u*6.)*.14+n(u*13.)*.08+n(u*31.)*.05;
  vec3 shade=mix(vec3(.031,.094,.21),vec3(.43,.75,.88),smoothstep(.36,.78,f));
  vec3 e=normalize(cameraPosition-vec3(1540.,-2200.,-6400.));
  float a=dot(e,d);
  gl_FragColor=vec4(vec3(.008,.021,.049)+shade*l+vec3(.1,.47,.8)*(1.-smoothstep(.33,.62,a))*l,1.);
 }`})
 const globe=mesh(g,new T.SphereGeometry(3530,128,64),planet,1540,-2200,-6400)
 globe.userData.single=true
 // Armoured surround and the viewport
 box(g,m.black,0,-499,-1880,4700,534,127)
 box(g,m.steel,0,1640,-1880,4610,810,143)
 for(let s of [-1,1]){
  box(g,m.slate,1884*s,300,-1870,930,2520,147)
  box(g,m.steel,1420*s,445,-1760,183,1812,193,38)
  for(let a of [-1,1]){
   const y=460+750*a
   box(g,m.slate,0,y,-1730,3070,109,265,26)
   box(g,m.run,0,y-41*a,-1590,2720,13,12)
   box(g,m.steel,1245*s,y-158*a,-1710,513,133,206,16).rotation.z=-s*a*pi/4
  }
  const wall=group(g,s*2180,0,0)
  box(wall,m.slate,0,375,0,100,2420,3960)
  for(let k=-2;k<=2;k++){
   const z=k*759
   box(wall,m.black,-s*88,282,z,104,1999,716,26)
   box(wall,m.steel,-s*139,264,z,97,1700,632,31)
   box(wall,m.lamp,-s*191,763,z,13,26,527)
   for(let j of [-1,1])box(wall,m.slate,-s*237,347,z+325*j,85,2180,55,17)
   for(let j=0;j<6;j++)box(wall,m.black,-s*188,46+j*50,z,24,27,392,7)
   box(wall,m.slate,-s*448,1180,z,1034,158,152,15).rotation.z=-s*.78
  }
  for(let k=0;k<3;k++)line(g,k===2?m.ochre:m.steel,[s*(1130+k*90),1490,-1840],[s*(1130+k*90),1490,1850],40)
 }
 box(g,m.steel,0,1630,0,4670,190,4000)
 box(g,m.slate,0,310,1945,4470,2390,121)
 for(let i=-3;i<=3;i++){
  box(g,m.steel,i*560,1470,0,524,81,3900,9)
  if(i%2)for(let j=-2;j<3;j++)box(g,m.lamp,i*560,1420,j*690,89,12,620)
 }
 for(let i of [-1,1]){
  box(g,m.black,334*i,146,1828,666,1810,47,31)
  box(g,m.slate,334*i,153,1794,612,1700,63,22)
  box(g,m.ochre,44*i,150,1746,22,1583,36)
  box(g,m.run,643*i,201,1757,15,1443,15)
  for(let j=0;j<4;j++)box(g,m.black,i*372,446+j*49,1756,388,31,6)
  for(let j=0;j<3;j++)box(g,m.steel,1430*i,-346+j*222,1290,603,218,526,29)
 }
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
  box(g,m.steel,450*i,-783,j*440,447,42,438,4)
  for(let d of [-1,1])box(g,m.black,i*450+d*180,-761,j*440,10,2,335)
 }
}
function consoleUnit(g,m,rnd){
 const dev=group(g,24,2.5,-179)
 box(dev,m.black,0,19,0,130,42,50,4.2)
 box(dev,m.slate,0,20,0,124,43,45,4.8)
 const screen=group(dev,-10,23,21);screen.rotation.x=-.19
 box(screen,m.steel,0,0,0,82,33,11,2.81)
 box(screen,m.void,0,0,6,75,26,2.8,1)
 const scope=[]
 for(let i=-34;i<=34;i++)scope.push([i,8*Math.sin(i*.56)*Math.exp(-((i-6)**2)/77)+Math.cos(i*.26)*1.61,7.76])
 pipe(screen,m.run,scope,.39,100,5)
 for(let i=0;i<7;i++)box(screen,m.cyan,-32+i*3,8,7.91,1.72,i*.53+1,.35)
 for(let i of [-1,1])for(let j of [-1,1])line(screen,m.silver,[i*39,j*14,5],[i*39,j*14,5.8],1.18)
 for(let x of [42,53]){
  line(dev,m.silver,[x,27,21],[x,27,29],4)
  line(dev,m.black,[x,27,29],[x,27,32],3.76)
  for(let j=0;j<2;j++)box(dev,j?m.run:m.ember,x,10+6*j,25,6,3,2)
 }
 for(let i=0;i<7;i++)box(dev,m.black,-51+16*i,42,0,7,.81,28)
 for(let i of [-1,1]){
  pipe(dev,m.black,[[i*51,15,0],[i*92,21,10],[i*142,7,-8],[i*177,5,-7],[i*203,3,16],[i*263,4,5]],3.4)
  pipe(dev,m.red,[[i*56,23,-4],[i*102,9,16],[i*156,5,2],[i*202,4,1],[i*260,4,-24]],1.75)
 }
 glow(dev,0,20,30,0x11baf4,90,.15)
 // Articulated brass desk lamp with a spun shade
 const l=group(g,-303,1,-139)
 for(const [h,r,r2] of [[3,33,31],[8,28,24],[12,15,13]])cyl(l,h===8?m.brass:m.steel,0,h,0,r,6,r2)
 for(let z of [-7,7]){
  line(l,m.steel,[0,12,z],[-29,122,z],3.86)
  line(l,m.brass,[-29,122,z],[69,144,z],3.26)
 }
 line(l,m.silver,[-29,122,-12],[-29,122,12],8.1)
 line(l,m.brass,[69,144,-10],[69,144,10],6)
 const hat=group(l,69,140,0);hat.rotation.z=.41;hat.rotation.x=-.32
 cyl(hat,m.black,0,-10,0,13,22,6)
 cyl(hat,m.ochre,0,-27,0,31,19,12)
 cyl(hat,m.black,0,-40,0,32,8,31)
 hoop(hat,m.brass,0,-44,0,31.8,1.6)
 cyl(hat,m.lamp,0,-45,0,30.8,2)
 glow(hat,0,-50,0,0xffbf57,131,.37)
}

function frond(g,m,p,r,rnd){
 const [x,y,z]=p,leaf=rnd()>.5?m.leaf:m.leaf2
 for(let j=0;j<7;j++){
  const a=j/7*tau+rnd(),h=r*(.72+.51*rnd()),s=group(g,x,y,z);s.rotation.y=a
  const ps=[]
  for(let k=0;k<=8;k++){
   const t=k/8;ps.push([r*t*(.6+rnd()*.019),Math.sin(t*2.4)*h*.66,0])
   if(k>1){
    for(let side of [-1,1]){
     let o=mesh(s,new T.OctahedronGeometry(1),leaf,...ps[k])
     o.scale.set(.058*r,.015*r,(.063+.21*Math.sin(t*2.9))*r)
     o.rotation.set(.34*side,side*.54,.43*Math.cos(t*2.4))
     o.position.z=side*o.scale.z*.8
    }
   }
  }
  pipe(s,m.moss,ps,r*.009,8,4)
 }
}
function ruins(g,m,rnd){
 landscape(g,m,false,rnd)
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
  box(g,rnd()>.5?m.stone:m.sand,620*i,-813-rnd()*11,j*620,615,104,616,14)
 }
 for(let i=0;i<4;i++){
  const wall=group(g);wall.rotation.y=pi*.5*i
  box(wall,m.basalt,0,-615,-2040,4190,302,304,16)
  for(let x of [-1990,-672,672]){
   const col=group(wall,x,-766,-2040)
   for(let k=0;k<7;k++){
    let part=cyl(col,k%2===0?m.stone:m.sand,0,189+k*241,0,171,240,168,12)
    part.rotation.y=.13
   }
   for(let h of [63,272,1420,1632]){
    box(col,m.basalt,0,h,0,431,84,428,14)
    box(col,m.sand,0,h+52,0,392,29,393,5)
   }
   for(let h of [313,345,1392,1361]){
    cyl(col,m.basalt,0,h,0,177,25,177,12)
    cyl(col,m.brass,0,h+4,0,179,5,179,12)
   }
   for(let j=0;j<12;j++){
    const a=j*pi/6+.39
    const b=group(col,161*Math.sin(a),856,161*Math.cos(a))
    b.rotation.y=a
    box(b,m.basalt,0,0,0,29,920,9)
    box(b,m.ochre,0,0,4,8,840,5)
    for(let h of [-356,356])box(b,m.brass,0,h,7,31,31,6).rotation.z=pi/4
   }
   for(let j=0;j<9;j++){
    let a=rnd()*tau
    const o=mesh(col,new T.DodecahedronGeometry(62+rnd()*70),rnd()>.49?m.moss:m.stone,195*Math.cos(a),151,220*Math.sin(a))
    o.scale.y=.66
   }
   if(x!==-1990)frond(col,m,[0,85,195],369,rnd)
  }
  for(let x of [-1344,0,1344]){
   for(let j=0;j<15;j++){
    if(i===1&&x===0&&j>4&&j<11)continue
    let a=pi*(j+.5)/15,b=group(wall,x+663*Math.cos(a),857+663*Math.sin(a),-2040);b.rotation.z=a
    box(b,j%2?m.stone:m.sand,0,0,0,303,138,383,13)
    box(b,m.basalt,-131,0,175,27,119,75,7)
   }
   for(let z of [-1,1]){
    const len=22+Math.floor(24*rnd())
    for(let n=0;n<3;n++){
     const x0=x+z*(350+n*77+50*rnd())
     const p=[]
     for(let j=0;j<len;j++){
      let loc=[x0+39*Math.sin(j*.12+n),1430-j*32,-1750+37*Math.sin(j*.13)]
      p.push(loc)
      for(let a of [-1,1]){
       const l=mesh(wall,new T.OctahedronGeometry(1),rnd()>.4?m.moss:m.leaf,loc[0]+a*31,loc[1],loc[2]);l.scale.set(53,23,8);l.rotation.set(.27,rnd(),-a*(.72+rnd()*.7))
      }
     }
     pipe(wall,m.moss,p,6,12,4)
    }
   }
   let dist=-3600-rnd()*1250,h=436+rnd()*644
   box(wall,m.basalt,x*1.8,-600,dist,692,h+1491,741,42)
   for(let step=0;step<6;step++)box(wall,m.stone,x*1.8,153+h/2+step*79,dist,724-88*step,81,722-88*step)
  }
 }
}
function relics(g,m,rnd){
 const base=group(g,-221,0,-115)
 for(let h of [7,58]){
  cyl(base,m.brass,0,h,0,24,7,h===7?21:18)
  hoop(base,m.ochre,0,h+4,0,21,1.6)
 }
 for(let i=0;i<6;i++){
  const a=i*tau/6,x=19*Math.sin(a),z=19*Math.cos(a)
  line(base,m.brass,[x,9,z],[x,58,z],1.6)
 }
 cyl(base,m.brass,0,69,0,17,17,5.5);sphere(base,m.brass,0,80,0,5.4)
 sphere(base,m.lamp,0,26,0,8.6,18,8.6)
 glow(base,0,26,0,0xff913a,115,.88)
 for(let s of [-1,1]){
  const x=s===-1?-154:203
  frond(g,m,[x,1,-177],89,rnd)
  for(let j=0;j<25;j++){
   const o=mesh(g,new T.OctahedronGeometry(1),j%2?m.leaf2:m.moss,x+rnd()*112-54,1.4,-172+rnd()*35)
   o.scale.set(rnd()*9+5,1,4);o.rotation.y=rnd()*tau
  }
 }
 for(let i=0;i<4;i++)box(g,m.wood,28+2*i,6+11*i,-177,94,11,52,1.26).rotation.y=.06*i
 for(let i=0;i<3;i++){
  let x=-55+i*14
  cyl(g,m.ochre,x,7,-166,7,14,8)
  cyl(g,m.cyan,x,21+i*2,-166,6.6,21+4*i,4.1,6).rotation.x=.11*i
  cyl(g,m.run,x,35+i*4,-165,4.1,7,0,6)
 }
}
function furnace(g,m,rnd){
 landscape(g,m,true,rnd)
 for(let k=-3;k<=3;k++)for(let j=-3;j<=3;j++)box(g,k%2===0?m.basalt:m.oak,k*610,-814,j*610,606,111,605,7)
 for(let s of [-1,1]){
  for(let j=-2;j<=2;j++){
   box(g,m.steel,s*1950,314,j*923,117,2295,127,8)
   box(g,m.brick,s*1950,-432,j*923,178,689,909,8)
   box(g,m.black,s*1950,1314,j*923,177,302,916,8)
   line(g,m.black,[s*1950,1139,j*923],[s*1250,1674,j*923],55)
   box(g,m.oak,0,1519,j*923,4400,146,112)
  }
  box(g,m.basalt,0,-401,s*1950,3995,724,198,17)
  for(let k=0;k<2;k++)line(g,m.steel,[s*(1390+160*k),1389,-2109],[s*(1390+160*k),1389,2110],66)
 }
 box(g,m.wood,0,1730,0,4300,154,4200)
 const kiln=group(g,-645,0,-1130)
 box(kiln,m.basalt,0,-418,0,1388,713,649,33)
 box(kiln,m.void,0,233,-221,1250,741,112)
 box(kiln,m.steel,0,1064,-8,916,1286,396,24)
 for(let k=0;k<4;k++)box(kiln,m.basalt,0,793+k*133,0,1390-k*112,116,568-k*45,16)
 for(let i=0;i<13;i++){
  let a=(i+.5)*pi/13
  box(kiln,i%2?m.brick:m.basalt,555*Math.cos(a),194+555*Math.sin(a),0,306,134,621,12).rotation.z=a
 }
 for(let s of [-1,1]){
  box(kiln,m.brick,552*s,56,0,292,310,598,11)
  box(kiln,m.black,555*s,212,0,327,58,633,6)
  cyl(kiln,m.steel,s*708,39,-62,90,1700)
 }
 box(kiln,m.steel,0,-101,194,1400,89,687,17)
 box(kiln,m.lava,0,-39,0,802,51,476)
 for(let i=0;i<195;i++){
  let x=rnd()*743-372,z=rnd()*450-246,r=20+rnd()*35
  const q=mesh(kiln,new T.DodecahedronGeometry(r),[m.lava,m.ember,m.basalt,m.black][i%4],x,-12+rnd()*49,z)
  q.rotation.set(rnd()*2,rnd()*4,rnd()*2)
 }
 fire(kiln,m)
 for(let s of [-1,1])for(let j=0;j<22;j++){
  let a=hoop(g,m.steel,s*884,1470-43*j,512,24,6,16);a.rotation.set(.1,pi/2*(j%2),0)
 }
 for(let k=0;k<37;k++)cyl(g,m.oak,1421+rnd()*160,173,1221+rnd()*190,21,1779+rnd()*336,22,9)
}
function iron(g,m){
 const vise=group(g,-246,0,-135)
 cyl(vise,m.steel,0,6,0,33,13,30)
 box(vise,m.steel,0,26,0,49,39,37,6)
 box(vise,m.black,0,39,0,84,14,24,3)
 for(let s of [-1,1]){
  box(vise,m.steel,26*s,52,0,16,32,46,3)
  box(vise,m.silver,18*s,61,0,6,13,46,1)
 }
 line(vise,m.ochre,[40,35,0],[58,35,0],6)
 line(vise,m.silver,[54,11,-17],[54,59,17],2.1)
 for(let s of [-1,1])sphere(vise,m.brass,54,35+s*24,17*s,4.3)
 for(let i=0;i<6;i++){
  let a=group(g,66+i*8,9+i*4,-172);a.rotation.y=.39*i
  box(a,i%2?m.ochre:m.steel,0,0,0,88,6,22,2)
 }
}
export function buildWorld(m,id){
 const root=group(),far=group(root),near=group(root),rnd=rng(865)
 furniture(root,m,id)
 if(id==='ship'){
  archiveShip(far,m,rnd);consoleUnit(near,m,rnd)
  point(root,0xffcb84,2550,-160,89,-111,300,1.52)
 }else if(id==='ruins'){
  ruins(far,m,rnd);relics(near,m,rnd)
  point(root,0xffb151,865,-219,31,-110,246,1.5)
 }else{
  furnace(far,m,rnd);iron(near,m)
  point(root,0xff6010,121000,-532,166,-616,2100,1.63)
 }
 batch(far);batch(near)
 far.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
 return root
}
