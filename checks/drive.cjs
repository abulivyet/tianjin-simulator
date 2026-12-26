const path=require('path'),es=require('esbuild')
const input=`
import {decks,circulation,bridges8} from './bridges8.mjs'
import {traffic8,upstairs} from './traffic8.mjs'
import {sites,relative} from './route.mjs'
traffic8()
let road=Infinity
for(const record of decks){
 const [id,H,B,L,W,R,o,speed,n]=record,{frame,period}=circulation(record)
 let clearance=1e9
 for(let t=0;t<period;t+=.05){
  const cars=[]
  for(let j=0;j<n;j++){
   const m=frame((t+(j+.15*Math.sin(j*3.9+id)+id*.311)*period/n)%period)
   const [u,v]=relative(m[12],m[14],...sites[id].slice(1))
   if(Math.abs(v)>W-1||Math.abs(u-o)>L+R+.02||!m.every(Number.isFinite))throw Error('off deck')
   for(const q of cars)clearance=Math.min(clearance,Math.hypot(m[12]-q[12],m[14]-q[14]))
   cars.push(m)
  }
 }
 if(clearance<5.3)throw Error('spacing '+clearance)
 console.log(sites[id][0],n,'min centre spacing',clearance.toFixed(2))
}
let y=upstairs(0,true),V=0,D=0
for(let t=.05;t<175;t+=.05){
 let x=upstairs(t)
 if(!x.every(Number.isFinite))throw Error('bus seat')
 const ds=Math.hypot(x[0]-y[0],x[2]-y[2]);D+=ds;V=Math.max(V,ds/.05);y=x
}
if(V>12||D<1100||D>1300)throw Error([D,V])
console.log('seat travelled',D,'max speed',V)
`
Function(es.buildSync({stdin:{contents:input,resolveDir:process.cwd()},bundle:true,platform:'node',alias:{toronto:path.resolve('vendor')},write:false}).outputFiles[0].text)()
