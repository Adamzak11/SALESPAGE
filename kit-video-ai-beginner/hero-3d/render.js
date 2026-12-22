const {chromium}=require('playwright');const fs=require('fs'),http=require('http'),path=require('path');
const srv=http.createServer((q,a)=>{const f=path.join(__dirname,q.url.split('?')[0]);if(!fs.existsSync(f)){a.writeHead(404);return a.end()}a.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':'image/png'});a.end(fs.readFileSync(f))}).listen(8123,async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1100,height:1000}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(m.text()));
await p.goto('http://localhost:8123/page.html');const o=await p.evaluate(c=>build(c),JSON.parse(fs.readFileSync('cfg.json')));console.log('origin',o);fs.writeFileSync('origin.json',JSON.stringify(o));
const sv=async(n,k)=>fs.writeFileSync(n+'.png',Buffer.from((await p.evaluate(k=>show(k),k)).split(',')[1],'base64'));
await sv('all',null);if(process.argv[2]=='layers')for(const n of await p.evaluate(()=>names))await sv('L_'+n,[n]);
await b.close();srv.close()});
