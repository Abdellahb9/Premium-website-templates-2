export function motion(c,p){
const q=new URLSearchParams(location.search)
for(const field of ['time','people','start','end','make','model','year','track']){
const el=document.getElementById(field) as HTMLInputElement
if(el&&q.has(field)){const value=q.get(field)!
if(el instanceof HTMLSelectElement&&![...el.options].some(o=>o.value===value))continue
const before=el.value;el.value=value
if(!el.validity.valid){el.value=before;continue}
el.dispatchEvent(new Event('input',{bubbles:true}))}
}
const search=document.querySelector<HTMLInputElement>('.search input')
if(search&&q.has('q')){search.value=q.get('q')!;search.dispatchEvent(new Event('input'))}
for(const el of document.querySelectorAll<HTMLInputElement>('.quick input[type=date]'))el.min=new Date().toISOString().slice(0,10)
if(p!=='home'||!c.id)return
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
if(!reduce&&'IntersectionObserver' in window){
const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
if(isIntersecting){target.animate([{opacity:.1,transform:'translateY(32px)'},{opacity:1,transform:'translateY(0)'}],{duration:690,easing:'cubic-bezier(.2,.7,.15,1)'});observer.unobserve(target)}
}))
document.querySelectorAll('.cards article,.quick,.rail').forEach(x=>observer.observe(x))
}
const scene=document.querySelector<HTMLElement>('.scene')!
if(!scene)return; if(c.style===2&&!reduce){
const photo=scene.querySelector<HTMLElement>('img')!
scene.onpointermove=e=>{
const r=scene.getBoundingClientRect()
photo.style.transform='scale(1.05) translate('+((e.clientX-r.left)/r.width-.5)*4+'%,'+((e.clientY-r.top)/r.height-.5)*4+'%)'}
scene.onpointerleave=()=>photo.style.transform=''
}
if(c.id!==17)return
const canvas=document.createElement('canvas')
scene.prepend(canvas);canvas.width=canvas.height=840;canvas.setAttribute('aria-hidden','true')
const ctx=canvas.getContext('2d')!
let phase=0,target=.45
scene.addEventListener('pointermove',e=>target=e.offsetY/scene.clientHeight*2-1)
function frame(){
ctx.clearRect(0,0,840,840)
for(let j=0;j<46;j++){
ctx.beginPath()
for(let k=0;k<=110;k++){
let u=j*Math.PI/23+phase,v=k*Math.PI/55,r=222+98*Math.cos(v+Math.sin(u*3)*.9),x=r*Math.cos(u),z=r*Math.sin(u),y=105*Math.sin(v)+55*Math.cos(u*3-phase),a=target+.25
let d=760/(760+z*Math.cos(a)-y*Math.sin(a)),X=420+x*d,Y=420+(y*Math.cos(a)+z*Math.sin(a))*d
if(k)ctx.lineTo(X,Y);else ctx.moveTo(X,Y)
}
ctx.strokeStyle='hsla('+(225+j)+',100%,85%,.8)';ctx.lineWidth=2;ctx.stroke()
}
phase+=.004;if(!reduce)requestAnimationFrame(frame)
}
frame()
}
