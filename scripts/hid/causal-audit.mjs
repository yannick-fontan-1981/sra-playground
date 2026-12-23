import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const [root,dir]=process.argv.slice(2);
const read=f=>JSON.parse(readFileSync(f));
const out='docs/hid/HID-10/';
const focus=read(out+'focus.json');
const files=readdirSync(root,{recursive:true}).filter(f=>f.startsWith('causal-focus-')&&f.endsWith('.json'));
assert.equal(files.length,86);
const probes=focus.map(code=>{
 const r=read(join(root,files.find(f=>f.endsWith(code+'.json')))).receipt;
 const t=read(join(dir,code+'.json')),k=t.step-1;
 assert.equal(r.code,code);assert.equal(t.code,code);assert.equal(t.prefix,k?r.steps[k-1].after:r.opening);
 assert.deepEqual(t.actual,r.explanations[k].observed);
 assert.notDeepEqual(t.action,t.probe.action);
 assert.equal(t.probe.chosen.label,r.explanations[k].expect);
 assert.equal(t.probe.rival.label,r.explanations[k].rival);
 const [start,a,b]=t.grids;
 for(const frame of t.grids)assert.match(frame,/^[a-f0-9]{4096}$/);
 const difference=(x,y)=>[...x].filter((p,i)=>p!==y[i]).length;
 assert.equal(t.delta,difference(a,b));
 if(t.actual.label!=='credit')assert.equal(t.actual.size,difference(start,a));
 if(t.alternative.label!=='credit')assert.equal(t.alternative.size,difference(start,b));
 return t;
});
const firm=p=>p.n>=2&&p.label!=='open';
const count=(t,f)=>t.filter(f).length;
const pairs=probes.filter(p=>firm(p.probe.chosen)&&firm(p.probe.prediction));
const same=p=>p.probe.chosen.label===p.actual.label&&p.probe.prediction.label===p.alternative.label;
const distinct=p=>p.probe.chosen.label!==p.probe.prediction.label;
const summary={cases:probes.length,changed:count(probes,p=>p.delta>0),
 differentEffect:count(probes,p=>p.actual.label!==p.alternative.label),paired:pairs.length,bothRight:count(pairs,same),
 discriminating:count(pairs,distinct),bothRightDifferent:count(pairs,p=>distinct(p)&&same(p)),
 untested:count(probes,p=>!p.probe.prediction.n),credits:count(probes,p=>p.alternative.label==='credit')};
console.log(summary);
writeFileSync(out+'interventions.json.gz',gzipSync(JSON.stringify({summary,probes})));
