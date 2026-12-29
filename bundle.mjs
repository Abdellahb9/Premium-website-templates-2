import fs from 'node:fs'
import {zipSync,unzipSync} from 'fflate'
import assert from 'node:assert/strict'
const out={}
function add(f){out[f]=fs.readFileSync(f)}
function tree(d){for(const file of fs.readdirSync(d,{withFileTypes:true})){let p=d+'/'+file.name;if(file.isDirectory())tree(p);else add(p)}}
for(let f of ['README.md','Launch.cmd','Customize.cmd','package.json','package-lock.json','sites.json','verify.mjs','journeys.mjs','editor-test.mjs','proof.mjs','generate.mjs','release.mjs','bundle.mjs','checks.json','preview.png','previews.jpg','QA.md'])add(f)
for(let f of ['audit.mjs','a11y.mjs','reports.json','axe.json','package.json','package-lock.json'])add('qa/'+f)
tree('kit')
for(const {slug} of JSON.parse(fs.readFileSync('sites.json'))){
for(let dir of ['dist','src','editor','config','public'])tree(slug+'/'+dir)
for(let f of ['build.mjs','package.json','astro.config.mjs','serve.mjs','README.md'])add(slug+'/'+f)
}
fs.writeFileSync('Editable-collection.zip',zipSync(out,{level:2}))
for(const file of ['Editable-collection.zip','Ready-to-host.zip']){
let z=unzipSync(fs.readFileSync(file))
assert(z[file.startsWith('Editable')?'Launch.cmd':'index.html'])
console.log(file,Object.keys(z).length,'entries',fs.statSync(file).size,'bytes')
}
