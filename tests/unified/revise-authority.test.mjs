import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trained} from '../../scripts/unified/relational/reading-controls.mjs';
import {families} from '../../scripts/unified/relational/measurement-school.mjs';
import {population} from '../../scripts/unified/relational/measurement-series.mjs';
import {feedback} from '../../scripts/unified/relational/measurement-plans.mjs';
import {quality} from '../../scripts/unified/relational/service-workshop.mjs';
import {open,scenario} from '../../scripts/unified/relational/reconsider-controls.mjs';
import {future} from '../../scripts/unified/relational/reconsider-transfer.mjs';
import {arms,returnBit,bundle} from '../../scripts/unified/relational/revision-controls.mjs';
import {bill} from '../../scripts/unified/relational/service-trials.mjs';
import {reconsider,permutation} from '../../src/gsa/knowledge/common/revise-authority.mjs';
import {reuse} from '../../src/gsa/knowledge/common/evidence-preservation.mjs';
import {conjugate} from '../../src/gsa/knowledge/common/transfer-successors.mjs';
import {session} from '../../src/gsa/knowledge/common/service-session.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';

const {models}=trained(),tasks=population();
function run(k,i=3,j=0){
  const task=tasks[i],name=families[j],arm=arms[k],x=reconsider(open(arm,models,j,task));
  const first=x.start();
  const initial=feedback('informed',name,task,first.proposal);
  const t=scenario(arm,task);
  const values=[x.change(initial,t.update)];
  let current=values[0];
  while(current.proposal){
    current=x.receive(returnBit(arm,name,task,current.proposal));
    values.push(current);
    assert(values.length<=4);
  }
  for(const r of [first,...values])bill(r.cost);
  assert.equal(current.cost.spent.probes,5+arm.width*(values.length-1));
  assert.equal(current.cost.spent.investigations,values.length);
  assert.throws(()=>x.receive(0));
  const transfers=[false,true].map(reverse=>{
    const {sample,limits,truth}=future(task,arm,reverse);
    return quality(reuse({memory:current.terms,sample,limits}),truth);
  });
  return {first,initial,values,current,transfers,state:quality(current,t.truth)};
}

test('statement identity is preserved when the evidence reorders the candidates',()=>{
  const a={a:1,b:0},b={a:2,b:1},c={a:2,b:0};
  session().call(cost=>{
    const g=generation(cost,'revise');
    const map=permutation([a,b,c],[c,{b:0,a:1},b],g);
    assert.deepEqual(map,[1,2,0]);
    assert.deepEqual(conjugate(map,['A','B','C']),['C','A','B']);
    assert.equal(permutation([a,a],[a,b],g),undefined);
    assert.equal(permutation([a,b],[a,a],g),undefined);
    assert.equal(permutation([a,b],[a],g),undefined);
  });
});
test('the pupil receives no change flag or subsequent ground truth',()=>{
  const a=arms.study,b=arms.studyShift,t=tasks[3];
  assert.deepEqual(open(a,models,0,t),open(b,models,0,t));
  assert.deepEqual(scenario(a,t).update,scenario(b,t).update);
  const x=reconsider(open(a,models,0,t));
  assert.throws(()=>x.change(1,scenario(b,t).update));
  const first=x.start();
  assert.throws(()=>x.receive(0));
  assert.throws(()=>x.start());
  assert.equal(first.history.length,2);
  const subject=bundle().manifest.listing.map(([p])=>p);
  assert(!subject.some(path=>/school|proofs|examples|native|controls|\.json/.test(path)));
  assert(subject.some(path=>path.endsWith('/transfer-successors.mjs')));
});
test('current decision and retained scope can separate at identical first measurements',()=>{
  const a=run('studyShift'),b=run('presentShift');
  assert.equal(a.state,'solved');
  assert.equal(b.state,'solved');
  assert.deepEqual(a.first,b.first);
  assert.deepEqual(a.values[0].proposal,b.values[0].proposal);
  assert.equal(a.values[1].trace.selection.cause,'unidentified-premise');
  assert.equal(a.current.terms.maintain.length,1);
  assert.equal(b.current.terms.maintain.length,2);
  assert.deepEqual(a.transfers,['solved','solved']);
  assert(b.transfers.includes('unresolved'));
});
test('no false assignment from an unsupported direction or a constant signal',()=>{
  const a=run('questionedReverse'),b=run('questionedMute'),c=run('questionedSilent');
  assert.equal(a.state,'solved');
  for(const t of [b,c]){
    assert.equal(t.state,'unresolved');
    assert.equal(t.current.terms.maintain.length,3);
    assert.equal(t.current.reason,'unidentified-effect');
    assert(t.transfers.every(k=>k==='unresolved'));
  }
  assert.equal(run('ignoredReverse').state,'error');
  assert.equal(run('deprivedReverse').state,'unresolved');
});
test('choose a calibration by its remaining distinguishable effects',()=>{
  const a=run('questionedReverse'),b=run('myopicReverse');
  assert.deepEqual(a.values[0].proposal,b.values[0].proposal);
  const op=r=>r.values[1].trace.reading;
  assert.equal(op(a).received,op(b).received);
  assert.deepEqual(op(a).offers[0].loads,[2,2]);
  assert.deepEqual(op(b).offers[0].loads,[1,3]);
  assert.notDeepEqual(a.values[1].proposal,b.values[1].proposal);
  assert.equal(a.state,b.state);
  assert.equal(a.current.cost.spent.probes,11);
  assert.equal(b.current.cost.spent.probes,11);
  assert.equal(a.current.terms.maintain.length,1);
  assert.equal(b.current.terms.maintain.length,2);
  assert.equal(run('doubtReverse').current.reason,'reading-limit');
});
test('direct rebuilding and projection preserve the hypothesis labels',()=>{
  for(const k of ['studyShift','stableShift','reversedShift','checkedShift','directShift']){
    const a=run(k);
    assert.equal(a.state,'solved');
    assert.equal(a.current.terms.maintain.length,1);
    assert.deepEqual(a.transfers,['solved','solved']);
  }
});
