import fs from 'node:fs';
const v=JSON.parse(fs.readFileSync('/tmp/viewer.json'));
const before=JSON.parse(fs.readFileSync('/tmp/results/before.json'));
console.log('Keys',Object.keys(v),Object.keys(v.levels[1]));
const steps=v.levels.flatMap(x=>x.timeline??x.phases);
const selected=steps.filter(s=>s.action>=16&&s.action<=64&&s.choice&&!s.choice.invalid);
console.log('Steps',steps.length,selected.length,Object.keys(steps.find(s=>s.action===25)??{}));
for(const s of selected){
 const c=s.choice;
 const n=s.action;
 const f=c.facts;
 console.log('FACT',JSON.stringify([n,c.criterion,f?.phase,f?.actor,f?.held,f?.object,f?.frame,f?.alignment,f?.display,f?.movedTogether,f?.delivered,f?.command,!!c.continuation,s.check?.reason]));
 if([17,21,25,26,27,28,29,30,37,40,55,58].includes(n)){
   console.log('CTX',n,JSON.stringify([s.check,c.facts,c.capturedAt,c.continuation&&Object.keys(c.continuation)]).slice(0,1800));
   console.log('TXT',n,JSON.stringify(before.rows[n-1].fields.map(x=>x.text)));
 }
}
