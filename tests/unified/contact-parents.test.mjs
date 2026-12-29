import test from 'node:test';
import assert from 'node:assert/strict';
import {updateSupport,alive,preferred,extraQuestion} from '../../src/gsa/factors/contact-parents.mjs';
import {forecast} from '../../scripts/unified/motion-effect-matrix.mjs';

test('unseen, malformed and out-of-family events do not count as a refutation',()=>{
  const loss=[0,2,2];
  assert.equal(updateSupport(loss,[0,1,2],null),'unknown');
  assert.equal(updateSupport(loss,[0,1],1),'unknown');
  assert.equal(updateSupport(loss,[0,null,2],2),'unknown');
  assert.equal(updateSupport(loss,[0,1,2],4),'outside');
  assert.equal(updateSupport(loss,[0,0,0],0),'common');
  assert.deepEqual(loss,[0,2,2]);
});
test('a tie can be broken by transfer until local differential evidence outweighs it',()=>{
  const loss=[0,0,0],prior=[4,5,3];
  assert.equal(preferred(alive(loss),prior),1);
  assert.equal(updateSupport(loss,[1,0,1],1),'informative');
  assert.deepEqual(alive(loss),[0,2]);
  assert.equal(preferred(alive(loss),prior),0);
  updateSupport(loss,[1,1,2],2);
  assert.deepEqual(alive(loss),[2]);
  updateSupport(loss,[1,1,0],1);
  assert.deepEqual(alive(loss),[0,2]);
});
const options=[{input:3,actor:[3,3,3,3],world:[1,2,3,4]},
  {input:4,actor:[0,0,1,1],world:[0,0,1,1]}];
test('pay for a return, abstain when a model is unreadable or a single one survives',()=>{
  for(const strategy of ['first','active','decision']){
    assert.equal(extraQuestion(options,[0,1,2,3],strategy,1),undefined);
    assert.equal(extraQuestion(options,[0],strategy,2),undefined);
    assert.equal(extraQuestion([{input:1,actor:[0,0],world:[0,null]}],[0,1],strategy,2),undefined);
  }
});
test('an actor decision requires a discrepancy in position, an informative probe can target the world',()=>{
  assert.equal(extraQuestion(options.slice(0,1),[0,1,2,3],'active'),3);
  assert.equal(extraQuestion(options.slice(0,1),[0,1,2,3],'decision'),undefined);
  assert.equal(extraQuestion(options.slice(1),[0,1,2,3],'decision'),4);
  assert.equal(extraQuestion(options,[3,2,1,0],'active'),3);
});
test('repeating one forecast does not skew the experiment toward its partition',()=>{
  const rows=[{input:3,world:[0,0,0,1],actor:[0,0,0,1]},{input:4,world:[0,0,1,1],actor:[0,0,1,1]},
    {input:5,world:[0,1,1,1],actor:[0,1,1,1]}];
  assert.equal(extraQuestion(rows,[0,1,2,3,3,3]),4);
});
test('the experimental law set and observation labels exist before any outcome is given',()=>{
  const s={agents:[0],turn:0,crates:[],mirrors:[],threats:[],bridges:[]};
  const p=forecast({tones:[0]},s,[]);
  assert.equal(p.names.length,10);
  assert.deepEqual(p.choices,{});
  assert.deepEqual(p.at(s),[0,0]);
  assert.deepEqual(p.at(null),[null,null]);
});
