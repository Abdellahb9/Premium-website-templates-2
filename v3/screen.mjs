import {screen as classic} from '../v2/screen.mjs'
import {services} from '../v2/copy.mjs'

const mark=[
 '<svg viewBox="0 0 50 40" aria-hidden="true" fill="currentColor"><path d="M0 40 13 0H24L11 40ZM15 40 28 0H39L26 40ZM30 40 38 15H49L41 40Z"/></svg>',
 '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 45Q14 25 39 6M18 26Q8 10 22 3Q27 12 18 26M23 20Q39 13 46 20Q34 29 23 20M11 35Q3 31 5 18Q15 25 11 35"/><ellipse cx="27" cy="34" rx="8" ry="5" transform="rotate(-22 27 34)"/></svg>',
 '<svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true"><rect x="13" width="14" height="40" rx="7"/><rect y="13" width="40" height="14" rx="7"/></svg>', '',
 '<svg viewBox="0 0 54 36" fill="currentColor" aria-hidden="true"><path d="M0 36 15 0H25L10 36ZM15 36 30 0H40L25 36ZM30 36 45 0H54L39 36Z"/></svg>'
]
const pad=n=>String(n).padStart(2,'0')
export const backgrounds={22:[950,2000],14:[950,2880],8:[950,2880],1:[1300,2880],11:[1300,2880]}
function sources(n){
 const sizes=backgrounds[n]
 if(!sizes)return ''
 const height=n===22?60:n===11?160:135
 return `srcset="show${n}-small.webp ${sizes[0]}w, show${n}.webp ${sizes[1]}w" sizes="max(100vw, ${height}svh)"`
}
export function screen(x){
 const {c,l,p,go,link,words,label,sector,name,list,act,title,intro,t,e,icon,arrow,more,fav,cta,home,idx,it,img,money,custom,styleNames}=x
 const {id,items}=c
 const agency=!id,meal=id===1,clinic=id===2
 const nav=agency?['list','about','services','process']:['list','about','faq','contact']
 const brand=go('home',(c.logo?`<img alt="" src="${e(c.logo)}">`:mark[id])+name,'brand')
 const head=`<header>${brand}<nav id="nav">${nav.map(k=>go(k)).join('')}</nav><div class="tools">
 ${go('saved',icon('heart')+'<span class="sr">'+t(words.saved)+'</span>')}
 <select id="language" aria-label="${t('Language/Langue/اللغة')}">${['en','fr','ar'].map(k=>`<option value="${k}" ${k===l?'selected':''}>${k.toUpperCase()}</option>`).join('')}</select>
 ${go(agency?'contact':'demo',(agency?t(words.contact):act)+more,'pill topcta')}
 <button id="burger" aria-controls="nav" aria-expanded="false" aria-label="Menu">${icon('menu')}</button></div></header>`
 const order=agency?c.sequence.map(n=>n-1):items.map((_,i)=>i)
 const group=o=>t(agency?o.sector:o.group)
 const filters=`<div class="filters"><div class="tabs">${[t('All/Tout/الكل'),...agency?styleNames.map(t):[t(words.saved)]].map((s,i)=>`<button data-tab="${i-1}" aria-pressed="${!i}">${s}</button>`).join('')}</div>
 <select id="category" aria-label="${list}"><option value="">${t(agency?'All sectors/Tous les secteurs/كل القطاعات':clinic?'All specialties/Toutes les spécialités/كل التخصصات':'All categories/Toutes les catégories/كل الفئات')}</option>${[...new Set(items.map(group))].sort().map(s=>`<option>${s}</option>`).join('')}</select>
 ${meal?'<label class="diet"><input type="checkbox" id="plant"> '+t('Plant based/Végétal/نباتي')+'</label>':''}<label class="search">${icon('search')}<input type="search" aria-label="${t('Search/Rechercher/بحث')}" placeholder="${t('Search/Rechercher/بحث')}"></label><button class="view" aria-label="${t('Layout/Affichage/عرض')}">${icon('line')}</button></div>`
 function card(i){
  const o=items[i],caption=t(o.name)
  const image=`<img src="${agency?'shot'+(i+1)+'.webp':e(o.image)}" loading="lazy" alt="${caption}">`
  return `<article class="tile" data-plant="${o.plant===true}" data-card="${i}" data-style="${o.style||0}" data-group="${group(o)}" data-edit="item${i}">
  <div class="tilepic">${go('item'+i,image)}${fav(i)}</div>
  <div class="line"><div><small>${group(o)}</small>${go('item'+i,caption,'entry')}${agency?'':`<span>${t(o.spec)}</span>`}</div>
  ${go('item'+i,(agency||clinic?'':money(o.price))+more+'<span class="sr">'+caption+'</span>','price')}</div></article>`
 }
 const all=p==='list'||p==='saved'
 const selection=all?order:agency?c.featured.slice(0,4).map(n=>n-1):order.slice(0,clinic?3:4)
 const collection=`<section class="collection" id="work" data-section="collection">
 <div class="sectionTitle"><${all?'h1':'h2'}>${all?label:agency?t('Selected work/Projets choisis/أعمال مختارة'):list} <sup>${pad(all?items.length:selection.length)}</sup></${all?'h1':'h2'}>
 ${all?'':go('list',t('View all/Tout voir/عرض الكل')+' ('+items.length+') '+arrow,'textlink')}</div>
 ${all?filters:''}<div class="cards">${selection.map(card).join('')}</div><p id="empty" hidden>${t('No results/Aucun résultat/لا توجد نتائج')}</p></section>`
 const journal=c.pages.length?`<section class="journal">${c.pages.map((s,i)=>go('page'+i,t(s.title)+more,'row')).join('')}</section>`:''
 let main=x.main
 if(home&&agency){
  const titleText=t(c.title)
  main=`<section class="stage">
  ${c.featured.map((n,k)=>`<div class="scene3" data-scene="${k}" aria-hidden="${!!k}"><img src="show${n}.webp" ${sources(n)} fetchpriority="${k?'low':'high'}" alt="${e(items[n-1].name)}"></div>`).join('')}
  <div class="headline"><h1>${titleText}<sup>✳</sup></h1>
  <div class="pitch"><p>${intro}</p>${go('list',t('Explore work/Explorer les projets/استكشف أعمالنا')+arrow,'pill')}</div></div>
  <div class="reel"><div class="filmNames">${c.featured.map((n,k)=>`<a data-caption="${k}" ${k?'hidden':''} href="${link('item'+(n-1))}"><small>${t('Featured project/Projet en vedette/مشروع مميز')}</small><strong>${e(items[n-1].name)} ${more}</strong></a>`).join('')}</div>
  <div class="timeline"><span id="current">01</span><div>${c.featured.map((n,k)=>`<button data-position="${k}" aria-pressed="${!k}" aria-label="${e(items[n-1].name)}"></button>`).join('')}</div>05</div>
  </div></section>`+collection+journal
 }else if(home){
  const text=`<div class="statement"><small data-edit="sector">${sector}</small><h1 data-edit="title">${title}</h1><p data-edit="description">${intro}</p><div class="actions">${meal?cta:go('demo',act+arrow,'pill')+go('list',list,'textlink')}</div></div>`
  const image=`<div class="cover" data-edit="photo0">${img(0,sector,'fetchpriority="high"')}</div>`
  const blocks={
   intro:`<section class="opening" data-section="intro">${text}${image}</section>`,
   finder:c.delivery?'':`<section class="finder" data-section="finder"><h2>${act}</h2>${custom(c,l)}</section>`,
   collection,
   feature:`<section class="split" data-section="feature"><div data-edit="photo1">${img(1,sector,'loading="lazy"')}</div><div><small>${t(words.about)}</small><h2 data-edit="feature">${t(c.feature||x.art.theme.caption)}</h2><p data-edit="description">${intro}</p>${go('about',t(words.about)+arrow,'textlink')}</div></section>`
  }
  main=c.order.filter(k=>!c.hidden?.includes(k)).map(k=>blocks[k]).join('')+(c.panels||[]).map((o,i)=>`<section class="split" data-edit="panel${i}">${img(o.photo,t(o.title),'loading="lazy"')}<div><h2>${t(o.title)}</h2><p>${t(o.body)}</p>${go('list',list+arrow,'textlink')}</div></section>`).join('')+journal
 }else if(all)main=collection+journal
 else if(p==='about')main+=journal+collection
 else if(p==='services'&&agency&&c.services?.length){
  main=`<section class="narrow"><h1>${label}</h1>${c.services.map(([q,r])=>`<details><summary>${t(q)}</summary><p>${t(r)}</p></details>`).join('')}</section>`
 }else if(p.startsWith('item')&&!agency){
  const details=`<div class="recordCopy">${go('list',icon('left')+list,'textlink')}<small>${group(it)}</small><h1 data-edit="item${idx}">${t(it.name)}</h1><h3>${t(it.spec)}</h3><p>${t(it.description)}</p><h2>${money(it.price)}</h2>
  <div class="actions"><a class="pill" href="${link('demo')}?i=${idx}">${act}${arrow}</a>${fav(idx)}</div></div>`
  const photos=`<div class="visual">${[it.image,...it.images||[]].map(f=>`<img alt="${t(it.name)}" src="${e(f)}">`).join('')}</div>`
  main=`<section class="record">${meal?details+photos:photos+details}</section>`
 }else if(p.startsWith('page')||p==='demo')main=classic(x).main
 if(meal&&p==='about')main+=`<section class="photos">${c.photos.map((_,i)=>img(i,sector,'loading="lazy"')).join('')}</section>`
 if(agency&&home&&c.quote)main+=`<blockquote>${t(c.quote)}</blockquote>`
 return {head,main}
}
export {services}
