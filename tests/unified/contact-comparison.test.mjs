import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {verifyContactCounts} from '../../scripts/unified/contact-comparison.mjs';

test('Nomination withdrawal distinguishes changed choices from solved problems',()=>{
  const a=read('docs/unified/evidence/U623i-advice.json.gz');
  assert.equal(a.which,'hidden');
  assert.equal(a.roster.length,2);
  for(const r of a.runs){
    assert.equal(r.won,3);
    assert.equal(r.gestures,270);
    verifyContactCounts(r.counts,r.gestures,r.won);
    for(const record of r.records){
      assert.equal(record.active.length,record.counts.selected);
      verifyContactCounts(record.counts,record.gestures,record.won);
    }
  }
  const [observer,arrangements,inquiry]=a.runs;
  assert.equal(observer.counts.selected,0);
  assert.equal(arrangements.counts.selected,10);
  assert.equal(arrangements.counts.matched,10);
  assert.equal(arrangements.counts.ownCredit,0);
  assert.equal(inquiry.counts.restored,1);
  assert.equal(a.pairs[0].changes[0].first,12);
  assert.equal(a.pairs.at(-1).changes.length,0);
  assert.throws(()=>verifyContactCounts({...arrangements.counts,ownCredit:4},270,3));
  assert.throws(()=>verifyContactCounts({...inquiry.counts,offered:0},270,3));
});
