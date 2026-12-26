// Circular foot routes and slow, right-hand two-way traffic. No actor
// teleports from the foot of one ramp to the opposite side of the river.
import {Geo} from 'toronto/core/geo.ts'
import {populace} from './life.mjs'
import {mat,pose,put,label,rod,tint,weather} from './scene.mjs'
import {daguWalk,daguHeight} from './dagu.mjs'
import {sites} from './route.mjs'
const {sin,cos,max,abs,PI,atan2}=Math
const loop=(x,n)=>x-n*Math.floor(x/n)
const level=h=>x=>h-(h-2.1)*max(0,abs(x)-54)/40
const sitesByName=Object.fromEntries(sites.map(([name,...coord])=>[name,coord]))

// Local +x lane runs on +z. The two tangent semicircles join opposing lanes.
function circuit(length,radius,phase){
 const half=length*2+PI*radius,d=loop(phase,2*half)
 const k=d<half?1:-1,t=loop(d,half),a=(t-length*2)/radius
 if(a<=0)return [(t-length)*k,radius*k]
 return [(length+radius*sin(a))*k,cos(a)*radius*k]
}

export function bridgeLife(){
 const bridges=[
  {name:'北安桥',L:94,c:0,Y:level(6.8),path:()=>[12.8,16.6],photo:[-24.75,16.34],road:.009},
  {name:'金汤桥',L:94,c:0,Y:level(6.2),path:()=>[.34,3.88],photo:[-18.36,28.46]},
  {name:'大沽桥',L:105,c:-6,Y:daguHeight,path:daguWalk,photo:[-30.31,12.27],road:-.117}
 ]
 const tar=mat('525457',4),paint=mat('d9d7c9'),yellow=mat('e2b247')
 populace({put,mat,rod,weather,custom(person){
  for(const [index,b] of bridges.entries()){
   const [X,Z,yaw]=sitesByName[b.name],C=cos(yaw),S=sin(yaw)
   const global=(x,z)=>[X+x*C+z*S,Z-x*S+z*C]
   for(const s of [-1,1]){
    const L=b.L-5.6,R=.49,period=L*4+2*PI*R
    const track=d=>{
     const [u,v]=circuit(L,R,d),x=u+b.c,[A,B]=b.path(x,s)
     // Stay inside both rims of Dagu's widening belvederes.
     return [x,s*(A+(B-A)*.435)+v]
    }
    const pace=1.105+.067*s+.032*index
    for(let i=0;i<4;i++){
     let start=period*(i*.25+.133+s*.042+index*.021+.032*sin(i*7.84))
     person(t=>{
      const d=t*pace+start,[x,z]=track(d),[x0,z0]=track(d-.095),[x1,z1]=track(d+.095)
      const [a,h]=global(x,z)
      return [a,b.Y(x)+.014,h,yaw+atan2(x0-x1,z0-z1),d]
     })
    }
    for(let i=0;i<2;i++){
     let x=s*b.photo[i]+b.c,[,outer]=b.path(x,s)
     let [a,h]=global(x,(outer-(index===2?.89:.42))*s)
     person(()=>[a,b.Y(x)+.012,h,yaw+(s>0?PI:0)+.367*(i?1:-1)],i===0||s<0?'photo':'rest')
    }
   }
   if(b.road===undefined)continue

   // Short paved turning heads clear the last crossbeam on either bank.
   const ends=put(new Geo(),pose(X,0,Z,yaw))
   for(let s of [-1,1]){
    const x=b.c+s*(b.L+1.34),x0=x-s*1.36
    const plan=[x0,-12*s,x,-12*s]
    for(let k=1;k<=32;k++){
     let t=k*PI/32
     plan.push(x+12*s*sin(t),-12*s*cos(t))
    }
    plan.push(x0,12*s)
    ends.use(tar).extrude(plan,1.931,2.127)
    for(let r of [8,11.56]){
     const arc=a=>[x+s*r*sin(a),2.14,-s*r*cos(a)]
     for(let k=0;k<32;k++){
      if(k%4>=2&&r===8)continue
      rod(ends,paint,arc(k*PI/32),arc((k+1)*PI/32),.047,4)
     }
    }
    ends.use(yellow).box(x-s*.672,2.138,0,1.34,.018,.255)
   }
   // All motor traffic shares bridges8's slope and braking model.
  }
 }})
}
