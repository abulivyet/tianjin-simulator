import {Geo} from 'toronto/core/geo.ts'
import {beam,Face,sheet,arch,archivolt} from 'toronto/models/landmarks/kit.ts'
import {buildTrees} from 'toronto/models/trees/index.ts'
import {populace} from './life.mjs'
import {weather,mat,pose,put,label,rod} from './scene.mjs'

// OpenFreeMap / OSM centre line, simplified only at the ends of the model.
// Historic photographs and inscriptions:
// https://www.aatu.com.cn/news/post/1166/
// https://rwtj.tjl.tj.cn/pic/view/type2/88.html
// https://travel.enorth.com.cn/system/2021/05/20/051401446.shtml
// The shops, neighbouring courtyards and pier are interpretations, not a survey.
const {abs,cos,sin,atan2,PI,hypot,round,max,min}=Math,t=2*PI,both=[-1,1]
const street=[[-1260,-1371],[-1227,-1323],[-1157,-1207],[-1141,-1184],[-1148,-1110],[-1150,-998],[-1152,-980],[-1152,-952]]
function lane(z){
 let j=1;while(j<street.length-1&&street[j][1]<z)j++
 const [x,u]=street[j-1],[X,U]=street[j],k=(X-x)/(U-u)
 return [x+(z-u)*k,atan2(k,1)]
}
// West-bank pedestrian link. The kerb-side walk passes inland of the bus
// shelter. The zebra is offset by 1.25 m to pass between the actual bollards
// at road.frame(951.93) in traffic8, then exits between the riverside trees.
const link=[[-1229.75,-1327],[-1053.6,-1327],[-1054.35,-1272],[-1049.932,-1241.403],[-1046.962,-1241.615],[-1027.361,-1244.415],[-1021.026,-1245.321]]
function approach(x,z){
 for(let i=1;i<link.length;i++){
  const [a,b]=link[i-1],[c,d]=link[i],u=c-a,v=d-b
  const f=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
  if(hypot(x-a-f*u,z-b-f*v)<(i<4?1.52:.804))return true
 }
 return false
}
export function guwenFloor(x,z){
 if(z<-1366||z> -952||x< -1275||x> -1019)return NaN
 if(z>=-1329&&z< -1239&&approach(x,z))return 2.1
 if(x> -1162&&x< -1121&&abs(z+1145)<11.22)return 2.1
 if(abs(z+965)<2.3&&x> -1199&&x< -1107)return 2.1
 const [u,a]=lane(z)
 return abs((x-u)*cos(a))<(abs(z+980)<3.2?2.69:3.42)?2.1:NaN
}
export function guwen(){
 const scene=(x=0,z=0,a=0)=>put(new Geo(),pose(x,0,z,a)),g=scene()
 const dark=mat('313d45',0,.15),slate=mat('556067',0,.15,.043,'efaa73'),ridge=mat('768187',0,.19,.096,'ffa453')
 const tile=mat('226258',0,.29,.083,'64cd95'),sea=mat('408f78',0,.23,.205,'50ce91'),sky=mat('1d496b',0,.12,.202,'4ca6ef')
 const red=mat('a83120',0,.15,.213,'ff4c1c'),wine=mat('85251a',0,.09,.188,'ff5328'),wood=mat('63321e',7,.02,.076,'ff5f28')
 const deep=mat('391f1d',7),jade=mat('197267',0,.09,.177,'41ce9c')
 const gold=mat('e0ad54',0,.47,.53,'ffc54b'),light=mat('ffe3a6',0,.13,1.92,'ffac41'),silk=mat('e33318',0,.063,1.56,'ff3b0b')
 const honey=mat('ff8942',0,.13,2.02,'ff6c12'),paper=mat('dccdae',0,.07,.58,'ffce7a')
 const ash=mat('a6a49d',8,.029,.086,'ffcc83'),grey=mat('777872',8,.02,.064,'ffac6b'),ivory=mat('d9d2bf',8,.035,.19,'ffcc90')
 const greyTile=mat('ada79c',3),slabs=mat('90897d',3),border=mat('696760',3),joint=mat('cbbeab',3)
 const ink=mat('212c33',0,.34),glass=mat('38474a',2,.16,.38,'ffa935'),window=mat('594739',2,.14,.77,'ffbf51'),pine=mat('567441',4)
 const frame=(b,m,A,B,w,h=w)=>beam(b.use(m),A,B,w,h)
 const cyl=(b,m,x,y,z,r,h,n=10,R=r)=>b.use(m).cylinder([x,y,z],[x,y+h,z],r,R,n)
 const ball=(b,m,x,y,z,w,h=w,d=w,n=8,l=4)=>b.use(m).ellipsoid([x,y,z],[w,h,d],n,l)
 const panel=(b,m,x,y,z,w,h)=>b.use(m).quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z])
 function sign(b,name,x,y,z,w,h,F=1,bg='#242621',fg='#ffdd93'){
  b.use(gold).box(x,y,z,w+.123,h+.127,.081)
  const first=b.vertexCount
  label(b,name,x,y,z+F*.044,w,h,F<0?PI:0,bg,fg)
  const crop=min(1,.084*name.length+.079)
  for(let i=first;i<b.vertexCount;i++)b.uv[2*i]=.5+(b.uv[2*i]-.5)*crop
 }
 function lantern(b,x,y,z,r,detail=false){
  const scale=r/.333
  rod(b,wood,[x,y+r*.859,z],[x,y+r*1.91,z],.022,4)
  ball(b,silk,x,y,z,r,r*.974,r,detail?11:7,detail?6:4)
  for(let e of both)cyl(b,gold,x,y+r*e*.913-.046*scale,z,r*.476,.091*scale,7)
  b.use(honey).box(x,y-r*1.27,z,r*.149,r*.586,r*.148)
  if(detail)for(let i=0;i<8;i++){
   const a=i*t/8,P=(v,k)=>[x+r*k*sin(a),y+v*r,z+r*k*cos(a)]
   b.use(gold).tube([P(-.883,.492),P(-.44,.902),P(0,1.02),P(.44,.902),P(.883,.492)],.007*scale,4,false)
  }
 }
 function post(b,x,z,y,h,r,m=red){
  cyl(b,ivory,x,y,z,r*1.37,.28,9)
  cyl(b,m,x,y+.28,z,r,h-.28,9)
  cyl(b,gold,x,y+h-.26,z,r*1.084,.089,9)
 }
 // A curve swept from tile edge to ridge. Hip ends shorten only below the
 // change of slope, then the gable walls rise vertically to meet the ridge.
 function roof(b,x,y,z,W,D,H,type=0,glaze=false){
  const m=glaze?tile:dark,trim=glaze?sea:ridge,w=W*.5,d=D*.5,n=[4,8,15][type],steps=[2,4,6][type]
  const tip=min(.8*H,.52*d,.29*w),S=w-tip,A=.253*H
  const height=v=>H*(.31*v+.69*v*v)
  for(let e of both){
   const p=(u,v)=>[x+u*(w-tip*min(1,2*v)),y+height(v)+A*Math.pow(abs(u),6)*max(0,1-2*v),z+e*d*(1-v)]
   for(let j=0;j<n;j++){
    const a=j*2/n-1,c=(j+1)*2/n-1
    for(let k=0;k<steps;k++){
     const l=k/steps,h=(k+1)/steps,L=p(a,l),R=p(c,l),U=p(c,h),V=p(a,h)
     b.use(m).quad(...(e===1?[L,R,U,V]:[R,L,V,U]))
     if(!k){
      const down=q=>[q[0],q[1]-.205,q[2]]
      b.use(trim).quad(down(L),down(R),R,L)
      if(type)frame(b,light,down(L),down(R),.046)
     }
    }
   }
   for(let side of both){
    const u=p(side,0),v=p(side,.5),a=[v[0],v[1],z],tip=[u[0],u[1],z],peak=p(side,1)
    b.use(m).quad(u,v,a,tip)
    b.use(wood).face3(v,peak,a)
    if(type){
     frame(b,trim,u,v,.124);frame(b,trim,v,peak,.121)
     frame(b,light,u,tip,.056)
     const top=[peak[0]+side*.125,peak[1]+.311,peak[2]]
     frame(b,trim,peak,top,.181)
    }
   }
   if(type===2){
    for(let k=1;k<n*3;k++){
     const u=2*k/(n*3)-1
     const points=Array.from({length:steps+1},(_,i)=>p(u,i/steps))
     b.use(trim).tube(points,.037,4,false)
    }
    for(let j=0;j<13;j++){
     const X=(j-6)*S*.149
     b.use(j%2?gold:jade).box(x+X,y-.249,z+e*(d-.347),.194,.226,.671)
    }
   }
  }
  b.use(wood).box(x,y-.126,z,W-.12,.19,D-.14)
  b.use(trim).box(x,y+H+.049,z,S*2+.266,.207,.25)
  if(type) b.use(light).box(x,y+H+.148,z,S*2+.207,.047,.271)
  if(type===2)for(const e of both){
   for(let i=0;i<3;i++)ball(b,trim,x+e*(S+.084*i),y+H+.21+i*.131,z,.188-i*.034,.171,.156,7,4)
   b.use(trim).tube([[x+e*(S-.347),y+H+.071,z],[x+e*(S-.257),y+H+.392,z],[x+e*(S+.14),y+H+.696,z],[x+e*(S+.35),y+H+.578,z]],.093,6)
  }
 }
 // Blue/green spiral-painted lintel with key fret and gilded rosettes.
 function lintel(b,x,y,z,w,h,F=1,detail=false){
  b.use(sky).box(x,y,z,w,h,.243)
  const face=z+F*.137
  for(let s of both){
   b.use(jade).box(x,y+s*h*.377,face,w,h*.205,.09)
   b.use(gold).box(x,y+s*h*.289,face+F*.061,w,.046,.06)
  }
  const n=round(w/(detail?1.284:1.794))
  for(let i=0;i<n;i++){
   const X=x+(i+.5-n*.5)*w/n,Y=h*.209
   for(let e of both){
    const P=(a,c)=>[X+e*a,y+c,face+F*.051]
    b.use(sea).quad(P(.05,0),P(.245,Y),P(.527,0),P(.245,-Y))
    if(detail)b.use(gold).quad(P(.141,0),P(.255,Y*.68),P(.43,0),P(.255,-Y*.68))
   }
   if(detail)ball(b,gold,X,y,face+F*.068,.097,.097,.052,6,3)
  }
 }
 function gateway(){
  const b=scene(-1152,-980)
  for(let e of both)for(const i of [3.83,8.34]){
   const x=e*i,h=i===3.83?9.71:7.91
   post(b,x,0,2.184,h,.379)
   for(const F of both){
    b.use(ash).bevelBox(x,2.818,F*.641,1.222,1.37,1.572,.144)
    b.use(ivory).bevelBox(x,3.451,F*.734,1.107,.238,1.467,.078)
    frame(b,wine,[x,3.427,F*1.247],[x,6.317,0],.268)
    b.use(red).box(x,7.651,F*.351,.627,5.913,.146)
    for(const v of [7.453,8.14,9.086,9.577]){
     b.use(jade).box(x,v,F*.314,1.015,.284,.471)
     b.use(gold).box(x,v,F*.556,.819,.052,.062)
    }
   }
  }
  for(const e of both){
   const x=e*6.07
   roof(b,x,10.027,0,6.971,4.13,1.439,2,true)
   b.use(wine).box(x,7.01,0,4.398,.291,.636)
   for(let k=0;k<9;k++)b.use(red).box(x+(k-4)*.426,7.544,0,.111,1.17,.24)
   for(let F of both){
    lintel(b,x,8.314,F*.373,4.529,.869,F,true)
    lintel(b,x,9.333,F*.38,4.556,.572,F)
    if(F>0)for(let k of both)lantern(b,x+k*1.152,6.36,0,.401)
   }
  }
  b.use(wine).box(0,8.096,0,7.664,.31,.651)
  for(let i=-8;i<=8;i++)b.use(wine).box(i*.43,8.497,0,.092,.772,.322)
  for(let F of both){
   lintel(b,0,9.042,F*.39,7.854,.617,F,true)
   lintel(b,0,10.066,F*.379,7.885,1.492,F,true)
   lintel(b,0,11.389,F*.374,8.71,.699,F,true)
   sign(b,F===1?'津门故里':'晴雪',0,10.06,F*.689,5.163,1.369,F,'#103a48','#ffdc84')
   for(let i=-4;i<=4;i++){
    const x=i*1.035
    for(let k=0;k<3;k++)b.use(k%2?jade:sky).box(x,11.78+k*.121,F*(.45+k*.077),.346+k*.15,.125,.877+k*.313)
   }
  }
  for(let e of both){
   for(let i=0;i<3;i++){
    const q=(i+.5)*.751
    frame(b,jade,[e*(3.73-q),8.023,0],[e*(3.729-q*.624),7.034+q*.34,0],.167)
   }
   frame(b,wine,[e*3.66,6.939,0],[e*1.344,8.11,0],.191)
   lantern(b,2.34*e,7.352,0,.526,true)
   // Banners like the tall red standards at the southern entrance.
   const X=e*10.77
   cyl(b,ivory,X,2.1,1.006,.44,.48)
   cyl(b,red,X,2.58,1.006,.107,12.59)
   cyl(b,gold,X,15.09,1.006,.149,.653,9,.014)
   b.use(red).box(X,13.916,1.011,.63,2.274,.122)
   for(let j=0;j<5;j++)lantern(b,X,11.799-j*.894,1.006,.427)
  }
  roof(b,0,12.099,0,11.345,5.433,1.875,2,true)
  // The blank end walls of the two corner shops carry recessed brick fretwork.
  for(const k of both){
   const X=lane(-990)[0]+13.155*k+1152,Z=-10+7.31+sin(lane(-990)[1])*(-k)*8.502
   const z=Z+.054
   b.use(grey).box(X,6.127,z,7.69,5.48,.057)
   b.use(ash).box(X,6.127,z+.037,7.281,5.149,.079)
   for(let i=-1;i<=1;i++){
    panel(b,grey,X+i*2.054,6.122,z+.119,1.831,4.392)
    panel(b,deep,X+i*2.054,6.122,z+.139,1.617,4.158)
    panel(b,glass,X+i*2.054,6.122,z+.15,1.46,3.991)
    for(let j=-1;j<=1;j++)panel(b,wood,X+i*2.054+.348*j,6.122,z+.159,.057,4.011)
    for(let j=-2;j<=2;j++)panel(b,wood,X+i*2.054,6.122+j*.737,z+.164,1.51,.086)
   }
   b.use(ivory).box(X,3.572,z+.118,7.681,.158,.294)
   b.use(wood).box(X,8.943,z+.115,7.996,.231,.282)
  }
 }
 gateway()
 // Local +Z looks east out of the temple gate. The stage opens west.
 function temple(){
  const b=scene(-1165,-1145,PI/2),f=new Face([0,0,0],1,0,1)
  b.use(ash).box(0,4.556,-1.52,6.314,4.94,3.04)
  sheet(b.use(deep),f,arch(-1.768,2.181,1.768,4.576,1.768,14),[],.036)
  archivolt(b.use(ivory),f,0,4.576,1.76,.288,.113,14,2.152,true)
  for(const e of both){
   const x=e*2.446
   b.use(wine).box(e*1.533,3.876,.069,.45,3.413,.126)
   for(let j=0;j<6;j++)ball(b,gold,e*1.533,2.473+j*.529,.166,.038)
   b.use(ash).box(x,4.748,.159,.56,5.212,.226)
   b.use(ivory).box(x,2.467,.225,.683,.69,.47)
   b.use(grey).box(x,6.671,.231,.775,.29,.536)
   for(let i=0;i<13;i++)b.use(grey).box(x,2.966+i*.269,.284,.594,.028,.03)
   for(const z of [-.54,.05]){
    b.use(ash).box(e*12.533,3.933,z-1,18.917,3.673,.514)
    b.use(grey).box(e*12.533,5.937,z-1,18.923,.397,.773)
   }
   for(let i=0;i<5;i++){
    const u=e*(4.582+i*3.874)
    b.use(ivory).box(u,4.243,-.538,3.23,2.673,.203)
    b.use(ash).box(u,4.243,-.413,3.005,2.483,.121)
    for(let s of both)b.use(grey).box(u,4.237+s*1.021,-.331,2.601,.075,.082)
   }
   // Two timber masts mark the entrance from across the square.
   const u=e*6.716
   b.use(ash).bevelBox(u,2.946,1.157,1.298,1.654,1.298,.109)
   cyl(b,wood,u,3.662,1.157,.157,16.898,9,.072)
   for(let i=0;i<3;i++)b.use(wine).box(u,16.216+i*1.368,1.157,1.683-i*.377,.132,1.683-i*.377)
   cyl(b,gold,u,20.487,1.157,.144,.742,8,.011)
   for(let j=0;j<6;j++)lantern(b,u,15.529-j*.843,1.157,.385)
   for(let j=0;j<3;j++){
    const X=e*(8.693+j*4.968)
    lantern(b,X,7.08,.443,.39)
   }
   rod(b,ink,[u,7.591,.388],[e*20.01,7.591,.388],.027,5)
   b.use(ivory).box(e*6.947,2.964,.082,.576,1.672,.2)
  }
  for(let k of both){
   for(let i=0;i<5;i++){
    const X=k*(4.582+i*3.874)
    for(let j=0;j<8;j++){
     const a=t*j/8
     ball(b,grey,X+.411*cos(a),4.238+.411*sin(a),-.321,.158,.158,.094,6,3)
    }
    ball(b,ivory,X,4.238,-.285,.23,.23,.067,8,4)
   }
   for(let i=0;i<3;i++){
    const u=k*(4.733+i*1.131)
    b.use(grey).box(u,5.611,.042,.59,.17,.312)
   }
   b.use(wood).box(k*12.613,7.581,.331,16.093,.069,.084)
   cyl(b,wine,k*20.6,2.127,.331,.101,5.665)
   cyl(b,wine,k*4.574,2.127,.33,.101,5.665)
  }
  sign(b,'宮后天建敕',0,6.808,.253,3.49,.707,1,'#a69c84','#2b2b21')
  roof(b,0,7.318,-1.52,8.223,5.289,1.977,2)
  for(const e of both)for(let j=0;j<4;j++){
   const u=e*(2.11+.466*j)
   ball(b,grey,u,9.48-.408*j,-1.52,.159,.199,.123)
  }
  // Reinforced roof ridges and window bays of the enclosed courtyards.
  function hall(x,z,w,d,H,top=false){
   b.use(ivory).box(x,2.488,z,w+.901,.783,d+1.39)
   b.use(grey).box(x,(H+2.87)/2,z,w,H-2.87,d)
   const n=round(w/3.66)
   for(let i=0;i<n;i++){
    const u=x+(i+.5-n*.5)*w/n
    panel(b,wine,u,(H+2.73)/2,z+d/2+.04,w/n-.323,H-3.612)
    for(let j=-1;j<=1;j++)panel(b,i%2?window:glass,u+j*.876,(H+4.098)/2,z+d/2+.065,.767,H-5.156)
    post(b,u-w/n*.5,z+d/2+.48,2.849,H-2.869,.153)
   }
   post(b,x+w/2,z+d/2+.48,2.849,H-2.869,.153)
   lintel(b,x,H-.514,z+d/2+.579,w+.327,.679)
   roof(b,x,H,z,w+2.83,d+3.127,top?3.608:2.693,1)
   if(top){
    b.use(wine).box(x,H+1.916,z,w*.84,3.632,d*.689)
    for(let i=-2;i<=2;i++){
     panel(b,deep,x+w*.148*i,H+2.24,z+d*.346,w*.129,1.777)
     panel(b,glass,x+w*.148*i,H+2.24,z+d*.354,w*.103,1.49)
     panel(b,red,x+w*.148*i,H+2.24,z+d*.356,.063,1.517)
    }
    b.use(gold).box(x,H+1.361,z+d*.36,w*.8,.079,.083)
    roof(b,x,H+3.52,z,w*.884,d*.776,2.875,1)
   }
  }
  hall(0,-19.941,16.21,8.48,8.731)
  hall(0,-45.82,23.73,12.018,10.061,true)
  hall(0,-74.061,24.729,10.976,12.663)
  for(let e of both){
   hall(e*15.326,-9.569,7.272,6.841,8.017,true)
   for(const j of [0,1])hall(e*20.174,-31.229-j*23.32,9.673,19.123,7.563)
   b.use(ash).box(e*26.1,3.916,-43.32,.715,3.766,85.44)
   b.use(dark).box(e*26.1,5.886,-43.32,1.11,.35,85.44)
  }
  b.use(ash).box(0,3.916,-85.891,52.321,3.766,.83)
  // The raised stage faces the temple, with a copper-red coffered interior.
  const s=scene(-1115,-1145,-PI/2)
  s.use(ash).box(0,3.131,0,17.032,2.062,10)
  s.use(ivory).box(0,4.191,0,17.463,.292,10.378)
  s.use(wine).box(0,6.802,-2.51,16.591,5.227,4.749)
  for(let i=-4;i<=4;i++){
   panel(s,deep,i*1.772,6.86,-.076,1.634,4.627)
   for(let j=-2;j<=2;j++)panel(s,wood,i*1.772+j*.286,6.76,-.042,.081,4.213)
   for(let j=0;j<3;j++)panel(s,gold,i*1.772,5.266+j*1.523,-.028,1.478,.074)
  }
  for(let i of [-8,-5.889,5.889,8]){
   post(s,i,4.619,4.263,5.255,.217)
   lantern(s,i*.888,8.239,4.744,.439)
  }
  for(let e of both){
   s.use(red).box(e*7.15,5.211,4.98,2.31,.141,.141)
   for(let j=0;j<8;j++)s.use(red).box(e*(6.229+j*.259),4.786,4.98,.072,.846,.082)
  }
  lintel(s,0,9.246,4.648,16.951,.892,1,true)
  sign(s,'天均奏樂',0,8.913,4.988,5.17,1.217)
  roof(s,0,9.855,0,19.628,12.479,3.312,2)
  s.use(wine).box(0,11.634,0,14.446,3.469,8.084)
  lintel(s,0,13.03,4.179,14.692,.806)
  for(let i=-4;i<=4;i++){
   const u=i*1.509
   panel(s,deep,u,11.961,4.115,1.337,1.96)
   panel(s,window,u,11.961,4.122,1.256,1.797)
   for(let j=-1;j<=1;j++)panel(s,red,u+.338*j,11.961,4.159,.063,1.811)
   panel(s,red,u,12.348,4.165,1.27,.111)
  }
  s.use(gold).box(0,11.053,4.253,13.578,.111,.098)
  roof(s,0,13.559,0,16.692,10.701,3.07,1)
 }
 temple()
 const names=['泥人张','杨柳青年画','桂发祥','风筝魏','老茶馆','津味糕点','文房四宝','津门茶汤','杨柳青画社','糖葫芦','津味小吃','古玩玉器','花鸟鱼虫','煎饼果子','手工剪纸','天津麻花','果仁张','耳朵眼炸糕']
 const shops=new Map()
 function storefront(id){
  if(shops.has(id))return shops.get(id)
  const b=new Geo(),two=id%5!==2,W=14.62,H=two?10.093:6.684,d=9.26
  const frameColor=[wine,wood,deep,red][id%4],body=[ash,grey,ivory][id%3]
  b.use(body).box(0,(H+2.1)/2,-d/2,W,H-2.1,d)
  b.use(ash).box(0,2.246,-d/2+.486,W+.333,.369,d+1.77)
  for(let k=-2;k<=2;k++){
   const u=k*2.633
   panel(b,frameColor,u,3.89,.063,2.591,3.144)
   panel(b,k%2?glass:window,u,4.006,.121,2.339,k===0?2.898:2.238)
   for(const e of both){
    panel(b,frameColor,u+e*.419,4.028,.141,.084,2.416)
    panel(b,frameColor,u,4.119+e*.698,.168,2.406,.082)
   }
   if(two){
    panel(b,frameColor,u,8.016,.031,2.583,2.725)
    panel(b,k%3?glass:window,u,8.192,.064,2.231,1.949)
    for(let j=-2;j<=2;j++)panel(b,frameColor,u+j*.384,8.199,.086,.073,2.025)
    for(let j of [7.723,8.621])panel(b,frameColor,u,j,.116,2.317,.071)
   }
  }
  for(let k of [-1,1]){
   b.use(frameColor).box(k*6.708,(2.45+H)/2,.211,.259,H-2.45,.439)
   if(two)b.use(frameColor).box(k*2.865,8.086,.113,.176,3.343,.28)
   lantern(b,k*5.931,5.096,1.127,.357)
   if(two)lantern(b,k*4.269,9.203,.917,.333)
  }
  b.use(frameColor).box(0,5.856,.217,13.688,.933,.616)
  b.use(jade).box(0,6.212,.446,13.736,.197,.273)
  sign(b,names[id],0,5.807,.604,min(6.45,names[id].length*.905+.954),1.013,1,['#302922','#863220','#173d36','#2c373e'][id%4])
  if(two){
   b.use(frameColor).box(0,9.649,.204,W,.626,.447)
   b.use(gold).box(0,9.384,.479,W,.043,.06)
   b.use(dark).quad([-7.47,6.264,1.538],[7.47,6.264,1.538],[7.47,6.874,-.093],[-7.47,6.874,-.093])
   b.use(light).box(0,6.201,1.551,14.957,.067,.117)
   b.use(frameColor).box(0,6.412,.745,14.636,.182,1.409)
   if(id%3===1){
    b.use(frameColor).box(0,7.405,1.015,12.343,.124,.123)
    for(let k=-15;k<=15;k++)b.use(frameColor).box(k*.403,7.049,1.011,.056,.732,.06)
   }
  }
  for(const e of both)b.use(ash).box(e*(W/2-.273),(H+2.1)/2,-d/2+.29,.632,H-2.069,d+.752)
  roof(b,0,H,-d/2+.121,W+.472,d+2.71,2.578,1)
  shops.set(id,b)
  return b
 }
 function at(z,offset){
  const [x,a]=lane(z)
  return [x+offset*cos(a),z-offset*sin(a),a]
 }
 // Break the shop frontage for the temple court, the street bend and the
 // eastern approach to the pier. The column-free walking band is 6.8 m wide.
 for(const e of both){
  for(const [i,z] of [-990,-1006,-1022,-1038,-1054,-1070,-1086,-1102,-1119,-1174,-1199,-1215,-1229,-1243,-1257,-1271,-1285,-1299,-1313,-1348].entries()){
   if(i===18&&e===1||i===19&&e===-1)continue
   let [x,Z,a]=at(z,e*8.502)
   if(i<2)a=0
   if(i===10&&e<0)continue
   put(storefront((i*7+(e===1?3:0))%names.length),pose(x,0,Z,a-e*PI/2))
  }
 }
 // The dock lies just east of the embankment, parallel with the shoreline.
 // Moorings, fenders and a shallow covered waiting area stay within 12 m of it.
 function pier(){
  const b=scene(-1021.167,-1333,PI/2-.013887)
  const navy=mat('224054',0,.36),rubber=mat('1c2427'),blue=mat('456579',0,.35),beacon=mat('bcf3fb',0,.21,2.29,'50e1ff')
  const rail=(l,r,v,y=1.193)=>{
   b.use(ivory).box((l+r)/2,y+1.137,v,r-l,.067,.091).box((l+r)/2,y+.612,v,r-l,.057,.062)
   for(let i=0;i<=round((r-l)/1.44);i++)b.use(ivory).box(l+(r-l)*i/round((r-l)/1.44),y+.582,v,.067,1.139,.075)
  }
  b.use(navy).bevelBox(0,.364,6.655,59.77,1.203,8.03,.462)
  b.use(ash).box(0,1.055,6.655,60.04,.283,8.167)
  b.use(blue).box(0,.931,10.779,59.63,.415,.241)
  b.use(beacon).box(0,.811,10.915,59.737,.079,.041)
  for(let i=-7;i<=7;i++){
   const x=i*4.02
   b.use(rubber).tube(Array.from({length:13},(_,j)=>[x+.424*cos(j*t/12),.666+.424*sin(j*t/12),11.078]),.134,6,false)
   cyl(b,ink,x,1.192,10.49,.162,.269,8)
  }
  for(const x of [-25,-8,8,25]){
   cyl(b,navy,x,-.477,2.324,.341,5.814)
   cyl(b,ivory,x,4.53,2.324,.358,.811)
   cyl(b,light,x,5.342,2.324,.284,.215)
  }
  for(const e of both){
   const x=e*19.874
   frame(b,ash,[x,2.151,.139],[x,1.174,4.268],3.892,.19)
   for(const k of both){
    frame(b,ivory,[x+1.892*k,3.228,.121],[x+1.892*k,2.248,4.268],.087)
    for(let j=0;j<=6;j++)b.use(ivory).box(x+1.892*k,2.661-.162*j,.141+.686*j,.074,1.121,.079)
   }
   rail(e<0?-29.8:14.3,e<0?-14.3:29.8,10.42)
   for(const offset of [14.233,27.028])cyl(b,navy,e*offset,1.192,6.483,.078,4.27,8)
   frame(b,ivory,[29.76*e,2.331,2.713],[29.76*e,2.331,10.527],.077)
   for(let j=0;j<=5;j++)b.use(ivory).box(29.76*e,1.71,2.815+j*1.531,.079,1.19,.067)
  }
  b.use(blue).box(0,2.427,4.42,26.717,2.48,2.796)
  for(let i=-3;i<=3;i++){
   const x=i*3.725
   panel(b,i%2===1?window:glass,x,2.637,5.839,3.459,1.79)
   b.use(ivory).box(x,2.66,5.879,.073,1.834,.07)
  }
  for(let i=-4;i<=4;i++){
   const x=i*3.232
   b.use(ivory).box(x,2.896,8.911,.158,3.574,.167)
   frame(b,ivory,[x,3.394,8.911],[x,4.4,7.678],.128)
   frame(b,ivory,[x,3.394,8.911],[x,4.195,9.987],.128)
   b.use(light).box(x,3.859,6.477,2.422,.13,.18)
  }
  b.use(blue).box(0,4.22,6.143,28.293,.41,8.081)
  b.use(ivory).box(0,4.406,6.143,28.713,.261,8.42)
  b.use(beacon).box(0,4.53,10.39,28.681,.088,.148)
  b.use(navy).box(0,5.376,9.672,14.983,1.83,.411)
  sign(b,'古文化街码头',0,5.385,9.91,14.695,1.714,1,'#133b58','#ffffff')
  for(let k of both)for(let x of [-18.4,18.4]){
   rail(x-1.77,x+1.77,6.96+k*1.658)
   b.use(blue).box(x,1.694,6.979+k*1.645,3.527,.676,.077)
   b.use(light).box(x,2.168,6.979+k*1.65,3.527,.061,.082)
  }
  for(let i of [-13.5,-10.5,10.5,13.5]){
   b.use(red).tube(Array.from({length:13},(_,j)=>[i+.33*cos(j*t/12),2.311+.33*sin(j*t/12),9.145]),.089,6,false)
  }
 }
 pier()
 function paving(){
  for(let j=1;j<street.length;j++){
   const side=(i,d,y)=>{
    const [x,z]=street[i],a=lane(z-.015)[1],b=lane(z+.015)[1],c=(a+b)*.5,r=d/cos((b-a)*.5)
    return [x+cos(c)*r,y,z-sin(c)*r]
   }
   function strip(a,b,m,y){
    g.use(m).quad(side(j,a,y),side(j,b,y),side(j-1,b,y),side(j-1,a,y))
   }
   strip(-9,9,greyTile,2.131);strip(-3.42,3.42,slabs,2.137)
   for(let e of both){
    strip(e*3.74,e*3.42,border,2.139)
    strip(e*3.87,e*3.74,joint,2.14)
    strip(e*5.861,e*5.652,border,2.139)
   }
  }
  g.use(greyTile).box(-1142.201,2.124,-1145,44.893,.056,39.343)
  for(const e of both){
   g.use(border).box(-1142.183,2.153,-1145+e*11.778,44.752,.018,.417)
   g.use(joint).box(-1142.183,2.154,-1145+e*12.225,44.752,.018,.344)
  }
  g.use(slabs).box(-1142.192,2.156,-1145,44.752,.014,5.736)
  for(let i=-3;i<=3;i++){
   const x=-1142+i*5.755
   g.use(border).lathe(x,-1145,[[2.37,2.17],[2.21,2.17]],8)
   g.use(joint).lathe(x,-1145,[[2.11,2.17],[1.91,2.17]],8)
   g.use(joint).lathe(x,-1145,[[.891,2.17],[.47,2.17]],4)
  }
  // The east-west link stops at the inland edge of the riverside road.
  g.use(greyTile).box(-1137.5,2.12,-1327,174,.094,9.588)
  for(const e of both)g.use(border).box(-1137.5,2.176,-1327+e*3.885,174,.028,.343)
 }
 paving()
 function directions(){
  const accent=mat('34756b',0,.12,.286,'4bd9bc'),edge=mat('e6bb73',0,.17,.74,'ffb04c')
  function guide(A,B,w,y,arrows=true){
   const [X,Z]=A,u=B[0]-X,v=B[1]-Z,L=hypot(u,v),c=u/L,s=v/L
   const pt=(x,z,h)=>[X+c*x-s*z,h,Z+s*x+c*z]
   function strip(m,h,a,b,l=-.11,r=L+.11){g.use(m).quad(pt(l,b,h),pt(r,b,h),pt(r,a,h),pt(l,a,h))}
   if(w)strip(greyTile,y,-w,w)
   if(!arrows)return
   strip(accent,y+.015,-.207,.207)
   for(const k of both)strip(edge,y+.024,k*.23-.019,k*.23+.019)
   for(let j=2;j<L-1;j+=7.3){
    for(const k of both){
     const chevron=[pt(j,0,y+.031),pt(j-.185,k*.173,y+.031),pt(j-.052,k*.173,y+.031),pt(j+.136,0,y+.031)]
     g.use(edge).quad(...(k>0?chevron:chevron.reverse()))
    }
   }
  }
  guide(link[0],link[1],0,2.17)
  guide(link[1],link[2],1.959,2.153)
  guide(link[2],link[3],1.962,2.154)
  guide(link[3],link[4],1.12,2.151)
  // Leave the existing road paint unobstructed. Only bridge the gap in
  // the planted strip between the landing and the riverside promenade.
  guide([-1025.83,-1244.634],link[6],1.22,2.225,false)
  function waypost(x,z,a,text){
   const b=scene(x,z,a)
   cyl(b,ash,0,2.1,0,.245,.21)
   cyl(b,deep,0,2.31,0,.074,2.916,7)
   cyl(b,gold,0,5.227,0,.147,.123,7)
   b.use(wood).box(0,4.713,0,2.529,.732,.167)
   sign(b,text,0,4.713,.09,2.307,.539,1,'#164b46','#fff0bd')
   b.use(edge).box(0,5.087,0,2.733,.066,.286)
  }
  waypost(-1225.61,-1329.55,.14,'海河码头 →')
  waypost(-1051.413,-1327,-PI/2,'过街通道 →')
  waypost(-1052.127,-1240.335,PI,'← 海河码头')
  waypost(-1049.741,-1238.946,PI/2,'古文化街 →')
 }
 directions()
 function riverfront(){
  // Continuous commercial courtyards behind the quay. Roof lines break at
  // the access road opposite the cruise pontoon.
  const lanternHall=(w,d,H,hero)=>{
   const b=new Geo()
   b.use(ash).box(0,(H+2.083)/2,-d/2,w,H-2.083,d)
   b.use(grey).box(0,2.494,-d/2+.336,w+.62,.89,d+1.202)
   const n=round(w/4.1),levels=round((H-2.1)/4.12)
   for(let i=0;i<levels;i++){
    const h=(H-2.1)/levels,y=2.106+i*h
    for(let j=0;j<n;j++){
     const x=(j+.5-n*.5)*w/n
     panel(b,wine,x,y+h*.465,.063,w/n-.32,h*.867)
     panel(b,(i+j)%3?glass:window,x,y+h*.503,.099,w/n-.821,h*.61)
     for(let k of [-1,0,1])panel(b,wood,x+k*.675,y+h*.506,.145,.083,h*.614)
     panel(b,gold,x,y+h*.693,.184,w/n-.674,.082)
     b.use(red).box(x-w/(2*n),y+h*.471,.367,.299,h*.934,.357)
    }
    b.use(wine).box(w/2,y+h*.471,.367,.304,h*.934,.361)
    b.use(wine).box(0,y+h-.416,.314,w+.36,.642,.893)
    b.use(gold).box(0,y+h-.225,.824,w+.474,.118,.129)
    b.use(dark).quad([-w/2-.813,y+h-.017,1.817],[w/2+.813,y+h-.017,1.817],[w/2+.813,y+h+.661,-.13],[-w/2-.813,y+h+.661,-.13])
    b.use(light).box(0,y+h-.113,1.811,w+1.712,.123,.176)
    if(hero)for(let e of both)for(let k of [1,2])lantern(b,e*w*.18*k,y+h-1.131,1.364,.484)
   }
   roof(b,0,H+.193,-d/2,w+3.453,d+4.217,hero?4.516:3.196,1)
   for(let k=0;k<levels;k++){
    const y=2.21+(H-2.1)*(k+.479)/levels
    for(let j=0;j<n;j++){
     const x=(j+.5-n*.5)*w/n
     panel(b,deep,x,y,-d-.041,2.562,2.947)
     panel(b,(k+j)%3?glass:window,x,y,-d-.064,2.315,2.656)
     for(let k of both)panel(b,wine,x+k*.377,y,-d-.078,.118,2.676)
     panel(b,wine,x,y+.543,-d-.083,2.33,.095)
    }
    b.use(wine).box(0,y+1.723,-d-.087,w+.15,.221,.232)
   }
   if(hero){
    b.use(red).box(0,H+2.66,-d/2,w*.553,5.293,d*.618)
    for(let k=-2;k<=2;k++)panel(b,glass,k*w*.098,H+3.92,-d*.184,w*.071,1.726)
    roof(b,0,H+5.511,-d/2,w*.645,d*.832,3.987,1,true)
    for(let j=-2;j<=2;j++)panel(b,j%2?glass:window,j*w*.098,H+3.77,-d*.814,w*.073,1.972)
    sign(b,'古文化街',0,H+3.67,-d*.164,7.047,1.803)
   }
   return b
  }
  const riverHalls=[lanternHall(23,15,11.113),lanternHall(26,16,15.22),lanternHall(29,18,18.947,true)]
  for(let [x,z,a,i] of [[-1064,-1460,.16,0],[-1062,-1429,.01,1],[-1065,-1373,.012,2],[-1066,-1342,.024,0],[-1068,-1303,.034,2],[-1068,-1266,.042,1],[-1071,-1233,.051,0],[-1073,-1200,.079,1],[-1077,-1168,.088,2],[-1081,-1133,.113,0],[-1086,-1098,.118,1],[-1090,-1065,.125,0],[-1094,-1033,.134,1],[-1098,-998,.124,0]]){
   put(riverHalls[i],pose(x,0,z,PI/2-a))
  }
  const westSide=[[-1098.2,-1363],[-1123.2,-1361],[-1150,-1355],[-1177,-1353],[-1203,-1352],[-1101,-1302],[-1127,-1302],[-1155,-1298],]
  const classic=lanternHall(21,12,10.432)
  for(const [x,z] of westSide)put(classic,pose(x,0,z,z<-1327?0:PI))
 }
 riverfront()
 // Kites and tightly clustered candied hawthorn skewers on two cart types.
 function market(kite){
  const b=new Geo()
  b.use(wood).box(0,2.677,0,2.762,.963,1.092)
  b.use(wine).box(0,3.181,0,2.971,.119,1.246)
  for(const e of both){
   b.use(red).box(1.259*e,3.837,-.379,.127,2.153,.129)
   b.use(gold).box(1.26*e,2.678,.564,.084,.917,.037)
   b.use(deep).box(.887*e,2.42,.55,.283,.544,.115)
  }
  sign(b,kite?'风筝魏':'糖葫芦',0,2.662,.595,2.226,.634)
  for(let i=0;i<9;i++){
   const x=-1.594+i*.354
   b.use(i%2?paper:kite?jade:red).quad([x,4.7,.928],[x+.354,4.7,.928],[x+.354,5.006,-.827],[x,5.006,-.827])
   b.quad([x,4.439,.928],[x+.354,4.439,.928],[x+.354,4.7,.928],[x,4.7,.928])
  }
  if(kite){
   for(let j=-1;j<=1;j++){
    const x=j*.865
    const a=[x,4.472,0],d=[x,3.649,0],c=[x-.427,4.239,0],f=[x+.427,4.239,0]
    b.use(j===1?red:sky).quad(c,d,f,a)
    for(const k of both)b.use(gold).face3([x,4.277,.019],[x+k*.333,4.22,.019],[x,3.746,.019])
    rod(b,wood,[x,3.169,-.013],a,.02,4)
    for(let k of both)rod(b,red,[x,3.682,.016],[x+k*.126,3.359,.144],.021,4)
   }
  }else{
   for(let i=-3;i<=3;i++){
    const x=i*.354
    rod(b,gold,[x,3.217,-.072],[x,4.231,-.072],.018,4)
    for(let j=0;j<5;j++)ball(b,red,x,3.493+.142*j,-.058,.083,.085,.086,5,3)
   }
  }
  return b
 }
 // Festival lantern strands suspended between the two rows of shop eaves.
 for(const z of [-998,-1024,-1051,-1089,-1218,-1268]){
  const [x,a]=lane(z)
  const p=u=>[x+u*cos(a),7.312+.026*u*u,z-u*sin(a)]
  g.use(ink).tube(Array.from({length:17},(_,i)=>p(1.06*(i-8))),.027,4)
  for(let j=-3;j<=3;j++){
   const [u,y,v]=p(j*2.1)
   lantern(g,u,y-.448,v,.266)
  }
 }
 const carts=[market(false),market(true)],sellers=[],stands=[-996,-1008,-1028,-1043,-1065,-1097,-1110,-1209,-1246,-1267,-1291,-1307]
 for(const [j,z] of stands.entries()){
  const e=j%2?-1:1,[x,Z,a]=at(z,e*5.172)
  put(carts[j%3?1:0],pose(x,0,Z,a-e*PI/2))
  const [u,v]=at(z,e*6.052)
  sellers.push([u,v,a+e*PI/2])
 }
 // The shallow rooftops behind the street have no artificial shop signs.
 const homes=[]
 for(let i=0;i<6;i++){
  const b=new Geo(),w=19,d=13,y=i%3===1?6.757:9.958
  b.use(mat(['857972','bfa381','9c8c80','9c7865','a6a196','c8ad8a'][i],5)).box(0,(y+2.07)/2,0,w,y-2.07,d)
  b.use(wine).box(0,y-.257,0,w+.543,.417,d+.462)
  roof(b,0,y,0,w+1.37,d+1.413,2.641,0)
  homes.push(b)
 }
 for(let i=0;i<8;i++)for(let j=0;j<24;j++){
  const x=-1262+i*23,z=-1469+j*20.393,k=(i*5+j*7)%6
  if(abs(z+1327)<43 || z> -1401&&z< -1330&&x>-1160||z> -1191&&z< -1099&&x< -1102)continue
  if(z> -1377&&abs(x-lane(z)[0])<39||z> -1244&&x> -1125||z> -1298&&x> -1122&&x< -1093&&z< -1280)continue
  if(z< -1367&&abs((z+1368)-(x+1158)*1.835)<29&&x< -1144||z< -1367&&z> -1408&&x>=-1158)continue
  put(homes[k],pose(x,0,z,k%2?PI:0))
 }
 const trees=buildTrees()
 function plant(x,z,h){
  const b=trees[x<-1130?2:5],m=pose(x,2.1,z,sin(x-z)*2,h/b.height)
  put(b.wood[2],m);put(b.leaves[2],m)
 }
 for(let i of both){
  for(let j=0;j<3;j++)plant([-1159,-1135,-1124][j],-1145+i*16.26,7.7+sin(7*j+i))
  for(let j=0;j<6;j++)plant(-1061-j*22,-1327+i*7.389,7.12+sin(2*j+i))
  for(let j=0;j<6;j++)plant(-1188-j*11,-1145+i*19.68,8.747+sin(1.816*j+i))
  plant(-1152+i*15.7,-974,8.872)
 }
 function people(person){
  for(const [x,z,a] of sellers)person(()=>[x,2.145,z,a],'serve')
  // Some customers face the counters. Keep their feet outside the through lane.
  for(let i of [0,2,3,5,6,8,10]){
   const z=stands[i]
   const e=i%2?-1:1,[x,Z,a]=at(z,e*3.981)
   person(()=>[x,2.141,Z,a-e*PI/2],'rest')
  }
  for(const offset of [-8.311,7.478]){
   person(()=>[-1013.32,1.197,-1333-offset,-PI/2],'rest')
  }
  for(let i=0;i<32;i++){
   const r=2.23,H=360,arc=PI*r
   person(time=>{
    const d=time*1.17+17*i+6.21*sin(i*2.3)+67*(i%4)
    const f=d%(2*(H+arc)),e=f>H+arc?-1:1,l=e>0?f:f-H-arc
    const angle=max(0,l-H)/r,z=(e>0?-1338:-978)+e*(min(l,H)+r*sin(angle))
    const [x,a]=lane(z),[,A]=lane(z-1.776),[,B]=lane(z+1.776)
    return [x+e*r*cos(angle)/cos(a),2.134,z,(A+B)*.5+(e>0?PI:0)-angle,d]
   })
  }
  for(let [x,z,a] of [[-1159,-964,-.046],[-1158,-964,.146],[-1131,-1147,1.38],[-1132,-1148,1.678],[-1135,-1137,-1.428],[-1154,-1153,-1.812],[-1149,-1148,.393],[-1151,-1156,.879],[-1158,-1137,-1.35],[-1160,-1141,-1.783]]){
   person(()=>[x,2.16,z,a],'photo')
  }
  for(let i=0;i<6;i++){
   const x=-1096-i*19
   person(()=>[x,2.161,-1327+(i%2?2.18:-2.18),i%2?-1.57:1.57],'rest')
  }
 }
 populace({put,mat,rod,weather,custom:people})
}
