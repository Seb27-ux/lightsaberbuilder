import {bond,needsBleed,crimson} from './bond.js'
let openBond
import {optionsFor,selected} from './takes.js'
import {selectTake,family} from './sound.js'
import {sockets,captions,completeCore,openCore} from './chassis.js'
import {meditation} from './ritual.js'
import {wake,clickSound,sample,volume,clipLabel,audition,cues,renderCue} from './sound.js'
import {stage} from './stage.js'
import {metals,leathers,slots,titles,benches,colours} from './palette.js'
import {exportModel} from './export.js'
const $=id=>document.getElementById(id)
const paths={
 clash:'M12 2l2.1 6.3L21 5l-4.3 6.1L23 14l-7.6.4L17 22l-5-5-5 5 1.6-7.6L1 14l6.3-2.9L3 5l6.9 3.3Z',
 down:'M5 9l7 7 7-7',undo:'M8 5l-5 5 5 5M3 10h11a6 6 0 010 12h-2',redo:'M16 5l5 5-5 5M21 10H10a6 6 0 000 12h2',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 9l5 6m0-6-5 6',sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8M19 5q6 7 0 14',
 camera:'M3 7h4l2-3h6l2 3h4v13H3Z M16 13a4 4 0 11-8 0 4 4 0 118 0',
 save:'M5 3h14v18l-7-4-7 4Z',power:'M12 2v10M7.4 5a9 9 0 109.2 0',expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',shrink:'M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6',
 landscape:'M2 5h20v14H2zM2 18l6-7 4 4 4-5 6 7M8 8h.01',
 saber:'M2 9h20v6H2zM5 9v6m3-6v6m8-6v6m3-6v6',split:'M2 9h4v6H2zm8 0h4v6h-4zm8 0h4v6h-4zM7 5l-3 0m13 0h3',
 spin:'M5 8C-1 11 1 17 12 17s13-6 7-9M9 14l3 3-3 3M12 3v8',
 reset:'M3 10a9 9 0 119 11M3 4v6h6',
 parts:'M12 2l10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
 finishes:'M2 17l8-8 5 5-8 8z M11 10l7-7a2 2 0 013 3l-7 7M5 14l5 5',
 blade:'M3 18l3 3 6-6-3-3zM7 11l6 6M10 12L19 3q3-1 2 2l-9 9M3 21l2-2',
 core:'M12 2l7 7-2 9-5 4-6-6-1-8z M5 8l7 3 7-2m-7 2v11m0-20v9',
 check:'M4 12l5 5L20 6',inspect:'M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 1113 0M15 15l6 6M7.5 10.5h6m-3-3v6',
 close:'M5 5l14 14M19 5L5 19',file:'M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6',
 cell:'M4 7h15v10H4zM21 10v4M8 10v4m4-4v4',lens:'M19 12a7 7 0 11-14 0 7 7 0 1114 0M9 12a3 3 0 013-3M12 1v3m0 16v3M1 12h3m16 0h3',
 insert:'M4 4h16v3H4zM6 7v10l2 3h8l2-3V7M9 10h6m-6 3h6'
}
const icon=n=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[n]}"/></svg>`
for(let e of document.querySelectorAll('[data-icon]')){
 const svg=icon(e.dataset.icon)
 if(e.tagName==='I')e.outerHTML=svg
 else{e.innerHTML=svg;e.setAttribute('aria-label',e.title)}
}
const db=JSON.parse($('catalogue').textContent),pics=JSON.parse($('pics').textContent)
const all=Object.fromEntries(db.shellParts.concat(db.coreParts,db.internals).map(p=>[p.id,p]))
const keys=slots.concat(sockets)
const get=k=>all[(sockets.includes(k)?state.core:state.shell)[k]],title=k=>captions[k]||titles[slots.indexOf(k)]
function migrate(x){
 if(x?.v===1&&x.core&&typeof x.core==='object'){
  x.core.kyber='spirecut';x.layout??={};x.closed=slots.some(k=>x.layout?.[k]==='fit')
  if(x.closed)for(const k of sockets)x.layout[k]='fit'
  x.v=2
 }
 return x
}
const nameOf=p=>p.name.replace('Crown Emitter','Crown')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;')
const upper=s=>s.slice(0,1).toUpperCase()+s.slice(1)
const clone=o=>JSON.parse(JSON.stringify(o))
const fresh=(preset,scene='ship')=>({v:2,closed:false,layout:{},light:true,name:preset.name,shell:{...preset.shell},core:{kyber:'spirecut',...clone(preset.core)},hex:colours[preset.colour],scene,metal:0,trim:0,wrap:0,wear:50,lamp:0,bySlot:{},length:0})
const storage='ashfall.force.1.'
function load(key,d){try{return JSON.parse(localStorage.getItem(storage+key))??d}catch{return d}}
function put(key,data){try{localStorage.setItem(storage+key,JSON.stringify(data));return true}catch{return false}}
function valid(x){
 try{
 const ix=(value,max)=>Number.isInteger(value)&&value>=0&&value<max
 const good=(k,n)=>ix(n,(k==='wrap'?leathers:metals).length)
 const allowed=keys.concat(['lamp','gauge','driver','pliers','hammer','spanner'])
 const layout=x?.layout??{}
 if(Array.isArray(layout)||typeof layout!=='object'||!Object.entries(layout).every(([k,a])=>allowed.includes(k)&&(a==='fit'&&keys.includes(k)||Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)&&Math.abs(a[0])<=310&&Math.abs(a[1])<=170&&Math.abs(a[2])<1000)))return false
 return x?.v===2&&x.layout&&typeof x.closed==='boolean'&&(!x.closed||completeCore(x))&&all[x.core.kyber]?.slot==='kyber'&&typeof x.name==='string'&&x.name.trim().length>0&&x.name.length<=48&&/^#[0-9a-f]{6}$/i.test(x.hex)&&typeof x.hex==='string'&&benches.some(([k])=>x.scene===k)&&
 slots.every(k=>all[x.shell[k]]?.slot===k)&&['cell','lens','insert'].every(k=>all[x.core[k]]?.slot===k)&&Array.isArray(x.core.powers)&&x.core.powers.length<=2&&new Set(x.core.powers).size===x.core.powers.length&&x.core.powers.every(k=>all[k]?.slot==='power')&&
 ['metal','trim','wrap'].every(k=>good(k,x[k]))&&Object.entries(x.bySlot).every(([slot,c])=>slots.includes(slot)&&Object.entries(c).every(([k,n])=>['metal','trim'].includes(k)&&good(k,n)))&&ix(x.wear,101)&&ix(x.lamp+180,361)&&(!x.length&&x.length===0||ix(x.length-600,601))
 }catch{return false}
}
let saved=load('builds',[]);if(!Array.isArray(saved))saved=[];saved=saved.filter(valid)
let state=load('current',null);if(!valid(state))state=fresh(db.presets[0])
let tab='parts',slot='emitter',scope='all',channel='metal',system='kyber',engine,muted=load('muted',false),undo=[],redo=[],timer
function metrics(s=state){
 const list=slots.map(k=>all[s.shell[k]])
 let mm=0,g=0,reach=800,centre=20,recovery=100
 for(let p of list){mm+=p.lengthMm;g+=p.weightG}
 for(let id of [s.core.insert,s.core.cell,s.core.lens,...s.core.powers]){
  let fx=all[id].ashfallEffect;reach+=fx.reachMm;centre+=fx.centreBonusMm;recovery+=fx.recoveryMs
 }
 recovery+=Math.round(.4*g)
 return {mm,g,reach:s.length||reach,base:reach,centre,recovery}
}
const stat=(label,v)=>`<div class="stat"><label>${label}</label>${v}</div>`
const action=(id,label,svg)=>`<button class="link" data-do="${id}">${icon(svg)}${label}</button>`
const tabs=(a,k)=>`<div class="tabs">${a.map(([id,x])=>`<button data-pick="${id}" aria-pressed="${k===id}">${x}</button>`).join('')}</div>`
function notify(s){clearTimeout(timer);$('notice').textContent=s;$('notice').hidden=false;timer=setTimeout(()=>$('notice').hidden=true,2900)}
function remember(){undo.push(clone(state));if(undo.length>60)undo.shift();redo=[]}
function change(f,fit=false){const before=clone(state);f();if(JSON.stringify(state)!==JSON.stringify(before)){undo.push(before);if(undo.length>60)undo.shift();redo=[]}refresh(fit)}
function history(from,to){if(from.length){engine.cancel();let old=state.closed;to.push(clone(state));state=from.pop();refresh(true);if(old!==state.closed)engine.snap('bench')}}
function showBuild(x){
 if(needsBleed(x)){$('dialog').close();openBond(x);return}
 change(()=>{state=clone(x)},true);$('dialog').close();engine.snap(engine.view.on?'blade':'bench');engine.cancel();notify(state.name+' loaded')}
function view(){
 if(!engine)return
 let v=engine.view
 $('whole').hidden=$('clash').hidden=!v.on
 paintAssembly(v);for(let k of ['bench','top','room','show','whole','spin'])$(k).setAttribute('aria-pressed',k==='spin'?v.turn:!v.free&&v.mode===(k==='whole'?'blade':k))
 $('fire').textContent=v.on?'Retract blade':'Ignite blade'
 $('ignite').setAttribute('aria-pressed',v.on)
 const i=$('info').querySelector('[data-do=inspect]')
 if(i)i.innerHTML=v.mode==='inspect'&&!v.free?icon('saber')+'Back to hilt':icon('inspect')+'Inspect part'
}
const panel=$('panel'),info=$('info')
function infoCard(tag,title,copy,extra=''){
 info.innerHTML=`<small>${tag}</small><h2>${title}</h2><p>${copy}</p>${extra}`
}
const slide=(label,key,val,min,max,step,unit)=>`<div class="slide"><label for="${key}">${label}</label><input id="${key}" type="range" min="${min}" max="${max}" value="${val}" step="${step}"><output id="${key}Value">${val}${unit}</output></div>`
let focusInfo=null
function paintAssembly(v){
 const picked=focusInfo?.key, fitted=k=>state.layout?.[k]==='fit'
 const heading=picked&&(keys.includes(picked)?get(picked).name:focusInfo.name),sel=!!picked
 $('count').textContent=v.count
 const inner=openCore(state),ok=completeCore(state)
 $('seats').classList.toggle('inner',inner)
 $('seats').innerHTML=(inner?sockets:slots).map(k=>`<button data-slot="${k}" aria-label="${title(k)}" title="${get(k).name}" aria-pressed="${picked===k}" data-fit="${fitted(k)}"><img alt="" src="${pics[get(k).id]}"><span>${title(k)}${inner?'<small>'+get(k).name.replace(/^Kyber · /,'').replace(/ Lens| Energy Cell/g,'')+'</small>':''}</span>${fitted(k)?icon('check'):''}</button>`).join('')
 $('stageName').textContent=inner?'01 / Core':'02 / Hilt'
 $('reopen').hidden=inner
 $('forward').disabled=!ok
 $('forward').hidden=!inner
 $('forward').innerHTML=(ok?'Fit hilt':'Fit core first')+icon('down')
 $('ignite').hidden=inner
 $('spin').disabled=!v.ready;$('show').disabled=!v.ready
 $('ignite').disabled=!v.ready
 $('context').hidden=!sel||focusInfo?.held
 $('fit').hidden=!keys.includes(picked)||v.on
 $('fit').textContent=fitted(picked)?'Remove part':'Fit part'
 $('phase').textContent=heading|| (v.mode==='room'?'Exploring':inner?(ok?'Core assembled':'Inner chassis'):v.ready?metrics().mm+' mm  ·  '+metrics().g+' g  ·  '+metrics().reach+' mm blade':'Bench assembly')
 $('help').textContent=sel?(keys.includes(picked)?(focusInfo.held?(focusInfo.near?'Release to fit':'Move to the lit socket'):(fitted(picked)?v.on?'Retract to remove parts':'Drag to remove this part':'Click its socket or press F')):(picked==='lamp'?'Click for light · Drag to move':picked==='gauge'?'Dial shows fitted parts':focusInfo.aim?'Release to fit '+focusInfo.aim:focusInfo.targets?.length?'Fit '+focusInfo.targets.join(' or ')+' at the gold socket':'Drag to move · R to turn')):
 v.mode==='room'?'WASD to move · Q / E for height · Drag to look':
 inner?(ok?'Select Fit hilt to start the outer sections':'Drag each component to its socket above'):v.ready?(v.on?'I to retract · Drag to swing · C to clash':'Press I or click the switch to ignite'):'Drag a part or tool to a lit socket'
 $('split').disabled=!Object.keys(state.layout||{}).length&&state.light!==false
}


const coreTabs=[['kyber','Kyber'],['lens','Lens'],['cell','Cell'],['insert','Insert'],['power','Power crystals']]
function renderPanel(){
 $('modes').innerHTML=[['parts','Components'],['finishes','Finishes'],['blade','Blade'],['core','Core']].map(([k,s])=>`<button data-tab="${k}" aria-pressed="${tab===k}">${icon(k)}${s}</button>`).join('')
 panel.className=['blade','finishes'].includes(tab)?'roomy':''
 if(tab==='parts'){
  const p=get(slot)
  panel.innerHTML=tabs(slots.map(k=>[k,title(k)]),slot)+`<div class="cards four">${db.shellParts.filter(i=>i.slot===slot).map(i=>
   `<button class="card" data-id="${i.id}" aria-pressed="${p.id===i.id}"><img alt="" src="${pics[i.id]}"/><span>${nameOf(i)}<small>${i.lengthMm} mm &nbsp;·&nbsp; ${i.weightG} g</small></span>${p.id===i.id?'<span class="ok">'+icon('check')+'</span>':''}</button>`).join('')}</div>`
  infoCard(title(slot)+' &nbsp; / &nbsp; '+p.lengthMm+' mm',nameOf(p),p.lore,openCore(state)?'Available after core assembly':action('inspect','Inspect part','inspect'))
 }else if(tab==='finishes'){
  let a=channel==='wrap'?leathers:metals
  let pick=state.bySlot[scope]?.[channel]??state[channel]
  const partial=scope==='all'&&Object.values(state.bySlot).some(v=>v[channel]!=null)
  panel.innerHTML=`<div class="row between"><div class="row">${[['metal','Body'],['trim','Accents'],['wrap','Grip']].map(([k,x])=>`<button data-pick="${k}" class="btn" style="${channel===k?'border-color:var(--gold);color:var(--gold)':''}">${x}</button>`).join('')}</div>
  ${channel==='wrap'?'':`<select id="scope" aria-label="Apply finish to">${['all',...slots].map(k=>`<option value="${k}" ${scope===k?'selected':''}>${k==='all'?'Whole hilt':title(k)}</option>`).join('')}</select>`}</div>
  <div class="paints">${a.map(([name,hex],i)=>`<button class="paint" data-paint="${i}" title="${name}" aria-label="${name}" aria-pressed="${i===pick&&!partial}" style="--tone:${hex||'linear-gradient(130deg,#424549 50%,#c29961 50%)'}"></button>`).join('')}</div>
  ${slide('Surface wear','wear',state.wear,0,100,1,'%')}`
  infoCard(channel==='wrap'?'Grip material':scope==='all'?'Whole hilt':nameOf(get(scope)),partial?'Mixed finishes':a[pick][0],channel==='wrap'?'The wrap colour follows the fitted grip. Surface wear changes the entire hilt.':'Choose a section for a local finish. A whole-hilt choice replaces that layer on every section.',slide('Light','lamp',state.lamp,-180,180,1,'°')+action('restore','Original finishes','undo'))
 }else if(tab==='blade'){
  const c=Object.keys(colours).find(k=>colours[k]===state.hex)
  panel.innerHTML=`<div class="row between"><small class="over">Blade colour</small><label class="row">Custom <input id="hex" type="color" value="${state.hex}"></label></div>
   <div class="choices">${Object.entries(colours).map(([k,v])=>`<button class="gem" title="${upper(k)}" aria-label="${upper(k)}" style="--tone:${v}" data-hue="${k}" aria-pressed="${v===state.hex}"></button>`).join('')}</div>
   ${slide('Blade length','length',metrics().reach,600,1200,5,' mm')}`
  infoCard('Colour crystal',`<span id="hueLabel">${c?upper(c):state.hex.toUpperCase()}</span>`,'The chamber, blade and reflected light share one colour. The fitted core sets the default length.',action('auto','Use core length · '+metrics().base+' mm','undo'))
 }else if(sockets.includes(system)){
  let p=get(system)
  panel.innerHTML=tabs(coreTabs,system)+`<div class="cards">${db.internals.filter(i=>i.slot===system).map(i=>`
   <button class="card" data-core="${i.id}" aria-pressed="${p.id===i.id}"><img alt="" src="${pics[i.id]}"><span>${i.name}<small>${i.lengthMm} mm</small></span>${p.id===i.id?'<span class="ok">'+icon('check')+'</span>':''}</button>`).join('')}</div>`
  infoCard(captions[system],p.name,p.workshopNote,(openCore(state)?action('inspectCore','Inspect part','inspect'):action('openCore','Open core','core')))
 }else{
  let s=metrics(),p=state.core,ids=system==='power'?p.powers:[p[system]]
  panel.innerHTML=tabs(coreTabs,system)+`<div class="cards">${db.coreParts.filter(i=>i.slot===system).map(i=>{
    let fx=i.ashfallEffect,txt=fx.reachMm?'+'+fx.reachMm+' mm reach':fx.centreBonusMm?'+'+fx.centreBonusMm+' mm centre':fx.recoveryMs+' ms recovery'
    return `<button data-core="${i.id}" class="coreCard" aria-pressed="${ids.includes(i.id)}">${icon(system==='power'?'core':system)}${i.name}<small>${txt}</small></button>`
   }).join('')}</div>`
  infoCard('Legends &nbsp; / &nbsp; KOTOR II',s.base+' mm reach',system==='power'?'Fit up to two power crystals. Select a fitted crystal to remove it.':all[ids[0]].workshopNote,`<div class="row">${stat('Centre','+'+s.centre+' mm')}${stat('Recovery',s.recovery+' ms')}</div>`+(state.length?action('auto','Use core length','undo'):''))
 }
 view()
}
function lightUpdate(fit=false){
 family(state.hex,crimson(state.hex))
 const s=metrics()
 $('stats').innerHTML=stat('Hilt',s.mm+' mm')+stat('Mass',s.g+' g')+stat('Blade',s.reach+' mm')
 $('undo').disabled=!undo.length;$('redo').disabled=!redo.length
 document.documentElement.style.setProperty('--blade',state.hex)
 engine.update(state,s,fit)
 put('current',state)
}
function refresh(fit=false){
 $('name').textContent=state.name
 $('place').textContent=benches.find(a=>a[0]===state.scene)[1]
 for(let b of $('scenes').children)b.setAttribute('aria-pressed',b.dataset.scene===state.scene)
 lightUpdate(fit);renderPanel()
}
function editPart(k){
 slot=k;tab='parts';renderPanel()
 if(!openCore(state)&&engine.view.mode==='inspect'&&!engine.view.free&&document.body.classList.contains('customise'))engine.snap('inspect',slot)
}
function selectTab(id){
 tab=id
 if(id==='blade'&&!engine.view.on&&engine.view.ready)engine.ignite()
 else if(id==='blade'&&engine.view.on)engine.snap('blade')
 else if(id!=='blade'&&engine.view.mode==='blade')engine.snap('bench')
 if(id==='finishes'&&engine.view.mode==='inspect')scope=slot
 renderPanel()
}
$('deck').onclick=e=>{
 const b=e.target.closest('button')
 if(!b||!engine)return
 let d=b.dataset
 if(d.tab)selectTab(d.tab)
 if(d.pick){
  if(tab==='parts')editPart(d.pick)
  else {if(tab==='core'){system=d.pick;if(openCore(state)&&engine.view.mode==='inspect'&&sockets.includes(system))engine.snap('inspect',system)}else channel=d.pick;renderPanel()}
 }
 if(d.id){change(()=>state.shell[slot]=d.id,true)}
 if(d.paint)change(()=>{
  const ix=Number(d.paint)
  if(scope==='all'||channel==='wrap'){state[channel]=ix;for(let k of slots)if(state.bySlot[k])delete state.bySlot[k][channel]}
  else{state.bySlot[scope]??={};state.bySlot[scope][channel]=ix}
 })
 if(d.hue){
  const x=clone(state);x.hex=colours[d.hue]
  if(needsBleed(x)){openBond(x);return}
  if(!crimson(x.hex))delete x.bled
  change(()=>state=x);if(!engine.view.on&&engine.view.ready)engine.ignite()
 }
 if(d.core&&system==='kyber'&&state.core.kyber!==d.core&&crimson(state.hex)){
  const x=clone(state);delete x.bled;x.core.kyber=d.core;openBond(x);return
 }
 if(d.core)change(()=>{
  if(system!=='power'){state.core[system]=d.core;return}
  const a=state.core.powers
  if(a.includes(d.core))a.splice(a.indexOf(d.core),1)
  else if(a.length===2)notify('Remove a power crystal to free a socket')
  else a.push(d.core)
 },true)
 if(d.do==='inspectCore')engine.snap(engine.view.mode==='inspect'&&!engine.view.free?'bench':'inspect',system)
 if(d.do==='openCore')changeLayer(false)
 if(d.do==='inspect')engine.snap(engine.view.mode==='inspect'&&!engine.view.free?'bench':'inspect',slot)
 if(d.do==='restore')change(()=>Object.assign(state,{metal:0,trim:0,wrap:0,wear:50,lamp:0,bySlot:{}}))
 if(d.do==='auto')change(()=>state.length=0,true)
}
let activeInput
$('deck').oninput=e=>{
 const el=e.target,k=el.id
 if(k==='scope'){scope=el.value;renderPanel();return}
 if(!['wear','lamp','hex','length'].includes(k))return
 if(k==='hex'&&crimson(el.value)&&state.bled!==state.core.kyber)return
 if(activeInput!==el){remember();activeInput=el}
 if(k==='hex'){
  if(!engine.view.on&&engine.view.ready)engine.ignite()
  state.hex=el.value.toLowerCase()
  if(!crimson(state.hex))delete state.bled
  if(state.hex==='#000000')state.hex='#f1faff'
  $('hueLabel').textContent=state.hex.toUpperCase()
  for(let btn of panel.querySelectorAll('[data-hue]'))btn.setAttribute('aria-pressed',colours[btn.dataset.hue]===state.hex)
 }else{
  state[k]=Number(el.value)
  $(k+'Value').textContent=el.value+({wear:'%',lamp:'°',length:' mm'}[k])
 }
 lightUpdate(k==='length'&&engine.view.mode==='blade'?'now':false)
}
$('deck').onchange=e=>{
 activeInput=null
 if(e.target.id==='hex'&&crimson(e.target.value)&&state.bled!==state.core.kyber){
  const x=clone(state);x.hex=e.target.value;e.target.value=state.hex;openBond(x)
 }
}
$('scenes').innerHTML=benches.map(([k,n])=>`<button data-scene="${k}">${icon('landscape')}${n}${icon('check')}</button>`).join('')
function menu(open){$('scenes').hidden=!open;$('scene').setAttribute('aria-expanded',open)}
$('scene').onclick=()=>menu($('scenes').hidden)
$('scenes').onclick=e=>{let b=e.target.closest('button');if(b){change(()=>state.scene=b.dataset.scene);menu(false)}}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#scenes,#scene'))menu(false)})
$('undo').onclick=()=>history(undo,redo);$('redo').onclick=()=>history(redo,undo)
$('combat').onclick=()=>{
 if(document.body.classList.contains('customise'))$('custom').click()
 menu(false);$('notice').hidden=true;engine.battle()
}
$('test').onclick=()=>{
 if(document.body.classList.contains('customise'))$('custom').click()
 menu(false);$('notice').hidden=true;engine.test()
}
$('bench').onclick=()=>engine.snap()
$('clash').onclick=()=>engine.clash()
$('whole').onclick=()=>engine.snap('blade')
$('split').onclick=()=>{
 engine.cancel()
 change(()=>{state.layout={};state.light=true;state.closed=false})
 engine.snap('bench')
}
for(let k of ['top','show','room'])$(k).onclick=()=>engine.snap(k)
$('fit').onclick=()=>engine.fitChoice()
$('roll').onclick=()=>engine.rotate()
$('release').onclick=()=>engine.cancel()
$('seats').onclick=e=>{let b=e.target.closest('button');if(b)engine.choose(b.dataset.slot)}
$('custom').onclick=()=>{
 const open=document.body.classList.toggle('customise')
 $('custom').setAttribute('aria-pressed',open);$('custom').querySelector('span').textContent=open?'Done':'Customise'
 engine.cancel();if(open){if(openCore(state)&&tab==='parts')tab='core';if(!openCore(state)&&tab==='core')tab='parts';renderPanel()}
 engine.snap(engine.view.ready?'show':'bench',slot,0)
}
$('guide').onclick=()=>show('Working at the bench',`
 <p class="copy">Choose Kyber to change the crystal or read Lore. For crimson, hold Space and release within each gold band. You can turn off room shake at any time during the ritual.</p>
 <p class="copy">Fight enters the landing deck. Choose Crossfire for three waves of blaster attacks or Blade duel to face Veyra. Press Escape for controls.</p><p class="copy">Practice opens first-person practice. Aim with the mouse or arrow keys. Drag to swing, click or press Space to strike. Hold Shift or right-click to guard. T throws, I switches the blade, and R toggles the remote. Escape returns to your layout. Unfinished hilts use a temporary preview.</p>
 <p class="copy">The sliders beside the speaker open Workshop audio. Choose a recording, try it with Play, then Save WAV. Reset returns to automatic selection.</p>
 <p class="copy">Fit the lens, kyber crystal and cell to the open chassis. Select Fit hilt to bring out the six exterior pieces. Open core temporarily sets the shell aside so you can change the internals.</p>
 <p class="copy">Choose Meditate, then Focus. Guide the diamond into the ring with the mouse or arrow keys. On gold, tap Space or click to complete each breath and lock each part. Drifting out or missing a pulse releases only the current piece. On touchscreens drag to steer and tap to pulse. Guided mode lets you hold Space until gold, release for each breath, then hold to assemble. Switching modes restarts the ritual. Esc restores the previous layout.</p>
 <p class="copy">Drag a section to its highlighted socket and release when it turns green. Fit the six pieces in any order. To place one without dragging, click the piece, then click its socket or press F.</p>
 <p class="copy">You can also drag a tool to a gold socket to fit a part. The driver fits the emitter and switch, the wrench fits the neck and pommel, the pliers fit the chamber and the hammer taps the grip collar into place.</p>
 <p class="copy">Drag a tool elsewhere to reposition it. Press R to turn it. Click the inspection lamp to switch it on or off. The brass dial counts fitted pieces.</p>
 <p class="copy">Drag an empty area to orbit. Scroll to zoom, and right-drag to pan. In Explore, drag to look, use W A S D to move and Q or E to descend or rise. Esc returns to the bench.</p>
 <p class="copy">Click Customise to change parts, finishes and blade settings. Once all six sections are fitted, press I or click the switch to ignite. Drag in open space to hear swings. Press C or the starburst for a clash. Retract before pulling a section off. Reset returns all nine parts and tools to their starting positions.</p>
 <p class="copy">Save build keeps your layout. Open the name in the header to choose a preset, a save or a build file from the first builder.</p>`)

$('reset').onclick=()=>engine.snap(engine.view.on?'blade':'bench')
$('spin').onclick=()=>engine.turn()
$('ignite').onclick=()=>engine.ignite()
function audioControls(){
 const update=()=>{
  const b=$('audio');b.innerHTML=icon(muted?'mute':'sound')
  b.setAttribute('aria-pressed',!muted);b.title=muted?'Enable sound':'Mute sound';b.setAttribute('aria-label',b.title)
  $('hush').textContent=muted?'Sound off':'Sound on'
 }
 const toggle=()=>{muted=!muted;engine.mute(muted);put('muted',muted);update()}
 $('audio').onclick=toggle
 update();volume(load('volume',64)/100)
 if(muted)engine.mute(true)
 const unlock=e=>{if(!muted&&e.target.closest?.('#audio')==null)wake()}
 window.addEventListener('pointerdown',unlock,{capture:true})
 window.addEventListener('keydown',unlock,true)
 $('mix').onclick=()=>{
  show('Workshop audio',`<p class="copy">Auto matches recordings from your MP4 to the blade colour and movement. Pick a take to hear it or save a WAV. Imports and overrides last for this session. Reset returns to Auto.</p>
  ${slide('Volume','volume',load('volume',64),0,100,1,'%')}
  ${Object.entries(cues).map(([k,v])=>`<div class="mixline">
  <div>${v}${optionsFor(k).length>1?`<select data-take="${k}" aria-label="${v} recording"><option value="">Auto</option>${optionsFor(k).map(([id,name])=>`<option value="${id}" ${id===selected(k)?'selected':''}>${name}</option>`).join('')}</select>`:''}<small id="label-${k}">${esc(clipLabel(k))}</small></div>
  <button data-listen="${k}" class="btn">Play</button><button class="btn" data-savecue="${k}" title="Save ${v} as WAV">Save WAV</button><button class="btn" data-add="${k}">Import</button><input type="file" hidden accept="audio/*" id="sample-${k}"><button class="btn" data-clear="${k}">Reset</button></div>`).join('')}
  <p class="copy" id="audioStatus" role="status">Choose a short WAV, MP3 or another format your browser can play.</p>`)
  $('volume').oninput=e=>{let v=+e.target.value;volume(v/100);$('volumeValue').textContent=v+'%';put('volume',v)}
  for(const k in cues){
   modal.querySelector(`[data-listen="${k}"]`).onclick=()=>{if(muted)toggle();audition(k)}
   modal.querySelector(`[data-savecue="${k}"]`).onclick=async e=>{
    const b=e.currentTarget,msg=$('audioStatus')
    b.disabled=true;b.textContent='Saving…'
    try{
     const wav=await renderCue(k)
     download(wav,'.wav','Ashfall-'+cues[k])
     msg.textContent=cues[k]+' ready.'
    }catch(err){msg.textContent=err.message||'Unable to save this sound.'}
    finally{b.disabled=false;b.textContent='Save WAV'}
   }
   modal.querySelector(`[data-add="${k}"]`).onclick=()=>$('sample-'+k).click()
   const picker=modal.querySelector(`[data-take="${k}"]`)
   if(picker)picker.onchange=()=>{selectTake(k,picker.value);$('label-'+k).textContent=clipLabel(k);if(muted)toggle();audition(k)}
   const loadAudio=async file=>{
    if(!file&&picker){selectTake(k,'');picker.value=''}
    try{await sample(k,file);if(!$('label-'+k))return
     $('label-'+k).textContent=clipLabel(k)
     $('audioStatus').textContent=file?'Clip ready. Press Play to check it.':'Original cue restored.'
    }catch(err){if($('audioStatus'))$('audioStatus').textContent=err.message||'Choose another audio file.'}
   }
   $('sample-'+k).onchange=e=>{const file=e.target.files[0];e.target.value='';if(file)loadAudio(file)}
   modal.querySelector(`[data-clear="${k}"]`).onclick=()=>loadAudio(null)
  }
 }
 return toggle
}
function changeLayer(closed){
 if(closed&&!completeCore(state)){notify('Fit all three core parts first');return}
 engine.cancel()
 change(()=>{state.closed=closed})
 tab=closed?'parts':'core';system='kyber'
 renderPanel()
 engine.snap('bench')
}
$('forward').onclick=()=>changeLayer(true)
$('reopen').onclick=()=>changeLayer(false)
function guided(){
 meditation({engine,load,put,toggleSound:audioControls(),complete:()=>{
  engine.cancel()
  change(()=>{state.closed=true;for(let k of keys)state.layout[k]='fit'},'now')
  tab='parts';clickSound('end');notify('Assembly complete · Press I to ignite')
 }})
}
$('expand').onclick=()=>{let wide=document.body.classList.toggle('wide');$('expand').innerHTML=icon(wide?'shrink':'expand');$('expand').title=wide?'Show controls':'Hide controls';$('expand').setAttribute('aria-label',$('expand').title)}

const modal=$('dialog')
function show(title,contents){
 modal.innerHTML=`<button class="tool close" aria-label="Close">${icon('close')}</button><h2>${title}</h2>${contents}`
 modal.querySelector('.close').onclick=()=>modal.close()
 if(!modal.open)modal.showModal()
}
$('archive').onclick=()=>{
 const stone=$('formation').textContent.split('  /')[0]
 show('The kyber archive',`<div class="libraryLore">
 <section><small>The Gathering · Ilum</small>
 <p>Two younglings could walk into the same ice cave and find different trials waiting. In the Gathering, the test was personal. A crystal that looked like ice to everyone else could call to one seeker through the Force.</p>
 <p>Kyber can take on a colour as that bond forms. Blue, green, violet and yellow are all possible. A colour alone cannot tell you what kind of Jedi carried it.</p></section>
 <section><small>The chamber</small>
 <p>The cell supplies power. The crystal focuses it. Alignment matters, which is why the keepers seat the lens, cell and kyber on an open rail before closing the sleeves over them.</p></section>
 <section><small>Bleeding · Crimson</small>
 <p>A dark-side wielder can pour anger and pain into a crystal until the bond gives way. The crystal resists. It may answer with a vision, throw the wielder back or fracture under the strain. A successful bleeding turns the stone red.</p>
 <p>In the Ashfall ritual, each memory brings the crystal closer to breaking. Release in the gold band three times. A red blade carries the mark of what happened to its stone.</p></section>
 <section><small>Healing · White</small>
 <p>Corruption can be undone. Healing a bled crystal can leave it white. The workshop’s white stones have already been through that healing.</p></section>
 <section class="ashRecord"><small>Ashfall · From the ferry log</small>
 <p>“Three ferries came back with their lamps burning. The fourth had no lamp, so I counted by the sound of the engines. There were four.”</p>
 <p>The fourth mark on the hilt is for the pilot the other keepers left off the roll. This is the memory the stone shows you at the last gate.</p>
 <p><b>${esc(stone)}</b> &nbsp; ${esc($('tale').textContent)}</p></section>
 <footer>The ferry log, cuts and three trials are original to Ashfall. The Gathering, bleeding and healing draw on the Star Wars stories. Reading notes are in the project source.</footer></div>`)
}


function library(){
 let list=(s,i,sub,pref)=>`<button class="load" data-${pref}="${i}" style="--t:${s.hex}"><b></b><span>${esc(s.name)}<small>${sub}</small></span></button>`
 show('Builds',`<p class="copy">Presets keep your current bench. Saved builds restore their own scene. Use Undo to return to the previous design.</p>
 <small class="over">Workshop presets</small>
 <div class="list">${db.presets.map((p,i)=>list(fresh(p),i,p.id==='solstice'?'Ashfall · Silver & gold':i?db.archive.find(a=>a.presetId===p.id).character+' · inspired':'Ashfall original','preset')).join('')}</div>
 <hr><div class="row between"><small class="over">Saved on this device</small><button class="btn" id="import">Open build file</button></div>
 ${saved.length?`<div class="list">${saved.map((s,i)=>list(s,i,metrics(s).mm+' mm · '+metrics(s).g+' g','saved')).join('')}</div>`:'<p class="copy">Use Save build to start your collection.</p>'}
 <hr><p class="copy">${db.story.premise}</p>`)
 $('import').onclick=()=>$('upload').click()
 modal.querySelectorAll('[data-preset]').forEach(el=>el.onclick=()=>showBuild(fresh(db.presets[+el.dataset.preset],state.scene)))
 modal.querySelectorAll('[data-saved]').forEach(el=>el.onclick=()=>showBuild(saved[+el.dataset.saved]))
}
$('build').onclick=library
$('upload').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 e.target.value=''
 try{
  if(f.size>50000)throw Error()
  const draft=migrate(JSON.parse(await f.text()))
  if(!valid(draft))throw Error()
  showBuild(draft)
 }catch{modal.close();notify('Choose a valid Ashfall build file (.json)')}
}
function filename(name){return name.replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'')||'Ashfall'}
function download(blob,suffix,name=state.name){
 const a=document.createElement('a'),url=URL.createObjectURL(blob)
 a.href=url;a.download=filename(name)+suffix;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
$('photo').onclick=async()=>{download(await engine.photo(),'.png');notify('Photo saved')}
$('save').onclick=()=>{
 show('Save build',`<p class="copy">Keep a named copy in this browser. Download a build file to reopen it on a different device or after clearing browser data.</p>
 <form class="row" id="form"><input id="label" aria-label="Build name" type="text" maxlength="48" required value="${esc(state.name)}"><button class="primary" type="submit">${icon('save')} Save locally</button></form>
 <p id="savedMsg" class="copy"></p><hr>
 <div class="row"><button id="json" class="btn">${icon('file')} Build file · JSON</button>
 <button id="model" class="btn">${icon('file')} 3D model · GLB</button></div>
 <p class="copy" id="exportMsg">The GLB assembles the three internal parts, six sections and animated blade. Use the build file to reopen the workbench with loose pieces and tools.</p>`)
 const read=()=>({...clone(state),name:$('label').value.trim()||state.name})
 $('form').onsubmit=e=>{
  e.preventDefault()
  let s=read(),base=s.name
  let i=2
  while(saved.some(x=>x.name===s.name))s.name=base.slice(0,42)+' ('+(i++)+')'
  if(!put('builds',[s,...saved])){$('savedMsg').textContent='Local storage is unavailable. Use Build file to keep a copy.';return}
  saved.unshift(s);state.name=s.name;refresh();modal.close();notify('Saved '+state.name)
 }
 $('json').onclick=()=>{let s=read();download(new Blob([JSON.stringify(s,null,2)],{type:'application/json'}),'.ashfall.json',s.name)}
 $('model').onclick=async()=>{
   const b=$('model'),msg=$('exportMsg'),s=read()
   b.disabled=true;msg.textContent='Preparing fitted geometry and finishes…'
   try{download(await exportModel(engine.file,s,metrics(s)),'.glb',s.name);msg.textContent='3D model saved.'}
   catch(err){console.error(err);msg.textContent='The model export failed. You can still save the build file.'}
   b.disabled=false
 }
 $('label').select()
}
window.addEventListener('keydown',e=>{
 if(!engine||!$('arena').hidden||!$('trial').hidden||!$('origin').hidden||!$('ritual').hidden||modal.open||e.repeat||e.target.matches('input,select,textarea'))return
 if(e.key==='Escape'){
  if(!$('scenes').hidden)menu(false)
  else if(document.body.classList.contains('wide'))$('expand').click()
  else engine.snap()
 }
 if(e.metaKey||e.ctrlKey){
  if(e.code==='KeyZ'){e.preventDefault();$(e.shiftKey?'redo':'undo').click()}
  return
 }
 if(e.code==='KeyC'){engine.clash()}
 if(e.code==='KeyI'){e.preventDefault();engine.ignite()}
})
async function loadStage(){
 document.querySelector('main').inert=true;$('deck').inert=true;document.querySelector('header').inert=true
 engine=await stage((k,arg)=>{
  if(k==='part'){if(sockets.includes(arg)){system=arg;tab='core'}else{slot=arg;tab='parts'}if(document.body.classList.contains('customise'))renderPanel()}
  else if(k==='note')notify(arg)
  else if(k==='selection'){focusInfo=arg;if(engine)paintAssembly(engine.view)}
  else if(k==='lamp')change(()=>state.light=state.light===false)
  else if(k==='place')change(()=>{
   state.layout??={}
   if(arg.pose)state.layout[arg.key]=arg.pose
   else delete state.layout[arg.key]
  })
  else view()
 })
 const initial=clone(state)
 if(needsBleed(state))state.hex=colours.blue
 guided();refresh('now');engine.resize();document.querySelector('main').inert=false
 $('deck').inert=false;document.querySelector('header').inert=false
 $('loading').hidden=true;$('view').dataset.ready='1'
 openBond=bond({engine,get:()=>state,commit:s=>{change(()=>{state=clone(s)},'now');engine.snap(engine.view.ready?'show':'bench')},hush:()=>$('audio').click()})
 openBond(initial,true)
}
loadStage().catch(e=>{console.error(e);$('loading').textContent='Open the file in a current desktop browser with WebGL 2 enabled.'})
