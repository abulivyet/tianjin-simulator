// East, south in metres. The old model uses a local basis rotated with Yongle Bridge.
import data from './map.json' with {type:'json'};const {banks}=data
import {north,south} from './banks.mjs'
const {sin,cos,hypot,atan2,max,min,abs,PI}=Math
export const theta=atan2(.6,.8)
export const eyeXY=(x,z)=>[-1682+.8*x+.6*z,-2404-.6*x+.8*z]
export const eyeLocal=(x,z)=>[.8*(x+1682)-.6*(z+2404),.6*(x+1682)+.8*(z+2404)]
export function toGlobal(m){
 let a=new Float32Array(m)
 for(let j=0;j<16;j+=4){a[j]=.8*m[j]+.6*m[j+2];a[j+2]=-.6*m[j]+.8*m[j+2]}
 a[12]-=1682;a[14]-=2404;return a
}
export const point=(x,z,yaw,u,v)=>[x+cos(yaw)*u+sin(yaw)*v,z-sin(yaw)*u+cos(yaw)*v]
export const relative=(x,z,X,Z,yaw)=>point(0,0,-yaw,x-X,z-Z)
export const italy=(u,v)=>point(-654,-192,-.295,u,v)
export const itLocal=(x,z)=>relative(x,z,-654,-192,-.295)
export const sites=[
 ['永乐桥',-1682,-2404,theta],['金钢桥',-1267,-1864,.86],['狮子林桥',-1019,-1584,.48],
 ['金汤桥',-1016,-895,-.101],['进步桥',-1054,-463,.034],['北安桥',-982,-75,.538],
 ['大沽桥',-308,191,-1.15],['解放桥',0,0,.58-PI/2]
]
// OpenFreeMap z14, 13524–13526 × 6252–6254, joined on coincident shore points.
function upstream(s){
 let a=banks.filter(b=>b[0]<449).map(([z,l,r])=>eyeXY(s>0?r:l,z))
 let u=banks.find(b=>b[0]===314),v=banks.find(b=>b[0]===456),j=s>0?2:1
 a.push(eyeXY(u[j]+(v[j]-u[j])*(450-314)/(456-314),450))
 return [eyeXY(s*70-564,-1650),...a]
}
export const eastLink=[upstream(1).at(-1),[-1357,-2021],[-1303,-1957],[-1264,-1919],[-1226,-1880],[-1197,-1864],[-1078,-1739],[-1051,-1706],[-1026,-1671],[-990,-1615],[-962,-1566],[-943,-1526],[-938,-1499],[-931,-1448],[-928,-1381],[-932,-1265],[-959,-1047],[-969,-929],[-970,-893],[-981,-837],[-1009,-502],[-1014,-373],[-1011,-307],[-1000,-246],[-993,-215],[-975,-161],[-952,-111],[-915,-48],[-842,34],[-756,120],[-709,157],[-679,172],[-650,185],[-610,197],[-582,202]]
export const westLink=[upstream(-1).at(-1),[-1420,-1963],[-1430,-1947],[-1411,-1897],[-1380,-1888],[-1354,-1875],[-1317,-1859],[-1279,-1819],[-1202,-1747],[-1142,-1682],[-1114,-1645],[-1075,-1597],[-1044,-1545],[-1024,-1505],[-1017,-1446],[-1020,-1417],[-1022,-1273],[-1013,-1210],[-1028,-1159],[-1038,-1096],[-1049,-982],[-1064,-859],[-1100,-435],[-1102,-405],[-1100,-339],[-1091,-253],[-1083,-199],[-1064,-137],[-1043,-96],[-994,-5],[-955,47],[-925,84],[-892,122],[-820,194],[-792,218],[-713,266],[-621,291],[-540,299]]
export const east=[...upstream(1).slice(0,-1),...eastLink,...north.filter(([x])=>x> -582)]
export const west=[...upstream(-1).slice(0,-1),...westLink,...south.filter(([x])=>x> -540)]
export const riverRing=[...east,...west.slice().reverse()]
export function shoreInfo(x,z){
 let best=Infinity,side,landing,heading,depth
 for(let k of [1,-1]){
  let a=k===1?east:west
  for(let i=1;i<a.length;i++){
   const [u,v]=a[i-1],dx=a[i][0]-u,dz=a[i][1]-v
   const t=max(0,min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
   let X=u+t*dx,Z=v+t*dz,ds=(X-x)**2+(Z-z)**2
   if(ds<best){best=ds;side=k;heading=atan2(dx,dz);landing=[X,Z];depth=k*(dz*(x-X)-dx*(z-Z))}
  }
 }
 return {d:Math.sqrt(best)*Math.sign(depth),side,landing,heading}
}
// Mid-channel control points. Arc length lookup gives constant travel speed on bends.
const controls=[
 eyeXY(8,-183),eyeXY(7,-84),eyeXY(4,0),eyeXY(4,175),eyeXY(2,315),eyeXY(-8,444),
 [-1346,-1937],[-1267,-1864],[-1172,-1794],[-1100,-1716],[-1019,-1584],
 [-979,-1476],[-974,-1368],[-977,-1266],[-997,-1067],[-1016,-895],[-1031,-730],[-1054,-463],
 [-1055,-338],[-1040,-235],[-1012,-148],[-982,-75],[-907,34],[-778,165],
 [-702,211],[-618,243],[-534,250],[-433,232],[-310,186],[-187,122],[-75,48],[0,0],[98,-56],[189,-74],[288,-94],[386,-97],[474,-86]]
const path=[[0,...controls[0]]]
let total=0
for(let i=0;i<controls.length-1;i++){
 const a=controls[i-1]??controls[i],b=controls[i],c=controls[i+1],d=controls[i+2]??c
 for(let j=1;j<=96;j++){
  let t=j/96
  const [x,z]=b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*((2*a[k]-5*v+4*c[k]-d[k])+t*(-a[k]+3*v-3*c[k]+d[k]))))
  const [,X,Z]=path.at(-1)
  total+=hypot(x-X,z-Z);path.push([total,x,z])
 }
}
export const length=total
export const trace=path.filter((_,i)=>i%32===0).map(([,x,z])=>[x,z])
export function along(s){
 s=max(0,min(s,total))
 let i=0,j=path.length-1
 while(j-i>1){const h=(i+j)>>1;if(path[h][0]<s)i=h;else j=h}
 let [a,x,z]=path[i],[b,X,Z]=path[j],t=(s-a)/(b-a)
 return [x+(X-x)*t,z+(Z-z)*t]
}
export function nearest(x,z){
 let dist=Infinity,s=0
 for(let [l,u,v] of path){let d=(u-x)**2+(v-z)**2;if(d<dist){dist=d;s=l}}
 return s
}
export const spans=sites.map(([name,x,z])=>[name,nearest(x,z)])
export const sailTime=178
export function vessel(s,offset=0,reverse=false){
 let [x,z]=along(s),[u,v]=along(s-17),[a,b]=along(s+17)
 let yaw=atan2(u-a,v-b)
 return [x+offset*cos(yaw),z-offset*sin(yaw),yaw+(reverse?PI:0)]
}
export function fleetAt(i,t,ride){
 if(i===0){
  if(ride.boat)return vessel(ride.progress)
  return vessel((t*4.85+length-262)%length)
 }
 let sign=i%2?1:-1
 let s=((i===1?length-415:i*534)+t*(i%2?4.38:5.14))%length
 return vessel(sign===1?s:length-s,sign*7.9,sign===-1)
}
