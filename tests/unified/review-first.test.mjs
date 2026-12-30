import {test} from 'node:test';
import assert from 'node:assert/strict';
import {revise} from '../../scripts/unified/order-measurements.mjs';
import {ask,evaluate} from '../../scripts/unified/review-after-action.mjs';
import {reviewFirst,relevance} from '../../src/gsa/factors/review-first.mjs';

const kind='point.point',margin=.05;
const prior={kind,projected:0,changed:false,contrast:{history:[],now:[],possible:[],effect:[]}};
const effect=[['common',1],['exit',-1]];
const lost=[['exit',-1]],added=[['common',1]];
const weights=new Map([['effect/enable/common',.8],[kind+'/effect/enable/common',.4],
  ['effect/lose/exit',-.5],[kind+'/effect/lose/exit',-.3]]);
const make=(measured,models=[],predicted=[])=>({models,predicted,measured});

test('an unavailable simulation does not receive a public reading until availability itself is relaxed',()=>{
  const sides=[make(effect),make([])];
  assert.deepEqual(revise(prior,sides,'kept'),prior);
  assert.deepEqual(revise(prior,sides,'material'),prior);
  const actual=revise(prior,sides,'open');
  assert(actual.changed);
  assert.equal(actual.projected,2);
  assert.deepEqual(actual.contrast.possible,[]);
  assert(actual.contrast.effect.some(([k,v])=>k==='lose/exit'&&v===1));
  const opposite=revise(prior,sides.toReversed(),'open');
  assert.deepEqual(opposite.contrast.effect,actual.contrast.effect.map(([k,v])=>[k,-v]));
  assert.deepEqual(revise(prior,[sides[0],sides[0]],'open').contrast.effect,[]);
});
test('a model predicting no change can be wrong about the content while still available',()=>{
  const blank={...prior,projected:1};
  const sides=[make(effect,['route']),make([])];
  assert.deepEqual(revise(blank,sides,'kept'),blank);
  const observed=revise(blank,sides,'material');
  assert.equal(observed.projected,1);
  assert(observed.contrast.effect.some(([k])=>k==='route/enable/common'));
  assert.deepEqual(revise(blank,[make([],['route'],[{model:'route',delta:effect}]),sides[1]],'kept'),observed);
});
test('a missing response defers to a prior, a measured empty change does not',()=>{
  assert(Math.abs(relevance(weights,kind,effect)-.1)<1e-9);
  const start={weights,kind,initial:.1,observed:[],mean:.3,margin};
  assert(reviewFirst(start).reverse);
  assert(!reviewFirst({...start,unseen:[[]]}).reverse);
  assert(!reviewFirst({...start,observed:added}).reverse);
  assert(reviewFirst({...start,observed:lost,mean:0}).reverse);
  assert(!reviewFirst({...start,mean:.15}).reverse);
  assert.throws(()=>reviewFirst({...start,observed:undefined}));
});
test('the revealed side alone determines each one-reading decision, independently of the answer',()=>{
  const cfg={reviewMargin:margin},model={before:new Map(),weights,means:new Map([[kind,.25]])};
  const sample={record:prior,forecast:prior,sign:1,required:true,sides:[make([]),make(added)]};
  for(const [j,first]of [1,-1].entries()){
    const row=x=>ask(model,x,cfg,'prior').find(t=>t.first===first);
    const from={...sample,sides:j?[make(added),make([])]:sample.sides};
    const other=structuredClone(from);
    other.sign=-1;other.required=false;other.sides[1-j].measured=lost;
    const a=row(from),b=row(other);
    assert.equal(a.mass,.5);assert.equal(a.first,first);
    for(const m of ['start','simulated','zero','mean','predicted'])assert.equal(a.choices[m],b.choices[m]);
    assert.notEqual(a.choices.both,b.choices.both);
  }
});
test('initial ties use both orientations, harmless swaps cost two and rewards do not leak',()=>{
  const c=first=>({first,mass:.5,choices:{mean:first<0}});
  const x={sign:1,required:true,uniform:[c(1),c(-1)]};
  const r=evaluate([x,{...x,required:false}],'uniform');
  assert.equal(r.initial,1.5);assert.equal(r.metrics.mean.switches,1);
  assert.equal(r.metrics.mean.extra,2);assert.equal(r.metrics.mean.gains,.5);
  assert.equal(r.metrics.mean.total,2);
  assert.equal(evaluate([{...x,sign:-1}],'uniform').metrics.mean.net,-.5);
});
