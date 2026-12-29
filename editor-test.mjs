import {launch,sites} from './proof.mjs'
import fs from 'node:fs'
import {unzipSync,strFromU8} from 'fflate'
import assert from 'node:assert/strict'
process.env.PORT='4392'
await import('./kit/serve.mjs')
const b=await launch()
try{
let p=await b.newPage(),url='http://127.0.0.1:4392/'+sites[1].slug+'/editor/'
p.on('pageerror',e=>console.log(e.message));p.setDefaultTimeout(8000)
await p.goto(url)
await p.getByLabel('Business name').fill('Maple House')
await p.getByLabel('Logo').setInputFiles('01-Maison-Olive/public/2.webp')
await p.waitForFunction(()=>document.querySelector('iframe')?.srcdoc.includes('data:image/webp'))
for(let kind of ['settings','website']){
let done=p.waitForEvent('download')
await p.getByText('Export '+kind).click()
let d=await done
await d.saveAs('test-'+kind+'.zip')
const data=unzipSync(fs.readFileSync('test-'+kind+'.zip'))
assert(data['brand.webp'])
assert(strFromU8(data[kind==='settings'?'site.json':'ar-home.html']).includes('Maple House'))
console.log(kind,Object.keys(data).length)
}
let p2=await b.newPage()
await p2.goto(url)
await p2.getByLabel('Import settings ZIP').setInputFiles('test-settings.zip')
await p2.waitForFunction(()=>document.querySelector('iframe')?.srcdoc.includes('Maple House'))
console.log('Reimported')
}catch(e){console.error(e);process.exitCode=1}finally{await b.close();process.exit(process.exitCode||0)}
