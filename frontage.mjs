// Riverward elevation. Units are metres in the Yongle Bridge grid.
// The quarters and roof pitches are visual estimates from oblique aerial views.
import {Geo} from 'toronto/core/geo.ts'
import {Face,slab,arch,sheet,archivolt} from 'toronto/models/landmarks/kit.ts'
import {pi,cos,sin,mat,gold,lamp,iron,glass,pose,put,fixed,label,rod} from './scene.mjs'

export function clockBlock(){
 const g=fixed,ashlar=mat('d1b793',8,.025,.087,'ffa552'),ivory=mat('f1e1c6',0,.08,.21,'ffc178'),copper=mat('526871',0,.42),slate=mat('303841',0,.25)
 const shade=mat('7b6857'),oak=mat('583b30',7),light=mat('ffe6b2',0,.15,1.24,'ffc264')
 const panes=[mat('243342',2,.11,.37,'ffa23d'),mat('213045',2,.32,.052,'ffb779'),mat('333838',2,.22,.18,'ffd279')]
 g.use(ashlar).box(157,13,-86,107,22,82)
 for(let [y,h,d,m] of [[2.42,.84,2,shade],[7.67,.68,1.68,ivory],[8.08,.16,1.73,light],[12.8,.4,1,ivory],[17.65,.4,1,ivory],[22.61,.66,1.4,ivory],[23.1,.28,1.7,light],[24.7,2.5,0,slate]]){
  g.use(m).box(157,y,-86,107+d,h,82+d)
 }
 const wall=(f,n)=>{
  const b=f.len/n
  for(let i=0;i<n;i++){
   const c=(i+.5)*b,t=b*.37
   const panel=(m,w,y,h,d=.19)=>slab(g.use(m),f,c-w/2,y-h/2,c+w/2,y+h/2,0,d)
   for(let j=0;j<4;j++){
    const y=[4.7,10.5,15.33,20.11][j],w=j===0?t:t*.78,h=j===0?1.98:1.76
    const m=panes[(i*97+j*68+Math.floor(i/5))%3]
    if(j===3||j===0){
     const spring=y+h-w
     sheet(g.use(m),f,arch(c-w,y-h,c+w,spring),[],.17)
     archivolt(g.use(ivory),f,c,spring,w,.24,.31,10,y-h,true)
     panel(oak,2*w,spring,.091,.25)
     for(let a of [-pi/4,pi/4])rod(g,oak,f.p(c,spring,.205),f.p(c+w*sin(a),spring+w*cos(a),.205),.039)
     panel(ivory,.35,y+h,.43,.51)
    }else{
     panel(ivory,w*2+.39,y,h*2+.38,.1)
     panel(m,w*2,y,h*2)
     panel(oak,2*w,y+h*.37,.09,.26)
    }
    panel(oak,.092,y,h*2,.24)
    panel(ivory,w*2+.7,y-h-.11,.21,.43)
   }
   let a=i*b
   slab(g.use(ivory),f,a-.28,2,a+.28,22.7,0,.63)
   for(let y of [2.4,7.2,8.55,22.12])slab(g.use(ivory),f,a-.49,y-.16,a+.49,y+.16,0,.78)
   if(i%3===0)slab(g.use(light),f,a-.1,8.7,a+.1,22,0,.66)
   // Mansard and its lead dormers
   let u=i*b,v=u+b
   g.use(slate).quad(f.p(u,23.28,.73),f.p(v,23.28,.73),f.p(v,26.59,-1.6),f.p(u,26.59,-1.6))
   rod(g,copper,f.p(u,23.28,.86),f.p(u,26.61,-1.5),.07)
   slab(g.use(ivory),f,c-.86,23.42,c+.86,25.1,-1.8,.56)
   panel(glass,1.25,24.23,1.39,.6)
   panel(ivory,.14,24.23,1.39,.65)
   slab(g.use(slate),f,c-1.04,25.1,c+1.04,25.33,-1.8,.86)
  }
 }
 wall(Face.from(103.5,-127,103.5,-45),16)
 wall(Face.from(103.5,-45,210.5,-45),21)
 label(g,'聚 源 商 业 广 场',134,17.45,-43.79,30,3.75,0,'#423c38')
 function turret(x,z,big){
  const b=put(new Geo(),pose(x,0,z)),h=big?34:26.8,r=big?5.45:4.72
  b.use(ashlar).box(0,h/2+1,0,2*r,h-2,2*r)
  for(let y of [2.5,7.82,13,18,23,h-.42,h+.27]){
   b.use(ivory).box(0,y,0,2*r+1.04,.56,2*r+1.04)
   b.use(light).box(0,y+.32,0,2*r+.96,.085,2*r+.96)
  }
  for(let i=0;i<4;i++){
   let a=i*pi/2,f=new Face([r*sin(a),0,r*cos(a)],cos(a),-sin(a),2*r)
   for(let u of [1-r,r-1]){
    slab(b.use(ivory),f,u-.42,2,u+.42,h,0,.55)
    slab(b.use(light),f,u-.087,8,u+.087,h-.67,0,.59)
   }
   for(let y of [2.35,8.29,13.25,18.22]){
    for(let u of [-1.53,0,1.53]){
     slab(b.use(panes[i%3]),f,u-.61,y,u+.61,y+3.61,0,.216)
     slab(b.use(oak),f,u-.62,y+2.46,u+.62,y+2.56,0,.26)
    }
   }
   if(big){
    const p=(theta,r,d)=>f.p(r*sin(theta),28.38+r*cos(theta),d)
    for(let [depth,radius,m] of [[.35,3.47,ivory],[.52,3.11,slate],[.63,2.95,gold],[.7,2.76,light]]){
     b.use(m).cylinder(f.p(0,28.38,.05),f.p(0,28.38,depth),radius,radius,48,true)
    }
    for(let j=0;j<60;j++)rod(b,iron,p(j*pi/30,j%5?2.46:2.02,.72),p(j*pi/30,2.62,.72),j%5?.041:.107,6)
    for(let [angle,l] of [[-pi*.31,1.47],[pi/3,2.2]])rod(b,iron,p(angle,-.33,.8),p(angle,l,.8),.119)
    rod(b,iron,f.p(0,28.38,.76),f.p(0,28.38,.98),.24,18)
   }else for(let j=-2;j<=2;j++)slab(b.use(slate),f,j-.28,h-2.74,j+.28,h-.99,0,.25)
   let path=[[r+.8,h+.55],[r-.19,h+1.52],[r*.6,h+4.6],[r*.36,h+5.2],[0,h+6.18]]
   for(let k=1;k<path.length;k++){
    let [w,y]=path[k-1],[v,t]=path[k]
    const p=(u,y)=>f.p(u,y,Math.abs(u)-r)
    b.use(big?copper:slate).quad(p(-w,y),p(w,y),p(v,t),p(-v,t))
    rod(b,gold,p(-w,y),p(-v,t),.091)
   }
  }
  if(big){
   b.use(slate).lathe(0,0,[[1.83,h+5.2],[1.83,h+5.87],[1.1,h+6.1],[1.1,h+8.2],[1.63,h+8.32],[.38,h+10.26],[.05,h+12.8]],8)
   rod(b,light,[0,h+6.34,0],[0,h+8,0],1.16,8)
  }
 }
 turret(104.7,-47.45,true)
 for(let [x,z] of [[105,-86],[105,-125.7],[159,-46],[205,-46]])turret(x,z,false)
}
