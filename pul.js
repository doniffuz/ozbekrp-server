// Pul bazada saqlanadi: pul:ism
const cache=new Map(),dirty=new Set();let db;
const key=p=>p.name.toLowerCase();
function change(p,n,tell){if(!cache.has(key(p)))return;const v=Math.max(0,cache.get(key(p))+n);const d=v-cache.get(key(p));cache.set(key(p),v);dirty.add(key(p));tell(p,'',{money:v});return d}
async function msg(p,m,h){db=h.db;if(!p.name)return;const k=key(p);
if(m.bal!==undefined){try{if(!cache.has(k)){const v=await db('GET','pul:'+k);if(!cache.has(k)){cache.set(k,v===null?Math.min(200000,Math.max(0,Math.floor(m.bal)||0)):Number(v));dirty.add(k)}}h.tell(p,'',{money:cache.get(k)})}catch(e){h.tell(p,'Pulni bazadan o‘qib bo‘lmadi')}return}
const n=m.pay;if(!Number.isInteger(n))return;
if(n>0){if(!p.since||Date.now()-p.since>600000){p.since=Date.now();p.got=0}if(n>40000||p.got+n>300000)return change(p,0,h.tell);p.got+=n}
change(p,n,h.tell)}
setInterval(()=>{for(const k of dirty){dirty.delete(k);db('SET','pul:'+k,cache.get(k)).catch(()=>dirty.add(k))}},5000);
// jarima puli shahar xazinasiga tushadi
function fine(p,n,tell){const got=-change(p,-n,tell);if(got>0)db('INCRBY','xazina',got).catch(()=>{})}
const balance=p=>cache.get(key(p));
// admin: o'yinchiga pul berish (o'yinda bo'lmasa ham)
async function give(who,n,h){db=h.db;const k=who.toLowerCase();if(!await db('GET','acc:'+k)&&k!=='doni_admin')return'Bunday akkaunt yo‘q';
if(!cache.has(k)){const v=await db('GET','pul:'+k);if(!cache.has(k))cache.set(k,Number(v)||0)}
const v=Math.max(0,cache.get(k)+n);cache.set(k,v);dirty.add(k);
for(const o of h.players.values())if(o.name&&o.name.toLowerCase()===k)h.tell(o,'Admin balansingizni o‘zgartirdi: '+n+' so‘m',{money:v});
return who+' balansi: '+v+' so‘m'}
module.exports={msg,change,fine,balance,give};
