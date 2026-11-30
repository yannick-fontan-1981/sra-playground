import assert from 'node:assert/strict';
import test from 'node:test';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { loadRosterPhysics, placementWorld, playRosterWorld } from '../scripts/sic-roster-worlds.mjs';

const core=await loadRosterPhysics();
const here=point=>{
  const pixel=core.cellToPixel(point);
  return {x:pixel.x+1,y:pixel.y+1};
};
const observe=async(board,revision)=>measureNativeObservation({
  frame_rows:board.frame,frame_hash:await publicFrameHash(board.frame),level:1,levels_completed:0,state:board.state,
  available_action_refs:board.availableActionIds.map(action=>'ACTION'+action),
},revision,'passage-regression');
const actionId=action=>Number(action.action_ref.slice(6));

test('an observed passive holder opens a passage, and its real departure invalidates the offered traversal',async()=>{
  const spec=placementWorld(['W','B'],'aura-relay'), world=playRosterWorld(core,spec);
  const model=core.compileLevel(spec);
  let truth=core.initialState(model), board=world.observe(), observation=await observe(board,0);
  const family=createObservedActorComposition();
  for(let revision=1;revision<=5;revision++){
    const offer=await family.propose(observation,board.frame,[],64-revision);
    assert.ok(offer);
    const action=offer.actions[0];
    assert.equal(family.before(offer,0,{frame_rows:board.frame},observation).admitted,true);
    const returned=world.step(actionId(action),action.data);
    const next=await observe(returned,revision);
    family.record(observation,next,action,board.frame,returned.frame,offer,0,returned.frames);
    truth=core.stepDetailed(model,truth,actionId(action),action.data).state;
    board=returned;
    observation=next;
  }
  assert.equal(truth.heroes[truth.active].kind,'bard');
  assert.deepEqual(truth.heroes.find(actor=>actor.kind==='warrior').at,model.buttons[0]);
  assert.equal(core.gateClosed(model,truth,0),false);
  const crossing=await family.propose(observation,board.frame,[],59);
  assert.equal(crossing.offer.kind,'bring_actor_through_measured_gate');
  assert.equal(crossing.steps.length,6);
  assert.equal(family.before(crossing,0,{frame_rows:board.frame},observation).admitted,true);

  // Reposition only the holder through real commands, then select the same
  // crossing actor at its original position.
  const bard=truth.heroes[truth.active].at;
  world.step(6,here(model.buttons[0]));
  world.step(3);
  const revoked=world.step(6,here(bard));
  const current=await observe(revoked,6);
  assert.equal(family.before(crossing,0,{frame_rows:revoked.frame},current).admitted,false);
  const retry=await family.propose(current,revoked.frame,[],56);
  assert.notEqual(retry?.offer.kind,'bring_actor_through_measured_gate');

  const plate=model.buttons[0];
  world.step(6,here({x:plate.x-1,y:plate.y}));
  world.step(4);
  const restored=world.step(6,here(bard));
  const live=await observe(restored,7);
  const reopened=await family.propose(live,restored.frame,[],53);
  assert.equal(reopened.offer.kind,'bring_actor_through_measured_gate');
  let last=restored;
  for(const action of reopened.actions)last=world.step(actionId(action),action.data);
  assert.equal(last.levelsCompleted,1);
});

test('a release gathers proofs from distinct gate openings after the other actors have arrived',async()=>{
  const spec=placementWorld(['W','T','Z'],'relay-split');
  const world=playRosterWorld(core,spec), model=core.compileLevel(spec);
  let board=world.observe(), observation=await observe(board,0), truth=core.initialState(model), revision=0;
  const family=createObservedActorComposition();
  while(revision<64){
    const plan=await family.propose(observation,board.frame,[],64-revision);
    assert.ok(plan);
    if(plan.offer.kind==='finish_after_observed_peer_passage'){
      const recorded=family.state().weightedPassages;
      const openings=Object.values(recorded);
      assert.equal(openings.length,2);
      assert.equal(new Set(openings.map(opening=>opening.after)).size,2);
      assert.ok(openings.every(opening=>plan.offer.evidence.includes(opening.before)&&plan.offer.evidence.includes(opening.after)));
      assert.ok(truth.heroes.filter(hero=>hero.kind!=='warrior').every(hero=>model.goals.some(goal=>core.equal(goal,hero.at))));
      for(const [gate,opening] of Object.entries(recorded)){
        delete recorded[gate];
        const incomplete=await family.propose(observation,board.frame,[],64-revision);
        assert.notEqual(incomplete?.offer.kind,'finish_after_observed_peer_passage');
        recorded[gate]=opening;
      }
      const restored=await family.propose(observation,board.frame,[],64-revision);
      assert.equal(restored.offer.kind,'finish_after_observed_peer_passage');
      return;
    }
    for(const [index,action] of plan.actions.entries()){
      if(!family.before(plan,index,{frame_rows:board.frame},observation).admitted){
        assert.ok(index>0,'The first step must be admitted');
        break;
      }
      const returned=world.step(actionId(action),action.data);
      const next=await observe(returned,++revision);
      const decision=family.after(plan,index,observation,next,board.frame,returned.frame);
      family.record(observation,next,action,board.frame,returned.frame,plan,index,returned.frames);
      truth=core.stepDetailed(model,truth,actionId(action),action.data).state;
      board=returned;
      observation=next;
      if(decision.seal_prefix)break;
    }
  }
  assert.fail('No guarded release was offered');
});
