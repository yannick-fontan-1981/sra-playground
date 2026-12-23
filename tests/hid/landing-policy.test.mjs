import test from 'node:test';
import assert from 'node:assert/strict';
import { LandingPolicy, landingModels, reviseLandings } from '../../src/gsa/landing-policy.mjs';
import { edgeInk } from '../../src/gsa/mode-gates.mjs';

// An unfamiliar lattice, sparse disconnected sites, no game code. The two
// matching sites could be a bridge, consumable, or just decorated ground.
const a=[0,0],entry=[1,2],exit=[5,5],via=[2,4],goal=[3,6];
const scene={anchor:a,goal,offset:[1,2],sites:[a,entry,exit,via,goal],marks:[],
  groups:[[entry,exit]],special:[entry,exit],switches:[],gates:[],floor:0,
  locate:f=>f.at,invitations:f=>f.lit,pattern:(f,p)=>[f.spent===p?0:1]};
const world={scene,opening:{}};

test('a local arrival refutes transport and changes the planned continuation',()=>{
  const models=landingModels(scene);
  assert.equal(models.length,3);
  assert.deepEqual(models[0].model.plan().path,[entry,goal]);
  const remaining=reviseLandings(world,models,entry,{at:entry,lit:[a,via]});
  assert.equal(remaining.length,2);
  for (const c of remaining) assert.deepEqual(c.model.plan(c.state).path,[via,goal]);
  const ordinary=reviseLandings(world,remaining,via,{at:via,lit:[entry,goal]});
  assert.equal(ordinary.length,1);
  assert.deepEqual(ordinary[0].role.limited,[]);
  const used=reviseLandings(world,remaining,via,{at:via,lit:[goal],spent:entry});
  assert.equal(used.length,1);
  assert.deepEqual(used[0].state.spent,[String(entry)]);
});

test('the position alone cannot rescue a contradictory prediction',()=>{
  const models=landingModels(scene);
  assert.equal(reviseLandings(world,models,entry,{at:exit,lit:[]}).length,0);
  assert.equal(reviseLandings(world,models,entry,{at:exit,lit:[goal]}).length,1);
  assert.equal(reviseLandings(world,models,entry,{at:a,lit:[entry]}).length,0);
});

test('no decision without an admissible click or a coherent world',()=>{
  const pilot=new LandingPolicy();
  const rows=Array.from({length:24},()=>Array(24).fill(9));
  for (const available_action_refs of [[],['ACTION1'],['ACTION6']]) {
    pilot.boundary();
    assert.equal(pilot.propose({rows,o:{available_action_refs},left:80}),undefined);
  }
  assert.equal(edgeInk([[1,2,2],[1,3,2],[1,1,2]]),undefined);
  assert.equal(edgeInk([[2,3,2],[2,3,2],[2,2,2]]),2);
});

// Synthetic puzzle with a different displacement ratio. Only positions
// in this invented example are fixtures. No saved game trace is read.
test('a fresh policy extracts the pitch, destination and motion from public pixels',()=>{
  for (const pitch of [6,8]) {
    const site=(x,y)=>[3+x*pitch,3+y*pitch];
    const start=site(0,0),fork=site(3,1),step=site(1,3),next=site(2,6),end=site(5,7);
    const draw=(actor,lights)=>{
      const rows=Array.from({length:8*pitch},()=>Array(6*pitch).fill(1));
      for (const p of [start,fork,step,next,end]) {
        const [x,y]=p;
        for(let k=-2;k<=2;k++) rows[y+k].fill(lights.includes(p)?8:6,x-2,x+3);
        if (p===end) rows[y][x]=2;
        if (p===actor) rows[y][x-2]=rows[y][x-1]=rows[y+1][x-2]=3;
      }
      return {rows,o:{available_action_refs:['ACTION6']},left:5};
    };
    const pilot=new LandingPolicy(),opening=draw(start,[step,fork]);
    const plan=pilot.propose(opening);
    assert.deepEqual(plan?.trace.path,[step,next,end]);
    const after=draw(step,[start,next]);
    assert.equal(pilot.feedback(after.rows,false),'confirmed');
    assert.deepEqual(pilot.propose(after).trace.path,[next,end]);
    assert.equal(pilot.feedback(after.rows,false),'refuted');
    assert.equal(pilot.propose(after),undefined);
    pilot.boundary();
    assert.equal(pilot.propose({...opening,left:2}),undefined);
  }
});
