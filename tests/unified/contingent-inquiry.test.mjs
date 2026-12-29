import test from 'node:test';
import assert from 'node:assert/strict';
import {inquiryTree,nextExperiment} from '../../src/gsa/factors/contingent-inquiry.mjs';

const worlds=[0,1,2,3],choices=worlds.map(id=>({id,cost:2,restore:1})).concat({split:true,cost:1});
const predict=(w,c)=>c.split?{goal:false,signal:[w%2]}:{goal:w===c.id,signal:[0]};
function solve(settings={}){
  return inquiryTree({worlds,choices,predict,budget:6,depth:3,...settings});
}
test('a paid intermediate reading opens distinct continuations under the same budget',()=>{
  const t=solve(),a=solve({read:false});
  assert.equal(t.tree.hits,4);assert.equal(a.tree.hits,2);
  assert.equal(t.tree.choice.split,true);assert.equal(t.tree.cost,18);
  assert.equal(nextExperiment(t.tree,[1]).choice.id%2,1);
  assert.equal(nextExperiment(t.tree,[0]).choice.id%2,0);
  assert.equal(nextExperiment(t.tree,[3]),undefined);
  assert.equal(nextExperiment(t.tree,null),undefined);
});
test('the allowance includes restoration, and an unaffordable branch is not counted',()=>{
  assert.equal(solve({budget:5}).tree.hits,2);
  assert.equal(solve({budget:2}).tree.hits,1);
  assert.equal(solve({budget:1}).tree.hits,0);
  assert.equal(solve({budget:5,choices:choices.map(t=>({...t,restore:0}))}).tree.hits,4);
  assert.equal(solve({budget:5,protect:[0,1,2]}).feasible,false);
  assert.equal(solve({budget:5,protect:[2,3]}).feasible,true);
});
test('unknown observations never certify an outcome or allow a private branch',()=>{
  for(const signal of [undefined,null,[null],{a:NaN}]){
    const r=solve({predict:(w,c)=>({goal:w===c.id,signal})});
    assert.equal(r.tree.hits,1);
  }
  const stopped=solve({predict:(w,c)=>({...predict(w,c),stop:true})});
  assert.equal(stopped.tree.hits,1);
  assert.equal(solve({predict:()=>undefined}).tree.hits,0);
});
test('a budget cap is explicit and never waives a promised outcome',()=>{
  const cut=solve({limit:1,protect:[3]});
  assert.ok(cut.cut);assert.equal(cut.feasible,false);
  assert.throws(()=>solve({depth:13}));
  assert.throws(()=>solve({protect:[9]}));
  assert.throws(()=>solve({choices:[{cost:-1}]}));
  assert.throws(()=>solve({choices:[{cost:1,restore:-1}]}));
});
test('the coverage and its cost agree with a primitive exhaustive enumeration',()=>{
  // No memoisation, pruning by rank, stopping certificates, or compact
  // masks. Group futures only by the result visible to the experimenter.
  const live=[0,1,2,3,4],actions=[0,1,2,3];
  for(let seed=0;seed<28;seed++){
    const probes=actions.map(i=>({i,cost:1+(i+seed)%2,restore:i%2}));
    const publicResult=(w,c)=>(17*w*w+7*c.i+seed*(w+1)+w*c.i)%9;
    const facts=(w,c)=>{
      const n=publicResult(w,c);
      return {goal:n<=1,signal:n%3};
    };
    function brute(ids,offers,left){
      let best={hits:0,cost:0};
      for(const a of offers)if(a.cost<=left){
        let hits=ids.filter(w=>facts(w,a).goal).length,cost=ids.length*a.cost;
        for(const v of [0,1,2]){
          const sub=ids.filter(w=>!facts(w,a).goal&&facts(w,a).signal===v);
          if(!sub.length)continue;
          const r=brute(sub,offers.filter(t=>t!==a),left-a.cost-a.restore);
          hits+=r.hits;cost+=r.cost+(r.hits?sub.length*a.restore:0);
        }
        if(hits>best.hits||hits===best.hits&&cost<best.cost)best={hits,cost};
      }
      return best;
    }
    for(let budget=1;budget<=6;budget++){
      const r=inquiryTree({worlds:live,choices:probes,predict:facts,budget});
      assert.ok(!r.cut);
      assert.deepEqual({hits:r.tree.hits,cost:r.tree.cost},brute(live,probes,budget));
    }
  }
});
