import {zipSync,strToU8} from 'fflate'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const sites=JSON.parse(fs.readFileSync('sites.json')),files={},save=fs.writeFileSync
const root='Ready-to-host/'
fs.mkdirSync(root,{recursive:true})
let pages=0,refs=0
for(let s of sites){
let d=s.slug+'/'
fs.mkdirSync(root+d,{recursive:true})
for(let name of fs.readdirSync(d+'dist')){
const f=d+name
files[f]=fs.readFileSync(d+'dist/'+name)
save(root+f,files[f])
}
}
files['index.html']=strToU8('<!doctype html><html lang="en"><title>Studio Forma</title><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=./00-Studio-Forma/index.html"><a href="./00-Studio-Forma/index.html">Open portfolio</a></html>')
save(root+'index.html',files['index.html'])
for(const [name,b] of Object.entries(files))if(name.endsWith('.html')){
pages++
for(let [,ref] of Buffer.from(b).toString().matchAll(/(?:src|href)="([^"]+)"/g)){
if(/^(https?:|tel:|mailto:|data:)/.test(ref))continue
const target=path.posix.join(path.posix.dirname(name),ref.split('?')[0])
assert(files[target],name+' -> '+ref);refs++
}
}
console.log({pages,refs})
save('Ready-to-host.zip',zipSync(files,{level:2}))
console.log('Saved hosting package')
