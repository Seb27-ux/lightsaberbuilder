import * as T from 'three'
// Aperture and local contrast in view space. The focus distance follows the work plane.
export function lens(r){
 if(!r.extensions.has('EXT_color_buffer_float'))return (s,c)=>r.render(s,c)
 const target=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,samples:2,depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType)})
 const pass=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 let mat=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{
   image:{value:target.texture},zbuf:{value:target.depthTexture},pix:{value:new T.Vector2()},f:{value:0},n:{value:1},focus:{value:0},aperture:{value:0}
  },
 vertexShader:'varying vec2 p; void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 p;
 uniform sampler2D image,zbuf;
 uniform vec2 pix;
 uniform float n,f,focus,aperture;
 float depth(vec2 p){return (n*f)/(f-texture2D(zbuf,p).r*(f-n));}
 void main(){
  float d=depth(p);
  float defocus=smoothstep(.085,.53,abs(d-focus)/focus);
  float blur=defocus*aperture;
  vec3 here=texture2D(image,p).rgb;
  vec3 sum=here;float weight=1.;
  vec3 halo=vec3(0.);
  float occ=0.;
  vec2 angle=vec2(.93,.37);
  for(int j=0;j<14;++j){
   angle=mat2(-.737369,.67549,-.67549,-.737369)*angle;
   float t=(float(j)+.6)/14.;
   vec2 delta=angle*sqrt(t)*pix;
   float deltaDepth=d-depth(p+delta*14.);
   occ+=smoothstep(1.9,8.,deltaDepth)*(1.-smoothstep(19.,52.,deltaDepth));
   if(blur>.25){
    vec2 pos=p+delta*blur;
    float neighbour=depth(pos);
    float w=mix(.09,1.,smoothstep(-.14,-.012,(neighbour-d)/focus));
    sum+=w*texture2D(image,pos).rgb;weight+=w;
   }
   vec3 lights=texture2D(image,p+delta*18.).rgb;
   halo+=max(lights-1.65,vec3(0.));
  }
  vec3 col=sum/weight;
  col+=.08*halo/14.;
  col*=1.-min(.56,1.24*occ/14.);
  vec2 vignette=(p-.5)*1.58;
  col*=1.-.39*dot(vignette,vignette);
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb=clamp((gl_FragColor.rgb-.34)*1.095+.31,0.,1.);
 }`})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);quad.frustumCulled=false;pass.add(quad)
 return (scene,camera,focus,aperture)=>{
  const w=r.domElement.width,h=r.domElement.height
  if(target.width!==w||target.height!==h)target.setSize(w,h)
  const u=mat.uniforms
  u.pix.value.set(1/w,1/h)
  u.focus.value=focus;u.aperture.value=aperture*(w/1440);u.n.value=camera.near;u.f.value=camera.far
  r.setRenderTarget(target);r.render(scene,camera)
  r.setRenderTarget(null);r.render(pass,cam)
 }
}
