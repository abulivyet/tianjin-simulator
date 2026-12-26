import {upstairs} from './traffic8.mjs'
import {buildBend} from './bend.mjs'
import {bankZ,local} from './banks.mjs'
import {surface,follow} from './navigation.mjs'
import {corridor} from './corridor.mjs'
import {eyeXY,eyeLocal,theta,point,sites,shoreInfo,spans,length,sailTime,vessel,toGlobal,italy} from './route.mjs'
import {landscape} from './sound.mjs'
import {glide,streetPlan,chart} from './sightseeing.mjs'
import {start} from './engine.mjs'
import {onSteps,world,weather,installEye,bank,rad,rate,hub,ride} from './scene.mjs'
import {Player} from 'toronto/app/player.ts'

const $=s=>document.getElementById(s),screen=$('view'),mobile=matchMedia('(pointer:coarse)').matches||innerWidth<800
const pi=Math.PI,tau=2*pi,{abs,sin,cos,min,max}=Math,clamp=(v,a,b)=>max(a,min(b,v)),white='#fff'
async function run(){
const {E,upload}=await start(screen)
installEye(toGlobal);buildBend();corridor()
const render=upload(world)
E.device.wgpu.lost.then(info=>{if(info.reason!=='destroyed')window.failTour?.()})
$('region').onclick=()=>select(eyeLocal(p.x,p.z)[1]<450?5:12)
const touch={right:0,ahead:0,lookX:0,lookY:0,running(){},rim:false}
let feet=2.1
const terrace={ground:()=>2.1,floor:(x,z,y)=>{let h=surface(x,z,y);if(Number.isFinite(h))feet=h;return feet},roof:(x,z)=>abs(eyeLocal(x,z)[1])<20&&feet<4?5.84:1000,free:(x,z)=>[x,z],ledge:()=>null,move(x,z,dx,dz,r,h,y){
 let valid=(X,Z)=>{let v=surface(X,Z,y);return Number.isFinite(v)&&v<=y+.41&&v>=feet-.46}
 const curve=follow(x,z,dx,dz,y);if(curve&&valid(...curve))return curve
 let X=valid(x+dx,z)?x+dx:x
 return [X,valid(X,z+dz)?z+dz:z]
}}
const p=new Player(screen,terrace,touch)
// Keep the bridge and the lower quay separate when the player walks beneath it.

p.drag=true
let mode=0,t=0,rideT=0,rideAngle=0,current=1,timeout
const mix=landscape()
let wet=0,rain=false,touring=false,tourTime=0
const tall=()=>innerWidth/innerHeight<.8
const cam=([x,z],y,yaw,pitch)=>[x,y,z,yaw,pitch]
const view=(x,y,z,u,h,v)=>[x,y,z,Math.atan2(x-u,z-v),Math.atan2(h-y,Math.hypot(u-x,v-z))]
const eyeCam=(x,y,z,a,b)=>cam(eyeXY(x,z),y,theta+a,b)
const bridge=(i,x,y,z,a,b)=>cam(point(...sites[i].slice(1),x,z),y,sites[i][3]+a,b)
const firstShot=50
const shots=[
 ['望海楼 · 花窗',view(-950,10,-1626,-961,14,-1665)],
 ['古文化街 · 南门',[-1152,4.1,-958,0,.186]],
 ['古文化街 · 灯笼',[-1148.6,3.87,-1002,-.036,.08]],
 ['天后宫 · 山门',[-1136,4,-1145,1.571,.146]],
 ['古文化街码头',[-970,7.8,-1319,1.326,.039]],
 ['张自忠路 · 斑马线',view(-1033.17,5.5,-1257.48,-1037,3.8,-1241.8)],
 ['古文化街 · 公交站',view(-1049.29,4.3,-1250.12,-1046,4.1,-1265)],
 ['民主道路口 · 车流',view(-982.67,5.6,-657.93,-975.44,3.9,-672.38)],
 ['中心广场公园',view(-631,216,467,-655,45,-224)],
 ['津塔 · 玻璃幕墙',[-316.42,23.1,246.74,3.03,-.187]],
 ['津塔 · 大沽桥',[0,85,0,2.397,.169]],
 ['世纪钟 · 环岛',view(-170,137,27,-15,8,-120)],
 ['天津站 · 公交场',view(384,88,-88,468,7,-235)],
 ['意风区 · 飞翼女神',cam(italy(-5,19),4.85,-.555,.18)],
 ['自由道 · 街角',cam(italy(56,2),4.2,-1.85,.08)],
 ['但丁广场',cam(italy(154.2,5.8),4,-1.164,.16)],
 ['北安桥 · 乐女',view(-1000.63,10.2,-30.11,-991.93,9.1,-47.73)],
 ['北安桥 · 盘龙柱',view(-993.26,8.5,-50.93,-1009.7,12.4,-37.51)],
 ['大沽桥 · 日月双拱',[-235,8,58,2.64,.109]],
 ['金汤桥 · 平转桥',view(-1031,13,-839,-1016,7,-895)],
 ['天津之眼 · 座舱',eyeCam(-34,20.2,12.25,-.83,-.105)],
 ['永乐桥 · 站厅',eyeCam(-38,14.1,17.85,-1.195,.17)],
 ['大悲禅院 · 山门',eyeCam(313.2,4.3,76.4,-.285,.13)],
 ['海河假日酒店',eyeCam(16,24,372,-1.06,.157)],
 ['大悲院码头',eyeCam(9,7.3,299,-.504,-.047)],
 ['津湾 · 玻璃穹顶',[154,7.5,9,-2.055,.22]],
 ['解放桥 · 钢桁架',[30,7.719,45.76,.58,.113]],
 ['世纪钟 · 齿轮',[-58,7.5,-80,.267,.129]],
 ['天津站 · 钟楼',[143,34,-149,-.599,.001]],
 ['津湾 · 大剧院',[267,9,-36,3.137,.167]],
 ['解放桥 · 河湾',[135,11,-45,1.92,.029]],
 ['世纪钟 · 表盘',[-48,24,-87,.804,.077]],
 ['天津站 · 站前广场',[220,43,-110,-.26,-.07]],
 ['津湾 · 东弯',[385,11,-61,3.78,.149]]
]
const places=()=>[
 ['意式风情区 · 马可波罗广场',cam(italy(-5,17.9),null,-.555,.236)],
 ['北安桥 · 步行看桥头雕塑',bridge(5,-26,null,14.76,pi/2+.119,.173)],
 ['海河游船'],['大沽桥 · 日月双拱',tall()?[-470,10,240,-1.28,.107]:[-147.999,8,144.593,1.818,.066]],
 ['金汤桥 · 沿桥面步行',bridge(3,53,null,1.3,1.546,.07)],
 ['天津站 · 站前广场',[264,null,-169,.015,.196]],['环绕航拍'],
 ['北安桥 · 海河夕照',tall()?view(-972,8,-6,-991,10,-59):view(-968,10,-28,-989,10,-64)],
 ['津湾广场 · 隔岸远眺',[217,null,bankZ(-1,217)-2.13,pi+.193,.115]],
 ['世纪钟广场',cam(local(2,tall()?-74:-76),null,.577,.351)],
 ['解放桥',cam(local(8.55,37.3),null,.58,.096)],
 ['摩天轮 · 随座舱升空',eyeCam(0,78,0,pi-.29,-.47)],
 ['天津之眼',eyeCam(-14,18,tall()?260:184,-.068,.143)],
 ['大悲禅院',eyeCam(302.7,null,80.4,-.643501,.08)],
 ['永乐桥',eyeCam(-55,null,18.15,-1.42,.128)],
 ['天津之眼夜市',eyeCam(-50.82,null,190.5,.397,.012)],
 ['大悲院码头',eyeCam(39.8,null,262,.87,.018)],
 ['海河假日酒店',eyeCam(-18,10,tall()?536:450,tall()?-.317:-.381,.165)],
 ['解放桥 · 海河两岸',tall()?[158,13,-100,-2.65,.218]:[-97,15,70,-1.231,.036]],
 ['大沽桥 · 弧形步道',bridge(6,-49,null,-15.92,-pi/2-.095,.183)],
 ['自由道',cam(italy(56,2),null,-1.85,.081)],
 ['但丁广场',cam(italy(154.2,5.8),null,-1.164,.16)],
 ...[1,2,4].map(i=>{let [name,u,v]=sites[i], [x,z]=vessel(spans[i][1]-93);return [name,view(x,11,z,u,7,v)]}),
 ['津湾 · 滨水步道',[280,null,bankZ(1,280)+1.76,.078,.081]],
 ['西岸步道',eyeCam(bank(-1,145)-2.7,null,145,-.327,.26)],
 ['李公祠大街',eyeCam(74.76,null,195,-.029,.155)],
 ['天津站 · 进站口',[252,null,-252,-.18,.22]],
 ['古文化街 · 津门故里',[-1152,null,-958,0,.191]],
 ['望海楼教堂',view(-950,10,-1626,-961,14,-1665)],
 ['古文化街 · 张自忠路',view(-1033.17,5.5,-1257.48,-1037,3.8,-1241.8)],
 ['津塔 · 天津环球金融中心',[0,85,0,2.397,.169]],
 ['天后宫广场',[-1136,null,-1145,1.571,.146]],
 ['古文化街码头',[-970,7.8,-1319,1.326,.039]],
 ['海河中心广场公园',view(-631,216,467,-655,45,-224)],
 ['古文化街 · 公交站',view(-1049.29,4.3,-1250.12,-1046,4.1,-1265)],
 ['古文化街 · 灯笼',[-1149.6,null,-1064,.04,.117]],
 ['狮子林桥 · 海河两岸',view(-926,77,-1153,-1058,6,-1304)],
 ['观光巴士二层 · 古文化街往返']
]
let center,paused=false,pace=1,stop=12,previousView,lastSpeed=1
const pages=[
 [[29,30,2,39,32,5],['古文化街','望海楼','坐游船','坐巴士','津塔','天津站'],['market','temple','ship','bus','city','train']],
 [[0,1,2,3,4,5],['意风区','北安桥','坐游船','大沽桥','金汤桥','天津站'],['market','bridge','ship','bridge','bridge','train']]
]
let page=0
$('target').onclick=()=>select(stop)
const icons={
 bus:'M4 17V5q0-2 3-2h10q3 0 3 2v12q0 2-2 2H6q-2 0-2-2ZM4 7h16M4 13h16M7 16h1m8 0h1M6 19v2m12-2v2',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6v6l4 2',
 train:'M5 6q0-4 7-4t7 4v9q0 3-3 3H8q-3 0-3-3ZM5 11h14M12 3v8M8 14h1m6 0h1M9 18l-4 4m10-4 4 4',
 detail:'M3 8V4h5m8 0h5v4M3 16v4h5m8 0h5v-4M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 sound:'M3 9v6h4l6 5V4L7 9ZM16 8q4 4 0 8M19 5q7 7 0 14',
 rain:'M7 15a4 4 0 0 1-1-8 6 6 0 0 1 11.6 1 3.5 3.5 0 0 1 0 7H7ZM8 18l-1 3m6-3-1 3m6-3-1 3',
 finder:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17',
 tour:'M5 3l15 9-15 9z',stop:'M5 5h14v14H5z',

 temple:'M3 20h18M5 20V10m14 0v10M2 7q6 3 10-5 4 8 10 5l-2 3H4ZM9 20v-4a3 3 0 0 1 6 0v4',
 orbit:'M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 10c6 6-7 12-15 12s-3-12 6-16c5-3 10-4 11-1 1 1 0 3-2 5m0 0h-4m4 0V6',
 bridge:'M2 19h20M4 18V4m16 14V4M2 5q10 15 20 0M9 11v7m6-7v7',
 market:'M3 10l2-6h14l2 6q-3 5-6 0-3 5-6 0-3 5-6 0M4 12v8h16v-8m-10 8v-5h4v5',
 day:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5 M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 dusk:'M2 17h20M5 21h14M6 15a6 6 0 0 1 12 0M12 3v3M3 8l2 1.5M21 8l-2 1.5',
 moon:'M21 14A9.4 9.4 0 0 1 10 3a9.4 9.4 0 1 0 11 11Z',
 eye:'M21 10.5a9 9 0 1 1-18 0 9 9 0 1 1 18 0M6 22l6-11 6 11M12 2v9L5 5m7 6 7-6M3 11h18',
 walk:'M15 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M5 12l3-4 5-1 3 5 4 1M13 7l-2 7 4 3 1 5m-5-8-2 4-5 4',
 ship:'M6 11V6h12v5M10 6V3h4v3M6 18l-3-6 9-3 9 3-3 6M2 20q2 2 5 0t5 0 5 0 5 0M12 9v7',
 city:'M2 21h20M4 21V9h5V4h6v9h5v8M9 9v12m6-8v8m-3-14v2m0 3v2',
 fly:'M3 11 21 3l-8 18-2-8z',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17h.01',
 save:'M3 6.5h4L9 4h6l2 2.5h4q1 0 1 2V19H2V8q0-1.5 1-1.5M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0'
}
function icon(k){return '<svg viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'}
function btns(id,names,imgs,fn){names.forEach((name,i)=>{let b=document.createElement('button');b.innerHTML=icon(imgs[i])+'<span>'+name+'</span>';b.title=name;b.setAttribute('aria-label',name);b.onclick=()=>fn(i);$(id).appendChild(b)})}
function active(id,i){[...$(id).children].forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-pressed',i===j)})}
function message(str){clearTimeout(timeout);$('tip').textContent=str;timeout=setTimeout(()=>$('tip').textContent='',3900)}
function light(i){stopTour();current=i;active('times',i)}
function ui(manual=false){
 const closeup=mode>=firstShot
 $('shots').hidden=!closeup;btn('detail',closeup)
 if(closeup)$('shot').textContent=shots[mode-firstShot][0]
 btn('orbit',mode===6)
 if(!manual&&!pages[page][0].includes(mode)&&pages[1-page][0].includes(mode))page=1-page
 const [ids,names,images]=pages[page]
 const row=$('places')
 if(row.dataset.page!==String(page)){
  row.dataset.page=page;row.replaceChildren()
  btns('places',names,images,i=>select(ids[i]))
  const more=document.createElement('button');more.id='more'
  more.innerHTML='<span>'+(page?'街景':'桥区')+'</span> '+(page?'‹':'›')
  more.title=page?'切换到沿河街景':'切换到桥梁和意风区'
  more.onclick=()=>{page=1-page;ui(true)};row.append(more)
 }
 const resume=ride.progress>0&&ride.progress<length&&mode!==2
 row.children[2].querySelector('span').textContent=resume?'续航程':'坐游船'
 row.children[2].setAttribute('aria-label',resume?'继续上次游船行程':'坐游船')
 active('places',ids.indexOf(mode))
 const free=p.mode==='fly'&&mode!==2&&mode!==11&&mode!==39
 $('rise').hidden=!free||touring
 $('fly').innerHTML=icon(free||mode===39?'walk':'fly');$('fly').title=mode===39?'回公交站 F':free?'降落到步道 F':'自由飞行 F'
 $('sailing').hidden=mode!==2&&!touring
 $('pause').textContent=paused?'继续':'暂停'
 $('pace').textContent=pace+'×'
}
function select(i,init=false){
 if(mode===2)lastSpeed=pace
 if(i>=firstShot&&mode<firstShot)previousView={id:mode,feet,camera:[p.x,p.y,p.z,p.yaw,p.pitch],type:p.mode,paused,pace,rideT,rideAngle,center}
 stopTour();mode=i;rideT=0;p.mode='fly';feet=2.1;paused=false;pace=1
 const [name,where]=i>=firstShot?shots[i-firstShot]:places()[i]
 if(i===2){
  if(!ride.progress||ride.progress>=length-.05)ride.progress=0
  else pace=lastSpeed
  const [x,z,a]=vessel(ride.progress)
  rideAngle=a;p.place(x,3.06,z,a,.196)
 }else if(i===39){
  const pos=upstairs(t,true)
  rideAngle=pos[3];p.place(...pos)
 }else if(i===6){
  const foci=[[-1682,-2404,58,188],[-654,-192,7,83],[-961,-1671,15,80],[-1148,-1145,12,116],[-310,336,126,278],[140,-53,18,237],...sites.slice(1,7).map(([,x,z])=>[x,z,8,125])]
  center=foci.sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.z)-Math.hypot(b[0]-p.x,b[1]-p.z))[0]
 }else{
  const [x,y,z,a,b]=where
  if(y===null){
   feet=surface(x,z,i===14?9.86:i===16?1.51:i===4||i===1||i===19||i===10?6:2.1)
   if(!Number.isFinite(feet))throw Error('未找到步道 '+[name,x,z])
   p.mode='walk';p.teleport(x,z,a,b,feet)
  }else p.place(...where)
  if(i===11)rideAngle=Math.round((.15-t*rate)*48/tau)*tau/48
 }
 ui();clearTimeout(timeout);$('tip').textContent=''
 if(!init&&i===39)message('二层观光座 · 拖动环顾，点步行按钮回站')
 if(!init&&i===6)message('环绕附近地标 · 拖动画面停止')
}
btns('times',['白昼','黄昏','夜景'],['day','dusk','moon'],light)

const chartView=chart($,select,on=>{p.frozen=on})
const btn=(id,v)=>{$(id).classList.toggle('active',v);$(id).setAttribute('aria-pressed',String(v))}
function focusStep(d){
 const distance=([_,[x,y,z]])=>Math.hypot(x-p.x,z-p.z)+(y>45?8:0)
 const idx=mode<firstShot?shots.indexOf(shots.reduce((a,b)=>distance(a)<=distance(b)?a:b)):(mode-firstShot+d+shots.length)%shots.length
 select(firstShot+idx)
}
$('detail').innerHTML=icon('detail')+'<span>地标特写</span>'
$('detail').onclick=()=>{
 if(mode<firstShot||!previousView)return focusStep(1)
 const saved=previousView
 mode=saved.id;p.mode=saved.type;feet=saved.feet
 const [x,y,z,a,b]=saved.camera
 if(saved.type==='walk')p.teleport(x,z,a,b,feet)
 else p.place(x,y,z,a,b)
 ;({rideT,rideAngle,paused,pace,center}=saved)
 ui()
}
$('prev').onclick=()=>focusStep(-1)
$('next').onclick=()=>focusStep(1)
for(const name of ['sound','tour','rain','finder'])$(name).innerHTML=icon(name)+({tour:'<span>自动漫游</span>',finder:'<span>地图</span>'}[name]||'')
$('sound').onclick=async()=>{
 try{let v=await mix.toggle();btn('sound',v);message(v?'已开启环境声 · 靠近水边听听':'已关闭环境声')}
 catch(e){console.error(e);message('此浏览器无法播放环境声')}
}
$('rain').onclick=()=>{rain=!rain;btn('rain',rain);message(rain?'阵雨 · 试试夜晚的河岸步道':'雨停了')}
const setTour=on=>{
 touring=on;btn('tour',on);$('tour').innerHTML=icon(on?'stop':'tour')+'<span>'+(on?'停止漫游':'自动漫游')+'</span>'
 $('tour').title=on?'停止漫游 T':'从白昼到夜色 · 自动漫游 T'
}
function stopTour(){if(touring){setTour(false);current=Math.round(current);active('times',current);ui()}}
const tourLength=90
$('tour').onclick=()=>{
 if(touring){stopTour();return}
 setTour(true);p.mode='fly';mode=-1;paused=false;pace=1;tourTime=0;ui()
}
$('pace').onclick=()=>{pace=pace===1?2:pace===2?.5:1;ui()}
$('pause').onclick=()=>{
 if(mode===2&&ride.progress>=length-.05){select(2);return}
 paused=!paused;ui()
}
$('seek').oninput=e=>{
 const f=e.target.value/10000
 if(touring)tourTime=f*tourLength
 if(mode===2){ride.progress=f*length;if(f<1)$('pause').textContent=paused?'继续':'暂停'}
}
$('seek').onchange=e=>e.target.blur()
const stopOrbit=()=>{if(mode===6){mode=-1;ui()}}
$('orbit').onclick=()=>mode===6?stopOrbit():select(6)
for(let i of ['help','save','orbit'])$(i).innerHTML=icon(i)
$('help').onclick=()=>{$('info').showModal();p.frozen=true};$('back').onclick=()=>$('info').close();$('info').onclose=()=>p.frozen=false
$('fly').onclick=()=>{stopTour();
 if(mode===39){select(36);return}
 if(p.mode==='fly'&&mode!==2&&mode!==11&&mode!==39){
  let {side,heading,landing}=shoreInfo(p.x,p.z)
  let [x,z]=point(...landing,heading,3.45*side,0)
  feet=surface(x,z,2.1)
  if(!Number.isFinite(feet)){select(25);return}
  p.mode='walk';p.teleport(x,z,p.yaw,clamp(p.pitch,-.07,.32),feet)
  message('已降落到河岸步道')
 }else{if(p.mode==='walk')p.lift();p.mode='fly';message('自由飞行 · E 升高  Q 降低')}
 mode=-1;ui()
}
window.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.metaKey||e.ctrlKey)return
 if(e.code==='KeyM' && $('chart').open){$('chart').close();p.frozen=false;return}
 if(p.frozen)return
 if(e.code==='KeyG')focusStep(e.shiftKey?-1:1)
 if(e.code==='KeyH'||e.key==='Escape'&&document.body.classList.contains('clean'))document.body.classList.toggle('clean')
 const action={KeyT:'tour',KeyM:'finder',KeyR:'rain',KeyV:'sound'}[e.code];if(action)$(action).click()
 if(e.code==='KeyF')$('fly').click();if(/^[1-6]$/.test(e.key))select(pages[page][0][+e.key-1]);if(e.key.length===1&&'890-='.includes(e.key))select(7+'890-='.indexOf(e.key));if(e.key==='7')$('orbit').click();if(e.key==='?')$('help').click()})
let drag
screen.onpointerdown=e=>{stopTour();stopOrbit();if(e.pointerType!=='mouse'){screen.setPointerCapture(e.pointerId);drag=e}}
screen.onpointermove=e=>{if(drag&&drag.pointerId===e.pointerId){touch.lookX+=(e.clientX-drag.clientX)*2.1;touch.lookY+=(e.clientY-drag.clientY)*2.1;drag=e}}
screen.onlostpointercapture=()=>drag=null
const pad=$('pad')
function joy(e){let r=pad.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2,l=Math.max(29,Math.hypot(x,y));touch.right=x/l;touch.ahead=-y/l;touch.rim=l>37;pad.firstChild.style.transform='translate('+29*x/l+'px,'+29*y/l+'px)'}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);joy(e)};pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))joy(e)};pad.onlostpointercapture=()=>{touch.right=touch.ahead=0;touch.rim=false;pad.firstChild.style.transform=''}
for(let b of $('rise').children){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);p.hold(b.dataset.key,true)};b.onlostpointercapture=()=>p.hold(b.dataset.key,false)}
light(1);select(location.hash==='#tower'?32:location.hash==='#eye'?12:location.hash==='#station'?5:location.hash==='#bus'?39:location.hash==='#bank'?38:29,true)
function map(){
 let a=$('compass').getContext('2d')
 a.save();a.fillStyle='#203043';a.fillRect(0,0,280,280);a.translate(140,140);a.scale(.66,.66);a.translate(-p.x,-p.z)
 streetPlan(a)
 a.restore()
 a.save();a.translate(140,140);a.rotate(p.yaw*-1);a.fillStyle='#ffedbe';a.strokeStyle='#172d4c';a.lineWidth=3;a.beginPath();a.moveTo(0,-26);a.lineTo(16,16);a.lineTo(0,9);a.lineTo(-16,16);a.closePath();a.fill();a.stroke();a.restore()
 a.fillStyle=white;a.font='bold 25px sans-serif';a.fillText('N',201,59)
 for(let [x,z] of [...sites.map(([,x,z])=>[x,z]),[-654,-192],[262,-293],[266,25],[-64,-101],eyeXY(318,60),eyeXY(150,288)]){
   const u=140+(x-p.x)*.66,v=140+(z-p.z)*.66
   if(Math.hypot(u-140,v-140)<21)continue
   a.beginPath();a.arc(u,v,6,0,tau);a.fillStyle='#ffce7f';a.fill();a.lineWidth=2;a.strokeStyle='#102d43';a.stroke()
 }
}
$('save').onclick=()=>{take=true};let take=false;function snap(){take=false;let a=document.createElement('a');a.download='天津·海河.png';a.href=screen.toDataURL('image/png');a.click();message('已生成海河明信片')}
let last=performance.now(),lastMap=-1
let pixelBudget=mobile?800000:2073600,interval=last,frames=0
function adapt(now){
 if(!mobile)return
 frames++
 if(now-interval<2600)return
 const fps=1000*frames/(now-interval)
 if(fps<24)pixelBudget=max(360000,pixelBudget-140000)
 if(fps>48)pixelBudget=min(800000,pixelBudget+70000)
 frames=0;interval=now
}
document.addEventListener('visibilitychange',()=>{interval=last=performance.now();frames=0})
function frame(now){
 adapt(now)
 let dt=clamp((now-last)/1000,0,.065);last=now;t+=dt;rideT+=dt

 if(p.active&&!p.frozen){stopTour();if(mode!==-1){mode=-1;ui()}}
 p.update(dt)
 if(touring){
  if(!p.frozen&&!paused)tourTime=min(tourLength,tourTime+dt*pace)
  current=glide(p,tourTime/tourLength)
  active('times',Math.round(current))
  if(tourTime>=tourLength)stopTour()
 }
 weather.wet=wet=clamp(wet+(rain?dt:-dt)*.85,0,1)
 if(mode===6){
  let [X,Z,H,R]=center,a=-1.16+rideT*.121,r=tall()?R*1.23:R,h=H+R*(.38+.084*sin(rideT*.21))
  p.place(X+r*sin(a),h,Z+r*cos(a),a,Math.atan2(H-h,r))
 }
 if(mode===2){
  if(!p.frozen&&!paused)ride.progress=min(length,ride.progress+dt*pace*length/sailTime)
  const [x,z,a]=vessel(ride.progress)
  p.ride(Math.atan2(sin(a-rideAngle),cos(a-rideAngle)),a,.08,0,dt);rideAngle=a
  p.x=x-sin(a)*9.04;p.z=z-cos(a)*9.04;p.y=3.06+.051*sin(t*1.19)
  if(ride.progress===length)$('pause').textContent='重游'
 }
 if(mode===39){
  const [x,y,z,a]=upstairs(t)
  p.ride(Math.atan2(sin(a-rideAngle),cos(a-rideAngle)),a,-.064,0,dt)
  rideAngle=a;p.x=x;p.y=y;p.z=z
 }
 if(mode===11){let a=t*rate+rideAngle;ride.angle=a;[p.x,p.z]=eyeXY(rad*cos(a),3.6);p.y=hub+rad*sin(a)}
 if(p.mode==='fly'){
  p.z=clamp(p.z,-2720,482);p.x=clamp(p.x,-2180,575)
  p.y=clamp(p.y,shoreInfo(p.x,p.z).d>0?3.82:1.45,390)
 }
 ride.boat=mode===2;ride.wheel=mode===11;p.apply(E.camera)
 if(t-lastMap>.15){
 lastMap=t;map();chartView(p)
 const {d}=shoreInfo(p.x,p.z)
 mix.mix(p.x,p.y,p.z,d,wet,current)
 const eye=eyeLocal(p.x,p.z)[1]<450
 $('region').textContent=eye?'去天津站 ↗':'去天津之眼 ↗'
 const id=sites.findIndex(([,x,z])=>Math.hypot(x-p.x,z-p.z)<98)
 let loc=mode>=firstShot?'地标特写  '+(mode-firstShot+1)+' / '+shots.length:mode>=0?places()[mode][0]:
 id>=0?sites[id][0]:p.x< -1024&&p.z< -948&&p.z> -1385?'古文化街':eye?'天津之眼 · 海河上游':p.x>-858&&p.x< -407&&p.z< -55&&p.z> -417?'意式风情区':p.x>-210?(p.z< -54?'天津站 · 河北岸':'津湾广场'):'海河沿岸'
 if(touring||mode===2){
  const f=touring?tourTime/tourLength:ride.progress/length,s=f*length
  const current=spans.find(([name,u])=>abs(s-u)<37),next=spans.find(([name,u])=>u>s)
  const plaza=s>2840&&s<3210,oldTown=s>1350&&s<1750,church=s>1040&&s<1190
  const aim=church?'望海楼':oldTown?'古文化街':plaza?'意式风情区':current?current[0]:next?'前方 · '+next[0]:'天津站 · 津湾广场'
  stop=church?30:oldTown?29:plaza?0:!next&&!current?8:[14,22,23,4,24,1,19,10][spans.indexOf(current||next)]
  if(!$('seek').matches(':active'))$('seek').value=Math.round(f*10000)
  $('progress').textContent=(s/1000).toFixed(2)+' km'
  $('target').textContent=aim+' ↗'
  loc=touring?'空中漫游 · '+Math.round(tourTime)+' / 90 秒':'游船 · 海河八桥'
 }
 $('district').textContent=loc
}
 render(t,current,min(devicePixelRatio,Math.sqrt(pixelBudget/(innerWidth*innerHeight))),tall()?1:mode===7?.84:mode===3?.87:mode===firstShot+13?.93:mode===18?.82:mode===8?.889:mode===17?.84:1,wet)
 if(take)snap();if(!document.body.dataset.ready){document.body.dataset.ready='yes';clearTimeout(window.watchdog);$('load').hidden=true};requestAnimationFrame(frame)
}
frame(last)
}
run().catch(e=>{if(window.failTour)window.failTour();console.error(e.message,e.stack?.slice(0,320));$('load').hidden=true;$('tip').textContent='暂时无法启动，请使用开启硬件加速的 Chrome 打开'})
