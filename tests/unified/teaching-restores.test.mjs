import test from 'node:test';
import assert from 'node:assert/strict';
import {recoveryEvidence} from '../../scripts/unified/success-restores.mjs';
import {alternateSupports} from '../../scripts/unified/transfer-restores.mjs';

test('A restored configuration is tested through to the original credit',()=>{
  const q=recoveryEvidence();
  assert.deepEqual([q.walks,q.undo,q.reset,q.trials,q.omitted,q.physical],[68,103,5,109,0,218]);
  assert.deepEqual(q.pairs.map(t=>t.accepted),[0,1,0,0,0,1]);
  for(const i of [0,2,4]){
    const a=q.pairs[i],b=q.pairs[i+1];
    assert.equal(b.won,6);assert.equal(a.steps,b.steps);assert.equal(b.attempted,1);
    assert.equal(a.uses,0);assert(b.switched>0);assert.equal(a.expanded-b.expanded,120*b.accepted);
  }
});
test('Contacts along or beside the path have distinct access needs',()=>{
  const rows=alternateSupports();
  const total=k=>rows.reduce((n,t)=>n+t[k],0);
  assert(rows.every(t=>t.payloads&&t.rerouted&&t.changes));
  assert.deepEqual(['trials','valid','obstructed','rerouted'].map(total),[828,638,629,131]);
});