// Periodic density volume. One texture look-up contains five layers of turbulence.
export function cloudVolume(device) {
 const S=128, field=new Float32Array(S*S*S)
 let seed=457
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let n=4,weight=1; n<=64; n*=2,weight*=.55){
  const grid=Float32Array.from({length:n*n*n},rand)
  const f=Array.from({length:S},(_,i)=>{let x=i*n/S,v=Math.floor(x),t=x-v;return [v,(v+1)%n,t*t*(3-2*t)]})
  let i=0
  for(let [z,Z,c] of f)for(let [y,Y,b] of f){
   let j=n*(n*z+y),k=n*(n*z+Y),l=n*(n*Z+y),m=n*(n*Z+Y)
   let edge=Float32Array.from({length:n},(_,x)=>(1-c)*((1-b)*grid[j+x]+b*grid[k+x])+c*((1-b)*grid[l+x]+b*grid[m+x]))
   for(let x=0;x<S;x++,i++){
    let [a,d,w]=f[x]
    field[i]+=((1-w)*edge[a]+w*edge[d]-.5)*weight
   }
  }
 }
 const data=Uint8Array.from(field,x=>Math.max(0,Math.min(255,128+x*215)))
 const tex=device.createTexture({size:[S,S,S],dimension:'3d',format:'r8unorm',usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST})
 device.queue.writeTexture({texture:tex},data,{bytesPerRow:S,rowsPerImage:S},[S,S,S])
 return tex
}
