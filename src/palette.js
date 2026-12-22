import * as T from 'three'
export const metals=[
 ['Original',null,1],['Blackened steel','#454951',1.02],['Satin alloy','#b4b6b6',.87],['Aged brass','#bd8d50',1],['Rose copper','#c87a5b',.94],['Obsidian','#242427',.71],['Tempered blue','#425d78',.86],['Pale electrum','#d9c196',.74],['Oxblood','#813332',.89],['Verdigris','#45756c',1.05]]
export const leathers=[['Original',null,1],['Charcoal','#393430',.94],['Tobacco','#764831',1],['Claret','#622831',1],['Midnight','#24334a',.98],['Moss','#485443',1],['Bone','#b49872',.91]]
export const slots=['emitter','neck','switch','chamber','grip','pommel']
export const titles=['Emitter','Neck','Switch','Chamber','Grip','Pommel']
export const benches=[['ship','Starship bay'],['ruins','Ancient ruins'],['forge','Ash-moon forge']]
export const colours={blue:'#277dff',green:'#28ff73',yellow:'#ffd12a',red:'#ff2921',violet:'#ae48ff',cyan:'#26efff',orange:'#ff741c',white:'#ebf7ff',rose:'#ff379d'}
export function beam(hex){const t=new T.Color(hex);return t.multiplyScalar(1/Math.max(t.r,t.g,t.b,.0001))}
export function channel(name){
 if(['Solstice silver','Blued steel','Scarred black steel','Satin alloy'].includes(name))return ['metal',['Satin alloy','Solstice silver'].includes(name)?.217:.066]
 if(['Sun gold','Antique brass','The fourth mark','Hammered bronze','Wound copper'].includes(name))return ['trim',.282]
 if(['Midnight inlay','Kiln | Oil-tanned hide','Burnished leather edge','Grip rubber','Woven braid'].includes(name))return ['wrap',.034]
}
export function settings(state,slot,name){
 let c=channel(name);if(!c)return
 let [key,grey]=c, ix=state.bySlot[slot]?.[key]??state[key]
 let [label,hex,rough]=(key==='wrap'?leathers:metals)[ix]
 let wear=state.wear/50
 let level= name==='Hammered bronze'?.68:name==='Wound copper'?.82:name==='Burnished leather edge'?.75:name==='Woven braid'?.55:1
 const rgb=hex?new T.Color(hex).multiplyScalar(level):null
 return {label,grey,wear,rgb,rough:rough*(.62+.38*wear),bump:.42+.58*wear,key,ix}
}
export function coat(m){
 const uni={ink:{value:new T.Vector3()},useDye:{value:0},grey:{value:1},wear:{value:1}}
 m.onBeforeCompile=shader=>{
 Object.assign(shader.uniforms,uni)
 shader.fragmentShader='uniform vec3 ink; uniform float useDye,grey,wear;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 float luma=dot(sampledDiffuseColor.rgb,vec3(.28,.59,.13));
 float k=max(.0001,luma/grey);
 vec3 finish=ink*pow(k,.80);
 finish=mix(finish,vec3(luma), .42*smoothstep(2.,6.,k));
 vec3 initial=diffuseColor.rgb;
 vec3 coatColor=mix(initial,finish,useDye);
 vec3 clean=mix(initial/max(k,.01),ink,useDye);
 diffuseColor.rgb=clamp(mix(clean,coatColor,.32+.68*wear),0.,1.);
 `)
 }
 const rough=m.roughness
 return s=>{uni.useDye.value=s.rgb?1:0;if(s.rgb)uni.ink.value.fromArray(s.rgb.toArray());uni.grey.value=s.grey;uni.wear.value=s.wear;m.roughness=rough*s.rough;m.normalScale.setScalar(s.bump)}
}
