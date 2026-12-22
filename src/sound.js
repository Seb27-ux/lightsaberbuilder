import {recording,recordingLabel,setFamily,choose} from './takes.js'
export const cues={ignition:'Ignition',retract:'Power down',hum:'Blade hum',intense:'Intense hum',throw:'Throw',return:'Return',deflect:'Deflection',movement:'Light swing',heavy:'Heavy swing',clash:'Clash',force:'Force lift',focus:'Meditation',pulse:'Focus pulse',crystal:'Kyber lock',thread:'Twist',fit:'Coupling'}
function instruments(offline=null){
let ac,out,drive,air,bed,drone,rumble,source,forceSource,space
let active=false,silent=false,lastSwipe=-1,gain=.64,field=0
const clips=new Map(),voices=[]
let brightLoop,high,low
const take=(id,step=false)=>clips.get(id)?.audio||(!offline&&ac?recording(ac,id,step):null)
function family(hex,red){if(setFamily(hex,red))resync()}
function selectTake(id,key){choose(id,key);clips.delete(id);resync()}
let throwBus
function stopThrow(){
 if(throwBus)sweep(throwBus.gain,0,.025)
 throwBus=null
}
function accent(id){
 if(silent||!ac)return
 if(id==='throw'||id==='return'){
  stopThrow();throwBus=bus(space);play(id,5,throwBus)
 }else play(id)
}
function pressure(x){
 if(!ac||!high||!low)return
 sweep(high.gain,.86*x,.058);sweep(low.gain,1-.82*x,.058)
}
const time=()=>ac.currentTime
const clamp=x=>Math.max(0,Math.min(1,x))
function bus(target,x=1){
 const o=ac.createGain();o.gain.value=x;o.connect(target);return o
}
function sweep(p,val,t=.04){p.cancelScheduledValues(time());p.setTargetAtTime(val,time(),t)}
function loop(buffer,target){
 const b=ac.createBufferSource();b.buffer=buffer;b.loop=true;b.connect(target);b.start();return b
}
function randNoise(seconds){
 const b=ac.createBuffer(1,ac.sampleRate*seconds,ac.sampleRate),a=b.getChannelData(0)
 for(let j=0;j<a.length;j++)a[j]=2*Math.random()-1
 return b
}
function oscillator(f,w,target,vol){
 const o=ac.createOscillator();o.frequency.value=f;o.type=w;o.connect(bus(target,vol));o.start();return o
}
function filter(target,hz,q=1,mode='lowpass'){
 const f=ac.createBiquadFilter();f.type=mode;f.frequency.value=hz;f.Q.value=q;f.connect(target);return f
}
function wake(){
 if(!window.AudioContext&&!offline)return
 if(ac){if(!offline&&ac.state==='suspended'&&!silent)ac.resume().catch(()=>{});return}
 ac=offline||new AudioContext()
 const limiter=ac.createDynamicsCompressor()
 limiter.threshold.value=-12;limiter.knee.value=10;limiter.ratio.value=6;limiter.attack.value=.003;limiter.release.value=.126
 limiter.connect(ac.destination);out=bus(limiter,silent?0:gain*.72)
 space=bus(out)
 const impulse=ac.createBuffer(2,Math.floor(ac.sampleRate*1.57),ac.sampleRate)
 for(let c=0;c<2;c++){
  let a=impulse.getChannelData(c)
  for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/a.length,3.7)*(i<ac.sampleRate*.019?.06:1)
 }
 const verb=ac.createConvolver();verb.buffer=impulse;space.connect(verb);verb.connect(bus(out,.16))
 air=randNoise(3)
 drive=bus(space,0);low=bus(drive);high=bus(drive,0);bed=bus(low)
 const motor=filter(bed,773,1.72)
 oscillator(2.07,'sine',motor.frequency,69)
 oscillator(.64,'sine',motor.frequency,40)
 const buzz=filter(bus(bed,.35),1370,4.6,'bandpass')
 oscillator(60.09,'sawtooth',buzz,.31)
 oscillator(.81,'sine',buzz.frequency,345)
 const ripple=bus(bed,.17)
 oscillator(120.2,'sine',ripple.gain,.059)
 loop(air,filter(ripple,1520,2.34,'bandpass'))
 for(let [freq,wave,v] of [[59.94,'sawtooth',.19],[90.1,'triangle',.205],[119.76,'sine',.275],[122.02,'sawtooth',.083],[238.9,'sine',.077],[359.6,'triangle',.05]]){
  const o=oscillator(freq,wave,motor,v)
  oscillator(1.2+Math.random()*.26,'sine',o.detune,4.6)
  voices.push(o)
 }
 loop(air,filter(bus(bed,.04),1700,.96,'bandpass'))
 drone=bus(space,0);rumble=bus(drone)
 oscillator(42.14,'sine',rumble,.24)
 oscillator(43.08,'triangle',rumble,.16)
 oscillator(85.7,'sine',rumble,.11)
 oscillator(127.8,'triangle',rumble,.079)
 loop(air,filter(bus(rumble,.38),187,1.1,'lowpass'))
 loop(air,filter(bus(rumble,.073),600,1.7,'bandpass'))
 oscillator(.23,'sine',rumble.gain,.086)
 resync()
}
function resync(){
 if(!ac)return
 if(source)source.stop()
 if(forceSource)forceSource.stop()
 if(brightLoop)brightLoop.stop()
 const a=take('hum'),b=take('intense')
 source=a?loop(a,bus(low,1.19)):null
 brightLoop=b?loop(b,bus(high,1.22)):null
 forceSource=clips.has('force')?loop(clips.get('force').audio,bus(drone,.67)):null
 bed.gain.value=source?0:1;rumble.gain.value=forceSource?0:1
 sweep(drone.gain,field);sweep(drive.gain,active?.55:0)
}
function note(from,to,duration,level,delay=0,wave='sine',attack=.013,target=space){
 const o=ac.createOscillator(),g=bus(target,0),t=time()+delay
 o.type=wave;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+duration)
 g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(level,t+attack);g.gain.exponentialRampToValueAtTime(.00001,t+duration)
 o.connect(g);o.start(t);o.stop(t+duration+.02)
}
function wind(from,to,d,amp,delay=0,peak=.1){
 const b=ac.createBufferSource(),t=time()+delay
 b.buffer=air
 let g=bus(space,0),f=filter(g,from,1.14,'bandpass')
 f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+d)
 g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(amp,t+peak*d);g.gain.exponentialRampToValueAtTime(.00001,t+d)
 b.connect(f);b.start(t,Math.random()*.42);b.stop(t+d+.02)
}
function play(id,limit=12,target=space){
 const audio=take(id,true);if(!audio)return false
 const b=ac.createBufferSource(),g=bus(target,clips.has(id)?.7:1.14)
 b.buffer=audio;b.connect(g);b.start()
 if(b.buffer.duration>limit){g.gain.setTargetAtTime(0,time()+limit-.18,.05);b.stop(time()+limit)}
 return true
}
// A swept source drives several resonances in parallel. The pitch envelope
// and the resonant bands travel independently, like a motor heard through a tube.
function contour(param,t,points,pitch=1){
 for(const [i,[at,value]] of points.entries()){
  if(i===0)param.setValueAtTime(value*pitch,t+at)
  else param.exponentialRampToValueAtTime(Math.max(.00001,value*pitch),t+at)
 }
}
function layer(target,kind,levels,trajectory,resonance=0,start=0,transpose=1){
 const t=time()+start,d=levels.at(-1)[0],g=bus(target,0)
 contour(g.gain,t,levels)
 let o
 if(kind==='noise'){
  o=ac.createBufferSource();o.buffer=air;o.loop=true
  const f=filter(g,250,resonance,'bandpass')
  contour(f.frequency,t,trajectory,transpose)
  o.connect(f);o.start(t,Math.random()*1.41)
 }else{
  o=ac.createOscillator();o.type=kind
  contour(o.frequency,t,trajectory,transpose)
  o.connect(g);o.start(t)
 }
 o.stop(t+d+.016)
 return o
}
function electrical(target){
 const shaper=ac.createWaveShaper(),n=1024
 shaper.curve=Float32Array.from({length:n},(_,i)=>.71*Math.tanh(3.1*(2*i/(n-1)-1)))
 shaper.oversample='2x'
 shaper.connect(filter(target,3100,.42))
 return shaper
}
let bladeBus=null
function blade(on){
 // A rapid reversal should cut off the previous attack, including a custom take.
 if(bladeBus)sweep(bladeBus.gain,0,.019)
 const dest=bladeBus=bus(space)
 if(play(on?'ignition':'retract',4,dest))return
 const throat=electrical(dest),jitter=1+Math.random()*.024-.012
 const arc=on?[[0,55],[.025,240],[.061,184],[.218,129],[.461,120.1],[.79,119.94]]
             :[[0,121],[.045,145],[.145,118],[.308,77],[.46,46],[.75,33]]
 const body=on?[[0,.0001],[.016,.13],[.035,.31],[.117,.216],[.38,.124],[.55,.064],[.86,.00001]]
             :[[0,.001],[.023,.16],[.12,.19],[.285,.138],[.427,.065],[.663,.00001]]
 for(const [ratio,power,wave,lag] of [[.5,.96,'triangle',.007],[1,.81,'sawtooth',0],[1.019,.43,'sawtooth',.011],[1.505,.53,'triangle',.005],[2.005,.33,'triangle',.008]]){
  layer(throat,wave,body.map(([t,v])=>[t,v*power]),arc,0,lag,ratio*jitter)
 }
 const breath=on?[[0,.0001],[.008,.26],[.036,.77],[.137,.66],[.289,.38],[.519,.16],[.91,.0001]]
                :[[0,.0001],[.025,.22],[.124,.54],[.238,.67],[.37,.45],[.51,.11],[.76,.0001]]
 const throatHz=on?[[0,330],[.024,1950],[.061,3260],[.152,1400],[.33,663],[.573,345],[.72,238]]
                  :[[0,2210],[.104,1730],[.262,920],[.357,428],[.51,169],[.74,92]]
 layer(dest,'noise',breath,throatHz,1.6)
 layer(throat,'noise',breath,throatHz,2.75,.012,.38)
 layer(dest,'noise',breath.map(([t,v])=>[t,v*.49]),throatHz,1.09,.017,2.13)
 if(on){
  // Contact spit, the fast rising edge and a short bass impact.
  layer(dest,'noise',[[0,.001],[.002,.52],[.012,.29],[.061,.001]],[[0,6800],[.024,3100],[.06,800]],.7)
  layer(dest,'triangle',[[0,.0001],[.019,.12],[.062,.061],[.218,.0001]],[[0,267],[.037,1330],[.118,639],[.21,466]],0,.005)
  layer(dest,'sine',[[0,.001],[.028,.32],[.156,.13],[.47,.0001]],[[0,162],[.067,75],[.23,58],[.38,48]])
  layer(dest,'noise',[[0,.001],[.121,.45],[.34,.21],[.62,.0001]],[[0,135],[.189,380],[.461,183]],2.4)
 }else{
  layer(dest,'triangle',[[0,.001],[.06,.093],[.28,.123],[.465,.032],[.66,.0001]],[[0,348],[.063,421],[.214,279],[.372,142],[.649,61]])
  layer(dest,'sine',[[0,.0001],[.278,.141],[.351,.211],[.63,.0001]],[[0,111],[.285,97],[.461,48],[.64,34]])
  layer(dest,'noise',[[0,.001],[.006,.35],[.024,.16],[.148,.0001]],[[0,2920],[.079,540],[.139,244]],.9,.388)
  note(176,56,.21,.17,.397,'triangle',.009,dest)
 }
}
function swing(fast,speed=.54,direction=1){
 const id=fast?'heavy':'movement'
 const pan=ac.createStereoPanner(),t=time(),d=fast?.44:.65
 pan.pan.setValueAtTime(-.68*direction,t);pan.pan.linearRampToValueAtTime(.68*direction,t+d*.8)
 pan.connect(space)
 if(play(id,1.7,pan))return
 const hz=1+speed*.33+Math.random()*.048
 const env=[[0,.0001],[d*.18,.12],[d*.37,.46],[d*.48,.57],[d*.69,.22],[d,.0001]]
 const sweepHz=[[0,216],[d*.28,fast?1670:976],[d*.44,672],[d*.71,310],[d,112]]
 layer(pan,'noise',env,sweepHz,1.15,0,hz)
 layer(pan,'noise',env.map(([t,x])=>[t,x*.56]),sweepHz,1.61,0,hz*2.07)
 const main=filter(pan,1160,1.4)
 for(const [ratio,w,a] of [[.5,'sine',.366],[1,'sawtooth',.239],[1.506,'triangle',.18],[2.02,'sine',.112]]){
  layer(main,w,env.map(([t,x])=>[t,x*a]),[[0,123],[d*.29,fast?238:165],[d*.44,154],[d*.62,82],[d,109]],0,0,hz*ratio)
 }
}
function impact(){
 if(play('clash',2.5))return
 const k=.92+.16*Math.random()
 const crunch=electrical(space)
 for(const [freq,v] of [[410,.85],[2180,.73],[5730,.56],[9100,.26]]){
  layer(freq<1000?crunch:space,'noise',[[0,.0001],[.002,v],[.018,.61*v],[.069,v*.38],[.171,.14*v],[.46,.0001]],[[0,freq*1.32],[.07,freq],[.35,freq*.3]],1.05,0,k)
 }
 note(261,43,.35,.45,0,'sine',.007,crunch)
 for(let i=0;i<11;i++){
  const delay=.017+i*.017+Math.random()*.012
  note(405+i*103,86+i*37,.087,.098,delay,'sawtooth',.002,crunch)
  wind(7020,790,.048,.37/(1+.13*i),delay,.068)
 }
 for(const [n,f] of [510,827,1347,2182,3361,4673].entries())
  note(f*k, .91*f*k,1.1+n*.062,.098/(1+n*.42),n*.003,'sine',.003)
}
let lastHit=-1
function clash(){
 if(!ac||silent||!active||time()-lastHit<.26)return
 lastHit=time();impact()
 sweep(drive.gain,.19,.018);drive.gain.setTargetAtTime(.56,time()+.129,.093)
}
function sound(on){
 active=on
 if(!on)pressure(0)
 if(silent&&!ac)return
 wake();if(!ac)return
 sweep(drive.gain,on?.56:0,on?.163:.079)
 if(!silent)blade(on)
}
function mute(val,on){
 silent=val;active=on
 if(!val)wake()
 if(ac){sweep(out.gain,silent?0:gain*.72,.017);sweep(drive.gain,active?.55:0)}
}
function volume(val){gain=val;if(ac&&!silent)sweep(out.gain,gain*.72,.02)}
function visibility(){if(ac){if(document.hidden)ac.suspend();else if(!silent)ac.resume()}}
function swish(amount,direction=1){
 if(!ac||silent||!active||amount<.45)return
 const speed=clamp(amount/78)
 pressure(speed*.81);low.gain.setTargetAtTime(1,time()+.12,.13);high.gain.setTargetAtTime(0,time()+.12,.13)
 if(source)source.playbackRate.setTargetAtTime(1+speed*.19,time(),.04)
 if(source)source.playbackRate.setTargetAtTime(1,time()+.10,.11)
 for(const o of voices){
  sweep(o.detune,speed*361,.036)
  o.detune.setTargetAtTime(-76*speed,time()+.078,.048)
  o.detune.setTargetAtTime(0,time()+.17,.074)
 }
 if(amount<3||time()-lastSwipe<.33)return
 lastSwipe=time()
 swing(speed>.55,speed,direction)
}
function currentForce(x){field=x;if(ac)sweep(drone.gain,x,.14)}
function clickSound(id='fit'){
 if(silent||!ac)return
 if(['thread','fit','crystal','pulse'].includes(id)&&play(id,2.2))return
 if(id==='thread'){
  wind(640,180,.38,.215,.0,.42)
  for(let i=0;i<6;i++){
   const t=.026+i*.036+i*i*.003
   wind(4300,590,.042,.095+i*.018,t,.091);note(614-i*33,197,.076,.048,t,'triangle',.003)
  }
 }else if(id==='slip'){
  wind(1560,171,.43,.11)
  note(274,111,.52,.109,.01,'triangle',.036)
 }else if(id==='pulse'){
  note(587,587,.59,.103,.005,'sine',.014)
  note(880,882,.68,.066,.038,'sine',.019)
  wind(1550,3100,.11,.048,0,.19)
 }else if(id==='focus'||id==='exhale'){
  if(id==='focus'&&play('focus',3.1))return
  wind(id==='focus'?140:1040,id==='focus'?1080:244,2.43,.089,.0,.45)
  for(let i of [1,1.501,2.003])note(196*i,196.7*i,3.8,.058/i,.08*i,'sine',.41)
 }else if(id==='lift'){wind(202,1270,.34,.14);note(187,312,.19,.06)}
 else if(id==='crystal'||id==='end'||id==='lens'){
  for(let [i,f] of (id==='crystal'?[584,880,1172,1756]:id==='end'?[196,294,392,588,782]:[697,1394,2190]).entries())note(f*1.02,f,1.82,.104/(1+i*.42),.048*i,'sine',.027)
  wind(3650,480,.22,.13)
 }else{
  const low=id==='cell'?78:id==='drop'?126:177
  wind(2160,432,.13,.26,.003,.035);note(low*1.46,low*.9,.28,.27,.003,'triangle',.004)
  for(let i of [1,1.31,2.115])note(low*i*4,low*i*3,.16,.046,i*.008)
  if(id!=='drop')wind(4810,1360,.071,.27,.091,.08)
 }
}
function audition(id){
 wake();if(!ac)return
 if(take(id)){play(id,['hum','intense'].includes(id)?2.2:5);return}
 if(['retract','ignition'].includes(id))blade(id==='ignition')
 else if(id==='hum'){sweep(drive.gain,.56);drive.gain.setTargetAtTime(active?.55:0,time()+1.6,.09)}
 else if(id==='force'){sweep(drone.gain,.93);drone.gain.setTargetAtTime(field,time()+1.7,.18)}
 else if(id==='movement'||id==='heavy')swing(id==='heavy',id==='heavy'?.93:.33)
 else if(id==='clash')impact()
 else clickSound(id)
}
async function sample(id,file){
 if(!file){clips.delete(id);resync();return}
 wake()
 if(!ac||file.size>14000000)throw Error('Choose an audio clip under 14 MB.')
 let audio=await ac.decodeAudioData(await file.arrayBuffer())
 if(audio.duration<.065||audio.duration>60)throw Error('Use a clip between 0.1 and 60 seconds.')
 clips.set(id,{audio,name:file.name});resync()
}
function clipLabel(id){return clips.get(id)?.name||recordingLabel(id)||'Synthesised'}


function combat(kind){
 if(!ac||silent)return
 if(kind==='shot'){
  note(1610,67,.23,.32,0,'sawtooth',.002)
  note(373,46,.32,.36,.014,'triangle',.003)
  wind(3900,430,.17,.29,0,.036)
 }else if(kind==='hit'||kind==='hurt'){
  const low=kind==='hit'?167:106
  note(low,34,.41,.63,0,'sine',.003);note(low*1.4,63,.22,.31,.016,'triangle',.005)
  wind(1290,76,.43,.43,.0,.025);wind(3710,493,.11,.19,.004,.12)
 }else if(kind==='step'){
  note(115,62,.17,.12,0,'triangle',.013);wind(671,136,.12,.15,0,.1)
 }else if(kind==='shove'){
  wind(86,1611,.41,.44,0,.24);note(187,32,.77,.48,0,'triangle',.09)
 }else if(kind==='sweep'){
  wind(1230,170,.34,.19);note(179,95,.26,.14,0,'sawtooth',.045)
 }else if(kind==='warn'){
  note(394,295,.19,.12,0,'triangle',.009);note(720,460,.21,.054,.071,'sine')
 }
}

function soundBed(){sweep(drive.gain,.56)}
return {take,family,pressure,accent,stopThrow,combat,selectTake,soundBed,wake,sound,mute,volume,visibility,swish,clash,currentForce,clickSound,audition,sample,clipLabel,clips}
}
const live=instruments()
export const {family,pressure,accent,stopThrow,combat,selectTake,wake,sound,mute,volume,visibility,swish,clash,currentForce,clickSound,audition,sample,clipLabel}=live
// The export runs in its own audio graph. Muting or previewing while saving
// cannot leak the live blade hum or the user's other sounds into the recording.
export async function renderCue(id){
 live.wake()
 const take=live.take(id)
 if(take)return wave(take)
 const duration={hum:4.8,force:5,focus:4.6,ignition:2.3,retract:2.2,movement:1.88,heavy:1.88,clash:2.7,thread:1.48,fit:1.24,crystal:2.94,pulse:1.47}[id]
 const rate=44100,ctx=new OfflineAudioContext(2,Math.ceil(duration*rate),rate)
 const kit=instruments(ctx)
 kit.wake()
 if(id==='hum')kit.soundBed()
 else if(id==='force')kit.currentForce(.94)
 else kit.audition(id)
 const buffer=await ctx.startRendering()
 return wave(buffer,true,id==='hum'||id==='force')
}
function wave(buffer,level=false,seam=false){
 const rate=buffer.sampleRate,ch=Math.min(2,buffer.numberOfChannels)
 const data=Array.from({length:ch},(_,i)=>buffer.getChannelData(i))
 const first=seam?Math.round(.99*rate):0,count=buffer.length-first,fade=seam?Math.round(.26*rate):0
 const array=new ArrayBuffer(44+count*2*ch),v=new DataView(array)
 const word=(n,x)=>v.setUint16(n,x,true),dword=(n,x)=>v.setUint32(n,x,true)
 const name=(n,text)=>{for(let j=0;j<text.length;j++)v.setUint8(n+j,text.charCodeAt(j))}
 name(0,'RIFF');dword(4,array.byteLength-8);name(8,'WAVEfmt ');dword(16,16);word(20,1);word(22,ch)
 dword(24,rate);dword(28,rate*ch*2);word(32,ch*2);word(34,16);name(36,'data');dword(40,count*ch*2)
 let peak=.0001
 if(level)for(const a of data)for(let i=first;i<a.length;i++)peak=Math.max(peak,Math.abs(a[i]))
 const scale=level?.81/peak:1
 for(let i=0;i<count;i++){
  const t=fade?Math.max(0,(i-count+fade)/fade):0
  const w=(1-Math.cos(Math.PI*t))*.5
  const tail=level&&!seam?Math.min(1,(count-i-1)/(.06*rate)):1
  for(let j=0;j<ch;j++){
   const a=data[j],y=w>0?a[first+i]*(1-w)+a[first+i-count]*w:a[first+i]
   v.setInt16(44+2*(i*ch+j),Math.round(32767*Math.max(-1,Math.min(1,y*scale*tail))),true)
  }
 }
 return new Blob([array],{type:'audio/wav'})
}
