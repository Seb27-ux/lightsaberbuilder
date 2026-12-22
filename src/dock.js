import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {batch,v,group,box,point,cyl,line,pipe,hoop,ring,glow,flat,pi,rng,ink,mesh} from './objects.js'
// Broken wet reflections from the real animated silhouettes and their weapons.
function apron(world,m){
 const ground=m.bench.clone()
 ground.roughness=.7;ground.metalness=.42;ground.color.setHex(0x445061)
 const plate=flat(world,ground,0,-2,0,21600,21600)
 for(let label of ['map','normalMap','roughnessMap']){
  if(!ground[label])continue
  let texture=ground[label].clone();texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(9,9);texture.needsUpdate=true;ground[label]=texture
 }
 const mirror=new Reflector(new T.PlaneGeometry(21000,21000),{
  textureWidth:624,textureHeight:352,multisample:0,clipBias:.0005,
  shader:{...Reflector.ReflectorShader,
   vertexShader:`uniform mat4 textureMatrix;varying vec4 coords;varying vec2 st;
   void main(){coords=textureMatrix*vec4(position,1.);st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec4 coords;varying vec2 st;uniform sampler2D tDiffuse;uniform sampler2D grain;
   void main(){
    vec2 uv=coords.xy/coords.w;
    float s=texture2D(grain,st*5.1).r;
    float t=texture2D(grain,st.yx*22.).r;
    vec2 o=vec2(s-.46,t-.46);
    vec3 c=vec3(0.);
    for(int j=-2;j<=2;j++)c+=texture2D(tDiffuse,uv+o*vec2(.011,.029)+vec2(.0006,.0031)*float(j)).rgb;
    gl_FragColor=vec4(c*.2,clamp(.10+.38*s+.12*t,.12,.39));}`}})
 mirror.material.transparent=true;mirror.material.depthWrite=false
 mirror.material.uniforms.grain={value:m.cloth.map};mirror.rotation.x=-pi/2;mirror.renderOrder=0
 world.add(mirror)
}
function sky(world){
 const sky=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 ray;
 float h(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1019,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 p){vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 float cloud(vec2 p){float n=0.;float k=.54;for(int i=0;i<6;i++){n+=k*noise(p);p=mat2(1.38,-1.57,1.57,1.38)*p;k*=.48;}return n;}
 void main(){
  vec3 d=normalize(ray);float a=atan(d.x,-d.z);vec2 p=vec2(a,d.y);
  float n=cloud(p*vec2(4.,12.));
  vec3 col=mix(vec3(.019,.042,.082),vec3(.19,.39,.49),exp(-abs(d.y)*6.));
  float dist=distance(d,normalize(vec3(-.41,.25,-1.)));
  col+=vec3(.36,.47,.62)*exp(-dist*6.);
  col+=step(.998,h(floor(p*490.)))*.65;
  if(dist<.179){
   vec3 normal=normalize(vec3((p-vec2(-.39,.23))/.179,sqrt(max(0.,1.-pow(dist/.179,2.)))));
   float t=cloud(p*16.);
   float l=smoothstep(-.21,.82,dot(normal,vec3(.78,.54,-.32)));
   col=vec3(.095,.197,.263)+vec3(1.,.78,.51)*l*(.6+t)+vec3(.29,.36,.38)*pow(dist/.179,22.);
  }
  col=mix(col,vec3(.035,.068,.12)+vec3(.3,.46,.56)*pow(n,3.),smoothstep(.44,.72,n)*.92);
  gl_FragColor=vec4(col,1.);}`})
 mesh(world,new T.SphereGeometry(33000,64,40),sky)
}
export function dock(env,m){
 const world=new T.Scene()
 world.environment=env;world.environmentIntensity=.42
 world.background=new T.Color(0x143043);world.fog=new T.FogExp2(0x3e718b,.000069)
 const rnd=rng(941),panels=group(world)
 const amber=ink(0xffab56),ice=ink(0x94eeff)
 amber.color.multiplyScalar(3.6);ice.color.multiplyScalar(3.7)
 sky(world);apron(world,m)
 for(let j=-7;j<=7;j++){
  for(const a of [0,pi/2]){
   const frame=group(panels);frame.rotation.y=a
   box(frame,m.black,1340*j,1,0,14,3,19200)
   box(frame,m.slate,1340*j+11,1,0,5,3,19200)
  }
 }
 for(const r of [3330,3380,3490,5770,5800])ring(panels,r===3380?m.brass:m.steel,0,3,0,r,r===3380?37:13,150)
 for(let j=0;j<64;j++){
  const g=group(panels);g.rotation.y=j*pi/32
  box(g,m.silver,0,3,3520,12,2,j%4===0?202:68)
  if(j%2===0)box(g,j%4===0?ice:m.gold,0,5,3332,193,3,11)
 }
 // The service towers sit outside the playable floor.
 for(let i=0;i<12;i++){
  const f=group(panels);f.rotation.y=(i+.5)*pi/6
  box(f,m.black,0,181,-8420,4430,359,315)
  box(f,m.steel,0,370,-8390,4420,67,363)
  for(const y of [600,944])box(f,m.slate,0,y,-8460,4410,38,63)
  for(let j=-2;j<=2;j++)box(f,m.bench,j*795,538,-8460,53,842,75)
  const tower=group(f,0,0,-7570)
  box(tower,m.slate,0,1380,0,484,2900,660,47)
  box(tower,m.black,0,2054,293,508,3355,164,41)
  for(let s of [-1,1]){
   box(tower,m.steel,s*292,1433,16,115,3210,729,23)
   box(tower,m.black,s*300,3484,26,86,1218,94)
   box(tower,m.rust,s*251,749,256,203,581,406,19)
   for(let k=0;k<5;k++)box(tower,m.black,s*253,548+96*k,477,176,43,31,6)
   pipe(tower,m.black,[[s*248,1500,243],[s*380,1051,241],[s*652,132,217],[s*917,22,303]],35)
  }
  for(let j=-1;j<=1;j++){
   box(tower,i%3?amber:ice,j*134,2116,394,56,2400,63,18)
   const bloom=glow(tower,j*128,2100,460,i%3?0xff984d:0x6fcfff,910,.27);bloom.scale.y=3410
  }
  for(const y of [425,880,3400,3490])box(tower,m.lacquer,0,y,0,840,65,896,21)
  if(i%2===1)for(let j=0;j<3;j++){
   const c=group(f,942+742*(j%2),350+735*Math.floor(j/2),-6520)
   box(c,m.slate,0,0,0,701,691,675,39)
   box(c,m.black,0,0,343,541,501,19)
   box(c,m.lacquer,0,0,361,500,460,16)
   for(let s of [-1,1]){
    box(c,m.black,s*248,0,371,39,628,89)
    box(c,m.gold,s*234,267,391,111,40,51)
    box(c,m.steel,0,0,392,32,589,27).rotation.z=s*.78
   }
   box(c,ice,0,268,375,117,14,12)
  }
 }
 const city=group(world)
 for(let j=0;j<170;j++){
  const a=rnd()*2*pi,r=11300+rnd()*11500,w=533+rnd()*1457,h=rnd()**2*4096+429
  const g=group(city,r*Math.sin(a),0,-r*Math.cos(a));g.rotation.y=-a
  box(g,m.lacquer,0,h/2-600,0,w,h+1200,w)
  box(g,m.black,0,h+164,0,w*.54,431,w*.71)
  if(j%3===0){
   box(g,m.black,0,h+450,0,58,1280,69)
   box(g,m.lava,0,h+1080,0,62,56,62)
  }
  for(let k=0;k<4;k++)box(g,j%2?m.run:m.lamp,rnd()*w*.52-w*.26,h*.2+rnd()*h*.7,w*.51,w*(.09+.28*rnd()),24,8)
 }
 batch(panels);batch(city)
 for(let o of [panels,city])o.traverse(k=>{k.castShadow=false})
 world.add(new T.HemisphereLight(0xf3faff,0x695051,.71))
 const key=new T.DirectionalLight(0xffe3bf,2.55);key.position.set(-4310,6590,3160);key.castShadow=true
 key.shadow.mapSize.set(1536,1536);Object.assign(key.shadow.camera,{left:-4900,right:4900,bottom:-4900,top:4900,near:100,far:16000})
 key.shadow.normalBias=2;key.shadow.bias=-.00018;key.shadow.camera.updateProjectionMatrix()
 const rim=new T.DirectionalLight(0x76caff,3.2);rim.position.set(3210,2760,-4980)
 world.add(key,rim)
 const air=new T.BufferGeometry(),dust=new Float32Array(1800*3)
 for(let j=0;j<dust.length;j+=3){dust[j]=(rnd()-.5)*14900;dust[j+1]=rnd()*6310;dust[j+2]=(rnd()-.5)*14900}
 air.setAttribute('position',new T.BufferAttribute(dust,3))
 const drift=new T.Points(air,new T.PointsMaterial({size:4,color:0xf5d3bd,transparent:true,depthWrite:false,opacity:.63}))
 world.add(drift)
 return {world,tick(time){drift.position.set(Math.sin(time*.39)*664,-(time*64)%2240,Math.sin(time*.32)*387)}}
}
