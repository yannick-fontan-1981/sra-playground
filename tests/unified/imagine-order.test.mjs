import test from 'node:test';
import assert from 'node:assert/strict';
import {matched,contrasts} from '../../scripts/unified/check-emergence.mjs';
import {hypothesize,imagineOrder} from '../../src/gsa/factors/imagine-order.mjs';
import {swap} from '../../src/gsa/factors/order-conditions.mjs';
import {benefits} from '../../scripts/unified/forecast-emergence.mjs';

test('separate previously unknown effects from preservation and attribute each direction',()=>{
  const t=contrasts([['z'],['x','z'],['novel','x'],['z']],true);
  assert.deepEqual(t.map(({k,seen,reference})=>[k,seen,reference]),[['novel',0,true],['x',1,true],['z',2,false]]);
  assert.equal(t[1].first,false);
  assert.deepEqual(contrasts([[],[],['x'],['x']],true),[]);
});
test('a matched difference drops unmatched groups and caps repeated cases',()=>{
  const q=[{code:'a',test:true,failure:true},{code:'a',test:false,failure:true},
    {code:'a',test:false,failure:false},{code:'b',test:false,failure:true}];
  const t=matched(q,'test',['code']);
  assert.equal(t.worlds,1);assert.equal(t.weight,1);assert.equal(t.delta,.5);
});
test('order synthesis can ask for a joint effect that was not visible in either test',()=>{
  const q=[[['x'],['y'],['z'],['x','y']]];
  const r=imagineOrder(q,q.map(swap),[['x'],['y']]);
  assert.equal(r.emergent,1);assert.equal(r.whole,-1);
  const other=imagineOrder(q.map(swap),q,[['y'],['x']]);
  assert.equal(other.emergent,-1);assert.equal(other.whole,1);
  assert.throws(()=>hypothesize(q,[{j:2,facts:['z']}]));
  assert.throws(()=>hypothesize(q,[{j:1,facts:['x']},{j:1,facts:['y']}]));
  assert.throws(()=>imagineOrder(q,q,[[],[],[]]));
});
test('the activity control and the contribution of a second principle can be scored separately',()=>{
  const t=benefits({active:1,first:-1,second:0,emergent:-2},1);
  assert.equal(t.active,1);assert.equal(t.emergent,0);assert.equal(t.emergentAfterActive,1);
  assert.equal(t.single,.25);
});
