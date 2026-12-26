const es = require('esbuild')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')

// Exercise the same Player + terrace.move/floor as the app. Only browser
// events are stubbed. The test sends keyboard and joystick inputs at 60 Hz.
const root = path.resolve(__dirname, '..')
const src = fs.readFileSync(path.join(root, 'app.js'), 'utf8')
const start = src.indexOf('const touch='), end = src.indexOf('p.drag=true', start)
assert(start >= 0 && end > start, 'Cannot locate the walking controller in app.js')
const setup = src.slice(start, end)
assert(setup.includes('follow(') && setup.includes('surface(') && setup.includes('new Player('))
const script = `
import {Player} from 'toronto/app/player.ts'
import {surface, follow} from './navigation.mjs'
import {east,west,eastLink,westLink,sites, point, relative, eyeXY, eyeLocal, italy} from './route.mjs'
import {local, bankZ, southSurface} from './banks.mjs'
const {abs, min, max, sin, cos} = Math
const screen = globalThis.window = globalThis.document = {addEventListener(){}}
export {east,west,eastLink,westLink,surface, sites, point, relative, eyeXY, italy, local, bankZ, southSurface}
export function controller(x, z, yaw, y) {
  ${setup}
  feet = surface(x,z,y)
  p.mode = 'walk'
  p.teleport(x,z,yaw,0,feet)
  return {p,touch}
}
`
const out = es.buildSync({stdin:{contents:script,resolveDir:root}, alias:{toronto:path.join(root,'vendor')},
  write:false,bundle:true,format:'cjs',platform:'node'})
const mod = {exports:{}}
new Function('module','require',out.outputFiles[0].text)(mod,require)
const {surface,controller,sites,point,relative,eyeXY,italy,local,bankZ,southSurface} = mod.exports
const {abs, max, cos, sin, hypot, PI} = Math
const sides = [-1,1]
const fmt = (...xyz) => xyz.map(x=>x.toFixed(3)).join(', ')
let passed=0, failures=0

function check(name, test) {
  try {
    test()
    passed++
    console.log('OK',name)
  } catch (error) {
    failures++
    console.error('FAIL',name,error.message)
  }
}
function floorAt(x,z,y=2.1){
  const h = surface(x,z,y)
  assert(Number.isFinite(h),'no walkable ground at '+fmt(x,z,y))
  return h
}
function walkFrom([x,z],yaw=0,y=2.1){
  floorAt(x,z,y)
  const {p,touch}=controller(x,z,yaw,y)
  let peak=p.feet
  function frame(){
    p.update(1/60)
    const ground=floorAt(p.x,p.z,p.feet)
    assert(abs(ground-p.feet)<.42,'unexpected height change at '+fmt(p.x,p.z,p.feet,ground))
    peak=max(peak,p.feet)
  }
  function forward(frames){
    p.hold('KeyW',true)
    for(let i=0;i<frames;i++)frame()
    p.hold('KeyW',false)
  }
  // Turn at waypoints without moving the player by hand or resetting velocity.
  function to([X,Z]){
    // Player slows down to 75% of 1.95 m/s when the camera faces backwards.
    const limit=Math.ceil(60*(2+hypot(X-p.x,Z-p.z)/1.35))
    for(let i=0;i<limit;i++){
      const dx=X-p.x,dz=Z-p.z,r=hypot(dx,dz)
      if(r<.065)return
      touch.right=(dx*cos(yaw)-dz*sin(yaw))/max(.65,r)
      touch.ahead=(-dx*sin(yaw)-dz*cos(yaw))/max(.65,r)
      frame()
    }
    assert.fail('stopped at '+fmt(p.x,p.z,p.feet)+' en route to '+fmt(X,Z))
  }
  function verify(high,end=2.1){
    assert(abs(peak-high)<.001,'peak '+fmt(peak)+' expected '+high)
    assert(abs(p.feet-end)<.001,'finish '+fmt(p.x,p.z,p.feet)+' expected y='+end)
  }
  return {p,forward,to,verify}
}
function waypoints(points,high=2.1){
  const w=walkFrom(points[0])
  points.slice(1).forEach(w.to)
  w.verify(high)
}

// Original Jiefang Bridge passages, underpasses and station/quay samples.
for(const k of sides){
  for(const dir of sides)check('解放桥 '+[k,dir],()=>{
    const w=walkFrom(local(k*8.22,-89*dir),.58+(dir>0?PI:0))
    w.forward(5550)
    assert((w.p.x*sin(.58)+w.p.z*cos(.58))*dir>85,'failed to clear ramp')
    w.verify(6)
  })
  check('解放桥下 '+k,()=>{
    const w=walkFrom(local(13,k*51.8),.58+PI/2)
    w.forward(800)
    assert(w.p.x*cos(.58)-w.p.z*sin(.58)<-11,'failed to clear underpass')
    w.verify(2.1)
  })
}
const station=[[-35,-101],[71,-138],[147,-168],[262,-169],[262,-272]]
check('世纪钟至站前广场及两岸连续性',()=>{
  function run([x,z],[X,Z]){
    for(let i=0;i<=300;i++){
      const u=x+(X-x)*i/300,v=z+(Z-z)*i/300
      assert(Number.isFinite(southSurface(u,v,2.1)),'station pavement gap at '+fmt(u,v))
      floorAt(u,v)
    }
  }
  for(let i=1;i<station.length;i++)run(station[i-1],station[i])
  for(const s of sides)for(let x=53;x<396;x++)run([x,bankZ(s,x)+2*s],[x,bankZ(s,x)+5*s])
})
check('世纪钟步行至天津站',()=>waypoints(station))

// Straight W input should traverse the entire promenade even where the
// Dagu deck bends. Both access aprons are intentionally outside the ramps.
for(const [id,center,halfLength,offset,high] of [[5,0,94,14.55,6.8],[3,0,94,1.8,6.2],[6,-6,105,14.3,6.6]]){
  const [name,...axis]=sites[id]
  for(const side of sides)for(const dir of sides)check(name+' '+[side,dir],()=>{
    const z=offset*side,a=halfLength+3
    const w=walkFrom(point(...axis,center-dir*a,z),axis[2]-dir*PI/2)
    w.forward(Math.ceil((2*a/1.95+.12)*60))
    const [u,v]=relative(w.p.x,w.p.z,...axis)
    assert(abs(u-center-dir*a)<.18 && abs(v-z)<.18,'unexpected exit at local '+fmt(u,v,w.p.feet))
    w.verify(high)
  })
}
// Paths 3–4 m inland on each bank. The projections overlap the upper
// walks but the walker must stay at quay elevation all the way through.
for(const [id,west,east,extent] of [[3,-47,49,7],[5,-47.5,47.75,20],[6,-58,45.5,20]]){
  const [name,...axis]=sites[id]
  for(const x of [west,east])check(name+'下沿岸 '+x,()=>{
    waypoints([point(...axis,x,-extent),point(...axis,x,extent)])
  })
}
function circle(u,v,r){
  return Array.from({length:25},(_,i)=>italy(u+r*cos(i*PI/12),v+r*sin(i*PI/12)))
}
check('马可波罗广场环行',()=>waypoints(circle(0,0,12)))
check('但丁广场环行',()=>waypoints(circle(162.7,-1.36,7)))
check('广场中心不能穿过雕像',()=>{
  for(const pt of [italy(0,0),italy(162.7,-1.36)])assert(!Number.isFinite(surface(...pt,2.1)))
})
for(const dir of sides){
  check('自由道经马可波罗广场至但丁广场 '+dir,()=>{
    const walk=[[-194,-15.6],[-28,1],[-13,1],[-9,8],[0,12],[9,8],[14,1],[56,2],[154,1]].map(p=>italy(...p))
    waypoints(dir>0?walk:walk.reverse())
  })
  check('永乐桥阶梯至对岸 '+dir,()=>{
    waypoints([eyeXY(-dir*55,45),eyeXY(-dir*55,18.15),eyeXY(dir*55,18.15),eyeXY(dir*55,45)],9.86)
  })
}
for(const k of [-1,1])check('天津之眼至车站河段沿岸 '+k,()=>{
  const bank=k>0?mod.exports.east:mod.exports.west
  const link=k>0?mod.exports.eastLink:mod.exports.westLink
  const walk=[]
  for(let i=bank.indexOf(link[0])-5;i<bank.length-1;i++){
   const [x,z]=bank[i]
   if(x> -88)break
   const [u,v]=bank[i-1],[X,Z]=bank[i+1]
   const a=Math.atan2(v-z,x-u),b=Math.atan2(z-Z,X-x)
   walk.push(point(x,z,(a+b)/2,0,-3.5*k/cos((b-a)/2)))
  }
  walk.push(local(-22,-k*51.8),local(22,-k*51.8),[75,bankZ(-k,75)-k*12],[150,bankZ(-k,150)-k*6],[217,bankZ(-k,217)-k*6])
  waypoints(walk)
})
const via=[[-1152,-958],[-1152,-980],[-1150,-998],[-1148,-1110],[-1141,-1184],[-1157,-1207],[-1227,-1323],[-1229.75,-1327],[-1053.6,-1327],[-1054.35,-1272],[-1049.932,-1241.403],[-1046.96,-1241.615],[-1037.162,-1243.015],[-1027.361,-1244.415],[-1021.026,-1245.321],[-1025.2,-1273],[-1024.3,-1333]]
check('津门故里至古文化街码头',()=>waypoints(via))
check('古文化街码头至津门故里',()=>waypoints([...via].reverse()))
check('天后宫广场到街心',()=>waypoints([[-1136,-1145],[-1146,-1145],[-1148,-1110]]))
console.log('walk checks:',passed,'passed,',failures,'failed')
if(failures)process.exitCode=1
