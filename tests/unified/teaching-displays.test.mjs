import assert from 'node:assert/strict';
import {test} from 'node:test';
import {study,loadBook} from '../../scripts/unified/teaching-cycle.mjs';
import {reference,archive} from '../../scripts/unified/teaching-sources.mjs';
import {read} from '../../scripts/unified/harness.mjs';
import {distant} from '../../scripts/unified/teaching-displays.mjs';
const courses=['LS19','LS20'].map(c=>{
  const r=study(reference(c),loadBook(c),distant());
  assert.deepEqual(r,read(archive+'decisions/'+c+'.json.gz'));
  return r;
});
test('distinguish identity of the changing axis from its precise value and unexpected contacts',()=>{
  const rows=courses.flatMap(t=>t.events);
  assert.equal(rows.length,716);
  const contacts=rows.filter(t=>t.proposal.facts.role);
  assert.equal(contacts.length,105);
  assert(contacts.every(t=>t.assessment.retained.includes('axis')));
  assert.equal(contacts.filter(t=>t.assessment.revise.includes('device-effect')).length,11);
  const surprise=rows.filter(t=>t.assessment.revise.includes('axis'));
  assert.deepEqual(surprise.map(t=>t.proposal.index),[203,207]);
  const others=contacts.flatMap(t=>t.observation.detail.branches.map(b=>[t.proposal.index,b.axis]));
  assert.equal(others.length,210);
  assert.deepEqual(others.filter(([,x])=>x!=='none'),[[299,'shape'],[303,'paint'],[309,'paint']]);
});
test('preserve contradictions on reappearance and an open reading when the demand stays out of view',()=>{
  const trace=courses[1].events;
  const check=trace[361];
  assert(check.assessment.revise.includes('reappearing-demand'));
  const [target]=check.proposal.facts.targets;
  assert(!target.visible&&target.source<check.proposal.index);
  assert(trace.some(t=>t.assessment.pending.includes('reappearing-demand')));
  for(const t of trace)for(const d of t.proposal.facts.targets)
    assert(d.source==null||d.source<=t.proposal.index);
});
