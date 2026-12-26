import {Geo} from 'toronto/core/geo.ts'
import {Face,beam,boss,slab} from 'toronto/models/landmarks/kit.ts'
import {mat,pose,put,label,rod} from './scene.mjs'

// Coordinates relative to the centre of the entrance at (262, -293).
// The Y plan and 40 m rotunda follow the architects' account.
// https://www.tadi.net.cn/zuopin/p-6CF148.html
export function station(){
 const X=262,Z=-293,g=put(new Geo(),pose(X,0,Z))
 const {PI,sin,cos}=Math,tau=PI*2,sides=[-1,1]
 const stone=mat('c4bbae',8,.08,.24,'ffc27a'),silver=mat('c4c5bf',0,.38,.16,'ffcd93'),ash=mat('928979',8,.15,.16,'fdb378')
 const warm=mat('ffe8ae',0,.12,1.38,'ffae46'),white=mat('fff7e9',0,.16,1.21,'fff0cb')
 const edge=mat('a47747',0,.4,.47,'f78221'),ink=mat('151d22'),bronze=mat('54483e',0,.33)
 const glass=mat('15303c',2,.24,.075,'ffc160'),steel=mat('36434b',0,.42),grille=mat('6a726c',0,.32)
 const red=mat('ee1711',0,.12,1.74,'ff1506'),darkRed=mat('76231f',0,.25),blue=mat('133867')
 const panes=['263b43','334c52','1f3746','1b2f35','3a5256','283e42'].map((c,i)=>mat(c,2,.21,i===2?.37:.094,'ffcf80'))
 const fin=mat('adb4b2',0,.38,.14,'ffcb90'),shade=mat('222e32',0,.23)
 const smoked=['1b313e','1c3746','203748','263e4e'].map((c,i)=>mat(c,0,.33,i===1?.21:.055,'ffcd80'))
 const bar=(m,a,b,w,h=w)=>beam(g.use(m),a,b,w,h)
 const cap=(m,y,h,r,z=-32)=>g.use(m).cylinder([0,y,z],[0,y+h,z],r,r,72)
 const ring=(m,y,r,t)=>g.use(m).lathe(0,-32,[[r-.48,y-t],[r,y-t],[r,y+t],[r-.48,y+t]],80)
 const radial=(a,y,r)=>[sin(a)*r,y,cos(a)*r-32]
 const wall=(m,f,l,b,r,t,d,e)=>slab(g.use(m),f,l,b,r,t,d,e)

 // Rotunda, narrow drum windows and crown, four projecting clock cases.
 cap(stone,2.09,24.3,20)
 cap(ash,25.69,3.88,10.44)
 cap(stone,29,35.2,8.22)
 for(let [y,r] of [[26.65,11.28],[28.94,10.42],[30.5,9.25],[41,8.65],[43.57,8.8],[56.5,8.7],[60.3,8.82],[64.28,8.62]]){
  ring(silver,y,r,.29);ring(warm,y-.26,r+.02,.071)
 }
 for(let j=0;j<48;j++){
  const a=tau*j/48
  for(let [b,t] of [[30.72,40.74],[57,60.03],[60.56,64.13]]){
   bar(j%4===0?bronze:glass,radial(a,b,8.16),radial(a,t,8.16),.69)
   rod(g,j%2?edge:silver,radial(a+.065,b,8.29),radial(a+.065,t,8.29),.124,6)
  }
  if(j%3===0)rod(g,edge,radial(a,43.7,8.22),radial(a,56.31,8.22),.113,7)
 }
 // Two shared meshes. Keep each face clockwise in its own local plane.
 const hands=[[43200,.73,2.69,.37],[3600,.9,3.81,.246]].map(([period,d,r,w])=>{
  const h=new Geo()
  h.use(ink).box(0,(r-.45)/2,0,w,r+.45,.106)
  return {h,period,d}
 })
 for(let j=0;j<4;j++){
  const a=j*PI/2,f=new Face(radial(a,50,8.31),cos(a),-sin(a),10)
  const disk=(m,r,d,e)=>g.use(m).cylinder(f.p(0,0,d),f.p(0,0,e),r,r,72)
  disk(bronze,5.13,-1.91,.19);disk(silver,4.95,.17,.36);disk(ink,4.68,.31,.45)
  disk(white,4.5,.43,.54)
  const pt=(a,r,d)=>f.p(r*sin(a),r*cos(a),d)
  for(let i=0;i<60;i++){
   let bold=i%5===0
   bar(ink,pt(i*tau/60,bold?3.35:3.92,.591),pt(i*tau/60,4.26,.591),bold?.242:.086,bold?.242:.086)
  }
  for(const {h,period,d} of hands){
   const [x,y,z]=f.p(0,0,d)
   const m=pose(X+x,y,Z+z,a)
   put(h,()=>{
    const angle=tau*((Date.now()/1000+28800)%period)/period,c=cos(angle),s=sin(angle)
    m[0]=f.ux*c;m[1]=-s;m[2]=f.uz*c
    m[4]=f.ux*s;m[5]=c;m[6]=f.uz*s
    return m
   })
  }
  disk(darkRed,.348,.55,1.04)
 }
 g.use(silver).lathe(0,-32,[[8.53,64.23],[8.03,64.82],[6.3,65.32],[6.1,66.72],[4.77,67.01],[4.71,67.98],[1.7,69.26],[.62,69.62]],72)
 for(let i=0;i<48;i++){
  let a=tau*i/48
  bar(i%2?bronze:warm,radial(a,65.38,6.22),radial(a,66.7,6.13),.185)
  if(i%4===0)bar(edge,radial(a,67.96,4.72),radial(a,69.51,.84),.094)
 }
 for(let [y,r] of [[65.33,6.46],[67.05,5.16],[68.13,4.98]])ring(warm,y,r,.087)
 g.use(silver).cylinder([0,69,-32],[0,81.92,-32],.42,.088,12)
 for(let i=0;i<5;i++)cap(steel,69.79+i*1.13,.19,.49-i*.061)
 cap(red,81.88,.28,.153)
 // Free-standing, brushed red station name. Draw the lettering as tapered
 // strokes so that the skyline is visible around and through the characters.
 const letters=[
  [
   [[20,19,4],[38,18,7],[72,12,8],[80,16,3]],
   [[5,47,4],[25,45,8],[71,38,8],[90,37,11],[94,42,2]],
   [[52,16,8],[50,35,11],[46,54,10],[36,73,8],[19,87,5],[4,93,.8]],
   [[48,49,3],[62,67,10],[79,80,13],[96,88,2]]
  ],[
   [[11,11,3],[22,16,11],[25,23,3]],[[3,36,3],[12,38,9],[19,44,3]],
   [[9,75,2],[15,81,11],[28,49,1.4]],[[33,23,4],[59,19,7],[81,16,10],[78,42,8],[33,47,4]],
   [[22,36,3],[48,32,7],[93,27,8]],[[32,61,4],[82,54,7]],[[23,76,3],[55,71,8],[95,66,7]],
   [[50,3,4],[58,9,10],[55,53,9],[55,87,9],[53,98,1]]
  ],[
   [[18,12,4],[27,21,9],[26,29,3]],[[4,37,3],[39,29,9],[43,32,3]],
   [[10,48,3],[18,58,9],[20,70,3]],[[35,38,7],[30,56,8],[24,72,2]],
   [[2,79,5],[13,79,10],[43,68,3]],[[59,4,4],[65,9,11],[61,53,8]],
   [[64,31,5],[89,23,10],[94,27,2]],[[45,55,8],[48,91,8]],[[45,57,6],[84,50,11],[80,88,8]],
   [[48,88,5],[81,82,9]]
  ]
 ]
 for(let k=0;k<3;k++){
  let a=(k-1)*.278,f=new Face(radial(a,26.62,31.78),cos(a),-sin(a),8)
  for(let x of [-2.4,0,2.4]){
   bar(steel,f.p(x,-.3,-.51),f.p(x,5.91,-.51),.117)
   bar(steel,f.p(x,4.68,-.51),f.p(x,-.21,-3.48),.083)
  }
  for(let v of [2,4.72])bar(steel,f.p(-3.43,v,-.52),f.p(3.43,v,-.52),.087)
  for(let pts of letters[k]){
   const edgeAt=(s)=>pts.map(([x,y,w],i)=>{
    let p=pts[Math.max(i-1,0)],q=pts[Math.min(i+1,pts.length-1)],a=Math.atan2(q[1]-p[1],q[0]-p[0])
    return [(x-50-s*w*sin(a)*.5)*.079,(100-y-s*w*cos(a)*.5)*.078]
   })
   let path=[...edgeAt(1),...edgeAt(-1).reverse()]
   boss(g.use(darkRed),f,path,-.46,-.05)
   boss(g.use(red),f,path,-.05,.18)
  }
 }
 // Daylight through the bowed central curtain wall. Each bay has a distinct
 // mullion, stone buttress, high-level shade, portal and soffit lighting.
 function bay(f,k,central,door){
  const w=f.len,top=central?26.68:25.52
  const block=(m,u,v,X,Y,d,h)=>wall(m,f,u,v,X,Y,d,h)
  const plate=(m,u,v,X,Y,d)=>g.use(m).quad(f.p(u,v,d),f.p(X,v,d),f.p(X,Y,d),f.p(u,Y,d))
  block(ash,0,2.07,w,top,-10.6,-2.6)
  block(glass,0,2.1,w,top-.73,-3.2,-2.28)
  block(steel,0,8.24,w,top-.71,-2.7,-.41)
  for(let j=0;j<6;j++){
   let y=9.01+j*2.38
   for(let i=0;i<4;i++){
    const glazing=central?panes[(37+k*13+j*j+i*5)%6]:smoked[(k+j*2+i)%4]
    plate(glazing,w*i/4,y,w*(i+1)/4,y+2.38,-.36)
    block(silver,i*w/4-.041,y,i*w/4+.041,y+2.38,-.36,-.15)
   }
   block(grille,0,y,w,y+.124,-.36,-.04)
   if(j%2===0)block(edge,0,y+.1,w,y+.18,-.19,-.04)
  }
  for(let x of [0,w]){
   block(stone,x-.32,2.1,x+.32,top-.2,-2.38,.15)
   block(silver,x-.23,2.14,x+.23,top-.2,.11,.27)
   block(edge,x-.21,2.18,x-.14,top-.2,.27,.3)
   block(ash,x-.39,2.1,x+.39,2.76,-2.28,.31)
  }
  block(stone,0,top-2.66,w,top,-.59,.36)
  for(let y=top-2.5;y<top-.01;y+=.41)plate(ash,0,y,w,y+.052,.38)
  for(let y of [top-2.59,top-.27,8.96]){
   block(silver,-.05,y-.19,w+.05,y+.18,-.53,.73)
   block(warm,-.05,y-.127,w+.05,y-.057,.73,.77)
  }
  // The eaves wrap the glazed lobby. Deepen the projecting edges over
  // the passenger doors and shade the recessed transom under the soffit.
  const eaves=central?2.31:door?3.38:2.66
  block(fin,-.05,8.07,w+.05,8.85,-2.58,eaves)
  block(bronze,-.06,8.10,w+.06,8.42,eaves,eaves+.13)
  block(warm,-.06,8.19,w+.06,8.3,eaves+.13,eaves+.16)
  block(silver,-.03,8.67,w+.03,8.88,eaves-.17,eaves+.28)
  block(shade,.31,7.54,w-.31,8.07,-2.54,-1.94)
  for(let i=1;i<=3;i++)block(white,i*w/4-.11,8.01,i*w/4+.11,8.07,-1.67,eaves-.6)
  for(let x of [.36,w-.36]){
   block(steel,x-.086,7.83,x+.086,8.06,-1.94,eaves-.23)
   if(!central)bar(fin,f.p(x,6.72,.03),f.p(x,8.01,eaves-.43),.144)
  }
  block(steel,.29,2.1,w-.29,6.24,-2.27,-2.21)
  for(let j=0;j<4;j++){
   let l=.41+(w-.82)*j/4,r=l+(w-.82)/4
   plate(door?glass:panes[(k+j)%6],l,2.11,r,4.83,-2.17)
   plate(panes[(k+j+2)%6],l,4.84,r,6.17,-2.17)
   block(silver,l,2.1,l+.09,6.16,-2.28,-2.063)
   block(silver,l,4.76,r,4.87,-2.24,-2.03)
   block(door?blue:bronze,l,3.48,r,3.67,-2.16,-2.099)
   if(door){
    const u=j%2===0?r-.118:l+.176
    block(silver,u-.027,2.96,u+.027,3.79,-2.041,-1.965)
    for(let y of [3.02,3.73])block(steel,u-.025,y,u+.025,y+.056,-2.19,-1.99)
    block(silver,l,2.12,r,2.34,-2.2,-2.04)
    block(warm,l+.17,5.47,r-.17,5.54,-2.22,-2.086)
   }
  }
  if(!door)block(ash,.38,2.11,w-.38,2.81,-2.34,-1.88)
  block(steel,.32,6.05,w-.32,6.21,-2.21,-1.911)
  block(door?blue:ink,.37,6.18,w-.37,7.51,-2.31,-1.996)
  let yaw=Math.atan2(f.nx,f.nz)
  if(door)label(g,door,...f.p(w/2,6.85,-1.96),w-.88,1.12,yaw,'#124278','#fffdf5')
  if(!central){
   // Horizontal aluminium fins on the side halls sit proud of dark glazing.
   // The ledges, recessed spandrels and brackets remain visible at street level.
   for(let x of [w*.25,w*.5,w*.75])block(grille,x-.056,9.03,x+.056,22.94,-.2,.49)
   for(let y of [9.39,13.98,18.57,22.71]){
    block(shade,.27,y-.29,w-.27,y+.14,-.29,.18)
    block(silver,-.03,y+.1,w+.03,y+.35,-.28,1.01)
    block(grille,-.03,y+.027,w+.03,y+.12,.29,.94)
    if(y>20)block(warm,0,y+.14,w,y+.212,1,1.04)
   }
   for(let j=0;j<24;j++){
    const y=9.93+j*.55
    if(Math.abs(y-13.98)<.48||Math.abs(y-18.57)<.48||y>22.31)continue
    block(fin,0,y,w,y+.146,.33,.764)
    plate(silver,0,y+.08,w,y+.146,.777)
   }
   block(shade,0,23.1,w,23.39,.31,.55)
   for(let x of [.34,w-.34])block(fin,x-.045,9.07,x+.045,22.78,.05,.51)
   if(door){
    block(ash,.31,2.09,w-.31,2.172,-2.22,.27)
    for(let x of [1.02,w-1.02]){
     const [a,b,c]=f.p(x,2.12,2.17)
     rod(g,steel,[a,b,c],[a,3.04,c],.112,8)
     rod(g,silver,[a,2.81,c],[a,2.936,c],.118,8)
    }
   }
  }
 }
 const entry='进站口  Entrance'
 for(let i=-4;i<4;i++){
  const a=radial(i*.23,0,32),b=radial((i+1)*.23,0,32)
  bay(Face.from(a[0],a[2],b[0],b[2]),i+4,true,i>=-3&&i<=2?entry:'')
 }
 cap(ash,25.41,.87,31.7)
 for(let i=-3;i<=3;i++){
  let a=i*.217
  for(let j=0;j<3;j++){
   let p=radial(a,2.1,35+j*2.84)
   rod(g,silver,p,[p[0],3.24,p[2]],.071,8)
   if(j<2)bar(blue,[p[0],3.03,p[2]],radial(a,3.03,37.84+j*2.84),.052,.114)
  }
 }
 for(let s of sides){
  let corners=s<0?[[-103,1],[-75,-3],[-47,-8],[-25.46,-12.62]]:[[25.46,-12.62],[49,-3],[71,8],[93,22]]
  let line=corners.flatMap(q=>q)
  // Extend the concave frontage back to the main concourse.
  const back=s<0?[-14,-70,-88,-89,-105,-40]:[115,-2,46,-25,51,-47,9,-62]
  g.use(stone).extrude([...line,...back],2.1,24.52,{topMat:grille})
  for(let i=0;i<3;i++){
   let a=corners[i],b=corners[i+1],f=Face.from(...a,...b)
   for(let j=0;j<3;j++){
    // Face.sub(u0,u1,height,depth). The entrance sits behind the fins
    // but still in front of the solid concourse.
    let sub=f.sub(j*f.len/3,(j+1)*f.len/3,0,2.94)
    let key=i*3+j
    let text=key===4||key===5?(s===1?'售票厅  Tickets':'出站口  Exit'):''
    bay(sub,key,false,text)
   }
   let u=f.len/2
   wall(silver,f,0,24.09,f.len,24.75,-10.4,3.4)
   for(let j=0;j<3;j++){
    let x=u-6+j*6
    wall(grille,f,x-2.25,24.71,x+2.25,25.83,-24,-17)
    for(let k=0;k<2;k++){
     let p=f.p(x,25.85,-22.12+k*3.11)
     g.use(steel).cylinder(p,[p[0],26.05,p[2]],1.29,1.29,12)
    }
   }
   if(i===1){
    let yaw=Math.atan2(f.nx,f.nz)
    wall(ink,f,1,10.22,f.len-1,12.54,3.38,4.29)
    wall(silver,f,.95,12.54,f.len-.95,12.66,3.31,4.44)
    label(g,s>0?'售 票 厅    TICKETS':'出 站 口    EXIT',...f.p(u,11.4,4.33),f.len-2.1,2.08,yaw,'#143456','#f8fbff')
   }
  }
  const [x,z]=s<0?corners[0]:corners[3]
  g.use(stone).cylinder([x,2.1,z],[x,26.56,z],3.63,3.63,28)
  for(let y of [8.32,23.54,26.44])g.use(warm).cylinder([x,y,z],[x,y+.14,z],3.79,3.79,28)
 }
 // The track fan runs diagonally behind the terminus. A local transverse
 // axis keeps platforms, the elevated concourse and train sets parallel.
 const pt=(u,y,d)=>[u*.902+d*.432,y,-32+u*.432-d*.902]
 const cross=(m,x,y,z,w,h,d)=>bar(m,pt(x-w*.5,y,z),pt(x+w*.5,y,z),d,h)
 cross(grille,0,2.07,164,392,.16,244)
 cross(stone,-6,16.24,135,105,15.26,221)
 cross(silver,-6,24.02,135,108,.47,222)
 for(let i=-4;i<=4;i++){
  cross(steel,-6+i*11,24.36,136,6.8,.41,201)
  for(let j=0;j<20;j++)cross(silver,-6+i*11,24.62,42+j*10,7,.17,.28)
 }
 for(let i=0;i<6;i++){
  let d=62+33*i
  cross(ash,0,2.67,d,386,1.14,10)
  for(let s of sides){
   cross(warm,0,3.26,d+s*4.56,386,.054,.18)
   for(let dx of sides)cross(steel,0,2.34,d+s*7.29+dx*.741,386,.16,.126)
  }
  for(let j=-9;j<=9;j++){
   if(j>-3&&j<=2)continue
   const x=20*j
   bar(silver,pt(x,3.24,d),pt(x,8.3,d),.5,.5)
   for(let s of sides){
    bar(silver,pt(x,6.57,d),pt(x,9.54,d+s*8),.32,.35)
    cross(white,x,8.54,d+3.74*s,16,.086,.143)
    for(let k=0;k<4;k++){
     let a=pt(x,8.61+k*.48,d+s*k*4),b=pt(x,9.09+k*.48,d+s*(k+1)*4)
     bar(silver,a,b,19.99,.22)
    }
   }
  }
 }
 const train=mat('edece4',0,.3),stripe=mat('1d4e96',0,.36)
 for(let [d,start,n] of [[69.29,-187,8],[87.71,-43,9],[135.29,-147,12],[186.71,-85,10],[234.29,-176,11]]){
  for(let j=0;j<n;j++){
   let x=start+j*24+12
   cross(ink,x,2.95,d,23.7,1.16,2.86)
   cross(train,x,4.71,d,23.71,3.18,3.18)
   cross(silver,x,6.4,d,23.26,.38,2.86)
   for(let s of sides){
    cross(stripe,x,4.3,d+s*1.601,23.69,.156,.021)
    cross(ink,x,5.1,d+s*1.606,23.69,1.14,.027)
    for(let k=-6;k<=6;k++)cross(k%4?glass:panes[2],x+k*1.51,5.1,d+s*1.629,1.24,.81,.038)
    for(let k of sides){
     cross(steel,x+k*10.71,4.71,d+s*1.635,1.3,2.82,.066)
     cross(silver,x+k*10.71,4.71,d+s*1.673,1.18,2.72,.055)
     cross(glass,x+k*10.71,5.22,d+s*1.709,.78,.86,.03)
    }
   }
  }
 }
}
