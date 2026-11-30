import assert from 'node:assert/strict';
import test from 'node:test';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { loadRosterPhysics, placementWorld, playRosterWorld } from '../scripts/sic-roster-worlds.mjs';

const core=await loadRosterPhysics();
const spec=placementWorld(['W'],'turn');

async function observe(rows,actions,scope){
  return measureNativeObservation({frame_rows:rows,frame_hash:await publicFrameHash(rows),
    level:1,levels_completed:0,state:'NOT_FINISHED',available_action_refs:actions.map(id=>'ACTION'+id)},0,scope);
}

test('a marked solo actor with a unique destination offers a native movement experiment',async()=>{
  const publicView=playRosterWorld(core,spec).observe();
  const observation=await observe(publicView.frame,publicView.availableActionIds,'solo-unique');
  const family=createObservedActorComposition();
  const offer=await family.propose(observation,publicView.frame,[],36);
  assert.equal(offer?.offer.kind,'calibrate_actor_action');
  assert.equal(family.state().shape?.inks.length,1);
  assert.notEqual(family.state().goalInk,undefined);
});

test('a second candidate destination keeps the solo binding unassigned',async()=>{
  const publicView=playRosterWorld(core,spec).observe();
  const frame=publicView.frame.map(row=>[...row]);
  const world=core.compileLevel(spec);
  const tile=core.cellToPixel({x:world.heroes[0].at.x+2,y:world.heroes[0].at.y});
  const goal=core.cellToPixel(world.goals[0]);
  const ink=frame[goal.y][goal.x];
  for(let y=tile.y;y<tile.y+3;y++)for(let x=tile.x;x<tile.x+3;x++)frame[y][x]=ink;
  const observation=await observe(frame,publicView.availableActionIds,'solo-ambiguous');
  const family=createObservedActorComposition();
  assert.equal(await family.propose(observation,frame,[],36),null);
  assert.equal(family.state().shape,undefined);
  assert.equal(family.state().goalInk,undefined);
});
