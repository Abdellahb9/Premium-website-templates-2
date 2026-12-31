import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {randomUUID} from 'node:crypto'
import {execFile} from 'node:child_process'
import {zipSync,unzipSync,strToU8,strFromU8} from 'fflate'
import sharp from 'sharp'
import {config,sites,buildSite} from './build.mjs'
import {langs,render,pages} from './render.mjs'
import {descriptions} from './copy.mjs'
const work=path.resolve(process.env.FORMA_WORKSPACE||path.join(os.homedir(),'Forma Studio Workspace'))
if(work.startsWith(process.cwd()+path.sep)||work===process.cwd())throw Error('Choose a private workspace outside the repository.')
const port=Number(process.env.PORT||4282),host='127.0.0.1:'+port,origin='http://'+host
const dir=(...p)=>path.join(work,...p),make=f=>fs.mkdirSync(f,{recursive:true})
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),files=f=>fs.readdirSync(f),has=fs.existsSync
const check=x=>{if(!x)throw Error('Invalid project, revision or file')}
const uid=x=>typeof x==='string'&&/^[a-f0-9-]{36}$/.test(x)
const media=x=>/^upload-[a-f0-9-]{36}\.webp$/.test(x)
const write=(f,x)=>{let tmp=f+'.'+randomUUID();fs.writeFileSync(tmp,JSON.stringify(x,null,2));fs.renameSync(tmp,f)}
const ids=()=>has(dir('Clients'))?files(dir('Clients')).filter(k=>uid(k)&&has(dir('Clients',k,'project.json'))):[]
function validate(c){
check(c&&typeof c.name==='string'&&Number.isInteger(c.id)&&sites[c.id]?.slug===c.slug&&c.mode===sites[c.id].mode&&uid(c.projectId))
check(['bg','ink','accent'].every(k=>/^#[0-9a-f]{6}$/i.test(c[k]))&&Number.isFinite(c.scale)&&Number.isInteger(c.font)&&Number.isInteger(c.layout)&&Number.isInteger(c.style)&&(!c.typeface||Number.isInteger(c.typeface)))
check(langs.includes(c.language)&&/^[A-Z]{3}$/.test(c.currency)&&c.items.length>0&&c.items.length<=1500&&c.pages.length<=200)
check(c.items.every(o=>typeof o.name==='string'&&(c.id?Number.isFinite(o.price)&&o.price>=0:/^(https:\/\/[^\s]+\/|\.\.\/[a-z0-9-]+\/)$/i.test(o.url))))
check(c.id!==0||c.items.length===40);check(c.order.every(k=>['intro','feature','finder','collection'].includes(k)))
for(let f of [c.logo,...c.photos,...c.items.flatMap(o=>[o.image,...o.images||[]])])if(f)check(/^[\w-]+\.webp$/.test(f))
return c
}
function archive(c,id,named=false){
const d=dir('Backups',id);make(d)
let f=(named?'saved-':'auto-')+Date.now()+'-'+randomUUID()+'.json'
write(path.join(d,f),c)
if(!named)for(const old of files(d).filter(n=>n.startsWith('auto-')).sort().reverse().slice(30))fs.unlinkSync(path.join(d,old))
}
function create(c,client,old){
let id=randomUUID(),d=dir('Clients',id)
c={...c,client:client||c.name,projectId:id,revision:1,modified:new Date().toISOString()}
validate(c);make(path.join(d,'media'))
if(old)fs.cpSync(dir('Clients',old,'media'),path.join(d,'media'),{recursive:true})
write(path.join(d,'project.json'),c);archive(c,id);return c
}
function attachments(c){return [...new Set([c.logo,...c.photos,...c.items.flatMap(o=>[o.image,...o.images||[]])].filter(media))]}
const sendFile=(res,f)=>{
if(!has(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}
res.setHeader('Content-Type',({html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',webp:'image/webp',woff2:'font/woff2',txt:'text/plain'})[path.extname(f).slice(1)]||'application/octet-stream')
fs.createReadStream(f).pipe(res)
}
const server=http.createServer(async(req,res)=>{
try{
check(req.headers.host===host&&(!req.headers.origin||req.headers.origin===origin))
res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','SAMEORIGIN')
const u=new URL(req.url,origin),[a,b,f]=u.pathname.slice(1).split('/')
if(a!=='api'){
if(!a||a==='studio')return sendFile(res,'v2/cms/'+(b==='ui.js'||b==='studio.css'?b:'index.html'))
if(a==='media'&&uid(b)&&media(f))return sendFile(res,dir('Clients',b,'media',f))
if(sites.some(s=>s.slug===a)&&(!b||/^[\w-]+\.(html|js|css|woff2|webp|txt)$/.test(b)))return sendFile(res,'published/'+a+'/'+(b||'index.html'))
res.writeHead(404);res.end();return
}
check(req.method==='POST'&&req.headers['x-forma']==='studio')
let chunks=[],size=0
for await(const chunk of req){size+=chunk.length;check(size<65000000);chunks.push(chunk)}
let raw=Buffer.concat(chunks)
let payload=['image','import'].includes(b)?{}:JSON.parse(raw.toString())
const json=v=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(v))}
if(b==='list')return json({sites:sites.map(({slug,id,name})=>({slug,id,name})),work,clients:ids().map(k=>{let {client,projectId,modified,id}=read(dir('Clients',k,'project.json'));return {client,projectId,modified,id}}).sort((x,y)=>y.modified.localeCompare(x.modified))})
if(b==='new'){check(sites[payload.id]);return json(create(config(payload.id),payload.client))}
if(b==='import'){
let bytes=0
let z=unzipSync(raw,{filter:x=>{check((bytes+=x.originalSize)<100_000_000);return x.name==='site.json'||media(x.name)}})
let c=validate(JSON.parse(strFromU8(z['site.json'])))
for(let name of attachments(c))check(z[name]&&z[name].length<10_000_000)
let restored=create(c,c.client+' · copy')
for(let name of attachments(c))fs.writeFileSync(dir('Clients',restored.projectId,'media',name),z[name])
return json(restored)
}
let id=u.searchParams.get('id');check(uid(id))
let project=dir('Clients',id,'project.json'),c=read(project),assets=dir('Clients',id,'media')
if(b==='open')return json(c)
if(b==='duplicate')return json(create(c,payload.client||c.client+' · copy',id))
if(b==='image'){
const name='upload-'+randomUUID()+'.webp'
let pipe=sharp(raw,{limitInputPixels:40e6}).rotate()
check(['png','jpeg','webp'].includes((await pipe.metadata()).format))
if(u.searchParams.get('crop')==='square')pipe=pipe.resize(1100,1100,{fit:'cover'})
else pipe=pipe.resize(1920,1800,{fit:'inside',withoutEnlargement:true})
await pipe.webp({quality:85}).toFile(path.join(assets,name));return json(name)
}
if(b==='versions')return json(files(dir('Backups',id)).sort().reverse())
if(b==='snapshot'){archive(c,id,true);return json(true)}
if(b==='restore'){check(/^(auto|saved)-[0-9a-f-]+\.json$/.test(payload.version));return json(create(read(dir('Backups',id,payload.version)),c.client+' · restored',id))}
if(b==='save'){
let v=validate(payload)
if(v.revision!==c.revision)throw Error('This project changed in another tab. Reopen before editing.')
check(v.projectId===id&&v.id===c.id&&attachments(v).every(n=>has(path.join(assets,n))))
archive(c,id);v.revision++;v.modified=new Date().toISOString();write(project,v);return json({revision:v.revision,modified:v.modified})
}
if(b==='preview'){
let {page,lang}=payload;check(langs.includes(lang)&&pages(c).includes(page))
let html=render(c,lang,page,await import('./brands/'+c.slug+'/art.mjs'))
return json(html.replace('<head>','<head><base href="/'+c.slug+'/">').replaceAll(/upload-[a-f0-9-]{36}\.webp/g,s=>'/media/'+id+'/'+s))
}
if(b==='export'){
let pack={},out=dir('Exports',id,Date.now()+'-'+randomUUID())
if(payload.website){
await buildSite(c,out,assets)
for(let name of files(out))pack[name]=fs.readFileSync(path.join(out,name))
for(let k of Object.keys(pack).filter(n=>n.endsWith('.html')))for(let [,v] of pack[k].toString().matchAll(/(?:src|href)="([^"]+)"/g))if(/^[\w-]+\.(webp|html|js|css)$/.test(v.split('?')[0]))check(pack[v.split('?')[0]])
}else{
pack['site.json']=strToU8(JSON.stringify(c,null,2))
for(let name of attachments(c))pack[name]=fs.readFileSync(path.join(assets,name))
}
res.setHeader('Content-Type','application/zip');return res.end(zipSync(pack,{level:2}))
}
throw Error('Unknown action')
}catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.message}))}
})
const url=origin+(process.argv.includes('--edit')?'/studio/':'/00-Studio-Forma/')
const open=()=>{console.log(url);if(process.argv.includes('--open'))execFile('explorer.exe',[url],()=>{})}
server.on('error',async e=>{if(e.code!=='EADDRINUSE')throw e;const r=await fetch(origin+'/studio/');if(!(await r.text()).includes('Forma Studio Manager'))throw e;open()})
server.listen(port,'127.0.0.1',open)
