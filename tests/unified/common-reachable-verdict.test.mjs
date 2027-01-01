import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {observations,asset} from '../../scripts/unified/reachable-verdict.mjs';

const {items,report:r}=read(asset);
test('observable replacement and stock exposure never follow a terminal frame',()=>{
  const c=r.totals.combined;
  assert.equal(r.results.combined.actions,7078);
  assert.equal(c.predicted,c.observed+c.terminal+c.unmeasured);
  assert.equal(c.converted,c.priced+c.overlooked);
  assert.equal(c.priced,c.correct);
  assert.equal(c.replenished,11);
  assert.equal(c.overlooked,7);
  assert.equal(c.unexplained,7);
  for(const {result:t}of items){
    assert(t.tests.rebuild&&t.tests.decisions&&t.tests.questions&&t.tests.physical);
    assert(!t.counts.offered&&!t.counts.selected);
  }
});
test('new supplies must be reached by the actual change of component',()=>{
  const a=r.byGame.SS07.trades.filter(t=>[136,155,188].includes(t.at));
  assert.deepEqual(a.map(t=>t.actual),[[1,2,1],[1,1,2],[0,1,3]]);
  assert.deepEqual(a.map(t=>t.released.length),[1,1,0]);
  assert(r.byGame.SS07.misses.some(t=>t.at===16&&t.revision==='exposed-condition'&&!t.anticipated));
});
test('a past measurement is bound to the forecast of the effective command',()=>{
  const t=structuredClone(items.find(t=>t.origin.code==='SS07').result);
  const row=t.tape[135];
  row.forecast.ways.find(w=>w.trade).trade.expected[0]++;
  t.data.receipts=digest(t.tape);
  assert.throws(()=>observations(t),assert.AssertionError);
  row.prior=digest([row.image,row.command,row.forecast]);
  t.data.receipts=digest(t.tape);
  assert.equal(observations(t).count.correct,8);
});
