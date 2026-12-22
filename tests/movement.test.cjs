// Walks from camp to every important place on several islands using the real movement code.
// Usage: node tests/movement.test.cjs [islands]
const {chromium}=require('playwright');
const n=+(process.argv[2]||10),url=process.argv[3]||'http://localhost:8123/';
(async()=>{
 const b=await chromium.launch(),p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(url);await p.waitForFunction(()=>window.__wm);
 const out=await p.evaluate(n=>{const res=[];for(let k=0;k<n;k++){const seed=5000+k*104729;window.__wm.island(seed);
   for(const pl of window.__wm.places()){const c=window.__wm.camp(),P=window.__wm.player();P.x=c.x;P.y=c.y+32;
     const r=window.__wm.travel(pl.x,pl.y);if(!r.ok)res.push({seed,place:pl.n,...r});else res.push({seed,ok:1,frames:r.frames})}}return res},n);
 const fails=out.filter(r=>!r.ok);
 console.log(`walks ${out.length}  failed ${fails.length}`);fails.slice(0,10).forEach(f=>console.log(JSON.stringify(f)));
 if(errors.length)console.log(errors);await b.close();process.exit(fails.length||errors.length?1:0)
})();
