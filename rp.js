// RP: haydovchilik guvohnomasi, davlat raqami, IIB tekshiruvi. Bazada: guv:ism, raqam:ism = {mashina:raqam}
const pul=require('./pul'),crypto=require('crypto');
const NARX=100000,key=(k,p)=>k+':'+p.name.toLowerCase();
const has=async(p,h)=>!!(await h.db('GET',key('guv',p)));
const L=()=>String.fromCharCode(65+crypto.randomInt(26));
async function plates(p,cars,h){const all=JSON.parse(await h.db('GET',key('raqam',p))||'{}');let added=false;
for(const id of cars){if(all[id])continue;
for(let i=0;i<20&&!all[id];i++){const n='01 '+L()+' '+crypto.randomInt(100,1000)+' '+L()+L();if(await h.db('SET','plate:'+n,p.name,'NX')==='OK'){all[id]=n;added=true}}}
if(added)await h.db('SET',key('raqam',p),JSON.stringify(all));return all}
const owned=async(p,h)=>{const[a='',sel='']=String(await h.db('GET',key('avto',p))||'').split('|');return{cars:a.split(',').filter(Boolean),sel}};
async function run(p,cmd,arg,h){const say=t=>h.tell(p,t);
if(cmd==='/shkola')return require('./shkola')(p,arg,h);
if(cmd==='/hujjat'){const o=await owned(p,h),r=await plates(p,o.cars,h);
return say('Guvohnoma: '+(await has(p,h)?'BOR':'YO‘Q (avtoshkolaga boring)')+'. Mashinalar: '+(o.cars.map(id=>id+' '+r[id]).join(', ')||'yo‘q'))}
// /tekshir ism
if(p.front!==1||p.jail>Date.now())return say('Faqat ozodlikdagi IIB xodimi uchun');
const o=[...h.players.values()].find(x=>x.name&&x.name.toLowerCase()===arg.trim().toLowerCase());
if(!o||o===p||!o.state||!p.state)return say('O‘yinchi topilmadi. /tekshir ism');
if(Math.hypot(o.state.x-p.state.x,o.state.z-p.state.z)>12)return say('Unga yaqinroq boring');
const c=await owned(o,h),r=await plates(o,c.cars,h),g=await has(o,h);
h.tell(o,'IIB xodimi '+p.name+' hujjatlaringizni tekshirdi');
say(o.name+': guvohnoma '+(g?'BOR (B)':'YO‘Q')+', '+(o.state.car>=0?'mashinada':'piyoda')+', tanlangan mashinasi: '+(c.sel?c.sel+' '+r[c.sel]:'yo‘q'))}
module.exports=function(p,cmd,arg,h){if(!['/shkola','/hujjat','/tekshir'].includes(cmd))return false;
if(p.rp)return true;p.rp=true;run(p,cmd,arg,h).catch(e=>{console.log('RP xatosi:',e.message);h.tell(p,'Baza bilan xato')}).finally(()=>p.rp=false);return true};
module.exports.has=has;module.exports.plates=plates;
