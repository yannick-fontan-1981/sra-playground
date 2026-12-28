import test from 'node:test';
import assert from 'node:assert/strict';
import {certify} from '../../scripts/unified/teaching-cycle.mjs';
import {distribution} from '../../scripts/unified/teaching-transmission.mjs';
import {links} from '../../scripts/unified/success-conduits.mjs';
import {digest,evidence,read} from '../../scripts/unified/harness.mjs';

test('registered locations survive a change in segmentation',()=>{
  const r=certify('HOLE',distribution());
  assert.equal(r.decisions,70);
  assert.equal(r.tests.refuted,0);
  assert.equal(r.tests.open,12);
  const {events}=read(evidence+'U211c/decisions/HOLE.json.gz');
  const via=events.filter(t=>t.proposal.facts.changed.length===5);
  assert.equal(via.length,1);
  assert.equal(via[0].proposal.facts.recipients,77);
  assert.equal(via[0].proposal.facts.hidden.length,1);
  assert.deepEqual(events.filter(t=>t.proposal.facts.owed.length).map(t=>t.proposal.index),[51,52]);
});
test('replaying an interrupted formation isolates the effect of each medium',()=>{
  const t=links();
  assert.equal(t.selective,10);assert.equal(t.receivers,14);
  assert.equal(t.tests.filter(t=>t.prior).length,1);
  assert.deepEqual(t.prices.at(-1),[24,22,21]);
  assert.deepEqual(t.omissions.map(t=>t.missing.length),[4,2]);
});
test('training with an unrelated rule is a negative control, not a source of truth',()=>{
  const path=evidence+'U211x-transmission-validation.json';
  const {result,proof}=read(path);
  assert.equal(digest(read(path+'.gz')),proof);
  const [old,prior,proposed,active,wrong,speculative]=result.totals;
  assert.equal(result.n,2880);assert.equal(result.synergies,result.interaction);
  assert.equal(result.composition[1],0);
  assert.equal(active.open,active.conflicts);
  assert.equal(active.served-prior.served,29);
  assert(olderSame(old,proposed));
  assert(speculative.served<old.served&&wrong.served<prior.served);
});
function olderSame(a,b){
  return a.correct===b.correct&&a.served===b.served&&a.wrong===b.wrong;
}
