import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Stock,exchange,simplify,restoreLayout,commitment} from '../../src/gsa/factors/residual-stock.mjs';
const q={initial:[0,1,2,null,null,null],goals:[3,4,5],empty:'e',points:['0,1','1,1','2,1','3,1','4,1','5,1'],kinds:['a','b','c']};
const scene=state=>({objects:state.map((t,i)=>({p:[i,1],kind:t==null?q.empty:q.kinds[t]}))});
test('a displaced item has a new source, and raw erasure loses two dependencies',()=>{
  const h=new Stock(q);
  assert(!h.record(0,4,scene(h.state)));
  assert(!h.events.length);
  for(const [i,j]of [[0,4],[2,4],[4,5],[2,3],[1,4]]){
    assert(h.record(i,j,scene(exchange(h.state,i,j))));
    assert(h.residual());
  }
  const plan=h.residual();
  assert.equal(plan.remaining,0);
  assert.deepEqual(plan.projection.removed,[0,1]);
  assert.deepEqual(plan.projection.stale,[2,3]);
  assert.equal(plan.projection.saved,2);
  assert.equal(plan.projection.erasureWorks,false);
  assert.equal(simplify(q.initial,[{from:3,to:0}],q.goals),undefined);
});
test('cycles require observed exchange permission, known prerequisites preclude the shortcut',()=>{
  const stuck=[null,null,null,1,0,2];
  assert.equal(restoreLayout(stuck,q.goals),undefined);
  assert.equal(restoreLayout(stuck,q.goals,true).moves.length,1);
  assert.equal(commitment({items:[{where:[0]}],capacity:[1],precedence:[[0]]}),undefined);
  assert.equal(restoreLayout([0,null],[0,1]),undefined);
  assert.equal(restoreLayout([0,1],[0,0]),undefined);
});
test('a selection can change the order but never the final allocation',()=>{
  const t=new Stock(q);
  const move=t.residual(2);
  assert.deepEqual(move.moves[0],[2,5]);
  assert.equal(move.projection.saved,0);
});
