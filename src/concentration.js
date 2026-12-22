import {clickSound,currentForce} from './sound.js'
import {order,marks,endTime} from './levitate.js'
const $=id=>document.getElementById(id)
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n))
const directions=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS']
// Progress has two boundaries. The completed mark is irreversible inside this
// run. The working stroke can retreat to this boundary without losing a seat.
export function concentration(state,names,finish){
 const root=$('ritual'),aim=$('reticle'),dot=$('spark'),arc=$('charge'),keys=new Set()
 let beat=0,q=0,mode='track',windowLeft=0,away=0,feedback=0,clock=0,phase=0,lastLabel='',paused=false
 let pointer=null,touch=null,scale=1
 const reset=()=>{
  keys.clear();pointer=touch=null;beat=q=clock=away=feedback=phase=0;mode='track'
  state.dx=.94;state.dy=-.69;state.elapsed=state.breath=0;state.step='breath'
  lastLabel='';paused=false;measure();render();clickSound('focus')
 }
 function measure(){scale=Math.max(28,Math.min(64,innerHeight*.052))}
 function steer(x,y){
  if(paused||mode==='finish')return
  state.dx=clamp(state.dx+x,-2.32,2.32)
  state.dy=clamp(state.dy+y,-2.32,2.32)
 }
 function key(code,down){
  if(!directions.includes(code))return false
  if(down)keys.add(code);else keys.delete(code)
  pointer=null;return true
 }
 function move(e){
  if(e.pointerType==='touch'&&e.pointerId!==touch?.id)return
  if(e.target.closest('button')&&e.pointerType!=='touch'){pointer=null;return}
  const p={x:e.clientX,y:e.clientY}
  if(pointer){
   const x=p.x-pointer.x,y=p.y-pointer.y
   if(touch)touch.distance+=Math.hypot(x,y)
   const d=Math.min(1,1.94*scale/Math.max(1,Math.hypot(x,y)))
   steer(x*d/scale,y*d/scale)
  }
  pointer=p
 }
 function down(e){
  if(e.button!==0||!e.isPrimary||e.target.closest('button'))return
  if(e.pointerType==='touch'){
   touch={id:e.pointerId,distance:0};pointer=null;move(e)
   root.setPointerCapture(e.pointerId)
  }else pulse()
 }
 function up(e){
  if(e.pointerId===touch?.id){
   if(e.type==='pointerup'&&touch.distance<8)pulse()
   touch=pointer=null
  }
 }
 function pause(){keys.clear();pointer=touch=null;paused=true;currentForce(0);render()}
 function inRing(){return Math.hypot(state.dx,state.dy)<=1}
 function pulse(){
  if(paused){paused=false;pointer=null;currentForce(.2);render();return}
  if(mode==='gold'&&inRing()){
   mode='lock';feedback=0;away=0;clickSound(beat<3?'exhale':beat<6?'lift':'thread')
  }else if(mode==='track'&&inRing()&&q>.04){
   // An early pulse loses a little charge, without teleporting a sleeve backwards.
   feedback=.46;clickSound('slip')
  }
  render()
 }
 function missed(){
  mode='slip';feedback=.85;away=0;clickSound('slip');currentForce(.1)
 }
 function next(){
  if(beat<3)clickSound(beat===2?'end':'lens')
  else clickSound(beat===3?'crystal':beat<6?'cell':'fit')
  beat++;away=feedback=q=0
  if(beat===3){state.step='assemble';state.breath=0;pointer=null}
  if(beat===12){mode='finish';return}
  mode='track';phase+=2.38
  if(beat<3)clickSound('focus')
 }
 function tick(dt){
  if(paused)return
  clock+=dt;feedback=Math.max(0,feedback-dt)
  if(mode==='finish'){
   state.elapsed+=dt;currentForce(.64*clamp((endTime-state.elapsed)/1.8));render()
   if(state.elapsed>=endTime)finish(true)
   return
  }
  const dir=(i)=>Number(keys.has(directions[i])||keys.has(directions[i+4]))
  const strength=(beat<3?.85:1.03)+beat*.046
  if(mode!=='lock'){
   const t=clock*(.88+beat*.027)+phase
   const wind=mode==='slip'?.38:1
   steer(dt*(3.45*(dir(1)-dir(0))+wind*strength*(Math.cos(t)+.38*Math.sin(2.31*t))),
         dt*(3.45*(dir(3)-dir(2))+wind*strength*(Math.sin(t*.91)+.33*Math.cos(2.04*t))))
  }
  if(mode==='lock'){
   q=Math.min(1,q+dt*.47)
   state.dx*=Math.exp(-dt*6);state.dy*=Math.exp(-dt*6)
  }else if(mode==='slip'){
   q=Math.max(0,q-dt*.85)
   if(q===0)mode='track'
  }else{
   const ok=inRing()
   away=ok?0:away+dt
   if(!ok&&away>.42&&q>.04)missed()
   else if(mode==='gold'){
    windowLeft-=dt
    if(windowLeft<=0)missed()
   }else if(ok&&feedback>0){
    q=Math.max(0,q-dt*.5)
   }else if(ok){
    q+=dt*.835/(beat<3?1.87-beat*.08:marks[beat-3]-(marks[beat-4]||0))
    if(q>=.835){
     q=.835;mode='gold';windowLeft=1.28-.038*beat;feedback=0;clickSound('pulse')
    }
   }
  }
  if(beat<3)state.breath=q
  else{
   const i=beat-3,prev=marks[i-1]||0
   state.elapsed=prev+(marks[i]-prev)*q
  }
  currentForce(.12+(inRing()?.23:.01)+q*.43)
  if(q>=1)next()
  render()
 }
 function render(){
  const assembling=beat>=3,aligned=inRing()
  const act=paused?'paused':mode==='finish'?'finish':mode==='lock'?'lock':mode==='slip'?'slip':!aligned?'outside':mode==='gold'?'gold':feedback>0?'early':'track'
  const ratio=mode==='gold'?clamp(windowLeft/(1.28-.038*beat)):mode==='lock'?1:clamp(q/.835)
  arc.style.strokeDashoffset=1-ratio
  dot.style.transform=`translate(-50%,-50%) translate(${state.dx*32.0}%,${state.dy*32.0}%)`
  $('riteProgress').style.width=(100*clamp((beat-(assembling?3:0)+q)/(assembling?9:3)))+'%'
  aim.hidden=mode==='finish'
  const label=act+beat
  if(lastLabel===label)return
  lastLabel=label;root.dataset.phase=act;root.classList.toggle('assembling',assembling)
  $('ritualLabel').textContent=assembling?'Force assembly':'Meditation'
  $('beads').textContent=assembling?Math.min(9,beat-3)+' / 9':(beat+1)+' / 3'
  const title=assembling?names[order[beat-3]]:'Steady the crystal'
  const guide=matchMedia('(pointer:coarse)').matches?'Drag to centre the diamond. Tap when gold.':'Move the mouse or use arrows to centre the diamond. Tap Space on gold.'
  const [text,instruction,button]={
   paused:['Paused','Your seated parts are safe.','Resume'],
   outside:[title,matchMedia('(pointer:coarse)').matches?'Drag to centre the diamond. Tap when gold.':'Use the mouse or arrows to bring the diamond inside. Tap Space on gold.', 'Off centre'],
   track:[title,guide,'Centring…'],
   gold:[title,assembling?'Tap now to lock this part.':'Tap now to complete this breath.','Pulse  ·  Space'],
   lock:[assembling?title:'Breath complete',assembling?'The coupling is locking.':'Let the crystal settle.',assembling?'Locking':'Centred'],
   slip:['Focus lost',assembling?'Re-centre the diamond and try this part again.':'Re-centre to retry this breath.','Recovering'],
   early:[title,'Too soon. Wait for gold before tapping Space.','Steady'],
   finish:['Lower the hilt','All nine parts are seated.','Complete']
  }[act]
  $('command').textContent=text;$('instruction').textContent=instruction;$('breathe').textContent=button
 }
 return {reset,measure,move,key,pulse,tick,down,up,pause,get paused(){return paused}}
}
