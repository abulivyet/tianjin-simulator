import {Geo,m4,v3} from 'toronto/core/geo.ts'
import {M} from 'toronto/core/materials.ts'
import {beam,Face,sheet,boss} from 'toronto/models/landmarks/kit.ts'
import {pi,tau,cos,sin,abs,mat,porcelain,red,glass,gold,lamp,gray,stone,asphalt,iron,wire,dark,pose,put,fixed,label,rod,hoop,hub,rad,rate} from './scene.mjs'

// Capsule envelope: folded aluminium sill, tinted continuous glazing, roof
// overhang and gasket. The horizontal bands share a rounded corner profile.
// 2023 replacement kept the red/blue palette: thepaper.cn/newsDetail_forward_22497227
function gondola(g){
 const enamel=mat('e73322',0,.17,.36,'ff2412'), underside=mat('9a221e',0,.22),
   pane=mat('155382',2,.29,.24,'ffd497'), shade=mat('10334e',2,.33,.12,'ffa864'),
   seal=mat('142536',0,.26),chrome=mat('becbd3',0,.69),strip=mat('ffcc76',0,.22,1.36,'ff9c32')
 let last
 function layer(m,y,w,d,r){
  const loop=[]
  for(let i=0;i<4;i++)for(let k=0;k<=3;k++){
   const angle=(i+k/3)*pi/2
   loop.push([(i===1||i===2?-1:1)*(w-r)+r*cos(angle),y,(i>1?-1:1)*(d-r)+r*sin(angle)])
  }
  if(last)for(let i=0;i<16;i++){
   const j=(i+1)%16
   g.use(m).quad(last[i],loop[i],loop[j],last[j])
  }
  last=loop
 }
 layer(underside,-1.207,1.53,.977,.25)
 for(let i=1;i<15;i++)g.use(underside).face3(last[0],last[i],last[i+1])
 layer(underside,-1.101,1.73,1.14,.35)
 layer(enamel,-.935,1.84,1.233,.398)
 layer(enamel,-.617,1.84,1.233,.398)
 layer(chrome,-.586,1.812,1.222,.389)
 layer(seal,-.503,1.798,1.217,.38)
 layer(pane,.489,1.798,1.217,.38)
 layer(shade,.701,1.798,1.217,.38)
 layer(seal,.745,1.806,1.221,.38)
 layer(enamel,.795,1.866,1.253,.4)
 layer(enamel,1.033,1.857,1.251,.4)
 layer(enamel,1.18,1.675,1.118,.32)
 layer(enamel,1.2,1.55,1.06,.284)
 for(let i=1;i<15;i++)g.use(enamel).face3(last[i+1],last[i],last[0])
 g.use(underside).box(0,1.218,0,1.524,.055,1.12)
 g.use(chrome).bevelBox(0,1.285,0,1.48,.12,1.07,.04)
 for(let k=-3;k<=3;k++)g.use(seal).box(k*.158,1.348,0,.096,.01,.813,'y')
 for(let s of [-1,1]){
  const z=s*1.222
  for(let x of [-1.387,-.489,.489,1.387])g.use(seal).box(x,.083,z,.071,1.25,.057,'yY')
  g.use(enamel).box(0,.08,z,.726,1.285,.074)
  g.use(chrome).box(0,-.115,z,2.803,.031,.052)
  g.use(strip).box(0,.712,z,2.809,.039,.067)
  g.use(underside).box(0,-.888,1.233*s,1.59,.208,.023)
  for(let k=-2;k<=2;k++)g.use(chrome).box(0,-.89+k*.037,1.247*s,1.484,.013,.012)
  g.use(seal).cylinder([0,0,1.231*s],[0,0,1.348*s],.325,.285,12)
  g.use(chrome).cylinder([0,0,1.337*s],[0,0,1.726*s],.166,.166,12)
  // End doors and a narrow emergency step, visible from the road.
  for(let k of [-1,1]){
   g.use(seal).box(s*1.804,.076,k*.677,.052,1.269,.05)
   g.use(enamel).box(s*1.8,-.778,k*.677,.117,.462,.068)
   g.use(chrome).box(s*1.835,-.281,k*.09,.039,.242,.026)
  }
  g.use(iron).box(s*1.8,.07,0,.042,1.298,.041)
  g.use(strip).box(s*1.81,.705,0,.034,.042,1.52)
  g.use(chrome).box(s*1.791,-1.077,0,.18,.088,1.43)
  g.use(underside).box(s*1.841,-.857,0,.021,.054,1.42)
 }
}
export function eye(){
 const g=fixed,ring=new Geo(),cab=new Geo()
 put(ring,t=>m4.mul(m4.translate(0,hub,0),m4.rotZ(t*rate)))
 const at=(r,a,z)=>[r*cos(a),r*sin(a),z]
 for(let s of [-1,1]){
  // The rim truss has a deeper inner chord. Each V meets a suspended carriage.
  const ice=mat('f1f4ff',0,.16,2.45,'dcdcff'),edge=mat('f4c0a2',10,.12)
  hoop(ring,porcelain,52.7,s*1.52,.218);hoop(ring,ice,52.76,s*1.7,.105)
  hoop(ring,porcelain,48.92,s*.65,.237);hoop(ring,ice,48.9,s*.85,.114)
  for(let i=0;i<48;i++){
   let a=i*tau/48,b=a+tau/48
   const mid=(a+b)/2
   for(let t of [a,b]){
    rod(ring,porcelain,at(52.7,t,s*1.52),at(48.92,mid,s*.65),.17,8)
    rod(ring,edge,at(52.7,t,s*1.685),at(48.92,mid,s*.821),.079,5)
   }
   // Bearing flanges, diagonal drive track and paired spoke roots.
   ring.use(red).cylinder(at(rad,a,s*1.485),at(rad,a,s*1.82),.34,.314,12)
   ring.use(porcelain).cylinder(at(rad,a,s*1.821),at(rad,a,s*1.87),.196,.196,10)
   ring.use(iron).cylinder(at(48.92,mid,s*.52),at(48.92,mid,s*.876),.283,.282,8)
   if(s===1){
    rod(ring,porcelain,at(48.91,mid,.68),at(48.91,mid,-.68),.165)
    rod(ring,porcelain,at(52.68,mid,1.52),at(52.68,mid,-1.52),.143)
   }
   rod(ring,wire,at(52.7,a+.028,s*1.52),at(52.7,b-.028,-s*1.52),.082)
   rod(ring,wire,at(48.92,a+.065,s*.65),at(48.92,b+.065,-s*.65),.084)
   if(i%2===0){
    for(let k of [-1,1]){
     const p=at(3.13,mid+k*.645,s*6.23),q=at(48.92,mid,s*.65)
     rod(ring,wire,p,q,.062,5)
     rod(ring,porcelain,p,v3.lerp(p,q,.059),.115,6)
     rod(ring,porcelain,q,v3.lerp(q,p,.047),.099,6)
    }
   }
  }
  // Two tapered, forked piers outside the roadways. Soft shoulders and soffits.
  const pier=new Geo(),half=[[1.87,69.8],[2.24,45]]
  for(let i=1;i<=16;i++){
   let u=i/16;half.push([2.24+7.96*u*u,45-15.2*u+3.15*u*u])
  }
  half.push([49.8,10.34],[47.2,6.91],[6.8,28.85])
  for(let i=1;i<=14;i++){
   let u=1-i/14;half.push([6.8*u,30.67-1.82*u*u])
  }
  const profile=[...half,...half.slice(0,-1).reverse().map(([x,y])=>[-x,y])]
  const zAt=y=>22.76-(y-9)*.173
  const plane=new Face([0,0,0],1,0,0)
  boss(pier.use(mat('fff7df',11,.14)),plane,profile,-1.96,1.96)
  sheet(pier,plane.back(),profile,[],1.96)
  for(let i=0;i<pier.pos.length;i+=3){
   pier.pos[i+2]+=zAt(pier.pos[i+1])
   // Transform normals by the inverse transpose of the pier's lean.
   const n=pier.nrm
   n.set(v3.norm([n[i],n[i+1]+.173*n[i+2],n[i+2]]),i)
  }
  // Follow the contour with narrow folded edges and panel joints.
  const folded=mat('cdd4d1',0,.32,.13,'ffdc9a')
  for(let k of [-1,1]){
   const path=half.slice(0,19).map(([x,y])=>[k*(x-.15),y,zAt(y)+1.98])
   pier.use(folded).tube(path,.087,6,false)
   for(let j=0;j<9;j++){
    const x=12+j*4.04,y=32.95-(x-10.2)*.571
    rod(pier,folded,[k*x,y-.12,zAt(y-.12)+1.968],[k*(x-2.35),y-4.21,zAt(y-4.21)+1.968],.024,4)
   }
  }
  for(let j=0;j<6;j++){
   let y=46+j*4.16
   rod(pier,folded,[-2.056,y,zAt(y)+1.97],[2.056,y,zAt(y)+1.97],.023,5)
  }
  put(pier,pose(0,0,0,s>0?0:pi))
  for(let k of [-1,1]){
    g.use(stone).bevelBox(k*48,4.92,s*22.55,5.86,9.17,5.12,.31)
    g.use(gray).bevelBox(k*48,.62,s*22.55,6.49,1.36,5.86,.246)
    g.use(gray).bevelBox(k*48,9.44,s*22.55,6.17,.63,5.58,.12)
    g.use(lamp).box(k*48,9.34,s*25.364,5.86,.069,.078)
    for(let j=-2;j<=2;j++)g.use(folded).box(k*48+j,5.1,s*25.11,.19,7.58,.092)
    for(let i=0;i<3;i++)rod(g,iron,[k*(2.5+i*3.3),30.4-i*1.54,s*(19-i*.33)],[k*(3.5+i*4.66),9.7,s*16.25],.051)
    const A=[k*1.79,55,s*15.44],B=[k*48,9.6,s*23.4]
    rod(g,wire,A,B,.071)
    rod(g,folded,A,v3.lerp(A,B,.039),.163)
    rod(g,folded,B,v3.lerp(B,A,.051),.135)
  }
  let path=profile.slice(19,-19).map(([x,y])=>[x,y+.24,s*(zAt(y)+1.97)])
  g.use(lamp).tube(path,.105,6,false)
  g.use(porcelain).cylinder([0,hub,s*6.1],[0,hub,s*11.7],2.57,2.54,36)
  for(let j=0;j<5;j++)g.use(j%2?gold:porcelain).cylinder([0,hub,s*(6.4+j*.88)],[0,hub,s*(6.6+j*.88)],3.09,3.09,36)
  // Rounded crown, bearing collars and external vertical light blades.
  g.use(porcelain).cylinder([0,hub,s*10.82],[0,hub,s*14.52],2.154,2.15,40)
  g.use(mat('bbc2c2',0,.3)).cylinder([0,hub,s*14.52],[0,hub,s*14.65],1.925,1.922,40)
  for(let j=-2;j<=2;j++){
   let height=4.07-.22*j*j
   g.use(porcelain).bevelBox(j*.686,68,s*14.728,.52,height,.275,.075)
   g.use(lamp).box(j*.686,68,s*14.882,.118,height-.16,.043)
  }
  for(let j=0;j<24;j++){
   const a=j*tau/24
   ring.use(gray).cylinder(at(2.91,a,s*6.275),at(2.91,a,s*6.47),.102,.102,6)
  }
  for(let k of [-1,1])rod(g,iron,[k*1.4,69.6,s*12.3],[k*1.4,71.4,s*12.3],.05)
 }
 ring.use(porcelain).cylinder([0,0,-6.31],[0,0,6.31],3.09,3.09,48)
 gondola(cab)
 for(let i=0;i<48;i++){
  const a=i*tau/48
  for(let s of [-1,1])for(let k of [-1,1])rod(ring,red,at(rad,a,s*1.72),at(52.7,a+.026*k,s*1.63),.144)
  put(cab,t=>pose(rad*cos(a+t*rate),hub+rad*sin(a+t*rate),0))
 }
}
export function bridge(){
 const g=fixed,railing=new Geo(),standard=new Geo()
 const steel=mat('37434a',0,.57),bronze=mat('9b723d',0,.54),amber=mat('ffeac4',0,.31,1.32,'ffbf64')
 railing.use(iron).box(0,.586,0,.104,1.182,.118,'y').box(0,.077,0,.162,.154,.155,'y')
 railing.use(bronze).box(0,1.19,0,.146,.104,.139)
 for(let i=1;i<15;i++)railing.use(iron).box(i*.2,.584,0,.032,.792,.039,'yY')
 for(let k of [-1,1]){
  beam(railing.use(bronze),[1.126,.59,.014],[1.5,.59+k*.291,.014],.04)
  beam(railing.use(bronze),[1.874,.59,.014],[1.5,.59+k*.291,.014],.04)
 }
 // Cast pedestal, fluted shaft and two lanterns facing along the sidewalk.
 standard.use(steel).lathe(0,0,[[.182,0],[.182,.163],[.113,.31],[.101,1.35],[.073,1.54],[.059,5.693],[.096,5.78]],10)
 for(let y of [.185,1.39,4.8,5.72])standard.use(bronze).cylinder([0,y,0],[0,y+.068,0],.125,.125,9)
 for(let k of [-1,1]){
  let x=k*.557
  standard.use(steel).tube([[0,4.741,0],[.16*k,4.99,0],[.408*k,5.086,0],[x,5.165,0],[x,5.267,0]],.043,6)
  standard.use(bronze).cylinder([x,5.217,0],[x,5.301,0],.137,.216,8)
  standard.use(lamp).cylinder([x,5.301,0],[x,5.782,0],.183,.236,8)
  standard.use(steel).cylinder([x,5.782,0],[x,5.931,0],.303,.065,8)
  standard.use(bronze).cylinder([x,5.924,0],[x,6.034,0],.056,.014,8)
  for(let u of [-1,1])rod(standard,steel,[x+.163*u,5.285,0],[x+.229*u,5.79,0],.019,5)
 }
 standard.use(amber).ellipsoid([0,5.88,0],[.097,.127,.097],8,5)
 g.use(gray).box(0,8.78,0,267,1.65,37.5)
 g.use(asphalt).box(0,9.64,0,267,.12,35.5)
 for(let s of [-1,1]){
  let z=s*18.8
  g.use(stone).box(0,9.68,z-s*.8,267,.36,3.4)
  g.use(lamp).box(0,9.31,z+s*.88,267,.115,.09)
  g.use(porcelain).box(0,8.97,z+s*.46,267,.52,.74)
  g.use(dark).box(0,8.46,z+s*.23,267,.46,.46)
  g.use(gold).box(0,8.19,z+s*.48,267,.11,.09)
  // The tread and kerb share the same plane as the walking controller.
  g.use(gray).box(0,9.83,s*16.39,267,.085,.22)
  g.use(M.paintWhite).box(0,9.707,s*15.737,267,.01,.142)
  for(let x=-128;x<=128;x+=8){
   for(let lane of [8.98,12.15])g.use(M.paintWhite).box(x,9.708,s*lane,3.66,.011,.117)
   if(abs(x)>28)g.use(M.paintWhite).box(x,9.708,s*4.72,3.66,.011,.12)
  }
  for(let x of [-80,80]){
   const front=x+s*2.31
   g.use(M.paintWhite).box(x,9.712,s*13.68,4.42,.012,.228)
   g.use(M.paintWhite).quad([front-s,9.718,13.68*s-.597],[front+.51*s,9.718,13.68*s],
    [front-s,9.718,13.68*s+.597],[front-.62*s,9.718,s*13.68])
  }
  for(let h of [10.06,10.841,11.048])for(let [cx,w] of [[0,105.4],[-95.4,76.2],[95.4,76.2]]){
    g.use(h===11.048?gold:iron).box(cx,h,z+.77*s,w,.071,.084)
  }
  for(let x=-132;x<132;x+=3){
   if(abs(abs(x+1.5)-55)<3){
    for(let i=0;i<15;i++){
     let a=x+i*.2
     if(abs(abs(a)-55)>2.3)g.use(iron).box(a,10.46,z+.773*s,.038,1.143,.038)
    }
    continue
   }
   put(railing,pose(x,9.86,s*19.57))
  }
  for(let x=-126;x<=126;x+=18){
   if(abs(x)===54)continue
   put(standard,pose(x,9.86,s*19.274,s<0?pi:0))
  }
  for(let k of [-1,1]){
   g.use(stone).bevelBox(k*31.8,2.92,s*12.75,3.1,9.5,10,.42).bevelBox(k*31.8,.46,s*12.75,4.12,1.12,11,.35)
   for(let j=-2;j<=2;j++)g.use(lamp).box(k*31.8+j*.47,3.6,s*17.79,.095,6.35,.09)
  }
  g.use(iron).box(0,6.31,z,82,.31,1.1)
  g.use(lamp).box(0,6.41,z+s*.63,82,.09,.11)
  // The lower gallery has its own curtain wall, soffit and cross frames.
  g.use(steel).box(0,6.37,s*16.24,82,.231,4.76)
  g.use(glass).box(0,7.24,z-s*.43,82,1.775,.154)
  g.use(amber).box(0,7.912,z-s*.318,82,.069,.081)
  for(let i=0;i<60;i++){
   const x=-41+(i+.5)*82/60
   g.use(steel).box(x-.681,7.24,z-s*.282,.076,1.87,.154)
   g.use(i%7<2?mat('51858e',2,.28,.482,'ffda97'):mat('376370',2,.31,.36,'83dacd'))
      .box(x,7.288,z-s*.329,1.281,1.522,.079)
  }
  g.use(bronze).box(0,6.931,z-s*.243,82,.066,.122)
  for(let k of [-1,1]){
   g.use(lamp).box(k*31.81,6.775,s*19.178,1.97,.071,.078)
   if(s===1)for(let x of [12,24])g.use(steel).box(k*x,6.63,0,.224,.502,35.16)
  }
  for(let i=0;i<20;i++){
   let x=i*4.1-41
   for(let k of [0,4.1])beam(g.use(porcelain),[x+k,8.52,z],[x+2.05,6.37,z],.33,.32)
  }
  for(let x=-125;x<130;x+=10)if(abs(x)>55)g.use(stone).box(x,4,s*10,2.7,8,10)
  g.use(dark).bevelBox(0,9,z+1.1*s,12,2.1,.56,.14)
  label(g,'永  乐  桥',0,9,z+1.405*s,10,1.94,s===1?0:pi,'#263748')
  for(let x=-44;x<=44;x+=1.65)g.use(iron).box(x,7.85,s*9,.32,.48,18)
 }
 for(let x of [-23.5,-10.5,10.5,23.5]){
  g.use(steel).box(x,7.326,0,.343,.924,36.593)
  g.use(amber).box(x,6.851,0,.104,.058,35.875)
 }
 for(let z of [-12,-4,4,12]){
  g.use(steel).box(0,7.487,z,83,.287,.515)
  for(let x=-36;x<=36;x+=6){
   g.use(iron).box(x,7.245,z,1.062,.226,.34)
   g.use(lamp).box(x,7.11,z,.915,.061,.182)
  }
 }
 // Split glass pavilions keep the wheel's centreline open. The lowest
 // cabin sill is at 12.49 m, above the loading platform at 12.37 m.
 const blue=mat('275068',2,.38,.22,'ffb476'),ice=mat('508395',2,.26,.35,'ffc47e')
 const aluminium=mat('9baab1',0,.42),mineral=mat('d7d6cd',0,.342)
 g.use(gray).bevelBox(0,11.016,0,46,2.63,12.46,.149)
 g.use(steel).box(0,12.317,0,40,.108,4.58)
 for(let s of [-1,1]){
  g.use(steel).box(0,9.848,6.445*s,47,.282,.427)
  g.use(blue).box(0,11.144,6.226*s,45.654,2.22,.157)
  g.use(aluminium).box(0,12.239,6.267*s,46.2,.128,.243)
  g.use(amber).box(0,12.178,6.409*s,46,.056,.042)
  for(let j=-17;j<=17;j++){
   const x=j*1.3
   g.use(steel).box(x,11.06,6.347*s,.066,2.23,.14)
   if(abs(j)<8)g.use(mineral).box(x,11.62,6.333*s,1.29,.067,.051)
  }
  // Curved concourse canopy, split along the gap needed for rotating V braces.
  for(let k of [-1,1]){
   const x=k*16
   // Recess the upper gallery so that the ride camera, offset 3.6 m
   // toward the river, also has a continuous path through the station.
   g.use(blue).box(x,13.838,s*5.701,13.027,3.104,1.004)
   g.use(blue).box(k*21.93,13.838,s*3.727,1.16,3.104,2.95)
   g.use(steel).box(x,15.487,s*5.69,13.232,.387,1.092)
   g.use(steel).box(x,13.633,s*6.243,13.277,.076,.097)
   for(let j=0;j<10;j++){
    const p=k*(10.15+j*1.3)
    g.use(j%3===1?ice:blue).box(p,14.488,6.226*s,1.254,1.565,.082)
    g.use(aluminium).box(p-.65*k,13.799,6.271*s,.075,3.217,.115)
   }
   for(let i=0;i<4;i++){
    const z=s*(2.76+i*.994)
    g.use(i%2?blue:ice).box(k*22.55,13.749,z,.125,2.935,.952)
    g.use(steel).box(k*22.552,13.762,z-.48*s,.242,3.063,.09)
   }
   // Fine longitudinal ribs catch the low sun on the arched roof.
   function roof(x,z){return [x*k,17.097-.024*(x-16)**2,z*s]}
   for(let j=0;j<15;j++){
    let a=8.5+j,b=a+1
    const inner=a>21?2.123:5.1,centre=(inner+7.261)*.5
    beam(g.use(mineral),roof(a,centre),roof(b,centre),7.261-inner,.188)
    for(let u of [inner,7.261]){
     beam(g.use(aluminium),roof(a,u),roof(b,u),.194,.399)
     beam(g.use(amber),roof(a,u+.11),roof(b,u+.11),.059,.082)
    }
    if(j%3===0){
     const r=roof(a+.5,6.913)
     rod(g,steel,[r[0],9.71,r[2]],r,.092,8)
     rod(g,aluminium,[r[0],14.61,r[2]],roof(a+1.567,6.913),.06)
    }
    const p=roof(a,inner+.061),q=roof(a,7.206)
    p[1]+=.121;q[1]+=.121
    beam(g.use(aluminium),p,q,.073,.071)
   }
   g.use(dark).bevelBox(k*22.767,14.646,s*4.207,.221,.969,4.315,.081)
   label(g,'天 津 之 眼',k*22.896,14.646,s*4.207,4.116,.822,k*pi/2,'#193444')
   g.use(dark).box(x,15.387,6.381*s,8.71,.73,.236)
   label(g,'TIANJIN EYE',x,15.387,s*6.516,6.84,.688,s===1?0:pi,'#193444')
  }
 }
}
