import assert from 'node:assert/strict';
import {Configurations} from '../../src/gsa/factors/versions.mjs';

// No spatial features or fixed alphabet: a reading is a collection of
// independent channels. The joint state permutes in a ring, while a
// second operation holds it. A marginal observation may be ambiguous.
export function auditConfigurations(){
  let runs=0,transitions=0,ambiguities=0,consensus=0,withdrawals=0,refutations=0;
  for(const scale of [2,3,4,6,9,13])for(const modes of [3,4,7,11,19]){
    const keys=Array.from({length:scale},(_,i)=>['track',scale-i,!!(i%2)]);
    const rows=Array.from({length:modes},(_,j)=>keys.map((slot,i)=>({
      slot,value:i===0?['mark',j*5]:i===1?j%2:{shared:i},visible:true})));
    const book=new Configurations();
    const cycle={operation:['rotate',scale]},hold={operation:['keep',modes]};
    let ref=0;
    const apply=(row,operation)=>{
      const t=book.observe(keys,row,++ref,{source:ref-1,operation});
      if(t?.transition?.matches)transitions++;
      return t;
    };
    apply(rows[0]);
    for(let round=0;round<2;round++)for(let j=0;j<modes;j++){
      if(round)assert.equal(book.predict(hold).to,j+1);
      apply([...rows[j]].reverse(),hold);
      if(round)assert.equal(book.predict(cycle).to,(j+1)%modes+1);
      apply(rows[(j+1)%modes],cycle);
    }
    for(const r of rows){
      for(let i=0;i<keys.length;i++){
        const exposed=r.map((t,k)=>k===i?{...t,visible:false,value:'contamination'}:t);
        const profile=book.inspect(keys,exposed);
        const equivalents=rows.filter(t=>t.every(({value},k)=>k===i||
          JSON.stringify(value)===JSON.stringify(r[k].value)));
        assert.equal(profile.versions.length,equivalents.length);
        const answer=profile.lookup(keys[i]);
        if(equivalents.length>1){assert.equal(answer,undefined);ambiguities++}
        else{assert.deepEqual(answer.value,r[i].value);consensus++}
        assert.equal(apply(exposed,cycle),undefined);
        assert.equal(book.predict(cycle),undefined);
        withdrawals++;
        assert.equal(apply(r,hold).transition,undefined);
      }
    }
    const mismatch=apply(rows.at(-1),cycle);
    assert.equal(mismatch.transition.matches,false);
    assert.equal(book.predict(cycle),undefined);
    assert.equal(book.predict(hold).to,modes);
    assert.equal(book.inspect(keys,rows[0]).known,modes);
    refutations++;
    runs++;
  }
  return {runs,transitions,ambiguities,consensus,withdrawals,refutations};
}
