import {Geo} from 'toronto/core/geo.ts'
import {pi,tau,cos,sin,mat,lamp,iron,pose,put,rod,label} from './scene.mjs'
// Coordinates relative to the plinth. Dial modelled in the local XY plane.
export function century(){
 const X=-64,Z=-101,Y=24.5,yaw=.58
 const g=put(new Geo(),pose(X,0,Z,yaw))
 const bronze=mat('9c6836',0,.61,.16,'e09b49'),brass=mat('deb15f',0,.62,.39,'ffa34f'),
  glow=mat('ffe6af',0,.33,1.34,'ffa445'),face=mat('fff8e6',0,.11,1.09,'ffeab6'),
  verdigris=mat('3d6565',0,.42,.16,'43726d'),steel=mat('506069',0,.66,.11,'9abbda'),
  rim=mat('b9c7bf',0,.61,.22,'fbd594'),ink=mat('141c21'),gem=mat('a73123',0,.4,.6,'f43f2c')
 const axis=(m,x,y,z,r,d,n=56)=>g.use(m).cylinder([x,y,z-d/2],[x,y,z+d/2],r,r,n,true)
 const ring=(m,x,y,z,r,w,n=72)=>g.use(m).tube(Array.from({length:n+1},(_,i)=>[x+r*sin(tau*i/n),y+r*cos(tau*i/n),z]),w,7,false)
 const tube=(m,P,r)=>g.use(m).tube(P,r,10,false)
 const gear=(x,y,r,z,n)=>{
  const P=(a,q,d=0)=>[x+r*q*sin(a),y+r*q*cos(a),z+d]
  ring(steel,x,y,z,r*.84,r*.113,n*2);ring(brass,x,y,z+.1*r,r*.86,r*.032,n*2)
  for(let i=0;i<n;i++){
   let a=tau*i/n
   rod(g,bronze,P(a,.91),P(a,1.033),r*2.02/n,6)
   if(i%4===0)rod(g,steel,P(a,.14),P(a+.08,.8),r*.081,6)
  }
  axis(iron,x,y,z,r*.25,r*.36,16);axis(brass,x,y,z+r*.2,r*.132,r*.15,12)
 }
 for(let [r,h,t,m] of [[10.2,2.1,.25,steel],[9.68,2.35,.24,rim],[9.23,2.59,.22,steel],[8.9,2.81,.12,glow],[8.86,2.93,.64,iron],[8.65,3.57,.18,brass],[7.95,3.75,.33,verdigris]])
  g.use(m).cylinder([0,h,0],[0,h+t,0],r,r,80,true)
 label(g,'世 纪 钟',0,3.26,8.89,3.21,.56,0,'#182730','#e6b676')
 // Splayed steel supports with bracing, fluted pump sleeves and exposed links.
 for(let k of [-1,1])for(let j of [-1,1]){
   let a=[k*5.1,4,j*2.23],b=[k*2.03,19,j*1.29]
   rod(g,iron,a,b,.79,12)
   rod(g,verdigris,[a[0]+k*.62,4,a[2]],[b[0]+k*.62,19,b[2]],.38,12)
   for(let h=0;h<=10;h+=2){
    let point=d=>[k*(5.1-d*.205),4+d,j*(2.23-d*.063)]
    rod(g,brass,point(h),point(h+.21),.89,12)
    rod(g,steel,point(h+.21),point(h+.39),.87,12)
    rod(g,bronze,point(h),[-k*(4.7-h*.205),6+h,j*(2.13-h*.063)],.12)
   }
   for(let i=0;i<6;i++){
    let x=k*(6.72-i*.4)
    rod(g,i%2?steel:brass,[x,4,j*3.34],[x,7+i*.86,j*3.34],.166)
    rod(g,rim,[x,6.83+i*.86,j*3.34],[x,7.1+i*.86,j*3.34],.207)
   }
 }
 for(let [x,y,r,z,n] of [[-2.17,8.6,3.77,4.08,40],[3.56,7.6,2.19,4.13,24],[2.1,12.12,2.55,3.57,28],[-4.25,13.67,1.87,3.57,20],[1,15.5,1.43,3.81,16],[-2.74,9.45,4.55,-3.52,48],[3.3,7.12,2.1,-3.66,24]])gear(x,y,r,z,n)
 for(let k of [-1,1])for(let i=0;i<36;i++){
  let h=i*.386
  let x=k*(7.28-h*.15)
  rod(g,steel,[x,h+4,-1.2],[x-.044*k,h+4.32,-1.2],.24,7)
  axis(brass,x,h+4,-.952,.13,.18,8)
 }
 // Double-sided chapter ring, bezels and individual strokes for the numerals.
 axis(iron,0,Y,0,7.28,2.42,112)
 for(let k of [-1,1]){
  axis(verdigris,0,Y,k*1.182,7.26,.27,112)
  axis(face,0,Y,k*1.34,5.476,.12,112)
  for(let [r,w,m] of [[7.20,.18,brass],[6.92,.06,glow],[5.56,.122,brass],[5.37,.065,ink],[4.91,.032,bronze],[3.68,.035,bronze],[.92,.084,brass]])
    ring(m,0,Y,k*1.422,r,w,104)
  for(let i=0;i<60;i++){
   const a=i*tau/60,at=(x,y,d)=>[k*(x*cos(a)+y*sin(a)),Y+y*cos(a)-x*sin(a),k*d]
   rod(g,ink,at(0,i%5?5.11:4.92,1.421),at(0,5.312,1.421),i%5?.027:.071,5)
   if(i%5){axis(brass,...at(0,7.03,1.43),.063,.134,6);continue}
   let str=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],up=i>=20&&i<=40?-1:1
   for(let j=0;j<str.length;j++){
    let x=(j-(str.length-1)/2)*.508
    const stroke=(l,r)=>rod(g,ink,at((x+l)*up,4.29+.48*up,1.428),at((x+r)*up,4.29-.48*up,1.428),.062,6)
    if(str[j]==='I')stroke(0,0)
    else if(str[j]==='V'){stroke(-.21,0);stroke(.21,0)}
    else {stroke(-.205,.205);stroke(.205,-.205)}
   }
   let [bx,by]=at(0,6.324,0)
   axis(bronze,bx,by,1.45*k,.736,.219,24)
   ring(brass,bx,by,k*1.591,.686,.053,24)
   // Engraved zodiac inlays, simplified as stamped gilt symbols.
   label(g,'♑♒♓♈♉♊♋♌♍♎♏♐'[i/5],bx,by,k*1.606,.958,.908,k===1?0:pi,'#a06b35','#ffdf94')
  }
  axis(brass,0,Y,k*1.73,.42,.85,26)
  axis(gem,0,Y,k*2.18,.262,.13,20)
 }
 // Black openwork hands. The main face indicates China Standard Time.
 for(let k of [-1,1])for(let [r,w,period,d,m] of [[3.16,.144,43200,1.63,ink],[4.73,.10,3600,1.794,ink],[4.95,.037,60,1.98,gem]]){
  let h=new Geo()
  rod(h,m,[0,-.94,0],[0,r,0],w,8)
  if(period>60)for(let j of [-1,1]){rod(h,m,[0,.36,0],[j*2*w,.72*r,0],w*.46);rod(h,m,[j*2*w,.72*r,0],[0,r,0],w*.46)}
  put(h,()=>{
    let a=tau*((Date.now()/1000+28800)%period)/period,c=cos(a),s=k*sin(a),M=pose(X+sin(yaw)*k*d,Y,Z+cos(yaw)*k*d,yaw)
    M[0]=cos(yaw)*c;M[1]=-s;M[2]=-sin(yaw)*c;M[4]=cos(yaw)*s;M[5]=c;M[6]=-sin(yaw)*s
    return M
  })
 }
 // Curved pierced steel arm, two outer flanges and a brass tension line.
 let P=[]
 for(let i=0;i<=96;i++){
  let t=i/96,h=1-t
  P.push([-9*h*h*h+3*8*h*h*t+3*15*h*t*t+6*t*t*t,11*h*h*h+3*11.6*h*h*t+3*33*h*t*t+38*t*t*t])
 }
 for(let z of [-.75,.75]){
  for(let k of [-1,1]){
   const curve=P.map(([x,y],i)=>[x+k*(.14+.75*sin(pi*i/96)),y,z])
   tube(steel,curve,.29);tube(brass,curve.map(([x,y])=>[x,y,z*1.38]),.076)
  }
  for(let i=4;i<94;i+=3){
   let [x,y]=P[i],[u,v]=P[i+3],w=.14+.76*sin(i*pi/96)
   rod(g,verdigris,[x-w,y,z],[u+w,v,z],.133);rod(g,steel,[x-w,y,z],[x+w,y,z],.11)
  }
 }
 let sx=5.94,sy=38.33
 for(let i=0;i<32;i++){
   let a=i*tau/32,r=i%2?2.22:3.31
   g.use(brass).cylinder([sx+sin(a),sy+cos(a),0],[sx+r*sin(a),sy+r*cos(a),0],.198,.013,6)
 }
 axis(glow,sx,sy,0,1.51,1.23);ring(brass,sx,sy,.63,1.34,.132)
 for(let j of [-1,1])for(let i=0;i<19;i++){
   let a=(-.87+i*.082)*pi,b=a+.082*pi
   const f=q=>[-8.96+1.91*cos(q),12.34+1.91*sin(q),j*.19]
   g.use(brass).cylinder(f(a),f(b),.06+.57*sin(i/19*pi),.06+.57*sin((i+1)/19*pi),9)
 }
}
