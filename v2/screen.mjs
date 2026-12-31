export function screen(x){
let {art,c,l,p,head,go,link,words,label,sector,brand,name,list,act,title,intro,t,e,icon,arrow,more,fav,cta,home,idx,it,img,money,custom,main,styleNames}=x
const {id,items}=c,a=!id,caption=t(art.theme.caption),pad=n=>String(n).padStart(2,'0')
const nav=art.theme.nav
if(!a){
const map={M:['list','about','contact'],G:['list','demo','contact'],H:['list','about','faq'],B:['list','saved','about'],Y:['list','about','contact'],K:['list','demo','about'],E:['list','about']}
head=head.replace(/<nav id="nav">.*?<\/nav>/,()=>`<nav id="nav">${(c.delivery?map.M:map[nav]||map.M).map(k=>go(k)).join('')}</nav>`)
}
const pic=(src,alt='',cls='',lazy=true)=>`<img src="${e(src)}" class="${cls}" alt="${alt}" ${lazy?'loading="lazy"':'fetchpriority="high"'}>`
const choice=(o,i)=>`<a class="jacket j${i%6}" href="${link('item'+i)}"><small>${t(o.group)}</small><b>${t(o.name)}</b><span>${t(o.spec)}</span></a>`
const tile=(o,i)=>{
let title=t(o.name),text=a?t(o.sector):t(o.group),tag=a?t(styleNames[o.style]):money(o.price)||t(o.spec)
return `<article class="tile" data-card="${i}" data-style="${o.style||0}" data-group="${text}"><div class="tilepic">${id===3?choice(o,i):go('item'+i,a?`<img src="shot${i+1}.webp" srcset="mini${i+1}.webp 480w, shot${i+1}.webp 1024w" sizes="(max-width:700px) 92vw, 44vw" alt="${title}" loading="lazy">`:pic(o.image,title))}${fav(i)}</div><div class="line"><span class="ref">${pad(i+1)}</span><div><small>${text}</small>${go('item'+i,title,'entry')}<small>${!a&&o.price?t(o.spec):''}</small></div><span>${tag}</span>${go('item'+i,more+'<span class="sr">'+title+'</span>')}</div></article>`}
const tabs=`<div class="filters"><div class="tabs">${(a?['All/Tous/الكل',...styleNames]:['All/Tout/الكل',words.saved]).map((s,i)=>`<button data-tab="${i-1}" aria-pressed="${!i}">${t(s)}</button>`).join('')}</div>${!a?`<select id="category" aria-label="${list}"><option value="">${list}</option>${[...new Set(items.map(o=>t(o.group)))].map(v=>`<option>${v}</option>`).join('')}</select>`:''}<label class="search">${icon('search')}<input type="search" placeholder="${t('Search/Rechercher/بحث')}" aria-label="${t('Search/Rechercher/بحث')}"></label><button class="view" aria-label="${t('Layout/Affichage/عرض')}">${icon('line')}</button></div>`
const collection=(all=false)=>`<section class="collection"><div class="sectionTitle"><h2>${p==='saved'?label:all?list:caption} <sup>${items.length}</sup></h2>${all?'':go('list',list+arrow,'textlink')}</div>${all?tabs:''}<div class="tiles cards">${(all?items:items.slice(0,id===3?5:4)).map(tile).join('')}</div><p id="empty" hidden>${t('No results/Aucun résultat/لا توجد نتائج')}</p></section>`
const journal=c.pages.length?`<section class="journal"><h2>${t(id===3?'Events/Événements/الفعاليات':id===2?'Services/Services/خدمات':'Journal/Journal/مجلة')}</h2>${c.pages.map((s,i)=>go('page'+i,pad(i+1)+' &nbsp; '+t(s.title)+more,'row')).join('')}</section>`:''
const navlinks=items.slice(0,3).map((o,i)=>go('item'+i,'<span>'+pad(i+1)+'</span> '+t(o.name)+more,'row')).join('')
if(home&&a){
let deck=[11,1,8,14,22].map((n,k)=>{const o=items[n-1];return `<a class="film" href="${link('item'+(n-1))}" ${k?'hidden':''}>${pic('film'+n+'.webp',e(o.name),'',!!k)}<span class="filmcap"><small>${pad(k+1)} / 05 &nbsp; · &nbsp; ${t(o.sector)}</small><b>${e(o.name)} ${more}</b></span></a>`}).join('')
main=`<section class="mast"><div class="mastline"><h1>${title}</h1><div><b class="aster">✳</b><p>${intro}</p>${go('list',act+arrow,'textlink')}</div></div><div class="films">${deck}<div class="controls"><button data-film="-1" aria-label="${t('Previous/Précédent/السابق')}">${icon('left')}</button><button data-film="1" aria-label="${t('Next/Suivant/التالي')}">${arrow}</button></div></div></section><div class="featureIndex">${items.map((o,i)=>go('item'+i,`<span>${pad(i+1)}</span><b>${e(o.name)}</b><em>${t(o.sector)}</em>${more}`,'indexLink')).filter((_,i)=>[0,1,3,7,10].includes(i)).join('')}</div>`+collection()
}else if(home){
let finder=c.delivery?'':custom(c,l)
const b={
P:id===17?'<div class="scene">'+img(0,sector,'fetchpriority="high"')+'</div>':pic(c.photos[0],sector,'mainpic',false),
W:pic(c.photos[1],sector,'secondary',false),Q:pic(c.photos[2],sector,'mini',false),
T:`<div class="statement"><div class="kicker">${sector}</div><h1>${title}</h1><p>${intro}</p><div class="actions">${cta}</div></div>`,
C:`<div class="edition">${caption} &nbsp; / &nbsp; ${pad(items.length)}</div>`,
F:finder,R:'<div class="links">'+navlinks+'</div>',N:`<div class="edition"><b>${caption}</b><span>01 — ${pad(items.length)}</span></div>`,
B:'<div class="bookstack">'+items.slice(0,3).map(choice).join('')+'</div>',U:img(0,sector,'class="shelfphoto"')
}
if(id===1){b.F=b.P;b.N='';b.W=''}
const blocks={intro:art.opening(b),finder:[2,3,4,7,9,20,25,28].includes(id)?'':finder,collection:collection(),feature:`<section class="essay">${img(3,sector,'loading="lazy"')}<div><small>${sector}</small><h2>${caption}</h2><p>${intro}</p>${go('about',t(words.about)+arrow,'textlink')}</div></section>`+journal}
main=c.order.map(k=>blocks[k]).join('')
}else if(p==='list'||p==='saved'){
main=`<div class="sectionLead"><small>${sector}</small><h1>${p==='list'?caption:label}</h1>${a?'':go('demo',act+arrow,'pill')}</div>`+collection(true)+journal
}else if(p.startsWith('page')){
let r=c.pages[idx]
main=`<section class="narrow"><div class="kicker">${sector}</div><h1>${t(r.title)}</h1><p>${t(r.body)}</p>${go('list',list+arrow,'textlink')}</section>`
}else if(p.startsWith('item')&&!a){
const o=it
let related=items.map((q,k)=>q.group===o.group&&k!==idx?go('item'+k,t(q.name)+arrow,'row'):'').filter(Boolean).slice(0,3).join('')
const media=id===3?choice(o,idx):pic(o.image,t(o.name),'',false)
main=`<section class="record"><div class="visual">${media}${(o.images||[]).map(f=>pic(f,t(o.name))).join('')}</div><div class="recordCopy">${go('list',icon('left')+list,'textlink')}<div class="kicker">${t(o.group)} — ${pad(idx+1)}</div><h1>${t(o.name)}</h1><h3>${t(o.spec)}</h3><p>${t(o.description)||intro}</p><h2>${money(o.price)}</h2><div class="actions"><a class="pill" href="${link('demo')}?i=${idx}">${act} ${arrow}</a>${fav(idx)}</div>${related}</div></section>`
}else if(p==='about')main+=journal+collection()
if(p==='demo'&&!a)main+=`<div id="extension"></div>`
return {main,head}
}

