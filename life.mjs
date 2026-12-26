// Local -Z is forward. The renderer uses the three unused affine slots for tint.
import {Geo} from 'toronto/core/geo.ts'
import {defineMaterial} from 'toronto/core/materials.ts'
import {saloon,SEDAN_LOOK} from 'toronto/models/vehicles/sedan.ts'
import {shut} from 'toronto/models/vehicles/kit/body.ts'
import {sign} from 'toronto/models/vehicles/kit/features.ts'
import {VM} from 'toronto/models/vehicles/kit/mats.ts'

const {PI,cos,sin,abs,atan2,max,min}=Math
const rgb=hex=>[0,2,4].map(k=>parseInt(hex.slice(k,k+2),16)/255)
const white=[1,1,1],both=[-1,1]
const loop=(x,n)=>x-n*Math.floor(x/n)
function basis(x,y,z,c,s,k,a=0,col=white){
 const ca=cos(a)*k,sa=sin(a)*k
 return new Float32Array([
  k*c,0,-s*k,col[0], s*sa,ca,c*sa,col[1],s*ca,-sa,c*ca,col[2],x,y,z,1
 ])
}

// Stacked elliptical sections provide a small smooth mesh for each costume.
function cut(g,m,rows,n=8){
 g.use(m)
 const base=g.vertexCount
 for(let i=0;i<rows.length;i++){
  const [y,w,d,z=0]=rows[i],low=rows[max(i-1,0)],high=rows[min(i+1,rows.length-1)]
  for(let j=0;j<n;j++){
   const a=2*PI*j/n,c=cos(a),s=sin(a)
   const ny=(low[1]-high[1])/(high[0]-low[0]),l=1/Math.hypot(c,ny,s*w/d)
   g.v([w*c,y,z+d*s],[l*c,l*ny,l*s*w/d])
   if(i){
    const p=base+(i-1)*n+j,q=base+(i-1)*n+(j+1)%n
    g.tri(p,p+n,q).tri(q,p+n,q+n)
   }
  }
 }
 return g
}

export function populace({put,bank,mat,rod,weather,custom}){
 const cloth=defineMaterial('haihe.textile',{color:white,rough:.81,tint:true})
 const skin=mat('e4ae86'),hair=mat('2c2323'),ink=mat('15212c'),cream=mat('f0e6d7')
 const coats=['d9a74e','bb513c','c1d4df','404c69','cccebb','297a72','efdebf','954155','63839c','2d3948','47765c','efbeb5'].map(rgb)
 const trouser=['252a32','424250','465766','968067','48433c'].map(rgb)
 const torso=cut(new Geo(),cloth,[[.827,.183,.124],[.868,.19,.136],[1.067,.162,.113],[1.30,.202,.145,-.012],[1.368,.19,.116],[1.42,.076,.08]])
 torso.use(skin).cylinder([0,1.38,0],[0,1.51,-.016],.072,.06,7,false)
 torso.use(ink).box(0,.842,0,.289,.052,.22)
 const pack=new Geo().use(ink).bevelBox(0,1.165,.183,.302,.386,.164,.042)
 pack.use(mat('91603e')).box(0,1.101,.275,.246,.14,.035)
 for(const side of both)rod(pack,ink,[side*.123,1.37,-.104],[side*.132,1.054,-.076],.023,5)
 const scarf=new Geo().use(cream).cylinder([0,1.37,0],[0,1.451,0],.141,.135,9)
 scarf.box(.074,1.245,-.14,.077,.335,.038)
 const head=cut(new Geo(),skin,[[1.443,.02,.024,-.067],[1.485,.082,.09,-.045],[1.56,.105,.117,-.032],[1.637,.102,.115,-.024],[1.705,.07,.07]])
 cut(head,hair,[[1.536,.098,.07,.024],[1.637,.119,.144,-.021],[1.703,.108,.128,-.013],[1.746,.052,.064],[1.749,.002,.002]])
 for(const side of both){
  head.use(ink).box(side*.044,1.581,-.131,.024,.013,.014)
  head.use(skin).box(side*.104,1.551,-.018,.023,.048,.036)
 }
 head.use(skin).box(0,1.552,-.149,.021,.032,.021)
 head.use(mat('984e41')).box(0,1.509,-.129,.048,.01,.01)
 const cap=new Geo().use(cloth).cylinder([0,1.64,-.021],[0,1.762,-.021],.132,.093,9)
 cap.box(0,1.652,-.166,.194,.024,.133)
 const pony=new Geo().use(hair).ellipsoid([0,1.544,.117],[.087,.173,.069],6,4)
 const longJacket=cut(new Geo(),cloth,[[.577,.239,.189,.014],[.613,.239,.19,.014],[1.066,.173,.132]])
 const thigh=cut(new Geo(),cloth,[[-.43,.069,.07],[-.25,.083,.09],[0,.093,.101]])
 const calf=cut(new Geo(),cloth,[[-.398,.055,.05],[-.184,.071,.072],[.02,.071,.075]])
 const shoe=new Geo().use(ink).bevelBox(0,-.043,-.04,.119,.108,.23,.027)
 shoe.use(cream).box(0,-.092,-.042,.12,.026,.233)
 const sleeve=cut(new Geo(),cloth,[[-.29,.06,.064],[-.058,.077,.083],[.029,.065,.063],[.066,.008,.01]])
 const cuff=cut(new Geo(),cloth,[[-.26,.044,.047],[-.222,.055,.049],[.027,.061,.064]])
 cuff.use(skin).ellipsoid([0,-.307,0],[.048,.085,.044],5,3)
 const phone=new Geo().use(ink).bevelBox(0,0,0,.206,.114,.021,.008)
 phone.use(mat('79adbc',0,0,.45)).box(0,0,.011,.178,.091,.003)
 phone.use(cream).box(.073,.03,-.012,.028,.028,.007)

 const canopy=new Geo()
 const umbrellaCloth=defineMaterial('haihe.umbrella',{color:white,rough:.61,tint:true})
 const shades=['53475e','2e6681','a1443c','d2b17a','467573','6f7688','cd8243'].map(rgb)
 for(let i=0;i<10;i++){
  const point=(j,r,h)=>[r*cos(j*PI*.2),h,r*sin(j*PI*.2)]
  const tip=[0,.27,0],a=point(i,.385,.18),b=point(i+1,.385,.18)
  const c=point(i,.581,.013),d=point(i+1,.581,.013)
  canopy.use(umbrellaCloth).quad(a,b,d,c)
  canopy.use(umbrellaCloth).quad(tip,point(i+1,.001,.27),b,a)
  rod(canopy,ink,c,a,.005,4);rod(canopy,ink,a,tip,.005,4)
 }
 rod(canopy,ink,[0,-.78,0],[0,.3,0],.009,5)
 let id=0
 function person(route,activity='walk',size){
  const i=id++,moving=activity==='walk',photo=activity==='photo',vendor=activity==='serve'
  const k=size??(.925+.076*cos(4.74*i)),color=coats[(i*7+Math.floor(i/7))%coats.length],pants=trouser[i%5]
  const knees=[{},{}]
  const umbrella=moving&&i%4!==1&&size===undefined
  let last,wx,wy,wz,c,s,cycle,lean,look,raise
  function update(t){
   if(t===last)return
   last=t
   const [x,y,z,a,d]=route(t)
   cycle=moving?d*4.72/k+i:0
   lean=moving?.024*sin(cycle):0
   const swing=moving?0:.092*sin(t*.72+i)
   look=.19*sin(.89*t+i)+swing
   raise=photo?.76+.24*sin(.81*t+i):vendor?.35+.35*cos(1.17*t+i):0
   c=cos(a+swing);s=sin(a+swing)
   wx=x+c*lean*k;wz=z-s*lean*k
   // Plant one sole throughout the stride, with toe-off on the trailing foot.
   let ground=-1
   for(let j=0;j<2;j++){
    const leg=knees[j],side=both[j]
    leg.h=moving?side*.374*cos(cycle)+.08:side*.05
    leg.s=moving?leg.h-.16-.54*max(0,-side*sin(cycle)):leg.h
    leg.p=min(0,leg.s*.37)
    leg.ky=.906-.409*cos(leg.h);leg.kz=-.409*sin(leg.h)
    leg.fy=leg.ky-.391*cos(leg.s);leg.fz=leg.kz-.391*sin(leg.s)
    ground=max(ground,.105*cos(leg.p)-.1585*sin(leg.p)-leg.fy)
   }
   wy=y+k*ground
  }
  function part(g,fn){put(g,t=>{update(t);return fn()})}
  function at(x,y,z,pitch=0,tint=white,yaw=0){
   return basis(wx+k*(x*c+z*s),wy+k*y,wz+k*(z*c-x*s),
    yaw?c*cos(yaw)-s*sin(yaw):c,yaw?s*cos(yaw)+c*sin(yaw):s,k,pitch,tint)
  }
  const coat=()=>at(0,0,0,0,color),face=()=>at(0,0,0,0,white,look)
  if(umbrella)part(canopy,()=>weather.wet>.39?at(.174,1.883,-.143,0,shades[i%7]):basis(0,-25,0,1,0,1))
  part(torso,coat);part(head,face)
  if(i%4===1)part(pony,face)
  if(i%6===0||vendor)part(cap,()=>at(0,0,0,0,color,look))
  if(i%4===0&&!vendor)part(pack,()=>at(0,0,0))
  if(i%6===2)part(scarf,()=>at(0,0,0))
  if(i%5===1&&!vendor)part(longJacket,coat)
  for(const side of both){
   const x=side*.093
   const leg=knees[side===1?1:0]
   // The stall interior is a closed cabinet. Only the top half is in view.
   if(!vendor){
    part(thigh,()=>at(x,.906,0,leg.h,pants))
    part(calf,()=>at(x,leg.ky,leg.kz,leg.s,pants))
    part(shoe,()=>at(x,leg.fy,leg.fz,leg.p))
   }
   const carry=()=>umbrella&&side===1&&weather.wet>.39
   const upper=()=>carry()?.19:moving?-.31*side*cos(cycle)-.103:photo?.52+raise*.61:vendor?.32*raise:-.08
   const lower=()=>carry()?2.79:photo?1.69+raise*1.01:vendor?1+raise:moving?upper()+.29:.19
   const armX=photo?.158:.212
   part(sleeve,()=>at(armX,1.32,0,upper(),color))
   part(cuff,()=>at(armX,1.32-.275*cos(upper()),-.275*sin(upper()),lower(),color))
   if(photo&&side===1)part(phone,()=>at(0,1.32-.275*cos(upper())-.31*cos(lower()),-.275*sin(upper())-.31*sin(lower())))
  }
 }

 if(custom){custom(person);return}
 // People waiting under the portico and on the pier, away from the accessible ramp.
 for(let [x,z,a] of [[3.1,34.94,2.44],[5.8,34.85,-2.67],[-1.92,35.4,-2.61],[-2.4,35.7,1.12],[7.35,37.3,2.66]]){
  const theta=-Math.atan2(31.4,20.2),c=cos(theta),s=sin(theta)
  person(()=>[150.4+x*c+z*s,2.13,287.8-x*s+z*c,a+theta],'rest')
 }
 for(const z of [249,251,270,275])person(()=>[34.32,1.51,z,1.4],z===249?'photo':'rest')
 for(let [side,z,k] of [[1,82,5],[1,88,6],[-1,92,4],[-1,93,4],[1,186,8],[1,184.8,8],[1,219,4],[-1,170,7],[-1,171,6]]){
  const x=bank(side,z)-side*(k-.5)*.62
  person(()=>[x,2.1-k*.18,z,side*1.32],k>5?'photo':'rest')
 }
 // Use a common speed within a lane to maintain spacing around bends.
 for(const s of both){
  const edge=z=>atan2(bank(s,z+2)-bank(s,z-2),4)
  for(const dir of both){
   const speed=dir>0?1.16:1.31
   for(let j=0;j<16;j++){
    const start=(j+.5)*24+sin(5.51*j+s)*6+dir*3
    const path=(t,partner=0)=>{
     const d=t*speed,z=loop(start+dir*d+partner*.31,384)-96
     return [bank(s,z)+s*((dir===1?2.1:3.77)+.21*sin(j*3.6)+dir*partner*.72),2.1,z,edge(z)+(dir>0?PI:0),d]
    }
    person(path)
    if(j%6===3&&dir===1)person(t=>path(t,1),'walk',j===9?.712:.948)
   }
   for(let j=0;j<4;j++)person(t=>{
    const d=t*1.17,z=76+loop(55*j+dir*d+s*5,220)
    return [bank(1,z)+(dir>0?28.63:27.41),2.1,z,edge(z)+(dir>0?PI:0),d]
   })
  }
  for(const z of [-56,61,90,127,146,161,179,207,240,273]){
   const x=bank(s,z)+s*.92
   person(()=>[x,2.1,z,atan2(x,z)*.76+s*.31],z%2?'photo':'rest')
  }
  for(let j=0;j<8;j++)person(t=>{
   const d=t*1.23,x=loop(j*33+s*d+2*sin(j)+12,264)-132
   return [x,9.86,s*(17.73+.21*sin(j)),-s*PI/2,d]
  })
  for(let j=0;j<6;j++)person(t=>{
   const d=t*1.13,u=loop(j*13+s*d,78)-39,v=13+s*2.7+sin(j)
   return [318+.8*u-.6*v,2.1,60+.6*u+.8*v,-.6435-s*PI/2,d]
  })
 }
 for(let j=-4;j<=4;j++){
  const z=165+j*5.6
  person(()=>[-61.39,2.112,z,-PI/2],'serve')
  person(()=>[-59.77,2.112,z+.58*cos(j),PI/2],'rest')
 }
 for(const s of both)for(let j=0;j<5;j++)person(t=>{
  const d=t*(s===1?1.01:1.22)
  return [-54+s*1.81+sin(j),2.112,139+loop(j*10+s*d,52),s>0?PI:0,d]
 })
}

function cityBus({mat,label,rod}){
 const bus=new Geo(),teal=mat('0b897f',0,.23),black=mat('182126'),cream=mat('efeadc'),silver=mat('a0a7a3',0,.48)
 const glass=mat('244459',2,.19,.12,'e4ca88'),head=mat('e5f8ff',0,.1,2.32),tail=mat('c63b25',0,.1,1.5)
 bus.use(teal).bevelBox(0,.837,0,2.396,1.182,9.63,.15)
 bus.use(black).bevelBox(0,2.015,0,2.397,1.77,9.64,.141)
 bus.use(cream).bevelBox(0,2.92,0,2.392,.33,9.61,.118).bevelBox(0,3.163,.49,2.018,.32,4.517,.11)
 bus.use(glass).box(0,1.84,-4.824,2.068,1.352,.036).box(0,2.12,4.82,2.038,1.135,.034)
 bus.use(black).box(0,.619,-4.808,1.323,.42,.084)
 bus.use(mat('a6c442')).box(0,.563,-4.866,.437,.14,.023).box(0,.68,4.826,.437,.14,.023)
 label(bus,'天 津 之 眼',0,2.67,-4.86,1.76,.269,PI,'#141913','#ffb954')
 for(const s of both){
  bus.use(cream).box(1.198*s,1.118,0,.02,.143,9.194)
  bus.use(teal).box(1.197*s,2.869,0,.02,.117,9.185)
  for(let i=0;i<8;i++){
   const z=-3.986+i*1.133
   if(s===1&&(i===0||i===4)){
    bus.use(black).box(1.21,.937,z,.041,1.29,1.14)
    for(const side of both)bus.use(glass).box(1.237,1.555,z+.274*side,.037,2.079,.457)
   }else{
    bus.use(glass).box(s*1.201,1.945,z,.032,1.245,1.053)
    bus.use(black).box(s*1.225,2.284,z,.021,.033,1.054)
   }
  }
  label(bus,'海 河 公 交',s*1.22,.812,1.761,1.46,.306,s*PI/2,'#0b897f','#f3efe0')
  rod(bus,black,[s*.97,2.539,-4.674],[s*1.415,2.422,-4.952],.041)
  bus.use(black).bevelBox(s*1.418,2.241,-4.947,.185,.458,.126,.04)
  for(const z of [-2.784,2.967]){
   bus.use(black).cylinder([s*1.061,.486,z],[s*1.254,.486,z],.483,.483,14)
   bus.use(silver).cylinder([s*1.253,.486,z],[s*1.274,.486,z],.304,.264,12)
   bus.use(black).cylinder([s*1.272,.486,z],[s*1.284,.486,z],.142,.134,9)
  }
  bus.use(head).box(.908*s,.831,-4.823,.343,.086,.038).box(1.046*s,.718,-4.823,.063,.192,.038)
  bus.use(tail).box(1.009*s,.848,4.82,.116,.533,.06)
  for(let j=0;j<6;j++)bus.use(black).box(s*1.207,.518+j*.067,4.094,.02,.029,.868)
 }
 return bus
}
// Based on the teal-and-silver Tianjin fleet. The doors and lettering are
// regions on the shell, not decals floating above a lower-detail body.
export function localCar({mat,label},isCab,lod){
 const jade=mat('047b73',0,.19),silver=mat('c4cbd0',0,.26)
 const look={
  ...SEDAN_LOOK,paint:{body:isCab?jade:VM.paint},
  belt(b,p,side){
   SEDAN_LOOK.belt(b,p,side)
   if(isCab){
    const outline=[...SEDAN_LOOK.doors[0],[.14,.977]]
    p.region({poly:b.side(outline),mat:silver})
    sign(b,p,side,'TAXI',-.334,.645,.146,jade,.17,.94)
    p.region({poly:b.side([[-.81,.33],[.86,.33],[.86,.36],[-.81,.36]]),mat:jade})
   }
   if(lod||isCab)for(let line of SEDAN_LOOK.doors)shut(p,b.side(line),.009)
  }
 }
 const {g,b}=saloon(lod,look)
 // Keep the original swept lamp lenses, curved glass, mirrors, rims and
 // shut-lines. Normalize their emissions to the local renderer's exposure.
 const replacement=new Map([
  [VM.tail,mat('c42623',0,.11,1.46,'ff2919')],[VM.stop,mat('bb2021',0,.16,.61,'ff2f1d')],
  [VM.head,mat('e5f4ff',0,.11,2.84,'fff4df')],[VM.back,mat('dfded3',0,.32)],
  [VM.blinkL,mat('d27a2d',0,.22)],[VM.blinkR,mat('d27a2d',0,.22)],
  [VM.glass,mat('142733',2,.13)],[VM.cabin,mat('162434',2,.1)],[VM.plate,mat('132022')]
 ])
 const plateEnds=[0,0],n=g.vertexCount
 for(let i=0;i<n;i++){
  const old=g.mat[i]
  if(old===VM.plate){
   const z=g.pos[i*3+2],j=z>0?1:0
   plateEnds[j]=max(plateEnds[j],abs(z))
   g.pos[i*3]*=1.49
  }
  if(replacement.has(old))g.mat[i]=replacement.get(old)
 }
 // The two fictitious display registrations are shared by instanced cars.
 for(let side of both){
  const y=side>0?.838:.5,z=side*(plateEnds[side>0?1:0]+.003)
  label(g,isCab?'津E·7Q625':'津A·3M857',0,y,z,.439,.138,side>0?0:PI,'#1140a1','#f3f5ee')
  if(lod)for(let z of [-.06,.92]){
   const y=b.cs.creaseY(z)+.025,hit=b.s.flank(z,y)
   g.use(VM.chrome).box(side*hit.p[0],y,z,.036,.033,.168)
  }
 }
 if(isCab){
  const z=.04,y=b.s.over(0,z).p[1]
  g.use(VM.trim).box(0,y+.018,z,.542,.051,.205)
  g.use(mat('fff7dd',0,.04,.55,'ffe7b2')).bevelBox(0,y+.107,z,.49,.157,.171,.034)
  for(let side of both)label(g,'T A X I',0,y+.11,z+side*.086,.42,.114,side===1?0:PI,'#fff1c7','#056558')
 }
 return g
}
export function traffic(api){
 const {put,pose,bank}=api
 const bus=cityBus(api),car=localCar(api,false,1),cab=localCar(api,true,1),bridgeCab=localCar(api,true,0)
 const paints=['e8e6dc','2e5261','a64031','151d27','87959a','e8edf0','2c373e','e7dfcc','927044'].map(rgb)
 for(const s of both){
  for(let j=0;j<13;j++){
   const model=j%6===3?bridgeCab:car,paint=paints[(4*j+4+s)%paints.length]
   put(model,t=>{
    const x=s*(loop(t*10.51+j*28+5*sin(j),364)-182)
    const ramp=max(0,abs(x)-133.5)
    return basis(x,9.721-.135*ramp,s*13.68,0,-s,1,-s*Math.sign(x)*.134*min(1,ramp*.7),paint)
   })
  }
  for(const lane of [-6,-2,2,6]){
   const dir=-Math.sign(lane)*s,speed=abs(lane)===6?8.6:11.8
   // The central span has concrete piers at 10 m intervals, with a narrower
   // margin for buses. Ease onto the centre of each opening before the bridge.
   function laneX(z){
    const base=bank(s,z)+s*(39+lane)
    const safe=s===1?(lane===-6?78.5:lane===-2?81.7:lane===2?88.4:91.6):
     (lane===-6?-68.5:lane===-2?-71.7:lane===2?-78.4:-81.6)
    const u=max(0,min(1,(abs(z)-21)/42))
    return safe+(base-safe)*u*u*(3-2*u)
   }
   for(let j=0;j<10;j++){
    const isBus=abs(lane)===6&&j===(dir===1?7:3)
    const model=isBus?bus:j%5===2?cab:car
    const paint=paints[(j*5+lane+s+9)%paints.length]
    const start=86*j+6*sin(j*3.4+s)+lane*3+s*5
    put(model,t=>{
     const z=loop(start+dir*t*speed,860)-430
     return pose(laneX(z),2.067,z,(dir>0?PI:0)+atan2(laneX(z+2)-laneX(z-2),4),1,paint)
    })
   }
  }
 }
}
