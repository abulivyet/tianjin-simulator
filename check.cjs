const {chromium}=require('playwright'),sharp=require('sharp'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs')
;(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage({viewport:{width:1440,height:900},offline:true})
p.on('pageerror',e=>console.log('ERROR',e.message.slice(0,700),e.stack?.slice(0,350)))
p.on('console',m=>{if(m.type()!=='warning'||m.text().includes('rror'))console.log(m.type(),m.text().slice(0,850))})
await p.goto(pathToFileURL(path.resolve('dist/play.html')).href)
await p.waitForSelector('[data-ready=yes]',{timeout:11000,state:'attached'})
const snap=async(name)=>{await p.waitForTimeout(610);let s=await p.screenshot({path:'checks/'+name+'.png'});await sharp(s).resize(1050).jpeg({quality:91}).toFile('checks/'+name+'.jpg');console.log(name)}
for(let arg of process.argv.slice(2)){if(arg.startsWith('@'))await p.evaluate(arg.slice(1));else if(arg.startsWith('='))await p.keyboard.press(arg.slice(1));else await snap(arg)}
}finally{await b.close()}})().catch(e=>{console.error(e.message);process.exitCode=1})
