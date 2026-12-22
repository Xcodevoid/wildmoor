// Generates and validates many islands in a real browser.
// Usage: node tests/worldgen.test.cjs [count] [baseUrl]
const {chromium}=require('playwright');
const count=+(process.argv[2]||100),url=process.argv[3]||'http://localhost:8123/';
(async()=>{
 const b=await chromium.launch(),p=await b.newPage();
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.goto(url);await p.waitForFunction(()=>window.__wm);
 const res=await p.evaluate(n=>{const out=[];for(let k=0;k<n;k++){const seed=1000+k*7919;const t=performance.now();const r=window.__wm.island(seed);r.ms=performance.now()-t;out.push(r)}return out},count);
 let fail=0,t0=0,t1=0,r0=0,r1=0,ms=0;
 for(const r of res){t0+=r.trees0;t1+=r.trees1;r0+=r.rocks0;r1+=r.rocks1;ms+=r.ms;if(r.issues.length){fail++;console.log('seed',r.seed,r.issues.join('; '))}}
 console.log(`islands ${res.length}  failed ${fail}  trees -${(100-t1/t0*100).toFixed(1)}%  rocks -${(100-r1/r0*100).toFixed(1)}%  avg ${(ms/res.length).toFixed(0)}ms`);
 const bef=res.filter(r=>r.before.length);console.log('islands with problems before repair',bef.length,bef.slice(0,3).map(r=>r.before.join('; ')));
 console.log('avg pockets joined',(res.reduce((a,r)=>a+r.pockets,0)/res.length).toFixed(1),' carved',(res.reduce((a,r)=>a+r.carved,0)/res.length).toFixed(2),' chests moved',res.reduce((a,r)=>a+r.moved,0));
 if(errors.length)console.log('errors',errors.slice(0,5));
 await b.close();process.exit(fail||errors.length?1:0)
})();
