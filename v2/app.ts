import {icon,esc,tr,path} from './render.mjs'
const $=(s:string)=>document.querySelector<any>(s),all=(s:string)=>Array.from(document.querySelectorAll<any>(s))
const {c,l,p}=JSON.parse($('#data').textContent),t=(x:string)=>esc(tr(x,l)),key='forma-v2/'+(c.projectId||c.slug)+'/'
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(key+k)??'null')??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(key+k,JSON.stringify(v))}catch{}}
const fav=new Set<number>(read('saved',[])),m=c.mode,items=c.items,fmt=new Intl.NumberFormat(l,{style:'currency',currency:c.currency}),money=n=>fmt.format(n)
if(location.pathname.endsWith('/')||location.pathname.endsWith('index.html')){const preferred=read('lang',l);if(['en','fr','ar'].includes(preferred)&&preferred!==l)location.replace(path(preferred,'home'))}
$('#language').onchange=e=>{save('lang',e.target.value);location.href=path(e.target.value,p)+location.search}
$('#burger').onclick=e=>e.currentTarget.setAttribute('aria-expanded',$('#nav').classList.toggle('open'))
if($('#theme')){
document.body.classList.toggle('dark',read('dark',false))
$('#theme').onclick=()=>save('dark',document.body.classList.toggle('dark'))
}
let pos=0
for(const b of all('[data-step]'))b.onclick=()=>{
pos=(pos+Number(b.dataset.step)+4)%4;$('#heroimage').src=c.photos[pos];$('#counter').textContent='0'+(pos+1)+' / 04'
}
let tab=-1
function filter(){
let n=0
const q=($('.search input')?.value||'').toLowerCase().trim()
for(const node of all('[data-card]')){
const i=+node.dataset.card
node.hidden=!((!$('#category')||!$('#category').value||node.dataset.group===$('#category').value)&&node.textContent.toLowerCase().includes(q)&&(p!=='saved'||fav.has(i))&&(tab<0||(c.id?fav.has(i):+node.dataset.style===tab)))
if(!node.hidden)n++
}
if($('#empty'))$('#empty').hidden=n!==0
for(const b of all('[data-save]'))b.setAttribute('aria-pressed',fav.has(+b.dataset.save))
}
for(const b of all('[data-save]'))b.onclick=()=>{const i=+b.dataset.save;fav.has(i)?fav.delete(i):fav.add(i);save('saved',[...fav]);filter()}
filter()
for(const b of all('[data-tab]'))b.onclick=()=>{tab=+b.dataset.tab;for(const x of all('[data-tab]'))x.setAttribute('aria-pressed',x===b);filter()}
if($('.search input')){
$('.search input').oninput=filter
$('.view').onclick=e=>{let r=$('.cards').classList.toggle('rows');e.currentTarget.setAttribute('aria-pressed',r);e.currentTarget.innerHTML=icon(r?'grid':'line')}
}
if($('.frame')){
let w=1440
function size(){const s=Math.min(1,$('.frame').clientWidth/w),i=$('iframe');i.style.cssText='width:'+w+'px;height:'+($('.frame').clientHeight/s)+'px;transform:translateX(-50%) scale('+s+')'}
for(const b of all('[data-size]'))b.onclick=()=>{w=+b.dataset.size;for(const x of all('[data-size]'))x.setAttribute('aria-pressed',x===b);size()}
addEventListener('resize',size);size()
}
const root=$('#widget')
if(root)demo()
function demo(){
let i=Number(new URLSearchParams(location.search).get('i'))||0;if(!items[i])i=0
const names=items.map(x=>x.name),price=j=>items[j].price,product=$('#product'),show=()=>product.src=items[i]?.image||c.photos[0],yes='Confirm preview/Confirmer la démo/تأكيد المعاينة',done='Preview complete. No information was sent./Simulation terminée. Aucune donnée envoyée./اكتملت المعاينة ولم تُرسل أي معلومات.',total='Total/Total/الإجمالي',qty='Quantity/Quantité/الكمية',day='Date/Date/التاريخ',choose='Choose/Choisir/اختر'
const opt=(k,label,arr,v=0)=>`<label>${t(label)}<select id="${k}">${arr.map((x,j)=>`<option value="${j}" ${j===v?'selected':''}>${t(x)}</option>`).join('')}</select></label>`
const num=(k,label,v,max=9999,min=1)=>`<label>${t(label)}<input type="number" id="${k}" value="${v}" min="${min}" max="${max}" required></label>`
const select=opt('pick',c.list,names,i),btn=(k,l)=>`<button type="button" id="${k}">${t(l)}</button>`,out='<output aria-live="polite"></output>',result=x=>$('output').textContent=x,val=k=>Number($('#'+k)?.value)||0
const form=(html,change,submit=true)=>{
root.innerHTML=`<form>${html}${out}${submit?`<button class="pill">${t(yes)} ${icon('arrow')}</button>`:''}<p role="status"></p></form>`
let update=()=>{if($('#pick'))i=val('pick');show();$('[role=status]').textContent='';change()}
$('form').oninput=update;$('form').onsubmit=e=>{e.preventDefault();if(submit)$('[role=status]').textContent=tr(done,l)};update()
}
show()
if(['visit','table','stay','rental','desk'].includes(m)){
const date=(k,s)=>`<label>${t(s)}<input id="${k}" type="date" required min="${new Date().toISOString().slice(0,10)}"></label>`
let span=['stay','rental'].includes(m)
form((m==='table'?num('people','Guests/Personnes/الضيوف',2,12):select)+date('start',day)+(span?date('end','Until/Jusqu’au/إلى'):opt('time','Time/Heure/الوقت',m==='table'?['12:30','18:00','19:30','21:00']:['09:00','11:30','14:30','16:00']))+(m==='desk'?opt('desk','Seat/Place/المقعد',['A1','A2','B1','B4']):''),()=>{
if(span){let days=($('#end').valueAsNumber-$('#start').valueAsNumber)/86400000;$('#end').min=$('#start').value;$('#end').setCustomValidity(days<=0?tr('Choose a later date/Choisissez une date ultérieure/اختر تاريخاً لاحقاً',l):'');result(days>0?days+' × '+money(price(i))+' = '+money(days*price(i)):'')}
else result((m==='table'?val('people')+' × ':'')+$('#time').selectedOptions[0].textContent+(m!=='table'&&price(i)?' · '+money(price(i)):''))
});return
}
if(['shop','parts','device','bouquet','cake','print'].includes(m)){
let cart=read('cart',[])
const variants=({13:['Espresso','Filter/Filtre/فلتر'],14:['S','M','L','XL'],10:['Oak/Chêne/بلوط','Walnut/Noyer/جوز'],26:['Cream/Crème/كريمة','Fruit/Fruits/فاكهة'],34:['Matte/Mat/مطفي','Gloss/Brillant/لامع'],39:['White paper/Papier blanc/ورق أبيض','Kraft'],40:['S','M','L']})[c.id]
let fit=m==='parts'?opt('year','Year/Année/السنة',['2024','2023','2022'])+opt('make','Make/Marque/الشركة',['Orion','Vela'])+opt('model','Model/Modèle/الطراز',['S','XL'])+'<small id="fit"></small>':''
const comparison=m==='device'?items.map((o,j)=>`<div class="row">${t(o.name)} <b>${c.id===23?(5+15*j):(120+55*j)} W · ${money(o.price)}</b></div>`).join(''):''
root.innerHTML=fit+comparison+select+(variants?opt('variant',c.list,variants):'')+(m==='print'?opt('format','Format/Format/المقاس',['A5','A4','A3']):'')+num('qty',m==='cake'?'Servings/Parts/الحصص':qty,1,999)+btn('add','Add to bag/Ajouter au panier/أضف للسلة')+'<div id="cart"></div>'+out+btn('pay','Preview checkout/Simuler le paiement/معاينة الدفع')+'<p role="status"></p>'
function display(){
save('cart',cart);$('#pay').hidden=!cart.length
$('#cart').innerHTML=cart.map((x,k)=>`<div class="row"><span>${t(names[x.id])} ${esc(x.variant)} · ${money(x.unit*x.n)}</span><span><button data-index="${k}" data-n="-1">−</button> ${x.n} <button data-index="${k}" data-n="1">+</button></span></div>`).join('')
result(tr(total,l)+' · '+money(cart.reduce((a,x)=>a+x.unit*x.n,0)))
for(const b of all('[data-index]'))b.onclick=()=>{cart[+b.dataset.index].n+=+b.dataset.n;cart=cart.filter(x=>x.n>0);display()}
}
function match(){
if(fit){const model=['Orion','Vela'][val('make')]+' '+['S','XL'][val('model')];for(let o of $('#pick').options)o.disabled=!items[+o.value].spec.includes(model)||(!items[+o.value].spec.includes('–')&&!items[+o.value].spec.includes(String(2024-val('year'))));let k=Array.from<any>($('#pick').options).find(o=>!o.disabled)?.index??0
$('#add').disabled=!Array.from<any>($('#pick').options).some(o=>!o.disabled);if($('#pick').selectedOptions[0].disabled)$('#pick').value=String(k)
$('#fit').textContent=$('#add').disabled?tr('No compatible items/Aucun article compatible/لا توجد قطع متوافقة',l):tr('Compatible sample parts/Pièces compatibles en démo/قطع متوافقة تجريبية',l)}
i=val('pick');show()
$('#add').textContent=tr('Add to bag/Ajouter au panier/أضف للسلة',l)+' · '+money(price(i)*(1+val('format'))*val('qty'))
}
root.oninput=match;match()
$('#add').onclick=()=>{if(!$('#qty').reportValidity())return
let variant=all('#widget select:not(#pick)').map(s=>s.selectedOptions[0].textContent).join(' ')
let row=cart.find(x=>x.id===i&&x.variant===variant)
if(row)row.n+=val('qty');else cart.push({id:i,n:val('qty'),unit:price(i)*(1+val('format')),variant})
$('[role=status]').textContent='';display()}
$('#pay').onclick=()=>{if(cart.length){$('[role=status]').textContent=tr(done,l);cart=[];display()}};display();return
}
if(m==='before'){
product.parentElement.style.position='relative';product.insertAdjacentHTML('afterend','<img id="after" style="position:absolute;inset:0;width:100%" alt="">')
form(select+'<label>'+t('Concept A → B/Ambiance A → B/التصميم الأول ← الثاني')+'<input type="range" id="cut" value="50"></label>',()=>{$('#after').src=c.photos[0];$('#after').style.clipPath='inset(0 0 0 '+val('cut')+'%)';result(val('cut')+'%')},false);return
}
if(m==='tour'){
form(select+btn('next','Next/Suivant/التالي'),()=>result((i+1)+' / '+names.length),false)
$('#next').onclick=()=>{$('#pick').value=String((i+1)%names.length);$('form').oninput()};return
}
if(m==='home'){
form(num('budget','Budget/Budget/الميزانية',800000,99999999)+'<div id="homes"></div>',()=>{let n=0;$('#homes').innerHTML=items.map((x,j)=>{if(x.price>val('budget'))return '';n++;return `<a class="row" href="${path(l,'item'+j)}">${t(x.name)} · ${money(x.price)}</a>`}).join('');result(n+' · '+tr(c.list,l))},false);return
}
if(['plan','read','learn','machine','class'].includes(m)){
const learning=m==='learn',tasks=names
const picked=read('picked',[])
form(tasks.map((x,j)=>`<label class="check"><input type="checkbox" value="${j}" ${(m==='read'?fav.has(j):picked.includes(j))?'checked':''}>${t(x)} ${m==='machine'?(8+j)+' t · ':''}${price(j)&&!learning?money(price(j)):''}</label>`).join(''),()=>{
const ids=all('#widget input:checked').map(x=>+x.value);save(m==='read'?'saved':'picked',ids);result(learning?Math.round(ids.length/tasks.length*100)+'%':ids.length+' / '+tasks.length+(price(0)?' · '+money(ids.reduce((s,j)=>s+price(j),0)):''))
},false)
root.onchange=e=>{i=+e.target.value;show()};return
}
if(m==='car'){
form(select+opt('paint','Finish/Finition/اللون',['Silver/Argent/فضي','Blue/Bleu/أزرق','Gold/Or/ذهبي'])+opt('pack','Package/Pack/الحزمة',['Standard/Standard/قياسي','Sport','Pro']),()=>{product.style.filter=['grayscale(1)','sepia(.6) hue-rotate(170deg) saturate(2)','sepia(.75)'][val('paint')];result(money(price(i)+val('paint')*850+val('pack')*3400))});return
}
if(m==='freight'){
form(select+num('kg','Weight (kg)/Poids (kg)/الوزن بالكيلوغرام',10)+'<label>'+t('Demo tracking code/Code de suivi démo/رمز تتبع تجريبي')+' · AX42<input id="track" value="AX42"></label>',()=>result(money(price(i)*val('kg'))+' · '+tr($('#track').value==='AX42'?'In transit/En transit/قيد النقل':'Unknown code/Code inconnu/رمز غير معروف',l)),false);return
}
if(m==='solar'){
form(select+num('sun','Sun hours per day/Heures de soleil par jour/ساعات الشمس يومياً',5,24)+num('rate',c.currency+' × 0.01 · kWh',20,999),()=>result(money(([3,6,12][i%3])*val('sun')*365*.8*val('rate')/100)+' · '+tr('per year at 80% output/par an à 80 % de rendement/سنوياً عند كفاءة ٨٠٪',l)),false);return
}
form(select+num('units',m==='area'?'m²':'Users/Utilisateurs/المستخدمون',10,100000),()=>result(money(price(i))+' × '+val('units')+' = '+money(price(i)*val('units'))))
}

import {motion} from './motion'
motion(c,p)
if($('#category'))$('#category').onchange=filter
import {start} from './interact'
start(c,p,l)
import {experiences} from './experiences'
experiences(c,l,p)
