const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const issues=[]
  const p=await b.newPage({viewport:{width:1440,height:900},offline:true,hasTouch:true})
  p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,230))});p.on('pageerror',e=>issues.push(e.message))
  await p.goto(pathToFileURL(path.resolve('dist/play.html')).href)
  await p.waitForSelector('[data-ready=yes]',{state:'attached'})
  const snap=tag=>p.screenshot({path:'checks/'+tag+'.jpg',quality:89})
  await p.evaluate(()=>window.loadedOnce=true)
  for(let size of [[320,667],[390,844],[844,390],[1440,900]]){
   const w=size[0]
   await p.setViewportSize({width:w,height:size[1]})
   const tap=sel=>p.locator(sel).tap({timeout:4000})
   if(await p.locator('#places').getAttribute('data-page')==='1')await tap('#more')
   await tap('#places button:first-child')
   await p.waitForTimeout(240)
   await tap('#more');await tap('#more')
   await tap('#places button:nth-child(4)')
   await p.waitForTimeout(390)
   assert.match(await p.locator('#district').textContent(),/观光巴士/)
   await snap('busview'+w);await tap('#fly')
   await p.waitForTimeout(330)
   assert.match(await p.locator('#district').textContent(),/公交站/)
   assert.equal(await p.locator('#places button:nth-child(4)').getAttribute('aria-pressed'),'false')
   assert.ok(await p.locator('#places').evaluate(el=>el.getBoundingClientRect().left>=0))
   await snap('screen'+w)
   await tap('#finder');await snap('map'+w)
   const bad=await p.evaluate(()=>{
    let names=[...document.querySelectorAll('#plate button')]
    let pairs=[]
    for(let [i,u] of names.entries()){
     let a=u.getBoundingClientRect(),c=u.parentNode.getBoundingClientRect()
     if(a.left<c.left-.5||a.right>c.right+.5)pairs.push('边界'+u.textContent)
     for(let v of names.slice(i+1)){
      let b=v.getBoundingClientRect()
      if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>0&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>0)pairs.push(u.textContent+'/'+v.textContent)
     }
    }
    return pairs
   });console.log('map',w,bad);assert.deepEqual(bad,[])
   await tap('#closechart')
   await tap('#places button:nth-child(3)');await tap('#pause')
   await tap('#pace');await p.waitForTimeout(260)
   const speed=await p.locator('#pace').textContent()
   await p.locator('#seek').evaluate(el=>{el.value=6150;el.dispatchEvent(new Event('input'))})
   await p.waitForTimeout(320)
   assert.match(await p.locator('#target').textContent(),/北安桥/)
   await snap('sail'+w)
   await tap('#target');await p.waitForTimeout(330)
   assert.equal(await p.locator('#places button:nth-child(2)').getAttribute('aria-pressed'),'true')
   await tap('#detail');await snap('shot'+w)
   await tap('#next');await tap('#prev')
   await tap('#detail')
   await tap('#places button:nth-child(3)');await p.waitForTimeout(320)
   assert.ok(await p.locator('#seek').evaluate(el=>+el.value>=6150))
   assert.equal(await p.locator('#pace').textContent(),speed)
   await tap('#region');await p.waitForTimeout(350)
   assert.match(await p.locator('#region').textContent(),/天津站/)
   await tap('#region');await p.waitForTimeout(350)
   assert.ok(await p.evaluate(()=>window.loadedOnce))
  }
  for(const k of '1234567890-=ftrvhhrv'){await p.keyboard.press(k);await p.waitForTimeout(120)}
  const n=await p.evaluate(async()=>{
   let keys=new Set()
   for(let i=0;i<34;i++){document.getElementById('next').click();keys.add(document.getElementById('shot').textContent)}
   return keys.size
  });assert.equal(n,34)
  const names=await p.locator('#plate button').allTextContents()
  for(let i=0;i<names.length;i++){
    await p.evaluate(i=>{document.getElementById('finder').click();document.querySelectorAll('#plate button')[i].click()},i)
    await p.waitForTimeout(115)
  }
  assert.deepEqual(issues,[])
  console.log('passed',n,'shots',names.length,'landmarks, no errors')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
