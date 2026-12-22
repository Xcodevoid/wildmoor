// Plays the original release (served at OLD_URL) long enough to write a save, then loads that save
// in the current build and checks progress survived. Usage: node tests/save-compat.test.cjs OLD_URL NEW_URL
const {chromium}=require('playwright');
const oldUrl=process.argv[2]||'http://localhost:8124/',newUrl=process.argv[3]||'http://localhost:8123/';
(async()=>{
 const b=await chromium.launch(),errors=[];
 const a=await b.newPage();a.on('pageerror',e=>errors.push('old: '+e.message));
 await a.goto(oldUrl);await a.waitForTimeout(800);await a.keyboard.press('Enter');await a.waitForTimeout(800);
 for(const k of ['KeyD','KeyS','KeyA']){await a.keyboard.down(k);await a.waitForTimeout(700);await a.keyboard.up(k)}
 await a.keyboard.press('Escape');await a.waitForTimeout(300);
 const raw=await a.evaluate(()=>{const d=JSON.parse(localStorage.getItem('wildmoor.save.v1'));d.p.coins=137;d.opened=[0,3];d.realm.ore=5;d.gear.items=[11,7];return JSON.stringify(d)});
 const n=await b.newPage();n.on('pageerror',e=>errors.push('new: '+e.message));
 await n.goto(newUrl);await n.evaluate(r=>localStorage.setItem('wildmoor.save.v1',r),raw);await n.reload();await n.waitForFunction(()=>window.__wm);
 const got=await n.evaluate(()=>{const p=window.__wm.player(),s=window.__wm.save();return {coins:p.coins,x:p.x,y:p.y,opened:s.opened,ore:s.realm.ore,items:s.gear.items,seed:s.seed,v:s.v,walk:window.__wm.canWalk(p.x,p.y)}});
 const want=JSON.parse(raw),ok=got.coins===137&&got.seed===want.seed&&JSON.stringify(got.opened)==='[0,3]'&&got.ore===5&&got.items[0]===11&&got.walk&&got.v===2;
 console.log(ok?'PASS':'FAIL','old save loaded',got,'saved position',want.p.x,want.p.y);
 // A corrupt save must be preserved, never silently discarded.
 await n.evaluate(()=>{localStorage.clear();localStorage.setItem('wildmoor.save.v1','{"seed":12,"p":')});await n.reload();await n.waitForFunction(()=>window.__wm);
 const kept=await n.evaluate(()=>Object.keys(localStorage).filter(k=>k.includes('unreadable')).length);
 console.log(kept?'PASS':'FAIL','unreadable save kept as a copy:',kept);
 // Backups are used when the main save is broken.
 await n.evaluate(r=>{localStorage.clear();localStorage.setItem('wildmoor.save.v1','garbage');localStorage.setItem('wildmoor.save.v1.backup1',r)},raw);await n.reload();await n.waitForFunction(()=>window.__wm);
 const coins=await n.evaluate(()=>window.__wm.player().coins);
 console.log(coins===137?'PASS':'FAIL','backup restored, coins',coins);
 if(errors.length)console.log('errors',errors);
 await b.close();process.exit(ok&&kept&&coins===137&&!errors.length?0:1)
})();
