const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),path=require('node:path')
const url=process.argv[2]||pathToFileURL(path.resolve('dist/index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--disable-audio-output','--use-fake-device-for-media-stream']})
 try{
 for(const [width,height,mode] of [[390,844,'off'],[320,568,'failed'],[1440,900,'eye'],[390,844,'street'],[844,390,'tower'],[390,844,'station']]){
  const p=await b.newPage({viewport:{width,height},hasTouch:width<1200,isMobile:width<1200})
  const errors=[],requests=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',e=>requests.push(e.url()))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status())})
  if(mode==='off')await p.addInitScript(()=>Object.defineProperty(navigator,'gpu',{value:undefined}))
  if(mode==='failed')await p.addInitScript(()=>Object.defineProperty(navigator,'gpu',{value:{requestAdapter:async()=>null}}))
  await p.goto(url,{timeout:35000})
  await p.locator('#scene').evaluate(x=>x.decode())
  assert.equal(await p.evaluate(()=>innerWidth>=document.documentElement.scrollWidth),true)
  assert.ok(!requests.some(x=>/app\.js|\.mp4|\.zip|\.ogg/.test(x)),'Heavy assets loaded too early')
  if(mode==='off'){
   assert.equal(await p.locator('#go').isVisible(),false)
   for(let i=0;i<4;i++){
    await p.locator('nav button').nth(i).tap()
    await p.locator('#scene').evaluate(x=>x.decode())
   }
   await p.locator('#film').tap()
   await p.waitForFunction(()=>document.querySelector('video').currentTime>1,null,{timeout:12000})
   const seconds=await p.locator('video').evaluate(e=>e.duration)
   assert(seconds>44&&seconds<46);console.log('Film plays',seconds)
   await p.locator('#dismiss').tap()
   await p.waitForFunction(()=>document.querySelector('video').paused)
  }else{
   await p.locator('nav button').nth(Math.max(0,['eye','street','tower','station'].indexOf(mode))).click()
   await p.locator('#go').click()
   if(mode==='failed'){
    await p.waitForURL(/fallback=1/)
    assert.match(await p.locator('#note').textContent(),/未能启动/)
   }else{
    await p.waitForSelector('[data-ready=yes]',{state:'attached'})
    await p.waitForTimeout(700)
    const loc=await p.locator('#district').textContent()
    assert(loc.includes({eye:'天津之眼',street:'古文化街',tower:'津塔',station:'天津站'}[mode]),loc)
    if(mode==='eye'){
     await p.locator('#sound').click()
     await p.waitForFunction(()=>document.querySelector('#sound').getAttribute('aria-pressed')==='true')
     await p.locator('#tour').click()
     await p.waitForFunction(()=>document.querySelector('#district').textContent.includes('空中漫游'))
    }
    console.log(loc,await p.evaluate(()=>[view.width,view.height]))
   }
  }
  assert.deepEqual(errors,[])
  console.log(mode,'passed')
  await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
