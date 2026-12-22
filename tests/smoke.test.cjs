// Plays through the title, movement, pause and settings, the map and a phone layout, failing on any page error.
// Usage: node tests/smoke.test.cjs [url] [screenshot-dir]
const {chromium,devices}=require('playwright');
const url=process.argv[2]||'http://127.0.0.1:8123/',shots=process.argv[3]||'';
(async()=>{
 const b=await chromium.launch(),errors=[],results=[];
 const check=(ok,label,extra='')=>{results.push(ok);console.log(ok?'PASS':'FAIL',label,extra)};
 const watch=(p,n)=>{p.on('pageerror',e=>errors.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/peerjs|WebSocket|ERR_/.test(m.text()))errors.push(n+': '+m.text())})};
 const snap=async(p,n)=>{if(shots)await p.screenshot({path:shots+'/'+n+'.png'})};
 try{
  const p=await b.newPage({viewport:{width:1280,height:760}});watch(p,'desktop');
  await p.goto(url);await p.waitForFunction(()=>window.__wm);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForFunction(()=>window.__wm);
  await snap(p,'title');
  await p.keyboard.press('Enter');await p.waitForTimeout(500);
  check(await p.evaluate(()=>window.__wm.state())==='play','new game starts');
  const a=await p.evaluate(()=>({...window.__wm.player()}));
  await p.keyboard.down('KeyS');await p.waitForTimeout(700);await p.keyboard.up('KeyS');
  const c=await p.evaluate(()=>({...window.__wm.player()}));
  check(c.y>a.y+20,'hero walks',a.y+' -> '+c.y);
  await p.keyboard.press('Escape');await p.waitForTimeout(200);
  check(await p.evaluate(()=>window.__wm.state())!=='play','pause opens');
  await p.locator('#choices :text-is("Settings"):visible, #overlay :text-is("Settings"):visible').first().click();await p.waitForTimeout(150);await snap(p,'settings');
  const before=await p.evaluate(()=>JSON.parse(localStorage.getItem('wildmoor.settings')||'{}').ui||100);
  await p.locator(':text("Interface size"):visible').first().click();await p.waitForTimeout(150);
  const after=await p.evaluate(()=>JSON.parse(localStorage.getItem('wildmoor.settings')).ui);
  check(after!==before,'interface size setting changes',before+' -> '+after);
  await p.click('text=Unstuck').catch(()=>{});
  await p.keyboard.press('Escape');await p.keyboard.press('Escape');await p.waitForTimeout(200);
  if(await p.evaluate(()=>window.__wm.state())!=='play'){await p.keyboard.press('Escape');await p.waitForTimeout(200)}
  await p.keyboard.press('KeyM');await p.waitForTimeout(300);
  check(await p.locator('#atlas').isVisible(),'map opens');
  await p.click('text=+');await p.waitForTimeout(100);
  const box=await p.locator('#atlas').boundingBox();await p.mouse.click(box.x+box.width*.7,box.y+box.height*.6);await p.waitForTimeout(150);
  const info=await p.locator('.mapinfo').textContent();
  check(/tiles|boat|water|route|Underground|sealed/i.test(info),'waypoint route planned',info.trim());
  await snap(p,'map');
  await p.keyboard.press('KeyM');
  const ctx=await b.newContext({...devices['iPhone 13']});const m=await ctx.newPage();watch(m,'phone');
  await m.goto(url);await m.waitForFunction(()=>window.__wm);await m.waitForTimeout(300);await snap(m,'phone-title');
  await m.tap('text=New Adventure').catch(async()=>{await m.tap('#choices button')});await m.waitForTimeout(600);
  check(await m.evaluate(()=>window.__wm.state())==='play','phone starts a game');
  check(await m.locator('#pad').isVisible(),'touch controls visible on phone');
  const hud=await m.evaluate(()=>{const r=[...document.querySelectorAll('#hud > *')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect());return r.every(q=>q.right<=innerWidth+1&&q.bottom<=innerHeight+1)});
  check(hud,'HUD fits the phone screen');
  await snap(m,'phone-play');
 }catch(e){check(false,'test crashed',e.message)}
 check(errors.length===0,'no page errors',errors.slice(0,5).join(' | '));
 await b.close();process.exit(results.every(Boolean)?0:1)
})();
