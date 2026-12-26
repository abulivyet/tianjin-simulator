// Short closed circuits on the motor decks. Keep the Jintang pedestrian span free.
import {Geo} from 'toronto/core/geo.ts'
import {pose,put,mat,label,tint,asphalt,stone} from './scene.mjs'
import {sites,point} from './route.mjs'
import {localCar} from './life.mjs'
const {PI,abs,max,min,hypot,sin,cos,atan2}=Math
// site, road level, half-flat, half-length, carriageway, lane offset, centre offset, speed, cars
export const decks=[[1,13.31,66,163,9.41,4.7,0,10,9],[2,6.56,58,94,15.66,5.87,0,8.2,7],
 [4,7.31,86,136,10.52,7.7,0,9.1,8],[5,6.8,54,94,12.16,5.96,0,7.68,7],[6,6.6,63,105,12,5.89,-6,8.3,7]]
export function circulation([id,H,B,L,W,R,o,speed,n]){
 const [,x,z,a]=sites[id],turn=PI*R
 // Linear cruise, smooth braking approaching the turn, then constant angular speed.
 const straight=(2*L-40)/speed
 const slow=3.55,brake=40/(speed+slow),half=straight+brake*2+turn/slow
 function track(t){
  const s=t>=half?-1:1;t%=half
  const seg=u=>u*slow+(speed-slow)*u*u/(2*brake)
  let u=-L,v=R
  if(t<brake)u+=seg(t)
  else if(t<brake+straight)u+=20+(t-brake)*speed
  else if(t<2*brake+straight)u=L-seg(2*brake+straight-t)
  else{const angle=(t-2*brake-straight)*slow/R;u=L+R*sin(angle);v=R*cos(angle)}
  const [p,q]=point(x,z,a,o+u*s,v*s)
  const level=H-(H-2.1)*max(0,min(1,(abs(u)-B)/(L-B)))
  return [p,max(id>=5?2.139:2.193,level+(id===5?.015:id===6?-.11:-.069)),q]
 }
 function frame(t,color){
  const [u,h,v]=track(t),[p,y,q]=track((t+.103)%(half*2)),[i,j,k]=track((t+2*half-.103)%(half*2))
  const m=pose(u,h,v,atan2(i-p,k-q),1,color),pitch=atan2(y-j,hypot(i-p,k-q))
  m[4]=m[8]*sin(pitch);m[5]=cos(pitch);m[6]=m[10]*sin(pitch)
  m[8]*=cos(pitch);m[9]=-sin(pitch);m[10]*=cos(pitch)
  return m
 }
 return {frame,period:half*2}
}
export function bridges8(){
 const car=localCar({mat,label},false,1),cab=localCar({mat,label},true,1)
 const colors=['f6f4e6','1f2f42','7e2731','859b99','c8c6bc','254462','403f3e','fff6d2','595960'].map(tint)
 for(let deck of decks){
  const [id,H,B,L,W,R,o,speed,n]=deck,[,x,z,a]=sites[id]
  if(id<5){
  const g=put(new Geo(),pose(x,0,z,a))
  for(let s of [-1,1]){
   const u=o+(L+3.1)*s
   g.use(stone).box(u,2.117,0,13.8,.064,2*W+3)
   g.use(asphalt).box(u,2.151,0,12.5,.04,2*W)
  }
  }
  const {frame,period}=circulation(deck)
  for(let j=0;j<n;j++){
   const color=colors[(j+id)%colors.length],phase=(j+.15*sin(j*3.9+id)+id*.311)*period/n
   put(j%5===1?cab:car,t=>frame((t+phase)%period,color))
  }
 }
}
