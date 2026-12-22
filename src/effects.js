import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const $=id=>document.getElementById(id), say=t=>$('msg').textContent=t;
const raw=(id)=>Uint8Array.fromBase64 ? Uint8Array.fromBase64($(id).textContent) : decode($(id).textContent); function decode(s){const str=atob(s),a=new Uint8Array(str.length);for(let j=0;j<a.length;j++)a[j]=str.charCodeAt(j);return a}
export function lightRig(sceneName){
 const w=1024,h=w/2,ar=new Float32Array(w*h*4)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=4*(y*w+x),v=(y+.5)/h-.5, u=(x+.5)/w;
  const phi=2*Math.PI*(u-.5),alt=Math.PI*v
  const card=(cn,cv,rw,rh,soft=.01)=>{
    let off=Math.abs(u-cn);off=Math.min(off,1-off);
    return Math.min(1,Math.max(0,(rw-off)/soft))*Math.min(1,Math.max(0,(rh-Math.abs(v-cv))/soft));
  }
  const base=.015+.14*Math.max(0,Math.sin(alt))+.06*Math.max(0,-Math.sin(alt))+.06*(Math.cos(phi*3+1)+1);
  let main=card(.685,.14,.065,.235,.012)*(7.5+v*13)+card(.15,.34,.26,.055,.03)*7+card(.34,-.29,.1,.06,.03)*1.4;
  let side=card(.97,.07,.024,.34,.006)*10+card(.29,.04,.045,.24,.022)*4;
  let bounce=card(.51,.01,.026,.17,.005)*8+card(.135,-.03,.011,.24,.004)*6+card(.845,.0,.085,.26,.075)*.9;
  let sky=card(.83,.39,.17,.095,.05)*6+card(.42,.28,.065,.135,.045)*4
  const cool=false; if(cool){main*=.14;side*=.32;bounce*=.19;sky*=.15}
  const coolStrip=cool?card(.68,-.14,.022,.27,.009)*21+card(.64,-.05,.065,.29,.055)*1.65:0;
  ar[i]=base+main+side*.77+bounce+sky+.07*coolStrip
  ar[i+1]=base+main*.95+side*.92+bounce*.78+sky+.51*coolStrip
  ar[i+2]=1.09*base+main*.89+side+bounce*.6+sky+coolStrip
  const f=sceneName==='forge',j=sceneName==='ruins';
  let rim=card(.59,.18,.067,.26,.06)*3.9+card(.18,.08,.012,.16,.008)*6.
  ar[i]=ar[i]*(f?1.45:j?1.17:.97)+rim*(f?2.2:j?1.05:.14)
  ar[i+1]=ar[i+1]*(f?.85:j?1.:1)+rim*(f?.37:j?.87:.67)
  ar[i+2]=ar[i+2]*(f?.55:j?.76:1.14)+rim*(f?.07:j?.42:1.38)
  ar[i+3]=1;
 }
 let tex=new T.DataTexture(ar,w,h,T.RGBAFormat,T.FloatType)
 tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true;return tex
}
// Soft light around the core. Physical coordinates keep the falloff consistent as the view changes.
export function bladeHalo(){
 const mat=new T.ShaderMaterial({depthWrite:false,transparent:true,premultipliedAlpha:true,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,uniforms:{tint:{value:new T.Vector3(.022,.24,1)},size:{value:1},strength:{value:1},pulse:{value:1}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:`varying vec2 v;uniform float strength,pulse,size;uniform vec3 tint;
 void main(){
 float x=abs(v.x-.5)*176.,y=v.y*(size+178.)-89.;
 float d=length(vec2(x,max(0.,max(-y,y-size+6.7))));
 float a=max(0.,d-5.45);
 float near=exp(-a*.235);float haze=exp(-a*.053);
 float glow=exp(-a*.097);
 float hot=1.-smoothstep(5.7,7.35,d);
 vec3 c=mix(tint,vec3(1.),.48)*hot+mix(tint,vec3(1.),.17)*near+tint*(glow+.5*haze);
 c+=tint*exp(-length(vec2(x,y))*.077)*.76;
 vec3 outColor=c*strength*pulse*smoothstep(0.,15.,89.-d);
 gl_FragColor=vec4(outColor,clamp(max(outColor.r,max(outColor.g,outColor.b))*.88,0.,1.));
 }`})
 const plane=new T.Mesh(new T.PlaneGeometry(1,1),mat);plane.frustumCulled=false;plane.renderOrder=6;return plane
}
export function jewel(m){return new T.ShaderMaterial({uniforms:{bleed:{value:0},tint:{value:new T.Vector3(.025,.27,1)},power:{value:0},family:{value:m.name==='Rubat core'?0:m.name==='Ionic trace'?2:1},lamp:{value:0}},vertexShader:`varying vec3 vp,vn,wpt;
void main(){vp=position*1000.-vec3(0.,12.,0.);vn=normalize(mat3(modelMatrix)*normal);wpt=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wpt,1.);}`,
fragmentShader:`uniform vec3 tint;
varying vec3 vp, vn, wpt;
uniform float power;
uniform float family;
uniform float bleed;
uniform float lamp;
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+19.13);return fract((p.x+p.y)*p.z);}
float noise(vec3 p){
 vec3 k=floor(p);vec3 f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(k),hash(k+vec3(1,0,0)),f.x),
                mix(hash(k+vec3(0,1,0)),hash(k+vec3(1,1,0)),f.x),f.y),
            mix(mix(hash(k+vec3(0,0,1)),hash(k+vec3(1,0,1)),f.x),
                mix(hash(k+vec3(0,1,1)),hash(k+vec3(1,1,1)),f.x),f.y),f.z);
}
float layers(vec3 p){
 return .49*noise(p)+.26*noise(p*2.21)+.16*noise(p*4.09)+.09*noise(p*9.25);
}
void main(){
 vec3 n=normalize(vn),e=normalize(cameraPosition-wpt);
 vec3 l=normalize(vec3(sin(lamp-.75),.7,cos(lamp-.75)));
 vec3 refl=reflect(-e,n);vec3 rr=refract(-e,n,.653);
 vec3 pos=vp*vec3(.46,.28,.48)+.92*rr;
 float cloud=layers(pos*1.8+4.6*n);
 float fine=layers(pos*7.+.12*refl);
 float vein=pow(max(0.,1.-14.*abs(cloud-.58)),4.);
 float sliver=pow(max(0.,1.-22.*abs(.74*cloud+.26*noise(13.*pos)-.456)),3.);
 float rim=pow(1.-max(0.,dot(n,e)),3.);
 float moon=pow(max(0.,dot(refl,l)),18.)+.42*pow(max(0.,dot(refl,-l)),10.);
 float glint=pow(max(0.,1.-abs(dot(refl,normalize(l+vec3(.52,.47,.31)))-.23)),19.);
 float t=dot(refl,vec3(.42,.63,-.31))*.37+family*.091+cloud*.84;
 float root=clamp(1.-abs(vp.y)*.073,0.,1.);
 float inside=smoothstep(.16,.88,t)*(.5+.76*fine);
 vec3 col=mix(vec3(.009,.059,.148),vec3(.038,.76,1.0),inside);
 col+=vec3(.36,.89,1.)*(.61*vein+.59*sliver)*fine;
 col+=vec3(.9,.94,1.)*(.95*moon+.32*glint+rim*.44);
 col+=vec3(.07,.27,.51)*root;
 col+=vec3(.26,.75,1.)*power*root*(.6+inside+cloud*.66);
 col+=vec3(.8,.93,1.)*power*pow(root,4.)*clamp(fine+.3,0.,1.)*.73;
 float t1=max(.0,col.b-col.r);
 float axis=dot(rr,normalize(vec3(-.41,.82,-.28)));
 float wall=smoothstep(.16,.75,abs(dot(n,e)));
 vec3 shot=vp*.15+rr*1.2;
 float depths=layers(shot*2.9+cloud*.16);
 float seam=pow(max(0.,1.-abs(depths-.43)*25.),3.);
 float fire=pow(max(0.,1.-.31*length(vp.xz+1.4*rr.xy)),2.);
 float light=pow(.5+.5*axis,8.)+smoothstep(.55,.77,depths)*.32;
 float band=pow(max(0.,1.-abs(dot(refl,normalize(vec3(.62,.24,.39)))+.27)*7.),2.);
 float inner=(.084+inside*.56+light+.83*cloud*root)*(.24+1.2*wall*wall);
 vec3 dye=tint*(inner+power*.57+seam*.47+fire+cloud*inside*.64);
 dye+=sqrt(tint)*(.034+.91*vein+.35*sliver+.32*pow(root,5.)+.25*seam);
 dye+=vec3(.73,.89,1.)*(1.2*moon+.16*glint+.77*rim+.62*band+fire*.44+power*.13);
 dye+=vec3(.03,.055,.092)*fine;

 if(bleed>.0){
  float level=(vp.y+12.)/24.+(cloud-.5)*.29;
  float f=smoothstep(level-.06,level+.06,bleed*1.43-.21);
  vec3 blood=vec3(1.,.008,.012)*(inner+.4*power+seam+fire+cloud*inside*.7)+vec3(1.,.33,.19)*(vein+sliver*.58+moon+rim*.51);
  dye=mix(dye,blood,f);dye+=vec3(.95,.11,.02)*4.*f*(1.-f);
 }
 gl_FragColor=vec4(dye,1.);
}
`})}
