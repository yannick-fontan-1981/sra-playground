import test from 'node:test';
import assert from 'node:assert/strict';
import {ceilings} from '../../scripts/unified/criterion-bound.mjs';

test('Separability of predicates, literals and alternatives agrees with truth tables',()=>{
  const sets=Array.from({length:8},(_,m)=>new Set(['a','b','c'].filter((_,i)=>(m>>i)&1)));
  for(let i=0;i<8;++i)for(let j=0;j<8;++j)for(let a=0;a<8;++a)for(let b=0;b<8;++b){
    const yes=[i,j],no=[a,b];
    const cover=(samples,signs)=>sets.some((_,u)=>sets.some((_,v)=>{
      if(!signs&&v)return false;
      const holds=x=>(u&x)===u&&!(v&x);
      return samples.every(holds)&&!no.some(holds);
    }));
    const result=ceilings(yes.map(x=>sets[x]),no.map(x=>sets[x]));
    assert.deepEqual(result,{positiveOnly:cover(yes,false),signed:cover(yes,true),
      partitioned:yes.every(x=>cover([x],false)),separated:yes.every(x=>cover([x],true))});
  }
  assert.equal(ceilings([sets[1]],[]),undefined);
});
