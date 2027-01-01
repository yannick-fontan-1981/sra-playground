import test from 'node:test';
import assert from 'node:assert/strict';
import {isolate} from '../../scripts/unified/continuity/isolate.mjs';
import {play} from '../../scripts/unified/continuity/learning.mjs';
import {lessons} from '../../scripts/unified/continuity/signals.mjs';
import {reference,evaluateLedger,bound,segments} from '../../scripts/unified/continuity/audit.mjs';
import {score} from '../../scripts/unified/continuity/review.mjs';
import {stamp} from '../../scripts/unified/continuity/pipe.mjs';
import {readers,reconstruct} from '../../scripts/unified/continuity/study.mjs';

const app=isolate(true),x=lessons('motion',false,1000),y=lessons('refusal',true,1001);
const review=[...lessons('motion',false,1002,true),...lessons('refusal',true,1003,true)];
const cases=[...x,...y,...review];
let acquired;
async function formation(){
  return acquired??=play(app,cases,{options:{learn:true}});
}
test('The choice-only reader sees no examiner module or persistent store',()=>{
  for(const [p] of app.manifest.listing)assert(p.startsWith('src/')||
    p==='scripts/unified/continuity/acquire.mjs');
  assert.equal(Object.keys(readers).length,28);
});
test('History is byte-identical across both values of a hidden cause',()=>{
  const base={...review.find(t=>!t.repeated),occluded:1,face:false,active:[0,0]};
  const close={...base,active:[0,1]};
  const a=reference(base),b=reference(close);
  assert.equal(a.prefix,b.prefix);
  assert.notEqual(a.target,b.target);
  assert.notEqual(a.after,b.after);
  const p=bound([a,b],[0,1]);
  assert.deepEqual(p,{n:2,groups:1,physical:2,immediate:1,publicLimit:2});
  const flipped=reference({...base,law:'opposite'});
  assert.equal(flipped.prefix,a.prefix);
  assert.notEqual(flipped.methods[0],a.methods[0]);
  const wrong=reference({...base,law:'inverted'});
  assert.equal(bound([a,wrong],[0,1]).publicLimit,1);
});
test('Learn the usefulness of an operation with separate action returns',async()=>{
  const q=await formation(),{effect,means}=q.state.memory;
  const costs=evaluateLedger(cases,cases.map(reference),{...q,options:{learn:true}});
  assert.equal(costs.cuts,0);
  assert.equal(costs.dropped,0);
  assert.equal(costs.discrepancies,0);
  assert(costs.branches<=32);
  assert.equal(score(q.rows.slice(0,64)),48);
  assert.equal(effect.law.error,0);
  assert.equal(means.law.error,0);
  assert(means.law.entries.some(t=>t.success.every(y=>!y)&&t.choices.every(v=>v>=1)));
  assert(means.law.entries.some(t=>t.success[0]>0));
  assert(means.law.entries.some(t=>t.success[1]>0));
  assert(!('receipts' in effect||'receipts' in means));
  const altered=reconstruct(q.state.memory,'means');
  assert.notEqual(stamp(altered),stamp(q.state.memory));
  assert.equal(JSON.stringify(altered).length,JSON.stringify(q.state.memory).length);
});
test('Equal hypotheses survive reordering and denying the probe after preparation',async()=>{
  const {state:{memory}}=await formation();
  const deck=review.slice(0,16);
  const model=await play(app,deck,{memory,options:{}});
  for(const options of [{reverse:true},{direct:true},{flat:true}]){
    const a=await play(app,deck,{memory,options});
    const commands=p=>p.rows.map(t=>t.history.map(h=>h.command));
    assert.deepEqual(commands(a),commands(model));
  }
  const cut=await play(app,deck,{memory,options:{noMethod:true}});
  assert(cut.rows.every(r=>r.history.length===1));
  assert(model.rows.some(r=>r.history.length===2));
  const first=p=>p.rows.map(r=>r.history[0].work);
  assert.deepEqual(first(model),first(cut));
});
test('The verifier rejects a forged result and a forged measurement debit',async()=>{
  const {state:{memory}}=await formation();
  const cases=review.slice(0,12);
  const output={...await play(app,cases,{memory,options:{}}),options:{}};
  const refs=cases.map(reference);
  evaluateLedger(cases,refs,output);
  const fake=structuredClone(output);
  fake.rows[0].credit=!fake.rows[0].credit;
  assert.throws(()=>evaluateLedger(cases,refs,fake));
  output.rows.find(q=>q.history.length===2).history[0].spent.probes=0;
  assert.throws(()=>evaluateLedger(cases,refs,output));
  assert.equal(segments(cases).transfer.length,0);
});
