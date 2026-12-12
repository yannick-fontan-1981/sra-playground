import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
const dir='/tmp/replay/', out='/tmp/results/';
const hash=d=>createHash('sha256').update(JSON.stringify(d)).digest('hex');
const norm=v=>JSON.parse(JSON.stringify(v,(_,x)=>typeof x==='string'?x.replace(/^.+?:epoch:/,':epoch:'):x));
function diff(a,b,path=''){
 if(JSON.stringify(a)===JSON.stringify(b))return [];
 if(a&&b&&typeof a==='object'&&typeof b==='object')return [...new Set([...Object.keys(a),...Object.keys(b)])].flatMap(k=>diff(a[k],b[k],path+'.'+k));
 return [path];
}
const changes=[];
for(const name of readdirSync(dir).filter(x=>x.endsWith('-ordinary.json'))){
 const {game,delta,counts,composed,orange,failure}=JSON.parse(readFileSync(dir+name));
 console.log('BASE',game,composed,orange,JSON.stringify(counts),delta.length);
 if(!delta.length||game==='DNOI')continue;
 const view=JSON.parse(gunzipSync(readFileSync('/tmp/field-review-viewer/'+game+'.json.gz')));
 const steps=view.levels.flatMap(l=>l.timeline??l.phases);
 const misses=readFileSync(dir+game+'.miss','utf8').trim().split('\n').map(JSON.parse);
 for(const d of delta){
   const [,ns,field]=d.at.split('/'),n=Number(ns),s=steps[n-1];
   const matches=misses.filter(x=>x.n===n&&x.field===field);
   const m=matches.find(x=>x.raw===d.before.text||x.plan?.text===d.before.text)??matches.at(-1);
   if(!m){console.log('MISSING',d.at);continue;}
   const {choice,token,digest,raw,plan}=m;
   const candidate=plan?.text===d.before.text?plan.text:raw, next=plan?.text===d.before.text?plan.signature:digest;
   const a=norm(s.choice),b=norm(choice);
   const changed=diff(a,b);
   const refsIdentical=JSON.stringify([a.capturedAt,a.evidence])===JSON.stringify([b.capturedAt,b.evidence]);
   const evidence=field!=='result'||norm(m.returnedRef)===norm(s.reasoning.evidenceRef);
   const short={id:d.at,field,level:d.level,criterion:choice.criterion,token,next,same:candidate===d.before.text,refsIdentical,evidence,changed,
     previous:d.before.text,text:candidate,from:hash(a),to:hash(b)};
   changes.push(short);
   console.log('DIFF',JSON.stringify([d.at,choice.criterion,refsIdentical,evidence,changed.slice(0,12),short.same,token,next]));
   if(!short.same)console.log('WORDS',JSON.stringify([d.at,d.before.text,candidate]));
   if(!changes.slice(0,-1).some(v=>v.criterion===choice.criterion))
     console.log('FIELDS',JSON.stringify([d.at,a.facts,b.facts]).slice(0,4100));
 }
}
writeFileSync(out+'reconciliation.json',JSON.stringify(changes,null,2)+'\n');
