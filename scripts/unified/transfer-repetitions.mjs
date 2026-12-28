import assert from 'node:assert/strict';
import {obligations,assessDetour} from '../../src/gsa/factors/scope-study.mjs';
import {repeatedInput} from '../../src/gsa/factors/setting-pairs.mjs';
import {indices,sameEncoding} from '../../src/gsa/factors/collections.mjs';
export function repetitionTrials(){
  let batches=0,critical=0,partial=0,limited=0,grids=0,cycles=0;
  for(const n of [1,2,4,8])for(const initial of [1,2,4])for(const budget of [1,2,3,7]){
    const sites=indices(n).map(i=>i*5+17);
    const outputs=sites.map((at,i)=>({kind:'use',at,item:i*3+2,sign:i+4}));
    const model={sites,capacity:sites.map(()=>initial),outputs};
    const state={places:sites,bags:outputs.map(t=>Array(initial).fill(t.item))};
    for(const i of indices(n)){
      const r=repeatedInput(model,state,outputs,i,[],budget);
      const [none,extra,twice]=r.attempts.map(t=>t.outcomes);
      assert(none.every(t=>t.fulfilled)&&twice.every(t=>t.fulfilled));
      assert(r.avoidable);assert.equal(twice.every(t=>t.within),budget>=3);
      assert(!extra[0].fulfilled&&extra[1].fulfilled);
      assert.equal(extra[0].mark.state.bags[i].length,initial);
      assert.equal(extra[1].mark.state.bags[i].length,initial-1);
      assert.equal(extra[1].mark.credit,initial===1);
      batches++;if(initial===1)critical++;else partial++;if(budget<3)limited++;
    }
  }
  for(let n=2;n<=12;n++)for(let period=2;period<=n;period++){
    const a=assessDetour(0,Array(n).fill(1),[],[{name:'advance',apply:v=>({state:(v+1)%period})}],
      {satisfied:v=>!v,identify:v=>v});
    for(const t of a.attempts)assert.equal(t.outcomes[0].fulfilled,t.n%period===0);
    assert.equal(a.avoidable,n%period===0);cycles++;
  }
  for(const n of [1,2,4,8,16])for(const bias of indices(12))for(const mult of [1,3]){
    const values=indices(n).map(t=>(t*mult+bias)%5);
    const allowed=values.map((t,i)=>(i+bias)%5===0?null:(i+bias)%3?[(t+1)%5]:[t,(t+1)%5]);
    const scalar=obligations(values,allowed);
    const packet=v=>({configuration:[v],active:!!v});
    const compound=obligations(values.map(packet),allowed.map(a=>a?.map(packet)),sameEncoding);
    assert.deepEqual(scalar,compound);
    assert.equal(scalar.held.length+scalar.wrong.length+scalar.free.length,n);
    grids++;
  }
  assert.deepEqual(obligations([null,null,3],[null,[null],[null]]),{free:[0],held:[1],wrong:[2]});
  assert.equal(obligations([0],[[]]),undefined);
  return {batches,critical,partial,limited,grids,cycles};
}
