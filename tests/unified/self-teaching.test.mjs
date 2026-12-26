import test from 'node:test';
import assert from 'node:assert/strict';
import {cohort,disjoint,induce,original} from '../../scripts/unified/self-teaching.mjs';
import {intact} from '../../scripts/unified/lesson-retention.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';

test('fixed self-teaching panel excludes direct and indirect exposure',()=>{
  const {initial,fresh,graduates,tested,groups,overlap}=cohort;
  assert.deepEqual([initial.length,fresh.length,graduates.length,tested.length,groups],[50,27,39,35,47]);
  assert.deepEqual(overlap,[]);
  disjoint([...initial,...fresh],tested);
  assert.throws(()=>disjoint([fresh[0]],[fresh[0]]));
  const {rows}=read(evidence+'U146s-inventory.json');
  const r=rows.find(t=>fresh.includes(t.code)&&rows.some(x=>x.kinship===t.kinship&&!fresh.includes(x.code)));
  const other=rows.find(x=>x.kinship===r.kinship&&x.code!==r.code);
  assert.throws(()=>disjoint([r.code],[other.code]));
  assert.throws(()=>disjoint([r.code,r.code],tested));
  assert.throws(()=>disjoint(['unknown'],tested));
});
test('relearning the four channels from original examples restores the control exactly',async()=>{
  const records=original();
  const [{inferences}]=await intact();
  assert.deepEqual(induce(cohort.initial.map(c=>records[c])),inferences);
});
