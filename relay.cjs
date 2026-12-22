'use strict';
const http=require('node:http'), {WebSocketServer}=require('./vendor/ws/index.js'),{spawn}=require('node:child_process');
const local=process.argv.includes('--local');
const site='https://xcodevoid.github.io/wildmoor/';
const server=http.createServer((req,res)=>{res.writeHead(404);res.end()});
const sessions=new Map(),wss=new WebSocketServer({server,path:'/play',maxPayload:512*1024,perMessageDeflate:false});
function post(s,d){if(s.readyState===1&&s.bufferedAmount<1024*1024)s.send(JSON.stringify(d))}
function detach(s,k){
 if(!s.peers.delete(k))return;
 const o=sessions.get(k);if(o){o.peers.delete(s.key);post(o,{cmd:'drop',key:s.key})}
}
wss.on('connection',(s,req)=>{
 if(!(local?/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(req.headers.origin):req.headers.origin===new URL(site).origin)||sessions.size>=10){s.close();return}
 s.peers=new Set();s.ok=true;s.on('pong',()=>s.ok=true);s.on('error',()=>s.terminate());
 s.on('message',raw=>{
  let d;try{d=JSON.parse(raw)}catch{return s.close()}
  if(!d||typeof d!=='object')return;
  if(!s.key){
   if(d.cmd!=='register'||typeof d.id!=='string'||!/^wm-player-[A-Z2-9]{18}$|^wildmoor-v1-[A-Z2-9]{10}$/.test(d.id)||sessions.has(d.id))return s.close();
   s.key=d.id;sessions.set(s.key,s);post(s,{cmd:'registered'});return
  }
  const target=sessions.get(d.key);
  if(d.cmd==='link'){
   if(!target||target===s||!d.key.startsWith('wildmoor-v1-')||s.peers.size>0||target.peers.size>=4)return post(s,{cmd:'error',type:'peer-unavailable'});
   s.peers.add(target.key);target.peers.add(s.key);
   post(target,{cmd:'incoming',key:s.key});post(s,{cmd:'linked',key:target.key});return
  }
  if(!target||!s.peers.has(d.key))return;
  if(d.cmd==='drop')detach(s,d.key);
  if(d.cmd==='data')post(target,{cmd:'data',key:s.key,data:d.data})
 });
 s.on('close',()=>{for(const key of s.peers)detach(s,key);sessions.delete(s.key)})
});
setInterval(()=>{for(const ws of wss.clients){if(!ws.ok||!ws.key)ws.terminate();else{ws.ok=false;ws.ping()}}},20000).unref();
server.on('error',err=>{console.error(err.code==='EADDRINUSE'?'A bridge is already running. Use its link, or close it before starting another.':err.message);process.exit(1)});
server.listen(8791,'127.0.0.1',()=>{
 if(local){console.log('Local test bridge ready');return}
 const tunnel=spawn('cloudflared',['tunnel','--no-autoupdate','--protocol','http2','--url','http://127.0.0.1:8791']);
 console.log('Wildmoor  /  Online co-op\nStarting a temporary Cloudflare Quick Tunnel for this session…');
 let ready=false,domain='',shown=false,log='';
 const stop=()=>{tunnel.kill();process.exit()};
 const timeout=setTimeout(()=>{
  if(!shown){console.error('The bridge could not connect. Check your internet connection and try again.');tunnel.kill();process.exit(1)}
 },60000);
 tunnel.stderr.on('data',data=>{
  log=(log+data.toString()).slice(-12000);
  const match=log.match(/https:\/\/([a-z0-9-]+\.trycloudflare\.com)/);
  if(match)domain=match[1];
  if(/Registered tunnel connection/i.test(log))ready=true;
  if(!ready||!domain||shown)return;
  shown=true;clearTimeout(timeout);
  const link=site+'#relay='+domain;
  console.log('\nOpen '+link+'\nChoose Host, then Copy invite. Share the full link privately.\nKeep the host tab active and this window open.\nPress Control+C to end the session.\n');
  if(process.argv.includes('--open')){
   const launch=process.platform==='darwin'?['open',link]:process.platform==='win32'?['rundll32.exe','url.dll,FileProtocolHandler',link]:['xdg-open',link];
   setTimeout(()=>spawn(launch[0],launch.slice(1),{stdio:'ignore'}).on('error',()=>console.log('Open the address above in your browser.')),2300)
  }
 });
 tunnel.on('error',()=>{console.log('Install cloudflared and try again.');process.exit(1)});
 tunnel.on('exit',()=>{console.log('The bridge closed.');process.exit(1)});
 for(const sig of ['SIGINT','SIGTERM','SIGHUP'])process.on(sig,stop);
});
