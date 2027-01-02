import test from 'node:test';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
import {archive} from '../../scripts/unified/readiness/coverage.mjs';
import {pair,compareRestart,out} from '../../scripts/unified/readiness/restart.mjs';

const file=f=>JSON.parse(gunzipSync(readFileSync(f)));
const prior=file(archive),run=file(out);
test('all full suffixes, visible films and debits agree despite different prefix lengths',()=>{
  const result=pair(run,prior);
  assert.deepEqual(JSON.parse(JSON.stringify(result)),run.report);
  const {records,history,cold,fromK}=result;
  assert(records.every(t=>t.sameTail&&t.samePrices&&t.sameClosing));
  assert.equal(records.filter(t=>t.clockOffset).length,4);
  assert.equal(records.filter(t=>t.delta<0).length,5);
  assert.deepEqual([history.won,cold.won,fromK.won],[47,19,19]);
  assert.deepEqual([history.full,cold.full,fromK.full],[7,2,2]);
  assert.equal(records.find(t=>t.code==='LS20').first.local,3);
  assert.equal(records.find(t=>t.code==='SS10').delta,0);
  assert.equal(records.find(t=>t.code==='SS10').first.local,2);
});
test('a changed observation, prefix receipt, counter or boundary invalidates attribution',()=>{
  const ref=arm=>prior.items.find(x=>x.result.code==='LS19'&&x.arm===arm).result;
  const cold=run.items.find(x=>x.result.code==='LS19').result;
  for(const alter of [
    r=>r.interruption.received=r.opening,r=>r.interruption.clock++,
    r=>r.receipts[0].fingerprint='other',r=>r.interruption.at--,
    r=>r.interruption.first.stats.credits=0,r=>r.interruption.first.imports=''
  ]){
    const copy=structuredClone(cold);alter(copy);
    assert.throws(()=>compareRestart(ref('history'),copy,ref('credit')));
  }
});
