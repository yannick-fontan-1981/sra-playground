import test from 'node:test';
import assert from 'node:assert/strict';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {verify} from '../../scripts/unified/public-passages.mjs';
import {comparePublic,matchReturns} from '../../scripts/unified/passage-resumptions.mjs';

const path='docs/unified/evidence/';
const receipt=()=>read(path+'U595i-public.json.gz');
test('The complete common prefix and every payment are publicly verifiable',()=>{
  const a=receipt(),b=read(path+'U595j-resumptions.json');
  assert.equal(digest(a),b.public);
  const first=comparePublic(a);
  assert.deepEqual(first,b.first);assert.equal(first.id,158);
  assert.deepEqual(first.choices,[{d:1},{d:3}]);
  assert.notEqual(first.responses[0],first.responses[1]);
  assert.deepEqual(a.samples.map(x=>x.audit.count),[198,209]);
  for(const [i,t]of b.comparisons.entries()){
    assert.equal(a.samples[i].audit.hash,t.hash);
    for(const r of t.resumed){
      assert(r.checked&&r.afterSelection===r.id+1);
      assert.equal(digest(a.samples[i].events[r.id*3+2].observation),r.after);
    }
  }
  assert.deepEqual(b.comparisons.map(t=>t.resumed.map(r=>r.id)),[[64,102,159,169],[64,102,170,180]]);
});
test('No future fact or role annotation may travel inside an observation',()=>{
  const v=receipt();const s=v.samples[0];s.events[0].observation.role='target';
  s.audit.events=digest(s.events);assert.throws(()=>verify(v));
});
test('An intended change alone cannot attest to control resumption',()=>{
  const v=receipt().samples[0];
  const decisions=[{modeling:{question:{participantPlan:{selection:2,verified:0,invention:{links:[{resume:1}]}}}}},
    {modeling:{question:{participantPlan:{mode:2,verified:0}}}}];
  assert.throws(()=>matchReturns(v,decisions,{resumed:1}));
  decisions[1].modeling.question.participantPlan.verified=1;
  // The opening input is inert. Confirmation counters alone are insufficient.
  assert.throws(()=>matchReturns(v,decisions,{resumed:1}));
  const visible={...v,events:v.events.slice(3*64)};
  assert.equal(matchReturns(visible,decisions,{resumed:1}).resumed.length,1);
});