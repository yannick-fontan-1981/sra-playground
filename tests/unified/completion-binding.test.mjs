import test from 'node:test';
import assert from 'node:assert/strict';
import {asCompletion} from '../../src/gsa/factors/completion-binding.mjs';
import {investigate,permissions} from '../../src/gsa/factors/precondition-search.mjs';
import {simulate} from '../../src/gsa/factors/symbolic-world.mjs';

test('historical completion and symbolic search agree on explicitly shared requirements',()=>{
  for(let k=0;k<27;k++)for(let bits=0;bits<8;bits++){
    const sites=[{id:'source'}],transitions=[];
    for(let i=0;i<3;i++){
      const relation=Math.floor(k/3**i)%3;
      sites.push({id:i,need:relation===1?[i]:[],avoid:relation===2?[i]:[]});
      transitions.push({from:i===0?'source':i-1,to:i,input:'advance'});
    }
    const problem={start:'source',goal:{at:2},facts:[0,1,2].filter(x=>bits>>x&1),sites,transitions,
      inputs:[{input:'first',flip:[0,1]},{input:'second',flip:[1,2]}]};
    const classic=asCompletion(problem),model=permissions(problem),other=investigate(model);
    assert.equal(classic.status,other.status);
    if(other.status==='found'){
      assert.equal(classic.steps.length,other.steps.length);
      const names=new Map([...model.commands].map(([k,v])=>[v,k]));
      assert.equal(simulate(model.world,classic.steps.map(t=>names.get(t))).satisfied,true);
    }
  }
});
test('the earlier calculus also accepts a local enabling step and a ban on abandoning a live constraint',()=>{
  const problem={start:'q',goal:{at:'r'},sites:[{id:'q'},{id:'x',need:['ready']},{id:'r',avoid:['ready']}],
    inputs:[{input:'prime',from:'q',add:['ready']},{input:'release',drop:['ready']}],
    transitions:[{from:'q',to:'x',input:'enter'},{from:'x',to:'r',input:'enter'}]};
  assert.equal(asCompletion(problem).status,'impossible');
  problem.sites.at(-1).avoid=[];
  assert.deepEqual(asCompletion(problem).steps,['prime','enter','enter']);
  assert.equal(asCompletion(problem,{horizon:2}).status,'bounded');
});
