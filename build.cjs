const fs=require('node:fs'),path=require('node:path'),es=require('esbuild')
const {execFileSync}=require('node:child_process')
const read=x=>fs.readFileSync(x,'utf8')
const out=(name,input)=>fs.writeFileSync('dist/'+name,input)
fs.mkdirSync('dist/media',{recursive:true})
const res=es.buildSync({entryPoints:['app.js'],bundle:true,alias:{toronto:path.resolve('vendor')},loader:{'.wgsl':'text','.ogg':'file'},assetNames:'media/[name]',outdir:'dist',format:'iife',metafile:true,minify:true,legalComments:'inline',target:'es2022'})
const media=['eye.webp','street.webp','tower.webp','station.webp','qr.png','haihe.mp4'].map(n=>'media/'+n)
for(const file of media)fs.copyFileSync(file,'dist/'+file)
const soundBank=Object.fromEntries(fs.readdirSync('audio').map(name=>[name,fs.readFileSync('audio/'+name).toString('base64')]))
out('local-audio.js','window.offlineAudio='+JSON.stringify(soundBank))
const license=['NOTICE','LICENSE','Audio.md','node_modules/playcanvas/LICENSE','node_modules/earcut/LICENSE'].map(read).join('\n')
out('license.txt',license)
out('index.html',read('welcome.html'))
out('play.html',read('index.html').replace('<script>/*APP*/</script>','<script src="app.js" onerror="failTour()"></script>').replace('@@LIC@@','license.txt').replace('@@SRC@@','source.zip'))
const files=[...Object.keys(res.metafile.inputs).map(x=>x.split(' with {')[0]).filter(x=>!x.includes('node_modules/')), ...media,
 'index.html','welcome.html','package.json','package-lock.json','build.cjs','movie.cjs','check.cjs','LICENSE','NOTICE','.gitignore',
 'checks/extract8.json.gz','checks/banks8.json','checks/bake.py',
 ...fs.readdirSync('checks').filter(x=>/\.(cjs|html)$/.test(x)).map(x=>'checks/'+x),
 ...fs.readdirSync('.').filter(x=>/\.(md|wgsl|mjs|json)$/.test(x))]
const archive=[...new Set(files)].sort()
if(archive.some(x=>x.includes('..')||path.isAbsolute(x)||fs.lstatSync(x).isSymbolicLink()))throw Error('Unsafe source path')
out('source.zip',execFileSync('zip',['-q','-X','-',...archive],{maxBuffer:48000000}))
console.log('Source files',archive.length)
