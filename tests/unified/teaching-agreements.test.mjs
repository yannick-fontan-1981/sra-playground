import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence,sum} from '../../scripts/unified/harness.mjs';
import {certify} from '../../scripts/unified/teaching-cycle.mjs';
import {reference} from '../../scripts/unified/teaching-sources.mjs';
import {checkFilms} from '../../scripts/unified/success-films.mjs';
import {circuits,turns,relations} from '../../scripts/unified/teaching-agreements.mjs';
import {reviewOrders} from '../../scripts/unified/success-orders.mjs';
import {inspectPrograms,forecasts} from '../../scripts/unified/success-programs.mjs';

const saved=n=>read(evidence+n+'.json.gz');
test('the signed historical paths survive an independent observation of the consequences',()=>{
  const a=certify('CATR',relations());
  const b=certify('LOGI',circuits('LOGI'));
  const c=certify('PIPE',turns());
  assert.equal(sum([a,b,c],t=>t.decisions),227);
  assert.equal(sum([a,b,c],t=>t.forks),669);
  assert.equal(sum([a,b,c],t=>t.tests.refuted),0);
  assert.equal(sum([a,b,c],t=>t.tests.open),6);
  const input=reference('LOGI');
  checkFilms(input,saved('U211c/finishes/LOGI'));
  const end=saved('U211c/decisions/LOGI').events.filter(t=>t.observation.credit);
  for(const r of end){
    assert(r.observation.detail.frames.length>1);
    assert(r.assessment.retained.includes('credit'));
    assert(r.assessment.retained.includes('set'));
    assert(r.assessment.retained.includes('test/same-tone'));
    assert.deepEqual(r.assessment.pending,['localEffect']);
  }
  const losses=saved('U211c/decisions/CATR').events.filter(t=>t.proposal.lost.length);
  assert.deepEqual(losses.map(t=>t.proposal.index),[15,17,24,27,28]);
});
test('an identical displayed outcome may conceal a different next addressee',()=>{
  const data=saved('U211r-paired');
  const review=reviewOrders(data,saved('U211r-orders'));
  const flow=review.find(t=>t.code==='PIPE');
  assert.equal(flow.equalDespiteFocus,74);
  assert.equal(flow.unchanged,0);assert.equal(flow.channels.matched,154);
  assert.equal(flow.channels.different,56);
  assert.equal(sum(review,t=>t.errors),0);
  assert.equal(sum(review,t=>t.unknown),76);
});
test('completeness of the ordering experiment is explicit rather than inferred from reversal',()=>{
  const results=inspectPrograms(saved('U211r-paired'),saved('U211r-programs'));
  assert.equal(sum(results,t=>t.reversed),18);
  assert.equal(sum(results,t=>t.losses),129);
  assert.equal(sum(results,t=>t.necessary),19);
  assert.equal(sum(results,t=>t.complete),7);
  const shown=forecasts(saved('U211s-paired'),results);
  assert.equal(sum(shown,t=>t.checked),92);
  assert.equal(sum(shown,t=>t.errors),0);
  const signals=shown.find(t=>t.code==='LOGI');
  assert.equal(signals.checked,0);
  assert.equal(signals.certain,1);
  assert.equal(signals.plans,16);
});
