import test from 'node:test';
import assert from 'node:assert/strict';
import {attributes,partitions,describeSituation,refine,response,evaluateChoices} from '../../src/gsa/factors/semantic-partitions.mjs';
import {inquiryTree} from '../../src/gsa/factors/contingent-inquiry.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {interior} from '../../src/gsa/factors/response-learning.mjs';

function records(degree){
  const items=Array.from({length:1<<degree},(_,x)=>{
    const flags=Array.from({length:degree},(_,i)=>!!(x&(1<<i)));
    const values=attributes.map((_,i)=>flags[i%degree]);
    return {values,command:{d:6,p:[x,1]},symbol:flags.filter(Boolean).length%2?'fresh':'quiet'};
  });
  return {items,past:[...items,...items]};
}
test('when no single attribute distinguishes outcomes a conjunction can still be learned',()=>{
  for(let k=1;k<=3;k++){
    const {items,past}=records(k);
    if(k>1)assert.equal(partitions(past,items,{degree:k-1}).rules.length,0);
    const {rules,stats}=partitions(past,items,{degree:k});
    assert.equal(rules.length,1);assert.equal(rules[0].axes.length,k);
    assert.ok(stats.equivalent>0);
    const out=evaluateChoices(rules,items);
    assert.equal(items[out.tree.choice.i].symbol,'fresh');
    assert.ok(out.guesses.every((t,i)=>t.yes===Number(items[i].symbol==='fresh')));
  }
});
test('predictions cannot read the outcomes of candidates or gain weight from another spelling',()=>{
  const {items,past}=records(2);
  const a=partitions(past,items);
  const b=partitions(past,items.map(t=>({...t,symbol:'failure'})));
  assert.deepEqual(a,b);
  assert.equal(partitions([],items).rules.length,0);
  assert.ok(partitions(past,items,{limit:1}).stats.cut>0);
  assert.throws(()=>partitions(past,items,{degree:4}));
  assert.throws(()=>partitions(Array(64).fill(past[0]),items));
  assert.deepEqual(refine([0,1,0,1],[1,0,1,1]).labels,[0,1,0,2]);
});
test('a missing image, an unchanged interior, a return and a credit have different meanings',()=>{
  const picture=x=>{const a=Array.from({length:9},()=>Array(9).fill(0));a[3][x]=4;return scan(a)};
  const a=picture(4),b=picture(6),seen=new Set();
  const gesture={d:6,p:[4,3]};
  const claim={path:['pair','C01','twin','member','address','open','solid','one','pair','initial']};
  const t=describeSituation(a,gesture,[claim],undefined);
  assert.equal(t.values.length,attributes.length);assert.ok(t.values.includes('pair/C01'));
  assert.equal(response(a,a,false,false,seen),'quiet');
  assert.equal(response(a,undefined,true,false,seen),'credit');
  assert.equal(response(a,undefined,false,false,seen),undefined);
  assert.equal(response(a,b,false,false,seen),'fresh');
  seen.add(interior(b.rows));assert.equal(response(a,b,false,false,seen),'return');
  assert.equal(response(a,undefined,false,true,seen),'failure');
});
test('two indistinguishable readings cannot authorize different restoration costs',()=>{
  const worlds=[0,1,2];
  const solve=budget=>inquiryTree({worlds,budget,choices:[{cost:1,id:0},{cost:1,id:1}],
    predict:(w,c)=>({goal:c.id===0?w===0:w>0,signal:'unknown',restore:w===1?1:2})});
  assert.equal(solve(2).tree.hits,2);
  assert.equal(solve(4).tree.hits,3);
  assert.throws(()=>inquiryTree({worlds,budget:1,choices:[{cost:1}],
    predict:()=>({goal:false,signal:0,restore:-1})}));
});
