// O'ZBEK RP sinov serveri. Ishga tushirish: node server.js (kutubxona kerak emas)
const http=require('http'),crypto=require('crypto');
const players=new Map();let next=1;
const ADMIN='Doni_Admin',PASS=process.env.ADMIN_PASS||'',bans=new Map(),tries=new Map();
const base=n=>n.replace(/^(IIB|TTY|HOK)·/,'').toLowerCase();
const tell=(p,sys,extra)=>p.s.write(frame(JSON.stringify({sys,...extra})));
function command(p,text){const[cmd,...rest]=text.trim().split(' '),arg=rest.join(' ');
if(cmd==='/admin'){const t=tries.get(p.ip)||{n:0,at:Date.now()};if(Date.now()-t.at>600000){t.n=0;t.at=Date.now()}
if(t.n>=5)return tell(p,'Juda ko‘p urinish. 10 daqiqa kuting.');
if(PASS&&arg===PASS&&p.state&&base(p.state.n)===ADMIN.toLowerCase()){p.admin=true;return tell(p,'Admin: /e matn, /kick ism')}
t.n++;tries.set(p.ip,t);return tell(p,'Ism yoki parol noto‘g‘ri')}
if(require('./frak')(p,cmd,arg,{db,tell,players}))return;
if(require('./iib')(p,cmd,arg,{tell,players}))return;if(require('./tib')(p,cmd,arg,{tell,players}))return;if(require('./hok')(p,cmd,arg,{db,tell,players}))return;
if(!p.admin)return tell(p,'Ruxsat yo‘q');
if(cmd==='/e'&&arg)return players.forEach(o=>tell(o,'E‘LON: '+arg));
if(cmd==='/kick'){for(const[id,o]of players)if(o!==p&&o.state&&base(o.state.n)===base(arg)){bans.set(o.ip,Date.now()+600000);tell(o,'Siz 10 daqiqaga chiqarildingiz',{kick:1});o.s.end();players.delete(id);return tell(p,arg+' chiqarildi')}
return tell(p,'O‘yinchi topilmadi')}
tell(p,'Noma‘lum buyruq')}
const srv=http.createServer((q,r)=>r.end('OzbekRP server ishlayapti. Oyinchilar: '+players.size));
function frame(text){const d=Buffer.from(text),n=d.length;let h;
if(n<126)h=Buffer.from([0x81,n]);else if(n<65536){h=Buffer.from([0x81,126,0,0]);h.writeUInt16BE(n,2)}else{h=Buffer.alloc(10);h[0]=0x81;h[1]=127;h.writeBigUInt64BE(BigInt(n),2)}
return Buffer.concat([h,d])}
function clean(m){const num=v=>Number.isFinite(v)&&Math.abs(v)<200?v:0;
return{msg:String(m.msg||'').slice(0,60),mid:+m.mid||0,n:String(m.n||'O‘yinchi').slice(0,14),c:[0,1,2].includes(m.c)?m.c:0,x:num(m.x),z:num(m.z),h:num(m.h),car:Number.isInteger(m.car)&&m.car>=0&&m.car<0x1000000?m.car:-1}}
srv.on('upgrade',(req,s)=>{const key=req.headers['sec-websocket-key'];const ip=String(req.headers['x-forwarded-for']||s.remoteAddress).split(',')[0];
if(!key||players.size>=30||bans.get(ip)>Date.now())return s.destroy();
s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');
const id=next++,p={s,ip,admin:false,state:null,seen:Date.now()};players.set(id,p);let buf=Buffer.alloc(0);
const drop=()=>{players.delete(id);s.destroy()};
s.on('data',d=>{buf=Buffer.concat([buf,d]);
while(buf.length>=6){let n=buf[1]&127,o=2;if(n===127||!(buf[1]&128))return drop();if(n===126){n=buf.readUInt16BE(2);o=4}
if(n>1000)return drop();if(buf.length<o+4+n)return;
const mask=buf.subarray(o,o+4),data=Buffer.from(buf.subarray(o+4,o+4+n)),op=buf[0]&15;for(let i=0;i<n;i++)data[i]^=mask[i&3];buf=buf.subarray(o+4+n);
if(op===8)return drop();if(op===1)try{const m=JSON.parse(data);p.seen=Date.now();if(typeof m.cmd==='string'){command(p,m.cmd.slice(0,80));continue}
p.state=clean(m);if(p.jail>Date.now())Object.assign(p.state,{x:80,z:80,car:-1});if(!p.admin&&base(p.state.n)===ADMIN.toLowerCase()&&m.cmd===undefined)p.state.guest=1}catch(e){}}});
s.on('close',drop);s.on('error',drop)});
setInterval(()=>{for(const[id,p]of players)if(Date.now()-p.seen>15000){players.delete(id);p.s.destroy()}
for(const[id,p]of players)p.s.write(frame(JSON.stringify([...players].filter(([i,o])=>i!==id&&o.state).map(([i,o])=>({id:i,...o.state,n:o.state.guest&&!o.admin?'Mehmon':o.state.n,a:o.admin?1:0})))))},100);
srv.listen(process.env.PORT||8080,()=>console.log('Server tayyor, port '+(process.env.PORT||8080)));
