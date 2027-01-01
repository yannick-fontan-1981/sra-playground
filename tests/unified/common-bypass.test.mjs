import test from 'node:test';
import assert from 'node:assert/strict';
import {pendingLandings} from '../../src/gsa/knowledge/common/paths.mjs';
import {compare} from '../../src/gsa/knowledge/common/comparison.mjs';
import {construct} from '../../src/gsa/knowledge/common/alternatives.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';

const passage={at:0,open:[1],places:Array.from({length:7},(_,i)=>[i,0]),visited:[0,2],
  links:[[1],[2,3],[5],[5],[6],[6],[]],redirects:[[4,2,true],[2,4,false]]};
function act({x=passage,protect=true,bypass=true,remaining=4,walks=8,kept=false,policy}={}){
  const previous=kept?{legs:[1,2,6],steps:[{d:6,p:[1,0]}]}:undefined;
  const cost=measure({...initialEffort(),walks},{direct:true});
  const requests=[{relation:x,id:'finish',ref:'one',
    law:{effect:'occupy',missing:[6],assumption:'exit'}}];
  const context={cost,previous,remaining,memo:{},contingencies:{protect,bypass}};
  const {offers,attempts}=construct(requests,context);
  const input={frame:[x.places.map(()=>0)],menu:[6],remaining};
  const decision=compare({requests,offers,input,cost,previous,policy});
  return {decision,attempts,offers,best:offers[decision.chosen],spent:cost.report().spent};
}
test('an initially identical action can support different continuations',()=>{
  const a=act();
  assert.deepEqual(a.best.legs,[1,3,5,6]);
  assert.equal(a.decision.rejected[0].reason,'unestablished-continuation');
  assert.deepEqual(a.attempts[0].bypass,{avoided:[2],found:1});
  assert.equal(a.spent.walks,2);
  assert.deepEqual(act({kept:true}).best.legs,a.best.legs);
  for(const settings of [{protect:false},{bypass:false},{policy:'first'},{remaining:3}])
    assert.deepEqual(act(settings).best.legs,[1,2,6]);
});
test('excluding an unknown landing excludes the command, including later in the trace',()=>{
  const x={...passage,links:[[1],[2],[5],[5],[6],[6],[]]};
  const a=act({x});
  assert.equal(a.attempts[0].bypass.found,0);
  assert.deepEqual(a.best.legs,[1,2,6]);
  assert.deepEqual(a.best.depends,[{address:2,to:4,in:2,condition:'unverified-landing'}]);
  assert.deepEqual(pendingLandings(x,[4]),[]);
  assert.deepEqual(pendingLandings(x,[4,2,4,2]),a.best.depends);
});
test('an exhausted alternative search does not invalidate a surviving hypothesis',()=>{
  const a=act({walks:1});
  assert.equal(a.attempts[0].cut,'search-allowance');
  assert.equal(a.spent.walks,1);
  assert.deepEqual(a.best.legs,[1,2,6]);
  const b=act({x:{...passage,redirects:[[4,2,true],[2,4,true]]}});
  assert.equal(b.best.depends,undefined);
  assert.equal(b.spent.walks,1);
});
