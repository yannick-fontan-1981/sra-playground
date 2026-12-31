import {test} from 'node:test';
import assert from 'node:assert/strict';
import {snapshot} from '../../scripts/unified/role-relay.mjs';
import {evaluate,asset} from '../../scripts/unified/role-relay-verdict.mjs';
import {read} from '../../scripts/unified/harness.mjs';

test('a release is tied to one live decline and cannot carry a planned action',()=>{
  const t={pattern:'3x3/1,1=1',base:4,inks:[6]};
  const role={question:{missing:{receiver:true},support:{receiver:true}},offered:['receiver'],receiver:t.pattern};
  const m={recalled:()=>[t],retention:()=>({}),trace:()=>({proof:{roles:role,lack:'no-reader'}})};
  const once=snapshot();once.onDecline(m);t.inks[0]=7;
  assert.equal(once.release()[0].inks[0],6);
  assert.throws(()=>once.onDecline(m));
  assert.throws(()=>snapshot().onDecline({...m,recalled:()=>[{...t,command:{d:5}}]}));
  assert.throws(()=>snapshot().onDecline({...m,trace:()=>({proof:{lack:'out-of-time'}})}));
});
test('the handover has to pay the complete prefix under a real native budget',()=>{
  const packet=read(asset);
  const report=evaluate(packet);
  assert.deepEqual(report,packet.report);
  const row=a=>packet.items.find(x=>x.arm===a&&x.origin.code==='CAVA').result;
  assert.deepEqual(report.audit.CAVA.levels,[2,6,2,2]);
  assert.equal(report.audit.CAVA.changes['relay/cold'].at,26);
  assert.deepEqual(row('relay').hand.remaining,[22,17,20,25]);
  assert.equal(row('combined').hand.remaining[0],3);
  assert.equal(row('combined').retention.held.length,0);
  assert.equal(row('relay').retention.held.length,1);
  assert.equal(row('relay').modelCredits,2);
  assert.equal(row('relay').delegatedCredits,4);
});
