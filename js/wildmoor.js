{
/* ---------- constants & helpers ---------- */
let W=320,H=192;const T=16,MW=160,MH=160,DAY=240,KEY='wildmoor.save.v1',MAXHP=30;
const cv=document.getElementById('game'),cx=cv.getContext('2d');
cx.imageSmoothingEnabled=false;
const FONT='12px Jersey, monospace';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=Math.random;
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function makeNoise(seed){const r=mulberry(seed),P=new Float32Array(65536);for(let i=0;i<65536;i++)P[i]=r();
  const g=(a,b)=>P[((a&255)<<8)|(b&255)],s=t=>t*t*(3-2*t);
  return(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),u=s(x-xi),v=s(y-yi);return lerp(lerp(g(xi,yi),g(xi+1,yi),u),lerp(g(xi,yi+1),g(xi+1,yi+1),u),v)}}
function fbm(n,x,y){let a=0,amp=.5,f=1;for(let i=0;i<4;i++){a+=amp*n(x*f,y*f);amp*=.5;f*=2}return a/.9375}
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

/* ---------- sprites ---------- */
function mk(rows,pal){const h=rows.length,w=rows[0].length,c=canvas(w,h),g=c.getContext('2d');
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=pal[rows[y][x]];if(p){g.fillStyle=p;g.fillRect(x,y,1,1)}}return c}
function flip(c){const d=canvas(c.width,c.height),g=d.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);return d}
function silhouette(c,col){const d=canvas(c.width,c.height),g=d.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,d.width,d.height);return d}

// Ranger, facing down, north, east. The cape is layered behind the stride.
const E16='................',inkPal={k:'#21162b',h:'#482435',b:'#833932',l:'#c56736',g:'#ffd05a',p:'#ffcb8e',s:'#e98c5d',w:'#fff3bd',t:'#20747d',a:'#56c5b6',d:'#14364e',r:'#d5303c',v:'#871d3c',f:'#ff6540'};
const hair=[
'......k..kk.........',
'.....kbkkbbkkk.k....',
'...kkbllbbbbbbk.....',
'....klllbblbbbhkk...',
'..kklbbbbbblbbbhk...',
'...kbbhbbbhbbhhhhh..'];
const faces=[
 ['..khbhhbhsbhsshbhk..','...khhsspphsppshk...','...kshpkppppkphsk...','...ksspkppppkpssk...','....khpppppppphk....','....kkksppppskk.....'],
 ['..khbhhbbhbbbhhhhk..','...khhbhbhhbhhhhk...','...kshhhhhhhhhhsk...','...kshhkhhhkhhhsk...','....khhhhhhhhhhk....','....kkkhkhhhkhk.....'],
 ['..khbhhbhhbhsbshhk..','...khhbhhhhssppsk...','...khhhhsphpppkpk...','...khhhhspppppkpk...','....khhhhhppppppk...','.....kkhhhspppsk....']
];
const coat=['....krrffffrrrgk....','...kvrvvrrrrvgatk...','...kgatddddddttkk...','..kvrttattttttdsk...','..kvsddbbggbbdppk...','..kvrktttddttdkk....','..kvvkddddddddk.....'];
const cloak=['....krrffffrrrgk....','...kvrvvrrrrvvvtk...','...kgfrrrrrrrvttk...','...krrrfrrrrrvdsk...','..kvrvrfrrrvrrppk...','..krrvrrrvrrrvkk....','.kvvvrrrvvrrrvk.....'];
const stepFrames=[['.....kbbhk.kbbhk....','.....khhhk.khhhk....','....kkkkkk.kkkkkk...'],['.....kbbhk.khhhk....','....khhhhk..kkk.....','....kkkkkk..........'],['.....khhhk.kbbhk....','......kkk..khhhhk...','...........kkkkkk...']];
const PL=faces.map((face,j)=>stepFrames.map((feet,i)=>mk([...hair,...face,...(j===1?cloak:coat),...feet],inkPal)));
const PLAYER=[PL[0],PL[1],PL[2].map(flip),PL[2]];
const PWHITE=PLAYER.map(a=>a.map(c=>silhouette(c,'#fff')));
const slimeR=[E16,E16,E16,E16,E16,E16,"......kkkk......","....kkggggkk....","...kgwwgggggk...","..kgwggggggggk..","..kggkggggkggk..",".kgggkggggkgggk.",".kggggggggggggk.",".kGggggggggggGk.","..kGGGGGGGGGGk..","...kkkkkkkkkk..."];
const skelR=[E16,".....kkkkkk.....","....kwwwwwwk....","...kwwwwwwwwk...","...kwkkwwkkwk...","...kwkrwwkrwk...","...kwwwwwwwwk...","....kwkwkwkk....",".....kkkkkk.....","...kkwwwwwwkk...","..kw.kwkwk.wk...","..kw.kwwwk.wk...",".....kwwwk......",".....kw.wk......",".....kw.wk......",".....kk.kk......"];
const batA=[E16,E16,E16,E16,E16,".k....k..k....k.","kk....kkkk....kk","kpk..kprrpk..kpk","kppkkppppppkkppk",".kppppppppppppk.","..kpk.kppk.kpk..","...k...kk...k...",E16,E16,E16,E16];
const batB=[E16,E16,E16,E16,E16,E16,"......kkkk......",".....kprrpk.....","kkkkkppppppkkkkk","kppppppppppppppk",".kk..kppk..kk...",".......kk.......",E16,E16,E16,E16];

const crownR=["..y.yy.y..","..yyyyyy..","..yryyry..","..yyyyyy.."];
const chestC=[E16,E16,E16,E16,"...kkkkkkkkkk...","..kbbbbbbbbbbk..","..kbBBBBBBBBbk..","..kbBBBBBBBBbk..","..kkkkkyykkkkk..","..kbbbbyybbbbk..","..kbBBBBBBBBbk..","..kbBBBBBBBBbk..","..kbbbbbbbbbbk..","..kkkkkkkkkkkk..",E16,E16];
const chestO=[E16,E16,"...kkkkkkkkkk...","..kbbbbbbbbbbk..","..kkkkkkkkkkkk..","..kKKKKKKKKKKk..","..kKyKKKKyKKKk..","..kKKKKKKKKKKk..","..kkkkkkkkkkkk..","..kbbbbbbbbbbk..","..kbBBBBBBBBbk..","..kbBBBBBBBBbk..","..kbbbbbbbbbbk..","..kkkkkkkkkkkk..",E16,E16];
const heartR=[".kkk.kkk.","krrrkrrrk","krwrrrrrk","krrrrrrrk",".krrrrrk.","..krrrk..","...krk...","....k...."];
const HPAL={k:'#1b1420',r:'#e8433a',w:'#ffd1c8',e:'#4a3a44'};
const hearts=[0,1,2].map(m=>mk(heartR.map(row=>[...row].map((c,x)=>(c==='r'||c==='w')&&(m===2||(m===1&&x>4))?'e':c).join('')),HPAL)); // full, half, empty
const CHPAL={k:'#2a1810',b:'#a0643a',B:'#7a4526',y:'#ffd34a',K:'#2a1810'};
const CHEST=[mk(chestC,CHPAL),mk(chestO,CHPAL)];

const MOBS={
  slime:{name:'Meadow slime',where:'Grass and beaches',hp:3,spd:22,dmg:1,xp:3,r:5,aggro:90,hop:1,spr:[mk(slimeR,{k:'#173a1d',g:'#7ce765',G:'#319958',w:'#d8ffd0'})]},
  bog:{name:'Bog slime',where:'Deep forest',hp:5,spd:26,dmg:1,xp:5,r:5,aggro:100,hop:1,spr:[mk(slimeR,{k:'#2a1638',g:'#a066d0',G:'#7444a0',w:'#f0d8ff'})]},
  skel:{name:'Skeleton',where:'Forest, after dark',hp:7,spd:34,dmg:2,xp:8,r:5,aggro:120,spr:[mk(skelR,{k:'#2a2430',w:'#ece6d6',r:'#ff4040'})]},
  bat:{name:'Night bat',where:'Everywhere at night',hp:2,spd:50,dmg:1,xp:4,r:5,aggro:130,fly:1,spr:[mk(batA,{k:'#1a1020',p:'#6a4a8a',r:'#ffdd44'}),mk(batB,{k:'#1a1020',p:'#6a4a8a',r:'#ffdd44'})]},
  archer:{name:'Bone archer',where:'Ruins and woods at night',hp:5,spd:30,dmg:1,xp:9,r:5,aggro:150,ranged:1,spr:[mk(skelR,{k:'#1e2a24',w:'#d8e3c6',r:'#6dff8a'})]},
  golem:{name:'Rock golem',where:'Stony hills',hp:14,spd:18,dmg:3,xp:15,r:6,aggro:100,spr:[]},
  king:{name:'Golem King',where:'His lair in the peaks',hp:80,spd:26,dmg:4,xp:120,r:12,aggro:150,boss:1,spr:[]}
};
const stoneRows=[
'.......kkkkkk.......',
'......kllllddk......',
'.....klrrrdddhk.....',
'.....krrkkkkrhk.....',
'..kk.kkkykkykkk.kk..',
'.kllkkdkkkkkkdkkllk.',
'kllrrkkrddddrkkrdddk',
'krrddkdkkrrkkdkdddhk',
'kdddhkrllkkldrkdhhhk',
'.kkkkklrkyykrdkkkkk.',
'.kllkkrkywwykdkkllk.',
'klrrdkdkywwykhkrdddk',
'krrdhkdrykkykhkdddhk',
'kdddhkkddrrdhkkdhhhk',
'.kkkkkrkkkkkkrkkkkk.',
'....krrrkhhkrrrk....',
'....kddhk..kddhk....',
'...klrrdk..klrrdk...',
'...kdddhk..kdddhk...',
'...kkkkkk..kkkkkk...'];
MOBS.golem.spr=[mk(stoneRows,{k:'#221f36',l:'#c2b398',r:'#93887c',d:'#625a61',h:'#413648',w:'#fffaa2',y:'#ffab21'})];
MOBS.king.spr=[mk(stoneRows,{k:'#21182b',l:'#ffbc53',r:'#aa5c3c',d:'#67313b',h:'#432037',w:'#fff3ad',y:'#ff4e26'})];
function slime(g,b,w,l){return mk([
 E16,E16,E16,E16,E16,'......kkkk......','....kkwllgkk....','...kwwlllgggk...','..kwllgggggggk..','..kllkggggkggk..','.klggkggggkgggk.','.kggppggggppgbk.','kgggggggggggggbk','kbgggglggggggbbk','.kbbbbbbbbbbbbk.','..kkkkkkkkkkkk..'],{k:'#26213b',g,b,w,l,p:'#ff9b78'})}
MOBS.slime.spr=[slime('#7ce765','#299868','#fffccb','#bbf484')];
MOBS.bog.spr=[slime('#aa78ed','#78479b','#f6deff','#efa7ff')];
for(const m of Object.values(MOBS))m.white=m.spr.map(c=>silhouette(c,'#fff'));
const CROWN=mk(crownR,{y:'#ffd34a',r:'#e8433a'});

const merchR=["......kkkk......",".....kcccck.....","....kcccccck....","...kccCCCCcck...","...kcCssssCck...","...kcskssksck...","...kcswwwwsck...","..kccwwwwwwcck..","..kcccwwwwccck..",".kcccccyyccccbk.",".kcCcccccccCbbk.",".kcCcccccccCbbk.",".kcCCcccccCCkk..",".kccccccccccck..","..kCCCCCCCCCk...","..kkkkkkkkkkk..."];
const MERCH=mk(merchR,{k:'#1b1420',c:'#8a3a5a',C:'#5e2440',s:'#f4c79e',y:'#ffd34a',b:'#a0643a',w:'#ece6d6'});
const BLADE=['#e8eef5','#cfd8e0','#bfe6ff','#9fffd8'];
function icon(g,id,x,y){const r=(c,a,b,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x+a,y+b,w,h)};
  if(id==='potion'){r('#a0643a',3,0,2,1);r('#bfe6ff',3,1,2,2);r('#1b1420',0,3,8,5);r('#e8433a',1,3,6,4);r('#ffb0a0',2,4,1,2)}
  else if(id==='sword'){for(let i=0;i<5;i++)r(BLADE[Math.min(3,(P&&P.sword)||1)],3+i,4-i,1,1),r('#1b1420',4+i,4-i,1,1);r('#ffd34a',1,5,3,1);r('#ffd34a',2,4,1,3);r('#7a4526',0,7,2,1)}
  else if(id==='armor'){r('#1b1420',0,0,8,8);r('#9aa3ad',1,1,6,6);r('#6b737c',3,2,2,4);r('#1b1420',3,0,2,1);r('#c8d0d8',1,1,1,2)}
  else if(id==='boots'){r('#1b1420',1,0,5,8);r('#a0643a',2,1,3,5);r('#1b1420',1,5,7,3);r('#7a4526',2,5,5,2);r('#ffd34a',2,2,3,1)}
  else if(id==='lantern'){r('#3a3834',3,0,2,1);r('#3a3834',1,1,6,1);r('#1b1420',1,2,6,5);r('#ffd34a',2,2,4,4);r('#fff1a8',3,3,1,2);r('#3a3834',1,7,6,1)}
  else if(id==='heart')g.drawImage(hearts[0],x-1,y)}
const SHOP=[
  {id:'potion',key:'potions',names:['Potion'],costs:[10,10,10,10,10],desc:'Q to drink: heals 3 hearts',consumable:1},
  {id:'sword',key:'sword',names:['Iron sword','Steel sword','Mythril sword'],costs:[25,60,120],desc:'+1 sword damage per tier'},
  {id:'armor',key:'armor',names:['Leather armour','Chain mail','Plate armour'],costs:[30,70,140],desc:'Reduce damage by 1 per hit · minimum 1'},
  {id:'heart',key:'hcb',names:['Heart container'],costs:[50,80,120],desc:'Gain one permanent heart · 3 upgrades'},
  {id:'boots',key:'boots',names:['Swift boots','Wind boots'],costs:[40,90],desc:'+15% move speed per tier'},
  {id:'lantern',key:'lantern',names:['Lantern'],costs:[30],desc:'See farther at night'}];
// Camp merchant. Upgrade tiers live on the player so previously bought gear carries forward.
const extraWares=[
 ['gloves','Duelist gloves',55,'Swing your sword 25% faster'],
 ['feather','Gale feather',40,'Dash again in 0.45s instead of 0.7s'],
 ['satchel','Potion satchel',22,'Carry up to 10 healing potions'],
 ['magnet','Lodestone',24,'Double pickup range for coins and hearts'],
 ['compass','Treasure compass',45,'Reveal unopened chests on both maps'],
 ['ember','Phoenix ember',35,'Revive once with a quarter of your health (at least 3 hearts)'],
 ['axe','Steel axe',18,'Fell a tree in two hits'],
 ['pick','Steel pickaxe',20,'Break a rock in two hits'],
 ['saw','Forester’s saw',28,'Gather 2 extra wood per tree'],
 ['chisel','Stone chisel',30,'Gather 2 extra stone per rock']
].map(([id,name,price,desc])=>({id,key:id,names:[name],costs:[price],desc}));
SHOP.push(...extraWares);
const tradeOptions=[
 {id:'wood',names:['Sell 3 wood'],resource:0,amount:3,reward:3,desc:'Trade one bundle for coins'},
 {id:'stone',names:['Sell 2 stone'],resource:1,amount:2,reward:4,desc:'Trade one stack for coins'}
];
const marketTabs=['Gear','Supplies','Workshop'];
const stockByTab=[
 [1,2,3,4,6,7].map(i=>SHOP[i]),
 [0,5,8,9,10,11].map(i=>SHOP[i]),
 [...SHOP.slice(12),...tradeOptions]
];
let shopTab=0,shopSel=0,shopMsg='',shopMsgT=0;
const potionLimit=()=>P.satchel?10:5;
const dashTime=()=>P.feather?.45:.7;
const amountFor=kind=>kind===1?4+2*P.saw:2+2*P.chisel;
const requiredHits=kind=>(kind===1?P.axe:P.pick)?2:3;
const wareName=w=>w.names[Math.min(P[w.key]||0,w.names.length-1)];
const wareCost=w=>w.consumable?(P.potions<potionLimit()?w.costs[0]:null):(w.key==='hcb'&&P.maxHp>=MAXHP?null:(w.costs[P[w.key]]??null));
const shopStock=()=>stockByTab[shopTab];
function shopStatus(msg,success){
 shopMsg=msg;shopMsgT=2;
 if(success){SFX.coin();persist();lastScreen=''}
 else beep(140,.12,'square',.035)
}
// Bulk selling keeps a reserve for building, and asks once before trading.
const RESERVE=20;let surplusArmed=0;
function surplusOffer(){const wood=Math.max(0,Math.floor((materials[0]-RESERVE)/3)),stone=Math.max(0,Math.floor((materials[1]-RESERVE)/2));return {wood,stone,coins:wood*3+stone*4}}
function sellSurplus(confirmed){
 if(coop.action('surplus',1))return;
 const o=surplusOffer();
 if(!o.coins)return shopStatus('Nothing to spare · '+RESERVE+' wood and stone are kept for building.',false);
 if(!confirmed&&performance.now()>surplusArmed){surplusArmed=performance.now()+4000;lastScreen='';return shopStatus('Press again to sell '+o.wood*3+' wood and '+o.stone*2+' stone for '+o.coins+' coins.',false)}
 surplusArmed=0;materials[0]-=o.wood*3;materials[1]-=o.stone*2;P.coins+=o.coins;
 shopStatus('Sold '+o.wood*3+' wood and '+o.stone*2+' stone for '+o.coins+' coins.',true)
}
function buy(w){if(coop.action('buy',[shopTab,shopStock().indexOf(w)]))return;
 if(state!=='shop'||!w)return;
 if(w.resource!==undefined){
   if(materials[w.resource]<w.amount)return shopStatus('You need '+w.amount+' '+w.id+' to sell.',false);
   materials[w.resource]-=w.amount;P.coins+=w.reward;
   return shopStatus('Sold '+w.amount+' '+w.id+' for '+w.reward+' coins.',true)
 }
 const price=wareCost(w),name=wareName(w);
 if(price===null)return shopStatus(w.consumable?'Potion bag full':w.id==='ember'?'You already carry an ember.':w.key==='hcb'?'Your heart is already at its maximum.':'You already own this upgrade.',false);
 if(P.coins<price)return shopStatus('You need '+(price-P.coins)+' more coins.',false);
 P.coins-=price;P[w.key]++;
 if(w.key==='hcb'){P.maxHp=Math.min(MAXHP,P.maxHp+2);P.hp=Math.min(P.maxHp,P.hp+2)}
 if(w.key==='compass')atlasDirty=true;
 shopStatus('Bought '+name+' for '+price+' coins.',true)
}
function chooseTab(i){
 shopTab=(i+marketTabs.length)%marketTabs.length;shopSel=0;shopMsgT=0;lastScreen='';
 beep(510,.06,'triangle',.04)
}
function shopKeys(dt){
 shopMsgT-=dt;
 if(hit('close')){closePanel();return}
 if(hit('left')||hit('right')){chooseTab(shopTab+(hit('left')?-1:1));return}
 const stock=shopStock();
 if(hit('up')||hit('down')){
   shopSel=(shopSel+(hit('up')?-1:1)+stock.length)%stock.length;
   beep(440,.05,'triangle',.04);
 }
 if(hit('ok')||hit('use'))buy(stock[shopSel])
}
const marketIcons={
 gloves:['...kk.k.k...','..kbykykyk..','..kbayayak..','..kbayayakk.','.kkbaaaabyk.','kakbbbbbbbk.','kbaaaabbcbk.','.kbbbbbbck..','..kcccccok..','..kyyyyyyk..','..kbbbbbbk..','...kkkkkk...'],
 feather:['........kkk.','......kkwwk.','.....kcwwsk.','....kcwwssk.','...kcwwskk..','..kcwwsssk..','..kwssskk...','..kcsskk....','..kwkk......','.kyk........','kyk.........','kk..........'],
 magnet:['...kkkkkk...','..krrrrrrk..','.krwrrrbbbk.','.krkkkkkbbk.','.krk...kbbk.','.krk...kbbk.','.krk...kbbk.','.kwk...kwwk.','.ksk...kssk.','.kkk...kkkk.','............','............'],
 compass:['.....kk.....','...kkyykk...','..kywwwwyk..','.kywwwwrwyk.','.kwwwrrrwwk.','.kywrrrwwyk.','.kwwwsswwwk.','.kywssswwyk.','..kywwwwyk..','...kkyykk...','.....kk.....','............'],
 ember:['.....k......','....krk.....','....krk..k..','..k.kark.krk','..krkaykkark','.krraaaarrk.','.krrayyaark.','.kraywwyark.','..krywwyak..','...kryyak...','....kkkk....','............'],
 saw:['..........kk','........kkwk','......kkwwsk','....kkwwsskk','..kkwwsskk..','.kbbyskk....','kbaabk......','kakabk......','kbbbk.......','.kkk........','............','............'],
 chisel:['........kkk.','.......kllsk','......klldk.','.....kllsk..','....klldk...','...kyysk....','..kbayk.....','.kbabk......','kbbbk.......','kbbk........','.kk.........','............'],
 lantern:['....kkkk....','...ka..ak...','...ka..ak...','..kbbbbbbk..','.kyyyyyyyyk.','..kbywwybk..','..kbywwybk..','..kbayyabk..','..kbaaaabk..','.kyyyyyyyyk.','..kbbbbbbk..','...kkkkkk...'],
 potion:['....kkkk....','....kaak....','....kslk....','...klwwlk...','..klwwwwlk..','.klrrrrrrlk.','.klrwrrrblk.','.klrrrbbblk.','.ksrbbbbbdk.','..ksdddddk..','...kkkkkk...','............'],
 armor:['..kk....kk..','.klwkkkkwlk.','klwlsssslsdk','klllswwslsdk','kkkssllsskkk','..kllssldk..','..klsllsdk..','..kssllsdk..','..kdyayydk..','..kddddddk..','...kkkkkk...','............'],
 boots:['..kkkkkk....','..kyaayk....','..kabbck....','..kabbck....','..kabcck....','..kyyyyk....','..kabbckkk..','..kabbbaaak.','..kbbbbbbbk.','..kdddddddk.','..kkkkkkkkk.','............']
};
function shopArt(w){
 const index={sword:0,axe:1,pick:2,satchel:3,wood:4,stone:5}[w.id];
 if(index!==undefined)return toolArt[index];
 if(w.id==='heart')return hearts[0];
 return mk(marketIcons[w.id],{...gearColors,r:'#f35242',c:'#4dc8c0',o:'#e98f3d'})
}
function shopView(el){
 el.classList.add('shop');
 const header=document.createElement('div');header.className='shophead';el.append(header);
 put(header,MERCH);
 const h=document.createElement('h1');h.textContent='Merchant';header.append(h);
 const wallet=document.createElement('div');wallet.className='wallet';header.append(wallet);
 supply(wallet,sprite('coin'),'',P.coins);supply(wallet,toolArt[4],'',materials[0]);supply(wallet,toolArt[5],'',materials[1]);
 [...wallet.children].forEach((e,i)=>{e.title=['Coins','Wood','Stone'][i];e.setAttribute('aria-label',e.textContent+' '+e.title)});
 const tabs=document.createElement('nav');tabs.className='marketTabs';tabs.setAttribute('aria-label','Shop departments');el.append(tabs);
 marketTabs.forEach((name,i)=>{const b=button(tabs,name,()=>chooseTab(i),'marketTab step');b.setAttribute('aria-pressed',i===shopTab)});
 const rows=document.createElement('div');rows.className='wares';el.append(rows);
 shopStock().forEach((w,i)=>{
   const sell=w.resource!==undefined,cost=sell?w.reward:wareCost(w);
   const price=cost===null?(w.consumable?'Full':w.id==='ember'?'Held':'Owned'):(sell?'+':'')+cost;
   const row=button(rows,wareName(w),()=>{shopSel=i;buy(w)},'row ware',i,price);
   const title=row.firstChild,detail=document.createElement('small');
   detail.textContent=w.consumable?'Heal 3 hearts · '+P.potions+'/'+potionLimit()+' in bag':w.desc;
   title.append(detail);const wrap=document.createElement('div');wrap.className='itemart';put(wrap,shopArt(w));row.prepend(wrap);
   const priceEl=row.lastChild;
   if(cost!==null){put(priceEl,sprite('coin'));priceEl.setAttribute('aria-label',price+' coins')}
   const available=sell?materials[w.resource]>=w.amount:cost!==null&&P.coins>=cost;
   row.classList.toggle('poor',!available);row.classList.toggle('sale',sell)
 });
 const foot=document.createElement('div');foot.className='shopfoot';el.append(foot);
 const info=document.createElement('div');info.id='shopinfo';info.setAttribute('role','status');foot.append(info);
 {const o=surplusOffer();const b=button(foot,performance.now()<surplusArmed?'Confirm · +'+o.coins+' coins':'Sell surplus',()=>sellSurplus(),'row exitShop');b.title='Sell wood and stone above '+RESERVE+' each';if(!o.coins)b.classList.add('poor')}
 button(foot,'Leave Shop',closePanel,'row exitShop')
}
function updateMarketUI(){
 if(lastChoice!==shopSel){
   [...$('panel').querySelectorAll('.ware')].forEach((b,i)=>{
     b.classList.toggle('on',i===shopSel);
     if(i===shopSel&&$('panel').scrollHeight>$('panel').clientHeight)b.scrollIntoView({block:'nearest'})
   });
   lastChoice=shopSel
 }
 const info=shopMsgT>0?shopMsg:touch?'Tap an item to trade.':'← →  Browse     ↑ ↓  Select     Enter  Trade';
 if($('shopinfo').textContent!==info)$('shopinfo').textContent=info
}

const CHAIN=[
  {name:'Slime trouble',desc:'Defeat 5 meadow slimes',kind:'kill',mob:'slime',n:5,c:15,x:10},
  {name:'Treasure hunter',desc:'Open 2 chests',kind:'chest',n:2,c:15,x:10},
  {name:'Cartographer',desc:'Explore 15% of the island',kind:'explore',n:15,c:20,x:15},
  {name:'Into the woods',desc:'Defeat 5 bog slimes',kind:'kill',mob:'bog',n:5,c:25,x:20},
  {name:'Night watch',desc:'Defeat 4 night bats',kind:'kill',mob:'bat',n:4,c:25,x:20},
  {name:'Seasoned',desc:'Reach level 5',kind:'level',n:5,c:30,x:0},
  {name:'Bone collector',desc:'Defeat 4 skeletons',kind:'kill',mob:'skel',n:4,c:35,x:30},
  {name:'Rock breaker',desc:'Defeat 3 rock golems',kind:'kill',mob:'golem',n:3,c:50,x:40},
  {name:'Explorer',desc:'Explore 45% of the island',kind:'explore',n:45,c:40,x:40},
  {name:'Hoarder',desc:'Open 8 more chests',kind:'chest',n:8,c:50,x:40},
  {name:'Dethrone the king',desc:'Defeat the Golem King',kind:'boss',n:1,c:120,x:0}];
const SHORT={slime:'Slimes',bog:'Bog slimes',skel:'Skeletons',bat:'Bats',golem:'Golems'};
function qDef(i){if(i<CHAIN.length)return CHAIN[i];const k=i-CHAIN.length,mob=['slime','bog','skel','golem','bat'][k%5],n=[8,6,5,3,5][k%5]+Math.floor(k/5)*2;
  return{name:'Bounty #'+(k+1),desc:'Defeat '+n+' '+MOBS[mob].name.toLowerCase()+'s',kind:'kill',mob,n,c:20+k*6,x:15+k*5,bounty:1}}
let Q={next:0,active:[],claimed:0},killsBy={},exLand=0,landCount=1,boardMsg=[];
const openedCount=()=>chests.filter(c=>c.open).length;
function qBase(d){return d.kind==='kill'?(killsBy[d.mob]||0):d.kind==='chest'?openedCount():0}
function qProg(q){const d=qDef(q.i);let v;
  if(d.kind==='kill')v=(killsBy[d.mob]||0)-q.base;else if(d.kind==='chest')v=openedCount()-Math.min(q.base,Math.max(0,chests.length-d.n));
  else if(d.kind==='explore')v=Math.floor(exLand/landCount*100);else if(d.kind==='level')v=P.lvl;else v=bossDead?1:0;
  return Math.min(v,d.n)}
function qLabel(q){const d=qDef(q.i),v=qProg(q);
  return(d.kind==='kill'?SHORT[d.mob]:d.kind==='chest'?'Chests':d.kind==='explore'?'Explore':d.kind==='level'?'Level':'Golem King')+' '+(d.kind==='explore'?v+'/'+d.n+'%':v+'/'+d.n)}
function qFill(){while(Q.active.length<3){const d=qDef(Q.next);Q.active.push({i:Q.next,base:qBase(d),done:false});Q.next++}}
function qCheck(){let ch=false;for(const q of Q.active)if(!q.done&&qProg(q)>=qDef(q.i).n){q.done=true;ch=true;toast('Quest done: '+qDef(q.i).name,'#9fffd8');toast('Claim it at the quest board','#b9c7b4');SFX.chest()}
  if(ch)renderQuests()}
function qClaim(){if(coop.action('quest')){boardMsg=[];return}boardMsg=[];const left=[];
  for(const q of Q.active){if(!q.done){left.push(q);continue}const d=qDef(q.i);P.coins+=d.c;Q.claimed++;boardMsg.push('+'+d.c+'c'+(d.x?' +'+d.x+'xp':'')+'  '+d.name);if(d.x)gainXp(d.x,P.x,P.y)}
  Q.active=left;if(boardMsg.length){SFX.coin();qFill();persist();renderQuests()}}
function renderQuests(){hudStamp=""}
/* ---------- tiles ---------- */
// 0 deep 1 water 2 sand 3 grass 4 flowers 5 forest 6 tree(forest) 7 hill 8 rock 9 peak 10 tree(grass) 11 dirt 12 flagstone 13 pillar 14 snow
const SOLID=[1,1,0,0,0,0,1,0,1,1,1,0,0,1,1,1];
const GROUND=[0,1,2,3,4,5,5,7,7,9,3,11,12,12,14,3];
const LAYER=[0,1,2,4,4,5,5,6,6,7,4,3,2.5,2.5,8];
const MAPRGB_T=[[95,149,176],[127,179,200],[233,217,160],[156,194,122],[170,200,128],[110,154,90],[84,130,72],[184,169,138],[150,140,120],[138,127,112],[120,165,96],[200,163,110],[176,170,158],[96,90,84],[244,239,226]];
SOLID.push(0,0,0,1,0,1);GROUND.push(9,14,12,7,1,9);
MAPRGB_T.push([150,140,120],[90,85,130],[212,238,255],[119,67,143],[110,233,248],[130,188,212],[49,40,80]);
const PXF=(g,c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const TILES=(()=>{const r=mulberry(7),px=PXF;
  const tc=fn=>{const c=canvas(16,16);fn(c.getContext('2d'));return c};
  const speck=(g,cols,n)=>{for(let i=0;i<n;i++)px(g,cols[(r()*cols.length)|0],(r()*16)|0,(r()*16)|0)};
  const blades=(g,dark,light,n)=>{for(let i=0;i<n;i++){const x=(r()*15)|0,y=1+(r()*13)|0;px(g,dark,x,y,1,2);px(g,light,x+1,y,1,1)}};
  const at=()=>[2+(r()*11)|0,3+(r()*10)|0];
  // grass
  const grass=g=>{px(g,'#81bb56',0,0,16,16);speck(g,['#75b151','#91c45f','#80b755'],46);blades(g,'#53974a','#b6d969',7)};
  const tuft=g=>{grass(g);const[x,y]=at();for(const[a,b,h]of[[0,1,4],[2,-1,6],[4,0,5],[6,2,3]]){px(g,'#367b48',x+a,y+b,1,h);px(g,'#d4e964',x+a,y+b,1,1)}};
  const stones=g=>{grass(g);for(let k=0;k<2;k++){const[x,y]=at();px(g,'#3c3a35',x,y+2,4,1);px(g,'#8e8b80',x,y,4,2);px(g,'#c2beb2',x,y,2,1)}};
  const shroom=g=>{grass(g);const[x,y]=at();px(g,'#f3ead2',x+1,y+1,1,2);px(g,'#d8433a',x,y,3,1);px(g,'#ff9a8a',x,y,1,1);px(g,'#2a6a2a',x-1,y+3,5,1)};
  const clover=g=>{grass(g);for(let k=0;k<3;k++){const[x,y]=at();px(g,'#92ca60',x-1,y,3,1);px(g,'#92ca60',x,y-1,1,3);px(g,'#53974a',x,y+1)}};
  const flowers=g=>{grass(g);for(let i=0;i<3;i++){const[x,y]=at(),c=['#fff6e0','#ffd84a','#ff8fb8','#a9c8ff'][(r()*4)|0];px(g,'#367b48',x,y+2,1,2);px(g,c,x-1,y,3,1);px(g,c,x,y-1,1,3);px(g,'#e0a020',x,y)}};
  // forest floor
  const forest=g=>{px(g,'#367556',0,0,16,16);speck(g,['#306850','#407c53','#3b7753','#2f6d4b'],60);blades(g,'#245430','#3e8048',4)};
  const fern=g=>{forest(g);const[x,y]=at();for(let k=0;k<4;k++){px(g,'#4f9c55',x-k,y-k,1,1);px(g,'#4f9c55',x+k,y-k,1,1);px(g,'#3a7d42',x,y-k)}};
  const redshroom=g=>{forest(g);for(let k=0;k<2;k++){const[x,y]=at();px(g,'#ece6d6',x+1,y+1,1,2);px(g,'#c0302a',x,y,3,1);px(g,'#fff',x+1,y)}};
  const log=g=>{forest(g);const[x,y]=at();px(g,'#2a1810',x-1,y-1,8,5);px(g,'#6b4426',x,y,6,3);px(g,'#8a5a32',x,y,6,1);px(g,'#c8a070',x+6,y,1,3);px(g,'#4f8a3e',x+2,y-1,2,1)};
  const leaves=g=>{forest(g);speck(g,['#8a6a2a','#a0602a','#6a7a2a'],10)};
  // sand
  const sand=g=>{px(g,'#e6cf8c',0,0,16,16);speck(g,['#dcc27c','#f0dc9e','#e0c784'],44);for(let k=0;k<2;k++){const x=(r()*10)|0,y=2+(r()*12)|0;px(g,'#d4ba72',x,y,4,1);px(g,'#f2e0a8',x+1,y-1,3,1)}};
  const shell=g=>{sand(g);const[x,y]=at();px(g,'#fff3e0',x,y,3,2);px(g,'#e8a0a0',x+1,y,1,2);px(g,'#c8b07a',x,y+2,3,1)};
  const star=g=>{sand(g);const[x,y]=at();px(g,'#ff8a5a',x-1,y,3,1);px(g,'#ff8a5a',x,y-1,1,3);px(g,'#ff8a5a',x-2,y+2);px(g,'#ff8a5a',x+2,y+2)};
  const drift=g=>{sand(g);const[x,y]=at();px(g,'#7a6048',x-2,y+1,8,1);px(g,'#a88a6a',x-2,y,8,1);px(g,'#a88a6a',x+4,y-1,2,1)};
  // hill
  const hill=g=>{px(g,'#8e8b78',0,0,16,16);speck(g,['#85826f','#9a9783','#888571'],56);for(let i=0;i<2;i++){const x=(r()*13)|0,y=(r()*13)|0;px(g,'#6e6b5e',x,y+1,3,1);px(g,'#b4b19c',x,y,2,1)}};
  const drygrass=g=>{hill(g);const[x,y]=at();for(const[a,h]of[[0,3],[2,5],[4,4]]){px(g,'#8a8a4a',x+a,y-h+3,1,h);px(g,'#c8c070',x+a,y-h+3)}};
  const crack=g=>{hill(g);let[x,y]=at();for(let k=0;k<6;k++){px(g,'#5f5c4f',x,y);px(g,'#a8a590',x+1,y);x+=r()<.5?1:0;y++}};
  // dirt
  const dirt=g=>{px(g,'#deb16b',0,0,16,16);speck(g,['#d6a467','#ecc27c','#d39f5c'],56);for(let k=0;k<3;k++){const[x,y]=at();px(g,'#ba8050',x,y+1,2,1);px(g,'#f7db91',x,y,2,1)}};
  // flagstone
  const flag=moss=>g=>{px(g,'#55524c',0,0,16,16);
    for(const[sx,sy,w]of[[0,0,8],[8,0,8],[-4,8,8],[4,8,8],[12,8,8]]){const x0=Math.max(0,sx),x1=Math.min(16,sx+w-1);if(x1<=x0)continue;
      px(g,'#8d897e',x0,sy,x1-x0,7);px(g,'#a8a498',x0,sy,x1-x0,1);px(g,'#74706a',x0,sy+6,x1-x0,1);speck(g,[],0)}
    speck(g,['#7f7b72','#99958a'],20);if(r()<.6){let x=(r()*14)|0,y=(r()*12)|0;for(let k=0;k<4;k++)px(g,'#4a4740',x+k%2,y+k)}
    if(moss)for(let k=0;k<14;k++)px(g,r()<.5?'#5f8a46':'#4a7a3a',(r()*16)|0,(r()*16)|0)};
  // peaks & snow
  const peak=g=>{px(g,'#575369',0,0,16,16);speck(g,['#4e4a60','#625e76','#5a566e'],60);
    for(let k=0;k<3;k++){let x=(r()*12)|0,y=(r()*14)|0;const L=4+(r()*5)|0;for(let j=0;j<L;j++){px(g,'#78748e',x,y);px(g,'#3f3c50',x,y+1);x++;if(r()<.5)y+=r()<.5?-1:1}}};
  const snow=g=>{px(g,'#e8eef5',0,0,16,16);speck(g,['#dce6f0','#f6f9fc','#d6e0ec'],40);for(let k=0;k<3;k++){let x=(r()*12)|0,y=(r()*14)|0;for(let j=0;j<5;j++){px(g,'#c5d3e6',x+j,y+((j%3)?0:1))}}
    if(r()<.3){const[x,y]=at();px(g,'#575369',x,y,3,2);px(g,'#78748e',x,y,2,1)}};
  // water (2 frames)
  const water=(base,dk,hi)=>f=>tc(g=>{px(g,base,0,0,16,16);const rr=mulberry(5);for(let i=0;i<16;i++)px(g,dk,(rr()*16)|0,(rr()*16)|0);
    for(let k=0;k<3;k++){const x=(k*6+f*2+3)%14,y=k*5+3;px(g,hi,x,y,3,1);px(g,hi,x+3,y+1,2,1)}});
  const w0=water('#285a98','#2b629e','#377bb8'),w1=water('#359db5','#3195a8','#67d1cc');
  const V=(...fns)=>fns.map(f=>tc(f));
  return[
    [w0(0),w0(1)],[w1(0),w1(1)],
    V(sand,sand,sand,sand,shell,star,drift,shell),
    V(grass,grass,grass,grass,tuft,stones,clover,shroom,tuft,clover),
    V(flowers,flowers,flowers,flowers),
    V(forest,forest,forest,forest,fern,redshroom,log,leaves,fern,leaves),
    null,
    V(hill,hill,hill,hill,drygrass,crack,drygrass),
    null,
    V(peak,peak,peak,peak),
    null,
    V(dirt,dirt,dirt,dirt),
    V(flag(0),flag(0),flag(1),flag(1),flag(1)),
    null,
    V(snow,snow,snow,snow)
  ]})();
// fringes: jagged edges where a higher terrain overlaps a lower one
const DIRS=[[0,-1],[1,0],[0,1],[-1,0]]; // N E S W
const dep=(p,i)=>clamp(Math.round(2.2+1.3*Math.sin(i*.9+p*2.1)+.8*Math.sin(i*2.3+p)),1,4);
const EDGE={1:'#6ab2e6',2:'#cdb36e',3:'#53974a',4:'#53974a',5:'#24552e',7:'#6e6b5e',9:'#3f3c50',11:'#7d5c34',14:'#b8c8de'};
const FR={},FOAM=[];
{const bandXY=(d,i,k)=>d===0?[i,k]:d===2?[i,15-k]:d===3?[k,i]:[15-k,i];
  for(const key of Object.keys(EDGE)){const src=TILES[key][0].getContext('2d').getImageData(0,0,16,16).data;FR[key]=[];
    for(let d=0;d<4;d++){FR[key][d]=[0,1].map(p=>{const c=canvas(16,16),g=c.getContext('2d');
      for(let i=0;i<16;i++){const D=dep(p,i);for(let k=0;k<=D;k++){const[x,y]=bandXY(d,i,k);
        if(k===D){if(key!=='1'){g.fillStyle=EDGE[key];g.globalAlpha=.55;g.fillRect(x,y,1,1);g.globalAlpha=1}}
        else{const o=(y*16+x)*4;g.fillStyle=`rgb(${src[o]},${src[o+1]},${src[o+2]})`;g.fillRect(x,y,1,1)}}}
      return c})}}
  for(let d=0;d<4;d++){FOAM[d]=[0,1].map(p=>[0,1].map(f=>{const c=canvas(16,16),g=c.getContext('2d');
    for(let i=0;i<16;i++){const D=dep(p,i);if((i+f*2)%5!==0){const[x,y]=bandXY(d,i,D);PXF(g,'#e8f6ff',x,y)}if((i+f*3)%4===0){const[x,y]=bandXY(d,i,D+2);PXF(g,'#bfe6ff',x,y)}}
    return c}))}}
// cliffs on the south face of hills (short) and peaks (tall)
const CLIFF=[[5,'#b4b19c','#6e6b5e','#5a5749','#3f3d34'],[8,'#7a7690','#47445a','#3a374c','#26243a']].map(([h,top,face,str,bot],j)=>[0,1].map(v=>{
  const c=canvas(16,16),g=c.getContext('2d'),r=mulberry(40+v+j*9);
  PXF(g,face,0,16-h,16,h);PXF(g,top,0,16-h,16,1);PXF(g,bot,0,15,16,1);
  for(let x=1;x<16;x+=3){const xx=x+((r()*2)|0);PXF(g,str,xx,17-h,1,h-2)}
  for(let k=0;k<h;k++)PXF(g,top,(r()*16)|0,16-h+1+((r()*(h-2))|0));return c}));
// boulders drawn over hill ground
const ROCKS=[0,1,2].map(v=>{const c=canvas(16,16),g=c.getContext('2d'),r=mulberry(70+v),cols=['#47415b','#5c586d','#7b7e92','#a1a7b6','#ddd6c8'];
  const blobs=v===1?[[6,9,5.5,5],[12,11,3.5,3.5]]:[[8,8.5,7.6,6.5]];
  const ins=(x,y)=>blobs.some(([a,b,rx,ry])=>((x+.5-a)/rx)**2+((y+.5-b)/ry)**2<=1);
  PXF(g,'rgba(0,0,0,.25)',3,13,12,2);
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){if(!ins(x,y))continue;
    if(!ins(x-1,y)||!ins(x+1,y)||!ins(x,y-1)||!ins(x,y+1)){PXF(g,'#2e2c29',x,y);continue}
    const bl=blobs.find(([a,b,rx,ry])=>((x+.5-a)/rx)**2+((y+.5-b)/ry)**2<=1),s=((x-bl[0])/bl[2]+(y-bl[1])/bl[3]*1.2)+(r()-.5)*.5;
    PXF(g,cols[clamp(Math.round(2.6-s*1.6),0,4)],x,y);if(v===2&&y<bl[1]-1&&r()<.6)PXF(g,r()<.5?'#5f8a46':'#76a052',x,y)}
  return c});
// trees: two tiles tall, drawn in depth order so you can walk behind them
// Clusters of stepped leaf masses with warm rim light and cool shadows
const palettes=[
 ['#193640','#185245','#22704a','#409249','#7dbb46','#bada55','#f5e582'],
 ['#183545','#174a49','#1b684c','#268750','#56ac48','#97d551','#dce96e'],
 ['#302341','#663040','#a03935','#c85c2e','#ed8835','#fdb435','#ffdf6b'],
 ['#19293e','#143950','#175057','#20685b','#30835b','#64a85a','#9ccc65']
];
function oak(seed,p){
 const c=canvas(42,49),g=c.getContext('2d'),r=mulberry(seed),px=(x,y,w,h,i)=>PXF(g,p[i],x,y,w,h);
 for(let j=0;j<20;j++){
  let a=j<9?Math.floor((9-j)*.8):0,b=j>14?Math.floor((j-14)*.8):0;
  for(const d of [-1,1]){
   PXF(g,'#271e30',16+a*d-b,29+j,10+2*b,1);PXF(g,'#553031',17+a*d-b,29+j,7+2*b,1);
   PXF(g,'#a56036',17+a*d-b,29+j,2,1);PXF(g,'#7f4430',20+a*d-b,29+j,1,1)
  }
 }
 const blobs=[[20,21,16],[9,26,8],[32,25,9],[24,30,8],[14,29,8],[10,18,8],[30,17,9],[21,12,11],[16,9,7]];
 for(let y=0;y<40;y++)for(let x=0;x<42;x++){
   let s=9;
   for(const [a,b,h]of blobs)s=Math.min(s,Math.hypot(x-a,y-b)-h);
   if(s<r()*1.7-1)px(x,y,1,1,s>-2?0:s>-4?1:2)
 }
 for(const [a,b,h]of blobs){
   let tone=clamp(5-Math.floor((a*.45+b-12)/9),3,5);
   for(let i=0;i<42;i++){
     const angle=r()*6.28,dist=Math.sqrt(r()),x=Math.round(a+Math.cos(angle)*dist*(h-2)),y=Math.round(b+Math.sin(angle)*dist*(h-2));
     const k=clamp(tone-Math.floor(((x-a)*.6+(y-b)*1.3)/h+1+r()*1.2),1,5);
     px(x-2,y,5,2,k);px(x-1,y-1,3,2,k);px(x-1,y+2,2,1,k-1);
     if(r()<.67){px(x-2,y-1,2,1,k+1);px(x-1,y-2,2,1,k+1)}
   }
 }
 return c
}
function pine(seed,p){
 const c=canvas(30,49),g=c.getContext('2d'),r=mulberry(seed);
 PXF(g,'#241c30',12,31,6,18);PXF(g,'#854536',13,32,2,16);
 for(let tier=3;tier>=0;tier--){
   for(let y=0;y<14+tier;y++){
     const w=1+Math.floor(y*(.42+.105*tier));
     for(let x=-w;x<=w;x++){
       const v=Math.floor(4.3-2*x/w-y/7+r()*.9);
       let j=tier*8+y+Math.round((w-Math.abs(x))*.28)+Math.floor(r()*2);
       PXF(g,p[Math.abs(x)===w?0:clamp(v,1,6)],15+x,j,1,3)
     }
   }
 }
 return c
}
const TREES={grass:[oak(7,palettes[0]),oak(8,palettes[1]),oak(11,palettes[0]),oak(12,palettes[2]),oak(13,palettes[2])],forest:[oak(3,palettes[3]),pine(6,palettes[3]),pine(8,palettes[1]),pine(2,palettes[3])],snowpine:pine(1,palettes[3])};
// ruined pillars, intact and broken
const PILLARS=[0,1].map(b=>{const c=canvas(14,30),g=c.getContext('2d'),r=mulberry(90+b),top=b?13:3;
  PXF(g,'#3e3c38',0,25,14,5);PXF(g,'#a8a498',1,26,12,3);PXF(g,'#c8c4b6',1,26,12,1);
  PXF(g,'#3e3c38',2,top,10,25-top);PXF(g,'#a8a498',3,top,8,25-top);PXF(g,'#c8c4b6',3,top,2,25-top);PXF(g,'#77736a',9,top,2,25-top);PXF(g,'#8d897e',6,top,1,25-top);
  if(!b){PXF(g,'#3e3c38',0,0,14,4);PXF(g,'#b4b0a4',1,1,12,2);PXF(g,'#c8c4b6',1,1,12,1)}
  else for(let x=2;x<12;x++){const h=(r()*3)|0;PXF(g,'rgba(0,0,0,0)',x,top,1,h);g.clearRect(x,top,1,h);PXF(g,'#3e3c38',x,top+h,1,1)}
  for(let k=0;k<10;k++)PXF(g,r()<.5?'#5f8a46':'#76a052',3+(r()*8)|0,top+8+(r()*(17-top>0?17:8))|0);
  return c});
// camp tent
// parchment for the map
const buildParch=()=>{const c=canvas(W,H),g=c.getContext('2d'),r=mulberry(123);PXF(g,'#e6d3a3',0,0,W,H);
  for(let i=0;i<2600;i++)PXF(g,['#dcc590','#efdfb4','#e0cb98'][(r()*3)|0],(r()*W)|0,(r()*H)|0);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const e=Math.min(x,y,W-1-x,H-1-y);if(e<6&&r()<(6-e)/7)PXF(g,e<2?'#b89c64':'#c9b07a',x,y)}
  return c};let PARCH=buildParch();

/* ---------- world ---------- */
let overview,camera={x:0,y:0},ruins=[],MAPRGB,merch,board,world,elev,explored,mm,mmImg,mmDirty,camp,chests,boss,seed;
function genWorld(s){
  seed=s;const n1=makeNoise(s),n2=makeNoise(s*7+13),r=mulberry(s+99);
  world=new Uint8Array(MW*MH);elev=new Float32Array(MW*MH);
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
    const nx=x/MW-.5,ny=y/MH-.5,d=Math.hypot(nx,ny)*2;
    const e=fbm(n1,x/24,y/24)*1.15-d*d*.5+.02,m=fbm(n2,x/16+50,y/16+50);
    let t;
    if(e<.25)t=0;else if(e<.31)t=1;else if(e<.35)t=2;
    else if(e<.56)t=m>.54?(r()<.42?6:5):(r()<.035?10:r()<.06?4:3);
    else if(e<.66)t=r()<.13?8:7;else t=e>.76?14:9;
    if(x<2||y<2||x>MW-3||y>MH-3)t=0;
    world[y*MW+x]=t;elev[y*MW+x]=e}
  // campfire spawn near centre
  let best=null;
  for(let rad=0;rad<60&&!best;rad++)for(let k=0;k<rad*8+1&&!best;k++){
    const a=k/(rad*8+1)*Math.PI*2,x=Math.round(MW/2+Math.cos(a)*rad),y=Math.round(MH/2+Math.sin(a)*rad);
    if(world[y*MW+x]===3)best={x,y}}
  best=best||{x:MW/2,y:MH/2};
  clearing(best);
  for(let y=-3;y<=3;y++)for(let x=-4;x<=4;x++){const i=(best.y+y)*MW+best.x+x;if(world[i]>1&&(x/3.4)**2+(y/2.3)**2<=1)world[i]=11}
  camp={x:best.x*T+8,y:best.y*T+10};merch={x:camp.x+50,y:camp.y+2};board={x:camp.x-50,y:camp.y+2};
  // flood fill: which tiles can be reached on foot from camp
  const reach=new Uint8Array(MW*MH),q=[best.y*MW+best.x];reach[q[0]]=1;
  while(q.length){const i=q.pop();for(const j of[i-1,i+1,i-MW,i+MW])if(j>=0&&j<MW*MH&&!reach[j]&&!SOLID[world[j]]){reach[j]=1;q.push(j)}}
  // boss lair: highest reachable hill far from camp
  let bi=-1,be=-1;
  for(let i=0;i<world.length;i++){const t=world[i];if(t!==7||!reach[i])continue;const x=i%MW,y=(i/MW)|0;if(Math.hypot(x-best.x,y-best.y)<35)continue;if(elev[i]>be){be=elev[i];bi=i}}
  if(bi<0){for(let i=0;i<world.length;i++){const x=i%MW,y=(i/MW)|0;if(reach[i]&&!SOLID[world[i]]&&Math.hypot(x-best.x,y-best.y)>be){be=Math.hypot(x-best.x,y-best.y);bi=i}}}
  boss={x:(bi%MW)*T+8,y:((bi/MW)|0)*T+12};
  // boss arena: flagstones ringed by pillars
  const bx=bi%MW,by=(bi/MW)|0;
  for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const i=(by+y)*MW+bx+x;if(world[i]>1&&Math.hypot(x,y)<=3.7)world[i]=12}
  for(let k=0;k<8;k++){if(k===2)continue;const a=k/8*Math.PI*2,x=bx+Math.round(Math.cos(a)*4.3),y=by+Math.round(Math.sin(a)*4.3),i=y*MW+x;if(world[i]>1)world[i]=13}
  // ancient ruins, each guarding a chest
  ruins=[];chests=[];let rt=0;
  while(ruins.length<5&&rt++<4000){const x=8+(r()*(MW-16))|0,y=8+(r()*(MH-16))|0,i=y*MW+x;
    if(!reach[i]||![3,4,5,7].includes(world[i]))continue;if(Math.hypot(x-best.x,y-best.y)<22||Math.hypot(x-bx,y-by)<18)continue;
    if(ruins.some(u=>Math.hypot(u.tx-x,u.ty-y)<26))continue;
    for(let yy=-3;yy<=3;yy++)for(let xx=-3;xx<=3;xx++){const j=(y+yy)*MW+x+xx;if(world[j]>1&&Math.hypot(xx,yy)<=3.2&&r()<.85)world[j]=12}
    world[i]=12;for(const[xx,yy]of[[-2,-2],[2,-2],[-2,2],[2,2]]){const j=(y+yy)*MW+x+xx;if(world[j]>1&&r()<.85)world[j]=13}
    ruins.push({tx:x,ty:y});chests.push({tx:x,ty:y,x:x*T+8,y:y*T+13,open:false})}
  // chests
  let tries=0;
  while(chests.length<18&&tries++<5000){const x=4+(r()*(MW-8))|0,y=4+(r()*(MH-8))|0,t=world[y*MW+x];
    if(SOLID[t]||t===2||!reach[y*MW+x])continue;if(Math.hypot(x-best.x,y-best.y)<14)continue;if(t===3&&r()<.6)continue;
    if(chests.some(c=>Math.hypot(c.tx-x,c.ty-y)<12))continue;
    chests.push({tx:x,ty:y,x:x*T+8,y:y*T+13,open:false})}
  exLand=0;landCount=Math.max(1,world.reduce((a,t)=>a+(t>1?1:0),0));mmDirty=true;explored=new Uint8Array(MW*MH);mm=canvas(MW,MH);mmImg=mm.getContext('2d').createImageData(MW,MH);MAPRGB=null;
  mapColors()}

// Illustrated map colours: hill-shaded land, inked coastline, hatched deep water, trails and cliffs.
function mapColors(){
  MAPRGB=MAPRGB||new Uint8ClampedArray(MW*MH*3);
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x,t=world[i];let[R,G,B]=MAPRGB_T[t]||[0,0,0];
    if(t>1){const nw=elev[Math.max(0,i-MW-1)],sh=clamp((elev[i]-nw)*12,-.22,.22);R*=1+sh;G*=1+sh;B*=1+sh;
      if(t===6||t===10){const k=(x+y)%2?.72:.9;R*=k;G*=k;B*=k}
      if((t===9||t===14)&&(x*2+y)%5===0){R*=.8;G*=.8;B*=.82}
      if(t===7&&y+1<MH&&![7,8,9,14,15].includes(world[i+MW])){R*=.62;G*=.6;B*=.62}
      if(t===11){R=196;G=150;B=92}}
    else{const land=[i-1,i+1,i-MW,i+MW].some(j=>world[j]>1);if(land){R=74;G=110;B=128}else if(t===0&&(x*3+y*5)%11===0){R+=18;G+=18;B+=14}}
    MAPRGB[i*3]=R;MAPRGB[i*3+1]=G;MAPRGB[i*3+2]=B}
  overview=canvas(MW,MH);
  const og=overview.getContext('2d'),od=og.createImageData(MW,MH);
  for(let i=0;i<world.length;i++){for(let j=0;j<3;j++)od.data[i*4+j]=MAPRGB[i*3+j];od.data[i*4+3]=255}
  og.putImageData(od,0,0);
  if(explored&&mmImg)for(let i=0;i<world.length;i++)if(explored[i]){mmImg.data[i*4]=MAPRGB[i*3];mmImg.data[i*4+1]=MAPRGB[i*3+1];mmImg.data[i*4+2]=MAPRGB[i*3+2];mmImg.data[i*4+3]=255}
  mmDirty=true;atlasDirty=true}
const tileAt=(x,y)=>{const tx=Math.floor(x/T),ty=Math.floor(y/T);return tx<0||ty<0||tx>=MW||ty>=MH?0:world[ty*MW+tx]};
// Collision footprints in tile pixels [x0,y0,x1,y1). Trees block at the trunk, rocks and pillars at their base,
// so the canopy and tops can be walked behind. Tiles without a footprint block their whole cell.
const SHAPE={6:[4,9,12,16],10:[4,9,12,16],8:[2,5,14,16],15:[2,5,14,16],19:[2,5,14,16],13:[2,9,14,16]};
function boxHits(x0,y0,x1,y1,water){
  const tx0=Math.floor(x0/T),tx1=Math.floor((x1-.001)/T),ty0=Math.floor(y0/T),ty1=Math.floor((y1-.001)/T);
  for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){
    if(tx<0||ty<0||tx>=MW||ty>=MH)return true;
    const t=world[ty*MW+tx];
    if(t<2){if(water===true||typeof water==='function'&&water(tx*T+8,ty*T+8))continue;return true}
    if(!SOLID[t])continue;
    const s=SHAPE[t];if(!s)return true;
    const bx=tx*T,by=ty*T;
    if(x1>bx+s[0]&&x0<bx+s[2]&&y1>by+s[1]&&y0<by+s[3])return true
  }
  return false
}
const solid=(x,y,r)=>boxHits(x-r,y-r,x+r,y+.5,false);
function reveal(px,py,rad){const cx0=Math.floor(px/T),cy0=Math.floor(py/T);
  for(let y=cy0-rad;y<=cy0+rad;y++)for(let x=cx0-rad;x<=cx0+rad;x++){
    if(x<0||y<0||x>=MW||y>=MH)continue;const i=y*MW+x;if(explored[i]||(x-cx0)**2+(y-cy0)**2>rad*rad)continue;
    setEx(i)}}
function setEx(i){{explored[i]=1;if(world[i]>1)exLand++;mmImg.data[i*4]=MAPRGB[i*3];mmImg.data[i*4+1]=MAPRGB[i*3+1];mmImg.data[i*4+2]=MAPRGB[i*3+2];mmImg.data[i*4+3]=255;mmDirty=true}}

/* ---------- state ---------- */
let P,mobs,drops,parts,texts,toasts,time,state,kills,shake,spawnT,bossDead,deathT,lastTile=-1,titleT=0,hasSave=false,inGame=false,menu={screen:'main',sel:0,stack:[]},menuRects=[],menuT=0;
// Insignia and interface sprites
const $=id=>document.getElementById(id),motion=!matchMedia('(prefers-reduced-motion: reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
function crest(){
  const c=$('mark'),g=c.getContext('2d');c.width=184;c.height=52;
  const mask=new Set(),p=(x,y)=>y*c.width+x;
  let X=5,Y=4;
  // Scan-convert the lettering on a whole-pixel grid.
  function poly(path,cut=false){
    const pts=path.split(' ').map(t=>t.split(',').map(Number));
    for(let y=0;y<32;y++){
      let a=[];
      pts.forEach(([x1,y1],i)=>{let [x2,y2]=pts[(i+1)%pts.length];
        if((y1<=y&&y2>y)||(y2<=y&&y1>y))a.push(Math.round(x1+(x2-x1)*(y+.5-y1)/(y2-y1)))});
      a.sort((a,b)=>a-b);
      for(let i=0;i<a.length;i+=2)for(let x=a[i];x<a[i+1];x++)mask[cut?'delete':'add'](p(X+x,Y+y))
    }
  }
  poly('0,0 11,0 11,1 9,3 12,18 15,7 14,5 21,5 20,7 23,18 26,5 24,3 24,2 32,2 32,3 30,5 24,28 22,27 17,14 12,29 10,28 3,3 0,1');
  X+=31;Y=8;
  poly('0,0 10,0 10,1 8,3 8,18 10,20 10,21 0,21 0,20 2,18 2,3 0,1');
  X+=11;
  poly('0,0 10,0 10,1 8,3 8,18 13,18 16,14 17,14 16,21 0,21 0,20 2,18 2,3 0,1');
  X+=17;
  poly('0,0 11,0 16,2 19,6 19,15 16,19 11,21 0,21 0,20 2,18 2,3 0,1');
  poly('8,3 10,3 13,6 13,15 10,18 8,18',true);
  X+=20;Y=6;
  poly('0,0 8,0 14,12 20,0 28,0 28,1 26,3 26,20 28,22 28,23 18,23 18,22 20,20 20,8 13,22 12,22 6,9 6,20 8,22 8,23 0,23 0,22 2,20 2,3 0,1');
  X+=29;Y=8;
  for(let i=0;i<2;i++){
    poly('5,0 14,0 18,4 19,8 19,13 18,17 14,21 5,21 1,17 0,13 0,8 1,4');
    poly('8,3 11,3 13,6 13,15 11,18 8,18 6,15 6,6',true);X+=20
  }
  Y=6;
  poly('0,0 15,0 19,3 19,9 15,13 19,20 22,24 26,26 26,27 20,27 15,24 10,14 8,14 8,20 10,22 10,23 0,23 0,22 2,20 2,3 0,1');
  poly('8,3 11,3 13,5 13,9 11,11 8,11',true);
  function stamp(col,dx,dy,r=0){
    g.fillStyle=col;
    for(const i of mask){let x=i%184+dx,y=(i/184|0)+dy;
      g.fillRect(x-r,y-r,r*2+1,r*2+1)}
  }
  for(let j=0;j<=3;j++)stamp('#211329',0,j,2);
  stamp('#673044',0,3,1);stamp('#3e1e32',0,1,1);stamp('#aa4928',0,2);stamp('#d77a33',0,1);
  for(const i of mask){
    const x=i%184,y=i/184|0,lit=!mask.has(i-184)||!mask.has(i-1),dark=!mask.has(i+184)||!mask.has(i+1);
    let col=lit?'#fffde0':dark?'#df8a35':y<16?'#fff4ba':y<19?'#ffdf83':y<24?'#ffcc59':'#ffb03f';
    if(lit&&y>18)col='#ffe791';PXF(g,col,x,y)
  }
  const pen=(x,y,w,h,col)=>PXF(g,col,x+5,y,w,h);
  for(const d of [-1,1]){
    const bar=(x,y,w,h,col)=>pen(d===1?87+x:87-x-w,y,w,h,col);
    bar(8,39,43,2,'#3b1a30');bar(7,38,38,2,'#582034');bar(8,38,42,1,'#ffe387');bar(8,39,31,1,'#e18b3b');
    for(let i=0;i<3;i++){bar(10+i*3,41+i,12-i*4,1,'#603044');bar(10+i*3,40+i,10-i*4,1,'#ffcd57')}
    for(const [x,r]of [[55,3],[62,1]])for(let k=-r;k<=r;k++){let a=r-Math.abs(k);bar(x-a,39+k,a*2+1,1,'#552035');if(a)bar(x-a+1,38+k,2*a-1,1,'#ffe57e')}
  }
  for(let y=-8;y<=8;y++){
    let w=Math.floor(Math.pow(1-Math.abs(y)/8,1.7)*9)+1;
    pen(86-w,39+y,2*w+2,1,'#401a32');pen(87-w,38+y,2*w,1,y>0?'#f9a63c':'#fff2a5')
    if(w>=3)pen(89-w,38+y,2*w-4,1,'#b43528')
    if(Math.abs(y)<3)pen(86,38+y,2,1,y<0?'#fff1a0':'#ff7846')
  }
  for(const [x,y]of [[4,4],[68,10],[138,27],[161,6],[27,27]]){pen(x-2,y,5,1,'#fff9ce');pen(x,y-3,1,7,'#fffdf2')}
}
const icons={
 'Play Online':['..y....g..','.yyy..ggg.','.ywy..gwg.','..y....g..','..........','.rrr..ggg.','rrwrrggwgg','rrrrrggggg','r.r.rg.g.g'],
 Realms:['..y....y..','.ryr..ryr.','..r....r..','.www..www.','wbbbwwbbbw','wwbwwwwbww','.www..www.','..y....y..'],
 'New Game':['...........kkkk','..........kwwsk','.........kwwssk','........kwwssk.','.......kwwssk..','......kwwssk...','..kk.kwwssk....','..kykwwssk.....','...kyyssk......','....kyyk.......','...kbkyyk......','..kbk..kyk.....','.kyk....kk.....','kyk............','.k.............'],
 'How to Play':['...............','....kk...kk....','..kkyykkkyykk..','.kwwwwykywwwwk.','kbwyywykywyywbk','kbwwwwykywwwwbk','kbwyywykywyywbk','kbwwwwykywwwwbk','kbwyywykywyywbk','kbwwwwykywwwwbk','kbyyyykkkyyyybk','kbbkkkkykkkkbbk','.kk....k....kk.','...............','...............'],
 Bestiary:['...............','...............','.....kkkkk.....','...kkgggggkk...','..kgwwggggggk..','..kwggggggggk..','.kgggkgggkgggk.','.kgggkgggkgggk.','kgggrrgggrrgggk','kgggggggggggggk','ksgggggggggggsk','.ksssssssssssk.','..kkkkkkkkkkk..','...............','...............'],
 Settings:['......kkk......','..kk..kwk..kk..','.kwwkkkwwkkwwk.','.kwwwwwwwwwssk.','..kswwsswwwsk..','..kwwskkkswwk..','kkkwwk...kwwkkk','kwwssk...ksswwk','kkkwwk...kwwkkk','..kwwskkkswwk..','..kswwssswwsk..','.kwwwwwwwwwssk.','.ksskkksskkssk.','..kk..ksk..kk..','......kkk......'],
 Continue:['..kyk..........','..kykkkkkk.....','..kbkrrrrrkkkk.','..kbkrwrrrrrrk.','..kbkrrrrrrrk..','..kbkrrrbbbrrk.','..kbkkkkbkkrrrk','..kbk..kk..kkk.','..kbk..........','..kbk..........','..kbk..........','..kbk..........','..kbk..........','..kbk..........','..kkk..........'],
 sound:['......w......','.....ww...w..','....www....w.','...wwww..w..w','wwwwwww...w.w','wwwwwww...w.w','wwwwwww...w.w','wwwwwww...w.w','...wwww..w..w','....www....w.','.....ww...w..','......w......'],
 mute:['......w......','.....ww......','....www......','...wwww..w..w','wwwwwww...ww.','wwwwwww...ww.','wwwwwww..w..w','...wwww......','....www......','.....ww......','......w......'],
 full:['wwwww...wwwww','wwwww...wwwww','ww.........ww','ww.........ww','ww.........ww','.............','.............','ww.........ww','ww.........ww','ww.........ww','wwwww...wwwww','wwwww...wwwww'],
 exit:['...ww...ww...','...ww...ww...','...ww...ww...','wwwww...wwwww','wwwww...wwwww','.............','.............','wwwww...wwwww','wwwww...wwwww','...ww...ww...','...ww...ww...','...ww...ww...'],
 pause:['...........','.www...www.','.www...www.','.www...www.','.www...www.','.www...www.','.www...www.','.www...www.','.www...www.','.www...www.','...........'],
 coin:['..bbb..','.byyyb.','bywwyyb','bywbyyb','byybyyb','byybyyb','.byyyb.','..bbb..'],
 sun:['....y....','.y..y..y.','...yyy...','..ywwwy..','yy ywy yy','..ywwwy..','...yyy...','.y..y..y.','....y....'],
 moon:['...ww....','..ww.....','.ww......','www......','www......','wwww....w','.wwwwwww.','..wwwww..','...www...'],
 up:['...w...','..www..','.wwwww.','wwwwwww','..www..','..www..','..www..']
};
icons.down=[...icons.up].reverse();
function sprite(name){
 return mk(icons[name],{k:'#27152d',w:'#fff0bd',s:'#9baaca',y:'#ffc450',b:'#9e492c',g:'#90da6b',r:'#ff7254'})
}
function put(el,img){const c=canvas(img.width,img.height);c.getContext('2d').drawImage(img,0,0);el.append(c);return c}
const motes=Array.from({length:86},()=>[rnd(),rnd(),rnd(),rnd()]);
function twilight(t){
  const c=$('dust'),g=c.getContext('2d'),w=c.width,h=c.height;
  g.clearRect(0,0,w,h);
  if(!motion)t=1;
  for(const [a,b,k,d]of motes){
    const x=Math.round(a*w+Math.sin(t*.55+k*40)*7),y=Math.round((.55+((b+1-t*(.007+d*.009))%1+1)%1*.46)*h),v=(1+Math.sin(t*(1+d)+b*120))*.5;
    g.globalAlpha=v*.26;PXF(g,'#ffab22',x-1,y-1,4,4);g.globalAlpha=v;PXF(g,'#ffed73',x,y,d>.78?2:1,d>.78?2:1);
    if(v>.94&&k>.65){PXF(g,'#fff6ae',x-2,y,5,1);PXF(g,'#fff6ae',x,y-2,1,5)}
  }
  g.globalAlpha=.8;
  for(let i=0;i<6;i++){
    const x=Math.floor((w*1.32-t*4-i*9)% (w+80))-40,y=Math.floor(h*.39+Math.sin(i*45)*5+Math.sin(t*.8+i)*2);
    for(let j=-2;j<=2;j++)PXF(g,'#422039',x+j,y-Math.round(Math.sin(t*5+i)*Math.abs(j)))
  }
  g.globalAlpha=1
}
// Tools and supplies. Each island keeps its own tile damage and harvest history.
const toolNames=['Sword','Axe','Pickaxe'],verbs=['Attack','Chop','Mine'];
const gearColors={k:'#21182c',w:'#fff7d5',l:'#d6ecf4',s:'#8b9fc5',d:'#515373',a:'#f6b14e',b:'#a14e32',c:'#6f3031',y:'#ffe68a',g:'#7dbf53'};
const toolArt=[sprite('New Game'),...[
['........kk.....','.......kakk....','.....kkkbkk....','....kllkksslw..','....kwsllssslwk','.....kddssslwwk','......kbkdllwk.','.....kakkdwwk..','....kakk.kkk...','...kbak........','..kbak.........','.kbak..........','kbak...........','kck............','.k.............'],
['...kkkkkk......','..kllwwwkk.kk..','.kkddsslwwkak..','...kkkddsllkk..','......kakdslwk.','.....kakkddlwk.','....kakk.kslwk.','...kakk..kdswk.','..kbak....kslk.','.kbak.....kdk..','kbak......kk...','kck............','.k.............','...............','...............'],
['.....kkkkk.....','....kayyyak....','..kkkkkkkkkkk..','.kbaaaaaaaaabk.','.kabbbbbbbbbak.','.kbbkkkkkkkbbk.','kckkkccycckkkck','kbabbbkykbbbabk','kbabbbkkkbbbabk','kcbkkkkkkkkkbck','kckbaaaaaaabkck','kckbbbyyybbbkck','.kkccbbbbbcckk.','..kkkkkkkkkkk..','...............'],
['...............','...............','.......kkkkkk..','.....kkaabbbbk.','...kkabbaaccck.','.kkabaaabcccck.','kaayykbbccccbk.','kybbaykbccbbk..','kybayykbbkkk...','kayaaakkk......','.kkkkk.........','...............'],
['...............','...............','.....kkkkk.....','....kwwllsk....','...kwllsssdk...','..klllsddsdk...','.kllssdddddk...','.kssdddddkkk...','.kdddddkkssdk..','..kkkkkklsssdk.','........kkkkk..','...............']
].map(r=>mk(r,gearColors))];
let equipped=0,materials=[0,0],cuts=new Map(),recoil=-1,toolStamp='';
const toolFor=t=>t===6||t===10?1:t===8||t===15||t===19?2:0;
const toolName=i=>i===0&&realm.weapon?edgeName(realm.weapon):i===0&&P.sword?SHOP[1].names[P.sword-1]:i===1&&P.axe?'Steel axe':i===2&&P.pick?'Steel pickaxe':toolNames[i];
function recolor(i,t){
 const rgb=MAPRGB_T[t];
 MAPRGB.set(rgb,i*3);
 PXF(overview.getContext('2d'),'rgb('+rgb.join(',')+')',i%MW,Math.floor(i/MW));
 if(explored[i]){mmImg.data.set(rgb,i*4);mmDirty=true}
 atlasDirty=true
}
function clearTile(i){
 const t=world[i];
 world[i]=GROUND[t];recolor(i,world[i])
}
function loadGear(d){
 const pack=d.gear||{};
 equipped=[1,2].includes(pack.slot)?pack.slot:0;
 materials=[0,1].map(i=>Math.max(0,pack.items?.[i]|0));
 cuts=new Map();recoil=-1;toolStamp='';
 // Place boulders outside the camp gate after generation, keeping old island seeds intact.
 for(const [dx,dy]of [[-2,4],[2,4]]){
   const i=((camp.y>>4)+dy)*MW+(camp.x>>4)+dx;
   if(world[i]===3||world[i]===4){
     if(!d.gear&&d.p&&Math.abs(P.x-camp.x-dx*T)<14&&Math.abs(P.y-camp.y-dy*T)<14){cuts.set(i,3);continue}
     world[i]=15;recolor(i,8)
   }
 }
 if(Array.isArray(pack.cuts))for(const pair of pack.cuts){
   if(!Array.isArray(pair))continue;
   const [i,n]=pair;
   if(!Number.isInteger(i)||!toolFor(world[i])||![1,2,3].includes(n))continue;
   cuts.set(i,n);if(n===3)clearTile(i)
 }
}
function inventory(){
 if(state==='menu'&&menu.screen==='inventory'){back();return}
 if(state!=='play'&&!(state==='menu'&&menu.screen==='pause'))return;
 const stack=state==='play'?[]:[{screen:'pause',sel:menu.sel}];
 state='menu';menu={screen:'inventory',sel:equipped,stack};pressed.clear();keys.clear();P.buffer=0;cv.focus();beep(430,.12,'triangle')
}
function equip(i){
 charge=0;equipped=i;P.buffer=0;P.swing=0;P.atk=0;
 if(state==='menu')resume();
 beep([492,587,698][i],.12,'triangle');cv.focus();persist()
}
function supply(parent,img,label,value){
 const item=document.createElement('div'),count=document.createElement('b');
 put(item,img);count.textContent=value;item.append(label,count);parent.append(item)
}
function showInventory(el){
 el.classList.add('inventory');
 const stock=document.createElement('div');stock.className='stock';
 supply(stock,toolArt[4],'Wood',materials[0]);supply(stock,toolArt[5],'Stone',materials[1]);el.append(stock);
 const help=document.createElement('p');help.textContent=touch?'Equip a tool, face a tree or rock and hold Chop or Mine.':'Equip a tool, face a tree or rock and hold Space.';el.append(help);
 const descriptions=[realm.weapon?arts[realm.weapon]:'Fight enemies · '+dmg()+' base damage',requiredHits(1)+' hits · '+amountFor(1)+' wood per tree',requiredHits(2)+' hits · '+amountFor(2)+' stone per rock'];
 for(const [i,label]of toolNames.entries()){
   const b=button(el,toolName(i),()=>equip(i),'row gear',i,i===equipped?'Equipped':'Equip');
   const desc=document.createElement('small');desc.textContent=descriptions[i];b.firstChild.append(desc);
   const img=put(b,i?toolArt[i]:weaponForms[realm.weapon]);b.prepend(img);
   if(!touch){const num=document.createElement('kbd');num.textContent=i+1;b.prepend(num)}
 }
 const upgrades=extraWares.filter(w=>P[w.key]&&w.key!=='axe'&&w.key!=='pick');
 if(upgrades.length){
   const perks=document.createElement('div');perks.className='perks';
   for(const w of upgrades){
     const perk=document.createElement('span');put(perk,shopArt(w));perk.append(w.names[0]);perk.title=w.desc;perks.append(perk)
   }
   el.append(perks)
 }
 button(el,'Back',back,'row',3)
}
function setupGear(){
 for(let i=0;i<4;i++){
   const label=toolNames[i]||'Inventory',key=i===3?'I':String(i+1);
   const b=button($('belt'),key,i===3?inventory:()=>equip(i),'slot step');
   b.title=label+' ('+key+')';b.setAttribute('aria-label',label);
   put(b,toolArt[i])
 }
}
function refreshGear(){
 const stamp=[equipped,...materials,P.sword,P.axe,P.pick].join('/');
 if(stamp===toolStamp)return;
 toolStamp=stamp;
 for(const [i,b] of [...$('belt').children].entries()){
   if(i<3)b.setAttribute('aria-pressed',i===equipped);
   if(i<3)b.title=toolName(i)+' ('+(i+1)+')'
 }
 $('verb').textContent=verbs[equipped];$('strike').textContent=equipped?verbs[equipped]:'Strike'
}
// Rank visible targets by facing and distance. Only adjacent, unobstructed tiles qualify.
function targetTile(){
 const px=P.x,py=P.y-2,[fx,fy]=[[0,1],[0,-1],[-1,0],[1,0]][P.dir];
 let best=null,score=Infinity;
 for(let ty=(py>>4)-2;ty<=(py>>4)+2;ty++)for(let tx=(px>>4)-2;tx<=(px>>4)+2;tx++){
   if(tx<0||ty<0||tx>=MW||ty>=MH)continue;
   const i=ty*MW+tx,kind=toolFor(world[i]);if(!kind)continue;
   const x=tx*T+8,y=ty*T+8,dx=x-px,dy=y-py,dist=Math.hypot(dx,dy);
   const ahead=dx*fx+dy*fy,side=Math.abs(dx*fy-dy*fx);
   if(dist>27||ahead<3||side>ahead+4)continue;
   let blocked=false;
   for(let s=2;s<dist;s+=2){
     const j=Math.floor((px+dx*s/dist)/T)+MW*Math.floor((py+dy*s/dist)/T);
     if(j===i)break;
     if(SOLID[world[j]]){blocked=true;break}
   }
   if(blocked)continue;
   const weight=dist+.8*side+(equipped&&equipped!==kind?9:0);
   if(weight<score){best={i,x,y,kind,hits:cuts.get(i)||0};score=weight}
 }
 return best
}
function harvest(obj){if(coop.guest()){if(obj?.kind===equipped)coop.action('strike',0);P.atk=.36;P.swing=.2;SFX.hit();return}
 P.atk=.36;P.swing=.2;
 if(!obj||obj.kind!==equipped){
   beep(250,.08,'triangle',.03,135);return
 }
 if(world[obj.i]===19){mineOre(obj);return}
 const {i,x,y,kind}=obj,n=obj.hits+1,tree=kind===1;
 const finished=n>=requiredHits(kind);
 cuts.set(i,finished?3:n);recoil=i;
 shake=Math.max(shake,.1);
 beep(tree?138:783,.13,tree?'triangle':'sine',.09,tree?58:430);
 burst(x,y,tree?'#ffc674':'#ddeffb',7,38);
 if(finished){
   const count=amountFor(kind);clearTile(i);materials[kind-1]+=count;
   burst(x,y-5,tree?'#acdc50':'#a29db6',16,66);
   ftext(x,y-19,'+'+count+(tree?' Wood':' Stone'),'#ffed99');
   beep(380,.2,'triangle',.07,820)
 }
 persist()
}
function drawTarget(ox,oy){
 const o=targetTile();if(!o)return;
 const x=o.x-ox,y=o.y-oy,ready=o.kind===equipped;
 if(!ready&&!equipped&&mobs.some(m=>Math.hypot(m.x-P.x,m.y-P.y)<40))return;
 const color=ready?'#fff1a1':'#ffe1b2';
 for(const dx of [-1,1])for(const dy of [-1,1]){
   const a=x+dx*9,b=y+dy*8;
   const u=dx>0?a-4:a,v=dy>0?b-3:b;
   PXF(cx,'#25182d',u-1,b-1,7,3);PXF(cx,'#25182d',a-1,v-1,3,6);
   PXF(cx,color,u,b,5,1);PXF(cx,color,a,v,1,4)
 }
 if(ready||o.hits){
   const hits=requiredHits(o.kind),left=x-(hits===2?7:10);
   for(let j=0;j<hits;j++){
     PXF(cx,'#25182d',left+j*7,y+11,7,5);
     PXF(cx,j<o.hits?'#70e1b9':'#6d5261',left+1+j*7,y+12,5,3)
   }
 }else cx.drawImage(toolArt[o.kind],x-7,y+10,14,14)
}
function drawImplement(x,y){
 if(!equipped||P.dash>0)return;
 const swing=P.swing>0,dir=P.dir===2?-1:1;
 const pr=swing?1-P.swing/.2:0;
 const a=swing?[Math.PI/2,-Math.PI/2,Math.PI,0][P.dir]+dir*(Math.sin(pr*Math.PI*.8)*1.8-1.3):dir*.56-Math.PI/2;
 cx.save();cx.translate(x+10+(swing?Math.cos(a)*4:dir*7),y+14+(swing?Math.sin(a)*4:0));
 cx.rotate(a+Math.PI*.25);cx.drawImage(toolArt[equipped],-2,-13,15,15);cx.restore()
}
function wobble(i){return i===recoil&&motion&&P.swing>0?Math.round(2*Math.sin(P.swing*50)):0}
function remnants(i,x,y){
 if(cuts.get(i)!==3)return;
 if(world[i]===7||world[i]===3&&Math.abs((i%MW)-(camp.x>>4))===2&&Math.floor(i/MW)===(camp.y>>4)+4){
   PXF(cx,'#524958',x+4,y+10,4,2);PXF(cx,'#b2acac',x+4,y+9,3,2);
   PXF(cx,'#756671',x+10,y+7,3,2);PXF(cx,'#ede0b7',x+10,y+7,2,1)
 }else{
   oval(x+8,y+12,6,2,'#27322e55');oval(x+8,y+10,5,3,'#512b2d');oval(x+8,y+9,4,2,'#f0b55d');oval(x+8,y+9,2,1,'#a1643f')
 }
}

function newGame(d){
  d=d||{};
  genWorld(d.seed||((Math.random()*1e9)|0));
  pin=d.pin||null;P={x:camp.x,y:camp.y+32,dir:0,hp:6,maxHp:6,lvl:1,xp:0,coins:0,atk:0,swing:0,inv:0,dash:0,dcd:0,dx:0,dy:1,kx:0,ky:0,anim:0,moving:false,sword:0,armor:0,boots:0,lantern:0,potions:0,hcb:0};
  for(const w of extraWares)P[w.key]=0;
  if(d.p)Object.assign(P,d.p);if(P.hp<=0){P.hp=P.maxHp;P.x=camp.x;P.y=camp.y+32}
  (d.opened||[]).forEach(i=>chests[i]&&(chests[i].open=true));
  if(d.ex){try{const b=atob(d.ex);for(let i=0;i<MW*MH;i++)if(b.charCodeAt(i>>3)>>(i&7)&1)setEx(i)}catch(e){}}
  killsBy=Object.assign({},d.killsBy);Q=d.q&&Array.isArray(d.q.active)?{next:d.q.next|0,active:d.q.active,claimed:d.q.claimed|0}:{next:0,active:[],claimed:0};
  bossDead=!!d.bossDead;kills=d.kills||0;time=d.time??DAY*.02;
  mobs=[];drops=[];parts=[];texts=[];toasts=[];shake=0;spawnT=0;lastTile=-1;
  if(!d.p)for(const [x,y]of [[-140,-70],[130,52],[0,135]])if(!solid(camp.x+x,camp.y+y,5))mobs.push(mkMob("slime",camp.x+x,camp.y+y));
  setupRealm(d);shapeWorld();loadGear(d);
  Object.assign(P,settle(P))
  petObj.x=P.x-10;petObj.y=P.y+3;
  reveal(P.x,P.y,9);qFill();renderQuests();
  hasSave=!!d.p;state='menu';inGame=false;menu={screen:'main',sel:0,stack:[]}}
function save(){return{seed,pin,realm:{...realm,page:null,clock:time,event:act(4)?{...realm.event,slimes:mobs.filter(m=>m.type==='gold'&&m.hp>0).map(({x,y})=>({x,y}))}:realm.event},gear:{slot:equipped,items:materials,cuts:[...cuts]},p:{x:Math.round(P.x),y:Math.round(P.y),dir:P.dir,hp:P.hp,maxHp:P.maxHp,lvl:P.lvl,xp:P.xp,coins:P.coins,sword:P.sword,armor:P.armor,boots:P.boots,lantern:P.lantern,potions:P.potions,hcb:P.hcb,...Object.fromEntries(extraWares.map(w=>[w.key,P[w.key]]))},
  v:SAVE_V,opened:chests.map((c,i)=>c.open?i:-1).filter(i=>i>=0),bossDead,kills,time:Math.round(time),killsBy,q:Q,ex:packEx()}}
function packEx(){const a=new Uint8Array(MW*MH/8);for(let i=0;i<MW*MH;i++)if(explored[i])a[i>>3]|=1<<(i&7);let s='';for(const b of a)s+=String.fromCharCode(b);return btoa(s)}
// Save integrity • versioned saves, rolling backups, validation, export and import.
const SAVE_V=2,BACKUPS=[KEY+'.backup1',KEY+'.backup2'];
let lastBackup=0,savedFlash=0,saveWarned=false,bootNote='',pendingImport=null,unstuckReady=0;
const readStore=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
function writeStore(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}
function rotateBackup(){
 const cur=readStore(KEY);if(!cur)return;
 const b1=readStore(BACKUPS[0]);
 if(b1===cur)return;
 if(b1)writeStore(BACKUPS[1],b1);
 writeStore(BACKUPS[0],cur);lastBackup=performance.now()
}
// Accepts any save written since the first release and returns a clean version 2 save, or throws.
function migrateSave(d){
 if(!d||typeof d!=='object'||Array.isArray(d))throw new Error('This file is not a Wildmoor save.');
 if(!Number.isFinite(d.seed))throw new Error('The save has no island seed.');
 const out={...d,v:SAVE_V};
 if(out.p&&typeof out.p==='object'){
  const p={};
  for(const [k,v]of Object.entries(out.p))if(Number.isFinite(v))p[k]=v;
  p.maxHp=clamp(p.maxHp||6,2,MAXHP);p.hp=clamp(p.hp??p.maxHp,0,p.maxHp);p.coins=Math.max(0,p.coins|0);p.lvl=Math.max(1,p.lvl|0);
  out.p=p
 }else delete out.p;
 if(out.realm&&(typeof out.realm!=='object'||Array.isArray(out.realm)))delete out.realm;
 if(out.realm)for(const k of ['town','saved','lit','found','mined','rocks','lore','camps','feats'])if(k in out.realm&&!Array.isArray(out.realm[k]))delete out.realm[k];
 if(out.realm&&Array.isArray(out.realm.town))out.realm.town=out.realm.town.filter(h=>h&&Number.isFinite(h.x)&&Number.isFinite(h.y)&&typeof h.type==='string');
 if(!Array.isArray(out.opened))out.opened=[];
 out.opened=out.opened.filter(Number.isInteger);
 if(out.killsBy&&typeof out.killsBy!=='object')delete out.killsBy;
 if(typeof out.ex!=='string')delete out.ex;
 return out
}
function persist(){
 if(coop.guest()||coop.remote())return;
 if(performance.now()-lastBackup>120000)rotateBackup();
 let ok=writeStore(KEY,JSON.stringify(save()));
 if(!ok){try{localStorage.removeItem(BACKUPS[1])}catch(e){}ok=writeStore(KEY,JSON.stringify(save()))}
 storageOK=ok;
 if(ok){savedFlash=1.4;saveWarned=false}
 else if(!saveWarned&&inGame){saveWarned=true;toast('Saving failed · export your save from Settings','#ff9c7c')}
}
function loadSave(){
 const raw=readStore(KEY);
 for(const k of [KEY,...BACKUPS]){
  const text=readStore(k);if(!text)continue;
  try{
   const d=migrateSave(JSON.parse(text));newGame(d);
   if(k!==KEY)bootNote='Your latest save could not be read, so the most recent backup was loaded.';
   return true
  }catch(e){
   if(k===KEY){writeStore(KEY+'.unreadable-'+Date.now(),text);bootNote='Your save could not be read. A copy was kept in this browser.'}
  }
 }
 if(raw===null&&readStore('wm.hero')===null)storageOK=writeStore(KEY+'.probe','1');
 newGame({});return false
}
function exportSave(){
 if(!hasSave&&!inGame){bootNote='There is no island to export yet.';lastScreen='';return}
 const blob=new Blob([JSON.stringify(save(),null,1)],{type:'application/json'}),a=document.createElement('a');
 a.href=URL.createObjectURL(blob);a.download='wildmoor-save-'+new Date().toISOString().slice(0,10)+'.json';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
 bootNote='Save exported.';lastScreen=''
}
function chooseImport(){
 const input=document.createElement('input');input.type='file';input.accept='.json,application/json';
 input.onchange=()=>{
  const f=input.files[0];if(!f)return;
  if(f.size>4e6){bootNote='That file is too large to be a save.';lastScreen='';return}
  f.text().then(t=>{pendingImport=migrateSave(JSON.parse(t));go('import');lastScreen=''}).catch(e=>{bootNote='Import failed · '+(e.message||'unreadable file');lastScreen=''})
 };
 input.click()
}
function applyImport(){
 if(!pendingImport)return;
 rotateBackup();
 const d=pendingImport;pendingImport=null;
 if(!writeStore(KEY,JSON.stringify(d))){bootNote='This browser refused to store the save.';back();return}
 newGame(d);bootNote='Save imported. Choose Continue to play.'
}
function restoreBackup(){
 const text=readStore(BACKUPS[0]);
 if(!text){bootNote='No backup exists yet.';back();return}
 try{const d=migrateSave(JSON.parse(text));const cur=readStore(KEY);if(cur)writeStore(BACKUPS[1],cur);writeStore(KEY,JSON.stringify(d));newGame(d);bootNote='Backup restored.'}
 catch(e){bootNote='The backup could not be read.';back()}
}
function backupAge(){
 const text=readStore(BACKUPS[0]);if(!text)return 'None';
 try{const d=JSON.parse(text);return 'Day '+(Math.floor(((d.realm?.clock??d.time)||0)/DAY+.25)+1)+' · Lv '+(d.p?.lvl|0)}catch(e){return 'Unreadable'}
}
// Unstuck: a cooldown-limited hop to the nearest ground that connects to camp (or to the island you are on).
function unstuck(){
 const now=performance.now()/1000;
 resume();
 if(now<unstuckReady){toast('Unstuck is ready in '+Math.ceil(unstuckReady-now)+'s');return}
 if(mobs.some(m=>m.d.boss&&m.aggro&&dist(m)<124)){toast('Move away from the guardian first');return}
 const seeds=[sites.exit,sites.captain,sites.frost,sites.eclipse],reach=reachSet(seeds),here=cell(P);
 let target=null;
 if(reach[here]&&canWalk(P.x,P.y,5))target=nearestOpen(P.x,P.y);
 if(!target||!reach[cell(target)]){
  const sx=here%MW,sy=(here/MW)|0;let bd=1e9;
  for(let i=0;i<reach.length;i++)if(reach[i]){const d=Math.abs(i%MW-sx)+Math.abs(((i/MW)|0)-sy);if(d<bd&&canWalk(center(i).x,center(i).y,5)){bd=d;target=center(i)}}
 }
 unstuckReady=now+25;
 leap(target||{x:camp.x,y:camp.y+32});toast('Moved to safe ground','#8bf3ff')
}

function mkMob(type,x,y){const d=MOBS[type];return{type,d,x,y,hp:d.hp,max:d.hp,kx:0,ky:0,vx:0,vy:0,hurt:0,t:rnd()*3,wt:0,st:'chase',st_t:3,aggro:false}}
const need=()=>10+P.lvl*8,dmg=()=>1+Math.floor(P.lvl*.6)+P.sword;
const darkness=()=>{const l=.5+.5*Math.cos(2*Math.PI*(time/DAY));return clamp((1-l-.3)*1.4,0,.78)};
const isNight=()=>darkness()>.4;
function toast(txt,col='#f3ead2'){if(coop.remote()){coop.tell('message',{msg:txt});return}toasts.push({txt,col,t:SET.notes})}
function burst(x,y,col,n=8,sp=60){for(let i=0;i<n;i++){const a=rnd()*Math.PI*2,s=sp*(.4+rnd()*.8);parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-20,life:.4+rnd()*.4,col,sz:rnd()<.5?2:1})}}
function ftext(x,y,txt,col){texts.push({x,y,txt,col,life:.8})}

/* ---------- sound ---------- */
let ac=null,musicNow=false,SET={sound:true,music:true,shake:motion,tracker:true,sfx:80,vol:60,night:100,ui:100,notes:3};
try{Object.assign(SET,JSON.parse(localStorage.getItem('wildmoor.settings')||'{}'))}catch(e){}
const saveSet=()=>{try{localStorage.setItem('wildmoor.settings',JSON.stringify(SET))}catch(e){}};
function applyUI(){const z=String(SET.ui/100);for(const id of ['hud','overlay'])document.getElementById(id)?.style.setProperty('zoom',z)}
function beep(f,d=.08,type='square',v=.05,f2){if(!SET.sound)return;try{ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume();
  const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
  v*=(musicNow?SET.vol:SET.sfx)/80;if(v<=.0002)return;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
const SFX={swing:()=>beep(420,.07,'square',.03,140),hit:()=>beep(180,.1,'square',.06,60),coin:()=>{beep(988,.05,'square',.03);setTimeout(()=>beep(1319,.08,'square',.03),50)},
  hurt:()=>beep(220,.25,'sawtooth',.06,70),kill:()=>beep(300,.18,'triangle',.08,900),lvl:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.12,'square',.04),i*90)),
  chest:()=>[392,523,659,784,988].forEach((f,i)=>setTimeout(()=>beep(f,.1,'triangle',.06),i*70)),dash:()=>beep(600,.12,'sine',.04,200)};

/* ---------- input ---------- */
const keys=new Set(),pressed=new Set();
const K={up:['ArrowUp','KeyW'],down:['ArrowDown','KeyS'],left:['ArrowLeft','KeyA'],right:['ArrowRight','KeyD'],atk:['Space','KeyJ','KeyZ'],dash:['ShiftLeft','ShiftRight','KeyK','KeyX'],
  use:['KeyE'],map:['KeyM'],drink:['KeyQ'],close:['KeyP','Escape','KeyM'],pause:['KeyP','Escape'],ok:['Enter','Space','KeyJ','KeyZ']};
const held=a=>K[a].some(k=>keys.has(k)),hit=a=>K[a].some(k=>pressed.has(k));
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(state==='guide'){guideKey(e);return}
 if(state==='play'&&!e.repeat){
   const idx=['KeyG','KeyB','KeyC','KeyR','KeyV'].indexOf(e.code);
   if(idx>=0){openGuide(idx);e.preventDefault();return}
 }
 if(e.target.closest('button')&&(e.code==='Space'||e.code==='Enter'))return;
 if(/^Arrow|Space|Enter/.test(e.code))e.preventDefault();
 if(e.code==='KeyI'&&!e.repeat){inventory();return}
 if((state==='play'||state==='menu'&&menu.screen==='inventory')&&/^(Digit|Numpad)[123]$/.test(e.code)){
   if(!e.repeat)equip(Number(e.code.slice(-1))-1);
   return
 }
 if(state==='menu'){if(!e.repeat||/^Arrow|Key[WS]/.test(e.code))menuKey(e.code);return}
 if(state==='play'&&e.code==='KeyL'&&!e.repeat){journal();return}
 if(!e.repeat)pressed.add(e.code);keys.add(e.code)
});
addEventListener('keyup',e=>keys.delete(e.code));
cv.addEventListener('pointerdown',e=>{
 if(state==='build'){Object.assign(place,at((camera.x+e.clientX/innerWidth*W)>>4,(camera.y+e.clientY/innerHeight*H)>>4));e.preventDefault();return}
 if(state!=='play')return;e.preventDefault();cv.focus();
 if(!equipped&&e.button===0){cv.setPointerCapture?.(e.pointerId);keys.add('MouseAttack')}
 let dx=e.clientX/innerWidth*W-(P.x-camera.x),dy=e.clientY/innerHeight*H-(P.y-camera.y-8);
 if(equipped&&e.button===0){
   const tx=Math.floor((camera.x+e.clientX/innerWidth*W)/T),ty=Math.floor((camera.y+e.clientY/innerHeight*H)/T);
   for(let j=0;j<=(equipped===1?2:0);j++){
     if(toolFor(world[(ty+j)*MW+tx])!==equipped)continue;
     const u=tx*T+8-P.x,v=(ty+j)*T+10-P.y;
     if(Math.hypot(u,v)<=27){dx=u;dy=v;break}
   }
   cv.setPointerCapture?.(e.pointerId);keys.add('MouseTool')
 }
 const len=Math.hypot(dx,dy);if(len>3){P.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?2:3):(dy<0?1:0);P.dx=dx/len;P.dy=dy/len}
 pressed.add(e.button===2?'KeyK':'Space')
});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(ev,()=>{keys.delete('MouseTool');keys.delete('MouseAttack')});
cv.oncontextmenu=e=>e.preventDefault();
// Let one thumb steer continuously while the other attacks or dashes.
const pad=document.querySelector('.dpad');
let finger=null;
const directions=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
function steer(e){
 if(e.pointerId!==finger)return;
 const b=pad.getBoundingClientRect(),dx=(e.clientX-b.x)/b.width-.5,dy=(e.clientY-b.y)/b.height-.5;
 const threshold=Math.max(.10,Math.hypot(dx,dy)*.39);
 for(const [i,v] of [-dy,dy,-dx,dx].entries()){
   const code=directions[i],down=v>threshold;
   if(down)keys.add(code);else keys.delete(code);
   pad.querySelector('[data-k="'+code+'"]').classList.toggle('lit',down)
 }
}
function releasePad(){
 if(finger===null)return;
 finger=null;directions.forEach(k=>keys.delete(k));
 pad.querySelectorAll('button').forEach(b=>b.classList.remove('lit'))
}
pad.addEventListener('pointerdown',e=>{if(finger!==null)return;e.preventDefault();finger=e.pointerId;pad.setPointerCapture(finger);steer(e)});
pad.addEventListener('pointermove',steer);
for(const ev of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(ev,e=>{if(e.pointerId===finger)releasePad()});
pad.oncontextmenu=e=>e.preventDefault();
document.querySelectorAll('.ab [data-k], #hints [data-k]').forEach(b=>{
 const k=b.dataset.k;
 b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);keys.add(k);pressed.add(k)});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>keys.delete(k));
 b.addEventListener('contextmenu',e=>e.preventDefault())
});
/* ---------- update ---------- */
function move(e,dx,dy,r,fly){
  if(e===P){
    // Slide around corners: when one axis is blocked and the other is idle, ease toward the nearest opening.
    if(dx){if(canWalk(e.x+dx,e.y,r))e.x+=dx;else if(!dy)slide(e,dx,0,r)}
    if(dy){if(canWalk(e.x,e.y+dy,r))e.y+=dy;else if(!dx)slide(e,0,dy,r)}
    return}
  if(fly){e.x=clamp(e.x+dx,8,MW*T-8);e.y=clamp(e.y+dy,8,MH*T-8);return}
  if(!solid(e.x+dx,e.y,r))e.x+=dx;if(!solid(e.x,e.y+dy,r))e.y+=dy}
function slide(e,dx,dy,r){
  const step=Math.abs(dx||dy);
  for(let k=1;k<=7;k++)for(const sgn of [1,-1]){
    const ox=dy?sgn*k:0,oy=dx?sgn*k:0;
    if(canWalk(e.x+ox+dx,e.y+oy+dy,r)&&canWalk(e.x+ox,e.y+oy,r)){
      const m=Math.min(step,k);e.x+=dy?sgn*m:0;e.y+=dx?sgn*m:0;return
    }
  }
}
function hurtPlayer(n,src){if(state!=='play'||remoteBusy()||react(src)||P.inv>0)return;
  n=Math.max(1,n-P.armor-(realm.shield?1:0));P.hp-=n;P.inv=1;shake=.25;SFX.hurt();ftext(P.x,P.y-18,'-'+n,'#ff6a4d');
  const a=Math.atan2(P.y-src.y,P.x-src.x);P.kx=Math.cos(a)*170;P.ky=Math.sin(a)*170;burst(P.x,P.y-8,'#ff6a4d',6);
  if(P.hp<=0&&P.ember){
    P.ember=0;P.hp=Math.min(P.maxHp,Math.max(6,Math.round(P.maxHp*.25)));P.inv=2.5;P.kx=P.ky=0;
    burst(P.x,P.y-8,'#ffd869',25,90);toast('Phoenix ember · revived!','#ffd886');SFX.lvl();persist();return
  }
  if(P.hp<=0){P.hp=0;state='dead';deathT=0;burst(P.x,P.y-8,'#f4c79e',20,90)}}
function killMob(m){
  kills++;killsBy[m.type]=(killsBy[m.type]||0)+1;SFX.kill();burst(m.x,m.y-8,m.type==='skel'?'#ece6d6':m.type==='golem'||m.type==='king'?'#8a8478':m.type==='bat'?'#6a4a8a':m.type==='bog'?'#a066d0':'#7ce765',m.d.boss?40:12,m.d.boss?120:70);
  gainXp(m.d.xp,m.x,m.y);
  const n=m.d.boss?12:1;for(let i=0;i<n;i++){const k=rnd();if(k<.72||m.d.boss)drops.push({x:m.x,y:m.y-4,vx:(rnd()-.5)*90,vy:(rnd()-.5)*90,kind:'coin',v:m.d.boss?5:m.type==='golem'?4:m.type==='skel'||m.type==='bog'?2:1,t:0});else if(k<.88)drops.push({x:m.x,y:m.y-4,vx:0,vy:0,kind:'heart',t:0})}
  if(m.warden){realm.wardens=(realm.wardens||0)+1;P.coins+=25;relic(2);toast('Moor Warden defeated · 25 coins and a relic','#ffd886')}
  if(m.elite){realm.elites=(realm.elites||0)+1;for(let i=0;i<5;i++)drops.push({x:m.x,y:m.y-4,vx:(rnd()-.5)*110,vy:(rnd()-.5)*110,kind:'coin',v:3,t:0});relic(1);toast('Elite '+m.d.name.toLowerCase()+' defeated','#ffcf6a')}
  if(m.d.boss)wonFight(m);
  else if(m.type==='gold'||rnd()<(act(0)?.55:.065))relic(m.type==='gold'?2:act(0)?1:0)
}
function gainXp(n,x,y){P.xp+=n;ftext(x,y-22,'+'+n+'xp','#9fe6ff');
  while(P.xp>=need()){P.xp-=need();P.lvl++;if(P.maxHp<MAXHP)P.maxHp+=2;P.hp=P.maxHp;SFX.lvl();toast('Level up! Lv '+P.lvl+' · sword '+dmg(),'#ffd34a');burst(P.x,P.y-8,'#ffd34a',24,90)}}
function swing(){
  const target=targetTile();
  if(equipped&&target?.kind===equipped&&!hit('use')){harvest(target);return}
  const defending=!hit('use')&&!equipped&&mobs.some(m=>dist(m)<53);if(!defending&&Math.hypot(board.x-P.x,board.y-P.y)<26){qClaim();state='board';beep(392,.08,'triangle',.05);return}
  if(!defending&&Math.hypot(merch.x-P.x,merch.y-P.y)<26){state='shop';shopTab=0;shopSel=0;shopMsgT=0;shopMsg='';beep(523,.08,'triangle',.05);return}
  if(equipped){
    const nearby=chests.find(c=>!c.open&&Math.hypot(c.x-P.x,c.y-P.y)<22);
    if(nearby){openChest(nearby);P.atk=.32;return}
    harvest(target);return
  }
  for(const c of chests)if(!c.open&&dist(c)<22){openChest(c);return}
  attack()
}
function openChest(c){if(coop.action('chest',chests.indexOf(c))){P.atk=.32;SFX.chest();return}c.open=true;P.atk=Math.max(P.atk,.32);SFX.chest();const coins=5+(rnd()*12)|0;P.coins+=coins;burst(c.x,c.y-8,'#ffd34a',16,70);
  if(rnd()<.35&&P.maxHp<MAXHP){P.maxHp+=2;P.hp=P.maxHp;toast('Heart container! Max health up','#ff8f80')}
  else{P.hp=Math.min(P.maxHp,P.hp+2);toast('Chest: '+coins+' coins','#ffd34a')}
  gainXp(4,c.x,c.y);relic();if(!realm.lootMap&&rnd()<.33){bury();toast("Treasure map found · Kingdom")}persist()}
function biomeMob(t){const night=isNight();
  if(night&&rnd()<.3)return'bat';
  if(t===5||t===6)return night&&rnd()<.6?(rnd()<.35?'archer':'skel'):'bog';
  if(t===7||t===8)return'golem';
  if(t===12)return night&&rnd()<.4?'archer':rnd()<.5?'skel':'slime';
  return'slime'}
function spawn(){
  const max=10+(coop.host()?4*(coop.size()-1):0)+(isNight()?5:0)+Math.floor(corruption()/16);if(mobs.filter(m=>!m.d.boss).length>=max)return;
  for(let k=0;k<8;k++){const a=rnd()*Math.PI*2,d=170+rnd()*90,x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d;
    if(x<20||y<20||x>MW*T-20||y>MH*T-20)continue;const t=tileAt(x,y);if(t<2||SOLID[t]||solid(x,y,7))continue;
    if(Math.abs(x-P.x)<W/2+24&&Math.abs(y-P.y)<H/2+24||coop.closest({x,y})<150)continue;
    if(Math.hypot(x-camp.x,y-camp.y)<110)continue;const m=mkMob(biomeMob(t),x,y);if(P.lvl>=3&&rnd()<.07)makeElite(m);if(wardenDue(m))makeWarden(m);mobs.push(m);return}}
// A named wandering miniboss walks the island every third night from level 4.
const wardenDue=m=>isNight()&&P.lvl>=4&&cycle()%3===2&&realm.wardenDay!==cycle()&&!m.d.fly&&!coop.guest()&&!mobs.some(o=>o.warden);
function makeWarden(m){makeElite(m);m.warden=true;m.max=m.hp=m.d.hp*7+P.lvl*3;m.slamCD=1.5;realm.wardenDay=cycle();toast('The Moor Warden walks tonight · '+m.d.name,'#ff9a5a');say('A heavy step echoes across the moor. Something hunts tonight.')}
let prints=[],stepAt=null;
let stepSound=null,stepN=0;
function stepSfx(){
 if(state!=='play'||!P.moving&&!(held('left')||held('right')||held('up')||held('down')))return;
 if(stepSound&&Math.hypot(P.x-stepSound.x,P.y-stepSound.y)<15)return;stepSound={x:P.x,y:P.y};stepN++;
 const t=world[cell(P)],j=(stepN%3)*40;
 if(t<2)beep(260+j,.07,'sine',.008,140);else if(t===14)beep(900+j,.05,'triangle',.006,500);else if(t===2)beep(700+j,.04,'sine',.005,350);
 else if(t===11||t===7||t===9||t>=16)beep(180+j,.035,'square',.006,120);else beep(420+j,.03,'triangle',.005,260)
}
function footprints(dt){
 stepSfx();
 for(const f of prints)f.t-=dt;if(prints.length&&prints[0].t<=0)prints=prints.filter(f=>f.t>0);
 if(state!=='play'||!motion)return;const t=world[cell(P)];if(t!==14&&t!==2){stepAt=null;return}
 if(!stepAt||Math.hypot(P.x-stepAt.x,P.y-stepAt.y)>7){const side=prints.length%2?2:-2,a=Math.atan2(P.y-(stepAt?.y??P.y),P.x-(stepAt?.x??P.x));
  prints.push({x:P.x-Math.sin(a)*side,y:P.y+Math.cos(a)*side,t:t===14?14:7,snow:t===14});stepAt={x:P.x,y:P.y};if(prints.length>90)prints.shift()}
}
// Achievements are derived from progress the save already records, so old saves unlock them on load.
const FEATS=[
 ['First blood','Defeat an enemy',()=>[Math.min(1,Object.values(killsBy).reduce((a,b)=>a+(+b||0),0)),1]],
 ['Monster hunter','Defeat 100 enemies',()=>[Math.min(100,Object.values(killsBy).reduce((a,b)=>a+(+b||0),0)),100]],
 ['Treasure seeker','Open 10 chests',()=>[Math.min(10,openedCount()),10]],
 ['Cartographer','Map half the island',()=>[Math.min(50,Math.floor(exLand/landCount*100)),50]],
 ['Loremaster','Read every lore stone',()=>[(realm.lore||[]).length,lore.length||8]],
 ['Wayfarer','Discover every campsite',()=>[(realm.camps||[]).length,campsites.length||6]],
 ['Elite slayer','Defeat 5 elite enemies',()=>[Math.min(5,realm.elites||0),5]],
 ['Rescuer','Rescue every survivor',()=>[realm.saved.length,3]],
 ['Mason','Restore every ruin',()=>[realm.lit.length,ruins.length||5]],
 ['Kingbreaker','Defeat the Golem King',()=>[realm.won.king?1:0,1]],
 ['Sealbreaker','Claim five crown seals',()=>[seals(),5]],
 ['Warden’s bane','Defeat the Moor Warden',()=>[Math.min(1,realm.wardens||0),1]],
 ['Sailor','Build a boat',()=>[realm.boat?1:0,1]]
];
let featT=0;
function featTick(dt){
 if((featT-=dt)>0||coop.guest())return;featT=1.5;realm.feats=realm.feats||[];
 FEATS.forEach(([n],i)=>{if(realm.feats.includes(i))return;const [a,b]=FEATS[i][2]();if(a>=b){realm.feats.push(i);toast('Achievement · '+n,'#ffd886');SFX.lvl()}})
}
function update(dt){
 footprints(dt);if(state==='play')featTick(dt);
  titleT+=dt;menuT+=dt;
  if(state==='guide')return;
  if(state==='build'){planTick();return}
  if(state!=='play')charge=0;
  if(state==='menu')return;
  if(!coop.active()&&(state==="play"||state==="dead"))time+=dt;
  for(const t of toasts)t.t-=dt;toasts=toasts.filter(t=>t.t>0).slice(-3);
  if(state==='map'){if(hit('map')||hit('pause'))state='play';else mapKeys(dt);return}
  if(state==='board'||state==='journal'){if(hit('ok')||pressed.has('KeyL')||hit('use')||hit('close')){state='play';P.atk=.2}return}
  if(state==='shop'){shopKeys(dt);return}
  if(hit('pause')&&state==='play'){openPause();return}
  if(hit('map')&&state==='play'){state='map';return}
  if(state==='play'){kingdomTick(dt);if(state!=='play')return}
  // particles always
  for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=160*dt;p.life-=dt}parts=parts.filter(p=>p.life>0);
  for(const t of texts){t.y-=18*dt;t.life-=dt}texts=texts.filter(t=>t.life>0);
  shake=Math.max(0,shake-dt);
  if(state==='play'&&!coop.guest())qCheck();
  if(state==='dead'){deathT+=dt;if(deathT>1.2&&hit('ok')){
    if(coop.action('respawn'))return;
    if(coop.host()){P.x=camp.x;P.y=camp.y+32;P.inv=2;P.hp=P.maxHp;P.kx=P.ky=P.dash=P.swing=0;resume();return}P.x=camp.x;P.y=camp.y+32;P.kx=P.ky=P.dash=P.swing=P.buffer=0;P.hp=P.maxHp;P.inv=2;const lost=Math.floor(P.coins/(realm.won.captain?4:2));P.coins-=lost;
    if(lost)toast('You lost '+lost+' coins');mobs=mobs.filter(m=>m.d.boss||m.raid||Math.hypot(m.x-camp.x,m.y-camp.y)>220);for(const k of mobs)if(k.d.boss){k.hp=k.d.hp;delete realm.bossHP[k.type];k.x=k.home.x;k.y=k.home.y;k.aggro=false;k.st='chase';k.st_t=3}
    shots=[];petObj={x:P.x,y:P.y};state='play'}}
  // player
  if(state==='play'){
    P.atk-=dt;P.swing-=dt;P.inv-=dt;P.dash-=dt;P.dcd-=dt;
    let ix=(held('right')?1:0)-(held('left')?1:0),iy=(held('down')?1:0)-(held('up')?1:0);
    P.moving=!!(ix||iy);
    if(P.moving){const l=Math.hypot(ix,iy);ix/=l;iy/=l;P.dx=ix;P.dy=iy;if(P.swing<=0)P.dir=Math.abs(ix)>Math.abs(iy)+.01?(ix<0?2:3):(iy<0?1:0)}
    if(hit('dash')&&P.dcd<=0){P.dash=realm.lit.includes(2)?.215:.16;P.dcd=dashTime();if(realm.shadow&&shadowCD<=0){hiddenTime=.78;shadowCD=2.4}SFX.dash()}
    P.buffer=(hit('atk')||hit('use')) ? .155 : (P.buffer||0)-dt;
    if(charge<=0&&(P.buffer>0||((held('atk')||keys.has('MouseAttack')||equipped&&keys.has('MouseTool'))&&(equipped?targetTile()?.kind===equipped:mobs.some(m=>dist(m)<53)||Math.hypot(P.x-board.x,P.y-board.y)>26&&Math.hypot(P.x-merch.x,P.y-merch.y)>26)))&&P.atk<=0){P.buffer=0;swing();if(state!=='play')return}
    if(hit('drink')){if(coop.action('drink')){}else if(P.potions>0&&P.hp<P.maxHp){P.potions--;const heal=Math.min(6,P.maxHp-P.hp);P.hp+=heal;beep(500,.2,'sine',.06,1000);burst(P.x,P.y-10,'#ff8f80',10,40);ftext(P.x,P.y-20,'+'+(heal/2),'#ff8f80')}else if(!P.potions)toast('Buy potions at the camp shop');else toast('Health is full')}
    let sp=(P.swing>0?40:72)*(1+.15*P.boots)*(chill>0?.55:1)*(tileAt(P.x,P.y)<2&&realm.boat?(realm.won.captain?1.95:1.5):1),vx=ix*sp,vy=iy*sp;
    if(P.dash>0){vx=P.dx*230;vy=P.dy*230;if(rnd()<.6)parts.push({x:P.x+(rnd()-.5)*6,y:P.y-2,vx:0,vy:-10,life:.25,col:'#cfe6ff',sz:2})}
    move(P,(vx+P.kx)*dt,(vy+P.ky)*dt,5);const kd=Math.pow(.0005,dt);P.kx*=kd;P.ky*=kd;
    if(P.moving&&P.dash<=0&&Math.floor(P.anim)!==Math.floor(P.anim+dt*9))parts.push({x:P.x,y:P.y,vx:-ix*12,vy:-20,life:.17,sz:2,col:"#ffe7ad"});P.anim+=dt*(P.moving?9:0);
    const tl=Math.floor(P.x/T)+Math.floor(P.y/T)*MW;if(tl!==lastTile){lastTile=tl;reveal(P.x,P.y,9)}
    // campfire heal
    if(!coop.guest()&&Math.hypot(P.x-camp.x,P.y-camp.y)<36){P.heal=(P.heal||0)+dt;if(P.heal>(realm.lit.includes(0)?.68:1.5)&&P.hp<P.maxHp){P.heal=0;P.hp++;burst(P.x,P.y-10,'#ff8f80',4,30)}}
  }
  if(!coop.active())enemyStep(dt)
}
// Ground enemies follow a breadth-first flow field around each hero instead of pushing straight into walls.
const FLOW_R=22,FLOW_N=FLOW_R*2+1,flowCache=new Map();
function flowFor(p){
 const c=cell(p);let f=flowCache.get(p);
 if(f&&f.c===c&&time-f.t<1.5&&time>=f.t)return f;
 if(flowCache.size>8)flowCache.clear();
 const cx0=c%MW,cy0=(c/MW)|0,d=new Int16Array(FLOW_N*FLOW_N).fill(-1),q=[FLOW_R*FLOW_N+FLOW_R];d[q[0]]=0;
 for(let k=0;k<q.length;k++){
  const l=q[k],lx=l%FLOW_N,ly=(l/FLOW_N)|0;
  for(const [ox,oy]of DIRS){
   const nx=lx+ox,ny=ly+oy;if(nx<0||ny<0||nx>=FLOW_N||ny>=FLOW_N)continue;
   const nl=ny*FLOW_N+nx;if(d[nl]>=0)continue;
   const wx=cx0+nx-FLOW_R,wy=cy0+ny-FLOW_R;if(wx<0||wy<0||wx>=MW||wy>=MH||!walkTile(wy*MW+wx))continue;
   d[nl]=d[l]+1;q.push(nl)
  }
 }
 f={c,cx:cx0,cy:cy0,d,t:time};flowCache.set(p,f);return f
}
function steer(m,range){
 const direct=Math.atan2(P.y-m.y,P.x-m.x);
 if(range<30)return direct;
 const f=flowFor(P),lx=(m.x>>4)-f.cx+FLOW_R,ly=(m.y>>4)-f.cy+FLOW_R;
 if(lx<1||ly<1||lx>=FLOW_N-1||ly>=FLOW_N-1)return direct;
 const here=f.d[ly*FLOW_N+lx];if(here<0||here<=1)return direct;
 let best=here,bx=0,by=0;
 for(const [ox,oy]of [[0,-1],[1,0],[0,1],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]]){
  if(ox&&oy&&(f.d[ly*FLOW_N+lx+ox]<0||f.d[(ly+oy)*FLOW_N+lx]<0))continue;
  const v=f.d[(ly+oy)*FLOW_N+lx+ox];if(v>=0&&v<best){best=v;bx=ox;by=oy}
 }
 if(best===here)return direct;
 const tx=((m.x>>4)+bx)*T+8,ty=((m.y>>4)+by)*T+10;
 return Math.atan2(ty-m.y,tx-m.x)
}
// If a mob keeps trying to move but barely shifts, give it a sidestep so it never grinds against a wall.
function unjam(m,vx,vy,x0,y0,dt){
 if(m.d.fly||!(vx||vy))return;
 const moved=Math.hypot(m.x-x0,m.y-y0),want=Math.hypot(vx,vy)*dt;
 m.jam=moved<want*.25?(m.jam||0)+dt:Math.max(0,(m.jam||0)-dt);
 if(m.jam>.8){m.jam=0;const a=rnd()*Math.PI*2;m.kx=Math.cos(a)*90;m.ky=Math.sin(a)*90;m.wt=0}
}
const remoteBusy=()=>!!coop.remote()?.busy;
function enemyStep(dt){
  spawnT-=dt;if(spawnT<=0){spawnT=1.1;coop.spawnForParty()}
  for(const m of mobs)coop.around(m,()=>{const d=m.d;m.t+=dt;m.hurt-=dt;
    const dx=P.x-m.x,dy=P.y-m.y,dist=Math.hypot(dx,dy)||.001,alive=state==='play';
    const nearCamp=!m.raid&&Math.hypot(m.x-camp.x,m.y-camp.y)<(time<40?110:90)&&!d.boss;
    if(alive&&dist<d.aggro&&!(Math.hypot(P.x-camp.x,P.y-camp.y)<60&&!d.boss))m.aggro=true;
    if(dist>d.aggro*1.8||!alive)m.aggro=false;
    let vx=0,vy=0;
    if(m.freeze>0||hiddenTime>0){vx=vy=0}
    else if(m.raid){[vx,vy]=raider(m,dt)}
    else if(d.boss&&m.type!=='king'){[vx,vy]=specialAI(m,dt,dist)}
    else if(d.boss&&m.aggro){
      m.st_t-=dt;
      kingPhase(m,dt);
      if(m.st==='chase'){vx=dx/dist*d.spd;vy=dy/dist*d.spd;if(m.st_t<=0){m.st='wind';m.st_t=m.phase>1?.45:.6}}
      else if(m.st==='wind'){if(m.st_t<=0){m.st='charge';m.st_t=.7;m.cx=dx/dist;m.cy=dy/dist;shake=.15}}
      else if(m.st==='charge'){const sp=m.phase>1?185:150;vx=m.cx*sp;vy=m.cy*sp;if(rnd()<.5)burst(m.x,m.y,'#8a8478',1,30);if(m.st_t<=0){m.st='chase';m.st_t=(m.phase>2?1.8:2.5)+rnd()*1.5;if(m.phase>1)zone(m.x,m.y,44,.7,d.dmg-1,'#ff9a5a')}}
    }else if(m.aggro&&!nearCamp){
      const a=d.fly?Math.atan2(dy,dx):steer(m,dist);
      if(tactics(m,d,a,dist,dt)){vx=m.tvx;vy=m.tvy}
      else if(d.hop){const ph=m.t%1;if(ph<.35){vx=Math.cos(a)*d.spd*2.4;vy=Math.sin(a)*d.spd*2.4}}
      else if(d.fly){const w=Math.sin(m.t*6)*.9;vx=Math.cos(a+w)*d.spd;vy=Math.sin(a+w)*d.spd}
      else{vx=Math.cos(a)*d.spd;vy=Math.sin(a)*d.spd}
    }else{
      m.wt-=dt;if(m.wt<=0){m.wt=1.5+rnd()*2;const a=rnd()*Math.PI*2,go=rnd()<.6;m.vx=go?Math.cos(a)*d.spd*.4:0;m.vy=go?Math.sin(a)*d.spd*.4:0;
        if(nearCamp){const b=Math.atan2(m.y-camp.y,m.x-camp.x);m.vx=Math.cos(b)*d.spd*.6;m.vy=Math.sin(b)*d.spd*.6}}
      vx=m.vx;vy=m.vy;if(d.hop&&m.t%1>.35){vx=0;vy=0}
      if(d.boss){const bx=boss.x-m.x,by=boss.y-m.y,bd=Math.hypot(bx,by);if(bd>20){vx=bx/bd*d.spd*.6;vy=by/bd*d.spd*.6}else{vx=vy=0}}
    }
    if(act(0)&&!d.boss){vx*=1.45;vy*=1.45}
    m.moving=!!(vx||vy);m.faceX=vx;m.faceY=vy;
    if(remoteBusy()&&!d.boss){m.aggro=false}
    const bx0=m.x,by0=m.y;
    move(m,(vx+m.kx)*dt,(vy+m.ky)*dt,d.r,d.fly||m.raid);
    unjam(m,vx,vy,bx0,by0,dt);
    if(!Number.isFinite(m.x)||!Number.isFinite(m.y)){m.x=bx0;m.y=by0;m.kx=m.ky=0}const kd=Math.pow(.002,dt);m.kx*=kd;m.ky*=kd;
    if(alive&&m.hp>0&&!(m.freeze>0)&&dist<(d.boss?20:11))hurtPlayer(d.dmg+(act(0)?1:0),m)});
  // separation
  for(let i=0;i<mobs.length;i++)for(let j=i+1;j<mobs.length;j++){const a=mobs[i],b=mobs[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,min=a.d.r+b.d.r+2;
    if(d<min){const push=(min-d)/2/d;move(a,-dx*push,-dy*push,a.d.r,a.d.fly);move(b,dx*push,dy*push,b.d.r,b.d.fly)}}
  reap();mobs=mobs.filter(m=>m.d.boss||m.raid||m.warden||m.type==='gold'||coop.keep(m));
  // drops
  for(const o of drops)coop.around(o,()=>{o.t+=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.vx*=Math.pow(.02,dt);o.vy*=Math.pow(.02,dt);
    const d=Math.hypot(P.x-o.x,P.y-4-o.y);if(state==='play'&&o.t>.3&&d>0&&d<(P.magnet?80:40)){o.x+=(P.x-o.x)/d*120*dt;o.y+=(P.y-4-o.y)/d*120*dt}
    if(state==='play'&&o.t>.3&&d<8){o.got=true;if(o.kind==='coin'){P.coins+=o.v;SFX.coin()}else if(o.kind==='ore'){realm.ore++;SFX.coin()}else{P.hp=Math.min(P.maxHp,P.hp+2);beep(700,.1,'triangle',.06,1100)}}});
  drops=drops.filter(o=>!o.got&&o.t<30);
}

/* ---------- render ---------- */
const lc=canvas(W,H),lg=lc.getContext('2d');lg.imageSmoothingEnabled=false;
function text(s,x,y,col='#f3ead2',align='left'){cx.font=FONT;cx.textAlign=align;cx.textBaseline='top';cx.fillStyle='#0b0b12';cx.fillText(s,x+1,y+1);cx.fillStyle=col;cx.fillText(s,x,y)}
function drawMob(m,ox,oy){
  const d=m.d,sc=d.boss?2:1,fr=d.spr.length>1?Math.floor(m.t*8)%2:0;
  let img=m.hurt>0?d.white[fr]:d.spr[fr];
  if(d.boss&&m.st==='wind'&&motion&&Math.floor(m.t*6)%2)img=d.white[0];
  let w=img.width*sc,h=img.height*sc,bob=0;
  if(d.hop){const ph=m.t%1;h=ph<.35?h*(1.08):h*(1-.1*Math.sin(ph*12));if(ph<.35)bob=-Math.sin(ph/.35*Math.PI)*5}
  else if(d.fly)bob=-6+Math.sin(m.t*5)*2;
  else if(m.moving)bob=-(Math.floor(m.t*6)%2);
  const x=Math.round(m.x-w/2-ox),y=Math.round(m.y-h+bob-oy);
  cx.fillStyle='rgba(0,0,0,.25)';cx.fillRect(Math.round(m.x-ox-5*sc),Math.round(m.y-oy-1),10*sc,2);
  const flipx=P.x<m.x&&!d.hop;
  if(flipx){cx.save();cx.translate(x+w,y);cx.scale(-1,1);cx.drawImage(img,0,0,w,h);cx.restore()}else cx.drawImage(img,x,y,w,h);
  if(d.boss){
    cx.drawImage(CROWN,Math.round(m.x-ox-10),y-6,20,8);
    glow(x+w/2,y+h*.56,10,'rgba(255,79,20,.32)')
  }
  if(m.warden){cx.drawImage(CROWN,Math.round(m.x-ox-7),y-12,14,6)}else if(m.elite){PXF(cx,'#ffcf6a',x+w/2-1,y-9,3,3)}
  if(m.elite){glow(x+w/2,y+h*.6,12,'rgba(255,200,80,.35)')}
  if(m.wind>0&&Math.floor(m.t*10)%2){PXF(cx,'#2a0f1e',x+w/2-2,y-14,5,9);PXF(cx,'#ff5a4a',x+w/2-1,y-13,3,5);PXF(cx,'#ff5a4a',x+w/2-1,y-7,3,2)}
  const mx=m.max||d.hp;if(!d.boss&&m.hp<mx){cx.fillStyle='#1b1420';cx.fillRect(x+2,y-3,12,3);cx.fillStyle=m.elite?'#ffb33a':'#e8433a';cx.fillRect(x+3,y-2,Math.ceil(10*m.hp/mx),1)}}
function drawPlayer(ox,oy){
  if(state==='dead')return;
  
  const fr=P.moving?1+Math.floor(P.anim)%2:0,img=P.dash>0?PWHITE[P.dir][fr]:PLAYER[P.dir][fr];
  const x=Math.round(P.x-10-ox),y=Math.round(P.y-22-oy)-(P.moving&&Math.floor(P.anim)%2?1:0);
  cx.fillStyle='rgba(0,0,0,.25)';cx.fillRect(Math.round(P.x-ox-5),Math.round(P.y-oy-1),10,2);
  const sw=!equipped&&!realm.weapon&&P.swing>0,fa=[Math.PI/2,-Math.PI/2,Math.PI,0][P.dir];
  const drawSword=()=>{const pr=1-P.swing/.2,a=fa+(-1.2+2.4*pr)*(P.dir===2?-1:1),sx=P.x-ox,sy=P.y-7-oy;
    cx.fillStyle='rgba(255,255,255,.35)';for(let k=-1.2;k<-1.2+2.4*pr;k+=.15){const b=fa+k*(P.dir===2?-1:1);cx.fillRect(Math.round(sx+Math.cos(b)*15),Math.round(sy+Math.sin(b)*15),2,2)}
    for(let i=3;i<=15;i++){cx.fillStyle=i<6?'#c8902a':i===6?'#1b1420':BLADE[P.sword];cx.fillRect(Math.round(sx+Math.cos(a)*i)-1,Math.round(sy+Math.sin(a)*i)-1,i<6?2:2,2)}};
  if(sw){
    const dir=P.dir===2?-1:1,pr=1-P.swing/.2;
    for(let k=0;k<44;k++){
      const a=fa+(pr*2.4-1.2-k*.042)*dir;
      for(let i=17+Math.floor(k*.11);i<23;i++){
        cx.globalAlpha=(1-k/45)*(i===22?1:.6);PXF(cx,i===22?'#fffcda':'#96fbf6',Math.round(x+10+Math.cos(a)*i),Math.round(y+13+Math.sin(a)*i))
      }
    }cx.globalAlpha=1
  }
  if(sw&&P.dir===1)drawSword();if(P.dir===1)drawImplement(x,y);
  if(P.dash>0)for(let i=3;i>0;i--){cx.globalAlpha=.5/i;cx.drawImage(img,x-Math.round(i*P.dx*6),y-Math.round(i*P.dy*6))}
  cx.globalAlpha=hiddenTime>0?.32:P.inv>0&&Math.floor(P.inv*16)%2&&P.dash<=0?.52:1;cape(x,y);cx.drawImage(img,x,y);
  if(sw&&P.dir!==1)drawSword();if(P.dir!==1)drawImplement(x,y);
  cx.globalAlpha=1;
  if(!equipped&&realm.weapon){
    const i=realm.weapon,a=fa+(bladeTime>0&&i===2?Math.PI*2*(1-bladeTime/.21):0);
    cx.save();cx.translate(Math.round(x+10+Math.cos(a)*11),Math.round(y+14+Math.sin(a)*9));
    cx.rotate(i===1?a:bladeTime>0?a+Math.PI/2:.28);const r=i===2||i===6?19:15;
    cx.drawImage(weaponForms[i],-Math.floor(r/2),-Math.floor(r/2),r,r);cx.restore()
  }
  if(P.dcd>0){
    PXF(cx,'#231934',x+2,y+24,16,3);PXF(cx,'#8cecf9',x+3,y+25,Math.round(14*(1-P.dcd/dashTime())),1)
  }
}
function clearing({x,y}){
 const r=mulberry(882);
 for(let j=-7;j<=7;j++)for(let i=-9;i<=9;i++){
  const idx=(y+j)*MW+x+i;
  if((i/9)**2+(j/7)**2<=1){
   let u=(i/4.95)**2+((j+.4)/3.05)**2;
   world[idx]=(u<.87+r()*.25||j>1&&j<7&&(i===0||i===Math.round(Math.sin(j*.7)))||Math.abs(i)<8&&j===0)?11:(r()<.25?4:3)
  }
 }
 for(const [i,j] of [[-5,-2],[-4,-3],[-2,-4],[2,-4],[5,-3],[6,-2],[7,-1],[8,2],[-7,3],[-5,4],[-4,5],[5,4],[6,5],[-8,-1],[-8,-3],[3,6]])world[(y+j)*MW+x+i]=10;
}
function oval(x,y,w,h,col){
 for(let i=-h;i<=h;i++){
  const a=Math.round(w*Math.sqrt(1-(i/(h+.3))**2));PXF(cx,col,Math.round(x)-a,Math.round(y)+i,a*2+1,1)
 }
}
function glow(x,y,size,col){
 if(x<-size||y<-size||x>W+size||y>H+size)return;
 const g=cx.createRadialGradient(x,y,0,x,y,size);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,158,44,0)');
 cx.fillStyle=g;cx.fillRect(x-size,y-size,size*2,size*2)
}
const timber=['#311f2c','#673232','#985039','#ce8043','#ffb95a'];
function wood(x,y,w,h){
 PXF(cx,timber[0],x,y,w,h);PXF(cx,timber[1],x+1,y+1,w-2,h-2);
 PXF(cx,timber[2],x+1,y+1,w-2,Math.max(1,h-3));PXF(cx,timber[3],x+1,y+1,w-2,1);
 if(w<h)PXF(cx,timber[3],x+1,y+1,1,h-3)
}
function lantern(x,y){
 PXF(cx,'#311c2b',x-3,y-4,7,9);PXF(cx,'#ff8729',x-2,y-3,5,6);PXF(cx,'#fff284',x-1,y-2,3,4);
 PXF(cx,'#ffcd4c',x-2,y+4,5,1);glow(x,y,15,'rgba(255,196,55,.42)')
}
function tent(x,y){
 oval(x+4,y,31,5,'#3f293657');
 wood(x-12,y-31,3,31);wood(x+10,y-31,3,31);
 for(let j=0;j<24;j++){
  let w=Math.floor(j*.72)+1,a=x-11-w,b=x-10+w;
  PXF(cx,'#432434',a,y-25+j,25+2*w,2);
  PXF(cx,j>20?'#ad4f30':'#d78138',b,y-25+j,22,1);
  PXF(cx,j>20?'#d56a32':'#ffc95c',b,y-25+j,3,1);
  PXF(cx,'#ad4f30',b+14,y-25+j,1,1);
  PXF(cx,'#ffc162',b+16,y-25+j,2,1);
  PXF(cx,j>20?'#e69545':'#ffe9a0',a+1,y-25+j,2*w,1);
  PXF(cx,'#d48742',a+1,y-25+j,2,1);
  if(j>6){
    const u=Math.floor((j-6)*.55);
    PXF(cx,'#b95b38',x-12-u,y-25+j,2*u+3,1);
    PXF(cx,'#422131',x-11-u,y-25+j,2*u,1)
  }
 }
 PXF(cx,'#501e30',x-13,y-26,27,2);PXF(cx,'#ffbc51',x-11,y-25,22,1);
 for(let i=0;i<13;i++){let j=Math.round(Math.sin(i*.5-time*4)*1.1);PXF(cx,'#962039',x+13+i,y-33+j,1,7-(i>9?i-9:0));PXF(cx,'#f44a36',x+13+i,y-33+j,1,4)}
 for(const d of [-1,1])wood(x+(d===1?27:-32),y-6,3,7);
 lantern(x+13,y-10)
}
function fence(x,y){
 for(const a of [0,6])wood(x,y-10+a,34,5);
 for(const a of [0,15,30]){wood(x+a,y-13,5,15);PXF(cx,'#e29e5d',x+a+1,y-13,3,2)}
}
function scenery(list,ox,oy){
 const x=camp.x-ox,y=camp.y-oy;if(x<-145||x>W+145||y<-130||y>H+130)return;
 const add=(a,b,f)=>list.push({y:camp.y+b,f:()=>{cx.globalAlpha=P.y<camp.y+b&&P.y>camp.y+b-27&&Math.abs(P.x-camp.x-a)<26?.5:1;f(x+a,y+b);cx.globalAlpha=1}});
 add(0,-19,tent);
 for(const [a,b]of [[-80,-22],[38,-25],[-64,36],[29,36]])add(a,b,fence);
 for(const d of [-1,1]){
   add(26*d,34,(u,v)=>{wood(u-2,v-20,4,21);wood(u-5,v-21,10,3);lantern(u,v-24)});
   add(22*d,5,(u,v)=>{oval(u+2,v,8,3,'#3b213e52');wood(u-8,v-5,16,6);PXF(cx,'#ffbf68',u-7,v-4,3,4);PXF(cx,'#924330',u-6,v-3,2,2)})
 }
}
function atmosphere(ox,oy,dk){
 const x=camp.x-ox,y=camp.y-oy;
 glow(x,y-8,31,'rgba(255,160,35,.36)');
 if(dk>.1)for(const d of [-1,1])glow(x+d*26,y+10,36,'rgba(255,164,40,.36)');
 const grad=cx.createRadialGradient(W*.48,H*.46,H*.19,W*.5,H*.5,Math.max(W,H)*.62);
 grad.addColorStop(0,'rgba(35,20,65,0)');grad.addColorStop(1,'rgba(13,19,58,.38)');cx.fillStyle=grad;cx.fillRect(0,0,W,H);
 if(motion){
 for(const [a,b,k,d]of motes){
   const u=Math.round(((a*1512-ox+Math.sin(time+k*20)*6+time*1.8)%W+W)%W),v=Math.round(((b*1220-oy+Math.cos(time+b*16)*5)%H+H)%H);
   const f=Math.sin(time*2+a*65);if(f<.3)continue;
   if(dk>.2)glow(u,v,6,'rgba(222,255,84,.25)');
   cx.globalAlpha=f*.83;PXF(cx,dk>.2?'#ebff77':'#fff8a5',u,v,1,1);cx.globalAlpha=1
 }
 }
 if(pin){
  const aim=routeAim()||{x:pin.x*16+8,y:pin.y*16+8};
  const dx=aim.x-P.x,dy=aim.y-P.y,r=Math.max(1,Math.hypot(dx,dy)/47);
  const a=Math.round(P.x-ox+dx/r),b=Math.round(P.y-oy+dy/r);
  for(let j=-4;j<=4;j++){const w=4-Math.abs(j);PXF(cx,'#211a3b',a-w-1,b+j,2*w+3,1);if(w)PXF(cx,'#63faff',a-w+1,b+j,w*2-1,1)}
 }
}
function cape(x,y){
 if(P.dir===1)return;
 const d=P.dir===2?1:-1;
 for(let j=0;j<8;j++){
   const a=x+10+d*(5+Math.floor(j*.8+Math.sin(time*6+j)*.8));
   PXF(cx,'#371829',a-3,y+12+j,7,1);if(j<7)PXF(cx,j>4?'#981c37':'#e02c39',a-2,y+12+j,5,1)
 }
}
function marker(x,y,l,c){
 y+=Math.round(Math.sin(time*3)*1.3);PXF(cx,'#30172d',x-5,y-6,11,12);PXF(cx,c,x-4,y-5,9,10);
 PXF(cx,'#30172d',x-2,y+6,5,1);PXF(cx,'#30172d',x-1,y+7,3,1);
 const bits=l==='!'?['111','111','111','010','010','000','010']:['010','111','100','111','001','111','010'];
 bits.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')PXF(cx,'#471b2c',x-1+i,y-3+j)}))
}
function drawCamp(ox,oy){
 const x=camp.x-ox,y=camp.y-oy;
 oval(x,y,12,5,'#784339');oval(x,y,10,4,'#3b2631');
 for(let i=0;i<10;i++){let a=i*.628,u=Math.round(x+10*Math.cos(a)),v=Math.round(y+4*Math.sin(a));oval(u,v,3,2,'#493243');oval(u,v-1,2,1,'#918282');PXF(cx,'#d9bc93',u-1,v-2,3,1)}
 const f=Math.floor(time*9);
 for(let i=-6;i<=6;i++){
  const h=Math.round((1-Math.abs(i)*.13)*(13+4*Math.sin(f*.9+i)+2*Math.cos(i*3+f*.7)));
  for(let j=0;j<h;j++)PXF(cx,j<h*.4?'#fff6a2':j<h*.75?'#ffb12e':'#fa5421',x+i+Math.round(j*.15*Math.sin(j*.33+f*.4)),y-j,1,1)
 }
 for(let i=0;i<7;i++){
   let a=(time*15+i*5)%30;
   PXF(cx,i%2?'#fff37e':'#ff9733',x+Math.round(Math.sin(i*7+time*3)*7),y-6-Math.round(a),1,2)
 }
}
function booth(x,y){
 oval(x,y,24,4,'#41273e59');wood(x-18,y-31,4,32);wood(x+15,y-31,4,32);
 PXF(cx,'#492239',x-20,y-34,41,3);
 for(let i=-4;i<=4;i++){
   let u=x+i*5-2;
   PXF(cx,'#471e2f',u,y-25,5,5);
   PXF(cx,i%2?'#fff1b7':'#e04437',u,y-32,5,9);
   PXF(cx,i%2?'#ffda8b':'#c72d33',u,y-24,5,3);
   PXF(cx,i%2?'#ffda8b':'#c72d33',u+1,y-21,3,1);
   PXF(cx,i%2?'#fffad4':'#fb7d45',u,y-31,5,2)
 }
 wood(x+7,y-9,13,10);wood(x-21,y-8,11,9);icon(cx,'potion',x+10,y-17);icon(cx,'sword',x-20,y-16);
 cx.drawImage(MERCH,x-8,y-17-(Math.floor(time*2)%2));marker(x,y-44,'$','#ffdc6b')
}
// Walk-through ground decorations. Flat, unshadowed and outline-free so they never read as obstacles.
const DECOR=(()=>{
 const pal={k:'#2d3a2a',l:'#7b5232',L:'#a87447',c:'#d9b07a',g:'#3f7d3e',G:'#6cad4a',r:'#d8433a',w:'#f3ead2',y:'#ffd84a',p:'#ff8fb8',b:'#5a8fd0',s:'#cfc39a'};
 const m=rows=>mk(rows,pal);
 return {
  log:m(['..gG..........','.lLLLLLLLLLLc.','lLLLLLLLLLLLcc','.llllllllllcc.']),
  bush:m(['...GGG...','..GGgGG..','.GGgGGgG.','GgGGgGGgG','.ggggggg.']),
  shrooms:m(['.rr....w.','rwrr..rrr','.w....rr.','.w..rr.w.','...rwrr..','....w....']),
  ring:m(['..w...w..','.www.www.','..s...s..','w.......w','ww.....ww','s.......s','..w...w..','.www.www.','..s...s..']),
  stump:m(['.cccc.','cLccLc','lLLLLl','.llll.']),
  blooms:m(['.p...y.','ppp.yyy','.p.b.y.','.g.bbbg','.g..g..']),
  shell:m(['.ww.','wsww','.ss.'])
 }
})();
function groundDecor(t,hv,sx,sy){
 const h=(hv>>>4)%997;
 if(t===5){
  if(h<14)cx.drawImage(DECOR.log,sx+1,sy+9);
  else if(h<34)cx.drawImage(DECOR.bush,sx+3,sy+9);
  else if(h<46)cx.drawImage(DECOR.shrooms,sx+4,sy+8);
  else if(h<49)cx.drawImage(DECOR.ring,sx+3,sy+4);
  else if(h<56)cx.drawImage(DECOR.stump,sx+5,sy+10)
 }else if(t===3||t===4){
  if(h<10)cx.drawImage(DECOR.bush,sx+3,sy+9);
  else if(h<22)cx.drawImage(DECOR.blooms,sx+4,sy+8);
  else if(h<25)cx.drawImage(DECOR.log,sx+1,sy+10)
 }else if(h<12)cx.drawImage(DECOR.shell,sx+6,sy+9)
}
function render(){
  cx.setTransform(1,0,0,1,0,0);
  let ox=clamp(P.x-W/2,0,MW*T-W),oy=clamp(P.y-H/2,0,MH*T-H);

  if(shake>0&&SET.shake){ox+=(rnd()-.5)*shake*16;oy+=(rnd()-.5)*shake*16}
  ox=Math.round(ox);oy=Math.round(oy);camera={x:ox,y:oy};
  const tx0=Math.floor(ox/T),ty0=Math.floor(oy/T),wf=Math.floor(time*1.5),list=[];
  const blight=corruption();
  const G=(x,y)=>x<0||y<0||x>=MW||y>=MH?0:GROUND[world[y*MW+x]];
  for(let ty=ty0;ty<=ty0+H/T+3;ty++)for(let tx=tx0;tx<=tx0+W/T+1;tx++){
    if(tx<0||ty<0||tx>=MW||ty>=MH)continue;const t=world[ty*MW+tx],g=GROUND[t],sx=tx*T-ox,sy=ty*T-oy,hv=((tx*73856093)^(ty*19349663))>>>0;
    if(t===6||t===10){const set=t===10?TREES.grass:elev[ty*MW+tx]>.6?[TREES.snowpine]:TREES.forest,img=t===10?set[hv%100<10?3:hv%100<17?4:hv%3]:set[hv%set.length],bx=sx+8,by=sy+15;
      list.push({y:ty*T+15,f:()=>{PXF(cx,'rgba(0,0,0,.22)',bx-6,by-2,12,3);PXF(cx,'rgba(0,0,0,.22)',bx-4,by-3,8,5);
        const behind=P&&state==='play'&&P.y<ty*T+16&&Math.abs(P.x-(tx*T+8))<24&&P.y>ty*T-32;if(behind)cx.globalAlpha=.43;
        cx.drawImage(img,bx-img.width/2+wobble(ty*MW+tx),by+1-img.height);cx.globalAlpha=1}})}
    if(t===13){const img=PILLARS[hv%3===0?1:0];list.push({y:ty*T+14,f:()=>cx.drawImage(img,sx+1,sy+15-img.height+1)})}
    if(ty>ty0+H/T+1)continue;
    const arr=TILES[g];const img=g<2?arr[(wf+tx+ty)&1]:arr[hv%100<75||arr.length<=4?hv%4:4+((hv>>>9)%(arr.length-4))];
    cx.drawImage(img,sx,sy);
    if(t===16||t===21||t===18){
      PXF(cx,t===21?'#161435ed':t===18?'#751d99a5':'#45256a98',sx,sy,16,16);
      PXF(cx,t===18?'#ee7bfe':'#927cb0',sx+hv%11,sy+hv%13,2,1)
    }
    if(t<2&&iceWalk(tx*T+8,ty*T+8)){PXF(cx,'#b2f5ffee',sx,sy,16,16);PXF(cx,'#e9ffff',sx+2,sy+hv%12,7,2)}
    if(t===19)deco(extras.ore,sx+8+wobble(ty*MW+tx),sy+15,16,17);
    if(blight>0&&hv%400<blight&&[3,4,5].includes(t)){
      PXF(cx,'#65205e',sx+6,sy+6,2,6);PXF(cx,'#862299',sx+4,sy+6,6,3);PXF(cx,'#ff90ff',sx+6,sy+5,2,2)
    }
    if(g===3||g===4){
      const sun=Math.sin(tx*.7+ty*.5)+Math.cos(ty*.8+tx*.1);
      if(sun>.6)PXF(cx,'rgba(242,231,86,.07)',sx,sy,16,16);
      if(hv%7===0){let x=sx+5,y=sy+5;for(let j=-2;j<=2;j++){PXF(cx,'#49854a',x+j*2,y-Math.abs(j),1,3);PXF(cx,'#ccdc62',x+j*2+1,y-Math.abs(j)-1)}}
    }
    if(g<2&&Math.sin(tx*6+ty*3+time*2)>.8){PXF(cx,'#aff6e4',sx+8,sy+7,5,1);PXF(cx,'#fff',sx+10,sy+6,1,3)}
    if(t===3||t===4||t===5||t===2)groundDecor(t,hv,sx,sy);
    
    const L=LAYER[g];
    for(let d=0;d<4;d++){const n=G(tx+DIRS[d][0],ty+DIRS[d][1]),Ln=LAYER[n];
      if(Ln>L&&FR[n]&&!(d===0&&Ln>=6))cx.drawImage(FR[n][d][hv&1],sx,sy);
      if(g<2&&Ln>=2)cx.drawImage(FOAM[d][hv&1][wf&1],sx,sy)}
    if(t===8||t===15)cx.drawImage(ROCKS[t===15?0:hv%3],sx+wobble(ty*MW+tx),sy);else remnants(ty*MW+tx,sx,sy);
    const s=G(tx,ty+1);if(g===7&&LAYER[s]<6)cx.drawImage(CLIFF[0][hv&1],sx,sy);else if((g===9||g===14)&&LAYER[s]<7)cx.drawImage(CLIFF[1][hv&1],sx,sy);
    const nn=G(tx,ty-1);if((nn===7&&L<6)||((nn===9||nn===14)&&L<7)){PXF(cx,'rgba(0,0,0,.22)',sx,sy,16,2);PXF(cx,'rgba(0,0,0,.1)',sx,sy+2,16,2)}}
  for(let j=ty0-1;j<ty0+H/16+3;j++)for(let i=tx0-2;i<tx0+W/16+1;i++){
    const v=world[j*MW+i];if(v===6||v===10)oval(i*T-ox+14,j*T-oy+13,18,7,'#103b4c42')
  }
  scenery(list,ox,oy);
  // entities
  if(!bossDead)for(const s of[-1,1])list.push({y:boss.y-26,f:()=>{const x=Math.round(boss.x+s*40-ox),y=Math.round(boss.y-26-oy),f=Math.floor(time*10);
    PXF(cx,'#2e2c29',x-4,y-6,8,7);PXF(cx,'#6a675f',x-3,y-5,6,5);PXF(cx,'#3e3c38',x-1,y-1,2,1);
    for(let i=0;i<5;i++){const h=3+((f+i*2)%4);PXF(cx,i%2?'#ff4a3a':'#ffb43a',x-2+i,y-6-h,1,h)}}});
  list.push({y:camp.y,f:()=>drawCamp(ox,oy)});
  list.push({y:board.y,f:()=>{const x=Math.round(board.x-ox),y=Math.round(board.y-oy);
    cx.fillStyle='rgba(0,0,0,.25)';cx.fillRect(x-8,y-1,16,2);cx.fillStyle='#3d2614';cx.fillRect(x-7,y-8,2,8);cx.fillRect(x+5,y-8,2,8);
    PXF(cx,'#2a1810',x-13,y-24,26,3);PXF(cx,'#5a3a20',x-12,y-23,24,1);
    cx.fillStyle='#1b1420';cx.fillRect(x-10,y-20,20,13);cx.fillStyle='#a0643a';cx.fillRect(x-9,y-19,18,11);cx.fillStyle='#7a4526';cx.fillRect(x-9,y-15,18,1);
    cx.fillStyle='#f3ead2';cx.fillRect(x-7,y-18,5,6);cx.fillRect(x+1,y-17,6,5);cx.fillStyle='#8a8478';cx.fillRect(x-6,y-16,3,1);cx.fillRect(x+2,y-15,4,1);cx.fillStyle='#e8433a';cx.fillRect(x-5,y-18,1,1);cx.fillRect(x+4,y-17,1,1);
    marker(x,y-34,'!',Q.active.some(q=>q.done)?'#75ffd6':'#ffdf77')}});
  list.push({y:merch.y,f:()=>{const x=Math.round(merch.x-ox),y=Math.round(merch.y-oy);
    booth(x,y)}});
  for(const c of chests)if(Math.abs(c.x-P.x)<W&&Math.abs(c.y-P.y)<H)list.push({y:c.y,f:()=>{cx.drawImage(CHEST[c.open?1:0],Math.round(c.x-8-ox),Math.round(c.y-14-oy));
    if(!c.open){
      const a=c.x-ox,b=c.y-oy-10;glow(a,b,13,'rgba(255,185,40,.4)');
      if(Math.hypot(c.x-P.x,c.y-P.y)<24)marker(a,b-12,'!','#ffdd64');
      else if(Math.sin(time*4)>.25){PXF(cx,'#fffade',a+2,b-3,5,1);PXF(cx,'#fffade',a+4,b-5,1,5)}
    }}});
  for(const o of drops)list.push({y:o.y,f:()=>{const x=Math.round(o.x-ox),y=Math.round(o.y-oy+Math.sin(o.t*6)*1.5);if(o.t>25&&Math.floor(o.t*8)%2)return;
    if(o.kind==='coin'){const w=Math.abs(Math.cos(o.t*5))*4+1;cx.fillStyle='#8a5a10';cx.fillRect(x-Math.ceil(w/2),y-2,Math.ceil(w)+1,6);cx.fillStyle='#ffd34a';cx.fillRect(x-Math.ceil(w/2),y-3,Math.ceil(w),5)}
    else if(o.kind==="ore")deco(extras.ore,x,y,12,13);else cx.drawImage(hearts[0],x-4,y-6)}});
  for(const m of mobs)if(Math.abs(m.x-ox-W/2)<W&&Math.abs(m.y-oy-H/2)<H)list.push({y:m.y,f:()=>drawMob(m,ox,oy)});
  list.push({y:P.y,f:()=>drawPlayer(ox,oy)});
  for(const m of mobs)if(m.d.boss&&m.st==='wind'&&m.aggro){
    const a=Math.atan2(P.y-m.y,P.x-m.x),u=Math.cos(a),v=Math.sin(a);
    for(let i=0;i<106;i+=2)for(let j=-10;j<=10;j+=2){
      PXF(cx,Math.abs(j)===10?'#ff782e':'rgba(250,42,32,.35)',Math.round(m.x-ox+i*u-j*v),Math.round(m.y-oy+i*v+j*u),2,2)
    }
  }
  worldDecor(list,ox,oy);coop.avatars(list,ox,oy);
  for(const f of prints){const a=Math.min(1,f.t/3);PXF(cx,f.snow?`rgba(120,140,175,${.5*a})`:`rgba(120,85,45,${.35*a})`,Math.round(f.x-ox)-1,Math.round(f.y-oy)-1,2,2)}
  for(const z of zones){const k=1-Math.max(0,z.t)/z.max,zx=Math.round(z.x-ox),zy=Math.round(z.y-oy);
   cx.save();cx.globalAlpha=.18+.3*k;cx.fillStyle=z.col;cx.beginPath();cx.ellipse(zx,zy,z.r*k,z.r*k*.55,0,0,7);cx.fill();
   cx.globalAlpha=.85;cx.strokeStyle=z.col;cx.lineWidth=1;cx.beginPath();cx.ellipse(zx,zy,z.r,z.r*.55,0,0,7);cx.stroke();cx.restore()}
  list.sort((a,b)=>a.y-b.y).forEach(e=>e.f());
  for(const p of parts){cx.globalAlpha=clamp(p.life*2.5,0,1);cx.fillStyle=p.col;cx.fillRect(Math.round(p.x-ox),Math.round(p.y-oy),p.sz,p.sz)}cx.globalAlpha=1;
  // lighting
  const dk=(underground()?.63:act(0)?.64:darkness())*SET.night/100;
  if(dk>.02){lg.globalCompositeOperation='source-over';lg.clearRect(0,0,W,H);lg.fillStyle=`rgba(12,14,44,${dk})`;lg.fillRect(0,0,W,H);lg.globalCompositeOperation='destination-out';
    const hole=(x,y,r)=>{const g=lg.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.6,'rgba(0,0,0,.7)');g.addColorStop(1,'rgba(0,0,0,0)');lg.fillStyle=g;lg.fillRect(x-r,y-r,r*2,r*2)};
    if(!bossDead&&Math.hypot(boss.x-P.x,boss.y-P.y)<250){
      for(const d of [-1,1])hole(boss.x-ox+d*40,boss.y-oy-26,42+Math.sin(time*6)*3);
      const king=mobs.find(m=>m.type==='king');if(king)hole(king.x-ox,king.y-oy-20,36)
    }
    for(const h of buildings('lamp'))hole(h.x-ox,h.y-oy-16,75);
    for(const m of mobs)if(m.d.boss&&m.aggro)hole(m.x-ox,m.y-oy-22,49);
    hole(P.x-ox,P.y-8-oy,58+P.lantern*34+(realm.lit.includes(4)?30:0));hole(camp.x-ox,camp.y-6-oy,78+Math.sin(time*9)*3);
    cx.drawImage(lc,0,0);
    cx.globalCompositeOperation='lighter';const gx=camp.x-ox,gy=camp.y-6-oy,g=cx.createRadialGradient(gx,gy,0,gx,gy,50);g.addColorStop(0,`rgba(255,140,40,${.35*dk})`);g.addColorStop(1,'rgba(255,140,40,0)');cx.fillStyle=g;cx.fillRect(gx-50,gy-50,100,100);cx.globalCompositeOperation='source-over'}
  for(const t of texts){cx.globalAlpha=clamp(t.life*2,0,1);text(String(t.txt),Math.round(t.x-ox),Math.round(t.y-oy),t.col,'center')}cx.globalAlpha=1;
  atmosphere(ox,oy,dk);ambiance(ox,oy);if(state==="play")drawTarget(ox,oy)
}
// Interface, navigation and cartography
let lastScreen='',lastChoice=-1,hudStamp='',noticeStamp='',pin=null,atlasDirty=true,storageOK=true;
function toggleFull(){
  try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}catch(e){}
}
function toolsUI(){
  for(const [id,name,desc]of [['audio',SET.sound?'sound':'mute',SET.sound?'Mute audio':'Enable audio'],['full',document.fullscreenElement?'exit':'full',document.fullscreenElement?'Exit fullscreen':'Fullscreen']]){
    let b=$(id);b.replaceChildren(sprite(name));b.title=desc;b.setAttribute('aria-label',desc)
  }
  $('full').hidden=!document.fullscreenEnabled;
}
function menuItems(){
 const entry=(l,a,v)=>({l,a,v}),sub=(l,id)=>entry(l,()=>go(id)),ret=entry('Back',back),
 settings=[sub('How to Play','help'),sub('Bestiary','beasts'),inGame&&sub('Achievements','feats'),sub('Settings','settings')];
 const toggle=(l,k)=>entry(l,()=>{SET[k]=!SET[k];saveSet();toolsUI();lastScreen=''},SET[k]?'On':'Off');
 const cycle2=(l,k,list,unit,name)=>entry(l,()=>{const i=list.indexOf(SET[k]);SET[k]=list[(i+1)%list.length];saveSet();applyUI();lastScreen='';if(k==='sfx')beep(784,.12,'triangle')},name?name(SET[k]):SET[k]+unit);
 switch(menu.screen){
 case 'main':return [hasSave&&entry('Continue',resume),entry('New Game',()=>hasSave?go('confirm'):startNew()),entry('Play Online',()=>coop.home()),entry('Realms',raids.kickoff),...settings].filter(Boolean);
 case 'inventory':return [...toolNames.map((l,i)=>entry(l,()=>equip(i))),ret];
 case 'pause':return [entry('Resume',resume),entry('Inventory',inventory),entry('Kingdom',()=>openGuide()),entry(coop.active()?'Party':'Play Online',()=>coop.active()?coop.room():coop.home()),...(!coop.active()?[entry('Realms',raids.kickoff)]:[]),entry('World Map',()=>{state='map'}),entry('Quest Journal',journal),entry('Unstuck',unstuck),...settings,entry(coop.guest()?'Leave island':storageOK?'Save & Quit':'Return to Title',()=>{if(coop.guest()){coop.exit();return}if(coop.host())coop.exit();persist();hasSave=true;inGame=false;menu={screen:'main',sel:0,stack:[]}})];
 case 'feats':return [...FEATS.map(([n,d,f],i)=>{const [a,b]=f(),done=(realm.feats||[]).includes(i)||a>=b;return entry((done?'★ ':'')+n+' · '+d,()=>{},done?'Done':a+'/'+b)}),ret];
 case 'confirm':return [ret,entry('Replace Island',()=>{rotateBackup();startNew()})];
 case 'savedata':return [entry('Export save',exportSave),!coop.active()&&entry('Import save',chooseImport),!coop.active()&&sub('Restore backup','restore'),ret].filter(Boolean);
 case 'import':return [ret,entry('Replace with file',applyImport)];
 case 'restore':return [ret,entry('Load backup',restoreBackup,backupAge())];
 case 'settings':return [toggle('Sound','sound'),cycle2('Effects volume','sfx',[0,20,40,60,80,100],'%'),toggle('Music','music'),cycle2('Music volume','vol',[0,20,40,60,80,100],'%'),cycle2('Night brightness','night',[100,80,60],'%',v=>({100:'Normal',80:'Brighter',60:'Brightest'})[v]),cycle2('Interface size','ui',[85,100,115,130],'%'),cycle2('Messages stay','notes',[3,5,8],' s'),toggle('Screen shake','shake'),toggle('Quest tracker','tracker'),document.fullscreenEnabled&&entry('Fullscreen',toggleFull,document.fullscreenElement?'On':'Off'),!coop.guest()&&sub('Save data','savedata'),ret].filter(Boolean);
 default:return [ret]
 }
}
function journal(){boardMsg=[];state='journal';pressed.clear()}
function go(screen){menu.stack.push({screen:menu.screen,sel:menu.sel});menu.screen=screen;menu.sel=0}
function back(){const b=menu.stack.pop();if(b){Object.assign(menu,b);beep(330,.08,'triangle')}else if(inGame)resume()}
function resume(){state='play';inGame=true;hasSave=true;beep(660,.15,'triangle');keys.clear();pressed.clear();P.atk=.16;cv.focus()}
function openPause(){P.buffer=0;state='menu';menu={screen:'pause',sel:0,stack:[]};beep(392,.1,'triangle');keys.clear();pressed.clear()}
function startNew(){newGame({});persist();resume();raids.collect();if(!storageOK)toast('Saving is unavailable in this browser')}
function activate(it){if(!it)return;beep(523,.09,'triangle',.05);it.a()}
function menuKey(k){const its=menuItems();
  if(/ArrowUp|KeyW|ArrowDown|KeyS/.test(k)){menu.sel=(menu.sel+(/ArrowUp|KeyW/.test(k)?-1:1)+its.length)%its.length;beep(440,.055,'triangle')}
  else if(/Space|Enter|KeyJ|KeyZ|KeyE/.test(k))activate(its[menu.sel]);
  else if(/ArrowLeft|ArrowRight|KeyA|KeyD/.test(k)){if(its[menu.sel]?.v)activate(its[menu.sel])}
  else if(/Escape|Backspace|KeyP|KeyM/.test(k))back()
}
function closePanel(){state='play';keys.clear();pressed.clear();P.atk=.16;cv.focus()}
function button(parent,label,action,klass='row',i=-1,value=''){
 const b=document.createElement('button');b.className=klass;
 const s=document.createElement('span');s.textContent=label;
 if(klass==='choice'){
   let face=document.createElement('div');face.className='step face';face.append(sprite(label),s);b.append(face)
 }else b.append(s);
 if(value){const v=document.createElement('b');v.textContent=value;b.append(v)}
 if(i>=0)b.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse')return;
   if(state==='shop')shopSel=i;
   else if(menu.sel!==i){menu.sel=i;beep(550,.045,'triangle',.025)}
 });
 b.onclick=()=>{action();cv.focus();interfaceFrame()};parent.append(b);return b
}
function showPanel(){
 const el=$('panel'),m=menu.screen;
 el.replaceChildren();el.className='step panel';if(state==='guide'){guidePanel(el);return}
 const heading=s=>el.insertAdjacentHTML('beforeend','<h1>'+s+'</h1>'),
 paragraph=s=>el.insertAdjacentHTML('beforeend','<p>'+s+'</p>'),
 row=(a,b)=>el.insertAdjacentHTML('beforeend','<div class="entry"><span>'+a+'</span><b>'+b+'</b></div>');
 if(state==='menu'){
   heading({inventory:'Inventory',pause:'Paused',settings:'Settings',help:'How to Play',beasts:'Bestiary',feats:'Achievements',confirm:'New Island?',savedata:'Save Data',import:'Import Save?',restore:'Restore Backup?'}[m]);
   if(bootNote&&['savedata','import','restore','main'].includes(m))paragraph(bootNote.replace(/[<>&]/g,''));
   if(m==='savedata')paragraph('Download your island as a file, or load one. The game also keeps two automatic backups.');
   if(m==='import')paragraph('Your current island will be replaced by the file. A backup of it is kept.');
   if(m==='restore')paragraph('Load the most recent automatic backup. Your current save becomes the older backup.');
   if(m==='inventory'){showInventory(el);return}
   if(m==='pause')paragraph('Level '+(P.lvl|0)+' &nbsp; · &nbsp; '+(kills|0)+' defeated &nbsp; · &nbsp; '+openedCount()+'/'+chests.length+' chests');
   if(m==='confirm')paragraph('Starting a new game will replace your island. A backup of the old island is kept under Settings → Save data.');
   if(m==='help'){
     paragraph('Rescue survivors and claim five seals to reach the Eclipse Lord.');
     for(const [a,b] of touch?[['Story and crafting','Kingdom'],['Interact','Tap action prompt'],['Move','Direction pad'],['Use equipped tool','Strike / Chop / Mine'],['Inventory','Tap backpack'],['Drink potion','Heal'],['Open map','Tap minimap'],['Open journal','Tap quests']]:[['Kingdom / Interact','G / E'],['Build / Forge','B / C'],['Arms / Allies','R / V'],['Parry','F'],['Move','WASD / Arrows'],['Attack or use tool','Space / Click'],['Inventory / Equip','I / 1, 2, 3'],['Dash','Shift / K'],['Drink potion','Q'],['Map / Journal','M / L'],['Pause','Esc / P']])row(a,b);
     paragraph('Chop trees with the axe and mine rocks with the pickaxe. Rest by the fire to heal and claim rewards at the board.')
   }
   if(m==='beasts'){
     const grid=document.createElement('div');grid.className='bestiary';el.append(grid);
     for(const [k,d]of Object.entries(MOBS)){
       const box=document.createElement('div');box.className='beast';grid.append(box);put(box,d.spr[0]);
       box.insertAdjacentHTML('beforeend',d.name+'<small>'+d.where+'</small><small>'+d.hp+' HP &nbsp; · &nbsp; '+(Number(killsBy[k])||0)+' defeated</small>'+(weakText(k)?'<small>'+weakText(k)+'</small>':''))
     }
   }
   menuItems().forEach((it,i)=>button(el,it.l,()=>activate(it),'row',i,it.v));
 }else if(state==='dead'){
   heading('You Fell');if(coop.active())paragraph('A friend can stand nearby for two seconds to revive you, or you can return to camp.');else paragraph('Return to camp with full health.<br>You lose '+Math.floor(P.coins/(realm.won.captain?4:2))+' coins.');
   button(el,'Return to Camp',()=>pressed.add('Enter'))
 }else if(state==='map'){
   mapPanel(el)
 }else if(state==='shop'){
   shopView(el)
 }else{
   heading(state==='journal'?'Quest Journal':'Quest Board');
   paragraph(boardMsg.length?'Collected<br>'+boardMsg.join('<br>'):'Claim completed quests at the camp board.');
   for(const q of Q.active){const d=qDef(q.i);row(d.name+'<small>'+d.desc+'</small><small>'+d.c+' coins &nbsp; · &nbsp; '+d.x+' XP</small>',q.done?'Ready':qProg(q)+' / '+d.n)}
   paragraph((Q.claimed|0)+' quests claimed');button(el,'Close',closePanel)
 }
 el.scrollTop=0
}
function interfaceFrame(){
 const main=state==='menu'&&menu.screen==='main',playing=state==='play',home=state==='menu'&&!inGame;
 const screen=state==='menu'?menu.screen:state;
 if(screen!==lastScreen){
   lastScreen=screen;lastChoice=-1;if(!playing){releasePad();keys.clear()}
   $('sky').hidden=!home;cv.hidden=home;$('front').hidden=!main;$('hud').hidden=$('pad').hidden=!playing;
   $('overlay').hidden=main||playing||state==='build';$('planning').hidden=state!=='build';
   if(main){toolsUI();$('choices').className=hasSave?'five':'';$('choices').replaceChildren();
     menuItems().forEach((it,i)=>button($('choices'),it.l,()=>activate(it),'choice',i));let n=$('bootNote');if(!n){n=document.createElement('div');n.id='bootNote';$('front').append(n)}n.textContent=bootNote;n.hidden=!bootNote}
   else if(!playing&&state!=='build')showPanel()
 }
 if(state==='menu'){
   const sel=menu.sel;
   if(sel!==lastChoice){
     const container=main?$('choices'):$('panel');
     [...container.querySelectorAll('button')].forEach((b,i)=>{b.classList.toggle('on',i===sel);if(i===sel&&!main&&container.scrollHeight>container.clientHeight)b.scrollIntoView({block:'nearest'})});
     lastChoice=sel
   }
 }
 if(state==='build'){
   const reason=checkPlace();
   $('planning').querySelector('span').textContent=place.label+' · '+(reason||(touch?'Tap a tile':'Click a tile or use arrows'));
   $('putPlan').disabled=!!reason;$('putPlan').textContent=place.type==='remove'?'Remove':'Place'
 }
 if(state==='shop')updateMarketUI();
 if(state==='dead'){$('panel').querySelector('button').disabled=deathT<1.2;$('panel').querySelector('button').style.opacity=deathT<1.2?.5:1}
 if(home)twilight(titleT);if(playing)drawHUD();if(state==='map'&&atlasDirty)chart();
}
function symbol(g,k,x,y){
 const r=(c,a,b,w=1,h=1)=>PXF(g,c,x+a,y+b,w,h);
 r('#231831',-3,-3,7,7);
 if(k==='camp'){r('#ff903d',-2,0,5,2);r('#ffac39',-1,-1,3,3);r('#fff2ab',0,-2,1,4)}
 if(k==='king'){r('#fff3d2',-2,-2,5,4);r('#fff3d2',-1,1,3,2);r('#581127',-1,0);r('#581127',1,0)}
 if(k==='you'){r('#ff5142',-2,-2,5,5);r('#fff',-1,-1,3,3)}
 if(k==='chest'){r('#ffca46',-2,-2,5,4);r('#92452e',-2,0,5,1);r('#fffac1',0,0)}
 if(k==='pin'){r('#61effc',-2,-2,5,4);r('#61effc',-1,1,2,2)}
 if(k==='ruin'){r('#c1a48c',-2,-2,5,1);r('#c1a48c',-2,-1,1,4);r('#c1a48c',2,-1,1,4)}
 if(k==='shop'){r('#ffd34a',-2,-2,5,2);r('#e04437',-2,0,5,2);r('#fff1b7',-1,0,1,2);r('#fff1b7',1,0,1,2)}
 if(k==='survivor'){r('#f4c79e',-1,-2,3,2);r('#8a3a5a',-2,0,5,2);r('#ffdf77',0,-3,1,1)}
 if(k==='home'){r('#e04437',-2,-1,5,1);r('#e04437',-1,-2,3,1);r('#ffd38a',-2,0,5,2);r('#5a3328',0,1,1,1)}
 if(k==='x'){for(let j=-2;j<=2;j++){r('#c2392f',j,j);r('#c2392f',j,-j)}}
 if(k==='fire'){r('#ff8a2e',-1,-2,3,3);r('#ffd84a',0,-1,1,2);r('#7a5233',-2,1,5,1)}
 if(k==='lore'||k==='loreRead'){r(k==='lore'?'#c9b6ff':'#7d77a0',-1,-2,3,5)}
 if(k==='won'){r('#47d9ac',-2,-2,5,4);r('#d9fff0',-1,-1,3,1)}
}
function chart(){
 if(mmDirty){mm.getContext('2d').putImageData(mmImg,0,0);mmDirty=false}
 if(state==='map'){drawAtlas();return}
 const big=state==='map',c=$(big?'atlas':'mini'),g=c.getContext('2d'),s=c.width;
 const px=Math.floor(P.x/T),py=Math.floor(P.y/T),x=big?0:px-16,y=big?0:py-16,z=big?1:2;
 g.imageSmoothingEnabled=false;
 PXF(g,big?'#dcc091':'#29233d',0,0,s,s);
 if(big){g.drawImage(PARCH,0,0,s,s,0,0,s,s);g.globalAlpha=.09;g.drawImage(overview,0,0);g.globalAlpha=1}
 else{g.globalAlpha=.4;g.drawImage(overview,x,y,32,32,0,0,s,s);g.globalAlpha=1}
 g.drawImage(mm,x,y,s/z,s/z,0,0,s,s);
 if(big)for(let i=0;i<160;i+=16){PXF(g,'#5d334222',i,0,1,160);PXF(g,'#5d334222',0,i,160,1)}
 const dot=(k,tx,ty)=>symbol(g,k,(tx-x)*z,(ty-y)*z);
 for(const u of ruins)if(explored[u.ty*MW+u.tx])dot('ruin',u.tx,u.ty);
 for(const h of chests)if(!h.open&&(P.compass||explored[h.ty*MW+h.tx]))dot('chest',h.tx,h.ty);
 waypoints.forEach((p,i)=>{if(!realm.won[clans[i]]&&(i!==5||seals()===5))dot('king',p.x>>4,p.y>>4)});
 if(underground())dot('ruin',sites.exit.x>>4,sites.exit.y>>4);
 dot('camp',Math.floor(camp.x/T),Math.floor(camp.y/T));coop.map(g,x,y,z,big);dot('you',px,py);
 if(pin)symbol(g,'pin',clamp((pin.x-x)*z,3,s-4),clamp((pin.y-y)*z,3,s-4));
 atlasDirty=false
}
// Cartography • zoomable atlas, location names, obstacle-aware routes, waystones and party pings.
const mapView={z:1,cx:80,cy:80};
let route={key:'',path:[],note:'',ok:false},routeT=0;
const ruinNames=['Bloom','Ember','Gale','Star','Dawn'];
function placeNames(){
 const list=[{n:'Camp',o:camp,k:'camp'}];
 sites.outposts.forEach((o,i)=>list.push({n:realm.saved.includes(i)?people[i]+'’s hamlet':'Abandoned village',o,k:'survivor'}));
 ruins.forEach((u,i)=>list.push({n:'Ruin of '+ruinNames[i],o:at(u.tx,u.ty),k:'ruin'}));
 clans.forEach((id,i)=>list.push({n:lands[i],o:waypoints[i],k:realm.won[id]?'won':'king'}));
 list.push({n:'Waterfall',o:sites.falls,k:'cave'},{n:'Moon altar',o:sites.lantern,k:'shrine'});
 if(realm.lootMap)list.push({n:'Buried treasure',o:realm.lootMap,k:'x'});
 for(const c of campsites)list.push({n:c.n,o:c,k:'fire'});
 return list.filter(p=>p.k==='king'||p.k==='won'||explored[cell(p.o)])
}
function waystones(){
 const list=[{n:'Camp',o:{x:camp.x,y:camp.y+32}}];
 sites.outposts.forEach((o,i)=>{if(realm.saved.includes(i))list.push({n:people[i]+'’s hamlet',o:{x:o.x,y:o.y+22}})});
 realm.lit.forEach(i=>{const u=ruins[i];if(u)list.push({n:'Ruin of '+ruinNames[i],o:at(u.tx,u.ty+2)})});
 for(const c of campsites)if((realm.camps||[]).includes(c.i))list.push({n:c.n,o:{x:c.x,y:c.y+18}});
 if(realm.won.thorn)list.push({n:lands[0],o:{x:sites.thorn.x,y:sites.thorn.y+30}});
 if(realm.won.king)list.push({n:lands[4],o:{x:boss.x,y:boss.y+30}});
 return list
}
function fastTravel(w){
 if(mobs.some(m=>m.aggro&&dist(m)<110&&m.hp>0)){say('Enemies are too close to travel.');lastScreen='';toast('Enemies are too close to travel.');return}
 closePanel();leap(w.o);toast('Travelled to '+w.n,'#8bf3ff')
}
function pathBetween(from,goal,water){
 const prev=new Int32Array(MW*MH).fill(-2),q=[from];prev[from]=-1;
 const sealed=seals()<5;
 for(let k=0;k<q.length;k++){
  const i=q[k];if(i===goal)break;
  const x=i%MW;
  for(const j of [x>0?i-1:-1,x<MW-1?i+1:-1,i-MW,i+MW]){
   if(j<0||j>=MW*MH||prev[j]!==-2)continue;
   const t=world[j];
   if(!(walkTile(j)||water&&t<2))continue;
   if(sealed&&inArea('eclipse',center(j)))continue;
   prev[j]=i;q.push(j)
  }
 }
 if(prev[goal]===-2)return null;
 const path=[];for(let i=goal;i>=0;i=prev[i])path.push(i);return path.reverse()
}
function planRoute(force){
 if(!pin){route={key:'',path:[],note:'',ok:false};return}
 const from=cell(P),goalTile=clamp(pin.y,0,MH-1)*MW+clamp(pin.x,0,MW-1),key=from+':'+goalTile+':'+realm.boat;
 if(!force&&key===route.key)return;
 route={key,path:[],note:'',ok:false};
 const g=center(goalTile);
 if(inArea('eclipse',g)&&seals()<5){route.note='The Black Isle is sealed · claim five crown seals';return}
 if(underground(g)&&!underground()){
  const p=pathBetween(from,cell(sites.falls),realm.boat);
  route.path=p||[];route.ok=!!p;route.note='Underground · enter behind the waterfall';return
 }
 let goal=goalTile;
 if(!walkTile(goal)&&world[goal]>1){const o=nearestOpen(g.x,g.y,6);if(o)goal=cell(o)}
 let p=pathBetween(from,goal,false);
 if(p){route.path=p;route.ok=true;route.note=Math.ceil(p.length)+' tiles on foot';return}
 p=pathBetween(from,goal,true);
 if(p){route.path=p;route.ok=realm.boat;route.note=realm.boat?'Sail across the water · '+p.length+' tiles':'Requires a boat · craft one in Kingdom → Forge';return}
 route.note=world[goalTile]<2?'Open water':'No known route yet'
}
function routeAim(){
 if(!route.ok||route.path.length<2)return null;
 const here=cell(P);let k=route.path.indexOf(here);if(k<0)k=0;
 return center(route.path[Math.min(route.path.length-1,k+6)])
}
function drawAtlas(){
 const c=$('atlas');if(!c)return;
 const g=c.getContext('2d'),S=c.width,z=mapView.z,V=MW/z,px=P.x/T,py=P.y/T;
 const ox=clamp(mapView.cx-V/2,0,MW-V),oy=clamp(mapView.cy-V/2,0,MH-V),k=S/V;
 g.imageSmoothingEnabled=false;
 g.drawImage(PARCH,0,0,Math.min(PARCH.width,S),Math.min(PARCH.height,S),0,0,S,S);
 g.globalAlpha=.08;g.drawImage(overview,ox,oy,V,V,0,0,S,S);g.globalAlpha=1;
 g.drawImage(mm,ox,oy,V,V,0,0,S,S);
 for(let i=0;i<=MW;i+=10){const a=Math.round((i-ox)*k),b=Math.round((i-oy)*k);PXF(g,'#5d334220',a,0,1,S);PXF(g,'#5d334220',0,b,S,1)}
 const at2=(tx,ty)=>[Math.round((tx-ox)*k),Math.round((ty-oy)*k)];
 if(route.path.length){
  g.fillStyle=route.ok?'#1f8fa6':'#b5484a';
  route.path.forEach((i,n)=>{if(n%2||!explored[i])return;const [a,b]=at2(i%MW+.5,((i/MW)|0)+.5);g.fillRect(a-1,b-1,2,2)})
 }
 const dot=(key,tx,ty)=>{const [a,b]=at2(tx+.5,ty+.5);if(a<-4||b<-4||a>S+4||b>S+4)return;symbol(g,key,a,b)};
 for(const u of ruins)if(explored[u.ty*MW+u.tx])dot('ruin',u.tx,u.ty);
 for(const h of chests)if(!h.open&&(P.compass||explored[h.ty*MW+h.tx]))dot('chest',h.tx,h.ty);
 waypoints.forEach((p,i)=>{if(!realm.won[clans[i]]&&(i!==5||seals()===5))dot('king',p.x>>4,p.y>>4)});
 sites.outposts.forEach((o,i)=>{if(explored[cell(o)])dot(realm.saved.includes(i)?'home':'survivor',o.x>>4,o.y>>4)});
 if(explored[cell(merch)])dot('shop',(merch.x>>4)+1,merch.y>>4);
 for(const c of campsites)if(explored[cell(c)])dot('fire',c.x>>4,c.y>>4);
 for(const o of lore)if(explored[cell(o)])dot((realm.lore||[]).includes(o.i)?'loreRead':'lore',o.x>>4,o.y>>4);
 if(realm.lootMap&&explored[cell(realm.lootMap)])dot('x',realm.lootMap.x>>4,realm.lootMap.y>>4);
 dot('camp',camp.x>>4,camp.y>>4);
 coop.map(g,ox,oy,k,true);
 dot('you',Math.floor(px),Math.floor(py));
 if(pin){const [a,b]=at2(pin.x+.5,pin.y+.5);symbol(g,'pin',clamp(a,3,S-4),clamp(b,3,S-4))}
 if(z>=2){
  g.font='8px Jersey, monospace';g.textAlign='center';g.textBaseline='top';
  for(const p of placeNames()){
   const [a,b]=at2((p.o.x>>4)+.5,(p.o.y>>4)+.5);if(a<0||b<0||a>S||b>S)continue;
   g.fillStyle='#f4e4bde0';const w=g.measureText(p.n).width;g.fillRect(a-w/2-2,b+5,w+4,9);
   g.fillStyle=p.k==='king'?'#7a1d2e':'#3a2233';g.fillText(p.n,a,b+5)
  }
 }
 atlasDirty=false
}
function mapPanel(el){
 el.classList.add('mapview');
 const h=document.createElement('h1');h.textContent='Island Map';el.append(h);
 const a=canvas(320,320);a.id='atlas';el.append(a);
 const bar=document.createElement('div');bar.className='mapbar';el.append(bar);
 const zoomTo=z=>{mapView.z=clamp(z,1,4);atlasDirty=true};
 button(bar,'−',()=>zoomTo(mapView.z/2),'row mini').title='Zoom out';
 button(bar,'+',()=>zoomTo(mapView.z*2),'row mini').title='Zoom in';
 button(bar,'Center',()=>{mapView.cx=P.x/T;mapView.cy=P.y/T;atlasDirty=true},'row mini');
 button(bar,'Clear',()=>{pin=null;planRoute(true);atlasDirty=true;explain();persist()},'row mini');
 const info=document.createElement('p');info.className='mapinfo';el.append(info);
 const explain=()=>{planRoute(true);info.textContent=(pin?route.note:(touch?'Tap':'Click')+' to set a waypoint · drag to pan · '+(touch?'long-press':'right-click')+' to ping your party')+'   ·   '+Math.floor(exLand/landCount*100)+'% mapped · '+openedCount()+'/'+chests.length+' chests'};
 explain();
 const legend=document.createElement('div');legend.className='legend';el.append(legend);
 for(const [key,l]of [['you','You'],['camp','Camp'],['shop','Shop'],['chest','Chest'],['king','Guardian'],['ruin','Ruin'],['fire','Campsite'],['lore','Lore stone'],['survivor','Survivor'],['home','Hamlet'],['pin','Waypoint']]){
  const span=document.createElement('span'),c=canvas(10,10);symbol(c.getContext('2d'),key,5,5);span.append(c,' '+l);legend.append(span)
 }
 for(const [t,l]of [[3,'Meadow'],[6,'Forest'],[7,'Hills'],[9,'Mountain'],[11,'Trail'],[1,'Water'],[14,'Snow']]){
  const span=document.createElement('span'),c=canvas(10,10),rgb=MAPRGB_T[t];PXF(c.getContext('2d'),'rgb('+(t===11?[196,150,92]:rgb).join(',')+')',1,1,8,8);span.append(c,' '+l);legend.append(span)
 }
 const ws=waystones();
 const travel=document.createElement('div');travel.className='travel';el.append(travel);
 const lbl=document.createElement('span');lbl.textContent='Fast travel';travel.append(lbl);
 for(const w of ws)button(travel,w.n,()=>fastTravel(w),'row mini');
 // Pointer: tap sets a waypoint, drag pans, right-click or long-press pings the party.
 let down=null,press=0;
 const toTile=e=>{const r=a.getBoundingClientRect(),V=MW/mapView.z,ox=clamp(mapView.cx-V/2,0,MW-V),oy=clamp(mapView.cy-V/2,0,MH-V);
  return {x:clamp(Math.floor(ox+(e.clientX-r.x)/r.width*V),0,MW-1),y:clamp(Math.floor(oy+(e.clientY-r.y)/r.height*V),0,MH-1)}};
 const ping=e=>{const t=toTile(e);if(coop.active())coop.ping(t.x*T+8,t.y*T+8);else{pin=t;explain();atlasDirty=true;persist()}};
 a.onpointerdown=e=>{e.preventDefault();a.setPointerCapture(e.pointerId);down={x:e.clientX,y:e.clientY,cx:mapView.cx,cy:mapView.cy,moved:false,button:e.button};
  clearTimeout(press);press=setTimeout(()=>{if(down&&!down.moved){down.pinged=true;ping(e)}},550)};
 a.onpointermove=e=>{if(!down)return;const r=a.getBoundingClientRect(),V=MW/mapView.z,dx=e.clientX-down.x,dy=e.clientY-down.y;
  if(Math.hypot(dx,dy)>5)down.moved=true;
  if(down.moved){mapView.cx=clamp(down.cx-dx/r.width*V,V/2,MW-V/2);mapView.cy=clamp(down.cy-dy/r.height*V,V/2,MH-V/2);atlasDirty=true}};
 a.onpointerup=e=>{clearTimeout(press);if(!down)return;const d=down;down=null;if(d.moved||d.pinged)return;
  if(d.button===2){ping(e);return}
  const t=toTile(e);pin=pin&&Math.hypot(pin.x-t.x,pin.y-t.y)<4/mapView.z+1?null:t;explain();atlasDirty=true;beep(784,.1,'triangle');persist()};
 a.oncontextmenu=e=>e.preventDefault();
 a.onwheel=e=>{e.preventDefault();zoomTo(mapView.z*(e.deltaY<0?2:.5))};
 button(el,'Close',closePanel);
 mapView.cx=mapView.z>1?mapView.cx:80;atlasDirty=true
}
function mapKeys(dt){
 const V=MW/mapView.z,sp=V*dt*.8;
 if(held('left'))mapView.cx-=sp;if(held('right'))mapView.cx+=sp;if(held('up'))mapView.cy-=sp;if(held('down'))mapView.cy+=sp;
 mapView.cx=clamp(mapView.cx,V/2,MW-V/2);mapView.cy=clamp(mapView.cy,V/2,MH-V/2);
 if(pressed.has('Equal')||pressed.has('NumpadAdd'))mapView.z=Math.min(4,mapView.z*2);
 if(pressed.has('Minus')||pressed.has('NumpadSubtract'))mapView.z=Math.max(1,mapView.z/2);
 if(pressed.has('KeyC')){mapView.cx=P.x/T;mapView.cy=P.y/T}
 atlasDirty=true
}
// Teammates beyond the screen edge get a coloured arrow pointing toward them.
function edgeArrow(x,y,col,ox,oy){
 const sx=x-ox,sy=y-oy-8;if(sx>4&&sy>4&&sx<W-4&&sy<H-4)return;
 const cx0=W/2,cy0=H/2,a=Math.atan2(sy-cy0,sx-cx0),m=Math.min((W/2-10)/Math.abs(Math.cos(a)||1e-6),(H/2-12)/Math.abs(Math.sin(a)||1e-6));
 const ax=Math.round(cx0+Math.cos(a)*m),ay=Math.round(cy0+Math.sin(a)*m);
 for(let j=0;j<6;j++){const w=6-j,bx=Math.round(ax-Math.cos(a)*j*1.2),by=Math.round(ay-Math.sin(a)*j*1.2);PXF(cx,'#1a1228',bx-w/2-1,by-w/2-1,w+2,w+2);PXF(cx,col,bx-w/2,by-w/2,w,w)}
}
function drawHUD(){
 refreshGear();
 const day=(isNight()?'Night ':'Day ')+(Math.floor((time+DAY*.25)/DAY)+1);
 const stamp=[P.hp,P.maxHp,P.lvl,P.xp,P.coins,P.potions,day,SET.tracker,...Q.active.map(qLabel)].join('|');
 if(stamp!==hudStamp){
   hudStamp=stamp;$('hearts').replaceChildren();
   for(let i=0;i<P.maxHp/2;i++)put($('hearts'),hearts[P.hp>=2*(i+1)?0:P.hp===2*i+1?1:2]);
   $('level').textContent='Lv '+P.lvl;$('bar').max=need();$('bar').value=P.xp;
   $('bag').replaceChildren();
   const coins=document.createElement('div'),pots=document.createElement('div'),pot=canvas(8,8);
   icon(pot.getContext('2d'),'potion',0,0);coins.append(sprite('coin'),P.coins);pots.append(pot,P.potions);$('bag').append(coins,pots);
   $('log').hidden=!SET.tracker;
   $('log').innerHTML=Q.active.map(q=>'<span>'+qLabel(q).replace(/ (\d+\/.*)/,'<b>'+(q.done?'Ready':'$1')+'</b>')+'</span>').join('');
   $('day').replaceChildren(sprite(isNight()?'moon':'sun'),day)
 }
 chart();
 {const ns=coop.status();let nb=$('netbadge');if(!nb){nb=document.createElement('div');nb.id='netbadge';$('hud').append(nb)}const nt=ns?ns.label:'';if(nb.textContent!==nt){nb.textContent=nt;nb.className=ns?ns.tone:''}}
 {let b=$('savebadge');if(!b){b=document.createElement('div');b.id='savebadge';$('hud').append(b)}const txt=!storageOK?'Not saving':savedFlash>0?'Saved':'';if(b.textContent!==txt)b.textContent=txt;b.classList.toggle('bad',!storageOK)}
 const k=mobs.find(m=>(m.d.boss||m.warden)&&m.aggro&&dist(m)<240);
 $('bossbar').hidden=!!(!k);$('hints').hidden=!!k;if(k){const bar=$('bossbar');bar.firstChild.nodeValue=k.warden?'Moor Warden':k.d.name;bar.lastElementChild.max=k.max||k.d.hp;bar.lastElementChild.value=k.hp;if(k.phase>1)bar.firstChild.nodeValue=k.d.name+' · Phase '+k.phase}
 const msg=toasts.map(o=>o.txt).join('|');
 if(msg!==noticeStamp){noticeStamp=msg;$('notes').replaceChildren();for(const o of toasts){const div=document.createElement('div');div.textContent=o.txt;div.style.color=o.col;$('notes').append(div)}}
 const near=(a,d=26)=>Math.hypot(a.x-P.x,a.y-P.y)<d;
 const r=targetTile(),can=r&&r.kind===equipped;
 const action=near(board)?'Quest board':near(merch)?'Shop':chests.some(c=>!c.open&&near(c,22))?'Open chest':can?(r.kind===1?'Chop tree':'Mine rock'):r&&!mobs.some(m=>Math.hypot(m.x-P.x,m.y-P.y)<40)?'Equip '+toolNames[r.kind]:'';
 $('alert').hidden=!action;
  if(action){const prompt=(touch?'Tap':action.startsWith('Equip')?String(r.kind):action==='Chop tree'||action==='Mine rock'?'Space':'E')+'  ·  '+action;if($('alert').textContent!==prompt)$('alert').textContent=prompt}
 planRoute();
 if(pin&&Math.hypot(pin.x-P.x/T,pin.y-P.y/T)<1.5){pin=null;toast('Waypoint reached','#83ffdd')}
 realmUI();
}
function setup(){
 crest();toolsUI();setupGear();installRealm();
 for(const k of ['up','down','pause'])$(k).append(sprite(k));
 const c=$('portrait');c.width=c.height=18;c.getContext('2d').drawImage(PLAYER[0][0],-1,1);
 $('audio').onclick=()=>{SET.sound=!SET.sound;saveSet();toolsUI();beep(784,.18,'triangle');cv.focus()};
 $('full').onclick=()=>{toggleFull();cv.focus()};
 document.addEventListener('fullscreenchange',()=>{lastScreen='';fit();toolsUI()});
 $('log').onclick=journal;$('pause').onclick=openPause;$('radar').onclick=()=>{state='map'};$('alert').onclick=()=>{
   const r=targetTile();
   if(r&&$('alert').textContent.includes('Equip'))equip(r.kind);
   else pressed.add('KeyE')
 };
 $('overlay').onclick=e=>{if(e.target!==$('overlay')||state==='dead')return;if(state==='menu')back();else closePanel()};
 addEventListener('pagehide',()=>{if(inGame&&P.hp>0)persist()});
 addEventListener('blur',()=>{keys.clear();pressed.clear();if(state==='play'){persist();if(!coop.active())openPause()}});
}
// The Lost Kingdom • campaign data and world layout
const clans=['thorn','captain','serpent','frost','king','eclipse'];
const lands=['Briar Court','Shipwreck Cay','Prism Hollow','Rime Island','Crown Ruins','The Black Isle'];
const tides=['Blood Moon','Meteor Shower','Ghost Fog','Dragon Attack','Golden Rain','Blizzard'];
const omens=['Empowered monsters drop enchanted gear.','Mine fallen stars for ore.','Follow the spirit to a hidden cache.','A dragon is hunting your settlement.','Catch the gilded slimes for treasure.','Cross the ice to the northern vault.'];
const quarters=['Spring','Summer','Autumn','Winter'];
const rankNames=['Common','Uncommon','Rare','Epic','Legendary','Mythical'],rankColors=['#fff5d9','#96f491','#75c9ff','#d1a2ff','#ffa855','#ff707a'];
const people=['Mira','Orrin','Sol'],jobs=['Herbalist','Mason','Scout'];
const namesOfPets=['Wolf','Cat','Dragon'];
const arms=['Sword','Longbow','Greatsword','Twin daggers','Fire staff','Ice staff','Warhammer','Reaper scythe','Thunderblade'];
const arts=['Three-hit combo','Charge for a piercing shot','Spinning cleave','Rapid strikes · double backstab','Explosive fireballs','Freeze enemies in place','Ground shockwave','Steal health on hit','Chain lightning'];
const vows=['The woods shelter you. Heal slowly outdoors.','Sail faster and lose fewer coins on defeat.','Crystal veins yield an extra ore.','Frost no longer slows your stride.','Your third combo strike hits harder.','The night belongs to you.'];
const scripts=[
 'The queen rooted her crown here to stop the blight. The vines learned to hunger.',
 'Our last ship fled with a stolen star. The tide brought back only its captain.',
 'The miners split the star in five. A voice woke under the city.',
 'A giant sealed the northern channel. He feared what sailed beneath the ice.',
 'The King gave the shadow a body of stone. It broke his crown and crossed the sea.',
 'The five seals burn together. The bells ring again. The villagers have named you Keeper of Wildmoor.'
];
const recipes=[
 ['Cottage',[6,3,0],'Shelter one rescued villager','home'],
 ['Fence',[1,0,0],'Block raiders while you walk through','fence'],
 ['Watchtower',[5,4,1],'Automatically shoots nearby foes','tower'],
 ['Bridge',[2,0,0],'Lay a crossing over one water tile','bridge'],
 ['Spike trap',[2,1,0],'Strike and slow intruders','trap'],
 ['Oak bench',[2,0,0],'Rest here to recover hearts','bench'],
 ['Lantern post',[2,1,0],'Light the village after dark','lamp'],
 ['Table',[3,0,0],'Share a meal and heal nearby','table'],
 ['Salvage',[0,0,0],'Dismantle a structure for half its cost','remove']
];
const forge=[
 ['Longbow',[3,0,0],arts[1],1],['Greatsword',[1,4,0],arts[2],2],['Twin daggers',[2,2,0],arts[3],3],['Fire staff',[4,0,1],arts[4],4],
 ['Ice staff',[2,2,1],arts[5],5],['Warhammer',[2,6,0],arts[6],6],['Reaper scythe',[4,3,2],arts[7],7],
 ['Round shield',[3,2,0],'Longer parry · absorb one extra damage','shield'],
 ['Sailing boat',[6,2,0],'Walk onto water to launch automatically','boat'],
 ['Field tonic',[2,0,0],'Brew a healing potion','heal'],
 ['Ember collar',[1,1,1],'Equip your active pet · +2 damage or better luck','collar']
];
const at=(x,y)=>({x:x*T+8,y:y*T+10}), cell=o=>(o.y>>4)*MW+(o.x>>4),center=i=>at(i%MW,Math.floor(i/MW));
const dist=(a,b=P)=>Math.hypot(a.x-b.x,a.y-b.y), chose=a=>a[Math.floor(rnd()*a.length)];
const cycle=()=>Math.floor((time+DAY*.25)/DAY),season=()=>Math.floor(cycle()/2)%4;
const act=e=>!!realm.event&&realm.event.id===e;
const seals=()=>clans.slice(0,5).filter(id=>realm.won[id]).length;
const buildings=type=>realm.town.filter(h=>h.type===type&&h.hp>0);
const village=()=>Math.min(3,buildings('home').length,realm.saved.length);
const corruption=()=>realm.won.eclipse?0:clamp(10+realm.rot-6*seals()-realm.lit.length*3,0,100);
let realm,sites,waypoints,shots=[],rings=[],petObj,guidePage,guideInfo,place,roamer,extraClock,combo,comboUntil,parry,blockCD,charge,hiddenTime,shadowCD,chill,bladeTime,sceneryTime,dayStamp,guideFocus,stormFlash,critTime,petTimer;
const nextEvent=()=>time+65+Math.floor(rnd()*40);
function paintTile(i,t){
 if(i<0||i>=world.length)return;
 world[i]=t;recolor(i,t)
}
function disk(o,rad,t,filter=()=>true){
 const j=cell(o);
 for(let y=-rad;y<=rad;y++)for(let x=-rad;x<=rad;x++){
   let i=j+y*MW+x;
   if(x*x+y*y<=rad*rad&&filter(world[i],i))paintTile(i,t)
 }
}
function walkSet(){
 const start=cell(camp),front=[start],found=new Set(front);
 for(let i=0;i<front.length;i++)for(let v of [front[i]-1,front[i]+1,front[i]+MW,front[i]-MW]){
   if(!found.has(v)&&v>=0&&v<world.length&&!SOLID[world[v]]){found.add(v);front.push(v)}
 }
 return front
}
function setupRealm(data){
 const old=data.realm||{};
 realm={town:[],saved:[],lit:[],ore:0,rot:0,won:{},weapon:0,best:{0:0},pets:{},pet:-1,collars:{},shadow:false,boat:false,
 shield:false,egg:false,eggAt:0,bossHP:{},event:null,next:nextEvent(),upcoming:Math.floor(rnd()*6),lastRaid:-1,raid:null,warning:-1,
 lootMap:null,treasures:0,found:[],mined:[],rocks:[],secrets:{},intro:false,clock:time,...old};
 if(bossDead)realm.won.king=true;
 if(old.clock!=null)time=old.clock;
 if(realm.raid)realm.raid.spawned=false;
 shots=[];rings=[];place=null;guidePage=0;guideInfo='';combo=comboUntil=parry=blockCD=charge=hiddenTime=shadowCD=chill=bladeTime=extraClock=stormFlash=critTime=petTimer=0;sceneryTime=0;dayStamp=cycle();
 const r=mulberry(seed+73297);
 const ice=at(146,13),ship=at(13,146),end=at(146,146),cave=at(13,13);
 // Isolated coasts and a cavern cut into the northwestern cliff.
 for(const o of [ice,ship,end,cave]){
   const j=cell(o);
   for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++){
     const d=Math.hypot(x,y);
     const i=j+y*MW+x;
     if(o===cave){
       let floor=Math.abs(x)<10&&Math.abs(y)<10;
       if(floor&&y>=0&&y<=6&&Math.abs(y-3)===2&&Math.abs(x-(y===1?-5:5))>1)floor=false;
       paintTile(i,floor?16:21)
     }else{
       const land=d<9+r()*1.5;
       paintTile(i,land?(o===end?18:o===ship?(d>6?2:12):17):d<11?1:0)
     }
   }
 }
 for(const [x,y] of [[-7,7],[7,7],[-8,3],[1,3],[-7,-4],[7,-2],[5,-7],[-3,-8],[8,0]]){
   const i=cell(cave)+x+y*MW;if(!realm.mined.includes(i))paintTile(i,19)
 }
 for(const o of [ice,end,ship]){
   for(let j=0;j<8;j++){
     if(j===2||j===6)continue;
     const i=cell(o)+Math.round(Math.cos(j*.785)*7)+MW*Math.round(Math.sin(j*.785)*7);
     paintTile(i,o===ice?14:13)
   }
 }
 const reach=walkSet(),avoid=[boss,camp,...chests];
 function findLocation(min,max,like,keepOut=125){
   let candidate,bestScore=-1;
   for(let k=0;k<2200;k++){
     const i=reach[Math.floor(r()*reach.length)],p=center(i);
     if(dist(p,camp)<min||dist(p,camp)>max)continue;
     const score=(like.includes(world[i])?4:0)+r()+Math.min(1,Math.min(...avoid.map(u=>dist(p,u)))/keepOut)*9;
     if(score>bestScore){candidate=p;bestScore=score}
   }
   candidate=candidate||center(reach.at(-1));avoid.push(candidate);return candidate
 }
 const court=findLocation(340,760,[5]),falls=findLocation(210,520,[7]),outposts=[findLocation(170,370,[3,4],85),findLocation(420,840,[3,4]),findLocation(500,1100,[7])];
 disk(court,6,5,(t,i)=>!chests.some(c=>cell(c)===i)&&t!==13);
 disk(court,3,12);
 for(const o of [falls,...outposts])disk(o,2,11,t=>t!==12&&t!==13);
 const pool=findLocation(235,440,[3,4],85);
 disk(pool,5,1);disk(pool,1,2);
 // Keep the original sites passable when an old save predates the new map.
 for(const o of [boss,...chests])if(SOLID[world[cell(o)]])paintTile(cell(o),12);
 const grotto=at(13,9),exit=at(13,21);
 sites={thorn:court,captain:ship,serpent:grotto,frost:ice,king:boss,eclipse:end,falls,exit,pool,outposts,
   lantern:at((camp.x>>4)+4,(camp.y>>4)-2),wolf:at((camp.x>>4)-6,(camp.y>>4)+1),egg:at(20,16),cat:at((camp.x>>4)-2,(camp.y>>4)+1)};
 for(const o of [sites.wolf,sites.lantern,sites.cat,sites.egg])if(SOLID[world[cell(o)]])paintTile(cell(o),o===sites.egg?16:3);
 waypoints=[court,ship,falls,ice,boss,end];
 linkPaths([boss,court,falls,...outposts,...chests,sites.wolf,sites.cat,sites.lantern]);
 for(const i of realm.lit)restoreRuin(i,false);
 for(const h of realm.town)if(h.type==='bridge')paintTile(cell(h),11);
 for(const i of realm.mined)if(world[i]===19)paintTile(i,16);
 for(const i of realm.rocks)if(!SOLID[world[i]])paintTile(i,19);
 for(const id of clans.slice(0,5))if(realm.won[id])bless(id);
 if(realm.won.eclipse)bless('eclipse');
 mobs=mobs.filter(m=>!m.d.boss);
 for(const id of clans)if(!realm.won[id]&&(id!=='eclipse'||seals()===5))summon(id);
 if(act(3))summon('drake');if(act(4))for(const p of realm.event.slimes||[])mobs.push(mkMob('gold',p.x,p.y));
 petObj={x:P.x-10,y:P.y+3};roamer={x:camp.x-85,y:camp.y+12};
 if(!realm.lootMap&&!realm.treasures)bury();
 landCount=world.reduce((n,t)=>n+(t>1),0);exLand=explored.reduce((n,b,i)=>n+(b&&world[i]>1?1:0),0);
 if(realm.weapon&&!Object.hasOwn(realm.best,realm.weapon))realm.weapon=0;
}
function inArea(id,o=P){return dist(sites[id],o)<(id==='serpent'?270:170)}
const underground=(o=P)=>o.x<26*T&&o.y<26*T;
function summon(id){
 if(mobs.some(m=>m.type===id))return;
 const o=id==='drake'?{x:camp.x+114,y:camp.y-20}:sites[id];
 const m=mkMob(id,o.x,o.y);m.hp=realm.bossHP[id]||m.d.hp;m.home={...o};m.special=1.6;mobs.push(m)
}
function bless(id){
 const p=sites[id];
 if(id==='eclipse')disk(p,9,4,t=>t===18);
 else if(id==='thorn'||id==='king'||id==='captain')disk(p,4,4,t=>[12,3,5].includes(t));
 else disk(p,3,4,t=>t===16||t===17)
}
function restoreRuin(j,reward=true){
 const u=ruins[j];if(!u)return;
 const p=at(u.tx,u.ty);
 disk(p,4,4,t=>t===12||t===3||t===5);
 if(reward){
   realm.lit.push(j);realm.ore+=2;
   toast(['Bloom · camp healing accelerates','Ember · attacks can ignite','Gale · dashes last longer','Star · more critical strikes','Dawn · greater night vision'][j],'#ffe78a');
   toast('Ruin restored · +2 ore');SFX.lvl();persist()
 }
}
function bury(){
 const available=walkSet().filter(i=>dist(center(i),camp)>170&&dist(center(i),camp)<630);
 realm.lootMap=available.length?center(chose(available)):at((camp.x>>4)+1,(camp.y>>4)+4)
}
function leap(o){
 o=settle(o);
 Object.assign(P,{x:o.x,y:o.y,inv:2,kx:0,ky:0,dash:0,atk:.32,swing:0,buffer:0});
 petObj.x=P.x;petObj.y=P.y;lastTile=-1;reveal(P.x,P.y,9);if(!coop.active()){shots=[];rings=[]}parts=[];texts=[];pin=null;keys.clear();
 SFX.chest();persist()
}
function biome(){
 if(underground())return 4;
 if(inArea('eclipse'))return realm.won.eclipse?0:5;
 if(inArea('frost')||[14,17].includes(tileAt(P.x,P.y)))return 3;
 if(tileAt(P.x,P.y)<3||inArea('captain'))return 2;
 if([5,6].includes(tileAt(P.x,P.y))||inArea('thorn'))return 1;
 return [7,8,9,12].includes(tileAt(P.x,P.y))?6:0
}
// Reconnect paths severed by the lake and original pillars. Only cut the blocked tiles.
function linkPaths(points){
 const reach=new Set(walkSet());
 for(const o of points){
   const start=cell(o);if(reach.has(start))continue;
   const prev=new Map([[start,-1]]),front=[start];
   for(let k=0;k<front.length;k++){
     const i=front[k];
     if(reach.has(i)){
       for(let j=i;j!==-1;j=prev.get(j)){
         if(SOLID[world[j]])paintTile(j,world[j]<2?11:world[j]===13?12:3);
         reach.add(j)
       }
       break
     }
     for(const j of [i-1,i+1,i-MW,i+MW]){
       if(prev.has(j)||j<0||j>=MW*MH||world[j]===21||dist(center(j),sites.pool)<72||inArea('eclipse',center(j)))continue;
       prev.set(j,i);front.push(j)
     }
   }
 }
}

// World shaping and validation • thin forests into groves, carve trails, repair isolated pockets.
// Runs after setupRealm and before saved harvest cuts are applied. It only ever opens ground,
// so chest indices, guardian lairs, buildings and older saves keep their meaning.
const TREE=t=>t===6||t===10,OBSTACLE=t=>t===6||t===10||t===8||t===15;
const corners=[[13,13],[146,13],[13,146],[146,146]];
let baseWorld=null,worldReport=null;
function wildTile(i){
 const t=world[i];if(t<2||t>15)return false;
 const x=i%MW,y=(i/MW)|0;
 return !corners.some(([a,b])=>Math.abs(x-a)<15&&Math.abs(y-b)<15)
}
function groundOf(t){return t===6?5:t===10?3:t===8||t===15?7:t===9||t===14?7:t===13?12:t}
function openTile(i,keepRuins=true){const t=world[i];if(!SOLID[t]||t<2||t>15||keepRuins&&t===13)return false;world[i]=groundOf(t);return true}
// Bucket-queue Dijkstra over tiles. cost(i) returns a small integer, or -1 for impassable.
function flood(sources,cost){
 const dist=new Int32Array(MW*MH).fill(-1),prev=new Int32Array(MW*MH).fill(-1),buckets=[[]];
 for(const i of sources){dist[i]=0;buckets[0].push(i)}
 for(let c=0;c<buckets.length;c++){
  const b=buckets[c];if(!b)continue;
  for(let k=0;k<b.length;k++){
   const i=b[k];if(dist[i]!==c)continue;
   const x=i%MW;
   for(const j of [x>0?i-1:-1,x<MW-1?i+1:-1,i-MW,i+MW]){
    if(j<0||j>=MW*MH)continue;
    const w=cost(j);if(w<0)continue;
    const d=c+w;if(dist[j]>=0&&dist[j]<=d)continue;
    dist[j]=d;prev[j]=i;(buckets[d]||(buckets[d]=[])).push(j)
   }
  }
  buckets[c]=null
 }
 return {dist,prev}
}
const walkTile=i=>world[i]>1&&!SOLID[world[i]];
function reachSet(extra=[]){
 const seen=new Uint8Array(MW*MH),q=[cell(camp),...extra.map(cell)].filter(i=>walkTile(i));
 for(const i of q)seen[i]=1;
 for(let k=0;k<q.length;k++){const i=q[k],x=i%MW;for(const j of [x>0?i-1:-1,x<MW-1?i+1:-1,i-MW,i+MW])if(j>=0&&j<MW*MH&&!seen[j]&&walkTile(j)){seen[j]=1;q.push(j)}}
 return seen
}
function importantPlaces(){
 const marks=[...lore.map((o,i)=>['Lore '+i,o]),...campsites.map(o=>[o.n,o])];
 const list=[['Camp',camp],['Merchant',merch],['Quest board',board],['Wolf',sites.wolf],['Cat',sites.cat],['Moon altar',sites.lantern],
  ['Golem King lair',boss],['Briar Court',sites.thorn],['Waterfall',sites.falls]];
 sites.outposts.forEach((o,i)=>list.push(['Survivor '+people[i],o]));
 ruins.forEach((u,i)=>list.push(['Ruin '+(i+1),at(u.tx,u.ty)]));
 chests.forEach((c,i)=>list.push(['Chest '+(i+1),c]));list.push(...marks);
 return list
}
// Landmarks • lore stones tell the island's story; campsites are rest points that become waystones.
let lore=[],campsites=[];
const LORE=[
 ['The First Crown','Five clans once shared one crown. Each wore it for a season, and the island was green all year.'],
 ['The Golem King','The mountain clan carved a guardian from living stone. When the crown split, the guardian took it for itself.'],
 ['Thorn and Root','The briar clan planted hedges so deep that their roots still remember every path through the woods.'],
 ['Salt Oath','The captains swore to guard the shore. Their ghost ships still sail when the tide is red.'],
 ['The Frozen Vault','Under the northern ice, the clans hid what they could not agree to share.'],
 ['Moonlight','The altar answers only at night. The old priests left gifts there for anyone who listens.'],
 ['Black Isle','Five seals bind the eclipse. Break them all, and the last door opens.'],
 ['Cartographer’s Note','Trails were cut so travellers would never be trapped. Follow the dirt, and you will find your way home.']
];
const CAMP_NAMES=['Fern Hollow','Driftwood Camp','Stonewatch','Mossy Ring','Sunfall Rest','Owl Clearing'];
function placeLandmarks(){
 const r=mulberry(seed*13+5),reach=reachSet(),taken=[camp,merch,board,boss,...chests.map(c=>at(c.tx,c.ty)),...sites.outposts,sites.falls,sites.lantern,sites.wolf,sites.cat,...ruins.map(u=>at(u.tx,u.ty))];
 const pick=(n,minGap,test)=>{
  const out=[];
  for(let k=0;k<6000&&out.length<n;k++){
   const tx=8+Math.floor(r()*(MW-16)),ty=8+Math.floor(r()*(MH-16)),i=ty*MW+tx,o=at(tx,ty);
   if(!reach[i]||!test(world[i],o)||underground(o)||inArea('eclipse',o))continue;
   if(dist(o,camp)<180||taken.some(p=>dist(p,o)<40)||out.some(p=>dist(p,o)<minGap))continue;
   let open=0;for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)if(walkTile(i+y*MW+x))open++;
   if(open<8)continue;
   out.push(o);taken.push(o)
  }
  return out
 };
 lore=pick(LORE.length,260,t=>t!==11).map((o,i)=>({...o,i}));
 campsites=pick(CAMP_NAMES.length,380,t=>t===3||t===4||t===5||t===11||t===2).map((o,i)=>({...o,i,n:CAMP_NAMES[i]}));
 for(const [list,rad] of [[campsites,2],[lore,1]])for(const o of list){const cx0=o.x>>4,cy0=o.y>>4;
  for(let y=-rad;y<=rad;y++)for(let x=-rad;x<=rad;x++){if(x*x+y*y>rad*rad+1)continue;const i=(cy0+y)*MW+cx0+x;if(OBSTACLE(world[i]))openTile(i)}}
}
function readLore(s){
 realm.lore=realm.lore||[];
 const [title,text]=LORE[s.i];
 if(!realm.lore.includes(s.i)){realm.lore.push(s.i);P.xp+=15;toast('Lore '+realm.lore.length+'/'+lore.length+' · '+title,'#d9c6ff');if(realm.lore.length===lore.length){relic(2);toast('Every lore stone read · relic found','#ffd886')}}
 say(title+' · '+text)
}
function restAt(s){
 realm.camps=realm.camps||[];
 if(!realm.camps.includes(s.i)){realm.camps.push(s.i);toast(s.n+' discovered · fast travel unlocked','#8bf3ff')}
 P.hp=P.maxHp;ring(s.x,s.y-6,26,'#ffb35a');say(s.n+' · You rest by the fire. Health restored.')
}
function shapeWorld(){
 lore=[];campsites=[];
 const r=mulberry(seed*31+7),grove=makeNoise(seed*3+17),meadow=makeNoise(seed*5+29),report={trees0:0,trees1:0,rocks0:0,rocks1:0,walls:0,trail:0,pockets:0,carved:0,moved:0,issues:[]};
 for(const t of world){if(TREE(t))report.trees0++;if(t===8)report.rocks0++}
 report.before=validateWorld();report.pocketsBefore=findPockets().pockets.map(p=>[p.q.length,p.q[0]%MW,(p.q[0]/MW)|0,world[p.q[0]]]);
 // 1. Thin forests: dense groves survive where the grove noise is high, clearings and meadows open elsewhere.
 for(let i=0;i<world.length;i++){
  const t=world[i];if(!(TREE(t)||t===8)||!wildTile(i))continue;
  const x=i%MW,y=(i/MW)|0,g=fbm(grove,x/7,y/7),m=fbm(meadow,x/21+9,y/21+9),roll=r();
  let keep=1;
  if(t===6)keep=(g>.6?.97:g>.52?.84:g>.45?.58:.24)*(m>.62?.45:1);
  else if(t===10)keep=g>.55?.8:.42;
  else keep=.62;
  if(roll>keep)world[i]=groundOf(t)
 }
 // 2. Break straight runs of trees and boulders that would read as walls.
 for(const [step,outer,inner]of [[1,MH,MW],[MW,MW,MH]]){
  for(let a=0;a<outer;a++){
   let run=0;
   for(let b=0;b<=inner;b++){
    const i=step===1?a*MW+b:b*MW+a,ob=b<inner&&OBSTACLE(world[i])&&wildTile(i);
    if(ob){run++;continue}
    if(run>=4)for(let k=b-run+2;k<b;k+=3){const j=step===1?a*MW+k:k*MW+a;if(openTile(j))report.walls++}
    run=0
   }
  }
 }
 // 3. Leave room to move and interact around every landmark.
 const clear=(o,rad,keepRuins=true)=>{const j=cell(o);for(let y=-rad;y<=rad;y++)for(let x=-rad;x<=rad;x++){if(x*x+y*y>rad*rad+1)continue;const i=j+y*MW+x;if(i>=0&&i<MW*MH&&OBSTACLE(world[i]))openTile(i,keepRuins)}};
 for(const c of chests)clear(c,1);
 for(const o of [...sites.outposts,sites.falls,sites.wolf,sites.cat,sites.lantern,merch,board])clear(o,2);
 for(const u of ruins)clear(at(u.tx,u.ty),2);
 clear(boss,3);clear(sites.thorn,3);
 // 4. Trails from camp: cheap over open ground, costly through trees, very costly over peaks.
 const trailCost=i=>{const t=world[i];if(!wildTile(i)&&!(t>1&&t<16))return -1;if(t<2||t>15)return -1;
  return t===11||t===12?1:!SOLID[t]?2:OBSTACLE(t)?7:t===13?40:30};
 const net=flood([cell(camp)],trailCost);
 const goals=[boss,sites.thorn,sites.falls,...sites.outposts,...ruins.map(u=>at(u.tx,u.ty))];
 for(const g of goals){
  let i=cell(g);if(net.dist[i]<0)continue;
  while(i>=0){
   for(const j of [i,i-1,i+1,i-MW,i+MW,i-MW-1,i-MW+1,i+MW-1,i+MW+1])if(j>=0&&j<MW*MH&&OBSTACLE(world[j]))openTile(j);
   if((world[i]===9||world[i]===14)&&openTile(i,true))report.trail++;
   if([3,4,5,7].includes(world[i])&&dist(center(i),camp)>60&&dist(center(i),g)>40){world[i]=11;report.trail++}
   i=net.prev[i]
  }
 }
 // 5. Validate: every important place must be reachable on foot from camp. Repair by carving, then by relocating.
 report.moved+=repairReach(report);
 // 6. Connect isolated land pockets that are only walled off by trees, rocks or peaks.
 report.pockets+=joinPockets();
 // 7. Guardian arena needs room to fight.
 {let open=0;const j=cell(boss);for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++)if(x*x+y*y<=10&&walkTile(j+y*MW+x))open++;if(open<24)clear(boss,3,false)}
 for(const t of world){if(TREE(t))report.trees1++;if(t===8)report.rocks1++}
 report.issues=validateWorld();
 placeLandmarks();baseWorld=world.slice();mapColors();
 landCount=world.reduce((n,t)=>n+(t>1),0);exLand=explored.reduce((n,b,i)=>n+(b&&world[i]>1?1:0),0);
 worldReport=report;return report
}
function carveTo(target){
 const reach=reachSet([]);
 const sources=[];for(let i=0;i<reach.length;i++)if(reach[i])sources.push(i);
 const res=flood(sources,i=>{const t=world[i];if(t<2||t>15)return -1;return !SOLID[t]?0:OBSTACLE(t)?1:t===13?4:3});
 let i=cell(target);if(res.dist[i]<0)return false;
 let n=0;while(i>=0&&res.dist[i]>0){if(openTile(i,false))n++;i=res.prev[i]}
 return true
}
function repairReach(report){
 let moved=0;
 for(const [name,o]of importantPlaces()){
  let reach=reachSet();
  const i=cell(o);
  if(!walkTile(i)){if(world[i]>1&&world[i]<16){world[i]=groundOf(world[i]);if(SOLID[world[i]])world[i]=3}}
  if(reach[i])continue;
  if(carveTo(o)){report.carved++;if(reachSet()[cell(o)])continue}
  // Water-locked or otherwise impossible: move chests to the nearest reachable open ground.
  if(chests.includes(o)){
   reach=reachSet();
   let best=-1,bd=1e9;
   for(let j=0;j<reach.length;j++)if(reach[j]&&[3,4,5,7].includes(world[j])){const d=dist(center(j),o);if(d<bd&&d>0){bd=d;best=j}}
   if(best>=0){o.tx=best%MW;o.ty=(best/MW)|0;o.x=o.tx*T+8;o.y=o.ty*T+13;moved++}
  }
 }
 return moved
}
function findPockets(){
 const reach=reachSet([sites.exit]),comp=new Int32Array(MW*MH).fill(-1),pockets=[];
 for(let i=0;i<world.length;i++){
  if(reach[i]||comp[i]>=0||!walkTile(i)||!wildTile(i))continue;
  const id=pockets.length,q=[i];comp[i]=id;
  for(let k=0;k<q.length;k++){const a=q[k],x=a%MW;for(const j of [x>0?a-1:-1,x<MW-1?a+1:-1,a-MW,a+MW])if(j>=0&&j<MW*MH&&comp[j]<0&&!reach[j]&&walkTile(j)&&wildTile(j)){comp[j]=id;q.push(j)}}
  pockets.push(q)
 }
 if(!pockets.length)return {pockets,res:null};
 const sources=[];for(let i=0;i<reach.length;i++)if(reach[i])sources.push(i);
 const res=flood(sources,i=>{const t=world[i];if(t<2||t>15||!wildTile(i))return -1;return !SOLID[t]?0:OBSTACLE(t)?1:t===13?6:3});
 // Keep only pockets that land can reach; water-locked islets are boat destinations by design.
 return {pockets:pockets.map(q=>{let best=-1;for(const i of q)if(res.dist[i]>=0&&(best<0||res.dist[i]<res.dist[best]))best=i;return {q,best}}).filter(p=>p.best>=0),res}
}
function joinPockets(){
 const {pockets,res}=findPockets();
 for(const {best}of pockets)for(let i=best;i>=0&&res.dist[i]>0;i=res.prev[i])openTile(i,false);
 return pockets.length
}
// Returns a list of problems; an empty list means the island passed.
function validateWorld(){
 const issues=[],reach=reachSet();
 const spawn={x:camp.x,y:camp.y+32};
 if(!canWalk(spawn.x,spawn.y,5))issues.push('Spawn point is blocked');
 for(const [name,o]of importantPlaces())if(!reach[cell(o)])issues.push(name+' is unreachable');
 for(const c of chests){const j=cell(c);if(![j-1,j+1,j-MW,j+MW,j].some(walkTile))issues.push('Chest at '+c.tx+','+c.ty+' has no room')}
 let open=0;const j=cell(boss);for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++)if(x*x+y*y<=10&&walkTile(j+y*MW+x))open++;
 if(open<20)issues.push('Guardian arena is cramped');
 const pocket=findPockets().pockets.reduce((n,p)=>n+p.q.length,0);
 if(pocket)issues.push(pocket+' walkable tiles are walled off');
 return issues
}
// Felled trees and broken rocks slowly return at dawn, away from players and buildings.
function regrow(count=6){
 if(!baseWorld)return 0;let n=0;
 const done=[...cuts].filter(([i,v])=>v===3&&OBSTACLE(baseWorld[i]));
 for(let k=done.length-1;k>=0&&n<count;k--){
  const i=done[(k*7919)%done.length][0];if(!cuts.has(i))continue;
  const o=center(i);
  if(dist(o)<120||dist(o,camp)<60||realm.town.some(h=>dist(h,o)<24)||coop.active()&&!coop.host())continue;
  cuts.delete(i);paintTile(i,baseWorld[i]);n++
 }
 return n
}
// Combat, relics and regional guardians
const bestiaryArt={
 thorn:['......ggg.......','...g.gryrg.g....','..gggryyyrggg...','...ggpgggpg.....','....kfffffk.....','...gkckkkckg....','..ggkkyyykkgg...','..gpppprppppg...','.gpggryyyrggpg..','gg.ggpyrpgg.ggg.','g..gpgypypg...g.','..ggpgpppggg....','.ggpgpgpgppgg...','gggpgggpgppggg..','..gg....ggg.....','................'],
 captain:['...y........y...','..ykkkwwkkkkky..','.ykkkkbbkkkkkky.','ykkkkwwwwkkkkkky','..brrrrrrrrrb...','..kwwkkwwwkrr...','..kwkkwwkwk.rr..','...kwwkwwwk..r..','..bbkykkkybb...w','.bybbbyybbbyb.w.','.bbbkbyybkbbbww.','..w.kbyybk.wy...','....kyyyyk.y....','...kbbkkbbk.....','...kbb..bbk.....','...kkk...y......'],
 serpent:['...c.......c....','...wc.c.c.cw....','....cwwwwwc.....','...cpwwcwwpc....','...cckccckcc....','....kycccyk.....','.....kkwkk...c..','.....pwc....cw..','....pwc.....cc..','...pwc.....cc...','...pwc....cc....','....pwc..cc.....','..cccwwccc......','.cpccpwwwccpc...','.ppccpppcccpp...','...pppppppp.....'],
 frost:['.c....wwww....c.','.wc..wwwwww..cw.','..wwcwwccwwcww..','...ccckkkkccc...','...ckkykkykkc...','....wccwwccw....','..wccwwwwwwccw..','.wwwccwwwwccwww.','cwwcpcpwwpcpcwwc','cccpkccwwcckpccc','cpcckppccppkccpc','ppppkyyyyyykpppp','..kcccp..pccck..','...cccp..pccc...','..wwccp..pccww..','..ppppp..ppppp..'],
 eclipse:['..r....yy....r..','..pr..ryyr..rp..','...rppppppppr...','....pkkkkkkp....','...ppkryyrkpp...','....pkkrrkkp....','...ppppyypppp...','.rppkprrrrpkppr.','rpp.kkryyrkk.ppr','pp..pkkrrkkp..pp','yp.pppkrrkppp.py','..pppkkyykkppp..','.pppkpkyykpkppp.','pppkkpkrrkpkkppp','.pkkppkppkppkkp.','..p..p....p..p..'],
 drake:['r..............r','rr....r..r....rr','ryr..rrrrrr..ryr','ryyr.ryrryr.ryyr','rryyrrrkkrrryyrr','r.rrrkyrrykrrr.r','...rrrkyykrrr...','..rr.ryyyr.rr...','....rryyyr....r.','....rrryrr...rr.','...rr.rr.rrrrr..','...yy....yy.....']
};
const inkSet={k:'#21152e',w:'#ffefc4',f:'#ffac6d',r:'#f5474b',c:'#56e6ed',g:'#56b754',p:'#8e56db',y:'#ffcc48',b:'#4c4e83',s:'#b8c5d8',d:'#6c6178',a:'#df7337',l:'#ffb4d1'};
function framed(rows,pal=inkSet){
 const img=mk(rows,pal),c=canvas(img.width+2,img.height+2),g=c.getContext('2d'),edge=silhouette(img,'#21142c');
 for(const [x,y]of DIRS)g.drawImage(edge,x+1,y+1);g.drawImage(img,1,1);return c
}
for(const [i,id]of ['thorn','captain','serpent','frost','eclipse','drake'].entries()){
 const art=framed(bestiaryArt[id]);
 MOBS[id]={name:['Thorn Queen','Drowned Captain','Crystal Serpent','Frost Giant','Eclipse Lord','Ashwing Dragon'][i],where:id==='drake'?'During a dragon attack':lands[clans.indexOf(id)],hp:[32,54,42,66,145,48][i],spd:[22,30,34,18,35,29][i],dmg:[2,3,2,4,5,2][i],xp:[55,88,68,95,250,60][i],r:10,aggro:125,boss:1,fly:1,spr:[art],white:[silhouette(art,'#fff')]}
}
MOBS.gold={...MOBS.slime,name:'Treasure slime',where:'Golden rain',hp:4,xp:8,spr:[slime('#ffc548','#ce651e','#fffddb','#ffec81')]};
const weaponForms=[
 null,['...yy....','....ba...','....wba..','....w.b..','....w.ba.','....w.b..','....wba..','....ba...','...yy....'],
 ['....w....','...wlw...','...wlw...','...wsw...','...wsw...','...wsw...','..yysy y..'.replace(' ',''),'....a....','....y....'],
 ['..w...w..','..ww.ww..','..ws.sw..','..ws.sw..','..ws.sw..','.yay.yay.','..b...b..','..y...y..','.........'],
 ['....r....','..rryr...','..rywyr..','...ryr...','....a....','....y....','....a....','....b....','....y....'],
 ['....c....','...cwc...','..cwwwc..','...cwc...','....p....','....c....','....p....','....b....','....c....'],
 ['.........','.wwwwwww.','sssyyysss','bbbyyybbb','.ddddddd.','....a....','....b....','....a....','....b....'],
 ['...wwww..','..wwpppw.','.wp.a..pw','w...a...p','....b....','....a....','....b....','....a....','....p....'],
 ['.....c...','....cw...','...cwc...','...wc....','..cwwc...','....w....','..yycyy..','....p....','....c....']
].map((a,i)=>i?framed(a):toolArt[0]);
const edgeName=i=>i===0&&P.sword?SHOP[1].names[P.sword-1]:arms[i];
function giveArm(i,l){
 const old=realm.best[i]??-1;
 if(old>=l){P.coins+=3+l*2;toast(edgeName(i)+' duplicate · +'+(3+l*2)+' coins',rankColors[l]);return}
 realm.best[i]=l;toast(rankNames[l]+' '+edgeName(i)+' · Arms',rankColors[l]);toolStamp='';SFX.chest()
}
function relic(floor=0){
 const v=rnd()+(realm.pet===1?.075+.012*realm.pets[1].level+(realm.collars[1]?.03:0):0);
 const level=Math.max(floor,v>.998?5:v>.96?4:v>.84?3:v>.62?2:v>.32?1:0);
 if(level>=4&&!realm.shadow&&rnd()<.45){realm.shadow=true;toast('Shadow Boots · vanish on dash',rankColors[4])}
 else giveArm(level>=4&&rnd()<.5?8:Math.floor(rnd()*8),level)
}
function wonFight(m){
 const id=m.type;
 delete realm.bossHP[id];
 if(id==='drake'){if(!realm.eggAt&&!realm.pets[2])realm.egg=true;else realm.ore+=3;realm.event=null;realm.next=nextEvent();toast(realm.egg?'Ashwing fell · dragon egg found':'Ashwing fell · 3 ore');relic(3);persist();return}
 realm.won[id]=true;bless(id);if(id==='king')bossDead=true;
 realm.ore+=3;P.coins+=25;P.maxHp=Math.min(MAXHP,P.maxHp+2);P.hp=P.maxHp;
 if(id==='captain')realm.shadow=true;
 if(id==='serpent'&&!realm.eggAt&&!realm.pets[2])realm.egg=true;
 if(id==='eclipse'){realm.rot=0;realm.raid=null;mobs=mobs.filter(t=>!t.raid)}
 if(id==='eclipse')giveArm(8,5);else giveArm([4,1,5,6,2][clans.indexOf(id)],3);
 if(seals()===5&&!realm.won.eclipse)summon('eclipse');
 realm.page=id;shake=.4;SFX.lvl();persist()
}
function ring(x,y,r,color,life=.32){rings.push({x,y,r,color,life,total:life})}
function harm(m,n,kind='hit',angle=0,critical=false){
 if(m.hp<=0)return;
 const mult=(WEAK[m.type]||{})[kind]||1;if(mult!==1){n=Math.max(1,Math.round(n*mult));ftext(m.x,m.y-28,mult>1?'Weak!':'Resist','#ffb0a0')}
 m.hp-=n;m.hurt=.12;m.aggro=true;
 const kb=m.d.boss?18:kind==='hammer'?165:65;m.kx=Math.cos(angle)*kb;m.ky=Math.sin(angle)*kb;
 if(kind==='ice')m.freeze=m.d.boss?.38:1.75;
 if(kind==='fire'||realm.lit.includes(1)&&rnd()<.2)m.burn=1.8;
 ftext(m.x,m.y-18,(critical?'!':'')+n,critical?'#ffce50':'#fff2c6');burst(m.x,m.y-8,critical?'#ffb03a':'#fff2da',4,45)
}
function reap(){
 for(const m of [...mobs])if(m.hp<=0&&!m.dead){m.dead=true;killMob(m)}
 mobs=mobs.filter(m=>m.hp>0)
}
function projectile(o,a,speed,kind,n,enemy=false,duration=1.2){
 shots.push({x:o.x,y:o.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,a,kind,n,enemy,t:duration,seen:new Set()})
}
const aimDir=()=>[Math.PI/2,-Math.PI/2,Math.PI,0][P.dir];
function attack(power=0){
 const i=realm.weapon;
 if(i===1&&!power&&(held('atk')||keys.has('MouseAttack'))){charge=.02;return}
 combo=comboUntil>time?combo%3+1:1;comboUntil=time+.93;
 const crit=rnd()<(realm.lit.includes(3)?.26:.12)||critTime>0;critTime=0;
 const base=dmg()+Math.ceil((realm.best[i]||0)*.8);
 const n=Math.max(1,Math.round((base+(combo===3?(bossDead?3:1):0))*(crit?1.8:1)*[1,1,1.65,.76,1.45,1,1.8,1.1,1.2][i]));
 const a=aimDir(),all=i===2||i===6,range=i===6?46:i===2?34:25;
 P.atk=[.32,.44,.65,.16,.64,.58,.83,.52,.38][i]*(P.gloves?.8:1);P.swing=.2;bladeTime=.21;SFX.swing();
 if(coop.action('strike',power))return;
 if([1,4,5].includes(i)){
   const nearby=mobs.filter(m=>dist(m)<160).sort((m,b)=>dist(m)-dist(b)).find(m=>Math.cos(Math.atan2(m.y-P.y,m.x-P.x)-a)>.60);
   const angle=nearby?Math.atan2(nearby.y-P.y,nearby.x-P.x):a;
   projectile(P,angle,i===1?220:145,i===1?(power>=.45?'pierce':'arrow'):i===4?'fire':'ice',i===1?Math.round(n*(1+Math.min(1.2,power*1.6))):n);
   return
 }
 if(all)ring(P.x,P.y-6,range,i===2?'#d1fff6':'#ffc472');
 let struck=0;
 for(const m of mobs){
   const b=Math.atan2(m.y-P.y,m.x-P.x),d=dist(m);
   if(d>range+m.d.r||!all&&d>10&&Math.cos(b-a)<.29)continue;
   const back=i===3&&(m.faceX*Math.cos(b)+m.faceY*Math.sin(b)>0||!m.aggro||hiddenTime>0);
   harm(m,back?n*2:n,i===6?'hammer':'hit',b,crit||back);struck++;
   if(i===8&&struck===1){
     for(const t of mobs.filter(t=>t!==m&&dist(t,m)<70).slice(0,3)){
       harm(t,n,'ice',b);sparkLine(m,t,'#69f5ff')
     }
   }
 }
 if(struck){SFX.hit();shake=Math.max(shake,.08);if(i===7&&P.hp<P.maxHp){P.hp++;ftext(P.x,P.y-23,'+½','#75ff9e')}}
 reap()
}
function sparkLine(a,b,color){
 for(let j=0;j<=16;j++)parts.push({x:lerp(a.x,b.x,j/16),y:lerp(a.y,b.y,j/16)-9+rnd()*4,vx:0,vy:-6,life:.18,col:color,sz:3})
}
function react(src,missile=false){
 if(parry>0){
   if(src.d)harm(src,4+dmg(),'ice',Math.atan2(src.y-P.y,src.x-P.x),true);
   else if(missile)projectile(P,src.a+Math.PI,175,'pierce',dmg()*2);
   P.inv=.55;blockCD=.22;critTime=1.8;ring(P.x,P.y-8,25,'#ffed8e');ftext(P.x,P.y-28,'Parry!','#ffed8e');SFX.coin();return true
 }
 if(P.dash>0&&critTime<=0){critTime=1.7;P.dcd=.14;ftext(P.x,P.y-24,'Perfect dash','#8cefff');SFX.coin()}
 return P.dash>0||hiddenTime>0
}
function specialAI(m,dt,d){
 const id=m.type,a=Math.atan2(P.y-m.y,P.x-m.x),o=m.home;
 m.special-=dt;
 if(!m.aggro||dist(m,o)>175){
   const h=dist(o,m)||1;if(h<4)return[0,0];
   return[(o.x-m.x)/h*42,(o.y-m.y)/h*42]
 }
 const speed=m.d.spd,red=m.hp<m.d.hp/2;
 const volley=(number,kind,step,spd)=>{for(let i=0;i<number;i++)projectile(m,a+(i-(number-1)/2)*step,spd,kind,m.d.dmg,true,2)};
 if(m.special<=0){
   if(id==='thorn'){volley(red?10:7,'thorn',Math.PI*2/(red?10:7),62);m.special=2.3}
   if(id==='captain'){volley(red?5:3,'cannon',.24,95);m.special=1.9}
   if(id==='frost'){volley(12,'ice',Math.PI/6,55);m.special=2.7;ring(m.x,m.y,50,'#96ecff');if(d<50)hurtPlayer(4,m)}
   if(id==='serpent'){volley(3,'gem',.32,82);m.special=2.1;m.lunge=.43;m.aim=a}
   if(id==='drake'){volley(5,'fire',.22,86);m.special=1.7}
   if(id==='eclipse'){
     volley(red?12:7,'shade',Math.PI*2/(red?12:7),75);volley(3,'fire',.24,108);m.special=red?1.45:2.1;
     if(red){m.x=o.x+Math.cos(time)*52;m.y=o.y+Math.sin(time)*52;burst(m.x,m.y,'#d888ff')}
   }
 }
 if(m.lunge>0){m.lunge-=dt;return[Math.cos(m.aim)*176,Math.sin(m.aim)*176]}
 if(id==='frost'&&m.special<.7)return[0,0];
 const drift=['captain','drake','eclipse'].includes(id)&&d<75?1.67:id==='serpent'?Math.sin(time*6)*.9:0;
 return[Math.cos(a+drift)*speed,Math.sin(a+drift)*speed]
}
// Combat tactics • telegraphed lunges, ranged volleys, elite slams, guardian phases and elemental weaknesses.
const WEAK={bog:{fire:1.5},thorn:{fire:1.5,ice:.7},skel:{hammer:1.6,arrow:.7},archer:{hammer:1.6,arrow:.7},golem:{hammer:1.5,arrow:.6,pierce:.6},
 king:{hammer:1.3,arrow:.7},bat:{arrow:1.6},frost:{fire:1.5,ice:.4},drake:{ice:1.5,fire:.4},serpent:{hammer:1.4},captain:{ice:1.3},eclipse:{fire:.8}};
const weakText=t=>{const w=WEAK[t];if(!w)return '';const a=Object.entries(w);const up=a.filter(e=>e[1]>1).map(e=>e[0]),dn=a.filter(e=>e[1]<1).map(e=>e[0]);
 return (up.length?'Weak: '+up.join(', '):'')+(up.length&&dn.length?' · ':'')+(dn.length?'Resists: '+dn.join(', '):'')};
let zones=[];
function zone(x,y,r,t,dmg,col){zones.push({x,y,r,t,max:t,dmg:Math.max(1,dmg),col})}
function makeElite(m){m.elite=true;m.max=m.hp=Math.round(m.d.hp*2.6);m.slamCD=2+rnd()*2}
function tactics(m,d,a,range,dt){
 m.cd=(m.cd??1+rnd())-dt;
 if(m.elite){m.slamCD-=dt;if(m.slamCD<=0&&range<(m.warden?90:60)){m.slamCD=m.warden?3:4.2;zone(m.x,m.y,m.warden?48:34,m.warden?1:.85,d.dmg+(m.warden?2:1),m.warden?'#ff7a4a':'#ffcf6a');if(m.warden&&m.hp<m.max/2)zone(P.x,P.y,18,1.1,d.dmg+1,'#ff7a4a')}}
 if(m.lunge>0){m.lunge-=dt;m.tvx=m.lx*150;m.tvy=m.ly*150;return true}
 if(m.wind>0){
  m.wind-=dt;m.tvx=m.tvy=0;
  if(m.wind<=0){
   m.tvx=m.tvy=0;
   if(d.ranged){const b=Math.atan2(P.y-m.y,P.x-m.x);projectile(m,b,118,'bolt',d.dmg+(m.elite?1:0),true,2.4);if(m.elite){projectile(m,b-.25,118,'bolt',d.dmg,true,2.4);projectile(m,b+.25,118,'bolt',d.dmg,true,2.4)}m.cd=2.2+rnd()}
   else{m.lunge=.26;m.lx=Math.cos(a);m.ly=Math.sin(a);m.cd=2.4+rnd()}
  }
  return true
 }
 if(d.ranged){
  const sp=d.spd*(m.elite?1.15:1),want=range<60?-1:range>100?1:0,side=Math.sin(m.t*1.3)>0?1:-1;
  m.tvx=Math.cos(a)*sp*want+Math.cos(a+Math.PI/2)*sp*.45*side;m.tvy=Math.sin(a)*sp*want+Math.sin(a+Math.PI/2)*sp*.45*side;
  if(m.cd<=0&&range<170){m.wind=.6;m.aim=Math.atan2(P.y-m.y,P.x-m.x)}
  return true
 }
 if(m.type==='skel'&&m.cd<=0&&range<46&&range>14){m.wind=.42;m.tvx=m.tvy=0;return true}
 if(m.elite){const sp=d.spd*1.15;if(!d.hop){m.tvx=Math.cos(a)*sp;m.tvy=Math.sin(a)*sp;return true}}
 return false
}
function kingPhase(m,dt){
 const ph=m.hp<m.max*.34?3:m.hp<m.max*.67?2:1;
 if(ph>(m.phase||1)){m.phase=ph;shake=.4;toast(ph===2?'The Golem King grows furious!':'The Golem King calls down the mountain!','#ff9a5a');SFX.hurt()}
 if((m.phase||1)<3)return;
 m.rockT=(m.rockT??1.5)-dt;
 if(m.rockT<=0){
  m.rockT=2.6;
  for(let k=0;k<3;k++){const a=rnd()*Math.PI*2,r=k?20+rnd()*40:0;zone(P.x+Math.cos(a)*r,P.y+Math.sin(a)*r,15,.95,3,'#d29a6a')}
  if(mobs.filter(o=>o.type==='golem'&&dist(o,m)<160).length<2&&rnd()<.5){const g=mkMob('golem',m.x+30,m.y+10);if(!solid(g.x,g.y,6)){g.aggro=true;mobs.push(g)}}
 }
}
function zoneTick(dt){
 for(const z of zones){
  z.t-=dt;
  if(z.t<=0&&!z.done){z.done=true;ring(z.x,z.y-4,z.r,z.col,.3);burst(z.x,z.y-4,z.col,10,60);
   coop.around(z,()=>{if(Math.hypot(P.x-z.x,P.y-z.y)<z.r+4)hurtPlayer(z.dmg,z)})}
 }
 zones=zones.filter(z=>z.t>-.05)
}
function fightTick(dt){
 zoneTick(dt);
 for(const s of shots){
   s.x+=s.vx*dt;s.y+=s.vy*dt;s.t-=dt;
   if(s.enemy){
     coop.around(s,()=>{if(dist(s)<9){s.t=0;if(!react(s,true)){if(s.kind==='ice'&&!realm.won.frost)chill=1.8;hurtPlayer(s.n,s)}}});
     continue
   }
   for(const m of mobs){
     if(s.seen.has(m)||dist(m,s)>m.d.r+6)continue;
     s.seen.add(m);harm(m,s.n,s.kind,s.a);SFX.hit();
     if(s.kind==='fire'){
       ring(s.x,s.y-6,32,'#ff9a37');burst(s.x,s.y-8,'#ff7820',20,60);
       for(const other of mobs)if(other!==m&&dist(other,s)<34)harm(other,s.n,'fire',s.a)
     }
     if(s.kind!=='pierce'){s.t=0;break}
   }
 }
 shots=shots.filter(s=>s.t>0);
 for(const r of rings)r.life-=dt;rings=rings.filter(r=>r.life>0);
 for(const m of mobs){
   if(m.freeze>0)m.freeze-=dt;
   if(m.burn>0){if(Math.floor(m.burn*2)!==Math.floor((m.burn-dt)*2)){m.hp--;burst(m.x,m.y-8,'#ff742b',3,28)}m.burn-=dt}
   if(m.d.boss)realm.bossHP[m.type]=Math.max(0,m.hp)
 }
 reap()
}

// Settlement, inhabitants, calendar and expeditions
const balance=()=>[...materials,realm.ore];
const costText=c=>c.map((v,i)=>v?v+' '+['wood','stone','ore'][i]:'').filter(Boolean).join(' · ')||'Free';
const enough=c=>balance().every((v,i)=>v>=c[i]);
function spend(c){materials[0]-=c[0];materials[1]-=c[1];realm.ore-=c[2]}
function checkPlace(){
 const p=place;if(!p)return '';
 const b=realm.town.find(o=>cell(o)===cell(p));
 if(dist(p)>112)return 'Move within seven tiles';
 if(p.type==='remove')return !b?'Select a building':b.type==='bridge'&&dist(p)<20?'Step off the bridge':'';
 if(b)return 'Already occupied';
 if(!enough(p.cost))return 'Gather more supplies';
 if(p.x<T*2||p.y<T*2||p.x>(MW-2)*T||p.y>(MH-2)*T||underground(p))return 'Outside building area';
 if(p.type==='bridge')return tileAt(p.x,p.y)>1?'Place on water':'';
 if(SOLID[tileAt(p.x,p.y)])return 'Clear this tile first';
 if(dist(p)<13||dist(p,camp)<40||[board,merch,...chests,...waypoints,...sites.outposts,sites.lantern,sites.exit].some(o=>dist(o,p)<18))return 'Choose an open tile';
 if(realm.town.some(o=>(o.type==='home'||p.type==='home')&&dist(o,p)<32))return 'Leave space by cottages';
 return ''
}
function choosePlan(rec){
 const [label,cost,,type]=rec;
 if(!enough(cost)){say('Need '+costText(cost));return}
 const [dx,dy]=[[0,1],[0,-1],[-1,0],[1,0]][P.dir];
 const set=(x,y)=>place={...at(x,y),type,cost,label};
 set((P.x>>4)+dx*2,(P.y>>4)+dy*2);
 if(checkPlace()){
   const tiles=[];for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){
     set((P.x>>4)+i,(P.y>>4)+j);
     if(!checkPlace())tiles.push(place)
   }
   place=tiles.sort((a,b)=>dist(a)-dist(b))[0]||null;
   if(!place)set((P.x>>4)+dx*2,(P.y>>4)+dy*2)
 }
 state='build';keys.clear();pressed.clear();cv.focus();lastScreen=''
}
function endPlan(){place=null;if(coop.remote())return;closePanel();$('planning').hidden=true}
function confirmPlan(){if(coop.guest()){if(!checkPlace()){coop.action('build',[place.type,place.x>>4,place.y>>4]);endPlan()}return}
 const why=checkPlace();if(why){beep(150,.1);return}
 const p=place;
 if(p.type==='remove'){
   const h=realm.town.find(o=>cell(o)===cell(p));
   if(h.type==='bridge')paintTile(cell(h),h.base);
   materials[0]+=Math.floor(h.cost[0]/2);materials[1]+=Math.floor(h.cost[1]/2);realm.town.splice(realm.town.indexOf(h),1)
 }else{
   spend(p.cost);realm.town.push({...p,hp:6,base:tileAt(p.x,p.y)});
   if(p.type==='bridge')paintTile(cell(p),11);
   if(p.type==='home')toast('Cottage built · room for a survivor')
 }
 burst(p.x,p.y,'#ffe284');SFX.chest();endPlan();persist()
}
function planTick(){
 if(hit('pause')||pressed.has('KeyB')){endPlan();return}
 if(hit('ok')||hit('use')){confirmPlan();return}
 place.x+=T*((hit('right')?1:0)-(hit('left')?1:0));place.y+=T*((hit('down')?1:0)-(hit('up')?1:0))
}
function townTick(dt){
 roamer.x=camp.x+Math.cos(time*.085)*73;roamer.y=camp.y+Math.sin(time*.17)*23+12;
 for(const h of realm.town){
   if(!h.hp)continue;
   h.wait=Math.max(0,(h.wait||0)-dt);
   if(h.wait>0)continue;
   if(h.type==='bench'||h.type==='table'){
     if(dist(h)<22&&P.hp<P.maxHp){P.hp++;h.wait=2;burst(h.x,h.y,'#ffb29c',3,28)}
   }
   if(h.type==='trap'||h.type==='tower'){
     const tower=h.type==='tower',m=mobs.find(m=>dist(m,h)<(tower?112:15)&&m.hp>0);
     if(m){
       if(tower){projectile(h,Math.atan2(m.y-h.y,m.x-h.x),180,'arrow',4);sparkLine(h,m,'#ffd972')}
       else{harm(m,4,'ice');burst(h.x,h.y,'#bbbbcc')}
       h.wait=tower?.85:1.25
     }
   }
 }
 if(!realm.raid)return;
 const raid=realm.raid;
 if(!raid.spawned){
   raid.spawned=true;
   for(let k=0;k<Math.min(10,3+cycle()+village());k++){
     const a=k*2.4;
     const m=mkMob(k%3===1?'skel':'bog',camp.x+Math.cos(a)*120,camp.y+Math.sin(a)*120);
     m.raid=true;mobs.push(m)
   }
 }
 const left=mobs.filter(m=>m.raid);
 if(!left.length||time>=raid.end){
   if(!left.length){realm.rot=Math.max(0,realm.rot-6);P.coins+=18;realm.ore++;toast('Village defended · +18 coins · +1 ore','#8bffd2')}
   else{toast('Raid ended · repair at Kingdom → Build');realm.rot=Math.min(100,realm.rot+5)}
   realm.raid=null;mobs=mobs.filter(m=>!m.raid);persist()
 }
}
function raider(m,dt){
 const choices=realm.town.filter(h=>h.hp&&!['bridge','trap'].includes(h.type)&&dist(h,camp)<165);
 const target=choices.sort((a,b)=>dist(m,a)-dist(m,b))[0]||camp;
 const d=dist(m,target)||1;
 if(d<17&&target!==camp){
   m.siege=(m.siege||0)-dt;
   if(m.siege<=0){target.hp--;m.siege=2.6;burst(target.x,target.y,'#d77236',5);if(!target.hp)toast(target.label+' damaged · repair in Build')}
   return[0,0]
 }
 const a=dist(m)<40?P:target,t=Math.atan2(a.y-m.y,a.x-m.x);
 return[Math.cos(t)*21,Math.sin(t)*21]
}
function citizen(i){
 const home=buildings('home')[i],t=time*.44+i*3;
 if(!home)return camp;
 const target=isNight()?home:i===0?board:i===1?merch:camp;
 const p=.5+.48*Math.sin(time*.087+i*4);
 return{x:lerp(home.x,target.x,p)+Math.cos(t)*7,y:lerp(home.y,target.y,p)+12+Math.sin(t)*5}
}
function petTick(dt){
 const id=realm.pet,friend=realm.pets[id];if(!friend)return;
 const m=mobs.filter(o=>dist(o)<(id===2?115:82)&&o.hp>0).sort((a,b)=>dist(a)-dist(b))[0];
 const dest=m&&id===0?m:{x:P.x-16*Math.cos(aimDir())+8,y:P.y-14*Math.sin(aimDir())+6};
 const t=Math.min(1,dt*7);petObj.x=lerp(petObj.x,dest.x,t);petObj.y=lerp(petObj.y,dest.y,t);
 petTimer-=dt;
 if(m&&petTimer<=0&&id!==1){
   const a=Math.atan2(m.y-petObj.y,m.x-petObj.x),n=1+friend.level+(realm.collars[id]?2:0);
   if(id===2)projectile(petObj,a,165,'fire',n);
   else if(dist(m,petObj)<16)harm(m,n,'bite',a);else return;
   petTimer=id===2?1.6:1.15
 }
}
function beginEvent(id){
 realm.event={id,end:time+48};realm.next=time+123+Math.floor(rnd()*50);realm.upcoming=(id+1+Math.floor(rnd()*5))%6;
 toast(tides[id],'#ffe260');toast(omens[id]);SFX.lvl();
 if(id===1||id===4){
   const spots=walkSet().filter(i=>dist(center(i))<182&&dist(center(i))>48&&dist(center(i),camp)>55&&[3,4,5,7].includes(world[i])&&!realm.town.some(h=>cell(h)===i));
   for(let k=0;k<8;k++){
     const p=spots.length?center(spots.splice(Math.floor(rnd()*spots.length),1)[0]):at((P.x>>4)+k-3,(P.y>>4)+4);
     if(id===1){
       if([3,4,5,7,17,2].includes(tileAt(p.x,p.y))){realm.rocks.push(cell(p));paintTile(cell(p),19);burst(p.x,p.y,'#fff299')}
       else drops.push({...p,kind:'ore',v:1,t:0,vx:0,vy:0})
     }else mobs.push(mkMob('gold',p.x,p.y))
   }
 }
 if(id===4)realm.event.slimes=mobs.filter(m=>m.type==='gold').map(m=>({x:m.x,y:m.y}));
 if(id===2){bury();realm.event.spirit=true}
 if(id===3)summon('drake')
 if(id===5)pointTo(sites.pool);
 persist()
}
function weatherTick(dt){
 const clock=time%DAY;
 if(dayStamp!==cycle()){
   dayStamp=cycle();
   regrow();
  if(village()>0&&realm.saved.slice(0,village()).includes(0)&&P.potions<potionLimit()){P.potions++;toast('Mira left a tonic in your pack')}
   if(village()>0&&realm.saved.slice(0,village()).includes(1)){materials[1]+=3;toast('Orrin delivered 3 stone')}
   if(village()>0&&realm.saved.slice(0,village()).includes(2)){P.coins+=8;toast('Sol brought home 8 coins')}
 }
 if(clock>=42&&clock<60&&realm.warning!==cycle()){
   realm.warning=cycle();toast('Dusk in '+Math.ceil(60-clock)+(realm.town.length?'s · raiders approach':'s · darkness spreads'),'#ffb16c')
 }
 if(clock>=60&&clock<170&&realm.lastRaid!==cycle()){
   realm.lastRaid=cycle();realm.rot=Math.min(100,realm.rot+8);
   if((!realm.won.eclipse||village()>0)&&realm.town.some(h=>h.hp&&dist(h,camp)<165&&!['bridge','trap'].includes(h.type))){
     realm.raid={end:time+52,spawned:false};toast('Raid at camp · Kingdom to return','#ff927c');SFX.hurt()
   }
 }
 if(realm.event&&time>=realm.event.end){
   toast(tides[realm.event.id]+' has passed');realm.event=null;mobs=mobs.filter(m=>m.type!=='drake'&&m.type!=='gold');delete realm.bossHP.drake;
   if(!realm.boat&&(!canWalk(P.x,P.y,5)||dist(sites.pool)<74))leap({...camp,y:camp.y+32})
 }
 if(!realm.event&&realm.upcoming===0&&time>=realm.next-15&&((realm.next%DAY)<60||(realm.next%DAY)>155))realm.next+=((60-realm.next%DAY)+240)%240;
 if(!realm.event&&time>realm.next-15){
   if(!realm.warned){realm.warned=true;toast(tides[realm.upcoming]+' soon · '+omens[realm.upcoming],'#ffe383')}
   if(time>=realm.next){realm.warned=false;beginEvent(realm.upcoming)}
 }
 if(realm.eggAt&&time>=realm.eggAt){
   realm.eggAt=0;adopt(2);toast('Your dragon hatched!','#ffc768')
 }
 if(realm.won.thorn&&Math.floor((time-dt)/14)!==Math.floor(time/14)&&P.hp<P.maxHp&&!underground())P.hp++;
 if(realm.page&&state==='play'){const id=realm.page;realm.page=null;lastGuardian=id;openGuide(6)}
}
function pointTo(o){
 pin={x:o.x>>4,y:o.y>>4};atlasDirty=true
}
function adopt(id){
 realm.pets[id]={name:['Bramble','Pip','Ember'][id],level:1};realm.pet=id;petObj={x:P.x,y:P.y+6};SFX.chest();persist()
}
function mineOre(o){
 const i=o.i;
 P.atk=.36;P.swing=.2;burst(o.x,o.y,'#8efaff');SFX.coin();recoil=i;
 const n=(cuts.get(i)||0)+1;
 if(n>=requiredHits(2)){
   const amount=2+(realm.won.serpent?1:0)+(P.chisel?1:0);
   realm.ore+=amount;realm.mined.push(i);realm.rocks=realm.rocks.filter(j=>j!==i);paintTile(i,underground(o)?16:3);
   cuts.delete(i);ftext(o.x,o.y-19,'+'+amount+' ore','#82fbff')
 }else cuts.set(i,n);
 persist()
}
function nearestAction(){
 const actions=[];
 const add=(p,l,f,d=24)=>{if(dist(p)<d)actions.push({p,l,f})};
 add(sites.falls,'Behind the falls',()=>leap(sites.exit),29);
 add(sites.exit,'Leave cavern',()=>leap({...sites.falls,y:sites.falls.y+26}),20);
 if(!realm.pets[1])add(sites.cat,'Adopt cat',()=>{adopt(1);toast('Pip joined you · better loot')},18);
 if(!realm.pets[0])add(sites.wolf,'Tame wolf',()=>{adopt(0);toast('Bramble joined you · close combat')});
 if(!realm.egg&&!realm.eggAt&&!realm.pets[2])add(sites.egg,'Take dragon egg',()=>{realm.egg=true;toast('Incubate it in Kingdom → Allies')});
 if(isNight()&&!realm.secrets[cycle()])add(sites.lantern,'Moon altar',()=>{realm.secrets[cycle()]=true;relic(2);realm.ore++});
 if(act(5)&&!realm.event.vault)add(sites.pool,'Frozen vault',()=>{realm.event.vault=true;relic(3);realm.ore+=3});
 if(realm.lootMap)add(realm.lootMap,'Dig up treasure',()=>{
   realm.lootMap=null;realm.treasures++;relic(act(2)?3:1);P.coins+=12;realm.ore+=2;toast('Buried cache · 12 coins · 2 ore')
 });
 sites.outposts.forEach((o,i)=>{
   if(!realm.saved.includes(i))add(o,'Rescue '+people[i],()=>{
     realm.saved.push(i);realm.ore++;realm.rot=Math.max(0,realm.rot-3);openGuide(4);say(people[i]+' · '+['The King rationed sunlight. Build a cottage and I’ll brew a tonic every dawn.','Our walls crumbled when the crown split. Give me a home and I’ll quarry stone.','I watched the shadow sail east. With a cottage I can scout for coins.'][i])
   },29)
 });
 for(let i=0;i<village();i++)add(citizen(i),'Talk to '+people[realm.saved[i]],()=>{openGuide(4);say(people[realm.saved[i]]+' · '+(isNight()?'The bell rings at night. Keep the towers lit.':scripts[realm.saved[i]]))},16);
 for(const [i,u]of ruins.entries())if(!realm.lit.includes(i))add(at(u.tx,u.ty),'Restore ruin',()=>restoreRuin(i),31);
 add(roamer,'Traveling trader',()=>openGuide(5),20);
 for(const o of lore)add(o,(realm.lore||[]).includes(o.i)?'Read again':'Read lore stone',()=>readLore(o),22);
 for(const o of campsites)add(o,'Rest at '+o.n,()=>restAt(o),24);
 return actions.sort((a,b)=>dist(a.p)-dist(b.p))[0]
}
function useExtra(){
 const a=nearestAction();if(!a)return false;if(coop.guest()&&!['Behind the falls','Leave cavern'].includes(a.l)){coop.action('use',a.l);P.atk=.35;return true}
 a.f();P.atk=.35;P.buffer=0;SFX.coin();persist();return true
}

// Field guide, crafting and touch controls
let lastGuardian;
const tabs=['Story','Build','Forge','Arms','Allies','Trade'];
const loreGoals=['Find the queen beneath the roots.','Craft a boat and sail southwest.','Step behind the waterfall.','Sail northeast to the snow.','Break the stone crown.','Five seals open the Black Isle.'];
const guides=(u)=>u?Math.ceil(dist(u)/T)+' tiles':'';
function openGuide(i=0){if(coop.remote()){state='guide';guidePage=i;return}
 state='guide';guidePage=i;guideInfo='';guideFocus=0;lastScreen='';keys.clear();pressed.clear();P.buffer=0;charge=0;beep(495,.09,'triangle');cv.focus()
}
function say(s){guideInfo=s;if(coop.remote())return;if($('advice'))$('advice').textContent=s}
function rerenderGuide(msg){
 guideInfo=msg||'';lastScreen='';persist();beep(587,.12,'triangle')
}
function lookup(o,l){pointTo(o);closePanel();toast(l+' marked on the map','#7beaf6');persist()}
function recall(){
 if(mobs.some(m=>m.d.boss&&m.aggro&&dist(m)<124)){say('Move away from the guardian to recall.');return}
 closePanel();leap({...camp,y:camp.y+32});toast('Returned to camp')
}
function makeCraft(rec){if(coop.action('craft',forge.indexOf(rec)))return;
 const [name,cost,desc,id]=rec;
 if(!enough(cost))return say('Gather '+costText(cost)+' for '+name+'.');
 if(typeof id==='number'&&id in realm.best||realm[id]===true)return say('Already made.');
 if(id==='heal'&&P.potions>=potionLimit())return say('Potion bag full.');
 if(id==='collar'&&(realm.pet<0||realm.collars[realm.pet]))return say('Select a companion without a collar.');
 spend(cost);
 if(typeof id==='number'){realm.best[id]=1;realm.weapon=id;equipped=0;toolStamp=''}
 else if(id==='heal')P.potions++;
 else if(id==='collar')realm.collars[realm.pet]=true;
 else realm[id]=true;
 SFX.chest();rerenderGuide(name+' crafted'+(typeof id==='number'?' and equipped.':'.'))
}
function loadWeapon(i){
 realm.weapon=i;toolStamp='';closePanel();equip(0);toast(edgeName(i)+' · '+arts[i],rankColors[realm.best[i]])
}
function guidePanel(el){
 el.classList.add('guide');
 const node=(parent,tag,cl,txt)=>{const a=document.createElement(tag);a.className=cl;if(txt!=null)a.textContent=txt;parent.append(a);return a};
 const top=node(el,'div','guideTop');
 put(top,CROWN);node(top,'h1','','The Lost Kingdom');
 const x=node(top,'button','dismiss','×');x.setAttribute('aria-label','Close');x.onclick=closePanel;
 if(guidePage===6){
   const id=lastGuardian,i=clans.indexOf(id),final=i===5;
   top.querySelector('h1').textContent=final?'The kingdom is restored':'Crown seal recovered';
   const page=node(el,'div','victory');
   const stars=node(page,'div','sealBand');
   for(let j=0;j<5;j++)put(stars,CROWN).classList.toggle('missing',!realm.won[clans[j]]);
   const crest=node(page,'div','winCrest');put(crest,MOBS[id].spr[0]);
   node(page,'div','winName',MOBS[id].name+' defeated');
   node(page,'p','',scripts[i]);
   const prize=node(page,'div','winPrize'),weapon=[4,1,5,6,2,8][i];
   put(prize,weaponForms[weapon]);
   node(prize,'span','',arms[weapon]+'  ·  3 ore  ·  25 coins');
   node(page,'p','power',vows[i]+(id==='captain'?' Shadow Boots equipped.':id==='serpent'&&!realm.pets[2]?' Visit Allies to hatch your dragon.':''));
   if(!final&&seals()===5)node(page,'div','unlock','The Black Isle is open. Sail southeast to face the Eclipse Lord.');
   const next=node(page,'button','folio double',final?'Keep exploring':'Continue journey');
   next.onclick=closePanel;
   const book=node(page,'button','readMore',final?'Read the chronicle':'View seals and objectives');
   book.onclick=()=>openGuide(0);return
 }
 const nav=node(el,'div','guideNav');
 tabs.forEach((t,j)=>{const b=node(nav,'button','step',t);b.setAttribute('aria-pressed',j===guidePage);b.onclick=()=>openGuide(j)});
 const wallet=node(el,'div','purse');
 for(const [a,l,v]of [[sprite('coin'),'coins',P.coins],[toolArt[4],'wood',materials[0]],[toolArt[5],'stone',materials[1]],[extras.ore,'ore',realm.ore]]){
   const w=node(wallet,'div','');put(w,a);w.append(v+' '+l)
 }
 const book=node(el,'div','book'),head=t=>node(book,'div','chapter',t);
 const card=(label,desc,pic,act,fn,tint='',full=false)=>{
   const b=node(book,'button','folio'+(full?' double':''));const art=node(b,'div','frameIcon');put(art,pic);
   const name=node(b,'span','',label);if(tint)name.style.color=tint;
   node(name,'small','',desc);node(b,'b','',act);
   const n=book.querySelectorAll('.folio').length-1;b.onclick=()=>{if(coop.cardHook(guidePage,n,act))return;fn();if(state==='guide')persist()};return b
 };
 let info='';
 if(guidePage===0){
   const events=realm.event;
   head('Day '+(cycle()+1)+' · '+quarters[season()]+'    /    '+['Camp','Hamlet','Village','Haven'][village()]+'    /    '+corruption()+'% corruption');
   if(realm.won.eclipse)head('Kingdom restored · Keeper of Wildmoor');
   else head('Rescue survivors, rebuild the village and claim five seals. Darkness spreads at dusk.');
   card('Return to camp',realm.raid?'Under attack! Come defend the village.':'Rest by the fire, trade and build.',extras.home,'Recall',recall);
   const unsettled=sites.outposts.find((o,i)=>!realm.saved.includes(i));
   if(unsettled)card('Rescue '+people[sites.outposts.indexOf(unsettled)],'Abandoned village · '+guides(unsettled),MERCH,'Track',()=>lookup(unsettled,'Survivor'));
   else card('Village restored','House everyone for daily supplies.',extras.home,'Allies',()=>openGuide(4));
   if(realm.lootMap)card('Treasure map','Watch for a red X · '+guides(realm.lootMap),CHEST[0],'Track',()=>lookup(realm.lootMap,'Buried treasure'));
   const ruin=ruins.findIndex((u,i)=>!realm.lit.includes(i));
   if(ruin>=0){const o=at(ruins[ruin].tx,ruins[ruin].ty);card('Restore ruins · '+realm.lit.length+'/'+ruins.length,'Gain ore and permanent powers.',extras.shrine,'Track',()=>lookup(o,'Ancient ruin'))}
   head('Crown seals · '+seals()+' / 5');
   clans.forEach((id,i)=>{
     const done=realm.won[id],locked=i===5&&seals()<5;
     const dest=id==='serpent'&&underground()?sites.serpent:waypoints[i];
     card(MOBS[id].name,done?vows[i]:lands[i]+' · '+loreGoals[i],MOBS[id].spr[0],done?'Lore':locked?'Sealed':'Track',()=>{
       if(done)return say(scripts[i]);
       if(locked)return say('Claim the five crown seals first.');
       lookup(dest,lands[i])
     },done?'#91f1bf':locked?'#bb9dce':'')
   });
   head('Expeditions');
   card('Waterfall passage','Mine crystal ore with the pickaxe.',extras.ore,'Track',()=>lookup(sites.falls,'Waterfall'));
   card('Moon altar','Visit after dark for a gift each night.',extras.shrine,'Track',()=>lookup(sites.lantern,'Moon altar'));
   for(const [i,id]of [[1,'captain'],[3,'frost'],[5,'eclipse']]){
     card(lands[i],'Launch at camp with a crafted boat.',extras.boat,'Sail',()=>{
       if(!realm.boat)return say('Make a sailing boat in Forge.');
       if(dist(camp)>130)return say('Return to camp to launch a crossing.');
       if(i===5&&seals()<5)return say('The five seals hold the tide.');
       closePanel();toasts=[];leap({...sites[id],y:sites[id].y+(id==='frost'?164:-164)})
     })
   }
   if(events)card(tides[events.id],omens[events.id],extras.ore,'Track',()=>lookup([camp,realm.rocks.length?center(realm.rocks[0]):P,realm.lootMap||camp,camp,mobs.find(m=>m.type==='gold')||P,sites.pool][events.id],tides[events.id]));
   info='Use the cyan marker to navigate. Restore ruins and repel raids to clear corruption.'
 }else if(guidePage===1){
   const broken=realm.town.filter(h=>h.hp<6);
   head(buildings('home').length+' homes · '+village()+' villagers · '+realm.town.length+' structures');
   for(const rec of recipes)card(rec[0],rec[2]+' · '+costText(rec[1]),extras[rec[3]]||toolArt[2],rec[3]==='remove'?'Select':'Place',()=>choosePlan(rec),enough(rec[1])?'':'#c6aeba');
   card('Repair village',broken.length+' damaged · 2 wood per repair round',toolArt[1],'Repair',()=>{
     if(!broken.length||materials[0]<2)return say(broken.length?'Need 2 wood.':'Everything is intact.');
     materials[0]-=2;broken.forEach(h=>h.hp=6);rerenderGuide('All structures repaired.')
   });info='Place a cottage on clear ground. Fences slow raids and towers shoot automatically.'
 }else if(guidePage===2){
   head('Craft anywhere · tools are in your belt');
   for(const rec of forge){
     const [l,c,d,id]=rec,done=typeof id==='number'?id in realm.best:realm[id]===true||id==='collar'&&realm.collars[realm.pet];
     card(l,d+(done?'':' · '+costText(c)),weaponForms[id]||extras[id]||shopArt(SHOP[0]),done?'Owned':'Craft',()=>makeCraft(rec),done?'#95ebce':enough(c)?'':'#d5b8b6')
   }
   info='Harvest trees and rocks near camp. Find ore behind the waterfall or at restored ruins.'
 }else if(guidePage===3){
   head('Armory · '+Object.keys(realm.best).length+' / 9 weapons');
   arms.forEach((l,i)=>{
     const rank=realm.best[i],known=rank!==undefined;
     card(edgeName(i),(known?rankNames[rank]+' · ':'')+arts[i],weaponForms[i],known?(i===realm.weapon&&!equipped?'Ready':'Equip'):i===8?'Relic':'Forge',()=>{
       if(known)loadWeapon(i);else if(i===8)say('Seek legendary loot or defeat the Eclipse Lord.');else openGuide(2)
     },known?rankColors[rank]:'#a99cb7')
   });
   head(rankNames.join('  ·  '));
   head((realm.shadow?'Shadow Boots · dashing makes you invisible. ':'')+(realm.shield?'Round shield · wider parry timing.':''));
   info='Rarer finds replace weaker copies. Strike three times for a combo. Parry just before impact.'
 }else if(guidePage===4){
   head('Companions · one travels at your side');
   for(let i=0;i<3;i++){
     const pet=realm.pets[i],inc=i===2&&realm.eggAt;
     const action=pet?i===realm.pet?'Rest':'Call':inc?'Nesting':i===2&&realm.egg?'Hatch':'Track';
     card(pet?pet.name+' · Lv '+pet.level:namesOfPets[i],(inc?'Hatching in '+Math.ceil(realm.eggAt-time)+'s':['Bite enemies','Improve loot quality','Launch fireballs'][i])+(realm.collars[i]?' · Collar':''),extras[['wolf','cat','dragon'][i]],action,()=>{
       if(pet){realm.pet=realm.pet===i?-1:i;rerenderGuide(realm.pet<0?'Your companion rests.':pet.name+' joins you.');return}
       if(inc)return say('The egg needs a little more time in the world.');
       if(i===2&&realm.egg){realm.eggAt=time+35;realm.egg=false;rerenderGuide('The egg is warming. Adventure for 35 seconds.');return}
       lookup([sites.wolf,sites.cat,underground()?sites.egg:sites.falls][i],i===2?'Dragon egg in cavern':namesOfPets[i])
     },i===realm.pet?'#8debb8':'')
   }
   const pet=realm.pets[realm.pet];
   if(pet){
     card('Train '+pet.name,'10 coins per level · maximum 5',CROWN,'Train',()=>{
       if(pet.level>=5||P.coins<10)return say(pet.level>=5?'Fully trained.':'Need 10 coins.');
       pet.level++;P.coins-=10;rerenderGuide('Training complete.')
     });
     const wrap=node(book,'div','nameRow double'),input=node(wrap,'input','');input.maxLength=16;input.value=pet.name;input.setAttribute('aria-label','Companion name');
     const rename=node(wrap,'button','marketTab','Rename');
     rename.onclick=()=>{if(coop.action('rename',input.value)){say('Name sent.');return}pet.name=input.value.trim().slice(0,16)||pet.name;rerenderGuide('Name saved.')};
     input.onkeydown=e=>{if(e.key==='Enter')rename.click()}
   }
   head('Survivors · '+village()+' housed');
   for(let i=0;i<3;i++){
     const pos=realm.saved.indexOf(i),housed=pos>=0&&pos<village();
     card(people[i]+' · '+jobs[i],['One tonic','Three stones','Eight coins'][i]+' at dawn',MERCH,pos<0?'Rescue':housed?'Find':'House',()=>{
       if(pos>=0&&!housed)return openGuide(1);
       lookup(housed?citizen(pos):sites.outposts[i],people[i])
     })
   }
   info='Build a cottage for each survivor. Train your pet and craft an ember collar.'
 }else{
   const near=dist(roamer)<33;
   head('Tavi the wanderer · '+(near?'Trading now':'Walking around camp'));
   card('Find Tavi','Follow the red traveling cloak.',extras.trade,'Track',()=>lookup(roamer,'Tavi'),'',true);
   const specials=[['Shadow Boots',55,'Vanish briefly after dashing.',shopArt(SHOP[4]),'shadow'],['Dragon egg',75,'Incubate in Allies.',extras.egg,'egg'],['Buried chart',12,'Reveal a fresh treasure site.',CHEST[0],'map'],['Crystal ore',14,'Enough ore for one staff.',extras.ore,'ore']];
   for(const [l,c,d,pic,k]of specials)card(l,d,pic,c+' coins',()=>{
     if(!near)return say('Approach Tavi first.');
     if(k==='egg'&&(realm.egg||realm.eggAt||realm.pets[2])||k==='shadow'&&realm.shadow||k==='map'&&realm.lootMap)return say('You already have one.');
     if(P.coins<c)return say('Need '+c+' coins.');
     P.coins-=c;if(k==='ore')realm.ore++;else if(k==='map'){bury();pointTo(realm.lootMap)}else realm[k]=true;
     rerenderGuide(l+' purchased.')
   });
   info='Trade with Tavi while nearby. The striped stall at camp buys wood and stone.'
 }
 node(el,'div','advice',guideInfo||info).id='advice'
}
function guideKey(e){
 const k=e.code;
 if(e.target.tagName==='INPUT'){if(k==='Escape')e.target.blur();return}
 if(k==='Tab'||e.metaKey||e.ctrlKey)return;
 if(['Space','Enter'].includes(k)&&e.target.closest('button'))return;
 e.preventDefault();
 if(['Escape','KeyG'].includes(k))return closePanel();
 if(k==='ArrowLeft'||k==='ArrowRight')return openGuide((guidePage+(k==='ArrowLeft'?-1:1)+tabs.length)%tabs.length);
 const list=[...$('panel').querySelectorAll('.folio')];
 if(!list.length)return;
 if(k==='ArrowDown'||k==='ArrowUp'){
   guideFocus=(guideFocus+(k==='ArrowDown'?1:-1)+list.length)%list.length;list[guideFocus].focus()
 }else if(k==='Space'||k==='Enter')list[Math.min(guideFocus,list.length-1)].click()
}
function installRealm(){
 const hud=$('hud');
 hud.insertAdjacentHTML('beforeend','<button class="step plate" id="kingdom"><span>Kingdom</span><small></small></button><div id="skills"><button class="step plate" id="craft">Build</button><button class="step plate" id="loadout">Arms</button><button class="step plate" id="guard">Parry</button></div>');
 $('kingdom').prepend(put($('kingdom'),CROWN));$('kingdom').onclick=()=>openGuide();
 $('craft').onclick=()=>openGuide(1);$('loadout').onclick=()=>openGuide(3);$('guard').onpointerdown=e=>{e.preventDefault();pressed.add('KeyF')};
 cv.insertAdjacentHTML('afterend','<div class="plate step" id="planning" hidden><span></span><button id="cancelPlan">Cancel</button><button id="putPlan">Place</button></div>');
 $('putPlan').onclick=confirmPlan;$('cancelPlan').onclick=endPlan;
 $('front').insertAdjacentHTML('afterbegin','<div id="edition">THE LOST KINGDOM</div>')
}
function realmUI(){
 const el=$('kingdom').lastChild,phase=time%DAY;
 const label=realm.raid?'Raid · '+Math.ceil(realm.raid.end-time)+'s':realm.event?tides[realm.event.id]:phase>=42&&phase<60?'Dusk · '+Math.ceil(60-phase)+'s':seals()===5?realm.won.eclipse?'Restored':'Black Isle':seals()+' / 5 seals';
 $('kingdom').classList.toggle('fighting',!$('bossbar').hidden);
 if(el.textContent!==label)el.textContent=label;
 $('kingdom').classList.toggle('danger',!!realm.raid);
 const guard=blockCD>0?blockCD.toFixed(1)+'s':touch?'Parry':'F  Parry';
 if($('guard').textContent!==guard)$('guard').textContent=guard;
 const primary=$('belt').firstElementChild;
 if(primary.dataset.arm!==String(realm.weapon)){
   primary.querySelector('canvas').remove();put(primary,weaponForms[realm.weapon]);primary.dataset.arm=realm.weapon;
   primary.title=edgeName(realm.weapon)+' (1)';primary.setAttribute('aria-label',edgeName(realm.weapon))
 }
 const a=nearestAction();
 if(a){$('alert').hidden=false;$('alert').textContent=(touch?'Tap':'E')+' · '+a.l}
}

// Original pixel cutouts for the overworld
const extras=Object.fromEntries(Object.entries({
 home:['...........kk...','.......r...aa...','......ryr..bb...','.....ryarr.bb...','....ryarrrrbb...','...ryarrrbrrr...','..ryarryrrbrrr..','.ryarrrbrrrbrrr.','ryarrrbrrrbrbrrr','.bbbbbbbbbbbbbb.','..bywwwwwwwwab..','..baybbbyybbab..','..byybabybyybb..','..byybbbybyybb..','..byybabwwwwab..','.bbbbbbbbbbbbbb.'],
 tower:['.....br....','.....brrry.','.....brra..','..w..b..w..','..s..s..s..','..ssswsss..','..ddssddd..','...ssssd...','...skkdd...','...sdksd...','...ssdsd...','..sdssdds..','..sddkdds..','.ssddkddds.'],
 lamp:['....a....','..bbbbb..','..byyyb..','..bywyb..','..byyyb..','..bbbbb..','....b....','....a....','....b....','...bbb...'],
 table:['.aaaaaaa.','ayyyyyyya','abbbbbbbb','.b.....b.','.b.....b.'],
 bench:['.aaaaaaa.','.b.....b.','aaaaaaaaa','bbbbbbbbb','.b.....b.'],
 fence:['.a.....a.','.y.....y.','aaaaaaaaa','bbbbbbbbb','.a.....a.','bbbbbbbbb','.b.....b.'],
 trap:['..w...w...w..','..s...s...s..','.wsd.wsd.wsd.','aaaaaaaaaaaaa','bbbbbbbbbbbbb'],
 bridge:['bbbbbbbbbbbbbb','ayaaaaaaaaaaya','bbbbbbbbbbbbbb','aaaayaaaaaayaa','bbbbbbbbbbbbbb','aayaaaaaaaaaya','bbbbbbbbbbbbbb','aaaaaaayaaaaaa','bbbbbbbbbbbbbb','ayaaaaaaayaaaa','bbbbbbbbbbbbbb','aaayaaaaaaayaa','bbbbbbbbbbbbbb'],
 ore:['.....c....','....cw....','....cwc...','.c..wcc.p.','.wc.cppwc.','.cwcppwcp.','..ccpcpp..','..pppppp..'],
 shrine:['....y....','...ywy...','....y....','..sssss..','...wcs...','...scs...','...sps...','...dss...','..ssdss..','.sdddsds.'],
 shield:['....y....','.yyywyyy.','.ybbcbby.','.ybcc cby.'.replace(' ',''),'.ybbcbby.','..ybbby..','...yby...','....y....'],
 boat:['.......a.......','......wa.......','.....wwar......','....wwwaar.....','...wwwwarrr....','.......a.......','baaaaaaaaaaaaab','.bybbbbbbbbbyb.','..bbbbbbbbbbb..'],
 wolf:['..s....s.....','..ws..ws.....','..wwssws...s.','..skssks..ws.','.wwkkwwsssds.','..wwwsssssd..','...dwwssdd...','...ss...sd...'],
 cat:['.a....a.....','.aa..aa..a..','.yyaaya...a.','.ykyyky...y.','.wwllwwaaaay','..awyyaayyy.','..yaawyybb..','..w.....w...'],
 dragon:['.....r....r..','.r...ar..ryr.','.ryrrryrryrr.','..rykrraarrr.','.rraayrr.r..','..rryyrra..r.','....ryrrrrr..','...aa..aa....'],
 egg:['...ww...','..wpww..','.wppwww.','.wwwwpw.','.wpwppw.','.wwwwww.','..pppp..'],
 collar:['.a.....a.','.ab...ba.','..raa ar..'.replace(' ',''),'...ycy...','....y....'],
 trade:['....rrr....','...rrrrr...','.rrrrrrrra.','aaaayyyyaaa','..kffkffk..','..kwfffwk..','..bwwwwwb..','abrrrarrra.','aarrryrrrb.','bbrraaarra.','.rrrbbbrrr.','..bb...bb..'],
 deer:['.b.b..b.b..','.bbb..bbb..','..aaaaaa...','...akak....','...aww.....','....abaaaaa','....ayayyab','....baaaabb','....b....b.'],
 butterfly:['ll...ll','lyl.lyl','.lblbl.','..lbl..','.ll.ll.'],
 fish:['......c..','.cc..ccc.','cckwcc...','.cccc.cc.'],
 wisp:['...c...','..cwc..','.cwwwc.','.ckckc.','.cwwwc.','..cwc..','..c.c..']
}).map(([k,v])=>[k,framed(v)]));
function deco(pic,x,y,w=pic.width,h=pic.height){cx.drawImage(pic,Math.round(x-w/2),Math.round(y-h),Math.round(w),Math.round(h))}
function arch(x,y){
 for(let j=-20;j<=20;j++){
   const h=Math.round(Math.sqrt(440-j*j)*1.28);
   PXF(cx,'#413d58',x+j,y-h,1,h);PXF(cx,'#8893ab',x+j,y-h,1,6);PXF(cx,'#c0bfad',x+j,y-h,1,2)
 }
 oval(x,y-5,11,10,'#151630');
 for(let j=-13;j<=13;j++){
   const k=(Math.floor(time*45)+j*j)%25;
   PXF(cx,j%3?'#46b8ce':'#9fe9e3',x+j,y-26,1,27);PXF(cx,'#e0ffff',x+j,y-27+k,1,4)
 }
 oval(x,y+1,19,3,'#98e7ee');
 for(let j=-4;j<=4;j++)PXF(cx,'#fff',x+j*4,y-4+Math.floor(Math.sin(j+time*6)*2),3,1)
}
function worldDecor(list,ox,oy){
 const add=(o,fn,alpha=1)=>{
   const x=Math.round(o.x-ox),y=Math.round(o.y-oy);
   if(x<-65||x>W+65||y<-36||y>H+70)return;
   list.push({y:o.y,f:()=>{cx.save();cx.globalAlpha=alpha;fn(x,y);cx.restore()}})
 };
 landmarks(add,ox,oy);
 const entity=(p,pic,w,h,sym,fade=false)=>add(p,(x,y)=>{
   oval(x,y,Math.floor(w*.4),2,'#22193255');deco(pic,x,y,w,h);
   if(sym)marker(x,y-h-9,sym,'#ffe482')
 },fade&&P.y<p.y&&Math.abs(P.x-p.x)<w*.6&&P.y>p.y-h?.56:1);
 for(const h of realm.town){
   let [w,height]={home:[35,35],tower:[25,38],lamp:[12,24],bridge:[18,18],fence:[17,15],table:[20,14],trap:[16,9],bench:[18,12]}[h.type];
   add(h,(x,y)=>{
     if(h.type==='bridge')return deco(extras.bridge,x,y+7,w,height);
     oval(x,y,w*.51,3,'#31163255');
     if(!h.hp){wood(x-6,y-4,14,4);marker(x,y-13,'!','#ff8068');return}
     if(P.y<h.y&&dist(h)<height)cx.globalAlpha=.6;
     deco(extras[h.type],x,y,w,height);
     if(h.type==='lamp'||h.type==='home')glow(x,y-height*.56,24,'#ffc64666');
     if(h.hp<6){PXF(cx,'#2e182c',x-8,y-height-5,16,3);PXF(cx,'#ff9c62',x-7,y-height-4,Math.ceil(14*h.hp/6),1)}
   })
 }
 add(sites.falls,arch);
 add(sites.exit,(x,y)=>{oval(x,y-4,14,10,'#6f6692');oval(x,y-3,10,9,'#171526');marker(x,y-24,'!','#fff28d')});
 for(const [i,p]of sites.outposts.entries()){
   for(const d of [-1,1]){
     const o={x:p.x+d*25,y:p.y-14};
     add(o,(x,y)=>{deco(PILLARS[1],x,y,16,19);wood(x-12,y-6,24,6);wood(x-9,y-15,4,12)})
   }
   if(!realm.saved.includes(i))entity(p,MERCH,18,20,'!')
 }
 for(let i=0;i<village();i++)entity(citizen(i),[MERCH,PLAYER[2][1],PLAYER[0][2]][realm.saved[i]],16,20,null,true);
 entity(roamer,extras.trade,17,19,'$');
 if(!realm.pets[1])entity(sites.cat,extras.cat,15,11);
 if(!realm.pets[0])entity(sites.wolf,extras.wolf,19,14);
 if(!realm.egg&&!realm.eggAt&&!realm.pets[2])entity(sites.egg,extras.egg,13,13,'!');
 if(realm.pet>=0)entity({...petObj,y:petObj.y+Math.sin(time*8)*(realm.pet===2?3:1)-(realm.pet===2?9:0)},extras[['wolf','cat','dragon'][realm.pet]],17,13);
 if(isNight())entity(sites.lantern,extras.shrine,20,28,realm.secrets[cycle()]?'':'!');
 for(const o of lore)add(o,(x,y)=>{oval(x,y,6,2,'#22193255');PXF(cx,'#3b3452',x-5,y-15,10,15);PXF(cx,'#6d6590',x-4,y-14,8,13);PXF(cx,'#8d86b0',x-4,y-14,8,2);
  const read=(realm.lore||[]).includes(o.i);for(let k=0;k<4;k++)PXF(cx,read?'#a99fd0':'#c9b6ff',x-2+(k%2)*2,y-11+k*2,read?2:3,1);if(!read){glow(x,y-8,12,'#b49cff55');marker(x,y-24,'?','#d9c6ff')}});
 for(const o of campsites)add(o,(x,y)=>{const known=(realm.camps||[]).includes(o.i);oval(x,y,10,3,'#22193255');
  for(const [a,b]of [[-7,-1],[-3,1],[2,1],[6,-1],[-5,-4],[4,-4]])PXF(cx,'#7c7f8a',x+a,y+b,3,2);PXF(cx,'#6b4127',x-6,y-3,12,2);PXF(cx,'#8a5532',x-4,y-5,8,2);
  const f=Math.floor(time*8)%3;PXF(cx,'#ff7b2e',x-3,y-9+f%2,6,5);PXF(cx,'#ffc84a',x-2,y-11+f,4,5);PXF(cx,'#fff2a8',x-1,y-9,2,3);glow(x,y-7,20,'#ff9a3a66');
  PXF(cx,'#7a5233',x+9,y-12,2,12);PXF(cx,'#d8b178',x+6,y-14,8,4);if(!known)marker(x,y-24,'!','#ffe482')});
 for(const [i,u]of ruins.entries()){
   const o=at(u.tx,u.ty-1);entity(o,extras.shrine,18,26,realm.lit.includes(i)?'':'!');
   if(realm.lit.includes(i))add(o,(x,y)=>glow(x,y-22,23,'#62ffceaa'))
 }
 if(realm.lootMap)add(realm.lootMap,(x,y)=>{for(let j=-4;j<=4;j++)for(const sign of [-1,1])PXF(cx,'#a43c31',x+j,y+sign*j,2,2)});
 if(act(2)&&realm.lootMap){
   const p=realm.lootMap,d=dist(p)||1;
   entity({x:P.x+(p.x-P.x)*Math.min(1,48/d),y:P.y+(p.y-P.y)*Math.min(1,48/d)+Math.sin(time*4)*3},extras.wisp,14,16)
 }
 if(act(5)&&!realm.event.vault)entity(sites.pool,CHEST[0],20,20,'!');
 for(const [idx,id]of clans.entries()){
   const p=sites[id];if(dist(p)>305)continue;
   for(const d of [-1,1])add({x:p.x+d*45,y:p.y-39},(x,y)=>{
     wood(x,y-35,3,35);PXF(cx,'#ffc76a',x-1,y-38,5,4);
     for(let k=0;k<13;k++){
       const wv=Math.round(Math.sin(time*3+k*.38)*1.6),col=realm.won[id]?'#47d9ac':['#ac5081','#298dc4','#c889fe','#5ae7ea','#dc6638','#8f56de'][idx];
       PXF(cx,col,x+3+k,y-32+wv,1,14-(k>8?k-8:0));PXF(cx,'#fde395',x+3+k,y-32+wv,1,1);
       if(k>2&&k<8)PXF(cx,'#fff699',x+3+k,y-26+wv-Math.min(k-3,7-k),1,Math.min(k-3,7-k)*2+1)
     }
   })
 }
 for(let k=0;k<20;k++){
   let x=((k*173+Math.sin(time*.48+k)*19-ox)%512+512)%512;
   let y=((k*91+Math.cos(time*.71+k)*14-oy)%350+350)%350;
   const t=tileAt(ox+x,oy+y);
   if(x>W||y>H||underground()||inArea('eclipse'))continue;
   if(t<2)deco(extras.fish,x,y,11,5);
   else if([3,4,5].includes(t)){
    if(k%5===0)deco(extras.deer,x,y,17,16);
    else deco(extras.butterfly,x,y,4+Math.floor(4*Math.abs(Math.sin(time*9))),6)
   }
 }
 if(tileAt(P.x,P.y)<2&&realm.boat&&!iceWalk(P.x,P.y))add({x:P.x,y:P.y+3},(x,y)=>{deco(extras.boat,x,y,32,17)})
}
function ambiance(ox,oy){
 const weather=realm.event?.id,rain=!realm.event&&time%105>82,frost=weather===5||season()===3||inArea('frost'),red=weather===0;
 cx.save();
 if(!underground()){
   if(red||weather===2||rain||frost||season()===2||inArea('eclipse')){
     PXF(cx,red?'#cd163749':weather===2?'#adc5db63':rain?'#36549349':frost?'#98eaff28':season()===2?'#ff901324':'#8313d732',0,0,W,H)
   }
   if(motion&&(rain||frost||weather===1||weather===4||season()===2)){
     for(let i=0;i<(rain||frost?85:30);i++){
       const x=Math.floor(((i*77+4000-time*(rain?54:12))%W+W)%W),y=Math.floor((i*127+time*(rain?190:frost?31:48))%H);
       PXF(cx,rain?'#bcdaef88':frost?'#ffffffbb':weather===1?'#ff836f':weather===4?'#ffdf4c':'#ffb13a',x,y,rain?1:2,rain?5:weather===1?6:2)
     }
   }
   if(motion&&stormFlash>0)PXF(cx,'#e9efff45',0,0,W,H)
 }
 for(const s of shots){
   const x=Math.round(s.x-ox),y=Math.round(s.y-oy-7),col=({fire:'#ff9636',ice:'#66ffff',thorn:'#bbfa46',cannon:'#f67254',gem:'#dc79ff',shade:'#ff5ac3'})[s.kind]||'#ffda67';
   for(let i=0;i<7;i++)PXF(cx,i<2?'#fffac9':col,x-Math.round(i*Math.cos(s.a)),y-Math.round(i*Math.sin(s.a)),2,2);
   if(s.enemy||s.kind==='fire'||s.kind==='ice'){glow(x,y,11,col+'99');oval(x,y,3,3,s.enemy?'#7a122e':'#141337');oval(x,y,2,2,col)}
 }
 const circle=(x,y,r,col)=>{
   for(let j=0;j<110;j++)PXF(cx,col,Math.round(x+Math.cos(j*.0572)*r),Math.round(y+Math.sin(j*.0572)*r*.74),2,2)
 };
 for(const r of rings)circle(r.x-ox,r.y-oy,r.r*(1-r.life/r.total),r.color);
 for(const m of mobs){
   if(m.freeze>0)circle(m.x-ox,m.y-oy-6,11,'#7cfbff');
   if(m.type==='frost'&&m.aggro&&m.special<.7)circle(m.x-ox,m.y-oy,50,'#ff957a')
 }
 const x=Math.round(P.x-ox),y=Math.round(P.y-oy);
 if(parry>0)circle(x,y-8,16,'#ffefa1');
 if(charge>0){PXF(cx,'#2d1e36',x-10,y-29,20,4);PXF(cx,charge>=.45?'#90ffdf':'#ffba55',x-9,y-28,Math.floor(18*Math.min(1,charge/.45)),2)}
 if(place){
   const a=place.x-ox,b=place.y-oy,col=checkPlace()?'#ff755c':'#92ffba';
   PXF(cx,col+'77',a-8,b-10,16,16);circle(a,b-1,12,col);
   if(extras[place.type]){cx.globalAlpha=.72;deco(extras[place.type],a,b,place.type==='home'?35:19,place.type==='home'?35:19)}
 }
 cx.restore()
}
function landmarks(add,ox,oy){
 const crystal=(x,y,h,tint)=>{
   const colors=tint===1?['#23458b','#3b91d0','#87dbfe','#ecffff']:tint===2?['#341549','#7b208d','#c45cf6','#ff9ac4']:['#322879','#5b55cc','#5fcffd','#bcfffb'];
   for(let j=0;j<h;j++){
     const a=Math.ceil(Math.min(j*.50,h/6,(h-j)*1.6)),sx=x+Math.floor((h-j)*.09);
     PXF(cx,colors[0],sx-a-1,y-h+j,2*a+3,1);PXF(cx,colors[1],sx-a,y-h+j,2*a+1,1);PXF(cx,colors[2],sx-a,y-h+j,a+1,1);PXF(cx,colors[3],sx-(j<h*.28?a:1),y-h+j,1,1)
   }
   glow(x,y-h+2,15,colors[2]+'70')
 };
 const rock=(x,y,h,t)=>{
   oval(x,y,17,4,'#25174955');crystal(x-7,y,h*.66,t);crystal(x+6,y,h*.83,t);crystal(x,y+1,h,t)
 };
 const ruin=(o,dx,dy,fn)=>{
   const p={x:o.x+dx,y:o.y+dy};
   add(p,fn,Math.abs(P.x-p.x)<36&&P.y<=p.y&&P.y>p.y-55?.42:1)
 };
 for(const id of ['serpent','frost','eclipse','captain','thorn']){
   const u=sites[id];if(dist(u)>430)continue;
   if(id==='serpent'||id==='frost'||id==='eclipse'){
     for(let k=0;k<12;k++){
       const a=k*Math.PI/6+.26;
       const r=id==='serpent'?93:107;
       ruin(u,Math.round(Math.cos(a)*r),Math.round(Math.sin(a)*(id==='serpent'?65:r)),(x,y)=>{
         const tide=id==='eclipse'&&!realm.won.eclipse?2:id==='frost'?1:0;
         if(id==='frost'&&k%2){deco(TREES.snowpine,x,y,35,48);oval(x,y-2,9,3,'#ebf7ff')}
         else rock(x,y,21+k*13%17,tide)
       })
     }
   }
   if(id==='eclipse'&&!realm.won.eclipse){
     const x=u.x-ox,y=u.y-oy;oval(x,y,43,22,'#41114a88');
     for(let j=0;j<96;j++){
       const a=j*.06545+time*.15;
       for(const r of [36,42,81]){
         const u=Math.round(x+Math.cos(a)*r),v=Math.round(y+Math.sin(a)*r*.52);
         PXF(cx,j%6?'#ac48ca':'#fb9985',u,v,2,j%6?1:3)
       }
     }
     ruin(u,0,-55,(x,y)=>{
       oval(x,y-29,24,30,'#401350');oval(x,y-29,20,27,'#ca368f');oval(x,y-29,18,25,'#1e123b');
       for(let k=0;k<30;k++){
         const a=k*.2094-time*.8;PXF(cx,k%4?'#ff97a8':'#f6ecad',Math.round(x+20*Math.cos(a)),Math.round(y-29+26*Math.sin(a)),2,2)
       }
       for(const d of [-1,1])rock(x+d*20,y,30,2)
     })
   }
   if(id==='captain'){
     const hull=(x,y)=>{
       oval(x,y,38,7,'#1b1b3b55');
       wood(x-5,y-58,4,56);wood(x-19,y-49,36,3);
       for(let j=0;j<30;j++){
         const a=Math.round(Math.sin(j*.104)*4);
         PXF(cx,'#352642',x-18+a,y-46+j,32-Math.floor(j*.3),1);
         PXF(cx,'#ffdf97',x-17+a,y-46+j,30-Math.floor(j*.3),1);
         if(j>8&&j<21)PXF(cx,'#952f44',x-4+a-Math.floor((j-9)/2),y-46+j,j-7,1)
       }
       for(let j=0;j<8;j++)PXF(cx,'#953148',x-2,y-58+j,16-j,1);
       for(let j=0;j<5;j++)wood(x-34-j*2,y-3-j*4,60+j*4,5);
       for(let j=-3;j<=2;j++){PXF(cx,'#321d2d',x+j*11,y-14,6,6);PXF(cx,'#e4ac4b',x+j*11+1,y-14,4,1)}
       wood(x+22,y-26,16,9);wood(x-40,y-24,13,7)
     };
     ruin(u,-74,-10,hull);
     for(let j=0;j<6;j++)ruin(u,55+(j*17)%43,25+j*14,(x,y)=>{wood(x-8,y-4,22,5);wood(x-2,y-7,5,8)})
   }
   if(id==='thorn'){
     for(let j=0;j<16;j++){
       const a=j*Math.PI/8;ruin(u,Math.round(80*Math.cos(a)),Math.round(69*Math.sin(a)),(x,y)=>{
         oval(x,y,13,3,'#203d3855');
         for(let k=0;k<24;k++){
           const xx=x+Math.round(Math.sin(k*.25+j)*4);
           PXF(cx,'#243031',xx-2,y-k,5,1);PXF(cx,'#478233',xx-1,y-k,2,1);
           if(k%6===0)PXF(cx,'#27203e',xx+(k%12?1:-6),y-k-1,6,2)
         }
         for(let k=0;k<4;k++){const xx=x+k*5-8,yy=y-21-Math.round(Math.sin(j+k)*4);oval(xx,yy,6,4,'#245b40');oval(xx,yy-3,4,3,realm.won.thorn?'#feba37':'#c93262');PXF(cx,'#ffe4a7',xx-1,yy-5,3,2)}
       })
     }
   }
 }
}

function iceWalk(x,y){return act(5)&&Math.hypot(x-sites.pool.x,y-sites.pool.y)<100}
function canWalk(x,y,r){
 if(x<r||y<r||x>=MW*T-r||y>=MH*T-r||inArea('eclipse',{x,y})&&seals()<5)return false;
 return !boxHits(x-r+1,y-r+1,x+r-1,y+1,realm.boat?true:iceWalk)
}
// Search outward for the closest tile a hero can stand on. Used after loading, joining, teleporting and by Unstuck.
function nearestOpen(x,y,maxR=48){
 const sx=clamp(x>>4,0,MW-1),sy=clamp(y>>4,0,MH-1),seen=new Uint8Array(MW*MH),q=[sy*MW+sx];seen[q[0]]=1;
 for(let k=0;k<q.length;k++){
   const i=q[k],tx=i%MW,ty=(i/MW)|0;
   if(Math.abs(tx-sx)>maxR||Math.abs(ty-sy)>maxR)continue;
   for(const [ox,oy]of [[8,10],[8,6],[5,12],[11,12]]){const px=tx*T+ox,py=ty*T+oy;if(canWalk(px,py,5))return{x:px,y:py}}
   for(const j of [i-1,i+1,i-MW,i+MW])if(j>=0&&j<MW*MH&&!seen[j]){seen[j]=1;q.push(j)}
 }
 return null
}
function settle(o){if(canWalk(o.x,o.y,5))return o;return nearestOpen(o.x,o.y)||{x:camp.x,y:camp.y+32}}
function kingdomTick(dt){
 parry-=dt;blockCD-=dt;hiddenTime-=dt;shadowCD-=dt;chill-=dt;critTime-=dt;stormFlash-=dt;bladeTime-=dt;
 if(!realm.intro){realm.intro=true;toast('Five seals bind the Black Isle.','#ffdf85');toast('Open Kingdom to track your first rescue.')}
 if(pressed.has('KeyF')&&blockCD<=0){
   parry=realm.shield?.34:.21;blockCD=1.1;beep(730,.18,'triangle',.04,990)
 }
 if(!coop.active())weatherTick(dt);if(state!=='play')return;
 if(charge>0){
   if(held('atk')||keys.has('MouseAttack'))charge=Math.min(1,charge+dt);
   else{const power=charge;charge=0;attack(power)}
 }
 if(hit('use')&&nearestAction()){useExtra();pressed.delete('KeyE');if(state!=='play')return}
 if(!coop.active()){townTick(dt);petTick(dt);fightTick(dt)}
 if(!underground()&&time%105>82&&!realm.event&&rnd()<dt*.14){stormFlash=.1;noiseWind(120,1.7,.13)}
}
let noteT=0,beat=0,breeze=1,song=-1,windBuf;
function noiseWind(freq,len,amp){
 if(!SET.sound||!ac)return;
 if(!windBuf){
   windBuf=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);
   const a=windBuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=rnd()*2-1
 }
 const src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;
 amp*=SET.sfx/80;if(amp<=.0002)return;src.buffer=windBuf;f.type='lowpass';f.frequency.value=freq;f.Q.value=1;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+len*.22);g.gain.exponentialRampToValueAtTime(.0001,t+len);
 src.connect(f).connect(g).connect(ac.destination);src.start(t);src.stop(t+len)
}
const scores=[
 [50,.39,[0,4,7,9,12],[0,-5,-3,2]], [45,.36,[0,3,7,10,14],[0,5,3,7]],
 [48,.46,[0,5,7,12,16],[0,-2,5,0]], [53,.53,[0,2,7,11,14],[0,-5,-2,-7]],
 [42,.54,[0,3,7,10,12],[0,3,-2,0]], [40,.33,[0,1,7,8,12],[0,1,5,-2]],
 [43,.4,[0,5,7,9,12],[0,5,-2,0]], [43,.24,[0,3,7,10,12],[0,0,5,3]],
 [38,.175,[0,3,7,8,12],[0,1,-2,5]], [45,.49,[0,3,7,10,14],[0,-2,3,-5]]
];
function melody(dt){
 if(!SET.sound||!ac||document.hidden||state==='dead')return;
 const region=inGame?biome():0;
 if(state==='play'&&(breeze-=dt)<=0){
   breeze=2.4+rnd()*3;
   if(region===2)noiseWind(690,2.7,.07);
   else if(region===1||region===3)noiseWind(1550,1.8,.023);
   if(time%105>82&&!underground())noiseWind(3200,2.8,.03);
   else if(!isNight()&&region<2){beep(1350,.15,'sine',.014,2030);setTimeout(()=>beep(1850,.24,'sine',.009,1220),165)}
 }
 if(!SET.music)return;
 musicNow=true;try{melodyNotes(dt)}finally{musicNow=false}
}
function melodyNotes(dt){
 const region=inGame?biome():0;
 const mode=state==='play'&&mobs.some(m=>m.d.boss&&m.aggro)?8:state==='play'&&mobs.some(m=>m.aggro&&dist(m)<80)?7:region===0&&isNight()?9:region;
 if(song!==mode){beat=0;noteT=.06;song=mode}
 if((noteT-=dt)>0)return;
 const [root,speed,notes,seq]=scores[mode],fight=mode===7||mode===8;
 noteT=speed;
 const base=root+seq[(beat>>3)%4],k=(fight?[0,2,0,3,0,2,4,1]:[0,2,3,4,1,3,2,-1,0,2,4,3,1,2,3,-1])[beat%(fight?8:16)];
 const hz=n=>440*2**((n-69)/12);
 if(k>=0)beep(hz(base+notes[k]+(k?12:0)),fight?.57:k?1.3:2.5,fight?'triangle':'sine',k?.016:.033);
 if(fight&&beat%2===0)beep(105,.16,'sine',.045,36);
 if(beat%8===0)beep(hz(base+7),2,'triangle',.012);
 beat++
}

let last=performance.now(),saveT=0;
function frame(now){
 const dt=clamp((now-last)/1000,0,.05);last=now;
 if(raids.open()){raids.frame(dt);requestAnimationFrame(frame);return}
 if(!coop.visible())update(dt);
 if(coop.host()){
   time+=dt;
   weatherTick(dt);townTick(dt);petTick(dt);fightTick(dt);enemyStep(dt)
 }
 coop.update(dt);melody(dt);
 if(inGame&&(state==="play"||state==="dead"||state==="build"||coop.active()||!lastScreen))render();
 interfaceFrame();pressed.clear();saveT+=dt;
 savedFlash-=dt;if(saveT>5&&inGame&&P.hp>0){saveT=0;persist()}
 requestAnimationFrame(frame)
}
function fit(){
 const iw=innerWidth||360,ih=innerHeight||200;
 let sc=Math.max(.5,Math.min(iw/(iw<ih?230:384),ih/225));
 if(sc>2)sc=Math.round(sc*2)/2;
 W=Math.round(iw/sc);H=Math.round(ih/sc);
 cv.width=W;cv.height=H;lc.width=W;lc.height=H;PARCH=buildParch();cx.imageSmoothingEnabled=false;
 $('dust').width=W*1.5;$('dust').height=H*1.5;lastScreen=''
}
addEventListener('resize',fit);
function start(){
 loadSave();
 fit();setup();requestAnimationFrame(frame);cv.focus()
}
// Wildmoor • one simulation shared by the local client and dedicated host.
function Expedition(){
 const roles=[
  ['Vanguard',140,76,16,.43,'Bulwark','Cleave nearby foes. Shield the party for 3 seconds.',2],
  ['Ranger',94,94,11,.32,'Volley','Pierce enemy lines. Fire a fan of arrows.',1],
  ['Warden',110,82,14,.52,'Bloom','Cast frost bolts. Restore health to the whole party.',5],
  ['Ember mage',90,84,18,.62,'Firestorm','Launch explosive orbs. Mark enemies for a fiery blast.',4]
 ];
 const regions=[
  ['Cinderforge','Lava erupts underfoot. Dodge when the circles fill.','Molten Hound','Forge Ogre','Furnace Tyrant'],
  ['Sunken Spire','Watch the gaps between the moving walls of water.','Reef Stalker','Brine Archer','Tide Oracle'],
  ['Starless Citadel','Keep moving through the spirals of void magic.','Rift Reaver','Soul Weaver','Astral Devourer']
 ];
 const gifts=['Keen edge','Iron hearts','Quickstep'];
 const sides=[ [35,55],[380,194],[33,187],[381,54],[209,42],[208,209] ];
 const s={phase:'lobby',lvl:0,wave:0,t:0,lead:0,players:[],mobs:[],shots:[],fx:[],zones:[],drops:[],kills:0,clears:0,gifts:[],run:0};
 const limit=(v,a,b)=>Math.min(b,Math.max(a,v)),gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
 const nearest=(a,list)=>list.reduce((b,c)=>!b||gap(a,c)<gap(a,b)?c:b,null),live=()=>s.players.filter(p=>p.hp>0&&p.online);
 const move=(p,a,d)=>{p.x=limit(p.x+Math.cos(a)*d,23,393);p.y=limit(p.y+Math.sin(a)*d,36,215)};
 const inputs=new Map();
 let serial=0,phaseTimer=0,hazardTimer=0,step=0;
 function reset(p,i){
  const r=roles[p.role];p.max=r[1]+s.gifts.filter(x=>x===1).length*35;
  Object.assign(p,{hp:p.max,x:208+(i-(s.players.length-1)/2)*40,y:137,face:1,walk:0,atk:0,cd:0,skill:0,inv:1,flash:0,shield:0,dash:0,rev:0,aim:0});
  inputs.set(p.id,0)
 }
 function add(id,name,role){
  if(s.phase!=='lobby'||s.players.length>=4||s.players.some(p=>p.id===id))return false;
  const p={id,name,role,online:true};s.players.push(p);reset(p,s.players.length-1);if(!s.lead)s.lead=id;return true
 }
 function remove(id){
  s.players=s.players.filter(p=>p.id!==id);inputs.delete(id);
  if(s.lead===id)s.lead=s.players.find(p=>p.online)?.id||s.players[0]?.id||0
 }
 function fx(p,type,r=12,col='#ffdf86',life=.32){
  s.fx.push({id:++serial,x:p.x,y:p.y,type,r,col,life,max:life});
  if(s.fx.length>56)s.fx.shift()
 }
 function warn(p,r,t,type='blast',a=0){
  s.zones.push({id:++serial,x:p.x,y:p.y,r,t,max:t,type,a})
 }
 function shot(p,a,spd,d,kind,bad=false,ttl=2.6){
  s.shots.push({id:++serial,x:p.x,y:p.y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,d,kind,bad,ttl,hit:[]})
 }
 function hurt(p,d){
  if(p.hp<=0||p.inv>0||p.shield>0||p.dash>0||!p.online)return;
  p.hp=Math.max(0,p.hp-d);p.inv=.63;p.flash=.16;fx(p,'-'+d,9,'#ff8177',.52);
  if(!p.hp){p.rev=0;fx(p,'Down',16,'#ff8177',.9)}
 }
 function hit(m,d){
  if(m.hp<=0)return;
  m.hp=Math.max(0,m.hp-d);m.flash=.09;fx(m,''+d,7,'#fff6ce',.38);
  if(m.hp===0){
   s.kills++;fx(m,'burst',m.boss?44:18,'#ffc064',.48);
   if(!m.boss&&s.kills%4===0)s.drops.push({id:++serial,x:m.x,y:m.y,t:12})
  }
 }
 function monster(type,j){
  const boss=type===2,idx=s.lvl*3+type,pos=sides[(j+step)%6];
  const hp=Math.round([36,71,350,54,67,520,68,94,740][idx]*(boss?1+.85*(step-1):1+.18*(step-1))*(step===1?.87:1));
  const a=j*2.4;
  s.mobs.push({id:++serial,idx,boss,x:boss?208:pos[0]+Math.cos(a)*9,y:boss?57:pos[1]+Math.sin(a)*8,hp,max:hp,
    spd:[48,24,26,56,32,30,46,35,34][idx],r:boss?15:8,cd:.65+.25*j,flash:0,slow:0,wind:0,rush:0,aim:0,pattern:0})
 }
 function wave(){
  step=Math.max(1,live().length);s.phase='fight';s.wave++;s.shots=[];s.zones=[];s.mobs=[];hazardTimer=3;
  if(s.wave===3){
   monster(2,0);
   for(let j=0;j<step-1;j++)monster(j%2,j+1)
  }else{
   for(let j=0;j<3+step+(s.wave-1)*2;j++)monster((j+s.wave)%3===0||s.wave===2&&j%2?1:0,j)
  }
  phaseTimer=1.1
 }
 function start(fresh){
  if(fresh){s.run++;s.gifts=[];s.clears=0;s.kills=0;s.t=0}
  s.wave=0;s.drops=[];s.fx=[];s.players.forEach(reset);wave()
 }
 function command(id,op,v){
  const p=s.players.find(p=>p.id===id);if(!p)return;
  if(op==='role'&&s.phase==='lobby'&&Number.isInteger(v)&&roles[v]){p.role=v;reset(p,s.players.indexOf(p))}
  if(id!==s.lead)return;
  if(op==='level'&&s.phase==='lobby'&&Number.isInteger(v)&&regions[v])s.lvl=v;
  if(op==='start'&&s.phase==='lobby')start(true);
  if(op==='boon'&&s.phase==='boon'&&[0,1,2].includes(v)){s.gifts.push(v);s.lvl++;start(false)}
  if(op==='lobby'&&['boon','lost','won'].includes(s.phase)){s.phase='lobby';s.gifts=[];s.clears=0;s.players.forEach(reset)}
 }
 function ability(p,target){
  p.skill=[10,5,12,8][p.role];const a=target?angle(p,target):p.aim;
  if(p.role===0){for(const q of live()){q.shield=3;fx(q,'ring',32,'#ffd470')}}
  if(p.role===1)for(let i=-4;i<=4;i++)shot(p,a+i*.127,225,25,'arrow');
  if(p.role===2)for(const q of live()){q.hp=Math.min(q.max,q.hp+40);fx(q,'+40',14,'#9effb6',.55);fx(q,'ring',32,'#63ffa1')}
  if(p.role===3)for(const m of s.mobs.filter(m=>m.hp>0)){hit(m,56);fx(m,'burst',24,'#ff8344',.45)}
 }
 function player(p,dt){
  if(!p.online)return;
  for(const k of ['atk','cd','skill','inv','flash','shield','dash'])p[k]=Math.max(0,p[k]-dt);
  if(p.hp<=0){
   const allies=live().filter(q=>gap(q,p)<29);
   p.rev=limit(p.rev+dt*(allies.length?allies.length/1.8:-.25),0,1);
   if(p.rev>=1){p.hp=Math.ceil(p.max*.55);p.rev=0;p.inv=2;fx(p,'Revived',10,'#77ffbc',.85)}
   return
  }
  const b=inputs.get(p.id)||0,r=roles[p.role],dx=!!(b&2)-!!(b&1),dy=!!(b&8)-!!(b&4);
  const target=nearest(p,s.mobs.filter(m=>m.hp>0)),a=dx||dy?Math.atan2(dy,dx):p.dir??0;
  if(dx||dy){p.face=dy&&Math.abs(dy)>=Math.abs(dx)?dy>0?0:1:dx<0?2:3;p.dir=a;p.walk+=dt*11}else p.walk=0;
  const swift=s.gifts.filter(x=>x===2).length;
  if((b&32)&&!p.cd){p.dash=.15;p.cd=1.85*.72**swift;p.dashAngle=a;fx(p,'ring',17,'#91f1ff')}
  if(p.dash>0)move(p,p.dashAngle,290*dt);else if(dx||dy)move(p,a,r[2]*dt*(1+.12*swift));
  if((b&64)&&!p.skill)ability(p,target);
  if((b&16)&&!p.atk&&target){
   const d=Math.round(r[3]*1.25**s.gifts.filter(x=>x===0).length);
   p.aim=angle(p,target);p.atk=r[4];p.face=Math.abs(Math.cos(p.aim))>.7?(Math.cos(p.aim)<0?2:3):(Math.sin(p.aim)>0?0:1);
   if(!p.role){for(const m of s.mobs)if(gap(p,m)<37+m.r)hit(m,d);fx(p,'ring',39,'#ffe8b6',.24)}
   else shot(p,p.aim,p.role===1?235:182,d,['','arrow','frost','flame'][p.role])
  }
 }
 function fan(m,n,a,spread,speed,d,kind){
  for(let i=0;i<n;i++)shot(m,a+(i-(n-1)/2)*spread,speed,d,kind,true,4.6)
 }
 function enemy(m,dt){
  if(m.hp<=0)return;
  const p=nearest(m,live());if(!p)return;
  const a=angle(m,p),d=gap(m,p),id=m.idx,red=m.hp<m.max*.48;
  m.flash-=dt;m.slow-=dt;m.cd-=dt;
  if(m.wind>0){
   m.wind-=dt;
   if(m.wind<=0){m.rush=.39;fx(m,'burst',15,'#ffaa4c')}
   return
  }
  if(m.rush>0){m.rush-=dt;move(m,m.aim,dt*241)}
  else{
   m.aim=a;
   const ranged=[4,5,7,8].includes(id);
   const dir=ranged&&d<92?a+Math.PI:ranged&&d<138?a+1.57:(id===3?a+Math.sin(s.t*6)*.77:a);
   if(d>m.r+6||ranged)move(m,dir,dt*m.spd*(m.slow>0?.5:1));
   if(m.cd<=0){
    m.pattern++;
    switch(id){
     case 0:case 1:m.wind=id?.83:.54;m.cd=id?3.4:2.7;break;
     case 2:
      if(m.pattern%2===1){m.wind=.71;for(const q of live())warn(q,25,1.15)}
      else fan(m,red?15:10,a,Math.PI*2/(red?15:10),69,18,'flame');
      m.cd=red?1.45:2.05;break;
     case 3:shot(m,a,106,12,'tide',true);m.cd=2.25;break;
     case 4:fan(m,3,a,.27,118,14,'tide');m.cd=2.6;break;
     case 5:fan(m,red?7:5,a,.24,110,18,'tide');if(m.pattern%2===0)wall();m.cd=red?1.28:1.84;break;
     case 6:warn(p,19,.86,'blink',m.id);m.cd=3.15;break;
     case 7:fan(m,6,s.t,Math.PI/3,75,14,'void');m.cd=2.3;break;
     case 8:fan(m,red?7:5,m.pattern*.42,Math.PI*2/(red?7:5),88,19,'void');
      if(m.pattern%4===0)for(const q of live())warn(q,27,.97);
      if(red&&m.pattern%8===0&&s.mobs.length<4)monster(0,m.pattern);
      m.cd=red?.49:.68;break
    }
   }
  }
  for(const q of live())if(gap(m,q)<m.r+7)hurt(q,(m.boss?21:12)+s.lvl*3+(m.rush>0?6:0))
 }
 function wall(){
  const dir=Math.floor(s.t)%2,skip=1+Math.floor(s.t*1.63)%7;
  for(let i=0;i<10;i++)if(i!==skip&&i!==skip+1)warn({x:dir?391:25,y:39+19*i},8,.88,'wave',dir?Math.PI:0)
 }
 function hazards(dt){
  if((hazardTimer-=dt)<=0){
   hazardTimer=[4.1,6.6,3.45][s.lvl];
   if(s.lvl===1)wall();
   else for(const q of live())warn(q,s.lvl===0?20:25,1.12,s.lvl===2?'rift':'blast')
  }
  for(const z of s.zones){
   if((z.t-=dt)>0)continue;
   if(z.type==='wave'){shot(z,z.a,87,14,'wave',true,4.5);continue}
   if(z.type==='blink'){const m=s.mobs.find(m=>m.id===z.a);if(!m)continue;m.x=z.x;m.y=z.y}
   if(z.type==='rift')fan(z,6,0,Math.PI/3,60,12,'void');
   fx(z,'burst',z.r,s.lvl===0?'#ff8f46':'#e191ff',.46);
   for(const q of live())if(gap(q,z)<z.r+3)hurt(q,20+s.lvl*2)
  }
  s.zones=s.zones.filter(z=>z.t>0);
  for(const o of s.shots){
   o.ttl-=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;
   if(o.bad){
    for(const q of live())if(gap(q,o)<(o.kind==='wave'?14:9)){hurt(q,o.d);o.ttl=0;break}
   }else for(const m of s.mobs){
    if(m.hp<=0||gap(m,o)>m.r+5||o.hit.includes(m.id))continue;
    hit(m,o.d);o.hit.push(m.id);
    if(o.kind==='arrow')continue;
    if(o.kind==='frost')m.slow=1.7;
    if(o.kind==='flame'){fx(m,'burst',28,'#ffbc4c');for(const x of s.mobs)if(x!==m&&gap(x,m)<35)hit(x,Math.ceil(o.d*.75))}
    o.ttl=0;break
   }
  }
  s.shots=s.shots.filter(o=>o.ttl>0&&o.x>12&&o.x<404&&o.y>24&&o.y<225)
 }
 function tick(dt){
  if(s.phase!=='fight'&&s.phase!=='rest')return;
  if(!s.players.some(p=>p.online))return;
  s.t+=dt;phaseTimer-=dt;s.count=Math.max(0,phaseTimer);
  for(const f of s.fx)f.life-=dt;s.fx=s.fx.filter(f=>f.life>0);
  for(const p of s.players)player(p,dt);
  const active=live();
  for(let i=0;i<active.length;i++)for(const q of active.slice(i+1)){
   const p=active[i],d=gap(p,q);
   if(d<20&&p.dash<=0&&q.dash<=0){
    const a=angle(p,q),amt=(20-d)*.35;move(p,a,-amt);move(q,a,amt)
   }
  }
  for(const o of s.drops){o.t-=dt;const q=live().find(p=>p.hp<p.max&&gap(p,o)<15);if(q){q.hp=Math.min(q.max,q.hp+25);o.t=0;fx(q,'+25',10,'#91ffd0')}}
  s.drops=s.drops.filter(o=>o.t>0);
  if(!live().length){s.phase='lost';return}
  if(s.phase==='rest'){if(phaseTimer<=0)wave();return}
  if(phaseTimer<=0){
   for(const m of s.mobs)enemy(m,dt);
   for(let i=0;i<s.mobs.length;i++)for(const b of s.mobs.slice(i+1)){
    const a=s.mobs[i],overlap=a.r+b.r+2-gap(a,b);
    if(overlap>0){const t=angle(a,b);move(a,t,-overlap/2);move(b,t,overlap/2)}
   }
  }
  hazards(dt);
  s.mobs=s.mobs.filter(m=>m.hp>0);
  if(!live().length){s.phase='lost';return}
  if(s.mobs.length===0||s.wave===3&&!s.mobs.some(m=>m.boss)){
   s.zones=[];s.shots=[];s.mobs=[];
   if(s.wave===3){s.clears++;s.phase=s.lvl===2?'won':'boon'}
   else{for(const p of s.players){p.hp=Math.min(p.max,p.hp+23);p.rev=0;p.skill=Math.max(0,p.skill-4)}s.phase='rest';phaseTimer=2.5}
  }
 }
 return {s,roles,regions,gifts,tick,add,remove,command,input:(id,b)=>inputs.set(id,b&127)}
}

const heroColors=['#ffb04c','#66efc8','#96cbff','#f099ff'];
const theme=[
 ['#241728','#421e34','#563044','#61354a','#713f48','#99504a','#cc7650','#ff5e30','#ffce58','#fff2bb'],
 ['#0e192d','#122c48','#1b4056','#214957','#284e62','#347388','#51a8ae','#29dcde','#78ffe2','#eeffdc'],
 ['#14132a','#251a49','#362860','#3c2b68','#453173','#674698','#8552ba','#bb59ee','#f399ff','#ffdfa8']
];
const costumes=heroColors.map((color,i)=>{
 const pal={...inkPal,r:['#c8372b','#138d72','#3378cb','#a340bb'][i],v:['#892034','#115866','#3a3f86','#532c78'][i],f:color,t:['#673749','#1e6264','#2e6d95','#6c427f'][i],
 b:['#943f33','#345d54','#8494aa','#9a324b'][i],l:['#eb933b','#70ab7e','#e5e8d8','#fc7056'][i]};
 const d=faces.map((face,j)=>stepFrames.map(feet=>mk([...hair,...face,...(j===1?cloak:coat),...feet],pal)));return [d[0],d[1],d[2].map(flip),d[2]]
});
const monsters=[
 ['b.........b','rb...y...br','rbb.ryr.bbr','.rrrrrrrrr.','.brwwrwwrb.','..brbkbrb..','bbrrwwwrrbb','brrbyyybrrb','brb.rrr.brb','.br.....rb.'],
 ['.yy....yy....','.byy..yybb...','..brrrrbb....','.bbrwwwrbb...','rrrbrbrbrrr..','yyrbbbbbryy..','yrbyyyyybry..','brrbyyybrrb..','brrbbbbbrbb..','.bbrr.rrbb...','..bbb.bbb....'],
 ['y.......y.......y','by.....yyy.....yb','byy..byyryyb..yyb','.byybbrrrrrbb yyb.'.replace(' ',''),'..brrryyyyyrrrb..','...brwrrbrrwrb...','.yrbbywwbwwyb bry.'.replace(' ',''),'yrrrbbrrrrrbbrrry','ybyrrbbwwwbbrryby','bbryyryyyyyryyrbb','bbrbbyywwwyybbrbb','yrrrbbyywy ybbrrry'.replace(' ',''),'yyryrbbryrbbryryy','byyybbbbbbbbb yyyb'.replace(' ',''),'..bbr rb...brrbb..'.replace(' ',''),'..byyyb...byyyb..'],
 ['.....y.....','b...yy....b','rb.yrry..rb','rrbyrrybrrb','.brrrrrrrb.','..rwwbrwwr.','.rrbwwwbrr.','rrbyrrrybrr','bb.ryyyr.bb','...bb.bb...'],
 ['....wy.....','...wyy...r.','..ryrrr..br','.brbbbrr..y','..bwywb..by','..brrrrbyyy','.bryyyrr.by','brbyrrrb..y','r.bbyyyb.br','..rrbbr..r.','.bb..bb....'],
 ['...w.....w.....w...','...ry...ywy...yr...','..bry..yyryy..yrb..','...byyyyrrryyyyb...','....brrryyyrrrb....','...rrbwwbbbwwbrr...','..ryybbrrrrrbbyyr..','.ryyb.bwwwwwb.byyr.','ryyb.brrryrrrb.byy r'.replace(' ',''),'ryrb.ryyywyyyr.bryr','bbbrbbyrwwwrybbrbbb','r..rrbbyryrybbrr..r','r..yrrbbbbbbbrry..r','.yy..rryyyyyrr..yy.','.....bbyyryybb.....','....brbb...bbrb....'],
 ['.b...y...b.','..bbyyybb..','..yrbb bry..'.replace(' ',''),'.ybrwwwrby.','rrbbryrbbrr','bbrrbybrrbb','y.bryyyrb.y','y..rbybr..y','...bb.bb...','..r.....r..'],
 ['.r.......r.','.yr..w..ry.','.byyryryyb.','..rryy yrr..'.replace(' ',''),'.rrbbbbbr r.'.replace(' ',''),'rbbywwwybbr','rbbyyr yybbr'.replace(' ',''),'.rrrbybrrr.','..bryyyrb..','...yy.yy...','..r.....r..'],
 ['..r......y......r..','..yr....ywy....ry..','y.byy..yyryy..yyb.y','ry.bbyyyrbryyybb.yr','bry.brrrbb brrrb.yrb'.replace(' ',''),'brryybbbbbbbbb yyrrb'.replace(' ',''),'.brrrbbyyyyybbrrrb.','..bbbywwwwwwwybbb..','.bbywwwbbbbbwwwybb.','bbywwbbbyyybbbwwybb','rbbywwwwwwwwwwwybbr','ryrbbbyyyyyyybbbryr','byyrbbrrrrrrrbbryyb','.byryybbrrrbbyyryb.','..yrbbbyy yyybbbry..'.replace(' ',''),'..b..rbbyyybbr..b..','.....r..byb..r.....','....b....y....b....']
].map((rows,i)=>{
 const t=theme[Math.floor(i/3)];return framed(rows,{b:t[1],r:t[6],y:t[8],w:'#fff6dc',k:'#160f25'})
});
const bright=monsters.map(m=>silhouette(m,'#fff0cc'));
function raidArt(){
 const c=canvas(416,234),g=c.getContext('2d');g.imageSmoothingEnabled=false;
 const panel=canvas(416,234),a=panel.getContext('2d');let biome=-1,t;
 const fill=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)};
 const pix=(x,y,w,h,col)=>{a.fillStyle=col;a.fillRect(Math.round(x),Math.round(y),w,h)};
 function line(ctx,x,y,u,v,col,width=1){
  const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)));ctx.fillStyle=col;
  for(let i=0;i<=n;i++)ctx.fillRect(Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n),width,width)
 }
 function ring(ctx,x,y,r,col,p=1,sy=1,delta=0){
  ctx.fillStyle=col;for(let i=0;i<Math.ceil(r*6.3*p);i++)ctx.fillRect(Math.round(x+Math.cos(i/r+delta)*r),Math.round(y+Math.sin(i/r+delta)*r*sy),1,1)
 }
 function light(x,y,r,color){
  const h=g.createRadialGradient(x,y,1,x,y,r);h.addColorStop(0,color);h.addColorStop(1,color.slice(0,7)+'00');fill(x-r,y-r,r*2,r*2,h)
 }
 function base(i){
  biome=i;t=theme[i];const rand=mulberry(574+i);
  pix(0,0,416,234,t[0]);
  for(let j=0;j<17;j++){const y=j*12+22;
   for(let k=-1;k<18;k++){const x=24*k+(j%2)*12;
    pix(x,y,23,11,t[2+Math.floor(rand()*3)]);
    pix(x+1,y,21,1,t[5]+'70');pix(x+1,y+10,21,1,t[1]);pix(x+1,y+1,1,9,t[5]+'47');
    for(let z=0;z<6;z++)pix(x+Math.floor(rand()*19)+2,y+Math.floor(rand()*8)+1,rand()<.8?1:3,1,rand()<.5?t[6]+'48':t[0]+'48');
    if(rand()<.16){let u=x+Math.floor(rand()*16)+2;for(let l=0;l<6;l++)pix(u+=rand()<.52?-1:1,y+l,2,1,t[1]+'90')}
   }
  }
  for(const x of [20,396])pix(x-1,22,2,196,t[6]);
  for(const y of [30,213])pix(18,y,380,2,t[6]);
  for(const x of [62,354]){
   for(let j=0;j<7;j++){const y=41+26*j;ring(a,x,y,10,t[5],1,.72);pix(x-2,y-1,5,3,t[6])}
   for(const b of [-15,14])pix(x+b,32,1,181,t[5])
  }
  for(const r of [24,30,67,71,86,89])ring(a,208,121,r,t[r===71||r===86?6:5],1,.82);
  const rays=[6,4,7][i];
  for(let k=0;k<rays;k++){
   const point=(n,r)=>[208+Math.cos(n*6.283/rays-1.57)*r,121+Math.sin(n*6.283/rays-1.57)*r*.82];
   for(const side of [-1,1])line(a,...point(k,66),...point(k+.5*side,30),t[6]);
   line(a,...point(k,24),...point(k,66),t[5]);ring(a,...point(k,54),4,t[7])
  }
  for(let j=0;j<32;j++){
   const d=j*Math.PI/16,x=208+78*Math.cos(d),y=121+64*Math.sin(d);
   pix(x-1,y-2,2,5,t[6]);pix(x,y+(j%2?2:-2),3,1,t[7]);if(j%3)pix(x-3,y,2,1,t[6])
  }
  for(const y of [18,217]){
   pix(0,y,416,8,t[0]);
   for(let x=0;x<416;x+=16){pix(x,y,15,6,t[4]);pix(x+1,y,14,1,t[6]);pix(x+1,y+4,13,1,t[1])}
  }
  for(const x of [5,398])for(let y=5;y<226;y+=17){pix(x,y,13,16,t[0]);pix(x+1,y+1,11,14,t[4]);pix(x+2,y+1,2,13,t[6])}
  for(let k=0;k<13;k++){
   let x=16+k*32;pix(x-16,0,32,18,t[0]);pix(x-7,1,15,17,t[1]);pix(x-5,3,11,15,t[3]);pix(x-4,4,9,14,t[0]);
   for(let j=0;j<3;j++){pix(x-2-j,5+j,5+2*j,1,t[7]);pix(x-4+j,8,1,10,t[7-j])}
   pix(x-1,8,4,10,t[8]);pix(x+3,8,2,10,t[7]);
   pix(x+10,0,12,22,t[1]);pix(x+11,0,9,20,t[4]);pix(x+12,0,2,20,t[6]);pix(x+9,14,13,3,t[5]);pix(x+9,15,13,1,t[6])
  }
  for(const x of [9,405])for(const y of [22,72,122,172,220]){
   pix(x-9,y-14,19,17,t[0]);pix(x-8,y-13,17,14,t[5]);pix(x-7,y-11,15,11,t[3]);pix(x-6,y-17,13,13,t[0]);pix(x-4,y-13,9,5,t[6])
  }
  if(i===0){
   for(const x of [37,378])for(const y of [51,111,176]){
    let v=x;
    for(let k=0;k<24;k++){
     v+=rand()*4-2;pix(v-2,y+k,6,2,t[0]);pix(v,y+k,3,2,t[7]);pix(v+1,y+k,1,1,t[8])
    }
   }
   for(const x of [115,300])for(const y of [48,191]){
    pix(x-13,y-5,26,11,t[1]);pix(x-11,y-4,22,8,t[7]);pix(x-11,y+2,22,2,t[8]);
    for(let j=-10;j<14;j+=4)pix(x+j,y-4,2,9,t[1])
   }
  }
  if(i===1){
   for(const x of [32,381])for(const y of [96,185]){
    for(let k=0;k<6;k++)line(a,x,y,x+rand()*19-9,y-rand()*21,t[6],2);
    for(let k=0;k<7;k++)pix(x+rand()*17-7,y+rand()*7-4,3,3,t[8])
   }
   for(const x of [105,310])for(const y of [70,165]){
    ring(a,x,y,16,t[5],1,.8);
    for(let k=0;k<6;k++)line(a,x,y,x+13*Math.cos(k*1.047),y+11*Math.sin(k*1.047),t[6])
   }
  }
  if(i===2)for(const x of [103,313])for(const y of [65,172]){
   let u=x-20,v=y-22;
   for(let k=0;k<6;k++){
    let m=x+rand()*35-14,n=y+rand()*34-13;
    line(a,u,v,m,n,t[6]);pix(u-1,v-1,3,3,t[8]);pix(u,v,1,1,t[9]);u=m;v=n
   }
  }
  for(let k=0;k<90;k++)pix(rand()*416,225+rand()*9,rand()*12+2,1,t[k%4+3])
 }
 function label(x,y,txt,color,sz=10){
  g.font=sz+'px Jersey, monospace';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#170f2b';g.fillText(txt,Math.round(x)+1,Math.round(y)+1);g.fillStyle=color;g.fillText(txt,Math.round(x),Math.round(y))
 }
 function bar(x,y,r,v,col){fill(x-r-1,y-1,2*r+2,4,'#181026');fill(x-r,y,r*2,2,'#5b3445');fill(x-r,y,Math.ceil(Math.max(0,v)*2*r),2,col)}
 function draw(s,tm,own,isNet){
  if(s.lvl!==biome)base(s.lvl);g.drawImage(panel,0,0);
  const pulse=motion?tm:0;
  light(208,121,92,t[7]+'27');
  for(const x of [10,405])for(const y of [22,72,122,172,220]){
   light(x,y-12,23,t[7]+'88');
   for(let k=0;k<7;k++){
    const h=2+Math.round(3*(1+Math.sin(pulse*9+k*3+y)));
    fill(x-3+k,y-10-h,1,h,t[7]);fill(x-3+k,y-10-h*.58,1,Math.ceil(h*.58),t[8])
   }
   fill(x-2,y-12,5,3,t[9])
  }
  if(s.lvl===0){
   for(const x of [37,378])for(const y of [63,123,188])light(x,y,25,'#ff862a5a')
  }else if(s.lvl===1){
   for(let k=0;k<24;k++){
    const x=25+((k*93+pulse*13)%347),y=42+(k*59%160);
    for(let j=0;j<25;j++)fill(x+j,y+Math.cos(pulse+j*.23)*2,1,1,'#88fffb40')
   }
  }else{
   for(let k=0;k<18;k++){
    const a=pulse*.21+k*Math.PI/9,x=208+103*Math.cos(a),y=121+81*Math.sin(a);
    fill(x-2,y,5,1,'#fbabe5');fill(x,y-2,1,5,'#fbabe5');light(x,y,8,'#ffbeff60')
   }
  }
  for(let k=0;k<65;k++){
   let x=15+((k*157+Math.sin(pulse+k)*6)%390),y=221-((k*191+pulse*10)%200);
   fill(x,y,1,k%5?1:2,t[8]+(k%4?'60':'b0'))
  }
  for(const z of s.zones){
   const col=z.type==='wave'?'#5ffff9':'#ff745b';
   g.beginPath();g.arc(z.x,z.y,z.r,0,Math.PI*2);g.fillStyle=col+'33';g.fill();
   ring(g,z.x,z.y,z.r,col);ring(g,z.x,z.y,z.r,'#fffadb',1-z.t/z.max,1,-1.57);
   label(z.x,z.y,'!','#fff4af')
  }
  for(const o of s.drops){light(o.x,o.y,12,'#ff626e80');g.drawImage(hearts[0],o.x-4,o.y-6+Math.round(Math.sin(pulse*4)),9,9)}
  for(const m of s.mobs)if(m.wind>0){
   for(let i=0;i<99;i+=3)fill(m.x+Math.cos(m.aim)*i-3,m.y+Math.sin(m.aim)*i-3,7,7,'#ff64495a');
   line(g,m.x,m.y,m.x+Math.cos(m.aim)*96,m.y+Math.sin(m.aim)*96,'#ffcb75')
  }
  const nametags=[];
  for(const o of [...s.players,...s.mobs].sort((a,b)=>a.y-b.y)){
   const x=Math.round(o.x),y=Math.round(o.y),hero=o.role!==undefined;
   fill(x-(o.r||7),y-2,(o.r||7)*2,4,'#100c24a0');
   if(!hero){
    const v=o.boss?2.15:1.34,pic=(o.flash>0?bright:monsters)[o.idx],w=Math.round(pic.width*v),h=Math.round(pic.height*v);
    if(o.boss)light(x,y-16,37,t[7]+'80');
    g.drawImage(pic,x-(w>>1),y-h+1,w,h);
    if(!o.boss)bar(x,y-h-4,7,o.hp/o.max,'#ff7c59');
    else g.drawImage(CROWN,x-8,y-h-8,16,6);
    continue
   }
   const col=heroColors[(o.id-1)%4];
   if(!o.hp){ring(g,x,y,28,'#ffc378',1,.78);ring(g,x,y,28,'#7bffba',o.rev,.78);label(x,y-6,'+','#ffae78',20);label(x,y+9,'Revive','#fff3b1');continue}
   if(!o.online)g.globalAlpha=.36;
   ring(g,x,y,11,col,1,.42);
   if(o.shield>0||o.dash>0)ring(g,x,y-10,16,o.shield>0?'#ffdf82':'#86f8ff');
   const fr=o.walk?1+Math.floor(o.walk)%2:0;
   g.drawImage(o.flash>0?PWHITE[o.face][fr]:costumes[o.role][o.face][fr],x-10,y-22);
   const weapon=weaponForms[[2,1,5,4][o.role]],ar=o.atk>.22?o.aim:o.face===2?Math.PI:0;
   g.drawImage(weapon,Math.round(x-6+10*Math.cos(ar)),Math.round(y-16+8*Math.sin(ar)),13,13);
   bar(x,y-26,10,o.hp/o.max,col);
   const txt=!o.online?'Away':isNet&&o.id===own?'You':o.name;
   nametags.push({x:limitLabel(x),y:Math.max(s.wave===3?24:7,y-33),txt,col})
   g.globalAlpha=1
  }
  const placed=[];
  for(const tag of nametags){
   const {x,col,txt}=tag;let y=tag.y;
   for(let k=0;k<4&&placed.some(q=>Math.abs(x-q.x)<(txt.length+q.txt.length)*2.45+3&&Math.abs(y-q.y)<10);k++)y=y>32?y-11:y+46;
   placed.push({x,y,txt});label(x,y,txt,col,10)
  }
  for(const o of s.shots){
   const col=o.bad?(o.kind==='wave'?'#63fffb':'#ff694e'):o.kind==='flame'?'#ffbc41':'#a4ffed';
   const r=o.kind==='wave'?7:o.bad?4:3;
   line(g,o.x,o.y,o.x-o.vx*.045,o.y-o.vy*.045,col,2);
   fill(o.x-r,o.y-r,r*2,r*2,'#291735');fill(o.x-r+1,o.y-r+1,r*2-2,r*2-2,col);fill(o.x-1,o.y-1,2,2,'#ffface')
  }
  for(const f of s.fx){
   const p=1-f.life/f.max;
   if(f.type==='ring'||f.type==='burst'){
    g.globalAlpha=Math.min(1,2*(1-p));
    const r=Math.max(1,Math.round(p*f.r));ring(g,f.x,f.y-4,r,f.col,1,.85);
    if(f.type==='burst')for(let i=0;i<16;i++)fill(f.x+r*Math.cos(i*2.4),f.y-4+r*Math.sin(i*2.4),3,3,f.col);
    g.globalAlpha=1
   }else label(f.x,f.y-15-p*18,f.type,f.col,11)
  }
  if(s.count>0&&s.phase==='rest')label(208,119,'Wave cleared  •  '+Math.ceil(s.count),'#ffdf94',17)
 }
 function limitLabel(x){return Math.max(26,Math.min(390,x))}
 return {c,draw,preview:i=>{base(i);return panel}}
}

const raids=(()=>{
 const enabled=location.protocol==='http:'&&document.querySelector('meta[name=wildmoor-host]');
 const root=document.createElement('section');root.id='realms';root.hidden=true;document.body.append(root);
 const ref=Expedition(),{roles,regions,gifts}=ref,art=raidArt(),heldKeys=new Set(),buttons=new Map();
 let mode='',self=1,game,s,session,timer,screen='',barStamp='',teamStamp='',sim=0,fxId=0,clock=0,award=0,prizes=0,esc=false,serverStatus='',paused=false;
 let rendered=new Map(),requestNo=0,latched=[0,0],lobbyFocus=1;
 const open=()=>!root.hidden;
 const keysets=[['KeyA','KeyD','KeyW','KeyS','Space','ShiftLeft','KeyE'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyJ','KeyK','KeyL']];
 function mask(idx){
  let n=0;keysets[idx].forEach((k,i)=>{if(heldKeys.has(k))n|=1<<i});
  if(!idx){for(const b of buttons.values())n|=b;if(mode!=='duo')keysets[1].forEach((k,i)=>{if(heldKeys.has(k))n|=1<<i})}
  return n
 }
 function clear(){heldKeys.clear();buttons.clear();latched=[0,0]}
 function h(parent,tag,className,txt){
  const node=document.createElement(tag);node.className=className;
  if(txt!=null)node.textContent=txt;parent.append(node);return node
 }
 const box=(el,cl,txt)=>h(el,'div',cl,txt);
 function btn(el,str,fn,cl=''){
  const b=h(el,'button','rb step '+cl,str);
  b.onclick=()=>{beep(492,.07,'triangle',.035);b.blur();fn()};return b
 }
 function panel(title,kicker='WILDMOOR   /   REALMS'){
  root.replaceChildren();const card=box(root,'rpanel step panel');
  box(card,'rsub',kicker);h(card,'h2','',title);return card
 }
 function kickoff(){
  if(open())return;
  if(inGame)persist();pressed.clear();keys.clear();releasePad();clear();root.hidden=false;
  home()
 }
 function home(msg=''){
  clear();mode='home';screen='';s=null;paused=false;esc=false;
  const card=panel('Choose your party','WILDMOOR   /   REALMS');
  const banner=box(card,'rbanner');
  for(let i=0;i<3;i++){let el=box(banner,'rrealm');el.style.setProperty('--accent',theme[i][8]);put(el,monsters[i*3+2]);box(el,'',regions[i][0])}
  box(card,'rintro','Survive two waves and a guardian in each realm. Bring coins and ore home to your island.');
  const row=box(card,'rrow');
  btn(row,'Solo trials',()=>local(1));btn(row,'Two players',()=>local(2),'gold');
  box(card,'rsmall','One keyboard   ·   WASD + arrows');
  if(enabled){
   box(card,'rsub','SAME WI-FI   /   2–4 PLAYERS');
   const net=box(card,'rrow');
   const name=h(net,'input','rin');name.placeholder='Hero name';name.maxLength=12;name.setAttribute('aria-label','Hero name');
   try{name.value=localStorage.getItem('wm.hero')||''}catch{}
   btn(net,'Create room',()=>connect(name.value,''),'aqua');
   const j=box(card,'rrow');const room=h(j,'input','rin');room.placeholder='Room code';room.maxLength=6;room.setAttribute('aria-label','Room code');
   if(/^#room=[A-Z2-9]{6}$/i.test(location.hash))room.value=location.hash.slice(6).toUpperCase();
   const join=()=>{if(room.value.trim().length!==6){$('roomNotice').textContent='Enter the six-character room code.';return}connect(name.value,room.value.trim().toUpperCase())};
   btn(j,'Join room',join);room.onkeydown=e=>{if(e.key==='Enter')join()}
  }else box(card,'rsmall rcall','For internet co-op in the island campaign, select Play Online from the title screen.');
  box(card,'rerror',msg).id='roomNotice';btn(card,'Back to Wildmoor',quit,'subtle');
 }
 function quit(){
  detach();clear();screen='';mode='';s=null;root.hidden=true;root.replaceChildren();keys.clear();pressed.clear();lastScreen='';cv.focus();last=performance.now()
 }
 function local(n){
  mode=n===2?'duo':'solo';game=Expedition();self=1;lobbyFocus=1;s=game.s;
  game.add(1,n===1?'You':'Player 1',0);if(n===2)game.add(2,'Player 2',1);
  resetSession();sync()
 }
 function resetSession(){
  screen='';teamStamp='';barStamp='';sim=0;prizes=0;award=0;clear();fxId=0;rendered.clear();paused=false;esc=false;serverStatus=''
 }
 function detach(){
  clearTimeout(timer);requestNo++;
  if(session){
   const {token,room}=session;
   fetch('/party',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,room,op:'leave'}),keepalive:true}).catch(()=>{})
  }
  session=null
 }
 async function send(data){
  const ctrl=new AbortController(),stop=setTimeout(()=>ctrl.abort(),3000);
  try{
   const r=await fetch('/party',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:ctrl.signal});
   if(!r.ok)throw Error('Host unavailable');
   return await r.json()
  }finally{clearTimeout(stop)}
 }
 async function connect(name,room){
  const n=++requestNo;
  for(const b of root.querySelectorAll('.rrow button'))b.disabled=true;
  try{localStorage.setItem('wm.hero',name.slice(0,12))}catch{}
  $('roomNotice').textContent='Connecting…';
  try{
   const r=await send({op:room?'join':'create',name,room});
   if(n!==requestNo||!open()){
    if(r.token)send({op:'leave',token:r.token,room:r.room}).catch(()=>{});return
   }
   if(r.error){home(r.error);return}
   session={token:r.token,room:r.room,queue:[],seq:0,last:performance.now()};self=r.id;lobbyFocus=self;
   mode='net';s=r.state;resetSession();sync();poll()
  }catch{if(n===requestNo)home('Could not reach the host. Check the Wi-Fi connection.')}
 }
 async function poll(){
  const ses=session;if(!ses)return;
  const cmd=ses.queue[0]||{},t=performance.now(),bits=mask(0)|latched[0];latched[0]=0;
  try{
   const r=await send({room:ses.room,token:ses.token,keys:bits,...cmd});
   if(ses!==session)return;
   if(r.error){detach();home(r.error);return}
   if(cmd.seq)ses.queue.shift();
   ses.last=performance.now();s=r.state;serverStatus='';sync()
  }catch{
   if(ses!==session)return;serverStatus='Reconnecting…';
   if(performance.now()-ses.last>18000){detach();home('Connection lost. Reopen the host address to try again.');return}
  }
  if(ses===session)timer=setTimeout(poll,Math.max(4,(serverStatus?600:s.phase==='lobby'?100:40)-(performance.now()-t)))
 }
 function dispatch(op,value,id=self){
  if(session){session.queue.push({op,value,seq:++session.seq});return}
  game.command(id,op,value);sync()
 }
 function lobby(){
  const lead=self===s.lead,card=panel('Assemble your party',mode==='net'?'WI-FI PARTY    /    '+session.room:mode==='duo'?'TWO PLAYERS    /    ONE KEYBOARD':'SOLO TRIALS');
  if(session){
   const copy=box(card,'rshare');const link=location.origin+'/#room='+session.room;
   const field=h(copy,'input','rin');field.value=link;field.readOnly=true;field.setAttribute('aria-label','Invitation link');
   field.onclick=()=>field.select();
   btn(copy,'Copy invite',()=>{field.select();try{if(document.execCommand('copy'))field.nextSibling.textContent='Copied!'}catch{}});
  }
  const team=box(card,'rteam');
  for(const p of s.players){
   const editable=mode==='duo'||p.id===self;
   const cell=btn(team,'',()=>{lobbyFocus=p.id;screen='';sync()},'seat'+(lobbyFocus===p.id?' chosen':''));
   cell.disabled=!editable;cell.style.setProperty('--accent',heroColors[(p.id-1)%4]);put(cell,costumes[p.role][0][0]);
   const cap=box(cell,'',p.name+(session&&p.id===self?' · You':''));box(cap,'rsmall',p.online?roles[p.role][0]+(p.id===s.lead&&session?' · Lead':''):'Away')
  }
  if(session&&s.players.length<4)box(team,'seat empty','+ '+(4-s.players.length)+' seats open');
  const who=s.players.find(p=>p.id===lobbyFocus)||s.players[0];if(!who)return;
  const role=roles[who.role];
  const cls=box(card,'rclasses');
  for(const [i,r]of roles.entries()){
   const b=btn(cls,r[0],()=>dispatch('role',i,who.id),who.role===i?'chosen':'');
   b.prepend(put(b,weaponForms[r[7]]))
  }
  box(card,'rdesc',who.name+'  ·  '+role[1]+' HP  ·  '+role[6]);
  const levelRow=box(card,'rroute');
  for(let i=0;i<3;i++){
   const b=btn(levelRow,'',()=>dispatch('level',i),'rrealm'+(s.lvl===i?' chosen':''));
   b.style.setProperty('--accent',theme[i][8]);b.disabled=!lead;
   put(b,monsters[i*3+2]);box(b,'',regions[i][0]);box(b,'rsmall',['Hard','Heroic','Nightmare'][i])
  }
  const region=regions[s.lvl];
  const band=box(card,'rmobs');
  for(let j=0;j<3;j++){const info=box(band,'');put(info,monsters[s.lvl*3+j]);h(info,'span','',region[2+j])}
  box(card,'rdesc',region[1]);
  box(card,'rsmall rkeys',mode==='duo'?'P1   WASD · Space attack · Shift dash · E skill     /     P2   Arrows · J attack · K dash · L skill':touch?'Use the stick to move. Hold Strike to auto-aim.':'WASD to move · Hold Space to attack · Shift to dash · E for skill');
  const row=box(card,'rrow');btn(row,'Leave',()=>{detach();home()});
  if(lead)btn(row,'Start expedition',()=>dispatch('start'),'gold');else box(row,'rsmall','Waiting for the leader…')
 }
 function result(){
  const won=s.phase==='won',boon=s.phase==='boon',lead=self===s.lead;
  const card=panel(won?'The rift is sealed':boon?'Guardian defeated':'The party fell',regions[s.lvl][0].toUpperCase()+'    /    '+s.kills+' FOES DEFEATED');
  const badge=box(card,'rbadge');put(badge,monsters[s.lvl*3+2]);
  if(boon||won){
   box(card,'rintro',regions[s.lvl][4]+' has fallen.  +'+(20+10*s.lvl)+' coins  ·  +'+(s.lvl+1)+' ore');
   box(card,'rsmall',hasSave?'Rewards added to this browser’s island.':'Rewards will arrive when you start an island in this browser.')
  }else box(card,'rintro','Stay within the gold circle of a fallen ally for two seconds to revive them.');
  if(boon){
   box(card,'rsub','NEXT   /   '+regions[s.lvl+1][0].toUpperCase());
   box(card,'rsmall',lead?'Choose a blessing for the whole party.':'Your leader is choosing a blessing.');
   const row=box(card,'rroute');
   gifts.forEach((g,i)=>{const b=btn(row,g,()=>dispatch('boon',i));b.disabled=!lead;box(b,'rsmall',['+25% damage','+35 health','Faster dashes'][i])})
  }
  const row=box(card,'rrow');btn(row,'Leave',()=>{detach();home()});
  if(lead)btn(row,'Return to lobby',()=>dispatch('lobby'),'gold')
 }
 function earn(lvl){
  const coins=20+lvl*10,ore=1+lvl;
  if(hasSave){P.coins+=coins;realm.ore+=ore;persist()}
  else{bank.c+=coins;bank.o+=ore;try{localStorage.setItem('wildmoor.bank',JSON.stringify(bank))}catch{}}
 }
 let bank={c:0,o:0};
 try{const b=JSON.parse(localStorage.getItem('wildmoor.bank'));if(b&&Number.isSafeInteger(b.c)&&Number.isSafeInteger(b.o))bank=b}catch{}
 function collect(){
  if(bank.c>0){
   P.coins+=bank.c;realm.ore+=bank.o;toast('Realm rewards · '+bank.c+' coins · '+bank.o+' ore');bank={c:0,o:0};
   try{localStorage.removeItem('wildmoor.bank')}catch{}persist()
  }
 }
 function sync(){
  if(!s)return;
  const stage=['fight','rest'].includes(s.phase)?'battle':s.phase;
  if(s.run!==award){award=s.run;prizes=0}
  if(s.clears>prizes){prizes=s.clears;earn(s.lvl);SFX.lvl()}
  const key=[stage,s.lead,s.lvl,s.players.map(p=>[p.id,p.online,p.role].join('.')).join('/')].join('-');
  if(screen===key)return;
  const prev=screen;screen=key;
  if(stage==='lobby'){esc=false;paused=false;
   const top=root.firstChild?.scrollTop||0;lobby();root.firstChild.scrollTop=top;return
  }
  if(stage==='battle'){
   if(!prev.startsWith('battle')){rendered.clear();clear();SFX.chest();paused=false;esc=false}
   arena()
  }else{esc=false;paused=false;clear();if(s.phase==='lost')SFX.hurt();result()}
 }
 function arena(){
  root.replaceChildren();barStamp='';teamStamp='';
  const deck=box(root,'deck'),top=box(deck,'rtop');
  box(top,'rregion',regions[s.lvl][0]);box(top,'rphase').id='rphase';
  btn(top,session?'Leave':'Pause',pause,'rquit');
  const place=box(deck,'rstage');place.append(art.c);
  box(place,'bossMeter').id='rmeter';
  box(deck,'rhp').id='rhp';
  const guide=box(deck,'rcontrols',mode==='duo'?'P1   WASD / Space / Shift / E     •     P2   Arrows / J / K / L     •     Stand near an ally to revive':'WASD   Move      •      Space   Attack      •      Shift   Dash      •      E   Skill      •      Stay near a fallen ally to revive');
  guide.id='rcontrols';
  if(mode!=='duo')touchControls(deck);
  if(esc)confirmLeave()
 }
 function touchControls(deck){
  const ctr=box(deck,'rtouch'),stick=box(ctr,'stick');const thumb=box(stick,'thumb');
  let touchId=null;
  function drag(e){
   if(e.pointerId!==touchId)return;
   const r=stick.getBoundingClientRect(),x=(e.clientX-r.x-r.width/2)*2/r.width,y=(e.clientY-r.y-r.height/2)*2/r.height;
   const l=Math.max(Math.hypot(x,y),1);thumb.style.transform='translate('+x/l*80+'%,'+y/l*80+'%)';
   buttons.set(e.pointerId,(x<-.27?1:x>.27?2:0)|(y<-.27?4:y>.27?8:0))
  }
  stick.onpointerdown=e=>{e.preventDefault();touchId=e.pointerId;stick.setPointerCapture(e.pointerId);drag(e)};stick.onpointermove=drag;
  stick.onlostpointercapture=e=>{buttons.delete(e.pointerId);if(touchId===e.pointerId){touchId=null;thumb.style.transform=''}}
  const right=box(ctr,'actButtons');
  for(const [k,l]of [[32,'Dash'],[64,'Skill'],[16,'Strike']]){
   const b=btn(right,l,()=>{},k===16?'gold':'');
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);buttons.set(e.pointerId,k);latched[0]|=k};
   b.onlostpointercapture=e=>buttons.delete(e.pointerId)
  }
 }
 function pause(){
  if(esc){$('rconfirm')?.remove();esc=false;paused=false;return}
  esc=true;paused=!session;clear();confirmLeave()
 }
 function confirmLeave(){
  const shade=box(root,'rcover');shade.id='rconfirm';
  const card=box(shade,'rpanel step panel');h(card,'h2','',session?'Leave your party?':'Expedition paused');
  if(session)box(card,'rintro','Your teammates are still fighting.');
  const row=box(card,'rrow');btn(row,'Leave',()=>{detach();home()});btn(row,'Resume',pause,'gold')
 }
 function draw(){
  const shown={...s};
  const used=new Set();
  for(const key of ['players','mobs','shots']){
   shown[key]=s[key].map(o=>{
    const k=key+o.id;used.add(k);
    const prev=rendered.get(k);const a=!prev||Math.hypot(o.x-prev.x,o.y-prev.y)>32?1:session?.49:.76;
    const p={...o,x:prev?prev.x+(o.x-prev.x)*a:o.x,y:prev?prev.y+(o.y-prev.y)*a:o.y};rendered.set(k,p);return p
   })
  }
  for(const k of rendered.keys())if(!used.has(k))rendered.delete(k);
  art.draw(shown,clock,self,!!session);
  const status=serverStatus||(s.phase==='rest'?'Regroup':s.wave===3?'Guardian':('Wave '+s.wave+' / 3'))+'   ·   '+s.kills+' slain';
  if($('rphase').textContent!==status)$('rphase').textContent=status;
  const m=s.mobs.find(m=>m.boss);
  const stamp=m?m.hp+'/'+m.max:'off';
  if(barStamp!==stamp){
   barStamp=stamp;const meter=$('rmeter');meter.hidden=!m;
   if(m){meter.textContent=regions[s.lvl][4]+'   '+m.hp+' / '+m.max;meter.style.setProperty('--hp',m.hp/m.max*100+'%')}
  }
  const line=s.players.map(p=>[p.id,p.hp,p.online,Math.ceil(p.cd),Math.ceil(p.skill),p.rev>0].join('/')).join(',');
  if(line!==teamStamp){
   teamStamp=line;const roster=$('rhp');roster.replaceChildren();
   for(const p of s.players){
    const r=box(roster,'heroStat');r.style.setProperty('--accent',heroColors[(p.id-1)%4]);put(r,costumes[p.role][0][0]);
    const group=box(r,'statText');box(group,'',p.name+'   '+(p.online?p.hp?p.hp+' HP':p.rev?'Reviving':'Down':'Away'));
    box(group,'rsmall',p.hp?roles[p.role][5]+(p.skill?' '+Math.ceil(p.skill)+'s':' ready')+' · Dash'+(p.cd?' '+Math.ceil(p.cd)+'s':' ✓'):'Stand close to revive')
   }
  }
  const newest=s.fx.filter(f=>f.id>fxId);
  if(newest.length){fxId=newest.at(-1).id;const hurt=newest.some(f=>f.type.startsWith('-'));
    if(hurt)beep(165,.13,'triangle',.048,57);else if(newest.some(f=>f.type==='Revived'))SFX.lvl();else beep(370,.055,'triangle',.021,120)}
 }
 let beatClock=0,stepMusic=0;
 function frame(dt){
  if(!s||paused||!['fight','rest'].includes(s.phase))return;
  clock+=dt;
  if(!session){
   sim+=dt;
   while(sim>=1/30){
    for(let i=0;i<s.players.length;i++){game.input(i+1,mask(i)|latched[i]);latched[i]=0}
    game.tick(1/30);sim-=1/30
   }
   sync()
  }
  if(!['fight','rest'].includes(s.phase))return;
  draw();
  if(SET.music&&SET.sound&&!document.hidden&&(beatClock-=dt)<=0){
   beatClock=s.wave===3?.19:.29;const i=stepMusic++%16;
   const n=[43,45,38][s.lvl]+[0,7,12,7,3,10,15,10,5,12,17,12,3,10,7,3][i];
   musicNow=true;beep(440*2**((n-69)/12),.45,'triangle',.023);
   if(!(i%4))beep(90,.24,'sine',.048,37);musicNow=false
  }
 }
 window.addEventListener('keydown',e=>{
  if(!open())return;
  e.stopImmediatePropagation();
  if(e.code==='Escape'&&!e.repeat){e.preventDefault();if(!s)quit();else if(['fight','rest'].includes(s.phase))pause();else{detach();home()}return}
  if(e.code==='Enter'&&s?.phase==='lobby'&&self===s.lead&&!e.target.closest('button,input')){dispatch('start');return}
  if(!s||esc||!['fight','rest'].includes(s.phase)||e.ctrlKey||e.metaKey)return;
  if(!keysets.some(l=>l.includes(e.code)))return;
  e.preventDefault();heldKeys.add(e.code);
  if(!e.repeat){latched[0]|=mask(0);latched[1]|=mask(1)}
 },true);
 window.addEventListener('keyup',e=>heldKeys.delete(e.code),true);
 window.addEventListener('blur',()=>{clear();if(open()&&!session&&s&&!esc&&['fight','rest'].includes(s.phase))pause()});
 window.addEventListener('pagehide',()=>{if(session)detach()});
 return {open,kickoff,frame,collect}
})();

// Optional private WebSocket bridge. No relay is contacted unless selected in the URL.
const relayTarget=(()=>{
 const raw=new URLSearchParams(location.hash.slice(1)).get('relay');
 if(raw&&/^[a-z0-9-]+\.trycloudflare\.com$/.test(raw))return raw;
 if(raw==='local'&&['127.0.0.1','localhost'].includes(location.hostname))return 'local';
 return ''
})();
class RelayEvents{
 constructor(){this.listeners=new Map()}
 on(type,cb){if(!this.listeners.has(type))this.listeners.set(type,[]);this.listeners.get(type).push(cb);return this}
 emit(type,data){for(const f of this.listeners.get(type)||[])f(data)}
}
class RelayLink extends RelayEvents{
 constructor(peer,key){super();this.owner=peer;this.key=key;this.open=false;this.dataChannel=peer.socket}
 send(data){this.owner.packet({cmd:'data',key:this.key,data})}
 close(){
  if(!this.owner.connections.delete(this.key))return;
  this.open=false;this.owner.packet({cmd:'drop',key:this.key});this.emit('close')
 }
}
class RelayPeer extends RelayEvents{
 constructor(id){
  super();this.id=id;this.connections=new Map();this.destroyed=false;
  const socket=this.socket=new WebSocket(relayTarget==='local'?'ws://127.0.0.1:8791/play':'wss://'+relayTarget+'/play');
  socket.onopen=()=>this.packet({cmd:'register',id});
  socket.onmessage=({data})=>{
   let d;try{d=JSON.parse(data)}catch{return}
   if(d.cmd==='error'){this.emit('error',{type:d.type});return}
   if(d.cmd==='registered'){this.emit('open');return}
   if(d.cmd==='incoming'){
    const c=new RelayLink(this,d.key);this.connections.set(d.key,c);this.emit('connection',c);
    c.open=true;c.emit('open');return
   }
   const c=this.connections.get(d.key);if(!c)return;
   if(d.cmd==='linked'){c.open=true;c.emit('open')}
   if(d.cmd==='data')c.emit('data',d.data);
   if(d.cmd==='drop'){this.connections.delete(d.key);c.open=false;c.emit('close')}
  };
  socket.onclose=()=>{if(this.destroyed)return;this.destroyed=true;this.emit('error',{type:'network'})}
 }
 packet(data){if(this.socket.readyState===1)this.socket.send(JSON.stringify(data))}
 connect(key){const ch=new RelayLink(this,key);this.connections.set(key,ch);this.packet({cmd:'link',key});return ch}
 destroy(){this.destroyed=true;this.socket.close()}
}

// The host owns island mutations. Every browser renders and moves its own hero.
const coop=(()=>{
 const panel=document.createElement('section');panel.id='islandParty';panel.hidden=true;document.body.append(panel);
 const tab=document.createElement('button');tab.id='partyTab';tab.className='plate step';tab.hidden=true;document.body.append(tab);
 let net=null,upstream=null,hosting=false,running=false,visible=false,me=0,name='',code='',epoch=0,deadline=0,notice='',phase='',openRoom=true;
 // Reconnection, latency and host permissions.
 const held=new Map();let token='';let rejoining=0,rtt=0,heard=0,rttTimer=0,guestSpend=true;
 const slots=new Map(),channels=new Set(),animations=new Map();
 let packTimer=0,outTimer=0,sharedStamp='',lastWorld=null,mapWas=null,remoteSeat=null,beforeJoin=null,restoring=false,inviteHash='',trail=0;
 const teamKeys=['coins','potions','xp','lvl','maxHp','sword','armor','boots','lantern','hcb',...extraWares.map(w=>w.key)];
 const tint=i=>heroColors[i%4],alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 const randomCode=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>alphabet[b%32]).join('');
 const clean=s=>String(s||'').replace(/[^A-Za-z0-9 _-]/g,'').trim().slice(0,14);
 const host=()=>running&&hosting,guest=()=>running&&!hosting;
 const address=()=>location.protocol==='file:'?'https://xcodevoid.github.io/wildmoor/':location.href.split('#')[0].split('?')[0];
 const labels=['Amber','Jade','Azure','Lilac'];
 const idOf=k=>'wildmoor-v1-'+k;
 function node(parent,tag,cls,txt){
  const b=document.createElement(tag);b.className=cls;if(txt!=null)b.textContent=txt;parent.appendChild(b);return b
 }
 const div=(el,cls,txt)=>node(el,'div',cls,txt);
 function button(el,label,fn,cls=''){
  const b=node(el,'button','step rb '+cls,label);b.onclick=()=>{b.blur();beep(540,.08,'triangle',.04);fn()};return b
 }
 function shell(title,subtitle){
  visible=true;panel.hidden=false;panel.replaceChildren();keys.clear();pressed.clear();releasePad();
  const card=div(panel,'rpanel step panel');div(card,'rsub',subtitle);node(card,'h2','',title);return card
 }
 function hide(){visible=false;panel.hidden=true;keys.clear();pressed.clear();cv.focus();last=performance.now()}
 function home(reason=''){
  phase='home';const card=shell('Open world','WILDMOOR   /   ONLINE CO-OP');
  const row=div(card,'travellers');
  for(let j=0;j<4;j++){const tile=div(row,'');tile.style.setProperty('--hue',tint(j));put(tile,costumes[j][0][0])}
  div(card,'rintro','Explore one island with up to three friends. Build a village, defeat guardians and sail together.');
  const n=node(card,'input','rin nickname');n.maxLength=14;n.placeholder='Your name';n.setAttribute('aria-label','Your name');
  try{n.value=name||localStorage.getItem('wm.hero')||''}catch{}
  const hostBtn=button(card,hasSave?'Host my island':'Host a new island',()=>begin(n.value,''),'gold hostWorld');
  div(card,'rsmall','The host saves the world. Gear, supplies and progress are shared.');
  const line=div(card,'rrow');
  const k=node(line,'input','rin codeInput');k.placeholder='Invite code';k.setAttribute('aria-label','Invite code');k.value=inviteHash;k.maxLength=256;
  const join=()=>{
   if(k.value.includes('&relay=')&&!relayTarget){
    const m=k.value.match(/#island=([A-Z2-9]{10})&relay=([a-z0-9-]+\.trycloudflare\.com)$/);
    if(m){location.hash=m[0];location.reload();return}
   }
   const v=k.value.trim().split('#island=').pop().split('&')[0].replace(/[-\s]/g,'').toUpperCase();
   if(!/^[A-HJ-NP-Z2-9]{10}$/.test(v)){note('Enter a 10-character code or paste an invite link.');return}
   begin(n.value,v)
  };
  k.onkeydown=e=>{if(e.key==='Enter')join()};button(line,'Join island',join,'aqua');
  div(card,'rsmall rcall','Play with people you trust. Direct connections can reveal your network address to other players. Keep the host tab active.');
  div(card,'rerror',reason).id='islandNotice';
  {const help=node(card,'a','rsmall',relayTarget?'About bridge mode':'Connection help and optional bridge');help.href='https://github.com/Xcodevoid/wildmoor#connections';help.target='_blank';help.rel='noopener noreferrer';help.style.cssText='display:block;color:#8df0dc;padding:.25em'}
  if(relayTarget)div(card,'rsmall','Bridge mode · Share the full invite link.');button(card,'Back',()=>{inviteHash='';hide()},'subtle');
 }
 function note(msg){notice=msg;const n=$('islandNotice');if(n)n.textContent=msg}
 function closeNetwork(){
  epoch++;clearTimeout(deadline);
  for(const ch of channels)try{ch.close()}catch{}
  channels.clear();slots.clear();animations.clear();
  if(net)net.destroy();net=null;upstream=null;
  sharedStamp='';lastWorld=null;mapWas=null;remoteSeat=null;openRoom=true;tab.hidden=true;running=false;hosting=false;me=0;held.clear();rejoining=0;rtt=0;guestSpend=true;
  packTimer=outTimer=0;notice=''
 }
 function exit(msg){
  const old=beforeJoin,wasGuest=guest(),wasHost=host();
  if(wasHost)persist();
  closeNetwork();beforeJoin=null;inviteHash='';
  if(wasGuest){
   restoring=true;
   try{newGame(old?.d||{});if(old?.active)resume()}finally{restoring=false}
   lastScreen='';hudStamp='';noticeStamp='';interfaceFrame()
  }
  if(location.hash.startsWith('#island='))try{history.replaceState(null,'',location.pathname+location.search)}catch{}
  if(msg)home(msg);else{hide();if(wasHost&&inGame){resume();toast('Party closed · island saved')}}
 }
 function send(ch,x){
  if(!ch?.open)return;
  try{ch.send(x)}catch{}
 }
 function cast(msg){for(const [id,s]of slots)if(id!==0)send(s.ch,msg)}
 function roster(){
  if(!hosting)return;
  cast({k:'lobby',list:[...slots.values()].map(({id,name})=>({id,name})),lock:!openRoom});
  if(visible)room()
 }
 function room(){
  phase='room';
  const c=shell(running?'Island party':'Gather your party','OPEN WORLD   /   '+slots.size+' OF 4');
  const group=div(c,'islanders');
  for(let i=0;i<4;i++){
   const slot=slots.get(i),cell=div(group,'islander'+(!slot?' vacancy':''));
   cell.style.setProperty('--hue',tint(i));
   put(cell,costumes[i][0][0]);
   const col=div(cell,'');
   div(col,'',slot?slot.name:'Open seat');
   div(col,'rsmall',slot?(i===0?'Host':(i===me?'You':labels[i])+(hosting&&slot.rtt?' · '+slot.rtt+' ms':!hosting&&i===me&&rtt?' · '+rtt+' ms':'')):'Waiting');
   if(hosting&&i!==0&&slot)button(cell,'×',()=>{send(slot.ch,{k:'reject',reason:'Removed by the host.'});setTimeout(()=>slot.ch.close(),250)},'kick').title='Remove '+slot.name
  }
  const line=div(c,'rrow');const field=node(line,'input','rin codeInput');field.readOnly=true;field.value=code.slice(0,5)+'-'+code.slice(5);field.onclick=()=>field.select();field.setAttribute('aria-label','Island code');
  const invite=address()+'#island='+code+(relayTarget?'&relay='+relayTarget:'');
  button(line,'Copy invite',async()=>{
   try{await navigator.clipboard.writeText(invite);note('Invitation link copied.')}
   catch{field.value=invite;field.select();if(document.execCommand('copy'))note('Invitation link copied.');else note('Copy the selected invite link.')}
  },'aqua');
  if(relayTarget)div(c,'rsmall','Bridge mode · Friends need the full invite link.');
  if(running){
   const group=div(c,'rrow');button(group,'Rally here',()=>ping(P.x,P.y));
   if(hosting)button(group,openRoom?'Lock room':'Unlock room',()=>{openRoom=!openRoom;roster()});
   if(hosting)button(group,guestSpend?'Guests may spend: on':'Guests may spend: off',()=>{guestSpend=!guestSpend;cast({k:'rights',spend:guestSpend});room()}).title='Whether guests can buy, build and craft with the shared purse'
  }
  div(c,'rsmall',running?'Colored dots show your party on the map. Rally to mark your location for everyone.':hosting?'Friends can join before or after you start. Keep this tab active.':'Connected. Waiting for the host to start the island.');
  div(c,'rerror',notice).id='islandNotice';
  const end=div(c,'rrow');button(end,hosting?(running?'End party':'Cancel'):'Leave island',()=>exit());
  if(running)button(end,'Resume',()=>{hide();if(state==='menu')resume()},'gold');
  else if(hosting)button(end,'Start adventure',launch,'gold')
 }
 function matchmakingError(err){
  return ({'peer-unavailable':'No island with this code is online. Check the code and host tab.','unavailable-id':'That code is busy. Try creating a new island.','network':'The matchmaking service could not be reached. Check your connection.','webrtc':'The network blocked the connection. Try a different connection.'})[err.type]||'Could not connect. Check your network and try again.'
 }
 function begin(alias,key){
  name=clean(alias)||'Traveler';try{localStorage.setItem('wm.hero',name)}catch{}
  closeNetwork();hosting=!key;code=key||randomCode(10);phase='waiting';token=randomCode(16);
  const c=shell(hosting?'Opening your island':'Joining the island','WILDMOOR   /   ONLINE CO-OP');
  div(c,'rintro','Connecting to the party…').id='islandNotice';button(c,'Cancel',()=>{closeNetwork();home()});
  const version=epoch;
  deadline=setTimeout(()=>{if(version===epoch)exit('Connection timed out. Check the invite or ask your host to use the bridge below.')},30000);
  try{
   const peer=net=new (relayTarget?RelayPeer:Peer)(hosting?idOf(code):'wm-player-'+randomCode(18),{secure:true});
   peer.on('open',()=>{
    if(epoch!==version||phase!=='waiting')return;
    if(hosting){
     clearTimeout(deadline);slots.set(0,{id:0,name});room()
    }else{
     note('Looking for the host…');const ch=peer.connect(idOf(code),{reliable:true,serialization:'binary'});wire(ch,version,true)
    }
   });
   peer.on('connection',ch=>{if(epoch===version&&hosting)wire(ch,version,false);else ch.close()});
   peer.on('disconnected',()=>{
    if(version!==epoch)return;
    setTimeout(()=>{if(version===epoch&&peer.disconnected&&!peer.destroyed)try{peer.reconnect()}catch{}},1800)
   });
   peer.on('error',e=>{
    if(epoch!==version)return;
    if(phase==='waiting')exit(relayTarget?'Bridge unavailable. Check the launcher window and try the latest invite.':matchmakingError(e));
    else if(peer.destroyed)exit('The online connection closed.');else note('Connection interrupted. Check the host tab.')
   })
  }catch{exit('Online play needs a browser with WebRTC and the bundled PeerJS client.')}
 }
 function wire(ch,version,joining){
  if(!ch)return;
  channels.add(ch);let assigned=null,dropped=false;
  const timer=setTimeout(()=>{if(assigned===null&&epoch===version)ch.close()},28000);
  ch.on('open',()=>{if(joining&&version===epoch){upstream=ch;send(ch,{k:'hello',name,token})}});
  ch.on('data',d=>{
   if(epoch!==version||!d||typeof d!=='object')return;
   if(joining){
    if(d.k==='reject'){exit(String(d.reason).slice(0,100));return}
    if(d.k==='accepted'){clearTimeout(timer);clearTimeout(deadline);me=assigned=d.id;notice='';return}
    if(assigned===null)return;
    if(d.k==='lobby'){
     const was=phase==='waiting';slots.clear();
     for(const u of d.list)slots.set(u.id,{id:u.id,name:clean(u.name)});
     if(visible||was)room()
    }else if(d.k==='start'){if(rejoining)resumeAfterDrop(d);else receiveStart(d)}
    else if(running)receive(d);
    return
   }
   if(assigned===null){
    if(d.k!=='hello')return;
    if(!openRoom||slots.size>=4){send(ch,{k:'reject',reason:openRoom?'The party is full.':'This party is locked.'});setTimeout(()=>ch.close(),350);return}
    const back=typeof d.token==='string'?held.get(d.token):null,same=back&&!slots.has(back.id);
    if(back)held.delete(d.token);
    assigned=same?back.id:[1,2,3].find(i=>!slots.has(i));clearTimeout(timer);
    const seat={id:assigned,name:clean(d.name)||'Traveler',ch,parry:0,ready:0,nextGuard:0,weapon:same?back.weapon:0,equipped:same?back.equipped:0,token:typeof d.token==='string'?d.token.slice(0,24):''};
    slots.set(assigned,seat);send(ch,{k:'accepted',id:assigned});roster();if(running)welcome(seat,same?back.p:null);
    return
   }
   const seat=slots.get(assigned);if(running&&seat&&seat.ch===ch)handle(seat,d)
  });
  function drop(){
   clearTimeout(timer);channels.delete(ch);if(version!==epoch)return;
   if(joining){if(dropped)return;dropped=true;if(running&&(assigned!==null||rejoining))reconnect(version);else exit('The host disconnected. Your own island is unchanged.');return}
   const seat=slots.get(assigned);
   if(seat&&seat.ch===ch){
    slots.delete(assigned);
    if(running&&seat.token&&seat.p){held.set(seat.token,{id:seat.id,p:seat.p,weapon:seat.weapon,equipped:seat.equipped,until:performance.now()+90000});toast(seat.name+' lost connection · seat held for 90 s')}
    else if(running)toast(seat.name+' left the island');
    roster()
   }
  }
  ch.on('close',drop);ch.on('error',drop)
 }
 function reconnect(version){
  rejoining++;upstream=null;
  if(rejoining>6){rejoining=0;exit('Lost the connection to the host. Your own island is unchanged.');return}
  toast(rejoining===1?'Connection lost · reconnecting…':'Reconnecting… (try '+rejoining+' of 6)','#ffcf6a');
  setTimeout(()=>{
   if(version!==epoch||!running)return;
   try{
    if(!net||net.destroyed){exit('Lost the connection to the host. Your own island is unchanged.');return}
    if(net.disconnected)net.reconnect();
    wire(net.connect(idOf(code),{reliable:true,serialization:'binary'}),version,true)
   }catch{reconnect(version)}
  },rejoining===1?800:2500)
 }
 function resumeAfterDrop(d){
  rejoining=0;const was=state;newGame(d.d);P.x=d.x;P.y=d.y;P.inv=2;P.kx=P.ky=0;
  if(Number.isFinite(d.hp)&&d.hp>0)P.hp=d.hp;
  d.tiles.forEach((t,i)=>{if(t!==world[i])paintTile(i,t)});
  resume();lastScreen='';hudStamp='';toast('Reconnected to the party','#8bf3ff')
 }
 function launch(){
  if(!inGame){if(hasSave)resume();else startNew()}
  else resume();
  running=true;slots.get(0).p=P;hide();refreshTab();
  for(const u of slots.values())if(u.id)welcome(u);
  toast('Open world · invite friends with Party')
 }
 function welcome(u,kept){
  const home=P;
  if(kept){u.p=kept;u.p.inv=2}
  else{
   u.p={...P,hp:P.maxHp,inv:2,kx:0,ky:0,dash:0,atk:0,anim:0,swing:0,moving:false};
   for(const k of teamKeys)Object.defineProperty(u.p,k,{enumerable:true,get:()=>home[k],set:v=>home[k]=v});
   const [dx,dy]=[[0,0],[-34,8],[34,8],[0,35]][u.id];
   if(canWalk(P.x+dx,P.y+dy,5)){u.p.x+=dx;u.p.y+=dy}
  }
  send(u.ch,{k:'start',d:save(),x:u.p.x,y:u.p.y,hp:u.p.hp,tiles:Array.from(world)});
  send(u.ch,common());send(u.ch,snapshot());send(u.ch,{k:'rights',spend:guestSpend});toast(u.name+(kept?' reconnected':' joined the island'),tint(u.id))
 }
 function receiveStart(d){
  if(running)return;
  beforeJoin={d:hasSave?save():null,active:inGame};
  running=true;newGame(d.d);P.x=d.x;P.y=d.y;P.hp=P.maxHp;P.inv=2;P.kx=P.ky=0;
  equipped=0;realm.weapon=0;
  d.tiles.forEach((t,i)=>{if(t!==world[i])paintTile(i,t)});
  resume();hide();refreshTab();lastScreen='';hudStamp='';toast('You joined '+slots.get(0).name+'’s island')
 }
 function refreshTab(){
  tab.hidden=!running||visible||state!=='play';
  const str='Party  '+slots.size+'/4';if(tab.textContent!==str)tab.textContent=str
 }
 tab.onclick=room;
 function action(op,arg){
  if(!guest())return false;
  send(upstream,{k:'action',op,arg,pose:pose(P)});return true
 }
 function pose(p){return {busy:state!=='play'&&state!=='dead'&&state!=='build',x:p.x,y:p.y,dir:p.dir,moving:p.moving,anim:p.anim,dash:p.dash,swing:p.swing,weapon:realm.weapon,equipped,guard:parry}}
 function common(){
  const rx={...realm,page:null,bossHP:{},weapon:0,clock:0};
  rx.town=realm.town.map(({wait,...h})=>h);
  return {k:'shared',rx,materials,cuts:[...cuts],opened:chests.map(c=>c.open),bossDead,kills,killsBy,Q,team:Object.fromEntries(teamKeys.map(k=>[k,P[k]]))}
 }
 function snapshot(){
  const actors=[...slots.values()].filter(u=>u.p).map(u=>{
   const p=u.p;return {id:u.id,x:p.x,y:p.y,dir:p.dir,hp:p.hp,moving:p.moving,anim:p.anim,dash:p.dash,swing:p.swing,weapon:u.id?u.weapon:realm.weapon,slot:u.id?u.equipped:equipped,inv:p.inv}
  });
  return {k:'frame',actors,time,petObj,roamer,shots:shots.map(({seen,...o})=>o),rings,drops,texts:texts.slice(-22),zones:zones.map(z=>[z.x|0,z.y|0,z.r,+z.t.toFixed(2),z.max,z.col]),mobs:mobs.map(m=>[m.type,m.x,m.y,m.hp,m.hurt,m.t,m.st,m.aggro,m.moving,m.freeze||0,m.special||0,m.max||m.d.hp,m.elite?(m.warden?2:1):0,Math.max(0,m.wind||0),m.phase||1])}
 }
 function transmit(){
  if(slots.size<2)return;
  const d=common(),tag=JSON.stringify(d);
  if(tag!==sharedStamp){sharedStamp=tag;cast(d)}
  if(!lastWorld)lastWorld=world.slice();
  const patch=[];for(let i=0;i<world.length;i++)if(lastWorld[i]!==world[i]){patch.push(i,world[i]);lastWorld[i]=world[i]}
  if(patch.length)cast({k:'tiles',patch});
  const data=snapshot();
  for(const u of slots.values())if(u.ch&&u.ch.dataChannel?.bufferedAmount<96000)send(u.ch,data)
 }
 function updatePose(u,d){
  if(!d||!Number.isFinite(d.x)||!Number.isFinite(d.y)||u.p.hp<=0)return;
  const p=u.p;
  if(canWalk(d.x,d.y,5)){p.x=d.x;p.y=d.y}
  p.dir=clamp(d.dir|0,0,3);p.moving=!!d.moving;p.anim=d.anim|0;u.busy=!!d.busy;
  p.dash=clamp(Number(d.dash)||0,0,.22);p.swing=clamp(Number(d.swing)||0,0,.2);
  u.weapon=Object.hasOwn(realm.best,d.weapon|0)?d.weapon|0:0;u.equipped=clamp(d.equipped|0,0,2);
  if(d.guard>0&&time>=u.nextGuard){u.parry=realm.shield?.34:.21;u.nextGuard=time+1.1}
 }
 function asPlayer(u,fn){
  if(!u||!u.id)return fn();
  const previous={P,state,equipped,weapon:realm.weapon,parry,blockCD,critTime,combo,comboUntil,hiddenTime,shadowCD,chill,charge,bladeTime,place,guidePage,guideInfo,shopMsg,shopMsgT,boardMsg,pin,lastScreen,deathT,recoil,remoteSeat};
  P=u.p;state='play';remoteSeat=u;realm.weapon=u.weapon;equipped=u.equipped;
  parry=u.parry;combo=u.combo||0;comboUntil=u.comboUntil||0;hiddenTime=u.hidden||0;critTime=u.crit||0;charge=0;chill=0;
  try{return fn()}finally{
   u.combo=combo;u.comboUntil=comboUntil;u.crit=critTime;u.parry=parry;
   if(chill>0)send(u.ch,{k:'chill'});
   ({P,state,equipped,parry,blockCD,critTime,combo,comboUntil,hiddenTime,shadowCD,chill,charge,bladeTime,place,guidePage,guideInfo,shopMsg,shopMsgT,boardMsg,pin,lastScreen,deathT,recoil,remoteSeat}=previous);
   realm.weapon=previous.weapon
  }
 }
 function handle(u,d){
  if(d.k==='rtt'){send(u.ch,{k:'rtt',t:d.t});u.rtt=clamp(d.last|0,0,9999);return}
  updatePose(u,d.pose);
  if(d.k!=='action')return;
  const {op,arg}=d;
  if(op==='ping'){const o=Array.isArray(arg)&&Number.isFinite(arg[0])&&Number.isFinite(arg[1])?{x:clamp(arg[0],0,MW*T),y:clamp(arg[1],0,MH*T)}:u.p;ping(o.x,o.y,u.id);return}
  if(op==='respawn'&&u.p.hp<=0){Object.assign(u.p,{hp:P.maxHp,x:camp.x,y:camp.y+32,inv:2});send(u.ch,{k:'warp',x:u.p.x,y:u.p.y});return}
  if(u.p.hp<=0)return;
  if(!guestSpend&&['buy','build','craft','card','surplus'].includes(op)){send(u.ch,{k:'message',msg:'The host has paused guest spending and building.'});return}
  asPlayer(u,()=>{
   if(op==='strike'&&u.ready<=time){
    if(!equipped)attack(clamp(Number(arg)||.01,.01,1));
    else{const obj=targetTile();if(obj?.kind===equipped)harvest(obj)}
    u.ready=time+Math.max(.1,P.atk-.05)
   }
   if(op==='chest'){const c=chests[arg|0];if(c&&!c.open&&dist(c)<25)openChest(c)}
   if(op==='quest'&&dist(board)<31){qClaim();send(u.ch,{k:'quest',msg:boardMsg})}
   if(op==='drink'&&P.potions&&P.hp<P.maxHp){P.potions--;P.hp=Math.min(P.maxHp,P.hp+6)}
   if(op==='buy'&&dist(merch)<32&&Array.isArray(arg)){const item=stockByTab[arg[0]|0]?.[arg[1]|0];if(item){state='shop';buy(item);send(u.ch,{k:'shop',msg:shopMsg})}}
   if(op==='use'){
    const a=nearestAction();
    if(a&&a.l===arg){
     a.f();
     if(state==='guide')send(u.ch,{k:'guide',tab:guidePage,msg:guideInfo})
    }
   }
   if(op==='build'&&Array.isArray(arg)){
    const rec=recipes.find(r=>r[3]===arg[0]);if(!rec)return;
    place={...at(arg[1]|0,arg[2]|0),cost:rec[1],type:rec[3],label:rec[0]};
    const why=checkPlace();if(!why)confirmPlan();send(u.ch,{k:'message',msg:why||rec[0]+' complete'})
   }
   if(op==='craft'&&forge[arg|0]){
    guideInfo='';const rec=forge[arg|0];makeCraft(rec);
    send(u.ch,{k:'craft',msg:guideInfo,weapon:typeof rec[3]==='number'&&realm.best[rec[3]]!=null?rec[3]:null})
   }
   if(op==='card'&&Array.isArray(arg)){
    const page=arg[0]|0,idx=arg[1]|0;
    if(!(page===1&&idx===recipes.length||page===4&&idx>=0&&idx<=3||page===5&&idx>=1&&idx<=4))return;
    guidePage=page;guideInfo='';state='guide';
    const scratch=document.createElement('div');guidePanel(scratch);
    const b=scratch.querySelectorAll('.folio')[idx];
    if(b&&['Repair','Call','Rest','Hatch','Train'].includes(b.lastChild.textContent)||b&&page===5)b.click();
    send(u.ch,{k:'craft',msg:guideInfo})
   }
   if(op==='surplus'&&dist(merch)<32){state='shop';sellSurplus(true);send(u.ch,{k:'shop',msg:shopMsg})}
   if(op==='rename'&&realm.pets[realm.pet])realm.pets[realm.pet].name=clean(arg)||realm.pets[realm.pet].name
  });
  outTimer=.1
 }
 function receive(d){
  if(d.k==='shared'){
   const prev=realm.won,arm=realm.weapon;
   realm={...d.rx,weapon:arm};materials=d.materials;cuts=new Map(d.cuts);kills=d.kills;killsBy=d.killsBy;Q=d.Q;bossDead=d.bossDead;
   d.opened.forEach((v,i)=>{if(chests[i])chests[i].open=v});
   for(const k of teamKeys)if(Number.isFinite(d.team[k]))P[k]=d.team[k];
   for(const id of clans)if(realm.won[id]&&!prev[id]){toast(MOBS[id].name+' defeated!','#ffd579');SFX.lvl()}
   atlasDirty=true;
   if(state==='shop'||state==='guide'&&!document.activeElement?.matches('input'))lastScreen='';
   return
  }
  if(d.k==='tiles'){for(let i=0;i<d.patch.length;i+=2)paintTile(d.patch[i],d.patch[i+1]);return}
  if(d.k==='frame'){
   time=d.time;shots=d.shots;petObj=d.petObj;roamer=d.roamer;drops=d.drops;texts=d.texts;rings=d.rings;
   mobs=d.mobs.filter(a=>MOBS[a[0]]).map(([type,x,y,hp,hurt,t,st,aggro,moving,freeze,special,max,elite,wind,phase])=>({type,d:MOBS[type],x,y,hp,hurt,t,st,aggro,moving,freeze,special,max,elite:!!elite,warden:elite===2,wind,phase}));
   if(Array.isArray(d.zones))zones=d.zones.map(([x,y,r,t,max,col])=>({x,y,r,t,max,col,done:true,remote:true}));
   for(const o of d.actors){
    const u=slots.get(o.id);if(!u)continue;
    if(o.id===me){
     if(P.hp>o.hp){SFX.hurt();shake=.14}
     P.hp=o.hp;P.inv=o.inv;
     if(P.hp<=0&&state!=='dead'){state='dead';deathT=0;place=null}
     else if(P.hp>0&&state==='dead'){resume();toast('Back on your feet!')}
    }else{u.p=o;u.equipped=o.slot;u.weapon=o.weapon}
   }
   return
  }
  heard=performance.now();
  if(d.k==='rtt'){rtt=Math.round(performance.now()-d.t);return}
  if(d.k==='rights'){guestSpend=!!d.spend;return}
  if(d.k==='message')toast(d.msg);
  if(d.k==='guide'){openGuide(d.tab);say(d.msg)}
  if(d.k==='quest'){boardMsg=Array.isArray(d.msg)?d.msg.map(v=>String(v).replace(/[<>&]/g,'')):[];if(state==='board')lastScreen=''}
  if(d.k==='chill')chill=1.8;
  if(d.k==='warp'){leap({x:d.x,y:d.y});P.hp=P.maxHp;resume()}
  if(d.k==='shop'){shopMsg=d.msg;shopMsgT=2;lastScreen=''}
  if(d.k==='craft'){
   if(d.weapon!=null){realm.weapon=d.weapon;equipped=0;toolStamp=''}
   if(d.msg)say(d.msg);lastScreen=''
  }
  if(d.k==='ping')applyPing(d)
 }
 function applyPing(d){
  pointTo(d);const msg=(slots.get(d.id)?.name||'A friend')+' called the party · follow cyan';
  toast(msg,'#83f9ff');if(visible)note(msg);beep(855,.16,'triangle')
 }
 function ping(x,y,id=me){
  if(guest())action('ping',[x,y]);else{const data={k:'ping',x,y,id};cast(data);applyPing(data)}
  if(id===me)note('Rally marker sent to your party.')
 }
 function nearest(o){
  let best,near=Infinity;
  for(const u of slots.values())if(u.p&&u.p.hp>0){
   const d=dist(u.p,o);if(d<near){near=d;best=u}
  }
  return best
 }
 function around(o,f){
  if(!host())return f();
  const u=nearest(o);if(u)return asPlayer(u,f);
  return f()
 }
 function spawnForParty(){
  if(!host())return spawn();
  const live=[...slots.values()].filter(u=>u.p?.hp>0);
  if(live.length)asPlayer(live[trail++%live.length],spawn)
 }
 function keep(m){return host()?[...slots.values()].some(u=>u.p&&dist(m,u.p)<480):dist(m)<480}
 function update(dt){
  refreshTab();if(!running)return;
  if(host()){
   for(const [k,v]of held)if(performance.now()>v.until)held.delete(k);
   for(const u of slots.values()){
    if(!u.id)continue;
    u.p.inv-=dt;u.parry-=dt;
    if(u.p.hp>0&&u.p.hp<P.maxHp&&(dist(u.p,camp)<36||buildings('bench').some(o=>dist(o,u.p)<22)||buildings('table').some(o=>dist(o,u.p)<22))){
     u.heal=(u.heal||0)+dt;if(u.heal>1.5){u.heal=0;u.p.hp++}
    }u.crit-=dt;
    if(u.p.hp>0&&u.lastCell!==cell(u.p)){u.lastCell=cell(u.p);reveal(u.p.x,u.p.y,9)}
   }
   for(const u of slots.values())if(u.p?.hp<=0){
    const ally=[...slots.values()].find(v=>v.id!==u.id&&v.p?.hp>0&&dist(v.p,u.p)<28);
    u.revive=ally?(u.revive||0)+dt:0;
    if(u.revive>1.75){
     u.p.hp=Math.ceil(P.maxHp*.6);u.p.inv=2;u.revive=0;
     if(!u.id)resume();toast(ally.name+' revived '+u.name,'#9effc0');SFX.lvl()
    }
   }
   outTimer+=dt;if(outTimer>=.065){outTimer=0;transmit()}
  }else{
   packTimer+=dt;
   if(packTimer>=.05){packTimer=0;send(upstream,{k:'pose',pose:pose(P)})}
   rttTimer+=dt;if(rttTimer>=2){rttTimer=0;send(upstream,{k:'rtt',t:performance.now(),last:rtt})}
  }
 }
 function avatars(list,ox,oy){
  if(!running)return;
  for(const u of slots.values()){
   if(u.id===me||!u.p)continue;
   const p=u.p,col=tint(u.id);let a=animations.get(u.id);
   if(!a||dist(a,p)>66){a={x:p.x,y:p.y};animations.set(u.id,a)}
   a.x=lerp(a.x,p.x,.46);a.y=lerp(a.y,p.y,.46);
   if(Math.abs(a.x-P.x)>W/2||Math.abs(a.y-P.y)>H/2){list.push({y:1e9,f:()=>edgeArrow(a.x,a.y,col,ox,oy)});if(Math.abs(a.x-P.x)>W||Math.abs(a.y-P.y)>H)continue}
   const x=Math.round(a.x-ox),y=Math.round(a.y-oy);
   list.push({y:a.y,f:()=>{
    cx.save();oval(x,y,9,3,'#120c284a');
    if(!p.hp){text('+ '+u.name,x,y-10,'#ffae8b','center');cx.restore();return}
    if(tileAt(p.x,p.y)<2&&realm.boat)deco(extras.boat,x,y+3,32,17);
    const fr=p.moving?1+Math.floor(p.anim)%2:0;
    if(p.inv>0&&Math.floor(time*15)%2)cx.globalAlpha=.63;
    cx.drawImage(costumes[u.id][p.dir][fr],x-10,y-22);cx.globalAlpha=1;
    const pic=u.equipped?toolArt[u.equipped]:weaponForms[u.weapon||0];
    const angle=p.swing>0?[1.57,-1.57,3.14,0][p.dir]:p.dir===2?3.14:0;
    deco(pic,x+10*Math.cos(angle),y+8*Math.sin(angle),14,14);
    PXF(cx,'#1c122d',x-10,y-27,20,4);PXF(cx,col,x-9,y-26,Math.ceil(18*p.hp/P.maxHp),2);
    text(u.name,x,y-39,col,'center');cx.restore()
   }})
  }
 }
 function map(g,x,y,z,big){
  if(!running)return;
  for(const u of slots.values())if(u.id!==me&&u.p){
   const a=clamp(Math.round((u.p.x/T-x)*z),3,g.canvas.width-4),b=clamp(Math.round((u.p.y/T-y)*z),3,g.canvas.height-4);
   PXF(g,'#181428',a-3,b-3,7,7);PXF(g,tint(u.id),a-2,b-2,5,5);PXF(g,'#fff',a,b)
  }
 }
 function cardHook(page,idx,op){
  if(!guest())return false;
  if(page===1&&op==='Repair'||page===4&&['Call','Rest','Train','Hatch'].includes(op)||page===5&&idx>=1)return action('card',[page,idx]);
  return false
 }
 function startInvite(){
  const m=location.hash.match(/^#island=([A-Z2-9]{10})/i);
  if(m){inviteHash=m[1];home()}else if(relayTarget)home()
 }
 addEventListener('keydown',e=>{
  if(!visible)return;
  e.stopImmediatePropagation();
  if(e.code==='Escape'){e.preventDefault();if(phase==='room'&&running)hide();else if(phase==='home')hide();else{closeNetwork();home()}}
 },true);
 addEventListener('pagehide',()=>{if(net){if(host())persist();closeNetwork()}});
 function status(){if(!running)return null;if(host())return {label:'Hosting · '+slots.size+'/4',tone:'ok'};
  if(rejoining)return {label:'Reconnecting…',tone:'bad'};
  if(performance.now()-heard>4000)return {label:'Host not responding',tone:'bad'};
  return {label:rtt?rtt+' ms':'Connected',tone:rtt>250?'warn':'ok'}}
 const debug={drop:()=>{try{upstream?.close()}catch{}},seats:()=>[...slots.values()].map(u=>({id:u.id,name:u.name,x:u.p?.x,y:u.p?.y,rtt:u.rtt||0})),rtt:()=>rtt,code:()=>code,spend:v=>{if(v!==undefined&&hosting){guestSpend=!!v;cast({k:'rights',spend:guestSpend})}return guestSpend}};
 return {debug,status,guest,host,remote:()=>remoteSeat,active:()=>running,visible:()=>visible,home,room,exit,hide,action,update,around,keep,spawnForParty,avatars,map,cardHook,startInvite,
  tell:(k,params)=>{if(remoteSeat)send(remoteSeat.ch,{k,...params})},
  closest:o=>{if(!running)return dist(o);let n=Infinity;for(const u of slots.values())if(u.p&&u.p.hp>0)n=Math.min(n,dist(o,u.p));return n},
  notice:(msg)=>cast({k:'message',msg}),ping,size:()=>slots.size};
})();

// Read-only hooks for the automated tests in tests/. They never run unless a test calls them.
window.__wm={
 island:seed=>{newGame({seed});return {...worldReport,issues:validateWorld(),seed,chests:chests.length}},
 player:()=>P,state:v=>{if(v)state=v;return state},camp:()=>({...camp}),canWalk:(x,y)=>canWalk(x,y,5),tile:(x,y)=>tileAt(x,y),
 pockets:()=>findPockets().pockets.map(p=>({n:p.q.length,x:p.q[0]%MW,y:(p.q[0]/MW)|0,t:world[p.q[0]]})),save:()=>save(),validate:()=>validateWorld(),party:()=>coop.debug,give:(w,s)=>{materials[0]+=w;materials[1]+=s;lastScreen="";return [...materials]},netStatus:()=>coop.status(),
 mob:(type,x,y,elite)=>{const m=mkMob(type,x,y);m.tag=1;if(elite===2)makeWarden(m);else if(elite)makeElite(m);m.aggro=true;mobs.push(m);return mobs.length},
 mobs:()=>mobs.map(m=>({tag:!!m.tag,boss:!!m.d.boss,type:m.type,x:m.x,y:m.y,hp:m.hp,max:m.max,elite:!!m.elite,phase:m.phase||1,inside:!m.d.fly&&!m.d.boss&&solid(m.x,m.y,Math.max(2,(m.d.r||5)-2))})),
 clearMobs:()=>{mobs=mobs.filter(m=>m.d.boss)},zones:()=>zones.length,
 tick:(sec)=>{const n=Math.round(sec*60);for(let i=0;i<n;i++){enemyStep(1/60);fightTick(1/60)}},
 travel:(gx,gy)=>{
  const goal=(gy>>4)*MW+(gx>>4),start=cell(P),prev=new Int32Array(MW*MH).fill(-2),q=[start];prev[start]=-1;
  for(let k=0;k<q.length&&prev[goal]===-2;k++){const i=q[k];for(const j of [i-1,i+1,i-MW,i+MW])if(prev[j]===-2&&walkTile(j)){prev[j]=i;q.push(j)}}
  if(prev[goal]===-2)return {ok:false,why:'no path'};
  const path=[];for(let i=goal;i>=0;i=prev[i])path.unshift(i);
  let frames=0;
  for(const i of path){
   const tx=(i%MW)*T+8,ty=((i/MW)|0)*T+10;
   for(let f=0;f<240;f++){
    const dx=tx-P.x,dy=ty-P.y;if(Math.abs(dx)<3&&Math.abs(dy)<3)break;
    const ix=Math.abs(dx)>1.5?Math.sign(dx):0,iy=Math.abs(dy)>1.5?Math.sign(dy):0,l=Math.hypot(ix,iy)||1;
    move(P,ix/l*72/60,iy/l*72/60,5);frames++;
    if(f===239)return {ok:false,why:'stuck',at:[P.x|0,P.y|0],tile:[i%MW,(i/MW)|0],frames}
   }
  }
  return {ok:true,frames}
 },places:()=>importantPlaces().map(([n,o])=>({n,x:o.x,y:o.y}))
};
for(const [k,d,lo,hi]of [['sfx',80,0,100],['vol',60,0,100],['night',100,60,100],['ui',100,85,130],['notes',3,3,8]])SET[k]=Number.isFinite(SET[k])?clamp(SET[k],lo,hi):d;
applyUI();
start();coop.startInvite();
if(/^#room=[A-Z2-9]{6}$/i.test(location.hash))raids.kickoff()
}
