// IIB: /jarima ism summa (yaqin turgan o'yinchiga)
const last=new Map();
module.exports=function(p,cmd,arg,h){if(cmd==='/qamoq'||cmd==='/ozod'){jail(p,cmd,arg,h);return true}if(cmd!=='/jarima')return false;
const say=t=>{h.tell(p,t);return true},[name='',raw]=arg.split(' '),sum=Number(raw);
if(p.front!==1)return say('Faqat IIB xodimi jarima yozadi');
const o=[...h.players.values()].find(x=>x.name&&x.name.toLowerCase()===name.toLowerCase());
if(!o||o===p||!o.state||!p.state)return say('O‘yinchi topilmadi');
if(!Number.isInteger(sum)||sum<1000||sum>50000)return say('/jarima ism 1000-50000');
if(Math.hypot(o.state.x-p.state.x,o.state.z-p.state.z)>12)return say('Unga yaqinroq boring');
const key=p.name+'>'+o.name;if(Date.now()-(last.get(key)||0)<300000)return say('Unga 5 daqiqada bir marta yoziladi');last.set(key,Date.now());
require('./pul').fine(o,sum,h.tell);h.tell(o,'IIB xodimi '+p.name+' jarima yozdi: '+sum+' so‘m',{fine:sum});return say(o.name+' ga jarima yozildi')};

// /qamoq ism daqiqa, /ozod ism. Bazada: jail:ism = tugash vaqti
async function jail(p,cmd,arg,h){const say=t=>h.tell(p,t),[name='',raw]=arg.split(' '),min=Number(raw);
if(p.front!==1||p.jail>Date.now())return say('Faqat ozodlikdagi IIB xodimi uchun');
const o=[...h.players.values()].find(x=>x.name&&x.name.toLowerCase()===name.toLowerCase());
if(!o||o===p)return say('O‘yinchi topilmadi');
const key='jail:'+o.name.toLowerCase();
try{if(cmd==='/ozod'){if(!(o.jail>Date.now()))return say('U qamoqda emas');await h.db('DEL',key);o.jail=0;h.tell(o,'Siz ozod qilindingiz',{jail:0});return say(o.name+' ozod qilindi')}
if(!Number.isInteger(min)||min<1||min>10)return say('/qamoq ism 1-10');
if(o.jail>Date.now())return say('U allaqachon qamoqda');
if(!o.state||!p.state||Math.hypot(o.state.x-p.state.x,o.state.z-p.state.z)>12)return say('Unga yaqinroq boring');
const until=Date.now()+min*60000;await h.db('SET',key,until,'EX',min*60);o.jail=until;
h.tell(o,'IIB xodimi '+p.name+' sizni '+min+' daqiqaga qamadi',{jail:min*60});say(o.name+' qamoqqa olindi')}catch(e){say('Baza bilan xato')}}
module.exports.load=(p,h)=>h.db('GET','jail:'+p.name.toLowerCase()).then(v=>{const s=Math.ceil((v-Date.now())/1000);if(s>0){p.jail=Number(v);h.tell(p,'Qamoq muddati davom etyapti',{jail:s})}}).catch(()=>{});
