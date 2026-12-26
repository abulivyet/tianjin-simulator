import {createEngine} from 'toronto/app/engine.ts'
import {assemble,registerChunk} from 'toronto/render/gpu.ts'
import {materialTable} from 'toronto/core/materials.ts'
import shared from './shared.wgsl'
import shade from './light.wgsl'
import post from './post.wgsl'
import {CELLS} from 'toronto/models/trees/atlas.ts'
import {signs,ride} from './scene.mjs'

import {fleetAt} from './route.mjs'
import {cloudVolume} from './clouds.mjs'
const lightMode=()=>matchMedia('(pointer: coarse)').matches||innerWidth<800
function atlas(scale){
 const a=document.createElement('canvas');a.width=a.height=2048*scale
 const c=a.getContext('2d');c.scale(scale,scale)
 let n=117,r=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 for(let [id,{x,y,w,h}] of Object.entries(CELLS)){
  c.save();c.translate(x,y);c.beginPath();c.rect(4,4,w-8,h-8);c.clip()
  let skinny=id.endsWith('_b'), autumn=id.includes('maple')||id.includes('accent')
  for(let i=0;i<(skinny?86:275);i++){
   let angle=r()*6.28,d=Math.sqrt(r()),u=w*(.51+.44*d*Math.cos(angle)),v=h*(.5+.43*d*Math.sin(angle)),l=17+r()*28
   c.fillStyle='hsl('+((autumn?38:87)+r()*22)+' '+(33+r()*35)+'% '+(20+32*r()+i*.017)+'%)'
   c.beginPath();c.ellipse(u,v,l,l*(.25+r()*.45),angle+r(),0,6.29);c.fill()
  }
  c.restore()
 }
 const b=document.createElement('canvas');b.width=4096*scale;b.height=128*scale*Math.ceil(signs.length/4);console.log('signs',signs.length);if(b.height>8192)throw Error('Sign atlas full')
 const t=b.getContext('2d');t.scale(scale,scale)
 for(let [i,[name,bg,fg]] of signs.entries()){
  let x=i%4*1024,y=Math.floor(i/4)*128
  t.fillStyle=bg;t.fillRect(x,y,1024,128);t.fillStyle=fg;t.font=name==='Holiday Inn'?'italic bold 105px Georgia':'bold 86px "PingFang SC",sans-serif';t.textAlign='center';t.textBaseline='middle';if(name.endsWith('大')||name.endsWith('真')||name.endsWith('草'))t.font='bold 99px STKaiti,KaiTi,serif';if(name.length===1){t.scale(8,1);t.font='bold 95px Georgia, serif';t.fillText(name+'\ufe0e',(x+512)/8,y+68,118);t.setTransform(scale,0,0,scale,0,0)}else t.fillText(name,x+512,y+68,963)
 }
 return [a,b]
}
export async function start(view){
 const compact=lightMode()
 let E=await createEngine(view,compact?800000:2073600)
 const bend=true
 const d=E.device.wgpu,ctx=E.device.gpuContext,format=E.device.canvasConfig.format
 console.log('Toronto engine',E.chip.kind,format)
 d.addEventListener('uncapturederror',e=>console.error(e.error.message))
 const buffer=(a,usage)=>{const b=d.createBuffer({size:a.byteLength,usage:usage|GPUBufferUsage.COPY_DST});d.queue.writeBuffer(b,0,a);return b}
 const tex=(width,height,format='rgba8unorm',sampleCount=1)=>d.createTexture({size:[width,height],format,sampleCount,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING|(sampleCount===1?GPUTextureUsage.COPY_DST:0)})
 const lib=async src=>{let m=d.createShaderModule({code:assemble(src)});for(let e of (await m.getCompilationInfo()).messages)if(e.type==='error')throw Error(e.lineNum+' '+e.message);return m}
 registerChunk('haihe',shared)
 const [mod,fx]=await Promise.all([lib(shade),lib(post)])
 const attrs=(i,n)=>({shaderLocation:i,offset:n,format:'float32x4'})
 const vertex=[{arrayStride:36,attributes:[{shaderLocation:0,offset:0,format:'float32x3'},{shaderLocation:1,offset:12,format:'float32x3'},{shaderLocation:2,offset:24,format:'float32x3'}]},{arrayStride:64,stepMode:'instance',attributes:[attrs(3,0),attrs(4,16),attrs(5,32),attrs(6,48)]}]
 const sampler=d.createSampler({magFilter:'linear',minFilter:'linear',addressModeU:'clamp-to-edge',addressModeV:'clamp-to-edge'})
 const compare=d.createSampler({compare:'less-equal',magFilter:'linear',minFilter:'linear'})
 const side=compact?1536:3072, shadow=tex(side,side,'depth32float')
 const n=compact?1:4
 function pipeline(module,v,f,buffers=[],depth=false,samples=1,out='rgba16float'){
  return d.createRenderPipelineAsync({layout:'auto',vertex:{module,entryPoint:v,buffers},fragment:{module,entryPoint:f,targets:out?[{format:out}]:[]},primitive:{topology:'triangle-list'},multisample:{count:samples},...(depth?{depthStencil:{format:'depth32float',depthWriteEnabled:true,depthCompare:'less-equal'}}:{})})
 }
 const [sun,flat,solid,sky,sky2,sea,bright,spread,finish]=await Promise.all([
 pipeline(mod,'vsSun','fsSun',vertex,true,1,null),pipeline(mod,'vs','fs',vertex,true),pipeline(mod,'vs','fs',vertex,true,n),
 pipeline(mod,'vsFull','fsSky',[],true),pipeline(mod,'vsFull','fsSky',[],true,n),pipeline(mod,'vsSea','fsSea',[],true,n),pipeline(fx,'vsFull','bright'),pipeline(fx,'vsFull','spread'),pipeline(fx,'vsFull','compose',[],false,1,format)])
 const group=(pipe,list)=>d.createBindGroup({layout:pipe.getBindGroupLayout(0),entries:list.map(([binding,resource])=>({binding,resource:resource instanceof GPUBuffer?{buffer:resource}:resource instanceof GPUTexture?resource.createView():resource}))})
 const uni=()=>buffer(new Float32Array(56),GPUBufferUsage.UNIFORM),cam=uni(),mirror=uni(),road=uni()
 const clouds=cloudVolume(d),repeat=d.createSampler({magFilter:'linear',minFilter:'linear',addressModeU:'repeat',addressModeV:'repeat',addressModeW:'repeat'})
 const atmosphere=(pipe,frame)=>group(pipe,[[0,frame],[9,clouds],[10,repeat]])
 function upload(world){
  const [leaves,letters]=atlas(compact?.5:1).map(c=>{let t=tex(c.width,c.height);d.queue.copyExternalImageToTexture({source:c},{texture:t},[c.width,c.height]);c.width=c.height=1;return t})
  const materials=materialTable()
  const mats=buffer(new Float32Array(materials.flatMap(m=>[...m.color,m.rough,...(m.emissive||m.color),m.emit||0,m.kind??(m.atlas==='leaves'?1:m.glass?2:m.tex==='bark'?7:0),m.metal||0,m.channel||0,+!!m.tint])),GPUBufferUsage.STORAGE)
  const batches=[];let total=0,instances=0
  for(let [g,poses] of world){
   let a=new Float32Array(g.vertexCount*9),P=g.pos,N=g.nrm,U=g.uv,M=g.mat
   for(let i=0,j=0;i<g.vertexCount;i++){
    a[j++]=P[3*i];a[j++]=P[3*i+1];a[j++]=P[3*i+2];a[j++]=N[i*3];a[j++]=N[i*3+1];a[j++]=N[i*3+2];a[j++]=U[i*2];a[j++]=U[i*2+1];a[j++]=M[i]
   }
   let radius=0,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
   for(let i=0;i<P.length;i+=3)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],P[i+k]);hi[k]=Math.max(hi[k],P[i+k])}
   const center=lo.map((v,i)=>(v+hi[i])/2)
   for(let i=0;i<P.length;i+=3)radius=Math.max(radius,(P[i]-center[0])**2+(P[i+1]-center[1])**2+(P[i+2]-center[2])**2)
   radius=Math.sqrt(radius)+.24
   // Cache transformed sphere centres for stationary items. Moving people, vehicles,
   // vessels and the wheel still evaluate their transforms at render time.
   const bounds=new Float32Array(4*poses.length)
   for(let j=0;j<poses.length;j++){
    const m=poses[j];if(typeof m==='function')continue
    for(let k=0;k<3;k++)bounds[j*4+k]=m[12+k]+center[0]*m[k]+center[1]*m[k+4]+center[2]*m[k+8]
    bounds[j*4+3]=radius*Math.hypot(m[0],m[1],m[2])
   }
   let idx=g.idx
   batches.push({v:buffer(a,GPUBufferUsage.VERTEX),i:buffer(idx,GPUBufferUsage.INDEX),len:idx.length,poses,radius,center,bounds,base:instances})
   total+=g.triangleCount*poses.length;instances+=poses.length
  }
  world.clear()
  const data=new Float32Array(48*instances),pos=buffer(data,GPUBufferUsage.VERTEX)
  console.log('Geo meshes / instances / triangles',batches.length,instances,total)
  const blank=tex(1,1);const bind=(pipe,u,pool=blank)=>group(pipe,[[0,u],[1,mats],[2,leaves],[3,sampler],[4,shadow],[5,compare],[6,letters],[8,pool]])
  let sgroup=group(sun,[[0,cam],[1,mats],[2,leaves],[3,sampler]]),scene,ref=bind(flat,mirror),roadScene=bind(flat,road),atmos=atmosphere(sky2,cam),atmR=atmosphere(sky,mirror),atmWet=atmosphere(sky,road)
  let W,H,refl,pool,rd,color,ms,depth,seaData,postData,glowA,glowB,pick,blur
  function render(t,light,ratio,zoom=1,wet=0){
   const w=Math.max(8,Math.floor(innerWidth*ratio)),h=Math.max(8,Math.floor(innerHeight*ratio))
   // The upstream app may also run a resize callback after the renderer.
   // Keep the swapchain extent in sync with the offscreen texture across rotations.
   if(view.width!==w)view.width=w
   if(view.height!==h)view.height=h
   if(W!==w||H!==h){
    for(let q of [refl,pool,rd,color,ms,depth,glowA,glowB])q?.destroy()
    W=w;H=h
    refl=tex(w>>1,h>>1,'rgba16float');rd=tex(w>>1,h>>1,'depth32float')
    pool=tex(w>>1,h>>1,'rgba16float');scene=bind(solid,cam,pool)
    color=tex(w,h,'rgba16float');ms=n===1?null:tex(w,h,'rgba16float',n);depth=tex(w,h,'depth32float',n)
    seaData=group(sea,[[0,cam],[3,sampler],[4,shadow],[5,compare],[7,refl]])
    glowA=tex(w>>2,h>>2,'rgba16float');glowB=tex(w>>2,h>>2,'rgba16float')
    pick=group(bright,[[0,cam],[1,color],[2,sampler]])
    blur=group(spread,[[2,sampler],[3,glowA]])
    postData=group(finish,[[0,cam],[1,color],[2,sampler],[3,glowB]])
   }
   const camera=E.camera,arr=v=>[v.x,v.y,v.z],p=arr(camera.getPosition()),f=arr(camera.forward),u=arr(camera.up),r=arr(camera.right)
   let lens=Math.tan((W/H<.86?69:53)*Math.PI/360)*zoom
   const boats=bend?[0,1,2,3,4,5,6].flatMap(i=>{
    let [x,z,yaw]=fleetAt(i,t,ride)
    return [x,z,-Math.sin(yaw),-Math.cos(yaw)]
   }):[]
   for(let flip of wet>.001?[1,-1,-2]:[1,-1]){
    let vec=v=>[v[0],v[1]*Math.sign(flip),v[2]]
    let eye=vec(p);if(flip===-2)eye[1]+=4.2
    d.queue.writeBuffer(flip===1?cam:flip===-1?mirror:road,0,new Float32Array([...eye,t,...vec(f),lens,...vec(u),W/H,...vec(r),flip,W,H,light,wet,+bend,0,0,0,...boats]))
   }
   // Keep shadow casters separate. Reflecting across water or paving may
   // bring objects into view that are invisible to the eye itself.
   const hx=lens*W/H,hy=lens,xPad=Math.hypot(1,hx),yPad=Math.hypot(1,hy)
   const inView=(x,y,z,radius)=>{
    const depth=x*f[0]+y*f[1]+z*f[2]
    return depth>=-radius && Math.abs(x*r[0]+y*r[1]+z*r[2])<=depth*hx+radius*xPad &&
       Math.abs(x*u[0]+y*u[1]+z*u[2])<=depth*hy+radius*yPad
   }
   for(let b of batches){
    b.shadows=0;b.direct=0;b.mirrored=0
    for(let i=0;i<b.poses.length;i++){
     const o=b.poses[i],index=4*i,box=b.bounds
     let x,y,z,m,radius=box[index+3]
     if(radius){
      m=o;x=box[index]-p[0];y=box[index+1]-p[1];z=box[index+2]-p[2]
     }else{
     m=typeof o==='function'?o(t):o
     const [u0,v0,w0]=b.center
     x=m[12]+u0*m[0]+v0*m[4]+w0*m[8]-p[0],y=m[13]+u0*m[1]+v0*m[5]+w0*m[9]-p[1],z=m[14]+u0*m[2]+v0*m[6]+w0*m[10]-p[2]
     radius=b.radius*Math.sqrt(m[0]*m[0]+m[1]*m[1]+m[2]*m[2])
     }
     const ds=x*x+z*z
     if(ds>(radius+(radius<4?376:radius<15?690:1450))**2)continue
     if(ds<(radius+(compact?300:506))**2)data.set(m,(b.base+b.shadows++)*16)
     if(inView(x,y,z,radius))data.set(m,(instances+b.base+b.direct++)*16)
     if((!compact||ds<(radius+690)**2)&&inView(x,-y-2*p[1],z,radius+(wet>.001?4.2:0)))data.set(m,(2*instances+b.base+b.mirrored++)*16)
    }
   }
   d.queue.writeBuffer(pos,0,data)
   let enc=d.createCommandEncoder()
   const pass=(dst,z,res)=>enc.beginRenderPass({colorAttachments:dst?[{view:dst.createView(),resolveTarget:res?.createView(),loadOp:'clear',storeOp:'store',clearValue:[0,0,0,1]}]:[],...(z?{depthStencilAttachment:{view:z.createView(),depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'store'}}:{})})
   const models=(a,pipe,bg)=>{a.setPipeline(pipe);a.setBindGroup(0,bg);a.setVertexBuffer(1,pos)
    const offset=pipe===sun?0:pipe===flat?2*instances:instances
    for(let b of batches){
     const count=pipe===sun?b.shadows:pipe===flat?b.mirrored:b.direct
     if(!count)continue
     a.setVertexBuffer(0,b.v);a.setIndexBuffer(b.i,'uint32');a.drawIndexed(b.len,count,0,0,b.base+offset)
    }}
   const layer=(a,pipe,bg,count=3)=>{a.setPipeline(pipe);a.setBindGroup(0,bg);a.draw(count)}
   let a=pass(null,shadow);models(a,sun,sgroup);a.end()
   a=pass(refl,rd);models(a,flat,ref);layer(a,sky,atmR);a.end()
   if(wet>.001){a=pass(pool,rd);models(a,flat,roadScene);layer(a,sky,atmWet);a.end()}
   a=pass(ms||color,depth,ms?color:null);models(a,solid,scene);layer(a,sea,seaData,6);layer(a,sky2,atmos);a.end()
   a=pass(glowA);layer(a,bright,pick);a.end()
   a=pass(glowB);layer(a,spread,blur);a.end()
   a=pass(ctx.getCurrentTexture());layer(a,finish,postData);a.end()
   d.queue.submit([enc.finish()])
  }
  return render
 }
 return {E,upload}
}
