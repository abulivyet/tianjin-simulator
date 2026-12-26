import {bridges8} from './bridges8.mjs'
import {station8} from './station8.mjs'
import {fabric} from './fabric.mjs'
import {landmarks8} from './landmarks8.mjs'
import {traffic8} from './traffic8.mjs'
import {guwen} from './guwen.mjs'
import {Geo} from 'toronto/core/geo.ts'
import {buildTrees} from 'toronto/models/trees/index.ts'
import {populace} from './life.mjs'
import {pi,cos,sin,pose,put,mat,rod,iron,stone,asphalt,green,lamp,gold,wood,weather,gray} from './scene.mjs'
import {sites,point,east,west,eastLink,westLink,eyeXY,eyeLocal,shoreInfo,relative} from './route.mjs'
import {italia} from './italia.mjs'
import {decorated} from './decorated.mjs'
import {dagu} from './dagu.mjs'
import {extra} from './extra.mjs'
const {abs,hypot,ceil,atan2,min,max}=Math
const block=(x,z,a)=>put(new Geo(),pose(x,0,z,a))
function terrain(){
 for(const k of [-1,1]){
  const start=(k>0?eastLink:westLink)[0],edge=k>0?east:west
  const poly=edge.slice(edge.indexOf(start))
  poly.push(...(k>0?[[3100,1500],[3100,-4500]]:[[-4800,1500]]),eyeXY(k*3650,450))
  const g=put(new Geo())
  g.use(mat('a19887',3)).extrude(poly.flat(),-2.2,2.10,{bottom:false})
  const back=[eyeXY(554*k,450),eyeXY(3650*k,450),eyeXY(3650*k,-2100),eyeXY(554*k,-2100)]
  g.use(gray).extrude(back.flat(),-2.1,1.94,{bottom:false})
 }
}
export function corridor(){
 terrain()
 const rail=new Geo(),light=new Geo(),seat=new Geo(),trees=buildTrees()
 rail.use(iron).box(0,.61,0,.116,1.22,.124).box(1.5,.28,0,3,.061,.06).box(1.5,.96,0,3,.06,.07)
 rail.use(gold).box(1.5,1.03,0,3,.054,.1).box(0,1.19,0,.18,.09,.18)
 for(let i=1;i<13;i++)rail.use(iron).box(i*.25,.62,0,.031,.71,.036)
 for(let h of [.64,.84,1.04])seat.use(wood).box(0,h,-.23,1.95,.14,.076)
 seat.use(wood).box(0,.45,0,2,.112,.61)
 for(let s of [-1,1])seat.use(iron).box(.8*s,.39,0,.09,.78,.366)
 light.use(iron).cylinder([0,0,0],[0,4.78,0],.1,.056,8).box(0,.3,0,.28,.6,.28)
 light.use(gold).box(0,4.68,0,1.47,.086,.1)
 for(let s of [-1,1])light.use(lamp).ellipsoid([.66*s,4.99,0],[.208,.322,.208],8,5)
 light.use(lamp).ellipsoid([0,5.28,0],[.259,.4,.259],8,5)
 const goldLine=mat('ffdc82',0,.13,1.53,'ff9e48'),lanes=mat('dad3b9')
 const stream=[],streetTrees=[]
 // Space along the inland side of the arcade road is broken up by planted bays.
 const garden=new Geo(),leaf=mat('436d42',4),basalt=mat('74736c',8),brick=mat('9d5f4b',8)
 garden.use(basalt).box(0,.125,0,6.73,.25,2.46)
 garden.use(leaf).box(0,.33,0,6.27,.23,2.09)
 for(let h of [-1,1]){
  garden.use(wood).box(0,.47,h*1.13,5.99,.177,.38)
  garden.use(brick).box(3.12*h,.29,0,.51,.47,2.36)
  for(let j=-2;j<=2;j++)garden.use(leaf).ellipsoid([j*1.31,.52,h*.47],[.627,.406,.59],6,4)
 }
 for(const [k,path] of [[1,eastLink],[-1,westLink]]){
  // Offset both sides at the same miter so the ramps and promenades share their seams.
  let a=path.slice(1).map(([x,z],i)=>atan2(path[i][1]-z,x-path[i][0]))
  const at=(i,d)=>{
   const f=a[i-1]??a[0],g=a[i]??a.at(-1),b=(f+g)*.5
   return point(...path[i],b,0,-k*d/cos(b-f))
  }
  for(let j=0;j<a.length;j++){
   const g=put(new Geo())
   function strip(l,r,y,m,base=2.098){
    g.use(m).extrude([...at(j,l),...at(j,r),...at(j+1,r),...at(j+1,l)],base,y,{bottom:false})
   }
   strip(-.14,.21,2.23,stone,-1.1);strip(-.19,-.12,1.74,goldLine,1.64);strip(-.21,-.12,1.09,gray,.72)
   strip(1.05,1.15,2.113,gray);strip(6.77,6.9,2.111,gray)
   strip(7.37,12,2.18,green);strip(12,12.25,2.22,stone)
   strip(12.25,26.25,2.128,asphalt);strip(19.18,19.32,2.135,lanes)
   strip(26.23,26.5,2.21,stone)
   let [x,z]=path[j],[X,Z]=path[j+1],L=hypot(X-x,Z-z),n=Math.round(L/3)
   for(let i=0;i<n;i++){
    let t=i/n,u=x+t*(X-x),v=z+t*(Z-z)
    let obj=(m,d,y=2.1,b=0,s=1,off=0)=>{let [U,V]=point(u,v,a[j],off,-k*d);put(m,pose(U,y,V,a[j]+b,s))}
    obj(rail,.08,2.215,0,L/n/3)
    if(i%2===1)for(let d of [15.75,22.75])g.use(lanes).extrude([...point(u,v,a[j],0,-k*d),...point(u,v,a[j],0,-k*(d+.11)),...point(u,v,a[j],2,-k*(d+.11)),...point(u,v,a[j],2,-k*d)],2.129,2.135,{bottom:false})
    if(sites.some(([,U,V,b])=>{let [e,f]=relative(u,v,U,V,b);return abs(e)<102&&abs(f)<25}))continue
    if(i%6===1)obj(light,6.55)
    if(k<0&&v> -1469&&v< -979&&i%4===2&&abs(v+1327)>9&&abs(v+1242)>14){
     const d=v> -1214?32:v< -1350?31:38.7
     const [U,V]=point(u,v,a[j],0,d)
     if(!streetTrees.some(([X,Z])=>hypot(X-U,Z-V)<10)){
      streetTrees.push([U,V]);obj(garden,d,2.119)
      const tr=trees[(i+2*j)%9]
      for(let b of [tr.wood[2],tr.leaves[2]])obj(b,d,2.2,i*2,(6.87+sin(v)*1.58)/tr.height)
      if(i%8===2)obj(light,d,2.12,0,1,-4.11)
     }
    }
    if(i%9===4)obj(seat,6.19,2.1,k<0?pi:0)
    if(i%3===2){
     const tr=trees[(i+j)%9],h=6.7+2.45*cos(7*i+j),b=i+j*4
     for(let m of [tr.wood[2],tr.leaves[2]])obj(m,9.6,2.12,b,h/tr.height)
    }
   }
   if(L>35)stream.push([x,z,a[j],k,L])
  }
 }
 populace({put,mat,rod,weather,custom:person=>stream.forEach(([x,z,a,k,L],i)=>{
  for(let n=0;n<ceil(L/75);n++)person(t=>{
   let dist=t*(1.2+.25*sin(i))+i*8+71*n,f=dist%(2*L),s=f<L?1:-1
   let [u,v]=point(x,z,a,s>0?f:2*L-f,-k*(2.3+1.2*(n%3)))
   return [u,2.1,v,a+s*pi/2,dist]
  })
 })})
 fabric(trees,light);extra();decorated();dagu();italia();bridgeLife();landmarks8();guwen();traffic8();station8();bridges8()
}
import {bridgeLife} from './bridgeLife.mjs'
