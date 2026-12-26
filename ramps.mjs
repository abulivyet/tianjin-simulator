import {Geo,v3} from 'toronto/core/geo.ts'
import {beam,Face,boss,sheet} from 'toronto/models/landmarks/kit.ts'
import {mat,pose,put,rod} from './scene.mjs'

// Jiefang Bridge approach. Each approach uses positive local z, facing
// outward. The second is rotated 180 degrees, just like the moving leaves.
export function ramps(){
 const start=48,end=85,grade=(6-2.1)/(end-start)
 const roadHeight=z=>6-grade*(z-start)
 const slope=new Geo(),wall=new Geo(),{PI,sin,cos}=Math
 const steel=mat('96b6c7',0,.32,.42,'ffbc5f'),edge=mat('c2d8df',0,.24,.68,'ffd580'),
   joint=mat('789cb0',0,.28,.35,'ffb65b'),ivory=mat('d7e2e1',0,.28,.21,'ffcc78'),
   bronze=mat('95754e',0,.44,.16,'ffcb7b'),cast=mat('324859',0,.39,.07,'ffc583'),
   amber=mat('f1d9a8',0,.28,1.69,'ffac3b'),bulb=mat('fff6dd',0,.12,2.58,'ffcd78'),
   road=mat('4b5056',4),paint=mat('d9dcd6'),yellow=mat('e3b84f'),
   cap=mat('c5b9a4',8),trim=mat('ac9e87',8),stone=mat('a49986',8),deep=mat('746b61',8),
   paving=mat('b3afa4',3),ribs=mat('d7b269',0,.05),rubber=mat('303539')
 function band(m,x,w,y,h,a=start,b=end){
  slope.use(m).box(x,y-h*.5,(a+b)*.5,w,h,b-a)
 }
 // The bridge and city roads meet exactly at local z=48/85. Add a
 // separate rubber joint to the deck instead of a step in the pavement.
 band(stone,0,19.482,-.118,.292)
 band(road,0,12.209,0,.119)
 band(rubber,0,19.474,.003,.024,48.002,48.088)
 for(let s of [-1,1]){
  band(yellow,s*.11,.088,.011,.01)
  band(paint,s*5.9,.112,.011,.01)
  for(let z=51;z<end;z+=8)band(paint,s*3,.113,.013,.012,z-1.99,Math.min(z+1.99,end))
  band(paving,s*8.349,2.697,0,.123)
  band(stone,s*6.563,.921,.081,.216)
  band(cap,s*6.24,.251,.108,.069)
  band(deep,s*6.084,.058,.016,.086)
  band(cap,s*9.61,.264,.11,.258)
  band(bronze,s*9.745,.036,-.023,.071)
  band(amber,s*9.744,.036,-.113,.045,48,80.59)
  // Narrow stone border and guide tiles leading to the landing.
  band(deep,s*7.149,.083,.003,.024)
  band(deep,s*9.349,.083,.003,.024)
  band(mat('bba07b',8),s*8.351,.326,.007,.024,48.9,84.4)
  for(let i=-1;i<=1;i++)band(ribs,s*8.351+i*.087,.043,.014,.009,48.9,84.4)
  for(let z of [48.68,84.59]){
   band(ribs,s*8.35,.384,.008,.01,z-.178,z+.178)
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const x=s*8.35+i*.092,v=z+j*.093
    slope.use(ribs).cylinder([x,.008,v],[x,.024,v],.025,.021,6,'top')
   }
  }
  // Stone piers and white diamond rail continue the metalwork on the span.
  const side=s*9.587
  for(let h of [.193,.99,1.103])band(h>1?bronze:ivory,side,.08,h+.034,.068,48,80.215)
  for(let i=0;i<16;i++){
   const z=48+i*2
   if(i%4!==0){
    slope.use(joint).box(side,.604,z,.111,1.143,.112)
    slope.use(edge).box(side,1.189,z,.148,.068,.152)
   }
   for(let j=1;j<=9;j++)slope.use(ivory).box(side,.582,z+j*.2,.03,.808,.036,'yY')
   for(let k of [-1,1])for(let l of [-1,1]){
    beam(slope.use(ivory),[side+s*.037,.593,z+1+k*.476],[side+s*.037,.593+l*.341,z+1],.035,.034)
   }
  }
  for(let z of [48.248,56,64,72,80]){
   const x=side,h=roadHeight(z)
   wall.use(stone).bevelBox(x,h+.596,z,.332,1.226,.42,.024)
   wall.use(cap).bevelBox(x,h+1.234,z,.388,.12,.467,.023)
   wall.use(bronze).box(x,h+1.147,z,.359,.042,.44)
   wall.use(cast).box(x-s*.166,h+.687,z,.051,.342,.226)
   wall.use(amber).box(x-s*.197,h+.708,z,.02,.269,.153)
  }
  // Guard chains and short approach bollards on the vehicle side.
  for(let z=49.215;z<84;z+=3.722){
   const x=s*6.649,y=roadHeight(z)
   wall.use(cast).lathe(x,z,[[.116,y+.052],[.112,y+.186],[.081,y+.246],[.072,y+.718],[.103,y+.774],[.073,y+.858],[.016,y+.882]],8)
   wall.use(bronze).cylinder([x,y+.623,z],[x,y+.694,z],.079,.079,8)
   if(z<80.3){
    const span=Array.from({length:11},(_,i)=>{
     let v=z+i*.3722
     return [x,roadHeight(v)+.696-.241*sin(PI*i/10),v]
    })
    wall.use(cast).tube(span,.019,5,false)
   }
  }
  // Full-height lamp standards stand on the inner stone verge, out of the
  // 7.38–9.20 m pedestrian corridor. Ornamental crowns are horizontal.
  for(let z of [54.79,69.68,81.688]){
   const x=6.64*s,y=roadHeight(z)
   wall.use(cast).lathe(x,z,[[.181,y+.054],[.181,y+.277],[.109,y+.394],[.096,y+1.247],[.065,y+1.454],[.059,y+4.009],[.14,y+4.112]],10)
   for(let h of [.294,1.261,3.726])wall.use(bronze).cylinder([x,y+h,z],[x,y+h+.046,z],.124,.124,9)
   for(let j of [-1,0,1]){
    const X=x+j*.462,h=j?y+4.05:y+4.561
    if(j)wall.use(cast).tube([[x,y+3.292,z],[x+j*.161,y+3.529,z],[X,y+3.639,z],[X,h-.147,z]],.042,7)
    else rod(wall,cast,[x,y+4.01,z],[x,h-.154,z],.063,8)
    wall.use(bronze).cylinder([X,h-.266,z],[X,h-.132,z],.071,.157,8)
    wall.use(bulb).ellipsoid([X,h,z],j?[.197,.228,.197]:[.245,.265,.245],10,6)
   }
  }
 }
 // Keep the grade planar, including all flanges and tactile paving. Transform
 // normals by the inverse transpose so the specular highlights stay stable.
 const pos=slope.pos,n=slope.nrm
 for(let i=0;i<pos.length;i+=3){
  pos[i+1]+=roadHeight(pos[i+2])
  n.set(v3.norm([n[i],n[i+1],n[i+2]+grade*n[i+1]]),i)
 }
 // Shallow segmental passage at the quay. Coordinates are (distance along
 // bridge, elevation). Cast stone voussoirs frame the path on both sides.
 const center=51.806,span=2.537,parts=17
 function arch(i,outer=0){
  const a=(i/parts-.5)*1.274
  return [center+(span/sin(.637)+outer)*sin(a),.83+(span/sin(.637)+outer)*cos(a)]
 }
 const outline=[[48,-.89],[48,5.637],[85,1.737],[85,-.89],[center+span,-.89]]
 for(let i=parts;i>=0;i--)outline.push(arch(i))
 outline.push([center-span,-.89])
 function slab(m,x,d,coords){
  const f=new Face([x,0,0],0,1,0)
  boss(wall.use(m),f,coords,-d*.5,d*.5)
  sheet(wall,f.back(),coords.map(([z,y])=>[-z,y]),[],d*.5)
 }
 slab(stone,0,19.259,outline)
 wall.use(paving).box(0,2.047,center,19.642,.1068,5.021)
 for(let s of [-1,1]){
  for(let i=0;i<parts;i++){
   let r=i===8?.399:.291
   slab(i===8?cap:i%3===1?trim:stone,s*9.681,.192,
     [arch(i+.026),arch(i+.026,r),arch(i+.974,r),arch(i+.974)])
  }
  for(let sign of [-1,1]){
   let z=center+sign*(span+.156)
   wall.use(deep).box(s*9.656,2.219,z,.338,4.069,.334)
   wall.use(cap).box(s*9.656,4.192,z,.421,.24,.465)
   wall.use(amber).box(s*9.832,3.107,z,.043,1.646,.053)
  }
  for(let z of [56,60,64,68,72,76]){
   const h=roadHeight(z)-.351
   wall.use(deep).box(s*9.62,(h+1.9)*.5,z,.19,h-1.9,.31)
   wall.use(cap).box(s*9.631,h-.121,z,.253,.247,.436)
   if(z<68)wall.use(amber).box(s*9.725,h-.431,z,.038,.336,.082)
  }
  for(let x=-8;x<=8;x+=4){
   const z=center+s*1.246
   for(let k of [-1,1])rod(wall,cast,[x+k*.424,4.536,z],[x+k*.424,4.993,z],.024,5)
   wall.use(cast).box(x,4.536,z,1.16,.128,.27)
   wall.use(amber).box(x,4.463,z,.992,.04,.184)
  }
 }
 for(let angle of [.58,.58+PI]){
  put(slope,pose(0,0,0,angle))
  put(wall,pose(0,0,0,angle))
 }
}
