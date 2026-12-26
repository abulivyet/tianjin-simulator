import {sites,riverRing,trace,eyeXY,point,along,vessel,length,spans} from './route.mjs'
import roads from './station-roads.json'
import fabric from './fabric.json' with {type:'json'}
const {PI,cos,sin,min,max,hypot,atan2}=Math
let background
function draw(ctx){
 const path=coords=>{ctx.beginPath();for(const q of coords)ctx.lineTo(...q)}
 const stroke=(r,w,c)=>{path(r);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}
 const patch=(r,c)=>{ctx.beginPath();ctx.fillStyle=c;for(let i=0;i<r.length;i+=2)ctx.lineTo(r[i],r[i+1]);ctx.fill()}
 for(const [outline] of fabric.parks)patch(outline,'#305a52')
 for(const [r,h] of fabric.build)patch(r,h>=60?'#486070':'#304859')
 for(const [w,r] of roads)stroke(r,w,w>9?'#455d6e':'#324b5d')
 for(const [w,r] of roads)if(w>9)stroke(r,w*.45,'#71818a')
 path(riverRing);ctx.strokeStyle='#446257';ctx.lineWidth=60;ctx.stroke()
 ctx.strokeStyle='#d4c9aa';ctx.lineWidth=8;ctx.stroke()
 ctx.fillStyle='#0d5a75';ctx.fill()
 for(const [,x,z,a] of sites){
  let b=[point(x,z,a,-94,0),point(x,z,a,94,0)]
  stroke(b,24,'#d6bc92');stroke(b,15,'#877971')
 }
 ctx.setLineDash([13,7]);stroke(trace,2.8,'#92ecff');ctx.setLineDash([])
}
// One raster for the compass and the full navigation chart.
export function streetPlan(ctx){
 if(!background){
  background=document.createElement('canvas');background.width=background.height=3072
  const c=background.getContext('2d');c.fillStyle='#1b3344';c.fillRect(0,0,3072,3072)
  c.scale(.768,.768);c.translate(2650,3010);draw(c)
 }
 ctx.drawImage(background,-2650,-3010,4000,4000)
}
export function chart($,select,lock){
 const el=$('chart'),a=$('plan').getContext('2d'),mark=$('marker')
 a.translate(400,400);a.scale(.222,.222);a.translate(680,1175);streetPlan(a)
 const project=(x,z)=>[50+(x+680)*.02775,50+(z+1175)*.02775]
 // Button anchors in percent, not Mercator metres. Avoid hiding the route behind labels.
 const spots=[
 [12,...eyeXY(0,0),'天津之眼',15,7],[14,...eyeXY(-65,0),'永乐桥',10,16],
 [11,...eyeXY(46,0),'乘摩天轮',36,7],[13,...eyeXY(318,60),'大悲禅院',58,8],
 [15,...eyeXY(-62,165),'夜市',10,25],[16,...eyeXY(38,264),'大悲院码头',47,20],
 [17,...eyeXY(150,288),'海河假日酒店',75,20],
 [22,-1267,-1864,'金钢桥',20,34],[23,-1019,-1584,'狮子林桥',52,33],
 [4,-1016,-895,'金汤桥',25,53],[24,-1054,-463,'进步桥',30,64],
 [1,-982,-75,'北安桥',22,78],[3,-308,191,'大沽桥',44,94],
 [0,-654,-192,'意式风情区',49,63],[20,-601,-175,'自由道',58,49],
 [21,-498,-145,'但丁广场',78,42],[9,-64,-101,'世纪钟',69,61],
 [5,264,-293,'天津站',88,52],[10,0,0,'解放桥',83,72],
 [8,232,27,'津湾广场',83,87],[19,-300,167,'双拱步道',63,93],
 [2,...along(20),'坐游船',86,8],
 [30,-961,-1671,'望海楼',76,31],[29,-1152,-958,'古文化街',14,43],
 [33,-1152,-1145,'天后宫',36,43],[34,-1026,-1319,'码头',57,41],
 [31,-1037,-1242,'看车流',10,62],[32,-310,336,'津塔',84,96],
 [35,-642,95,'中心广场',42,81]
 ]
 for(let [id,x,z,name,u,v] of spots){
  let b=document.createElement('button')
  b.dataset.place=id;b.textContent=name;b.style.left=u+'%';b.style.top=v+'%';b.onclick=()=>{lock(false);el.close();select(id)}
  $('plate').appendChild(b)
  if(id===2){b.style.background='#f1d5a0';b.style.color='#192f42';continue}
  a.strokeStyle='#ffd99cab';a.lineWidth=3.1;a.beginPath();a.moveTo(x,z);a.lineTo((u-50)/.02775-680,(v-50)/.02775-1175);a.stroke()
  a.fillStyle='#ffce74';a.beginPath();a.arc(x,z,17,0,PI*2);a.fill()
 }
 $('finder').onclick=()=>{lock(true);el.showModal()}
 $('closechart').onclick=()=>el.close()
 el.onclose=()=>{if(!el.open)lock(false)}
 $('compass').onclick=$('finder').onclick
 return p=>{
  const [x,z]=project(p.x,p.z)
  mark.style.left=x+'%';mark.style.top=z+'%';mark.style.transform='translate(-50%,-50%) rotate('+(-p.yaw)+'rad)'
  mark.hidden=x<1||x>99||z<1||z>99
 }
}
// Aim along a smooth chord of the river, looking into the Italian quarter on the bend.
export function glide(p,f){
 const s=f*length,look=min(s+155,length)
 let [x,z]=along(s),[X,Z]=along(look),[u,v]=along(s-115)
 let a=atan2(u-X,v-Z),m=sin(f*PI*5)*23
 let b=Math.exp(-(((s-3200)/209)**2))
 let h=68+36*sin(f*PI*3)**2+97*Math.exp(-(((s-180)/245)**2))+b*88
 let ahead=Math.max(0,(s-length+170)/170)
 let d=42+38*cos(f*10)
 let [cx,cz]=point(x,z,a,m,d)
 // Eastward shift keeps the camera clear of the tall block on the near bank.
 cx+=82*b;cz+=6*b

 const face=Math.exp(-(((s-1130)/114)**2)),pier=Math.exp(-(((s-1510)/164)**2))
 X+=(-962-X)*face*.87+(-1132-X)*pier*.84;Z+=(-1668-Z)*face*.75+(-1222-Z)*pier*.46
 X+=(-600-X)*b*.74;Z+=(-192-Z)*b*.74
 X+=(249-X)*ahead;Z+=(-261-Z)*ahead
 p.place(cx,h,cz,atan2(cx-X,cz-Z),atan2(7+55*Math.exp(-(((s-65)/159)**2))-h,hypot(cx-X,cz-Z)))
 return 2*f
}
