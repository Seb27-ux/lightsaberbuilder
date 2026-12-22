import {group,cyl,ring,hoop,box,bolt,label,pi,batch,shade,line,glow,pipe} from './objects.js'
export const sockets=['lens','kyber','cell']
export const captions={lens:'Focusing lens',kyber:'Kyber crystal',cell:'Power cell'}
export const housing={lens:'neck',kyber:'chamber',cell:'grip'}
export const loose=[[-74,49,.24],[-11,50,-.22],[64,50,.07]]
export const openCore=s=>!s.closed
export const completeCore=s=>sockets.every(k=>s.layout?.[k]==='fit')
export function setup(scene,m){
 const table=group(scene)
 for(const [i,slot] of sockets.entries()){
  const [x,z]=loose[i],w=[53,59,86][i]
  const g=group(table,x,.42,z)
  box(g,m.steel,0,0,0,w,.78,47, .36)
  box(g,m.ochre,0,.4,0,w-1.4,.21,45.3)
  box(g,m.black,0,.52,0,w-2.1,.2,44.44)
  box(g,m.leather,0,.74,-3.8,w-5,.43,31,.19)
  for(let s of [-1,1])for(let h of [-1,1])bolt(g,m,s*(w/2-3.3),1,18.9*h,1.07)
  for(let s of [-1,1])box(g,m.brass,s*(w/2-2.23),.93,-4.6,.55,.48,11)
  box(g,m.slate,0,.73,12.56,w-6,.42,.43)
  label(g,['01  /  LENS','02  /  KYBER','03  /  CELL'][i],0,1.,16.8,37.2,5.66,'#f9dc94')
  box(g,m.run,-w/2+6.66,.94,16.86,1.32,.42,1.62)
  shade(table,x,z,w*1.47,69,.75,.46)
 }
 batch(table)
 // The core runs through the two outer supports. The spring jaws sit below the seats.
 const track=group(scene,0,44,-34)
 let last=''
 function sync(pieces){
  const hash=pieces.map(s=>s.seat.x).join(',')
  if(last===hash)return
  last=hash
  track.traverse(o=>o.geometry?.dispose());track.clear()
  const ringAt=(x,r,h,mat,inner=r)=>{
   const o=cyl(track,mat,x,0,0,r,h,inner,56);o.rotation.z=-pi/2
   return o
  }
  const tube=(a,b,r,mat)=>ringAt((a+b)/2,r,b-a,mat)
  const [l,k,c]=pieces.map(s=>s.seat.x)
  const first=l-11.8,end=c+43.8
  for(let sign of [-1,1]){
   const z=sign*6.1
   box(track,m.steel,(first+end)*.5,-10.85,z,end-first,1.4,1.7,.35)
   box(track,m.brass,(first+end)*.5,-10.76,z+sign*.86,end-first-1,.57,.29,.1)
   line(track,m.ochre,[first,-11.53,z],[end,-11.53,z],.28)
   for(let i=0;i<10;i++)box(track,m.silver,first+8+i*(end-first-16)/9,-10.97,z,3.1,1.67,1.92,.29)
  }
  const rests=[[first,l-6.8],[l+6.8,k-12.5],[k+12.5,c-31],[c+31,end]]
  for(let [a,b] of rests){
   tube(a,b,8.36,m.black)
   let w=b-a
   for(let e of [-1,1]){
    let x=e<0?a+1.33:b-1.33
    ringAt(x,11.47,2.59,m.silver);ringAt(x,11.65,.74,m.brass)
    ringAt(x+e*1.21,6.92,.56,m.ochre)
    ringAt(x+e*1.35,4.42,.57,m.void)
    ringAt(x+e*1.4,2.21,.24,m.cyan)
    for(let q=0;q<9;q++){
     const u=q*Math.PI*2/9
     let obj=box(track,m.black,x,11.51*Math.sin(u),11.51*Math.cos(u),1.62,1.97,.48,.2)
     obj.rotation.x=-u
    }
   }
   const num=Math.floor((w-5.7)/1.93)
   for(let j=0;j<num;j++)ringAt(a+3.51+j*1.93,9.11,1.28,j%3?m.ochre:m.brass)
   if(w>19){
    box(track,m.slate,(a+b)*.5,8.74,1,w-6.7,2.7,8.62,1.15)
    for(let sign of [-1,1])bolt(track,m,a+3.35+(w-6.7)*(.5+sign*.35),10.12,1,1.37)
    for(let j=-1;j<=1;j++)box(track,m.cyan,(a+b)*.5+2.56*j,10.14,1,.91,.38,4.41,.11)
    for(let shift of [0,2.19])pipe(track,shift?m.red:m.blue,[[a+3,0,6],[a+5,1.2+shift,9.4],[b-5,1.2+shift,9.4],[b-3,0,6]],.79)
   }
  }
  for(let s of pieces){
   const r=s.d/2,x=s.seat.x
   for(let end of [-1,1]){
    let p=x+(s.w/2-2.8)*end
    for(let j=-5;j<=5;j++){
     const a=j*pi/12
     box(track,m.brass,p,-(r+1.13)*Math.cos(a),(r+1.13)*Math.sin(a),3.11,1.52,3.32,.36).rotation.x=-a
    }
   }
  }
  batch(track)
 }
 return {track,table,sync}
}
