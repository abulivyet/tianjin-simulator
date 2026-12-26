import {Geo} from 'toronto/core/geo.ts'
import {Face,beam,slab,arch,archivolt,sheet,skirt} from 'toronto/models/landmarks/kit.ts'
import {mat,pose,put,label,rod} from './scene.mjs'

// Jinwan waterfront. The local positive Z of each pavilion faces the river.
// Reference elevations: https://news.bjd.com.cn/2025/06/21/11206601.shtml
// https://m.dahepiao.com/venue/venue_64200.html
// https://baike.so.com/gallery/list?eid=5404851&ghid=first&pic_idx=3&sid=5642600
export function jinwan(){
 const {cos,sin,PI,abs,round,atan2}=Math,TAU=2*PI,both=[-1,1]
 const ground=2.1
 const limestone=mat('e8d6b0',8,.02,.17,'ffb75c'),cream=mat('f2e4c9',0,.035,.29,'ffc46c')
 const ochre=mat('d0ae7f',8,.02,.156,'ff9738'),sand=mat('d4bc93',8,.015,.095,'ffaf53')
 const smoke=mat('917b61',8),honey=mat('f5da9b',0,.15,1.76,'ffaf3e'),led=mat('f3eac5',0,.12,2.34,'ffd17d')
 const brass=mat('c88a3d',0,.46,.57,'ffb241'),stone=mat('a99377',8),shade=mat('634e40')
 const metal=mat('303536',0,.49),charcoal=mat('363b45',0,.28),red=mat('a83f2c',0,.04,.084,'df461e')
 const tile=mat('853628'),copper=mat('844630',0,.35,.22,'ff691d'),zinc=mat('5a6e6c',0,.57)
 const amber=mat('c6963f',0,.26,.69,'ffd161'),glass=mat('34434a',2,.22,.27,'ffba67')
 const recess=mat('362f2b'),light=mat('5f5344',2,.18,.91,'ffbd68'),shop=mat('31404b',2,.22,.89,'ffd69e')
 const rooms=[mat('263840',2,.22),mat('364c55',2,.19,.12,'e39f66'),glass,light,mat('2f4355',2,.2),shop,glass,mat('46504e',2,.15,.63,'ff973e')]
 const sideGlass=mat('344351',2,.25,.17,'ffaa66')
 const line=(g,m,a,b,w,h=w)=>beam(g.use(m),a,b,w,h)
 const strip=(g,m,f,x,y,w,h,d)=>g.use(m).quad(f.p(x-w/2,y,d),f.p(x+w/2,y,d),f.p(x+w/2,y+h,d),f.p(x-w/2,y+h,d))
 const panel=(g,m,f,x,y,w,h,d0,d1)=>slab(g.use(m),f,x-w/2,y,x+w/2,y+h,d0,d1)
 function cylinder(g,m,x,z,y,h,r,R=r,n=16){g.use(m).cylinder([x,y,z],[x,y+h,z],r,R,n)}
 const bead=(g,m,p,r)=>g.use(m).ellipsoid(p,[r,r,r],7,4)
 function place(x,z,a=0){return put(new Geo(),pose(x,0,z,PI-a))}
 function row(x,z,x1,z1){return place((x+x1)/2,(z+z1)/2,atan2(z1-z,x1-x))}
 function column(g,p,h,r,ornate=false){
  const [x,y,z]=p
  g.use(cream).lathe(x,z,[[r*1.38,y],[r*1.38,y+.24],[r*1.13,y+.34],[r,y+.52],[r*.87,y+h-.75],[r*1.08,y+h-.64],[r*1.45,y+h-.29],[r*1.45,y+h]],ornate?14:9)
  g.use(limestone).box(x,y+h-.129,z,r*3.1,.26,r*3.1)
  if(ornate){
   for(let i=0;i<12;i++){
    const a=i*TAU/12,u=sin(a),v=cos(a)
    rod(g,i%4?limestone:honey,[x+u*r,y+.54,z+v*r],[x+u*r*.88,y+h-.69,z+v*r*.88],.042,4)
   }
   for(let s of both)g.use(ochre).cylinder([x+s*r,y+h-.465,z+r],[x+s*r,y+h-.465,z+1.54*r],r*.389,r*.39,10)
  }
  cylinder(g,honey,x,z,y+h-.656,.082,r*1.19,r*1.19,10)
 }
 // A recessed arch, separate fanlight, glazing bars and keystone.
 function bay(g,f,u,y,w,h,mode,m=glass){
  const r=w/2,spring=y+h-r,arched=mode==='arch'||mode==='arcade'
  if(arched){
   sheet(g.use(m),f,arch(u-r,y,u+r,spring,r,12),[],.061)
   archivolt(g.use(cream),f,u,spring,r,.216,.237,12,y,true)
   archivolt(g.use(honey),f,u,spring,r+.084,.051,.25,12,y)
   panel(g,limestone,f,u,y+h-.057,.365,.409,.052,.348)
   for(let j=1;j<6;j++){
    const a=j*PI/6
    line(g,metal,f.p(u,spring,.096),f.p(u+r*cos(a),spring+r*sin(a),.096),.045)
   }
   strip(g,metal,f,u,spring-.064,w,.118,.153)
  }else{
   strip(g,recess,f,u,y-.119,w+.297,h+.263,.047)
   strip(g,m,f,u,y,w,h,.065)
   if(mode==='grand'){
    // A shallow triangular window hood casts a shadow over the top sash.
    const Y=y+h+.253
    g.use(limestone).face3(f.p(u-r-.282,Y,.244),f.p(u+r+.282,Y,.244),f.p(u,Y+.467,.244))
    for(const s of both){
     const a=f.p(u+s*(r+.337),Y,.329),b=f.p(u,Y+.494,.329)
     line(g,cream,a,b,.142,.119)
     panel(g,ochre,f,u+s*(r+.012),Y-.453,.269,.246,.089,.298)
    }
    panel(g,cream,f,u,y+h+.038,w+.533,.208,0,.314)
    for(const s of both)panel(g,cream,f,u+s*(r+.115),y,.167,h,0,.151)
   }
  }
  const height=arched?spring-y:h
  for(let j=-1;j<=1;j++)strip(g,metal,f,u+j*w*.264,y,.057,height,.104)
  for(const t of [.36,.725])strip(g,metal,f,u,y+t*height,w,.076,.121)
  if(mode!=='flat')panel(g,cream,f,u,y-.19,w+.426,.18,.037,.304)
 }
 function parapet(g,f,y,len,d,count){
  for(let t of [0,.81])panel(g,cream,f,len/2,y+t,len,.142,d-.18,d+.18)
  for(let j=0;j<=count;j++)panel(g,limestone,f,j*len/count,y,.252,.93,d-.13,d+.11)
  for(let j=0;j<count*6;j++)strip(g,cream,f,(j+.5)*len/(6*count),y+.1,.114,.75,d+.061)
 }
 function frontage(g,f,count,h,style,wall){
  const w=f.len,unit=w/count,bottom=8.566,layers=h>22.5?3:2,pitch=(h-bottom-.73)/layers
  const formal=style==='formal',front=style!=='back',archways=style==='arched'
  for(const [y,height,d,m] of [[2.128,.596,.235,stone],[7.93,.51,.28,cream],[8.426,.109,.327,honey],[h-1.47,.213,.26,cream],[h-.93,.65,.31,wall],[h-.28,.313,.52,cream],[h+.034,.115,.541,led]]){
   panel(g,m,f,w/2,y,w+.1,height,0,d)
  }
  for(let j=0;j<count;j++){
   const u=(j+.5)*unit
   const big=front&&(j%3===1||formal||archways)
   const index=(j*13+count)%8
   bay(g,f,u,2.695,unit*(front?.69:.617),4.879,big?'arcade':'flat',front?rooms[(index+5)%8]:sideGlass)
   for(let k=0;k<layers;k++){
    const y=bottom+k*pitch+.628
    const classic=front&&(k===0||archways&&k===1)
    const W=Math.min(unit*(big?.564:.49),pitch*.66)
    bay(g,f,u,y,W,pitch-1.51,classic&&archways?'arch':classic?'grand':'flat',rooms[(index+3*k)%8])
   }
   if(front){
    if(j%3!==1&&formal){
     const y=bottom+.21
     panel(g,smoke,f,u,y,unit*.65,.274,0,.662)
     panel(g,cream,f,u,y+.213,unit*.742,.114,.095,.772)
     panel(g,metal,f,u,y+1.099,unit*.72,.069,.573,.773)
     for(let t=-3;t<=3;t++)strip(g,metal,f,u+t*unit*.111,y+.312,.068,.799,.701)
    }
    if(j%3===1&&!formal){
     const y=bottom+.28
     panel(g,limestone,f,u,y,unit-.425,.245,0,.948)
     for(let a=0;a<7;a++)strip(g,metal,f,u+(a-3)*(unit-.6)/6,y+.23,.058,.886,.911)
     panel(g,metal,f,u,y+1.082,unit-.49,.061,.842,.959)
    }
    if(big&&j%2){
     const pt=(x,z)=>f.p(u+x*unit,7.305-z*.687,.25+z*1.12)
     for(let k=-3;k<3;k++){
      g.use(k%2?tile:sand).quad(pt(k*.066,1),pt((k+1)*.066,1),pt((k+1)*.066,0),pt(k*.066,0))
     }
    }
   }
  }
  for(let k=1;k<layers;k++){
   const y=bottom+k*pitch-.313
   panel(g,cream,f,w/2,y,w,.171,0,.211)
   if(front){
    panel(g,brass,f,w/2,y-.076,w,.074,.109,.219)
    for(let j=0;j<count;j++){
     const u=(j+.5)*unit
     panel(g,limestone,f,u,y+.231,unit*.481,.339,.022,.128)
     strip(g,sand,f,u,y+.297,unit*.44,.213,.138)
    }
   }
  }
  if(!front)for(let j=0;j<=count;j++){
   panel(g,cream,f,j*unit,8.571,.384,h-9.956,.031,.184)
   panel(g,cream,f,j*unit,h-2.11,.607,.469,.082,.252)
   if(j%3===0)strip(g,honey,f,j*unit,9.24,.079,h-11.307,.197)
  }
  if(front){
   for(let j=0;j<=count;j++){
    const x=j*unit
    panel(g,limestone,f,x,2.517,.583,5.407,0,.326)
    for(let i=0;i<7;i++)strip(g,smoke,f,x,2.69+i*.733,.597,.036,.332)
    if(formal)column(g,f.p(x,8.614,.445),h-10.01,.385)
    else{
     panel(g,cream,f,x,8.613,.47,h-10.028,0,.296)
     panel(g,limestone,f,x,h-2.121,.691,.674,.07,.374)
    }
    strip(g,honey,f,x,9.11,.082,h-11.243,formal?.84:.326)
    panel(g,led,f,x,8.616,.433,.131,.323,.53)
   }
   for(let j=0;j<count*6;j++)panel(g,cream,f,(j+.5)*unit/6,h-.627,.22,.247,.237,.502)
  }
 }
 function mansard(g,w,d,h,r,m=red){
  const W=w/2+.447,D=d/2+.447,C=-d/2
  const ring=(u,v)=>[-u,C+v,u,C+v,u,C-v,-u,C-v]
  const upper=ring(W-3.84,D-3.84)
  skirt(g.use(m),ring(W,D),h+.102,upper,h+r)
  g.use(tile).box(0,h+r,C,2*W-7.68,.18,2*D-7.68)
  for(const k of both){
   g.use(honey).box(0,h+r+.083,C+k*(D-3.84),2*W-7.6,.102,.086)
   for(const s of both)line(g,honey,[k*W,h+.181,C+s*D],[k*(W-3.84),h+r+.058,C+s*(D-3.84)],.109)
   for(let j=-Math.floor(W)+4;j<W-4;j++)line(g,tile,[j,h+.165,C+k*D],[j,h+r+.078,C+k*(D-3.84)],.067)
  }
  // Ridge flashings and rooflights sit behind the parapet, within the roof.
  const Y=h+r+.127
  for(let s of both){
   const z=C+s*(D-6.04)
   g.use(charcoal).box(0,Y+.201,z,w-14,.404,.738)
   for(let j=0;j<6;j++)g.use(zinc).box(0,Y+.087+j*.073,z+s*.364,w-14,.028,.044)
  }
  const length=Math.min(19.8,w*.483)
  for(let s of both){
   g.use(sideGlass).quad([-length,Y,C+s*4.119],[length,Y,C+s*4.119],[length,Y+1.873,C],[-length,Y+1.873,C])
   for(let j=-10;j<=10;j++){
    const x=length*j/10
    line(g,zinc,[x,Y,C+s*4.119],[x,Y+1.891,C],.104)
   }
   g.use(metal).face3([s*length,Y,C-4.119],[s*length,Y,C+4.119],[s*length,Y+1.873,C])
  }
  for(let s of both)for(let j of both){
   const X=s*(W-5.591),Z=C+j*(D-5.419)
   g.use(ochre).box(X,Y+1.033,Z,1.016,2.544,1.146)
   g.use(cream).box(X,Y+2.297,Z,1.339,.274,1.44)
   for(let k of both)cylinder(g,copper,X+k*.246,Z,Y+2.438,.568,.161,.187,8)
  }
  // Projecting roof windows with triangular or round caps.
  const count=Math.floor(w/5)
  for(let j=0;j<count;j++){
   const x=(j+.5)*w/count-W+.447
   if(abs(x)>W-3.2)continue
   g.use(cream).box(x,h+1.52,-1.16,2.178,2.608,2.406)
   g.use(sideGlass).box(x,h+1.506,.062,1.663,2.062,.087)
   g.use(brass).box(x,h+1.506,.127,.072,2.076,.081)
   g.use(tile).face3([x-1.26,h+2.806,.199],[x+1.26,h+2.806,.199],[x,h+3.664,.199])
   for(let s of both){
    const a=[x+s*1.27,h+2.803,.227],b=[x,h+3.648,.227]
    g.use(copper).quad(a,b,[x,h+3.648,-2.48],[x+s*1.27,h+2.803,-2.48])
    line(g,honey,a,b,.129)
   }
  }
 }
 function hall(g,w,d,h,n,type,wall){
  g.use(wall).box(0,(ground+h)/2,-d/2,w,h-ground,d)
  const ring=[-w/2,0,w/2,0,w/2,-d,-w/2,-d]
  const faces=Face.ring(ring)
  for(let i=0;i<4;i++)frontage(g,faces[i],i%2?round(d/5.45):n,h,i===0?type:'back',wall)
  if(type!=='theater')mansard(g,w,d,h,5.62)
  return faces[0]
 }
 // Tapered corner drums at the two main junctions. A separate glazed
 // lantern uses an open lower arcade and meridian ribs across the cap.
 function rotunda(g,x,z,r,h,lantern=false){
  const n=lantern?18:14,bays=Array.from({length:n},(_,j)=>{
   const a=j*TAU/n,b=(j+1)*TAU/n
   return Face.from(x+r*sin(a),z+r*cos(a),x+r*sin(b),z+r*cos(b))
  })
  const band=(m,y,height,width)=>cylinder(g,m,x,z,y,height,r+width,r+width,n)
  band(lantern?limestone:sand,ground,h-ground,r*(Math.cos(PI/n)-1)-.012)
  for(let [y,hh,m,t] of [[2.176,.633,stone,.273],[8.138,.411,cream,.391],[8.55,.091,led,.434],[h-1.93,.181,cream,.397],[h-.96,.62,cream,.535],[h-.337,.164,honey,.598]])band(m,y,hh,t)
  for(let j=0;j<n;j++){
   const f=bays[j],u=f.len/2
   bay(g,f,u,2.82,u*1.391,4.834,'arcade',j%3?shop:glass)
   if(lantern){
    bay(g,f,u,9.264,u*1.46,h-11.931,'arch',j%3?sideGlass:light)
   }else{
    for(let k=0;k<3;k++)bay(g,f,u,9.13+k*5.064,u*1.423,3.971,k===2?'arch':'grand',rooms[(j+3*k)%8])
   }
   column(g,f.p(0,8.712,.291),h-10.591,.315)
   strip(g,honey,f,0,9.374,.103,h-11.866,.617)
  }
  const deck=h+(lantern?4.834:3.137)
  band(lantern?glass:cream,h-.069,deck-h+.071,-.563)
  for(let j=0;j<n;j++){
   const a=j*TAU/n,u=sin(a),v=cos(a)
   const q=[x+r*u,h,z+r*v]
   if(lantern)column(g,q,deck-h,.313)
   else{
    const f=bays[j],w=f.len*.526
    strip(g,shade,f,f.len/2,h+.237,w,2.42,-.131)
    panel(g,cream,f,0,h,.581,3.12,-.703,.146)
   }
  }
  band(cream,deck-.101,.322,.011)
  band(led,deck+.222,.126,.102)
  const shell=lantern?[
   [1,0],[.997,.245],[.934,.554],[.851,.809],[.679,1.04],[.433,1.218],[.197,1.274],[.041,1.284]
  ]:[[1,0],[1.036,.131],[.933,.209],[.867,.379],[.865,.766],[.826,.891],[.658,1.116],[.41,1.35],[.22,1.569],[.117,1.829]]
  const profile=shell.map(([R,Y])=>[r*R,deck+.36+r*Y])
  g.use(lantern?amber:charcoal).lathe(x,z,profile,n*2)
  for(let j=0;j<n;j++){
   const a=j*TAU/n,spine=profile.map(([R,Y])=>[x+(R+.039)*sin(a),Y,z+(R+.039)*cos(a)])
   g.use(lantern?brass:honey).tube(spine,lantern?.163:.083,6,false)
   if(lantern){
    g.use(led).tube(spine.map(([q,y,v])=>[q+.143*sin(a),y,v+.143*cos(a)]),.046,5,false)
   }
  }
  for(let j=1;j<profile.length;j+=lantern?1:3){
   const [R,Y]=profile[j]
   cylinder(g,lantern?honey:brass,x,z,Y-.032,.107,R+.083,R+.085,n*2)
  }
  const H=profile.at(-1)[1]
  cylinder(g,metal,x,z,H-.069,.578,1.057,.761)
  cylinder(g,brass,x,z,H+.502,1.119,.653,.543)
  cylinder(g,metal,x,z,H+1.6,3.974,.396,.041)
  bead(g,led,[x,H+1.71,z],.533)
  bead(g,led,[x,H+5.61,z],.157)
 }
 // First bend, on the bridge approach.
 const west=row(82,87,138,52)
 hall(west,65,45,25.651,13,'formal',sand)
 rotunda(west,24.78,-4.82,7.405,25.51)
 const middle=row(153,46,208,32)
 hall(middle,56,43,21.616,11,'arched',limestone)
 rotunda(middle,-19,-6.33,8.924,23.682,true)

 // Theatre. Set the central range back from the theatre's two raised
 // end bays. The great order straddles two levels of glazed entrances.
 const theater=row(224,32,308,18)
 const wf=84,H=24.83
 theater.use(ochre).box(0,13.465,-31,wf,22.73,62)
 const faces=Face.ring([-42,0,42,0,42,-62,-42,-62])
 for(let j=1;j<4;j++)frontage(theater,faces[j],j===2?17:12,H,'back',sand)
 const stage=new Face([0,0,0],1,0,84)
 for(const k of both){
  const X=k*33.4
  theater.use(limestone).box(X,14.464,-9.62,17.6,24.74,23.37)
  const wing=new Face([X-8.8,0,2.065],1,0,17.6)
  frontage(theater,wing,4,26.836,'arched',limestone)
  for(let t of both){
   const p=X+t*6.978
   theater.use(cream).box(p,16.143,2.445,1.552,16.962,.787)
   theater.use(honey).box(p,16.236,2.859,.093,15.96,.06)
  }
  theater.use(cream).box(X,27.458,-9.49,18.569,1.139,24.429)
  theater.use(honey).box(X,28.023,-9.49,18.685,.142,24.549)
  const ring=(w,d)=>[X-w,-9.49+d,X+w,-9.49+d,X+w,-9.49-d,X-w,-9.49-d]
  skirt(theater.use(red),ring(9.248,12.211),28.1,ring(4.19,5.746),33.7)
  theater.use(tile).box(X,33.706,-9.49,8.537,.31,11.622)
  for(let s of both)line(theater,honey,[X+s*9.248,28.13,2.75],[X+s*4.19,33.72,-3.712],.111)
  for(let i=-1;i<=1;i++){
   const u=X+4.43*i
   theater.use(cream).box(u,29.266,.266,2.137,2.189,3.231)
   theater.use(glass).box(u,29.276,1.925,1.762,1.677,.093)
   theater.use(copper).box(u,30.419,.292,2.539,.236,3.939)
  }
 }
 for(let j=-5;j<=5;j++){
  const x=j*4.418
  bay(theater,stage,x,3.147,3.757,5.899,'arcade',j%2?light:shop)
  bay(theater,stage,x,10.058,3.429,11.058,'arch',j%3?glass:light)
  strip(theater,brass,stage,x,14.771,3.438,.149,.183)
  strip(theater,cream,stage,x,15.009,3.676,.42,.195)
 }
 for(let j=0;j<12;j++)column(theater,[(j-5.5)*4.418,3.115,2.037],18.833,.642,true)
 for(const [m,y,h,d] of [[cream,21.842,.564,3.152],[honey,22.424,.147,3.316],[sand,22.598,1.723,2.944],[cream,24.294,.399,3.406],[led,24.719,.157,3.496]])panel(theater,m,stage,0,y,50.012,h,0,d)
 for(let i=-38;i<=38;i++)panel(theater,cream,stage,i*.641,24,.266,.319,2.928,3.28)
 parapet(theater,new Face([-24.79,0,0],1,0,49.58),24.912,49.58,2.905,16)
 for(let i=0;i<6;i++)theater.use(cream).box(0,2.184+i*.167,3.29-i*.455,49.877,.169,.497)
 theater.use(cream).box(0,2.61,1.401,49.811,1.013,2.948)
 theater.use(brass).box(0,23.295,2.985,14.36,1.628,.167)
 label(theater,'津 湾 大 剧 院',0,23.302,3.081,14.106,1.473,0,'#593429','#ffdd85')
 theater.use(red).box(0,25.003,-33.259,83.59,.325,57.439)
 theater.use(ochre).box(0,28.971,-38,44,8.166,32.971)
 theater.use(cream).box(0,32.625,-38,45,1.091,33.414)
 theater.use(honey).box(0,33.251,-38,45.046,.181,33.561)
 skirt(theater.use(tile),[-22,-21.36,22,-21.36,22,-54.64,-22,-54.64],33.29,[-16,-26,16,-26,16,-50,-16,-50],37.599)
 theater.use(red).box(0,37.61,-38,32.05,.107,24.102)
 for(let j=-9;j<=9;j++)theater.use(cream).box(j*2.273,28.606,-21.423,.33,6.462,.446)
 // Shallow barrel skylight just behind the parapet.
 function skylight(x,y,z,r,width){
  const pt=(u,a)=>[x+u,y+r*sin(a),z+r*cos(a)]
  for(let i=0;i<16;i++){
   const a=i*PI/16,b=(i+1)*PI/16,W=width/2
   theater.use(sideGlass).quad(pt(-W,a),pt(W,a),pt(W,b),pt(-W,b))
   for(let j=-8;j<=8;j++)line(theater,zinc,pt(W*j/8,a),pt(W*j/8,b),.123)
   line(theater,metal,pt(-W,a),pt(W,a),.127)
   for(let s of both)theater.use(zinc).face3(pt(s*W,a),pt(s*W,b),[x+s*W,y,z])
  }
 }
 skylight(0,24.986,-11.863,7.985,38.4)
 const east=row(326,17.51,410,13.065)
 hall(east,82,49,22.186,17,'formal',limestone)
 // A projecting three-bay frontispiece with broken cornice and a pediment.
 const ff=new Face([0,0,2.177],1,0,27)
 east.use(sand).box(0,13.437,.892,26.397,22.659,2.563)
 for(let j=-2;j<=2;j++){
  bay(east,ff,j*4.888,2.777,3.327,5.369,'arcade',shop)
  bay(east,ff,j*4.888,9.105,3.203,11.751,'arch',j%2?glass:light)
 }
 for(let j=0;j<6;j++)column(east,[(j-2.5)*4.882,8.436,2.754],13.235,.464,true)
 for(let [m,y,h,d] of [[cream,8.115,.382,1.517],[led,8.446,.086,1.591],[cream,21.578,.441,1.481],[ochre,22.035,1.531,1.275],[cream,23.627,.427,1.625],[led,24.101,.11,1.726]])panel(east,m,ff,0,y,27.002,h,0,d)
 const front=3.429
 east.use(cream).face3([-13.91,24.134,front],[13.91,24.134,front],[0,29.293,front])
 for(let k of both){
  const a=[13.91*k,24.134,front],b=[0,29.293,front]
  east.use(copper).quad(a,b,[0,29.293,-4.22],[13.91*k,24.134,-4.22])
  line(east,cream,a,b,.596)
  line(east,honey,[a[0],a[1],front+.348],[0,b[1],front+.348],.133)
 }
 east.use(brass).cylinder([0,26.183,front],[0,26.183,front+.25],1.484,1.471,20)
 east.use(cream).cylinder([0,26.183,front+.26],[0,26.183,front+.43],1.213,1.185,20)
 for(let j=0;j<16;j++)bead(east,brass,[1.35*cos(TAU*j/16),26.183+1.35*sin(TAU*j/16),front+.286],.134)
 // Curved arcade around the east end of the river bend. The tangent
 // lines below share endpoints, including the balustrade and roof soffit.
 const curve=put(new Geo()),cx=415,cz=100,R=84.362,count=23
 const p=(j,r,y)=>[cx+r*sin(j*PI/(2*count)),y,cz-r*cos(j*PI/(2*count))]
 const band=(m,j,r,q,y,Y)=>q<r?curve.use(m).quad(p(j,q,Y),p(j+1,q,Y),p(j+1,r,y),p(j,r,y)):curve.use(m).quad(p(j,r,y),p(j+1,r,y),p(j+1,q,Y),p(j,q,Y))
 for(let j=0;j<count;j++){
  const a=p(j+1,R,0),b=p(j,R,0),f=Face.from(a[0],a[2],b[0],b[2]),u=f.len/2
  const c=p(j,43,0),d=p(j+1,43,0),footprint=[a[0],a[2],b[0],b[2],c[0],c[2],d[0],d[2]]
  curve.use(j%2?limestone:sand).extrude(footprint,ground,20.113)
  bay(curve,f,u,2.881,3.864,5.13,'arcade',j%3?shop:light)
  bay(curve,f,u,9.478,3.542,8.787,'arch',rooms[(j*3)%8])
  strip(curve,cream,f,u,13.522,3.578,.303,.22)
  column(curve,p(j,R+.647,8.889),10.021,.535)
  for(let [y,h,m,d] of [[2.131,.568,stone,.363],[8.222,.586,cream,1.722],[8.812,.115,honey,1.779],[18.864,.527,cream,1.304],[19.422,.677,ochre,1.154],[20.126,.439,cream,1.62],[20.589,.154,led,1.707]])panel(curve,m,f,u,y,f.len+.123,h,0,d)
  parapet(curve,f,20.771,f.len,1.198,2)
  band(red,j,R-.894,R-7.693,20.237,26.989)
  band(tile,j,R-7.693,49,26.987,26.987)
  for(let k of [0,1,2]){
   const d=52.218+8.276*k
   band(sideGlass,j,d,d+3.079,27.055,28.447)
   band(zinc,j,d+3.079,d+5.669,28.447,27.055)
   line(curve,zinc,p(j,d,27.072),p(j,d+3.079,28.517),.164)
  }
  band(red,j,49,43,26.987,20.113)
  for(let k=0;k<5;k++)line(curve,tile,p(j+k*.2,R-.866,20.295),p(j+k*.2,R-7.642,27.041),.082)
  line(curve,led,p(j,R-7.64,27.094),p(j+1,R-7.64,27.094),.121)
  line(curve,zinc,p(j,43,13),p(j,43,20.154),.28)
  for(let k=0;k<3;k++)line(curve,glass,p(j+.134,42.939,4.806+k*4.81),p(j+.862,42.939,4.806+k*4.81),.169,3.416)
 }
 const end=row(501,101,503,123)
 hall(end,21,39,25.5,5,'arched',sand)
 rotunda(end,-2.433,-4.379,7.192,25.363)
 // A lower rounded pavilion set into the bend.
 const rot=place(431,26,.195)
 rotunda(rot,0,0,10.327,24.735,true)
}
