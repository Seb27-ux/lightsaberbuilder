import {colours} from './palette.js'
import {clickSound,currentForce,wake,accent} from './sound.js'
const $=k=>document.getElementById(k)
export function crimson(hex){
 const c=parseInt(hex.slice(1),16),r=c>>16,g=(c>>8)&255,b=c&255
 return r>0&&Math.max(g,b)<r*.69&&Math.abs(g-b)<r*.31
}
export const needsBleed=s=>crimson(s.hex)&&s.bled!==s.core.kyber
const stories={
 spirecut:['Shard','The first exile found this double point in the ash beneath the ferry ramp. A glint at one end led her home.','M16 2 24 10 23 29 15 39 8 30 9 11Z M16 2 13 14 15 39 M24 10 13 14 8 30 M13 14 23 29'],
 twin:['Twin','Two points grew from a single root below the forge. Strike one and its twin answers a moment later.','M9 5 15 11 13 32 8 37 3 28 4 12Z M9 5 8 37 M20 2 28 10 27 30 19 38 14 29 16 12Z M20 2 22 17 19 38 M16 12 22 17 28 10'],
 starcut:['Star','A keeper of the fourth ferry cut twelve faces into this stone. One seam remains untouched, a thread of the moon it came from.','M16 2 26 11 28 25 16 39 4 25 6 11Z M16 2 10 16 16 39 22 16Z M6 11 10 16 22 16 26 11 M4 25 16 22 28 25']
}
const lore={
 blue:'In the caves of Ilum, a young Jedi had to recognise the crystal that called to them. The bond gave the stone its colour.',
 green:'Kyber responds to the Force. At the Gathering on Ilum, each seeker faced a different trial before a crystal answered.',
 yellow:'Temple Guards carried double-bladed yellow lightsabers. Each guard wore robes and a mask to conceal their identity.',
 violet:'A violet blade is one possible answer to a bond with kyber. Colour alone tells you little about the wielder.',
 white:'A wounded crystal can be healed. Purifying a bled stone can leave it white. This stone was recovered after such a healing.',
 red:'A crystal can resist the dark side. Force it to take your anger and it may answer with a vision, or even crack. To turn it crimson, you must bleed it.',
 cyan:'The exiles call this the colour of the last light on the ice. Their oldest log records it over an empty seat on the third ferry.',
 orange:'Furnace light once hid this blade from the forge guards. The exiles still carry it on the night watch.',
 rose:'At dusk the ash turns rose above the ferry steps. In the workshop, this colour marks a promise to return.'
}
const names={blue:'Blue',green:'Green',yellow:'Yellow',violet:'Violet',cyan:'Cyan',orange:'Amber',white:'White',red:'Crimson',rose:'Rose'}
const bands=[[.48,.78,1.78],[.60,.84,1.52],[.71,.91,1.31]]
export function bond({engine,get,commit,hush}){
 const root=$('origin'),st={step:'origin',reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,seconds:0}
 let draft,enter,pass=0,holding=false,clock,frame,phase='choice',remaining=0,charge=0,echo=0,shake=!st.reduced,initial=false
 const current=()=>Object.keys(colours).find(k=>colours[k]===draft.hex)||'custom'
 const earned=()=>draft.bled===draft.core.kyber&&crimson(draft.hex)
 function title(){
  const k=current(),need=needsBleed(draft)
  const [name,tale]=stories[draft.core.kyber]
  st.cut=draft.core.kyber;st.tint=need?st.natural:draft.hex
  st.blood=earned()?1:0
  root.style.setProperty('--ky',draft.hex)
  $('tale').textContent=tale;$('hueName').textContent=names[k]||draft.hex
  $('formation').textContent=name+'  /  '+(need?'Unbled':earned()?'Bled':k==='white'?'Purified':'Attuned')
  $('loreCat').textContent=['cyan','orange','rose','custom'].includes(k)?'Ashfall tradition':'Kyber lore'
  $('lore').textContent=earned()?'The crystal has yielded. The scarlet light now runs through every facet, even when the blade is still.':lore[k]||'The keepers recorded unusual colours in the margins of their flight logs. This one is yours.'
  for(const b of root.querySelectorAll('[data-cut]'))b.setAttribute('aria-pressed',b.dataset.cut===draft.core.kyber)
  for(const b of root.querySelectorAll('[data-tone]'))b.setAttribute('aria-pressed',b.dataset.tone===k)
  $('accept').textContent=need?'Bleed the crystal':initial?Object.keys(draft.layout).length?'Continue to bench':'Begin assembly':'Return to bench'
  $('accept').classList.toggle('danger',need)
  $('practiceDirect').hidden=$('arenaDirect').hidden=$('direct').hidden=need
  $('originBack').hidden=initial
  $('originAudio').textContent=$('hush').textContent
 }
 function show(target,first=false){
  if(draft)return
  initial=first;draft=structuredClone(target||get())
  if(document.body.classList.contains('customise'))$('custom').click()
  document.body.classList.add('attuning','bonding')
  root.hidden=false;$('notice').hidden=true
  st.natural=crimson(get().hex)?colours.blue:get().hex
  Object.assign(st,{seconds:0,anger:0,shock:0,trial:false,rock:false})
  phase='choice';pass=charge=echo=0;holding=false
  root.dataset.mode='choice';root.scrollTop=0;title();engine.focus(st)
  clock=performance.now();frame=requestAnimationFrame(tick)
 }
 function finish(save=false,direct=false){
  if(!draft)return
  cancelAnimationFrame(frame);currentForce(0);holding=false
  const result=draft;draft=null;root.hidden=true
  document.body.classList.remove('attuning','bonding')
  engine.focus(null)
  if(save){commit(result);clickSound('crystal')}
  if(direct)$('meditate').click()
 }
 function prepare(){
  const [lo,hi]=bands[pass]
  $('band').style.left=lo*100+'%';$('band').style.width=(hi-lo)*100+'%'
  $('wound').textContent=['I   /   Loss','II   /   Anger','III   /   Rage'][pass]
  $('woundStory').textContent=['You hear the hatch seal. Someone is still outside.','The keeper names three ferries. You remember four.','The stone shows you a way home. Make it yield.'][pass]
  $('rageHelp').textContent='Hold Space or press below. Release inside the gold band.'
  $('channel').textContent='Channel rage';$('channel').disabled=false
  root.dataset.phase=phase='wait'
 }
 function begin(){
  wake();st.trial=true;st.rock=shake;st.blood=0;pass=0
  root.dataset.mode='bleed';root.scrollTop=0;root.style.setProperty('--heat',0);currentForce(.38);clickSound('focus');prepare()
 }
 function press(){
  if(!draft||phase!=='wait')return
  wake();holding=true;charge=0
  root.dataset.phase=phase='push';$('channel').textContent='Hold';clickSound('lift')
 }
 function release(){
  if(!holding||phase!=='push')return
  holding=false
  const [lo,hi]=bands[pass]
  const ok=charge>=lo&&charge<=hi
  if(ok)pass++
  root.dataset.phase=phase=ok?'wound':'recoil'
  remaining=pass===3?1.64:1.13;echo=ok?.84:1
  $('channel').disabled=true;$('channel').textContent=ok?'Bound':'Repelled'
  $('rageHelp').textContent=ok?pass===3?'The last glint of light goes out.':'The red spreads. One more memory surfaces.':charge<lo?'Too little force. Gather more before releasing.':'The crystal strikes back. Release earlier.'
  accent(ok?'clash':'deflect');clickSound(ok?'crystal':'slip')
 }
 function cancel(){
  if(phase==='choice'){if(!initial)finish();return}
  holding=false;pass=charge=echo=0
  Object.assign(st,{trial:false,anger:0,shock:0,rock:false})
  currentForce(0);phase=root.dataset.mode='choice';root.scrollTop=0;title()
 }
 function tick(now){
  if(!draft)return
  const dt=Math.max(0,Math.min(.105,(now-clock)*.001));clock=now
  st.seconds+=dt
  if(st.trial){
   if(holding){
    const [lo,hi,dur]=bands[pass]
    charge=Math.min(1,charge+dt/dur)
    const inside=charge>=lo&&charge<=hi
    if(inside&&root.dataset.phase!=='release')clickSound('pulse')
    root.dataset.phase=inside?'release':'push'
    $('channel').textContent=inside?'Release now':charge>hi?'Overloaded':'Hold'
    if(charge===1)release()
   }else if(phase==='wound'||phase==='recoil'){
    remaining-=dt;charge=Math.max(0,charge-dt*1.1)
    if(remaining<=0){
     if(pass===3){
      draft.bled=draft.core.kyber;clickSound('end');cancel();$('accept').focus({preventScroll:true})
     }else prepare()
    }
   }
   echo*=Math.exp(-dt*3.1)
   st.anger=charge;st.shock=echo
   if(st.trial)st.blood+=(Math.min(1,(pass+(holding?charge*.77:0))/3)-st.blood)*(1-Math.exp(-dt*5))
   if(st.trial)currentForce(.32+charge*.63+echo*.19)
   $('rageBar').style.width=charge*100+'%'
   $('needle').style.left=charge*100+'%'
   root.style.setProperty('--heat',String(Math.min(1,charge*.52+echo*.6+st.blood*.27)))
  }
  frame=requestAnimationFrame(tick)
 }
 $('forms').innerHTML=Object.entries(stories).map(([id,[title,story,path]])=>`<button data-cut="${id}"><svg viewBox="0 0 32 41"><path d="${path}"/></svg>${title}</button>`).join('')
 $('tones').innerHTML=Object.entries(names).map(([k,v])=>`<button data-tone="${k}" title="${v}" aria-label="${v}" style="--h:${colours[k]}"></button>`).join('')
 $('forms').onclick=e=>{
  const cut=e.target.closest('button')?.dataset.cut;if(!cut)return
  if(draft.core.kyber!==cut)delete draft.bled
  draft.core.kyber=cut;title();clickSound('lens')
 }
 $('tones').onclick=e=>{
  const tone=e.target.closest('button')?.dataset.tone;if(!tone)return
  draft.hex=colours[tone]
  if(!crimson(draft.hex)){delete draft.bled;st.natural=draft.hex}
  title();clickSound('pulse')
 }
 $('originBack').onclick=()=>finish()
 $('accept').onclick=()=>needsBleed(draft)?begin():finish(true)
 $('practiceDirect').onclick=()=>{if(!needsBleed(draft)){finish(true);$('test').click()}}
 $('arenaDirect').onclick=()=>{if(!needsBleed(draft)){finish(true);$('combat').click()}}
 $('direct').onclick=()=>finish(true,true)
 $('forgive').onclick=cancel
 $('originAudio').onclick=()=>{hush();$('originAudio').textContent=$('hush').textContent}
 $('tremor').checked=shake
 $('tremor').onchange=e=>{st.rock=shake=e.target.checked}
 const btn=$('channel')
 btn.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();btn.setPointerCapture(e.pointerId);press()}
 btn.onpointerup=release;btn.onpointercancel=()=>{if(holding){holding=false;charge=0;prepare()}}
 window.addEventListener('keydown',e=>{
  if(!draft||$('dialog').open)return
  if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();cancel()}
  if(st.trial&&(e.code==='Space'||e.code==='Enter'&&e.target===btn)){
   e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)press()
  }
 },true)
 window.addEventListener('keyup',e=>{if(draft&&holding&&['Space','Enter'].includes(e.code))release()})
 window.addEventListener('blur',()=>{if(draft&&holding)btn.onpointercancel()})
 $('bond').onclick=()=>show()
 return show
}
