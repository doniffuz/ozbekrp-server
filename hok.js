// Hokimiyat: /elon matn, /xazina, /mukofot ism summa (faqat lider)
let last=0;
module.exports=function(p,cmd,arg,h){if(!['/elon','/xazina','/mukofot'].includes(cmd))return false;
const say=t=>h.tell(p,t);
(async()=>{if(p.front!==3||p.jail>Date.now())return say('Faqat hokimiyat xodimi uchun');
if(cmd==='/xazina')return say('Shahar xazinasi: '+(Number(await h.db('GET','xazina'))||0)+' so‘m');
if(cmd==='/elon'){if(!arg)return say('/elon matn');if(Date.now()-last<60000)return say('E‘lon daqiqada bir marta');last=Date.now();return h.players.forEach(o=>o.name&&h.tell(o,'HOKIMIYAT ('+p.name+'): '+arg))}
if(!p.lead)return say('Mukofotni faqat hokim (lider) beradi');
const[name='',raw]=arg.split(' '),sum=Number(raw),o=[...h.players.values()].find(x=>x.name&&x.name.toLowerCase()===name.toLowerCase());
if(!o||o===p)return say('O‘yinchi topilmadi');
if(!Number.isInteger(sum)||sum<1000||sum>50000)return say('/mukofot ism 1000-50000');
if(await h.db('DECRBY','xazina',sum)<0){await h.db('INCRBY','xazina',sum);return say('Xazinada pul yetarli emas')}
if(!require('./pul').change(o,sum,h.tell)){await h.db('INCRBY','xazina',sum);return say('Pul o‘tkazilmadi')}
h.tell(o,'Hokimiyat mukofoti: '+sum+' so‘m');say(o.name+' mukofotlandi')})().catch(()=>say('Baza bilan xato'));return true};
