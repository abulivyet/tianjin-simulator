import {Geo} from 'toronto/core/geo.ts'
import {mat,rod,label,pi,tau,cos,sin} from './scene.mjs'

// Original low-profile river launch. Local -Z is the bow, Y=0 the waterline.
// The clear foredeck at -9 m is also the eye point for the boat ride.
export function launch(){
 const g=new Geo()
 const white=mat('f6f6f1',0,.18,.19,'ffefcd'),enamel=mat('cfdeea',0,.26),
   blue=mat('134783',0,.25,.23,'246dce'),sky=mat('1ba1bf',0,.23,.56,'23c5ff'),
   rubber=mat('162632'),chrome=mat('b8c7d0',0,.64),teak=mat('b9855d',7),
   amber=mat('ffdc9f',0,.12,1.96,'ffac52'),red=mat('ee451c',0,.14,.21,'ff4714'),
   pane=mat('17527a',2,.33,.6,'ffd598'),roofGlass=mat('1a4667',2,.32,.32,'ffe3bd'),
   deep=mat('0d3254',2,.36,.26,'ffae61')
 // Stations of the hull: fore/aft, half beam, deck shear.
 const loft=[[-12,.085,.558],[-11.71,.941,.48],[-11.28,1.685,.401],[-10.62,2.221,.32],
   [-9.73,2.668,.207],[-8.52,2.95,.106],[-7,3.057,.031],[-5,3.08,0],[0,3.08,0],
   [4,3.08,0],[7.7,3.08,.033],[10,3.029,.098],[11.31,2.869,.141],[11.83,2.472,.15],[12,1.99,.15]]
 const line=(s,h,b,scale=1,rise=1)=>loft.map(([z,x,y])=>[s*x*b,h+y*rise,z*scale])
 function strip(a,b,m,flip=false){
  for(let j=1;j<a.length;j++){
   g.use(m)
   if(flip)g.quad(a[j-1],a[j],b[j],b[j-1])
   else g.quad(a[j-1],b[j-1],b[j],a[j])
  }
 }
 const loop=(...p)=>[...line(1,...p),...line(-1,...p).reverse(),line(1,...p)[0]]
 const chine=loop(-.68,.751,.916,.16),water=loop(.128,.945,.965,.28),
   rail=loop(.887,1,.994,.94),deck=loop(1.18,.998),top=loop(1.238,.974)
 strip(chine,water,blue)
 strip(water,rail,white)
 strip(rail,deck,white)
 strip(deck,top,enamel)
 strip(line(1,1.238,.974),line(-1,1.238,.974),white)
 g.use(rubber).tube(rail,.046,6,false)
 g.use(amber).tube(loop(1.129,1.001,.999),.024,5,false)
 g.use(white).tube(top,.046,6,false)
 // Two wave stripes follow the flare of the hull rather than a flat decal.
 const ribbon=t=>water.map(([x,y,z],i)=>{
   const v=rail[i],k=.255+.139*sin(z*.39)+.081*sin(z*.172)+t
   return [x+(v[0]-x)*k+Math.sign(x)*.018,y+(v[1]-y)*k,z+(v[2]-z)*k+Math.sign(z)*.024]
 })
 strip(ribbon(0),ribbon(.246),blue)
 strip(ribbon(.286),ribbon(.366),sky)
 // Saloon sections roll over into a continuous roof, raking aft at the bow.
 const sections=[[-8.054,1.56,1.62],[-7.873,2.138,1.61],[-7.338,2.599,1.43],
   [-6.265,2.789,1.13],[-4.949,2.831,.79],[-3.51,2.831,.51],[-2.05,2.831,.16],
   [-.56,2.831,0],[.94,2.831,0],[2.44,2.831,0],[3.94,2.831,0],[5.44,2.831,0],
   [6.94,2.831,0],[8.44,2.802,-.17],[9.68,2.674,-.42],[10.058,2.147,-.493]]
 const cross=[[.995,.968],[1,1.582],[1.004,1.801],[1.001,1.878],[.966,2.989],[.935,3.309],
   [.856,3.541],[.713,3.679],[.451,3.769],[0,3.816]]
 function frame(i,s){
  const [z,w,rake]=sections[i]
  return cross.map(([u,y],j)=>{
   const v=(y-1.217)/2.599
   return [u*w*s,y+.118*v*cos(z*.194)+.142*(1-v),z+v*rake]
  })
 }
 const seam=mat('6394ae',0,.42)
 for(let s of [-1,1]){
  for(let i=0;i<sections.length;i++){
   const a=frame(i,s)
   if(i>0){
    const b=frame(i-1,s)
    const materials=[white,white,blue,i<4?deep:pane,i<4?deep:pane,roofGlass,white,white,roofGlass]
    for(let j=0;j<9;j++)strip(b.slice(j,j+2),a.slice(j,j+2),materials[j],s>0)
   }
   g.use(i===3||i===13?white:chrome).tube(a.slice(2,8),i===3||i===13?.089:.034,6,false)
   g.use(seam).tube(a.slice(7),.022,5,false)
  }
  for(let [index,m,r] of [[2,chrome,.032],[3,amber,.021],[5,deep,.04],[6,amber,.032],[8,white,.053]]){
   g.use(m).tube(sections.map((_,i)=>frame(i,s)[index]),r,6,false)
  }
  const end=s>0?sections.length-1:0
  // A raked windshield and a flat transom with separate boarding gate.
  const exterior=frame(end,1).slice(1,7)
  const left=exterior.map(([x,y,z])=>[-x,y,z])
  for(let j=0;j<5;j++)strip(left.slice(j,j+2),exterior.slice(j,j+2),[white,blue,pane,pane,deep][j],s<0)
  for(let k of [-1,0,1])g.use(chrome).tube(exterior.slice(2).map(([x,y,z])=>[k*x*.55,y,z]),.036,6,false)
  const crown=frame(end,1).slice(6)
  for(let j=1;j<crown.length;j++)for(let k of [-1,1]){
   const [x,y,z]=crown[j-1],[u,v,w]=crown[j],middle=[0,crown[0][1],crown[0][2]]
   if(k===s)g.use(white).face3(middle,[k*x,y,z],[k*u,v,w])
   else g.use(white).face3(middle,[k*u,v,w],[k*x,y,z])
  }
  let [w,y,z]=exterior[0]
  g.use(white).box(0,1.43,z,.1+2*w,.362,.142)
  // Slim handrails leave the forward view open.
  let deckEdge=line(s,1.241,.926)
  for(let path of [deckEdge.slice(0,7),deckEdge.slice(11)]){
   for(let [x,y,z] of path)rod(g,chrome,[x,y,z],[x,y+.746,z],.024,6)
   for(let h of [.39,.746])g.use(chrome).tube(path.map(([x,y,z])=>[x,y+h,z]),h>.5?.036:.017,6,false)
  }
  for(let z of [-9.5,10.94]){
   const x=1.995*s,h=z<0?1.477:1.38
   g.use(rubber).box(x,h,z,.331,.1,.622)
   for(let t of [-.157,.157])g.use(chrome).cylinder([x,h,z+t],[x,h+.227,z+t],.069,.084,8)
   g.use(chrome).box(x,h+.232,z,.132,.095,.616)
  }
  for(let z of [-5.92,5.11,9.123]){
   g.use(rubber).cylinder([s*3.02,.484,z],[s*3.042,1.104,z],.086,.082,9)
   rod(g,chrome,[s*3.065,1.103,z],[s*2.972,1.254,z],.022)
  }
  // A dark blue nameplate with cream fleet number, and a red stern logo.
  g.use(blue).bevelBox(s*2.816,1.586,-2.782,.134,.516,3.62,.042)
  label(g,'海河观光 19',s*2.897,1.586,-2.782,3.54,.446,s*pi/2,'#113b69','#fff9e3')
  const stripe=s>0?'2eeda5':'ff4617'
  g.use(mat(stripe,0,.11,2.02)).ellipsoid([s*2.467,3.575,-4.701],[.076,.087,.124],8,5)
  // Life rings, four reflective bands and two short brackets.
  for(let z of [7.569,-4.932]){
   let point=(a,r)=>[s*2.925,1.978+r*cos(a),z+r*sin(a)]
   g.use(red).tube(Array.from({length:25},(_,i)=>point(i*tau/24,.292)),.067,7,false)
   for(let i=0;i<4;i++){
    const a=i*pi/2+pi/4
    g.use(white).tube([point(a-.183,.292),point(a,.292),point(a+.183,.292)],.071,7,false)
   }
   for(let k of [-1,1])g.use(chrome).box(s*2.86,2.213,z+k*.176,.225,.052,.043)
  }
 }
 for(let k of [-1,1])rod(g,chrome,[k*1.864,1.398,11.86],[k*1.864,2.126,11.86],.033)
 for(let y of [1.766,2.126])rod(g,chrome,[-1.864,y,11.86],[1.864,y,11.86],.029)
 g.use(blue).bevelBox(0,2.696,9.94,3.63,.724,.251,.06)
 label(g,'海 河 游 船',0,2.696,10.079,3.489,.622,0,'#81251c')
 g.use(white).bevelBox(0,4.011,3.982,1.783,.289,1.351,.119)
 for(let i=-3;i<=3;i++)g.use(rubber).box(i*.191,4.16,3.982,.121,.016,1.042)
 g.use(chrome).cylinder([0,3.938,-2.846],[0,4.207,-2.846],.052,.04,8)
 g.use(amber).ellipsoid([0,4.24,-2.846],[.079,.081,.075],8,5)
 return g
}
