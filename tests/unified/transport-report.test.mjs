import assert from 'node:assert/strict';
import test from 'node:test';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {paired,summary} from '../../scripts/unified/transport-report.mjs';

test('frozen verdicts and all signed receipts reproduce the public report',()=>{
  const result=summary();
  assert.deepEqual(result,read('docs/unified/transport/resultats.json'));
  assert.equal(result.admissions.replayed,2418);
  assert.equal(result.widening.gestureAxes.asked,12*14);
  assert.equal(result.widening.technicalAxes.asked,20*14);
  assert.equal(result.hid.levels.length,20);
  assert.deepEqual(result.widening.activeOrigins,['eviter','liberer']);
  for(const x of result.admissions.overviews){
    assert.deepEqual(x.interventions.neither.changed,[]);
    assert.deepEqual(x.interventions[x.withdrawal].changed,[]);
  }
});

test('masked equivalence needs the full score vector, independent of action ordering and equal totals',()=>{
  const a=read(evidence+'U235hta-verdict.json'),b=read(evidence+'U235htb-verdict.json');
  const other={...a,policy:b.policy,footprint:'0'.repeat(64),trajectory:'1'.repeat(64)};
  const changed=paired(a,other);
  assert.equal(changed.delta.won,0);
  assert(!changed.equalScores&&!changed.equalTrajectories);
  assert.equal(paired(a,{...other,footprint:a.footprint}).equalScores,true);
  assert.throws(()=>paired(a,a));
  assert.throws(()=>paired(a,{...b,source:'9'.repeat(40)}));
  assert.throws(()=>paired(a,{...b,examined:100}));
  assert.throws(()=>paired(a,{...b,reference:'f'.repeat(64)}));
  assert.throws(()=>paired(a,{...other,footprint:a.footprint,totals:{...a.totals,won:a.totals.won+1}}));
});
