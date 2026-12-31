export function start(c,p,l){
const films=[...document.querySelectorAll<HTMLElement>('.film')]
let pos=0
for(const b of document.querySelectorAll<HTMLButtonElement>('[data-film]'))b.onclick=()=>{pos=(pos+Number(b.dataset.film)+films.length)%films.length;films.forEach((x,i)=>x.hidden=i!==pos)}
const $=s=>document.querySelector(s)
const text=s=>s.split('/')[['en','fr','ar'].indexOf(l)]||s.split('/')[0]
if(p==='list'&&$('#category')){
const key=(c.siteKey||c.slug)+'-category'
let index=0
try{index=Number(sessionStorage.getItem(key))}catch{}
if(Number.isInteger(index)&&index>=0&&index<$('#category').options.length)$('#category').selectedIndex=index
$('#category').addEventListener('change',()=>{try{sessionStorage.setItem(key,$('#category').selectedIndex)}catch{}})
$('#category').dispatchEvent(new Event('change'))
}
const root=$('#extension')
if(!root)return
const id=c.id,items=c.items
const section=(s)=>{let h=document.createElement('h2');h.textContent=text(s);root.append(h)}
const button=(s,f)=>{let b=document.createElement('button');b.textContent=text(s);b.onclick=()=>f(b);root.append(b);return b}
const node=()=>{let n=document.createElement('p');root.append(n);return n}
if([5,11,23,29,37,4,12].includes(id)){
section('Compare side by side/Comparer côte à côte/مقارنة')
let panel=document.createElement('div');panel.className='pair';root.append(panel)
for(let j=0;j<2;j++){
let column=document.createElement('div'),s=document.createElement('select'),info=document.createElement('p'),image=document.createElement('img')
s.setAttribute('aria-label',text(c.list)+' '+(j+1));items.forEach((x,k)=>s.add(new Option(text(x.name),String(k))))
s.selectedIndex=j%items.length
s.onchange=()=>{let o=items[s.selectedIndex];image.alt=text(o.name);image.src=o.image;info.textContent=text(o.spec)+' · '+o.price+' '+c.currency}
column.append(image,s,info);panel.append(column);s.dispatchEvent(new Event('change'))
}}
if(id===36){
section('Floor plan/Plan des bureaux/مخطط المكاتب')
const plan=document.createElement('div');plan.className='floor';root.append(plan)
for(let i=0;i<12;i++){let b=button(['A1','A2','B1','B4'][i%4]+' · '+['E','W','C'][Math.floor(i/4)],()=>{
for(let el of plan.children)el.setAttribute('aria-pressed',el===b?'true':'false')
$('#desk').selectedIndex=i%4;$('#pick').selectedIndex=i%items.length;$('#pick').dispatchEvent(new Event('input',{bubbles:true}))
});plan.append(b)}
}
if(id===11){
section('Interior & wheels/Intérieur et jantes/المقصورة والعجلات')
const finish=node()
let leather='',rim=''
let change=()=>{finish.textContent=leather+' · '+rim}
for(let n of ['Sand/Sable/رملي','Graphite/Graphite/غرافيت','Cognac/Caramel/عسلي'])button(n,b=>{leather=b.textContent;change()})
for(let n of ['18″','19″','20″'])button(n,b=>{rim=n;change()})
}
if([26,39,34].includes(id)){
section('Design preview/Aperçu du modèle/معاينة التصميم')
const canvas=document.createElement('canvas');canvas.width=750;canvas.height=400;canvas.style.width='100%';root.append(canvas)
const ctx=canvas.getContext('2d')
let ink='#d86651'
function draw(){
let n=Number($('#qty')?.value||1),variant=Number($('#variant')?.value||0),k=Number($('#pick')?.value||0)
ctx.fillStyle='#f3eee6';ctx.fillRect(0,0,750,400)
if(id===39){
for(let j=0;j<Math.min(n,45);j++){
let a=j*2.4,x=375+Math.cos(a)*24*Math.sqrt(j),y=155+Math.sin(a)*17*Math.sqrt(j)
ctx.strokeStyle='#476745';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(375,372);ctx.lineTo(x,y);ctx.stroke()
for(let r=0;r<7;r++){ctx.fillStyle=r===6?'#ffcc69':ink;ctx.beginPath();ctx.arc(x+(r===6?0:Math.cos(r*1.047)*19),y+(r===6?0:Math.sin(r*1.047)*19),r===6?11:16,0,7);ctx.fill()}
}
}else if(id===26){
for(let a=0;a<Math.min(3,Math.ceil(n/8));a++){
ctx.fillStyle=['#613e30','#ffda95','#c04a65','#cf9561','#eac345'][Math.floor(k/4)%5]
ctx.fillRect(190+a*36,255-a*90,370-a*72,90)
ctx.fillStyle=variant?ink:'#fffaf0';ctx.fillRect(190+a*36,255-a*90,370-a*72,18)
}
}else{ctx.fillStyle=ink;ctx.fillRect(232,20,282,360);ctx.fillStyle='white';ctx.font='bold 35px sans-serif';ctx.fillText(c.name,250,105,230);ctx.font='20px sans-serif';ctx.fillText(text(items[k].name),250,315,240)}
}
for(let color of ['#d86651','#7f457f','#245455','#8e333b']){let b=button(color,()=>{ink=color;draw()});b.style.background=color;b.style.color='white'}
$('#widget').addEventListener('input',draw);draw()
}
if(id===33){
section('Practice studio/Exercices/تمارين')
const feedback=node()
button('Which tool frames a photo? A grid/Quel outil cadre une photo ? Une grille/ما أداة تأطير الصورة؟ شبكة',()=>feedback.textContent=text('Correct. Try a three by three grid./Exact. Essayez une grille de neuf cases./صحيح. جرب شبكة من تسع خانات.'))
button('A timer/Un minuteur/مؤقت',()=>feedback.textContent=text('Try again./Réessayez./حاول مجدداً.'))
}
if(id===15||id===30){
section('Your plan/Votre programme/برنامجك')
const plan=node(),refresh=()=>{plan.textContent=[...document.querySelectorAll<HTMLInputElement>('#widget input:checked')].map(e=>text(items[+e.value].name)).join(' → ')}
$('#widget').addEventListener('change',refresh);refresh()
}
}
