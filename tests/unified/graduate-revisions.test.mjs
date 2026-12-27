import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {digest,evidence,read} from '../../scripts/unified/harness.mjs';
import {decode} from '../../scripts/unified/distill-records.mjs';
import {summarize,setup,predict,questions,fromOthers} from '../../scripts/unified/graduate-revisions.mjs';

test('a family, a repeated initial shape or a common origin each exclude a donor',()=>{
 const codes=['one','two','three','four','five'];
 const lessons=codes.map(code=>({code,fields:[{explanations:['edge','edge']},{explanations:['edge']}]}));
 const ids=codes.map((code,i)=>({code,group:i===1?0:i,fold:i===2?0:i,shape:i===3?0:i}));
 assert.deepEqual(fromOthers(lessons,'one',ids),{origins:['five'],weights:{edge:1}});
});
test('held out positions reconstruct all forecasts without access to their answers',()=>{
 const v=read(evidence+'U159c-boundaries.json.gz');
 const {lessons,plans}=setup();
 assert.deepEqual(lessons,v.lessons);
 assert.equal(digest({lessons,samples:v.samples}),v.proof);
 assert.deepEqual(summarize(v.samples),v.summary);
 assert.equal(v.samples.length,plans.length);
 let gained=0;
 for(const [k,{item,prior,indices}]of plans.entries()){
   const t=v.samples[k];
   assert.equal(t.source,item.source.hash);
   assert.deepEqual(t.prior,prior);
   assert(!prior.origins.includes(t.code));
   assert.deepEqual(t.records.map(r=>r.i),indices);
   const fitted=lessons.find(g=>g.code===t.code)?.fields??[];
   for(const r of t.records){
     assert(!fitted.some(f=>f.i===r.i));
     const a=item.audit.rows[r.i];
     assert.equal(a.before.hash,r.before);
     assert.equal(a.after.hash,r.after);
     const event=item.trace.events[r.i];
     assert.deepEqual(event.xy,r.p);
     const s=scan(decode(event.frame,event.w));
     const old=a.forks.filter(t=>t.command.point).map(t=>[t.command.point.x,t.command.point.y]);
     const held=questions(s,r.p,old);
     const keys=[...old,r.p,...held.map(t=>t.p),...r.probes.map(t=>t.p)].map(key);
     assert.equal(new Set(keys).size,keys.length);
     assert.equal(r.sealed,digest(r.checks));
     assert.deepEqual(predict(s,r.p,prior.weights,r.probes,held),r.checks);
     for(const t of r.probes.concat(r.responses)){
       assert.equal(t.same,t.hash===r.after);
       assert.equal(t.restored,r.before);
     }
     for(const [i,c]of r.checks.entries())if(c.after!==c.combined){
       assert.equal(c.after,'uncertain');
       assert.equal(c.combined,r.responses[i].same?'same':'different');
       gained++;
     }
   }
 }
 assert.equal(gained,19);
 assert.equal(v.summary.combined.wrong,64);
});
