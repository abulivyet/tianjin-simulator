const {chromium}=require('playwright'),fs=require('fs'),es=require('esbuild'),path=require('path'),sharp=require('sharp')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
   const root=path.resolve('.'),page=await b.newPage({viewport:{width:1120,height:700},offline:true})
   const problems=[]
   page.on('pageerror',e=>problems.push(e.message))
   page.on('console',m=>{if(m.type()==='error')problems.push(m.text().slice(0,250))})
   const code=fs.readFileSync('app.js','utf8').replace('requestAnimationFrame(frame)','').replace('frame(last)',`
    document.body.classList.add('clean')
    window.viewpoint=([kind,sec])=>{
      select(2);t=rideT=sec;tourTime=sec;ride.progress=sec;touring=kind==='tour'
      if(touring)mode=-1
      else {rideAngle=vessel(sec)[2];p.place(0,3,0,rideAngle,.077)}
      frame(last)
      if(!Number.isFinite(p.x+p.z+p.pitch+p.yaw+p.y))throw Error('camera')
      return [p.x,p.y,p.z].map(Math.round)
    }`)
   const packed=es.buildSync({stdin:{contents:code,resolveDir:root},alias:{toronto:path.join(root,'vendor')},nodePaths:[path.resolve('node_modules')],loader:{'.wgsl':'text','.ogg':'dataurl'},bundle:true,minify:true,write:false,format:'iife'})
   await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href)
   await page.addScriptTag({content:packed.outputFiles[0].text})
   await page.waitForFunction(()=>!!window.viewpoint,null,{timeout:25000})
   for(let kind of ['tour','boat'])for(const t of kind==='tour'?[0,5,13,21,33,40,51,57,60,63,69,75,80,86,90]:[0,182,392,572,782,866,1160,1246,1531,1840,1945,2082,2296,2379,2580,2690,2779,2980,3259,3482,3593,3834,3955,4227,4449]){
    const position=await page.evaluate(v=>window.viewpoint(v),[kind,t])
    await page.waitForTimeout(140)
    await sharp(await page.screenshot()).resize(508).jpeg({quality:88}).toFile('checks/'+kind+t+'.jpg')
    console.log(kind,t,position)
   }
   if(problems.length)throw Error(problems.join(' ').slice(0,350))
 }finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
