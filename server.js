// O'ZBEK RP sinov serveri. Ishga tushirish: node server.js (kutubxona kerak emas)
const http=require('http'),crypto=require('crypto');
const players=new Map();let next=1;
const srv=http.createServer((q,r)=>r.end('OzbekRP server ishlayapti. Oyinchilar: '+players.size));
function frame(text){const d=Buffer.from(text),n=d.length;let h;
if(n<126)h=Buffer.from([0x81,n]);else if(n<65536){h=Buffer.from([0x81,126,0,0]);h.writeUInt16BE(n,2)}else{h=Buffer.alloc(10);h[0]=0x81;h[1]=127;h.writeBigUInt64BE(BigInt(n),2)}
return Buffer.concat([h,d])}
function clean(m){const num=v=>Number.isFinite(v)&&Math.abs(v)<200?v:0;
return{msg:String(m.msg||'').slice(0,60),mid:+m.mid||0,n:String(m.n||'O‘yinchi').slice(0,14),c:[0,1,2].includes(m.c)?m.c:0,x:num(m.x),z:num(m.z),h:num(m.h),car:Number.isInteger(m.car)&&m.car>=0&&m.car<0x1000000?m.car:-1}}
srv.on('upgrade',(req,s)=>{const key=req.headers['sec-websocket-key'];if(!key||players.size>=30)return s.destroy();
s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');
const id=next++,p={s,state:null,seen:Date.now()};players.set(id,p);let buf=Buffer.alloc(0);
const drop=()=>{players.delete(id);s.destroy()};
s.on('data',d=>{buf=Buffer.concat([buf,d]);
while(buf.length>=6){let n=buf[1]&127,o=2;if(n===127||!(buf[1]&128))return drop();if(n===126){n=buf.readUInt16BE(2);o=4}
if(n>1000)return drop();if(buf.length<o+4+n)return;
const mask=buf.subarray(o,o+4),data=Buffer.from(buf.subarray(o+4,o+4+n)),op=buf[0]&15;for(let i=0;i<n;i++)data[i]^=mask[i&3];buf=buf.subarray(o+4+n);
if(op===8)return drop();if(op===1)try{p.state=clean(JSON.parse(data));p.seen=Date.now()}catch(e){}}});
s.on('close',drop);s.on('error',drop)});
setInterval(()=>{for(const[id,p]of players)if(Date.now()-p.seen>15000){players.delete(id);p.s.destroy()}
for(const[id,p]of players)p.s.write(frame(JSON.stringify([...players].filter(([i,o])=>i!==id&&o.state).map(([i,o])=>({id:i,...o.state})))))},100);
srv.listen(process.env.PORT||8080,()=>console.log('Server tayyor, port '+(process.env.PORT||8080)));
