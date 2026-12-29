import {test} from 'node:test';
import assert from 'node:assert/strict';
import {worlds,contexts,encodeContext,ConditionalWorlds,ConditionalEvidence,discriminate}
  from '../../src/gsa/factors/conditional-worlds.mjs';
import {ConditionalActions} from '../../src/gsa/factors/conditional-actions.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {challenge} from '../../scripts/unified/conditional-widening.mjs';
import {exercises} from '../../scripts/unified/widening-examples.mjs';

test('equal response tables and observationally identical choices collapse',()=>{
  const a=new ConditionalWorlds(),choices=contexts.map(context=>({context}));
  assert.equal(new Set(worlds.map(t=>t.output.join(''))).size,164);
  assert.equal(a.classify(choices).length,64);
  assert.equal(a.classify([...choices,...choices]).length,64);
  assert.equal(encodeContext([true,false,true,false,false,false]),5);
  assert.equal(encodeContext([true,true,true,true,null,false]),undefined);
  assert.equal(a.learn(undefined,0),undefined);
  assert.equal(a.learn(1,undefined),undefined);
  assert.equal(a.hypotheses.length,164);
  assert(a.learn(1,0)>0);
  assert(a.learn(1,1)>0);
  assert.equal(a.hypotheses.length,0);
  assert.equal(a.predict(2),undefined);
  assert.equal(a.probe(choices),undefined);
});
test('the cheap discriminator agrees with exact enumeration and preserves the continuation',()=>{
  const a=new ConditionalWorlds();
  const choices=contexts.map(context=>({context,cost:context%3+1,reserve:2}));
  assert.equal(a.probe(choices,2),undefined);
  while(a.hypotheses.length>1){
    const p=a.probe(choices,6);
    assert.equal(p.choice,discriminate(a,choices,6));
    const i=p.choice.context;
    a.learn(i,Number((i&2)!==0&&(i&32)===0));
  }
  assert.deepEqual(a.hypotheses[0].factors,[1,5]);
  assert.equal(a.classify(choices,3).length,2);
});
test('recover missing held-out outcomes with the historical methods, including constant and asymmetric laws',()=>{
  const rows=exercises(),taken=new Set();
  for(const row of rows){
    if(taken.has(row.contract.method))continue;
    taken.add(row.contract.method);
    for(const h of [worlds.find(t=>!t.factors.length),worlds.find(t=>t.op===2),worlds.at(-1)]){
      const t=challenge(row,h,5);
      assert.equal(t.checked,64-t.path.length);assert.equal(t.checked,t.correct);
      assert.equal(t.missed,0);assert.equal(t.choicesTested,h.factors.length?2:0);
    }
  }
  assert.equal(taken.size,16);
});
test('a mixed response resists an impossible exact fit',()=>{
  const p=new ConditionalEvidence();
  for(let i=0;i<12;i++)p.observe(5,i%2);
  const result=p.forecast(5);
  assert.equal(result.samples,12);assert.equal(result.probability,.5);
  assert.equal(result.reliability,0);
});
const s=scan(Array.from({length:11},(_,y)=>Array.from({length:14},(_,x)=>
  x===3&&y===4?5:(x>=6&&x<=11&&y===6)?3:0)));
const choices=[[3,4],[7,6]].map(p=>({command:{d:6,p},relation:'responseTo',utility:1}));
test('the action selector can learn from another skill, protects routes and ignores unavailable counterfactuals',()=>{
  const f=new ConditionalActions();
  for(let i=0;i<40;i++){
    const yes=i%4>=2;
    f.observe(s,choices[Number(yes)].command,{public:{effect:{clear:yes}}});
  }
  const pick=(p,n=4,tried=false)=>f.decide(s,p,choices,n,()=>tried,c=>c);
  assert.equal(pick({...choices[0],route:[1]}).proof.switched,false);
  assert.equal(pick(choices[0],1).proof.switched,false);
  assert.equal(pick(choices[0],4,true).proof.switched,false);
  const {choice,proof}=pick(choices[0]);
  assert.equal(choice,choices[1]);assert(proof.switched);
  f.observe(s,choice.command,{public:{effect:{clear:true}}});
  assert.equal(f.counts.positive,1);assert.equal(f.counts.correct,1);
  pick(choices[0]);
  f.restore();
  assert.equal(f.pending,undefined);assert.equal(f.previous,undefined);
});
