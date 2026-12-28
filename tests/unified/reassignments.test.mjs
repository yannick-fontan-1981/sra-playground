import test from 'node:test';
import assert from 'node:assert/strict';
import {ordersOf,substitutes} from '../../src/gsa/factors/reassignments.mjs';
import {transition,target} from '../../src/gsa/factors/setting-pairs.mjs';
import {sameEncoding,sorted} from '../../src/gsa/factors/collections.mjs';

const move={at:1,dest:2,kind:'carry',item:1,sign:0};
const use={at:2,kind:'use',item:1,sign:1};
const model={sites:[1,2],capacity:[2,1],outputs:[move,use]};
function study(path,charge=x=>x[0]?1:0){
  return substitutes(path,{
    opening:{places:[1,1],bags:[[1],[]]},
    simulate(s,steps){
      const seq=[];
      for(const q of steps){
        const next=transition(model,s,q);
        if(!next)return;
        s=next.state;seq.push(s);
      }
      return seq;
    },
    complete:target,
    equivalent:(a,b)=>sameEncoding(a.bags,b.bags)&&sameEncoding(sorted(a.places),sorted(b.places)),
    cost:charge
  });
}
test('same stock and same population do not guarantee the same remaining instructions',()=>{
  const t=study([[move,null],[use,null]]);
  assert.deepEqual(t.path,[[null,move],[null,use]]);
  assert.equal(t.proof.choice,1);
  const a=t.proof.trials[1];
  assert(a.equivalent&&a.changed&&!a.once&&a.renamed);
});
test('a wrong source, incomplete plan and unavailable performer are not certificates',()=>{
  assert.equal(study([[move,null],[null,use]]),undefined);
  assert.equal(study([[move,null]]),undefined);
  const t=study([[move,null],[use,null]],q=>q[0]?2:Infinity);
  assert.equal(t.proof.choice,0);
  assert.equal(t.proof.trials[1].price,null);
});
test('bounded permutation enumeration reports truncation only if another order exists',()=>{
  assert.equal(ordersOf(3,6).cut,false);assert.equal(ordersOf(3,5).cut,true);
  assert.equal(ordersOf(3,5).orders.length,5);assert.equal(ordersOf(20).orders.length,0);
});
