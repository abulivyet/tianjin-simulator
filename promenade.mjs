import {Geo} from 'toronto/core/geo.ts'
const {sin,cos,PI}=Math
// Ribbed silk lantern, with brass caps, separate suspension and tassels.
function lantern({mat,rod}){
 const g=new Geo(),edge=mat('87301c',0,.27,.12),bright=mat('ff632b',13,.11),gold=mat('e2b55e',0,.44,.25)
 g.use(bright).ellipsoid([0,0,0],[.301,.366,.301],16,11)
 for(let i=0;i<8;i++){
  const q=i*PI/4
  const r=[0,1,2,3,4,5,6].map(j=>{
   const phi=(j-3)*.388,w=.305*cos(phi)
   return [w*cos(q),.366*sin(phi),w*sin(q)]
  })
  g.use(edge).tube(r,.007,4)
 }
 for(let s of [-1,1]){
  g.use(gold).cylinder([0,s*.332,0],[0,s*.387,0],.141,.139,12)
  g.use(edge).cylinder([0,s*.387,0],[0,s*.402,0],.122,.109,12)
 }
 rod(g,edge,[0,.39,0],[0,.56,0],.011)
 rod(g,gold,[0,-.39,0],[0,-.5,0],.012)
 g.use(gold).ellipsoid([0,-.47,0],[.046,.052,.046],6,4)
 g.use(edge).cylinder([0,-.49,0],[0,-.64,0],.037,.057,7)
 return g
}

export function festival(kit){
 const {mat,rod,put,pose,fixed:g}=kit
 const silk=lantern(kit),brass=mat('dfba77',0,.43,.09),wood=mat('662c21',7),ink=mat('293a3d',0,.38),lamp=mat('ffeccc',0,.21,1.84,'ffb25b')
 const cut=mat('c22d19',0,.12),ember=mat('ffb43d',0,.05,1.84)
 for(let i=-4;i<=4;i++){
  const z=165+i*5.6
  for(let s of [-1,1]){
   put(silk,pose(-60.29,4.04,z+s*2.02,0,.78))
   g.use(brass).box(-60.157,4.93+s*.387,z,.086,.039,5.43)
   g.use(wood).box(-60.135,4.93,z+s*2.67,.109,.91,.107)
   for(let j=-2;j<=2;j++)g.use(brass).box(-60.32,2.576,z+j*.98,.104,.532,.028)
   for(let j=0;j<6;j++){
    const x=-60.408-j*.167,dy=.18*(1-j/6)**2
    g.use(ink).box(x,5.44-dy,z+s*1.32,.161,.1,2.84)
   }
   for(let j=-3;j<=3;j++)rod(g,brass,[-60.26,4.56,z+j*.67],[-60.26,4.56,z+j*.67+s*.22],.019,5)
   g.use(lamp).box(-60.13,3.15,z+s*1.23,.11,.048,2.45)
   // Paper menus, counter boards and a warm task light above the vendor.
   g.use(wood).box(-61.52,3.57,z+s*.921,.21,1.032,.61)
   for(let j=-2;j<=2;j++)g.use(brass).box(-61.41,3.55+j*.135,z+s*.921,.023,.048,.373)
   rod(g,ink,[-60.93,4.54,z+s*.85],[-60.93,4.279,z+s*.85],.011)
   g.use(ink).cylinder([-60.93,4.28,z+s*.85],[-60.93,4.17,z+s*.85],.056,.148,10)
   g.use(lamp).ellipsoid([-60.93,4.16,z+s*.85],[.113,.058,.113],9,6)
  }
  for(let j=-9;j<=9;j++){
   const h=5.36+.11*(j/9)**6
   rod(g,ink,[-60.14,h,z+j*.301],[-61.3,h+.253,z+j*.301],.066,8)
   g.use(brass).cylinder([-60.10,h,z+j*.301],[-60.075,h,z+j*.301],.045,.045,8)
  }
 }
 for(let row=-2;row<=2;row++){
  const z=165+row*12
  for(let j=0;j<10;j++){
   const x=-59+j*1.3,y=5.9+(j-5)**2*.042
   if(j%2===0)put(silk,pose(x,y-.385,z,0,.68))
   else {
    rod(g,brass,[x,y,z],[x,y-.209,z],.012)
    g.use(ember).ellipsoid([x,y-.32,z],[.145,.152,.145],9,6)
    g.use(cut).cylinder([x,y-.17,z],[x,y-.22,z],.065,.088,8)
   }
  }
 }
}

export function trimShip(g,{mat,rod}){
 const brass=mat('eabe7d',0,.55,.14),enamel=mat('752c1b',7),rope=mat('fff0d8',0,.1,.18),port=mat('e93519',0,0,2),starboard=mat('38d497',0,0,2)
 const stripe=mat('f2c771',0,.26,1.32,'ffa737'),dark=mat('20343c',0,.39)
 for(let s of [-1,1]){
  for(let k=0;k<=18;k++){
   const z=9.45-k*.938
   rod(g,rope,[s*3.153,1.32,z],[s*3.153,2.138,z],.026)
  }
  for(let y of [1.74,2.14])rod(g,brass,[s*3.153,y,-7.7],[s*3.153,y,9.48],.036)
  for(let y of [2.14,1.74])for(let k=0;k<7;k++){
   const x=s*k*.453
   rod(g,brass,[x,y,9.45],[s*(k+1)*.453,y,9.45],.026)
   rod(g,rope,[x,1.32,9.45],[x,2.14,9.45],.022)
  }
  for(let z of [-5,4]){
   const path=Array.from({length:21},(_,i)=>[s*3.21,1.83+.323*sin(PI*i/10),z+.323*cos(PI*i/10)])
   g.use(port).tube(path,.088,7)
   for(let i of [1,6,11,16])g.use(rope).tube(path.slice(i,i+3),.093,7)
  }
  for(let tier=0;tier<2;tier++){
   let z=tier?1.7:.4,y=tier?4.38:2.32,l=tier?5.4:7.59,w=tier?2.38:2.85
   for(let j=-4;j<=4;j++)g.use(enamel).box(s*(w+.11),y,z+j*l*.209,.08,1.29,.045)
   for(let j=-2;j<=2;j++)g.use(enamel).box(j*w*.36,y,z+s*(l+.096),.045,1.195,.05)
   g.use(stripe).box(s*(w+.03),y-.68,z,.07,.072,l*1.99)
   for(let j=-15;j<=15;j++){
    let u=j/15
    rod(g,brass,[s*w*1.13,y+1.21+u**8*.415,z+u*l*1.06],[s*w*1.15,y+1,z+u*l*1.074],.019,4)
   }
  }
  g.use(s>0?starboard:port).ellipsoid([s*2.635,5.67,-3.72],[.13,.118,.144],7,6)
  for(let j=0;j<6;j++)g.use(dark).ellipsoid([s*3.411,.916,6.6-j*2.52],[.137,.38,.144],7,6)
  for(let j=0;j<4;j++)rod(g,rope,[s*.95,5.38,j*.85+.3],[s*.95,5.75,j*.85+.3],.032)
 }
 g.use(dark).bevelBox(0,5.8,1.4,2.42,.292,3.83,.13)
 rod(g,brass,[0,5.5,1.6],[0,6.71,1.6],.049)
 rod(g,rope,[-.72,6.52,1.6],[.72,6.52,1.6],.055)
 g.use(rope).cylinder([0,6.66,1.6],[0,6.859,1.6],.373,.393,12)
}
