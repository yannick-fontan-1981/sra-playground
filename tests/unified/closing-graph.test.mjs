import test from 'node:test';
import assert from 'node:assert/strict';
import {closingGraph,requirements} from '../../src/gsa/factors/closing-graph.mjs';
import {studyRelays} from '../../src/gsa/factors/relay-claims.mjs';
import {captureSearch} from '../../src/gsa/factors/line-contact.mjs';

const problem={initial:0,key:s=>s,accept:s=>s>=3,
  successors:s=>[[1,2],[0,3],[4]][s].map(state=>({command:state,state,uses:['use'+state]}))};
test('different named survivors can fulfill the same terminal property',()=>{
  const g=closingGraph(problem);
  const req=requirements(g,s=>['accepted',s]);
  assert(g.complete);
  assert.deepEqual(req().needed,['accepted']);
  assert.deepEqual(req(g.nodes[1]).needed,['accepted']);
  assert.deepEqual(req(g.nodes[2]).needed,['accepted',4]);
  const [rejected,possible]=g.exclude([1,3],[{members:['use1','use2']},{members:['use3']}]);
  assert.equal(rejected.status,'required in model');
  assert.deepEqual(possible.witness,[2,4]);
});
test('work limits and an unresolved command cannot certify a reservation',()=>{
  assert.equal(closingGraph(problem,2).complete,false);
  const q=closingGraph({...problem,successors:()=>[1,2].map(state=>({command:1,state}))});
  assert.equal(q.complete,false);
  assert.equal(requirements(q,()=>[]),undefined);
});
test('a consumable can matter despite an identical visual category',()=>{
  const key=i=>JSON.stringify([i,0]);
  const field={cells:new Map([0,1,2].map(i=>[key(i),{}])),law:{dirs:[[1,0],[-1,0]],rank:0,
    paired:new Map(),population:{exact:[2]}},bodies:new Map([0,1].map(i=>[key(i),[2,0]]))};
  const a=studyRelays(field),initial={bodies:field.bodies};
  assert.equal(a.estimate(initial),2);
  const route=captureSearch(field,field.law,initial,new Set(),2);
  assert.deepEqual(a.review(route.path,2).survivors.needed,[0]);
  assert.equal(studyRelays(field,1),undefined);
});
