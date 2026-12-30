import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyContinuation} from '../../src/gsa/verified-continuation.ts';
import {retain,advanceDistribution,continueDistribution} from '../../src/gsa/factors/confirmed-distribution.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const spec={capacity:[2,2,2],items:[{where:[2]},{where:[2]}],
  precedence:[[1],[]],sites:[{p:[2,8]},{p:[8,2]},{p:[6,5]}]};
const path=[[2,1],[0,2],[1,2]],initial=[[1],[],[0]];
test('a move can borrow a satisfied position only with a lawful, affordable return',()=>{
  const memo=retain(spec,initial,undefined,path);
  const q=continueDistribution(spec,initial,undefined,6,false,memo);
  assert.deepEqual(q.continuation.recovered,[{step:0,after:1,cost:2}]);
  assert.equal(q.continuation.cost,6);
  assert.equal(q.path.length,6);
  assert.equal(continueDistribution(spec,initial,undefined,5,false,memo),undefined);
  assert.equal(continueDistribution(spec,initial,2,6,false,memo),undefined);
  assert.equal(continueDistribution({...spec,capacity:[2,0,2]},initial,undefined,6,false,memo),undefined);
  assert.equal(continueDistribution({...spec,precedence:[[],[0]]},initial,undefined,6,false,memo),undefined);
  assert.equal(continueDistribution(spec,initial,undefined,6,false,retain(spec,initial,undefined,[[0,2]])),undefined);
  assert.equal(continueDistribution(spec,initial,undefined,10,false,retain(spec,initial,undefined,path.concat([[2,1]]))),undefined);
});
test('rebind addresses but drop the suffix on a contradicted or missing packet, wrong recipient or incompatible focus',()=>{
  const memo=retain(spec,initial,undefined,path);
  const changed={...spec,sites:[{p:[0,1]},{p:[5,12]},{p:[3,4]}]};
  const pass=advanceDistribution(memo,'select',true,initial);
  for(const verdict of [false,undefined]){
    assert.equal(advanceDistribution(memo,'select',verdict,initial),undefined);
    assert.equal(advanceDistribution(pass,'apply',verdict,[[1],[0],[]]),undefined);
  }
  assert.equal(advanceDistribution(pass,'apply',true,[[1,0],[],[]]),undefined);
  assert.equal(advanceDistribution(memo,'select',true,[[1],[0],[]]),undefined);
  assert.equal(continueDistribution(changed,initial,0,5,false,pass),undefined);
  assert.deepEqual(continueDistribution(changed,initial,2,5,false,pass).path[0],[5,12]);
  const next=advanceDistribution(pass,'apply',true,[[1],[0],[]]);
  assert.deepEqual(continueDistribution(changed,[[1],[0],[]],undefined,4,false,next).path,[[0,1],[3,4],[5,12],[3,4]]);
  assert.equal(continueDistribution(changed,initial,undefined,6,false,next),undefined);
});
test('nested debts, costs, contradictory step, early terminal and approved final control are distinct',()=>{
  const q=verifyContinuation(3,[-1,-1,1,1,1],9,(v,d)=>v+d,s=>s===4,
    {price:(_,d)=>d<0?3:1,satisfied:n=>n});
  assert.equal(q.spent,9);
  assert.deepEqual(q.recovered,[{step:1,after:2,cost:1},{step:0,after:3,cost:5}]);
  for(const [steps,cost]of [[[1,1],2],[[1],0],[[0],1]]){
    assert.equal(verifyContinuation(0,steps,cost,(v,d)=>d?v+d:undefined,s=>s===1),undefined);
  }
  const signed={...spec,approval:true};
  const memo=retain(signed,initial,undefined,path);
  assert.equal(continueDistribution(signed,initial,undefined,6,true,memo),undefined);
  assert.equal(continueDistribution(signed,initial,undefined,7,false,memo),undefined);
  assert.equal(continueDistribution(signed,initial,undefined,7,true,memo).path.at(-1),5);
});
test('distinct withdrawal controls leave the established features intact',()=>{
  const policy='factoredcontinuityproof';
  assert.equal(configuration(policy).continueDistribution,true);
  assert.deepEqual(configuration(policy+'withoutresumewitness'),configuration('factoredexclusive'));
  assert.deepEqual(configuration(policy+'withoutexclusiveresumewitness'),configuration('factoredsharedparticipants'));
  assert.equal(configuration(policy+'withoutexclusive').continueDistribution,true);
  assert.equal(configuration('factoredexclusiverank').exclusive.rankRoute,true);
});
