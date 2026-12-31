import fs from 'node:fs'
import {zipSync,unzipSync} from 'fflate'
import {sites} from './build.mjs'
import assert from 'node:assert/strict'
const root='v2/exports/'
fs.mkdirSync(root,{recursive:true})
let combined={'index.html':fs.readFileSync('published/index.html')}
for(let c of sites){
let pack={}
for(let n of fs.readdirSync('published/'+c.slug)){
let f=c.slug+'/'+n
pack[n]=combined[f]=fs.readFileSync('published/'+f)
}
let z=zipSync(pack,{level:2})
assert(unzipSync(z)['ar-home.html'])
fs.writeFileSync(root+c.slug+'.zip',z)
}
const zip=zipSync(combined,{level:2})
assert.equal(Object.keys(unzipSync(zip)).length,Object.keys(combined).length)
fs.writeFileSync('Forma-V2-Hosting.zip',zip)
console.log('41 ZIPs, combined files',Object.keys(combined).length,'bytes',zip.length)
