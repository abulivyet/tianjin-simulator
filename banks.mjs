// OpenFreeMap / OSM. Metres east and south of the centre of Jiefang Bridge.
// Both embankments turn downstream at the east end of the station bend.
export const north=[[-1600,-500],[-920,-53],[-756,120],[-680,172],[-582,202],[-515,202],[-402,174],[-285,121],[-162,58],[-90,6],[-56,-17],[-1,-45],[56,-78],[125,-107],[165,-117],[190,-115],[207,-128],[253,-137],[322,-143],[393,-144],[445,-135],[490,-120],[541,-94],[580,-56],[620,12],[650,100],[660,240],[680,1500]]
export const south=[[-1600,-365],[-924,84],[-792,218],[-713,266],[-621,291],[-540,299],[-438,284],[-336,251],[-257,213],[-175,170],[-127,131],[-90,114],[59,14],[100,-10],[151,-18],[197,-31],[258,-43],[307,-49],[375,-52],[412,-48],[459,-33],[502,-2],[537,52],[556,115],[562,213],[580,1500]]
export function bankZ(sign,x){
 const a=sign<0?north:south
 for(let i=1;i<a.length;i++)if(x<=a[i][0]){
  const [u,v]=a[i-1],[X,Z]=a[i]
  return v+(Z-v)*(x-u)/(X-u)
 }
 return 1500
}
const c=Math.cos(.58),s=Math.sin(.58)
export const local=(u,v)=>[u*c+v*s,v*c-u*s]
export const channel=x=>(bankZ(-1,x)+bankZ(1,x))/2
export const bow=x=>Math.atan2(-40,channel(x-20)-channel(x+20))
export function southSurface(x,z,y=6){
 let u=x*c-z*s,v=z*c+x*s,d=Math.abs(v)
 if(y<3.3&&Math.abs(u)<13.51&&d>49.65&&d<53.94)return 2.1
 if(Math.abs(u)<=9.18 && d<=85){
  if(Math.abs(Math.abs(u)-6.74)<.32&&d<83)return NaN
  return 6-3.9*Math.max(0,d-48)/37
 }
 if(d<=85&&Math.abs(u)<10.1)return NaN
 if(x<-379||x>500)return NaN
 const n=bankZ(-1,x)-z,b=z-bankZ(1,x)
 if(n>=.75){
   if(n<=13.5)return 2.1
   if(x>109&&x<415&&z>=-282)return 2.1
   if(z>=-163&&x>=-117&&x<120&&Math.hypot(x+64,z+101)>9.5)return 2.1
 }
 if(b>=.75&&(b<=27||v<155&&u>-38&&u<(v>110?18:38)||x>58&&x<433&&b<50))return 2.1
 return NaN
}
