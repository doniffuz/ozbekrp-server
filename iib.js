// IIB: /jarima ism summa (yaqin turgan o'yinchiga)
const last=new Map();
module.exports=function(p,cmd,arg,h){if(cmd!=='/jarima')return false;
const say=t=>{h.tell(p,t);return true},[name='',raw]=arg.split(' '),sum=Number(raw);
if(p.front!==1)return say('Faqat IIB xodimi jarima yozadi');
const o=[...h.players.values()].find(x=>x.name&&x.name.toLowerCase()===name.toLowerCase());
if(!o||o===p||!o.state||!p.state)return say('O‘yinchi topilmadi');
if(!Number.isInteger(sum)||sum<1000||sum>50000)return say('/jarima ism 1000-50000');
if(Math.hypot(o.state.x-p.state.x,o.state.z-p.state.z)>12)return say('Unga yaqinroq boring');
const key=p.name+'>'+o.name;if(Date.now()-(last.get(key)||0)<300000)return say('Unga 5 daqiqada bir marta yoziladi');last.set(key,Date.now());
require('./pul').change(o,-sum,h.tell);h.tell(o,'IIB xodimi '+p.name+' jarima yozdi: '+sum+' so‘m',{fine:sum});return say(o.name+' ga jarima yozildi')};
