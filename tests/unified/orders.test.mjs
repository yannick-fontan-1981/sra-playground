import assert from 'node:assert/strict';
import test from 'node:test';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {profile,schemes,difference,preference,vectorOf,Experience,compareFutures,contextTerms}
  from '../../src/gsa/factors/orders.mjs';
import {remember} from '../../scripts/unified/teach-orders.mjs';

const state=()=>Array.from({length:18},(_,i)=>Array.from({length:16},(_,j)=>
  i%3===1&&j%4===2?(i===1&&j===6?1:2):0));
const delta=n=>Object.fromEntries(Object.keys(schemes).map(k=>[k,n>0?[n,0]:[0,-n]]));
test('relational counts are independent of hue, orientation and resolution',()=>{
  const a=state();
  const b=a[0].map((_,i)=>a.map(x=>14-x[i]).reverse());
  const raster=b.flatMap(r=>[0,1].map(()=>r.flatMap(c=>[c,c])));
  const p=profile(scan(a));
  assert.deepEqual(p,profile(scan(raster)));
  for(const [k,list]of Object.entries(schemes)){
    assert.equal(p[k].length,list.length);
    assert(list.length<=30);
    assert.equal(new Set(list).size,list.length);
  }
  assert.equal(contextTerms.length,30);
  assert(vectorOf(difference(p,p)).every(x=>x===0));
});
test('reversing hypothetical outcomes reverses their comparison',()=>{
  const models=Object.fromEntries(Object.entries(schemes).map(([k,list])=>[k,{test:list[0],then:{belief:.9},else:{belief:.4}}]));
  const a=preference(models,delta(1)),b=preference(models,delta(-1));
  assert(a.combined>0);
  for(const k of Object.keys(a))assert.equal(a[k],-b[k]);
  const history=new Experience();
  history.receive({op:'point',delta:delta(1)});
  const ab=compareFutures(history,delta(1),delta(-1)),ba=compareFutures(history,delta(-1),delta(1));
  assert.deepEqual(ab.order,ba.order.reverse());
  assert.equal(ab.live,-ba.live);
  assert.equal(ab.historical,0);
});
test('a restoration withdraws the attempted effect while retaining evidence of its removal',()=>{
  const h=new Experience(),d=delta(1);
  h.receive({op:'move',delta:d});
  h.receive({op:'point',delta:delta(-1)});
  h.receive({op:'undo',exact:true});
  assert.equal(h.failed.cases.length,1);
  assert.deepEqual(h.recent.sum,vectorOf(d));
  h.receive({op:'move',credit:true});
  assert.deepEqual(h.success.sum,vectorOf(d));
  assert.equal(h.recent.cases.length,0);
  h.receive({op:'move',delta:delta(2)});
  h.receive({op:'reset',exact:true});
  h.receive({op:'move',credit:true});
  assert.equal(h.success.cases.length,1);
  assert.equal(h.failed.cases.length,2);
});
test('only the prefix taken can influence the comparison of two futures',()=>{
  const d=delta(1),v=delta(-1);
  const r={history:[{op:'move',delta:d},{op:'move',delta:v},{credit:true},{op:'move',delta:d}],
    rows:[{i:0,kind:'contrast',actual:d,alternative:v},{i:1,kind:'contrast',actual:v,alternative:d},
      {i:3,kind:'contrast',actual:d,alternative:v}]};
  const a=remember(r);
  r.rows[0].alternative=delta(2);
  r.history[3].delta=v;r.rows[2].actual=v;
  const b=remember(r);
  assert.deepEqual(a[1],b[1]);
  assert(a[0].opening&&!a[2].opening);
  assert.equal(a[1].historical,0);
  assert(a[1].live<0);
});
