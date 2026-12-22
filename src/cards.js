import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {decompress} from './stage.js'
import {jewel,lightRig} from './effects.js'
import {slots} from './palette.js'
const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,2,1,2000)
const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
r.setSize(420,210);r.toneMapping=T.ACESFilmicToneMapping
scene.environment=new T.PMREMGenerator(r).fromEquirectangular(lightRig('ship')).texture
scene.environmentIntensity=.7
const key=new T.DirectionalLight(0xfff9ec,2.5)
key.position.set(-90,153,75);scene.add(key,new T.HemisphereLight(0xfff2db,0xb2c7ff,.5))
async function shoot(){
 const gltf=await new GLTFLoader().parseAsync(await decompress(),'')
 const cards={}
 for(const part of gltf.scene.children[0].children.slice()){
  if(!part.userData.id)continue
  const {id,slot,lengthMm:w}=part.userData
  if(!['kyber','lens','cell'].includes(slot)&&!['meridian','chime','vesper','spire','arcade','nadir'].includes(id))continue
  const axis=new T.Group();scene.add(axis);axis.add(part)
  part.scale.setScalar(1000);part.position.set(0,-w/2,0);part.rotation.y=1.01
  if(slot==='kyber')part.traverse(o=>{if(o.isMesh)o.material=jewel(o.material)})
  axis.rotation.z=Math.PI/2-.18
  if(slot==='lens')axis.rotation.z=.51
  let h=Math.max(.538*w,({lens:23,cell:28,kyber:16})[slot]||49)
  cam.position.set(-.61,.47,1).normalize().multiplyScalar(h*2.54)
  cam.lookAt(0,0,0)
  r.render(scene,cam)
  cards[id]=r.domElement.toDataURL('image/webp',.91)
  scene.remove(axis)
 }
 window.result=cards;document.body.dataset.done='1'
}
shoot()
