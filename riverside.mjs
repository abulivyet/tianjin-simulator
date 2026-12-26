// Secondary road centre lines from the same tile extract as the navigation chart.
import {Geo} from 'toronto/core/geo.ts'
import {pose,put,mat,stone,asphalt,green} from './scene.mjs'
import {sites,eyeLocal,shoreInfo,point,relative} from './route.mjs'
import roads from './station-roads.json'
const {hypot,atan2,abs,cos,sin,max,min}=Math
const inside=(x,z)=>eyeLocal(x,z)[1]>468&&x>-1950&&x<237&&z<630&&(x< -881||z< -835)&&shoreInfo(x,z).d>34
export function avenues(trees,light){
 let seed=4356
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const paint=mat('d4bb78',0,.07),lawn=mat('657743',4)
 const groups=new Map(),plots=new Set()
 const tree=(x,z,dy=0)=>{
  const k=Math.round(x/6)+' '+Math.round(z/6)
  if(plots.has(k)||!inside(x,z)||shoreInfo(x,z).d>350)return
  for(const [,X,Z,a] of sites){
   let [u,v]=relative(x,z,X,Z,a)
   if(abs(u)<125&&abs(v)<26)return
  }
  plots.add(k)
  let tr=trees[Math.floor(r()*9)],m=pose(x,2.11+dy,z,6.28*r(),(6.1+r()*4.65)/tr.height)
  put(tr.wood[2],m);put(tr.leaves[2],m)
 }
 function group(x,z){
  const key=Math.round(x/280)+':'+Math.round(z/280)
  if(!groups.has(key))groups.set(key,put(new Geo()))
  return groups.get(key)
 }
 for(let [w,ps] of roads){
  if(w<5)continue
  for(let i=1;i<ps.length;i++){
   const [x,z]=ps[i-1],[X,Z]=ps[i],L=hypot(X-x,Z-z),a=atan2(z-Z,X-x)
   if(L<1||(!inside(x,z)&&!inside(X,Z)&&!inside((X+x)/2,(Z+z)/2)))continue
   let first=0,last=L
   while(first<L&&!inside(...point(x,z,a,first,0)))first+=6
   while(last>first&&!inside(...point(x,z,a,last,0)))last-=6
   if(last-first<3)continue
   const g=group(x,z)
   function line(offset,d,y,m){
    let at=(u,v)=>{let [p,q]=point(x,z,a,u,v);return [p,y,q]}
    g.use(m).quad(at(first-.59,offset+d),at(last+.59,offset+d),at(last+.59,offset-d),at(first-.59,offset-d))
   }
   const y=2.11+w*.001
   line(0,w*.51+1.47,2.106,stone);line(0,w*.5,y,asphalt)
   if(w<10)continue
   line(0,.11,y+.005,paint)
   for(let s of [-1,1]){
    line(s*(w*.5-.3),.093,y+.006,stone)
    line(s*(w*.5+3.5),1.88,2.109,lawn)
    for(let u=first+4;u<last;u+=14.5)tree(...point(x,z,a,u,s*(w*.5+3.5)))
   }
  }
 }
 // Rows of clipped plane trees, lawns and café terraces between Bo'ai Road and the embankment.
 const leaf=mat('486238',4),walk=mat('9f9587',3)
 for(let [x,z,a,n,w] of [[-701,94,-.216,15,64],[-492,112,.21,11,49],[-889,-163,1.18,8,14],[-922,-334,1.51,11,19]]){
  let g=put(new Geo(),pose(x,0,z,a))
  const L=n*9
  g.use(walk).box(0,2.115,0,L,.03,w)
  for(let s of [-1,1]){
   g.use(green).box(0,2.137,s*(w*.5-2.4),L-.5,.054,4)
   for(let i=0;i<n;i++){
    const u=i*9-L*.5+3,v=s*(w*.5-2.62),tr=trees[(i+3+s)%9]
    const [X,Z]=point(x,z,a,u,v)
    if(shoreInfo(X,Z).d<26)continue
    const m=pose(X,2.15,Z,i,(5.1+2*r())/tr.height)
    put(tr.wood[2],m);put(tr.leaves[2],m)
    g.use(leaf).box(u+.77,2.54,v,6.64,.87,2.43)
    if(i%3===0)put(light,pose(X,2.14,Z+2.1,a))
   }
  }
  if(w>35){
   g.use(asphalt).box(0,2.145,0,L,.026,11.5)
   g.use(paint).box(0,2.166,0,L,.011,.22)
   for(let s of [-1,1])for(let i=0;i<n-2;i+=3){
    let u=i*9-L*.5+12
    g.use(lawn).box(u,2.162,s*12.5,22,.14,8)
    for(let j=0;j<5;j++)g.use(leaf).ellipsoid([u-7+j*3.5,2.8,s*12.5],[2.1,1.69+r(),2.3],6,4)
   }
  }
 }
}
