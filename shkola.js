// Avtoshkola: nazariy test (xatosiz) va amaliy imtihon nuqtalari
const pul=require('./pul'),NARX=100000,YOL=[[60,60],[60,0],[0,0],[0,60],[36,60]];
const SAVOL=[['Qizil chiroqda nima qilinadi?',['Tez o‘tib ketiladi','To‘xtaladi','Signal chalinadi'],2],
['O‘tish joyida piyoda bo‘lsa?',['Signal chalinadi','Aylanib o‘tiladi','Yo‘l beriladi'],3],
['Xavfsizlik kamari qachon taqiladi?',['Har doim','Faqat trassada','IIB ko‘rinsa'],1],
['Spirtli ichimlik ichib rulga o‘tirish mumkinmi?',['Sekin yursa mumkin','Mumkin emas','Kechasi mumkin'],2],
['Sirena yoqqan tez yordam kelsa?',['Yo‘l beraman','Quvib o‘taman','Yo‘limda davom etaman'],1]];
module.exports=async function(p,arg,h){const[a,raw]=arg.split(' '),n=Number(raw),key='guv:'+p.name.toLowerCase();
const send=(d,t)=>h.tell(p,t||'',{shkola:d}),ask=()=>send({i:p.test,q:SAVOL[p.test][0],v:SAVOL[p.test][1]});
const fail=(min,t)=>{p.test=p.exam=undefined;p.retry=Date.now()+min*60000;send({stop:1},t)};
if(await h.db('GET',key))return send({guv:true,stop:1});
if(a==='info')return send({guv:false});
if(a==='test'){if(p.retry>Date.now())return send({stop:1},'Qayta topshirish: '+Math.ceil((p.retry-Date.now())/60000)+' daqiqadan keyin');
if(!(pul.balance(p)>=NARX))return send({stop:1},'Guvohnoma 100000 so‘m. Pul yetarli emas');p.exam=undefined;p.test=p.test||0;return ask()}
if(a==='javob'&&p.test!==undefined){if(n!==SAVOL[p.test][2])return fail(5,'Xato javob. 5 daqiqadan keyin qayta urining');
if(++p.test<SAVOL.length)return ask();p.test=undefined;p.exam=0;return send({amaliy:1},'Nazariy test xatosiz topshirildi!')}
if(a==='yiqildi'&&p.exam!==undefined)return fail(1,'1 daqiqadan keyin qayta urining');
if(a==='nuqta'&&p.exam!==undefined&&n===p.exam){const s=p.state,[x,z]=YOL[n];
if(!s||s.car<0||Math.hypot(s.x-x,s.z-z)>12)return send({nuqta:n});
if(++p.exam<YOL.length)return send({nuqta:p.exam});p.exam=undefined;
if(!(pul.balance(p)>=NARX))return send({stop:1},'Pul yetmaydi');
if(await h.db('SET',key,Date.now(),'NX')==='OK'){pul.change(p,-NARX,h.tell);h.db('INCRBY','xazina',NARX).catch(()=>{})}
return send({guv:true,stop:1},'Tabriklaymiz! B toifadagi guvohnoma berildi')}};
