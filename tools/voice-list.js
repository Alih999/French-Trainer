// Lists every French text that needs a recording: node tools/voice-list.js > list.json
const fs=require('fs'),path=require('path');const D=path.join(__dirname,'../js/data/');
const src=['lessons-1','lessons-2','sounds','edito','speakers'].map(f=>fs.readFileSync(D+f+'.js','utf8')).join('\n');
const {LESSONS,SOUNDS,PAIRS,EDW,MALE}=new Function(src+';return{LESSONS,SOUNDS,PAIRS,EDW,MALE}')();
const key=t=>String(t).toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?,;:«»"()…]/g,'').replace(/\s+/g,' ').trim();
const clean=t=>t.replace(/\s*\([^)]*\)/g,'').replace(/[«»]/g,'').replace(/’/g,"'").replace(/(\d+) \$/g,'$1 dollars').replace(/ n’/g," n'").trim();
const out={},words=new Set();
const add=(pack,t,v=1,kind='s',k)=>{k=(v===2?'2|':'')+(k||key(t));if(!key(t)||out[k])return;out[k]={k,v,pack,kind,t:clean(t)}};
const tok=t=>t.split(/\s+/).forEach(w=>{const k=key(w).replace(/^['\-/]+|['\-/]+$/g,'');if(k&&/[a-zà-ÿœ]/.test(k)&&!/[\d$@_]/.test(k))words.add(k)});
for(const l of LESSONS){const p=l.id;
 for(const d of l.dlg){add(p,d[1],MALE.has(d[0])?2:1);tok(d[1])}
 for(const x of [...l.gram.ex,...l.speak.say,...l.speak.ask]){add(p,x[0]);tok(x[0])}
 for(const x of l.vocab){add(p,x[0],1,'w');tok(x[0].replace(/\(.*?\)/g,''))}
 for(const x of l.drill){const a=x[1].split('|')[0].replace('’',"'");add(p,x[0].replace(/\s*\([^)]*\)/g,'').replace(/_+( (?=[aeiouyéèêhœ]))?/i,(m,sp)=>a+(/'$/.test(a)?'':sp||'')))}
 add(p,l.read.fr);tok(l.read.fr);add(p,l.write.model);tok(l.write.model);l.speak.model.split('\n').forEach(m=>{add(p,m);tok(m)});
}
for(const n in EDW)for(const x of EDW[n]){add('book',x[0],1,'w');tok(x[0].replace(/\(.*?\)/g,''))}
const U=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf'],T={20:'vingt',30:'trente',40:'quarante',50:'cinquante',60:'soixante',80:'quatre-vingt'};
const num=n=>{if(n<20)return U[n];if(n===100)return'cent';if(n===80)return'quatre-vingts';const t=n<70?Math.floor(n/10)*10:n<80?60:80,r=n-t;if(!r)return T[t];return T[t]+(t!==80&&(r===1||r===11)?' et ':'-')+U[r]};
for(let i=0;i<=100;i++)add('num',num(i),1,'w','n|'+i);
for(const w of [...words].sort())add('words',w,1,'w');
const snd=[...SOUNDS.flatMap(x=>x.w.map(w=>w[0])),...PAIRS.flatMap(g=>g.p.flat())].flatMap(w=>[key(w),'2|'+key(w)]);
console.log(JSON.stringify({snd,male:[...MALE],clips:Object.values(out),lessons:LESSONS.map(l=>({id:l.id,title:l.title,en:l.en,vocab:l.vocab,dlg:l.dlg,ex:l.gram.ex}))}));
