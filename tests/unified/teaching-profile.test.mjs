import assert from 'node:assert/strict';
import {test} from 'node:test';
import {study,loadBook} from '../../scripts/unified/teaching-cycle.mjs';
import {reference,archive} from '../../scripts/unified/teaching-sources.mjs';
import {read} from '../../scripts/unified/harness.mjs';
import {profile} from '../../scripts/unified/teaching-profile.mjs';

const result=study(reference('DIM6'),loadBook('DIM6'),profile());
const events=result.events;
test('rebuild eight level programs from observations before opening the signal films',()=>{
  assert.deepEqual(result,read(archive+'decisions/DIM6.json.gz'));
  assert.equal(events.length,318);
  assert.deepEqual(result.summary.ends,[53,77,104,140,176,222,267,318]);
  assert.equal(result.summary.consultations,0);
  assert.equal(result.summary.forks,660);
  assert(events.every(t=>t.assessment.retained.length));
});
test('the two refusals leave a local hypothesis and the control contrast is kept separate',()=>{
  assert.deepEqual(events.filter(t=>t.assessment.revise.includes('active-core')).map(t=>t.proposal.index),[291,304]);
  assert.deepEqual(events.flatMap(t=>t.observation.detail.correction??[]).map(t=>[t.actor,t.at,t.category]),[[2,62,'barrier'],[0,30,'barrier']]);
  assert(events[268].assessment.revise.includes('other-core/1'));
  assert.equal(events.filter(t=>t.assessment.pending.length).length,10);
  const direct=events.flatMap(t=>t.observation.detail.contacts.filter(x=>x.kind==='observed'));
  assert.equal(direct.length,310);
  assert.equal(direct.filter(t=>t.ring===t.at).length,283);
  assert.equal(direct.filter(t=>t.at!=null).length,310);
});
test('measure the cargo independently and keep surface changes separate from structural effects',()=>{
  assert.equal(events.filter(t=>t.assessment.retained.includes('transfer')).length,59);
  assert.equal(events.filter(t=>t.assessment.retained.includes('uncover')).length,13);
  const checks=events.filter(t=>t.observation.detail.links);
  assert.equal(checks.length,278);
  assert(checks.every(t=>t.assessment.retained.includes('response-at-gates')));
  assert.equal(checks.filter(t=>t.observation.detail.links.some(x=>x.shift)).length,17);
  assert.deepEqual(checks.filter(t=>t.observation.detail.links.some(x=>x.visible&&!x.shift))
    .map(t=>t.proposal.index),[268,270,294]);
});
