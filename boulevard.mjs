import {Geo} from 'toronto/core/geo.ts'
import {mat,glass,iron,wood,stone,rod,label,pose,put,pi,gold,lamp} from './scene.mjs'
import {bankZ} from './banks.mjs'
// Pedestrian furniture beyond the station-side bridgehead, in district metres.
export function boulevard(){
 const g=put(new Geo())
 const ink=mat('20374a',0,.46),steel=mat('616c73',0,.65),trim=mat('ceb88e',3),
   beds=mat('617539',4),tile=mat('908b85',3),leaf=mat('365934',4),carmin=mat('b42f28',0,.03,.043)
 const flowers=new Geo()
 flowers.use(tile).bevelBox(0,.235,0,6.12,.47,1.79,.073)
 flowers.use(trim).box(0,.486,0,6.21,.127,1.85)
 flowers.use(leaf).box(0,.621,0,5.91,.27,1.59)
 for(let j=0;j<14;j++)for(let s of [-1,1]) {
  let x=(j-6.5)*.419,z=.397*s
  flowers.use(beds).ellipsoid([x,.719,z],[.41,.237,.379],6,3)
  flowers.use(j%4===0?trim:carmin).ellipsoid([x,.885,z],[.217,.146,.218],5,3)
 }
 const stand=new Geo()
 for(let k of [-1,1]){
  stand.use(ink).box(1.3*k,1.95,0,.103,3.91,.117)
  stand.use(steel).box(k*1.3,.31,0,.189,.61,.19)
  stand.use(gold).box(k*1.3,3.954,0,.175,.08,.193)
 }
 stand.use(ink).box(0,2.997,0,2.81,1.289,.12)
 stand.use(lamp).box(0,3.69,0,2.9,.039,.203)
 for(let [x,z,yaw,rows] of [
  [-27,-86,-.46,['← 世纪钟','天津站 →','解放桥 ↙']],
  [79,-131,.52,['← 解放桥','天津站 →','← 世纪钟']],
  [122,-146,1.06,['天津站 ↑','世纪钟 ←','解放桥 ←']],
  [59,55,-2.32,['津湾广场 ←','解放桥 ↑','天津站 ↗']],
  [242,-13,3.02,['津湾大剧院 ↑','解放桥 →','津湾广场 ←']],
  [336,-28,2.89,['津湾广场 →','津湾大剧院 →','解放桥 →']]
 ]){
  put(stand,pose(x,2.11,z,yaw))
  const board=put(new Geo(),pose(x,2.11,z,yaw))
  rows.forEach((name,i)=>label(board,name,0,3.42-.413*i,.066,2.41,.371,0,'#143752','#f7f0d7'))
 }
 const shelter=new Geo()
 for(let k of [-1,0,1]){
  let x=k*3.45
  shelter.use(ink).box(x,1.69,0,.135,3.38,.201)
  rod(shelter,steel,[x,2.71,0],[x,3.39,1.48],.071)
  if(k===1)continue
  shelter.use(glass).box(x+1.73,1.63,0,3.33,2.19,.047)
  shelter.use(wood).box(x+1.73,.49,.51,3.03,.118,.45)
  for(let u of [.51,2.95])shelter.use(ink).box(x+u,.223,.508,.112,.491,.295)
 }
 shelter.use(ink).box(0,3.414,.59,7.89,.186,2.54)
 shelter.use(gold).box(0,3.283,1.815,7.86,.093,.096)
 shelter.use(lamp).box(0,3.309,1.12,7.41,.072,.449)
 shelter.use(ink).box(0,2.897,.067,6.98,.702,.216)
 label(shelter,'天 津 站    TIANJIN STATION',0,2.889,.19,6.63,.48,0,'#123046','#ffe9bd')
 for(let x of [11,28,45])put(shelter,pose(x,2.1,-125.72))
 for(let x of [-21,-5,15,35,57,78,96]){
  put(flowers,pose(x,2.105,-108))
  put(flowers,pose(x,2.105,-137.9))
 }
 for(let x=-31;x<110;x+=2.66){
  g.use(steel).cylinder([x,2.12,-107],[x,2.96,-107],.073,.073,7)
  g.use(trim).cylinder([x,2.78,-107],[x,2.91,-107],.079,.079,7)
 }
 for(let j=0;j<5;j++){
  const z=-143.5-j*4.4
  g.use(tile).box(27,2.11,z,154,.035,.205)
 }
 for(let j=0;j<20;j++){
  const x=-46+j*7.8
  g.use(trim).box(x,2.112,-151, .221,.031,28)
 }
 for(let j=0;j<4;j++)for(let k=0;k<6;k++){
  const x=113+81*j+k*7.5
  put(flowers,pose(x,2.135,bankZ(1,x)+23+(j===0?3:0),j===0?.19:.105))
 }
 // Keep a clear central line of sight towards the theatre.
 const plaza=put(new Geo(),pose(266,0,-3.5,.16))
 for(let side of [-1,1])for(let i=0;i<6;i++){
  const x=side*(24+i*4)
  plaza.use(tile).box(x,2.113,0,.17,.025,26)
 }
 for(let k=0;k<4;k++)plaza.use(tile).box(0,2.112,k*6.4-9,88,.029,.14)
 for(let r of [6,8,12])plaza.use(trim).lathe(0,0,[[r,2.133],[r+.21,2.133]],64)
}
