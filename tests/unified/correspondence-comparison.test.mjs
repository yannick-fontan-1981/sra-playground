import test from 'node:test';
import assert from 'node:assert/strict';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {versions,validate} from '../../scripts/unified/correspondence-comparison.mjs';

test('same sealed draw, frozen solver, paired wins, losses and interruptions',()=>{
  const b=read(versions.recover.asset),r=validate(b,'recover');
  assert.equal(digest(r),digest(b.report));
  assert.equal(r.principal.bases,40);
  assert.equal(r.principal.eligible.finite,200);
  assert.equal(r.principal.arms.model.pairs,123);
  assert.equal(r.principal.arms.model.robust.length,21);
  assert.equal(r.principal.arms.timing.gains,31);
  assert.equal(r.principal.arms.timing.losses,26);
  assert.equal(r.principal.arms.simple.switches.length,0);
  assert.equal(r.failures.length,184);
  assert.equal(r.all.model.exceptions,0);
  const [lag,compound]=['lag','compound'].map(k=>b.entries[0].outcomes.find(t=>t.control===k).cases[0].results);
  assert.equal(lag.model.initial,compound.model.initial);
  assert.equal(lag.model.actions[0],compound.model.actions[0]);
  assert.equal(lag.timing.actions[0],compound.timing.actions[0]);
  assert(!lag.model.credit&&lag.timing.credit);
  assert(compound.model.credit&&!compound.timing.credit);
  b.again[0].fingerprint='mismatch';
  assert.throws(()=>validate(b,'recover'));
});
test('paging never rewrites a decision from a previously completed trial',()=>{
  const b=read(versions.retest.asset),r=validate(b,'retest');
  assert.equal(digest(r),digest(b.report));
  assert.equal(r.failures.length,0);assert.equal(r.change.model.diffs.length,0);
  for(const t of Object.values(r.change)){
    assert.equal(t.unaffectedChanges,0);assert.equal(t.losses,0);
    for(const d of t.diffs)for(const outcome of d.match)if(outcome.first)
      assert.equal(outcome.first.at,outcome.interrupted);
  }
});