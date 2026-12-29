// node render.cjs stills 0,1,2 | node render.cjs video   (4 pages in parallel, frames piped to ffmpeg in order)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
(async()=>{const srv=http.createServer((q,r)=>{const f=path.join(__dirname,path.normalize(decodeURIComponent(q.url.split('?')[0])));fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':{'.html':'text/html','.js':'text/javascript','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(0,'127.0.0.1');
await new Promise(r=>srv.on('listening',r));const b=await chromium.launch(),P=[];
for(let i=0;i<(process.argv[2]==='video'?4:1);i++){const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log(m.text()));await p.goto(`http://127.0.0.1:${srv.address().port}/page.html`);await p.waitForFunction('window.ready');P.push(p)}
const shot=(p,t)=>p.evaluate(t=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',.95).split(',')[1]},t).then(s=>Buffer.from(s,'base64'));
const out=process.env.OUT||'/tmp/w/fb';fs.mkdirSync(out,{recursive:true});
if(process.argv[2]==='stills')for(const t of process.argv[3].split(','))fs.writeFileSync(`${out}/s${(+t).toFixed(2).padStart(5,'0')}.jpg`,await shot(P[0],+t));
else{const n=Math.round(await P[0].evaluate('DUR')*30),ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-c:v','libx264','-crf','16','-preset','medium','-pix_fmt','yuv420p',`${out}/silent.mp4`],{stdio:['pipe',2,2]}),done=new Promise(r=>ff.on('close',r));
for(let i=0;i<n;i+=4){for(const x of await Promise.all(P.slice(0,Math.min(4,n-i)).map((p,j)=>shot(p,(i+j)/30))))if(!ff.stdin.write(x))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();await done;console.log('frames',n)}
await b.close();srv.close()})();
