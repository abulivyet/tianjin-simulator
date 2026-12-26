const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs'),assert=require('assert')
const pairs=[
 ['古文化街','gate2','南门牌楼、灯笼与沿街商铺'],
 ['狮子林桥','switchback','桥面车流、望海楼教堂与弯道'],
 ['张自忠路','street','观光巴士停站，行人在信号灯下过街'],
 ['海河码头','dock','从游船上看亮灯的候船厅和沿岸建筑'],
 ['北安桥','eastward','沿公园和街巷展开的河湾'],
 ['天津站','urban','站前车道、接驳车场和周围街区']
]
const compare='海河漫游8-同机位对比.html'
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1380,height:790},offline:true})
 await p.goto(pathToFileURL(path.resolve('checks/gallery.html')).href)
 const ready=()=>p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
 await ready()
 await p.screenshot({path:'海河漫游8-六景.jpg',fullPage:true,quality:94})
 if(!process.env.VS)return
 const img=(name,v)=>'data:image/jpeg;base64,'+fs.readFileSync('checks/angle-'+v+'-'+name+'.jpg','base64')
 const data=pairs.map(([name,id,c])=>[name,c,img(id,7),img(id,8)])
 fs.writeFileSync(compare,fs.readFileSync('checks/compare.html','utf8').replace('/*PAIRS*/[]',()=>JSON.stringify(data)))
 await p.goto(pathToFileURL(path.resolve(compare)).href)
 for(let i of [1,2,3,4,5,0]){
  await p.locator('nav button').nth(i).click()
  await ready()
  assert(await p.locator('nav button').nth(i).getAttribute('aria-pressed')==='true')
 }
 await p.locator('input').press('ArrowRight')
 assert.equal(await p.locator('input').inputValue(),'51')
 await p.setViewportSize({width:390,height:844})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=390))
 console.log('Six interactive comparisons ready')
 }finally{await b.close()}
})()
