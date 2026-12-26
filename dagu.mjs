import {Geo} from 'toronto/core/geo.ts'
import {beam} from 'toronto/models/landmarks/kit.ts'
import {mat,put,pose,rod} from './scene.mjs'

// Sun & Moon arches. See the designer's diagrams and lighting notes in §14
// https://www.engineering.org.cn/engi/EN/1159836308224926569
// https://tjtong.enorth.com.cn/system/2009/06/25/004104112.shtml
// x is in the deck frame, u = x + 6 centres the 106 m span between
// the bank edges (x ≈ -54 and 42). z < 0 faces east, towards Jiefang.
const {max,abs,cos,sin,tan,hypot,PI}=Math
export function daguHeight(x){
 return 6.6-4.5*max(0,abs(x+6)-63)/42
}
export function daguWalk(x,s){
 const a=max(0,1-((x+6)/53)**2),inner=12.8+5.5*a
 return [inner,inner+3+(s<0?8.5:5.5)*a]
}
export function dagu(){
 const g=put(new Geo(),pose(-308,0,191,-1.15)),both=[-1,1]
 const steel=mat('abbcc6',0,.33,.23,'90acfc'),shade=mat('455361',0,.38,.16,'3e60eb'),
  white=mat('edefeb',0,.27,.58,'cfdfff'),blue=mat('588ad6',0,.32,1.78,'265eff'),
  metal=mat('858e91',0,.41,.21,'aabdee'),cable=mat('d0d6d7',0,.31,.71,'ebeeff'),
  concrete=mat('acada7',8,.08,.07,'657afe'),road=mat('42464b',4),yellow=mat('dfb348'),
  lamp=mat('fffae4',0,.16,2.24,'ffca76'),spot=mat('e2fbff',0,.18,2.81,'8dcdff'),
  paver=mat('ae9380',8,.04,.09,'ffaa62'),joint=mat('6d615d'),rim=mat('d7cbb7',8,.1,.18,'ffac68'),
  dark=mat('253548',0,.33,.09,'5690ef'),guard=mat('d7d6cd',0,.21,.24,'fbe5c5')
 const box=(m,u,y,z,w,h,d)=>g.use(m).box(u-6,y,z,w,h,d)
 const bar=(m,a,b,w,h=w)=>beam(g.use(m),a,b,w,h,[0,1,0],false)
 const Y=u=>daguHeight(u-6),p=(u,z,h=0)=>[u-6,Y(u)+h,z]
 const path=(u,s)=>daguWalk(u-6,s)
 // Two equal ramps, the steel box roadway and the cross beams visible
 // through the open slots either side. All under-deck members clear 5 m.
 for(let [a,b] of [[-105,-63],[-63,63],[63,105]]){
  const run=(m,z,y,w,h)=>bar(m,p(a,z,y),p(b,z,y),w,h)
  run(steel,0,-.76,24.76,1.12)
  run(road,0,-.194,23.95,.154)
  for(let j=-5;j<=5;j++)run(shade,2.33*j,-1.34,.24,.1)
  for(let s of both){
   run(white,s*11.61,-.09,.19,.036)
   run(yellow,s*.205,-.09,.124,.036)
   run(concrete,s*12.3,.034,.87,.39)
   run(white,s*12.3,.26,.88,.073)
   run(steel,s*12.26,.79,.16,.19)
   run(shade,s*12.446,-.62,.13,1.11)
   run(blue,s*12.521,-1.064,.06,.097)
  }
 }
 for(let u=-102;u<=102;u+=3)for(let s of both){
  bar(metal,p(u,s*12.26,.24),p(u,s*12.26,.83),.132)
  if((u+102)%9===0)for(let z of [4,8])bar(white,p(u,s*z,-.092),p(u+3,s*z,-.092),.158,.025)
 }
 // At each foot the asphalt meets the small level turning apron.
 for(let s of both){
  box(road,s*104.32,2.096,0,1.37,.062,23.93)
  for(let k of both)box(yellow,s*104.32,2.138,k*.205,1.37,.023,.124)
  for(let u of [53,63]){
   box(dark,s*u,6.494,0,.234,.052,23.7)
   for(let k of both){
    box(metal,s*u+k*.092,6.522,0,.049,.02,23.7)
    box(metal,s*u,6.619,k*14.32,.205,.052,2.66)
   }
  }
 }
 for(let s of both){
  // The through paths along both quays pass between the bearing ledge
  // at the waterline and the solid land end of each approach.
  const u=47*s
  box(concrete,u,2.36,0,1.61,5.52,27.63)
  box(shade,u,4.99,0,2.06,.34,28.26)
  box(metal,u,.45,0,1.93,.84,27.85)
  box(steel,s*53.16,5.02,0,13.72,.42,26.85)
  for(let j=-3;j<=3;j++){
   box(metal,s*54.43,4.8,j*3.59,9.3,.161,.224)
   box(lamp,s*54.43,4.707,j*3.59,8.95,.051,.139)
   box(steel,u-s*.857,2.48,j*3.59,.13,3.9,.244)
  }
  for(let t of both){
   box(concrete,u,2.31,t*13.7,1.62,5.51,1.9)
   box(blue,u,4.65,t*14.66,1.59,.083,.04)
   box(white,s*53,6.74,t*12.1,3.48,1.61,1.76)
   box(steel,s*53,7.56,t*12.1,3.62,.137,1.84)
  }
  const q=(x,h,z)=>p(s*x,z,h)
  for(let z of [-15.74,15.74]){
   const pts=[q(63,-.64,z),q(105,-.64,z),q(105,-1,z),q(63,-5,z)]
   if(z*s<0)pts.reverse()
   g.use(concrete).quad(...pts)
  }
  box(concrete,s*63,3.56,0,1.63,3.4,31.5)
  for(let j=0;j<7;j++){
   const a=63+5*j
   for(let z of [-15.76,15.76])bar(metal,q(a,-.51,z),q(a,2.09-Y(a),z),.061)
  }
 }
 for(let j=-11;j<=11;j++){
  const u=j*4.62
  box(shade,u,5.77,0,.339,1.08,25.48)
  for(let s of both){
   let [l,r]=path(u,s)
   bar(steel,p(u,s*12,-.81),p(u,s*(r-.42),-.46),.46,.64)
   bar(white,p(u,s*12,-1.25),p(u,s*(r-.54),-.82),.69,.115)
   bar(white,p(u,s*12,-.47),p(u,s*l,-.24),.73,.149)
   if(j%2===0)bar(shade,p(u,s*12,-1.29),p(u,s*(r-1),-.72),.246,.21)
  }
 }
 // Curved belvederes. Separate extruded inner and outer fascia, stone
 // margins, expansion joints and the backlit perforations along the rim.
 for(let s of both){
  let cuts=[-105,-91,-77,-63,-58]
  for(let i=-27;i<=27;i++)cuts.push(53*i/27)
  cuts.push(58,63,77,91,105)
  const point=(u,k,d,h)=>p(u,s*(path(u,s)[k]+d),h)
  for(let j=1;j<cuts.length;j++){
   let a=cuts[j-1],b=cuts[j]
   const rail=(m,k,d,h,w,H=w)=>bar(m,point(a,k,d,h),point(b,k,d,h),w,H)
   const strip=(m,i,h,k,H)=>{
    const q=[point(a,i,0,h),point(a,k,0,H),point(b,k,0,H),point(b,i,0,h)]
    if(s<0)q.reverse()
    g.use(m).quad(...q)
   }
   strip(paver,0,0,1,0);strip(steel,1,-.446,0,-.446)
   for(let k of [0,1]){
    const t=k?1:-1
    strip(steel,k,k?.019:-.54,k,k?-.54:.019)
    rail(rim,k,-t*.28,.011,.564,.041)
    rail(joint,k,-t*.591,.021,.083,.024)
    rail(white,k,-t*.14,.119,.31,.19)
    rail(guard,k,-t*.155,1.305,.115,.108)
    for(let h of [.39,.616,.842,1.06])rail(steel,k,-t*.12,h,.047,.044)
    rail(steel,k,t*.052,-.426,.128,.251)
    rail(blue,k,t*.119,-.47,.039,.064)
    rail(shade,k,t*.025,-.198,.058,.21)
    if(k===1)rail(spot,k,.097,-.345,.08,.052)
   }
   let n=Math.ceil((b-a)/2.07)
   for(let i=0;i<n;i++){
    const u=a+(b-a)*i/n
    for(let k of [0,1]){
     const t=k?1:-1
     bar(metal,point(u,k,-t*.156,.2),point(u,k,-t*.156,1.341),.109,.116)
     bar(white,point(u,k,t*.038,-.08),point(u,k,-t*.117,1.046),.079,.104)
    }
    if(abs(u)<53){
     bar(joint,point(u,0,.63,.015),point(u,1,-.63,.015),.035,.022)
     for(let j=0;j<3;j++){
      const v=u+(j+.5)*(b-a)/n/3
      g.use(spot).cylinder(point(v,1,.044,-.161),point(v,1,.099,-.161),.076,.072,6,'top')
     }
    }
   }
  }
  // Inclined, chamfered box ribs. At every cross section the flange and
  // web are perpendicular to the parabola within the tilted arch plane.
  const rise=s<0?39:19,tilt=(s<0?18:22)*PI/180,T=tan(tilt)
  const rib=(u,w=0,h=0)=>{
   const lift=rise*(1-(u/53)**2),slope=-2*rise*u/(53*53*cos(tilt))
   const d=h/hypot(1,slope)
   return [u-6-slope*d,6.6+lift+d*cos(tilt)-w*sin(tilt),s*(11.93+lift*T+d*sin(tilt)+w*cos(tilt))]
  }
  const section=[[-.63,-.8],[.63,-.8],[.79,-.52],[.79,.51],[.56,.81],[-.56,.81],[-.79,.51],[-.79,-.52]]
  for(let i=0;i<112;i++){
   const a=-53+i*106/112,b=a+106/112
   for(let j=0;j<8;j++){
    const A=section[j],B=section[(j+1)%8]
    const q=[rib(a,...A),rib(b,...A),rib(b,...B),rib(a,...B)]
    if(s<0)q.reverse()
    g.use(j===0?steel:j===2||j===6?white:guard).quad(...q)
   }
   for(let k of both){
    bar(cable,rib(a,k*.73,.64),rib(b,k*.73,.64),.119,.146)
    if(i%8===0){
     bar(steel,rib(a,k*.798,-.55),rib(a,k*.798,.55),.051,.057)
     for(let h of [-.417,0,.417])g.use(metal).cylinder(rib(a,k*.797,h),rib(a,k*.852,h),.049,.043,6,'top')
    }
   }
  }
  // Two planes of 22 stays per arch. The outer anchor shoes cantilever
  // over the water, retaining clear headroom on the public promenade.
  for(let i=0;i<22;i++){
   for(let k of [0,1]){
    const u=(i-10.5)*(k?(s<0?4.12:3.62):4.54)
    const rimZ=path(u,s)[1],out=s<0?.64:1.16
    const z=s*(k?rimZ+out:12.32),A=p(u,z,.04),B=rib(u,k?.45:-.45,-.57)
    if(k){
     const q=(r,h)=>p(u,s*(rimZ+r),h)
     bar(steel,q(-.63,-.198),q(out+.22,-.198),.654,.273)
     bar(white,q(-.36,-.198),q(out+.22,-.198),.737,.122)
     bar(shade,q(-.76,-.575),q(out,-.26),.266,.247)
     bar(blue,q(out+.23,-.207),q(out+.23,-.098),.527,.068)
    }
    const neck=t=>A.map((n,i)=>n+t*(B[i]-n)),len=hypot(...A.map((n,i)=>n-B[i]))
    rod(g,cable,A,B,.073,7)
    rod(g,white,A,neck(1.47/len),.147,8)
    rod(g,shade,neck(1.47/len),neck(1.64/len),.135,8)
    rod(g,steel,neck(1-.73/len),B,.142,8)
    box(steel,u,6.65,z,.612,.46,.421)
    for(let t of both){
     const U=p(u+t*.361,z+s*.096,-.25),V=p(u+t*.361,z+s*.096,.07)
     rod(g,dark,U,V,.161,7)
     g.use(spot).cylinder(V,p(u+t*.361,z+s*.096,.124),.136,.136,7,'top')
    }
   }
  }
  // Arc streetlights use the outer road kerb, keeping the viewing walk open.
  for(let u of [-94,-76,-61,-36,-18,0,18,36,61,76,94]){
   const q=(z,h)=>p(u,s*(12.23-z),h)
   g.use(metal).cylinder(q(0,.17),q(0,6.84),.142,.083,9,false)
   for(let j=0;j<6;j++){
    const arc=a=>q(2.13*(1-cos(a)),6.84+2.24*sin(a))
    rod(g,steel,arc(j*.263),arc((j+1)*.263),.084,7)
   }
   box(steel,u,Y(u)+9.08,s*9.73,.436,.184,1.16)
   box(lamp,u,Y(u)+8.974,s*9.73,.38,.064,1.025)
  }
 }
}
