import {Geo} from 'toronto/core/geo.ts'
import {Face,arch,sheet,archivolt,skirt,slab,beam} from 'toronto/models/landmarks/kit.ts'
import {local,bankZ} from './banks.mjs'
import {mat,pose,put,rod} from './scene.mjs'

// Street character references, not surveyed building footprints.
// https://rwtj.tjl.tj.cn/pic/index/type2/69.html
// https://rwtj.tjl.tj.cn/pic/view/type2/75/id/247.html
// Coordinates in this mesh are (-u, y, -v) relative to the bridge axis.
export function hinterland(){
 const {PI,sin,cos,floor,hypot,round}=Math,tau=PI*2,both=[-1,1]
 const g=put(new Geo(),pose(0,0,0,PI+.58)),y0=2.1
 const granite=mat('b3aa99',8,.01,.12,'ffbb79'),ivory=mat('eee4d1',0,.02,.31,'ffc377'),buff=mat('d9c8ac',8,.01,.19,'ffc073')
 const grey=mat('71675e'),caramel=mat('c1926b',8,.02,.13,'ffaa66'),brick=mat('944e3a',8,.01,.107,'ff853f')
 const dark=mat('373e44',0,.43),zinc=mat('647d73',0,.33,.131,'65a895'),cap=mat('743321')
 const warm=mat('ead6aa',0,.19,1.47,'ffb954'),copper=mat('bb8044',0,.5,.439,'ffb046')
 const panes=[mat('354453',2,.16),mat('455864',2,.14,.57,'ffb465'),mat('29414b',2,.17,.133,'ffcb88'),mat('324451',2,.18,.88,'ffe0a6')]
 const roofs=['9a4935','873629','ba5836','8e4739','ab583b','7c4235'].map(c=>mat(c,0,.07))
 const walls=['cdb99e','d8c6ad','ad8567','9c644d','b28260','dbc6a5','af9678'].map(c=>mat(c,5))
 const street=mat('505154',4),pave=mat('ac9e8c',3),mark=mat('e3ce94')
 function plane(f,m,u,b,w,h,d){
  g.use(m).quad(f.p(u-w/2,b,d),f.p(u+w/2,b,d),f.p(u+w/2,b+h,d),f.p(u-w/2,b+h,d))
 }
 const slabFace=(f,m,u,b,w,h,d)=>slab(g.use(m),f,u-w/2,b,u+w/2,b+h,0,d)
 function hip(x,z,y,w,d,h,m,lit=false){
  const ring=t=>[x-w+t,z+d-t,x+w-t,z+d-t,x+w-t,z-d+t,x-w+t,z-d+t]
  const t=Math.min(w*.78,d*.79,h*1.55)
  skirt(g.use(m),ring(0),y,ring(t),y+h)
  g.use(m).box(x,y+h-.047,z,2*(w-t),.105,2*(d-t))
  if(lit){
   for(const k of both){
    for(const s of both)beam(g.use(copper),[x+s*w,y+.035,z+k*d],[x+s*(w-t),y+h+.055,z+k*(d-t)],.146)
    g.use(warm).box(x,y+h+.076,z+k*(d-t),2*(w-t),.086,.094)
    for(let j=1;j<2*w;j++){
     let u=x-w+j
     beam(g.use(cap),[u,y+.058,z+k*d],[x+(u-x)*(w-t)/w,y+h+.071,z+k*(d-t)],.076)
    }
    for(let a=-2;a<=2;a++){
     const u=x+a*w*.298
     g.use(ivory).box(u,y+1.142,z+k*(d-2.011),2.168,2.291,3.112)
     g.use(panes[0]).box(u,y+1.099,z+k*(d-.405),1.679,1.79,.128)
     g.use(dark).box(u,y+2.331,z+k*(d-1.719),2.439,.217,3.339)
    }
   }
  }
 }
 function cupola(x,z,h,r){
  const spin=(m,a,b,R,T=R)=>g.use(m).cylinder([x,a,z],[x,b,z],R,T,20)
  spin(buff,2.105,h+2.462,r)
  for(const y of [3,8.63,h-1.042,h+2.097]){
   spin(ivory,y,y+.438,r+.44)
   spin(warm,y+.439,y+.514,r+.492)
  }
  for(let i=0;i<10;i++){
   const a=tau*i/10,b=tau*(i+1)/10
   const f=Face.from(x+r*sin(a),z+r*cos(a),x+r*sin(b),z+r*cos(b)),w=f.len
   sheet(g.use(panes[(i+1)%4]),f,arch(w*.224,3.526,w*.776,6.184,w*.276,9),[],.376)
   archivolt(g.use(ivory),f,w*.5,6.184,w*.276,.177,.524,9,3.521,true)
   plane(f,dark,w*.5,3.526,.093,3.609,.408)
   plane(f,dark,w*.5,6.182,w*.55,.12,.422)
   for(let j=0;j<3;j++){
    const y=9.9+j*(h-11.1)/3
    plane(f,panes[(i*3+j)%4],w/2,y,w*.682,(h-11.7)/3-.701,.41)
    plane(f,ivory,w/2,y,.088,(h-11.7)/3-.701,.451)
   }
   g.use(ivory).cylinder(f.p(0,8.961,.146),f.p(0,h-1,.146),.198,.174,8)
  }
  const prof=[[r+ .15,h+2.62],[r,h+3.92],[r*.891,h+5.549],[r*.678,h+7.323],[r*.297,h+8.424],[.26,h+8.641]]
  g.use(zinc).lathe(x,z,prof,32)
  for(let j=0;j<16;j++)g.use(j%2?copper:warm).tube(prof.map(([R,Y])=>[x+sin(j*PI/8)*R,Y,z+cos(j*PI/8)*R]),.068,5,false)
  spin(copper,h+8.619,h+9.626,.607,.476)
  spin(dark,h+9.604,h+12.601,.216,.036)
  g.use(warm).ellipsoid([x,h+9.864,z],[.428,.477,.428],8,5)
 }
 function building(x,v,w,d,h,m,style){
  const z=-v,hotel=style==='hotel',bank=style==='bank'
  const W=w/2,Z=z-d/2
  g.use(m).box(x,(h+y0)/2,Z,w,h-y0,d)
  for(const [y,dy,r,c] of [[2.197,.914,.448,granite],[8.025,.456,.424,ivory],[8.461,.122,.47,warm],[h-1.616,.193,.31,ivory],[h-.7,.701,.641,ivory],[h+.007,.126,.706,warm]]){
   g.use(c).box(x,y+dy/2,Z,w+r*2,dy,d+r*2)
  }
  const faces=Face.ring([x-W,z,x+W,z,x+W,z-d,x-W,z-d])
  for(let i=0;i<4;i++){
   const f=faces[i],main=i===0||(hotel&&i===3)
   const n=round(f.len/(main?4.614:5.482)),span=f.len/n
   const floors=round((h-9)/4.17),dy=(h-10.04)/floors
   if(main){
    for(let j=0;j<4*n;j++)slabFace(f,ivory,(j+.5)*span/4,h-1.136,.329,.362,.424)
    for(let j=0;j<=n;j++){
     const u=j*span
     for(let a=0;a<7;a++)slabFace(f,granite,u,3.197+a*.651,.782,.624,.249)
     if(j!==0&&j!==n)slabFace(f,warm,u,8.854,.143,h-10.837,.302)
    }
   }
   for(let j=0;j<n;j++){
    const u=(j+.5)*span,b=span*.566
    const pane=panes[(i+j+2)%4]
    if(main){
     sheet(g.use(pane),f,arch(u-b/2,3.17,u+b/2,6.137,b/2,9),[],.048)
     archivolt(g.use(ivory),f,u,6.137,b/2,.213,.176,9,3.17,true)
     slabFace(f,ivory,u,6.049+b/2,.429,.428,.301)
     plane(f,dark,u,3.168,.069,3.523,.102)
     plane(f,dark,u,6.033,b,.13,.119)
     if(j>0)slabFace(f,ivory,j*span,8.665,.453,h-10.32,.271)
    }else plane(f,pane,u,3.173,b,4.111,.032)
    for(let k=0;k<floors;k++){
     const y=9.13+k*dy,W=b*.783,H=dy-.886
     plane(f,panes[(3*j+k*3+i)%4],u,y,W,H,.057)
     plane(f,dark,u,y,.086,H,.081)
     plane(f,dark,u,y+H*.674,W,.086,.096)
     if(main){
      // A shallow iron balcony with returned balusters casts separate
      // silhouettes against the illuminated hotel windows.
      if(!bank&&!(k%2)&&j%3===1){
       const y1=y-.32
       slabFace(f,buff,u,y1,W+.691,.186,.936)
       slabFace(f,dark,u,y1+1.086,W+.739,.067,.989)
       for(let m=-4;m<=4;m++)plane(f,dark,u+m*(W+.593)/8,y1+.143,.061,.978,.889)
      }
      slabFace(f,ivory,u,y-.188,W+.449,.177,.284)
      for(const s of both)plane(f,ivory,u+s*(W/2+.08),y,.145,H,.083)
      if(!k||j%3===1){
       slabFace(f,buff,u,y+H+.04,W+.474,.171,.278)
       g.use(ivory).face3(f.p(u-W/2-.211,y+H+.211,.168),f.p(u+W/2+.211,y+H+.211,.168),f.p(u,y+H+.647,.168))
      }
     }
    }
   }
  }
  if(bank){
   const wide=w*.302,front=z+3.081
   for(let j=0;j<6;j++){
    const u=x+(j/5-.5)*wide*1.752
    g.use(ivory).lathe(u,front,[[1.061,3.5],[1.061,3.771],[.791,4.158],[.637,h-3.249],[.964,h-2.859],[1.086,h-2.462]],12)
    for(let k=0;k<6;k++){
     const a=PI*k/5
     rod(g,k===2?warm:buff,[u+cos(a)*.791,4.149,front+sin(a)*.791],[u+cos(a)*.648,h-3.169,front+sin(a)*.648],.041,4)
    }
    g.use(ivory).box(u,h-2.272,front,2.368,.498,2.36)
   }
   for(let j=0;j<8;j++)g.use(granite).box(x,2.182+j*.177,z+3.217-j*.147,2*wide+.21,.187,6.41-.295*j)
   g.use(buff).box(x,h-1.085,z+2.403,wide*2.071,2.076,4.837)
   const a=[x-wide-1,h,z+4.878],b=[x+wide+1,h,z+4.878],c=[x,h+4.882,z+4.878]
   g.use(ivory).face3(a,b,c)
   for(const q of [a,b]){
    beam(g.use(warm),q,c,.304)
    g.use(cap).quad(q,c,[x,c[1],z-8.83],[q[0],h,z-8.83])
   }
   g.use(copper).cylinder([x,h+1.966,z+4.88],[x,h+1.966,z+5.014],1.244,1.244,16)
   g.use(granite).box(x,h+.185,Z,w-4,.279,d-4)
   g.use(grey).box(x,h+1.166,Z-3,w*.482,2.014,d*.368)
   for(let j=-3;j<=3;j++){
    const X=x+j*w*.062
    g.use(panes[1]).box(X,h+2.348,Z-3,2.329,.493,d*.325)
    g.use(dark).box(X,h+2.655,Z-3,.139,.159,d*.332)
   }
  }else{
   hip(x,Z,h+.153,W+.444,d*.5+.444,5.036,hotel?dark:roofs[floor(x)%6],true)
   if(hotel){
    cupola(x-W+5.31,z-4.564,h,6.735)
    g.use(dark).box(x,7.439,z+1.641,12.771,.322,3.41)
    g.use(warm).box(x,7.441,z+3.373,12.871,.142,.112)
    for(let k of both)rod(g,dark,[x+k*5.461,2.106,z+2.877],[x+k*5.461,7.414,z+2.877],.112)
   }
  }
 }
 building(69,96,47,46,28.1,buff,'hotel')
 building(136,102,53,38,21.3,granite,'bank')
 building(208,95,66,43,24.4,brick,'hall')
 building(282,100,49,40,18.9,buff,'bank')
 // This corner now faces the eastern turning head of Dagu Bridge.
 building(339,94,31,47,22.4,caramel,'hotel')
 building(537,88,56,44,24.3,buff,'hall')
 // Reserve the bridge approach, the two high-rise sites and the river edge.
 function fits(x,v,r=0){
  const [a,b]=local(-x,v)
  return x>14+r&&a>-430+r&&a<80-r&&b<510-r&&b-bankZ(1,a)>42+r*1.46
    &&hypot(a+310,b-336)>50+r&&hypot(a+131,b-400)>50+r
    &&hypot(a+266,b-282)>24+r
 }
 let seed=48251
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<16;i++)for(let j=0;j<12;j++){
  const x=41+i*38.53,v=172+j*33.89,w=10.66+rand()*4.149,d=8.518+rand()*3.24
  if(!fits(x,v,hypot(w,d)+.983))continue
  const h=9.248+rand()*9.517
  g.use(walls[floor(rand()*walls.length)]).box(x,(h+2)/2,-v,w*2,h-2,d*2)
  g.use(ivory).box(x,h,-v,w*2+.601,.416,d*2+.601)
  hip(x,-v,h+.21,w+.493,d+.493,2.933+rand()*2.878,roofs[floor(rand()*6)])
  if(rand()>.497)g.use(brick).box(x-w*.497,h+2.369,-v+d*.366,1.427,6.348,1.476)
 }
 function streetRun(x,v,along){
  let n=0
  const emit=(a,b)=>{
   if(b<=a)return
   const center=(b+a)/2,r=b-a
   const X=x+(along?center:0),Z=-v-(along?0:center)
   for(let [m,w,y] of [[pave,10.836,2.116],[street,7.71,2.139],[mark,.113,2.167]])g.use(m).box(X,y+(along?.004:0),Z,along?r:w,.019,along?w:r)
  }
  for(let t=0;t<=600;t+=3){
   if(t!==600&&fits(x+(along?t:0),v+(along?0:t),8.7))continue
   emit(n,t)
   n=t+3
  }
 }
 for(let j=0;j<10;j++)streetRun(0,155.055+j*33.89,true)
 for(let i=0;i<15;i++)streetRun(60.265+i*38.53,153,false)
 for(let x of [102,170,249,318,392,494])streetRunShort(x)
 // Bridge-side esplanade: planted tubs and small bronze lamps are
 // behind the public river walk and stay outside the clearance zones.
 for(let x=44;x<390;x+=8){
  if(!fits(x,87,2.5))continue
  const z=-87
  g.use(granite).box(x,2.466,z,3.811,.7,1.52)
  g.use(mat('526941',4)).bevelBox(x,3.061,z,3.634,.627,1.337,.167)
  if(x%16!==12)continue
  g.use(dark).lathe(x,z,[[.29,2.19],[.243,3.643],[.1,3.891],[.071,6.606],[.237,6.774]],7)
  g.use(warm).lathe(x,z,[[.185,6.774],[.307,7.196],[.239,7.521]],7)
  g.use(dark).lathe(x,z,[[.351,7.521],[.084,7.702],[.033,7.846]],7)
 }
 function streetRunShort(x){
  if(!fits(x,109,7)||!fits(x,140,7))return
  g.use(street).box(x,2.139,-123,7.384,.019,64)
  g.use(mark).box(x,2.166,-123,.102,.019,64)
 }
}
