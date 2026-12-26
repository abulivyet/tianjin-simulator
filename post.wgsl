#include "haihe"
@group(0) @binding(1) var image:texture_2d<f32>;
@group(0) @binding(2) var s:sampler;
@group(0) @binding(3) var lightMap:texture_2d<f32>;
// Prefilter at one quarter resolution and diffuse highlights in two directions.
@fragment fn bright(@builtin(position) v:vec4f)->@location(0) vec4f{
 let uv=4.*v.xy/a.size;
 var high=vec3f(0.);
 for(var i=0;i<4;i++){
  let delta=vec2f(f32(i%2)*2.-1.,f32(i/2)*2.-1.)/a.size;
  let c=textureSampleLevel(image,s,uv+delta,0.).rgb;
  high+=max(c-vec3f(.784),vec3f(0.));
 }
 return vec4f(high*.25,1.);
}
fn convolve(uv:vec2f,dir:vec2f)->vec3f{
 let a0=textureSampleLevel(lightMap,s,uv,0.).rgb*.227027;
 let a1=textureSampleLevel(lightMap,s,uv+dir*1.384615,0.).rgb+textureSampleLevel(lightMap,s,uv-dir*1.384615,0.).rgb;
 let a2=textureSampleLevel(lightMap,s,uv+dir*3.230769,0.).rgb+textureSampleLevel(lightMap,s,uv-dir*3.230769,0.).rgb;
 return a0+a1*.316216+a2*.070270;
}
@fragment fn spread(@builtin(position) v:vec4f)->@location(0) vec4f{
 let wh=vec2f(textureDimensions(lightMap));
 return vec4f(convolve(v.xy/wh,vec2f(1./wh.x,0.)),1.);
}
// Opposed sample pairs cancel the slope of a flat surface, retaining creases.
fn horizonAO(xy:vec2f,z:f32)->f32{
 if (z>239.){return 1.;}
 let footprint=2.*a.lens*z/a.size.y;
 let radius=clamp(1.17/footprint,3.,24.);
 var sum=0.;
 let shift=hash(floor(xy))*.59;
 for(var i=0;i<7;i++){
  let angle=f32(i)*2.39996+shift;
  let r=1.+(f32(i)+1.)*radius/7.;
  let delta=vec2f(cos(angle),sin(angle))*r;
  let z1=textureLoad(image,vec2i(clamp(xy-delta,vec2f(0.),a.size-1.)),0).a;
  let z2=textureLoad(image,vec2i(clamp(xy+delta,vec2f(0.),a.size-1.)),0).a;
  let d=vec2f(z-z1,z-z2);
  let elev=d*inverseSqrt(d*d+pow(footprint*r,2.));
  let falloff=1.-smoothstep(vec2f(.46),vec2f(2.8+z*.008),abs(d));
  let r0=dot(max(elev,vec2f(0.)),falloff)+dot(min(elev,vec2f(0.)),vec2f(1.));
  sum+=clamp(r0-.054,0.,1.);
 }
 return 1.-.59*sum/7.*(1.-smoothstep(74.,239.,z));
}
fn shower(uv:vec2f,speed:f32,seed:f32)->f32{
 let coord=vec2f((uv.x+uv.y*.118)*a.aspect*72.,uv.y*8.5-a.t*speed);
 let id=floor(coord);
 let off=hash(id+seed);
 let w=fract(coord);
 let x=abs(w.x-.05-.9*off);
 return smoothstep(.74,1.,hash(id*1.83+seed))*(1.-smoothstep(.003,.064,x))*(1.-smoothstep(0.,.12+.13*off,abs(w.y-.5)));
}
@fragment fn compose(@builtin(position) v:vec4f)->@location(0) vec4f{
 let uv=v.xy/a.size;
 let raw=textureLoad(image,vec2i(v.xy),0);
 var c=raw.rgb*horizonAO(v.xy,raw.a);
 let glow=convolve(uv,vec2f(0.,4./a.size.y));
 c+=glow*(.218+.489*night()+a.wet*.196);
 if(a.wet>.001){
  let drops=shower(uv,9.,7.)+.72*shower(uv*1.57,12.,.09)+.47*shower(uv*2.03,10.,.14);
  c=mix(c,vec3f(.724,.849,.94),.27*drops*a.wet);
 }
 let lum=dot(c,vec3f(.22,.67,.11));
 c=mix(vec3f(lum),c,1.081-.092*a.wet);
 c=mix(c,.79+.21*(1.-exp(-max(vec3f(0.),c-.79)*4.76)),step(vec3f(.79),c));
 c*=1.034-.287*dot(uv-.5,uv-.5);
 return vec4f(c+(hash(v.xy)-.5)*.008,1);
}
