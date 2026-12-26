// Haihe Square arrivals. Directions and the east-bank bend follow the local
// OpenFreeMap extract in station-roads.json. Bus bays and service buildings
// are an interpretation. The existing central fan stays entirely pedestrian.
import {Geo,rng} from 'toronto/core/geo.ts'
import {buildTrees} from 'toronto/models/trees/index.ts'
import {localCar} from './life.mjs'
import {point} from './route.mjs'
import {put,pose,mat,tint,label,rod} from './scene.mjs'
const {sin,cos,PI,atan2,hypot,max,min,floor}=Math,tau=2*PI,both=[-1,1]
export function station8(){
 const tar=mat('42474b',4),white=mat('e8e6dc'),ocher=mat('d7ad58'),border=mat('aaaca6',3),tile=mat('b7b3a8',3)
 const sage=mat('6a873e',4),ivy=mat('3b622d',4),brass=mat('d7b079',0,.3),amber=mat('ffd686',0,.13,1.57,'ffbb59')
 const milk=mat('fff4d9',0,.13,2.62,'ffde99'),silver=mat('b5baba',0,.47),ink=mat('172533',0,.36),teal=mat('176b75',0,.23)
 const soft=mat('e3d9c8',8,.12),blue=mat('234c76',0,.21),glass=mat('344857',2,.36,.27,'ffc360')
 const trees=buildTrees(),rand=rng(6130)
 const cab=localCar({mat,label},true,1),car=localCar({mat,label},false,1)
 const world=(x,z,a=0,y=2.1)=>put(new Geo(),pose(x,y,z,a))
 let g=world(0,0,0,0)
 function tree(x,z,h=6.4+3.2*rand()){
  let t=trees[floor(rand()*9)],m=pose(x,2.142,z,tau*rand(),h/t.height)
  put(t.wood[2],m);put(t.leaves[2],m)
 }
 const post=new Geo()
 post.use(ink).cylinder([0,0,0],[0,.6,0],.214,.169,7)
 post.use(silver).cylinder([0,.59,0],[0,6.85,0],.107,.063,7)
 for(let s of both){
  rod(post,silver,[0,6.44,0],[.89*s,6.864,0],.039,5)
  post.use(ink).box(.912*s,6.917,0,1.916,.113,.244)
  post.use(milk).box(1.401*s,6.852,0,.835,.057,.183)
 }
 const lamp=(x,z,a=0,h=1)=>put(post,pose(x,2.11,z,a,h))
 function garden(x,z,l,w,a=0,interval=10){
  const t=pose(x,0,z,a),bed=new Geo()
  bed.use(border).box(0,2.21,0,l,.227,w,'y')
  bed.use(ivy).box(0,2.448,0,l-.34,.411,w-.32,'y')
  const n=max(1,Math.round(l/interval))
  for(let j=0;j<n;j++){
   let u=(j+.5-n/2)*l/n,[X,Z]=point(x,z,a,u,0)
   tree(X,Z)
   bed.use(sage).box(u,2.688,0,l/n*.9,.231,w*.81,'y')
  }
  g.append(bed,t)
 }
 function quad(m,p,q,r,s){g.use(m).quad(p,q,r,s)}
 function strip(x,z,X,Z,d,w,m,y){
  const a=atan2(z-Z,X-x),L=hypot(X-x,Z-z)
  const p=(u,v)=>{let [U,V]=point(x,z,a,u,d+v);return [U,y,V]}
  quad(m,p(0,w/2),p(L,w/2),p(L,-w/2),p(0,-w/2))
 }
 function road(points,width=12,level=2.143){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[X,Z]=points[i]
   const L=hypot(X-x,Z-z),a=atan2(z-Z,X-x)
   const [u,v]=point(x,z,a,-.93,0),[U,V]=point(X,Z,a,.93,0)
   strip(u,v,U,V,0,width+4.47,tile,2.108)
   strip(u,v,U,V,0,width,tar,level)
   strip(x,z,X,Z,0,.172,ocher,level+.006)
   for(let s of both){
    strip(x,z,X,Z,s*(width*.5-.29),.115,white,level+.008)
    if(width>12)for(let d=1;d<L-1;d+=7.2)
     strip(...point(x,z,a,d,0),...point(x,z,a,min(L,d+3.86),0),s*width*.25,.121,white,level+.008)
   }
  }
 }
 function crossing(x,z,a,w){
  for(let j=-w;j<=w;j+=.93)strip(...point(x,z,a,-1.72,j),...point(x,z,a,1.72,j),0,.478,white,2.179)
 }
 // Compact battery bus, with low entry glazing, twin-fold doors, roof air
 // conditioner and the broad jade belt of the Tianjin city fleet.
 const bus=new Geo(),black=mat('172026'),jade=mat('037f6a',0,.2),mist=mat('e5eee7',0,.15)
 bus.use(black).bevelBox(0,1.58,0,2.407,2.57,9.72,.16)
 bus.use(jade).bevelBox(0,.766,0,2.426,.926,9.747,.117)
 bus.use(mist).bevelBox(0,2.846,0,2.42,.354,9.72,.139)
 bus.use(mist).bevelBox(0,3.064,.361,2.074,.271,4.63,.079)
 for(let j=0;j<10;j++)bus.use(silver).box(0,3.201,-1.56+j*.411,1.794,.028,.069)
 for(let s of both){
  bus.use(mist).box(s*1.223,1.179,0,.025,.116,9.308)
  bus.use(glass).box(0,1.843,4.861*s,2.113,1.347,.029)
  bus.use(ink).box(0,2.581,4.866*s,2.117,.369,.026)
  label(bus,'天 津 站',0,2.578,4.885*s,2.099,.312,s>0?0:PI,'#172126','#ffa63a')
  bus.use(ocher).box(0,.616,4.88*s,.444,.143,.016)
  bus.use(milk).box(s*.911,.723,-4.875,.369,.129,.028)
  bus.use(mat('ca2436',0,.06,1.44,'ff291b')).box(s*1.002,.828,4.867,.174,.56,.038)
  for(let j=0;j<8;j++){
   const z=-3.978+1.133*j
   if((j===0||j===4)&&s>0){
    bus.use(black).box(1.251,1.484,z,.036,2.282,1.11)
    for(let dir of both)bus.use(glass).box(1.277,1.518,z+dir*.253,.029,2.013,.437)
   }else{
    bus.use(glass).box(s*1.21,1.947,z,.022,1.259,1.037)
    bus.use(ink).box(s*1.23,2.321,z,.013,.043,1.036)
   }
  }
  for(let z of [-2.817,2.827]){
   bus.use(black).cylinder([s*.98,.489,z],[s*1.253,.489,z],.488,.488,12)
   bus.use(silver).cylinder([s*1.254,.489,z],[s*1.271,.489,z],.319,.274,12)
   bus.use(black).cylinder([s*1.272,.489,z],[s*1.282,.489,z],.153,.153,7)
  }
  rod(bus,ink,[s*1.02,2.545,-4.72],[s*1.39,2.47,-4.941],.041,5)
  bus.use(ink).box(s*1.398,2.276,-4.936,.157,.412,.147)
 }
 // A looping minibus route uses metre-based offsets around rounded corners.
 function shuttle(x,z,w,d,r,models,speed){
  const W=w-2*r,D=d-2*r,C=r*PI/2,L=2*(W+D+2*C)
  function locate(t){
   let f=t-L*floor(t/L)
   for(let [u,v,a,b] of [[-W/2,-d/2,0,W],[w/2,-D/2,-PI/2,D],[W/2,d/2,PI,W],[-w/2,D/2,PI/2,D]]){
    if(f<=b)return [...point(x+u,z+v,a,f,0),a-PI/2]
    f-=b
    if(f<=C){
     const theta=f/r
     return [...point(x+u,z+v,a,b+r*sin(theta),r-r*cos(theta)),a-theta-PI/2]
    }
    f-=C
   }
  }
  models.forEach((model,i)=>put(model,t=>{
   const [u,v,a]=locate(t*speed+L*(i+.116)/models.length)
   return pose(u,2.172,v,a,1,tint(i%2?'dfe7ec':'c24832'))
  }))
 }
 // Clock forecourt. Keep the eastern quadrant pedestrian between the
 // existing station shelters and the bridge abutment. Cars circulate
 // in a U about the planted west arc; both turnarounds have stone aprons.
 const radius=48.1,r=3.35,D=PI*radius,H=D+PI*r
 const ring=(a,v,h)=>[-64+(radius+v)*cos(a),h,-101+(radius+v)*sin(a)]
 for(let i=0;i<68;i++){
  const a=PI/2+i*PI/68,b=a+PI/68
  const rim=(u,v,m,y)=>quad(m,ring(a,u,y),ring(b,u,y),ring(b,v,y),ring(a,v,y))
  rim(-7,7,tile,2.131);rim(-5.21,5.21,tar,2.163)
  for(let s of both)rim(4.94*s-.07,4.94*s+.07,white,2.169)
  if(i>5&&i<62)rim(-.094,.094,ocher,2.169)
  if(i%10===4){
   const [x,,z]=ring(a,-6.19,2.1);lamp(x,z,-a,.88)
  }
 }
 for(let s of both){
  const z=-101+s*radius
  g.use(tar).cylinder([-64,2.115,z],[-64,2.16,z],5.26,5.26,26)
 }
 function loop(t){
  const q=t-floor(t/H)*H,dir=floor(t/H)%2?1:-1
  if(q<D){
   const f=min(1,q/17,(D-q)/17)
   return ring(PI+dir*(q/radius-PI/2),-dir*(r-f*f*(3-2*f)*1.01),2.175)
  }
  const a=(q-D)/r
  return [-64+r*sin(a),2.175,-101-dir*radius+r*cos(a)]
 }
 for(let i=0;i<5;i++){
  const rgb=tint(['f6f4ed','8f3130','1d303f','53727e','b1b5ba'][i])
  put(i%3===1?cab:car,t=>{
   const u=i*H*.4+6.08*t,q=u-.422*H/tau*sin(tau*(u+PI*r/2)/H)
   const [x,h,z]=loop(q),[l,,b]=loop(q-.44),[u1,,v1]=loop(q+.44)
   return pose(x,h,z,atan2(l-u1,b-v1),1,rgb)
  })
 }
 strip(-63,-52,-42,-63,0,5.78,tile,2.129)
 strip(-64,-149,-31,-149,0,4.02,tile,2.129)
 road([[-59,-146],[-32,-149],[-8,-152],[26,-153],[46,-155],[77,-162],[91,-174]],12.3)
 road([[-138,-89],[-138,-57],[-126,-37],[-104,-26],[-86,-29],[-70,-35],[-63,-53]],8.69,2.14)
 road([[-138,-101],[-111,-101]],9.62)
 road([[-228,-59],[-192,-54],[-165,-43],[-138,-39]],8.8)
 crossing(-122,-101,0,4.29);crossing(-27,-149,.04,5.35);crossing(74,-161,.224,5.35)
 for(let j=0;j<4;j++){
  garden(-129,-72-j*24,17.2,4.73,PI/2)
  garden(-9+j*25,-143.14-j*.84,17,3.11,.04)
  lamp(-21+j*25,-142-j*.92,.04)
 }
 garden(-94,-41.5,15,4,.26);garden(-116,-53,22.74,4.44,-.68)
 garden(-172,-31,39,4.28,-.291);garden(-166,-91,32,5.82,.35)
 for(let i=0;i<5;i++)lamp(-172+i*15,-38.71+i*1.35,-.28,.93)
 // Passenger services. Wings are low enough not to compete with the tower.
 function hall(x,z,w,d,n,a,caption){
  const f=world(x,z,a),W=w/2,D=d/2,H=4.72+n*3.62
  const pale=mat('d0bfaa',8),slate=mat('61727b',0,.24),sill=mat('eff1e8',0,.27),shop=mat('27465a',2,.22,.69,'ffb666')
  f.use(soft).box(0,H*.5,0,w,H,d,'y')
  f.use(pale).box(0,2.15,0,w+.2,4.3,d+.18,'y')
  for(let i=0;i<=n;i++){
   let h=i*3.62+4.55
   f.use(sill).box(0,h,0,w+.74,.39,d+.75)
   if(i===0||i===n)f.use(amber).box(0,h-.25,0,w+.64,.094,d+.64)
  }
  for(let s of both){
   const count=Math.round(w/4.3),pitch=w/count
   for(let i=0;i<count;i++){
    const p=pitch*(i+.5)-W
    f.use(shop).box(p,1.831,s*(D+.134),pitch-.563,3.61,.127)
    f.use(ink).box(p,1.724,s*(D+.24),.082,3.38,.077)
    for(let j=0;j<n;j++){
     const y=6.363+j*3.62
     f.use((i*7+j*5)%4?glass:shop).box(p,y,s*(D+.084),pitch-.74,2.556,.124)
     f.use(silver).box(p,y,s*(D+.164),.116,2.575,.086)
    }
   }
   f.use(slate).box(s*W,H*.524,0,.21,H-.55,d-.68)
   for(let i=0;i<4;i++)
    f.use(silver).box(s*(W+.111),H*.5,(i-1.5)*d*.234,.192,H,.477)
   for(let j=0;j<=n;j++)f.use(glass).box(s*(W+.148),2.612+j*3.62,0,.085,2.366,d-1.23)
   f.use(slate).box(s*W*.62,H+.91,0,w*.346,1.7,d*.51)
   for(let i=-2;i<=2;i++)f.use(silver).box(s*W*.62,H+1.789,i*d*.097,w*.32,.163,.215)
  }
  f.use(silver).box(0,3.997,D+1.23,w+1.23,.177,3.11)
  f.use(blue).box(0,3.874,D+2.866,w+1.24,.623,.173)
  label(f,caption,0,3.878,D+2.966,7.2,.568,0,'#1b4265','#ffefd8')
  f.use(milk).box(0,3.536,D+2.796,w,.069,.112)
 }
 const roof=new Geo()
 roof.use(tile).box(0,.107,0,3.42,.214,21.95)
 roof.use(blue).box(0,3.282,0,3.68,.254,20.76)
 for(let s of both){
  roof.use(milk).box(1.68*s,3.118,0,.084,.073,20.32)
  roof.use(silver).box(1.769*s,3.464,0,.112,.101,20.89)
  roof.use(ink).box(.667*s,.63,0,.477,.116,6.96)
  for(let j of [-3,0,3])roof.use(silver).box(.654*s,.429,j,.332,.429,.135)
  for(let j=-8;j<=8;j+=4)rod(roof,silver,[0,2.404,j],[1.66*s,3.128,j],.057,5)
 }
 for(let j=-8;j<=8;j+=4)rod(roof,silver,[0,.1,j],[0,3.147,j],.092,6)
 for(let j=-4;j<=4;j++)roof.use(mist).box(0,3.417,j*2.28,3.394,.021,2.135)
 function island(x,z){
  put(roof,pose(x,2.15,z))
  for(let s of both){
   strip(x,z-12,x,z+12,1.916*s,.211,ocher,2.171)
   for(let j=-2;j<=2;j++)strip(x,z+j*4.78-1.61,x,z+j*4.78+1.61,s*5.862,.142,white,2.169)
  }
 }
 // West arrivals. Keep clear of the existing plantings at x=116–160.
 g=world(0,0,0,0)
 road([[91,-174],[106,-191],[107,-283],[112,-303]],10)
 road([[91,-332],[111,-332],[144,-332],[144,-307]],9.7,2.146)
 g.use(tar).box(127.5,2.131,-311,44,.042,66,'y')
 hall(133,-366,35,26,2,-.028,'旅客服务   SERVICES')
 island(127,-312)
 for(let x of [113,120,136,143]){
  strip(x,-332,x,-290,2.966,.168,white,2.176)
  if(x===120||x===136)put(bus,pose(x,2.173,-311+(x-128)*.63,x<128?PI:0))
 }
 shuttle(127,-312,34,47,8,[cab,car,cab],4.72)
 garden(153,-316,40,3.23,PI/2)
 garden(107,-370,41,4.22,PI/2)
 garden(119,-267,31,3.62,PI/2)
 garden(153,-289,10.9,3.28,PI/2)
 garden(119,-241,11.6,3.12,PI/2)
 for(let i=0;i<6;i++)lamp(114,-199-i*25.12,i%2*.73)
 for(let x of [112,142])lamp(x,-346,0,1.25)
 crossing(107,-217,PI/2,4.294)
 // East approach follows the bend behind the riverside walk and ties
 // the pick-up loop at x=418 to the service street at x=537.
 g=world(0,0,0,0)
 road([[418,-187],[434,-183.5],[452,-178],[472,-171.4],[485,-166.1],[520,-149.85],[546,-135.3],[570,-120.8]],16,2.147)
 road([[537,-163],[537,-141]],10,2.145)
 road([[420,-269],[444,-269],[489,-269],[521,-269],[536,-269]],12)
 road([[521,-269],[521,-210],[520,-150]],11.6)
 road([[436,-269],[436,-183]],11.6,2.148)
 // Parallel platforms in a paved bus court around a low dispatch building.
 g.use(tar).box(475,2.123,-230,73,.039,64,'y')
 hall(479,-295,57,26,3,-.083,'公交换乘   TRANSFER')
 hall(504.8,-233,22,19,1,-PI/2,'候车厅   WAITING')
 for(let x of [452,469]){
  island(x,-230)
  for(let s of both)put(bus,pose(x+4.122*s,2.166,-230+s*5+(x-452)*.282,s<0?PI:0))
 }
 for(let i=0;i<4;i++){
  strip(477+i*3,-239,477+i*3,-212,.06,.12,white,2.166)
  if(i<3)put(cab,pose(478.54+i*3,2.165,-222))
 }
 for(let i=0;i<6;i++)put(i%3?car:cab,pose(446+i*7,2.155,-252,-PI/2,1,tint(['f8f1e0','c86450','335165'][i%3])))
 // Sloping streets and turnaround use distinct lanes at each end.
 shuttle(463,-236,54,64,10,[bus,cab,car,cab],5.246)
 for(let s of both)strip(445,-198,477,-198,s*.26,.128,ocher,2.167)
 for(let i=0;i<3;i++){
  garden(427,-202-i*25.57,20.6,4.22,PI/2)
  garden(529,-184.65-i*27.85,22.3,3.19,PI/2)
  garden(470+i*21,-279,15.3,3.495)
  lamp(442+i*17,-208,0,1.21)
  lamp(442+i*17,-249,0,1.21)
 }
 garden(455,-190.86,22,3.84,-.321)
 garden(494,-193.64,29,4.24,-.16)
 garden(500,-181.92,30,4.44,-.43)
 garden(506,-255,15.4,3.45)
 for(let i=0;i<6;i++){
  const x=430+23*i,z=-174.624+i*6.48+i*i*.93
  lamp(x,z,-.29)
 }
 crossing(436,-199,PI/2,4.75);crossing(521,-183,PI/2,4.77)
}
