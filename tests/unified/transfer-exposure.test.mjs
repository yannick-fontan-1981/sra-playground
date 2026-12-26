import test from 'node:test';
import assert from 'node:assert/strict';
import {evidence,read} from '../../scripts/unified/harness.mjs';
import {partition} from '../../scripts/unified/transfer-exposure.mjs';

const score=()=>read(evidence+'U120t-score.json');
const index=()=>read('docs/unified/distillation/sources.json');
const bank=()=>read(evidence+'U28-bank.json.gz');

test('having a reasoning description differs from supplying a demonstration',()=>{
  const {rows,exposure:x}=partition(score(),index(),bank());
  assert.equal(x.teachers.games,50);
  assert.equal(x.describedOutside.games,50);
  assert.equal(x.notDescribed.games,38);
  assert.equal(x.notDescribed.levels+x.describedOutside.levels,x.untrained.levels);
  assert.equal(x.notDescribed.with.games+x.describedOutside.with.games,x.untrained.with.games);
  assert.equal(x.notDescribed.groups,5);
  assert.equal(rows.find(r=>r.code==='RSRV').kinship,rows.find(r=>r.code==='RLAI').kinship);
  assert(rows.every(r=>!r.demonstrated||r.described));
});
test('a missing source or regrouping a relative invalidates the summary',()=>{
  const data=index(),split=bank();
  delete data.games.LS20;
  assert.throws(()=>partition(score(),data,split));
  split.identities[0].fold++;
  assert.throws(()=>partition(score(),index(),split));
});
