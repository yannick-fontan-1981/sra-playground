import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
import {Reliability,recombine} from '../../src/gsa/factors/reception-evidence.mjs';
import {concepts,train,validatePrior} from '../../src/gsa/factors/receptions.mjs';
import {lessons} from '../../scripts/unified/score-receptions.mjs';

test('two tied families cannot outvote a third by repeating the same prediction',()=>{
  const estimates={site:.9,local:.9,mean:.5,combined:.1,learned:1};
  const scores={site:2,local:2,mean:3,combined:2,learned:4};
  assert.equal(recombine(estimates,scores),.5);
  assert.equal(recombine(estimates,{...scores,combined:4}),.9);
});
test('only a measured joint context changes the selective forecast',()=>{
  const row={site:1,local:1,kind:'moves'};
  const sample=concepts([{choices:[row,{site:0,local:0,kind:'stays'}]}]);
  const model=new Reliability(train([sample,sample]));
  const result=()=>model.read(row,'advance');
  const before=result();
  model.observe({...row,local:2,kind:'stays'});
  assert.equal(result().selective,before.selective);
  model.observe({...row,kind:'stays'});
  assert(result().selective<before.selective);
  model.reset();
  assert.deepEqual(result(),before);
});
test('the frozen training packet has no donor in the withheld component and matches its digest',()=>{
  const bank=read(evidence+'U28-bank.json.gz'),rules=read(evidence+'U396b-rules.json.gz');
  const source=read(evidence+'U396b-receptions.json');
  assert.deepEqual(lessons(source,bank.cohorts),rules);
  assert.equal(rules.inputs,read(evidence+'U396a-passages.json.gz').proof);
  for(const f of rules.folds){
    assert(f.donors.length);
    assert(!f.donors.some(id=>f.test.includes(id)));
    assert.equal(digest(validatePrior(f.models)),f.hash);
  }
});
