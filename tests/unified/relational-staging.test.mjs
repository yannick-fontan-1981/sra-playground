import test from 'node:test';
import assert from 'node:assert/strict';
import {materialize,domainOf,join,investigations,chooseInvestigation} from '../../src/gsa/factors/relational-staging.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
const source={formula:'projection',from:'signal',to:'command'};
const target={formula:'phase',from:'command',to:'cost'};
const transform={matrix:[[0,2],[-2,0]],bias:[0,6]};
const alternative=r=>({step:[1,1],period:[2,r],elapsed:2});
const laws=[alternative(7),alternative(6),alternative(8),{...alternative(7),bounce:true}];
const receiver=materialize(target,[{values:[[0,0]],rules:laws}]);

test('one fixed source law stages a contrast between four tied effects',()=>{
  const p=materialize(source,[{values:[[3,0],[0,2]],rules:[transform]}]);
  const {anchored,roles,formats,mapped,contrasts}=join([p,receiver],receiver,[[0,0]]);
  assert.deepEqual([roles,formats,mapped,contrasts],[1,1,1,1]);
  assert.deepEqual(anchored,[{index:0,j:0,k:0,i:1,values:[4,6],initial:0}]);
  for(const law of laws)assert.deepEqual(derive('phase',[0,0],law),[0,2]);
  assert.deepEqual(laws.map(h=>derive('phase',anchored[0].values,h)),[[0,1],[0,2],[0,0],[0,4]]);
  for(const h of laws.slice(1)){
    const options=investigations('phase',[laws[0],h],anchored,2);
    assert.equal(chooseInvestigation(options,'minimize',1),undefined);
    assert.equal(chooseInvestigation(options,'minimize',2),options[0]);
  }
});
test('two incompatible source rules cannot count as a controllable input',()=>{
  const p=materialize(source,[{values:[[3,0]],rules:[transform,{...transform,bias:[4,12]}]}]);
  const t=join([p],receiver,[[0,0]]);
  assert.equal(t.loose.length,1);
  assert.equal(t.anchored.length,0);
  const mismatched=join([{...p,to:'signal'},{...p,output:'tuple'}],receiver,[[0,0]]);
  assert.equal(mismatched.roles,1);
  assert.equal(mismatched.formats,0);
});
test('nominal labels and widths cannot be silently invented at a port',()=>{
  assert(!domainOf('quantity',[[1,2]])([3]));
  assert(domainOf('quantity',[[1,2]])([30,-1]));
  assert(!domainOf('tuple',[[1,2]])([2,3]));
  assert(!domainOf('tuple',[[1,2]])([1]));
  assert(domainOf('set',[[1,2]])([]));
  assert(!domainOf('set',[[1,2]])([1.5]));
  assert.deepEqual(investigations('phase',laws.slice(0,2),[{values:[0]},{values:[0,0]}]),[]);
  assert.throws(()=>investigations('phase',laws,[]));
});
