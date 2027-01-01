import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset,realizations} from '../../scripts/unified/crossing-realization-verdict.mjs';
import {policies} from '../../scripts/unified/crossing-realization-options.mjs';
const b=read(asset),r=b.report;
const get=(code='SS07',a='model')=>b.items.find(t=>t.arm===a&&t.result.code===code).result;

test('each proposal has a radius, an independently checked state at each seam and an observed prefix',()=>{
  const m=get();
  assert.equal(b.items.length,800);
  assert.equal(m.hash,'bc9a8314189a1a8e9f2619c3f16810d0a5063e330a91e41db854a076543cf3f8');
  assert.deepEqual(m.cost,[46,63,30,75,65,55,97,136]);
  const [a,c,t]=r.transport.model.SS07;
  assert.deepEqual([a,c,t].map(v=>[v.at,v.steps,v.result.selected]),[[22,25,25],[110,30,30],[457,111,111]]);
  assert.deepEqual(t.result,{selected:111,observed:109,partial:1,restored:1,credit:true,unresolved:[]});
  assert.deepEqual(t.jobs,[{holes:[108,109,110],plates:[204],side:[204]}]);
  assert.deepEqual([t.expanded,t.transitions,t.relation.radius,t.relation.steps],[1035,6210,6,1]);
  const x=structuredClone(m);
  x.events[456].proof.attempts[0].transport.phases[1].state.bridges.pop();
  assert.throws(()=>realizations(x,policies.model.surface));
});

test('an unobserved support needs a visible holder and a subsequent confirmation',()=>{
  const m=get(),x=structuredClone(m);
  const [, , , hidden,confirmed]=r.transport.model.SS07;
  assert.deepEqual([hidden.site,hidden.at,hidden.used,confirmed.at,confirmed.observation],
    [108,523,true,524,'confirmed']);
  x.events[522].review.reads[0].obscured[0].holder='agents';
  assert.throws(()=>realizations(x,policies.model.surface));
  for(const k of ['exposed','refused']){
    const y=get('SS07',k);
    assert.deepEqual(y.steps,m.steps.slice(0,523));
    assert.equal(y.won,7);
  }
});
test('new credits need both interpretation and use of the means within the measured budget',()=>{
  assert(r.audit.every(t=>t.direct&&t.stable));
  for(const k of ['initial','present','compact','fixed','paid','local','separated','together']){
    const x=get('SS07',k);
    assert.deepEqual(x.steps,get().steps.slice(0,456));
    assert.equal(x.won,7);
  }
  assert.equal(r.transport.paid.SS07.find(t=>t.at===457).steps,111);
  assert.equal(r.transport.paid.SS07.find(t=>t.at===457).delivered,false);
  for(const k of ['first','direct','permuted','inherited'])assert.equal(get('SS07',k).hash,get().hash);
  for(const k of ['characters','tariff']){
    const x=get('SS07',k);
    assert.deepEqual(x.steps,get().steps.slice(0,497));
    assert.equal(x.events.at(-1).proof.attempts[0].cut,'surface-budget');
  }
});
test('changing the representation cost has a separate effect and a transport plan can be interrupted',()=>{
  for(const k of ['tariff','characters','prior'])assert.equal(get('SS08',k).won,1);
  for(const k of ['compact','initial','model','paid'])assert.equal(get('SS08',k).won,3);
  const [p]=r.transport.model.SS08;
  assert.deepEqual([p.at,p.steps,p.result.selected,p.result.credit],[139,38,29,false]);
  const x=get('SS08');
  assert.equal(x.events[167].proof.project.revalidated,false);
  assert.deepEqual([170,172].map(i=>x.events[i-1].review.outcome),['contradicted','contradicted']);
});