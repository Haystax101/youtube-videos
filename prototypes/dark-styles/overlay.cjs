// node overlay.cjs WORDS.json OUT_DIR [fps frames] : transparent caption frames
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const [,,w,o,fps=24,n=240]=process.argv;fs.mkdirSync(o,{recursive:true});const b=await chromium.launch({args:['--allow-file-access-from-files']});
await Promise.all([0,1,2,3].map(async q=>{const g=await b.newPage({viewport:{width:1080,height:1920}});g.on('pageerror',e=>console.log(e.message));await g.goto('file://'+__dirname+'/overlay.html');await g.evaluate(()=>document.fonts.ready);await g.evaluate(j=>load(j),JSON.parse(fs.readFileSync(w)));
for(let i=q;i<n;i+=4){await g.evaluate(t=>draw(t),i/fps);await g.screenshot({path:`${o}/o-${String(i).padStart(4,'0')}.png`,omitBackground:true})}}));await b.close()})();
