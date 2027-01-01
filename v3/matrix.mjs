import assert from 'node:assert/strict'
import {launch,sites} from '../proof.mjs'
import {pathToFileURL} from 'node:url'
const browser=await launch(), queue=sites.filter(s=>[0,1,2,4].includes(s.id)), errors=[]
let count=0
try{
 await Promise.all(Array.from({length:3},async()=>{
  const page=await browser.newPage({reducedMotion:'reduce'})
  page.setDefaultTimeout(15000)
  page.on('pageerror',e=>errors.push([page.url(),e.message]))
  await page.addInitScript(()=>{
   Object.defineProperty(window,'sessionStorage',{get(){throw Error('Storage unavailable')}})
   Object.defineProperty(window,'localStorage',{get(){throw Error('Storage unavailable')}})
  })
  while(queue.length){
   const site=queue.shift()
   for(const [lang,w] of [['en',1366],['en',320],['fr',390],['fr',768],['ar',375]]){
    await page.setViewportSize({width:w,height:850})
    for(const route of ['home','list','saved','item0','about','contact','faq',site.id?'demo':'services']){
     const file=site.slug+'/'+lang+'-'+route+'.html'
     await page.goto(pathToFileURL('published-v3/'+file).href)
     if(await page.locator('dialog.lightbox').count()){
      await page.locator('button').filter({hasText:/^(Full screen|Plein écran|ملء الشاشة)$/}).click()
      await page.locator('dialog img').evaluate(img=>img.decode())
      await page.keyboard.press('Escape')
     }
     const result=await page.evaluate(async()=>{
      await document.fonts.ready
      return [document.documentElement.lang,document.dir,!!document.querySelector('main h1'),document.documentElement.scrollWidth-innerWidth,[...document.images].filter(i=>i.complete&&!i.naturalWidth).length]
     })
     if(result[0]!==lang||result[1]!== (lang==='ar'?'rtl':'ltr')||!result[2]||result[3]>1||result[4])errors.push([file,...result])
     count++
    }
   }
  }
 }))
 console.log({count,issues:errors.length},errors.slice(0,30))
 assert.equal(errors.length,0)
}finally{await browser.close()}
