import fs from 'node:fs'
import {launch,sites} from '../proof.mjs'
import {pathToFileURL} from 'node:url'
let b=await launch(),q=sites.slice(),report={}
await Promise.all([1,2,3].map(async()=>{
let p=await b.newPage({viewport:{width:1440,height:950},reducedMotion:'reduce'})
while(q.length){
let c=q.shift()
await p.goto(pathToFileURL('published/'+c.slug+'/en-home.html').href)
await p.addScriptTag({path:'qa/node_modules/axe-core/axe.min.js'})
await p.evaluate(()=>document.fonts.ready)
let v=await p.evaluate(async()=>(await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(x=>[x.id,x.nodes.map(n=>n.target.join(' ')).slice(0,4)]))
if(v.length){report[c.slug]=v;console.log(c.id,JSON.stringify(v))}
}
}))
fs.writeFileSync('qa/v2-axe.json',JSON.stringify(report,null,2))
await b.close()

