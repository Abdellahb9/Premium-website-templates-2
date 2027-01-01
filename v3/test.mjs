import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {launch,sites} from '../proof.mjs'
import {unzipSync,strFromU8} from 'fflate'
const root='published-v3'
const paths=new Set(sites.flatMap(({slug})=>fs.readdirSync(path.join(root,slug)).map(f=>path.join(root,slug,f))))
let pages=0,links=0
for(const {slug} of sites){
 const dir=path.join(root,slug)
 for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.html'))){
  const html=fs.readFileSync(path.join(dir,f),'utf8')
  pages++
  assert(!html.includes('"projectId":')&&!html.includes('src="undefined"'))
  for(const [,target] of html.matchAll(/(?:src|href|action)="([^"]+)"/g)){
   if(/^(https?:|mailto:|tel:|#)/.test(target))continue
   assert(paths.has(path.join(dir,target.split('?')[0])),[slug,f,target].join(' '))
   links++
  }
 }
}
console.log({pages,links})
process.env.PORT||='4649'
process.env.FORMA_WORKSPACE=fs.mkdtempSync(path.join(os.tmpdir(),'forma3-'))
await import('./server.mjs')
const origin='http://127.0.0.1:'+process.env.PORT
const b=await launch()
try{
 const p=await b.newPage({viewport:{width:1512,height:950},reducedMotion:'reduce'}),errors=[]
 p.setDefaultTimeout(30000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
 p.on('dialog',d=>d.accept('Private test'))
 const visit=(id,k='en-home')=>p.goto(origin+'/'+sites[id].slug+'/'+k+'.html')
 await visit(0)
 await p.click('[data-shift="1"]')
 assert.equal(await p.innerText('#current'),'02')
 await p.click('.pitch a')
 assert.equal(await p.locator('.tile').count(),40)
 await p.click('[data-save="0"]')
 await p.click('[data-save="3"]')
 await p.click('.comparison button')
 assert.equal(await p.locator('.comparison a').count(),2)
 await p.fill('.search input','Medora')
 await p.click('.tile:visible .entry')
 await p.click('[data-size="390"]')
 await p.frameLocator('iframe').locator('.s2').waitFor()
 await visit(1,'en-list')
 await p.check('#plant')
 assert.equal(await p.locator('.tile:visible').count(),7)
 await visit(1)
 await p.fill('[name=start]','2035-08-14');await p.fill('[name=people]','4')
 await p.click('.quick button')
 assert.equal(await p.inputValue('#people'),'4')
 await p.click('form .pill')
 assert.match(await p.innerText('[role=status]'),/complete/)
 await visit(2,'ar-list')
 await p.selectOption('#category',{index:1})
 assert((await p.locator('.tile:visible').count())>0)
 await p.click('.tile:visible >> nth=0 >> .entry')
 await p.click('.actions .pill')
 await p.locator('#time').waitFor()
 await visit(4,'en-item3')
 await p.click('.actions .pill')
 assert.equal(await p.inputValue('#pick'),'3')
 await p.click('#add')
 await p.reload()
 assert.equal(await p.locator('#cart .row').count(),1)
 await p.click('#pay')
 console.log('Public journeys passed')
 await p.goto(origin+'/studio/')
 const create=i=>p.locator('.templates button').nth(i).click()
 const click=name=>p.getByRole('button',{name,exact:true}).first().click()
 const canvas=p.frameLocator('iframe')
 await create(1)
 await canvas.locator('[data-edit=title]').waitFor()
 if(process.env.SHOTS)await p.screenshot({path:'qa/working-files/studio3.png'})
 const h=canvas.locator('[data-edit=title]')
 await h.click()
 await h.fill('Test restaurant')
 await h.press('Enter')
 await p.waitForFunction(()=>document.querySelector('iframe').srcdoc.includes('Test restaurant'))
 await click('Undo')
 await p.waitForFunction(()=>!document.querySelector('iframe').srcdoc.includes('Test restaurant'))
 await click('Redo')
 await p.waitForFunction(()=>document.querySelector('iframe').srcdoc.includes('Test restaurant'))
 await p.selectOption('[aria-label="Website export mode"]','contact')
 await p.waitForFunction(()=>document.querySelector('iframe').srcdoc.includes('/delivery/'))
 assert.equal(await canvas.locator('.quick').count(),0)
 await p.selectOption('[aria-label="Preview page"]','demo')
 await p.waitForFunction(()=>document.querySelector('iframe').srcdoc.includes('Contact details'))
 await p.selectOption('[aria-label="Website export mode"]','demo')
 await canvas.locator('#widget').waitFor()
 const download=p.waitForEvent('download',{timeout:60000})
 await click('Export website ↗')
 const files=unzipSync(fs.readFileSync(await (await download).path()))
 assert(strFromU8(files['index.html']).includes('Test restaurant'))
 assert(files['ar-entry-record-0.html'])
 await click('← Projects')
 await create(0)
 await p.locator('nav button').filter({hasText:'Featured'}).click()
 await p.getByLabel('Slide 1').selectOption('4')
 await p.waitForFunction(()=>document.querySelector('iframe').srcdoc.includes('show4.webp'))
 await canvas.locator('[data-scene="0"] img').evaluate(el=>el.decode())
 await click('← Projects')
 await create(3)
 await canvas.locator('h1').first().waitFor()
 assert.deepEqual(errors,[])
 console.log('Verified inline editing, history, delivery preview, ZIP, agency panel and classic template')
}catch(e){console.error(e);process.exitCode=1}finally{await b.close();process.exit(process.exitCode||0)}
