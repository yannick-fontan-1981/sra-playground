import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {verifyReserve} from '../../scripts/unified/reserve-comparison.mjs';
import {minimum,distinguishable} from '../../scripts/unified/reserve-world.mjs';

const files=read(evidence+'U690c-reserve.json.gz');
const {totals,quality,rows}=files;
const count=(k,law)=>rows.filter(r=>quality[r.base].spec.law===law&&r[k].metrics.won).length;

test('U690 transfer replays the public previews and the actual actions for ten arms',()=>{
  assert.equal(verifyReserve(files),144);
  assert.equal(Object.values(totals).reduce((s,t)=>s+t.actions,0),8085);
  assert.equal(quality.length,36);
  assert.equal(new Set(quality.map(t=>t.pair)).size,12);
  assert.equal(quality.filter(t=>t.shortest<=t.spec.remaining).length,28);
  for(const t of quality){
    assert.equal(minimum(t.spec),t.shortest);
    assert.deepEqual(distinguishable(t.spec),t.observable);
    assert(t.observable.guarantee);
    assert.equal(new Set(rows.filter(r=>quality[r.base].pair===t.pair).map(r=>r.learned.opening)).size,4);
  }
  for(const k of ['learned','cold','direct','simple','passive']){
    assert.deepEqual(['conditional','finite','refusal'].map(l=>count(k,l)),[48,32,16]);
    assert.equal(totals[k].actions,772);
  }
  assert.deepEqual(['fixed','information','permuted','without','random'].map(k=>totals[k].cleared),[80,95,64,48,0]);
});

test('U690 separates corrections to an analogy from a gain over local learning',()=>{
  const differing=rows.filter(t=>JSON.stringify(t.learned.commands[0])!==JSON.stringify(t.cold.commands[0]));
  assert.equal(differing.length,36);
  assert(rows.every(t=>t.learned.metrics.won===t.cold.metrics.won));
  const mistaken=rows.filter(t=>t.permuted.metrics.won&&!t.learned.metrics.won);
  assert.deepEqual(mistaken.map(t=>[t.base,t.v]),[[7,2]]);
  assert.equal(rows.filter(t=>!t.permuted.metrics.won&&t.learned.metrics.won).length,33);
  const avoidable=rows.filter(t=>!t.learned.metrics.won&&quality[t.base].shortest<=quality[t.base].spec.remaining);
  assert.deepEqual([...new Set(avoidable.map(t=>t.base))],[7,16,25,34]);
  assert.equal(avoidable.length,16);
  for(const r of rows){
    const l=quality[r.base].spec.law;
    const {journal}=r.learned;
    const change=journal.find(t=>t.review?.abandoned);
    if(l==='conditional'){assert.equal(change,undefined);continue}
    assert(change);
    assert.equal(change.review.status,l==='finite'?'refuted':'refused');
    if(l==='refusal'){
      const next=journal[change.prior.at];
      if(next){
        assert.notDeepEqual(change.prior.command,next.prior.command);
        assert.notEqual(next.prior.question.source,'external');
      }
    }
  }
  const step=rows.find(t=>t.base===8&&!t.v);
  const [a,b]=step.learned.journal;
  assert.deepEqual(a.review.expected,[1,1,1]);
  assert.deepEqual(a.review.observed.vector,[1,2,0]);
  assert.deepEqual([a.prior.command.p,b.prior.command.p],[[32,10],[11,10]]);
  assert(step.learned.metrics.won&&!step.fixed.metrics.won);
});
