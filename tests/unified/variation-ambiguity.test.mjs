import test from 'node:test';
import assert from 'node:assert/strict';
import {estimate,witness,audit} from '../../scripts/unified/variation-ambiguity.mjs';

test('An empirical optimum cannot choose two conflicting labels for the same masked input',()=>{
  const forecast={options:[0,1],top:0};
  const rows=[1,1,2,3].map((target,i)=>({mask:'m',field:i<2?'a':'b',forecast,target,novel:true}));
  const all=audit(rows).all,{numeric:n,channel:c}=all;
  assert.deepEqual([n.ceiling,n.reachable,n.first,n.indistinguishable,n.missing,n.ranking],[2,2,0,2,0,2]);
  assert.deepEqual([c.ceiling,c.reachable,c.indistinguishable,c.missing,c.ranking],[3,2,1,1,2]);
  assert.throws(()=>estimate([...rows,{...rows[0],forecast:{...forecast}}],()=>[]),/key omits/);
  assert.deepEqual(estimate([],()=>[]).ceiling,0);
});
test('A second scale and all companion views can be constructed without ever evaluating the missing contrast',()=>{
  for(let missing=0;missing<4;missing++){
    const seen=[];
    const observe=(axis,id,k,{size})=>{
      assert.notEqual(k,missing);
      seen.push(k);return {actual:k+size,expected:0,relation:'='};
    };
    const values=witness('ignored',1,9,missing,observe);
    assert.equal(seen.length,3);
    assert.equal(values.length,2);
    assert.deepEqual(values[0],['reading',seen.map(x=>x-seen[0])]);
  }
});
test('A single unique query gives an optimistic ceiling but supplies no evidence of transfer',()=>{
  const forecast={options:[0,1],top:0};
  const rows=[0,1,3].map(target=>({mask:target,forecast,target,novel:target===3}));
  const {all,novel}=audit(rows);
  assert.equal(all.numeric.ceiling,3);
  assert.equal(all.numeric.repeated,0);
  assert.equal(all.numeric.first,1);
  assert.equal(all.numeric.indistinguishable,0);
  assert.equal(novel.numeric.missing,1);
  assert.equal(novel.numeric.ranking,0);
});

import {learn,classify,descriptors} from '../../scripts/unified/variation-neighbors.mjs';
import {addVote,updateChoice} from '../../src/gsa/factors/forecast-votes.mjs';

function example(axis,target,field='reading'){
  return {mask:JSON.stringify([4,axis,3,11,17,35]),forecast:{options:[11,17,35],top:11},
    field,companions:[],contrast:[],target};
}
test('An entire held-out family is excluded at every refinement, including at the other scale',()=>{
  const a=example('source',17),b=example('other',17),ask=example('withheld',11);
  const base=classify(learn([a,b]),ask);
  assert(base.every(t=>t.chosen===17&&t.supporting===2));
  assert.deepEqual(descriptors(a),descriptors(ask));
  const same=Array.from({length:200},()=>example('withheld',35));
  const index=learn([a,b,...same]);
  Object.defineProperty(ask,'target',{get(){throw Error('unavailable')}});
  assert.deepEqual(classify(index,ask),base);
  assert.equal(classify(learn(same),ask)[0].chosen,11);
});
test('Vote mass is allocated once per family and split by observations, unavailable options are rejected',()=>{
  const v=new Map();
  for(let j=0;j<100;j++)addVote(v,'source',17);
  addVote(v,'other',17);addVote(v,'other',11);
  const p=new Map([[11,1],[17,0]]);
  const a=updateChoice(p,v);
  assert.equal(a.supporting,2);
  assert.equal(a.chosen,11);
  assert.equal(p.get(17),.5);
  assert.throws(()=>updateChoice(new Map([[11,1]]),v),/among/);
});
