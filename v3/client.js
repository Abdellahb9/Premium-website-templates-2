(()=>{
 const $=s=>document.querySelector(s),each=(s,f)=>document.querySelectorAll(s).forEach(f)
 const {c,l,p}=JSON.parse($('#data').textContent)
 const tr=s=>s.split('/')[['en','fr','ar'].indexOf(l)]||s.split('/')[0]
 const stage=$('.stage')
 if(stage){
  const captions=$('.filmNames')
  const count=stage.querySelectorAll('[data-scene]').length
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  let pos=0,timer,start
  const canRotate=()=>!motion.matches&&!document.body.classList.contains('still')&&count>1&&!document.hidden&&!captions.matches(':focus-within,:hover')
  function schedule(){
   clearTimeout(timer)
   if(canRotate())timer=setTimeout(()=>{if(canRotate())slide(pos+1)},6000)
  }
  function slide(index){
   pos=(index+count)%count
   each('[data-scene]',(el,i)=>el.setAttribute('aria-hidden',String(i!==pos)))
   each('[data-caption]',(el,i)=>el.hidden=i!==pos)
   each('[data-position]',(el,i)=>el.setAttribute('aria-pressed',String(i===pos)))
   $('#current').textContent=String(pos+1).padStart(2,'0')
   schedule()
  }
  each('[data-position]',b=>b.onclick=()=>slide(+b.dataset.position))
  stage.addEventListener('touchstart',e=>start=e.touches[0].clientX,{passive:true})
  stage.addEventListener('touchend',e=>{let d=start-e.changedTouches[0].clientX;if(Math.abs(d)>70)slide(pos+Math.sign(d))},{passive:true})
  for(const event of ['mouseenter','mouseleave','focusin','focusout'])captions.addEventListener(event,schedule)
  document.addEventListener('visibilitychange',schedule)
  motion.addEventListener('change',schedule)
  schedule()
 }
 if(location.pathname.includes('/draft/')&&new URLSearchParams(location.search).has('delivery')){
  each('a[href]',a=>{const url=new URL(a.href);if(url.pathname.includes('/draft/')){url.searchParams.set('delivery','1');a.href=url.href}})
 }
 // Adapters can observe a simulated completion without submitting user data.
 const onPreview=()=>document.dispatchEvent(new CustomEvent('forma:preview',{detail:{mode:c.mode,locale:l,simulation:true}}))
 $('#widget form')?.addEventListener('submit',onPreview)
 $('#pay')?.addEventListener('click',onPreview)
 if($('#plant')){
  const refresh=()=>{
   const visible=[...document.querySelectorAll('[data-card]')].filter(el=>{
    el.style.display=$('#plant').checked&&el.dataset.plant!=='true'?'none':''
    return !el.hidden&&!el.style.display
   })
   $('.collection sup').textContent=String(visible.length);$('#empty').hidden=!!visible.length
  }
  for(const event of ['click','change','input'])document.addEventListener(event,refresh)
 }
 const day=$('.quick [type=date]')
 if(day){const d=new Date();day.min=new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
 if($('#widget form')&&[1,2].includes(c.id)){
  const form=$('#widget form')
  if(c.id===1){
   const label=document.createElement('label'),seat=document.createElement('select')
   label.textContent=tr('Seating/Emplacement/مكان الجلوس')
   for(const s of ['Dining room/Salle/القاعة','Terrace/Terrasse/الشرفة','Window/Fenêtre/النافذة'])seat.add(new Option(tr(s)))
   label.append(seat);form.insertBefore(label,$('output'))
  }
  const summary=()=>{$('output').textContent=[...form.querySelectorAll('input,select')].map(x=>x.selectedOptions?.[0]?.textContent||x.value).filter(Boolean).join(' · ')}
  form.addEventListener('input',summary);summary()
 }
 if(c.id===4&&$('#widget')){
  const pick=$('#pick')
  if(pick&&location.search.includes('i=')){
   const i=Number(new URLSearchParams(location.search).get('i'))
   const spec=c.items[i]?.spec?.match(/^(Orion|Vela) (S|XL) · (\d{4})/)
   if(spec){
    $('#make').value=spec[1]==='Vela'?'1':'0';$('#model').value=spec[2]==='XL'?'1':'0'
    $('#year').value=String(2024-Number(spec[3]));pick.value=String(i);pick.dispatchEvent(new Event('input',{bubbles:true}))
   }
  }
 }
 each('.record .visual img,.photos img',img=>{
  const btn=document.createElement('button');btn.style.width='100%';btn.style.cursor='zoom-in'
  img.replaceWith(btn);btn.append(img)
  btn.onclick=()=>{const d=document.createElement('dialog');d.style.cssText='border:0;padding:0;max-width:92vw;cursor:zoom-out'
   const pic=img.cloneNode();pic.style.cssText='max-height:85vh;object-fit:contain'
   d.append(pic);document.body.append(d);d.onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal()}
 })
})()
