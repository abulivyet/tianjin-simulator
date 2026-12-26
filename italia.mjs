import {Geo} from 'toronto/core/geo.ts'
import {Face,beam,slab,arch,archivolt,sheet,skirt} from 'toronto/models/landmarks/kit.ts'
import {buildTrees} from 'toronto/models/trees/index.ts'
import {populace} from './life.mjs'
import {weather,mat,pose,put,label,rod} from './scene.mjs'

// Marco Polo Square and the walk to Piazza Dante. Street axes from ref/river.json;
// photos and monument scale from https://rwtj.tjl.tj.cn/vr/index.html
// https://rwtj.tjl.tj.cn/pic/view/type2/79.html
// https://commons.wikimedia.org/wiki/Category:Marco_Polo_Square
// The villas and sculpture are hand-built interpretations, not surveyed meshes.
export function italia(){
 const {PI,cos,sin,atan2,abs,round,hypot}=Math,t=2*PI,C=cos(.295),S=sin(.295),both=[-1,1]
 const point=(x,z)=>[-654+x*C-z*S,-192+x*S+z*C]
 function where(x=0,z=0,a=0,y=0,k=1){
  const [u,v]=point(x,z);return pose(u,y,v,a-.295,k)
 }
 const geo=(x,z,a)=>put(new Geo(),where(x,z,a)),g=geo()
 const stone=mat('c6b9a3',8,.02,.17,'ffc583'),shell=mat('eee1c7',0,.01,.31,'ffce8b')
 const ivory=mat('f7f0dd',0,.05,.47,'ffdfad'),chalk=mat('dcd1bb',0,.01,.23,'ffd294'),sand=mat('b09579',8,.01,.13,'ffbe86')
 const bronze=mat('515549',0,.57,.099,'ffc37b'),patina=mat('467872',0,.38,.14,'84d2a8'),brass=mat('be9551',0,.54,.33,'ffbc5d')
 const coal=mat('293336',0,.59),leather=mat('704032',7),tiles=mat('b24e32',0,.03,.066,'ff622c'),cap=mat('893c28')
 const green=mat('305646',0,.045),carmine=mat('a22826',0,.04,.15,'ff623c'),canvas=mat('fff0d2',0,0,.26,'ffe1aa')
 const ochre=mat('edbd7f',8,.02,.185,'ffad56'),peach=mat('d2946c',8,.01,.169,'ff953b'),honey=mat('f6d499',8,.03,.18,'ffb24c')
 const brick=mat('ae684f',8,.03,.125,'ff843f'),wall=mat('e3cfaa',8,.035,.16,'ffc87b'),moss=mat('5e803d',4)
 const glass=mat('324755',2,.22,.067,'ffb761'),lounge=mat('62483a',2,.15,1.0,'ffc875'),cafe=mat('584737',2,.11,.71,'ffac5b')
 const shade=mat('493a32'),led=mat('ffda8b',0,.09,1.69,'ffaf49'),lit=mat('fff5c8',0,.11,3.4,'ffdb89')
 const pave=mat('baad98',3),dark=mat('80756a',3),walk=mat('c8bfb1',3),rose=mat('a57860',3),pale=mat('ddd1bc',3)
 const quad=(b,m,f,x,y,w,h,d)=>b.use(m).quad(f.p(x-w/2,y,d),f.p(x+w/2,y,d),f.p(x+w/2,y+h,d),f.p(x-w/2,y+h,d))
 const panel=(b,m,f,x,y,w,h,d)=>slab(b.use(m),f,x-w/2,y,x+w/2,y+h,0,d)
 const orb=(b,m,x,y,z,r,h=r,d=r,n=8,l=5)=>b.use(m).ellipsoid([x,y,z],[r,h,d],n,l)
 const cyl=(b,m,x,z,y,h,r,R=r,n=12)=>b.use(m).cylinder([x,y,z],[x,y+h,z],r,R,n)
 const ring=(b,m,x,z,y,r,R,n=64)=>b.use(m).lathe(x,z,[[R,y],[r,y]],n)
 const bar=(b,m,p,q,w,h=w)=>beam(b.use(m),p,q,w,h)
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*t/n,i))
 function pleats(b,m,profile,n=34){
  b.use(m).loft(profile.map(([y,r,d,x=0,z=0,fold=.045,tilt=0])=>seq(n,a=>{
   const k=fold*cos(a*n/3+tilt)
   return [x+(r+k)*cos(a),y,z-(d+k)*sin(a)]
  })),{closed:true})
 }
 // Carved eye sockets and small sculptural details read at close distance.
 function features(b,x,y,z,r,h,m,s){
  for(const e of both){
   orb(b,s,x+e*r*.404,y+h*.089,z+r*.894,r*.235,h*.069,r*.069,6,4)
   orb(b,m,x+e*r*.404,y+h*.186,z+r*.871,r*.274,h*.064,r*.089,6,4)
   orb(b,m,x+e*r*.967,y-h*.05,z,r*.123,h*.165,r*.126,6,4)
  }
  orb(b,s,x,y-h*.323,z+r*.911,r*.233,h*.034,r*.045,6,3)
  orb(b,m,x,y-h*.358,z+r*.896,r*.23,h*.058,r*.064,6,3)
 }
 // A four-sided fountain with a fluted shaft, acanthus capital and Victory.
 function monument(){
  const b=geo(0,0,-.1),splash=mat('619c9d',2,.23,.66,'4acabe')
  for(const [m,y,w,h] of [[dark,2.12,5.96,.095],[stone,2.215,5.81,.14],[chalk,2.355,5.53,.15],[sand,2.505,5.25,.16]])cyl(b,m,0,0,y,h,w,w,12)
  cyl(b,mat('cfb494',0,.04,.58,'ffc36f'),0,0,2.332,.027,5.814,5.814,12)
  for(const [m,y,w,h] of [[chalk,2.665,4.95,.23],[stone,2.895,4.49,.29],[shell,3.185,4.56,.17],[stone,3.355,3.68,1.78],[shell,5.135,3.99,.19],[sand,5.325,3.81,.12],[chalk,5.445,3.26,.28],[shell,5.725,3.48,.16]])b.use(m).bevelBox(0,y+h/2,0,w,h,w,.043)
  const detail=new Geo()
  for(let i=0;i<4;i++)put(detail,where(0,0,i*PI/2-.1))
  // Shallow pools, projecting masks, small spouts, carved aprons.
  detail.use(chalk).lathe(0,3.21,[[1.52,2.66],[1.67,2.76],[1.71,2.98],[1.79,3.01],[1.77,3.11],[1.52,3.11],[1.48,2.84]],22)
  cyl(detail,splash,0,3.21,2.91,.074,1.52,1.52,26)
  detail.use(shell).bevelBox(0,3.87,2.215,1.54,1.39,.91,.1)
  detail.use(sand).bevelBox(0,3.89,2.68,1.12,1.07,.17,.069)
  for(let i=0;i<11;i++)orb(detail,chalk,.352*cos(i*t/11),3.88+.32*sin(i*t/11),2.809,.131,.179,.13,6,4)
  orb(detail,shell,0,3.9,2.844,.31,.334,.246);orb(detail,stone,0,3.79,3.013,.204,.18,.129)
  for(const e of both){
   orb(detail,shade,e*.139,3.954,3.041,.035,.029,.031,6,3)
   orb(detail,shell,e*.121,3.993,3.043,.10,.014,.036,6,3)
   orb(detail,shell,e*.089,3.836,3.074,.101,.08,.081,6,3)
   orb(detail,shell,e*.211,4.102,2.944,.08,.119,.083,6,3)
  }
  orb(detail,shade,0,3.877,3.127,.073,.049,.047,7,3)
  rod(detail,brass,[0,3.727,3.04],[0,3.727,3.202],.072)
  detail.use(splash).tube(Array.from({length:10},(_,i)=>[0,3.728-.0096*i*i,3.19+i*.12]),.025,5)
  for(const e of both)ring(detail,ivory,e*.05,4.15,2.988,.16,.18,16)
  // Sculptural figures projecting at the corners. Each has a different
  // silhouette, including cloak, hands, hair, and a book or staff.
  for(let i=0;i<4;i++){
   const p=geo(0,0,i*PI/2+PI/4-.1),v=i%2?1:-1
   p.use(stone).bevelBox(0,3.192,2.94,1.86,1.04,1.6,.12)
   p.use(shell).bevelBox(0,3.76,2.94,2.03,.19,1.77,.069)
   p.use(sand).box(0,3.196,3.756,1.47,.68,.07)
   p.use(chalk).bevelBox(0,4.133,2.7,1.21,.61,.93,.099)
   pleats(p,shell,[[3.87,.54,.44,.06*v,3.19],[4.17,.418,.30,.109*v,3.28],[4.56,.433,.49,0,3.165],[4.78,.35,.39,0,2.9],[5.03,.323,.25,.07*v,2.734],[5.29,.4,.241,.11*v,2.697],[5.38,.209,.174,.118*v,2.72]],24)
   for(const k of both){
    orb(p,chalk,k*.229+.105*v,3.934,3.586,.134,.083,.237)
    const hand=[k*.29+.03*v,k===v?4.83:5.047,3.205]
    p.use(chalk).tube([[k*.28+.1*v,5.25,2.686],[k*.406+.07*v,5.1,2.774],[k*.431,4.948,2.908],hand],q=>.147-.07*q,8)
    orb(p,ivory,...hand,.094,.118,.081)
   }
   if(v===1)p.use(stone).bevelBox(.03,4.95,3.18,.56,.24,.27,.038)
   else rod(p,stone,[.42,3.854,3.388],[.26,5.525,3.18],.043)
   cyl(p,shell,.111*v,2.72,5.294,.23,.124)
   orb(p,shell,.139*v,5.602,2.744,.203,.25,.207,10,7)
   orb(p,stone,.121*v,5.705,2.68,.232,.212,.233)
   orb(p,chalk,.088*v,5.594,2.933,.044,.06,.047)
   features(p,.139*v,5.602,2.744,.204,.25,shell,sand)
   for(let j=0;j<9;j++)orb(p,stone,.139*v+.181*cos(j*t/9),5.725+.041*sin(j*2.62),2.72+.163*sin(j*t/9),.068,.074,.063,6,3)
   if(i===2)orb(p,stone,.088*v,5.446,2.904,.136,.167,.108)
  }
  b.use(ivory).lathe(0,0,[[1.38,5.88],[1.38,6.04],[1.23,6.1],[1.14,6.241],[1.17,6.3],[.864,6.41],[.82,6.54],[.703,11.342],[.728,11.42],[.854,11.51],[.821,11.62],[1.018,12.04],[1.116,12.141],[1.094,12.26],[.01,12.26]],36)
  for(const [y,r] of [[6.166,1.206],[6.546,.845],[11.382,.785],[12.19,1.12]])cyl(b,led,0,0,y,.032,r,r,32)
  for(let i=0;i<24;i++){
   const a=i*t/24,p=(r,y)=>[sin(a)*r,y,cos(a)*r]
   b.use(shell).cylinder(p(.832,6.55),p(.704,11.351),.06,.052,7,false)
   b.use(chalk).tube([p(.812,11.518),p(.877,11.753),p(1.068,11.932),p(1.13,11.849)],k=>.104-.044*k,6)
   if(i%3===0)orb(b,ivory,...p(1.11,12.015),.178,.175,.178)
  }
  b.use(chalk).bevelBox(0,12.314,0,2.245,.20,2.245,.032)
  b.use(shell).lathe(0,0,[[1.02,12.404],[.968,12.53],[.659,12.76],[.654,12.879],[.01,12.882]],24)
  orb(b,stone,0,13.002,0,.492,.449,.492,18,10)
  const a=geo(0,0,-.27)
  pleats(a,ivory,[[13.229,.52,.506,-.061,-.17,.073,.57],[13.47,.479,.399,-.074,-.12,.062,.9],[13.93,.298,.242,-.068,.016,.059,.61],[14.24,.312,.245,.028,.054,.058,.22],[14.51,.226,.16,.092,.068,.022,.39],[14.832,.346,.225,.04,.048,.024,.83],[14.94,.274,.141,.014,.062,.023,1.42],[15.02,.128,.125,.018,.074,.013]],45)
  cyl(a,ivory,.017,.085,14.953,.206,.109)
  orb(a,ivory,-.009,15.246,.124,.165,.23,.176,12,8)
  orb(a,shell,-.009,15.338,.096,.199,.171,.185)
  orb(a,chalk,-.021,15.272,-.099,.128,.122,.107)
  features(a,-.009,15.246,.124,.172,.23,ivory,sand)
  orb(a,ivory,-.009,15.24,.283,.029,.055,.048)
  for(let i=0;i<14;i++){
   const q=i*t/14
   orb(a,chalk,-.01+.172*cos(q),15.327+.074*sin(q),.119+.168*sin(q),.047,.073,.055,6,4)
  }
  a.use(shell).tube([[-.237,14.98,.113],[-.022,14.817,.245],[.311,14.667,.173],[.306,14.447,.015]],.043,7)
  for(const k of both){
   const h=k<0?[-.94,15.501,.256]:[1.009,14.431,.15]
   a.use(ivory).tube([[k*.232,14.81,.023],[k*.443,14.799,.066],[k*.674,k<0?15.027:14.491,.12],h],q=>.129-.076*q,8)
   orb(a,ivory,...h,.082,.104,.063)
   // Overlapping pinions separated at the tips, constrained to a swept wing.
   a.use(chalk).tube([[k*.16,14.713,-.086],[k*.462,15.009,-.222],[k*.788,15.328,-.343],[k*1.396,15.59,-.475]],q=>.223-.19*q,9)
   for(let j=0;j<15;j++){
    const q=j/14,r=.39+.52*q,y=14.46+.86*q,e=1.007+.783*q
    a.use(j%3?ivory:shell).tube([[k*r,y,-.175-.23*q],[k*(r+.308),y-.054,-.243-.21*q],[k*(e-.152),y+.18*q,-.433-.182*q],[k*e,y+.381*q,-.48-.184*q]],f=>.104-.098*f,7)
   }
   for(let j=0;j<8;j++)orb(a,shell,k*(.298+.067*j),14.696+.089*j,-.20-.012*j,.131,.162,.108)
  }
  rod(a,brass,[-.933,15.394,.239],[-1.239,15.749,.274],.021)
  for(let i=0;i<6;i++)orb(a,brass,-1.003-.04*i+(i%2?.044:-.044),15.533+.039*i,.265,.064,.037,.022)
 }
 monument()
 function dante(){
  const d=geo(162.7,-1.36,-.86)
  for(const [y,size,h,m] of [[2.15,4.31,.141,stone],[2.291,3.87,.18,chalk],[2.471,3.48,.159,stone],[2.63,2.55,.251,sand],[2.881,2.153,.177,chalk],[3.058,1.857,1.48,stone],[4.538,2.077,.214,chalk],[4.752,1.61,.161,bronze]])d.use(m).bevelBox(0,y+h/2,0,size,h,size,.041)
  d.use(bronze).box(0,3.82,.933,1.145,.707,.084)
  label(d,'DANTE',0,3.823,.981,.97,.26,0,'#454539','#e9d19e')
  pleats(d,bronze,[[4.91,.68,.45,0,-.069],[5.46,.554,.377,-.043,-.06],[6.034,.492,.352,-.103,0],[6.519,.414,.296,-.108,0],[6.91,.53,.349,-.071,0],[7.122,.29,.263,-.046,-.021]],33)
  pleats(d,patina,[[5.55,.187,.317,.36,.105],[6.186,.231,.326,.397,.03],[6.78,.177,.287,.347,0],[7.014,.247,.192,.195,0]],21)
  orb(d,bronze,-.054,7.293,.089,.259,.371,.283,12,9);orb(d,bronze,-.053,7.493,.015,.29,.227,.31)
  features(d,-.054,7.293,.089,.28,.371,bronze,coal)
  orb(d,bronze,-.055,7.292,.364,.061,.104,.074)
  d.use(patina).tube(Array.from({length:19},(_,i)=>[.296*cos(i*t/18)-.054,7.496+.06*sin(i*t/18),.041+.322*sin(i*t/18)]),.04,6)
  for(let i=0;i<16;i++)orb(d,patina,.331*cos(i*t/16)-.054,7.55+.064*sin(i*t/16),.041+.345*sin(i*t/16),.062,.099,.059)
  d.use(bronze).tube([[-.43,6.9,0],[-.61,6.419,.14],[-.089,6.231,.42]],.154,8).tube([[.41,6.9,0],[.532,6.388,.105],[.326,6.436,.476]],.133,8)
  d.use(patina).bevelBox(.128,6.482,.469,.512,.715,.167,.033)
  for(let k of both)orb(d,bronze,.097+k*.256,6.361+k*.06,.531,.125,.191,.118)
 }
 dante()
 const roof=(b,x,z,w,d,y,h,m=tiles)=>{
  const layer=(W,D)=>[x-W,z+D,x+W,z+D,x+W,z-D,x-W,z-D],a=w/2+.47,r=d/2+.47,A=Math.max(.08,a-r+.75),R=.32
  skirt(b.use(m),layer(a,r),y,layer(A,R),y+h)
  b.use(cap).box(x,y+h,z,A*2+.203,.214,R*2+.18)
  for(const i of both)for(const j of both)bar(b,cap,[x+i*a,y,z+j*r],[x+i*A,y+h,z+j*R],.161)
 }
 function belfry(b,x,z,base,w,clock){
  const W=w/2,H=base+(clock?9:5.35)
  b.use(wall).box(x,(base+H)/2,z,w,H-base,w)
  for(const [Y,d,h,m] of [[base,.2,.32,shell],[base+.22,.19,.045,led],[H-.57,.19,.16,sand],[H-.29,.429,.31,shell],[H-.083,.447,.062,led]])b.use(m).box(x,Y,z,w+d*2,h,w+d*2)
  for(const f of Face.ring([x-W,z+W,x+W,z+W,x+W,z-W,x-W,z-W])){
   for(let k of both)panel(b,shell,f,W+k*(W-.27),base+.21,.461,H-base-.7,.163)
   if(clock){
    const cy=H-3.4
    for(const [r,m,D] of [[2.31,sand,.17],[2.197,shell,.234],[2.011,bronze,.261],[1.891,canvas,.283]]){
     b.use(m).cylinder(f.p(W,cy,0),f.p(W,cy,D),r,r,32)
    }
    for(let j=0;j<12;j++){
     const a=j*PI/6,p=r=>f.p(W+r*sin(a),cy+r*cos(a),.317)
     bar(b,coal,p(1.46),p(1.782),.103)
    }
    for(const [a,r] of [[1.056,1.396],[-1.085,.987]])bar(b,coal,f.p(W,cy,.329),f.p(W+r*sin(a),cy+r*cos(a),.329),.119)
    for(const k of both)bar(b,shell,f.p(W+k*(W+.27),H-.67,.193),f.p(W,H+.729,.193),.336)
    for(let i=0;i<4;i++)quad(b,sand,f,W,base+.531+i*.413,w,.037,.063)
   }else{
    for(let i=-1;i<=1;i++){
     let u=W+i*(w-1.36)/3,R=(w-1.36)/6-.151
     sheet(b.use(i?cafe:glass),f,arch(u-R,base+.8,u+R,H-2,R),[],.041)
     archivolt(b.use(shell),f,u,H-2,R,.166,.141,8,base+.81,true)
    }
    panel(b,shell,f,W,base+.684,w,.192,.259)
   }
  }
  if(clock){
   b.use(patina).lathe(x,z,[[W,H-.199],[W,H+.211],[W-.133,H+.409],[W-.292,H+1.257],[W-.979,H+2.266],[.407,H+2.843],[.285,H+2.921],[.033,H+4.413]],24)
   for(let j=0;j<12;j++){
    const a=j*t/12,p=(r,h)=>[x+r*cos(a),H+h,z+r*sin(a)]
    b.use(brass).tube([p(W,.221),p(W-.265,1.257),p(W-.949,2.266),p(.398,2.883)],.057,5)
   }
   orb(b,led,x,H+3.65,z,.189)
  }else{roof(b,x,z,w,w,H-.14,3.3,cap);cyl(b,brass,x,z,H+3.28,1.84,.079,.019,6)}
 }
 // The façades nearest the squares have full cornices and deep loggias.
 // Upper side elevations use lightweight quads to retain a fine window grid.
 function villa(b,w,d,floors,id,detail=false,tower=false){
  const W=w/2,H=7.03+4.02*(floors-1),base=[ochre,wall,brick,honey,peach][id%5],accent=[green,carmine,green,shade,carmine][id%5]
  b.use(base).box(0,(H+2.063)/2,-d/2,w,H-2.063,d)
  for(const [Y,h,D,m] of [[2.418,.66,.15,sand],[6.92,.317,.216,shell],[7.12,.066,.228,led],[H-.638,.18,.2,shell],[H-.28,.398,.434,shell],[H-.11,.069,.457,led]])b.use(m).box(0,Y,-d/2,w+D*2,h,d+D*2)
  roof(b,0,-d/2,w,d,H-.046,3+id%3*.44)
  if(tower)belfry(b,id%2?W-4.3:-W+4.3,-3.634,H-.41,6.84,false)
  for(const k of both){
   let x=k*(W-3.912)
   b.use(brick).box(x,H+1.612,-d*.62,.971,4.121,1.28)
   b.use(chalk).box(x,H+3.697,-d*.62,1.31,.309,1.609)
   for(let i=0;i<2;i++)cyl(b,tiles,x,-d*.62+.34*(i-.5),H+3.87,.643,.137,.182,7)
  }
  for(const [face,f] of Face.ring([-W,0,W,0,W,-d,-W,-d]).entries()){
   const front=!face,num=round(f.len/3.86),pitch=(f.len-1.2)/num
   for(const k of both)panel(b,shell,f,f.len/2+k*(f.len/2-.364),2.52,.539,H-3.36,.184)
   for(let level=0;level<floors;level++)for(let j=0;j<num;j++){
    const x=.6+(j+.5)*pitch,y=level?7.628+(level-1)*4.02:2.221,h=level?2.568:3.797
    const color=[glass,glass,cafe,lounge,cafe,glass,glass][(j+face*7+level*11+id)%7]
    const arched=front&&(!level||detail&&level===1&&id%3!==1)
    if(arched){
     const R=Math.min(pitch*.377,level?1.06:1.389),Y=y+h-R
     sheet(b.use(level?color:(j%3===2?lounge:cafe)),f,arch(x-R,y,x+R,Y,R,10),[],.034)
     archivolt(b.use(shell),f,x,Y,R,.185,.21,10,y,detail)
     panel(b,shell,f,x,y+h-.067,.299,.321,.326)
     quad(b,shade,f,x,Y-.066,R*2,.118,.086)
     for(const k of [-1,0,1]){
      const a=k*.733
      bar(b,shade,f.p(x,Y,.092),f.p(x+R*sin(a),Y+R*cos(a),.092),.057)
      quad(b,shade,f,x+k*R*.608,y,.058,Y-y,.089)
     }
     for(const k of both)quad(b,shade,f,x,y+.48*(Y-y)+k*.236*(Y-y),R*2,.061,.093)
     if(!level&&detail){
      const u=x-.5*pitch
      if(j>0){
       b.use(chalk).lathe(u,.312,[[.306,y],[.306,y+.36],[.215,y+.437],[.189,Y-.271],[.29,Y-.157],[.337,Y+.022]],9)
       b.use(shell).box(u,Y+.044,.28,.743,.211,.735)
      }
      for(const k of both)rod(b,brass,f.p(x+k*.097,y+.861,.122),f.p(x+k*.097,y+1.303,.122),.027,5)
     }
    }else{
     const X=level?1.456:1.837
     quad(b,shell,f,x,y-.117,X+.307,h+.314,.023)
     quad(b,shade,f,x,y-.053,X+.129,h+.133,.046)
     quad(b,color,f,x,y,X,h,.074)
     quad(b,front?chalk:shade,f,x,y,.083,h,.094)
     quad(b,front?chalk:shade,f,x,y+h*.69,X,.076,.099)
     if(front||detail&&face!==2){
      panel(b,shell,f,x,y-.178,X+.56,.184,.266)
      if(front&&id%2===0){
       for(let e of both){
        const p=x+e*(X/2+.427)
        panel(b,green,f,p,y-.03,.473,h+.095,.133)
        for(let i=0;i<9;i++)quad(b,coal,f,p,y+.096+i*.262,.393,.055,.148)
       }
      }else if(front&&detail){
       for(const k of both)bar(b,shell,f.p(x+k*1.044,y+h+.118,.136),f.p(x,y+h+.444,.136),.18)
      }
     }
    }
   }
   if(!front)continue
   if(detail){
    for(let i=0;i<w/.62;i++)b.use(chalk).box(-W+.36+i*.62,H-.544,.284,.214,.367,.39)
    const l=w*.311
    b.use(shell).box(0,7.069,.683,l*2,.321,1.49)
    b.use(coal).box(0,8.166,1.319,l*2,.099,.087).box(0,7.441,1.319,l*2,.069,.074)
    for(const e of both)b.use(coal).box(e*l,8.165,.618,.091,.1,1.462)
    for(let i=0;i<=round(l*7);i++)b.use(coal).box(-l+i*2*l/round(l*7),7.689,1.316,.046,.968,.041)
    for(let i=-2;i<=2;i++)b.use(chalk).box(l*i*.477,7.676,1.31,.179,1.027,.181)
   }
   const name=['CAFFÈ','GELATO','PIZZA','OSTERIA','RISTORANTE'][id%5],L=4.92
   b.use(brass).box(0,6.262,.291,L+.169,.836,.233)
   label(b,name,0,6.262,.412,L,.713,0,id%2?'#662927':'#203f36','#ffeace')
   for(let j=0;j<num;j++){
    if(j===Math.floor(num/2)&&id%2)continue
    const x=.6+(j+.5)*pitch-W,l=pitch*.443
    for(let i=0;i<9;i++){
     const x0=x-l+2*l*i/9,x1=x0+2*l/9
     b.use(i%2?canvas:accent).quad([x0,4.851,1.856],[x1,4.851,1.856],[x1,5.704,.132],[x0,5.704,.132])
       .quad([x0,4.667,1.856],[x1,4.667,1.856],[x1,4.851,1.856],[x0,4.851,1.856])
    }
    for(const k of both)rod(b,coal,[x+k*l,4.193,.102],[x+k*l,4.796,1.827],.031,5)
    b.use(led).box(x,4.798,1.745,l*2,.044,.05)
   }
  }
 }
 const designs=new Map()
 function house(x,z,a,w,d,n,id,high=false,top=false){
  const key=[id,n,w,d,high,top].join()
  if(!designs.has(key)){
   const b=new Geo();villa(b,w,d,n,id,high,top);designs.set(key,b)
  }
  put(designs.get(key),where(x,z,a))
 }
 let k=0
 for(const i of both)for(const j of both){
  const id=[3,0,2,4][k++]
  house(22.4*i,22.4*j,atan2(-i,-j),25.6,15.1,id===2||id===0?3:2,id,true,id===2||id===3)
 }
 for(const e of both){
  house(162.7,16*e-1.36,e>0?PI:0,25.6,15.1,e>0?2:3,e>0?0:1,true,e<0)
  for(let i=0;i<3;i++)house(63+30*i,1+e*13.2,e>0?PI:0,26,15,i%2?3:2,(i+(e>0?1:3))%5)
  for(let i=0;i<4;i++){
   const x=-64-30*i
   house(x,1+.10*(x+28)+e*13.9,(e>0?PI:0)-.1,26,15,i%2?3:2,(i+(e>0?3:1))%5)
  }
  for(let i=0;i<3;i++)house(2.3+e*14,-64-30*i,e>0?-PI/2:PI/2,26,15,i%2?3:2,(i+(e>0?1:3))%5)
  house(3+e*14,65,e>0?-PI/2:PI/2,26,15,2,e>0?3:1)
 }
 const clock=geo(-205,14,.74)
 clock.use(ochre).box(0,9.757,0,7.48,15.35,7.48)
 for(const f of Face.ring([-3.74,3.74,3.74,3.74,3.74,-3.74,-3.74,-3.74])){
  for(const e of both)panel(clock,shell,f,3.74+e*3.349,2.29,.67,14.96,.198)
  for(let i=0;i<3;i++){
   const y=2.23+i*4.793
   sheet(clock.use(i===1?glass:cafe),f,arch(2.456,y,5.024,y+2.34,1.284),[],.063)
   archivolt(clock.use(shell),f,3.74,y+2.34,1.284,.27,.213,12,y,true)
   panel(clock,shell,f,3.74,y+4.264,7.58,.223,.34)
   panel(clock,led,f,3.74,y+4.507,7.62,.068,.341)
  }
 }
 belfry(clock,0,0,17.33,7.45,true)
 // Inlaid stone paving. Avoid stacking overlapping planes, notably where the
 // curving western part of Ziyou Road meets the radial fan of paving slabs.
 function strip(x,z,X,Z,w,y,m){
  const a=atan2(Z-z,X-x),u=sin(a)*w/2,v=cos(a)*w/2
  g.use(m).quad([x-u,y,z+v],[X-u,y,Z+v],[X+u,y,Z-v],[x+u,y,z-v])
 }
 for(const [x,z,X,Z,w,y] of [[-219,-18,-12,1,29,2.107],[11,1,204,1,28,2.108],[0,-200,0,-16,27.99,2.109],[3,11,3,139,26,2.11]]){
  const a=atan2(Z-z,X-x)
  strip(x,z,X,Z,w,y,walk);strip(x,z,X,Z,10.1,y+.006,pave)
  for(const e of both)for(const [d,width,m] of [[5.14,.163,dark],[5.49,.42,pale],[6.011,.54,rose],[6.34,.13,dark]]){
   const u=sin(a)*e*d,v=cos(a)*e*d;strip(x-u,z+v,X-u,Z+v,width,y+.009,m)
  }
 }
 for(const [x,z,k] of [[0,0,1],[162.7,-1.36,.566]]){
  cyl(g,walk,x,z,2.052,.079,28*k,28*k,80)
  for(const [r,R,m] of [[5.98,6.73,pale],[6.73,7.29,dark],[7.29,8.02,rose],[8.02,8.35,pale],[8.35,12.49,pave],[12.49,12.73,dark],[12.73,13.62,pale],[13.62,14.32,rose],[14.32,14.67,dark],[14.67,20.32,pave],[20.32,21.41,pale],[21.41,21.69,dark],[21.69,22.13,rose],[22.13,22.28,dark]])ring(g,m,x,z,2.14,r*k,R*k,80)
  for(let j=0;j<40;j++){
   const a=j*t/40,p=(r,o=0)=>[x+sin(a+o)*r*k,2.151,z+cos(a+o)*r*k]
   for(const [u,v] of [[8.35,12.49],[14.67,20.32]])g.use(pale).quad(p(u,-.008),p(v,-.006),p(v,.006),p(u,.008))
   g.use(pale).quad(p(13.94,-.034),p(14.29),p(13.94,.034),p(13.66))
   if(j%2===0)g.use(led).quad(p(20.92,-.011),p(20.92,.011),p(20.79,.011),p(20.79,-.011))
  }
 }
 const streetLamp=new Geo()
 streetLamp.use(coal).lathe(0,0,[[.273,2.112],[.264,2.396],[.179,2.51],[.111,3.23],[.093,3.32],[.068,5.724],[.16,5.849],[.121,6.081]],7)
 for(const y of [2.44,3.32,5.7])rod(streetLamp,brass,[0,y,0],[0,y+.069,0],y<3?.232:.118,6)
 for(const i of [-1,0,1]){
  const x=i*.646,y=6.061-abs(i)*.437
  if(i)streetLamp.use(coal).tube([[0,5.092,0],[x*.564,5.212,0],[x,5.452,0],[x,y,0]],.042,5,false)
  streetLamp.use(coal).cylinder([x,y,0],[x,y+.121,0],.072,.189,5,false)
  streetLamp.use(lit).cylinder([x,y+.12,0],[x,y+.53,0],.151,.241,5,false)
  streetLamp.use(coal).cylinder([x,y+.53,0],[x,y+.683,0],.294,.038,5,false)
  for(const e of both)rod(streetLamp,coal,[x+e*.145,y+.11,0],[x+e*.243,y+.53,0],.018,4)
 }
 const trees=buildTrees()
 function tree(x,z,h=8,l=2){
  const v=trees[x>0?5:2],m=where(x,z,sin(x*.4-z)*3,2.12,h/v.height)
  if(l===2){
   // Pruned roadside crowns keep shop windows clear and the shade above walkers.
   for(const k of [0,2,8,10])m[k]*=.717
   m[13]+=.876
   rod(g,leather,[x,2.09,z],[x,3.144,z],.083,6)
  }
  put(v.wood[l],m);put(v.leaves[l],m)
  if(l===1){
   cyl(g,stone,x,z,2.118,.436,1.303,1.417,10)
   cyl(g,moss,x,z,2.541,.087,1.232,1.26,10)
   ring(g,chalk,x,z,2.556,1.27,1.413,10)
   for(let i=0;i<11;i++)orb(g,i%3?moss:carmine,x+1.01*sin(i*t/11),2.694,z+1.01*cos(i*t/11),.236,.161,.226,5,3)
  }
 }
 const table=accent=>{
  const b=new Geo()
  cyl(b,coal,0,0,2.099,.091,.314,.248)
  cyl(b,leather,0,0,2.149,2.91,.049,.043,7)
  cyl(b,leather,0,0,2.863,.067,.581,.581,12)
  for(let j=0;j<12;j++){
   const p=(i,r,y)=>[r*cos(i*t/12),y,r*sin(i*t/12)]
   const m=j%2?canvas:accent,A=p(j,1.72,4.502),B=p(j+1,1.72,4.502),T=[0,5.06,0]
   b.use(m).face3(T,B,A).face3(T,A,B).quad(A,B,p(j+1,1.72,4.348),p(j,1.72,4.348))
   if(j%2===0)rod(b,brass,T,p(j,1.702,4.48),.02,4)
  }
  for(let k of both){
   b.use(leather).box(k*.76,2.589,0,.418,.051,.436).box(k*.96,2.921,0,.037,.179,.44)
   for(const j of both)for(const i of both)rod(b,coal,[k*(.76+.203*i),2.119,j*.175],[k*(.76+.186*i),i>0?2.934:2.61,j*.175],.021,4)
   cyl(b,canvas,k*.345,.106,2.931,.127,.05,.067,7)
  }
  return b
 }
 const tables=[table(carmine),table(green)]
 for(const i of both)for(const j of both){
  const a=atan2(i,j)
  for(const k of [-2,-1,0,1,2]){
   const u=k*4.132
   put(tables[i>0?1:0],where(i*18.107+u*cos(a),j*18.107-u*sin(a),a))
  }
  for(const e of both){
   put(streetLamp,where(21.4*sin(a+.31*e),21.4*cos(a+.31*e),a))
   tree(23.537*sin(a+e*.506),23.537*cos(a+e*.506),8+e,1)
  }
 }
 for(const e of both){
  for(let x of [-172,-154,-136,-118,-100,-82,-64,-46,46,64,82,100,118,136]){
   const z=1+.1*Math.min(0,x+28)
   put(streetLamp,where(x,z+e*6.86,0))
   tree(x+5,z+e*7.16,6.1+sin(x+e))
   if(abs(x)===64||x===100||x===118)put(tables[e>0?0:1],where(x-2.83,z+e*8.96,0))
  }
  for(const v of [-148,-119,-91,-63,-43,46,66,86,106,126]){
   const x=v>0?3:0
   put(streetLamp,where(x+e*7.42,v,PI/2));tree(x+e*8.16,v-7,7.19+sin(v))
  }
  for(let j of both){
   put(streetLamp,where(162.7+9.65*j,-1.36+8.46*e,.641))
   tree(162.7+13.26*j,-1.36+7.84*e,7.4,1)
  }
 }
 // Strings of festoon bulbs hung well above head height across the east walk.
 for(let j=0;j<6;j++){
  const x=54+j*13,p=q=>[x+q*2,8.083+2.4*q*q,1+q*13.32]
  g.use(coal).tube(Array.from({length:19},(_,i)=>p(i/9-1)),.026,4)
  for(let i=-11;i<=11;i++){
   const [u,y,v]=p(i/12)
   orb(g,lit,u,y-.087,v,.081,.119,.081,5,3)
  }
 }
 // Low-rise masonry perimeter. Deliberate gaps north and south keep the
 // through streets open. No roof can cross into the riverside high-rise lot.
 const remote=['ba8e70','d0ac7e','bd8666','dfc89d','ad795e','d6b38f'].map(c=>mat(c,5))
 const out=geo()
 for(let i=-8;i<=10;i++)for(let j=-9;j<6;j++){
  const x=i*30+.6,z=j*29+2,idx=abs(i*71+j*31)%6,w=19+idx,d=15+idx,H=11+3*(idx%3)
  if(!i||!j||abs(i)<=1&&abs(j)<=1||i<0&&abs(j)===1||abs(i)===1&&j>=-5&&j<=3||i===5&&j<=0||i===-7&&j===1||i===6&&j===1)continue
  if(abs(j)===1&&i>0&&i<7)continue
  if(both.some(e=>both.some(k=>{
   const [X,Z]=point(x+e*(w/2+1),z+k*(d/2+1));return X<-867||X>-345||Z< -436||Z> -58||hypot(X+750,Z+15)<49
  })))continue
  // Narrow lanes and tree belts follow the rear plot boundaries of the villas.
  if(abs(j)>1||i<=-7||i>=7){
   strip(x-14.95,z+14.5,x+15,z+14.5,5.48,2.131,dark)
   strip(x+15,z-14.5,x+15,z+14.5,4.15,2.132,walk)
   out.use(moss).box(x,2.213,z+10.47,w-1,.233,2.33)
   for(let j of both){
    tree(x+j*6.8,z+10.98,6.6+1.74*sin(x*z+j))
    if(idx%3===1&&j===1)put(streetLamp,where(x+11.6,z+11.05,0))
   }
  }
  out.use(remote[idx]).box(x,(H+2.1)/2,z,w,H-2.1,d)
  out.use(shell).box(x,H-.142,z,w+.686,.361,d+.686)
  roof(out,x,z,w,d,H,2.97+.36*idx,idx%2?tiles:cap)
  if(idx!==4)out.use(idx===5?bronze:brick).box(x+w*.29,H+1.14,z-2.16,1.65,5,1.88)
  if(idx%2)out.use(shell).box(x+w*.29,H+3.62,z-2.16,1.92,.35,2.11)
 }
 function crowds(person){
  function path(u,v,a,d=0){
   const [x,z]=point(u,v);return [x,2.143,z,a-.295,d]
  }
  for(let j=0;j<10;j++){
   const e=j%2?1:-1,r=e<0?11.14:15.986,a=2.448*j
   person(time=>{const d=time*(e<0?1.08:1.2),b=a+e*d/r;return path(r*sin(b),r*cos(b),b-e*PI/2,d)})
  }
  for(let [u,v,a] of [[-7,3,-1.2],[-7.666,2.47,-1.3],[4.43,-7.29,2.62],[5.39,-7.12,2.4],[15.2,9.5,1.046],[-13.092,-13.01,-2.39],[-13.94,-12.9,-2.41],[156,-3.401,-1.953],[167,4.15,.459],[168,3.504,.831]])person(()=>path(u,v,a),'photo')
  // Two continuous loops with round turns at the ends of each street.
  // Every turn stays outside the radial walking tracks and the table bays.
  function stroll(start,end,n,west){
   const L=end-start,r=2.39,arc=PI*r,period=2*(L+arc)
   for(let i=0;i<n;i++)person(time=>{
    const d=time*1.164+i*period/n+5.132*sin(i*2.939),f=(period+d%period)%period
    const e=f<L+arc?1:-1,q=e>0?f:f-L-arc,b=Math.max(0,q-L)/r
    const u=(e>0?start:end)+e*(Math.min(q,L)+r*sin(b))
    const v=1+e*(r+.19*sin(i*4.49))*cos(b)+(west?.10*(u+28):0)
    return path(u,v,(e>0?-PI/2:PI/2)+b-(west?.1:0),d)
   })
  }
  stroll(22,149,12,false)
  stroll(-165,-24,6,true)
 }
 populace({put,mat,rod,weather,custom:crowds})
}
