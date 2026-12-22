import * as T from 'three'
import {mesh,box,cyl,glow,rng,group} from './objects.js'
// Layered, curved flame sheets, lit through turbulent density in furnace coordinates.
export function fire(kiln,m){
 const r=rng(132)
 const time={value:0}
 const mat=new T.ShaderMaterial({uniforms:{time},depthWrite:false,transparent:true,side:T.DoubleSide,forceSinglePass:true,blending:T.AdditiveBlending,
 vertexShader:`varying vec3 local; void main(){local=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 local;uniform float time;
 float hash(vec2 p){vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float n(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
 }
 float fb(vec2 p){return n(p)*.58+n(p*2.13)*.23+n(p*4.51)*.12+n(p*9.)*.07;}
 void main(){
   float h=local.y/414.+.5;
   vec2 p=local.xy*vec2(.015,.009);
   float flow=fb(p+local.z*.036-vec2(.1,1.6)*time);
   p.x+=3.1*flow+1.6*fb(p*.7)+sin(p.y)*.4;
   float a=fb(p*1.75+local.z*.06-vec2(-.13,3.48)*time);
   float f=max(0.,(1.-h)*.76+flow*.65+a*.65-.804);
   float v=pow(f*2.3,2.);
   float edge=1.-smoothstep(265.,381.,abs(local.x));
   float alpha=edge*smoothstep(.02,.72,v)*(1.-smoothstep(.65,1.,h));
   gl_FragColor=vec4(vec3(1.8,.14+.54*v,.012+.083*v*v)*v,alpha*.51);
 }`})
 for(let j=0;j<6;j++){
  const c=new T.PlaneGeometry(755,414,40,23),p=c.attributes.position
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),u=(y+207)/414
   p.setZ(i,26*Math.cos(.039*x-j*6.5+u*4)+j*29)
   p.setX(i,x+14*u*Math.sin(j+x*.05+u*3))
  }
  c.computeVertexNormals()
  const sheet=mesh(kiln,c,mat,0,237,-58-j*74)
  sheet.onBeforeRender=()=>{kiln.parent.userData.fireVisible=true;time.value=kiln.parent.userData.fireTime||0}
 }
 const embers=[]
 for(let i=0;i<345;i++)embers.push(r()*717-358,39+r()**1.6*403,r()*335-117)
 const p=new T.BufferGeometry();p.setAttribute('position',new T.Float32BufferAttribute(embers,3))
 kiln.add(new T.Points(p,new T.PointsMaterial({color:0xffad45,size:3.16,transparent:true,opacity:.87})))
 for(let k=0;k<15;k++){
  const x=-364+k*52
  box(kiln,m.black,x,28,258,12,184,13,3).rotation.x=.18
  cyl(kiln,m.ochre,x,117,274,12,22,7)
 }
 box(kiln,m.steel,0,48,269,793,21,21,4)
 glow(kiln,0,81,246,0xff4e16,1053,.78)
 glow(kiln,0,62,150,0xff9216,403,.82)
}
