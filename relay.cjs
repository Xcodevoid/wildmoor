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
server.listen(8791,'127.0.0.1',()=>{
 if(local){console.log('Local test bridge ready');return}
 const tunnel=spawn('cloudflared',['tunnel','--no-autoupdate','--url','http://127.0.0.1:8791']);
 console.log('Starting an optional temporary Cloudflare Quick Tunnel for your party…');
 tunnel.stderr.on('data',data=>{
  const match=data.toString().match(/https:\/\/([a-z0-9-]+\.trycloudflare\.com)/);
  if(match)console.log('\nOpen '+site+'#relay='+match[1]+'\nHost your island there, then use Copy invite. Keep this window open.\nPress Ctrl+C when finished.')
 });
 tunnel.on('error',()=>{console.log('Install cloudflared and try again.');process.exit(1)});
 tunnel.on('exit',()=>process.exit());
 process.on('SIGINT',()=>{tunnel.kill();process.exit()});
});
