import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {launch} from '../proof.mjs'
import {unzipSync, strFromU8} from 'fflate'
process.env.PORT='4619'
process.env.FORMA_WORKSPACE=fs.mkdtempSync(path.join(os.tmpdir(),'forma-regression-'))
await import('./server.mjs')
const origin='http://127.0.0.1:4619'
const post=(op,data,id='')=>fetch(origin+'/api/'+op+'?id='+id,{method:'POST',headers:{'X-Forma':'studio'},body:JSON.stringify(data)})
const browser=await launch()
try{
 for(let i=0;i<=40;i++){
  const response=await post('new',{id:i})
  assert.equal(response.status,200,'Template '+i+' must be editable')
  const project=await response.json()
  const page=await post('preview',{revision:1,lang:'ar',page:'home'},project.projectId)
  assert.equal(page.status,200,'Preview '+i)
  assert((await page.json()).includes('dir="rtl"'))
 }
 const c=await (await post('new',{id:4,client:'Private account'})).json()
 const id=c.projectId
 const draft=origin+'/draft/'+id+'/'
 const p=await browser.newPage(), errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(4500)
 const save=async()=>{const r=await post('save',c,id);assert.equal(r.status,200);Object.assign(c,await r.json())}
 c.name='Test Garage'
 c.internalNotes='Private note'
 await save()
 const source=await (await post('preview',{page:'home',lang:'en',revision:c.revision},id)).json()
 assert(!source.includes('Private note'),'internal fields leaked into preview')
 assert(source.includes('/draft/'+id+'/'))
 await p.goto(origin+'/studio/')
 await p.evaluate(html=>{let f=document.createElement('iframe');f.style.cssText='width:1250px;height:720px';f.srcdoc=html;document.body.prepend(f)},source)
 const frame=p.frameLocator('iframe')
 await frame.locator('header a[href="en-list.html"]').first().click()
 await frame.locator('.filters').waitFor()
 assert.equal(p.frames()[1].url(),draft+'en-list.html')
 assert.match(await p.frames()[1].title(),/Test Garage/)
 await p.goto(draft+'en-list.html')
 await p.click('[data-save="0"]')
 await p.goto(draft+'en-demo.html?model=invalid')
 await p.click('#add')
 const selected=c.items[0]
 selected.price=1234
 c.items.unshift(c.items.pop())
 await save()
 await p.reload()
 assert.match(await p.innerText('#cart'),/1,234/)
 await p.goto(draft+'fr-saved.html')
 assert.equal(await p.locator('.tile:visible').getAttribute('data-card'),'1')
 c.items.splice(1,1)
 await save()
 await p.goto(draft+'en-demo.html')
 assert.equal(await p.locator('#cart .row').count(),0)
 for(const op of ['export','snapshot'])assert.equal((await post(op,{revision:1},id)).status,409)
 const recovered=await (await post('recover',{...c,revision:1,name:'Recovered garage'},id)).json()
 assert.notEqual(recovered.siteKey,c.siteKey)
 assert.equal(recovered.name,'Recovered garage')
 assert.equal((await (await post('open',{},id)).json()).name,'Test Garage')
 assert.equal((await post('save',{...c,items:[c.items[0],c.items[0]]},id)).status,400)
 const delivery={website:true,delivery:true,reviewed:true,revision:c.revision}
 assert.equal((await post('export',delivery,id)).status,400)
 c.email='contact@example.org'
 await save()
 const zip=await post('export',{...delivery,revision:c.revision},id)
 assert.equal(zip.status,200)
 const files=unzipSync(new Uint8Array(await zip.arrayBuffer()))
 for(const lang of ['ar','en','fr']){
  const html=strFromU8(files[lang+'-demo.html'])
  assert(html.includes('mailto:'+c.email)&&!html.includes('id="widget"'))
  assert(!html.includes('Private account')&&!html.includes('Private note'))
 }
 assert.deepEqual(errors,[])
 console.log('Verified draft isolation, edits, conflicts and contact delivery')
}catch(e){console.error(e);process.exitCode=1}finally{await browser.close();process.exit(process.exitCode||0)}
