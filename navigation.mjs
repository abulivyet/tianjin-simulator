import {guwenFloor} from './guwen.mjs'
import {sites,eyeLocal,relative,point,shoreInfo,itLocal} from './route.mjs'
import {bank,onSteps} from './scene.mjs'
import {southSurface} from './banks.mjs'
import {daguWalk,daguHeight} from './dagu.mjs'
const {abs,hypot,sign,min,max}=Math,clamp=(x,a,b)=>max(a,min(x,b))
function eyeSurface(x,z,y){
 const X=abs(x),Z=abs(z),s=x<0?-1:1,d=s*(x-bank(s,z))
 if(y>9.24&&X<123&&Z>=17.1&&Z<=19.27)return 9.86
 if(abs(X-55)<1.81&&Z>=19&&Z<=43.35){
  const h=2.1+clamp(Math.round((43.25-Z)*2),0,47)*7.76/47
  if(y>=h-.43||Z>=42.56)return h
 }
 if(y>5.4)return NaN
 const U=(x-318)*.8+(z-60)*.6,V=-(x-318)*.6+(z-60)*.8
 if(abs(U)<42 && V>3.1 && V<45 && (abs(abs(U)-8.6)>1.1 || abs(V-4.15)>1.16))return 2.1
 if(Z>=43&&Z<=48.45&&X>(s<0?39:47.8)&&X<57.18)return 2.1
 if(d<.74 && d>=-5.95 && onSteps(s,z-.35)&&onSteps(s,z+.35))return 2.1-.18*max(0,Math.ceil(-d/.62))
 if(s>0 && z>260.3 && z<263.7 && x>34.27 && d<1)return 1.51+.59*clamp((x-42.11)/4.37,0,1)
 if(x>=34.27&&x<=41.67 && abs(x-38)>1.35 && abs(x-34.89)>.38&&abs(x-41.01)>.38 && z>244 && z<284)return 1.51
 if(s<0&&z>=138&&z<=192&&d<21.42&&d>4)return 2.1
 if(z>=-372 && z<=451 && (d>=.7&&d<=6.05 || (s>0 && z>=192&&z<=198 && d>4&&d<30) || (s>0 && z>45 && z<324 && d>=26 && d<30.2) || (s>0&&z>=260&&z<=264&&d>=4&&d<29)))return 2.1
 return NaN
}
export function surface(x,z,y=7){
 const [X,Z]=eyeLocal(x,z)
 const streetY=guwenFloor(x,z);if(Number.isFinite(streetY))return streetY
 if(Z<449.9)return eyeSurface(X,Z,y)
 const {d}=shoreInfo(x,z)
 for(const id of [3,5,6]){
  const [u,v]=relative(x,z,...sites[id].slice(1)),s=abs(v),l=id===6?abs(u+6):abs(u)
  if(l>(id===6?105:94))continue
  if(y<3.3&&d>.82&&d<=6.75)continue
  if(id===6){
   const [a,b]=daguWalk(u,sign(v))
   if(s>=a+.38&&s<=b-.52)return daguHeight(u)
   if(s<=b&&l<95)return NaN
  }else if(id===5&&s<18){
   if(s<12.75||s>16.62)return NaN
   return 6.8-4.7*max(0,l-54)/40
  }else if(id===3&&s<5.25){
   if(s>3.88)return NaN
   return 6.2-4.1*max(0,l-54)/40
  }
 }
 for(const id of [3,5,6]){
  const [u,v]=relative(x,z,...sites[id].slice(1))
  let l=abs(id===6?u+6:u),end=id===6?105:94
  if(l>=end&&l<end+13&&abs(v)<(id===3?9:22))return 2.1
 }
 if(x> -255&&z> -395)return southSurface(x,z,y)
 if(d<.76)return NaN
 if(d<7.05)return 2.1
 const [u,v]=itLocal(x,z),m=hypot(u,v),e=hypot(u-162.7,v+1.36)
 if(m<6.47||e<3.45)return NaN
 if(m<19.8||e<11.6||u>-225&&u<164&&abs(v-1-.1*min(0,u+28))<3.67||v> -190&&v<139&&abs(u-(v>0?3:0))<4)return 2.1
 if(x> -954&&x< -867&&z> -264&&z< -104)return 2.1
 return NaN
}
// Follow the curvature of the Dagu footways while preserving lateral movement.
export function follow(x,z,dx,dz,y){
 const axis=sites[6].slice(1),[u,v]=relative(x,z,...axis),s=sign(v)
 if(abs(u+6)>56||abs(v)<12||abs(v)>31||y<5)return null
 let [a,b]=relative(x+dx,z+dz,...axis),[i,o]=daguWalk(a,s)
 return point(...axis,a,s*clamp(s*b+i-daguWalk(u,s)[0],i+.42,o-.55))
}
