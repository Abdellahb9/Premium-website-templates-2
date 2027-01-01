import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import assert from 'node:assert/strict'
import {config} from '../v2/build.mjs'
import {randomUUID} from 'node:crypto'
import {zipSync,strToU8,unzipSync,strFromU8} from 'fflate'
process.env.PORT='4665'
process.env.FORMA_WORKSPACE=fs.mkdtempSync(path.join(os.tmpdir(),'studio-restore-'))
await import('./server.mjs')
const post=(op,body,id='')=>fetch('http://127.0.0.1:4665/api/'+op+'?id='+id,{method:'POST',headers:{'X-Forma':'studio'},body:op==='import'?body:JSON.stringify(body)})
try{
 const input={...config(2),projectId:randomUUID(),client:'Private migration',revision:7}
 const imported=await post('import',zipSync({'site.json':strToU8(JSON.stringify(input))}))
 assert(imported.ok)
 const draft=await imported.json(),id=draft.projectId
 assert.notEqual(id,input.projectId)
 assert.equal(draft.schema,3)
 assert(draft.pages.every(p=>p.id))
 const first=draft.items[0]
 draft.items.reverse()
 draft.pages.reverse()
 draft.name='Family practice'
 draft.email='demo@example.org'
 assert((await post('save',draft,id)).ok)
 assert.equal((await post('save',draft,id)).status,409)
 const preview=await post('preview',{lang:'fr',page:'home',revision:2,delivery:true},id)
 const html=await preview.json()
 assert(!html.includes('class="quick"'))
 const response=await post('export',{website:true,delivery:true,reviewed:true,revision:2},id)
 assert.equal(response.status,200)
 const files=unzipSync(new Uint8Array(await response.arrayBuffer()))
 assert.equal(strFromU8(files['fr-home.html']),html.replace(/<base href="[^"]+">/,''))
 assert(strFromU8(files['en-entry-'+first.id+'.html']).includes(first.name.split('/')[0]))
 assert(strFromU8(files['ar-demo.html']).includes('mailto:demo@example.org'))
 assert(!strFromU8(files['ar-demo.html']).includes('Private migration'))
 const archive=await post('export',{revision:2},id)
 const restored=await (await post('import',new Uint8Array(await archive.arrayBuffer()))).json()
 assert.notEqual(restored.projectId,id)
 assert.equal(restored.name,draft.name)
 console.log('Verified V2 import, stable links, conflict protection, contact preview parity and V3 restore')
}catch(e){console.error(e);process.exitCode=1}finally{process.exit(process.exitCode||0)}
