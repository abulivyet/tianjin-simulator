import {boulevard} from './boulevard.mjs'
import {hinterland} from './hinterland.mjs'
import {northcity} from './northcity.mjs'
import {Geo} from 'toronto/core/geo.ts'
import {buildTrees} from 'toronto/models/trees/index.ts'
import {bench,planter,bike_parked,bollard,manhole} from 'toronto/models/props/furniture.ts'
import {toModel} from 'toronto/models/props/kit.ts'
import {pi,tau,cos,sin,mat,lamp,glass,gold,iron,asphalt,green,stone,wood,pose,put,rod,label,fixed,weather,ride,rand,pick,tint} from './scene.mjs'
import {bankZ,north,south,local,southSurface} from './banks.mjs'
import {populace,localCar} from './life.mjs'
import {fleetAt} from './route.mjs'
import {launch} from './launch.mjs'
import {century} from './century.mjs'
import {forecourt} from './forecourt.mjs'
import {station} from './station.mjs'
import {jinwan} from './jinwan.mjs'
import {jiefang} from './jiefang.mjs'
import {ramps} from './ramps.mjs'
const min=Math.min,abs=Math.abs,hypot=Math.hypot
let g
function skyscrapers(){
 const rib=mat('9ca6af',0,.61),night=mat('71604d',0,.38,.93,'ffb34d'),polish=mat('293d4b',0,.46),lit=mat('bbbfc5',0,.22,.78,'71baff')
 function tower(x,z,w,d,h,a,kind){
  const f=put(new Geo(),pose(x,2.1,z,a))
  let color=mat(['425365','567182','3e454d','807677'][kind],kind===0||kind===3?12:6,.4)
  let light=kind%2?night:lit
  const part=(y,height,scale)=>{
    const u=w*.5*scale,v=d*.5*scale,r=3.21
    f.use(color).extrude([-u+r,-v,u-r,-v,u,-v+r,u,v-r,u-r,v,-u+r,v,-u,v-r,-u,-v+r],y,y+height)
    for(let s of [-1,1]){
     for(let q of [-1,1]){
      f.use(rib).box(s*(u-r),y+height/2,q*v,.83,height,.72).box(s*u,y+height/2,q*(v-r),.73,height,.91)
      f.use(light).box(s*(u-r),y+height/2,q*(v+.38),.3,height,.11)
     }
     for(let j=-3;j<=3;j++){
      if(kind===3&&j!==0)continue
      let t=j*(u-r)/4,b=j*(v-r)/4
      f.use(kind===2?rib:polish).box(t,y+height/2,s*v,.49,height,.69).box(s*u,y+height/2,b,.69,height,.49)
     }
    }
    for(let i=0;i<5;i++){
     const t=y+height*(i+1)/5
     f.use(polish).box(0,t-.57,0,u*2+.2,1.05,v*2-5.9).box(0,t-.57,0,2*u-5.9,1.11,v*2+.2)
     if(i===4||kind===1)f.use(light).box(0,t-.07,0,2*u+.4,.19,2*v-5.88).box(0,t-.07,0,2*u-5.88,.19,2*v+.37)
    }
  }
  part(0,h*.88,1);part(h*.88,h*.116,kind===2?.88:.968)
  for(let j=0;j<4;j++)f.use(j===3?light:rib).box(0,h+j*.68,0,w*(.81-j*.04),.49,d*(.81-j*.04))
  f.use(polish).box(0,h+2.8,0,w*.45,2.6,d*.54)
  if(kind===2)for(let s of [-1,1]){rod(f,rib,[s*14,h,0],[s*14,h+14,0],.27);f.use(mat('fb4535',10)).box(s*14,h+14,0,.6,.56,.6)}
 }
 for(let a of [[245,157,54,43,180,.58,1],[382,213,45,46,240,.58,0],[317,264,54,55,300,.58,2],[-223,-5,38,38,205,.48,3],[-750,-15,58,47,239,.21,1],[-131,400,49,56,263,.48,0]])tower(...a)
 for(let j=0;j<6;j++)for(let i=0;i<7;i++){
  let x=117+i*61,z=145+j*64
  if(hypot(x-245,z-157)<63||hypot(x-382,z-213)<57||hypot(x-317,z-264)<63)continue
  let h=13+rand()*27,m=put(new Geo(),pose(x,2,z,.56))
  m.use(mat(pick(['dec5a2','957665','cfbbaa']),5)).box(0,h/2,0,39,h,29)
  m.use(stone).box(0,h,0,40,1.1,30);m.use(mat('954537')).box(0,h+1.62,0,37,2.46,27)
 }
}
function gardens(){
 const trees=buildTrees()
 function plant(x,z,h=7+rand()*5){
  let tree=trees[Math.floor(rand()*9)],m=pose(x,2.09,z,rand()*tau,h/tree.height)
  let lod=abs(x-176)<259&&abs(z)<166?1:2
  put(tree.wood[lod],m);put(tree.leaves[lod],m)
 }
 const [seat,pot,bike,post,cover]=[bench,planter,bike_parked,bollard,manhole].map((p,i)=>toModel('bend'+i,p).lods[0])
 const tile=mat('aea594',3),strip=mat('766f68',3),wall=mat('887669',8),marble=mat('d6ccb0',3),sand=mat('a99483',3),hedge=mat('506c32',4)
 const light=new Geo(),rail=new Geo()
 light.use(iron).lathe(0,0,[[.29,0],[.29,.15],[.208,.31],[.154,1.32],[.087,1.6],[.069,5.04],[.218,5.19]],10)
 for(let h of [.29,1.4,3.76,4.04,4.97])light.use(gold).cylinder([0,h,0],[0,h+.068,0],h<1.5?.201:.12,h<1.5?.2:.12,10)
 for(let j of [-1,1,0]){
  let x=.729*j,y=5.17-abs(j)*.8
  if(j)light.use(iron).tube([[0,3.43,0],[x*.85,3.79,0],[x,4.04,0],[x,y,0]],.051,6,false)
  light.use(gold).cylinder([x,y-.09,0],[x,y+.09,0],.11,.255,10)
  light.use(lamp).lathe(x,0,[[.05,y],[.267,y+.18],[.28,y+.52],[.15,y+.69],[0,y+.74]],9)
  light.use(iron).cylinder([x,y+.56,0],[x,y+.871,0],.31,.047,10)
 }
 rail.use(stone).box(0,.621,0,.267,1.243,.27).box(0,.17,0,.39,.34,.39)
 rail.use(marble).box(0,1.223,0,.39,.107,.39)
 rail.use(gold).box(1.495,1.056,0,3.03,.074,.099)
 for(let h of [.24,.84,.978])rail.use(iron).box(1.5,h,0,3.04,.048,.048)
 for(let i=1;i<16;i++)rail.use(iron).box(i*.1875,.612,0,.029,.739,.035)
 for(let i=0;i<4;i++)for(let s of [-1,1])rod(rail,gold,[i*.75,.54,0],[i*.75+.374,.54+s*.272,0],.026,5)
 for(let sign of [-1,1]){
  let path=sign<0?north:south
  path=path.filter(([x])=>x>=(sign<0?-582:-540))
  let j=0
  for(let i=0;i<path.length-1;i++){
   let [x,z]=path[i],[X,Z]=path[i+1],len=hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
   const ang=k=>Math.atan2(path[k][1]-path[k+1][1],path[k+1][0]-path[k][0])
   const A=(a+ang(Math.max(i-1,0)))/2,B=(a+ang(min(i+1,path.length-2)))/2
   const off=(v,p,r)=>v*sign/cos(a-r)*p(r)
   const edge=(d,h,t)=>[x+(X-x)*t+(1-t)*off(d,sin,A)+t*off(d,sin,B),h,z+(Z-z)*t+(1-t)*off(d,cos,A)+t*off(d,cos,B)]
   function ribbon(m,u,v,h,y){let q=[edge(u,h,0),edge(v,y,0),edge(v,y,1),edge(u,h,1)];g.use(m).quad(...(sign===1?q:q.reverse()))}
   ribbon(wall,-.08,-.08,-1,2.131);ribbon(stone,-.18,.74,2.14,2.14);ribbon(lamp,-.127,-.127,1.68,1.769)
   ribbon(strip,.75,1.1,2.128,2.128);ribbon(strip,5.98,6.57,2.116,2.116)
   ribbon(marble,6.59,6.91,2.114,2.114);ribbon(sand,6.93,11.88,2.117,2.117);ribbon(strip,11.88,12.42,2.121,2.121)
   if(len>260)continue
   let n=Math.round(len/3)
   for(let k=0;k<n;k++,j++){
    const t=k/n,at=d=>edge(d,2.124,t)
    let [xx,,zz]=at(.262),u=xx*cos(.58)-zz*sin(.58)
    if(abs(u)<13||abs((xx+308)*.913+(zz-191)*-.408)<32&&xx< -170&&xx> -422)continue
    let M=pose(xx,2.12,zz,a)
    for(let r=0;r<3;r++)M[r]*=len/(3*n)
    put(rail,M)
    if(j%6===0)put(light,pose(...at(6.31),a))
    if(j%6===2)put(seat,pose(...at(7.24),a+(sign>0?pi:0)))
    if(j%6===3)put(pot,pose(...at(7.28),a))
    if(j%11===8)put(bike,pose(...at(9.67),a+.2))
    if(j%4===1)put(post,pose(...at(11.97),a))
    if(j%17===4)put(cover,pose(...at(3.61),a))
    if(abs(u)<37||sign===1&&xx>422||sign<0&&xx>245&&xx<276)continue
    if(j%3===0){
     let [bx,,bz]=at(14.61)
     plant(bx,bz,sign<0?6+rand()*3:5+rand()*2.5)
     let l=put(new Geo(),pose(bx,2.11,bz,a))
     l.use(marble).box(0,.21,0,6.53,.42,2.73)
     l.use(hedge).box(0,.41,0,6.29,.59,2.55)
    }
    if(sign===1&&j%4===1&&xx>64&&xx<402){let [x,,z]=at(35);put(light,pose(x,2.1,z,a));plant(x-4,z+2,6.3)}
   }
  }
 }
 // The station approach and the rim of the clock square.
 for(let k of [-1,1]){
   let street=put(new Geo(),pose(0,0,0,.58))
   street.use(asphalt).box(0,2.119,k*98,13.5,.049,26)
   for(let i=0;i<12;i++)street.use(marble).box(i-5.5,2.162,k*90,.47,.021,4.2)
   for(let i=0;i<2;i++)street.use(gold).box((i-.5)*.29,2.156,k*98,.098,.021,25.8)
   for(let i=0;i<7;i++){let [x,z]=local(k*12,88+i*7);plant(x,z,8.2);if(i%2===0)put(light,pose(x,2.11,z-2,.58))}
   for(let i=0;i<6;i++)put(light,pose(-12+21*i,2.11,-116+k*11))
 }
 g.use(asphalt).box(29,2.113,-116,166,.037,13)
 for(let i=0;i<19;i++)g.use(marble).box(-32+i*7.7,2.141,-116,4,.02,.165)
 const cab=localCar({mat,label},true,1),car=localCar({mat,label},false,1)
 for(let j=0;j<9;j++)put(j%3?car:cab,pose(-30+14*j,2.14,-121.1,-pi/2,1,tint(pick(['fff9ee','a8beba','f0cf91','abadb2']))))
 for(let i=0;i<18;i++)for(let s of [-1,1]){
  let x=-17+7*i,z=-116+s*(i<6?21:13)
  if(z<bankZ(-1,x)-19)plant(x,z)
 }
 for(let [r,y,m] of [[31,2.141,sand],[29.9,2.15,strip],[29.5,2.154,marble],[28.6,2.16,tile],[19,2.17,strip],[18.4,2.18,marble],[15,2.19,sand],[12,2.2,strip]])
  g.use(m).cylinder([-64,2.09,-101],[-64,y,-101],r,r,96)
 for(let i=0;i<36;i++){
  let a=i*tau/36,x=sin(a),z=cos(a)
  let k=put(new Geo(),pose(-64+x*23.84,0,-101+z*23.84,a))
  k.use(strip).box(0,2.166,0,.17,.01,9.46)
  if(i%3===0&&i!==3)put(light,pose(-64+x*30,2.12,-101+z*30,a))
  if(i%3===1)put(seat,pose(-64+x*28,2.12,-101+z*28,a+pi))
  if(i>6&&i<32&&i!==11&&i!==10){plant(-64+x*38,-101+z*38);k.use(green).box(0,2.27,13.8,5,.34,3.9)}
 }
}
function crowds(person){
 for(let i=0;i<22;i++){
  let s=i%2?1:-1,u=s*(7.32+rand()*.29)
  person(t=>{
    let d=t*1.18+i*19.88,v=s*(d%182-91),[x,z]=local(u,v)
    return [x,southSurface(x,z)??2.1,z,.58+(s>0?pi:0),d]
  })
 }
 for(let k of [-1,1])for(let j=0;j<2;j++){
  let lo=j===0?-229:50,hi=j===0?-57:415
  for(let i=0;i<(j?32:13);i++){
   let side=i%2?1:-1,offset=2.16+rand()*3.25,pace=1+rand()*.39,phase=rand()*(hi-lo)
   person(t=>{
    let d=pace*t+phase,x=side>0?lo+d%(hi-lo):hi-d%(hi-lo),z=bankZ(k,x)+k*offset
    return [x,2.13,z,Math.atan2(-side*4,side*(bankZ(k,x-2)-bankZ(k,x+2))),d]
   })
  }
  for(let i=0;i<9;i++){let x=lo+(hi-lo)*rand();person(()=>[x,2.12,bankZ(k,x)+k*1.21,k>0?.21:pi],'photo')}
 }
 for(let i=0;i<17;i++){
  let a=i*2.416,r=19+rand()*7
  person(()=>[-64+r*sin(a),2.17,-101+r*cos(a),a],i%3?'rest':'photo')
 }
 for(let [x,z,X,Z,n] of [[257.5,-170,257.5,-284,12],[172,-275,340,-275,18],[262,-224,336,-221,9],[255,-202,279,-177,4],[-28,-87,135,-146,21],[120,24,348,-11,25]]){
  const l=hypot(X-x,Z-z)
  for(let i=0;i<n;i++){
   const dx=rand()*3-.5,dz=rand()*3-.5,dir=i%2?1:-1
   person(t=>{let d=t*(1.05+i%7*.067)+l*i/n,q=(d/l)%1;if(dir<0)q=1-q
     return [x+(X-x)*q+dx,2.11,z+(Z-z)*q+dz,Math.atan2((x-X)*dir,(z-Z)*dir),d]})
  }
 }
}
export function buildBend(){
 g=fixed
 northcity();hinterland();gardens();boulevard();skyscrapers();century();station();forecourt();jinwan();jiefang();ramps()
 populace({put,mat,rod,weather,custom:crowds})
 const ferry=launch()
 for(let i=0;i<7;i++)put(ferry,t=>{
   const [x,z,yaw]=fleetAt(i,t,ride)
   return pose(x,.051*sin(t*1.19+i),z,yaw)
 })
}
