import test from 'node:test';
import assert from 'node:assert/strict';
import {assess} from '../../scripts/unified/method-results.mjs';
import {identify} from '../../src/gsa/factors/processes.mjs';
function example(){
  const state={turn:0,crates:[],mirrors:[],threats:[],bridges:[2]};
  const ending={...state,agents:[7]},actual={...state,agents:[1]};
  const a={affinity:{current:{sites:[7]},graph:{provided:true,selected:[
    {effect:{role:'surface',sites:[2]},requires:[]},
    {effect:{role:'participant',sites:[7]},requires:[{role:'surface',sites:[2]}]}]},legs:2}};
  const project={ending,assembled:true,steps:[{d:3},{d:1}],
    legs:[{after:identify(actual)},{after:identify(ending)}]};
  const events=[{proof:{command:{d:3},project,cost:{}},
    review:{reads:[{relation:'mobility',actual}]}},
    {proof:{command:{d:1},project:{revalidated:true,legs:project.legs.slice(1)}},
      review:{credit:true,reads:[]}}];
  return {events,a};
}
test('a credit closes a forecast path without inventing an observed final image',()=>{
  const {events,a}=example(),x=assess(events,0,a);
  assert.deepEqual(x.built.links,[[0,1]]);
  assert(x.built.given);
  assert.equal(x.used.matched,2);
  assert.equal(x.used.revalidated,1);
  assert.equal(x.used.forecast,1);
  assert.deepEqual(x.used.credits,[2]);
  assert.deepEqual(x.used.arrivals,[]);
});
test('a failed forecast or changed command breaks attribution at the earliest divergence',()=>{
  const {events,a}=example();
  events[1].proof.command={d:2};
  assert.equal(assess(events,0,a).used.interrupted,2);
  events[0].review.reads[0].actual.agents=[3];
  assert.equal(assess(events,0,a).used.miss,1);
  assert.deepEqual(assess(events,0,a).used.credits,[]);
});
