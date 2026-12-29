import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {execFile} from 'node:child_process'
const base=process.cwd(),many=fs.existsSync('sites.json'),sites=many?JSON.parse(fs.readFileSync('sites.json')):[JSON.parse(fs.readFileSync('config/site.json'))]
const port=Number(process.env.PORT)||(many?4178:4300+sites[0].id)
const server=http.createServer((req,res)=>{
try{
let [slug,first,...rest]=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1).split('/')
if(slug==='__local-preview'){res.end('forma:'+sites[0].slug);return}
if(!slug){res.writeHead(302,{Location:'/'+sites[0].slug+'/'});return res.end()}
let c=sites.find(s=>s.slug===slug)
if(!c)throw Error()
let dir=many?path.join(base,slug):base
if(first==='editor'&&!rest.length){res.writeHead(302,{Location:'/'+slug+'/editor/'});return res.end()}
if(first==='editor'&&rest[0]==='library.json'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify(sites.map(({slug})=>({slug}))))}
let f=[first,...rest].join('/')||'index.html'
if(f==='editor'||f==='editor/')f='editor/index.html'
if(!/^(editor\/(index.html|editor.js|files.json)|config\/site.json|[\w.-]+)$/.test(f)||f.includes('..'))throw Error()
let target=path.join(dir,f.includes('/')?f:'dist/'+f)
if(!fs.statSync(target).isFile())throw Error()
res.setHeader('Content-Type',({html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',webp:'image/webp',woff2:'font/woff2',json:'application/json'})[path.extname(f).slice(1)]||'text/plain')
res.setHeader('Cache-Control','no-cache')
fs.createReadStream(target).pipe(res)
}catch{res.writeHead(404);res.end('Not found')}
})
function show(port){
const url='http://127.0.0.1:'+port+'/'+sites[0].slug+'/'
console.log(url+'\nEditor: '+url+'editor/')
if(process.argv.includes('--open'))execFile('explorer.exe',[url+(process.argv.includes('--edit')?'editor/':'')],()=>{})
}
server.once('error',async e=>{
if(e.code!=='EADDRINUSE')throw e
try{
const r=await fetch('http://127.0.0.1:'+port+'/__local-preview',{signal:AbortSignal.timeout(1500),redirect:'error'})
if(await r.text()==='forma:'+sites[0].slug)return show(port)
}catch{}
server.listen(0,'127.0.0.1')
})
server.on('listening',()=>show(server.address().port))
server.listen(port,'127.0.0.1')
