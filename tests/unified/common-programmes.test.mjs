import assert from 'node:assert/strict';
import {test} from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {verifySupply} from '../../scripts/unified/supplied-comparison.mjs';
import {file,validate} from '../../scripts/unified/supplied-verdict.mjs';

test('a supplied decision has an intact programme and independent interventions',()=>{
  const t=read(file),r=validate(t);
  assert.deepEqual(JSON.parse(JSON.stringify(r)),t.result);
  assert(r.alignments.every(t=>t.permutation&&t.proof&&t.direct));
  assert.equal(r.stats.model.all.won,r.stats.provided.all.won);
  const dedicated=r.pairs.filter(t=>t.exclusive);
  assert.equal(dedicated.length,1);
  assert.equal(dedicated[0].interaction,1);
  const i=t.items.find(t=>t.origin.code===dedicated[0].code&&t.arm==='provided');
  const p=i.result.events.find(t=>t.proof.project?.alternative).proof;
  const mutated=structuredClone(p);
  mutated.project.alternative.length=1;
  assert.throws(()=>verifySupply(mutated));
  const other=structuredClone(p);
  other.project.steps.pop();
  assert.throws(()=>verifySupply(other));
});
