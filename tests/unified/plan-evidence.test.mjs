import test from 'node:test';
import assert from 'node:assert/strict';
import {planEvidence,counts,reviewMotion} from '../../src/gsa/factors/plan-evidence.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const rows=xs=>[xs.map(([relation,,tags],id)=>({id,relation,...tags})),
  xs.map(([,matched],id)=>({id,matched}))];
test('an incidental contradiction leaves a fulfilled causal contract intact, irrespective of count or order',()=>{
  const f=[['presence',false],['newValue',true],['linked',false,{projection:true}],['heading',false,{position:true}]];
  for(const a of [f,f.slice().reverse(),f.concat(Array(20).fill(f[0]))]){
    const r=planEvidence({relation:'newValue'},...rows(a));
    assert(r.kept);assert(r.secondaryFailure);assert(!r.failed);
  }
});
test('a supporting movement cannot excuse a failed plan, and missing testimony does not protect it',()=>{
  const s={relation:'move',study:{}},extra=['heading',true,{position:true}];
  assert(planEvidence(s,...rows([extra,['predictedChange',false]])).failed);
  const absent=planEvidence(s,...rows([extra,['predictedChange',null]]));
  assert(!absent.kept&&!absent.failed);assert.equal(absent.primary.length,0);
  assert(planEvidence(s,...rows([extra])).kept);
  assert(!planEvidence(s,...rows([extra,['further',false,{credit:true}]])).kept);
  assert.throws(()=>planEvidence(s,[],[{}]));
  assert.throws(()=>planEvidence(s,[{id:1}],[{id:2}]));
});
test('disagreement among direct predictions reopens the question, the experiment can be withdrawn',()=>{
  const c=counts(),p={relation:'condition'};
  reviewMotion(p,...rows([['condition',false],['condition',true]]),c);
  reviewMotion(p,...rows([['condition',true],['unrelated',false]]),c);
  reviewMotion(p,...rows([]),c);
  assert.deepEqual(c,{observations:3,owned:2,satisfied:1,refuted:1,incidental:1,withheld:1,inspected:2});
  const q=configuration('factoredjointcontrols');
  assert.deepEqual(configuration('factoredguardedinputs'),{...q,planGuard:true});
  assert.deepEqual(configuration('factoredguardedinputswithoutplanguard'),q);
});
