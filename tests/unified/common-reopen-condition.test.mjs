import assert from 'node:assert/strict';
import test from 'node:test';
import {implication,reopen,support} from '../../src/gsa/knowledge/common/reopen-condition.mjs';

const terms=[['alive',true]],alternative=[['held',true]];
const failure={facts:{alive:true,held:false,visible:true},observed:false};
test('an adverse outcome challenges sufficiency, a surprise success challenges necessity',()=>{
  assert.deepEqual(implication(terms,[failure]),{sufficient:'refuted',necessary:'open',unknown:0});
  assert.deepEqual(implication(terms,[{facts:{alive:false},observed:true}]),
    {sufficient:'open',necessary:'refuted',unknown:0});
  assert.deepEqual(implication(terms,[{facts:{alive:null},observed:false},{facts:{alive:true},observed:null}]),
    {sufficient:'open',necessary:'open',unknown:2});
  assert.equal(reopen(terms,[{facts:{alive:true},observed:null}]).active,true);
});
test('the change is local, tested only against real observations and distinct from a learned condition',()=>{
  const options={siblings:[terms,alternative,alternative],vary:['visible','held']};
  const copy=structuredClone(options);
  const result=reopen(terms,[failure],options);
  assert.deepEqual(options,copy);
  assert.deepEqual(result.siblings,[alternative]);
  assert.deepEqual(result.novel,[[['visible',false]]]);
  assert.equal(result.active,false);
  assert.equal(result.cut,false);
  assert.equal(support(result,{held:true,visible:true}).priority,2);
  assert.equal(support(result,{held:false,visible:false}).priority,1);
  assert.equal(support(result,{held:null,visible:null}).priority,0);
  assert.equal(reopen(terms,[],options).active,true);
  assert.equal(reopen(terms,[failure],{...options,limit:1}).cut,true);
  assert.throws(()=>reopen(terms,[failure],{limit:33}));
});
test('an alternative contradicted by either known outcome cannot explain both',()=>{
  const other={facts:{held:false,visible:false},observed:true};
  const answer=reopen(terms,[failure,other],{siblings:[alternative],vary:['visible','held']});
  assert.deepEqual(answer.siblings,[]);
  assert.deepEqual(answer.novel,[[['visible',false]]]);
});
