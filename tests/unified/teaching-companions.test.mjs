import test from 'node:test';
import assert from 'node:assert/strict';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {activeLineage,inventory,manifest,verifyLinks} from '../../scripts/unified/teaching-register.mjs';
import {reference,archive} from '../../scripts/unified/teaching-sources.mjs';
import {verifyExtra,additionalReference} from '../../scripts/unified/teaching-admissions.mjs';
import {loadBook,study} from '../../scripts/unified/teaching-cycle.mjs';
import {coupledReview} from '../../scripts/unified/teaching-companions.mjs';
import {decisionsOf} from '../../scripts/unified/widening-pairs.mjs';

const code='M0R0';
test('the live HID index adds a recovered teacher once and preserves the frozen benchmark',async()=>{
  const cohort=activeLineage();
  const frozen=cohort.past.summary;
  assert.equal(frozen.games,60);
  assert.equal(frozen.units,414);
  const now=inventory(cohort);
  assert.deepEqual(now,read(manifest));
  assert.equal(now.rows.filter(t=>t.code===code).length,1);
  const row=now.rows.find(t=>t.code===code);
  assert(row.teacher);
  assert.equal(row.levels,6);
  assert.equal(row.decisions,202);
  assert.equal(row.models,7);assert.equal(row.principles,7);
  assert.equal(decisionsOf(code).length,202);
  await verifyLinks(cohort.added);
});
test('a changed terminal image or broken approval must not certify coverage',()=>{
  const data=additionalReference(code);
  const i=data.trace.events.findIndex(t=>t.credit);
  data.packets[i][0]=data.packets[i].at(-1);
  assert.throws(()=>verifyExtra(data));
  const closed=reference(code);
  const book=loadBook(code);
  book.levels[0].program=book.levels[0].program.split(' ').slice(1).join(' ');
  assert.throws(()=>study(closed,book,coupledReview()));
});
test('independent prefix predictions retain real contradictions and observe all transition images',()=>{
  const ref=reference(code);
  const result=study(ref,loadBook(code),coupledReview());
  assert.equal(digest(result),digest(read(archive+'decisions/'+code+'.json.gz')));
  assert.equal(result.summary.consultations,202);
  assert.equal(result.summary.forks,417);
  assert.equal(result.events.reduce((n,r)=>n+r.observation.detail.images.length,0),207);
  const trained=result.events.filter(t=>t.proposal.facts.issued);
  assert.equal(trained.filter(t=>t.assessment.revise.includes('issued-poses')).length,7);
  for(const t of result.events.filter(t=>t.observation.credit)){
    assert(t.assessment.retained.includes('issued-credit'));
    assert(t.assessment.retained.includes('issued-poses'));
    assert.equal(t.observation.detail.images[0].role,'response');
  }
  assert(result.summary.tests.refuted>0&&result.summary.tests.open>0);
  assert.deepEqual(result.summary.ends,ref.source.steps.flatMap((s,i)=>ref.trace.events[i].credit?[i+1]:[]));
});
