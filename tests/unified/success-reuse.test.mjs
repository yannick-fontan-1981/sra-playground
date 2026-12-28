import test from 'node:test';
import assert from 'node:assert/strict';
import {linkEvidence} from '../../scripts/unified/success-lineage.mjs';
import {measure} from '../../scripts/unified/success-reuse.mjs';
import {evidence,read,sum} from '../../scripts/unified/harness.mjs';

test('all specific distinctions lead to admitted units or an explicitly witnessed revision',()=>{
  const record=linkEvidence(),s=record.summary;
  assert.deepEqual(record,read(evidence+'U215c-lineage.json.gz'));
  assert.deepEqual([s.games,s.levels,s.decisions,s.units,s.rules,s.references],[60,400,10888,414,896,1171]);
  assert.deepEqual([s.corrected,s.correctionDecisions],[2,3]);
  const rules=record.rows.flatMap(t=>t.rules);
  assert.deepEqual(['supported','partial','refuted'].map(k=>sum(rules,t=>t.verdicts[k]??0)),[10088,796,4]);
  assert.equal(rules.filter(t=>t.verdicts.supported).length,810);
});
test('activation, reuse and joint citation remain different evidence',()=>{
  const {trials,rows,links,active,shared,common}=measure();
  assert.deepEqual(trials.map(t=>[t.finished,t.won,t.steps]),[[60,400,10557],[60,400,10412]]);
  assert.deepEqual([links,active,shared,common],[414,414,377,245]);
  for(const t of rows)for(const u of t.units)assert(u.active>=u.shared&&u.shared>=u.common);
  assert.equal(rows.filter(t=>t.units.some(u=>!u.shared)).length,8);
});
test('a different series of decisions cannot furnish evidence of usage',()=>{
  const data=read(evidence+'U215c-reuse.json.gz');
  data.profiles[0].decisions='unknown';
  assert.throws(()=>measure(data));
});
