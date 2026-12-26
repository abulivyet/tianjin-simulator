import {localCar} from './life.mjs'
import {Geo} from 'toronto/core/geo.ts'
import {beam,Face,slab} from 'toronto/models/landmarks/kit.ts'
import footprints from './buildings.json'
import {pi,cos,mat,glass,gold,lamp,stone,dark,pink,pose,put,fixed,label,rod,creamWall} from './scene.mjs'
export function riverside(){
 // Fit the tower to opposing vectors from the surveyed footprint.
 const r=footprints.find(([h])=>h===99)[1]
 const origin=[(r[0][0]+r[2][0])/2,(r[0][1]+r[2][1])/2]
 const angle=Math.atan2(r[2][1]-r[1][1],r[1][0]-r[2][0])
 const g=put(new Geo(),pose(origin[0],0,origin[1],angle))
 const pane=mat('173550',2,.35),titanium=mat('556775',0,.56),trim=mat('bac7c9',0,.41),deep=mat('152434',0,.36)
 const sky=mat('76b4eb',0,.14,1.74,'579fff'),blueIce=mat('eff6ff',0,.16,1.52,'d4e6ff')
 const stoneBlue=mat('4b6271',8,.28),coal=mat('0c202a',0,.16),sand=mat('d8c6b2',8),smoke=mat('253647',2,.36)
 const facade=['1a3748','274858','294653','132d40','315166','223542'].map(c=>mat(c,2,.27))
 const lit=[mat('264660',2,.22,.82,'ffb569'),mat('344a51',2,.26,1.04,'f5ddae'),mat('36465b',2,.23,.49,'ffcf8f')]
 const green=mat('53ac40',0,.16,.88,'5bed44'),jade=mat('118844',0,.16,.41,'00ca58')
 const panel=(f,m,x,y,w,h,d)=>g.use(m).quad(f.p(x,y,d),f.p(x+w,y,d),f.p(x+w,y+h,d),f.p(x,y+h,d))
 // A recessed window module with the head of the next slab just visible.
 // Individual windows follow the measured bearing of the building.
 const sill=17.2,storey=3.49,levels=22,cornice=sill+storey*levels
 function rooms(f,n,seed,blades){
  let w=f.len/n,depth=blades?(n===10?.39:.69):.33
  for(let j=0;j<levels;j++){
   let y=sill+storey*j
   for(let i=0;i<n;i++){
    let x=i*w,a=Math.floor(Math.abs(Math.sin(i*123.41+j*64.71+seed*52.03)*9731))%271,on=a<59
    let shade=on?lit[a%3]:facade[a%6]
    panel(f,shade,x,y,w,2.73,.04)
    panel(f,on?deep:titanium,x,y+2.73,w,.76,.05)
    // Curtain drawn partway, transom, interior shade and sash.
    if(on||a%3===0){
     let u=a%2?x:x+w*.72
     panel(f,on?smoke:stoneBlue,u,y,w*.28,2.74,.079)
    }
    panel(f,deep,x,y+.7,w,.075,.082)
    panel(f,deep,x+w*.38,y,.09,2.73,.09)
   }
   slab(g.use(blades?coal:trim),f,0,y-.18,f.len,y+.03,.055,.25,'rl')
   if(!blades&&j%3===1)panel(f,blueIce,0,y-.13,f.len,.08,.263)
  }
  for(let i=0;i<=n;i++){
   let x=i*w
   slab(g.use(blades?trim:titanium),f,x-.095,sill-.27,x+.095,cornice+.13,0,depth)
   if(blades){
    // Glazed fin caps above and below a darker reveal at the executive level.
    panel(f,sky,x-.086,sill,.172,58.2,depth+.022)
    panel(f,sky,x-.086,77.34,.172,cornice-77.34,depth+.022)
    if(i<n)slab(g.use(titanium),f,x+w*.62-.06,sill,x+w*.62+.06,cornice,0,depth*.55)
   }
  }
 }
 function monogram(f,u,v,size){
  const pt=(x,y,d=.16)=>f.p(u+x*size,v+y*size,d)
  g.use(green).quad(pt(-.5,-.5),pt(.47,-.5),pt(.5,.5),pt(-.46,.5))
  g.use(jade).quad(pt(-.5,-.5,.18),pt(.47,-.5,.18),pt(.49,.33,.18),pt(-.48,-.17,.18))
  for(let s of [-1,1])beam(g.use(blueIce),pt(s*.21-.036,-.31,.28),pt(s*.21+.036,.31,.28),size*.095,size*.1)
  beam(g.use(blueIce),pt(-.17,.035,.28),pt(.18,-.01,.28),size*.081,size*.083)
 }
 // The two corner towers meet diagonally opposite corners. The other two
 // have an exposed stone blade and recessed service grille facing the river.
 g.use(deep).box(0,56.9,0,35.86,80.8,42.6)
 for(let s of [-1,1]){
  let f=new Face([-12*s,0,22.14*s],s,0,24)
  g.use(coal).box(0,56.3,s*21.62,24.4,79.2,1.04)
  rooms(f,8,s+5,true)
  for(let y of [17.12,76.72,94.02]){
   slab(g.use(titanium),f,-.2,y-.33,24.2,y+.29,-.1,.92)
   panel(f,y<90?blueIce:sky,-.2,y-.23,24.4,.18,.944)
  }
  // Recessed crown and projecting dark sign fascia underneath the parapet.
  slab(g.use(deep),f,-.3,94.14,24.3,101.1,-1,.41)
  for(let j=0;j<=20;j++)slab(g.use(titanium),f,j*1.22-.22,94.24,j*1.22-.08,101.1,.41,.74)
  for(let y of [94.42,100.88])slab(g.use(trim),f,-.36,y-.13,24.36,y+.13,.3,.89)
  g.use(coal).box(0,97.68,s*23.16,23.14,5.87,.68)
  label(g,'天津海河假日酒店',0,99.29,s*23.52,22.35,2.53,s>0?0:pi,'#101f2b','#8fff6a')
  label(g,'Holiday Inn',0,96.36,s*23.52,22.7,3.24,s>0?0:pi,'#101f2b','#88ff62')
  // Staggered metal and glass returns at both sides of the curtain wall.
  g.use(stoneBlue).box(-15.71*s,59.75,20.58*s,6.1,85.7,3.64)
  g.use(deep).box(15.78*s,59.85,19.47*s,6.04,86.32,6.67)
  const c=new Face([12.76*s,0,22.81*s],s,0,6.04)
  rooms(c,2,3+s,false)
  for(let y=94.33;y<103;y+=.63)slab(g.use(titanium),c,0,y,6.04,y+.25,-.3,.28)
  for(let u of [-18.83,-12.73,12.77,18.82]){
   g.use(trim).box(s*u,59.59,s*22.42,.36,86.09,1.53)
   g.use(sky).box(s*u,59.85,s*23.21,.14,85.9,.11)
  }
  for(let j=0;j<=24;j++)g.use(titanium).box(-15.66*s,17.6+j*3.48,22.48*s,5.96,.085,.24)
  for(let i=0;i<5;i++)g.use(titanium).box((-17.96+i*1.06)*s,59.73,22.49*s,.072,84.6,.24)
  monogram(new Face([s*-15.67,0,s*22.69],s,0,5),0,97.7,4.38)
  let flank=new Face([18.04*s,0,16.22*s],0,-s,32.44)
  g.use(deep).box(17.94*s,57.33,0,.2,81.88,32.7)
  rooms(flank,10,s+11,true)
  for(let k of [-1,1]){
   let side=new Face([18.85*s,0,s*(k*19.49+2.94)],0,-s,5.88)
   rooms(side,2,s+4*k+12,false)
   g.use(deep).box(s*18.38,98.32,s*k*19.47,1,8.41,6.21)
   g.use(trim).box(s*15.76,102.98,s*k*19.47,6.55,.44,6.97)
   g.use(pink).box(s*18.53,103.59,s*k*22.36,.26,.55,.26)
  }
  const upper=new Face([s*18.36,0,16.28*s],0,-s,32.56)
  slab(g.use(coal),upper,0,94.1,32.56,100.65,-3.5,.15)
  for(let j=0;j<15;j++)slab(g.use(titanium),upper,0,94.3+j*.438,32.56,94.52+j*.438,.1,.38)
  for(let m of [-1,1])g.use(blueIce).box(s*19.07,59.51,m*16.28,.21,85.36,.18)
  g.use(titanium).box(s*18.9,76.82,0,.38,.69,32.55)
  g.use(blueIce).box(s*19.13,76.82,0,.14,.23,32.55)
 }
 // Mechanical well behind the raised screen. Fans, rails and service vents.
 g.use(titanium).box(0,97.24,0,35.8,.37,42.15)
 g.use(stoneBlue).box(0,99.23,0,18.3,3.51,14.74)
 g.use(trim).box(0,101.13,0,18.74,.37,15.03)
 for(let s of [-1,1]){
  for(let j=-2;j<=2;j++){
   g.use(trim).box(j*5,98.34,s*13,4.43,2.07,6.8)
   for(let k of [-1,1])g.use(deep).cylinder([j*5,99.38,s*13+k*1.64],[j*5,99.63,s*13+k*1.64],1.46,1.46,14)
  }
  for(let y of [98.12,98.59])g.use(trim).box(13.8*s,y,0,.09,.1,39.47)
  for(let j=-19;j<20;j+=2)g.use(trim).box(13.8*s,98,j,.11,1.22,.11)
 }
 // Four-storey podium with a deep porte-cochère over the river-side drive.
 for(let j=0;j<4;j++){
  let w=55.6-j*.64,d=61.5-j*.9,y=2.13+j*3.73
  g.use(smoke).box(0,y+1.88,0,w,3.76,d)
  g.use(titanium).box(0,y+3.51,0,w+.5,.69,d+.53)
  g.use(trim).box(0,y+3.83,0,w+.7,.23,d+.79)
  g.use(blueIce).box(0,y+3.33,0,w+.64,.087,d+.65)
  for(let i=-12;i<=12;i++)for(let s of [-1,1]){
   g.use(trim).box(i*2.14,y+1.62,s*d*.5,.106,3.25,.28)
   g.use(titanium).box(s*w*.5,y+1.62,i*2.37,.34,3.2,.13)
  }
 }
 for(let s of [-1,1])for(let i=0;i<4;i++){
  let x=s*(10.48+i*5.18)
  g.use(stoneBlue).box(x,9.86,30.51,1.36,15.54,1.5)
  g.use(trim).box(x,9.86,31.28,.67,15.54,.18)
  g.use(lamp).box(x,9.86,31.4,.116,15.12,.06)
 }
 // Inset revolving doors, entrance stair, flags, stone planters, drop-off drive.
 g.use(sand).box(0,2.07,39,45,.09,19)
 g.use(mat('404244',4)).box(0,2.13,42,45,.045,7.3)
 for(let j=0;j<3;j++)g.use(stone).box(0,2.18+.13*j,32.4-.42*j,23,.16,4.44)
 g.use(mat('882f2a')).box(0,2.55,32,4.1,.042,3.48)
 g.use(gold).box(0,6.22,31.26,18,.59,1.2)
 g.use(deep).box(0,5.53,31.12,16.95,5.92,.62)
 for(let j=-1;j<=1;j++){
  let x=j*5.25
  g.use(pane).cylinder([x,2.55,31.77],[x,5.97,31.77],1.96,1.96,20)
  for(let y of [2.6,5.95])g.use(gold).cylinder([x,y,31.77],[x,y+.211,31.77],2.07,2.07,20)
  for(let i=-3;i<=3;i++)g.use(gold).box(x+1.956*Math.sin(i*.42),4.23,31.77+1.956*cos(i*.42),.082,3.28,.08)
 }
 g.use(trim).box(0,8.82,37.38,26,.92,14.3)
 g.use(smoke).box(0,9.33,37.38,24.8,.18,13.5)
 g.use(stoneBlue).box(0,8.91,44.4,26.58,1.68,.44)
 g.use(blueIce).box(0,8.12,44.47,26.62,.12,.48)
 label(g,'Holiday Inn',0,8.96,44.64,16.6,1.44,0,'#101f2b','#88ff62')
 for(let i=-6;i<=6;i++){
  g.use(titanium).box(i*1.97,9.49,37.45,.15,.24,13.73)
  for(let j=0;j<3;j++)g.use(lamp).box(i*1.97,8.31,33.73+4.24*j,.34,.13,.35)
 }
 for(let s of [-1,1]){
  for(let z of [35.5,42.14]){
   g.use(trim).cylinder([s*10.74,2.08,z],[s*10.74,8.42,z],.51,.39,10)
   g.use(gold).cylinder([s*10.74,2.08,z],[s*10.74,2.82,z],.65,.65,10)
  }
  for(let i=0;i<4;i++){
   let x=s*(15.6+2.64*i)
   rod(g,titanium,[x,2.1,35],[x,13.54,35],.096,8)
   g.use(gold).ellipsoid([x,13.56,35],[.137,.137,.137],8,4)
   // Fold the cloth away from the pole, both lips following the same gust.
   let pt=(j,h)=>[x+.187*j,12.05+h+Math.sin(j*.48)*.083-j*.028,35+Math.sin(j*.81)*.19]
   for(let k=0;k<8;k++)g.use(i===1?green:mat('b63c33')).quad(pt(k,0),pt(k+1,0),pt(k+1,1.08),pt(k,1.08))
   g.use(sand).box(x,2.46,36.4,2.59,.7,2.1)
   g.use(mat('50713d')).bevelBox(x,2.95,36.4,2.43,.74,1.95,.28)
  }
  for(let i=0;i<6;i++){
   let x=s*(3+1.24*i)
   g.use(trim).cylinder([x,2.16,36],[x,2.97,36],.14,.14,8)
   g.use(lamp).box(x,2.88,36,.25,.1,.25)
  }
 }
 // Hotel drop-off lane. Keep its local axis parallel to the glass entrance.
 const car=localCar({mat,label},false,0),cab=localCar({mat,label},true,0)
 const placeCar=(car,x,z,k,hue)=>{
  const u=origin[0]+x*cos(angle)+z*Math.sin(angle),v=origin[1]-x*Math.sin(angle)+z*cos(angle)
  put(car,pose(u,2.154,v,angle+k,1,hue))
  g.use(mat('181d25')).bevelBox(x,2.156,z,4.53,.008,1.741,.003)
 }
 placeCar(cab,-6.25,39.82,pi/2,[1,1,1])
 placeCar(car,15.49,39.9,pi/2,[.136,.168,.221])
 for(let i=-11;i<=11;i++)g.use(sand).box(i*1.9,2.157,42.73,1.12,.012,.093)
 for(let k of [-1,1]){
  g.use(stone).box(0,2.169,42+3.66*k,45,.124,.31)
  g.use(stoneBlue).box(4.17*k,3.1,35.23,.73,1.87,.32)
  g.use(gold).box(4.17*k,4.06,35.23,.78,.068,.38)
  label(g,'大 堂',4.17*k,3.76,35.41,.68,.26,0,'#14242d','#ffe1a2')
  for(let j=0;j<3;j++){
   let x=k*(8.77+j*2.3)
   g.use(sand).bevelBox(x,2.59,47.14,2.06,.89,1.49,.13)
   for(let a=-2;a<=2;a++)g.use(mat(a%2?'507344':'59753a',4)).ellipsoid([x+a*.377,3.09,47.16],[.43,.451+.06*cos(a),.583],9,4)
   for(let i=0;i<18;i++)g.use(mat(i%2?'f1ba4f':'d0463e')).ellipsoid([x+.82*cos(i*2.17),3.39+.154*cos(i),47.16+Math.sin(i*2.12)*.41],[.098,.104,.12],6,3)
  }
 }
 for(let k=0;k<7;k++)g.use(mat('ece6d8')).box(0,2.159,39.09+k,3.54,.012,.46)
 // Low garden plots and parking behind the arrival plaza.
 for(let j=0;j<4;j++){
  let x=182.1+j*9.4,z=328.4-j*5.9
  fixed.use(stone).box(x,2.19,z,7.38,.31,12.7)
  fixed.use(mat('536b37',4)).box(x,2.38,z,6.84,.16,12.27)
  for(let k of [-1,1]){
   const z0=z+k*3.2
   rod(fixed,mat('653e2b',7),[x,2.36,z0],[x,6.7,z0],.214)
   for(let i=0;i<6;i++)fixed.use(mat(i%2?'556830':'6c803a',4)).ellipsoid([x+1.44*cos(i*1.04),6.73+.93*cos(i),z0+1.39*Math.sin(i*1.04)],[1.97,2.66,1.89],8,5)
  }
 }
 const b=put(new Geo())
 // The large, ribbed, swept roof on the east side of the bridge
 const blue=mat('536f8b',0,.42),frost=mat('d3dbe1',0,.44),brick=mat('934939',8)
 b.use(glass).box(151,11.67,130,95,19.14,176)
 for(let i=0;i<16;i++){
  let x=106+i*5.84
  b.use(trim).box(x,12.93,41.62,.25,21.8,.99)
  b.use(deep).box(x,13.93,41.18,.22,20.2,.3)
 }
 for(let k of [-1,1]){
  b.use(brick).box(149+k*32,11,40,13,18,7)
  for(let j=-2;j<=2;j++)b.use(gold).box(149+k*32+j*2.4,11,36.26,.32,18,.46)
 }
 b.use(titanium).box(150,9,35,38,.83,12)
 b.use(lamp).box(150,8.69,28.81,38,.09,.08)
 label(b,'乐 宾 汇',150,16,40.86,21,4,pi)

 for(let i=0;i<4;i++){
  let y=5.95+i*4.53
  b.use(stone).box(151,y,130,96,1.06,177)
  b.use(lamp).box(151,y+.38,130,96.12,.113,177.1)
 }
 const roof=(u,v)=>[98+u*104,25+v*8+3.4*cos(u*pi*1.4+v*1.22),36+v*187]
 for(let j=0;j<36;j++)for(let i=0;i<10;i++){
  const u=i/10,v=j/36,A=roof(u,v),B=roof(u+.1,v),C=roof(u+.1,v+1/36),D=roof(u,v+1/36)
  b.use(blue).quad(A,D,C,B)
  if(j%4===0)beam(b.use(frost),A,B,.42,.29)
  if(i===0||i%2===1)beam(b.use(trim),A,D,.175,.26)
  if(i===3||i===6){
   if(j>3&&j<31)b.use(pane).quad(...[A,D,C,B].map(([x,y,z])=>[x,y+.061,z]))
   beam(b.use(frost),A,B,.18,.15)
  }
  if(j===35){
   b.use(pane).quad(C,D,[D[0],20.3,D[2]],[C[0],20.3,C[2]])
   for(let v of [0,.25,.5,.75]){
    let x=D[0]+(C[0]-D[0])*v,y=D[1]+(C[1]-D[1])*v
    rod(b,frost,[x,2,223.13],[x,y,223.13],.143)
   }
  }
  if(j===0)b.use(pane).quad(A,B,[B[0],20.3,B[2]],[A[0],20.3,A[2]])
  if(j===0||j===35)beam(b.use(frost),...j?[D,C]:[A,B],.66,1.41)
  if(i===0||i===9){
   let [a,c]=i?[C,B]:[A,D]
   beam(b.use(frost),a,c,1.31,1.56)
   beam(b.use(lamp),a.map((v,n)=>n===1?v-.84:v),c.map((v,n)=>n===1?v-.84:v),.2,.16)
   b.use(pane).quad(a,c,[c[0],20.65,c[2]],[a[0],20.65,a[2]])
   rod(b,frost,[a[0],2.1,a[2]],a,.21)
  }
 }
 // Exposed roof ribs and triangulated clerestory along the concourse.
 const bronze=mat('87462b',0,.39,.21,'ee612a'),linen=mat('e2c18e',0,.18,.96,'ffab4d')
 for(let i=0;i<20;i++){
  let a=roof(i/20,1),c=roof((i+1)/20,1)
  beam(b.use(titanium),[a[0],20.54,223.2],[(a[0]+c[0])*.5,(a[1]+c[1])*.5,223.24],.16,.24)
  beam(b.use(trim),[(a[0]+c[0])*.5,(a[1]+c[1])*.5,223.24],[c[0],20.54,223.2],.16,.24)
  beam(b.use(blueIce),[a[0],a[1]-.87,223.07],[c[0],c[1]-.87,223.07],.14,.2)
 }
 for(let j=0;j<36;j++){
  let a=roof(0,j/36),c=roof(0,(j+1)/36)
  beam(b.use(trim),[97.81,20.36,a[2]],[97.81,c[1]-.75,c[2]],.19,.16)
  if(j%2===1)beam(b.use(titanium),[97.79,a[1]-.75,a[2]],[97.79,20.36,c[2]],.16,.14)
 }
 // Smoked glass and stone service cores on the hotel side. Full-height
 // aluminium reveals keep the ends of the roof visually tied to the ground.
 for(let j=0;j<4;j++){
  const y=2.14+j*4.53
  b.use(titanium).box(150,y+4.03,222.64,104,.73,1.17)
  b.use(trim).box(150,y+4.47,222.7,104,.23,1.42)
  b.use(linen).box(150,y+3.74,223.27,103.86,.11,.32)
  b.use(titanium).box(99.1,y+4.1,129.5,2.75,.58,187)
  b.use(linen).box(97.63,y+4.27,129.5,.29,.095,187)
  for(let i=0;i<40;i++){
   const x=98+2.6*i,z=222.84
   let m=(i*3+j*2)%11
   b.use(m<2?lit[(i+j)%3]:facade[m%6]).quad([x,y,z],[x+2.6,y,z],[x+2.6,y+3.9,z],[x,y+3.9,z])
   b.use(coal).box(x+1.3,y+1.91,z+.04,.076,3.81,.1)
  }
  for(let i=0;i<72;i++){
   let z=36+i*187/72,x=98.28
   const m=(i*7+j*2)%13
   b.use(m<3?lit[m]:facade[m%6]).quad([x,y,z],[x,y,z+2.61],[x,y+4.13,z+2.61],[x,y+4.13,z])
   b.use(trim).box(x-.078,y+2.02,z,.14,4.16,.146)
  }
 }
 for(let k of [-1,1]){
  let x=150+33.8*k
  b.use(brick).box(x,14.16,222.11,13.1,23.92,7.93)
  b.use(bronze).box(x,26,222.11,13.42,.9,8.26)
  b.use(linen).box(x,25.37,226.22,13.4,.19,.36)
  for(let i=-2;i<=2;i++){
   b.use(deep).box(x+i*2.38,15.24,226.11,1.79,17.78,.21)
   b.use(bronze).box(x+i*2.38,15.24,226.28,.33,17.92,.52)
   b.use(linen).box(x+i*2.38,15.24,226.56,.078,17.38,.12)
  }
  for(let y of [5.26,11.16,17.13,23.07])b.use(bronze).box(x,y,226.47,13.52,.53,.57)
  for(let a of [-1,1]){
   b.use(sand).box(x+6.14*a,13.85,225.98,.69,23.41,.64)
   b.use(titanium).box(x+7.99*a,11.67,222.42,.67,18.97,2.91)
  }
 }
 // A glazed drum, shaped like the curved corner in the street photograph.
 const lobby=put(new Geo(),pose(149,0,219.42))
 const point=(i,y,r)=>[r*Math.sin(i*pi/24),y,r*cos(i*pi/24)]
 for(let i=-10;i<10;i++){
  lobby.use(i%4===2?lit[2]:smoke).quad(point(i,2.14,11.14),point(i+1,2.14,11.14),point(i+1,18.6,11.14),point(i,18.6,11.14))
  rod(lobby,trim,point(i,2.14,11.27),point(i,18.64,11.27),.118,6)
  for(let y of [6.32,10.67,15.22,18.63]){
   beam(lobby.use(titanium),point(i,y,11.23),point(i+1,y,11.23),.52,.33)
   beam(lobby.use(linen),point(i,y-.12,11.52),point(i+1,y-.12,11.52),.08,.09)
  }
 }
 lobby.use(titanium).cylinder([0,18.59,0],[0,19.01,0],11.7,11.7,48)
 lobby.use(stoneBlue).box(0,7.17,12.24,18,.78,7.32)
 lobby.use(lamp).box(0,6.86,15.91,18,.124,.13)
 for(let x of [-7.68,7.68])rod(lobby,trim,[x,2.12,14.34],[x,7.16,14.34],.33,10)
 for(let z of [62,158,204]){
  b.use(brick).box(99,13,z,6,21.5,20)
  for(let i=-8;i<=8;i+=2)b.use(gold).box(95.9,13,z+i,.47,21.4,.28)
  b.use(dark).box(95.54,15,z,.34,4.2,19)
  b.use(linen).box(95.34,17.17,z,.21,.23,19.2)
  b.use(bronze).box(95.4,7.29,z,1.4,1.39,20.3)
  b.use(pane).box(95.68,4.34,z,.56,4.49,16)
  for(let i=-8;i<=8;i+=2)b.use(trim).box(95.32,4.34,z+i,.16,4.49,.12)
  if(z===158)label(b,'乐 宾 汇',95.32,15,z,17,2.82,-pi/2)
  else for(let i=-4;i<=4;i++)b.use(bronze).box(95.31,15,z+i*2,.17,3.77,1.8)
 }
}
