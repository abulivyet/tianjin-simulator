const path=require('path'),es=require('esbuild')
const input=`
import {installEye,world,signs} from './scene.mjs'
import {toGlobal,spans,length,sites,point} from './route.mjs'
import {buildBend} from './bend.mjs'
import {corridor} from './corridor.mjs'
import {surface} from './navigation.mjs'
installEye(toGlobal);buildBend();corridor()
let total=0,items=0
for (let [g,mats] of world){
 if(!g.vertexCount)throw Error('Empty batch')
 if(!g.pos.every(Number.isFinite)||!g.nrm.every(Number.isFinite))throw Error('Invalid geometry')
 total+=g.triangleCount*mats.length
 for(let m of mats){items++;if(!(typeof m==='function'?m(20):m).every(Number.isFinite))throw Error('Invalid pose')}
}
console.log(total,items,signs.length,spans,length)
`
Function(es.buildSync({stdin:{contents:input,resolveDir:process.cwd()},bundle:true,platform:'node',alias:{toronto:path.resolve('vendor')},write:false}).outputFiles[0].text)()
