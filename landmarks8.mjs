// The apse and south portal follow the detached OSM outline, rather than facing the river.
// Detail is reconstructed from the front and side views, not a laser survey.
import {Geo} from 'toronto/core/geo.ts'
import {Face,boss,band,sheet,circle,slab,hip,gableSlopes} from 'toronto/models/landmarks/kit.ts'
import {mat,put,pose,label,rod} from './scene.mjs'
const {sin,cos,PI,abs}=Math, sides=[-1,1]
function wanghailou(){
 const g=put(new Geo(),pose(-961,2.1,-1671,-.05))
 const brick=mat('727572',8,0,.065,'e69444'),trim=mat('aaa99f',8,0,.16,'ffbc69'),
  limestone=mat('c7bda6',8,0,.20,'ffd292'),sill=mat('918b7e',8),shade=mat('44474a'),
  deep=mat('282d32'),iron=mat('273236',0,.37),brass=mat('aa8150',0,.55,.25,'ffd394'),
  roof=mat('425657',0,.31),seam=mat('647574',0,.29),wood=mat('643524',7),panel=mat('46251a',7),
  window=mat('32444c',2,.27,.46,'ffc774'),blue=mat('365973',2,.21,.65,'70bcf4'),
  ruby=mat('84423b',2,.26,.88,'ff6240'),lit=mat('efdfb7',0,.14,1.31,'ffbc56')
 const face=(x,z)=>new Face([x,0,z],1,0,17)
 const ring=(f,x,y,r,t,d,m,n=26)=>band(g.use(m),f,circle(x,y,r+t,n),circle(x,y,r,n),d)
 function arch(x,y,r,h,rise,n=6){
  let q=[[x-r,y],[x+r,y]]
  for(let i=0;i<=2*n;i++){
   let t=i/n-1
   q.push([x-Math.sign(t)*r*(1.55*abs(t)-.55*t*t),y+h+rise*(1-abs(t)**1.52)])
  }
  return q
 }
 function lancet(f,x,y,r,h,rise,glass=window,t=.13,d=.02,split=1){
  const outline=(k)=>arch(x,y-k,r+k,h+k,rise+k*1.46)
  const ring1=outline(t),edge=outline(t*1.44),inside=outline(0)
  sheet(g.use(glass),f,inside,[],d)
  boss(g.use(trim),f,ring1,d-.022,d+.117,[inside])
  band(g.use(sill),f,edge,ring1,d+.055)
  slab(g.use(limestone),f,x-r-t*1.86,y-.17,x+r+t*1.86,y-.035,d-.02,d+.195)
  if(split){
   for(let k=1;k<=split;k++){
    const u=x+r*(k*2/(split+1)-1)
    slab(g.use(iron),f,u-.029,y,u+.029,y+h+rise*(1-abs(u-x)/r),d,d+.053)
   }
   for(let v=.82;v<h+.01;v+=.81)slab(g.use(iron),f,x-r,y+v-.03,x+r,y+v+.03,d,d+.054)
  }
 }
 // Eight bays on each flank, projecting buttresses, dressed courses and standing seams.
 const nave=face(0,17.1)
 g.use(brick).box(0,5.45,-.45,16.22,10.9,35.1)
 g.use(trim).box(0,10.82,-.45,16.71,.31,35.45)
 gableSlopes(g.use(roof),nave,-8.38,8.38,10.96,3.8,.33,-35.5)
 sheet(g.use(brick),new Face([0,0,-18.01],-1,0,17),[[-8.2,10.8],[8.2,10.8],[0,14.75]])
 g.use(seam).box(0,14.79,-.49,.32,.18,35.92)
 for(const s of sides){
  const f=new Face([8.11*s,0,0],0,-s,35)
  for(let i=0;i<=36;i++){
   const z=17.31-i*.987
   rod(g,seam,[0,14.79,z],[s*8.39,10.99,z],.041,5)
  }
  for(const [y,h,m] of [[.49,.95,sill],[1.12,.22,trim],[2.46,.18,limestone],[3.05,.29,limestone],[6.73,.19,limestone],[9.16,.21,limestone],[10.42,.16,trim],[10.65,.09,shade]])
   g.use(m).box(s*8.115,y,-.44,.15,h,35.17)
  for(let i=0;i<=8;i++){
   const z=-17.75+4.15*i
   g.use(brick).box(s*8.31,5.32,z,.66,10.64,.69)
   g.use(trim).box(s*8.42,.78,z,.82,1.53,.93)
   for(const y of [1.55,3.04,6.74,9.17,10.36])
    g.use(limestone).box(s*8.43,y,z,.77,.2,.83)
   if(i===8)continue
   const u=-s*(z+2.074)
   lancet(f,u,2.89,1.05,4.73,1.67,i%4===3?blue:window,.146,.097,2)
   ring(f,u,7.9,.34,.069,.211,trim,16)
   for(const a of sides)rod(g,trim,f.p(u+a*.35,7.64,.173),f.p(u,8.74,.173),.049,5)
   slab(g.use(shade),f,u-.42,.54,u+.42,1.02,.09,.13)
  }
 }
 // Polygonal chancel is narrower and deeper than the nave.
 const apse=[4.45,-17,4.45,-22.2,2.37,-25.05,-2.37,-25.05,-4.45,-22.2,-4.45,-17]
 g.use(brick).extrude(apse,0,9.55)
 for(const [j,f] of Face.ring(apse).entries()){
  if(j===5)continue
  const l=f.len
  for(const y of [1.1,2.4,6.5,9.34])slab(g.use(trim),f,0,y,l,y+.22,0,.16)
  lancet(f,l/2,2.55,.74,4.05,1.38,window,.13,.17,1)
  g.use(roof).face3(f.p(0,9.55,0),f.p(l,9.55,0),[0,12.1,-18])
 }
 const front=face(0,21.55)
 function doorway(f,x,r,top){
  const h=top-.49
  lancet(f,x,.49,r,h,.46,wood,.18,.08,0)
  for(const s of sides){
   for(const [v,H] of [[.95,.56],[(h+1.53)/2,h-1.65],[h+.22,.29]]){
    slab(g.use(panel),f,x+s*r*.5-r*.39,v-H/2,x+s*r*.5+r*.39,v+H/2,.09,.122)
    slab(g.use(wood),f,x+s*r*.5-r*.34,v-H/2+.061,x+s*r*.5+r*.34,v+H/2-.061,.122,.152)
   }
   slab(g.use(brass),f,x+s*.15-.036,1.66,x+s*.15+.036,2.06,.137,.185)
  }
  slab(g.use(panel),f,x-.027,.49,x+.027,top+.43,.11,.15)
  for(let k=0;k<3;k++)slab(g.use(sill),f,x-r-.51,.015,x+r+.51,.167*(k+1),0,1.43-k*.33)
 }
 function tower(x,w,h,z,depth){
  const main=x===0,half=w/2,f=face(x,z),rear=z-depth
  g.use(brick).box(x,h/2,z-depth/2,w,h,depth)
  const tops=[[-1.87,.18,.17,sill],[-1.59,.16,.26,trim],[-.24,.18,.19,shade],[-.07,.22,.29,trim],[.072,.063,.27,brass]]
  for(const [delta,H,e,m] of tops)g.use(m).box(x,h+delta,z-depth/2,w+2*e,H,depth+2*e)
  const walls=[f,new Face([x,0,rear],-1,0,w),...sides.map(s=>new Face([x+s*half,0,z-depth/2],0,-s,depth))]
  for(const [j,wall] of walls.entries()){
   const L=j<2?w:depth,n=Math.round(L/.76)
   for(let t=0;t<n;t++){
    const u=(t+.5-n/2)*L/n
    sheet(g.use(shade),wall,arch(u,h-1.38,.23,.56,.29,3),[],.035)
    slab(g.use(sill),wall,u-.145,h-1.38,u+.145,h-.73,.036,.058)
   }
   if(j!==0){
    const N=main?2:1
    for(let i=0;i<N;i++){
     const u=(i-(N-1)*.5)*1.8
     lancet(wall,u,h-5.84,.54,2.8,.81,deep,.11,.031,0)
     for(let j=0;j<10;j++)slab(g.use(shade),wall,u-.55,h-5.72+j*.28,u+.55,h-5.63+j*.28,.04,.11)
    }
   }
  }
  for(const s of sides){
   const u=x+s*(half-.17)
   g.use(trim).box(u,h*.47,z+.10,.44,h*.94,.64)
   g.use(brick).box(u,h*.41,z+.34,.36,h*.82,.38)
   for(const y of [1.12,3.74,5.41,9.34,h-5.91,h-2.23])
    g.use(limestone).box(u,y,z+.21,.67,.182,.81)
   g.use(trim).box(u,h-.37,z,.62,1.45,.71)
   g.use(sill).box(u,h+.34,z,.78,.15,.87)
   g.use(limestone).box(u,h+.57,z,.42,.43,.45)
  }
  for(let i=0;i<4;i++)g.use(trim).box(x,h+.18+i*.27,z-.41,1.67-i*.32,.28,1.16-i*.19)
  g.use(iron).box(x,h+2.01,z-.41,.136,2.14,.126).box(x,h+2.46,z-.41,1.41,.13,.126)
  g.use(brass).box(x,h+2.01,z-.334,.063,2.14,.028).box(x,h+2.46,z-.334,1.41,.058,.028)
  if(!main){
   const side=new Face([x+Math.sign(x)*half,0,z-depth/2],0,-Math.sign(x),depth)
   for(const y of [1.12,3.74,5.41,9.34,h-5.91])slab(g.use(trim),side,-depth/2,y-.08,depth/2,y+.08,-.028,.089)
   lancet(side,0,4.06,.94,3.22,1.52,window,.142,.11,2)
   lancet(side,0,1.48,.44,1.19,.76,deep,.11,.06,1)
   doorway(f,0,1.03,3.18)
   lancet(f,0,3.95,1.35,3.88,2.19,window,.16,.067,2)
   for(let t=0;t<4;t++)ring(f,(t-1.5)*.61,8.16,.216,.058,.21,trim,11)
   for(const s of sides)lancet(f,.74*s,10.58,.49,2.1,.84,deep,.13,.074,1)
   for(let i=0;i<6;i++)g.use(sill).box(x,(i+1)*.4+5.32,z+.186,2.62,.054,.116)
  }
 }
 for(const s of sides)tower(s*5.9,4.53,15.91,21.18,5.07)
 tower(0,7.24,19.73,21.55,5.73)
 doorway(front,0,1.92,3.48)
 // Recessed multi-order portal and layered rose tracery.
 const loop=(r,b)=>arch(0,b,r,9.07-b,r*1.56,11)
 sheet(g.use(shade),front,loop(3.16,4.21),[],.039)
 for(const [r,t,d,m] of [[3.03,.14,.28,trim],[2.88,.08,.219,sill],[2.72,.101,.17,limestone]])
  boss(g.use(m),front,loop(r+t,4.17),.034,d,[loop(r,4.3)])
 for(const s of sides){
  lancet(front,1.16*s,14.13,.85,2.32,1.19,deep,.13,.055,1)
  for(let j=0;j<9;j++)slab(g.use(shade),front,1.16*s-.83,14.29+.24*j,1.16*s+.83,14.36+.24*j,.061,.132)
  for(let i=0;i<6;i++){
   const x=s*(2.995-i*.373),y=10.61+i*.59
   g.use(trim).box(x,y+.39,21.75,.25,.98,.43)
   g.use(limestone).box(x,y+.94,21.75,.35,.15,.51)
  }
 }
 const y=8.54
 sheet(g.use(deep),front,circle(0,y,2.65,48),[],.071)
 for(const [r,t,d,m] of [[2.43,.20,.24,trim],[2.31,.078,.261,limestone],[2.12,.067,.22,sill],[.55,.092,.248,limestone]])
  ring(front,0,y,r,t,d,m,48)
 for(let i=0;i<12;i++){
  const a=i*PI/6,xy=(t,r)=>[r*sin(a+t),y+r*cos(a+t)]
  const petal=[xy(-.08,.64),xy(-.205,1.4),xy(-.19,1.76),xy(0,2.08),xy(.19,1.76),xy(.205,1.4),xy(.08,.64)].reverse()
  sheet(g.use(i%2?window:blue),front,petal,[],.122)
  for(let j=0;j<6;j++)rod(g,trim,front.p(...petal[j],.22),front.p(...petal[j+1],.22),.049,5)
  sheet(g.use(ruby),front,circle(...xy(.262,1.99),.116,8),[],.18)
  ring(front,...xy(.262,1.99),.116,.045,.21,sill,10)
 }
 sheet(g.use(ruby),front,circle(0,y,.54,18),[],.136)
 g.use(brass).box(0,y,21.82,.11,.93,.087).box(0,y+.09,21.82,.63,.094,.087)
 for(let i=-2;i<=2;i++)lancet(front,i*.88,4.72,.29,.66,.48,deep,.072,.09,0)
 for(const s of sides)for(const x of [3.42,7.89])
  g.use(lit).box(s*x,.254,22.05,.41,.101,.21)
 courtyard(g,{brick,trim,sill,iron,wood,window})
}

function courtyard(g,{brick,trim,sill,iron,wood,window}){
 const paving=mat('b4aa98',3),green=mat('596f37',4),dark=mat('37403d',0,.2),wall=mat('afa79a',8),tile=mat('60625e')
 const border=[-13,25.93,-13,-29.4,16,-29.4,16,21.3,9.5,25.93]
 g.use(paving).extrude(border,-.06,.048)
 // The forecourt narrows quickly on the bridge side. Keep a clear sightline down the nave.
 for(const f of Face.ring(border)){
  const n=Math.ceil(f.len/3.45)
  for(let i=0;i<n;i++){
   const a=i*f.len/n,b=(i+1)*f.len/n,u=(a+b)/2
   const [x,,z]=f.p(u,0),gate=z>25&&abs(x)<1.91
   if(!gate)slab(g.use(brick),f,a,.01,b,.52,-.32,.05)
   slab(g.use(brick),f,a-.245,0,a+.245,2.24,-.36,.14)
   slab(g.use(trim),f,a-.313,2.21,a+.313,2.34,-.415,.2)
   slab(g.use(sill),f,a-.19,2.34,a+.19,2.52,-.32,.1)
   for(const h of [gate?.22:.59,1.52,1.75])slab(g.use(iron),f,a,h,b,h+.057,-.13,-.056)
   for(let j=1;j<15;j++){
    const p=a+(b-a)*j/15,y=2.02+(gate?.53:.14)*sin(PI*j/15)
    slab(g.use(iron),f,p-.018,gate?.21:.43,p+.018,y,-.119,-.079,'tb')
    if(z>19)g.use(iron).cylinder(f.p(p,y,-.1),f.p(p,y+.126,-.1),.055,.001,4,false)
   }
  }
 }
 g.use(brick).box(-8.83,1.15,25.88,3.21,2.29,.39)
 g.use(trim).box(-8.83,2.29,25.88,3.47,.16,.55)
 label(g,'望海楼天主堂',-8.83,1.42,26.094,2.93,.52,0,'#45382a','#ecc47a')
 for(let s of sides)for(let z=-21;z<16;z+=5){
  g.use(sill).box(s*10.6,.19,z,1.38,.35,4.84)
  g.use(green).box(s*10.6,.61,z,1.21,.53,4.65)
 }
 // Secondary courtyard buildings are low, generic infill.
 function school(x,z,w,d,n){
  const h=3.6*n+.48
  g.use(wall).box(x,h/2,z,w,h,d)
  g.use(trim).box(x,h,z,w+.56,.32,d+.56)
  hip(g.use(tile),x-w/2-.48,z-d/2-.48,x+w/2+.48,z+d/2+.48,h+.12,2.31,.08)
  for(const f of Face.ring([x-w/2,z-d/2,x-w/2,z+d/2,x+w/2,z+d/2,x+w/2,z-d/2])){
   const count=Math.floor(f.len/3)
   for(let j=0;j<n;j++){
    const y=3.6*j
    slab(g.use(brick),f,0,y,f.len,y+.43,-.02,.084)
    slab(g.use(trim),f,0,y+.42,f.len,y+.55,-.02,.133)
    for(let i=0;i<count;i++){
     const u=(i+.5)*f.len/count,door=j===0&&i===Math.floor(count/2)
     slab(g.use(trim),f,u-1,y+(door?0:.89),u+1,y+3.15,0,.12)
     slab(g.use(door?wood:window),f,u-.846,y+(door?.06:1.02),u+.846,y+2.98,.12,.146)
     slab(g.use(dark),f,u-.041,y+(door?.06:1.01),u+.041,y+2.98,.14,.17)
     slab(g.use(dark),f,u-.854,y+2.42,u+.854,y+2.49,.14,.169)
    }
   }
  }
 }
 for(const a of [[-13,-44,44,12,2],[25,-6,10,34,2],[41,-45,44,12,3],[6,-71,67,13,3],[64,-15,21,31,3],[91,-56,17,27,4]])school(...a)
 const leaves=[green,mat('657c43',4),mat('415c3a',4)]
 for(const [x,z,j] of [[-26,-26,1],[-18,-22,2],[-12,-33,0],[11,-33,1],[16,-23,2],[16,-5,1],[34,-22,2],[41,-19,1],[49,-26,0],[49,0,1],[79,-17,2],[82,-31,0]]){
  const h=4.6+j*.86
  rod(g,wood,[x,0,z],[x,h,z],.144,8)
  g.use(leaves[j]).ellipsoid([x,h,z],[2.17,2.87,2.37],9,6)
  for(const s of sides)g.use(leaves[(j+(s>0?1:2))%3]).ellipsoid([x+s*1.44,h-.43,z+s*.5],[1.61,1.66,1.55],8,5)
 }
}

export function landmarks8(){
 wanghailou()
 jinta()
 lionApproach()
}

// Use the Shizilin bridge frame so the deck edges and divided road meet
// exactly. The outer tangents follow the two cut lines in fabric.json.
function lionApproach(){
 const g=put(new Geo(),pose(-1019,2.1,-1584,.48))
 const asphalt=mat('474949',4),white=mat('dddac8'),amber=mat('dda858'),kerb=mat('b6b09e',3),
  paving=mat('bab2a0',3),banding=mat('827e75',3),wall=mat('9a9489',8),cap=mat('cec7b6',8),
  ochre=mat('d2ae6c'),brass=mat('967243',0,.53),wood=mat('895137',7),iron=mat('314141',0,.4),
  warm=mat('fff1cf',0,.17,1.45,'ffaf50'),hedge=mat('4a692f',4),turf=mat('677e42',4)
 const fill=(m,h,a)=>g.use(m).cap(a,h)
 const p=(x,z,h)=>[x,h,z]
 const ends=[[183.7467,17.36244],[175.4947,33.21304]]
 const edge=(s,t,k,h)=>{
  const [X,Z]=ends[(s+1)/2],a=s>0?.54076:.52265,u=1-t
  const x=u*u*u*92.8+3*u*u*t*127+3*u*t*t*(X-29*cos(a))+t*t*t*X
  const z=(u*u*u+3*u*u*t)*s*7.83+3*u*t*t*(Z-29*sin(a))+t*t*t*Z
  const A=Math.atan2(2*u*t*(Z-29*sin(a)-s*7.83)+t*t*29*sin(a),
     u*u*34.2+2*u*t*(X-29*cos(a)-127)+t*t*29*cos(a))
  const w=s*k*(7.83+.67*t)
  return [x-w*sin(A),h,z+w*cos(A)]
 }
 function ribbon(m,s,l,r,y,a,b){
  const A=edge(s,a,l,y),B=edge(s,b,l,y),C=edge(s,b,r,y),D=edge(s,a,r,y)
  g.use(m).quad(...(s===1?[A,D,C,B]:[A,B,C,D]))
 }
 for(const s of sides){
  for(let i=0;i<40;i++){
   const a=i/40,b=(i+1)/40
   if(s===1){
    const median=(sign,t)=>edge(sign,t,-.965,.041)
    g.use(banding).quad(median(-1,a),median(1,a),median(1,b),median(-1,b))
   }
   ribbon(kerb,s,-1,1.46,.019,a,b)
   ribbon(asphalt,s,-1.013,1,s>0?.061:.06,a,b)
   if(i<3||i>5)ribbon(amber,s,-.978,-.962,.074,a,b)
   if(s<0||i>22)ribbon(white,s,.945,.961,.073,a,b)
   if(i%4===3&&i>5)for(let j of [-.5,0,.5])ribbon(white,s,j-.009,j+.009,.073,a,b)
   if(s===1&&i<29)continue
   ribbon(banding,s,1,1.028,.092,a,b)
   ribbon(paving,s,1.032,1.448,.051,a,b)
   ribbon(ochre,s,1.231,1.269,.063,a,b)
   if(i%2===0){
    const [x,,z]=edge(s,a,1.088,0)
    g.use(iron).cylinder([x,.01,z],[x,.72,z],.092,.083,7)
    g.use(brass).cylinder([x,.64,z],[x,.71,z],.094,.09,7)
   }
  }
  for(let j=0;j<16;j++)ribbon(white,s,-.953+.12*j,-.897+.12*j,.083,.083,.127)
  ribbon(white,s,-.934,.925,.083,s<0?.145:.059,s<0?.149:.063)
 }
 // The river road continues under the bridge. Taper the disconnected
 // upper stub into the quayside, and merge the slip lane on the other side.
 fill(kerb,.012,[59.61,-89.1,71,-90.7,71,-79,66,-55,63,-57])
 fill(asphalt,.052,[59.62,-89,69.16,-90.4,69.9,-81,64,-51,63.35,-51,60.68,-81])
 fill(white,.066,[68.71,-90.2,68.88,-90.2,69.61,-81,64.2,-52,64.03,-52,69.42,-81])
 fill(asphalt,.053,[68.19,25.34,78.66,25,80.5,20.1,68.01,20.1])
 fill(asphalt,.054,[79.9,26.31,91,20.53,107,17.2,135,19.32,149,30,124,28.5,106,27.5,94,30,84.9,35])
 fill(white,.069,[84.7,34.61,94,29.6,106,27.11,124,28.1,149,29.57,149,29.72,124,28.26,106,27.27,94,29.75,84.75,34.76])
 fill(amber,.068,[82.47,30.55,92.8,25.09,106,22.36,124,23.71,130,24.19,130,24.32,124,23.84,106,22.49,92.8,25.23,82.5,30.68])
 fill(asphalt,.055,[79,20.08,121,15,141,25,104,24,79,29])
 fill(kerb,.026,[85,35,94,30,106,27.5,124,28.5,149,30,163,37,132,55,108,44,89,35])
 fill(kerb,.028,[95,-20,105,-33,123,-59,150,-44,133,-19,122,-15])
 fill(paving,.036,[132,-17,156,-12,176,-37,193,-24,191,5,170,-3])
 fill(banding,.043,[115,-19,133,-51,134,-50.5,116,-18.5])
 fill(banding,.044,[117,-20,135,-10,135,-11,117,-21])
 fill(turf,.052,[159,-10,172,-27,186,-22,186,-7,177,-4])

 // Keep sightlines open in front of the rose window; use only low beds and
 // benches on the side facing the river, and canopy trees on the back street.
 const leaves=['627b3c','678447','41643a','8a913e'].map(c=>mat(c,4))
 function tree(x,z,h,j){
  g.use(wood).cylinder(p(x,z,.05),p(x,z,h*.81),.19,.077,8)
  for(let i=0;i<6;i++){
   const a=i*2.4+j,r=h*(.109+.065*sin(i*4)),l=h*(.67+.13*sin(i*2.49))
   const q=p(x+r*cos(a),z+r*sin(a),l)
   rod(g,wood,p(x,z,h*.36),q,.065,5)
   g.use(leaves[(j+i%2)%4]).ellipsoid(q,[h*.183,h*.245,h*.188],7,5)
  }
 }
 function lamp(x,z,h=5.21){
  g.use(iron).lathe(x,z,[[.25,0],[.23,.34],[.15,.44],[.13,.95],[.077,1.23],[.063,h],[.15,h+.16]],9)
  g.use(brass).box(x,h-.03,z,1.46,.103,.104)
  for(const i of [-1,0,1]){
   const u=x+i*.66,y=h+(i===0?.33:.12)
   g.use(iron).cylinder(p(u,z,h),p(u,z,y),.067,.167,7)
   g.use(warm).ellipsoid(p(u,z,y+.19),[.183,.251,.183],8,6)
   g.use(brass).cylinder(p(u,z,y+.33),p(u,z,y+.51),.193,.062,7)
  }
 }
 function bed(x,z,r){
  const pt=(a,r,h)=>p(x+r*cos(a),z+r*sin(a),h)
  g.use(wall).cylinder(p(x,z,.02),p(x,z,.41),r,r,24)
  g.use(cap).cylinder(p(x,z,.41),p(x,z,.53),r+.09,r+.09,24)
  g.use(turf).cylinder(p(x,z,.53),p(x,z,.64),r-.29,r-.31,24)
  for(let i=0;i<24;i++){
   const a=i*PI/12,b=a+PI/12
   if(i%12>1&&i%12<10){
    for(let j=0;j<4;j++){
     const d=r-.13+.138*j
     g.use(wood).quad(pt(a,d,.557),pt(b,d,.557),pt(b,d+.116,.557),pt(a,d+.116,.557))
    }
    g.use(wood).quad(pt(a,r+.397,.557),pt(b,r+.397,.557),pt(b,r+.397,.464),pt(a,r+.397,.464))
   }
   g.use(leaves[i%3]).ellipsoid(pt(a,r-.71,.76),[.53,.41,.57],6,4)
  }
 }
 function seat(x,z){
  for(const s of sides)g.use(iron).box(x+s*.93,.31,z,.092,.54,.56)
  for(let j=0;j<4;j++)g.use(wood).box(x,.55,z-.25+j*.166,2.3,.123,.139)
 }
 fill(paving,.027,[66,-45,71,-81,78,-92,94,-83,68,-37])
 fill(banding,.041,[67.4,-45,72.03,-81,78.31,-91.61,79,-91.03,72.66,-80.76,67.88,-45])
 fill(banding,.042,[69,-41,92,-83,93,-82.6,69.58,-40.86])
 fill(turf,.057,[72.1,-79,78.91,-90.5,89.95,-84,81,-79])
 for(const a of [[75.6,-65.1,3.08],[71.6,-54.3,1.63],[119,-22.4,2.39],[128,-36,2.73],[161,-10,3.1],[103,34.48,2.42],[130,40.8,3.49],[150,45.1,3.59]])bed(...a)
 for(const a of [[75,-81,6.76,1],[83,-82,7.34,0],[87,-86,6.89,2],[119,-22.4,5.6,3],[128,-36,7,1],[161,-10,7.03,1],[103,34.48,6.1,0],[130,40.8,7.92,2],[150,45.1,8.35,0],[165,42,6.46,1],[179,-10,7.3,2],[190,-12,6.86,1]])tree(...a)
 for(const a of [[75,-74],[112,-18],[148,-11],[180,1],[97,33],[137,35],[166,50]])lamp(...a)
 for(const a of [[74,-59],[77,-72],[119,-28],[120,36],[138,42]])seat(...a)
 for(let i=0;i<5;i++){
  const x=117+i*4,z=32+.49*i
  g.use(wall).box(x,.25,z,3.98,.48,1.37)
  g.use(hedge).box(x,.64,z,3.96,.58,1.19)
 }
 for(const [x,z] of [[126,-27],[136,-20],[168,-18],[171,-13]]){
  g.use(cap).box(x,.26,z,4.02,.54,1.72)
  g.use(hedge).box(x,.79,z,3.81,.76,1.52)
 }
}

// SOM's 337 m office tower in Heping, not the CTF tower in Binhai.
// Fit the 48 × 81 m curved plan to the long axis of the 337 m contour.
// The shaft swells slightly at the foot before narrowing towards the crown.
function jinta(){
 const g=put(new Geo(),pose(-310,2.1,336,.39)),N=112
 const dark=mat('203342',0,.45),alloy=mat('aabbc2',0,.66),rail=mat('6e8c9e',0,.52),
  seal=mat('304d5f',2,.51),silver=mat('c6d0ce',0,.53,.32,'bfdffa'),
  cold=mat('7696aa',0,.32,1.21,'85d1ff'),warm=mat('b7ab93',0,.41,1.17,'ffb869'),
  peacock=mat('27637c',2,.40,.18,'117bb2'),porch=mat('4e7484',2,.26,.33,'fed2a6'),
  stone=mat('9c9e9d',8),pavement=mat('b3aea1',3),green=mat('4c7039',4)
 const panes=['38647c','416e86','4c7a8e','588296','5c8aa1','7c9eac','6591a5','48788e'].map(c=>mat(c,2,.44,.029,'307ec0'))
 const offices=['ffd280','d7eeff','f4efe1','93c5f8','ffbf6e'].map((c,i)=>mat(i%2?'527c91':'467184',2,.37,.25+i*.045,c))
 function p(i,y,d=0){
  const t=y/336.9,a=i*2*PI/N,u=sin(a),v=cos(a)
  const w=24.04*(1+.025*sin(PI*t)-.196*t*t),l=40.62*(1+.033*sin(PI*t)-.274*t*t)
  return [(w+d)*u*(1+.089*v*v)+.54*v,y,(l+d)*v*(1+.041*u*u)]
 }
 function strip(m,i,j,y,Y,d=0,D=d){
  g.use(m).quad(p(i,y,d),p(j,y,d),p(j,Y,D),p(i,Y,D))
 }
 function belt(m,y,Y,d=0,D=d){
  for(let i=0;i<N;i++)strip(m,i,i+1,y,Y,d,D)
 }
 // Each curtain-wall panel is indexed by floor and bay; lit office banks span several panes.
 let seed=912
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const floors=71,fh=4.32
 for(let k=0;k<floors;k++){
  const y=12.25+fh*k,technical=k===14||k===36||k===56
  let light,run=0
  for(let i=0;i<N;i++){
   if(run--<=0){
    light=random()<.128?offices[Math.floor(random()*5)]:null
    run=Math.floor(random()*5)
   }
   const v=sin(2*PI*i/N),m=panes[Math.floor(3.5+1.8*v+.97*sin(i*.606)+random()*.61)]
   strip(technical?dark:seal,i,i+1,y,y+.93)
   strip(technical?peacock:light??m,i,i+1,y+.93,y+fh-.093)
   strip(technical?cold:rail,i,i+1,y+fh-.093,y+fh)
   if(technical){
    for(let a=1.31;a<3.89;a+=.71)strip(dark,i,i+1,y+a,y+a+.115,.036)
   }
  }
 }
 const crown=12.25+floors*fh
 for(let i=0;i<N;i++){
  strip(porch,i,i+1,0,12.25)
  for(const y of [3.81,7.62,11.43])strip(alloy,i,i+1,y,y+.14,.11)
  strip(peacock,i,i+1,crown,336.89)
  for(let h=0;h<4;h++)strip(h===0?silver:rail,i,i+1,crown+h*4.1,crown+h*4.1+.23,.14)
  // A shallow projecting fin, with a brushed face and a dark return.
  const main=i%7===0,r=main?.17:.078
  for(let j=0;j<18;j++){
   const h=336.87*j/18,H=336.87*(j+1)/18
   strip(main?cold:rail,i-r*.5,i+r*.5,h,H,.193)
   g.use(dark).quad(p(i+r*.5,h,.193),p(i+r*.5,h,-.019),p(i+r*.5,H,-.019),p(i+r*.5,H,.193))
   if(main)g.use(alloy).quad(p(i-r*.5,h,-.019),p(i-r*.5,h,.193),p(i-r*.5,H,.193),p(i-r*.5,H,-.019))
  }
  if(i%2===0)strip(silver,i+.45,i+.54,crown,336.87,.21)
 }
 belt(cold,336.44,336.9,.28)
 belt(alloy,336.87,336.9,.28,-.85)
 belt(dark,333.97,336.9,-.85)
 const cap=Array.from({length:N},(_,i)=>{const [x,,z]=p(i,334);return [x,z]}).flat()
 g.use(rail).cap(cap,334)
 g.use(dark).box(0,334.45,0,17.5,.86,30)
 for(const s of sides)for(let i=-2;i<=2;i++){
  g.use(alloy).box(s*4.66,335.16,i*5.42,6.61,1.16,4.81)
  g.use(dark).cylinder([s*4.66,335.74,i*5.42],[s*4.66,335.88,i*5.42],1.74,1.74,16)
 }
 // Forecourt and high lobby on the river end of the long axis. Rounded low retail wings to the south.
 const plaza=[-32,-35,-15,-46,0,-49,16,-46,32,-35,35,-25,35,25,25,37,12,44,-12,44,-25,37,-35,25,-35,-25]
 g.use(pavement).extrude(plaza,-.04,.079)
 for(const s of sides){
  const outline=[[17,-23],[25,-23],[32,-19],[35,-12],[35,17],[33,23],[29,29],[21,34],[12,36],[10,25],[16,13]].map(([x,z])=>[s*x,z])
  if(s>0)outline.reverse()
  const ring=outline.flat()
  g.use(stone).extrude(ring,.11,18.71)
  for(const f of Face.ring(ring)){
   const w=f.len,n=Math.max(1,Math.round(w/2.32))
   for(let j=0;j<3;j++){
    const y=6*j+.16
    slab(g.use(porch),f,0,y,w,y+5.15,0,.05)
    slab(g.use(dark),f,0,y+5.15,w,y+5.91,0,.13)
    slab(g.use(warm),f,0,y+5.78,w,y+5.88,.129,.184)
    for(let i=0;i<n;i++){
     const u=(i+.5)*w/n
     slab(g.use(rail),f,u-.083,y,u+.083,y+5.17,.044,.22)
    }
   }
   slab(g.use(alloy),f,0,18.09,w,18.83,-.05,.47)
  }
  for(let j=0;j<2;j++){
   const x=s*(16+10*j),z=-34+7*j
   g.use(rail).box(x,.36,z,8,.62,3.62)
   g.use(green).box(x,.93,z,7.74,.69,3.33)
   for(let k=-1;k<=1;k++){
    g.use(dark).cylinder([x+k*2.4,1,z],[x+k*2.4,3.31,z],.1,.084,7)
    g.use(green).ellipsoid([x+k*2.4,3.52,z],[1.42,1.61,1.45],9,6)
   }
  }
  for(let j=0;j<5;j++){
   const x=s*(10+j*1.82),z=-42+j*.89
   g.use(dark).cylinder([x,.072,z],[x,.77,z],.12,.102,8)
   g.use(warm).cylinder([x,.77,z],[x,.91,z],.104,.104,8)
  }
  for(const x of [4.8,8.3]){
   g.use(alloy).cylinder([x*s,.05,-43.2],[x*s,5.93,-43.2],.205,.182,10)
  }
 }
 g.use(porch).box(0,2.91,-40.05,16,5.77,2.29)
 g.use(dark).box(0,5.86,-41.06,19.42,.49,7.74)
 g.use(warm).box(0,5.77,-44.94,19.47,.112,.05)
 for(let j=-6;j<=6;j++)g.use(alloy).box(j*1.32,2.88,-41.25,.098,5.66,.117)
 for(let j=-8;j<=8;j++)g.use(alloy).box(j*1.18,6.16,-41.67,.118,.17,6.42)
 g.use(dark).box(0,4.96,-41.41,9.56,1.21,.21)
 label(g,'天津环球金融中心',0,4.96,-41.53,8.43,1.07,PI,'#273541','#f3ead4')
}
