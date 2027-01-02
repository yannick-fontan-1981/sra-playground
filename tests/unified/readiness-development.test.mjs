import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compareDevelopment,development,output} from '../../scripts/unified/readiness/development.mjs';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';

const toy=(code,won,levels=3)=>({code,won,levels,steps:6,complete:won===levels,
  native:true,seed:1,opening:'demo',set:'example',undo:1,reset:0});
test('equal totals can conceal a loss, and partial gains need no finish',()=>{
  const left=[toy('x',3),toy('y',1)],right=[toy('x',1),toy('y',3)];
  const r=compareDevelopment(left,right);
  assert.deepEqual(r.levels,{from:4,to:4,gained:2,lost:2,delta:0});
  assert.deepEqual(r.games,{from:1,to:1,gained:1,lost:1,delta:0});
  assert(!r.noLoss);
  const q=compareDevelopment([toy('x',0)],[toy('x',2)]);
  assert.equal(q.levels.gained,2);assert.equal(q.games.gained,0);
  assert.equal(q.split.creditsPartial,2);
});
test('refuse a different start, capacity, seed, output or duplicate',()=>{
  const a=toy('x',1);
  for(const change of [{opening:'different'},{seed:2},{levels:6},{native:false},{won:4},{complete:true}])
    assert.throws(()=>compareDevelopment([a],[{...a,...change}]));
  assert.throws(()=>compareDevelopment([a],[a,a]));
});
test('a fabricated public reader cannot see arbitration details and must settle before a new offer',()=>{
  const seen=[],frame=[[0,1]],menu=[1,6];
  const observe=x=>{seen.push(x)};
  const channel=new PublicLearner({
    consider(x){observe(x);return {command:{d:1},proof:{}}},
    commit:observe,receive:observe,boundary:observe
  });
  channel.consider({frame,menu,remaining:2,privateFields:'forbidden'});
  assert.throws(()=>channel.consider({frame,menu,remaining:2}));
  channel.commit({d:6,p:[1,0]},{selected:false,incumbent:{d:6,p:[1,0]}});
  assert.throws(()=>channel.boundary({host:'undo'}));
  channel.receive({credit:true,frame,menu});
  assert.deepEqual(seen,[{frame,menu,remaining:2},{command:{d:6,p:[1,0]}},{credit:true},undefined]);
  channel.consider({frame,menu,remaining:1});
  channel.restore('undo');
  assert.deepEqual(seen.at(-1),{host:'undo'});
});
test('the three approved development ledgers match with separate, dated policies',()=>{
  const v=development();
  assert.deepEqual(JSON.parse(readFileSync(output)),v);
  assert.equal(v.qualification,'unassessed');
  assert.equal(v.activation,false);
  const {active,empty,H,F}=v.compatibility;
  assert.deepEqual([H.both.levels.to,F.both.levels.to,active.both.levels.to,empty.both.levels.to],[270,270,249,119]);
  assert.deepEqual([active.both.split.creditsPartial,empty.both.split.creditsPartial],[17,15]);
  assert.equal(v.againstEmpty.both.games.gained,20);
  assert.equal(v.againstEmpty.both.levels.gained,130);
  assert.equal(v.costs.active.downstream,107);
  assert.equal(v.costs.active.prefix.equal,3941);
  assert.equal(v.menuSeven,1);
  assert(!active.both.noLoss);
});
