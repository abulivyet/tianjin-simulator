// North along the Haihe. The bridge axes are local X; local Y is height above
// water. Both decks extend over the promenades and meet grade at |x|=94.
// Bei'an: https://s.visitbeijing.com.cn/attraction/120542
// Jintang: https://photo.china.com.cn/2023-10/20/content_116762675.shtml
import {Geo} from 'toronto/core/geo.ts'
import {beam} from 'toronto/models/landmarks/kit.ts'
import {mat,put,pose,label} from './scene.mjs'

const {sin,cos,PI,abs}=Math, sides=[-1,1]
const point=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i))
const height=(x,h)=>h-(h-2.1)*Math.max(0,abs(x)-54)/40

export function decorated(){
 const marble=mat('ebe0cb',8,0,.24,'ffdba2'),ivory=mat('f0e9d9',0,.13,.22,'ffcd7e'),
  shadow=mat('a99d8c',8),edge=mat('cdbfa9',0,.12,.13,'ffb468'),ash=mat('786d60',8),
  bronze=mat('785432',0,.54,.16,'ff9c2d'),iron=mat('282625',0,.4),
  green=mat('376057',0,.51,.18,'6d9381'),aged=mat('604f37',0,.48,.14,'9c7746'),
  gold=mat('e8ac3d',0,.83,.81,'f19722'),gleam=mat('ffce65',0,.7,.89,'ffb732'),
  amber=mat('f7c164',0,.28,2.26,'ff9724'),white=mat('fff4da',0,.15,2.86,'ffd08b'),
  tar=mat('505251',4),walk=mat('c3b9a9',3),stripe=mat('e9e5d8'),yellow=mat('e5b74e'),
  steel=mat('353b3e',0,.54,.12,'ec9852'),rib=mat('646262',0,.48,.21,'ff9c45'),
  red=mat('6e3225',0,.43,.52,'ff6417'),web=mat('372f2f',0,.39,.12,'db4224'),
  rust=mat('86462f',0,.42,.45,'ef732c'),bolt=mat('908278',0,.56,.19,'fbad60'),
  timber=mat('936a4c',7),wood=mat('805c45',7),slate=mat('746c63',8),
  pane=mat('456671',2,.38,.24,'86c2c4'),ice=mat('94adb2',0,.41,.52,'87cde8')
 let g=new Geo()
 const box=(m,...a)=>g.use(m).box(...a)
 const bar=(m,a,b,w,d=w)=>beam(g.use(m),a,b,w,d,[0,1,0],false)
 const orb=(m,p,w,h=w,d=w,n=8,k=5)=>g.use(m).ellipsoid(p,[w,h,d],n,k)
 const tube=(m,pts,r,n=6)=>g.use(m).tube(pts,r,n,false)
 const lathe=(m,x,z,profile,n=10)=>g.use(m).lathe(x,z,profile,n)
 const cyl=(m,p,q,a,b=a,n=8,caps=false)=>g.use(m).cylinder(p,q,a,b,n,caps)
 // A longitudinal profile swept across the roadway. Closed end faces
 // also keep the ramp retaining walls continuous at the grade change.
 function run(m,x,X,y,Y,z,d,h){
  let a=[x,y,z+d/2],b=[X,Y,z+d/2],c=[X,Y,z-d/2],e=[x,y,z-d/2]
  const drop=([x,y,z])=>[x,y-h,z],A=drop(a),B=drop(b),C=drop(c),E=drop(e)
  g.use(m).quad(a,b,c,e).quad(E,C,B,A).quad(A,B,b,a).quad(C,E,e,c).quad(B,C,c,b).quad(E,A,a,e)
 }
 function ramps(h,W,m){
  for(let k of sides){
   let a=k<0?-94:54,b=a+40,y=height(a,h),Y=height(b,h)
   run(m,a,b,y,Y,0,W*2,.54)
   for(let s of sides){
    const z=W*s
    let p=[[a,1.98,z],[b,1.98,z],[b,Y-.19,z],[a,y-.19,z]]
    g.use(shadow).quad(...(s>0?p:p.reverse()))
    run(edge,a,b,y-.26,Y-.26,z,.24,.24)
    run(amber,a,b,y-.34,Y-.34,z+s*.132,.05,.069)
    for(let i=0;i<8;i++){
     let x=(54.48+i*4.69)*k,H=height(x,h)-2.19
     box(ash,x,2.05+H/2,z,.44,H,.39)
     box(edge,x,H+1.69,z,.59,.16,.46)
    }
   }
   box(ash,k*54.42,(h+1.22)/2,0,.84,h-1.76,2*W)
  }
 }
 // A turned stone vase is slimmer through the neck than at its foot.
 function balustrade(x,X,s,n,N){
  const z=17.73*s,Y=x=>height(x,6.8)
  for(let [m,y,d,h] of [[edge,.19,.4,.19],[ivory,.226,.43,.06],[ivory,1.17,.38,.155],[marble,1.062,.294,.069]]){
   run(m,x,X,Y(x)+y,Y(X)+y,z,d,h)
  }
  for(let i=0;i<n;i++){
   const u=x+(X-x)*i/n,y=Y(u)
   box(marble,u,y+.62,z,.4,1.24,.47)
   box(ivory,u,y+1.22,z,.54,.139,.55)
   for(let k=1;k<=N;k++){
    const U=u+k*(X-x)/(n*(N+1)),a=Y(U)
    lathe(ivory,U,z,[[.115,a+.17],[.075,a+.34],[.122,a+.475],[.106,a+.61],[.059,a+.79],[.102,a+1.03]],6)
   }
  }
 }
 function lantern(x,z,y,large=true){
  lathe(iron,x,z,[[.3,y],[.32,y+.29],[.19,y+.61],[.149,y+1.37],[.197,y+1.48],[.107,y+1.75],[.079,y+3.43],[.17,y+3.51],[.113,y+4.14]],8)
  for(let k of [.36,1.4,3.4])cyl(bronze,[x,y+k,z],[x,y+k+.107,z],k<1?.29:.204,k<1?.28:.195)
  for(let j of large?[-2,-1,0,1,2]:[-1,0,1]){
   let pos=j=>j===0?0:Math.sign(j),u=j%2?pos(j):0,v=j&&!(j%2)?pos(j):0
   const at=(r,t)=>[x+u*r,y+t,z+v*r],Y=j?3.914:4.567,r=j?.66:0
   if(j){
    tube(iron,[at(.04,3.01),at(.25,3.48),at(.57,3.39),at(.73,3.48),at(.66,3.69)],.051,5)
    tube(bronze,[at(.1,3.21),at(.39,3.16),at(.45,3.36),at(.32,3.42)],.031,5)
   }
   cyl(iron,at(r,Y-.411),at(r,Y-.238),.067,.218,7)
   cyl(gold,at(r,Y-.241),at(r,Y-.186),.219,.226,7)
   orb(white,at(r,Y),.217,.324,.217,7,4)
   cyl(iron,at(r,Y+.168),at(r,Y+.415),.21,.03,7)
   orb(gleam,at(r,Y+.421),.052,.095,.052,5,3)
  }
 }
 // Loose, wind-swept hemlines and pleats, modelled as a twisted ring surface.
 // Costume and the held instrument change at each of the four pier heads.
 function musician(x,z,s,id){
  const flip=id%2?1:-1,at=(u,y,d=0)=>[x+u*flip,y+8.83,z+d*s]
  const P=(m,u,y,d,a,b,c)=>orb(m,at(u,y,d),a,b,c,10,7)
  const line=(m,pts,r,n=7)=>tube(m,pts.map(p=>at(...p)),r,n)
  const rings=[[0,-.16,.66,.48],[.15,-.19,.61,.43],[.49,-.07,.49,.36],[1,.03,.411,.301],
   [1.44,.04,.315,.283],[1.67,-.01,.253,.193],[1.98,-.033,.35,.232],[2.23,-.036,.395,.212],[2.33,-.03,.154,.143]]
  const layer=(j,i)=>{
   const [h,a,w,d]=rings[j],t=i*PI/16,b=t+.31*h,F=1+.106*cos(t*8+h*2.5)
   return at(a+w*cos(b)*F,h+.026*cos(t*3+j*.13),d*sin(b)*F)
  }
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<32;i++){
   let p=[layer(j,i),layer(j+1,i),layer(j+1,(i+1)%32),layer(j,(i+1)%32)]
   g.use(j===0||j===5?gleam:gold).quad(...(s*flip===1?p:p.reverse()))
  }
  for(let j=0;j<8;j++)tube(j%2?gold:gleam,point(6,(_,k)=>layer(k,j*4)),.029,5)
  P(gold,-.03,2.398,0,.12,.18,.11)
  P(gold,-.042,2.627,.051,.185,.251,.182)
  P(gold,-.045,2.693,-.04,.212,.241,.182)
  P(gleam,-.086,2.88,-.105,.154,.142,.14)
  P(gleam,-.04,2.604,.212,.039,.048,.044)
  line(gleam,[[.15,2.74,0],[.25,2.81,-.03],[.21,2.93,-.239],[-.09,2.934,-.15]],.032)
  for(let side of sides){
   let hand=id<2?(side===1?[.24,2.26,.374]:[-.218,1.812,.485]):[side*.164,2.206,.366]
   line(gold,[[side*.292,2.174,0],[side*.42,2.086,.06],[side*.46,1.854,.276],hand],t=>.122-.049*t)
   P(gleam,...hand,.081,.103,.068)
   line(gleam,[[side*.29,2.14,0],[side*.451,1.91,.04],[side*.547,1.54,-.02],[side*.514,1.174,-.13],[side*.62,.946,-.134],[side*.39,.7,-.19]],.061)
  }
  if(id<2){
   P(gleam,-.161,1.746,.323,.231,.286,.131)
   line(gleam,[[-.11,1.788,.336],[.046,2.051,.36],[.433,2.553,.369],[.455,2.673,.344]],t=>.127-.08*t)
   line(bronze,[[-.197,1.693,.452],[.416,2.59,.436]],.016)
   for(let j=0;j<4;j++)line(gleam,[[.31+j*.04,2.423+j*.056,.37],[.436+j*.04,2.4+j*.056,.38]],.021)
  }else{
   for(let j=0;j<(id===2?8:2);j++){
    let u=id===2?j*.048-.163:j*.052
    line(gleam,[[u*1.5+.14,1.806+j*.023,.402],[u-.06,2.51,.285]],.028)
   }
   line(gold,[[-.269,2.146,.41],[.228,2.121,.395]],.046)
  }
 }
 // Guardian figures on the four stone pylons. Each figure is a separate
 // silhouette: tiger, tortoise with serpent, dragon and outstretched bird.
 function guardian(x,z,s,id){
  const at=(u,y,d=0)=>[x+u*s,16.63+y,z+d*s]
  const p=(a,b,d,w,h,r,m=gold)=>orb(m,at(a,b,d),w,h,r,10,6)
  const line=(t,r,m=gold)=>tube(m,t.map(q=>at(...q)),r,8)
  p(0,.27,0,1.57,.38,.94)
  for(let j=0;j<7;j++)p(j*.423-1.27,.462+.23*sin(j*2),.336,.37,.334,.434,j%2?gleam:gold)
  if(id<2){
   let tiger=id===0
   p(-.08,1.19,0,1.17,tiger?.48:.77,.65)
   line([[.55,1.14,0],[.832,1.48,0],[1.21,1.94,.03]],t=>.39-t*.105)
   p(1.228,1.989,.012,.423,tiger?.444:.261,.384)
   p(1.54,1.91,.124,.257,.194,.297,gleam)
   for(let k of sides){
    if(tiger)p(1.098,2.36,k*.224,.144,.203,.115)
    p(1.47,2.058,k*.265,.051,.056,.059,bronze)
    for(let j of sides){
     let a=.727*j
     line([[a,1.36,.39*k],[a+.133,.75+.29*j*k,.461*k],[a+.41,.43+j*k*.14,.519*k]],t=>.21-t*.076)
     p(a+.43,.409+j*k*.14,.512*k,.234,.125,.181)
    }
   }
   if(tiger)line([[-1,1.27],[-1.49,1.46],[-1.668,2.365],[-1.266,2.687],[-.928,2.398],[-1.01,2.087]],t=>.137-.061*t)
   else line([[-.84,.67,.31],[-1.47,1.302,.192],[-1.31,2.16],[-.764,2.504],[-.424,2.297],[-.55,1.801,.369],[-1.1,1.477,.62]],.139,gleam)
  }else if(id===2){
   line([[-1.49,.463,.668],[-.253,.76,.758],[.523,1.28,.609],[.01,1.87,.236],
    [-.748,1.31,.307],[-1.48,1.654],[-1.426,2.58],[-.646,3.18],[.417,2.843],[.87,2.137]],t=>.146+.236*t)
   p(1.184,2.074,0,.532,.408,.44)
   p(1.54,1.932,.098,.394,.221,.358,gleam)
   for(let k of sides){
    line([[1,2.35,.22*k],[.83,2.83,.39*k],[1,3.14,.38*k]],t=>.137-.113*t,gleam)
    p(1.45,2.194,.369*k,.068,.069,.056,bronze)
    line([[1.735,1.994,k*.24],[1.986,2.117,k*.42],[1.957,1.641,k*.69],[1.574,1.415,k*.64]],.043,gleam)
   }
   for(let i=0;i<8;i++){
    let a=i*.347
    line([[-.46+1.14*cos(a),2.05+1.04*sin(a)],[-.46+1.61*cos(a),2.08+1.64*sin(a)]],t=>.154-.134*t,gleam)
   }
  }else{
   p(-.121,1.227,0,.633,.75,.487)
   line([[.241,1.39],[.655,2.017],[.497,2.433],[.679,2.782]],t=>.294-.122*t)
   p(.711,2.736,0,.276,.232,.239)
   line([[.82,2.73],[1.239,2.611]],t=>.139-.128*t)
   for(let k of sides){
    for(let j=0;j<8;j++){
     const t=j/7
     line([[0,1.312,.273*k],[k*.637,1.852,.272*k],[k*1.135,2.552-t*.91,.245*k],
       [k*(1.629+.69*t),3.823-t*2,.457*k]],t=>.223-.201*t,j%2?gold:gleam)
    }
    line([[-.11,.86,.21*k],[-1.24,1.14,.49*k],[-1.872,.26,.548*k]],t=>.238-.187*t)
   }
  }
 }
 function pillar(x,z,s,id){
  const oxide=mat('8c795c',0,.48,.11,'ffa83b')
  for(let [m,h,w,t] of [[shadow,6.91,3.57,.53],[marble,7.29,3.4,.27],[edge,7.57,3.16,.36],[marble,8.46,2.974,1.658],
   [ivory,9.344,3.29,.274],[edge,9.532,3.16,.134],[marble,12.214,2.77,5.41],[edge,14.88,3.11,.31],
   [ivory,15.218,3.42,.41],[marble,15.747,3.68,.732],[ivory,16.132,3.91,.22],[gold,16.279,3.8,.124],[edge,16.49,3.69,.344]])
   box(m,x,h,z,w,t,w)
  for(let j=0;j<4;j++){
   const u=cos(j*PI/2),v=sin(j*PI/2),at=(a,h,d)=>[x+a*u+d*v,h,z-a*v+d*u]
   const slab=(m,a,h,d,w,H,D)=>box(m,...at(a,h,d),j%2?D:w,H,j%2?w:D)
   slab(edge,0,12.153,1.393,1.536,4.494,.05)
   slab(marble,0,12.165,1.429,1.273,4.353,.053)
   for(let k of sides){
    let [A,,B]=at(k*1.123,0,1.325)
    lathe(ivory,A,B,[[.241,9.53],[.244,9.79],[.192,9.916],[.161,14.388],[.257,14.589],[.257,14.76]],7)
    tube(oxide,[at(k*.91,13.69,1.57),at(k*.628,13.026,1.53),at(k*.34,12.812,1.49),at(0,12.79,1.5)],.074,6)
    for(let a=0;a<5;a++)orb(bronze,at(k*(.17+a*.128),12.719+.027*a*a,1.524),.108,.15,.09,6,3)
    for(let a=0;a<3;a++)slab(aged,k*(.56+.157*a),15.786,1.88,.072,.49,.125)
   }
   orb(oxide,at(0,13.448,1.526),j%2?.122:.441,.474,j%2?.441:.122,9,6)
   slab(gleam,0,13.466,1.661,.218,.372,.088)
   slab(amber,0,15.037,1.587,3.36,.071,.081)
   slab(white,0,9.172,1.512,2.936,.048,.06)
  }
  guardian(x,z,s,id)
 }
 function dragon(x,s){
  const at=(a,y,d=0)=>[x+a*s,y,(20.66+d)*s]
  const coil=t=>at(1.33*cos(10*t)*(.61+.44*t),1.11+t*4.39+.65*sin(t*10),.111+.163*sin(10*t))
  tube(green,point(39,coil),t=>.103+t*.269,9)
  for(let i=0;i<19;i++){
   const [X,Y,Z]=coil(.06+i*.047)
   cyl(aged,[X,Y,Z],[X+.093*sin(i),Y+.364,Z+s*.439],.163,.011,6)
  }
  orb(green,at(-.796,5.057,.299),.567,.497,.566)
  orb(aged,at(-.66,4.848,.718),.447,.267,.379)
  for(let k of sides){
   orb(gleam,at(-.703+k*.312,5.071,.748),.078,.082,.087)
   tube(aged,[at(-.7+k*.311,5.27,.59),at(-.71+k*.69,5.599,.498),at(-.7+k*.862,5.942,.429)],t=>.133-t*.106)
   tube(aged,[at(-.6+k*.32,4.92,.911),at(-.631+k*.924,4.63,.914),at(-.692+k*.742,4.229,.804)],.055)
  }
 }
 // The central haunch has a much shallower rise than the flanking openings.
 ramps(6.8,18,walk)
 box(edge,0,6.491,0,108,.372,35.94)
 box(walk,0,6.689,0,108,.222,36)
 for(let [a,b] of [[-94,-54],[-54,54],[54,94]]){
  let y=height(a,6.8),Y=height(b,6.8)
  run(tar,a,b,y+.009,Y+.009,0,24.32,.17)
  for(let s of sides){
   run(yellow,a,b,y+.017,Y+.017,.111*s,.101,.009)
   run(stripe,a,b,y+.018,Y+.018,11.82*s,.146,.009)
   run(ivory,a,b,y+.089,Y+.089,12.261*s,.23,.137)
   run(edge,a,b,y+.012,Y+.012,16.132*s,.26,.046)
   run(amber,a,b,y-.211,Y-.211,18.032*s,.075,.089)
  }
 }
 for(let s of sides){
  for(let z of [4,8])for(let i=-11;i<=11;i++){
   let x=i*8
   run(stripe,x-1.887,x+1.887,height(x-1.887,6.8)+.022,height(x+1.887,6.8)+.022,z*s,.133,.017)
  }
  balustrade(-54,54,s,36,6)
  balustrade(-94,-54,s,10,6)
  balustrade(54,94,s,10,6)
  for(let x of [-90,-72,-37.5,-30,-13.5,-4.5,4.5,13.5,30,37.5,72,90])
   lantern(x,17.73*s,height(x,6.8)+.324,abs(x)<54)
  for(let x of [-94,-54,54,94]){
   box(marble,x,height(x,6.8)+.788,17.724*s,.731,1.56,.722)
   box(ivory,x,height(x,6.8)+1.611,17.724*s,.838,.162,.839)
  }
  for(let i=-6;i<=6;i++){
   let x=i*14
   if(i%2)lantern(x,12.148*s,height(x,6.8),false)
  }
  box(amber,0,6.58,18.06*s,107.9,.172,.13)
  box(white,0,6.351,18.083*s,107.9,.041,.152)
  box(edge,0,6.241,17.976*s,108,.153,.378)
  box(bronze,0,6.024,18.141*s,3.928,.834,.34)
  label(g,'北 安 桥',0,6.016,18.336*s,3.61,.712,s>0?0:PI,'#594938','#ffdb85')
 }
 for(let [x,X,r,n] of [[-41.3,-22.5,1.89,14],[-22.5,22.5,3.02,32],[22.5,41.3,1.89,14]]){
  const arch=t=>[x+(X-x)*t,5.83-r*(2*t-1)**2]
  for(let i=0;i<n;i++){
   let [A,h]=arch(i/n),[B,H]=arch((i+1)/n)
   g.use(shadow).quad([A,h,-17.92],[B,H,-17.92],[B,H,17.92],[A,h,17.92])
   for(let s of sides){
    let z=17.92*s,points=[[A,h,z],[B,H,z],[B,6.31,z],[A,6.31,z]]
    g.use(i%2?marble:ivory).quad(...(s>0?points:points.reverse()))
    run(edge,A,B,h+.118,H+.118,17.95*s,.31,.208)
    run(amber,A,B,h+.093,H+.093,18.118*s,.049,.074)
    run(white,A,B,h+.226,H+.226,18.016*s,.17,.045)
    if(i%2===1&&h<5.41)box(edge,A,(6.22+h)/2,z,.123,6.18-h,.175)
   }
  }
 }
 for(let j of sides){
  // The cutwaters keep clear of the footpath curving below each end.
  box(ash,j*41.27,2.62,0,2.38,7.06,36)
  box(marble,j*43.23,5.54,0,5.67,1.398,36)
  box(edge,j*43.23,4.85,0,5.8,.194,36)
  box(amber,j*45.64,4.731,0,.14,.063,35.95)
  box(shadow,j*22.5,2.53,0,3.93,7.54,35.88)
  box(edge,j*22.5,.387,0,4.4,.607,36)
  for(let s of sides){
   const id=(j>0?1:0)+(s>0?2:0),x=j*22.5,z=s*18.79
   for(let [m,h,w,t] of [[ash,.14,3.846,1.13],[shadow,.797,3.732,.17],[marble,3.444,3.645,5.18],
    [edge,6.134,3.928,.321],[ivory,6.41,4.026,.277],[amber,6.614,3.852,.127],
    [marble,7.029,3.457,.71],[ivory,7.427,3.64,.193],[marble,8.061,2.204,1.192],[edge,8.622,2.376,.21],[ivory,8.771,2.51,.124]])
    box(m,x,h,z,w,t,w)
   for(let k of sides){
    box(edge,x+k*1.556,3.419,z+s*1.82,.356,5.14,.29)
    box(amber,x+k*1.507,3.451,z+s*1.988,.078,4.96,.059)
   }
   dragon(x,s)
   musician(x,z,s,id)
   box(marble,j*44.33,5.808,s*18.94,3.942,1.926,3.81)
   box(edge,j*44.33,4.863,s*18.94,3.673,.23,3.72)
   box(marble,j*41.27,2.246,s*18.86,3.077,5.146,3.239)
   box(marble,j*41.34,5.739,s*18.86,3.26,2.013,3.32)
   box(edge,j*41.34,4.75,s*18.86,3.44,.244,3.47)
   box(ash,j*41.27,.291,s*18.86,3.38,.611,3.57)
   box(ivory,j*41.27,4.28,s*18.86,3.15,.52,3.35)
   pillar(j*44.33,s*18.986,s,id)
  }
 }
 put(g,pose(-982,0,-75,.538))
 g=new Geo()
 // Jintang: 76.4 m of ironwork, with a short fixed span and a longer
 // swing span. The centre of rotation is over the east pier, off-channel.
 ramps(6.2,5.25,walk)
 box(web,0,5.723,0,108,.634,10.5)
 box(steel,0,6.046,0,108,.221,10.434)
 for(let x of [-4.44,-2.3,0,2.3,4.44]){
  box(steel,0,5.219,x,108,.472,.21)
  box(rib,0,5.015,x,108,.092,.523)
 }
 for(let i=-17;i<=17;i++){
  const x=i*3.084
  box(web,x,5.178,0,.205,.491,10.32)
  box(red,x,4.984,0,.312,.082,10.39)
 }
 for(let j=0;j<320;j++)box(j%5===0?wood:timber,-38.2+(j+.5)*.23875,6.152,0,.232,.096,10.36,'y')
 for(let s of sides){
  for(let u of [.719,2.824]){
   box(steel,0,6.208,s*u,76.39,.021,.118)
   box(bolt,0,6.218,s*u,76.39,.013,.066)
  }
  for(let j=0;j<12;j++){
   let x=s*(38.2+(j+.5)*15.8/12)
   for(let i=-3;i<=3;i++)box(pane,x,6.171,i*1.478,1.25,.058,1.427,'y')
  }
  box(steel,0,5.702,s*5.213,108,.726,.223)
  for(let y of [5.349,5.993]){
   box(rib,0,y,s*5.238,108,.1,.248)
   box(amber,0,y,s*5.378,108,.036,.049)
  }
  for(let i=0;i<72;i++){
   let x=i*1.5-53.25
   box(red,x,5.697,s*5.34,.072,.576,.115)
   if(i%3===0)box(white,x,5.633,s*5.4,.385,.116,.066)
  }
  for(let j of sides){
   let x=j*38.2,z=s*4.65
   box(slate,x,2.025,s*2.574,2.84,5.839,5.15)
   cyl(slate,[x,-.88,z],[x,4.856,z],1.424,1.424,12,true)
   box(shadow,x,4.473,s*2.551,3.339,.361,5.12)
   cyl(shadow,[x,4.28,z],[x,4.756,z],1.673,1.673,12,true)
   box(amber,x,4.599,s*5.967,1.8,.117,.137)
  }
  // Railings along the three iron spans, and lighter glazed approaches.
  for(let [a,b,n] of [[-94,-54,17],[-54,-38.2,7],[-38.2,38.2,36],[38.2,54,7],[54,94,17]]){
   const Y=x=>height(x,6.2),z=s*5.142,main=n===36
   for(let [y,d,h,m] of [[.14,.109,.081,steel],[1.092,.088,.08,rib],[1.188,.112,.076,steel]])
    run(m,a,b,Y(a)+y,Y(b)+y,z,d,h)
   run(amber,a,b,Y(a)+1.119,Y(b)+1.119,z+s*.056,.049,.025)
   for(let j=0;j<n;j++){
    let x=a+(b-a)*j/n,X=x+(b-a)/n,u=(x+X)/2
    box(main?steel:rib,x,Y(x)+.591,z,.094,1.205,.126)
    box(main?red:ice,x,Y(x)+1.229,z,.137,.09,.151)
    if(main){
     for(let k=1;k<9;k++){
      const A=x+(X-x)*k/9
      box(iron,A,Y(A)+.596,z,.036,.93,.044)
     }
     for(let k of sides)for(let r of sides)
      bar(red,[u+k*.824,Y(u)+.58,z+s*.037],[u,Y(u)+.58+r*.438,z+s*.037],.042,.053)
     orb(bronze,[u,Y(u)+.586,z+s*.063],.086,.086,.055,6,3)
    }else{
     run(pane,x+.057,X-.057,Y(x)+1.026,Y(X)+1.026,z,.049,.878)
     for(let h of [.4,.59,.78])run(ice,x,X,Y(x)+h,Y(X)+h,z,.056,.023)
    }
   }
  }
  for(let x of [-94,-82,-68,-54,-46,46,54,68,82,94])lantern(x,s*5.1,height(x,6.2),false)
 }
 // Circular turntable and roller race carry two spans. The other pier uses
 // a smaller ashlar nose with bearing plinths to either side.
 const p=20.1 // The span immediately above the cruise path stays 20 m clear.
 for(let [m,z,y,Y,r] of [[ash,0,-.87,3.538,5.31],[shadow,0,.12,.78,5.74],[slate,0,3.437,3.945,5.76],
   [web,0,3.917,4.216,5.48],[red,0,4.166,4.27,5.658],[iron,0,4.597,4.982,5.469],[amber,0,4.74,4.813,5.494]])
  cyl(m,[p,y,z],[p,Y,z],r,r,32,true)
 for(let i=0;i<44;i++){
  let t=i*PI/22,c=cos(t),s=sin(t)
  cyl(rust,[p+5.23*c,4.436,5.23*s],[p+5.469*c,4.436,5.469*s],.173,.173,7,true)
 }
 box(slate,-p,1.984,0,3.72,5.842,9.143)
 for(let s of sides){
  let z=s*4.463
  cyl(slate,[-p,-.98,z],[-p,4.892,z],1.861,1.861,16,true)
  for(let y of [.431,4.514])cyl(shadow,[-p,y-.221,z],[-p,y+.22,z],2.061,2.061,16,true)
  for(let j of sides)box(amber,-p+j*.672,2.454,s*6.209,.069,3.679,.083)
 }
 // Riveted angle sections. Vertical frames have separate cross-lacing,
 // triangular gussets and rounded fastener heads on each exposed flange.
 function fastener(x,y,z,s){
  const pt=a=>[x+.035*cos(a),y+.035*sin(a),z]
  for(let i=0;i<5;i++)g.use(bolt).face3(pt(i*1.256637*s),pt((i+1)*1.256637*s),[x,y,z+s*.031])
 }
 function member(s,a,b,w,d,laced=false){
  const [x,y]=a,[X,Y]=b,L=Math.hypot(X-x,Y-y)
  const q=(t,k,v=0)=>[x+t*(X-x)-(Y-y)*k/L,y+t*(Y-y)+(X-x)*k/L,s*(4.54+v)]
  for(let k of sides){
   beam(g.use(steel),q(0,k*w*.454),q(1,k*w*.454),.073,d,[0,0,1],false)
   for(let v of sides)bar(v>0?rib:web,q(0,k*w*.47,v*d*.47),q(1,k*w*.47,v*d*.47),.039,.044)
  }
  if(!laced){
   beam(g.use(web),q(0,0),q(1,0),w,d*.31,[0,0,1],false)
   bar(red,q(0,-w*.38,d*.37),q(1,-w*.38,d*.37),.046,.061)
   return
  }
  let n=Math.ceil(L/.343)
  for(let j=0;j<n;j++){
   let k=(j%2?1:-1)*w*.435
   for(let v of sides)bar(v>0?red:rib,q(j/n,k,v*d*.321),q((j+1)/n,-k,v*d*.321),.054,.061)
  }
 }
 function plate(s,x,y,up){
  const profile=[[-.57,-.148],[.57,-.148],[.57,.172],[.237,.621],[-.237,.621],[-.57,.172]]
  for(let k of sides){
   let z=s*(4.54+k*.243)
   const q=profile.map(([u,v])=>[x+u,y+v*up,z])
   if(k*s*up<0)q.reverse()
   for(let i=1;i<q.length-1;i++)g.use(k>0?rust:steel).face3(q[0],q[i],q[i+1])
   for(let j=-2;j<=2;j++)fastener(x+j*.201,y,z,k*s)
   for(let j of sides)for(let a=0;a<2;a++)fastener(x+j*(.298-a*.158),y+up*(.197+a*.201),z,k*s)
  }
 }

 function portal(x,h,entry){
  box(steel,x,h,0,.305,.526,9.176)
  for(let k of sides){
   box(rib,x,h+k*.24,0,.469,.058,9.463)
   box(amber,x+k*.217,h-.203,0,.036,.051,8.931)
   bar(steel,[x,h-1.794,4.493*k],[x,h-.083,2.733*k],.215,.248)
   bar(rib,[x,h-1.154,4.432*k],[x,h-.145,2.897*k],.088,.161)
   for(let j of sides)for(let t=0;t<5;t++)cyl(bolt,[x+j*.152,h,k*(3.149+t*.22)],[x+j*.191,h,k*(3.149+t*.22)],.045,.027,6,true)
  }
  if(entry){
   box(iron,x,h-.165,0,.57,.998,3.869)
   for(let j of sides){
    box(gold,x,h-.164+j*.472,0,.63,.065,3.946)
    label(g,'金 汤 桥',x+j*.302,h-.163,0,3.751,.804,j*PI/2,'#422d20','#ffce68')
   }
  }
 }
 for(let [A,B,n,high] of [[-38.2,-p-.104,6,false],[-p+.104,38.2,12,true]]){
  const q=i=>A+(B-A)*i/n,H=i=>high?12.47+1.16*(1-Math.abs(i-6)/6):11.824
  for(let s of sides){
   const z=4.54*s
   box(steel,(A+B)/2,6.422,z,B-A,.69,.438)
   for(let k of sides)box(red,(A+B)/2,6.417+.31*k,z,B-A,.079,.49)
   for(let j=0;j<=n;j++){
    const x=q(j),h=H(j)
    member(s,[x,6.469],[x,h],.489,.443,j>0&&j<n)
    plate(s,x,6.49,1);plate(s,x,h,-1)
    if(j===0||j===n){
     box(rib,x,6.711,z,.811,1.062,.84)
     box(red,x,7.265,z,.89,.111,.924)
     if(abs(x)>36)lantern(x*1.048,z,6.2,false)
    }
    if(!j)continue
    const u=q(j-1),v=H(j-1)
    member(s,[u,v],[x,h],.534,.484)
    if(j<=n/2)member(s,[u,6.529],[x,h],.362,.381)
    else member(s,[u,v],[x,6.529],.362,.381)
    if(j===1||j===n||j===n/2||j===n/2+1)member(s,j<=n/2?[u,v]:[u,6.54],j<=n/2?[x,6.54]:[x,h],.271,.297,true)
    bar(amber,[u,v+.154,z+s*.226],[x,h+.154,z+s*.226],.067,.061)
    bar(steel,[u,v+.041,z],[x,h+.041,-z],.137,.146)
    bar(rib,[u,v+.11,z],[x,h+.11,-z],.097,.063)
    for(let i=0;i<9;i++){
     const t=i/9
     fastener(u+t*(x-u),v+t*(h-v)+.239,z+s*.249,s)
     fastener(u+t*(x-u),6.51,z+s*.228,s)
    }
   }
   for(let j=0;j<n;j++){
    const x=(q(j)+q(j+1))/2
    box(steel,x,5.914,z,.255,1.068,.643)
    box(amber,x,6.425,z-s*.281,1.272,.105,.068)
   }
  }
  for(let j=0;j<=n;j++)portal(q(j),H(j),j===0&&A< -30||j===n&&B>30)
 }
 for(let s of sides){
  box(web,p,6.921,4.771*s,3.111,1.28,.273)
  box(bronze,p,7.567,4.771*s,3.241,.107,.341)
  label(g,'金 汤 桥',p,6.934,4.927*s,3.03,.917,s>0?0:PI,'#312a25','#ffcb72')
 }
 put(g,pose(-1016,0,-895,-.101))
}
