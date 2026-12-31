import lighthouse from 'lighthouse'
import {chromium} from 'playwright'
import {sites,launch} from '../proof.mjs'
import os from 'node:os'
import fs from 'node:fs'
process.env.PORT='4402'
await import('../v2/server.mjs')
const base='http://127.0.0.1:4402/'
let b=await chromium.launch({executablePath:os.homedir()+'/AppData/Local/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-win64/chrome-headless-shell.exe',args:['--remote-debugging-port=9337','--remote-debugging-address=127.0.0.1']})
const reports=[]
try{
for(const id of (process.argv.slice(2).length?process.argv.slice(2).map(Number):[0,1,2,4,11])){
let r=await lighthouse(base+sites[id].slug+'/en-home.html',{port:9337,logLevel:'error',onlyCategories:['accessibility','seo','best-practices','performance'],maxWaitForLoad:15000})
let scores=Object.fromEntries(Object.entries(r.lhr.categories).map(([k,a])=>[k,a.score]))
const fails=Object.entries(r.lhr.audits).filter(([k,x])=>x.score===0).map(([k,x])=>k)
console.log(id,scores,fails.slice(0,15))
reports.push({id,scores,fails});fs.writeFileSync('qa/v2-reports.json',JSON.stringify(reports,null,2))
}
}catch(e){console.error(e);process.exitCode=1}finally{await b.close();process.exit(process.exitCode||0)}

