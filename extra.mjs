import {Geo} from 'toronto/core/geo.ts'
import {beam} from 'toronto/models/landmarks/kit.ts'
import {mat,pose,put,rod,label} from './scene.mjs'

// The three secondary crossings are designed principally for the boat route.
// x runs along each roadway. The common deck includes a short continuation
// to grade, with headroom left between the abutments and river edge.
export function extra(){
 const {PI,cos,sin,abs,max}=Math,S=[-1,1]
 const iron=mat('526370',0,.35,.18,'f69041'),stone=mat('aca597',8,.13,.21,'ffaf52'),
  dark=mat('32393b',0,.24),ironRed=mat('c02521',0,.32,.78,'ff330b'),
  red=mat('f55239',0,.29,1.32,'ff3715'),orange=mat('f4ac46',0,.26,1.8,'ff8318'),
  copper=mat('95643a',0,.42,.43,'ffc463'),pearl=mat('e6eae6',0,.28,.63,'fcdb9c'),
  brass=mat('b08c55',0,.54,.32,'ffc765'),white=mat('fff2cc',0,.2,2.18,'ffcb61'),
  ash=mat('786f66',8,.12,.13,'fe9638'),steel=mat('adbbc2',0,.35,.34,'deeaff'),
  blue=mat('93b9e3',0,.3,1.39,'4672ff'),asphalt=mat('484d52',4),yellow=mat('d2a743')
 let g
 const box=(m,x,y,z,w,h,d)=>g.use(m).box(x,y,z,w,h,d)
 const beamTo=(m,a,b,w,h=w)=>beam(g.use(m),a,b,w,h,[0,1,0],false)
 const bar=(m,a,b,r,n=7)=>rod(g,m,a,b,r,n)
 const orb=(m,p,r,n=7,t=4)=>g.use(m).ellipsoid(p,r,n,t)
 function deck(H,R,B,W,L,edge,glow,lanes,solid=true){
  const Y=x=>H-Math.max(0,abs(x)-B)*(H-2.1)/(L-B)
  const at=(x,z,h=0)=>[x,Y(x)+h,z]
  for(let [a,b] of [[-L,-B],[-B,B],[B,L]]){
   let along=(m,z,w,h,d)=>beamTo(m,at(a,z,d),at(b,z,d),w,h)
   along(iron,0,2*R-.4,.83,-.754)
   along(steel,0,2*R,.217,-.287)
   along(asphalt,0,2*W,.18,-.163)
   for(let j=-4;j<=4;j++)along(dark,j*R*.21,.44,.18,-1.155)
   for(let s of S){
    along(stone,s*(R+W)/2,R-W,.24,-.101)
    along(edge,s*(R-.083),.243,.92,-.44)
    along(glow,s*(R+.032),.087,.114,-.73)
    along(edge,s*(R-.18),.38,.155,.074)
    along(glow,s*(R-.18),.072,.076,1.096)
    for(let h of [.27,.53,.79,1.16])along(edge,s*(R-.18),.085,.088,h)
    along(yellow,.155*s,.121,.026,-.05)
    along(pearl,(W-.28)*s,.131,.029,-.049)
    if(solid&&a!==-B){
     let u=(a===-L?b:a),v=a===-L?a:b
     const p=[at(u,s*R,-.85),at(v,s*R,-.85),[v,1.82,s*R],[u,1.82,s*R]]
     if(s*u>0)p.reverse()
     g.use(ash).quad(...p)
    }
   }
  }
  const n=Math.round(L/1.9)
  for(let j=-n;j<=n;j++)for(let s of S){
   const x=j*L/n
   beamTo(edge,at(x,s*(R-.18),.118),at(x,s*(R-.18),1.16),.102)
   if(j%5===0&&x<L-4)for(let l=1;l<lanes;l++){
    const z=s*W*l/lanes
    beamTo(pearl,at(x,z,-.042),at(x+3,z,-.042),.129,.028)
   }
  }
  for(let j=-B+3;j<B;j+=6){
   box(iron,j,H-.94,0,.41,.74,2*R-.26)
   box(edge,j,H-1.27,0,.52,.112,2*R-.22)
  }
  if(solid)for(let s of S){
   box(ash,s*B,(H+1)/2,0,2.4,H-2,R*2)
   box(stone,s*B,H-1.35,0,3.16,.411,2*R+.3)
  }
  return at
 }
 function piers(H,U,R,accent,glow){
  for(let s of S){
   const x=U*s
   box(ash,x,1.74,0,2.54,4.48,2*R-1.04)
   box(stone,x,H-2.44,0,3.28,2.51,2*R+.7)
   for(let t of S){
    let z=t*(R-.37)
    g.use(stone).cylinder([x,-.66,z],[x,H-1.24,z],1.4,1.28,14)
    for(let [h,r,d,m] of [[.36,1.48,.46,ash],[H-2.16,1.38,.24,accent],[H-1.96,1.4,.106,glow],[H-1.69,1.62,.48,accent]]){
     g.use(m).cylinder([x,h-d/2,z],[x,h+d/2,z],r,r,14)
    }
   }
  }
 }
 function lamps(at,R,n,d,m,fancy=false){
  for(let j=-n;j<=n;j++)for(let s of S){
   const x=j*d,z=s*R
   let q=(h,k=0)=>at(x,z-s*k,h)
   g.use(m).cylinder(q(0),q(6.25),.142,.085,8)
   bar(m,q(.01),q(1.1),.223,8)
   if(fancy){
    for(let h of [5.79,6.31])bar(brass,q(h-.067),q(h+.065),.21)
    for(let k of [-1,0,1]){
     let h=k?6.53:7.29
     bar(m,q(5.92),q(h-.15,k*.86),.071)
     bar(m,q(h-.21,k*.86),q(h,k*.86),.161)
     orb(white,q(h+.22,k*.86),[.246,.324,.246])
    }
   }else{
    bar(m,q(5.91),q(7.58,1.35),.081)
    bar(m,q(7.58,1.35),q(7.73,2.47),.073)
    box(m,...q(7.72,2.62),.408,.179,1.2)
    box(white,...q(7.61,2.62),.37,.068,1.04)
   }
  }
 }
 // Jin'gang. The 101 m red dumbbell ribs carry the upper road above
 // the three retained lower spans. Lower pier spacing 42.8 m.
 // https://ptmc.tongji.edu.cn/yyljs/article/pdf/199906002
 g=put(new Geo(),pose(-1267,0,-1864,.86))
 deck(6.55,9,59,6.33,93,ironRed,orange,2)
 piers(6.55,21.4,8.9,ironRed,orange)
 const upper=deck(13.31,10.76,66,9.41,163,ironRed,white,2,false)
 lamps(upper,9.66,6,21,iron)
 for(let s of S){
  for(let z of [-10.27,10.27]){
   const u=s*76,y=upper(u,0)[1]
   box(stone,u,y/2,z,2.27,y-1,1.83)
   box(ironRed,u,y-1.56,z,2.97,.93,2.28)
  }
  for(let x of [94,118,143]){
   const u=x*s,h=upper(u,0)[1]
   box(stone,u,h/2,0,2.04,h-1,18.32)
   box(stone,u,h-1.49,0,2.84,.546,21.23)
  }
  for(let t of S){
   let x=s*50.5,z=t*10.02
   box(stone,x,4.1,z,3.6,5.14,1.94)
   box(ironRed,x,6.51,z,4.01,.91,2.12)
   beamTo(ironRed,[x,6.48,z],[x*1.21,12.3,z],1.03,1.47)
  }
  let arch=(x,h=0,t=0)=>[x,6.47+20.2*(1-(x/50.5)**2)+h,s*(10.04+t)]
  for(let j=0;j<68;j++){
   const x=-50.5+j*101/68,X=x+101/68
   beamTo(ironRed,arch(x),arch(X),.57,1.46)
   for(let k of S){
    bar(ironRed,arch(x,k*.588),arch(X,k*.588),.45,10)
    bar(red,arch(x,k*.669,.436),arch(X,k*.669,.436),.049,6)
   }
  }
  for(let i=-7;i<=7;i++){
   let x=i*5.68
   const foot=[x,13.38,s*10.04]
   bar(ironRed,foot,arch(x,-.69),.097)
   bar(red,foot,[x,14.02,s*10.04],.171)
   box(orange,x,13.79,s*10.2,.17,.139,.124)
  }
  box(ironRed,0,5.957,s*9.079,16.52,.977,.19)
  label(g,'金  钢  桥',0,5.99,s*9.186,7.83,.919,s<0?PI:0,'#9e261f','#fff3b4')
 }
 // Shizilin. The shallow haunches over the piers, gold decoration,
 // figurative stone finials and paired guardian lions mark this crossing.
 g=put(new Geo(),pose(-1019,0,-1584,.48))
 const lionRoad=deck(6.56,19.91,58,15.66,94,copper,orange,4)
 piers(6.56,22.5,19.42,copper,orange)
 lamps(lionRoad,16.53,4,19,copper,true)
 function lion(x,z,h,s,d){
  const ell=(m,u,v,w,a,b,c)=>orb(m,[x+u*d,h+v*d,z+s*w*d],[a*d,b*d,c*d],6,4)
  ell(brass,0,.45,-.08,.284,.43,.346)
  ell(copper,0,.884,.06,.384,.384,.326)
  ell(brass,0,.9,.217,.292,.285,.226)
  ell(ash,0,.838,.42,.149,.101,.065)
  for(let j=0;j<8;j++){
   let a=(j-3.5)*.633
   ell(brass,.31*sin(a),.899+.326*cos(a),.091,.094,.107,.099)
  }
  for(let k of S){
   ell(brass,k*.183,.257,.187,.091,.246,.095)
   ell(brass,k*.168,.075,.241,.137,.079,.168)
   ell(brass,k*.265,1.114,.092,.102,.122,.09)
   ell(dark,k*.115,.97,.423,.034,.031,.018)
  }
 }
 for(let s of S){
  for(let t of S){
   const z=s*19.86,x=t*22.5
   for(let j=-10;j<10;j++){
    let curve=j=>[x+j*1.76,5.63-.97*(1-abs(j)/10)**2,z]
    beamTo(copper,curve(j),curve(j+1),.484,.581)
    bar(orange,curve(j).map((v,k)=>k===2?v+s*.276:v),curve(j+1).map((v,k)=>k===2?v+s*.276:v),.068,5)
   }
   for(let i=0;i<2;i++){
    const X=t*(41.31+i*1.93)
    box(ash,X,7.21,z,1.56,1.38,1.84)
    box(stone,X,7.92,z,1.81,.264,1.94)
    box(brass,X,8.108,z,1.58,.137,1.69)
    lion(X,z,8.161,s,1.83)
   }
  }
  for(let j=-10;j<=10;j++){
   let x=3.81*j,z=s*19.708
   box(copper,x,7.22,z,.49,1.3,.57)
   box(brass,x,7.928,z,.69,.17,.698)
   lion(x,z,8.014,s,.682)
   let q=(h,k)=>[x+k,6.013+h,s*19.99]
   for(let t of S)for(let k of S){
    beamTo(brass,q(0,t*.89),q(k*.202,0),.097,.097)
    beamTo(brass,q(0,t*.89),q(k*.202,t*1.78),.097,.097)
   }
  }
  box(copper,0,6.125,s*20.16,12.56,1.24,.35)
  label(g,'狮 子 林 桥',0,6.13,s*20.37,8.78,1.087,s<0?PI:0,'#662f17','#ffe28e')
 }
 // Jinbu. One central inverted triangular truss, 128 m main span,
 // 16 m panels and the long curved noses beyond the pair of main bearings.
 // https://news.enorth.com.cn/system/2007/08/28/001843947.shtml
 g=put(new Geo(),pose(-1054,0,-463,.034))
 const jinbu=deck(7.31,15.35,86,10.52,136,pearl,blue,2)
 lamps(jinbu,11.17,5,21,steel)
 for(let s of S){
  box(stone,s*64,3.978,0,2.83,4.46,26.21)
  box(steel,s*64,5.76,0,3.8,.83,29.84)
  for(let j=-4;j<=4;j++){
   let x=j*16
   beamTo(pearl,[x,7.37,0],[x,19.82,s*1.42],.469,.522)
   if(j===4)continue
   for(let k of S){
    beamTo(steel,[x+8,7.24,0],[x+8+8*k,19.79,s*1.42],.286,.34)
    bar(pearl,[x+8,12.94,0],[x+8+8*k,19.94,s*1.38],.16)
   }
   bar(steel,[x+8,7.26,0],[x+8,19.91,s*1.42],.135)
  }
  for(let j=-16;j<=16;j++){
   let x=j*4
   if(s<0)bar(steel,[x,19.79,-1.42],[x,19.79,1.42],.132)
   box(blue,x,6.83,s*15.463,1.27,.147,.042)
  }
  let curve=(x,k=0)=>[x,19.78-25.8*(1-cos(max(0,abs(x)-64)/25.8))+k,s*1.42]
  for(let j=-45;j<45;j++){
   let x=j*2
   beamTo(pearl,curve(x),curve(x+2),.94,1.17)
   for(let h of [-.46,.46])bar(pearl,curve(x,h),curve(x+2,h),.489,10)
   bar(blue,curve(x).map((v,k)=>k===2?v+s*.501:v),curve(x+2).map((v,k)=>k===2?v+s*.501:v),.066)
  }
  box(steel,0,7.68,s*.31,180,.924,.68)
  for(let t of S){
   box(steel,t*89.06,7.56,s*1.42,2.21,1.48,1.42)
   box(pearl,t*89.06,8.27,s*1.42,2.42,.13,1.62)
   box(iron,t*89.06,7.036,s*1.42,2.62,.21,1.79)
  }
  for(let k of S){
   bar(steel,[s*64,7.39,0],[s*78,16.15,k*1.39],.379)
   bar(pearl,[s*75,7.39,0],[s*84,12.18,k*1.39],.222)
  }
  box(steel,0,6.81,s*15.43,13.7,1.143,.35)
  label(g,'进  步  桥',0,6.82,s*15.639,7.86,1.06,s<0?PI:0,'#214675','#fff4d6')
 }
}
