struct Frame {eye:vec3f,t:f32,f:vec3f,lens:f32,u:vec3f,aspect:f32,r:vec3f,flip:f32,size:vec2f,light:f32,wet:f32,bend:f32,boats:array<vec4f,7>}
@group(0) @binding(0) var<uniform> a:Frame;
@vertex fn vsFull(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(f32((i<<1u)&2u)*2.-1.,f32(i&2u)*2.-1.,1.,1.);
}
fn hash(p:vec2f)->f32{
 var p3=fract(vec3f(p.xyx)*vec3f(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
}
fn noise(p:vec2f)->f32{
 let i=floor(p);let f=fract(p);let u=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2f(1,0)),u.x),mix(hash(i+vec2f(0,1)),hash(i+1.),u.x),u.y);
}
fn night()->f32{return max(0.,a.light-1.);}
fn dusk()->f32{return 1.-abs(a.light-1.);}
fn tod(day:vec3f,gold:vec3f,blue:vec3f)->vec3f{return day*(1.-min(1.,a.light))+gold*dusk()+blue*night();}
