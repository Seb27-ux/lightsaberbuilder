import {clickSound,currentForce,wake} from './sound.js'
import {concentration} from './concentration.js'
import {order,endTime,marks} from './levitate.js'
const $=id=>document.getElementById(id)
const names={kyber:'Kyber crystal',cell:'Power cell',lens:'Focusing lens',chamber:'Crystal chamber',switch:'Switch',grip:'Grip',neck:'Neck',pommel:'Pommel',emitter:'Emitter'}
export function meditation({engine,load,put,complete,toggleSound}){
 const overlay=$('ritual'),button=$('breathe')
 let live=false,down=false,phase='idle',time=0,count=0,last=0,frame=0,latched=-1
 const state={step:'breath',breath:0,elapsed:0,still:matchMedia('(prefers-reduced-motion: reduce)').matches}
 const control=concentration(state,names,finish)
 let challenge=load('forceFocus',true),threaded=-1
 function restart(focus){
  challenge=focus;down=false;phase='idle';latched=threaded=-1;count=time=0
  Object.assign(state,{seconds:0,elapsed:0,dx:0,dy:0,breath:0,step:'breath'})
  overlay.classList.toggle('focusGame',focus)
  $('precision').setAttribute('aria-pressed',focus)
  $('guided').setAttribute('aria-pressed',!focus)
  $('reticle').hidden=!focus
  button.setAttribute('aria-pressed','false')
  if(focus)control.reset()
  else paint()
  last=performance.now();currentForce(.16)
  button.focus({preventScroll:true})
 }
 for(const b of [$('precision'),$('guided')])b.onclick=()=>{
  const use=b.id==='precision'
  if(challenge===use)return
  put('forceFocus',use);restart(use)
 }
 function title(primary,small){
  $('command').textContent=primary;$('instruction').textContent=small
 }
 function paint(){
  const assembling=state.step!=='breath'
  overlay.classList.toggle('assembling',assembling)
  $('ritualLabel').textContent=assembling?'Force assembly':'Meditation'
  $('beads').textContent=assembling?Math.max(0,latched+1)+' / 9':(count+1)+' / 3'
  overlay.dataset.phase=phase
  if(phase==='idle')title('Find stillness','Hold the button or Space as the ring expands.')
  if(phase==='early')title('Settle again','Hold until the ring turns gold, then release.')
  if(phase==='in')title('Breathe in','Keep holding until the ring turns gold.')
  if(phase==='release')title('Release','Let go to complete the breath.')
  if(phase==='out')title('Breathe out','Rest while the ring settles.')
  if(phase==='ready')title('Reach out','Hold to lift the parts. Release to pause.')
  if(phase==='rest')title('Suspended','Hold to continue the assembly.')
  if(phase==='draw')title(latched===8?'Lower the hilt':names[order[latched+1]],'Keep holding to guide the parts together.')
  button.textContent=({in:'Hold steady',release:'Release now',out:'Rest',draw:'Guiding the parts',rest:'Resume',ready:'Use the Force'})[phase]||'Hold to focus'
  button.setAttribute('aria-pressed',String(down))
 }
 function begin(){
  if(live)return
  wake()
  if(document.body.classList.contains('customise'))$('custom').click()
  live=true
  overlay.hidden=false;document.body.classList.add('attuning')
  $('notice').hidden=true
  restart(challenge);engine.focus(state)
  frame=requestAnimationFrame(tick)
 }
 function finish(ok=false){
  if(!live)return
  cancelAnimationFrame(frame);currentForce(0);live=false;down=false
  document.body.classList.remove('attuning');overlay.hidden=true
  if(ok)complete()
  engine.focus(null)
  $('meditate').focus({preventScroll:true})
 }
 function start(){
  if(live&&challenge){wake();control.pulse();return}
  if(!live||down||phase==='out'||phase==='release')return
  down=true;wake()
  if(state.step==='breath'){time=0;phase='in';clickSound('focus')}
  else{phase='draw';currentForce(.93)}
  paint()
 }
 function end(){
  if(!live||!down)return
  down=false
  if(phase==='release'){phase='out';time=0;clickSound('exhale')}
  else if(phase==='in'){phase='early';state.breath=0}
  else if(phase==='draw'){phase='rest';currentForce(.32)}
  paint()
 }
 function tick(now){
  if(!live)return
  let delta=Math.min(.25,(now-last)/1000)
  last=now
  if(challenge){
   if(!control.paused)state.seconds+=delta
   control.tick(Math.min(delta,.15))
   if(live)frame=requestAnimationFrame(tick)
   return
  }
  state.seconds+=delta;time+=delta
  if(phase==='in'){
   state.breath=Math.min(1,time/2.37)
   currentForce(.17+.55*state.breath)
   if(time>=2.37){phase='release';time=0;clickSound('lens');paint()}
  }else if(phase==='out'){
   state.breath=Math.max(0,1-time/1.86);currentForce(.17+.55*state.breath)
   if(time>=1.86){
    if(count===2){phase='ready';state.step='assemble';clickSound('end')}
    else{count++;phase='idle'}
    time=0;paint()
   }
  }else if(phase==='early')currentForce(.16)
  else if(phase==='draw'){
   state.elapsed+=delta
   if(latched>=2&&latched<8&&threaded!==latched&&state.elapsed>=marks[latched+1]-.35){
    threaded=latched;clickSound('thread')
   }
   while(latched<8&&state.elapsed>=marks[latched+1]){
    latched++
    clickSound(latched===0?'crystal':latched<3?'cell':'fit');paint()
   }
   if(state.elapsed>=endTime){finish(true);return}
  }
  overlay.style.setProperty('--pulse',state.breath.toFixed(3))
  $('riteProgress').style.width=(100*(state.step==='breath'?((count+(phase==='out'?1:state.breath))/3):state.elapsed/endTime))+'%'
  frame=requestAnimationFrame(tick)
 }
 window.addEventListener('keydown',e=>{
  if(!live)return
  if(challenge&&control.key(e.code,true)){e.preventDefault();e.stopImmediatePropagation();return}
  if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();finish()}
  if(e.code==='Space'||e.code==='Enter'&&e.target===button){
   e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)start()
  }
 },true)
 window.addEventListener('keyup',e=>{if(live&&challenge)control.key(e.code,false);if(live&&['Space','Enter'].includes(e.code)){e.preventDefault();end()}})
 for(let b of [button,$('mandala')]){
  b.onpointerdown=e=>{if(!e.isPrimary||e.button!==0||challenge&&b!==button)return;e.preventDefault();b.setPointerCapture(e.pointerId);start()}
  b.onpointerup=end;b.onpointercancel=end;b.onlostpointercapture=end;b.oncontextmenu=e=>e.preventDefault()
 }
 for(const [type,handler] of Object.entries({pointermove:control.move,pointerdown:control.down,pointerup:control.up,pointercancel:control.up})){
  overlay.addEventListener(type,e=>{if(live&&challenge)handler(e)})
 }
 window.addEventListener('resize',control.measure)
 const blur=()=>{if(live&&challenge)control.pause();else end()}
 window.addEventListener('blur',blur)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()})
 $('leave').onclick=()=>finish()
 $('hush').onclick=toggleSound
 $('meditate').onclick=begin
}
