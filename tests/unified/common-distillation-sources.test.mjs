import assert from 'node:assert/strict';
import test from 'node:test';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {attribution,ledger} from '../../scripts/unified/distillation-sources.mjs';
import {identity,schedule} from '../../scripts/unified/historical-withdrawals.mjs';

const source=read(ledger);
test('H pairs every stated claim with its own reading, including unknowns',()=>{
  assert.equal(digest(source),identity);
  const q=attribution(source);
  assert.deepEqual([q.commands,q.questions,q.predictions,q.unique,q.links],[7078,7075,62036,26,67]);
  assert.deepEqual(q.general,{true:43005,false:11700,unknown:7331});
  assert.deepEqual(q.intent,{true:7749,false:71,unknown:133});
  assert.equal(q.mixed,5228);
  assert.equal(q.verdicts.refuted,5277);
  const matches=source.rows.flatMap(r=>r.events).filter(t=>{
    const expected=t.claims.filter(c=>c.intended);
    return t.outcome==='refuted'&&expected.length&&expected.every(x=>x.matched===true);
  });
  assert.equal(matches.length,5001);
});
test('all pairs fixed before execution, no extra initiation and no directed removal of recovery',()=>{
  const plan=schedule();
  assert.equal(plan.filter(t=>t.relation==null).length,40);
  assert.equal(plan.filter(t=>t.relation==='relative').length,11);
  assert.equal(plan.filter(t=>t.relation==='access').length,6);
  assert.equal(plan.some(t=>['undo','reset'].includes(t.relation)),false);
  assert.equal(plan.filter(t=>t.relation==='reconciliation').length,4);
  for(const row of source.rows){
    const changes=plan.filter(t=>t.relation&&t.code===row.code).map(t=>t.relation);
    assert.deepEqual(changes,[...new Set(row.events.map(t=>t.relation).filter(Boolean))].sort());
  }
});
test('mismatching a claim or erasing an admission fails reconciliation',()=>{
  const x=structuredClone(source);
  const y=x.rows[0].events.flatMap(t=>t.claims).find(t=>t.matched===true);
  y.matched=false;
  assert.throws(()=>attribution(x));
  assert.throws(()=>attribution({...source,rows:source.rows.slice(1)}));
});
