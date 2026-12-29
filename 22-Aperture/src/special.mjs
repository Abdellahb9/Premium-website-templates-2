import {tr,esc,icon,path} from './render.mjs'
export function custom(c,l){
const t=s=>esc(tr(s,l)),i=c.id,link=k=>path(l,k)
let fields=(spec)=>spec.map(([label,key,options])=>`<label>${t(label)}<select name="${key}">${options.map((o,j)=>`<option value="${j}">${t(o)}</option>`).join('')}</select></label>`).join('')
let doctor=i===2||i===9||i===25,gear=i===4,rooms=[7,28].includes(i)
const quick=(inner,dest='demo')=>`<form class="quick" action="${link(dest)}">${inner}<button class="pill">${t('Continue/Continuer/متابعة')} ${icon('arrow')}</button></form>`
if(gear)return quick(fields([['Year/Année/السنة','year',['2024','2023','2022']],['Make/Marque/الماركة','make',['Orion','Vela']],['Model/Modèle/الطراز','model',['S','XL']]]))
if(rooms)return quick(fields([[c.list,'i',c.items.map(o=>o.name)]])+`<label>${t('From/Du/من')}<input type="date" name="start" required></label><label>${t('Until/Au/إلى')}<input type="date" name="end" required></label>`)
if(doctor)return quick(fields([[c.list,'i',c.items.map(o=>o.name)],['Time/Heure/الساعة','time',['09:00','11:30','14:30','16:00']]]))
if(i===3)return quick(`<label>${t('Find a book/Trouver un livre/ابحث عن كتاب')}<input type="search" name="q" placeholder="${t('Title or genre/Titre ou genre/العنوان أو النوع')}"></label>`,'list')
if(i===1)return quick(`<label>${t('Guests/Personnes/الأشخاص')}<input type="number" name="people" value="2" min="1" max="12"></label><label>${t('Date/Date/التاريخ')}<input type="date" name="start" required></label>`+fields([['Time/Heure/الوقت','time',['12:30','18:00','19:30','21:00']]]))
if(i===20)return quick(`<label>${t('Track a shipment/Suivre un colis/تتبع شحنة')}<input name="track" value="AX42"></label>`)
if([5,11,12,29,38].includes(i))return `<div class="rail">${c.items.map((o,k)=>`<a href="${link('demo')}?i=${k}"><small>0${k+1} / ${t(c.list)}</small>${t(o.name)} ${icon('up')}</a>`).join('')}</div>`
return ''
}
