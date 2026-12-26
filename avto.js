// Avtosalon: narx va egalik faqat serverda. Bazada: avto:ism = "id,id|tanlangan", narx = {id:summa}
const pul=require('./pul');
const CARS={tico:['Daewoo Tico',50000],matiz:['Chevrolet Matiz',60000],damas:['Damas',70000],nexia:['Nexia 3',90000],cobalt:['Cobalt',120000],
gentra:['Gentra',150000],tracker:['Tracker',200000],malibu:['Malibu 2',300000],tahoe:['Tahoe',400000],g63:['Mercedes G63',500000]};
let prices=null;
async function load(h){if(!prices){const v=await h.db('GET','narx2');prices=v?JSON.parse(v):{}}}
const price=id=>prices[id]||CARS[id][1];
async function own(p,h){const[a='',sel='']=String(await h.db('GET','avto:'+p.name.toLowerCase())||'').split('|');return{own:a.split(',').filter(id=>CARS[id]),sel}}
function send(p,d,h,text){h.tell(p,text||'',{dealer:{list:Object.keys(CARS).map(id=>[id,CARS[id][0],price(id)]),own:d.own,sel:d.sel}})}
async function run(p,m,h){await load(h);const d=await own(p,h),id=String(m.id||''),key='avto:'+p.name.toLowerCase();
const save=()=>h.db('SET',key,d.own.join(',')+'|'+d.sel);
if(!Object.prototype.hasOwnProperty.call(CARS,id))return send(p,d,h);
if(m.do==='buy'){if(d.own.includes(id))return send(p,d,h,'Bu mashina sizda bor');if(!await require('./rp').has(p,h))return send(p,d,h,'Avval avtoshkolada guvohnoma oling');
const have=pul.balance(p);
if(have===undefined)return send(p,d,h,'Balans hali yuklanmadi, qayta urinib ko‘ring');
if(have<price(id))return send(p,d,h,'Pul yetarli emas');
const cost=price(id);pul.change(p,-cost,h.tell);d.own.push(id);d.sel=id;
try{await save()}catch(e){pul.change(p,cost,h.tell);throw e}const r=await require('./rp').plates(p,[id],h).catch(()=>({}));
return send(p,d,h,CARS[id][0]+' sotib olindi!'+(r[id]?' Raqami: '+r[id]:''))}
if(m.do==='sel'&&d.own.includes(id)){d.sel=id;await save()}
send(p,d,h)}
module.exports=function(p,m,h){if(p.avto)return;p.avto=true;run(p,m||{},h).catch(e=>{console.log('Salon xatosi:',e.message);h.tell(p,'Baza bilan xato')}).finally(()=>p.avto=false)};
// admin: /narx id summa
module.exports.setPrice=async function(p,arg,h){const[id,sum]=arg.split(' '),n=Number(sum);
if(!Object.prototype.hasOwnProperty.call(CARS,id)||!Number.isInteger(n)||n<1000||n>999999)return h.tell(p,'/narx id summa. id: '+Object.keys(CARS).join(', '));
try{await load(h);const next={...prices,[id]:n};await h.db('SET','narx2',JSON.stringify(next));prices=next;h.tell(p,CARS[id][0]+': '+n+' so‘m')}catch(e){h.tell(p,'Baza bilan xato')}};
