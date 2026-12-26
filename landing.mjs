import {Geo} from 'toronto/core/geo.ts'
import {pi,cos,sin,mat,stone,iron,wood,lamp,gold,fixed,label,pose,put,rod,bank} from './scene.mjs'

// The ferry stop is at (+38, +265). The bus stop of the same name is on Ligongci Dajie.
export function landing(){
 const g=fixed,white=mat('fff5df',0,.23,.19,'ffe8c0'),cream=mat('ddceae',8),sea=mat('213545',0,.3),maroon=mat('892821',0,.17),float=mat('26323c',0,.21),blue=mat('79b1c9',2,.26),warm=mat('ffd78a',0,.1,1.29,'ffad47')
 // lighters, decking and access bridge
 g.use(float).bevelBox(37.9,.44,264,8.9,1.79,41.6,.32)
 g.use(white).box(37.9,1.32,264,9.02,.25,41.8)
 g.use(wood).box(37.9,1.46,264,8.97,.1,41.61)
 for(let j=0;j<51;j++)g.use(mat('673929')).box(37.9,1.512,244+j*.8,8.93,.009,.027)
 for(let x of [33.33,42.46])for(let j=-4;j<=4;j++){
  let z=264+j*4.68
  g.use(iron).bevelBox(x,.74,z,.37,1.02,.66,.13)
  rod(g,iron,[x,.75,z],[x,1.68,z],.106,8)
  rod(g,cream,[x,1.68,z],[x,1.77,z],.147,8)
 }
 function rail(x,z,u,v,h,y){
  let n=Math.ceil(Math.hypot(u-x,v-z)/1.55)
  const pt=(i,k)=>[x+(u-x)*i/n,h+(y-h)*i/n+k,z+(v-z)*i/n]
  for(let k of [.18,.9,1.02])rod(g,k===1.02?maroon:white,pt(0,k),pt(n,k),k===1.02?.06:.04)
  for(let j=0;j<=n;j++){
   rod(g,white,pt(j,0),pt(j,1.02),.051)
   if(j<n)for(let k of [0,1])rod(g,white,pt(j+k,.18),pt(j+1-k,.9),.022)
  }
 }
 for(let x of [33.75,42.11]){
  rail(x,243.36,x,259.79,1.51,1.51)
  rail(x,264.21,x,284.62,1.51,1.51)
 }
 for(let z of [243.36,284.62])rail(33.75,z,42.11,z,1.51,1.51)
 for(let z of [259.82,264.18]){
  rail(42.11,z,46.48,z,1.51,2.1)
  rod(g,sea,[42.11,1.39,z],[46.48,1.98,z],.145)
 }
 for(let j=0;j<20;j++)g.use(cream).box(42.2+j*.22,1.461+j*.0295,262,.231,.135,4.43)
 // Faired barrel roof with exposed ribs & crossed wind braces
 let end=(z,j)=>[37.95+3.52*sin(j*pi/16),4.92+.94*cos(j*pi/16),z]
 for(let j=-8;j<8;j++){
  g.use(j%4===0?maroon:cream).quad(end(245,j),end(281,j),end(281,j+1),end(245,j+1))
 }
 for(let j=0;j<=9;j++){
  let z=245+4*j
  g.use(white).tube(Array.from({length:17},(_,i)=>end(z,i-8)),.081,6)
  for(let s of [-1,1]){
   let x=37.95+s*3.06
   rod(g,white,[x,1.51,z],[x,5.32,z],.093)
   rod(g,white,[x,3.98,z],[x-s*1.13,5.47,z],.061)
   if(j<9){
    rod(g,white,[x,4,z],[x,4.82,z+1.28],.051)
    rod(g,white,[x,4.82,z+2.72],[x,4,z+4],.051)
    g.use(warm).box(x,4.83,z+2,.19,.11,3.4)
   }
  }
 }
 for(let s of [-1,1]){
  let x=37.95+s*3.51,z=263+s*18
  g.use(maroon).box(x,4.9,263,.26,.64,36.31)
  g.use(warm).box(x,4.61,263,.31,.059,36.38)
  g.use(maroon).box(37.95,4.99,z,7.02,.96,.3)
  label(g,'大 悲 院 码 头',37.95,4.99,z+s*.17,6.95,.94,s===1?0:pi,'#83281e','#fff3bd')
  label(g,'海 河 游 船     大 悲 院 码 头',x+s*.17,5.3,263,19.5,1.68,s*pi/2,'#83281e','#fff3bd')
  if(s>0)for(let j of [-1,1]){
   let l=262+j*9.43
   g.use(wood).box(38,1.96,l,1.6,.13,11)
   g.use(iron).box(38,1.74,l,1.23,.43,10.3)
   g.use(wood).box(38,2.29,l,.18,.71,11)
  }
 }
 // Small departures board and a glass bus shelter with steel fins
 const stop=put(new Geo(),pose(92.86,2.066,96.8,-pi/2))
 for(let i of [-4,0,4]){
  stop.use(sea).box(i,1.52,-.62,.13,3.04,.13)
  rod(stop,sea,[i,2.12,-.62],[i,2.83,.5],.045)
  stop.use(sea).box(i,2.94,0,.12,.12,2.18)
 }
 for(let i of [-2,2]){
  stop.use(blue).box(i,1.44,-.65,3.83,2.19,.06)
  stop.use(sea).box(i,1.47,-.61,2.65,1.43,.11)
  stop.use(white).box(i,1.47,-.54,2.56,1.36,.05)
  for(let j=-4;j<=4;j++){
   let x=i+j*.269
   stop.use(j%3?maroon:sea).box(x,1.98,-.48,.191,.17,.012)
   for(let k=0;k<8;k++)stop.use(sea).box(x,1.83-k*.118,-.48,.144,.035,.012)
  }
  stop.use(sea).box(i,.28,0,2.74,.56,.36)
  stop.use(wood).box(i,.53,0,3.07,.083,.48)
 }
 stop.use(sea).bevelBox(0,3,0,8.64,.32,2.45,.086)
 stop.use(lamp).box(0,2.83,.8,8.09,.039,.12)
 label(stop,'大 悲 院 码 头',0,2.93,1.26,4.21,.52,0,'#27586a')
}
