import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {evaluate,render} from '../../scripts/unified/repertoire-report.mjs';

const x=evaluate();
test('Published tables derive from the applications and paired replay evidence',()=>{
  assert.equal(readFileSync('docs/unified/repertoire.md','utf8').replaceAll('\r\n','\n'),render(x));
  assert.deepEqual(x.all.map(t=>t.attempts),[230,360,400,320]);
  assert.equal(x.all.reduce((a,t)=>a+t.steps,0),240956);
  assert.equal(x.withdrawals.length,35);
  assert.equal(x.withdrawals.filter(w=>w.loss).length,30);
  assert.equal(x.withdrawals.filter(w=>w.finished).length,17);
  assert.equal(x.withdrawals.filter(w=>w.gain).length,0);
  assert.equal(x.withdrawals.filter(w=>w.cells.every(c=>!c.changed)).length,5);
  const first=x.withdrawals.find(w=>w.name==='reasoning.revision.disprove');
  assert.equal(first.n,1024);
  assert.equal(first.loss,20);
  assert.equal(first.cells.filter(c=>c.delta).length,8);
});
test('Eight repetitions of each crossed contrast have the same control sequences',()=>{
  assert(x.cycle.every(k=>k.identical.length===8));
  assert.deepEqual(x.cycle.map(k=>k.totals.won),[25,25,39,41]);
  assert.deepEqual(x.cycle.map(k=>k.totals.finished),[0,0,1,3]);
  assert.deepEqual(x.cycle.map(k=>k.totals.actions),[1149,1136,1884,2057]);
  assert.deepEqual(x.cycle[3].credits.map((a,i)=>a-x.cycle[1].credits[i]-x.cycle[2].credits[i]+x.cycle[0].credits[i]),
    [1,1,0,0,0,0,0,0,0,0]);
});
test('Transformed control replays are identical to the published transformed reference',()=>{
  assert(x.controls.every(t=>t.n===100&&t.metrics.finished===38&&t.metrics.actions===22026&&t.metrics.won===461));
});
