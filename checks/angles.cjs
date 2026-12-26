const {chromium}=require('playwright'),fs=require('fs'),es=require('esbuild'),sharp=require('sharp'),path=require('path')
const positions=require('./poses8.cjs'),tags=process.argv.slice(2)
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(let rev of (process.env.VS?[7,8]:[8])){
   const root=rev===8?path.resolve('.'):path.resolve('../v'+rev),read=x=>fs.readFileSync(path.join(root,x),'utf8')
   const p=await b.newPage({viewport:{width:1920,height:1200},offline:true})
   p.on('pageerror',e=>console.log(e.message.slice(0,320)))
   const code=read('app.js').replace('frame(last)',`
    document.body.classList.add('clean')
    document.getElementById('load').hidden=true
    document.getElementById('credit').style.display='none'
    window.viewpoint=([light,x,y,z,yaw,pitch,lens=1,wet=0,t=9])=>{
      p.mode='fly';p.place(x,y,z,yaw,pitch);p.apply(E.camera)
      weather.wet=wet;render(t,light,1,lens,wet)
    }`)
   const packed=es.buildSync({stdin:{contents:code,resolveDir:root},alias:{toronto:path.join(root,'vendor')},nodePaths:[path.resolve('node_modules')],loader:{'.wgsl':'text','.ogg':'dataurl'},bundle:true,minify:true,write:false,format:'iife'})
   await p.goto(require('url').pathToFileURL(path.join(root,'index.html')).href)
   p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,200))})
   await p.addScriptTag({content:packed.outputFiles[0].text})
   await p.waitForFunction(()=>!!window.viewpoint,null,{timeout:25000})
   for(const [tag,args] of Object.entries(positions)){
    if(tags.length&&!tags.includes(tag))continue
    await p.evaluate(v=>window.viewpoint(v),args)
    await p.waitForTimeout(220)
    let name='checks/angle-'+rev+'-'+tag+'.jpg'
    let shot=await p.screenshot()
    let pic=sharp(shot)

    await pic.jpeg({quality:94}).toFile(name)
    console.log(name)
   }
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
