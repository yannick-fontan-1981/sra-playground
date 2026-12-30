import {test} from 'node:test';
import assert from 'node:assert/strict';
import {purposes,chooseFor} from '../../src/gsa/factors/joint-requirements.mjs';
import {imagineChange} from '../../src/gsa/factors/conserve-consequences.mjs';
import {materialize} from '../../src/gsa/factors/compose-consequences.mjs';

const v='visible change',a='new pigment',b='more parts',c='lost contact';
const rows=[[v,a],[v,b],[],[v,b,c],['credit'],[v,a,b,c]];
const other=[[v],[v,a,b],[v,a,c],[],[],[v,b,c]];
const offers=[{offers:rows,same:true},{offers:other,same:false}];
test('computed marginal on two requirements equals the sum over whole responses',()=>{
  for(const prior of [[v,a,c],[v,'remote change'],[]]){
    const tasks=purposes(offers,rows,prior);
    for(const {a,b,options}of tasks)for(const [i,t]of offers.entries()){
      for(const [k,group,paid]of [['whole','whole',false],['product','family',false],
        ['paid','whole',true],['hybrid','family',true]]){
        const model=imagineChange(t.offers,paid&&t.same?prior:undefined,{group});
        const total=materialize(model.program).filter(t=>t.facts.includes(a)&&t.facts.includes(b))
          .reduce((s,t)=>s+t.probability,0);
        assert(Math.abs(options[i][k]-total)<1e-12);
      }
    }
  }
});
test('new combinations require two different blocks and cannot invent terminal credits',()=>{
  const r=[[v,a],[v,b],[v,'vanished pigment'],[],['terminal'],['credit']];
  const tasks=purposes([{offers:r,same:true}],r,[v,c]);
  assert(tasks.every(t=>!['credit','terminal',v].includes(t.a)&&!['credit','terminal',v].includes(t.b)));
  assert(tasks.every(t=>t.novel&&t.options[0].whole===0));
  const keys=tasks.map(t=>new Set([t.a,t.b]));
  assert(!keys.some(s=>s.has(a)&&s.has('vanished pigment')));
  const index=keys.findIndex(s=>s.has(a)&&s.has(c));
  assert(tasks[index].fresh);
  assert(tasks[index].options[0].hybrid>0);
  assert.equal(tasks[index].options[0].product,0);
});
test('changing the order of the offered gestures cannot change their valuations',()=>{
  const x=purposes(offers,rows,[v,b]),y=purposes(offers.slice().reverse(),rows,[v,b]);
  assert.deepEqual(x.map(t=>({...t,options:t.options.slice().reverse()})),y);
  assert.deepEqual(chooseFor([0,.5,.5,0]),[1,2]);
  assert.throws(()=>purposes(offers,[[]],[]));
});
test('a forecast that agrees with experiment can shift the choice and an unrelated one need not',()=>{
  const x=[[v,a,b],[v]],y=x.slice().reverse();
  const [question]=purposes([{offers:x,same:true},{offers:y,same:true}],x,x[0]);
  const {options:o}=question;
  assert.equal(o[0].whole,o[1].whole);
  assert.equal(o[0].separate,1);assert.equal(o[1].separate,0);
  assert.equal(o[1].shift,1);assert.equal(o[0].shift,0);
});
