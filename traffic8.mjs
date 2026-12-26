// Both carriageways follow the same offset joints as corridor.mjs. Local +u
// goes downstream. Local +v is on the right, independent of the bank.
// The routes, stop names and signal timing are illustrative, not a timetable.
import {Geo} from 'toronto/core/geo.ts'
import {defineMaterial} from 'toronto/core/materials.ts'
import {eastLink,westLink,point} from './route.mjs'
import {pose,put,mat,tint,label,rod,weather} from './scene.mjs'
import {localCar,populace} from './life.mjs'
const {sin,cos,PI,atan2,hypot,abs,min,max,floor}=Math
const both=[-1,1],Y=2.128,R=4.32,turn=PI*R,redTime=19
const mod=(v,m)=>v-floor(v/m)*m,clamp=v=>max(0,min(1,v))
function smooth(x){x=clamp(x);return x*x*(3-2*x)}
function road(k){
 const path=k>0?eastLink:westLink
 const a=path.slice(1).map(([x,z],i)=>atan2(path[i][1]-z,x-path[i][0]))
 const nodes=path.map(([x,z],i)=>{
  const f=a[i-1]??a[0],g=a[i]??a.at(-1)
  return point(x,z,(f+g)/2,0,-k*19.25/cos((f-g)/2))
 })
 const d=[0]
 nodes.slice(1).forEach(([x,z],i)=>d.push(d[i]+hypot(x-nodes[i][0],z-nodes[i][1])))
 function at(t){
  let j=0
  while(j<a.length-1&&t>d[j+1])j++
  return point(...nodes[j],a[j],t-d[j],0)
 }
 // Blend adjacent road segments at their shared vertex. The quadratic
 // centre and its tangent meet each straight without a steering snap.
 function sample(t,v){
  let i=1
  const span=8
  while(i<a.length&&d[i]<t-span)i++
  if(i===a.length||d[i]>t+span)return point(...at(t),a[i-1],0,v)
  const u=(t-d[i]+span)/(2*span),r=1-u
  const dx=cos(a[i-1]),dz=-sin(a[i-1]),Dx=cos(a[i]),Dz=-sin(a[i])
  const [x,z]=nodes[i]
  return point(x+span*(u*u*Dx-r*r*dx),z+span*(u*u*Dz-r*r*dz),
   atan2(-r*dz-u*Dz,r*dx+u*Dx),0,v)
 }
 function frame(t){const [x,z]=at(t),[r,c]=at(t+.25);return [x,z,atan2(z-c,r-x)]}
 return {sample,frame}
}
function circuit(road,c,L,lane){
 const H=2*L+turn
 function spot(q){
  const u=mod(q,H),s=mod(q,2*H)<H?1:-1
  if(u>=2*L){
   const a=(u-2*L)/R
   return road.sample(c+s*(L+R*sin(a)),s*R*cos(a))
  }
  const v=R+(lane-R)*smooth(min(u,2*L-u)/29)
  return road.sample(c+s*(u-L),s*v)
 }
 return (q,rgb)=>{
  const [x,z]=spot(q),[l,b]=spot(q-.73),[r,d]=spot(q+.73)
  return pose(x,Y+.01,z,atan2(l-r,b-d),1,rgb)
 }
}
// A distance-based velocity envelope gives continuous starts, braking,
// and slow turns, with a full stop on the opposite approach every cycle.
// Boarding resets only this west-bank signal cycle. Pedestrians and cars
// use the same phase. The passenger sees the very bus drawn on the street.
let busAt,shift=0
export function upstairs(t,boarding=false){
 if(boarding)shift=22.75-t
 const m=busAt(t)
 return [m[12]-m[8]*2.39,m[13]+4.67,m[14]-m[10]*2.39,atan2(m[8],m[10]),-.064]
}
function controller(L,phase,west){
 const H=2*L+turn,legs=[]
 let T=redTime,q=0,v=0
 function add(distance,to){
  const duration=2*distance/(v+to)
  legs.push({start:T,end:T+duration,q,v,a:(to-v)/duration})
  T+=duration;q+=distance;v=to
 }
 add(22,10.6);add(L+8-22-30,10.6);add(30,3.85)
 add(turn,3.85);add(16,3.85);add(23,10.6)
 add(H-q-26,10.6);add(26,0)
 const time=t=>t+phase+(west?shift:0)
 const clock=t=>mod(time(t),T)
 function distance(t){
  const f=clock(t),offset=floor(time(t)/T)*H
  if(f<=redTime)return offset
  for(const l of legs)if(f<=l.end){
   const dt=f-l.start
   return offset+l.q+dt*(l.v+.5*dt*l.a)
  }
  return offset+H
 }
 return {T,clock,distance,cycle:t=>floor(time(t)/T)}
}
function text(g,str,x,y,z,w,h,yaw,bg,fg){
 const first=g.vertexCount
 label(g,str,x,y,z,w,h,yaw,bg,fg)
 const crop=min(1,str.length*.094+.082)
 for(let n=first;n<g.vertexCount;n++)g.uv[2*n]=.5+(g.uv[2*n]-.5)*crop
}
// Short-wheelbase blue sightseeing bus. Upper deck is open behind the windscreen.
// Photo reference: https://www.trip.com/travel-guide/attraction/tianjin/double-decker-open-top-sightseeing-bus-134048092
function tourBus(){
 const g=new Geo(),blue=mat('135092',0,.24,.09,'30a7ff'),aqua=mat('249bce',0,.17,.15,'68cfff')
 const glass=mat('173145',2,.19,.17,'f4cc86'),rubber=mat('21252b'),chrome=mat('bccad2',0,.61)
 const sand=mat('f8ce76',0,.23,.46,'ffbd55'),dark=mat('152431'),seat=mat('a04839'),warm=mat('faecb4',0,.24,1.87,'ffd977')
 const head=mat('ecf5ff',0,.26,2.4),brake=mat('d62227',0,.13,1.67,'ff1e15')
 g.use(blue).bevelBox(0,.807,0,2.33,.97,7.96,.13)
 g.use(dark).box(0,1.925,0,2.306,1.394,7.87)
 g.use(glass).bevelBox(0,1.904,0,2.34,1.338,7.961,.092)
 g.use(blue).bevelBox(0,2.938,0,2.352,.763,7.953,.096)
 g.use(aqua).box(0,2.626,0,2.37,.081,7.94)
 g.use(dark).box(0,3.312,.15,2.171,.031,7.406)
 g.use(mat('1c405c',0,.27)).bevelBox(0,3.566,-3.922,2.288,.84,.123,.043)
 g.use(blue).box(0,3.984,-3.89,2.28,.056,.18)
 for(const s of both){
  g.use(blue).box(s*1.129,3.567,-3.027,.085,.781,1.785)
  g.use(glass).box(s*1.143,3.596,-3.093,.085,.68,1.466)
  g.use(chrome).box(s*1.109,3.473,.806,.056,.053,5.936)
  for(let j=0;j<6;j++){
   const z=-2.03+j*1.067
   g.use(chrome).box(s*1.107,3.4,z,.043,.147,.043)
   g.use(seat).box(s*.685,3.474,z,.719,.346,.118)
   g.use(sand).box(s*.685,3.639,z,.736,.055,.127)
   if((j+(s>0?0:1))%3!==1){
    // Seated visitors sit inside the open parapet, below the leading windscreen.
    const x=s*(j%2?.797:.594),h=j%3===1?3.698:3.766
    const coat=mat(['e3b458','8c3941','349686','ece5cb'][(j+(s>0?2:0))%4])
    g.use(coat).ellipsoid([x,h-.27,z-.192],[.195,.229,.113],7,4)
    g.use(mat('d99f76')).ellipsoid([x,h,z-.186],[.111,.148,.12],7,4)
    g.use(mat(j%2?'29211e':'503329')).ellipsoid([x,h+.063,z-.154],[.124,.119,.118],7,4)
    rod(g,coat,[x+s*.15,h-.24,z-.18],[x+s*.236,h-.365,z-.403],.054,5)
    if(!j)g.use(sand).cylinder([x,h+.115,z-.222],[x,h+.151,z-.222],.166,.142,8)
   }
   g.use(dark).box(s*1.166,1.919,z,.043,1.296,.071)
   g.use(warm).box(s*1.193,2.568,z+.213,.013,.034,.594)
  }
  g.use(chrome).box(0,3.471,s*3.787,2.273,.044,.053)
  g.use(blue).box(0,3.008,s*3.944,2.13,.52,.079)
  text(g,'海河观光',0,2.963,s*3.991,1.879,.419,s<0?PI:0,'#0d2534','#ffcc5b')
  text(g,'津A·06258',0,.564,s*3.991,.513,.154,s<0?PI:0,'#ffbc39','#0c1d26')
  g.use(chrome).box(0,.818,s*3.982,1.286,.053,.023)
  g.use(sand).box(s*1.185,3.177,.11,.019,.068,7.61)
  g.use(sand).box(s*1.182,1.172,.1,.019,.075,7.512)
  g.use(aqua).box(s*1.176,.584,.18,.019,.144,7.433)
  text(g,'津门故里   海河风光',s*1.19,2.92,.57,3.874,.34,s*PI/2,'#154f8c','#ffe4a0')
  for(const z of [-2.315,2.43]){
   const wheel=(r,x0,x1,m)=>g.use(m).cylinder([s*x0,.457,z],[s*x1,.457,z],r,r,14)
   g.use(dark).cylinder([s*1.146,.546,z],[s*1.194,.546,z],.529,.529,14);wheel(.457,.938,1.221,rubber);wheel(.297,1.22,1.235,chrome);wheel(.178,1.236,1.252,dark);wheel(.101,1.253,1.263,chrome)
  }
  g.use(head).box(s*.917,.771,-3.981,.321,.174,.042)
  g.use(brake).box(s*1.017,.819,3.973,.163,.509,.041)
  g.use(blue).box(s*1.212,2.474,-3.708,.462,.069,.116)
  g.use(dark).box(s*1.4,2.285,-3.715,.154,.339,.153)
  rod(g,dark,[s*.98,1.397,-3.985],[s*.31,1.63,-3.985],.018,4)
 }
 for(let z of [-3.191,.569]){
  g.use(dark).box(1.195,1.508,z,.048,2.247,1.147)
  for(let j of both)g.use(glass).box(1.223,1.524,z+j*.268,.023,1.905,.451)
  g.use(sand).box(1.223,.382,z,.021,.053,1.136)
 }
 for(let i=0;i<4;i++)g.use(dark).box(0,.988+i*.052,3.985,1.377,.028,.018)
 return g
}
function mark(g,m,x,z,w,d,y=.021){
 const l=x-w*.5,r=x+w*.5,t=z-d*.5,b=z+d*.5
 g.use(m).quad([l,y,t],[l,y,b],[r,y,b],[r,y,t])
}
function arrow(g,s,u,v,m){
 const p=(x,z)=>[s*(u+x),.027,s*(v+z)]
 mark(g,m,s*(u-.71),s*v,3.02,.225)
 g.use(m).face3(p(.44,-.55),p(.44,.55),p(2.25,0))
}
function station(frame,k,name,person){
 const [x,z,a]=frame,b=a+(k>0?PI:0)
 // Local +z is inland, +x points along the bus's direction of travel.
 const [X,Z]=point(x,z,b,-24.8,8.83)
 const g=put(new Geo(),pose(X,Y,Z,b))
 const steel=mat('263b44',0,.55),lime=mat('d0cdc2',3),gold=mat('ffbc43',0,.15,.26)
 const roof=mat('236063',0,.34),white=mat('eeebd6',0,.21,.48,'ffdcad'),map=mat('d8e1d8',0,0,.32,'c6fdff')
 const led=mat('fbf5da',0,.13,2.61,'ffedc8'),wine=mat('973e35',0,.2),slat=mat('986136',7)
 g.use(lime).box(0,.042,0,13.45,.144,3.37)
 g.use(gold).box(0,.12,-1.419,12.61,.018,.23)
 g.use(roof).bevelBox(0,3.035,0,8.967,.227,2.297,.078)
 g.use(steel).box(0,2.851,.91,8.811,.186,.176)
 for(let s of both){
  g.use(led).box(0,2.918,s*.774,8.349,.03,.056)
  g.use(white).box(0,3.023,s*1.155,8.691,.034,.025)
  for(let i of [1.48,4.04]){
   g.use(steel).box(s*i,1.527,.894,.112,2.895,.118)
   g.use(steel).box(s*i,2.857,0,.083,.123,2.084)
   rod(g,steel,[s*i,2.256,.88],[s*i,2.912,-.207],.044)
   g.use(steel).box(s*i,.222,.89,.241,.239,.244)
  }
  g.use(steel).box(s*2.754,1.637,.926,2.445,1.79,.104)
  g.use(map).box(s*2.754,1.628,.916,2.313,1.674,.16)
  for(let j of both){
   g.use(s>0?roof:wine).box(s*2.754,2.242,.916+j*.086,2.317,.306,.017)
   text(g,s>0?'海河观光线':'天津公交',s*2.754,2.241,.916+j*.101,1.785,.273,j>0?0:PI,s>0?'#236063':'#983934','#fffadb')
  }
  for(let n=0;n<3;n++){
   const h=1.075+n*.359
   g.use(n===1?wine:roof).box(s*2.754,h,.823,1.953,.039,.018)
   for(let i=-3;i<=3;i++){
    g.use(n===1?wine:roof).box(s*2.754+i*.314,h,.811,.095,.093,.019)
    g.use(n===1?roof:steel).box(s*2.754+i*.314,h-.117,.817,.024,.116,.015)
   }
  }
  g.use(steel).box(s, .343,.597,.077,.479,.48)
  g.use(slat).box(0,.568,.566+s*.116,2.694,.087,.204)
  g.use(slat).box(0,.804+s*.103,.833,2.677,.181,.069)
  text(g,name,0,2.634,s*.98,2.496,.45,s>0?0:PI,'#155956','#fffbe2')
  g.use(roof).box(0,2.635,s*.908,2.58,.52,.132)
 }
 rod(g,steel,[5.122,0,-.783],[5.122,2.766,-.783],.058)
 g.use(roof).box(5.129,1.658,-.781,.716,1.418,.094)
 g.use(white).box(5.129,1.643,-.84,.596,1.159,.038)
 for(let i=0;i<8;i++)g.use(i%3?roof:wine).box(5.129,1.143+i*.136,-.864,.475,.044,.019)
 g.use(wine).cylinder([5.129,2.786,-.897],[5.129,2.786,-.642],.385,.385,18)
 text(g,'公交',5.129,2.786,-.901,.58,.29,PI,'#a63735','#fff9f1')
 mark(g,gold,0,-2.33,11.18,.106)
 for(let i=-5;i<=5;i++)mark(g,gold,i,-4.559,.61,.084)
 for(const [u,v,yaw] of [[-3.01,-.22,.29],[-2.22,-.58,-.45],[.77,-.59,.19],[3.12,.157,2.91]]){
  const [p,q]=point(X,Z,b,u,v)
  person(()=>[p,Y+.12,q,b+yaw],'rest')
 }
}
function signal(frame,k,name,next,ctrl,person){
 const [x,z,a]=frame,h=pose(x,Y,z,a),down=pose(x,-35,z,a)
 const g=put(new Geo(),h),white=mat('f4f2db'),silver=mat('adb7b9',0,.64),dark=mat('19242b',0,.26)
 const safe=mat('e7ba54',0,.17),stone=mat('bdbaaf',3),blue=mat('175493',0,.13)
 const bulb=hex=>defineMaterial('haihe.signal8.'+hex,{color:tint(hex),rough:.24,emissive:tint(hex),emit:2.72,channel:0})
 const colors=['ff1121','ff9103','02fb93'].map(bulb)
 const lights=colors.map((m,i)=>put(new Geo(),t=>{
  const f=ctrl.clock(t),state=f<redTime?0:f>=ctrl.T-3?1:2
  return state===i?h:down
 }))
 const walk=[0,1].map(j=>put(new Geo(),t=>{
  const f=ctrl.clock(t),go=f>=1.3&&f<17.8
  return +go===j?h:down
 }))
 // Block out the old centre stripe at the crossing, then paint the zebra.
 mark(g,mat('474949',4),0,0,9.27,13.77,.018)
 for(let i=-7;i<=7;i++)mark(g,white,0,i*.898,5.208,.438,.031)
 for(let s of both){
  mark(g,white,-s*4.678,s*3.52,.386,6.55,.029)
  mark(g,white,-s*14.683,s*3.5,19.621,.134)
  for(let v of [1.75,5.25])arrow(g,s,-11.51,v,white)
  g.use(stone).box(0,.063,s*9.232,5.423,.17,4.269)
  g.use(safe).box(0,.154,s*7.8,4.904,.019,.277)
  for(let j of [-2.49,0,2.49]){
   g.use(dark).cylinder([j,.111,s*7.386],[j,.764,s*7.386],.067,.067,7)
   g.use(safe).cylinder([j,.662,s*7.386],[j,.711,s*7.386],.073,.073,7)
  }
  const u=s*3.89,v=s*7.572
  g.use(silver).cylinder([u,0,v],[u,6.57,v],.119,.072,10)
  g.use(dark).cylinder([u,.02,v],[u,.638,v],.209,.142,10)
  rod(g,silver,[u,6.38,v],[u,6.38,s*.84],.086,10)
  rod(g,silver,[u,5.653,v],[u,6.373,s*5.234],.052)
  const V=s*3.5
  g.use(white).box(u,5.939,V,.134,.672,1.726)
  g.use(dark).box(u-s*.04,5.939,V,.204,.611,1.661)
  for(let i=0;i<3;i++){
   const w=V+s*(i-1)*.511
   g.use(dark).box(u-s*.198,6.163,w,.412,.059,.414)
   g.use(dark).cylinder([u-s*.113,5.929,w],[u-s*.18,5.929,w],.21,.21,14)
   lights[i].use(colors[i]).cylinder([u-s*.181,5.929,w],[u-s*.193,5.929,w],.174,.174,14)
  }
  // A second housing faces pedestrians on the opposite shore of the road.
  const px=s*3.55,pz=s*7.53
  g.use(dark).box(px,2.35,pz,.511,1.036,.241)
  for(let j of [0,1]){
   const y=2.57-.457*j,M=colors[2*j],b=walk[j],w=pz-s*.128
   b.use(M).ellipsoid([px,y+.122,w],[.044,.044,.019],7,4)
   b.use(M).box(px,y+.006,w,.058,.131,.018)
   for(let r of both){
    const edge=px+r*(j?.107:.054)
    rod(b,M,[px,y+.036,w],[edge,y-.026+r*j*.025,w],.018,5)
    rod(b,M,[px,y-.056,w],[edge,y-.168,w],.019,5)
   }
  }
  g.use(blue).box(u,5.831,s*6.332,.127,.833,2.393)
  g.use(dark).box(u+s*.074,5.939,V,.08,.594,1.61)
  text(g,k>0?'海 河 东 路':'张 自 忠 路',u+s*.069,5.831,s*6.332,2.289,.723,s*PI/2,'#13498a','#f9fffb')
  text(g,s>0?next[0]:next[1],u-s*.068,5.831,s*6.332,2.289,.723,-s*PI/2,'#13498a','#f9fffb')
 }
 station(frame,k,name,person)
 // Stagger opposing groups. Each person keeps to their own strip of zebra.
 for(let i=0;i<4;i++){
  const lane=(i-1.5)*1.15,dir=i%2?1:-1
  person(t=>{
   const phase=ctrl.clock(t),s=ctrl.cycle(t)%2?-dir:dir
   const f=clamp((phase-1.53-i*.618)/(13.24-i*.346))
   const v=s*(2*f-1)*8.908,[X,Z]=point(x,z,a,lane,v)
   const turnBack=smooth((phase-17-i)/1.48)
   return [X,Y+.019+.13*smooth((abs(v)-6.696)/.466),Z,a+PI*(s>0?1-turnBack:turnBack),17.8*f]
  })
 }
}
export function traffic8(){
 const bus=tourBus(),sedan=localCar({mat,label},false,1),cab=localCar({mat,label},true,1)
 const paints=['fbf9ed','284763','c54638','19242a','77847e','e5e9ed','37475e','d1c1ac','778698','691d29'].map(tint)
 const paint=mat('e5b651'),edge=mat('dfdece')
 let i=0
 function add(model,lane,time){
  const rgb=paints[i++%paints.length]
  put(model,t=>lane(time(t),rgb))
 }
 populace({put,mat,rod,weather,custom:person=>{
  for(let k of both){
   const line=road(k)
   const stretches=k<0?[
    [445,116],[951.93,276,0,'古文化街',['↑  金汤桥','↑  狮子林桥']],[1518,143],[1909.16,129]
   ]:[
    [425,125],[1010,257],[1573.08,153,9,'民主道口',['↑  进步桥','↑  金汤桥']],[1965,134]
   ]
   for(let [c,L,phase,name,next] of stretches){
    const H=2*L+turn,outer=circuit(line,c,L,5.22),inner=circuit(line,c,L,1.775)
    // Short sections remain individually cullable. The centre gap at a
    // turnaround is deliberately unmarked, clear of bridge approach ramps.
    for(let j=0,n=Math.ceil(2*L/58);j<n;j++){
     const g=put(new Geo()),u=c-L+j*2*L/n
     for(let s of both)for(let v of [.139,6.753]){
      const w=v>6?.069:.065
      const p=(t,o)=>{const [x,z]=line.sample(t,o);return [x,Y+.015,z]}
      for(let m=0;m<8;m++){
       const l=u+m*L/(4*n),r=l+L/(4*n)
       if(v<1&&name&&l<c+4.77&&r>c-4.77)continue
       g.use(v>6?edge:paint).quad(p(l,s*v-w),p(l,s*v+w),p(r,s*v+w),p(r,s*v-w))
      }
     }
    }
    if(name){
     const ctrl=controller(L,phase,k<0)
     signal(line.frame(c),k,name,next,ctrl,person)
     for(let side of [0,1]){
      const base=L-8+side*H
      add(side?cab:sedan,outer,t=>base+ctrl.distance(t))
      add(side?sedan:cab,outer,t=>base-7.3+ctrl.distance(t-.98))
      const timed=t=>base-16.8+ctrl.distance(t-1.93)
      add(bus,outer,timed)
      if(k<0&&!side)busAt=t=>outer(timed(t),[1,1,1])
      add(sedan,inner,t=>base+ctrl.distance(t-10.18))
      add(side?cab:sedan,inner,t=>base-7.4+ctrl.distance(t-11.33))
     }
    }else{
     const n=L>160?8:5
     for(let j=0;j<n;j++){
      const model=j%4===2?cab:sedan
      const bias=(j+.29)*2*H/n+31*i%23
      add(model,j%3===1?inner:outer,t=>{
       const d=t*(7.48+.51*sin(c))+bias
       return d-.533*H/(2*PI)*sin(2*PI*(d+.5*turn)/H)
      })
     }
    }
   }
  }
 }})
}
