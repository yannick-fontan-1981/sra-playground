import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {subjects,patterns,archivedSubjects} from '../../scripts/unified/variation-book.mjs';
import {compare} from '../../scripts/unified/intervention-profiles.mjs';

test('the complete selection profile compares every slot, scale and polarity without relying on totals',()=>{
  const ledger=read(evidence+'U448g-bindings.json.gz');
  const book=archivedSubjects(Object.keys(ledger.rows)),ideas=patterns();
  const result=compare(ledger,book,ideas);
  assert.deepEqual(result,read(evidence+'U448j-choice-profiles.json'));
  assert.equal(result.summary.availability,1);
  assert.equal(result.summary.indices,2);
  const [restores]=result.selection.filter(t=>t.length===13);
  assert.deepEqual(restores,book.filter(t=>t.contract.method==='restore').map(t=>t.id));
  const obs=ledger.rows[book[0].id].evidence.at(-1);
  obs.off='A'+obs.off.slice(1);
  const changed=compare(ledger,book,ideas);
  assert.equal(changed.summary.indices,3);
  assert.equal(changed.summary.counts,2);
  assert.throws(()=>compare(ledger,book.slice(1),ideas));
  assert.throws(()=>compare(ledger,book,ideas.slice(1)));
});
test('historic runs and current proposals use the same initial contracts',()=>{
  const book=subjects(),old=read(evidence+'U295a-bindings.json.gz');
  const prior=compare(old,archivedSubjects(Object.keys(old.rows)));
  assert.equal(prior.summary.subjects,214);
  assert.equal(prior.summary.indices,2);
  assert.equal(book.filter(t=>t.initial).length,207);
});
