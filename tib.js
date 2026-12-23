// Tez yordam: /davola ism (yaqindagi o'yinchi), /103 (chaqiruv)
const last=new Map();
module.exports=function(p,cmd,arg,h){if(cmd!=='/davola'&&cmd!=='/103')return false;
const say=t=>{h.tell(p,t);return true},wait=(k,ms)=>{if(Date.now()-(last.get(k)||0)<ms)return true;last.set(k,Date.now())};
if(p.jail>Date.now())return say('Qamoqda bu buyruq ishlamaydi');
if(cmd==='/103'){if(!p.state)return say('Avval o‘yinga kiring');
const medics=[...h.players.values()].filter(o=>o!==p&&o.front===2);if(!medics.length)return say('Hozir onlayn tez yordam yo‘q');
if(wait('103:'+p.name,60000))return say('Bir daqiqadan keyin qayta chaqiring');
medics.forEach(o=>h.tell(o,'103 chaqiruv: '+p.name+'. Yo‘l xaritada ko‘rsatildi',{call:{name:p.name,x:p.state.x,z:p.state.z}}));return say('Tez yordam chaqirildi')}
if(p.front!==2)return say('Faqat tez yordam xodimi davolaydi');
const o=[...h.players.values()].find(x=>x.name&&x.name.toLowerCase()===arg.trim().toLowerCase());
if(!o||o===p||!o.state||!p.state)return say('O‘yinchi topilmadi');
if(Math.hypot(o.state.x-p.state.x,o.state.z-p.state.z)>12)return say('Unga yaqinroq boring');
if(wait(p.name+'>'+o.name,30000))return say('30 soniyadan keyin qayta davolang');
h.tell(o,'Tez yordam xodimi '+p.name+' sizni davoladi',{heal:50});return say(o.name+' davolandi')};
