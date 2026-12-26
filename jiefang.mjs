import {Geo} from 'toronto/core/geo.ts'
import {beam,Face,boss,sheet} from 'toronto/models/landmarks/kit.ts'
import {pose,put,mat,label,rod} from './scene.mjs'

// Closed double-leaf rolling bascule. Geometric reference for the three
// spans: https://pubs.cstam.org.cn/data/article/jem/preview/pdf/sylx200903011.pdf
// Photo reference: https://lyzz.visitbeijing.com.cn/news/detail?id=24381
// One leaf and its approach are repeated about the centre joint. Coordinates
// in metres: z follows the roadway, x crosses the deck, y=0 is water.
export function jiefang(){
 const g=new Geo(),{sin,cos,PI}=Math
 const steel=mat('96b6c7',0,.32,.42,'ffbc5f'),edge=mat('c2d8df',0,.24,.68,'ffd580'),
   web=mat('678ca4',0,.22,.26,'ff9d39'),joint=mat('789cb0',0,.28,.35,'ffb65b'),
   shadow=mat('446279',0,.31,.11,'ff8717'),bolt=mat('4f6e83',0,.46,.18,'fbc16e'),
   cast=mat('324859',0,.39,.07,'ffc583'),ivory=mat('d7e2e1',0,.28,.21,'ffcc78'),
   amber=mat('f1d9a8',0,.28,1.69,'ffac3b'),bulb=mat('fff6dd',0,.12,2.58,'ffcd78'),
   roadway=mat('4b5056',4),paint=mat('d9dcd6'),yellow=mat('e3b84f'),
   ashlar=mat('998e7e',8),granite=mat('b2a898',8),wood=mat('8e6747',7),
   black=mat('262f35',0,.22),bronze=mat('95754e',0,.44,.16,'ffcb7b')
 const X=6.58,hinge=23.47,step=(hinge-.323)/4
 const bar=(m,p,q,w,d=w)=>beam(g.use(m),p,q,w,d,[0,1,0],false)
 const box=(m,x,y,z,w,h,d)=>g.use(m).box(x,y,z,w,h,d)
 const sidePlate=(x,points,depth,m)=>{
  const f=new Face([x,0,0],0,1,0)
  boss(g.use(m),f,points,-depth/2,depth/2)
  sheet(g,f.back(),points.map(([z,y])=>[-z,y]),[],depth/2)
 }
 // A headed fastener is a short six-facet dome with no hidden rear cap.
 function rivet(x,y,z,s,r=.036){
  const tip=[x+s*r*.77,y,z]
  const p=a=>[x,y+cos(a)*r,z+sin(a)*r]
  for(let i=0;i<6;i++)g.use(bolt).face3(p(i*s*PI/3),p((i+1)*s*PI/3),tip)
 }
 // Plate girders: separate flanges, recessed web and cast connection plates.
 function girder(x,a,b,w,d,lit=false){
  const [u,v]=a,[U,V]=b,l=Math.hypot(U-u,V-v)
  const at=(t,axis=0,c=0)=>[x+c,v+t*(V-v)+axis*(U-u)/l,u+t*(U-u)-axis*(V-v)/l]
  const flange=(r,b,h,m)=>beam(g.use(m),at(0,r),at(1,r),b,h,[1,0,0],false)
  flange(0,w,d*.32,web)
  for(let k of [-1,1])flange(k*w*.45,w*.12,d,steel)
  for(let k of [-1,1]){
   for(let q of [-1,1]){
    bar(edge,at(.01,k*w*.432,q*d*.493),at(.99,k*w*.432,q*d*.493),.032,.036)
   }
   if(lit)bar(amber,at(.012,w*.387,k*d*.507),at(.988,w*.387,k*d*.507),.036,.033)
   for(let j=1;j<Math.floor(l/.64);j++){
    const t=j/Math.floor(l/.64)
    rivet(...at(t,k*w*.451,Math.sign(x)*d*.51),Math.sign(x),.028)
   }
  }
 }
 // Open-web braces use a pair of angles with alternating lacing.
 function lace(x,a,b,w){
  const [u,v]=a,[U,V]=b,l=Math.hypot(U-u,V-v)
  const at=(t,k)=>[x,v+t*(V-v)+k*w*(U-u)/l,u+t*(U-u)-k*w*(V-v)/l]
  for(let k of [-1,1]){
   bar(joint,at(0,k),at(1,k),.122,.12)
   const lip=p=>[x+Math.sign(x)*.062,p[1],p[2]]
   bar(edge,lip(at(0,k)),lip(at(1,k)),.052,.063)
  }
  let n=Math.ceil(l/.378)
  for(let i=0;i<n;i++)bar(steel,at(i/n,i%2?-1:1),at((i+1)/n,i%2?1:-1),.047,.048)
 }
 function gusset(x,z,y,down=false){
  let s=Math.sign(x),k=down?-1:1
  sidePlate(x+s*.318,[[-.718,-.203],[.719,-.203],[.598,.307],[.232,.793],[-.232,.793],[-.598,.307]].map(([u,v])=>[z+u,y+k*v]),.048,joint)
  for(let i=-3;i<=3;i++)rivet(x+s*.343,y,z+i*.184,s)
  for(let a of [-1,1])for(let i=0;i<3;i++)rivet(x+s*.343,y+k*(.192+i*.196),z+a*(.47-i*.139),s)
 }
 function portal(z,y,major=false){
  const h=major?.858:.438
  box(web,0,y,z,13.08,h,.267)
  for(let k of [-1,1]){
   box(steel,0,y+k*h*.47,z,13.76,.087,.588)
   box(amber,0,y-h*.419,z+k*.24,12.97,.045,.047)
   bar(steel,[k*6.55,y-1.92,z],[k*4.128,y-.069,z],.235,.221)
   bar(edge,[k*6.55,y-1.25,z],[k*4.767,y-.163,z],.108,.126)
   // Paired triangular corner plates at the knees of the portal.
   const points=[[6.702,.196],[6.702,-2.061],[6.253,-2.016],[5.87,-1.088],[4.34,-.452],[3.995,.181]]
   for(let q of [-1,1]){
    const f=new Face([0,0,z+q*.171],q,0,0)
    boss(g.use(joint),f,points.map(([u,v])=>[k*q*u,y+v]),0,.037)
    for(let i=0;i<7;i++){
     const x=k*(4.39+i*.339)
     g.use(bolt).cylinder([x,y-.146,z+q*.206],[x,y-.146,z+q*.24],.036,.018,5,'top')
    }
    for(let i=0;i<5;i++){
     const Y=y-.417-i*.323
     g.use(bolt).cylinder([k*6.314,Y,z+q*.206],[k*6.314,Y,z+q*.24],.036,.018,5,'top')
    }
   }
  }
  if(major)for(let i=-9;i<=9;i++)box(joint,i*.62,y,z,.062,h,.388)
 }
 // Waterline cutwaters, bearing blocks, longitudinal box stringers and
 // concrete cap. Mid-span soffit never falls below 4.8 m.
 const outline=[]
 for(let k of [1,-1])for(let i=0;i<=10;i++){
  let a=i*PI/10
  outline.push(k*(7.57+1.84*sin(a)),hinge+k*2.611*cos(a))
 }
 g.use(ashlar).extrude(outline,-1.02,4.467)
 for(let [y,h,scale,m] of [[.24,.74,1.077,ashlar],[.737,.24,1.044,granite],[3.978,.284,1.032,granite],[4.461,.481,1.071,granite]]){
  g.use(m).extrude(outline.map((v,i)=>i%2?hinge+(v-hinge)*scale:v*scale),y-h/2,y+h/2)
 }
 box(steel,0,5.588,24,19.494,.372,47.993)
 box(roadway,0,5.886,24,12.214,.228,47.99)
 box(black,0,5.78,.043,19.45,.406,.079)
 for(let z of [.121,hinge,47.927])box(cast,0,5.997,z,19.44,.029,.115)
 for(let i=0;i<16;i++){
  const z=1.496+3*i
  box(shadow,0,5.201,z,18.96,.502,.224)
  box(web,0,4.952,z,19.436,.09,.324)
 }
 for(let x of [-6.57,-3.13,0,3.13,6.57]){
  box(web,x,5.151,24,.17,.61,47.89)
  box(shadow,x,4.861,24,.427,.096,47.88)
 }
 for(let s of [-1,1]){
  const x=s*X
  box(yellow,s*.11,6.006,24,.088,.01,47.59)
  for(let i=0;i<6;i++)box(paint,s*3,6.007,3+i*8,.113,.012,3.995)
  box(paint,s*5.9,6.006,24,.112,.011,47.8)
  box(steel,x,6.049,24,.931,.636,47.903)
  box(edge,x,6.362,24,.979,.073,47.912)
  box(amber,s*7.082,6.285,24,.045,.049,47.903)
  box(web,s*9.652,5.568,24,.208,.599,47.918)
  box(steel,s*9.669,5.88,24,.201,.116,47.931)
  box(amber,s*9.762,5.783,24,.038,.043,47.839)
  box(shadow,s*9.662,5.273,24,.224,.071,47.853)
  box(cast,s*8.39,5.846,24,2.615,.252,47.987)
  for(let n=0;n<192;n++)box(n%7===1?mat('805d45',7):wood,s*8.35,5.972,.125+n*.25,2.582,.055,.243)
  // Period white metal lattice rail, horizontal grip, repeated diamond motifs.
  for(let h of [6.18,6.992,7.105])box(h>7?bronze:ivory,s*9.587,h,24,.08,.068,48)
  for(let i=0;i<24;i++){
   let z=i*2
   box(joint,s*9.587,6.567,z+.062,.106,1.193,.123)
   box(edge,s*9.587,7.184,z+.072,.139,.071,.142)
   for(let j=1;j<10;j++)box(ivory,s*9.587,6.578,z+j*.2,.029,.791,.028)
   for(let k of [-1,1])for(let t of [-1,1])bar(ivory,[s*9.621,6.581,z+1+k*.477],[s*9.621,6.581+t*.36,z+1],.033,.036)
   box(steel,s*9.735,5.531,z+.066,.083,.484,.129)
  }
  box(joint,s*9.587,6.567,47.912,.139,1.193,.142)
  box(edge,s*9.587,7.184,47.912,.161,.071,.147)
  // Cantilever brackets supporting the projecting wooden walkway.
  for(let i=0;i<12;i++){
   let z=1.5+i*4
   bar(joint,[x,4.96,z],[s*9.622,5.61,z],.165,.185)
   bar(edge,[x,5.236,z],[s*9.622,5.636,z],.135,.095)
  }
  // Four panels per moving leaf. The centre has two independent end posts.
  girder(x,[.083,13.07],[hinge,13.07],.586,.622,true)
  for(let i=0;i<=4;i++){
   const z=.323+i*step
   if(i===0||i===4)girder(x,[z,6.178],[z,13.098],.476,.582,true)
   else lace(x,[z,6.144],[z,13.071],.128)
   if(i>0){
    girder(x,[z-step,6.345],[z,13.078],.379,.441)
    if(i===4)lace(x,[z-step,13.08],[z,6.345],.094)
    gusset(x,z,6.373);gusset(x,z,13.031,true)
   }
  }
  // Inclined counterweight tail and rolling quadrant above the rack.
  girder(x,[hinge,13.07],[37.51,16.16],.685,.659,true)
  girder(x,[23.69,7.101],[34.46,14.56],.697,.612,true)
  lace(x,[23.47,13.085],[29.38,11.072],.154)
  girder(x,[29.38,11.072],[29.38,14.384],.342,.48)
  girder(x,[29.38,11.072],[33.88,15.27],.341,.45)
  for(let z of [29.38,34.46])gusset(x,z,13.07+(z-hinge)*.22,true)
  const pivotZ=23.49,pivotY=10.085
  function arc(r,a){return [pivotZ+r*sin(a),pivotY-r*cos(a)]}
  const outer=[],inner=[]
  for(let i=0;i<=18;i++){
   const a=-.125+i*.092
   outer.push(arc(3.652,a));inner.unshift(arc(3.211,a))
   if(i%3===0)girder(x,[pivotZ,pivotY],arc(3.34,a),.233,.425)
  }
  sidePlate(x,[...outer,...inner],.578,shadow)
  for(let i=0;i<18;i++){
   const a=i*.092-.085
   girder(x,arc(3.66,a),arc(3.819,a),.113,.476)
   const [z,y]=arc(3.431,a)
   rivet(x+s*.29,y,z,s,.049)
  }
  for(let [r,d,m] of [[.824,.409,steel],[.649,.477,shadow],[.417,.557,joint],[.262,.606,cast]]){
   g.use(m).cylinder([x-s*d*.82,pivotY,pivotZ],[x+s*d,pivotY,pivotZ],r,r,24)
  }
  for(let i=0;i<12;i++)rivet(x+s*.48,pivotY+.523*cos(i*PI/6),pivotZ+.523*sin(i*PI/6),s,.059)
  // Fixed track and trussed machinery supports at the heel.
  box(shadow,x,6.469,31.629,.788,.238,17.931)
  for(let i=0;i<52;i++)box(joint,x,6.608,25.186+i*.263,.642,.109,.129)
  // Compact pinion, axle bearing and twin braces above the fixed rack.
  const z0=28.182,y0=7.44
  for(let [r,d,m] of [[.875,.38,cast],[.724,.419,steel],[.594,.437,shadow],[.224,.551,joint]]){
   g.use(m).cylinder([x-s*d,y0,z0],[x+s*d,y0,z0],r,r,24)
  }
  for(let i=0;i<20;i++){
   const a=PI*i/10
   girder(x,[z0+.852*sin(a),y0+.852*cos(a)],[z0+.965*sin(a),y0+.965*cos(a)],.134,.578)
   if(i%2===0)rivet(x+s*.445,y0+.449*cos(a),z0+.449*sin(a),s,.046)
  }
  for(let k of [-1,1])bar(steel,[x+s*.495,y0,z0],[x+s*.495,6.49,z0+k*.78],.145,.161)
  for(let k=0;k<3;k++){
   const z=32+k*3.33
   box(steel,x,8.016,z,.618,3.114,.606)
   bar(joint,[x,9.438,z],[x,6.543,z+3.301],.246,.255)
   bar(joint,[x,6.543,z],[x,9.438,z+3.301],.214,.226)
  }
  girder(x,[31.696,9.48],[41.998,9.48],.414,.595,true)
  girder(x,[41.998,9.48],[45.297,6.394],.398,.594)
  for(let i=0;i<4;i++){
   let z=32+i*3.33
   for(let y of [6.878,9.257]){
    const sign=y<8?1:-1
    sidePlate(x+s*.334,[[z-.564,y-.313*sign],[z+.564,y-.313*sign],[z+.345,y+.261*sign],[z-.345,y+.261*sign]],.05,joint)
    for(let k=-2;k<=2;k++)rivet(x+s*.359,y,z+k*.156,s)
   }
  }
 }
 // Split top chord at the river centre; crossed lateral wind ties.
 for(let i=0;i<=4;i++){
  const z=.323+i*step
  portal(z,12.988,i===4)
  if(i>0)for(let k of [-1,1]){
   bar(web,[k*6.36,13.027,z-step],[-k*6.36,13.027,z],.179,.093)
   bar(edge,[k*6.36,13.095,z-step],[-k*6.36,13.095,z],.205,.052)
  }
 }
 portal(29.381,14.214,true)
 // Sloped transverse balance box with recessed tongue-and-groove panels.
 const profile=[[32.51,12.772],[37.633,14.427],[37.633,16.449],[32.51,15.328]]
 sidePlate(0,profile,12.914,joint)
 for(let x=-6;x<=6;x++){
  bar(edge,[x,15.36,32.479],[x,16.485,37.67],.114,.113)
  bar(shadow,[x,12.751,32.479],[x,14.409,37.663],.135,.129)
  box(steel,x,15.429,37.691,.105,2.027,.126)
 }
 for(let y of [14.412,16.442]){
  box(edge,0,y,37.713,13.613,.199,.217)
  box(amber,0,y-.016,37.832,13.587,.044,.027)
 }
 for(let s of [-1,1]){
  sidePlate(s*6.617,profile,.664,steel)
  for(let j=0;j<5;j++){
   let z=32.755+j*1.142
   box(joint,s*6.979,14.203+j*.312,z,.073,2.064,.154)
   for(let h of [-.803,-.411,0,.411,.803])rivet(s*7.02,14.203+j*.312+h,z,s,.043)
  }
  // Granite name markers at both entries, outside the pedestrian band.
  const x=6.685*s
  g.use(ashlar).bevelBox(x,6.858,47.516,1.296,1.703,.886,.103)
  g.use(granite).bevelBox(x,7.698,47.516,1.312,.163,.921,.047)
  g.use(shadow).bevelBox(x,7.067,47.935,1.194,.904,.087,.027)
  label(g,'解 放 桥',x,7.196,47.987,1.151,.478,0,'#3c5563','#f6db9c')
  label(g,'JIEFANG BRIDGE',x,6.804,47.988,1.116,.132,0,'#3c5563','#fff1cf')
  // Art Deco globe clusters and deliberately low deck lights.
  for(let z of [1.201,11.72,22.7,33.31,44.72]){
   const x=s*9.556
   g.use(cast).lathe(x,z,[[.155,6],[.158,6.302],[.101,6.414],[.097,7.147],[.064,7.293],[.052,9.042],[.115,9.142]],9)
   for(let j of [-1,0,1]){
    const Z=z+j*.364,y=j?9.154:9.513
    if(j)g.use(cast).tube([[x,8.497,z],[x,8.704,z+j*.112],[x,8.754,Z],[x,y-.211,Z]],.031,6)
    else rod(g,cast,[x,9.08,z],[x,y-.181,z],.065)
    g.use(bronze).cylinder([x,y-.236,Z],[x,y-.136,Z],.057,.114,8)
    g.use(bulb).ellipsoid([x,y,Z],j?[.155,.19,.155]:[.193,.228,.193],8,5)
   }
  }
  for(let n=0;n<12;n++){
   const z=n*4+1.86
   box(cast,7.012*s,6.442,z,.117,.24,.671)
   box(bulb,7.082*s,6.442,z,.032,.142,.581)
  }
  for(let z of [21.697,23.47,25.243]){
   const x=s*(z===23.47?9.396:8.962)
   g.use(shadow).box(x,2.172,z,.248,3.634,.243)
   box(amber,x+s*.128,2.224,z,.046,3.478,.058)
  }
  g.use(cast).box(s*6.575,4.804,hinge,1.224,.31,3.231)
 }
 put(g,pose(0,0,0,.58))
 put(g,pose(0,0,0,.58+PI))
}
