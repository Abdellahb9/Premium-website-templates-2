import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {render,langs,pages,path as route} from './render.mjs'
import {verify} from './bundles.mjs'
verify()
export const sites=JSON.parse(fs.readFileSync('sites.json'))
export const folder=id=>'v2/brands/'+sites[id].slug
export const config=id=>JSON.parse(fs.readFileSync(folder(id)+'/site.json'))
export async function buildSite(c,out,media,renderer=render){
const {id,slug}=c,art=await import('./brands/'+slug+'/art.mjs')
fs.mkdirSync(out,{recursive:true})
const copy=(f,n)=>fs.copyFileSync(f,path.join(out,n))
const write=(f,s)=>fs.writeFileSync(path.join(out,f),s)
for(let f of fs.readdirSync(slug+'/public'))if(/\.(webp|woff2|txt)$/.test(f))copy(slug+'/public/'+f,f)
for(let f of fs.readdirSync(folder(id)))if(f.endsWith('.webp'))copy(folder(id)+'/'+f,f)
let files=new Set([c.logo,...c.photos,...c.items.flatMap(o=>[o.image,...o.images||[]])])
if(media)for(let f of files)if(/^upload-[a-z0-9-]+\.webp$/.test(f))copy(path.join(media,f),f)
if(!id){
fs.appendFileSync(path.join(out,'credits.txt'),'\nFeatured images and website previews\n'+sites.slice(1).map(s=>s.name+'\n'+fs.readFileSync(s.slug+'/public/credits.txt','utf8')+'\n'+fs.readdirSync(folder(s.id)).filter(f=>f.endsWith('.webp')).map(f=>'https://www.pexels.com/photo/'+f.split('.')[0]+'/').join('\n')).join('\n'))
for(let i of [11,1,8,14,22]){let f=config(i).photos[0];copy((f.length>7?folder(i):sites[i].slug+'/public')+'/'+f,'film'+i+'.webp')}
if(fs.existsSync('v2/shots'))for(const f of fs.readdirSync('v2/shots'))if(f.endsWith('.webp'))copy('v2/shots/'+f,f)
}
write('site.css',['kit/site.css','v2/edition.css'].map(f=>fs.readFileSync(f,'utf8')).join('\n'))
copy('v2/app.js','app.js')
fs.appendFileSync(path.join(out,'credits.txt'),'\n'+fs.readdirSync(folder(id)).filter(f=>f.endsWith('.webp')).map(f=>f+' https://www.pexels.com/photo/'+f.split('.')[0]+'/').join('\n'))
for(let l of langs)for(let p of pages(c))write(route(l,p),renderer(c,l,p,art))
copy(path.join(out,route(c.language,'home')),'index.html')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
for(let c of sites)if(!process.argv[2]||+process.argv[2]===c.id)await buildSite(config(c.id),'published/'+c.slug)
fs.writeFileSync('published/index.html','<!doctype html><html lang="en"><title>Studio Forma</title><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=./00-Studio-Forma/index.html"><a href="./00-Studio-Forma/index.html">Studio Forma</a></html>')
console.log('Built Version 2')
}
