// Rebuilt from clipped street blocks, see checks/bake.py. Roads and buildings use the same cutline.
import {Geo} from 'toronto/core/geo.ts'
import {pose,put,mat,stone,asphalt,green,iron,wood,lamp,gray} from './scene.mjs'
import data from './fabric.json' with {type:'json'}
import {shoreInfo} from './route.mjs'
const {min,max,hypot,floor,cos,sin,PI}=Math
const options={bottom:false}
export function fabric(trees,light){
 let seed=85416
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),pick=a=>a[floor(r()*a.length)]
 const cells=new Map()
 function geo(x,z){
  const key=(floor(x/234)+30)*128+floor(z/234)
  if(!cells.has(key))cells.set(key,put(new Geo()))
  return cells.get(key)
 }
 const lines=mat('e1deca'),center=mat('dbaf5a'),curb=mat('b6b09e',3),foot=mat('c6b49d',3),base=mat('7f7b72',4)
 const moss=['527145','738b52','7e935e','637a47','829554'].map(c=>mat(c,4))
 const roof=['a04c36','a45b44','794239','6e6460','8f4637'].map(c=>mat(c,8))
 const homes=['cfa58a','b18e7e','b39883','d1b996','d5cbb8','c8aa8b','bacaC7','ca9278','b17f68','ebd8b8'].map(c=>mat(c,5))
 const office=['7b929d','738795','77959c','8a99a0','70929d','a1aaae'].map(c=>mat(c,6))
 const deck=['90877d','888a87','b4ac99','a8a397'].map(c=>mat(c,8))
 const sills=mat('e3d7be',8,.09),glow=mat('e7d9bb',0,.12,.86,'ffb857'),dark=mat('55493d',8)
 const retail=mat('886042',9),shop=['305b55','832e2b','8e6740','395364'].map(c=>mat(c))
 for(const [w,L] of data.roads){
  const rail=w===3.5,path=w<4&&!rail,big=w>=10,y=2.13+w*.0014
  for(let j=2;j<L.length;j+=2){
   const x=L[j-2],z=L[j-1],dx=L[j]-x,dz=L[j+1]-z,l=hypot(dx,dz)
   if(l<.06)continue
   const g=geo(x,z),c=dx/l,s=dz/l
   const p=(u,v,h)=>[x+c*u-s*v,h,z+s*u+c*v]
   function band(m,mid,width,h=y,u=-.37,end=l+.37){
    const a=mid+width*.5,b=mid-width*.5
    g.use(m).quad(p(u,a,h),p(end,a,h),p(end,b,h),p(u,b,h))
   }
   if(rail){
    band(base,0,3.5,2.167)
    for(let v of [-.746,.746])band(iron,v,.143,2.19)
    continue
   }
   if(path){band(foot,0,w,2.14);continue}
   band(curb,0,w+4.66,2.11)
   band(asphalt,0,w)
   if(w<6)continue
   if(big)band(center,0,.18,y+.007)
   for(let v of [-1,1]){
    band(lines,v*(w/2-.33),.116,y+.004)
    if(w>=14)for(let i=2;i<l-3;i+=9)band(lines,v*w*.25,.136,y+.004,i,i+3)
   }
   if(big&&l>22&&shoreInfo(x,z).d<280)for(let u=9;u<l-5;u+=38){
    for(let k of [-1,1])put(light,pose(...p(u,k*(w*.5+.7),2.12),-Math.atan2(s,c),1.32))
   }
  }
 }
 for(const [outline,...holes] of data.parks)geo(...outline.slice(0,2)).use(pick(moss)).cap(outline,2.123,true,holes)
 // The river garden. Stone steps, a paved centre, narrow parterres and curved benches.
 {
  const g=geo(-642,95),p=(a,d,y)=>[-642+d*cos(a),y,95+d*sin(a)]
  const ring=(m,L,R,h,a,b)=>g.use(m).quad(p(a,L,h),p(b,L,h),p(b,R,h),p(a,R,h))
  for(let i=0;i<96;i++){
   let a=i*PI/48,b=(i+1)*PI/48
   ring(foot,.01,29.14,2.145,a,b);ring(stone,29.1,31,2.16,a,b)
   for(let d of [5,10,15,20,25])ring(d===15?glow:gray,d,d+.29,2.16,a,b)
   if(i%12>1&&i%12<10){
    ring(green,22,26.7,2.45,a,b);ring(wood,21.4,22,2.52,a,b)
    for(let f of [22,26.7])g.use(stone).quad2(p(a,f,2.13),p(b,f,2.13),p(b,f,2.47),p(a,f,2.47))
   }
   if(i%6===1)put(light,pose(...p(a,28,2.16),-a,1.11))
  }
 }
 // Reuse a library of small three-dimensional crowns for distant streets.
 const simple=moss.map((m,i)=>{
  const g=new Geo()
  g.use(wood).cylinder([0,0,0],[0,.48,0],.022,.012,4)
  g.use(m).ellipsoid([0,.66,0],[.323,.4,.311],6,4)
  g.use(moss[(i+1)%moss.length]).ellipsoid([.174,.54,-.07],[.208,.274,.21],5,3)
  return g
 })
 for(const [x,z,h] of data.trees){
  let d=shoreInfo(x,z).d
  if(d<202&&r()<.62){
   let tr=trees[floor(r()*9)],m=pose(x,2.12,z,r()*6.28,h/tr.height)
   put(tr.wood[2],m);put(tr.leaves[2],m)
  }else if(d<390||r()<.51)put(pick(simple),pose(x,2.12,z,r()*6.28,h))
 }
 for(const [P,h,x,z,dist] of data.build){
  const g=geo(x,z),H=h+2.1,near=dist<280,tower=h>61||h>33&&r()<.34
  const m=pick(tower?office:homes),terrace=pick(deck),stonework=tower?gray:sills
  const extr=(material,A,B,scale=1,cap=false)=>{
   const poly=scale===1?P:P.map((v,i)=>{let q=i%2?z:x;return q+(v-q)*scale})
   g.use(material).extrude(poly,A,B,{top:cap,bottom:false})
  }
  if(near){
   extr(retail,2.06,5.84);extr(m,5.83,H)
   extr(stonework,5.77,6.08,1.024,true)
  }else extr(m,2.05,H)
  extr(terrace,H-.08,H+.46,1.014,true)
  if(tower||near)extr(tower||r()<.45?glow:sills,H-.5,H-.15,1.018,true)
  let A=0,B=0,w=0,D=0,c=1,s=0
  for(let i=0;i<P.length;i+=2){
   let a=P[i],b=P[i+1],u=P[(i+2)%P.length]-a,v=P[(i+3)%P.length]-b,L=hypot(u,v)
   if(L>w){w=L;c=u/L;s=v/L;A=a;B=b}
   if(near&&L>7){
    let f=(x,h,z)=>[a+x*u/L-z*v/L,h,b+x*v/L+z*u/L]
    const wall=(m,l,r,bot,top,d,e=d)=>g.use(m).quad(f(l,bot,d),f(r,bot,d),f(r,top,e),f(l,top,e))
    if(dist<147){
     for(let j=0,n=Math.floor(L/5.2);j<n;j++){
      let l=j*L/n,q=(j+1)*L/n
      wall(sills,l,l+.49,2.13,min(H,16.8),.11)
      if(j%4===3)continue
      wall(pick(shop),l+.59,q-.22,4.97,5.57,1.26,.1)
      wall(glow,l+.59,q-.22,4.87,4.97,1.26)
     }
    }
    if(h>20&&L>12){
     for(let j of [.12,.88])wall(stonework,L*j-.6,L*j+.6,5.9,H,.09)
     if(!tower)for(let y=9;y<H-3;y+=6.9)wall(sills,L*.23,L*.77,y-.27,y,.51)
    }
   }
  }
  if(w<2)continue
  let U=(x-A)*c+(z-B)*s,V=-(x-A)*s+(z-B)*c
  const p=(u,v,h)=>[A+c*u-s*v,h,B+s*u+c*v]
  if(P.length===8&&h<26&&r()<.81){
   const idx=P.findIndex((v,i)=>i%2===0&&v===A&&P[i+1]===B),q=P[(idx+6)%8]-A,j=P[(idx+7)%8]-B
   D=s*q-c*j
   if(D>4&&Math.abs(c*q+s*j)<.64){
    const rise=H+min(6,D*.24),a=p(-.24,.27,H+.49),b=p(w+.24,.27,H+.49),e=p(-.24,-D-.27,H+.49),f=p(w+.24,-D-.27,H+.49)
    const u=p(D*.29,-D/2,rise),v=p(w-D*.29,-D/2,rise)
    g.use(pick(roof)).quad(a,b,v,u).quad(f,e,u,v).face3(a,u,e).face3(b,f,v)
    continue
   }
  }
  if(tower){
   extr(m,H+.42,H+4.55,.74,true);extr(glow,H+4.5,H+4.8,.75,true)
   g.use(terrace).box(x,H+5.09,z,6,1.42,6)
  }else if(dist<470||h>29){
   g.use(terrace).box(x,H+1.22,z,4.9,1.58,4.72)
   g.use(gray).box(x,H+2.11,z,5.36,.27,5.07)
   if(near&&w>18)for(let i=-1;i<=1;i++)g.use(i?gray:stone).box(...p(U+4.4,V+1.9*i,H+.95),1.27,1,1.53)
  }
 }
}
