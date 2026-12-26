import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {classify,csv,inventory} from '../../scripts/unified/solved-inventory.mjs';

test('the historical and causal partitions answer independent questions',()=>{
  const row={levels:5,teacher:false,local:0,empty:0,reference:0,current:5,causal:true};
  const t=classify([
    {...row,code:'A',history:'HID-13'},
    {...row,code:'B',local:5,causal:false},
    {...row,code:'C',current:4,causal:false},
    {...row,code:'D',local:5,teacher:true,reference:5,current:4,causal:false}
  ]);
  assert.deepEqual(t.recovered,['A']);
  assert.deepEqual(t.firstInReferences,['B']);
  assert.deepEqual(t.alsoLearnedLocally,['B']);
  assert.deepEqual(t.byTransfer,['A']);
  assert.deepEqual(t.firstByTransfer,[]);
  assert.deepEqual(t.pendingOther,['C']);
  assert.deepEqual(t.regressions,['D']);
});

test('the pre-experiment inventory includes every earlier common-engine completion',()=>{
  const result=inventory('U139f');
  assert.deepEqual(result,read(evidence+'U139f-inventory.json'));
  const earlier=read(evidence+'U136-inventory.json');
  const names=a=>a.map(x=>x.code).sort();
  assert.deepEqual(names(earlier.rows),names(result.rows.filter(t=>t.reference===t.levels)));
  assert.equal(result.rows.length,138);
  assert.equal(csv(result).trimEnd().split(/\r?\n/).length,139);
  const v=result.tally;
  assert.deepEqual(v.byTransfer,['CONN','MIND']);
  assert.deepEqual(v.firstInReferences,[]);
  assert.equal(v.knownWithLessons.length+v.knownWithoutLessons.length,18);
  assert.equal(v.alreadyInOlderPilot.length,19);
  assert.equal(v.outsideBothReferences.length,51);
});
