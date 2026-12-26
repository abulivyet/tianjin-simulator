const {chromium}=require('playwright'),fs=require('fs'),{pathToFileURL}=require('url'),path=require('path')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{const p=await b.newPage({viewport:{width:1280,height:800},offline:true})
// Record only the application's stereo mix, never the microphone or desktop.
await p.addInitScript(()=>{
 const connect=AudioNode.prototype.connect
 AudioNode.prototype.connect=function(dest,...other){
  if(dest===this.context.destination){
    const recorderBus=this.context.createMediaStreamDestination()
    window.riverTrack=recorderBus.stream.getAudioTracks()[0]
    connect.call(this,recorderBus)
  }
  return connect.call(this,dest,...other)
 }
})
await p.goto(pathToFileURL(path.resolve('dist/play.html')).href)
await p.waitForSelector('[data-ready=yes]',{state:'attached'})
await p.locator('#sound').click()
await p.waitForSelector('#sound[aria-pressed=true]')
await p.waitForTimeout(620)
let result=await p.evaluate(async()=>{
 const cv=document.getElementById('view')
 const chunks=[], mimeType=['video/mp4;codecs=avc1.42001f,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus'].find(x=>MediaRecorder.isTypeSupported(x))
 const stream=cv.captureStream(30)
 stream.addTrack(window.riverTrack)
 let recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:9200000})
 let complete=new Promise((r,j)=>{recorder.ondataavailable=e=>chunks.push(e.data);recorder.onstop=()=>r(new Blob(chunks,{type:mimeType}));recorder.onerror=e=>j(e.error)})
 const wait=n=>new Promise(r=>setTimeout(r,n)),click=(id,n)=>document.getElementById(id).children[n].click(),key=(down,code)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
 const press=(code,key)=>window.dispatchEvent(new KeyboardEvent('keydown',{code,key}))
 const visit=id=>{
  document.getElementById('finder').click()
  document.querySelector('#plate button[data-place="'+id+'"]').click()
 }
 const focus=i=>{
  if(document.getElementById('shots').hidden)document.getElementById('detail').click()
  let n=0
  while(document.getElementById('shot').textContent!==i&&n++<35)document.getElementById('next').click()
  if(n>=35)throw Error(i)
 }
 const glide=async(ms,code='KeyW')=>{key(true,code);await wait(ms);key(false,code)}
 const seek=metres=>{
  let f=document.getElementById('seek')
  f.value=metres/4449.206*10000;f.dispatchEvent(new Event('input'))
 }
 const boat=metres=>{click('places',2);seek(metres)}
 click('times',0);visit(12);await wait(490)
 recorder.start()
 await glide(2700)
 visit(30);await glide(2240)
 visit(31);await wait(3200)
 focus('古文化街 · 公交站');await wait(2100)
 click('places',3);await wait(5980)
 click('times',1);visit(29);await glide(2840)
 visit(33);await wait(2390)
 visit(34);await glide(2310,'KeyD')
 visit(1);await glide(2380)
 visit(0);await glide(2300,'KeyD')
 visit(32);await glide(2730,'KeyD')
 click('times',2);boat(3420);await wait(3350)
 visit(5);await glide(2430)
 press('Digit9','9');await glide(2510,'KeyD')
 visit(34);await wait(2110)
 press('KeyR','r');focus('古文化街 · 灯笼');await glide(3750)
 recorder.stop();let blob=await complete
 let el=document.createElement('video');el.src=URL.createObjectURL(blob);el.muted=true;await el.play();await wait(400)
 return [mimeType,el.videoWidth,el.videoHeight,el.currentTime,el.getVideoPlaybackQuality().totalVideoFrames,await new Promise(r=>{let f=new FileReader();f.onload=()=>r(f.result.split(';base64,').at(-1));f.readAsDataURL(blob)})]
})
let data=result.pop();if(data.length<100000)throw Error('Incomplete recording');console.log(result);fs.writeFileSync('海河漫游8-实录.'+(result[0].includes('mp4')?'mp4':'webm'),Buffer.from(data,'base64'))
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
