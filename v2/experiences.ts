export function experiences(c,l,p){
const $=s=>document.querySelector(s)
const t=s=>s.split('/')[['en','fr','ar'].indexOf(l)]||s.split('/')[0]
const el=(tag,parent,txt='')=>{let e=document.createElement(tag);e.textContent=txt;parent.append(e);return e}
const root=$('#extension')
const id=c.id
if(!id&&['home','list','saved'].includes(p)){
let section=el('div',$('.collection'))
section.className='comparison'
let toggle=el('button',section,t('Compare favorites/Comparer les favoris/قارن المفضلة'))
let panel=el('div',section)
toggle.className='pill'
toggle.onclick=()=>{
if(panel.childElementCount){panel.replaceChildren();return}
let saved=[...document.querySelectorAll<HTMLElement>('[data-card]')].filter(a=>a.querySelector('[aria-pressed=true]'))
if(saved.length<2){el('p',panel,t('Save two designs using the hearts./Ajoutez deux favoris avec les cœurs./احفظ تصميمين باستخدام القلب.'));return}
for(let tile of saved.slice(0,2)){let a=el('a',panel);a.href=tile.querySelector<HTMLAnchorElement>('.entry').href;a.append(tile.querySelector('img').cloneNode(true));el('h3',a,tile.querySelector('.entry').textContent)}
}
$('.filters')?.after(section)
}
if(!root)return
const title=s=>el('h2',root,t(s))
function choices(parent,labels,onPick){
let bar=el('div',parent);bar.className='segments'
labels.forEach((n,i)=>{let b=el('button',bar,t(n));b.onclick=()=>{for(let x of bar.children)x.setAttribute('aria-pressed',String(b===x));onPick(i)};b.setAttribute('aria-pressed',String(i===0))})
return bar
}
if([6,8,24,27,35].includes(id)){
title('Explore the plan/Découvrir le plan/استكشف المخطط')
let outer=el('div',root);outer.className='blueprint'
let labels=id===35?['Terrace/Terrasse/شرفة','Water/Eau/مياه','Trees/Arbres/أشجار','Path/Allée/ممر']:['Living room/Salon/غرفة الجلوس','Studio/Atelier/استوديو','Entrance/Hall/مدخل','Courtyard/Patio/فناء']
const image=el('img',outer);image.alt=t(labels[0]);image.src=c.photos[0]
let bar=choices(outer,labels,i=>{image.src=c.photos[i];image.alt=t(labels[i])});outer.prepend(bar)
}
if([10,14,31,37,40,22,38,8].includes(id)){
title('Inspect the detail/Examiner les détails/عرض التفاصيل')
let big=el('button',root,t('Full screen/Plein écran/ملء الشاشة'))
let dialog=el('dialog',root);dialog.className='lightbox'
let img=el('img',dialog),i=0,caption=el('p',dialog)
let change=d=>{i=(i+d+c.items.length)%c.items.length;img.src=c.items[i].image;img.alt=t(c.items[i].name);caption.textContent=(i+1)+' / '+c.items.length+' — '+img.alt}
big.onclick=()=>{i=+($('#pick')?.value||0);change(0);dialog.showModal()}
el('button',dialog,'←').onclick=()=>change(-1);el('button',dialog,'→').onclick=()=>change(1);el('button',dialog,t('Close/Fermer/إغلاق')).onclick=()=>dialog.close()
dialog.onkeydown=e=>{if(e.key==='ArrowRight')change(1);if(e.key==='ArrowLeft')change(-1)}
}
if(id===15||id===20){
title('Route sketch/Schéma du trajet/مخطط الرحلة')
let map=el('div',root);map.className='routemap'
let redraw=()=>{
map.replaceChildren()
let names=id===15?[...document.querySelectorAll<HTMLInputElement>('#widget input:checked')].map(k=>t(c.items[+k.value].name)):[t('Origin/Départ/المنشأ'),t(c.items[+$('#pick').value].name),t('Arrival/Arrivée/الوصول')]
if(!names.length)map.textContent=t('Select stops to trace your route./Sélectionnez des étapes pour tracer le trajet./اختر محطات لرسم مسارك.')
names.forEach((n,i)=>el('span',map,(i+1)+' · '+n))
};$('#widget').addEventListener('change',redraw);redraw()
}
if([1,13,18,19,21,25,26,30,32,33,36].includes(id)){
let topics=({
1:['The kitchen/La cuisine/المطبخ','11:30 – 15:00|18:00 – 22:00|12:00 – 16:00'],
13:['Brew guide/Guide de préparation/دليل التحضير','18 g · 36 ml · 30 s|15 g · 250 ml · 3 min|60 g · 1 L · 12 h'],
18:['Ritual length/Durée/المدة','30 min|45 min|75 min'],
19:['Campus calendar/Calendrier du campus/تقويم المدرسة','09:00 · Arts/09:00 · Arts/09:00 · فنون|12:00 · Robotics/12:00 · Robotique/12:00 · روبوتات|16:00 · Sports/16:00 · Sport/16:00 · رياضة'],
21:['Panel count/Nombre de panneaux/عدد الألواح','3 kW · 8 × 375 W|6 kW · 16 × 375 W|12 kW · 32 × 375 W'],
25:['Visit times/Horaires/المواعيد','09:00|11:30|16:00'],
26:['Servings/Parts/الحصص','1–8|9–16|17–24'],30:['Order of events/Déroulé/البرنامج','14:00|17:30|19:00'],
32:['Area/Surface/المساحة','25 m²|70 m²|120 m²'],
33:['Try an exercise/Exercice/تمرين','Frame the same object from three angles./Cadrez un objet sous trois angles./صوّر نفس الشيء من ثلاث زوايا.|Describe a street without naming it./Décrivez une rue sans la nommer./صف شارعاً دون ذكر اسمه.|Choose two colors with strong contrast./Choisissez deux couleurs très contrastées./اختر لونين متباينين.'],
36:['Day passes/Accès journée/دخول يومي','08:00–12:00|13:00–17:00|08:00–19:00']
})[id]
title(topics[0])
let choicesList=({1:['Lunch/Déjeuner/غداء','Dinner/Dîner/عشاء','Weekend/Week-end/عطلة'],13:['Espresso','Filter/Filtre/تقطير','Cold brew/Infusion froide/بارد'],19:['Monday/Lundi/الإثنين','Tuesday/Mardi/الثلاثاء','Friday/Vendredi/الجمعة'],33:['Photography/Photographie/التصوير','Writing/Écriture/كتابة','Design/Design/تصميم']})[id]||['01','02','03']
let output=el('p',root);output.textContent=t(topics[1].split('|')[0])
choices(root,choicesList,j=>{output.textContent=t(topics[1].split('|')[j]);let field=({25:'#time',32:'#units',26:'#qty',21:'#pick'})[id];if(field){let control=$(field);let value=String(({25:[0,1,3],32:[25,70,120],26:[8,16,24],21:[0,1,2]})[id][j]);if(control instanceof HTMLSelectElement&&!control.options[+value])return;control.value=value;control.dispatchEvent(new Event('input',{bubbles:true}))}})
}
}
