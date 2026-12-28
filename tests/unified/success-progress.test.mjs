import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence,sum} from '../../scripts/unified/harness.mjs';
import {progress} from '../../scripts/unified/success-progress.mjs';
test('the fixed success cohort measures decisions and scientific claims with separate denominators',()=>{
  const report=progress();
  assert.deepEqual(read(evidence+'U211-progress.json'),report);
  const {summary:s,rows,changes}=report;
  assert.equal(s.finished,60);assert.equal(s.all,10888);assert.equal(s.allLevels,400);
  assert.equal(s.initial,328);assert.equal(s.units,414);
  assert.equal(s.generalized,s.initial+changes.length);
  assert.equal(s.generalized+sum(rows,t=>t.pending.length),s.units);
  assert.equal(rows.filter(t=>t.previousTeachers).length,17);
  assert.equal(rows.filter(t=>t.history.format==='guided').length,10);
  assert(rows.every(t=>t.history.decisions<=t.actions&&t.units>=t.models+t.principles));
  const c=rows.find(t=>t.code==='CAVA');
  assert.deepEqual([c.history.decisions,c.history.distinctions,c.units,c.specific,c.common],[83,26,10,100,100]);
});
