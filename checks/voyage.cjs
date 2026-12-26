const assert=require('node:assert/strict'),path=require('path'),es=require('esbuild')
const root=path.resolve(__dirname,'..')
const src=`
import {spans,sites,vessel,length,eyeXY,eyeLocal,shoreInfo} from './route.mjs'
let bank=Infinity,turn=0,delta=0,crossings=[],prev
for(let s=0;s<length;s+=.5){
 let [x,z,a]=vessel(s)
 let info=shoreInfo(x,z)
 bank=Math.min(bank,-info.d)
 if(prev){
  const [u,v,yaw]=prev
  delta=Math.max(delta,Math.hypot(x-u,z-v))
  turn=Math.max(turn,Math.abs(Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw))))
 }
 prev=[x,z,a]
 for(const offset of [-7.9,0,7.9]){
  let [p,q]=vessel(s,offset)
  if(shoreInfo(p,q).d>-8)throw Error('bank '+s)
 }
}
for(const [i,[name,s]] of spans.entries()){
 const [x,z]=vessel(s),[,u,v]=sites[i]
 if(Math.hypot(x-u,z-v)>6)throw Error(name+' missed')
 crossings.push(name)
}
if(!(turn<.04&&delta<=.5001&&bank>24&&crossings.length===8))throw Error([turn,delta,bank])
console.log('river',length,'metres, min bank clearance',bank,'m, max step',delta,'m and',turn,'rad at 0.5m')
console.log(crossings.join(' → '))
`
Function(es.buildSync({stdin:{contents:src,resolveDir:root},bundle:true,platform:'node',write:false}).outputFiles[0].text)()
