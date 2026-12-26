const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
let p=await b.newPage({offline:true,viewport:{width:960,height:1200}});await p.goto(pathToFileURL(path.resolve('media/haihe.mp4')).href)
let r=await p.evaluate(async()=>{
let v=document.querySelector('video');v.pause();let c=document.createElement('canvas');c.width=960;c.height=1200
let ctx=c.getContext('2d')
for(let [i,t] of Array.from({length:18},(_,i)=>v.duration*(i+.47)/18).entries()){
 await new Promise((res,rej)=>{v.onseeked=res;v.currentTime=t;setTimeout(()=>rej(Error(t)),4000)})
 ctx.drawImage(v,320*(i%3),200*Math.floor(i/3),320,200)
}
document.body.replaceChildren(c);c.style='position:fixed;top:0;left:0;z-index:5000';return [v.duration,v.videoWidth,v.videoHeight,v.webkitAudioDecodedByteCount]})
console.log('video seconds',r);await p.screenshot({path:'checks/film.jpg',clip:{x:0,y:0,width:960,height:1200}})
}finally{await b.close()}
})()
