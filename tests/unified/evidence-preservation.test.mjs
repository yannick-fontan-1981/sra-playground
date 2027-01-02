import {test} from 'node:test';
import assert from 'node:assert/strict';
import {population,records,policies,vectors} from '../../scripts/unified/relational/measurement-series.mjs';
import {settings,feedback,width} from '../../scripts/unified/relational/measurement-plans.mjs';
import {quality} from '../../scripts/unified/relational/service-workshop.mjs';
import {bill} from '../../scripts/unified/relational/service-trials.mjs';
import {environment as limits} from '../../scripts/unified/relational/useful-missions.mjs';
import {session} from '../../src/gsa/knowledge/common/service-session.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {planReceipt,reuse} from '../../src/gsa/knowledge/common/evidence-preservation.mjs';
import {acquire,receiptModel,predictReport} from '../../src/gsa/knowledge/common/recover-measurements.mjs';

const tasks=population();
const learn=(name,o)=>session().call(c=>acquire(records(name,o),c));
const material=tasks.find(t=>t.current.sample.need[0]===2);
function run(name,arm='informed',task=material,rule=learn(name).rule){
  const q=planReceipt({sample:task.current.sample,limits,width,memory:task.memory},rule,settings[arm]);
  const a=q.start();
  assert.throws(()=>q.start());
  bill(a.cost);
  if(!a.proposal)return {a};
  assert.throws(()=>q.receive(4));
  const bit=feedback(arm,name,task,a.proposal);
  const b=q.receive(bit);
  assert.throws(()=>q.receive(bit));
  bill(b.cost);
  assert.equal(b.cost.spent.probes,width);
  const c=reuse({sample:task.next.sample,limits,memory:b.terms});
  bill(c.cost);
  assert.equal(c.cost.spent.probes,0);
  return {a,b,c};
}
test('classification of reductions at widths two to four, transfer to five',()=>{
  for(const [k,f]of Object.entries(policies)){
    const a=learn(k),b=learn(k,{reverse:true});
    if(k==='closed'||k==='parity'){
      assert.equal(a.rule,null);
      assert.equal(b.rule,null);
      continue;
    }
    for(const q of [a,b])for(const v of vectors(5)){
      const p=session().call(c=>predictReport(q.rule,v,generation(c,'unseen-width')));
      assert.equal(p,Number(f(v)));
    }
    assert.equal(learn(k,{conflict:true}).state,'contradiction');
  }
});
test('only predicates survive. Raw examples and foreign fields cannot enter the memory',()=>{
  assert.throws(()=>receiptModel({support:[records('any')[0]]}));
  const m=learn('any').rule;
  assert.deepEqual(receiptModel(m),m);
  assert.throws(()=>receiptModel({...m,source:0}));
  assert.throws(()=>receiptModel({support:[{...m.support[0],hidden:3}]}));
  assert.throws(()=>receiptModel({support:[{law:'partition',price:2,left:['answer','start'],table:[[1,1],[0,0]]}]}));
});
test('the same unresolved comparison needs opposite companions under different laws',()=>{
  const x=run('any'),y=run('all'),z=run('quorum');
  assert.deepEqual(x.a.trace.analysis,y.a.trace.analysis);
  assert.deepEqual(x.a.proposal[0],y.a.proposal[0]);
  assert.deepEqual(x.a.choice.pattern,[null,0,0,0,0]);
  assert.deepEqual(y.a.choice.pattern,[null,1,1,1,1]);
  assert.deepEqual(z.a.choice.pattern,[null,1,0,0,0]);
  for(const {b,c}of [x,y,z]){
    assert.equal(quality(b,material.current.privileged),'solved');
    assert.equal(quality(c,material.next.privileged),'solved');
  }
});
test('the selected position and the decoding can change independently',()=>{
  assert.equal(run('first').a.choice.slot,0);
  assert.equal(run('last').a.choice.slot,4);
  const a=run('any'),b=run('none');
  assert.deepEqual(a.a.proposal,b.a.proposal);
  assert.notDeepEqual(a.a.choice.predictions,b.a.choice.predictions);
  assert.deepEqual(a.b.terms,b.b.terms);
});
test('withdraw after computation at equal cost, reject an uninformative return',()=>{
  const x=run('all'),y=run('all','fixed');
  assert.deepEqual(x.a.cost,y.a.cost);
  assert.deepEqual(x.a.trace,y.a.trace);
  assert(!y.a.choice.sensitive);
  assert.equal(y.b.reason,'ambiguous-reading');
  assert.deepEqual(y.b.terms,material.memory);
  assert.equal(y.c.state,'unknown');
  const z=run('all','unlinked');
  assert.deepEqual(x.a.trace,z.a.trace);
  assert.equal(z.a.cost.spent.probes,0);
  assert.equal(z.a.cost.spent.investigations,0);
});
test('invariant decisions, missing laws and a contrary report',()=>{
  const redundant=tasks.find(t=>t.current.sample.need[0]===1);
  const v=run('any','informed',redundant);
  assert.equal(v.a.cost.spent.probes,0);
  assert.equal(v.a.reason,'invariant-demand');
  for(const name of ['closed','parity'])assert.equal(run(name).a.cost.spent.probes,0);
  const shifted=run('any','reversed');
  assert.equal(quality(shifted.b,material.current.privileged),'error');
  assert.equal(quality(shifted.c,material.next.privileged),'error');
});
test('larger than the remaining generation budget stays unresolved',()=>{
  const q=planReceipt({memory:material.memory,sample:material.current.sample,width:12,limits},
    learn('all').rule);
  const a=q.start();
  assert.equal(a.reason,'generation-limit');
  bill(a.cost);
  assert.equal(a.cost.spent.probes,0);
});