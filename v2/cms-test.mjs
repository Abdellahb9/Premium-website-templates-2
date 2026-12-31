import {launch} from '../proof.mjs'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {unzipSync} from 'fflate'
process.env.PORT='4610'
process.env.FORMA_WORKSPACE=fs.mkdtempSync(path.join(os.tmpdir(),'forma-test-'))
await import('./server.mjs')
const browser=await launch()
try{
let page=await browser.newPage({viewport:{width:1490,height:990}}),errors=[]
page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept('Test Studio 917'))
page.setDefaultTimeout(8000)
const click=(n)=>page.getByRole('button',{name:n,exact:true}).first().click()
await page.goto('http://127.0.0.1:4610/studio/')
await page.locator('.templates button').nth(1).click()
await page.getByLabel('Business name').fill('Test Olive')
await page.locator('input[type=file]').first().setInputFiles('01-Maison-Olive/public/2.webp')
await page.waitForFunction(()=>document.querySelector('iframe').srcdoc.includes('upload-'))
await click('Catalog');await click('Add record');await click('Save');await page.waitForTimeout(900)
await click('Backups');await click('Save snapshot');await page.locator('.versions button').nth(1).waitFor()
await page.screenshot({path:'v2/studio.png'})
let archives=[]
for(let n of ['Project ZIP','Export website ↗']){
let event=page.waitForEvent('download',{timeout:20000});await click(n)
let d=await event,buf=fs.readFileSync(await d.path()),z=unzipSync(buf)
archives.push(buf)
assert(n==='Project ZIP'?JSON.parse(Buffer.from(z['site.json'])).items.length===31:Buffer.from(z['ar-item30.html']).toString().includes('Test Olive'))
console.log(n,Object.keys(z).length)
}
await click('← Projects')
await page.locator('input[type=file]').setInputFiles({name:'project.zip',mimeType:'application/zip',buffer:archives[0]})
await page.getByLabel('Business name').waitFor()
assert.equal(await page.getByLabel('Business name').inputValue(),'Test Olive')
await click('Backups');await page.locator('.versions button').nth(1).click()
await page.waitForTimeout(500);assert(fs.readdirSync(path.join(process.env.FORMA_WORKSPACE,'Clients')).length===3)
assert.deepEqual(errors,[]);console.log('Studio round trip verified')
}catch(e){console.error(e);process.exitCode=1}finally{await browser.close();process.exit(process.exitCode||0)}
