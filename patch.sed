s#if(!p.admin)return tell#if(require('./frak')(p,cmd,arg,{db,tell,players}))return;\n&#
s#p.name=n;p.seen=Date.now();#&require('./frak').load(p,{db,tell});#
s#const tag=[^;]*;#const tag=require('./frak').TAGS[p.front||0];#
