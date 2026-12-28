import test from 'node:test';
import assert from 'node:assert/strict';
import {report} from '../../scripts/unified/success-access.mjs';

for(const [tag,games,levels,steps,calls,missing]of [
  ['U219a',17,264,13792,3475532,['lattice-chart/ray']],
  ['U219b',4,48,694,49350,[]]
])test(tag+' reaches the shared operation and preserves decisions as well as public outcomes',()=>{
  const {summary,tests,uses}=report(tag);
  assert.deepEqual([summary.games,summary.levels,summary.steps,summary.calls],[games,levels,steps,calls]);
  assert.equal(summary.identical,2*games);
  assert(tests.every(t=>t.path&&t.decision&&t.physics));
  assert.deepEqual(summary.notObserved,missing);
  assert(uses.every(t=>t.calls>0));
});

import {compare} from '../../scripts/unified/success-contingent.mjs';
test('observational planning serves adversarial replies, uncertain assignments and hidden rates',()=>{
  const {users,identical,levels,actions}=compare();
  assert.deepEqual(users.map(u=>[u.code,u.calls,u.replies]),[['CONN',305,305],['MIND',15,0],['REGN',2,0]]);
  assert.deepEqual([identical,levels,actions],[6,36,296]);
});
