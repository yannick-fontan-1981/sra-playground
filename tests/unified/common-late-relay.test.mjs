import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/recognition-relay-verdict.mjs';
import {arms,pairs} from '../../scripts/unified/recognition-relay.mjs';
test('late reidentification changes an actual gesture without conferring a level',()=>{
  const {items,report}=read(asset);
  assert.equal(items.length,160);
  assert.deepEqual(Object.keys(report.audit).filter(c=>Object.keys(report.audit[c].changes).length),['CAVA']);
  assert.equal(report.audit.CAVA.changes['priorgranted/priordenied'].at,49);
  for(const a of arms){
    const row=items.find(t=>t.arm===a&&t.origin.code==='CAVA').result;
    assert.equal(row.modelCredits,3);
    assert.equal(row.delegatedCredits,0);
    assert.equal(row.hand.at,41);
    assert.equal(row.hand.remaining[0],13);
    assert.equal(row.steps.length,53);
    assert.equal(row.history.notes[0].spatial.landmarks.length,+pairs[a].allow);
    assert.deepEqual(row.steps[48].point,a==='priorgranted'?{x:6,y:21}:{x:27,y:28});
    const m=report.stats[a].all;
    assert.deepEqual([m.full,m.won,m.modelLevels,m.tailLevels,m.steps,m.lost],[39,267,35,232,7048,3]);
  }
});
