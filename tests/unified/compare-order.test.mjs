import assert from 'node:assert/strict';
import test from 'node:test';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {OrderReader} from '../../src/gsa/factors/order-readings.mjs';
import {packOrder,unpackOrder} from '../../src/gsa/factors/order-weights.mjs';
import {ComparativeOrder,advantage,checkOrder} from '../../src/gsa/factors/compare-order.mjs';
const c={d:4},b={d:1};
const scene=x=>scan(Array.from({length:7},(_,j)=>Array.from({length:7},(_,i)=>j===3?(i===x?1:i===5?2:0):0)));
test('only unique in-range predicate indices can enter the decision',()=>{
  const v=packOrder(new Map([['history/repeat',.8],['now/role/rare',-.1]]));
  assert.equal(unpackOrder(v).get('history/repeat'),.8);
  assert.throws(()=>packOrder(new Map([['history/place/3,7',1]])));
  for(const t of [[v[0],v[0]],[[1,2]],[['i',0]],[[-1,0]],[[1,Infinity]]])assert.throws(()=>unpackOrder(t));
});
test('keeping the projection separate does not change the antisymmetric comparison',()=>{
  const r=new OrderReader(),s=scene(3);
  r.observe(scene(2),c,s);
  const a=r.prepare(s)(c,b),{predictions,models,...q}=r.prepare(s,true)(c,b);
  assert.deepEqual(q,a);
  const measures=checkOrder(s,c,scene(4),r.motion,b,predictions);
  assert(measures.some(t=>t.model==='translation'&&t.n>0&&t.confirmed===t.n&&t.n===t.actual));
});
const trial={scores:{now:0,possible:.2,effect:.5},delta:.3,record:{predictions:[{}]}};
test('a reversal needs more than the knowledge that a prediction is available',()=>{
  assert(!advantage([trial],{permission:true}).best);
  assert(advantage([trial],{requireChange:true}).best);
  assert(!advantage([{...trial,delta:0}],{requireChange:true}).best);
  assert(advantage([trial,trial]).tied);
  assert(!advantage([{...trial,delta:.6}]).best);
});
test('only compete with unprotected plans and recheck the actual command',()=>{
  const models=packOrder(new Map([['history/repeat',1]]));
  const r=new ComparativeOrder({models,apply:true,present:true});
  const s=scene(3);
  r.observe(scene(2),c,s,false,true);
  const main={relation:'response',command:b,utility:1};
  const other={relation:'response',command:c,utility:1};
  const choose=(p=main,m=other,l=2,guard=false)=>r.decide(s,p,[p,m],l,k=>k,()=>false,guard);
  assert(!choose({...main,route:[1]}));assert(!choose(main,{...other,course:{}}));
  assert(!choose(main,other,1));assert(!choose(main,other,2,true));
  assert.equal(choose().choice,other);
  r.observe(s,c,scene(4),false,true);
  r.observe(scene(4),{d:2},undefined,true,true);
  assert.equal(r.stats.tried,1);assert.equal(r.stats.both,0);
  assert.equal(r.stats.laterCredit,1);assert.equal(r.stats.follows,0);
});
