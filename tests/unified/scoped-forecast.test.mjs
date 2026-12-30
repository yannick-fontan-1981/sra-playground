import assert from 'node:assert/strict';
import {test} from 'node:test';
import {anticipate,boundaries,simpleComparisons} from '../../src/gsa/factors/scoped-forecast.mjs';
import {prepare,ask} from '../../src/gsa/factors/conditioned-role.mjs';

const examples=(n,answer)=>Array.from({length:1<<n},(_,i)=>{
  const features=Object.fromEntries(Array.from({length:n},(_,j)=>['x'+j,!!(i&(1<<j))]));
  return {features,answer:answer(features)};
});
test('a feature that changes with the outcome is a possible condition, not necessarily its cause',()=>{
  const history=[{features:{a:0,b:0},answer:false},{features:{a:1,b:1},answer:true}];
  assert.deepEqual(boundaries(history).rules,[['a'],['b']]);
  assert.equal(anticipate(history,{a:0,b:1}).decision,'split');
  assert.equal(anticipate(history,{a:2,b:0}).decision,'unseen');
  assert.equal(anticipate(history,{a:0,b:0}).answer,false);
  history.push({features:{a:0,b:1},answer:false});
  assert.deepEqual(boundaries(history).rules,[['a']]);
  assert.equal(anticipate(history,{a:1,b:0}).answer,true);
});
test('a change to an unrelated circumstance can leave several distinct previous answers available',()=>{
  for(const h of examples(3,x=>x.x0!==x.x1)){
    const history=examples(3,x=>x.x0!==x.x1).filter(t=>JSON.stringify(t.features)!==JSON.stringify(h.features));
    assert.equal(anticipate(history,h.features,{depth:1}).status,'depth');
    const x=anticipate(history,h.features);
    assert.deepEqual(x.rules,[['x0','x1']]);
    assert.equal(x.answer,h.answer);
    assert.equal(simpleComparisons(history,h.features).result.exact,undefined);
  }
});
test('search insufficiency, conflicting identical evidence and absent fields are never permission to guess',()=>{
  const full=examples(4,x=>x.x0!==x.x1);
  assert.equal(boundaries(full,{limit:1}).status,'limit');
  assert.equal(anticipate(full,full[0].features,{limit:1}).answer,undefined);
  assert.equal(anticipate([...full,{...full[0],answer:true}],{}).status,'alias');
  assert.equal(anticipate([{features:{a:true},answer:1},{features:{},answer:0}],{}).status,'alias');
  assert.equal(anticipate([],{}).decision,'open');
  assert.equal(anticipate(full.slice(0,1),{}).answer,false);
});
test('minimal separators agree with exhaustive search over all three-bit truth tables',()=>{
  for(let n=0;n<256;n++){
    const history=examples(3,x=>!!(n&(1<<(+x.x0+2*x.x1+4*x.x2))));
    const valid=[];
    for(let j=0;j<8;j++){
      const keys=Object.keys(history[0].features).filter((k,i)=>j&(1<<i));
      const consistent=history.every(a=>history.every(b=>a.answer===b.answer||keys.some(k=>a.features[k]!==b.features[k])));
      if(consistent&&!valid.some(v=>v.every(k=>keys.includes(k))))valid.push(keys);
    }
    assert.deepEqual(boundaries(history,{depth:3}).rules.sort(),valid.sort());
  }
});
test('symbolic revision cannot receive the held response or fabricate a missing probe',()=>{
  const fields=prepare([[1],[2],[3],[1,2]],[0],[2,6,8]);
  assert.throws(()=>ask(fields,1,[false,false,true,false]));
  assert.throws(()=>ask(fields,1,[true,true]));
  const result=ask(fields,1,[true,false,true]);
  assert.equal(typeof result.choices.mixed,'boolean');
  assert.equal(result.conflict,true);
});
