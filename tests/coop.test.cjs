// Two separate browser contexts play one island through the bundled relay in --local mode:
// join, see each other move, measure latency, drop and resume the guest's connection, and toggle spending rights.
// Usage: node tests/coop.test.cjs   (serves nothing itself: run `python3 -m http.server 8123` first)
const {chromium}=require('playwright'),{spawn}=require('node:child_process'),path=require('node:path');
const base='http://127.0.0.1:8123/';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const relay=spawn(process.execPath,[path.join(__dirname,'..','relay.cjs'),'--local'],{stdio:'pipe'});
 await new Promise(r=>relay.stdout.on('data',d=>String(d).includes('ready')&&r()));
 const b=await chromium.launch(),errors=[],results=[];
 const check=(ok,label,extra='')=>{results.push(ok);console.log(ok?'PASS':'FAIL',label,extra)};
 try{
  const hc=await b.newContext(),gc=await b.newContext();
  const host=await hc.newPage(),guest=await gc.newPage();
  for(const [p,n] of [[host,'host'],[guest,'guest']])p.on('pageerror',e=>errors.push(n+': '+e.message));
  await host.goto(base+'#relay=local');await host.waitForFunction(()=>window.__wm);
  await host.fill('.nickname','Hosty');await host.click('.hostWorld');
  await host.waitForFunction(()=>window.__wm.party().code().length===10);
  const code=await host.evaluate(()=>window.__wm.party().code());
  await host.click('text=Start adventure');await host.waitForTimeout(500);
  await guest.goto(base+'#island='+code+'&relay=local');await guest.waitForFunction(()=>window.__wm);
  await guest.fill('.nickname','Guesty');await guest.click('text=Join island');
  await guest.waitForFunction(()=>window.__wm.state()==='play'&&window.__wm.netStatus(),null,{timeout:15000});
  const seats=await host.evaluate(()=>window.__wm.party().seats());
  check(seats.length===2,'guest joined',JSON.stringify(seats.map(s=>s.name)));
  // Guest walks; host should see the guest's avatar move.
  const before=seats.find(s=>s.id!==0);
  await guest.keyboard.down('KeyD');await guest.waitForTimeout(900);await guest.keyboard.up('KeyD');await guest.waitForTimeout(300);
  const after=(await host.evaluate(()=>window.__wm.party().seats())).find(s=>s.id!==0);
  check(after.x>before.x+20,'host sees guest move',before.x+' -> '+after.x);
  await guest.waitForTimeout(4500);
  const rtt=await guest.evaluate(()=>window.__wm.party().rtt()),label=await guest.evaluate(()=>window.__wm.netStatus().label);
  check(rtt>0&&rtt<1000,'latency measured',rtt+' ms, badge "'+label+'"');
  // Connection drop: the guest must reconnect to the same seat at the same place.
  const pos=await guest.evaluate(()=>{const p=window.__wm.player();return {x:p.x,y:p.y}});
  await guest.evaluate(()=>window.__wm.party().drop());
  await guest.waitForTimeout(300);
  const mid=await guest.evaluate(()=>window.__wm.netStatus()?.label);
  await guest.waitForFunction(()=>window.__wm.netStatus()&&!/Reconnect/.test(window.__wm.netStatus().label),null,{timeout:20000});
  await guest.waitForTimeout(600);
  const seats2=await host.evaluate(()=>window.__wm.party().seats()),pos2=await guest.evaluate(()=>{const p=window.__wm.player();return {x:p.x,y:p.y}});
  check(seats2.length===2&&seats2.some(s=>s.id===before.id),'guest reconnected to the same seat','status during drop: '+mid);
  check(Math.hypot(pos2.x-pos.x,pos2.y-pos.y)<24,'guest kept position after reconnect',JSON.stringify([pos,pos2]));
  // Rights: host turns guest spending off and the guest learns about it.
  await host.evaluate(()=>window.__wm.party().spend(false));await guest.waitForTimeout(500);
  const spend=await guest.evaluate(()=>window.__wm.party().spend());
  check(spend===false,'guest receives spending permission');
  check(errors.length===0,'no page errors',errors.join(' | '));
 }catch(e){check(false,'test crashed',e.message)}
 await b.close();relay.kill();process.exit(results.every(Boolean)?0:1)
})();
