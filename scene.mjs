import {launch} from './launch.mjs'
import {landing} from './landing.mjs'
import {clockBlock} from './frontage.mjs'
import {temple} from './temple.mjs'
import {riverside} from './hotel.mjs'
import {eye,bridge} from './wheel.mjs'
import {festival} from './promenade.mjs'
import {Geo,m4, v3} from 'toronto/core/geo.ts'
import {defineMaterial,M} from 'toronto/core/materials.ts'
import {beam,Face,slab,arch,sheet,boss,archivolt} from 'toronto/models/landmarks/kit.ts'
import {toModel} from 'toronto/models/props/kit.ts'
import {bench,bike_parked,planter,bollard,manhole} from 'toronto/models/props/furniture.ts'
import {buildTrees} from 'toronto/models/trees/index.ts'
import {traffic,populace} from './life.mjs'
import {neighborhoods} from './neighborhoods.mjs'
import {quayDetails} from './quay.mjs'
import {banks} from './map.json'
import footprints from './buildings.json'
export const signs=[],world=new Map()
const pi=Math.PI,tau=pi*2,{cos,sin,sqrt,abs,floor,max,min}=Math
let seed=5349
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=x=>x[floor(rand()*x.length)]
const tint=c=>[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255)
const mat=(color,kind=0,metal=0,emit=0,emissive=color)=>defineMaterial('haihe.'+[color,kind,metal,emit,emissive].join('.'),{color:tint(color),rough:.27,metal,kind,emissive:tint(emissive),emit,channel:1})
const porcelain=mat('f4f2eb',0,.26,.44,'cce6ff'),aqua=mat('e0f2ff',0,.2,2.9,'3edfef'),red=mat('c82721',0,.28,.24,'ff3412'),glass=mat('183346',2,.32,.12,'ffcd84'),gold=mat('c99954',0,.63),lamp=mat('fff8e4',0,.22,2.45,'ffbc5b'),gray=mat('6d7270',8),stone=mat('b5a996',8),flooring=mat('b6ac9b',3),asphalt=mat('474949',4),iron=mat('182730',0,.48),green=mat('618044',4),wire=mat('ccd4df',0,.17,.22,'9bcefd'),wood=mat('854d31',7),claret=mat('7d2821'),dark=mat('223342'),pink=mat('f8ac72',0,.25,2.4,'ff6354')
function pose(x=0,y=0,z=0,yaw=0,s=1,rgb=[1,1,1]){
 const m=m4.trs([x,y,z],yaw,s);m[3]=rgb[0];m[7]=rgb[1];m[11]=rgb[2];return m
}
function put(g,m=pose()){if(!world.has(g))world.set(g,[]);world.get(g).push(m);return g}
let fixed=put(new Geo())
function label(g,name,x,y,z,w,h,yaw=0,bg='#252e35',fg='#fff3ca'){
 let id=signs.findIndex(a=>a[0]===name)
 if(id<0){id=signs.length;signs.push([name,bg,fg])}
 const f=new Face([x,y,z],cos(yaw),-sin(yaw),w)
 g.use(mat('ffffff',20+id)).quad(f.p(-w/2,-h/2),f.p(w/2,-h/2),f.p(w/2,h/2),f.p(-w/2,h/2),[[0,1],[1,1],[1,0],[0,0]])
}
export function bank(side,z){
 let i=1;while(i<banks.length-1&&z>banks[i][0])i++
 let l=banks[i-1],r=banks[i],k=side===1?2:1
 return l[k]+(r[k]-l[k])*(z-l[0])/(r[0]-l[0])
}
export function onSteps(s,z){
 return s===1?(z>=69&&z<111)||(z>=177&&z<228):z>=72&&z<126||z>=156&&z<189
}
function rod(g,m,x,y,r,n=7){g.use(m).cylinder(x,y,r,r,n,false)}
function hoop(g,m,r,z,t,n=144){g.use(m).tube(Array.from({length:n+1},(_,i)=>[r*cos(tau*i/n),r*sin(tau*i/n),z]),t,8,false)}
export const hub=68,rad=54.3,rate=.039
function blocks(){
 const g=fixed,office=mat('82959e',6),cream=mat('dfc9a9',5),warm=mat('b28972',5),buff=mat('bab4a6',5),shops=mat('845040',9)
 for(let [h,r] of footprints){
  if(h===99)continue
  let shell=r.slice(0,-1).flat();g.use(buff).extrude(shell,2,h+2)
  g.use(stone).extrude(shell,h+2,h+2.8)
 }
 riverside();clockBlock();apartments();temple();streets()
 neighborhoods(kit)
 // riverfront brick arcades
 for(let s of [-1,1])for(let i=-8;i<=9;i++){
  if(i<=0||i===4||s===1||i===7||i===6)continue
  let z=i*42,x=bank(s,z)+s*61,h=10+(i*i%3)*3,yaw=-s*pi/2
  const f=new Face([x,0,z-18*s],0,s,36)
  slab(g.use(shops),f,0,2,36,h+4,-16,0)
  slab(g.use(cream),f,-.21,h+3.3,36.21,h+4.3,-16.2,.57)
  slab(g.use(stone),f,-.21,7.52,36.21,7.96,-16,.58)
  for(let k=0;k<=36;k+=4){
   slab(g.use(stone),f,k-.24,2,k+.24,h+3,0,.38)
   if(k<36){
    slab(g.use(glass),f,k+.22,2,k+3.78,6.45,0,.14)
    let pt=f.p(k+2,6.97,.52)
    label(g,['天津茶社','海河书屋','津门小馆','咖 啡','古玩铺'][k%5],...pt,3.48,.86,yaw,k%3?'#253d44':'#942c21')
   }
  }
 }
}
const creamWall=mat('e3d7c5',8)
function apartments(){
 const g=fixed,balcony=mat('b1c0bf',0,.22),honey=mat('d4aa77',5),clay=mat('a16452',5),sand=mat('e8c894',5),slate=mat('898a8a',5)
 // Groups of residential slabs. The east bank has stepped crowns.
 for(let side of [-1,1])for(let j=0;j<6;j++){
  const east=side>0,x=side*(east?148+j*6:134+j*9),z=(east?-195:-99)-j*69,H=(east?86:94)+[0,9,3,-9,6,0][j]
  const h=new Geo();put(h,pose(x,0,z,east?-1.54:1.45))
  for(let i=-1;i<=1;i++){
   let w=i===0?18:15,y=H-(i===0?0:6.24),u=i*16.22
   h.use(east?(i?sand:honey):(i?clay:slate)).box(u,y/2+2,0,w,y,26)
   h.use(stone).box(u,y+2,0,w+.6,.85,26.6)
   h.use(lamp).box(u,y+1.5,0,w+.72,.23,26.8)
   for(let k of [-1,1]){
    h.use(east?creamWall:stone).box(u+k*(w*.5-.53),y/2+2,13,.77,y,.9)
    h.use(iron).box(u+k*(w*.5-1),y/2+2,13,.19,y,.45)
   }
   for(let f=5;f<y;f+=3.12){
    if(!east){
     h.use(balcony).box(u,f,13,w+.1,.41,2.09)
     h.use(iron).box(u,f+.8,13.89,w,.096,.084)
    }else{
     h.use(stone).box(u,f,13,w*.53,.32,1.27)
     for(let a of [-1,1])h.use(creamWall).box(u+3.57*a,f+1.5,13,.59,3.25,1.16)
    }
   }
   if(east){
    h.use(creamWall).box(u,y+3,0,w-2,3,23)
    h.use(claret).box(u,y+4.6,0,w-1,.67,24)
    h.use(lamp).box(u,y+4.19,0,w-.82,.12,24.17)
   }else h.use(iron).box(u,y+3,0,w-6,2,15)
  }
 }
 // Distant crossing, north of the wheel
 g.use(gray).box(-37,8,-537,283,3,29)
 for(let z of [-552,-522]){
  g.use(lamp).box(-37,9,z,282,.33,.38)
  for(let i=-134;i<=108;i+=22){
   rod(g,iron,[i,9,z],[i,17,z],.16);g.use(lamp).box(i,17,z,1.06,.41,.59)
  }
 }
 for(let x of [-72,-16,34])g.use(stone).box(x,3,-537,4,8,27)
}
function quays(){
 const g=fixed,trees=buildTrees()
 function sapling(x,z,h,l=2){let tr=trees[floor(rand()*9)],m=pose(x,2.05,z,rand()*tau,h/tr.height);put(tr.wood[l],m);put(tr.leaves[l],m)}
 for(let j=-8;j<=8;j++){
  for(let k of [-1,1]){
   const u=k*49,v=j*7-16
   sapling(318+u*.8-v*.6,60+u*.6+v*.8,9+rand()*6,1)
  }
 }
 for(let j=0;j<19;j++){
  let z=37+j*10
  sapling(93.6,z,10+4*rand());sapling(210,z,8+rand()*4)
 }
 for(let j=0;j<14;j++){
  for(let s of [-1,1]){
   let z=182+j*11,x=253+j*8.7
   if(s>0)sapling(x,z-.56*j*24,8+rand()*4)
   sapling(s*105,-154-j*15,11+rand()*5)
  }
 }
 for(let i=0;i<245;i++){
  const x=225+rand()*214,z=-140+rand()*500
  if((x>240&&z<165&&z>-90)||z>224&&x<355||z<0&&z>-80)continue
  sapling(x,z,8+rand()*5)
 }
 const props=[bench,planter,bike_parked,bollard,manhole].map((p,i)=>toModel('bank'+i,p).lods[0])
 const lampPost=new Geo(),rail=new Geo()
 lampPost.use(iron).lathe(0,0,[[.2,0],[.2,.16],[.12,.28],[.094,1.06],[.062,1.26],[.052,4.31],[.13,4.42]],12)
 for(let j of [-1,0,1]){
  let y=4.68-.43*abs(j),x=j*.43
  if(j)rod(lampPost,iron,[0,3.1,0],[x,y-.22,0],.037)
  lampPost.use(gold).cylinder([x,y-.26,0],[x,y-.2,0],.151,.195,8)
  lampPost.use(lamp).cylinder([x,y-.2,0],[x,y+.23,0],.14,.21,8)
  lampPost.use(iron).cylinder([x,y+.23,0],[x,y+.39,0],.29,.04,8)
 }
 rail.use(iron).box(0,.55,0,.095,1.1,.095).box(0,.3,1.5,.046,.05,3).box(0,.88,1.5,.055,.045,3)
 rail.use(gold).box(0,.99,1.5,.075,.07,3).box(0,1.14,0,.124,.092,.124)
 for(let j=1;j<16;j++)rail.use(iron).box(0,.59,3*j/16,.023,.59,.026)
 for(let k of [-1,1])beam(rail.use(gold),[.028,.58,1.16],[.028,.58+k*.276,1.5],.034)
 for(let k of [-1,1])beam(rail.use(gold),[.028,.58,1.84],[.028,.58+k*.276,1.5],.034)
 for(let s of [-1,1]){
  for(let z=-768;z<450;z+=3){
   let x=bank(s,z),dx=bank(s,z+3)-x
   function strip(u,v,h,k,m){
    const a=x+u*s,b=x+v*s
    g.use(m).extrude([a,z,b,z,b+dx,z+3,a+dx,z+3],h,k)
   }
   let steps=onSteps(s,z),access=s>0&&z>=258&&z<267
   strip(0,8,-2,2.1,flooring)
   if(!steps&&!access)strip(0,.25,-2,2.22,stone)
   if(steps){
    for(let j=0;j<10;j++){
     let y=2.1-.18*(j+1),a=-.62*(j+1)
     strip(a,a+.6202,-.47,y,j%3?stone:flooring)
     strip(a-.017,a+.072,y-.054,y+.005,gray)
     if(j===3||j===8)strip(a-.018,a,y-.119,y-.081,lamp)
     if(j===0)strip(0,.53,1.97,2.105,stone)
    }
    for(let a of [0,3])if(!onSteps(s,z+(a?3:-3))){
     let u=x+(a?dx:0),v=z+a
     rod(g,iron,[u+s*.43,3.07,v],[u-s*6.08,1.19,v],.055)
     for(let j=0;j<=5;j++){
      let xx=u+(0.43-j*1.302)*s
      rod(g,iron,[xx,1.92-j*.36,v],[xx,3.07-j*.376,v],.044)
     }
    }
   }
   strip(8,31,0,2.025,green);strip(31,47,0,2.054,asphalt);strip(47,570,-1,2,gray)
   strip(6.9,7.04,2.1,2.12,dark);strip(30.8,31,1.9,2.14,stone);strip(1.14,1.26,2.1,2.11,gray)
   for(let u of [38.88,39.12])strip(u,u+.075,2.054,2.065,gold)
   if(z%6===0)for(let u of [35,43])strip(u,u+.12,2.054,2.069,M.paintWhite)
   if(!steps){strip(-.08,0,1.27,1.47,gray);strip(-.1,0,1.71,1.8,lamp)}
   if(abs(z)>435)continue
   let y=Math.atan2(dx,3)
   if(!steps&&!access)put(rail,pose(x+s*.21,2.13,z,y))
   if(abs(z)<22||abs(abs(z)-36)<15&&abs(x+s*16-s*55)<10)continue
   if(access)continue
   if((z+9)%18===0)put(lampPost,pose(x+s*6.74,2.1,z))
   if((z+9)%36===0)put(props[0],pose(x+s*6.41,2.1,z,s*pi/2))
   if(z%27===0)put(props[1],pose(x+s*7.22,2.1,z,.6))
   if(z%63===0)put(props[2],pose(x+s*7,2.1,z+3,.18))
   if(z%42===0)put(props[4],pose(x+s*5,2.11,z))
   for(let j=0;j<3;j++){
    if(s===1&&j===2&&z>43&&z<325||s===1&&z>189&&z<201||s===1&&z>251&&z<276||z%(j===1?12:9)!==0||s===-1&&z>137&&z<195&&j>0)continue
    let tr=trees[floor(rand()*9)],l=abs(z-135)<68&&j===0?0:abs(z)<276?1:2
    let m=pose(x+s*([10,20,29][j]+rand()*1.4),2.02,z+rand()*2,rand()*tau,(6+rand()*5)/tr.height)
    put(tr.wood[l],m);put(tr.leaves[l],m)
   }
  }
 }
 // Night market on the west bank. Pitched awnings and hanging lanterns
 for(let i=-4;i<=4;i++){
  let x=-64,z=165+i*5.6
  g.use(wood).box(x,3.51,z,4,3,5.36).box(x+2.6,2.58,z,1,.99,4.94)
  g.use(claret).box(x+2.03,3.68,z,.14,1.82,4.91)
  for(let j=-6;j<=6;j++)g.use(wood).box(x+2.23,3.67,z+j*.36,.14,1.78,.069)
  for(let j=-1;j<=1;j++){
   g.use(wood).box(x+3.31,2.67,z+j*1.31,.47,.95,1.26)
   g.use(gold).box(x+3.31,3.12,z+j*1.31,.48,.076,1.26)
   for(let a=-2;a<=2;a++){
    let q=z+j*1.31+a*.206
    if(i===4){
     rod(g,wood,[x+3.28,3.14,q],[x+3.38,4.02,q],.012)
     for(let m=0;m<5;m++)g.use(red).ellipsoid([x+3.32+.011*m,3.49+m*.11,q],[.061,.068,.061],7,4)
    }else if(i%2===0){
     g.use(stone).cylinder([x+3.32,3.14,q],[x+3.32,3.3,q],.069,.095,9)
     g.use(claret).cylinder([x+3.32,3.3,q],[x+3.32,3.31,q],.08,.08,9)
    }else{
     for(let m=0;m<2;m++)g.use(m?gold:wood).ellipsoid([x+3.44-m*.18,3.222,q],[.093,.077,.106],7,5)
    }
   }
  }
  g.use(iron).box(x+3.17,4.52,z,1.12,.1,5.5)
  g.use(lamp).box(x+3.56,4.47,z,.05,.07,5.25)
  for(let j=-2;j<=2;j++)g.use(j%2?claret:wood).box(x+3.61,2.61,z+j*.98,.05,.94,.86)
  g.use(i%2?claret:dark).box(x+.43,5.08,z,6.69,.27,5.78)
  label(g,['糖炒栗子','天津熟梨糕','炸糕','煎饼果子','天津之眼夜市','杨柳青年画','茶汤','麻花','糖葫芦'][i+4],x+3.81,4.93,z,5.4,.86,pi/2,'#792419')
  for(let k of [-1,1]){
   g.use(wood).box(x+3.28,3.45,z+k*2.4,.13,3.31,.13)
  }
 }
}

// Build the old Eye neighbourhood in its survey frame, then place the
// complete set of static and animated instances in the common metre grid.
export function installEye(transform){
 build()
 for(const poses of world.values())for(let j=0;j<poses.length;j++){
   const m=poses[j]
   poses[j]=typeof m==='function'?t=>transform(m(t)):transform(m)
 }
 fixed=put(new Geo())
}
export const weather={wet:0}
const kit={weather,fixed,put,pose,bank,mat,rod,label}
export function build(){eye();bridge();blocks();quays();fleet();festival(kit);quayDetails(kit);populace(kit)}

export const ride={boat:false,wheel:false,z:0,angle:0}
function fleet(){
 const g=fixed
 g.use(flooring).box(-54,2.04,165,15.7,.13,55)
 for(let i=-2;i<=2;i++){
  let z=165+i*12
  for(let x of [-59,-46]){
   g.use(iron).cylinder([x,2.11,z],[x,7,z],.092,.07,9)
  }
  let f=j=>[-59+j*1.3,5.9+(j-5)**2*.042,z]
  for(let j=0;j<10;j++){
   rod(g,iron,f(j),f(j+1),.023)
  }
 }
 for(let i of [-1,1])for(let s of [-1,1]){
  let x=i*55,z=s*44
  for(let k=0;k<47;k++){
   let h=2.1+(k+1)*7.76/47
   g.use(stone).box(x,h-.15,z-s*(k*.5+1.25),4.4,.3,.53)
   if(k%4===0)for(let r of [-2.14,2.14])rod(g,iron,[x+r,h,z-s*(k*.5+1.25)],[x+r,h+1,z-s*(k*.5+1.25)],.045)
  }
  for(let r of [-2.14,2.14])rod(g,gold,[x+r,3.25,s*42.75],[x+r,10.86,s*19.66],.061)
  g.use(flooring).box(x-i*(i<0?5:2.5),2.05,s*46,i<0?14.5:9.5,.1,5.9)
 }

 traffic(kit)
 for(let s of [-1,1]){
  for(let i=0;i<56;i++){
   let x=s*(134+i),y=9.7-(i+.5)*.135
   g.use(asphalt).box(x,y-.4,0,1.08,.8,37.5)
   g.use(gray).box(x,y*.5,0,1.08,y-.8,36.8)
  }
 }
 const ferry=launch()
 const cab=new Geo()
 cab.use(claret).bevelBox(0,-1.6,0,3.24,.29,2.3,.127)
 for(let s of [-1,1]){
  for(let k of [-1,1]){
   cab.use(red).cylinder([s*1.5,-1.57,k*1.03],[s*1.5,1.11,k*1.03],.087,.087,12)
   rod(cab,iron,[s*1.46,-1.6,k],[s*1.46,-.81,k],.05)
  }
  rod(cab,red,[-1.51,-.84,s*1.06],[1.51,-.84,s*1.06],.049,12)
  rod(cab,gold,[-1.51,-.94,s*1.06],[1.51,-.94,s*1.06],.019)
  rod(cab,red,[s*1.51,-.84,-1.04],[s*1.51,-.84,1.04],.052,12)
 }
 put(cab,t=>ride.wheel?pose(rad*cos(ride.angle),hub+rad*sin(ride.angle),3.6):pose(0,-88,0))
 landing()
 put(ferry,pose(29.52,0,264))
}
// The gateway and its circular forecourt use a local grid, pointing south.
function streets(){
 const g=fixed,ash=mat('656560',8),brass=mat('bb8737',0,.39),hedge=mat('547632',4),chrome=mat('a0a6a1',0,.42),panel=mat('1d3d47',2),lamp2=mat('f3f1d8',0,.26,3,'ffa14f')
 // Secondary streets, residential courtyards and an approach to the east of the bridge
 function link(x,z,X,Z,w,dashed=true){
  let f=Face.from(x,z,X,Z)
  slab(g.use(stone),f,0,2,f.len,2.038,-w/2-2,w/2+2)
  slab(g.use(asphalt),f,0,2.04,f.len,2.055,-w/2,w/2)
  if(!dashed)return
  slab(g.use(gold),f,0,2.055,f.len,2.073,-.089,.089)
  for(let j=0;j+3<f.len;j+=7)for(let k of [-1,1])slab(g.use(M.paintWhite),f,j,2.055,j+3,2.074,k*w*.27,k*w*.27+.14)
 }
 link(185,0,456,-96,23);link(227,-13,227,280,11)
 link(242,187,406,76,12);link(70,377,297,234,10)
 link(200,260,453,122,9);link(-186,0,-447,-18,19)
 for(let s of [-1,1]){
  link(s*216,-392,s*216,-31,12)
  for(let i=0;i<5;i++)link(82*s,-131-69*i,s*222,-145-69*i,10)
 }
 const district=mat('8f6c5a',5),parapet=mat('b49879',8)
 for(let j=0;j<5;j++)for(let k=0;k<2;k++){
  let x=249+k*34,z=55+j*29
  if(k&&j<4 || j>=4)continue
  g.use(district).box(x,7,z,21,10,23)
  g.use(parapet).box(x,11.76,z,22,.78,24)
  g.use(dark).box(x,12.45,z,20,.26,22)
 }
 for(let s of [-1,1]){
  for(let j=0;j<27;j++){
   let z=j*24-309,x=bank(s,z)+s*30.63
   if(abs(z)<25)continue
   g.use(iron).cylinder([x,2,z],[x,10.7,z],.126,.075,8)
   for(let k of [-1,1]){
    rod(g,iron,[x,9.31,z],[x+s*1.67,10.61,z+k*1.52],.069)
    g.use(lamp2).ellipsoid([x+s*1.63,10.61,z+k*1.52],[.32,.12,.62],8,4)
   }
   g.use(brass).box(x,3.56,z,.31,.11,.31)
   if(s===1&&z>55&&z<300){
    g.use(iron).box(x,7.44,z,.1,.11,2.64)
    for(let k of [-1,1]){
     g.use(claret).box(x,6.02,z+k*.74,.06,2.7,.97)
     for(let b of [-1,1])g.use(brass).box(x,6.02+b*1.18,z+k*.74,.088,.076,.98)
     g.use(brass).cylinder([x-.086,6.06,z+k*.74],[x+.086,6.06,z+k*.74],.34,.34,12)
    }
   }
  }
 }
 for(let j=0;j<9;j++){
  let z=52+j*30,x=bank(1,z)
  g.use(flooring).box(x+28,2.055,z+15,5.28,.09,30.05)
  for(let k of [8.69,24.5]){
   for(let a=0;a<5;a++){
    const Z=z+3+6*a
    if(abs(Z-195)<6||abs(Z-262)<5)continue
    let X=bank(1,Z)+k
    g.use(ash).box(X,2.22,Z,1.28,.39,5.92)
    g.use(hedge).bevelBox(X,2.63,Z,1.24,.71,5.92,.21)
   }
  }
 }
 for(let z of [195,262]){
  let X=bank(1,z)
  g.use(flooring).box(X+17,2.065,z,19,.068,z===195?7:5)
  for(let k of [-1,1]){
   g.use(stone).box(X+16,2.11,z+3.61*k,17,.18,.22)
   for(let i=0;i<16;i++)g.use(M.paintWhite).box(X+31.56+i,2.084,z,.52,.031,4.9)
  }
 }
 // Blue road blades, name in Chinese and in pinyin, with separate direction pointers.
 function sign(x,z,yaw,name,sub){
  let o=put(new Geo(),pose(x,0,z,yaw))
  o.use(chrome).cylinder([0,2,0],[0,6.68,0],.075,.075,10)
  o.use(creamWall).box(0,6.03,0,3.7,1.12,.13)
  for(let s of [-1,1]){
   label(o,name,0,6.16,.078*s,3.6,.705,s<0?pi:0,'#0b5698','#ffffff')
   label(o,sub,0,5.67,.078*s,3.6,.263,s<0?pi:0,'#0b5698','#ffffff')
  }
 }
 sign(76.4,182,0,'李 公 祠 大 街','L I G O N G C I   D A J I E')
 sign(-69.3,102,0,'子 牙 河 南 路','Z I Y A H E   N A N L U')
 for(let k of [1,-1]){
  const x=k===1?94:77.2
  rod(g,chrome,[x,2,201],[x,8,201],.099)
  rod(g,chrome,[x,7.64,201],[x-k*5,7.64,201],.072)
  g.use(iron).bevelBox(x-k*4.4,7.64,201,1.76,.62,.37,.13)
  for(let i=-1;i<=1;i++)g.use(i===1?mat('00ad7d',0,0,1.9):dark).cylinder([x-k*4.4+i*.52,7.64,201.21],[x-k*4.4+i*.52,7.64,200.8],.183,.183,10)
 }
 const booth=new Geo()
 booth.use(wood).box(0,.49,0,4.8,.16,.64)
 booth.use(iron).box(0,2.78,0,6.65,.19,2.15)
 booth.use(lamp).box(0,2.64,.86,6.41,.063,.07)
 booth.use(panel).box(0,1.49,-.48,6.17,2.42,.11)
 for(let k=-3;k<=3;k+=2)booth.use(brass).box(k,1.37,0,.12,2.74,.12)
 label(booth,'海 河   /   大 悲 院 码 头',0,2.51,1.1,6.38,.56,0,'#285355')
 label(booth,'天 津 之 眼   ↑',0,1.53,-.403,3.9,.69,0,'#204b55')
 put(booth,pose(71,2.09,254,pi/2))
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){
  let x=384+j*36,z=150+i*52-j*9
  const b=put(new Geo(),pose(x,0,z,-.535))
  b.use(i%2?district:mat('dfbf91',5)).box(0,11,0,27,18,13)
  b.use(creamWall).box(0,20,0,27.9,.56,13.5)
  for(let a of [-1,1]){
   b.use(claret).quad([-14,20.34,7*a],[14,20.34,7*a],[14,23,0],[-14,23,0])
   b.use(creamWall).box(a*11.53,21.47,0,1.42,3.32,2)
  }
 }
 for(let i=0;i<6;i++){
  let x=328+i*21,z=-117-i*8
  g.use(mat('bf9b78',5)).box(x,12,z,17,20,46)
  g.use(parapet).box(x,22,z,17.87,.71,46.5)
 }
 for(let z of [111,164,244]){
  let bike=toModel('park'+z,bike_parked).lods[0]
  for(let k=0;k<5;k++)put(bike,pose(bank(1,z)+26,2.1,z+k*1.6,-.15))
 }

 // Guardrails, air-conditioning plant and vertical cores on the shopping centre.
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){
  let x=133+j*14,z=-100+12*i
  g.use(chrome).box(x,26.59,z,10,1.93,7)
  for(let k of [-1,1]){
   g.use(iron).cylinder([x+2.46*k,27.44,z],[x+2.46*k,27.61,z],1.79,1.79,12)
   for(let a=-2;a<=2;a++)g.use(chrome).box(x+2.46*k+a*.51,27.65,z,.094,.053,3)
  }
 }
 for(let k of [-1,1])g.use(ash).box(157,26,-86+41*k,108,.66,.37)
 g.use(chrome).box(158,26.82,-59,57,2.6,9)
}

export {pi,tau,cos,sin,sqrt,abs,floor,max,min,rand,pick,tint,mat,porcelain,aqua,red,glass,gold,lamp,gray,stone,flooring,asphalt,iron,green,wire,wood,claret,dark,pink,pose,put,fixed,label,rod,hoop,creamWall}
