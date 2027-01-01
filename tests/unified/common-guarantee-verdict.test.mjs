import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readData,pairs} from '../../scripts/unified/redistribution-results.mjs';
import {summary,overview,focal,external} from '../../scripts/unified/guarantee-results.mjs';

const data=readData(focal),aggregate=summary(data),outside=readData(external);
const get=id=>pairs(data).find(t=>t.id===id).y;
test('all attainable C outcomes are reached on the exposed seed, never through an extra grant',()=>{
  const model=aggregate.stats.model;
  assert.equal(model.wins,512);
  assert.equal(model.robust,256);
  assert.equal(model.cuts,0);
  assert.equal(model.command,2125);
  assert.equal(aggregate.relative.direct.changed,0);
  assert.equal(aggregate.relative.permuted.changed,0);
  for(const t of pairs(data))assert(t.y.model.every(r=>r.won===t.feasible));
  assert.deepEqual(aggregate.interaction,{both:-2,episodes:-2,bare:1,restricted:4,strict:[]});
});
test('a valid reprojection rescues an opening and an indiscriminate one loses another',()=>{
  const z=get('Z/23/1');
  assert(z.prior[0].log[0].abstain&&z.existing[0].log[0].abstain);
  const e=z.model[0].log[0];
  assert.deepEqual(e.command,[16,19]);
  assert.equal(e.branches,22);
  assert.equal(e.assembly.bound,6);
  assert.equal(e.assembly.transfers,15);
  assert(e.assembly.fallback>e.assembly.available);
  const x=get('X/23/1');
  assert(x.jointUnbudgeted.every(t=>t.log[0].abstain));
  assert(x.model.every(t=>t.won)&&x.joint.every(t=>t.won));
  assert(x.joint[0].log[0].assembly.checked<x.jointUnbudgeted[0].log[0].assembly.checked);
});
test('quantity fallback recovers four identical openings and reduces the successful traces by six gestures',()=>{
  const r=overview(outside.stock);
  assert.deepEqual(r.unbudgeted.losses,[29,32,35,47]);
  assert.deepEqual(r.model.losses,[]);
  assert.equal(r.model.protected,4);
  assert.equal(r.model.changes.length,6);
  assert.equal(r.passive.changes.length,0);
  const total=k=>outside.stock[k].rows.reduce((s,x)=>s+(x.credit?x.commands:0),0);
  assert.deepEqual([total('prior'),total('model'),total('passive')],[215,209,215]);
  assert.equal(r.simple.won,32);
});
test('costly activations on assignment never become a credit, with and without the earlier pending precondition',()=>{
  for(const [k,s]of [['placements',1140],['retained',1149]]){
    const t=overview(outside[k]);
    assert.equal(t.model.won,s);
    assert.equal(t.model.influence,2400);
    assert.equal(t.model.changes.length,0);
    assert.equal(t.model.actions,22344);
    assert.equal(t.model.edges-t.prior.edges,309864);
  }
});
