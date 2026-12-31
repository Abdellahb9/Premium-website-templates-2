import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {sites,config} from './build.mjs'
import {pages} from './render.mjs'
const known=new Set(sites.flatMap(s=>fs.readdirSync('published/'+s.slug).map(f=>path.resolve('published',s.slug,f))))
let html=0,links=0,records=0,missing=[]
for(let site of sites){
const c=config(site.id),d=path.resolve('published',site.slug)
if(site.id)records+=c.items.length
assert.equal(fs.readdirSync(d).filter(f=>f.endsWith('.html')).length,pages(c).length*3+1,site.slug)
for(let file of fs.readdirSync(d).filter(f=>f.endsWith('.html'))){
let s=fs.readFileSync(path.join(d,file),'utf8')
html++
assert(!s.includes('src="undefined"')&&!s.includes('Test Studio 917')&&!s.includes('"projectId":'),file)
if(file.startsWith('ar-'))assert(s.includes('dir="rtl"'))
for(let [,u] of s.matchAll(/(?:src|href)="([^"]+)"/g)){
if(/^(https?:|mailto:|tel:|#)/.test(u))continue
if(!known.has(path.resolve(d,u.split('?')[0])))missing.push([site.slug,file,u])
links++
}
}}
console.log({html,links,records,missing:missing.length},missing.slice(0,5))
assert.equal(missing.length,0)

