import {test} from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {latentGoals} from '../../src/gsa/factors/regularities.mjs';
import {valueDistance,shortenCycles,coupledPath} from '../../src/gsa/factors/response-patterns.mjs';
import {exercise,scenarios} from '../../scripts/unified/pattern-bench.mjs';

test('description length can suggest a uniform state without naming a target symbol',()=>{
  const pts=Array.from({length:42},(_,i)=>[i%7,Math.floor(i/7)]);
  const v=pts.map((_,i)=>i%9?'off':'on');
  const result=latentGoals(pts,v);
  const goal=result.find(t=>t.proof.chosen.operation.constant);
  assert.deepEqual(goal.targets,pts.map(()=>'off'));
  assert(goal.proof.tentative);
  assert.equal(giantDuplicate(result),false);
  assert(!latentGoals(pts,pts.map(()=>3)).length);
  assert(!latentGoals(pts,pts.map((_,i)=>i%2)).some(t=>t.proof.chosen.operation.constant));
  assert(!latentGoals(pts,v.with(0,null)).length);
  function giantDuplicate(a){return new Set(a.map(t=>JSON.stringify(t.targets))).size!==a.length}
});
test('the number of required changes differs for an unknown, unreachable and free target',()=>{
  const next=new Map([['u','v'],['v','w'],['w','v']]);
  assert.equal(valueDistance('u',null,next),0);
  assert.equal(valueDistance('u',['w'],next),2);
  assert.equal(valueDistance('v',['u'],next),Infinity);
  assert.equal(valueDistance('x',['v'],next),undefined);
  assert.deepEqual(shortenCycles([0,0,0,1],[[0],[1]],['u','v'],next),[0,1]);
  assert.deepEqual(shortenCycles([0,0,0,1],[[0],[1]],['x','v'],next),[0,0,0,1]);
});
test('projections compose overlapping effects and ignore the history of a refuted suffix',()=>{
  const next=new Map([[0,1],[1,2],[2,0]]);
  const masks=[[0,1],[1,2]],start=[1,1,1],goal=[[2],[1],[0]];
  const solution=coupledPath(masks,start,goal,next,4,new Set(),[0,0]);
  const step=(q,i)=>q.map((v,j)=>masks[i].includes(j)?next.get(v):v);
  assert.deepEqual(solution.path.reduce(step,start),[2,1,0]);
  assert.equal(solution.basis.continued,false);
  assert.equal(solution.path.length,3);
  assert.equal(coupledPath(masks,start,goal,next,2),undefined);
  assert.equal(coupledPath(masks,start,goal,new Map([[1,2]]),4),undefined);
});
test('new expectations and projections close a disagreement with a high scoring rival',()=>{
  const base=configuration('factoredrivalgoalswithoutsinglegoal');
  const expanded=configuration('factoredrivalgoals');
  const design=scenarios('design');
  assert.equal(design.length,96);
  for(const item of design.filter(t=>t.trial===2&&t.law==='square')){
    const r=exercise(item,expanded);
    assert.equal(r.why,'restored');
    assert.equal(exercise(item,base).why,'abstain');
  }
});
