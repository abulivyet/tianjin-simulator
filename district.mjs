import roads from './station-roads.json'
import {north,south,channel,local} from './banks.mjs'
export function districtPlan(ctx){
 ctx.fillStyle='#213845';ctx.fillRect(-1900,-1900,3800,3800)
 const plot=(arr,color,w=0)=>{
   ctx.beginPath()
   for(const [x,y] of arr)ctx.lineTo(x,y)
   if(w){ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()}
   else {ctx.fillStyle=color;ctx.fill()}
 }
 for(const [w,points] of roads)plot(points,'#445e6c',w)
 for(const [w,points] of roads)plot(points,'#789097',w*.36)
 plot(north,'#387165',48);plot(south,'#387165',50)
 plot(north,'#cebda5',11);plot(south,'#cebda5',11)
 plot([...north,...[...south].reverse()],'#0b5d78')
 plot([[127,-269],[403,-276],[409,-164],[276,-157],[121,-133]],'#506370')
 for(let r of [43,33,24]){ctx.beginPath();ctx.arc(220,-219,r,0,Math.PI*2);ctx.strokeStyle='#a4a196';ctx.lineWidth=3;ctx.stroke()}
 plot([[155,-273],[155,-336],[365,-362],[371,-277],[291,-276],[289,-258],[238,-258],[238,-275]],'#9c968a')
 plot([[74,92],[147,48],[256,22],[407,9],[467,28],[495,66],[504,137],[461,137],[450,76],[404,54],[244,69],[92,120]],'#986956')
 plot([[-62,-101],[126,-116]],'#7c8e9a',16)
 plot([local(0,-119),local(0,178)],'#cfbea0',20)
 plot([local(0,-119),local(0,178)],'#766f6a',12)
 ctx.beginPath();ctx.arc(-64,-101,27,0,Math.PI*2);ctx.fillStyle='#9c957f';ctx.fill()
 ctx.setLineDash([10,7]);plot(Array.from({length:64},(_,i)=>[-150+i*9.5,channel(-150+i*9.5)]),'#8dd9ed',2);ctx.setLineDash([])
}
export const landmarks=[
 [3,-64,-101,'世纪钟',-78,-86],[1,0,0,'解放桥',-64,108],[4,262,-293,'天津站',0,-50],
 [2,-148,58,'海河游船',-28,146],[0,264,25,'津湾广场',44,94],[5,281,-44,'南岸步道',141,47],
 [8,170,-113,'津湾远眺',48,-48],[10,15,23,'两岸全景',80,194],[11,260,-266,'进站口',146,37]]
// Interpolate camera and gaze independently, using a smooth cubic at every key.
const route=[
 [-139,11,94,-.98,.014],[-87,13,57,-1.01,.033],[-4,21,60,.391,.046],
 [-14,30,-37, .63,-.11],[77,51,-101,-.81,-.094],[203,49,-82,-.266,-.092],
 [316,26,-85,.23,.032],[386,21,-106,1.72,-.09],[377,13,-95,2.735,.016],
 [289,14,-110,3.26,.064],[221,10,-104,3.295,.124],[168,13,-86,3.66,.10],[110,10,-63,3.87,.11]]
export function glideBend(p,time,tall){
 const clamp=i=>route[Math.max(0,Math.min(i,route.length-1))]
 let t=Math.min(12,time/5),i=Math.floor(t),q=t-i
 let a=clamp(i-1),b=clamp(i),c=clamp(i+1),d=clamp(i+2)
 let frame=b.map((v,j)=>v+.5*q*(c[j]-a[j]+q*((2*a[j]-5*v+4*c[j]-d[j])+q*(-a[j]+3*v-3*c[j]+d[j]))))
 p.place(...frame)
 const u=Math.min(1,time/55)
 return 2*u*u*(3-2*u)
}
