import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {certify} from '../../scripts/unified/teaching-cycle.mjs';
import {materials,queues,scopes} from '../../scripts/unified/teaching-finances.mjs';
import {inspectSuffixes,plateau} from '../../scripts/unified/success-suffixes.mjs';

const saved=n=>read(evidence+n+'.json.gz');
test('physical balance and order are read before the transition to the next scene',()=>{
  for(const [name,method,n]of [['CRAF',materials,106],['RECR',queues,53]]){
    const s=certify(name,method(name));
    assert.equal(s.decisions,n);assert.equal(s.counts.supported,n);
    const {events}=saved('U211c/decisions/'+name);
    const end=events.filter(t=>t.observation.credit);
    assert.equal(end.length,6);
    assert(end.every(t=>t.observation.detail.at>0&&t.observation.detail.at<t.observation.images-1));
  }
  assert.equal(plateau([2,3,4,4],n=>n),undefined);
  assert.equal(plateau([1,1,3,3,4,4],n=>n).a,3);
});
test('physical confirmation need not follow logical certainty',()=>{
  const s=certify('DICO',scopes('DICO'));
  assert.equal(s.tests.open,4);
  const {events}=saved('U211c/decisions/DICO');
  const end=events.filter(t=>t.observation.credit);
  assert.deepEqual(end.map(v=>v.proposal.facts.belief.length),[1,2,2,2,2,1]);
  assert.equal(events.filter(v=>v.proposal.facts.focus).length,27);
  assert.equal(events.filter(v=>v.observation.detail.observation?.spread).length,9);
  assert(events.filter(t=>t.proposal.facts.focus).every(t=>t.observation.detail.remaining.length===t.proposal.facts.belief.length));
});
test('withholding, replacing and commuting a command have different measured costs',()=>{
  const args=['paired','old','orders','materials'].map(k=>saved('U211u-'+k));
  const {queues:q,stock:s}=inspectSuffixes(...args);
  assert.deepEqual(q.before,[1,2,1,1,3,1]);
  assert.deepEqual(q.after,[1,2,2,2,4,3]);
  assert.equal(q.rejoined,2);
  assert.equal(q.solutions,1200);
  assert.equal(q.swapped+q.removed+q.substituted,94);
  assert.equal(q.valid+q.losses,65);
  assert.equal(s.withdrawals,16);
  assert.equal(s.substituted,43);
  assert.equal(s.released,45);
  args[2].results[0].outcome.a.left=[];
  assert.throws(()=>inspectSuffixes(...args));
});
