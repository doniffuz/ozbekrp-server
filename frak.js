// Frontlar va liderlar. Bazada: front:ism = "1" yoki "1L" (lider)
const TAGS=['','IIB·','TTY·','HOK·'],NAMES=['Fuqaro','IIB','Tez yordam','Hokimiyat'];
function set(o,front,lead,h,text){o.front=front;o.lead=lead;h.tell(o,text||'Front: '+NAMES[front]+(lead?' (lider)':''),{front})}
async function save(o,front,lead,h,text){await h.db('SET','front:'+o.name.toLowerCase(),front+(lead?'L':''));set(o,front,lead,h,text)}
module.exports=function(p,cmd,arg,h){if(!['/lider','/qabul','/boshat'].includes(cmd))return false;
const words=arg.split(' '),name=(words[0]||'').toLowerCase(),o=[...h.players.values()].find(x=>x.name&&x.name.toLowerCase()===name);
const say=t=>h.tell(p,t);
(async()=>{if(cmd==='/lider'){const f=Number(words[1]);if(!p.admin)return say('Ruxsat yo‘q');if(!o||![0,1,2,3].includes(f))return say('/lider ism 0-3 (o‘yinchi onlayn bo‘lsin)');await save(o,f,f>0,h);return say('Bajarildi')}
if(!p.lead)return say('Siz lider emassiz');if(!o||o===p)return say('O‘yinchi topilmadi');
if(cmd==='/qabul'){if(o.front)return say('U allaqachon frontda');await save(o,p.front,false,h)}
else{if(o.front!==p.front||o.lead)return say('Uni bo‘shata olmaysiz');await save(o,0,false,h)}
say('Bajarildi')})().catch(()=>say('Baza bilan xato'));return true};
module.exports.TAGS=TAGS;
module.exports.load=(p,h)=>h.db('GET','front:'+p.name.toLowerCase()).then(v=>{if(v)set(p,parseInt(v)||0,String(v).endsWith('L'),h)}).catch(()=>{});
