import test from 'node:test';
import assert from 'node:assert/strict';
import {sufficient,fitEnds,expectedTerms,evaluateEnd,contribution} from '../../src/gsa/factors/required-observations.mjs';
import {assessMenu} from '../../scripts/unified/learn-conditions.mjs';

const reading=(role,change,prior)=>({role:role.split(' '),delta:change?.split(' ')??[],relation:prior?.split(' ')??[]});
const action=reading('send red','warm','neighbor');
const cold=reading('send red','cold','neighbor');
const blue=reading('send blue','warm','neighbor');
const example={positive:action,other:[blue,cold]};
test('an already working gesture can acquire a useful precondition from contrast with earlier intermediate uses',()=>{
  const roles=sufficient([example],{context:false});
  assert.equal(roles.status,'unexplained');
  const model=sufficient([example]);
  assert.deepEqual([model.status,model.width,model.joint],['proposed',2,true]);
  assert.deepEqual(expectedTerms(model)[0].flat().sort(),['delta/warm','role/red']);
  const q=evaluateEnd(model,action,cold);
  assert(q.enabled);assert.equal(q.condition,true);assert.equal(q.score,1);
  assert.deepEqual(q.changes,[[['delta/warm']]]);
  assert.equal(evaluateEnd(model,blue,cold).condition,false);
  assert.equal(evaluateEnd(model,action,action).enabled,false);
});
test('an unreadable antecedent is neither evidence against a claim nor a controlled activation',()=>{
  const prior=reading('send red'),h=sufficient([example]);
  assert.equal(evaluateEnd(h,prior).condition,undefined);
  assert(!evaluateEnd(h,action,prior).enabled);
  assert.equal(sufficient([{positive:action,other:[prior]}]).status,'unexplained');
  assert.equal(sufficient([]).status,'insufficient');
  assert.equal(sufficient([{positive:action,other:[]}]).status,'insufficient');
  assert.equal(sufficient([example],{limit:1}).status,'unfinished');
  assert.equal(sufficient([example],{width:1}).status,'beyond-width');
});
test('correlated readings remain alternative explanations under an intervention that separates them',()=>{
  const h=sufficient([{positive:action,other:[reading('send blue','cold','neighbor')]}]);
  assert.equal(h.width,1);
  assert.equal(evaluateEnd(h,blue).condition,undefined);
  assert.equal(evaluateEnd(h,blue).score,.5);
  assert.equal(evaluateEnd(h,action,blue).enabled,false);
});
test('enriching on conflict preserves a sufficient parent, while an ambiguous shared parent can have two children',()=>{
  const simple={positive:action,other:[reading('send blue','cold','neighbor')]};
  const other={positive:blue,other:[action]};
  assert.deepEqual(fitEnds([simple],{onlyConflict:true}).common.axes,['role']);
  const fit=fitEnds([simple,other]);
  assert.equal(fit.common.status,'unexplained');
  assert.equal(fit.available.length,2);
  const choice=contribution(fit,action,cold);
  assert(!choice.sure&&!choice.enabled);
  assert.deepEqual(choice,contribution(fitEnds([other,simple]),action,cold));
});
test('reordering physical choices does not change measured success, including ties',()=>{
  const names=['uniform','repeat','local','role','whole','conflict','advice','conclusion','need'];
  const q=s=>({scores:Object.fromEntries(names.map(k=>[k,k==='uniform'?0:s]))});
  const scores=assessMenu([q(2),q(4),q(2)],[0,1,0]);
  assert.deepEqual(scores,assessMenu([q(4),q(2),q(2)],[1,0,0]));
  assert.equal(scores.uniform.expected,1/3);
  assert.equal(scores.whole.expected,1);
});

import {digest,evidence,read} from '../../scripts/unified/harness.mjs';
import {summarize} from '../../scripts/unified/verify-conditions.mjs';
test('separate learning from the history, predicted tests, paid alternatives and successful activations',()=>{
  const status=read(evidence+'U449b-conditions.json.gz');
  assert.equal(status.summary.protocol,digest(read(evidence+'U449a-protocol.json')));
  assert.equal(status.summary.proof,digest([status.pairs,status.menus,status.examples]));
  assert.equal(status.pairs.length,1051);assert.equal(status.examples.length,400);
  assert.equal(status.menus.length,223);
  assert(status.examples.every(t=>t.joint===(t.whole==='proposed'&&t.role!=='proposed')));
  const prior=read(evidence+'U449d-prospects.json.gz');
  const {list,summary}=read(evidence+'U449f-native.json.gz');
  assert.equal(prior.summary.proof,digest(prior.records));
  assert.equal(summary.proof,digest(list));assert.equal(summary.protocol,digest(read(evidence+'U449e-protocol.json')));
  assert.deepEqual({protocol:summary.protocol,proof:summary.proof,...summarize(list)},summary);
  for(const t of list){
    const sample=prior.records.find(r=>r.code===t.code);
    assert.equal(t.root,digest(sample));
    for(const q of t.results){
      const event=sample.events.find(x=>x.i===q.i);
      assert.equal(q.reference,Number(event.credit));
      if(q.selected)assert.equal(q.reference,q.outcome);
      if(q.field==='enabled')assert.equal(q.prior===null,false);
    }
  }
  assert.equal(summary.groups.enabled.all.prepared,19);
  assert.equal(summary.groups.enabled.other.gained,0);
  assert.equal(summary.groups.enabled.other.lost,3);
  assert.equal(summary.groups.sure.other.lost,5);
});
