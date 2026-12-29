import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import {zipSync,unzipSync,strToU8,strFromU8} from 'fflate'
import {render,pages,path,langs,tr} from './render.mjs'
const json=async url=>(await fetch(url)).json()
let original,files,library,key
async function bytes(url){let r=await fetch(url);if(!r.ok)throw Error('Missing asset '+url);return new Uint8Array(await r.arrayBuffer())}
function valid(c){
if(c.slug!==original.slug||c.id!==original.id||c.mode!==original.mode||c.items.length!==original.items.length||!langs.includes(c.language)||!/^[A-Z]{3}$/.test(c.currency)||!['bg','ink','accent'].every(k=>/^#[0-9a-f]{6}$/i.test(c[k]))||!['scale','layout','font'].every(k=>Number.isFinite(c[k]))||!c.items.every(o=>c.id?Number.isFinite(o.price):/^(https:\/\/[^\s]+\/|\.\.\/[\w-]+\/)$/.test(o.url))||![c.logo,...c.photos].every(x=>!x||/^(data:image\/(webp|png|jpeg);base64,[a-zA-Z0-9+/=]+|[\w.-]+)$/.test(x)))throw Error('Check template, images, currency and URLs. Demo URLs must end in /')
return c
}
function archive(c){
let pack=structuredClone(valid(c)),data={}
function store(x,n){
if(!x.startsWith('data:'))return x
const f=n+'.'+x.split(';')[0].split('/')[1]
data[f]=Uint8Array.from(atob(x.split(',')[1]),q=>q.charCodeAt(0));return f}
pack.logo=store(pack.logo,'brand')
pack.photos=pack.photos.map((x,i)=>store(x,'media'+i))
return {pack,data}
}
async function restore(file){
let z=unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:x=>x.originalSize<12500000})
let c=JSON.parse(strFromU8(z['site.json']))
function asset(x){
if(!x||!z[x])return x
let data=z[x],s=''
for(let i=0;i<data.length;i+=16384)s+=String.fromCharCode(...data.subarray(i,i+16384))
return 'data:image/'+x.split('.').pop()+';base64,'+btoa(s)}
c.logo=asset(c.logo);c.photos=c.photos.map(asset)
return valid(c)
}
function Editor(){
const [c,set]=useState(()=>{try{return valid(JSON.parse(localStorage.getItem(key)))}catch{return original}})
const [note,msg]=useState(''),[lang,setLang]=useState(c.language),[page,setPage]=useState('home'),[width,resize]=useState('100%')
function update(p){set(o=>({...o,...p}));msg('Unsaved preview')}
function item(i,p){let items=[...c.items];items[i]={...items[i],...p};update({items})}
function field(k,label,type='text',i=-1){
let v=(i<0?c:c.items[i])[k]??''
return <label key={k+i}>{label}<input type={type} value={v} onChange={e=>{let x=type==='number'?+e.target.value:e.target.value;if(k==='currency')x=x.toUpperCase();i<0?update({[k]:x}):item(i,{[k]:x})}}/></label>}
function upload(k){
return <label key={k}>{k<0?'Logo':k===0?'Cover photo':'Photo '+k}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{
const f=e.target.files?.[0];if(!f)return
if(f.size>8000000||!['image/jpeg','image/png','image/webp'].includes(f.type))return msg('Use a PNG, JPEG or WebP below 8 MB.')
let r=new FileReader();r.onload=()=>{if(k<0)update({logo:r.result});else{let photos=[...c.photos];photos[k]=r.result;update({photos})}};r.readAsDataURL(f)}}/></label>}
async function download(full){
try{
msg('Packaging…')
const {pack,data}=archive(c)
if(full){
for(const f of files)if(!/^\d.webp$/.test(f)||pack.photos.includes(f))data[f]=await bytes('../'+f)
for(const l of langs)for(const p of pages(pack))data[path(l,p)]=strToU8(render(pack,l,p))
data['index.html']=data[path(pack.language,'home')]
}else{
for(const f of [...pack.photos,pack.logo])if(f&&!data[f])data[f]=await bytes('../'+f)
data['site.json']=strToU8(JSON.stringify(pack,null,2))
}
const a=document.createElement('a')
a.href=URL.createObjectURL(new Blob([zipSync(data,{level:2})],{type:'application/zip'}));a.download=c.slug+(full?'-website':'-settings')+'.zip';a.click()
setTimeout(()=>URL.revokeObjectURL(a.href),30000);msg('Export ready')
}catch(e){msg(String(e))}
}
let html=''
try{html=render(valid(c),lang,page).replace('<head>','<head><base href="'+new URL('../',location.href).href+'">').replace('</head>','<style>body{--font:'+(['Display,Arab,serif','Body,Arab,sans-serif','Georgia,Arab,serif','monospace'][c.typeface||0])+'}</style></head>')}catch{}
return <><header><strong>Forma / Studio</strong><a href="../">View site</a><button onClick={()=>{try{localStorage.setItem(key,JSON.stringify(valid(c)));msg('Draft saved on this device')}catch{msg('Check fields or export a settings ZIP for larger drafts.')}}}>Save draft</button><button onClick={()=>download(false)}>Export settings</button><button className="export" onClick={()=>download(true)}>Export website ↗</button></header>
<aside>{library.length>1&&<label>Switch template<select value={c.slug} onChange={e=>location.href='../../'+e.target.value+'/editor/'}>{library.map(x=><option key={x.slug} value={x.slug}>{x.slug}</option>)}</select></label>}
<div role="status" id="status">{note}</div>
<details open><summary>Identity & colors</summary>{field('name','Business name')}{upload(-1)}{field('bg','Background','color')}{field('ink','Text','color')}{field('accent','Accent','color')}
<label>Typography<select value={c.typeface||0} onChange={e=>update({typeface:+e.target.value})}>{['Original','Sans','Serif','Mono'].map((s,i)=><option key={s} value={i}>{s}</option>)}</select></label>{field('scale','Headline size (%)','number')}</details>
<details><summary>Content & languages</summary><p>Separate English, French and Arabic with / in translated fields.</p>{field('sector','Industry')}{field('title','Headline')}{field('description','Introduction & SEO description')}{field('list','Collection label')}{field('action','Primary action')}<label>Default language<select value={c.language} onChange={e=>update({language:e.target.value})}>{langs.map(l=><option key={l}>{l}</option>)}</select></label>{field('currency','ISO currency code')}</details>
<details><summary>Images</summary>{c.photos.map((x,i)=>upload(i))}</details>
<details><summary>{c.id?'Catalog & prices':'Demo addresses'}</summary>{c.items.map((o,i)=><div key={i}>{field('name','Item '+(i+1),'text',i)}{c.id?field('price','Price','number',i):field('url','Site URL','text',i)}</div>)}</details>
<details><summary>Contact & sharing</summary>{['email','phone','whatsapp','address','hours','url'].map(x=>field(x,x==='url'?'Public URL ending in /':x))}</details>
<label>Import settings ZIP<input type="file" accept=".zip" onChange={async e=>{let file=e.target.files?.[0];if(file)try{let v=await restore(file);set(v);setLang(v.language);msg('Imported. Save to keep this draft.')}catch(e){msg('Invalid settings for this template')}}}/></label>
<button onClick={()=>{if(confirm('Reset this local draft?')){localStorage.removeItem(key);set(original);setLang(original.language);msg('Original restored')}}}>Reset template</button></aside>
<main><section><select aria-label="Page" value={page} onChange={e=>setPage(e.target.value)}>{pages(c).map(x=><option key={x}>{x}</option>)}</select><select aria-label="Preview language" value={lang} onChange={e=>setLang(e.target.value)}>{langs.map(x=><option key={x}>{x}</option>)}</select>{['100%','768px','390px'].map((x,i)=><button key={x} onClick={()=>resize(x)}>{['Desktop','Tablet','Mobile'][i]}</button>)}</section>{html?<iframe title="Preview" style={{width}} srcDoc={html}/>:<p>Check your currency code or demo URLs.</p>}</main></>
}
Promise.all([json('../config/site.json'),json('files.json'),json('library.json').catch(()=>[])]).then(([a,b,d])=>{original=a;files=b;library=d;key='draft/'+a.slug;createRoot(document.getElementById('root')).render(<Editor/>)})
