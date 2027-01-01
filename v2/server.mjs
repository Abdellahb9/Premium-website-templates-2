import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {randomUUID} from 'node:crypto'
import {execFile} from 'node:child_process'
import {zipSync,unzipSync,strToU8,strFromU8} from 'fflate'
import sharp from 'sharp'
import {langs,pages} from './render.mjs'
const next=process.env.FORMA_VERSION==='3'
const {config,sites,buildSite,render,prepare,resolveRoute,scene}=next?await import('../v3/build.mjs'):{...await import('./build.mjs'),...await import('./render.mjs')}
const output=next?'published-v3':'published'
const studio=next?'v3/':'v2/cms/'
const maxZip=65_000_000,maxTotal=100_000_000,maxImage=10_000_000
const requireValue=(ok,message)=>{if(!ok)throw Error(message)}
const work=path.resolve(process.env.FORMA_WORKSPACE||path.join(os.homedir(),next?'Forma Studio V3 Workspace':'Forma Studio Workspace'))
const relative=path.relative(process.cwd(),work)
if(!relative||(!path.isAbsolute(relative)&&relative!=='..'&&!relative.startsWith('..'+path.sep)))throw Error('Choose a private workspace outside the repository.')
const port=Number(process.env.PORT||4282),host='127.0.0.1:'+port,origin='http://'+host
const dir=(...p)=>path.join(work,...p),make=f=>fs.mkdirSync(f,{recursive:true})
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),files=f=>fs.readdirSync(f),has=fs.existsSync
const check=x=>{if(!x)throw Error('Invalid project, revision or file')}
const uid=x=>typeof x==='string'&&/^[a-f0-9-]{36}$/.test(x)
const media=x=>/^upload-[a-f0-9-]{36}\.webp$/.test(x)
const write=(f,x)=>{let tmp=f+'.'+randomUUID();fs.writeFileSync(tmp,JSON.stringify(x,null,2));fs.renameSync(tmp,f)}
const ids=()=>has(dir('Clients'))?files(dir('Clients')).filter(k=>uid(k)&&has(dir('Clients',k,'project.json'))):[]
function validate(c){
if(next)prepare(c)
check(c&&typeof c.name==='string'&&Number.isInteger(c.id)&&sites[c.id]?.slug===c.slug&&c.mode===sites[c.id].mode&&uid(c.projectId))
check(['bg','ink','accent'].every(k=>/^#[0-9a-f]{6}$/i.test(c[k]))&&Number.isFinite(c.scale)&&Number.isInteger(c.font)&&Number.isInteger(c.layout)&&Number.isInteger(c.style)&&(!c.typeface||Number.isInteger(c.typeface)))
check(typeof c.client==='string'&&(!c.siteKey||uid(c.siteKey))&&Number.isSafeInteger(c.revision)&&c.revision>0)
check(['email','phone','whatsapp','address','hours','url','title','list','sector','description','action','logo'].every(k=>typeof c[k]==='string'))
check(Array.isArray(c.items)&&Array.isArray(c.pages)&&Array.isArray(c.photos)&&c.photos.length===4&&c.photos.every(Boolean))
check(c.pages.every(o=>typeof o.title==='string'&&typeof o.body==='string'))
requireValue(new Set(c.items.map(o=>o.id)).size===c.items.length,'Each record needs a unique ID.')
check(c.items.every((o,i)=>c.id?typeof o.id==='string'&&o.id.length>0&&typeof o.image==='string'&&o.image&&['group','spec','description'].every(k=>typeof o[k]==='string')&&Array.isArray(o.images||[]):o.id===i+1&&Number.isInteger(o.style)))
requireValue(c.scale>=50&&c.scale<=200,'Choose a heading scale between 50 and 200%.')
requireValue(typeof c.currency==='string'&&/^[A-Z]{3}$/.test(c.currency),'Use a three-letter currency code such as EUR.')
check(langs.includes(c.language)&&/^[A-Z]{3}$/.test(c.currency)&&c.items.length>0&&c.items.length<=1500&&c.pages.length<=200)
check(c.items.every(o=>typeof o.name==='string'&&(c.id?Number.isFinite(o.price)&&o.price>=0:/^(https:\/\/[^\s]+\/|\.\.\/[a-z0-9-]+\/)$/i.test(o.url))))
check(c.id!==0||c.items.length===40);check(Array.isArray(c.order)&&c.order.length===4&&new Set(c.order).size===4&&c.order.every(k=>['intro','feature','finder','collection'].includes(k)))
for(let f of [c.logo,...c.photos,...c.items.flatMap(o=>[o.image,...o.images||[]])])if(f)check(typeof f==='string'&&/^[\w-]+\.webp$/.test(f)&&(media(f)||has(path.join(c.slug,'public',f))||has(path.join('v2','brands',c.slug,f))))
return c
}
function delivery(c,reviewed){
requireValue(c.id&&reviewed===true,'Review the business information before delivery.')
requireValue(c.name.trim()&&c.name!==config(c.id).name,'Replace the sample business name.')
requireValue(c.email||c.phone||c.whatsapp,'Add a contact channel in Contact.')
requireValue(!c.email||/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(c.email),'Check the contact email.')
for(const v of [c.phone,c.whatsapp])requireValue(!v||(/^\+?[\d ()-]+$/.test(v)&&/^\d{7,15}$/.test(v.replace(/\D/g,''))),'Check the phone or WhatsApp number.')
requireValue(!c.url||/^https:\/\/[^\s?#]+\/$/.test(c.url),'Use an HTTPS site URL ending in a slash.')
const complete=v=>v.split('/').length===3&&v.split('/').every(s=>s.trim())
requireValue([c.title,c.description,c.sector,c.list,...c.pages.flatMap(o=>[o.title,o.body])].every(complete),'Finish EN, FR and AR text for the site and its pages.')
requireValue(c.items.every(o=>o.name.trim()&&[o.name,o.spec,o.group,o.description].every(v=>!v.includes('/')||complete(v))),'Check catalog names and incomplete translations.')
}
function archive(c,id,named=false){
const d=dir('Backups',id);make(d)
let f=(named?'saved-':'auto-')+Date.now()+'-'+randomUUID()+'.json'
write(path.join(d,f),c)
if(!named)for(const old of files(d).filter(n=>n.startsWith('auto-')).sort().reverse().slice(30))fs.unlinkSync(path.join(d,old))
}
function create(c,client,old,uploads){
let id=randomUUID(),d=dir('Clients',id)
c={...c,siteKey:randomUUID(),delivery:false,client:client||c.name,projectId:id,revision:1,modified:new Date().toISOString()}
validate(c);make(path.join(d,'media'))
if(old)fs.cpSync(dir('Clients',old,'media'),path.join(d,'media'),{recursive:true})
if(uploads)for(const name of attachments(c))fs.writeFileSync(path.join(d,'media',name),uploads[name])
archive(c,id);write(path.join(d,'project.json'),c);return c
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
if(!a||a==='studio')return sendFile(res,studio+(b==='ui.js'||b==='studio.css'?b:'index.html'))
if((a==='draft'||next&&a==='delivery')&&uid(b)&&f){
 const c=validate(read(dir('Clients',b,'project.json')))
 const hero=next&&!c.id&&/^show(\d+)(-small)?\.webp$/.exec(f)
 if(hero&&c.featured.includes(+hero[1]))return sendFile(res,scene(+hero[1],!!hero[2]))
 if(media(f)&&attachments(c).includes(f))return sendFile(res,dir('Clients',b,'media',f))
 if(/^[\w-]+\.(js|css|woff2|webp|txt)$/.test(f))return sendFile(res,path.join(output,c.slug,f))
 const route=/^(en|fr|ar)-([a-zA-Z0-9-]+)\.html$/.exec(f)
 if(route&&next){route[2]=resolveRoute(c,route[2]);c.delivery=c.id>0&&a==='delivery'}
 if(route&&pages(c).includes(route[2])){
  res.setHeader('Content-Type','text/html; charset=utf-8')
  return res.end(render(c,route[1],route[2],await import('./brands/'+c.slug+'/art.mjs')))
 }
}
if(a==='draft'&&sites.some(s=>s.slug===b)){res.writeHead(302,{Location:'/'+b+'/'+(f||'')});return res.end()}
if(a==='media'&&uid(b)&&media(f))return sendFile(res,dir('Clients',b,'media',f))
if(sites.some(s=>s.slug===a)&&(!b||/^[\w-]+\.(html|js|css|woff2|webp|txt)$/.test(b)))return sendFile(res,output+'/'+a+'/'+(b||'index.html'))
res.writeHead(404);res.end();return
}
check(req.method==='POST'&&req.headers['x-forma']==='studio')
let chunks=[],size=0
for await(const chunk of req){size+=chunk.length;requireValue(size<maxZip,'Upload must be under 65 MB.');chunks.push(chunk)}
let raw=Buffer.concat(chunks)
let payload=['image','import'].includes(b)?{}:JSON.parse(raw.toString())
const json=v=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(v))}
if(b==='list')return json({sites:sites.map(({slug,id,name})=>({slug,id,name})),work,clients:ids().map(k=>{let {client,projectId,modified,id}=read(dir('Clients',k,'project.json'));return {client,projectId,modified,id}}).sort((x,y)=>y.modified.localeCompare(x.modified))})
if(b==='new'){check(sites[payload.id]);return json(create(config(payload.id),payload.client))}
if(b==='import'){
let bytes=0
let z=unzipSync(raw,{filter:x=>{check((bytes+=x.originalSize)<maxTotal);return x.name==='site.json'||media(x.name)}})
let c=validate(JSON.parse(strFromU8(z['site.json'])))
for(const name of attachments(c)){
 check(z[name]?.length<maxImage)
 const image=sharp(z[name],{limitInputPixels:40e6})
 check((await image.metadata()).format==='webp')
 await image.stats()
}
return json(create(c,c.client+' · copy',null,z))
}
let id=u.searchParams.get('id');check(uid(id))
let project=dir('Clients',id,'project.json'),c=read(project),assets=dir('Clients',id,'media')
if(['export','snapshot','preview','save'].includes(b)&&payload.revision!==c.revision){
 res.statusCode=409;return json({error:'This project changed in another tab. Save a separate copy or reopen the project.'})
}
if(b==='recover'){check(payload.id===c.id&&payload.projectId===id&&attachments(payload).every(n=>has(path.join(assets,n))));return json(create(validate(payload),payload.client+' · recovered',id))}
if(b==='open')return json(c)
if(b==='duplicate')return json(create(c,payload.client||c.client+' · copy',id))
if(b==='image'){
const name='upload-'+randomUUID()+'.webp'
let pipe=sharp(raw,{limitInputPixels:40e6}).rotate()
check(['png','jpeg','webp'].includes((await pipe.metadata()).format))
if(u.searchParams.get('crop')==='square')pipe=pipe.resize(1100,1100,{fit:'cover'})
else pipe=pipe.resize(1920,1800,{fit:'inside',withoutEnlargement:true})
const data=await pipe.webp({quality:85}).toBuffer();requireValue(data.length<maxImage,'Use a smaller photo.');fs.writeFileSync(path.join(assets,name),data);return json(name)
}
if(b==='versions')return json(files(dir('Backups',id)).sort().reverse())
if(b==='snapshot'){archive(c,id,true);return json(true)}
if(b==='restore'){check(/^(auto|saved)-[0-9a-f-]+\.json$/.test(payload.version));return json(create(read(dir('Backups',id,payload.version)),c.client+' · restored',id))}
if(b==='save'){
let v=validate(payload)
if(v.revision!==c.revision)throw Error('This project changed in another tab. Reopen before editing.')
check(v.projectId===id&&v.id===c.id&&attachments(v).every(n=>has(path.join(assets,n))))
v.siteKey=c.siteKey||randomUUID();v.delivery=false;archive(c,id);v.revision++;v.modified=new Date().toISOString();write(project,v);return json({revision:v.revision,modified:v.modified})
}
if(b==='preview'){
let {page,lang}=payload;check(langs.includes(lang)&&pages(c).includes(page))
if(next)c.delivery=c.id>0&&payload.delivery===true
let html=render(c,lang,page,await import('./brands/'+c.slug+'/art.mjs'))
return json(html.replace('<head>','<head><base href="/'+(c.delivery?'delivery':'draft')+'/'+id+'/">'))
}
if(b==='export'){
let pack={},out=dir('Exports',id,Date.now()+'-'+randomUUID())
if(payload.website){
validate(c)
if(payload.delivery)delivery(c,payload.reviewed)
await buildSite({...c,delivery:!!payload.delivery},out,assets)
for(let name of files(out))pack[name]=fs.readFileSync(path.join(out,name))
for(let k of Object.keys(pack).filter(n=>n.endsWith('.html')))for(let [,v] of pack[k].toString().matchAll(/(?:src|href)="([^"]+)"/g))if(/^[\w-]+\.(webp|html|js|css)$/.test(v.split('?')[0]))check(pack[v.split('?')[0]])
}else{
pack['site.json']=strToU8(JSON.stringify(c,null,2))
let total=pack['site.json'].length
for(let name of attachments(c)){
 const file=path.join(assets,name),size=fs.statSync(file).size
 requireValue(size<maxImage&&(total+=size)<maxTotal,'Reduce media before backup. Images must be under 10 MB and project data under 100 MB.')
 pack[name]=fs.readFileSync(file)
}
requireValue(total<maxTotal,'Project data must be under 100 MB.')
}
const bytes=zipSync(pack,{level:2})
requireValue(payload.website||bytes.length<maxZip,'Project ZIP exceeds the 65 MB import limit. Reduce media before export.')
res.setHeader('Content-Type','application/zip');return res.end(bytes)
}
throw Error('Unknown action')
}catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.message}))}
})
const url=origin+(process.argv.includes('--edit')?'/studio/':'/00-Studio-Forma/')
const open=()=>{console.log(url);if(process.argv.includes('--open'))execFile('explorer.exe',[url],()=>{})}
server.on('error',async e=>{if(e.code!=='EADDRINUSE')throw e;const r=await fetch(origin+'/studio/');if(!(await r.text()).includes('Forma Studio Manager'))throw e;open()})
server.listen(port,'127.0.0.1',open)
