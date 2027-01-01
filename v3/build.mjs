import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {sites,buildSite as generate,config as original,folder} from '../v2/build.mjs'
import {render as base,langs,pages} from '../v2/render.mjs'
import {screen,services,backgrounds} from './screen.mjs'
export {sites}
export const featured=[22,14,8,1,11]
export const modern=id=>[0,1,2,4].includes(id)
export function prepare(c){
 if(!modern(c.id))return c
 c.schema=3
 if(c.panels!=null&&(!Array.isArray(c.panels)||c.panels.length>20||!c.panels.every(x=>typeof x.title==='string'&&typeof x.body==='string'&&[0,1,2,3].includes(x.photo))))throw Error('Check custom sections')
 if(c.mobileGap!=null&&(!Number.isInteger(c.mobileGap)||c.mobileGap<20||c.mobileGap>100))throw Error('Invalid mobile spacing')
 if(c.radius!=null&&(!Number.isInteger(c.radius)||c.radius<0||c.radius>64))throw Error('Invalid button radius')
 c.pages.forEach((o,i)=>o.id??='custom-'+i)
 for(const rows of [c.items,c.pages]){
  if(new Set(rows.map(o=>o.id)).size!==rows.length||rows.some(o=>!/^[a-z0-9-]{1,80}$/i.test(o.id)))throw Error('Invalid or duplicate permanent ID')
 }
 if(!c.id){
  c.services??=structuredClone(services)
  if(!Array.isArray(c.services)||!c.services.every(x=>Array.isArray(x)&&x.length===2&&x.every(y=>typeof y==='string')))throw Error('Invalid service')
  c.featured??=featured
  c.sequence??=sites.slice(1).map(o=>o.id)
  if(![c.sequence,c.featured].every(a=>Array.isArray(a)&&a.every(n=>Number.isInteger(n)&&n>0&&n<=40)&&new Set(a).size===a.length)||c.sequence.length!==40||c.featured.length!==5)throw Error('Choose five different projects')
 }
 if(c.hidden&&!c.hidden.every(k=>c.order.includes(k)&&k!=='intro'))throw Error('Invalid section')
 if(c.gap!=null&&(!Number.isInteger(c.gap)||c.gap<20||c.gap>160))throw Error('Invalid spacing')
 return c
}
export function config(id){
 const c=original(id)
 if(id===0)Object.assign(c,{list:'Work/Projets/أعمالنا',description:'Independent design studio crafting identities and digital experiences./Studio indépendant de création d’identités et d’expériences numériques./استوديو مستقل لتصميم الهويات والتجارب الرقمية.'})
 if(id===1){
  c.items.forEach((o,i)=>{o.plant=[0,1,2,3,4,16,18].includes(i)})
  c.panels=[{title:'From the kitchen/En cuisine/من المطبخ',body:'Our chef builds each menu around the morning market. A crate of ripe tomatoes becomes a chilled soup, a bright salad or the base of a slow sauce./Notre chef compose la carte au marché du matin. Une cagette de tomates mûres devient un gaspacho, une salade ou une sauce mijotée./يختار طاهينا مكونات القائمة من سوق الصباح. تتحول الطماطم الناضجة إلى حساء بارد أو سلطة أو صلصة مطهوة على مهل.',photo:2}]
 }
 if(id===1)Object.assign(c,{bg:'#faf6eb',ink:'#273722',accent:'#37472a',photos:['566566.webp','941861.webp','1.webp','2.webp']})
 if(id===2)Object.assign(c,{photos:['6749777.webp','1.webp','2.webp','3.webp'],list:'Our doctors/Nos médecins/أطباؤنا'})
 if(id===4)Object.assign(c,{photos:['0.webp','1.webp','2.webp','3.webp'],accent:'#ffb324'})
 return prepare(c)
}
function stable(c,p){
 if(p.startsWith('item'))return 'entry-'+c.items[+p.slice(4)].id
 if(p.startsWith('page'))return 'story-'+c.pages[+p.slice(4)].id
 return p
}
export function resolveRoute(c,k){
 if(k.startsWith('entry-'))return 'item'+c.items.findIndex(x=>String(x.id)===k.slice(6))
 if(k.startsWith('story-'))return 'page'+c.pages.findIndex(x=>x.id===k.slice(6))
 return k
}
export function render(c,l,p,art){
 if(!modern(c.id))return base(c,l,p,art)
 const html=base(c,l,p,{...art,screen,theme:{...art.theme,css:'',mark:'',caption:c.sector}})
 return html.replace(/(href="(?:en|fr|ar)-)((?:page|item)\d+)\.html/g,(_,prefix,route)=>prefix+stable(c,route)+'.html')
 .replace('<body class="','<body class="v3 '+(c.motion===false?'still ':'')+(c.compact?'compact ':''))
 .replace('style="--override:',`style="--gap:${c.gap||84}px;--mobile-gap:${c.mobileGap||48}px;${c.radius!=null?'--radius:'+c.radius+'px;':''}--override:`)
}
// Cache the original credited photos at presentation size in the static bundle.
const photoIds={22:2387873,14:7679720,8:417273,1:566566,11:120049}
const cacheFile=n=>'v3/backgrounds/show'+n+'-'+photoIds[n]+'.webp'
async function cacheBackground(n){
 const dest=cacheFile(n)
 if(!photoIds[n]||fs.existsSync(dest))return
 const id=photoIds[n]
 const url='https://images.pexels.com/photos/'+id+'/pexels-photo-'+id+'.jpeg?auto=compress&cs=tinysrgb&w=2880&quality=89&fm=webp'
 try{
  const response=await fetch(url,{signal:AbortSignal.timeout(20000)})
  if(!response.ok)throw Error('HTTP '+response.status)
  const bytes=Buffer.from(await response.arrayBuffer())
  if(bytes.toString('ascii',8,12)!=='WEBP'||bytes.length<50000)throw Error('Invalid image')
  fs.mkdirSync('v3/backgrounds',{recursive:true})
  fs.writeFileSync(dest,bytes)
  console.log('Cached background',n,bytes.length)
 }catch(error){
  console.warn('Using bundled fallback for background',n,error.message)
 }
}
export function scene(n,small=false){
 if(backgrounds[n]&&!small&&fs.existsSync(cacheFile(n)))return cacheFile(n)
 const src=({22:'3.webp',8:'1.webp',14:'3.webp'})[n]||config(n).photos[0]
 return (fs.existsSync(folder(n)+'/'+src)?folder(n):sites[n].slug+'/public')+'/'+src
}
export async function buildSite(c,out,media){
 prepare(c)
 await generate(c,out,media,render)
 if(!modern(c.id))return
 const file=f=>path.join(out,f)
 fs.copyFileSync('v3/site.css',file('site.css'))
 fs.appendFileSync(file('app.js'),'\n;'+fs.readFileSync('v3/client.js','utf8'))
 for(const l of langs)for(const p of pages(c))if(stable(c,p)!==p)fs.copyFileSync(file(l+'-'+p+'.html'),file(l+'-'+stable(c,p)+'.html'))
 if(!c.id){
  await Promise.all(c.featured.map(cacheBackground))
  for(const n of c.featured){
   fs.copyFileSync(scene(n),file('show'+n+'.webp'))
   if(backgrounds[n])fs.copyFileSync(scene(n,true),file('show'+n+'-small.webp'))
  }
  for(const n of [1,2,4])for(const k of ['shot','mini']){
   const src='v3/shots/'+k+n+'.webp'
   if(fs.existsSync(src))fs.copyFileSync(src,file(k+n+'.webp'))
  }
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const out='published-v3'
 for(const {id,slug} of sites)if(!process.argv.includes('--focus')||modern(id))await buildSite(config(id),out+'/'+slug)
 fs.writeFileSync(out+'/index.html','<!doctype html><html lang="en"><title>Studio Forma</title><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=./00-Studio-Forma/index.html"><a href="./00-Studio-Forma/index.html">Studio Forma</a></html>')
 console.log('Built Version 3')
}
