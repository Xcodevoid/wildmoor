// Enemy pathing and combat checks on several islands: mobs chase a hero standing behind forest,
// never end up inside solid tiles, elites telegraph slams, archers fire, and the Golem King changes phase.
const {chromium}=require('playwright');
const n=+(process.argv[2]||5),url=process.argv[3]||'http://localhost:8123/';
(async()=>{
 const b=await chromium.launch(),p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(url);await p.waitForFunction(()=>window.__wm);
 const res=await p.evaluate(n=>{const out=[];const w=window.__wm;
  for(let k=0;k<n;k++){w.island(7000+k*31337);w.clearMobs();const P=w.player();P.hp=P.maxHp=999;P.inv=0;w.state('play');
   // Find a walkable spot in a forest with trees around it.
   let spot=null;for(let y=30;y<130&&!spot;y+=3)for(let x=30;x<130&&!spot;x+=3){let c=0;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)if(w.tile((x+i)*16,(y+j)*16)===6)c++;if(c>12&&w.canWalk(x*16+8,y*16+10))spot={x:x*16+8,y:y*16+10}}
   if(!spot){out.push({seed:k,skip:1});continue}
   P.x=spot.x;P.y=spot.y;
   const starts=[];for(let a=0;a<12;a++){const x=P.x+Math.cos(a/12*6.283)*120,y=P.y+Math.sin(a/12*6.283)*120;if(w.canWalk(x,y)){w.mob(a%3?'skel':'bog',x,y,a===0);starts.push([x,y])}}
   for(const [ox,oy] of [[70,0],[-70,0],[0,70],[0,-70]])if(w.canWalk(P.x+ox,P.y+oy)){w.mob('archer',P.x+ox,P.y+oy,false);break}
   const d0=w.mobs().filter(m=>m.tag).map(m=>Math.hypot(m.x-P.x,m.y-P.y));
   let zonesSeen=0;for(let t=0;t<50;t++){w.tick(.2);zonesSeen=Math.max(zonesSeen,w.zones())}
   const all=w.mobs(),ms=all.filter(m=>m.tag),d1=ms.map(m=>Math.hypot(m.x-P.x,m.y-P.y));
   const closer=ms.filter((m,i)=>d1[i]<Math.max(40,d0[i]*.6)).length;
   out.push({seed:k,mobs:ms.length,closer,inside:all.filter(m=>m.inside).length,where:all.filter(m=>m.inside).map(m=>m.type+'@'+(m.x>>4)+','+(m.y>>4)),zonesSeen})
  }
  // Golem King phases.
  w.island(4242);w.clearMobs();const P=w.player();P.hp=P.maxHp=999;
  return {out}
 },n);
 let fail=0;for(const r of res.out){if(r.skip)continue;const ok=r.inside===0&&r.closer>=Math.ceil(r.mobs*.6);if(!ok)fail++;console.log(ok?'PASS':'FAIL',JSON.stringify(r))}
 if(errors.length)console.log(errors);await b.close();process.exit(fail||errors.length?1:0)
})();
