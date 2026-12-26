import {Geo} from 'toronto/core/geo.ts'
import {beam,Face,arch,boss,archivolt,reveal,rect} from 'toronto/models/landmarks/kit.ts'
import {pi,tau,cos,sin,abs,mat,red,gold,flooring,pose,put,label,rod} from './scene.mjs'

// Reference: the monastery's front view and the report on the 2007 gate.
// https://www.dabeichanyuan.com.cn/UploadFiles/2025-04-27/709b0d18-c62e-4808-86bc-b8cf66cafb09.jpg
// https://news.enorth.com.cn/system/2007/11/07/002284439.shtml
// The decorative relief and pavement pattern are interpretations, not scans.
export function temple(){
 const yaw=-Math.atan2(3,4),both=[-1,1]
 const local=(x,z)=>pose(318+.8*x-.6*z,0,60+.6*x+.8*z,yaw)
 const g=put(new Geo(),local(0,0)),f=new Face([0,0,0],1,0,1)
 const tile=mat('165044',0,.26),rib=mat('408878',0,.24),jade=mat('148879'),blue=mat('1a4364'),verdigris=mat('73b9a9')
 const cinnabar=mat('b53421'),lacquer=mat('701d19'),rust=mat('92221a'),shadow=mat('391f20')
 const pale=mat('f4eee0',8),ivory=mat('e8dfce',8),base=mat('a79f91',8),slate=mat('525956',0,.15)
 const brass=mat('dcaa53',0,.57,.18),gilt=mat('f3d084',0,.32,.23),lead=mat('4b4240'),gray=mat('747774',8)
 const soffit=mat('ffdd9c',0,.12,1.6,'ffb760')
 const ball=(m,p,a,b=a,c=a,n=7)=>g.use(m).ellipsoid(p,[a,b,c],n,4)
 function trim(m,a,b,w,h=w){beam(g.use(m),a,b,w,h)}
 // The shared sign atlas reserves a 1024 x 128 rectangle per line.
 // Short inscriptions use only its middle portion.
 function plaque(name,x,y,z,w,h,crop,bg,fg){
  const first=g.vertexCount
  label(g,name,x,y,z,w,h,0,bg,fg)
  const uv=g.uv
  for(let n=first;n<g.vertexCount;n++)uv[n*2]=.5+(uv[n*2]-.5)*crop
 }

 // Single-eaved hip-and-gable. The lower end slopes meet a vertical gable at
 // the break. Above it the two main slopes run parallel to the ridge.
 function roof(x,h,z,w,d,r,style='plain'){
  const backed=style==='wing'||style==='hall',main=style==='gate',detail=style==='side'||main,glaze=detail||style==='hall'?tile:slate,W=w/2,D=d/2
  const span=W-D*.5,n=main?56:detail?16:9,rows=main?8:4
  const lift=t=>r*(.43*t+.57*t*t)
  const end=t=>W-(W-span)*Math.min(t*2,1)
  for(const s of both){
   function point(u,t){
    const q=u*end(t)
    const edge=Math.max(0,(abs(q)-span+.6)/(W-span+.6))
    return [x+q,h+lift(t)+edge**3*r*.218,z+s*D*(1-t)]
   }
   // Thin two-facet ribs on distant roofs. Follow the triangulated surface so
   // the tile ends stay attached at the curved corners and hip break.
   if(backed){
    const count=2*n*(style==='hall'?5:3),crest=style==='hall'?rib:gray
    for(let j=1;j<count;j++){
     const u=2*j/count-1
     const row=t=>{
      const a=Math.floor((u+1)*n),v=a/n-1,k=(u-v)*n
      const p=point(v,t),q=point(v+1/n,t)
      return [p[0]+k*(q[0]-p[0]),p[1]+k*(q[1]-p[1]),p[2]]
     }
     for(let i=0;i<rows;i++){
      const a=row(i/rows),b=row((i+1)/rows)
      for(const sign of both){
       const flank=p=>[p[0]+sign*.075,p[1]+.009,p[2]],top=p=>[p[0],p[1]+.079,p[2]]
       g.use(crest).quad(...(sign===s?[top(a),flank(a),flank(b),top(b)]:[flank(a),top(a),top(b),flank(b)]))
      }
     }
    }
    for(const k of both)rod(g,glaze,point(k,0),point(k,.5),.163,6)
   }
   for(let j=-n;j<n;j++){
    const u=j/n,v=(j+1)/n
    for(let i=0;i<rows;i++){
     const a=point(u,i/rows),b=point(v,i/rows),c=point(v,(i+1)/rows),e=point(u,(i+1)/rows)
     g.use(glaze).quad(...(s===1?[a,b,c,e]:[b,a,e,c]))
     if(!i){
      trim(lacquer,a,b,.22,.2)
      if(detail){
       trim(jade,[a[0],a[1]-.115,a[2]],[b[0],b[1]-.115,b[2]],.16,.069)
       ball(rib,[a[0],a[1]+.021,a[2]+s*.096],.08,.084,.038)
      }
     }
     if(main||detail&&!i)rod(g,rib,a,e,.043,5)
    }
   }
   for(const k of both){
    const joint=point(k,.5),under=[joint[0],h-.105,z]
    const corner=point(k,0)
    g.use(glaze).quad(corner,joint,[joint[0],joint[1],z],[x+k*W,corner[1],z])
    g.use(rust).quad(joint,point(k,1),under,[joint[0],h-.105,joint[2]])
    for(let i=0;i<rows;i++){
     let a=point(k,i/rows),b=point(k,(i+1)/rows)
     rod(g,detail?rib:slate,a,b,detail?.116:.078)
     if(detail&&i<rows/2){
      const [u,y,v]=a
      ball(tile,[u,y+.14,v],.115,.14,.107)
      ball(rib,[u+.061*k,y+.271,v+.082*s],.077,.097,.104)
     }
    }
    if(detail){
     const [u,y,v]=corner
     rod(g,gold,[u,y,v],[u,y-.42,v],.014)
     g.use(brass).cylinder([u,y-.494,v],[u,y-.333,v],.084,.04,7)
     ball(brass,[u,y-.538,v],.033)
    }
   }
  }
  g.use(glaze).box(x,h+r+.11,z,span*2,.36,.37)
  if(!detail)return
  g.use(rib).box(x,h+r+.29,z,span*2,.076,.46)
  // Swept chiwen at the ends of the main ridge.
  for(let k of both){
   const X=x+k*span,H=h+r
   for(let i=0;i<8;i++){
    const t=i/8
    ball(i%2?rib:tile,[X+k*(.23*sin(pi*t)-.24*t),H+.21+.81*t,z],.3-.208*t,.16,.27-.153*t)
   }
   ball(tile,[X-k*.26,H+.28,z],.23,.16,.23)
   for(const s of both)ball(verdigris,[X-.12*k,H+.444,z+s*.209],.038)
  }
  if(main)for(let i=-23;i<=23;i++)g.use(tile).box(i*.31,h+r+.124,z,.151,.157,.405)
 }

 // Jointed square paving with a circular, inlaid lotus field. The courtyard
 // remains flat and clear across the full width of the pedestrian paths.
 g.use(flooring).box(0,2.015,-18,108,.17,130)
 const field=mat('c6bdae',8),edge=mat('817e70',8),sand=mat('b7a58c',8)
 g.use(field).box(0,2.098,23.4,88,.012,46.8)
 for(let i=-36;i<=36;i++)g.use(base).box(i*1.2,2.105,23.4,.023,.004,46.8)
 for(let i=0;i<52;i++)g.use(base).box(0,2.105,i*.9,88,.004,.024)
 for(let k of both)for(let x of [13.63,14.1,29.8])g.use(gray).box(k*x,2.109,23,.102,.009,46)
 const polar=(a,r,h=2.128)=>[r*cos(a),h,21+r*sin(a)]
 const ring=(r,w,material,height=2.123,count=128)=>{
  for(let i=0;i<count;i++){
   const a=i*tau/count,b=(i+1)*tau/count
   g.use(material).quad(polar(a,r,height),polar(b,r,height),polar(b,r+w,height),polar(a,r+w,height))
  }
 }
 g.use(sand).cylinder([0,2.109,21],[0,2.118,21],13.05,13.05,128)
 for(let [r,w,c] of [[.05,1.24,edge],[1.3,.09,pale],[3.9,.12,edge],[4.04,.21,ivory],[4.32,.085,gray],[7.48,.092,edge],[7.6,.42,base],[8.07,.148,gray],[11.74,.19,gray],[11.98,.074,edge],[12.1,.66,gray],[12.87,.15,edge]])ring(r,w,c)
 for(const [r,R,n,offset] of [[1.45,3.8,16,0],[4.48,7.38,24,.5],[8.37,11.62,32,0]]){
  for(let i=0;i<n;i++){
   const a=(i+offset)*tau/n
   function leaf(t,s){return polar(a+s*2.63/n*sin(pi*t)**.79,r+(R-r)*t)}
   for(let j=0;j<10;j++){
    const t=j/10,u=(j+1)/10
    g.use(i%2?base:gray).quad(leaf(t,-1),leaf(t,1),leaf(u,1),leaf(u,-1))
    for(let k of both){
     const a=leaf(t,k),b=leaf(u,k),dx=b[0]-a[0],dz=b[2]-a[2]
     const l=.026/Math.hypot(dx,dz),shift=(p,s)=>[p[0]+s*l*dz,p[1]+.004,p[2]-s*l*dx]
     g.use(edge).quad(shift(a,1),shift(a,-1),shift(b,-1),shift(b,1))
    }
   }
   trim(base,polar(a,r+.18,2.138),polar(a,R-.17,2.138),.055,.012)
  }
 }
 for(let j=0;j<96;j++){
  const a=tau*j/96,b=tau*(j+.5)/96
  trim(ivory,polar(a,12.21),polar(b,12.21),.073,.008)
  trim(ivory,polar(b,12.21),polar(b,12.62),.073,.008)
  trim(ivory,polar(b,12.62),polar(b+.0327,12.62),.073,.008)
 }
 // The gate mass is 16.5 x 6.5 m. Deep brickwork is cut around the arches;
 // the actual door leaves sit behind a second, carved marble reveal.
 g.use(cinnabar).box(0,4.96,-3.77,16.49,5.71,5.46)
 const gates=[-4.66,0,4.66],radius=[1.13,1.28,1.13],spring=4.637,floor=2.99
 const holes=gates.map((x,i)=>arch(x-radius[i],floor,x+radius[i],spring,radius[i],32))
 boss(g.use(cinnabar),f,rect(-8.25,2.11,8.25,7.837),-1.06,0,holes)
 g.use(ivory).box(0,2.531,-3.18,16.78,.851,6.66)
 for(let y of [2.21,2.83,2.958])g.use(pale).box(0,y,-3.16,16.93,.081,6.76)
 for(let j=-8;j<=8;j++)g.use(base).box(j,2.524,.154,.012,.55,.012)
 const flower=(x,y,r)=>{
  ball(base,[x,y,.185],r,r,.026)
  for(let i=0;i<6;i++){
   const a=i*pi/3
   ball(pale,[x+.61*r*cos(a),y+.61*r*sin(a),.208],r*.363,r*.363,.023,5)
  }
  ball(ivory,[x,y,.222],r*.342,r*.342,.03,5)
 }
 for(const [i,x] of gates.entries()){
  const R=radius[i],w=i===1?3.11:2.864
  reveal(g.use(ivory),f,holes[i],.183,-.19)
  reveal(g.use(shadow),f,holes[i],-.184,-.415)
  for(let [u,t,z,m] of [[0,.36,.168,ivory],[0,.048,.201,pale],[.286,.067,.195,pale],[.353,.018,.152,base]]){
   archivolt(g.use(m),f,x,spring,R+u,t,z,32,floor,true)
  }
  for(let j=0;j<15;j++){
   const a=j*pi/14
   flower(x+(R+.168)*cos(a),spring+(R+.168)*sin(a),.097)
  }
  boss(g.use(lacquer),f,holes[i],-.762,-.402)
  for(let j=-8;j<8;j++){
   const a=x+j*R/8,b=a+R/8
   const top=q=>spring+Math.sqrt(Math.max(0,R*R-(q-x)**2))
   g.use(j%3?rust:lacquer).quad([a+.004,floor,-.392],[b-.004,floor,-.392],[b-.004,top(b),-.392],[a+.004,top(a),-.392])
  }
  g.use(shadow).box(x,4.34,-.386,.023,2.7,.024)
  g.use(brass).box(x,2.993,-.146,R*2,.054,.61)
  for(let k of both){
   for(let j=0;j<5;j++)flower(x+k*(R+.165),3.221+j*.292,.095)
   const X=x+k*.226
   ball(brass,[X,4.265,-.365],.148,.158,.087)
   for(let n=0;n<9;n++)ball(gilt,[X+.12*cos(n*tau/9),4.265+.12*sin(n*tau/9),-.317],.041)
   ball(brass,[X,4.238,-.258],.089,.072,.056)
   g.use(gilt).tube(Array.from({length:19},(_,n)=>[X+.104*cos(n*pi/9),4.131+.117*sin(n*pi/9),-.193]),.015,6,false)
   const rail=x+k*(R+.236)
   g.use(ivory).box(rail,2.558,.493,.341,.915,.868)
   trim(ivory,[rail,2.993,.82],[rail,2.338,2.547],.358,.325)
   trim(pale,[rail,3.159,.83],[rail,2.51,2.568],.38,.068)
   g.use(pale).box(rail,2.316,2.603,.405,.434,.383)
  }
  g.use(ivory).box(x,2.537,.399,2*R+.38,.919,.806)
  for(let j=0;j<6;j++){
   const y=2.111+.147*j,z=2.56-j*.31
   g.use(ivory).box(x,y+.0735,z,R*2+.155,.147,.336)
   g.use(pale).box(x,y+.13,z+.164,R*2+.18,.034,.045)
  }
  g.use(base).bevelBox(x,6.87,.037,w,.833,.133,.049)
  g.use(pale).bevelBox(x,6.87,.122,w-.076,.747,.081,.026)
  plaque(['寺 勝 大','場 覺 如 真','社 堂 草'][i],x,6.87,.173,w-.183,.668,i===1?.62:.519,'#eee8d8','#996831')
 }
 // Painted beams, rafter ends and staggered brackets below the deep eaves.
 for(const [y,w,d,m,h] of [[7.53,16.63,6.63,blue,.188],[7.71,16.86,6.76,jade,.22],[7.912,17.25,7.09,blue,.213],[8.219,17.91,7.584,tile,.221],[8.43,18.84,8.52,rust,.188],[8.566,19.89,9.05,jade,.108]]){
  g.use(m).box(0,y,-3.25,w,h,d)
  g.use(brass).box(0,y-.5*h,-3.25,w+.02,.034,d+.031)
 }
 for(let i=-11;i<=11;i++){
  const x=i*.726
  g.use(blue).box(x,7.638,.174,.69,.27,.073)
  for(let side of both){
   trim(verdigris,[x,7.542,.223],[x+side*.26,7.674,.223],.035)
   trim(jade,[x,7.702,.238],[x+side*.26,7.674,.238],.031)
   trim(tile,[x,7.873,.39],[x+.291*side,8.165,.623],.093,.107)
   g.use(blue).box(x+.26*side,8.216,.659,.091,.205,.437)
   g.use(gilt).box(x+.26*side,8.21,.89,.083,.083,.028)
  }
  ball(gilt,[x,7.641,.239],.061,.067,.035)
  g.use(jade).box(x,7.865,.322,.213,.204,.349)
  g.use(blue).box(x,8.021,.465,.162,.175,.522)
  g.use(verdigris).box(x,8.139,.593,.533,.085,.128)
  g.use(jade).box(x,8.205,.663,.166,.104,.606)
  g.use(brass).box(x,8.025,.747,.119,.106,.052)
 }
 for(let j=-41;j<=41;j++){
  const x=j*.224,y=8.503+.14*(abs(j)/41)**8
  trim(cinnabar,[x,y-.022,.767],[x,y+.018,1.507],.127,.128)
  ball(gilt,[x,y+.025,1.537],.056,.056,.025)
  if(j%8===0)g.use(soffit).box(x,8.255,.61,.269,.028,.145)
 }
 roof(0,8.678,-3.25,20.66,9.71,2.585,'gate')

 // Paired stone lions. Each lion is built on the same tiered plinth;
 // the ribbons, paws and position of the carved ball are handed.
 function stoneLion(side){
  const l=put(new Geo(),local(side*8.6,4.15))
  const b=(m,x,y,z,w,h=w,d=w,n=9)=>l.use(m).ellipsoid([x,2.1+y,z],[w,h,d],n,6)
  const plinth=(m,y,w,h,d)=>l.use(m).bevelBox(0,y+2.1,0,w,h,d,.027)
  plinth(base,.081,1.585,.162,1.635)
  plinth(ivory,.198,1.48,.115,1.53)
  plinth(ivory,.518,1.375,.596,1.43)
  plinth(pale,.845,1.488,.137,1.521)
  plinth(ivory,.957,1.583,.097,1.63)
  plinth(base,1.038,1.34,.096,1.446)
  for(let i=-3;i<=3;i++){
   b(pale,i*.17,.664,.711,.085,.097,.05,6)
   b(pale,i*.17,.383,.711,.078,.064,.057,6)
  }
  for(let s of both){
   l.use(base).box(s*.547,2.624,.721,.036,.398,.036)
   l.use(base).box(0,2.624+s*.183,.722,1.107,.028,.026)
   b(ivory,s*.379,1.454,-.282,.271,.373,.335)
   b(pale,s*.37,1.872,.2,.192,.572,.21)
   b(pale,s*.377,1.264+(s===side?.213:0),.451,.225,.135,.211)
   for(let i=-1;i<=1;i++)b(ivory,s*.38+i*.119,1.197+(s===side?.213:0),.615,.073,.078,.084,6)
  }
  b(base,side*.375,1.273,.474,.223,.2,.222)
  for(let j=0;j<9;j++)b(pale,side*.375+.17*cos(j*tau/9),1.273+.17*sin(j*tau/9),.613,.053)
  b(ivory,0,1.636,-.19,.519,.619,.559)
  b(pale,0,2.036,.04,.478,.511,.47)
  b(ivory,0,2.561,.037,.567,.511,.556)
  b(pale,0,2.524,.382,.463,.437,.332)
  for(let s of both){
   b(ivory,s*.444,2.83,.17,.157,.18,.206)
   b(base,s*.432,2.824,.331,.094,.106,.053)
   b(base,s*.18,2.626,.665,.129,.122,.071)
   b(pale,s*.174,2.616,.709,.086,.093,.061)
   b(lead,s*.174,2.61,.766,.039,.046,.019)
   b(ivory,s*.187,2.724,.687,.156,.063,.062)
   b(ivory,s*.204,2.382,.618,.129,.152,.092)
   b(pale,s*.108,2.454,.743,.128,.079,.086)
   l.use(pale).cylinder([s*.153,4.568,.774],[s*.141,4.447,.763],.046,.018,7)
   for(let j=0;j<5;j++)b(pale,s*.349,2.26+j*.095,.53,.082,.067,.082,6)
   l.use(red).tube([[s*.577,4.349,-.141],[s*.509,4.201,.221],[s*.29,4.077,.497],[0,4.103,.558]],.056,6,false)
   beam(l.use(red),[0,4.034,.532],[s*.253,3.562,.569],.114,.037)
   b(red,s*.119,1.917,.577,.137,.111,.07)
  }
  b(base,0,2.352,.664,.244,.098,.086)
  b(ivory,0,2.269,.654,.207,.079,.11)
  b(base,0,2.523,.791,.126,.072,.063)
  b(red,0,1.941,.659,.092,.089,.066)
  for(let j=0;j<19;j++){
   const a=tau*j/19
   b(ivory,.506*cos(a),2.542+.495*sin(a),.331,.113,.112,.121,8)
   b(pale,.51*cos(a),2.543+.502*sin(a),.426,.068,.072,.052,6)
   b(ivory,.5*cos(a+.145),2.55+.49*sin(a+.145),-.223,.113,.119,.127,7)
  }
 }
 for(let s of both){
  stoneLion(s)
  // Flanking red waist gates and low tile-capped screen walls.
  const x=s*11.57
  g.use(lacquer).box(x,4.109,-2.79,6.616,4.041,4.029)
  g.use(blue).box(x,5.809,-1.887,6.703,.493,5.098)
  g.use(brass).box(x,5.543,.627,6.7,.051,.121)
  g.use(jade).box(x,6.067,-2.1,7.17,.149,5.844)
  for(let k of both){
   const X=x+k*.911
   g.use(rust).box(X,3.895,-.739,1.802,3.53,.138)
   for(let j=0;j<6;j++)for(let i=0;i<5;i++)ball(brass,[X+i*.311-.62,2.622+j*.506,-.651],.034)
   for(let q of [1.862,2.898]){
    const u=x+k*q
    g.use(cinnabar).cylinder([u,2.141,.311],[u,5.848,.311],.173,.161,12)
    g.use(ivory).cylinder([u,2.119,.311],[u,2.434,.311],.229,.2,12)
    g.use(jade).box(u,5.34,.349,.459,.37,.358)
   }
  }
  roof(x,6.263,-2.24,7.323,6.694,1.498,'side')
  const wall=s*29.42
  g.use(gray).box(wall,3.713,-1.784,29.3,3.232,1.29)
  g.use(base).box(wall,2.329,-1.745,29.48,.442,1.37)
  for(let i=0;i<4;i++){
   const X=s*(15.209+9.451*i)
   g.use(slate).box(X,3.785,-1.492,.576,3.413,1.442)
   g.use(base).box(X,2.396,-1.477,.72,.57,1.62)
  }
  for(let j=0;j<3;j++){
   const X=s*(19.944+j*9.451)
   g.use(slate).box(X,3.912,-1.14,8.617,2.5,.29)
   g.use(ivory).box(X,3.912,-1.013,8.322,2.181,.187)
   if(!j) plaque(s===1?'土 國 嚴 莊':'情 有 樂 利',X,3.911,-.903,7.447,1.857,.603,'#e0ddcb','#895824')
  }
  roof(wall,5.416,-1.784,29.945,2.745,.827)

  // Stacked galleries and double-eave caps on the bell and drum towers.
  const X=s*16.44
  g.use(base).box(X,2.628,-13,9.218,1.11,9.218)
  g.use(cinnabar).box(X,5.24,-13,7.48,4.421,7.48)
  g.use(lacquer).box(X,9.194,-13,6.76,4.398,6.76)
  for(let [h,w] of [[3.183,4.316],[8.449,3.981]]){
   g.use(tile).box(X,h+3.57,-13,w*2+.87,.249,w*2+.87)
   for(let side of both){
    const depth=h>5?3.395:3.749
    for(let j=-2;j<=2;j++){
     const u=X+j*1.201
     g.use(shadow).box(u,h+1.92,-13+side*depth,.988,2.22,.029)
     for(let k=-2;k<=2;k++)g.use(rust).box(u+k*.181,h+1.92,-13+side*(depth+.029),.041,2.198,.059)
     for(let k=-3;k<=3;k++)g.use(cinnabar).box(u,h+1.92+k*.306,-13+side*(depth+.039),1.01,.038,.059)
    }
    for(let j=-14;j<=14;j++)g.use(j%3?jade:brass).box(X+j*.311,h+3.564,-13+side*(w+.457),.135,.196,.129)
   }
   g.use(cinnabar).box(X,h,-13,w*2+.433,.266,w*2+.433)
   for(let k of both){
    for(let j=-2;j<=2;j++){
     g.use(rust).cylinder([X+j*w/2,h,-13+k*w],[X+j*w/2,h+3.492,-13+k*w],.154,.154,9)
     g.use(rust).cylinder([X+k*w,h,-13+j*w/2],[X+k*w,h+3.492,-13+j*w/2],.154,.154,9)
    }
    g.use(blue).box(X,h+3.42,-13+k*w,2*w+.326,.489,.396)
    g.use(brass).box(X,h+3.199,-13+k*w,2*w+.379,.053,.412)
    for(let y of [.314,.774])g.use(rust).box(X,h+y,-13+k*w,2*w,.081,.082)
    for(let j=-16;j<=16;j++)g.use(rust).box(X+j*w/16,h+.451,-13+k*w,.071,.775,.072)
   }
  }
  roof(X,6.936,-13,11.25,11.25,1.787,'side')
  roof(X,12.117,-13,10.692,10.692,2.054,'side')
  for(let j=0;j<3;j++){
   g.use(cinnabar).box(s*29,6.2,-17-j*24,15,8.3,21)
   g.use(lacquer).box(s*29,10.235,-17-j*24,16.04,.228,22.66)
   g.use(slate).box(s*29,10.383,-17-j*24,16.733,.14,23.58)
   for(let i=-3;i<=3;i++){
    const u=s*29+i*1.97,Z=-6.457-j*24
    g.use(lacquer).box(u,7.41,Z,1.594,4.058,.123)
    for(let k=-3;k<=3;k++)g.use(rust).box(u+k*.211,7.41,Z+.083,.04,4.03,.047)
    for(let k=-7;k<=7;k++)g.use(cinnabar).box(u,7.41+k*.246,Z+.091,1.596,.058,.051)
    for(let side of both)g.use(rust).box(u+side*.846,7.411,Z+.085,.093,4.194,.126)
   }
   const sideZ=-17-j*24
   g.use(base).box(s*29,2.69,sideZ,15.69,1.168,21.51)
   g.use(ivory).box(s*29,3.341,sideZ,15.96,.197,21.74)
   // Inner galleries in the two long side wings.
   for(let k=-3;k<=3;k++){
    const v=sideZ+k*2.843
    g.use(shadow).box(s*21.49,6.432,v,.094,5.523,2.508)
    for(let t=-3;t<=3;t++)g.use(rust).box(s*21.414,6.557,v+t*.34,.079,5.458,.082)
    for(let t=-4;t<=4;t++)g.use(cinnabar).box(s*21.39,6.557+t*.556,v,.091,.071,2.551)
    g.use(lacquer).cylinder([s*20.977,3.38,v-1.367],[s*20.977,10.07,v-1.367],.161,.151,8)
   }
   g.use(blue).box(s*21.096,9.856,sideZ,.658,.62,21.442)
   g.use(brass).box(s*21.07,9.582,sideZ,.712,.066,21.442)
   roof(s*29,10.4,sideZ,18,24,4.9,'wing')
  }
 }
 // Open courts, raised podiums and framed lattice doors. The upper gallery
 // of the rear hall begins above its lower roof rather than inside that roof.
 function cloister(z,bottom,eaves,width,count){
  const y=bottom+.17,top=eaves-1.231,pitch=width/count
  const strip=(m,x0,y0,x1,y1,d)=>g.use(m).quad([x0,y0,z+d],[x1,y0,z+d],[x1,y1,z+d],[x0,y1,z+d])
  for(let b=0;b<count;b++){
   const x=(b+.5)*pitch-width/2
   for(const s of both){
    const c=x+s*pitch*.224,w=pitch*.192,k=y+(top-y)*.27
    strip(shadow,c-w,y,c+w,top,.027)
    strip(rust,c-w+.041,y+.044,c+w-.041,k,.045)
    for(let i=-2;i<=2;i++)strip(rust,c+i*w*.338-.037,k,c+i*w*.338+.037,top,.056)
    for(let i=0;i<8;i++){
     const v=k+(top-k)*i/8
     strip(cinnabar,c-w,v,c+w,v+.066,.075)
    }
    g.use(lacquer).box(c,(top+y)/2,z+.093,.077,top-y,.085)
    if(top-y>4)ball(brass,[x+s*.25,y+1.464,z+.113],.112,.112,.067,6)
   }
   const X=x-.5*pitch
   for(let t=0;t<(b===count-1?2:1);t++){
    const u=X+t*pitch
    g.use(rust).cylinder([u,bottom,z+1.04],[u,eaves-.214,z+1.04],.213,.178,9)
    g.use(ivory).cylinder([u,bottom,z+1.04],[u,bottom+.332,z+1.04],.341,.267,9)
    g.use(jade).box(u,eaves-.832,z+1.11,1.066,.354,.572)
    g.use(brass).box(u,eaves-.828,z+1.414,.396,.123,.05)
   }
  }
  g.use(blue).box(0,eaves-.803,z+.696,width+1.17,.628,1.355)
  g.use(gilt).box(0,eaves-1.109,z+.786,width+1.21,.061,1.253)
  g.use(tile).box(0,eaves-.309,z+.823,width+2.08,.426,2.055)
  for(let i=-count*3;i<=count*3;i++)g.use(jade).box(i*pitch/6,eaves-.306,z+1.868,.307,.269,.413)
 }
 for(let i=0;i<2;i++){
  const z=-34-i*34,h=10.6+4*i,deck=3.471
  g.use(cinnabar).box(0,h/2+1,z,31,h-2,16)
  g.use(gray).box(0,2.732,z,33.402,1.269,19.4)
  g.use(ivory).box(0,3.403,z,33.943,.17,19.728)
  for(let k=0;k<8;k++)g.use(base).box(0,2.186+k*.171,z+12.51-k*.353,8.302,.173,.376)
  for(const side of both){
   g.use(pale).box(side*10.44,4.377,z+9.58,12.41,.102,.091)
   for(let q=0;q<13;q++){
    const x=side*(4.37+q*1.01)
    g.use(ivory).box(x,3.954,z+9.581,.154,.94,.154)
    if(q%3===0)ball(pale,[x,4.493,z+9.58],.143)
   }
  }
  cloister(z+8,deck,h,28.17,9)
  roof(0,h,z,36,21,i?2.664:5.2,'hall')
  if(i){
   g.use(lacquer).box(0,h+3,z,23,6,12)
   cloister(z+6,h+1.271,h+6,21.655,7)
   roof(0,h+6,z,28,15,4.3,'hall')
  }
 }
 const pine=mat('355746',4),spruce=mat('577844',4),bark=mat('73513b',7)
 const bronze=mat('57665c',0,.53),patina=mat('708073',0,.3)
 for(let court of [-16,-50]){
  g.use(field).box(0,2.113,court,20.08,.023,13.353)
  for(let i=-6;i<=6;i++)g.use(base).box(0,2.129,court+i,20,.014,.031)
  for(let i=-8;i<=8;i++)g.use(base).box(i*1.16,2.129,court,.033,.014,13.174)
  for(let s of both)for(let j of both){
   const x=s*(j>0?7.75:8.31),z=court+j*3.36
   g.use(gray).box(x,2.321,z,3.034,.465,3.168)
   g.use(pine).box(x,2.561,z,2.758,.103,2.798)
   const top=8.65+.44*sin(z+x)
   g.use(bark).cylinder([x,2.54,z],[x,top,z],.209,.065,8)
   for(let i=0;i<12;i++){
    const a=i*2.394+x,r=1.107-.078*i
    const p=[x+cos(a)*r,top-3.01+i*.306,z+sin(a)*r]
    rod(g,bark,[x,p[1]-.76,z],p,.063,5)
    ball(i%3?pine:spruce,p,1.134-i*.041,.77,.978-i*.022,7)
   }
  }
  g.use(base).box(0,2.307,court,3.174,.337,2.604)
  const shaft=(m,y,a,b,r,d)=>g.use(m).cylinder([0,y,court],[0,y+a,court],r,d,b)
  shaft(bronze,2.47,.183,16,1.062,.826)
  shaft(patina,2.65,.329,16,.438,.358)
  shaft(bronze,2.95,.719,16,.632,1.047)
  shaft(patina,3.65,.188,16,1.105,1.105)
  shaft(lead,3.84,.193,16,1.046,.843)
  for(let s of both){
   for(let k of both)rod(g,bronze,[s*.692,3.927,court+k*.425],[s*.692,5.232,court+k*.425],.071)
   g.use(bronze).tube([[s*.891,3.431,court],[s*1.212,3.56,court],[s*1.322,4.135,court],[s*.958,3.902,court]],.071,6,false)
  }
  shaft(bronze,5.11,.147,8,1.425,1.432)
  shaft(patina,5.258,.563,8,1.471,.212)
  ball(brass,[0,5.938,court],.185,.209,.185)
 }
}
