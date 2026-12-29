import {chromium} from 'playwright'
import fs from 'node:fs'
import sharp from 'sharp'
import os from 'node:os'
import {pathToFileURL} from 'node:url'
export const sites=JSON.parse(fs.readFileSync('sites.json')),url=c=>pathToFileURL(c.slug+'/dist/').href+'index.html'
export function launch(){const exe=os.homedir()+'/AppData/Local/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-win64/chrome-headless-shell.exe';return chromium.launch(fs.existsSync(exe)?{executablePath:exe}:{})}
if(process.argv[1].endsWith('proof.mjs')){
let b=await launch(),q=sites.slice(1),shots=[]
await Promise.all(Array.from({length:3},async()=>{
let p=await b.newPage({viewport:{width:1360,height:894},reducedMotion:'reduce'})
p.on('pageerror',e=>console.log('error',e.message))
while(q.length){
let c=q.shift()
await p.goto(url(c));await p.evaluate(()=>document.fonts.ready)
let bytes=await p.screenshot({type:'jpeg',quality:91})
let target=sites[0].slug+'/public/shot'+c.id+'.webp'
await sharp(bytes).resize(1024).webp({quality:87}).toFile(target)
fs.copyFileSync(target,target.replace('/public/','/dist/'))
await sharp(bytes).resize(480).webp({quality:80}).toFile(target.replace('shot','mini'))
shots.push({left:((c.id-1)%5)*260,top:Math.floor((c.id-1)/5)*172,input:await sharp(bytes).resize(258,170).png().toBuffer()})
}
}))
await sharp({create:{width:1300,height:1376,channels:3,background:'white'}}).composite(shots).jpeg().toFile('previews.jpg')
let p=await b.newPage({viewport:{width:1440,height:950},reducedMotion:'reduce'})
await p.goto(url(sites[0]));await p.evaluate(()=>document.fonts.ready)
await sharp(await p.screenshot()).resize(1050).png().toFile('preview.png')
await b.close()
}

