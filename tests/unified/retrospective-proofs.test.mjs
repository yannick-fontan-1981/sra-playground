import test from 'node:test';
import assert from 'node:assert/strict';
import {digest,read,evidence} from '../../scripts/unified/harness.mjs';
import {proposalFile} from '../../scripts/unified/revision-design.mjs';
import {studyFile,summarize} from '../../scripts/unified/revision-results.mjs';
import {planFile,checkPlans} from '../../scripts/unified/graduate-pruning.mjs';
import {evaluateSet} from '../../scripts/unified/graduate-pruning-results.mjs';

test('the same forecasts and controller reach every level of the described worlds',()=>{
  const plan=read(proposalFile),result=read(studyFile);
  assert.equal(digest(summarize(plan,result.records)),digest(result));
  assert.equal(Object.keys(result.records).length,100);
  assert.equal(result.pairs.length,636);
  assert.equal(result.stats.witnessed,14812);
  const record=Object.values(result.records)[0].rows[0];
  record.changed.credit=!record.changed.credit;
  assert.throws(()=>summarize(plan,result.records));
});
test('the student only combines validated preferred cuts from the enrolled roster',async()=>{
  const design=read(planFile),result=read(evidence+'U171-results.json.gz');
  const sources=checkPlans(design);
  const again=await evaluateSet(design,result.records,sources,result.campaigns);
  assert.equal(digest(again),digest(result));
  const {stats}=again;
  assert.equal(stats.tested,stats.confirmed);
  assert.equal(stats.ordered.n+stats.tied.n,stats.eligible);
  const source=result.pairs.find(p=>p.top&&!p.ranked);
  assert(source);
  assert(!result.selected[source.code]?.some(c=>c.level===source.level));
  const first=Object.values(result.campaigns)[0];
  first.after++;
  await assert.rejects(()=>evaluateSet(design,result.records,sources,result.campaigns));
});
