#include "haihe"
struct Mat {al:vec4f,emit:vec4f,info:vec4f}
@group(0) @binding(1) var<storage,read> M:array<Mat>;
@group(0) @binding(2) var leaf:texture_2d<f32>;
@group(0) @binding(3) var samp:sampler;
@group(0) @binding(4) var shadow:texture_depth_2d;
@group(0) @binding(5) var cmp:sampler_comparison;
@group(0) @binding(6) var signs:texture_2d<f32>;
@group(0) @binding(7) var reflected:texture_2d<f32>;
struct Input {@location(0) p:vec3f,@location(1) n:vec3f,@location(2) uv:vec3f,@location(3) x:vec4f,@location(4) y:vec4f,@location(5) z:vec4f,@location(6) w:vec4f}
struct V {@builtin(position) clip:vec4f,@location(0) p:vec3f,@location(1) n:vec3f,@location(2) uv:vec2f,@location(3) @interpolate(flat) id:u32,@location(4) @interpolate(flat) tint:vec3f}
fn project(world:vec3f)->vec4f{
 let v=world-a.eye;let z=dot(v,a.f);
 return vec4f(dot(v,a.r)/(a.lens*a.aspect),dot(v,a.u)/a.lens,z-.11,z);
}
fn sun()->vec3f{return normalize(tod(vec3f(-.55,.72,.51),vec3f(-.52,.215,-.85),vec3f(.4,.7,-.4)));}
fn sunPos(p:vec3f)->vec4f{
 let s=sun();let r=normalize(cross(vec3f(0,1,0),s));let u=cross(s,r);
 let focus=floor(a.eye.xz/8.)*8.;
 let v=p-vec3f(focus.x,31.,focus.y);
 return vec4f(dot(v,r)/319.,dot(v,u)/258.,.5-dot(v,s)/2200.,1.);
}
fn visible(p:vec3f,n:vec3f)->f32{
 let v=sunPos(p+n*.097);let t=v.xy*vec2f(.5,-.5)+.5;
 let z=v.z-.000078;
 var l=0.;
 for(var i=0;i<4;i++){
 let o=vec2f(f32(i%2)-.5,f32(i/2)-.5);
 l+=textureSampleCompareLevel(shadow,cmp,t+o*1.14/f32(textureDimensions(shadow).x),z);}
 return mix(l*.25,1.,smoothstep(.93,1.,max(abs(v.x),abs(v.y))));
}
fn model(b:Input)->V{
 var o:V;let m=mat3x3f(b.x.xyz,b.y.xyz,b.z.xyz);
 o.p=m*b.p+b.w.xyz;o.n=normalize(m*b.n);o.tint=vec3f(b.x.w,b.y.w,b.z.w);
 o.uv=b.uv.xy;o.id=u32(b.uv.z+.5);
 if(M[o.id].info.x==1.){o.p.x+=sin(o.p.z*.8+o.p.x+a.t*1.5)*.055;}
 return o;
}
@vertex fn vs(b:Input)->V{var o=model(b);o.clip=project(o.p);return o;}
@vertex fn vsSun(b:Input)->V{var o=model(b);o.clip=sunPos(o.p);return o;}
@fragment fn fsSun(v:V){if(M[v.id].info.x==1. && textureSampleLevel(leaf,samp,v.uv,0.).a<.46){discard;}}
@group(0) @binding(8) var street:texture_2d<f32>;
@group(0) @binding(9) var turbulence:texture_3d<f32>;
@group(0) @binding(10) var wrap:sampler;
fn horizon()->vec3f{
 return mix(tod(vec3f(.845,.898,.931),vec3f(1.26,.744,.445),vec3f(.157,.258,.445)),tod(vec3f(.694,.75,.78),vec3f(.77,.594,.51),vec3f(.15,.19,.28)),a.wet);
}
fn celestial()->vec3f{
 return normalize(tod(vec3f(-.55,.72,.51),vec3f(-.316,.149,-.94),vec3f(.354,.38,-.874)));
}
fn sky(d:vec3f)->vec3f{
 let h=clamp(d.y,0.,1.);
 let hi=mix(tod(vec3f(.17,.395,.686),vec3f(.115,.223,.439),vec3f(.017,.038,.121)),tod(vec3f(.34,.446,.542),vec3f(.24,.282,.403),vec3f(.023,.052,.092)),a.wet);
 let sa=clamp(dot(d,celestial()),0.,1.);
 var col=mix(hi,horizon(),exp(-h*5.95));
 col+=exp(-pow(abs(h-.18)*4.65,2.)) * dusk()*vec3f(.202,.060,.045);
 col+=(pow(sa,7.)*vec3f(1.,.54,.21)*.33*dusk()+pow(sa,48.)*vec3f(1.,.824,.612)*(.48-.43*night()))*(1.-.78*a.wet);
 return col;
}
fn body(q:vec3f,y:f32)->f32{
 let w=textureSampleLevel(turbulence,wrap,q,0.).r;
 let b=textureSampleLevel(turbulence,wrap,q*3.95,0.).r;
 let height=abs(y-.44);
 return 5.1*max(0.,w*.83+b*.17-.527+.26*a.wet-height*height*.93);
}
fn litSky(d:vec3f,frag:vec2f)->vec3f{
 let dir=celestial();
 let h=max(.001,d.y);
 let sa=clamp(dot(d,dir),0.,1.);
 let fade=smoothstep(.015,.16,h);
 var col=sky(d);
 let st=hash(floor((d.xy+d.z*vec2f(.35,.78))*1340.));
 col+=smoothstep(.99952,1.,st)*night()*.57*fade;
 let rim=pow(sa,620.);
 col+=mix(vec3f(1.,.72,.31),vec3f(.66,.86,1.),night())*(smoothstep(.99979,.99985,sa)*(2.7-1.55*night())+rim*(.42-.29*night()));
 if (d.y<.014){return col;}
 // Float above the river on a layer 400 metres deep. Take sun samples
 // displaced along the key light, so the cloud edges catch the sun first.
 let view=vec3f(d.x,h,d.z)/h;
 let origin=vec3f(a.eye.x*.00027+a.t*.00195,0.,a.eye.z*.00027+.373);
 let start=origin+view*(.264-a.eye.y*.00014);
 let scale=vec3f(.129,.232,.129);
 var opacity=0.;var lit=0.;
 let steps=select(17,10,a.flip<0.);
 let jitter=hash(floor(frag));
 for(var i=0;i<steps;i++){
  let y=(f32(i)+jitter)/f32(steps);
  let q=start+view*y*scale;
  let w=body(q,y);
  if(w>.001){
    let scatter=body(q+dir*.046,y+dir.y*.20);
    let energy=clamp(.6+(w-scatter)*.71+.65*(y-.54)-.36*w,.04,1.);
    let a0=(1.-opacity)*(1.-exp(-w*3.2/(h+.22)/f32(steps)));
    lit+=energy*a0;opacity+=a0;
    if(opacity>.986){break;}
  }
 }
 let shadowC=tod(vec3f(.51,.603,.724),vec3f(.265,.258,.422),vec3f(.05,.086,.174));
 let warmC=tod(vec3f(1.19,1.18,1.16),vec3f(1.21,.646,.354),vec3f(.171,.217,.347));
 var clouds=opacity*shadowC+lit*(warmC-shadowC);
 clouds+=opacity*(1.-opacity)*pow(sa,7.)*tod(vec3f(.55),vec3f(1.48,.67,.24),vec3f(.067,.128,.222));
 clouds=mix(clouds,.61*clouds+shadowC*.23*opacity,a.wet);
 return col*(1.-opacity*fade)+clouds*fade;
}
@fragment fn fsSky(@builtin(position) uv:vec4f)->@location(0) vec4f{
 let pt=uv.xy/a.size*select(2.,4.,a.flip<0.)-1.;
 let d=normalize(a.f+a.r*pt.x*a.aspect*a.lens-a.u*pt.y*a.lens);
 return vec4f(litSky(d,uv.xy),5500.);
}
fn fog(p:vec3f,c:vec3f)->vec3f{
 let k=length(p-a.eye)*(.00072-.00014*night()+.00103*a.wet);
 let glow=pow(max(0.,dot(celestial(),normalize(p-a.eye))),8.);
 let mist=horizon()*.797+vec3f(.29,.143,.068)*glow*dusk()*(1.-a.wet);
 let horizonBlend=smoothstep(820.,1490.,length(p-a.eye));
 return mix(mix(c,mist,1.-exp(-k*k-.275*k)),sky(normalize(p-a.eye)),horizonBlend);
}
@fragment fn fs(v:V)->@location(0) vec4f{
 let m=M[v.id];let kind=m.info.x;let worldPoint=v.p;
 let dEye=worldPoint.xz+vec2f(1682.,2404.);
 let localEye=vec2f(dot(dEye,vec2f(.8,-.6)),dot(dEye,vec2f(.6,.8)));
 let atEye=localEye.y<451.;
 let p=select(worldPoint,vec3f(localEye.x,worldPoint.y,localEye.y),atEye);
 let n=normalize(v.n);let L=sun();
 if(a.flip<0. && p.y<select(0.,2.17,a.flip< -1.)){discard;}
 let d=normalize(worldPoint-a.eye);let R=reflect(d,n);let fres=pow(1.-clamp(abs(dot(n,d)),0.,1.),3.);
 var col=m.al.rgb*mix(vec3f(1.),v.tint,m.info.w);
 var e=m.emit.rgb*m.emit.w*select(1.,.02+.61*dusk()+night(),m.info.z>0.);
 var metal=m.info.y;var gloss=select(0.,.43,kind==2.);
 let q=select(p.xz,vec2f(select(p.x,p.z,abs(n.x)>.7),p.y),abs(n.y)<.64);
 let grain=(hash(floor(q*168.))-.5)*(.3+.7*(1.-smoothstep(6.,35.,length(a.eye-p))));
 let sh=visible(worldPoint,n);
 var ao=1.;
 // Soft amber pools at the two signalised crossings, with a cooler bus shelter.
 if(!atEye && worldPoint.y<8.2 && worldPoint.z< -430.){
   let d0=worldPoint.xz-vec2f(-1037.,-1241.8);
   let d1=worldPoint.xz-vec2f(-975.44,-672.38);
   let d2=worldPoint.xz-vec2f(-1049.,-1265.);
   let signal=max(0.,1.-min(dot(d0,d0),dot(d1,d1))*.0038);
   let station=max(0.,1.-dot(d2,d2)*.0062);
   e+=(.27+col)*(.3*dusk()+night())*(.22+.64*max(0.,n.y))*(signal*vec3f(.47,.316,.154)+station*vec3f(.295,.36,.46));
 }

 if(kind==1.){
  let tex=textureSampleLevel(leaf,samp,v.uv,0.);
  if(tex.a<.46){discard;}col*=mix(tex.rgb,vec3f(dot(tex.rgb,vec3f(.26,.56,.18))),.23);
  ao=clamp((p.y-2.)*.088+.54,.6,1.);
 }
 if(kind==3.||kind==8.){
 let unit=select(vec2f(.86,.48),vec2f(1.34,.54),kind==8.);
 var st=q/unit;st.x+=.5*floor(st.y);
 let edge=abs(fract(st)-.5);let width=max(edge.x,edge.y);
 col*=.91+hash(floor(st))*.135+grain*.165+noise(q*6.)*.058-.31*smoothstep(.48,.5,width);
 if(kind==3.&&atEye){
 let x=abs(p.x);ao*=.71+.29*smoothstep(0.,.6,abs(x-38.3));
 let dist=abs(fract((p.z-3.)/18.)-.5)*18.;
 e+=vec3f(.42,.237,.092)*max(0.,1.-dist*.13)*(.22*dusk()+night())*smoothstep(37.,44.,x);
 }
 }
 if(kind==8. && p.y>1.95 && p.y<2.17){
 col*=.95+.06*noise(p.xz);
}
if(kind==4.){col*=.87+grain*.36+noise(q*.31)*.23;}
 if(kind==7.){col*=.76+.34*noise(q*vec2f(17.,2.));}
 if(kind==5.||kind==6.||kind==9.){
 ao*=.65+.35*smoothstep(2.,9.5,p.y);
 if(abs(n.y)<.3){
 let h=kind==6.;let st=q/vec2f(select(2.02,1.58,h),select(3.12,3.63,h));
 let uv=fract(st);let tile=hash(floor(st)+v.tint.xy*100.);
 let frame=abs(uv-.5);let mixin=select(.4,.485,h);
 if(frame.x<mixin&&frame.y<select(.32,.438,h)){
 col=mix(vec3f(.105,.156,.21),vec3f(.34,.455,.56),tile*.74);
 gloss=.26+.2*tile;metal=.17;
 if(tile>.826 || (kind==9.&&tile>.25)){
  e=vec3f(1.,.705+.21*hash(floor(st)*.7),.44+tile*.26)*(.27+.46*hash(floor(st*1.1)))*(.6*dusk()+night());
  if(uv.x<.29&&tile>.78){e*=.53;}
 }
 if(uv.x<.075||abs(uv.x-.5)<.018||frame.y>.414){col*=.47;gloss=.05;e*=.07;}
 }else{col*=.98-.27*smoothstep(.39,.49,frame.y)+grain*.06;}
 if(kind==5.&&abs(fract(q.y/12.48)-.5)>.467){col*=.68;}
 }
 }
 if(kind==10.){
 e=vec3f(1.88,.208,.088)*(1.4*dusk()+2.32*night());
 }
 if(kind==11.){
 let k=smoothstep(10.,40.,p.y);
 let fill=mix(vec3f(1.,.52,.079),vec3f(.87,.25,.57),k);
 let light=mix(fill,vec3f(1.2,.71,.136),smoothstep(49.,69.,p.y));
 let weight=.15+.82*max(max(smoothstep(24.,51.,abs(p.x)),smoothstep(50.,69.,p.y)),smoothstep(.1,.6,-n.y));
 e=light*(.16*dusk()+night())*weight;
 }
if(kind==12.){
 let st=vec2f(dot(p.xz,vec2f(n.z,-n.x))/1.44,p.y/3.55);
 let f=fract(st);
 let room=hash(floor(st));
 col=vec3f(.056,.128,.18)*(.86+room*.31);
 metal=.29;gloss=.26+.14*room;
 if(room>.885 && f.y>.16 && f.x>.14){e=vec3f(1.,.7,.36)*(.75*night()+.53*dusk());}
 if(f.x<.054||f.y<.081){col*=.36;gloss=.09;}
 }
// Glazed tower ribbons. A low-contrast moving tide of light beyond Jinwan.
if(!atEye && (kind==6.||kind==12.) && p.y>14. && p.x>200. && p.x<420. && p.z>120. && p.z<304. && abs(n.y)<.2){
 let flow=p.y*.063+a.t*.384+sin((p.x+p.z)*.036-a.t*.196)*1.745;
 let lights=abs(fract(dot(p.xz,vec2f(n.z,-n.x))*.81)-.5);
 let line=1.-smoothstep(.048,.18+min(.2,length(p-a.eye)*.00025),lights);
 let ribbon=pow(.5+.5*cos(flow),3.);
 let fill=mix(vec3f(.19,.455,1.),vec3f(1.,.37,.102),.5+.5*sin(flow*.565+p.x*.014));
 e+=fill*line*(.23+ribbon*.86)*night();
}
if(kind==13.){
 let radial=1.-.72*n.y*n.y;
 e=vec3f(1.32,.238,.044)*radial*(.12+dusk()*.89+night()*1.35);
}
if(kind>=20.){
 let id=kind-20.;let b=textureSampleLevel(signs,samp,(vec2f(id%4.,floor(id/4.))+clamp(v.uv,vec2f(.003),vec2f(.997)))/vec2f(4.,32.*f32(textureDimensions(signs).y)/f32(textureDimensions(signs).x)),0.);
 col=b.rgb;e=col*(.18+dusk()*.52+night()*.79);if(p.x>264. && p.z<140.){e*=.26;}
 }
 if((kind==8. || kind==4.) && n.y>.9 && p.y<2.25){
   let seams=abs(fract(q/vec2f(9.,13.))-.5);
   col*=.82+.21*noise(q*.31)+.14*noise(q*.041)-.13*smoothstep(.492,.5,max(seams.x,seams.y));
 }
 let ndl=select(max(0.,dot(n,L)),.36+.64*abs(dot(n,L)),kind==1.);
 let amb=tod(vec3f(.55,.623,.712),vec3f(.526,.47,.575),vec3f(.18,.237,.39))*(.78+.24*n.y);
 let direct=tod(vec3f(.711,.654,.552),vec3f(.93,.509,.245),vec3f(.193,.204,.31))*sh;
 var env=sky(R)*(.59+.41*smoothstep(-.1,.14,R.y));
 if(gloss>.1){
   let pane=floor(q/vec2f(1.55,3.45));
   let turn=atan2(R.x,R.z)+.008*(hash(pane)-.5);
   let levels=floor(turn*22.);
   let other=hash(vec2f(levels,4.3));
   let h=R.y+.00154*p.y+hash(pane)*.023;
   let top=.009+other*.262;
   let sideWall=fract(turn*22.);
   let shine=step(.69,sideWall);
   let facade=tod(vec3f(.154,.212,.274),vec3f(.16,.128,.189),vec3f(.025,.053,.107))*(1.+.44*shine);
   let lit=step(.823,hash(vec2f(floor(turn*167.),floor(h*104.))))*step(.3,fract(h*104.));
   env=mix(facade+vec3f(.85,.52,.19)*lit*(night()+.48*dusk()),env,smoothstep(top-.007,top+.003,h));
   env+=.23*(1.-a.wet)*dusk()*pow(max(0.,dot(R,celestial())),6.)*vec3f(1.,.52,.14);
 }

 let spec=pow(max(dot(L,R),0.),mix(104.,8.,m.al.a))*metal;
 let shaded=col*(amb*ao*(1.-.12*a.wet)+direct*ndl*(1.-.72*a.wet));
 var value=mix(shaded,env,clamp(gloss+metal*.11+fres*(metal*.32+gloss),0.,.88))+spec*direct+e;
 if(atEye){
 if(p.y<5.5 && p.y>1.6){
 let D=length(vec2f(p.x+54.,p.z-165.)/vec2f(8.,28.));
 value+=vec3f(.86,.38,.091)*exp(-D*D)*(.38*dusk()+night())*(.4+.45*abs(n.y));
}
if(p.x< -58. && p.x> -62.4 && p.y<5.28 && p.z>139. && p.z<191.){
 let facade=length(vec2f(p.x+60.5,(p.y-3.8)*1.18));
 let under=1.-smoothstep(.37,1.55,facade);
 value+=col*vec3f(1.4,.91,.412)*under*(.46+.39*dusk()+.62*night());
}
// Fixtures in the drop-off drive, and warm indirect bounce below the barrel vault.
if(p.y<10. && p.y>1.4 && p.z>222. && p.z<353. && p.x>75. && p.x<167.){
 let w=p.xz-vec2f(150.4,287.8);
 let local=vec2f(dot(w,vec2f(.541,.841)),dot(w,vec2f(-.841,.541)));
 let entrance=length((local-vec2f(0.,36.5))/vec2f(11.,7.));
 let ceiling=.76+.24*cos(local.x*1.47);
 let warm=exp(-entrance*entrance)*ceiling;
 value+=(col+.28)*vec3f(.86,.531,.231)*warm*(.57*dusk()+night());
}
if(p.x>30.&&p.x<47.&&p.z>244.&&p.z<282.&&p.y<5.2){
 let span=abs(p.x-38.);
 let streak=.5+.5*cos(p.z*1.571-1.57);
 value+=(col+.24)*vec3f(.55,.31,.11)*(.58+.42*streak)*(.53*dusk()+night())*(1.-smoothstep(3.4,6.2,span));
}
if(kind==5.||kind==6.||kind==9.){value*=.97-.105*(1.-smoothstep(2.,12.,p.y));}
let side=abs(p.x);
 if(p.y>1.9 && p.y<9.8 && side>56. && side<108.){
  let distance=length(vec2f((side-77.)*.7,abs(fract((p.z-15.)/24.)-.5)*24.));
  value+=vec3f(.65,.293,.067)*(.38*dusk()+night())*max(0.,1.-distance*.083)*max(0.,n.y);
 }
 if(p.x>238. && p.x<423. && p.z> -46. && p.z<150.){
  let local=p.xz-vec2f(318.,60.);
  let u=dot(local,vec2f(.8,.6));let z=dot(local,vec2f(-.6,.8));
  let amt=.66*exp(-.083*max(0.,z-2.))*(.52+.48*cos(u*1.04));
  value+=col*vec3f(1.85,1.18,.51)*(night()+dusk()*.22)*amt*smoothstep(-7.,-.4,z);
  let inward=(1.-smoothstep(-9.,-3.,z))*(1.-smoothstep(32.,42.,abs(u)));
  value+=col*vec3f(.86,.49,.24)*inward*(.36+.28*cos(u*1.62))*(night()+.37*dusk());
 }
}else{
  // Pools of oblique light on the lime render, stone bridge and ironwork.
  if(p.x< -420. && p.y<35.){
   let it=p.xz+vec2f(654.,192.);
   let r=length(it);
   let arc=atan2(it.x,it.y);
   let lit=(.26+.11*cos(arc*16.)+.054*cos(arc*8.))*exp(-abs(r-19.)*.134);
   let beacon=.47*exp(-r*.26)+.22*exp(-abs(r-7.)*.48);
   let strada=exp(-abs(dot(it,vec2f(-.29,.957)))*.1)*(1.-smoothstep(150.,231.,r))*(.125+.089*cos(it.x*.51));
   let db=p.xz+vec2f(982.,75.);
   let u=dot(db,vec2f(.859,-.512));let v=abs(dot(db,vec2f(.512,.859)));
   let sculpture=(.145+.091*cos(u*.28))*(1.-smoothstep(43.,60.,abs(u)))*exp(-abs(v-17.)*.26);
   let dj=p.xz+vec2f(1016.,895.);
   let girder=(1.-smoothstep(44.,57.,length(dj)))*exp(-abs(dj.y-.101*dj.x)*.174)*(.24+.09*cos(dj.x*.73));
   let pool=(lit+beacon+strada+sculpture+girder)*(1.-smoothstep(9.,30.,p.y))*(.42*dusk()+night());
   value+=vec3f(1.,.523,.195)*(col+.18)*pool;
  }
  let station=p.xz-vec2f(262.,-276.);
  let dial=length(p.xz-vec2f(-64.,-101.));
  let deck=abs(dot(p.xz,vec2f(.83646,-.54802)));
  let lamp=exp(-abs(deck-8.)*.58)*(1.-smoothstep(71.,101.,length(p.xz)));
  let port=(1.-smoothstep(7.,42.,abs(station.x)))*(1.-smoothstep(5.,20.,abs(station.y)));
  let promenade= (1.-smoothstep(35.,79.,abs(p.z-18.)))*smoothstep(57.,103.,p.x)*(1.-smoothstep(443.,505.,p.x));
  value+=(.28+col)*vec3f(.95,.57,.235)*(.34*dusk()+night())*(.57*exp(-dial*.062)+.47*lamp+.56*port+.37*promenade)*(1.-smoothstep(8.,42.,p.y));
 }
if(a.flip>0. && !(kind==4. && m.al.g>m.al.b+.08) && n.y>.86 && p.y>1.93 && p.y<2.18 && a.wet>.001){
 let base=vec2f(v.clip.xy)/a.size;
 let grainWet=noise(q*vec2f(2.,3.)+grain*.028);
 let pool=.17+.69*smoothstep(.44,.73,noise(q*.43)+grainWet*.109);
 let uv=base+vec2f(grain,(grainWet-.5)*2.+grain)*(.017-.014*pool);
 var reflectedRoad=textureSampleLevel(street,samp,uv,0.).rgb;
 for(var i=1;i<=3;i++){
   let delta=vec2f(.00038,.008)*f32(i)*(1.-pool);
   reflectedRoad+=textureSampleLevel(street,samp,uv+delta,0.).rgb+textureSampleLevel(street,samp,uv-delta,0.).rgb;
 }
 reflectedRoad/=7.;
 value=mix(value*.73,reflectedRoad,pool*(.31+.63*fres))*a.wet+value*(1.-a.wet);
}
return vec4f(fog(worldPoint,value),min(5400.,1./v.clip.w));
}
@vertex fn vsSea(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 let q=array<vec2f,6>(vec2f(-1,-1),vec2f(-1,1),vec2f(1,-1),vec2f(1,-1),vec2f(-1,1),vec2f(1,1));
 return project(vec3f(q[i].x*4920.,0.,q[i].y*4920.));}
@fragment fn fsSea(@builtin(position) v:vec4f)->@location(0) vec4f{
 let t=v.xy/a.size;let d=a.f+a.r*(2.*t.x-1.)*a.lens*a.aspect+a.u*(1.-2.*t.y)*a.lens;
 let p=a.eye-d*a.eye.y/d.y;let q=p.xz*vec2f(.86,2.86);let time=a.t;
 let view=normalize(d);let dist=length(p-a.eye);
 let w=noise(q+time*.54)-.5+(noise(q*2.8-time*1.41)-.5)*.46;
 let j=noise(q*.415+vec2f(time*.53,-time*.74))-.5;
 let grain=noise(p.xz*13.+time*2.8)-.5;
 var wake=0.;
 {
  for(var i=0;i<7;i++){
   let boat=a.boats[i];let offset=p.xz-boat.xy;
   let d=7.-dot(offset,boat.zw);
   let lateral=abs(dot(offset,vec2f(-boat.w,boat.z)));
   let stripe=abs(lateral-2.75-max(d,0.)*.146+.33*w);
   let foam=(1.-smoothstep(.22,1.31+d*.028,stripe))*.79;
   let centre=(1.-smoothstep(1.,2.7,lateral))*smoothstep(16.,22.,d)*.72;
   wake+=smoothstep(0.,5.,d)*(1.-smoothstep(14.,60.,d))*(centre+foam);
  }
 }
 let fine=grain*(wake*.43+.38*a.wet+.112);
 let displacement=vec2f(j*.013+w*.011+fine*.038,w*.071+j*.064+fine*.089)*clamp(118./(dist+29.),.33,1.);
 let uv=t+displacement;
 var reflectCol=textureSampleLevel(reflected,samp,uv,0.).rgb*3.;
 var glint=vec3f(0);
 for(var k=1;k<=4;k++){
  let o=vec2f(.00014,f32(k)*.0022);
  reflectCol+=textureSampleLevel(reflected,samp,uv+o,0.).rgb+textureSampleLevel(reflected,samp,uv-o,0.).rgb;
  let sampleCol=textureSampleLevel(reflected,samp,uv+vec2f(fine*.005,(f32(k)-2.5)*.038),0.).rgb;
  glint+=max(vec3f(0.),sampleCol-.65);
 }
 reflectCol=reflectCol/11.;
 let sh=visible(p,vec3f(0,1,0));
 let water=tod(vec3f(.065,.263,.314),vec3f(.096,.166,.24),vec3f(.012,.041,.091));
 let k=pow(1.-min(1.,abs(view.y)),4.);
 let norm=normalize(vec3f(.082*j+.058*fine,1.,.136*(w+fine)));
 let glare=pow(max(0.,dot(reflect(view,norm),celestial())),370.);
 var value=mix(water*(.65+.33*sh+w*.29),reflectCol,.39+.46*k);
 value+=((.3+2.47*dusk()+.42*night())*glare*sh*(1.-a.wet))*vec3f(1.,.723,.395)+glint*(.16+.38*night())*(.86+grain);
 value=mix(value,vec3f(.77,.868,.92),wake*(.26+grain*.43));
 return vec4f(fog(p,value),min(5400.,1./v.w));
}
