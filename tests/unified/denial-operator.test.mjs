import assert from 'node:assert/strict';
import test from 'node:test';
import {DenialScope,denialKey} from '../../src/gsa/factors/denial-scope.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {passivePolicy} from '../../scripts/unified/denial-attribution.mjs';
const options={bind:true,keepOperator:true,active:true,one:true};
const plan=(command,relation='try')=>({relation,command,utility:1});
const c=(d,x)=>({d,...x!=null&&{p:[x,0]}});
const s={label:([x])=>x<0?undefined:{kind:x%2?'a':'b'}};
const key=(command,extra={})=>denialKey(plan(command),s,command,{...options,...extra});
test('Moving in one direction does not test the other operators, even if the forecast is shared',()=>{
  for(const a of [1,2,3,4])for(const b of [1,2,3,4]){
    assert.equal(key(c(a))===key(c(b)),a===b);
    assert.equal(key(c(a),{keepOperator:false}),key(c(b),{keepOperator:false}));
  }
});
test('Equivalent operands remain exchangeable when the operator agrees. Unknown bindings keep their addresses',()=>{
  assert.equal(key(c(6,1)),key(c(6,5)));
  assert.notEqual(key(c(6,1)),key(c(6,2)));
  assert.notEqual(key(c(6,1)),key(c(9,1)));
  assert.notEqual(key(c(6,-1)),key(c(6,-3)));
  assert.equal(key(c(6,-1)),key(c(6,-1)));
  assert.notEqual(key(c(6,1),{bind:false}),key(c(6,3),{bind:false}));
});
test('Only the appropriate operator and role are deferred. Keep the former edition independently testable',()=>{
  const deny=(d,alt,config=options)=>{
    const solver=new DenialScope(undefined,config);
    const p=plan(d),q=plan(alt),r=plan(c(5),'peer');
    solver.seal(s,p,d,'r');
    solver.resolve(p,d,'h','h',[{id:1,relation:p.relation}],[{id:1,matched:false}],false,true);
    return solver.rank(s,[q,r],3)[0].relation;
  };
  assert.equal(deny(c(2),c(3)),'try');
  assert.equal(deny(c(2),c(3),{...options,keepOperator:false}),'peer');
  assert.equal(deny(c(2),c(2)),'peer');
  assert.equal(deny(c(6,1),c(6,3)),'peer');
  assert.equal(deny(c(6,1),c(6,4)),'try');
  assert.equal(deny(c(6,-1),c(6,-3)),'try');
  const policy='factoredoperatordenials';
  assert(configuration(policy).keepOperator);
  assert(!configuration(policy+'withoutkeepoperator').keepOperator);
  assert.equal(passivePolicy('counted-'+policy),'counted-'+policy+'withoutusedenials');
});
