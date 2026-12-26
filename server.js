// O'ZBEK RP sinov serveri. Ishga tushirish: node server.js (kutubxona kerak emas)
const http=require('http'),crypto=require('crypto');
const players=new Map();let next=1;
const ADMIN='Doni_Admin',bans=new Map(),tries=new Map();
const base=n=>n.replace(/^(IIB|TTY|HOK)·/,'').toLowerCase();
const tell=(p,sys,extra)=>p.s.write(frame(JSON.stringify({sys,...extra})));
async function db(...c){const r=await fetch(process.env.UPSTASH_REDIS_REST_URL,{method:'POST',headers:{Authorization:'Bearer '+process.env.UPSTASH_REDIS_REST_TOKEN},body:JSON.stringify(c)});const j=await r.json();if(j.error)throw Error(j.error);return j.result}
const hash=(pw,salt)=>crypto.scryptSync(pw,salt,32).toString('hex');
async function auth(p,n,pw,reg){n=String(n||'').trim();pw=String(pw||'');const no=t=>tell(p,t,{auth:0});
if(n.length>24||!/^[A-Z][a-z]+_[A-Z][a-z]+$/.test(n))return no('Nik Ism_Familya ko‘rinishida bo‘lsin. Masalan: Ali_Valiyev');
if(pw.length<6||pw.length>40)return no('Parol kamida 6 belgi bo‘lsin');
const t=tries.get(p.ip)||{n:0,at:Date.now()};if(Date.now()-t.at>600000){t.n=0;t.at=Date.now()}
if(t.n>=5)return no('Juda ko‘p urinish. 10 daqiqa kuting.');
const fail=()=>{t.n++;tries.set(p.ip,t);no('Parol noto‘g‘ri')};let msg='Xush kelibsiz!';
if(n.toLowerCase()===ADMIN.toLowerCase()){if(hash(pw,'uzmp-admin')!=='045090e99a38dc532618d73abab7e1d1a5e3f0db07e1a2b3e3ac57fd8b169dfa')return fail();p.admin=true;msg='Admin: /e matn, /kick ism'}
else{const key='acc:'+n.toLowerCase();let saved=await db('GET',key);
if(reg===false&&!saved)return no('Bunday akkaunt yo‘q. Ro‘yxatdan o‘ting');if(reg===true&&saved)return no('Bu ism band. Kirish bo‘limidan kiring');if(!saved){const salt=crypto.randomBytes(16).toString('hex');if(await db('SET',key,salt+':'+hash(pw,salt),'NX')!=='OK')return no('Qayta urinib ko‘ring');await db('SET','pul:'+n.toLowerCase(),5000,'NX');msg='Akkaunt yaratildi. Bonus: 5000 so‘m. Parolni eslab qoling!'}
else{const[salt,h]=saved.split(':');if(hash(pw,salt)!==h)return fail()}}
for(const[id,o]of players)if(o!==p&&o.name&&o.name.toLowerCase()===n.toLowerCase()){players.delete(id);tell(o,'Akkauntga boshqa joydan kirildi',{kick:1});o.s.end()}
p.name=n;p.seen=Date.now();require('./frak').load(p,{db,tell});tell(p,msg,{auth:1});require('./iib').load(p,{db,tell})}
function command(p,text){const[cmd,...rest]=text.trim().split(' '),arg=rest.join(' ');
if(require('./frak')(p,cmd,arg,{db,tell,players}))return;
if(require('./iib')(p,cmd,arg,{tell,players}))return;if(require('./tib')(p,cmd,arg,{tell,players}))return;if(require('./hok')(p,cmd,arg,{db,tell,players}))return;
if(require('./rp')(p,cmd,arg,{db,tell,players}))return;
if(!p.admin)return tell(p,'Ruxsat yo‘q');
if(cmd==='/pul'){const[who='',sum]=arg.split(' '),n=Number(sum);if(!Number.isInteger(n)||!n||Math.abs(n)>1e7)return tell(p,'/pul Ism_Familya summa');return require('./pul').give(who,n,{db,tell,players}).then(t=>tell(p,t)).catch(()=>tell(p,'Baza bilan xato'))}
if(cmd==='/narx')return require('./avto').setPrice(p,arg,{db,tell});
if(cmd==='/e'&&arg)return players.forEach(o=>tell(o,'E‘LON: '+arg));
if(cmd==='/kick'){for(const[id,o]of players)if(o!==p&&o.name&&o.name.toLowerCase()===arg.toLowerCase()){bans.set(o.ip,Date.now()+600000);tell(o,'Siz 10 daqiqaga chiqarildingiz',{kick:1});o.s.end();players.delete(id);return tell(p,arg+' chiqarildi')}
return tell(p,'O‘yinchi topilmadi')}
tell(p,'Noma‘lum buyruq')}
const srv=http.createServer((q,r)=>r.end('OzbekRP server ishlayapti. Oyinchilar: '+players.size));
function frame(text){const d=Buffer.from(text),n=d.length;let h;
if(n<126)h=Buffer.from([0x81,n]);else if(n<65536){h=Buffer.from([0x81,126,0,0]);h.writeUInt16BE(n,2)}else{h=Buffer.alloc(10);h[0]=0x81;h[1]=127;h.writeBigUInt64BE(BigInt(n),2)}
return Buffer.concat([h,d])}
function clean(m){const num=v=>Number.isFinite(v)&&Math.abs(v)<200?v:0;
return{msg:String(m.msg||'').slice(0,60),mid:+m.mid||0,n:String(m.n||'O‘yinchi').slice(0,24),c:[0,1,2].includes(m.c)?m.c:0,x:num(m.x),z:num(m.z),h:num(m.h),car:Number.isInteger(m.car)&&m.car>=0&&m.car<0x1000000?m.car:-1}}
srv.on('upgrade',(req,s)=>{const key=req.headers['sec-websocket-key'];const ip=String(req.headers['cf-connecting-ip']||s.remoteAddress);
if(!key||players.size>=MAX||bans.get(ip)>Date.now())return s.destroy();
s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');
const id=next++,p={s,ip,admin:false,state:null,seen:Date.now()};players.set(id,p);let buf=Buffer.alloc(0);
const drop=()=>{players.delete(id);s.destroy()};
s.on('data',d=>{buf=Buffer.concat([buf,d]);
while(buf.length>=6){let n=buf[1]&127,o=2;if(n===127||!(buf[1]&128))return drop();if(n===126){n=buf.readUInt16BE(2);o=4}
if(n>1000)return drop();if(buf.length<o+4+n)return;
const mask=buf.subarray(o,o+4),data=Buffer.from(buf.subarray(o+4,o+4+n)),op=buf[0]&15;for(let i=0;i<n;i++)data[i]^=mask[i&3];buf=buf.subarray(o+4+n);
if(op===8)return drop();if(op===1)try{const m=JSON.parse(data);p.seen=Date.now();
if(m.auth){if(!p.name&&!p.busy){p.busy=true;auth(p,m.auth.n,m.auth.pw,m.auth.reg).catch(e=>{console.log('Baza xatosi:',e.message);tell(p,'Baza bilan xato. Keyinroq urinib ko‘ring',{auth:0})}).finally(()=>p.busy=false)}continue}
if(!p.name)continue;if(m.bal!==undefined||m.pay!==undefined){require('./pul').msg(p,m,{db,tell});continue}if(m.avto){require('./avto')(p,m.avto,{db,tell});continue}if(typeof m.cmd==='string'){command(p,m.cmd.slice(0,80));continue}
p.state=clean(m);if(p.jail>Date.now())Object.assign(p.state,{x:80,z:80,car:-1});const tag=require('./frak').TAGS[p.front||0];p.state.n=tag+p.name.slice(0,24-tag.length)}catch(e){}}});
s.on('close',drop);s.on('error',drop)});
// Faqat yaqindagi (150 m) eng ko'pi bilan 30 ta o'yinchi yuboriladi.
const MAX=100,R=150,N=30;
function near(id,p){const me=p.state||{x:0,z:0};return[...players].filter(([i,o])=>i!==id&&o.state).map(([i,o])=>[Math.hypot(o.state.x-me.x,o.state.z-me.z),i,o]).filter(v=>v[0]<R).sort((a,b)=>a[0]-b[0]).slice(0,N).map(([,i,o])=>({id:i,...o.state,a:o.admin?1:0}))}
setInterval(()=>{for(const[id,p]of players)if(Date.now()-p.seen>15000){players.delete(id);p.s.destroy()}
for(const[id,p]of players)if(p.name)p.s.write(frame(JSON.stringify(near(id,p))))},100);
srv.listen(process.env.PORT||8080,()=>console.log('Server tayyor, port '+(process.env.PORT||8080)));
