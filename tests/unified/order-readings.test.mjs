import test from 'node:test';
import assert from 'node:assert/strict';
import {OrderReader,general} from '../../src/gsa/factors/order-readings.mjs';
import {assessOrders,fitOrders,orderScores} from '../../src/gsa/factors/order-contrast.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {compare,summaryOf} from '../../scripts/unified/predict-order.mjs';

function scene(x){
  const rows=Array.from({length:7},()=>Array(7).fill(0));
  rows[3][x]=1;rows[3][5]=2;
  return scan(rows);
}
test('literal roles never become cross-world order votes',()=>{
  assert.deepEqual(general({role:['actor/k','shape/profile','direction/2','color/1','counterpart','reach/kind/solid'],
    delta:['lost/color/4','became/meet/rare']}),['delta/became/meet/rare','role/counterpart']);
});
test('projecting opposite orders is antisymmetric before a public outcome arrives',()=>{
  const reader=new OrderReader(),a={d:4},b={d:1},s=scene(3);
  reader.observe(scene(2),a,s);
  const view=reader.prepare(s);
  const one=view(a,b),two=view(b,a);
  assert(one.projected>0);
  for(const k of Object.keys(one.contrast))assert.deepEqual(one.contrast[k],
    two.contrast[k].map(([x,v])=>[x,-v]));
  const w=assessOrders([{record:one,required:true,sign:1}]);
  const weights=fitOrders([w]);
  const left=orderScores(weights,one),right=orderScores(weights,two);
  for(const [k,v]of Object.entries(left))assert(Math.abs(v+right[k])<1e-10);
  reader.reset();assert.equal(reader.prepare(s)(a,b).projected,0);
});
const record={kind:'move.move',contrast:{history:[['repeat',1]],now:[],possible:[],effect:[]},
  projected:0,changed:false};
const item={i:0,record,sign:1,required:true};
test('replication of one world or insertion of indifferent outcomes does not increase influence',()=>{
  const unit=assessOrders([item]);
  assert.deepEqual(assessOrders([item,item,{...item,required:false,sign:-1}]),unit);
  assert.equal(orderScores(fitOrders([unit]),record).effect,orderScores(fitOrders([unit]),record).history);
  assert.throws(()=>assessOrders([{...item,sign:0}]));
});
test('reversing a held-out label does not change the held-out forecast',()=>{
  const sets=new Map([['A',new Set(['A','B'])],['B',new Set(['A','B'])],['C',new Set(['C'])]]);
  function sample(sign){
    const rows=['A','B','C'].map((code,i)=>{
      const examples=[{...item,sign:i===2?1:sign}];return {code,examples,weights:assessOrders(examples)};
    });
    return compare(rows,sets,{priorWeight:.25});
  }
  const before=sample(1),after=sample(-1);
  assert.deepEqual(before[0].pool,['C']);
  assert.equal(before[0].forecasts[0].results.history,1);
  assert.equal(after[0].forecasts[0].results.history,-1);
  assert.equal(summaryOf(before).all.table.effect.right,3);
});
