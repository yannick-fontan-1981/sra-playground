import assert from 'node:assert/strict';
import test from 'node:test';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {results,asset} from '../../scripts/unified/symbol-observations-verdict.mjs';

test('a coincidental opening in a row is kept, not silently discarded as a non-target',()=>{
  const archive=read(asset),r=results(archive),g=r.groups.all;
  assert.deepEqual(r,archive.report);
  assert.deepEqual([g.games,g.gestures,g.hosts,g.detected,g.withNeed,g.first,g.exhausted],
    [40,7078,3,213,184,2,525]);
  assert.deepEqual([r.cases.SB26.withNeed,r.cases.SB26.needOnOpening],[6,false]);
  assert.deepEqual(r.cases.TR87.kinds,{'complete-consequence':103,'revise-correspondence':51});
  assert.deepEqual(r.cases.SERI.kinds,{'restore-gap':24});
  assert.deepEqual(Object.values(r.cases).filter(t=>t.cuts).length,9);
  const i=archive.items.findIndex(x=>x.origin.code==='SERI'),x=archive.items[i];
  x.result.events[0].first.billing.left.edges++;
  x.seal=archive.index.receipts[i]=digest(x.result);
  assert.throws(()=>results(archive),assert.AssertionError);
});