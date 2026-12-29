import {launch,sites} from './proof.mjs'
import fs from 'node:fs'
import {unzipSync} from 'fflate'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
let issues=[],checked=0,errors=0
function issue(s){if(issues.length<150)issues.push(s);errors++}
for(let s of sites){
let dir=s.slug+'/dist/'
for(let f of fs.readdirSync(dir).filter(x=>x.endsWith('.html'))){
let h=fs.readFileSync(dir+f,'utf8');checked++
for(let match of h.matchAll(/(?:src|href)="([^"]+)"/g)){
let file=match[1].split('?')[0]
if(/^(https?:|tel:|mailto:|data:)/.test(file))continue
if(file.startsWith('../'))file=file.replace(/^(\.\.\/[^/]+\/)/,'$1dist/')
if(!fs.existsSync(dir+(file.startsWith('../')?'../':'')+file))issue(dir+f+' missing '+file)
}
}
}
console.log('Pages',checked,'broken references',errors,issues.slice(0,2))
const b=await launch()
let q=sites.slice()
await Promise.all(Array.from({length:4},async()=>{
let p=await b.newPage({reducedMotion:'reduce'})
p.on('pageerror',e=>issue(p.url()+' '+e.message))
while(q.length){
let s=q.shift(),dir=pathToFileURL(s.slug+'/dist/').href
for(let [size,file] of [[1440,'en-home'],[375,'fr-home'],[375,'ar-home'],[390,s.id?'en-demo':'en-list']]){
await p.setViewportSize({width:size,height:860})
await p.goto(dir+file+'.html')
let result=await p.evaluate(async()=>{
await document.fonts.ready
return [document.documentElement.scrollWidth-window.innerWidth,document.querySelector('#widget')?.childElementCount,document.querySelector('h1')?.textContent]
})
if(result[0]>2||result[1]===0||!result[2])issue([s.slug,file,...result].join(' '))
}
if(await p.locator('#add').count()){await p.click('#add');assert(await p.locator('#cart .row').count()>0);await p.click('#pay')}
}
}))
console.log('Browser checks',errors,issues.slice(0,10))
fs.writeFileSync('checks.json',JSON.stringify({checked,errors,issues},null,2))
await b.close()

