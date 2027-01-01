import {launch,sites} from '../proof.mjs'
import {pathToFileURL} from 'node:url'
const browser=await launch()
try{
 const page=await browser.newPage({reducedMotion:'reduce'})
 let issues=0
 for(const id of [0,1,2,4])for(const route of ['home','list',id?'demo':'services']){
  await page.goto(pathToFileURL('published-v3/'+sites[id].slug+'/en-'+route+'.html').href)
  await page.addScriptTag({path:'qa/node_modules/axe-core/axe.min.js'})
  const result=await page.evaluate(async()=>{
   await document.fonts.ready
   return (await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target,v.nodes[0].failureSummary])
  })
  if(result.length)console.log(id,route,result)
  issues+=result.length
 }
 console.log('12 English samples, axe violations:',issues)
 if(issues)process.exitCode=1
}finally{await browser.close()}
