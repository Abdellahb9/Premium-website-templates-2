import fs from 'node:fs'
import sharp from 'sharp'
import {launch,sites} from '../proof.mjs'
import {pathToFileURL} from 'node:url'
const b=await launch()
fs.mkdirSync('v2/shots',{recursive:true})
process.env.PORT='4631';await import('./server.mjs');let results=[],q=sites.slice(1),issues=[],quick=process.argv.includes('--quick')
await Promise.all(Array.from({length:4},async()=>{
let p=await b.newPage({reducedMotion:'reduce'})
p.on('pageerror',e=>issues.push([p.url(),e.message]))
p.on('requestfailed',r=>issues.push(['asset',r.url()]))
while(q.length){
let s=q.shift(),i=s.id-1
for(let [width,file] of (quick?[[1400,'en-home']]:[[1400,'en-home'],[375,'ar-home'],[390,'fr-list'],[390,'en-demo'],[360,'ar-item3']])){
await p.setViewportSize({width,height:905})
await p.goto('http://127.0.0.1:4631/'+s.slug+'/'+file+'.html')
const err=await p.evaluate(async()=>{
await document.fonts.ready
return [document.documentElement.scrollWidth-window.innerWidth,document.querySelector('#widget')?.childElementCount,document.querySelector('h1')?.textContent,Array.from(document.querySelectorAll('#opening .spread > *,header, .recordCopy, .tiles, .demo>div')).filter(e=>e.getBoundingClientRect().right>innerWidth+8||e.getBoundingClientRect().left< -8).map(e=>e.className)]})
if(err[0]>2||err[1]===0||!err[2]||err[3].length)issues.push([s.id,file,err])
if(width===1400){
let data=await p.screenshot()
for(let size of [480,1024])await sharp(data).resize(size).webp({quality:84}).toFile('v2/shots/'+(size===480?'mini':'shot')+s.id+'.webp')
results.push({left:i%5*275,top:Math.floor(i/5)*180,input:await sharp(data).resize(273,178).png().toBuffer()})
}
}
}
}))
await sharp({create:{width:1375,height:1440,channels:3,background:'white'}}).composite(results).jpeg().toFile('v2/collection.jpg')
const p=await b.newPage({viewport:{width:1440,height:970},reducedMotion:'reduce'})
await p.goto('http://127.0.0.1:4631/00-Studio-Forma/index.html')
await p.evaluate(()=>document.fonts.ready)
await sharp(await p.screenshot()).resize(1050).jpeg().toFile('v2/portfolio.jpg')
console.log(issues.length,JSON.stringify(issues.slice(0,10)))
fs.writeFileSync('v2/issues.json',JSON.stringify(issues,null,2))
await b.close();process.exit(0)

