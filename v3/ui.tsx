import React,{useState,useRef,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
const langs=['en','fr','ar']
async function request(action,body={},id='',zip=false){
const res=await fetch('/api/'+action+'?id='+id,{method:'POST',headers:{'X-Forma':'studio'},body:body instanceof File?body:JSON.stringify(body)})
if(!res.ok)throw Error((await res.json()).error)
return zip?res.blob():res.json()
}
function download(blob,name){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
const upload=(label,accept,fn)=><label className="upload">{label}<input type="file" accept={accept} onChange={e=>{let f=e.target.files?.[0];if(f)fn(f);e.target.value=''}}/></label>
const csvFields=['name','group','price','spec','description']
function csv(rows){
return csvFields.join(',')+'\r\n'+rows.map(o=>csvFields.map(k=>'"'+String(o[k]??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
}
function parse(s){
let arr=[],r=[],v='',q=false
for(let i=0;i<s.length;i++){let ch=s[i];if(ch==='"'){if(q&&s[i+1]==='"'){v+='"';i++}else q=!q}else if(!q&&(ch===','||ch==='\n')){r.push(v.trim());v='';if(ch==='\n'){arr.push(r);r=[]}}else v+=ch}
if(q)throw Error('CSV quotes are incomplete')
if(r.length||v){r.push(v.trim());arr.push(r)}
if(arr.shift()?.join(',')!==csvFields.join(','))throw Error('Use the column order in Export CSV')
return arr.filter(row=>row[0]).map(row=>{if(row.length!==5||!Number.isFinite(+row[2])||+row[2]<0)throw Error('Invalid CSV row');return {...Object.fromEntries(csvFields.map((k,i)=>[k,row[i]])),price:+row[2],id:crypto.randomUUID(),images:[],image:'0.webp'}})
}
function Manager(){
const [editing,toggle]=useState(true),[full,expand]=useState(false),[focus,highlight]=useState('')
const [delivery,deliver]=useState(false)
const [data,setData]=useState(null),[c,set]=useState(null),[status,note]=useState(''),[err,fail]=useState(''),[tab,select]=useState('Identity'),[lang,L]=useState('en'),[page,P]=useState('home'),[size,W]=useState('100%'),[html,H]=useState(''),[index,I]=useState(0),[versions,V]=useState([]),[crop,C]=useState(false),[query,Q]=useState(''),[palette,K]=useState(()=>{try{const v=JSON.parse(localStorage.getItem('forma-kits')||'[]');return Array.isArray(v)?v.filter(x=>x&&typeof x.name==='string'):[]}catch{return []}})
const state=useRef<any>({undo:[],redo:[],timer:0,dirty:false,revision:0,c:null,pending:Promise.resolve(),preview:0})
let s=state.current
async function run(fn){try{fail('');await fn()}catch(e){fail(e.message);note('Check your changes')}}
const refresh=async()=>setData(await request('list'))
useEffect(()=>{run(refresh);const unload=e=>{if(s.dirty||s.busy){e.preventDefault();e.returnValue=''}};addEventListener('beforeunload',unload);return()=>removeEventListener('beforeunload',unload)},[])
function open(o){
deliver(false);toggle(true);expand(false);highlight('');s.preview++;clearTimeout(s.timer);s.undo=[];s.redo=[];s.c=o;s.dirty=false;s.revision=o?.revision;set(o);I(0);select('Identity');P('home');L(o?.language||'en');note('');V([]);Q('');H('')
}
async function preview(o,page,lang){
let n=++s.preview
let source=await request('preview',{page,lang,revision:s.revision,delivery:s.delivery},o.projectId)
if(n===s.preview)H(source)
}
useEffect(()=>{if(c&&!s.dirty)run(()=>preview(c,page,lang))},[page,lang,c?.projectId,delivery])
s.currentPage=page;s.lang=lang;s.delivery=delivery
const modern=c&&[1,2,4].includes(c.id)
const live=editing&&modern
const frame=useRef<HTMLIFrameElement>(null)
useEffect(()=>{
 const key=e=>{
  if(!s.c)return
  if(e.key==='Escape')expand(false)
  if(!(e.metaKey||e.ctrlKey))return
  if(e.key.toLowerCase()==='s'){e.preventDefault();run(flush)}
  if(e.key.toLowerCase()==='z'&&!e.target.closest('input,textarea,[contenteditable]')){
   e.preventDefault();e.shiftKey?history('redo','undo'):history('undo','redo')
  }
 }
 window.addEventListener('keydown',key)
 return ()=>window.removeEventListener('keydown',key)
},[])
function connect(){
 const doc=frame.current?.contentDocument
 if(!live||!doc||!doc.querySelector('main'))return
 const css=doc.createElement('style')
 css.textContent='[data-edit]{cursor:pointer!important}[data-edit]:hover,[data-edit].chosen{outline:2px solid #6c52f0;outline-offset:4px}[contenteditable=true]{cursor:text!important}.s1 .cover{z-index:0;opacity:.86}.s1 .statement{z-index:1}'
 doc.head.append(css)
 doc.addEventListener('click',e=>{
  const node=(e.target as Element).closest<HTMLElement>('[data-edit]')
  if(!node){if((e.target as Element).closest('a,button')){e.preventDefault();e.stopPropagation();note('Switch to Preview to follow links')}return}
  e.preventDefault();e.stopPropagation()
  doc.querySelectorAll('.chosen').forEach(x=>x.classList.remove('chosen'))
  node.classList.add('chosen')
  const key=node.dataset.edit!
  highlight(key)
  if(key.startsWith('panel')){select('Sections');return}
  if(key.startsWith('item')){select('Catalog');I(+key.slice(4));return}
  if(key.startsWith('photo')){select('Media');return}
  select('Text')
  if(node.isContentEditable)return
  node.contentEditable='plaintext-only';node.focus()
  const initial=node.textContent
  node.onblur=()=>{
   node.contentEditable='false'
   const value=node.textContent.trim()
   if(!value||initial===value){node.textContent=initial;return}
   const parts=(s.c[key]||initial).split('/')
   while(parts.length<3)parts.push('')
   parts[langs.indexOf(lang)]=value.replaceAll('/','∕')
   edit({[key]:parts.join('/')})
  }
  node.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();node.blur()}if(e.key==='Escape'){node.textContent=initial;node.blur()}}
 },true)
 doc.addEventListener('submit',e=>e.preventDefault(),true)
}
function panel(k){
 select(k);I(0);highlight('')
 if(k==='Backups')run(async()=>V(await request('versions',{},s.c.projectId)))
 P(({Catalog:'list',Contact:'contact',Services:'services'})[k]||'home')
}
function tr(value=''){const a=value.split('/');return a[langs.indexOf(lang)]||a[0]}
function jump(k){P(k);highlight('');if(k.startsWith('item')||k.startsWith('page')){select(k.startsWith('item')?'Catalog':'Pages');I(+k.slice(4))}}
async function flush(){
clearTimeout(s.timer)
s.pending=s.pending.catch(()=>{}).then(async()=>{
while(s.dirty){
let o=s.c;s.busy=true
try{
let updated=await request('save',{...o,revision:s.revision},o.projectId)
s.revision=updated.revision
if(o===s.c){s.dirty=false;note('Saved · v'+s.revision);await preview(o,s.currentPage,s.lang)}
}finally{s.busy=false}}
})
return s.pending
}
function edit(patch,record=true){
if(record){s.undo.push(s.c);s.undo=s.undo.slice(-60);s.redo=[]}
s.c={...s.c,...patch};s.dirty=true;set(s.c);note('Saving…');clearTimeout(s.timer);s.timer=setTimeout(()=>run(flush),650)
}
function history(from,to){if(!s[from].length)return;s[to].push(s.c);edit(s[from].pop(),false);P('home');I(0)}
async function back(){await flush();await refresh();open(null)}
async function create(id){
let client=prompt('Client project name',data.sites[id].name)
if(client?.trim())open(await request('new',{id,client}))
}
async function exportZip(website){
 await flush()
 const client=website&&delivery
 if(client&&modern&&c.panels?.some(o=>[o.title,o.body].some(v=>v.split('/').filter(x=>x.trim()).length!==3)))throw Error('Complete all story translations in Sections.')
 if(client&&ratio<4.5)throw Error('Increase background and text contrast to at least 4.5:1 before delivery.')
 if(client&&!confirm('Have you reviewed all translations, prices, images, sample copy and contact details? This static version directs inquiries to Contact. It does not process bookings, orders or payments.'))return
 note('Preparing ZIP…')
 const blob=await request('export',{website,delivery:client,reviewed:client,revision:s.revision},c.projectId,true)
 download(blob,c.slug+(client?'-contact':website?'-demo':'-project')+'.zip');note('Exported')
}
const notice=err&&<div role="alert" id="notice">{err} {c&&err.includes('another tab')&&<button onClick={()=>run(async()=>{clearTimeout(s.timer);open(await request('recover',s.c,c.projectId))})}>Save a separate copy</button>}</div>
if(!data)return notice||'Opening studio…'
if(!c)return <><header><b>Studio Forma <em>03</em></b><span></span><a href="/00-Studio-Forma/" target="_blank">Open portfolio ↗</a>{upload('Restore project','.zip',f=>run(async()=>open(await request('import',f))))}</header>{notice}<main><div><h1>Client workspace</h1><small>{data.work}</small><h2>Projects · {data.clients.length}</h2>
{data.clients.map(o=><article key={o.projectId}><b>{o.client}</b><span>{data.sites[o.id].name}</span><small>{new Date(o.modified).toLocaleString()}</small><button onClick={()=>run(async()=>open(await request('duplicate',{},o.projectId)))}>Duplicate</button><button onClick={()=>run(async()=>open(await request('open',{},o.projectId)))}>Open ↗</button></article>)}
{!data.clients.length&&<p>Choose a template below to make your first private copy.</p>}<h2>Start from a template</h2><label>Filter designs<input type="search" value={query} onChange={e=>Q(e.target.value)}/></label></div>
<div className="templates">{data.sites.filter(o=>o.slug.toLowerCase().includes(query.toLowerCase())).map(o=><button key={o.id} onClick={()=>run(()=>create(o.id))}><img loading="lazy" src={o.id?'/00-Studio-Forma/mini'+o.id+'.webp':'/00-Studio-Forma/show22.webp'}/><span>{o.name}</span><small>{!o.id?'Agency panel':[1,2,4].includes(o.id)?'Visual builder':'Classic editor'}</small></button>)}</div></main></>
const pages=['home','list','about','contact','saved','faq',...(c.id?['demo']:['services','process']),...c.items.map((_,i)=>'item'+i),...c.pages.map((_,i)=>'page'+i)]
const kind=tab==='Pages'?'pages':'items',list=c[kind],row=list[index]
function update(v){edit({[kind]:list.map((x,i)=>i===index?{...x,...v}:x)})}
function field(k,label,trans=false,item=false,type='text'){
let v=(item?row:c)?.[k]??'',values=String(v).split('/'),pos=langs.indexOf(lang)
let props={value:trans?values[pos]||'':v,onChange:e=>{let next=e.target.value
if(trans){while(values.length<3)values.push('');values[pos]=next.replaceAll('/','∕');next=values.join('/')}
;(item?update:edit)({[k]:type==='number'?+next:next})}}
return <label key={k} className={focus===k?'chosen':''}>{label}{trans?' · '+lang.toUpperCase():''}{['body','description'].includes(k)?<textarea {...props}/>:<input type={type} {...props}/>}</label>
}
function picture(label,file,onChange){
return <div key={label} className={focus==='photo'+c.photos.indexOf(file)?'chosen':''}>{file&&<img className="thumb" alt="" src={file.startsWith('upload-')?'/media/'+c.projectId+'/'+file:'/'+c.slug+'/'+file}/>}
{upload(label,'image/jpeg,image/png,image/webp',f=>run(async()=>onChange(await request('image',f,c.projectId+(crop?'&crop=square':'')))))}</div>
}
function move(a,b){if(!Number.isInteger(a)||a<0||a>=c.order.length||a===b||b<0||b>=c.order.length)return;let order=[...c.order];order.splice(b,0,order.splice(a,1)[0]);edit({order})}
const snap=async()=>{await flush();await request('snapshot',{revision:s.revision},c.projectId);V(await request('versions',{},c.projectId))}
const tabs=c.id?['Identity','Text','Catalog','Pages','Media','Sections','Contact','Backups']:['Identity','Featured','Catalog','Services','Text','Pages','Contact','Backups']
const brightness=hex=>{let a=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return a[0]*.2126+a[1]*.7152+a[2]*.0722}
const colors=[brightness(c.bg),brightness(c.ink)].sort((a,b)=>a-b)
const ratio=(colors[1]+.05)/(colors[0]+.05)
const missing=[c,...c.items,...c.pages].flatMap(o=>['sector','title','list','description','group','body','name','spec','action','address','hours'].filter(k=>o[k]&&o[k].includes('/')&&o[k].split('/').filter(Boolean).length!==3).map(k=>(o.name||o.title)+' · '+k))
return <><header><button onClick={()=>run(back)}>← Projects</button><b>{c.client} <em>{modern?'Builder':c.id?'Classic':'Agency'}</em></b><span role="status">{status}</span><button onClick={()=>history('undo','redo')}>Undo</button><button onClick={()=>history('redo','undo')}>Redo</button><button onClick={()=>run(flush)}>Save</button><button onClick={()=>run(()=>exportZip(false))}>Project ZIP</button>{!!c.id&&<select aria-label="Website export mode" value={delivery?'contact':'demo'} onChange={e=>deliver(e.target.value==='contact')}><option value="demo">Demo</option><option value="contact">Client · contact only</option></select>}<button className="solid" onClick={()=>run(()=>exportZip(true))}>Export website ↗</button></header>{notice}
<div className={full?'editor full':'editor'}>
<nav>{tabs.map((k,i)=><button key={k} className={tab===k?'active':''} onClick={()=>panel(k)}><small>0{i+1}</small>{k}</button>)}</nav>
<aside>
<h2>{tab}</h2>
{tab==='Featured'&&<>
<p>Choose five projects for the homepage reel. Selecting an existing feature swaps its position.</p>
{c.featured.map((id,i)=><label key={i}>Slide {i+1}<select value={id} onChange={e=>{
 const next=+e.target.value;edit({featured:c.featured.map(n=>n===id?next:n===next?id:n)})
}}>{c.items.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}</select></label>)}
{field('quote','Approved testimonial',true)}
<h3>Gallery order</h3>
{c.sequence.map((id,i)=><article key={id}>{c.items[id-1].name}<button disabled={!i} onClick={()=>{let a=[...c.sequence];a.splice(i,1);a.splice(i-1,0,id);edit({sequence:a});P('list')}}>↑</button></article>)}</>}
{tab==='Services'&&c.services.map((pair,i)=><div key={i}>{pair.map((v,j)=><label key={j}>{j?'Description':'Service'} · {lang}<textarea value={v.split('/')[langs.indexOf(lang)]||''} onChange={e=>{
 const services=structuredClone(c.services),parts=v.split('/');parts[langs.indexOf(lang)]=e.target.value.replaceAll('/','∕');services[i][j]=parts.join('/');edit({services})
}}/></label>)}</div>)}
{tab==='Identity'&&<>{field('client','Client')}{field('name','Business name')}{picture('Upload logo',c.logo,logo=>edit({logo}))}<div className="palette">{['bg','ink','accent'].map((k,i)=>field(k,['Background','Text','Accent'][i],false,false,'color'))}</div>
<label>Typeface<select value={c.typeface||0} onChange={e=>edit({typeface:+e.target.value})}>{['Original','Sans','Serif','Mono'].map((v,i)=><option key={i} value={i}>{v}</option>)}</select></label>{field('scale','Heading scale (%)',false,false,'number')}
<label>Default language<select value={c.language} onChange={e=>edit({language:e.target.value})}>{langs.map(k=><option key={k}>{k}</option>)}</select></label>{field('currency','Currency code')}
<p className={ratio<4.5?'warn':''}>Text contrast {ratio.toFixed(1)}:1 {ratio<4.5?'· Increase to 4.5:1':''}</p>
{(modern||!c.id)&&<>
<label>Section spacing · {c.gap||84}px<input type="range" min="20" max="160" value={c.gap||84} onChange={e=>edit({gap:+e.target.value})}/></label>
<label>Mobile spacing · {c.mobileGap||48}px<input type="range" min="20" max="100" value={c.mobileGap||48} onChange={e=>edit({mobileGap:+e.target.value})}/></label>
<label>Button radius<input type="range" min="0" max="64" value={c.radius??([0,2].includes(c.id)?48:3)} onChange={e=>edit({radius:+e.target.value})}/></label>
<label><input type="checkbox" checked={!!c.compact} onChange={e=>edit({compact:e.target.checked})}/> Narrow content</label>
<label><input type="checkbox" checked={c.motion!==false} onChange={e=>edit({motion:e.target.checked})}/> Enable transitions</label>
</>}
<button onClick={()=>{let kits=[...palette,{name:c.name,bg:c.bg,ink:c.ink,accent:c.accent,typeface:c.typeface||0}];try{localStorage.setItem('forma-kits',JSON.stringify(kits));K(kits)}catch{fail('Palette storage is unavailable in this browser.')}}}>Save palette</button>{palette.map(({name,...o},i)=><button key={i} onClick={()=>edit(o)}>{name}</button>)}</>}
{tab==='Text'&&<>{['sector','title','description','list','action',...(modern?['feature']:[])].map(k=>field(k,k,true))}<p>Use the language switcher above the preview to edit translations. Single names are shared until translated.</p><details><summary>Incomplete translation sets · {missing.length}</summary>{missing.map((x,i)=><p key={i}>{x}</p>)}</details></>}
{['Pages','Catalog'].includes(tab)&&<><label>Choose record<select value={index} onChange={e=>{I(+e.target.value);P((kind==='items'?'item':'page')+e.target.value)}}>{list.map((o,i)=><option key={i} value={i}>{i+1}. {(o.title||o.name||'').split('/')[0]}</option>)}</select></label>
{(c.id!==0||kind==='pages')&&<section><button onClick={()=>{let n=kind==='pages'?{id:crypto.randomUUID(),title:'New page/Nouvelle page/صفحة جديدة',body:''}:{...list[0],id:crypto.randomUUID(),name:'New item/Nouvel article/عنصر جديد',images:[]};I(list.length);edit({[kind]:[...list,n]})}}>Add record</button><button disabled={list.length<(kind==='pages'?1:2)} onClick={()=>{if(confirm('Remove this record?')){P('home');I(0);edit({[kind]:list.filter((_,i)=>i!==index)})}}}>Remove</button></section>}
{row&&(kind==='pages'?<>{field('title','Title',true,true)}{field('body','Body',true,true)}</>:<>{field('name','Name',!!c.id,true)}{c.id?<>{field('group','Category',true,true)}{field('spec','Specifications',true,true)}{c.id===1&&<label><input type="checkbox" checked={!!row.plant} onChange={e=>update({plant:e.target.checked})}/> Plant based</label>}{field('description','Description',true,true)}{field('price','Price',false,true,'number')}{picture('Replace image',row.image,image=>update({image}))}
{(row.images||[]).map((f,i)=><button key={i} onClick={()=>update({images:row.images.filter((_,j)=>i!==j)})}>Remove photo {i+1}</button>)}{picture('Add gallery image',null,image=>update({images:[...(row.images||[]),image]}))}
<button onClick={()=>{let a=prompt('Adjust all prices by percent','5');if(a&&Number.isFinite(+a)&&+a>=-100)edit({items:list.map(o=>({...o,price:Math.round(o.price*(100+Number(a)))/100}))})}}>Adjust all prices</button>
<button onClick={()=>download(new Blob([csv(list)]),'catalog.csv')}>Export CSV</button>{upload('Append CSV','.csv',f=>run(async()=>{let rows=parse(await f.text());await snap();edit({items:[...list,...rows]})}))}</>:field('url','Demo URL',false,true)}</>)}</>}
{tab==='Media'&&<><label><input type="checkbox" checked={crop} onChange={e=>C(e.target.checked)}/>Crop new images to square</label>{c.photos.map((f,i)=>picture(i?'Photo '+i:'Cover photo',f,v=>edit({photos:c.photos.map((x,j)=>i===j?v:x)})))}</>}
{tab==='Sections'&&(c.id?c.order.map((n,i)=><article key={n} draggable onDragStart={e=>e.dataTransfer.setData('text/plain',String(i))} onDragOver={e=>e.preventDefault()} onDrop={e=>move(+e.dataTransfer.getData('text/plain'),i)}><b>⠿ {n}</b>{modern&&n!=='intro'&&<button aria-label={'Toggle '+n} onClick={()=>{const hidden=c.hidden||[];edit({hidden:hidden.includes(n)?hidden.filter(k=>k!==n):[...hidden,n]})}}>{c.hidden?.includes(n)?'Show':'Hide'}</button>}<button onClick={()=>move(i,i-1)}>↑</button><button onClick={()=>move(i,i+1)}>↓</button></article>):<p>The portfolio has a fixed exhibition layout.</p>)}
{tab==='Sections'&&modern&&<>
<h3>Additional stories</h3>
<p>These sections follow the main layout. Choose a photo from Media.</p>
{(c.panels||[]).map((o,i)=>{
 const change=patch=>edit({panels:c.panels.map((x,j)=>i===j?{...x,...patch}:x)})
 return <section className={focus==='panel'+i?'chosen':''} key={i}>
 {['title','body'].map(k=><label key={k}>{k} · {lang}<textarea value={o[k].split('/')[langs.indexOf(lang)]||''} onChange={e=>{const a=o[k].split('/');a[langs.indexOf(lang)]=e.target.value.replaceAll('/','∕');change({[k]:a.join('/')})}}/></label>)}
 <label>Photo<select value={o.photo} onChange={e=>change({photo:+e.target.value})}>{c.photos.map((_,j)=><option key={j} value={j}>{j?'Photo '+j:'Cover'}</option>)}</select></label>
 <button disabled={c.panels.length>=20} onClick={()=>edit({panels:[...c.panels,{...o}]})}>Duplicate</button>
 <button onClick={()=>edit({panels:c.panels.filter((_,j)=>j!==i)})}>Remove</button></section>
})}
<button disabled={c.panels?.length>=20} onClick={()=>edit({panels:[...c.panels||[],{title:'New story/Nouvel article/قصة جديدة',body:'//',photo:2}]})}>Add section</button></>}
{tab==='Contact'&&['email','phone','whatsapp','address','hours','url'].map(k=>field(k,k,['address','hours'].includes(k)))}
{tab==='Backups'&&<div className="versions"><button onClick={()=>run(snap)}>Save snapshot</button><p>Restore any version into a new copy.</p>{versions.map(f=><button key={f} onClick={()=>run(async()=>{await flush();open(await request('restore',{version:f},c.projectId))})}>{f.split('-')[0]} · {new Date(+f.split('-')[1]).toLocaleString()}</button>)}</div>}</aside>
<div className="preview"><div className="tools">{modern&&<button className={editing?'active':''} onClick={()=>toggle(!editing)}>{editing?'Preview':'Edit'}</button>}
<select aria-label="Preview page" value={page} onChange={e=>jump(e.target.value)}>{pages.map(k=><option key={k} value={k}>{k.startsWith('item')?tr(c.items[+k.slice(4)].name):k.startsWith('page')?tr(c.pages[+k.slice(4)].title):k==='list'?tr(c.list):k==='demo'&&delivery?'Contact destination':k[0].toUpperCase()+k.slice(1)}</option>)}</select><select aria-label="Language" value={lang} onChange={e=>L(e.target.value)}>{langs.map(k=><option key={k}>{k}</option>)}</select><span/>{['100%','768px','390px'].map((k,i)=><button key={k} className={size===k?'active':''} onClick={()=>W(k)}>{['Desktop','Tablet','Mobile'][i]}</button>)}<button onClick={()=>expand(!full)}>{full?'Exit':'Expand'}</button></div><div className="canvas"><iframe ref={frame} key={String(live)} onLoad={connect} title="Live preview" style={{width:size}} srcDoc={html}/></div><div className="foot">{live?'Click a heading, photo or record to edit':'Interactive preview'} · {delivery?'Contact only':'Demo'} · {size}</div></div></div></>
}
createRoot(document.getElementById('root')).render(<Manager/>)
