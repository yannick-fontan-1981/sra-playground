import {test} from 'node:test';
import assert from 'node:assert/strict';
import {digest,read} from '../../scripts/unified/harness.mjs';
import {asset,baseline} from '../../scripts/unified/relational/algebra-baseline.mjs';
import {asset as tables,compareFinite} from '../../scripts/unified/relational/algebra-capacity.mjs';

test('Git objects, type-only imports, student manifests and recorded calls are disjoint',()=>{
  const z=baseline(),v=z.counts;
  assert.equal(digest(read(asset)),digest(z));
  assert.deepEqual([v.historical,v.allDirect,v.direct,v.typeOnly,v.callers],[57,12,11,3,13]);
  assert.equal(v.applicationSites,59);
  assert.deepEqual([v.admitted,v.consumers],[0,0]);
  assert.deepEqual([v.queries,v.calls,v.before,v.return],[6301,7928,7234,694]);
  assert.equal(v.namedRecords,19);
  assert.equal(z.checks.lines,19);
  assert.equal(z.checks.rooms.U917b.atlas,z.checks.rooms.U920b.atlas);
});

test('reconstruct the option order and Hall quantity from pre-emission fields only',()=>{
  const {hall,counter,prospective,examples}=read(asset).operations;
  assert.equal(prospective,'not recorded');
  assert.deepEqual(hall.map(t=>t.at),[25,35,56,74,95]);
  assert(hall.every(t=>t.result===0&&t.accepted==='compatible'));
  assert.equal(counter.readings,counter.scored+counter.additional);
  assert.equal(counter.scored,counter.emitted);
  assert.equal(counter.single+counter.multiple,counter.scored);
  assert.deepEqual([counter.multiple,counter.againstFirst,counter.commandDifference],[642,405,326]);
  assert.deepEqual([examples.changed.first.d,examples.changed.command.d],[1,2]);
});

test('timing changes the operational meaning of the simultaneous deficit',()=>{
  const x=compareFinite();
  assert.equal(digest(x),digest(read(tables)));
  assert.deepEqual(x.summary.byPeriod,[247,343,298]);
  assert.equal(x.summary.different,96);
  const twin=x.rows[73];
  assert.deepEqual(twin.domains,[[0],[0],[0]]);
  assert.deepEqual(twin.truth,[false,true,false]);
  assert.equal(twin.shortage,2);
  assert.equal(x.unknown.satisfiable,null);
});
