import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {results,asset} from '../../scripts/unified/route-relay-verdict.mjs';

test('the conditional and reactive suffixes agree and neither can claim historical credits',()=>{
  const d=read(asset);
  const x=results(d);
  assert.deepEqual(x,d.report);
  const all=x.stats.conditional.all;
  assert.deepEqual([all.won,all.full,all.steps,all.modelLevels,all.tailLevels],[267,39,7050,35,232]);
  assert(Object.values(x.audit).every(t=>!Object.keys(t.changes).length));
  assert.deepEqual(Object.keys(x.audit).filter(k=>Object.keys(x.audit[k].prior).length),['CAVA']);
  const p=x.audit.CAVA.prior.conditional;
  assert.deepEqual([p.at,p.changeInModel,p.changeInHelp],[21,1,-4]);
  const r=d.items.find(t=>t.origin.code==='CAVA'&&t.arm==='conditional').result;
  assert.equal(r.hand.at,43);
  assert.equal(r.hand.remaining[0],13);
  assert.equal(r.retention.held.length,0);
});
