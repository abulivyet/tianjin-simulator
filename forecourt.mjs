import {Geo,rng} from 'toronto/core/geo.ts'
import {beam} from 'toronto/models/landmarks/kit.ts'
import {buildTrees} from 'toronto/models/trees/index.ts'
import {saloon,SEDAN_LOOK} from 'toronto/models/vehicles/sedan.ts'
import {VM} from 'toronto/models/vehicles/kit/mats.ts'
import {sign} from 'toronto/models/vehicles/kit/features.ts'
import {bankZ} from './banks.mjs'
import {put,pose,label,mat,rod} from './scene.mjs'

// Tianjin Station forecourt. Centre and two pedestrian rings follow the
// OpenFreeMap paths. The underground interchange is indicated at street level.
export function forecourt(){
 const g=put(new Geo()),rnd=rng(1152)
 const {PI,cos,sin,hypot,atan2}=Math,sides=[-1,1],tau=2*PI
 const silver=mat('bfc4bf',0,.44),dark=mat('23313a',0,.23),brass=mat('bd955d',0,.38)
 const cream=mat('e6e1d4',0,.19),warm=mat('ffe9ba',0,.11,1.48,'ffb251'),glass=mat('254754',2,.23,.082,'ffbf6e')
 const blue=mat('0e3c71'),ink=mat('0e171e'),wood=mat('925c3b',7),asphalt=mat('43484b',4)
 const stone=mat('c2bdb2',8),grey=mat('999991',8),slate=mat('535b62',8),clay=mat('a2897e',8),chalk=mat('d0cabc',8)
 const greens=[mat('49662a',4),mat('718643',4),mat('305832',4)],flowers=[mat('c95042'),mat('eca448'),mat('942541')]
 const b=(m,x,y,z,w,h,d)=>g.use(m).box(x,y,z,w,h,d)
 const bar=(m,a,c,w,h=w)=>beam(g.use(m),a,c,w,h)
 const quad=(m,p,q,r,s)=>g.use(m).quad(p,q,r,s)
 const ground=(x)=>bankZ(-1,x)-15
 function strip(m,x,z,X,Z,w,y=2.119){
  const h=.5*w/hypot(X-x,Z-z),u=(z-Z)*h,v=(X-x)*h
  quad(m,[x+u,y,z+v],[X+u,y,Z+v],[X-u,y,Z-v],[x-u,y,z-v])
 }
 for(let x=110;x<426;x+=2){
  let X=x+2,a=ground(x),c=ground(X)
  quad(grey,[x,2.106,a],[X,2.106,c],[X,2.106,-293],[x,2.106,-293])
  for(let d of [0,1.25,7.4,7.72])strip(d<1.29?slate:chalk,x,a-d,X,c-d,.24)
 }
 // Alternating stone ribbons and expansion joints follow the riverside walk.
 for(let i=0;i<31;i++){
  let x=110+10*i,z=Math.min(ground(x),ground(x+10))-9
  strip(i%3?stone:chalk,x+5,-293,x+5,z,9.78,2.11)
  strip(slate,x,-293,x,z,.09,2.114)
 }
 for(let z=-284;z<=-166;z+=9)strip(z%2?grey:slate,110,z,426,z,.12,2.116)
 const point=(r,a,y=2.131)=>[220+r*cos(a),y,-219+r*sin(a)]
 function arc(r,R,a,c,m,y=2.131){
  quad(m,point(r,a,y),point(r,c,y),point(R,c,y),point(R,a,y))
 }
 for(let i=0;i<144;i++){
  let a=tau*i/144,c=a+tau/144
  for(let [r,R,m] of [[.08,5,slate],[5,6.5,clay],[6.5,6.7,brass],[6.7,14,grey],[14,14.62,chalk],[14.62,22,stone],[22,22.4,grey],[22.4,31.4,chalk],[31.4,32.4,clay],[32.4,34,stone],[34,35.5,slate],[35.5,39,grey],[39,39.3,slate],[39.3,44.5,chalk],[44.5,45,slate]])arc(r,R,a,c,m)
  if(i%3===0)arc(6.7,34,a,a+.01,slate,2.141)
  arc(34.8,35,a+.006,c-.006,i%2===0?warm:brass,2.143)
  if(i%6===0){
   const d=a+tau/48
   g.use(brass).face3(point(2,a,2.142),point(5,a+.055,2.142),point(5,a,2.142))
   g.use(i%12?grey:stone).face3(point(23,d,2.143),point(31.4,a,2.143),point(31.4,a+tau/24,2.143))
  }
 }
 for(let s of sides){
  strip(slate,262+s*10,-293,262+s*10,-169,.49,2.12)
  for(let x of [262+s*12,262+s*9])strip(clay,x,-293,x,-169,.26,2.12)
 }
 // Broad west approach towards the Century Clock, with tactile strips
 // and three bands of darker stone along the original footpath.
 function approach(points,width){
  for(let j=1;j<points.length;j++){
   let [x,z]=points[j-1],[X,Z]=points[j]
   strip(chalk,x,z,X,Z,width,2.119)
   let a=atan2(X-x,Z-z)
   for(let s of sides){
    let u=cos(a)*s*(width*.5-.39),v=-sin(a)*s*(width*.5-.39)
    strip(slate,x+u,z+v,X+u,Z+v,.38,2.124)
   }
   strip(brass,x,z,X,Z,.28,2.123)
  }
 }
 approach([[111,-149],[160,-165],[187,-190]],10.5)
 approach([[254,-196],[275,-184],[284,-163]],8)
 approach([[261,-224],[311,-216],[335,-221],[374,-239]],9.4)
 // A shallow fan-shaped lighting head, service panel and bronze pedestal.
 const lamp=new Geo()
 lamp.use(slate).cylinder([0,0,0],[0,.36,0],.44,.36,10)
 lamp.use(silver).cylinder([0,.26,0],[0,8.26,0],.146,.077,10)
 lamp.use(brass).cylinder([0,.32,0],[0,1.48,0],.224,.166,10)
 lamp.use(dark).box(0,.89,.18,.18,.53,.052)
 for(let i=0;i<5;i++){
  let a=i*tau/5,x=cos(a)*.86,z=sin(a)*.86
  rod(lamp,silver,[0,7.35,0],[x,8.02,z],.044,5)
  lamp.use(dark).cylinder([x,7.99,z],[x,8.11,z],.123,.266,8)
  lamp.use(warm).cylinder([x,8.11,z],[x,8.65,z],.266,.331,8)
  lamp.use(silver).cylinder([x,8.65,z],[x,8.79,z],.352,.083,8)
 }
 const light=(x,z,k=1)=>put(lamp,pose(x,2.11,z,.15,k))
 for(let i=0;i<14;i++){
  const [x,,z]=point(38.12,(i+.42)*tau/14)
  if(x>245||z< -251||x<196&&z< -231)continue
  light(x,z,1.08)
 }
 for(let [x,z] of [[125,-169],[158,-190],[136,-244],[159,-262],[197,-266],[234,-265],[284,-265],[322,-254],[363,-244],[377,-218],[349,-183],[305,-181],[300,-243],[298,-202]])light(x,z)
 // Furnish the edges, leaving the main sightline to the tower clear.
 const seat=new Geo()
 for(let s of sides){
  seat.use(dark).box(s*.77,.212,0,.09,.394,.58)
  seat.use(dark).box(s*.77,.58,-.239,.067,.62,.067)
 }
 for(let i=-2;i<=2;i++)seat.use(wood).box(0,.45,i*.113,2.22,.071,.099)
 for(let i=0;i<3;i++)seat.use(wood).box(0,.6+i*.119,-.188,2.22,.1,.066)
 const bed=new Geo()
 bed.use(stone).bevelBox(0,.24,0,7.3,.48,2.6,.096)
 bed.use(slate).box(0,.487,0,7.4,.123,2.67)
 bed.use(greens[1]).bevelBox(0,.67,0,7.12,.34,2.42,.164)
 for(let i=0;i<36;i++){
  let x=(rnd()-.5)*6.68,z=(rnd()-.5)*2.06
  bed.use(greens[i%3]).ellipsoid([x,.806,z],[.42,.26,.4],5,3)
  bed.use(flowers[(i+(x>0?1:0))%3]).ellipsoid([x,.997,z],[.237,.16,.23],5,3)
 }
 const trees=buildTrees()
 function tree(x,z,h,k=2){
  let tr=trees[Math.floor(rnd()*8)],m=pose(x,2.1,z,tau*rnd(),h/tr.height)
  put(tr.wood[k],m);put(tr.leaves[k],m)
 }
 function garden(x,z,yaw){
  put(bed,pose(x,2.1,z,yaw))
  for(let s of sides)put(seat,pose(x+s*2*cos(yaw)+1.94*sin(yaw),2.1,z-s*2*sin(yaw)+1.94*cos(yaw),yaw))
 }
 for(let [x,z,a] of [[119,-182,.37],[145,-193,.37],[163,-232,-1.3],[154,-253,-.56],[185,-268,.13],[292,-267,-.12],[351,-242,1.24],[307,-207,.14],[277,-167,.13],[359,-175,-.16],[372,-188,-1.51]])garden(x,z,a)
 for(let [x,z,w,d] of [[127,-213,23,34],[144,-239,11,25],[139,-182,16,8],[152,-199,19,15],[312,-192,35,17],[359,-201,18,32],[365,-259,14,17],[149,-277,20,17]]){
  b(stone,x,2.17,z,w+.59,.12,d+.59)
  b(greens[1],x,2.248,z,w,.049,d)
  for(let i=0;i<w-1;i+=7.7)for(let j=0;j<d-1;j+=8.4){
   let a=x-w*.5+i+1.8+rnd()*1.6,c=z-d*.5+j+1.8+rnd()*1.6
   tree(a,c,6.4+rnd()*4.9,i<.1?1:2)
   b(greens[(i+j|0)%3],a,2.51,c,2.8,.51,2.7)
  }
 }
 // Street-level heads of the underground passages. The escalators terminate
 // behind a darkened screen; neither the tunnel nor the metro is traversable.
 function transfer(x,z,angle,name){
  const t=put(new Geo(),pose(x,2.11,z,angle))
  const block=(m,x,y,z,w,h,d)=>t.use(m).box(x,y,z,w,h,d)
  const beamT=(m,a,b,w,h=w)=>beam(t.use(m),a,b,w,h)
  const w=4.22,d=8.86
  block(slate,0,.072,0,8.56,.14,d*2+.28)
  block(ink,0,.182,2,7.92,.08,12.42)
  block(dark,0,1.73,-d,8.4,3.47,.19)
  block(ink,0,1.51,-4.7,8.22,3,.11)
  block(glass,0,1.82,-4.46,8.17,2.97,.126)
  for(let i=-2;i<=2;i++){
   block(silver,i*1.56,1.72,-4.32,.111,3.21,.095)
   block(silver,i*1.56,1.51,-4.307,1.42,.1,.123)
  }
  const crown=u=>3.91+1.34*(1-(u/4.74)**2)
  for(let s of sides){
   let u=s*w
   block(grey,u,.52,0,.37,1.05,17.9)
   block(silver,u,1.05,0,.44,.21,18)
   for(let j=-3;j<=3;j++){
    block(glass,u,2.38,j*2.5,.14,2.68,2.44)
    block(silver,u,1.91,j*2.5-.64,.15,3.73,.092)
   }
   for(let u of [s*.39,s*3.76]){
    block(silver,u,.556,1,.152,.72,14.45)
    block(dark,u,.947,1,.201,.098,14.78)
    block(warm,u,.823,1,.167,.052,14.55)
   }
   for(let j=0;j<25;j++)block(grey,s*2.04,.244,8-j*.49,3.25,.058,.393)
   for(let a of [1.05,3.04,3.46])block(silver,s*w,a,0,.19,.073,17.85)
   block(warm,s*(w-.3),3.7,0,.094,.117,18)
   for(let j=-3;j<=3;j++){
    let v=j*2.9
    rod(t,silver,[u,.11,v],[u,3.99,v],.126,8)
    rod(t,silver,[u,2.54,v],[u*.63,4.59,v],.071,6)
   }
  }
  for(let j=0;j<16;j++){
   let a=(j-8)*.602,c=a+.602,y=crown(a),Y=crown(c)
   t.use(glass).quad([a,y,9.85],[c,Y,9.85],[c,Y,-9.85],[a,y,-9.85])
   beamT(silver,[a,y,-9.85],[a,y,9.85],.09,.143)
   for(let k=-5;k<=5;k++){
    let v=k*1.97
    beamT(Math.abs(k)===5?cream:silver,[a,y,v],[c,Y,v],.151,.183)
   }
   for(let s of sides)t.use(glass).quad([a,3.71,9.8*s],[c,3.71,9.8*s],[c,Y,9.8*s],[a,y,9.8*s])
  }
  block(blue,0,3.56,9.81,8.76,.993,.28)
  label(t,name,0,3.57,9.97,8.28,.873,0,'#124279','#fff9ef')
  block(warm,0,3.05,9.87,8.71,.056,.147)
  for(let s of sides){
   block(silver,s*4.17,1.56,9.39,.324,3.21,.31)
   block(warm,s*4.17,1.65,9.57,.044,2.76,.075)
   block(dark,s*3.77,.437,9.49,.45,.81,.83)
   block(silver,s*3.77,.91,9.49,.48,.16,.86)
  }
 }
 transfer(164,-214,.26,'地下换乘   地铁  Metro')
 transfer(315,-239,-.34,'地下进站口  Entrance')

 const marker=new Geo()
 marker.use(slate).bevelBox(0,.19,0,1.68,.38,.65,.071)
 marker.use(dark).bevelBox(0,1.68,0,1.53,2.96,.42,.064)
 marker.use(brass).box(0,2.98,0,1.57,.105,.47)
 marker.use(warm).box(0,3.126,0,1.31,.136,.26)
 for(let s of sides){
  const face=(str,y,fg='#fff6d9')=>label(marker,str,0,y,.231*s,1.432,.334,s>0?0:PI,'#122938',fg)
  face(s===1?'↑  天津站':'↑  海河',2.64)
  face(s===1?'←  世纪钟':'世纪钟  →',2.18)
  face(s===1?'←  解放桥':'解放桥  →',1.72)
  face(s===1?'地铁  →':'←  地铁',1.26,'#80d6ff')
  marker.use(silver).box(0,.87,.219*s,1.3,.026,.02)
  face('海河广场',.657,'#d8b169')
 }
 for(let [x,z] of [[239,-169],[270,-199],[270,-258],[185,-255],[173,-180],[288,-218]])put(marker,pose(x,2.11,z))

 // Pickup loop modelled to the east so the main plaza stays pedestrian.
 const amber=mat('dea846'),white=mat('eceae2')
 strip(asphalt,398.5,-291,398.5,-176,43.2,2.129)
 strip(stone,398.5,-269,398.5,-193,20.42,2.147)
 strip(greens[1],398.5,-267,398.5,-195,18.56,2.153)
 for(let s of sides){
  strip(amber,398.5+20.77*s,-291,398.5+20.77*s,-176,.128,2.145)
  strip(amber,398.5+10.74*s,-268,398.5+10.74*s,-194,.128,2.145)
  for(let j=0;j<9;j++){
   tree(398.5+s*6.63,-263+j*8.11,5.2+rnd()*2.21)
   if(j%3===0)light(398.5+s*8.81,-261+j*8,.82)
  }
  for(let z=-283;z<=-181;z+=6.1)strip(white,398.5+15.73*s,z,398.5+15.73*s,z+3.47,.15,2.15)
 }
 for(let j=0;j<20;j++)strip(white,378.7+j*2.04,-277,378.7+j*2.04,-273,.91,2.154)
 for(let j=0;j<20;j++)strip(white,378.7+j*2.04,-189,378.7+j*2.04,-185,.91,2.154)
 const jade=mat('047b73',0,.19),lightMetal=mat('c4cbd0',0,.26)
 const {g:taxi,b:body}=saloon(1,{...SEDAN_LOOK,paint:{body:jade},belt(shell,patch,s){
  SEDAN_LOOK.belt(shell,patch,s)
  patch.region({poly:shell.side([...SEDAN_LOOK.doors[0],[.14,.977]]),mat:lightMetal})
  sign(shell,patch,s,'TAXI',-.334,.645,.155,jade,.17,.94)
 }})
 const head=mat('e5f4ff',0,.11,2.84,'fff4df'),tail=mat('c42623',0,.11,.69,'ff2919')
 for(let i=0;i<taxi.vertexCount;i++){
  const old=taxi.mat[i]
  if(old===VM.head)taxi.mat[i]=head
  else if(old===VM.tail||old===VM.stop)taxi.mat[i]=tail
  else if(old===VM.plate)taxi.mat[i]=blue
 }
 const y=body.s.over(0,0).p[1]
 taxi.use(dark).box(0,y+.019,0,.51,.068,.21)
 taxi.use(warm).bevelBox(0,y+.114,0,.476,.16,.168,.026)
 for(let s of sides)label(taxi,'T A X I',0,y+.11,s*.085,.422,.119,s>0?0:PI,'#fff1c7','#056558')
 for(let j=0;j<7;j++)put(taxi,pose(380.66,2.134,-201-j*6.4,PI))
 for(let j=0;j<4;j++)put(taxi,pose(410.88,2.134,-224-j*7.3,0))
 // Small roof along the waiting lane. Open trusses allow a view across.
 const cover=new Geo()
 cover.use(silver).box(0,3.16,0,4.51,.157,13.48)
 cover.use(glass).box(0,3.27,0,4.27,.122,13.3)
 for(let s of sides){
  cover.use(blue).box(s*2.23,3.18,0,.12,.476,13.48)
  label(cover,'出租车候车区   TAXI',s*2.306,3.21,0,5.77,.428,s*PI/2,'#124279','#fffde0')
  cover.use(warm).box(s*2.134,2.96,0,.15,.103,13.41)
  for(let z of [-6.3,0,6.3]){
   rod(cover,silver,[s*1.73,0,z],[s*1.73,3.18,z],.096,8)
   rod(cover,silver,[s*1.73,2.05,z],[s*.6,3.14,z],.07,6)
  }
 }
 for(let z of [-238,-224]){
  put(cover,pose(374.27,2.11,z))
  put(seat,pose(373.51,2.106,z,PI/2))
 }
}
