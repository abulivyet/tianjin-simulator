import river from './audio/waves.ogg'
import park from './audio/leaves.ogg'
import people from './audio/babble.ogg'
import rain from './audio/rainLight.ogg'
import city from './audio/cityDay.ogg'

// Fetch clips on the first tap. The mixer is created only after a user gesture.
export function landscape(){
 let ctx,master,starting,enabled=false
 const volume=[]
 async function init(){
  ctx=new AudioContext()
  master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
  if(location.protocol==='file:'&&!river.startsWith('data:')){
    await new Promise((resolve,reject)=>{
      const s=document.createElement('script')
      s.onload=resolve;s.onerror=reject;s.src='local-audio.js'
      document.head.append(s)
    })
  }
  await Promise.all([river,park,people,rain,city].map(async(data,i)=>{
   if(window.offlineAudio)data='data:audio/ogg;base64,'+window.offlineAudio[data.split('/').pop()]
   const bytes=data.startsWith('data:')?Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0)).buffer:await (await fetch(data)).arrayBuffer()
   let buffer=await ctx.decodeAudioData(bytes)
   let source=ctx.createBufferSource(),gain=ctx.createGain()
   source.buffer=buffer;source.loop=true;source.connect(gain).connect(master)
   gain.gain.value=0;volume[i]=gain;source.start(0,i*.4%buffer.duration)
  }))
 }
 function fade(value){master.gain.setTargetAtTime(value,ctx.currentTime,.12)}
 document.addEventListener('visibilitychange',()=>{if(master)fade(document.hidden||!enabled?0:.55)})
 return {
  async toggle(){
   starting??=init()
   await ctx.resume();await starting;enabled=!enabled
   fade(enabled?.55:0)
   return enabled
  },
  mix(x,y,z,d,wet,time){
   if(!enabled||volume.length!==5)return
   const fall=(v,w)=>1/(1+v*v/(w*w)),level=fall(y-3,66),near=Math.max(fall(Math.hypot(x+1626,z+2240),24),fall(Math.hypot(x+654,z+192),55),fall(Math.hypot(x+64,z+101),25),fall(Math.hypot(x-252,z+255),53),.68*fall(d-9,11))
   const targets=[.56*fall(Math.max(0,d),15)*level,.19*level*fall(d-10,14),.59*near*level,wet*.84,.13+.25*level*fall(d-39,13)*(1-.28*time)]
   targets.forEach((value,i)=>volume[i].gain.setTargetAtTime(value,ctx.currentTime,.34))
  }
 }
}
