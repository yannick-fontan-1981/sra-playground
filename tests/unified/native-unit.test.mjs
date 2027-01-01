import assert from 'node:assert/strict';
import test from 'node:test';
import {arms} from '../../scripts/unified/unit-study.mjs';
import {policies} from '../../scripts/unified/native-unit.mjs';
import {policies as earlier} from '../../scripts/unified/deficit-study.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';

test('native and synthetic models share the exact operational contract',()=>{
  for(const arm of ['model','single','simple','direct'])assert.deepEqual(policies[arm],arms[arm]);
  assert.equal(policies.prior,earlier.model);
  for(const [name,entry]of Object.entries(policies)){
    if(name==='prior')continue;
    const {inferUnit,singleUnit,...terms}=entry.terms;
    assert.equal(inferUnit,true);
    assert.equal(singleUnit,name==='single'?true:undefined);
    assert.deepEqual({...entry,terms},earlier[name==='single'?'model':name]);
  }
});
test('isolated consumer supports the retained control and the entire treatment',async()=>{
  const {createCommon}=await detached('term-inquiry');
  for(const arm of Object.values(policies)){
    const actor=createCommon(arm);
    for(const op of ['consider','commit','receive'])assert.equal(typeof actor[op],'function');
  }
});